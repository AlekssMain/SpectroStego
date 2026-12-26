use anyhow::{anyhow, bail, Context, Result};
use flacenc::component::BitRepr;
use flacenc::error::Verify;
use lofty::config::WriteOptions;
use lofty::file::TaggedFileExt;
use lofty::probe::Probe;
use lofty::tag::{ItemKey, ItemValue, Tag, TagExt, TagType};
use mp3lame_encoder::{Bitrate, Builder, DualPcm, FlushNoGap, Quality};
use sha2::{Digest, Sha256};
use std::path::Path;

use crate::audio::{self, AudioBuffer};
use crate::dsp;
use crate::model::{CodecMeta, ExportOptions, ExportResult, TagEntry};

pub struct CodecPreview {
    pub decoded: AudioBuffer,
    pub meta: CodecMeta,
}

fn write_wav(path: &Path, samples: &[f32], sample_rate: u32, bit_depth: u32) -> Result<()> {
    let spec = hound::WavSpec {
        channels: 2,
        sample_rate,
        bits_per_sample: bit_depth as u16,
        sample_format: hound::SampleFormat::Int,
    };
    let mut writer = hound::WavWriter::create(path, spec).context("Не удалось создать WAV-файл")?;
    let pcm = audio::f32_to_pcm_i32(samples, bit_depth);
    match bit_depth {
        16 => {
            for v in pcm {
                writer.write_sample(v as i16).context("Ошибка записи WAV 16-bit")?;
            }
        }
        24 => {
            for v in pcm {
                writer.write_sample(v).context("Ошибка записи WAV 24-bit")?;
            }
        }
        _ => bail!("Поддерживаются только 16 и 24 бит"),
    }
    writer.finalize().context("Не удалось завершить WAV-файл")?;
    Ok(())
}

fn write_flac(path: &Path, samples: &[f32], sample_rate: u32, bit_depth: u32) -> Result<()> {
    if bit_depth != 16 && bit_depth != 24 {
        bail!("FLAC поддерживает 16 или 24 бит");
    }
    let pcm = audio::f32_to_pcm_i32(samples, bit_depth);
    let config = flacenc::config::Encoder::default()
        .into_verified()
        .map_err(|e| anyhow!("Конфигурация FLAC: {e:?}"))?;
    let source = flacenc::source::MemSource::from_samples(
        &pcm,
        2,
        bit_depth as usize,
        sample_rate as usize,
    );
    let block_size = config.block_size;
    let stream = flacenc::encode_with_fixed_block_size(&config, source, block_size)
        .map_err(|e| anyhow!("Ошибка кодирования FLAC: {e:?}"))?;
    let mut sink = flacenc::bitsink::ByteSink::new();
    stream
        .write(&mut sink)
        .map_err(|e| anyhow!("Ошибка сериализации FLAC: {e:?}"))?;
    let mut bytes = sink.into_inner();
    // flacenc записывает в STREAMINFO минимальный размер последнего короткого блока.
    // Symphonia 0.5.5 считает поток переменным, если min != max, и не находит кадры
    // с фиксированной нумерацией. Фиксированный блок 4096: приводим min к max,
    // как это делают распространённые FLAC-кодировщики. Звуковые данные не меняются.
    if bytes.len() > 12 && &bytes[..4] == b"fLaC" && bytes[4] & 0x7f == 0 {
        let min_block = u16::from_be_bytes([bytes[8], bytes[9]]);
        let max_block = u16::from_be_bytes([bytes[10], bytes[11]]);
        if min_block != 0 && min_block < max_block {
            bytes[8] = bytes[10];
            bytes[9] = bytes[11];
        }
    }
    std::fs::write(path, &bytes).context("Не удалось записать FLAC-файл")?;
    Ok(())
}

pub fn encode_audio_file(
    path: &Path,
    format: &str,
    samples: &[f32],
    sample_rate: u32,
    bit_depth: u32,
) -> Result<()> {
    match format.to_ascii_lowercase().as_str() {
        "wav" => write_wav(path, samples, sample_rate, bit_depth),
        "flac" => write_flac(path, samples, sample_rate, bit_depth),
        other => bail!("Неизвестный формат экспорта: {other}"),
    }
}

fn item_key_from_name(name: &str) -> Result<ItemKey> {
    let normalized = name.trim().to_ascii_uppercase();
    let vorbis_key = match normalized.as_str() {
        "TITLE" | "НАЗВАНИЕ" => "TITLE",
        "ARTIST" | "ИСПОЛНИТЕЛЬ" => "ARTIST",
        "ALBUM" | "АЛЬБОМ" => "ALBUM",
        "COMMENT" | "КОММЕНТАРИЙ" => "COMMENT",
        "GENRE" | "ЖАНР" => "GENRE",
        "DATE" | "YEAR" | "ГОД" => "DATE",
        "TRACKNUMBER" | "TRACK" => "TRACKNUMBER",
        "ENCODER" | "ENCODED_BY" => "ENCODER",
        "DESCRIPTION" | "ОПИСАНИЕ" => "DESCRIPTION",
        "COPYRIGHT" => "COPYRIGHT",
        other => bail!("Неизвестный тег: {other}"),
    };
    ItemKey::from_key(TagType::VorbisComments, vorbis_key)
        .ok_or_else(|| anyhow!("Тег {vorbis_key} не поддерживается библиотекой метаданных"))
}

fn load_source_tag(source_path: &str) -> Option<Tag> {
    let tagged = Probe::open(source_path).ok()?.guess_file_type().ok()?.read().ok()?;
    tagged.primary_tag().cloned().or_else(|| tagged.first_tag().cloned())
}

/// Полная зачистка тегов через lofty с возможностью перенести текстовые теги исходника
/// или записать новые. Возвращает список фактически записанных тегов.
fn rewrite_metadata(path: &Path, strip: bool, source_path: Option<&str>, custom: &[TagEntry]) -> Result<Vec<String>> {
    let file = std::fs::OpenOptions::new()
        .read(true)
        .write(true)
        .open(path)
        .context("Не удалось открыть файл для обработки метаданных")?;
    let mut bound = Probe::new(file)
        .guess_file_type()
        .context("Не удалось определить тип выходного файла")?
        .read_bound()
        .context("Не удалось разобрать контейнер выходного файла")?;
    let tag_type = bound.primary_tag_type();
    let mut new_tag = Tag::new(tag_type);
    if !strip {
        if let Some(src) = source_path {
            if let Some(src_tag) = load_source_tag(src) {
                for item in src_tag.items() {
                    if let ItemValue::Text(text) = item.value() {
                        if !text.is_empty() {
                            new_tag.insert_text(item.key(), text.clone());
                        }
                    }
                }
            }
        }
    }
    let mut written = Vec::new();
    for entry in custom {
        let key = entry.key.trim();
        let value = entry.value.trim();
        if key.is_empty() || value.is_empty() {
            continue;
        }
        let item_key = item_key_from_name(key)?;
        if new_tag.get(item_key).is_some() || new_tag.get_string(item_key).is_some() {
            new_tag.remove_key(item_key);
        }
        if new_tag.insert_text(item_key, value.to_string()) {
            written.push(format!("{}={}", key.to_ascii_uppercase(), value));
        }
    }
    // Сначала физически удаляем все существующие теги, затем записываем новый блок.
    bound.clear();
    if !new_tag.is_empty() {
        bound.insert_tag(new_tag);
    }
    bound
        .save(WriteOptions::default())
        .map_err(|e| anyhow!("Не удалось сохранить метаданные: {e}"))?;
    drop(bound);
    Ok(written)
}

/// Проверка: в файле не осталось непустых теговых блоков.
pub fn inspect_tags(path: &Path) -> Result<Vec<String>> {
    let tagged = Probe::open(path)
        .with_context(|| format!("Не удалось открыть {}", path.display()))?
        .guess_file_type()
        .context("Не удалось определить формат")?
        .read()
        .context("Не удалось прочитать метаданные")?;
    let mut result = Vec::new();
    for tag in tagged.tags() {
        if tag.is_empty() {
            continue;
        }
        for item in tag.items() {
            if let ItemValue::Text(text) = item.value() {
                let key = item
                    .key()
                    .map_key(tag.tag_type())
                    .unwrap_or("?")
                    .to_string();
                result.push(format!("{key}={text}"));
            } else {
                result.push(format!("{:?}", item.key()));
            }
        }
    }
    Ok(result)
}

fn sha256_file(path: &Path) -> Result<String> {
    let bytes = std::fs::read(path).with_context(|| format!("Не удалось прочитать {} для контрольной суммы", path.display()))?;
    let digest = Sha256::digest(&bytes);
    Ok(digest.iter().map(|b| format!("{b:02x}")).collect())
}

pub fn export_final(
    path: &Path,
    samples: &[f32],
    source_sample_rate: u32,
    source_path: Option<&str>,
    options: &ExportOptions,
) -> Result<ExportResult> {
    if options.bit_depth != 16 && options.bit_depth != 24 {
        bail!("Глубина цвета должна быть 16 или 24 бит");
    }
    if options.sample_rate != 44100 && options.sample_rate != 48000 {
        bail!("Частота дискретизации экспорта: 44 100 или 48 000 Гц");
    }
    let format = options.format.to_ascii_lowercase();
    if format != "flac" && format != "wav" {
        bail!("Формат экспорта: FLAC или WAV");
    }
    if let Some(parent) = path.parent() {
        if !parent.as_os_str().is_empty() && !parent.exists() {
            bail!("Папка для экспорта не существует: {}", parent.display());
        }
    }
    if path.exists() {
        // Проверяем возможность записи до тяжелого кодирования.
        let f = std::fs::OpenOptions::new().write(true).open(path);
        if let Err(e) = f {
            bail!("Нет прав на запись в {}: {e}", path.display());
        }
    }
    let working = AudioBuffer {
        sample_rate: source_sample_rate,
        samples: samples.to_vec(),
        original_channels: 2,
    };
    let resampled = audio::resample(&working, options.sample_rate).context("Ресемплинг для экспорта")?;
    let working_path = path.to_path_buf();
    let encode_result = encode_audio_file(&working_path, &format, &resampled.samples, options.sample_rate, options.bit_depth);
    if let Err(e) = encode_result {
        let _ = std::fs::remove_file(&working_path);
        return Err(e);
    }
    let meta_result = (|| -> Result<Vec<String>> {
        let written = rewrite_metadata(&working_path, options.strip_metadata, source_path, &options.tags)?;
        if options.strip_metadata && !options.tags.is_empty() {
            // Пользователь мог добавить кастомные теги при включенной очистке: они записываются,
            // но тегов исходника в файле не остаётся.
        }
        Ok(written)
    })();
    let tags_written = match meta_result {
        Ok(v) => v,
        Err(e) => {
            let _ = std::fs::remove_file(&working_path);
            return Err(e);
        }
    };
    let actual_tags = inspect_tags(&working_path).unwrap_or_default();
    let metadata_clean = actual_tags.is_empty();
    let file_bytes = std::fs::metadata(&working_path).map(|m| m.len()).unwrap_or(0);
    let peak_db = 20.0 * audio::true_peak_4x(&resampled.samples).max(1e-9).log10();
    Ok(ExportResult {
        path: working_path.to_string_lossy().to_string(),
        format: format.clone(),
        sample_rate: options.sample_rate,
        bit_depth: options.bit_depth,
        duration_sec: resampled.duration_sec(),
        file_bytes,
        tags_written,
        metadata_clean,
        peak_db,
        sha256: sha256_file(&working_path)?,
    })
}

/// Настоящий round-trip через libmp3lame: PCM → MP3 Joint Stereo → декодирование.
pub fn mp3_roundtrip(audio: &AudioBuffer, bitrate_kbps: u32) -> Result<CodecPreview> {
    let sr = audio.sample_rate;
    if sr != 44100 && sr != 48000 {
        bail!("Codec Preview поддерживает частоту 44.1 или 48 кГц");
    }
    let mut builder = Builder::new().ok_or_else(|| anyhow!("LAME: не удалось создать кодировщик"))?;
    builder
        .set_num_channels(2)
        .map_err(|e| anyhow!("LAME channels: {e}"))?;
    builder
        .set_sample_rate(sr)
        .map_err(|e| anyhow!("LAME sample rate: {e}"))?;
    let bitrate = match bitrate_kbps {
        64 => Bitrate::Kbps64,
        128 => Bitrate::Kbps128,
        other => bail!("MP3-пресет {other} kbps не поддерживается"),
    };
    builder
        .set_brate(bitrate)
        .map_err(|e| anyhow!("LAME bitrate: {e}"))?;
    builder
        .set_quality(Quality::Best)
        .map_err(|e| anyhow!("LAME quality: {e}"))?;
    let mut encoder = builder.build().map_err(|e| anyhow!("LAME init: {e}"))?;
    let frames = audio.frames();
    let mut left = Vec::with_capacity(frames);
    let mut right = Vec::with_capacity(frames);
    for i in 0..frames {
        left.push(audio.samples[i * 2]);
        right.push(audio.samples[i * 2 + 1]);
    }
    let mut mp3: Vec<u8> = Vec::new();
    let chunk_size = 1152 * 16;
    let mut pos = 0usize;
    while pos < frames {
        let end = (pos + chunk_size).min(frames);
        let n = end - pos;
        let mut out = Vec::with_capacity(mp3lame_encoder::max_required_buffer_size(n));
        let written = encoder
            .encode_to_vec(
                DualPcm {
                    left: &left[pos..end],
                    right: &right[pos..end],
                },
                &mut out,
            )
            .map_err(|e| anyhow!("LAME encode: {e}"))?;
        mp3.extend_from_slice(&out[..written]);
        pos = end;
    }
    {
        let mut out = Vec::with_capacity(mp3lame_encoder::max_required_buffer_size(4096));
        let written = encoder
            .flush_to_vec::<FlushNoGap>(&mut out)
            .map_err(|e| anyhow!("LAME flush: {e}"))?;
        mp3.extend_from_slice(&out[..written]);
    }
    if mp3.is_empty() {
        bail!("LAME вернул пустой поток");
    }
    let encoded_kb = (mp3.len() as f32 / 1024.0).round() as u32;
    let decoded = audio::decode_audio_bytes(mp3, "mp3").context("Декодирование MP3 после LAME")?;
    let expected_decoded_frames = audio.frames();
    let mut decoded = decoded;
    // LAME добавляет encoder delay/padding. Для честного сравнения обрезаем до длительности микса.
    if decoded.frames() > expected_decoded_frames {
        decoded.samples.truncate(expected_decoded_frames * 2);
    }
    let source_kb = ((expected_decoded_frames * 4) as f32 / 1024.0).round() as u32;
    Ok(CodecPreview {
        decoded,
        meta: CodecMeta {
            codec: format!("MP3 (LAME {bitrate_kbps} kbps, Joint Stereo)"),
            bitrate_kbps,
            encoded_kb,
            source_kb,
            note: "Реальное кодирование и декодирование в памяти. Оценка читаемости ниже относится к исходному миксу.".into(),
        },
    })
}

pub fn mp3_128_roundtrip(audio: &AudioBuffer) -> Result<CodecPreview> {
    mp3_roundtrip(audio, 128)
}

pub fn cutoff_preview(audio: &AudioBuffer, cutoff_hz: u32) -> CodecPreview {
    let decoded = dsp::high_cut(audio, cutoff_hz as f32);
    let source_kb = (audio.samples.len() as f32 * 4.0 / 1024.0).round() as u32;
    CodecPreview {
        decoded,
        meta: CodecMeta {
            codec: format!("Симуляция среза выше {cutoff_hz} Гц"),
            bitrate_kbps: 0,
            encoded_kb: 0,
            source_kb,
            note: "Аудио не кодируется. Имитируется жёсткий срез верхней полосы, характерный для мессенджеров и голосовых режимов.".into(),
        },
    }
}

pub fn codec_preview(audio: &AudioBuffer, preset: &str) -> Result<CodecPreview> {
    match preset {
        "mp3_128" => mp3_roundtrip(audio, 128),
        "mp3_64" => mp3_roundtrip(audio, 64),
        "cutoff_16k" => Ok(cutoff_preview(audio, 16000)),
        "cutoff_14k" => Ok(cutoff_preview(audio, 14000)),
        other => bail!("Неизвестный пресет Codec Preview: {other}"),
    }
}

/// Запись готового JSON-пресета или сессии.
pub fn write_text_file(path: &Path, content: &str) -> Result<()> {
    std::fs::write(path, content).with_context(|| format!("Не удалось записать {}", path.display()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn raw_flacenc_stream_can_be_probed_by_symphonia() {
        let dir = std::env::temp_dir().join(format!("spectrostego_rawflac_{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("raw.flac");
        let mut samples = Vec::with_capacity(44100 * 2 * 2);
        for i in 0..44100 {
            let v = 0.25 * (std::f32::consts::TAU * 440.0 * i as f32 / 44100.0).sin();
            samples.push(v);
            samples.push(v);
        }
        write_flac(&path, &samples, 44100, 16).unwrap();
        let decoded = audio::decode_audio(path.to_str().unwrap());
        println!("raw decode: {:?}", decoded.as_ref().map(|b| (b.sample_rate, b.frames())));
        assert!(decoded.is_ok());
        let _ = std::fs::remove_dir_all(&dir);
    }
}
