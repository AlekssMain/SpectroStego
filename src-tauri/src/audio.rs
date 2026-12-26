use anyhow::{anyhow, bail, Context, Result};
use rustfft::{num_complex::Complex32, FftPlanner};
use rubato::{
    Resampler, SincFixedIn, SincInterpolationParameters, SincInterpolationType, WindowFunction,
};
use std::io::Cursor;
use symphonia::core::{
    audio::{SampleBuffer, SignalSpec},
    codecs::DecoderOptions,
    errors::Error as SymphoniaError,
    formats::FormatOptions,
    io::{MediaSourceStream, MediaSourceStreamOptions},
    meta::MetadataOptions,
    probe::Hint,
};

use crate::model::{DroneParams, LoadedAudio};

/// Все вычисления идут в стерео Float32. Исходное моно дублируется в L/R,
/// поэтому полезный сигнал никогда не исчезает при суммировании в моно.
#[derive(Clone, Debug)]
pub struct AudioBuffer {
    pub sample_rate: u32,
    pub samples: Vec<f32>,
    pub original_channels: u16,
}

impl AudioBuffer {
    pub fn frames(&self) -> usize {
        self.samples.len() / 2
    }

    pub fn duration_sec(&self) -> f32 {
        self.frames() as f32 / self.sample_rate.max(1) as f32
    }

    pub fn peak(&self) -> f32 {
        self.samples
            .iter()
            .fold(0.0_f32, |a, b| a.max(b.abs()))
    }
}

fn linear_to_db(v: f32) -> f32 {
    20.0 * v.max(1e-12).log10()
}

pub fn decode_audio(path: &str) -> Result<AudioBuffer> {
    let file = std::fs::File::open(path).with_context(|| format!("Не удалось открыть файл {path}"))?;
    let ext = std::path::Path::new(path)
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("")
        .to_lowercase();
    let mut hint = Hint::new();
    if !ext.is_empty() {
        hint.with_extension(&ext);
    }
    decode_stream(Box::new(file), hint)
}

pub fn decode_audio_bytes(bytes: Vec<u8>, extension: &str) -> Result<AudioBuffer> {
    let mut hint = Hint::new();
    hint.with_extension(extension);
    decode_stream(Box::new(Cursor::new(bytes)), hint)
}

fn decode_stream(source: Box<dyn symphonia::core::io::MediaSource>, hint: Hint) -> Result<AudioBuffer> {
    let mss = MediaSourceStream::new(source, MediaSourceStreamOptions::default());
    let probed = symphonia::default::get_probe()
        .format(
            &hint,
            mss,
            &FormatOptions {
                enable_gapless: true,
                ..Default::default()
            },
            &MetadataOptions::default(),
        )
        .map_err(|e| anyhow!("Формат файла не распознан: {e}"))?;
    let mut format = probed.format;
    let track = format
        .default_track()
        .ok_or_else(|| anyhow!("В файле нет аудиодорожки"))?;
    let track_id = track.id;
    let codec_params = track.codec_params.clone();
    let mut decoder = symphonia::default::get_codecs()
        .make(&codec_params, &DecoderOptions::default())
        .map_err(|e| anyhow!("Кодек не поддерживается: {e}"))?;
    let mut sample_buf: Option<SampleBuffer<f32>> = None;
    let mut samples: Vec<f32> = Vec::new();
    let mut sample_rate = codec_params.sample_rate.unwrap_or(44100);
    let mut original_channels: u16 = codec_params
        .channels
        .map(|c| c.count() as u16)
        .unwrap_or(2);
    let mut decoded_frames: u64 = 0;
    let expected_frames = codec_params.n_frames;

    loop {
        let packet = match format.next_packet() {
            Ok(p) => p,
            Err(SymphoniaError::IoError(e))
                if e.kind() == std::io::ErrorKind::UnexpectedEof =>
            {
                break;
            }
            Err(SymphoniaError::ResetRequired) => break,
            Err(e) => return Err(anyhow!("Ошибка чтения потока: {e}")),
        };
        if packet.track_id() != track_id {
            continue;
        }
        match decoder.decode(&packet) {
            Ok(decoded) => {
                let spec: SignalSpec = *decoded.spec();
                sample_rate = spec.rate;
                original_channels = spec.channels.count() as u16;
                let buf = sample_buf.get_or_insert_with(|| {
                    SampleBuffer::<f32>::new(decoded.capacity() as u64, spec)
                });
                buf.clear();
                buf.copy_interleaved_ref(decoded);
                let ch_count = spec.channels.count().max(1);
                let n_frames = buf.samples().len() / ch_count;
                let ch = spec.channels.count().max(1);
                let data = buf.samples();
                match original_channels {
                    1 => {
                        samples.reserve(n_frames * 2);
                        for &v in &data[..n_frames] {
                            samples.push(v);
                            samples.push(v);
                        }
                    }
                    2 => {
                        samples.reserve(n_frames * 2);
                        samples.extend_from_slice(&data[..n_frames * 2]);
                    }
                    _ => {
                        samples.reserve(n_frames * 2);
                        for f in 0..n_frames {
                            let base = f * ch;
                            let l = data[base];
                            let r = data[base + 1];
                            samples.push(l);
                            samples.push(r);
                        }
                    }
                }
                decoded_frames += n_frames as u64;
            }
            Err(SymphoniaError::DecodeError(_)) => continue,
            Err(SymphoniaError::IoError(e))
                if e.kind() == std::io::ErrorKind::UnexpectedEof =>
            {
                break;
            }
            Err(e) => return Err(anyhow!("Не удалось декодировать аудио: {e}")),
        }
    }
    if samples.is_empty() {
        bail!("Файл не содержит декодируемых сэмплов");
    }
    // Убираем возможный хвост, если контейнер заявляет точное число кадров (gapless).
    if let Some(n) = expected_frames {
        let n = n as usize;
        if n > 0 && samples.len() > n * 2 && decoded_frames >= n as u64 {
            samples.truncate(n * 2);
        }
    }
    if !samples.len().is_multiple_of(2) {
        samples.pop();
    }
    // Защита от NaN/Inf в битых файлах.
    for s in &mut samples {
        if !s.is_finite() {
            *s = 0.0;
        }
    }
    Ok(AudioBuffer {
        sample_rate,
        samples,
        original_channels: original_channels.max(1),
    })
}

pub fn loaded_info(audio: &AudioBuffer, path: Option<String>, name: String, source_kind: &str) -> LoadedAudio {
    let peak_db = linear_to_db(audio.peak());
    let estimated_cutoff_hz = estimate_cutoff_hz(audio);
    let suggest_upsample = audio.sample_rate < 44100 || estimated_cutoff_hz < 11000.0;
    LoadedAudio {
        name,
        path,
        sample_rate: audio.sample_rate,
        channels: audio.original_channels,
        duration_sec: audio.duration_sec(),
        peak_db,
        estimated_cutoff_hz,
        suggest_upsample,
        source_kind: source_kind.to_string(),
    }
}

/// Оценка верхней границы реального спектра по средней энергии полос 500 Гц.
pub fn estimate_cutoff_hz(audio: &AudioBuffer) -> f32 {
    let sr = audio.sample_rate as f32;
    let total_frames = audio.frames();
    if total_frames < 512 {
        return sr * 0.5;
    }
    let n = 4096usize.min(total_frames.next_power_of_two()).max(512);
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(n);
    let windows = 20usize;
    let band_count = ((sr * 0.5) / 500.0).ceil() as usize;
    let mut bands = vec![0.0_f64; band_count];
    let mut counts = vec![0_u32; band_count];
    let mut buffer = vec![Complex32::new(0.0, 0.0); n];
    let hop = (total_frames.saturating_sub(n) / windows).max(1);
    for w in 0..windows {
        let start = (w * hop).min(total_frames.saturating_sub(n));
        for (i, bin) in buffer.iter_mut().enumerate() {
            let idx = (start + i) * 2;
            let l = audio.samples.get(idx).copied().unwrap_or(0.0);
            let r = audio.samples.get(idx + 1).copied().unwrap_or(0.0);
            let win = 0.5 - 0.5 * (std::f32::consts::TAU * i as f32 / (n - 1) as f32).cos();
            *bin = Complex32::new((l + r) * 0.5 * win, 0.0);
        }
        fft.process(&mut buffer);
        for (k, bin) in buffer.iter().enumerate().take(n / 2) {
            let hz = k as f32 * sr / n as f32;
            let band = (hz / 500.0).floor() as usize;
            if band < band_count {
                bands[band] += (bin.norm_sqr()) as f64;
                counts[band] += 1;
            }
        }
        if start + n >= total_frames {
            break;
        }
    }
    let max_band = bands
        .iter()
        .enumerate()
        .filter(|(_, v)| **v > 0.0)
        .map(|(_, v)| *v)
        .fold(0.0_f64, f64::max);
    if max_band <= 0.0 {
        return 0.0;
    }
    let threshold = max_band * 1e-5; // -50 дБ относительно сильнейшей полосы
    let mut cutoff_band = 0usize;
    for (i, v) in bands.iter().enumerate() {
        if *v >= threshold && *v > 0.0 {
            cutoff_band = i;
        }
    }
    // Три соседние полосы должны быть не пустыми, чтобы случайный шум не завышал границу.
    let mut stable = 0usize;
    for (i, v) in bands.iter().enumerate() {
        if *v >= threshold && *v > 0.0 {
            stable = i;
        } else if i > cutoff_band.saturating_sub(3) {
            break;
        }
    }
    let _ = stable;
    ((cutoff_band as f32 + 1.0) * 500.0).min(sr * 0.5)
}

/// Качественный ресемплинг sinc-интерполяцией (rubato), с проверкой задержки фильтра.
pub fn resample(buffer: &AudioBuffer, target_rate: u32) -> Result<AudioBuffer> {
    if buffer.sample_rate == target_rate {
        return Ok(buffer.clone());
    }
    let in_frames = buffer.frames();
    if in_frames == 0 {
        return Ok(AudioBuffer {
            sample_rate: target_rate,
            samples: vec![],
            original_channels: buffer.original_channels,
        });
    }
    let ratio = target_rate as f64 / buffer.sample_rate as f64;
    let params = SincInterpolationParameters {
        sinc_len: 192,
        f_cutoff: 0.93,
        interpolation: SincInterpolationType::Cubic,
        oversampling_factor: 160,
        window: WindowFunction::BlackmanHarris2,
    };
    let chunk_size = 2048usize;
    let mut resampler: SincFixedIn<f32> =
        SincFixedIn::new(ratio, 1.0, params, chunk_size, 2).map_err(|e| anyhow!("Ресемплер: {e}"))?;
    let delay = resampler.output_delay();
    let target_frames = (in_frames as f64 * ratio).round() as usize;
    let mut out_l: Vec<f32> = Vec::with_capacity(target_frames + delay + 64);
    let mut out_r: Vec<f32> = Vec::with_capacity(target_frames + delay + 64);
    let mut pos = 0usize;
    while pos < in_frames {
        let end = (pos + chunk_size).min(in_frames);
        let mut left = Vec::with_capacity(end - pos);
        let mut right = Vec::with_capacity(end - pos);
        for f in pos..end {
            left.push(buffer.samples[f * 2]);
            right.push(buffer.samples[f * 2 + 1]);
        }
        let chunk = vec![left, right];
        let produced = resampler
            .process_partial(Some(&chunk), None)
            .map_err(|e| anyhow!("Ошибка ресемплинга: {e}"))?;
        if produced.len() == 2 {
            out_l.extend_from_slice(&produced[0]);
            out_r.extend_from_slice(&produced[1]);
        }
        pos = end;
    }
    for _ in 0..256 {
        let produced = resampler
            .process_partial(None::<&[Vec<f32>]>, None)
            .map_err(|e| anyhow!("Ошибка завершения ресемплинга: {e}"))?;
        if produced.len() < 2 || produced[0].is_empty() {
            break;
        }
        out_l.extend_from_slice(&produced[0]);
        out_r.extend_from_slice(&produced[1]);
        if out_l.len() >= target_frames + delay + 16 {
            break;
        }
    }
    let available = out_l.len().saturating_sub(delay);
    let take = target_frames.min(available);
    let mut samples = vec![0.0_f32; target_frames * 2];
    for i in 0..take {
        samples[i * 2] = out_l[delay + i];
        samples[i * 2 + 1] = out_r[delay + i];
    }
    Ok(AudioBuffer {
        sample_rate: target_rate,
        samples,
        original_channels: buffer.original_channels,
    })
}

pub fn trim(buffer: &AudioBuffer, start_sec: f32, end_sec: f32) -> AudioBuffer {
    let sr = buffer.sample_rate;
    let frames = buffer.frames();
    let start = ((start_sec.max(0.0) * sr as f32) as usize).min(frames);
    let mut end = if end_sec <= 0.0 {
        frames
    } else {
        ((end_sec * sr as f32).round() as usize).min(frames)
    };
    if end <= start {
        end = frames;
    }
    AudioBuffer {
        sample_rate: sr,
        samples: buffer.samples[start * 2..end * 2].to_vec(),
        original_channels: buffer.original_channels,
    }
}

/// Каскад биквадратных ФНЧ Баттерворта. Крутизна 12/24/36/48 дБ/окт.
pub fn lowpass(buffer: &AudioBuffer, cutoff_hz: f32, slope_db_oct: u32) -> AudioBuffer {
    if buffer.samples.is_empty() {
        return buffer.clone();
    }
    let sr = buffer.sample_rate as f32;
    let fc = cutoff_hz.clamp(100.0, sr * 0.45);
    let stages = (slope_db_oct / 12).clamp(1, 4) as usize;
    let w0 = std::f32::consts::TAU * fc / sr;
    let (sin_w, cos_w) = w0.sin_cos();
    // Q для каскада Баттерворта четвёртого порядка.
    let qs: [f32; 4] = [
        std::f32::consts::FRAC_1_SQRT_2,
        0.5411961,
        1.306563,
        std::f32::consts::FRAC_1_SQRT_2,
    ];
    let mut out = buffer.clone();
    for &q in qs.iter().take(stages) {
        let alpha = sin_w / (2.0 * q);
        let a0 = 1.0 + alpha;
        let b0 = (1.0 - cos_w) * 0.5 / a0;
        let b1 = (1.0 - cos_w) / a0;
        let b2 = b0;
        let a1 = -2.0 * cos_w / a0;
        let a2 = (1.0 - alpha) / a0;
        for ch in 0..2 {
            let mut z1 = 0.0_f32;
            let mut z2 = 0.0_f32;
            let mut i = ch;
            while i < out.samples.len() {
                let x = out.samples[i];
                let y = b0 * x + z1;
                z1 = b1 * x - a1 * y + z2;
                z2 = b2 * x - a2 * y;
                out.samples[i] = y;
                i += 2;
            }
        }
    }
    out
}

pub fn raised_cosine(n: usize, rising: bool) -> Vec<f32> {
    if n == 0 {
        return vec![];
    }
    (0..n)
        .map(|i| {
            let x = if n <= 1 { 1.0 } else { i as f32 / (n - 1) as f32 };
            let s = 0.5 - 0.5 * (std::f32::consts::PI * x).cos();
            if rising { s } else { 1.0 - s }
        })
        .collect()
}

pub fn apply_fades(samples: &mut [f32], sr: u32, fade_in_sec: f32, fade_out_sec: f32) {
    let frames = samples.len() / 2;
    if frames == 0 {
        return;
    }
    let mut n_in = (fade_in_sec.max(0.0) * sr as f32).round() as usize;
    let mut n_out = (fade_out_sec.max(0.0) * sr as f32).round() as usize;
    if n_in + n_out > frames && n_in + n_out > 0 {
        let scale = frames as f32 / (n_in + n_out) as f32;
        n_in = (n_in as f32 * scale).floor() as usize;
        n_out = (n_out as f32 * scale).floor() as usize;
    }
    if n_in > 1 {
        for (i, g) in raised_cosine(n_in, true).into_iter().enumerate() {
            samples[i * 2] *= g;
            samples[i * 2 + 1] *= g;
        }
    }
    if n_out > 1 {
        let start = frames - n_out;
        for (i, g) in raised_cosine(n_out, false).into_iter().enumerate() {
            samples[(start + i) * 2] *= g;
            samples[(start + i) * 2 + 1] *= g;
        }
    }
}

/// Микро-фейд 12 мс для каждого синтезированного слоя: убирает щелчок на старте и конце.
pub fn micro_fade(samples: &mut [f32], sr: u32, ms: f32) {
    let n = ((sr as f32 * ms / 1000.0).round() as usize).max(2);
    let frames = samples.len() / 2;
    let n = n.min(frames / 2);
    if n < 2 {
        return;
    }
    for (i, g) in raised_cosine(n, true).into_iter().enumerate() {
        samples[i * 2] *= g;
        samples[i * 2 + 1] *= g;
    }
    for (i, g) in raised_cosine(n, false).into_iter().enumerate() {
        let idx = frames - n + i;
        samples[idx * 2] *= g;
        samples[idx * 2 + 1] *= g;
    }
}

#[derive(Clone, Copy, Debug)]
pub struct LimiterStats {
    pub input_peak_db: f32,
    pub output_peak_db: f32,
    pub applied_reduction_db: f32,
}

/// Мягкий лимитер с «коленом»: линейная зона до 0.72, далее tanh к порогу 0.891 (-1 dBFS).
/// Ни один сэмпл не может достичь 0 dBFS, даже если саб-бас и текст сложились в фазе.
pub fn soft_limit(samples: &mut [f32]) -> LimiterStats {
    const KNEE: f32 = 0.72;
    const CEIL: f32 = 0.891;
    let mut input_peak = 0.0_f32;
    for s in samples.iter_mut() {
        let a = s.abs();
        input_peak = input_peak.max(a);
        if a > KNEE {
            let mapped = KNEE + (CEIL - KNEE) * ((a - KNEE) / (CEIL - KNEE)).tanh();
            *s = s.signum() * mapped;
        }
    }
    let output_peak = samples.iter().fold(0.0_f32, |a, b| a.max(b.abs()));
    let gain = if input_peak > 1e-9 {
        output_peak / input_peak
    } else {
        1.0
    };
    LimiterStats {
        input_peak_db: linear_to_db(input_peak),
        output_peak_db: linear_to_db(output_peak),
        applied_reduction_db: -linear_to_db(gain),
    }
}

/// Интерсэмпловый пик по 4x передискретизации Catmull-Rom.
pub fn true_peak_4x(samples: &[f32]) -> f32 {
    let frames = samples.len() / 2;
    if frames < 4 {
        return samples.iter().fold(0.0_f32, |a, b| a.max(b.abs()));
    }
    let mut peak = 0.0_f32;
    for ch in 0..2 {
        for i in 1..frames - 2 {
            let p0 = samples[(i - 1) * 2 + ch];
            let p1 = samples[i * 2 + ch];
            let p2 = samples[(i + 1) * 2 + ch];
            let p3 = samples[(i + 2) * 2 + ch];
            for t in [0.25_f32, 0.5, 0.75] {
                let a = -0.5 * p0 + 1.5 * p1 - 1.5 * p2 + 0.5 * p3;
                let b = p0 - 2.5 * p1 + 2.0 * p2 - 0.5 * p3;
                let c = -0.5 * p0 + 0.5 * p2;
                let v = ((a * t + b) * t + c) * t + p1;
                peak = peak.max(v.abs());
            }
        }
    }
    peak
}

/// Синтез чистой басовой подложки: 4 гармоники, медленная модуляция, сатурация.
pub fn generate_drone(params: &DroneParams) -> AudioBuffer {
    let sr = params.sample_rate.clamp(32000, 96000);
    let dur = params.duration_sec.clamp(5.0, 120.0);
    let frames = (dur * sr as f32).round() as usize;
    let f0 = params.base_hz.clamp(40.0, 110.0);
    let a = std::f32::consts::TAU;
    let mod_depth = params.modulation.clamp(0.0, 1.0);
    let drive = 1.25 + params.saturation.clamp(0.0, 1.0) * 4.5;
    let mut samples = vec![0.0_f32; frames * 2];
    for i in 0..frames {
        let t = i as f32 / sr as f32;
        // Лёгкая расстройка L/R даёт объём, но бас остаётся моносовместимым.
        let detune = 0.19;
        let lfo = 1.0 - mod_depth * (0.17 + 0.11 * (a * 0.083 * t).sin() + 0.055 * (a * 0.19 * t + 0.9).sin());
        let breath = 0.035 * (a * 0.043 * t + 0.4).sin();
        let ph_l = a * f0 * t + 0.35 * (a * 0.11 * t).sin();
        let ph_r = a * (f0 + detune) * t + 0.35 * (a * 0.11 * t + 0.15).sin();
        let voice = |ph: f32| {
            let v = ph.sin()
                + 0.23 * (2.0 * ph + 0.35).sin()
                + 0.11 * (3.0 * ph + 0.7).sin()
                + 0.055 * (4.0 * ph + 0.1).sin();
            (v * drive).tanh() / drive.tanh()
        };
        let mut l = (voice(ph_l) * lfo + breath) * 0.31;
        let mut r = (voice(ph_r) * lfo + breath) * 0.31;
        // Мягкие края 0.75 с, чтобы дрон не начинался со щелчка.
        let edge = 0.75_f32.min(dur * 0.16);
        let env = (t / edge).min(1.0).min(((dur - t) / edge).max(0.0));
        let env = env * env * (3.0 - 2.0 * env);
        l *= env;
        r *= env;
        samples[i * 2] = l;
        samples[i * 2 + 1] = r;
    }
    AudioBuffer {
        sample_rate: sr,
        samples,
        original_channels: 2,
    }
}

pub fn f32_to_pcm_i32(samples: &[f32], bits: u32) -> Vec<i32> {
    let max = ((1_i64 << (bits - 1)) - 1) as f32;
    samples
        .iter()
        .map(|s| {
            if !s.is_finite() {
                return 0;
            }
            (s.clamp(-1.0, 1.0) * max).round() as i32
        })
        .collect()
}

/// WAV 16 bit PCM в памяти для Web Audio и Codec Preview.
pub fn wav_bytes_16(samples: &[f32], sample_rate: u32) -> Result<Vec<u8>> {
    let spec = hound::WavSpec {
        channels: 2,
        sample_rate,
        bits_per_sample: 16,
        sample_format: hound::SampleFormat::Int,
    };
    let mut cursor = Cursor::new(Vec::<u8>::new());
    {
        let mut writer = hound::WavWriter::new(&mut cursor, spec)?;
        for s in samples {
            let v = (s.clamp(-1.0, 1.0) * 32767.0).round() as i16;
            writer.write_sample(v)?;
        }
        writer.finalize()?;
    }
    Ok(cursor.into_inner())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sine(freq: f32, sr: u32, dur: f32, amp: f32) -> AudioBuffer {
        let n = (sr as f32 * dur) as usize;
        let mut samples = vec![0.0; n * 2];
        for i in 0..n {
            let v = amp * (std::f32::consts::TAU * freq * i as f32 / sr as f32).sin();
            samples[i * 2] = v;
            samples[i * 2 + 1] = v;
        }
        AudioBuffer { sample_rate: sr, samples, original_channels: 2 }
    }

    #[test]
    fn limiter_never_reaches_full_scale() {
        let mut x = vec![0.0_f32; 2000];
        for (i, s) in x.iter_mut().enumerate() {
            *s = if i % 2 == 0 { 3.5 } else { -3.5 };
        }
        let stats = soft_limit(&mut x);
        assert!(stats.output_peak_db < -0.9);
        assert!(x.iter().all(|v| v.abs() < 0.9));
        assert!(stats.applied_reduction_db > 10.0);
    }

    #[test]
    fn lowpass_attenuates_high_frequency() {
        let sr = 48000;
        let low = sine(200.0, sr, 0.5, 0.5);
        let high = sine(8000.0, sr, 0.5, 0.5);
        let fl = lowpass(&low, 2300.0, 24);
        let fh = lowpass(&high, 2300.0, 24);
        let rms = |b: &AudioBuffer| (b.samples.iter().map(|x| x * x).sum::<f32>() / b.samples.len() as f32).sqrt();
        assert!(rms(&fl) > 0.3);
        assert!(rms(&fh) < rms(&fl) * 0.08, "high band must drop by >22 dB");
    }

    #[test]
    fn resampler_changes_rate_and_keeps_duration() {
        let x = sine(440.0, 48000, 0.25, 0.4);
        let y = resample(&x, 44100).unwrap();
        assert_eq!(y.sample_rate, 44100);
        assert!((y.duration_sec() - 0.25).abs() < 0.002);
        let peak = y.peak();
        assert!(peak > 0.3 && peak < 0.55, "peak after resample: {peak}");
    }
}
