use anyhow::{anyhow, bail, Result};
use sha2::{Digest, Sha256};
use std::collections::{HashMap, VecDeque};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use std::time::Instant;

use crate::audio::{self, AudioBuffer};
use crate::dsp::{self, CarveRegion, Raster, SynthSpec};
use crate::export::{self, CodecPreview};
use crate::model::*;
use crate::payload;

const LAYER_CACHE_CAPACITY: usize = 32;

struct Carrier {
    buffer: AudioBuffer,
    uid: u64,
    original_path: Option<String>,
    name: String,
    upsampled: bool,
}

struct FilteredCarrier {
    key: String,
    original: AudioBuffer,
    processed: AudioBuffer,
}

#[derive(Clone)]
struct CachedLayer {
    samples: Vec<f32>,
    raster_width: u32,
    raster_height: u32,
}

struct MixSnapshot {
    key: String,
    revision: u64,
    mix: Vec<f32>,
    bypass: Vec<f32>,
    solo: Vec<f32>,
    sample_rate: u32,
    output_peak_db: f32,
    true_peak_db: f32,
    limiter_reduction_db: f32,
}

struct CodecCache {
    key: String,
    preview: CodecPreview,
}

#[derive(Default)]
struct LayerBuild {
    keys: Vec<LayerKeyEntry>,
    warnings: Vec<String>,
    synth_ms: f32,
    failed: bool,
}

type LayerKeyEntry = (usize, Option<String>, Option<(u32, u32)>);

pub struct Engine {
    carrier: Option<Carrier>,
    next_uid: u64,
    filtered: Option<FilteredCarrier>,
    layer_cache: HashMap<String, CachedLayer>,
    layer_lru: VecDeque<String>,
    last_mix: Option<MixSnapshot>,
    codec: Option<CodecCache>,
    last_synth_ms: f32,
    next_mix_rev: u64,
}

impl Engine {
    pub fn new() -> Self {
        Self {
            carrier: None,
            next_uid: 1,
            filtered: None,
            layer_cache: HashMap::new(),
            layer_lru: VecDeque::new(),
            last_mix: None,
            codec: None,
            last_synth_ms: 0.0,
            next_mix_rev: 1,
        }
    }

    fn reset_dsp_caches(&mut self) {
        self.filtered = None;
        self.layer_cache.clear();
        self.layer_lru.clear();
        self.last_mix = None;
        self.codec = None;
        self.last_synth_ms = 0.0;
    }

    pub fn load_file(&mut self, path: &str) -> Result<LoadedAudio> {
        let buffer = audio::decode_audio(path).map_err(|e| anyhow!("{e:#}"))?;
        let name = std::path::Path::new(path)
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("audio")
            .to_string();
        self.set_carrier(buffer, Some(path.to_string()), name, false, Some(path.to_string()));
        let carrier = self.carrier.as_ref().unwrap();
        let mut info = audio::loaded_info(&carrier.buffer, carrier.original_path.clone(), carrier.name.clone(), "file");
        if carrier.upsampled {
            info.suggest_upsample = false;
        }
        Ok(info)
    }

    fn set_carrier(&mut self, buffer: AudioBuffer, original_path: Option<String>, name: String, upsampled: bool, _keep_path: Option<String>) {
        let uid = self.next_uid;
        self.next_uid += 1;
        self.reset_dsp_caches();
        self.carrier = Some(Carrier {
            buffer,
            uid,
            original_path,
            name,
            upsampled,
        });
    }

    pub fn generate_drone(&mut self, params: &DroneParams) -> Result<LoadedAudio> {
        let buffer = audio::generate_drone(params);
        let name = format!("drone_{}Hz_{}s", params.base_hz.round() as u32, params.duration_sec.round() as u32);
        self.set_carrier(buffer, None, name.clone(), false, None);
        let carrier = self.carrier.as_ref().unwrap();
        let mut info = audio::loaded_info(&carrier.buffer, None, name, "drone");
        info.suggest_upsample = false;
        Ok(info)
    }

    pub fn convert_rate(&mut self, target_rate: u32) -> Result<LoadedAudio> {
        let target = match target_rate {
            44100 | 48000 => target_rate,
            _ => bail!("Апсемплинг доступен только до 44 100 или 48 000 Гц"),
        };
        let carrier = self.carrier.as_ref().ok_or_else(|| anyhow!("Аудио ещё не загружено"))?;
        let converted = audio::resample(&carrier.buffer, target)?;
        let original_path = carrier.original_path.clone();
        let name = carrier.name.clone();
        let same = original_path.is_some();
        self.set_carrier(converted, original_path, name.clone(), true, None);
        let carrier = self.carrier.as_ref().unwrap();
        let mut info = audio::loaded_info(&carrier.buffer, if same { carrier.original_path.clone() } else { None }, name, "upsampled");
        info.suggest_upsample = false;
        Ok(info)
    }

    pub fn carrier_info(&self) -> Option<LoadedAudio> {
        let carrier = self.carrier.as_ref()?;
        let mut info = audio::loaded_info(
            &carrier.buffer,
            if carrier.original_path.is_some() { carrier.original_path.clone() } else { None },
            carrier.name.clone(),
            if carrier.upsampled { "upsampled" } else if carrier.original_path.is_some() { "file" } else { "drone" },
        );
        if carrier.upsampled {
            info.suggest_upsample = false;
        }
        Some(info)
    }

    fn effective_trim(&self, project: &Project) -> (f32, f32, f32) {
        let total = self
            .carrier
            .as_ref()
            .map(|c| c.buffer.duration_sec())
            .unwrap_or(0.0);
        let start = project.filters.trim_start_sec.clamp(0.0, (total - 0.1).max(0.0));
        let mut end = if project.filters.trim_end_sec <= 0.0 {
            total
        } else {
            project.filters.trim_end_sec.clamp(0.0, total)
        };
        if end <= start + 0.1 {
            end = total;
        }
        let start = start.min((end - 0.1).max(0.0));
        (start, end, total)
    }

    fn ensure_filtered(&mut self, project: &Project) -> Result<()> {
        let carrier = self.carrier.as_ref().ok_or_else(|| anyhow!("Сначала загрузите аудио или создайте дрон"))?;
        let (trim_start, trim_end, _) = self.effective_trim(project);
        let clip_duration = (trim_end - trim_start).max(0.05);
        let mut carve_regions: Vec<CarveRegion> = Vec::new();
        if project.filters.spectral_carve {
            let frequency_limit = (carrier.buffer.sample_rate as f32 * 0.5 - 500.0).max(70.0);
            for layer in &project.layers {
                if layer.muted || matches!(layer.kind, PayloadKind::None) || payload::is_empty_content(layer) {
                    continue;
                }
                if !layer.start_sec.is_finite()
                    || !layer.duration_sec.is_finite()
                    || !layer.min_hz.is_finite()
                    || !layer.max_hz.is_finite()
                {
                    continue;
                }
                let start = layer.start_sec.clamp(0.0, clip_duration);
                let end = (layer.start_sec + layer.duration_sec).clamp(start, clip_duration);
                if end - start < 0.02 {
                    continue;
                }
                let min_hz = layer.min_hz.clamp(20.0, frequency_limit - 50.0);
                let max_hz = layer.max_hz.clamp(min_hz + 50.0, frequency_limit);
                carve_regions.push(CarveRegion { start_sec: start, end_sec: end, min_hz, max_hz });
            }
        }
        let key = serde_json::to_string(&(
            carrier.uid,
            trim_start,
            trim_end,
            project.filters.low_pass_enabled,
            project.filters.low_pass_hz,
            project.filters.low_pass_slope,
            project.filters.spectral_carve,
            &carve_regions,
        ))?;
        if self.filtered.as_ref().is_some_and(|f| f.key == key) {
            return Ok(());
        }
        let original = audio::trim(&carrier.buffer, trim_start, trim_end);
        let mut processed = original.clone();
        if project.filters.low_pass_enabled {
            processed = audio::lowpass(&processed, project.filters.low_pass_hz, project.filters.low_pass_slope);
        }
        if project.filters.spectral_carve && !carve_regions.is_empty() {
            processed = dsp::spectral_carve(&processed, &carve_regions);
        }
        self.filtered = Some(FilteredCarrier { key, original, processed });
        Ok(())
    }

    fn layer_key(layer: &Layer, project: &Project, sr: u32) -> String {
        #[derive(serde::Serialize)]
        struct Key<'a> {
            id: u32,
            kind: &'a PayloadKind,
            text: &'a str,
            font_id: &'a str,
            font_size: f32,
            tracking: f32,
            line_height: f32,
            outline: f32,
            image_path: &'a Option<String>,
            invert: bool,
            brightness: f32,
            contrast: f32,
            gamma: f32,
            min_hz: f32,
            max_hz: f32,
            duration_sec: f32,
            log_compensate: bool,
            flip_h: bool,
            flip_v: bool,
            brush_hash: String,
            sr: u32,
            stereo_width: f32,
            phase_seed: u32,
        }
        let k = Key {
            id: layer.id,
            kind: &layer.kind,
            text: &layer.text,
            font_id: &layer.font_id,
            font_size: layer.font_size,
            tracking: layer.tracking,
            line_height: layer.line_height,
            outline: layer.outline,
            image_path: &layer.image_path,
            invert: layer.invert,
            brightness: layer.brightness,
            contrast: layer.contrast,
            gamma: layer.gamma,
            min_hz: layer.min_hz,
            max_hz: layer.max_hz,
            duration_sec: layer.duration_sec,
            log_compensate: layer.log_compensate,
            flip_h: layer.flip_h,
            flip_v: layer.flip_v,
            brush_hash: if matches!(layer.kind, PayloadKind::Brush) {
                format!("{:x}", Sha256::digest(layer.brush_mask.as_bytes()))
            } else {
                String::new()
            },
            sr,
            stereo_width: project.stereo_width,
            phase_seed: project.phase_seed,
        };
        serde_json::to_string(&k).unwrap_or_default()
    }

    fn touch_lru(&mut self, key: &str, min_capacity: usize) {
        self.layer_lru.retain(|k| k != key);
        self.layer_lru.push_back(key.to_string());
        while self.layer_lru.len() > LAYER_CACHE_CAPACITY.max(min_capacity) {
            if let Some(oldest) = self.layer_lru.pop_front() {
                self.layer_cache.remove(&oldest);
            }
        }
    }

    fn ensure_layers(&mut self, project: &Project, clip_duration: f32, sr: u32, cancel: &(dyn Fn() -> bool + Sync)) -> Result<LayerBuild> {
        let mut build = LayerBuild::default();
        let min_capacity = project.layers.len();
        for (idx, layer) in project.layers.iter().enumerate() {
            if cancel() {
                bail!("cancelled");
            }
            if layer.muted || matches!(layer.kind, PayloadKind::None) || payload::is_empty_content(layer) {
                build.keys.push((idx, None, None));
                continue;
            }
            if let Err(e) = dsp::validate_frequency_range(layer.min_hz, layer.max_hz, sr) {
                build.warnings.push(format!("Слой {}: {e}", idx + 1));
                build.failed = true;
                build.keys.push((idx, None, None));
                continue;
            }
            if layer.start_sec < 0.0 || layer.duration_sec < 0.12 {
                build.warnings.push(format!("Слой {}: некорректная позиция или длительность", idx + 1));
                build.failed = true;
                build.keys.push((idx, None, None));
                continue;
            }
            if layer.start_sec >= clip_duration {
                build.warnings.push(format!("Слой {} начинается за пределами рабочего фрагмента", idx + 1));
            } else if layer.start_sec + layer.duration_sec > clip_duration + 0.01 {
                build.warnings.push(format!("Слой {} выходит за границу рабочего фрагмента и будет обрезан при экспорте", idx + 1));
            }
            let key = Self::layer_key(layer, project, sr);
            if self.layer_cache.contains_key(&key) {
                self.touch_lru(&key, min_capacity);
                if let Some(entry) = self.layer_cache.get(&key) {
                    build.keys.push((idx, Some(key.clone()), Some((entry.raster_width, entry.raster_height))));
                }
                continue;
            }
            let raster = match payload::build_raster(layer) {
                Ok(r) => r,
                Err(e) => {
                    build.warnings.push(format!("Слой {}: {e}", idx + 1));
                    build.failed = true;
                    build.keys.push((idx, None, None));
                    continue;
                }
            };
            let spec = SynthSpec {
                sample_rate: sr,
                min_hz: layer.min_hz,
                max_hz: layer.max_hz,
                duration_sec: layer.duration_sec,
                stereo_width: project.stereo_width,
                log_compensate: layer.log_compensate,
                phase_seed: project.phase_seed,
                layer_id: layer.id,
            };
            let synth_start = Instant::now();
            let samples = match dsp::synthesize_layer(&raster, &spec, cancel) {
                Ok(s) => s,
                Err(e) if e.to_string().contains("cancelled") => bail!("cancelled"),
                Err(e) => {
                    build.warnings.push(format!("Слой {}: {e}", idx + 1));
                    build.failed = true;
                    build.keys.push((idx, None, None));
                    continue;
                }
            };
            build.synth_ms += synth_start.elapsed().as_secs_f32() * 1000.0;
            let rw = raster.width as u32;
            let rh = raster.height as u32;
            self.layer_cache.insert(key.clone(), CachedLayer { samples, raster_width: rw, raster_height: rh });
            self.touch_lru(&key, min_capacity);
            build.keys.push((idx, Some(key), Some((rw, rh))));
        }
        Ok(build)
    }

    fn ensure_mix(&mut self, project: &Project, build: &LayerBuild) -> Result<()> {
        let carrier = self.carrier.as_ref().ok_or_else(|| anyhow!("Нет аудио"))?;
        let key = format!("{}:{}", carrier.uid, serde_json::to_string(project)?);
        if self.last_mix.as_ref().is_some_and(|m| m.key == key) {
            return Ok(());
        }
        let filtered = self.filtered.as_ref().ok_or_else(|| anyhow!("Подложка не подготовлена"))?;
        let sr = filtered.processed.sample_rate;
        let frames = filtered.processed.frames();
        let gain = 10.0_f32.powf(project.payload_gain_db.clamp(-48.0, 0.0) / 20.0);
        let mut solo = vec![0.0_f32; frames * 2];
        for (idx, key, _) in &build.keys {
            if let Some(k) = key {
                if let Some(entry) = self.layer_cache.get(k) {
                    let start_frame = (project.layers[*idx].start_sec.max(0.0) * sr as f32).round() as usize;
                    dsp::add_layer_at(&mut solo, &entry.samples, start_frame, gain);
                }
            }
        }
        let carrier_gain = 10.0_f32.powf(project.carrier_gain_db.clamp(-24.0, 12.0) / 20.0);
        let mut mix: Vec<f32> = filtered.processed.samples.iter().map(|v| *v * carrier_gain).collect();
        for (m, p) in mix.iter_mut().zip(solo.iter()) {
            *m += *p;
        }
        let mut bypass: Vec<f32> = filtered.processed.samples.iter().map(|v| *v * carrier_gain).collect();
        audio::apply_fades(&mut mix, sr, project.filters.fade_in_sec, project.filters.fade_out_sec);
        audio::apply_fades(&mut solo, sr, project.filters.fade_in_sec, project.filters.fade_out_sec);
        audio::apply_fades(&mut bypass, sr, project.filters.fade_in_sec, project.filters.fade_out_sec);
        let stats = audio::soft_limit(&mut mix);
        audio::soft_limit(&mut solo);
        audio::soft_limit(&mut bypass);
        let true_peak_db = 20.0 * audio::true_peak_4x(&mix).max(1e-10).log10();
        let revision = self.next_mix_rev;
        self.next_mix_rev += 1;
        self.last_mix = Some(MixSnapshot {
            key,
            revision,
            mix,
            bypass,
            solo,
            sample_rate: sr,
            output_peak_db: stats.output_peak_db,
            true_peak_db,
            limiter_reduction_db: stats.applied_reduction_db,
        });
        Ok(())
    }

    fn ensure_codec(&mut self, preset: &str) -> Result<()> {
        let mix = self.last_mix.as_ref().ok_or_else(|| anyhow!("Микс ещё не готов"))?;
        let key = format!("{}:{preset}", mix.key);
        if self.codec.as_ref().is_some_and(|c| c.key == key) {
            return Ok(());
        }
        let buffer = AudioBuffer {
            sample_rate: mix.sample_rate,
            samples: mix.mix.clone(),
            original_channels: 2,
        };
        let preview = export::codec_preview(&buffer, preset).map_err(|e| anyhow!("{e:#}"))?;
        self.codec = Some(CodecCache { key, preview });
        Ok(())
    }

    fn readability(
        &self,
        project: &Project,
        build: &LayerBuild,
        sr: u32,
        gain_linear: f32,
        carrier_gain_linear: f32,
    ) -> Vec<LayerReading> {
        let Some(filtered) = self.filtered.as_ref() else {
            return vec![];
        };
        let mut readings = Vec::new();
        for (idx, key, _) in &build.keys {
            let (Some(key), Some(layer)) = (key, project.layers.get(*idx)) else {
                continue;
            };
            let Some(entry) = self.layer_cache.get(key) else {
                continue;
            };
            if entry.samples.iter().all(|v| v.abs() < 1e-7) {
                continue;
            }
            readings.push(dsp::readability_reading(
                layer.id,
                &entry.samples,
                &filtered.processed.samples,
                sr,
                layer.start_sec,
                layer.duration_sec,
                layer.min_hz,
                layer.max_hz,
                gain_linear,
                carrier_gain_linear,
            ));
        }
        readings
    }

    /// Главный рендер: кэши → микширование → (опционально) codec round-trip → бинарная спектрограмма.
    pub fn render(&mut self, req: &RenderRequest, cancel: &(dyn Fn() -> bool + Sync), epoch: u64) -> Result<Vec<u8>> {
        let started = Instant::now();
        if cancel() {
            bail!("cancelled");
        }
        let fft_size = match req.fft_size {
            1024 | 2048 | 4096 | 8192 => req.fft_size as usize,
            _ => 2048,
        };
        if self.carrier.is_none() {
            bail!("Сначала загрузите аудио");
        }
        let (trim_start, trim_end, total_src) = self.effective_trim(&req.project);
        let clip_duration = (trim_end - trim_start).max(0.05);
        let _ = total_src;
        self.ensure_filtered(&req.project)?;
        if cancel() {
            bail!("cancelled");
        }
        let sr = self.filtered.as_ref().unwrap().processed.sample_rate;
        let build = self.ensure_layers(&req.project, clip_duration, sr, cancel)?;
        if cancel() {
            bail!("cancelled");
        }
        self.ensure_mix(&req.project, &build)?;
        let mut warnings = build.warnings.clone();
        let gain_linear = 10.0_f32.powf(req.project.payload_gain_db.clamp(-48.0, 0.0) / 20.0);
        let carrier_gain_linear = 10.0_f32.powf(req.project.carrier_gain_db.clamp(-24.0, 12.0) / 20.0);
        let readings = self.readability(&req.project, &build, sr, gain_linear, carrier_gain_linear);
        let overall = if readings.iter().any(|r| r.level == "dim") {
            readings.iter().find(|r| r.level == "dim").cloned()
        } else if readings.iter().any(|r| r.level == "bright") {
            readings.iter().find(|r| r.level == "bright").cloned()
        } else {
            readings.first().cloned()
        };
        if let Some(m) = self.last_mix.as_ref() {
            if m.limiter_reduction_db > 0.1 {
                warnings.push(format!(
                    "Лимитер смягчил пики на {:.1} дБ: пик до лимитера {:.1} dBFS",
                    m.limiter_reduction_db,
                    m.output_peak_db + m.limiter_reduction_db
                ));
            }
        }
        // Толщина штрихов против разрешения выбранного FFT.
        for (idx, _, dims) in &build.keys {
            let (Some(layer), Some((rw, rh))) = (req.project.layers.get(*idx), dims) else {
                continue;
            };
            let raster = Raster { width: *rw as usize, height: *rh as usize, data: vec![1.0; (*rw * *rh) as usize] };
            let stroke_hz = payload::estimated_stroke_hz(layer, &raster, sr);
            let bin_hz = sr as f32 / fft_size as f32;
            if stroke_hz < bin_hz * 1.05 && matches!(layer.kind, PayloadKind::Text | PayloadKind::Morse) {
                warnings.push(format!(
                    "Слой {}: штрихи тоньше разрешения FFT ({:.0} Гц). Уменьшите FFT, увеличьте диапазон частот или толщину.",
                    idx + 1, bin_hz
                ));
            }
        }

        let mut active_preview = "mix".to_string();
        let mut codec_meta: Option<CodecMeta> = None;
        if req.use_codec {
            match self.ensure_codec(&req.codec_preset) {
                Ok(()) => {
                    active_preview = "codec".into();
                    codec_meta = self.codec.as_ref().map(|c| c.preview.meta.clone());
                }
                Err(e) => warnings.push(format!("Codec Preview недоступен: {e}")),
            }
        }
        let width = req.preview_width.clamp(240, 1800) as usize;
        let height = fft_size / 2;
        let start_sec = req.view_start_sec.clamp(0.0, (clip_duration - 0.01).max(0.0));
        let end_sec = req.view_end_sec.clamp(start_sec + 0.01, clip_duration);

        let cancel_closure = || cancel();
        let (right_bytes, original_bytes) = {
            let snapshot = self.last_mix.as_ref().unwrap();
            let right = if active_preview == "codec" {
                let decoded = &self.codec.as_ref().unwrap().preview.decoded;
                dsp::spectrogram_bytes(
                    decoded,
                    start_sec,
                    end_sec,
                    width,
                    fft_size,
                    req.window,
                    &cancel_closure,
                )
            } else {
                dsp::spectrogram_bytes_slice(
                    &snapshot.mix,
                    sr,
                    start_sec,
                    end_sec,
                    width,
                    fft_size,
                    req.window,
                    &cancel_closure,
                )
            }
            .map_err(|e| anyhow!("{e:#}"))?;
            let left = if req.split {
                let filtered = self.filtered.as_ref().unwrap();
                Some(
                    dsp::spectrogram_bytes(
                        &filtered.original,
                        start_sec,
                        end_sec,
                        width,
                        fft_size,
                        req.window,
                        &cancel_closure,
                    )
                    .map_err(|e| anyhow!("{e:#}"))?,
                )
            } else {
                None
            };
            (right, left)
        };
        if cancel() {
            bail!("cancelled");
        }
        let snapshot = self.last_mix.as_ref().unwrap();
        let layer_rasters = build
            .keys
            .iter()
            .filter_map(|(idx, _, dims)| {
                dims.map(|(w, h)| RasterInfo {
                    layer_id: req.project.layers.get(*idx).map(|l| l.id).unwrap_or(0),
                    width: w,
                    height: h,
                })
            })
            .collect();
        let meta = RenderMeta {
            render_id: epoch,
            audio_revision: snapshot.revision,
            width: width as u32,
            height: height as u32,
            has_original: req.split,
            sample_rate: sr,
            duration_sec: clip_duration,
            nyquist_hz: sr as f32 * 0.5,
            max_freq_hz: sr as f32 * 0.5 - 500.0,
            peak_db: snapshot.output_peak_db,
            true_peak_db: snapshot.true_peak_db,
            readability: overall,
            layer_readings: readings,
            layer_rasters,
            warnings,
            render_ms: started.elapsed().as_secs_f32() * 1000.0,
            synth_ms: build.synth_ms,
            active_preview,
            codec: codec_meta,
        };
        let json = serde_json::to_vec(&meta)?;
        let mut out = Vec::with_capacity(12 + json.len() + right_bytes.len() + original_bytes.as_ref().map(|b| b.len()).unwrap_or(0));
        out.extend_from_slice(b"SSG1");
        out.extend_from_slice(&(json.len() as u32).to_le_bytes());
        out.extend_from_slice(&(width as u32).to_le_bytes());
        out.extend_from_slice(&(height as u32).to_le_bytes());
        out.extend_from_slice(&json);
        out.extend_from_slice(&right_bytes);
        if let Some(left) = original_bytes {
            out.extend_from_slice(&left);
        }
        Ok(out)
    }

    pub fn playback(&mut self, mode: &str, use_codec: bool, codec_preset: &str) -> Result<Vec<u8>> {
        if use_codec && mode == "mix" {
            self.ensure_codec(codec_preset)?;
        }
        let snapshot = self.last_mix.as_ref().ok_or_else(|| anyhow!("Микс ещё не готов"))?;
        let samples: &[f32] = if use_codec && mode == "mix" {
            &self.codec.as_ref().ok_or_else(|| anyhow!("Codec Preview не готов"))?.preview.decoded.samples
        } else {
            match mode {
                "mix" => &snapshot.mix,
                "solo" => &snapshot.solo,
                "bypass" => &snapshot.bypass,
                _ => bail!("Неизвестный режим воспроизведения"),
            }
        };
        audio::wav_bytes_16(samples, snapshot.sample_rate)
    }

    pub fn export(
        &mut self,
        project: &Project,
        options: &ExportOptions,
        output_path: &str,
        cancel: &(dyn Fn() -> bool + Sync),
    ) -> Result<ExportResult> {
        let carrier = self.carrier.as_ref().ok_or_else(|| anyhow!("Нет аудио для экспорта"))?;
        let source_path = carrier.original_path.clone();
        let source_rate = carrier.buffer.sample_rate;
        if let Some(src) = &source_path {
            if same_file_path(src, output_path) {
                bail!("Нельзя перезаписать исходный аудиофайл. Выберите другое имя, например с суффиксом _encoded.");
            }
        }
        let (trim_start, trim_end, _) = self.effective_trim(project);
        let clip_duration = (trim_end - trim_start).max(0.05);
        self.ensure_filtered(project)?;
        if options.bypass_payload {
            let filtered = self.filtered.as_ref().ok_or_else(|| anyhow!("Подложка не подготовлена"))?;
            let sr = filtered.processed.sample_rate;
            let carrier_gain = 10.0_f32.powf(project.carrier_gain_db.clamp(-24.0, 12.0) / 20.0);
            let mut samples: Vec<f32> = filtered.processed.samples.iter().map(|v| *v * carrier_gain).collect();
            audio::apply_fades(&mut samples, sr, project.filters.fade_in_sec, project.filters.fade_out_sec);
            audio::soft_limit(&mut samples);
            let path = std::path::PathBuf::from(output_path);
            return export::export_final(&path, &samples, sr, source_path.as_deref(), options);
        }
        let build = self.ensure_layers(project, clip_duration, source_rate, cancel)?;
        if build.failed || !build.warnings.is_empty() {
            let reason = if build.warnings.is_empty() {
                "не удалось подготовить один из слоёв".to_string()
            } else {
                build.warnings.join("; ")
            };
            bail!("Экспорт остановлен, чтобы не потерять данные: {reason}");
        }
        self.ensure_mix(project, &build)?;
        let snapshot = self.last_mix.as_ref().unwrap();
        let samples = snapshot.mix.clone();
        let sr = snapshot.sample_rate;
        let path = std::path::PathBuf::from(output_path);
        export::export_final(&path, &samples, sr, source_path.as_deref(), options)
    }
}

fn same_file_path(a: &str, b: &str) -> bool {
    let norm = |p: &std::path::Path| -> String {
        let resolved = std::fs::canonicalize(p).unwrap_or_else(|_| {
            let parent = p.parent().unwrap_or_else(|| std::path::Path::new("."));
            let parent = std::fs::canonicalize(parent).unwrap_or_else(|_| parent.to_path_buf());
            parent.join(p.file_name().unwrap_or_default())
        });
        let s = resolved.to_string_lossy().replace('\\', "/");
        if cfg!(target_os = "windows") { s.to_lowercase() } else { s }
    };
    norm(std::path::Path::new(a)) == norm(std::path::Path::new(b))
}

/// Разделяемое состояние Tauri: DSP-движок под мьютексом и счётчик поколений для отмены.
pub struct AppState {
    pub engine: Arc<std::sync::Mutex<Engine>>,
    pub render_generation: Arc<AtomicU64>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            engine: Arc::new(std::sync::Mutex::new(Engine::new())),
            render_generation: Arc::new(AtomicU64::new(0)),
        }
    }
}

impl Default for AppState {
    fn default() -> Self {
        Self::new()
    }
}

impl Default for Engine {
    fn default() -> Self {
        Self::new()
    }
}

pub fn ensure_success<T>(result: Result<T>, context: &str) -> Result<T, String> {
    result.map_err(|e| {
        let text = format!("{e:#}");
        if text.contains("cancelled") {
            "cancelled".into()
        } else {
            format!("{context}: {text}")
        }
    })
}

pub fn bump_generation(state: &AppState) -> u64 {
    state.render_generation.fetch_add(1, Ordering::SeqCst) + 1
}

#[cfg(test)]
mod tests {
    use super::*;
    use base64::Engine as _;
    use crate::export::inspect_tags;
    use std::path::PathBuf;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_dir(label: &str) -> PathBuf {
        let stamp = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let dir = std::env::temp_dir().join(format!("spectrostego_{label}_{}_{}", std::process::id(), stamp));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn demo_engine() -> Engine {
        let mut engine = Engine::new();
        let info = engine
            .generate_drone(&DroneParams {
                base_hz: 62.0,
                duration_sec: 6.0,
                modulation: 0.5,
                saturation: 0.25,
                sample_rate: 44100,
            })
            .unwrap();
        assert_eq!(info.sample_rate, 44100);
        assert_eq!(info.channels, 2);
        assert!(!info.suggest_upsample);
        engine
    }

    fn demo_project() -> Project {
        let mut layer = Layer::new_text(1);
        layer.text = "HI".into();
        layer.font_size = 118.0;
        layer.start_sec = 0.35;
        layer.duration_sec = 1.4;
        layer.min_hz = 5200.0;
        layer.max_hz = 11200.0;
        Project {
            filters: CarrierFilters {
                low_pass_enabled: false,
                low_pass_hz: 2300.0,
                low_pass_slope: 24,
                spectral_carve: false,
                trim_start_sec: 0.0,
                trim_end_sec: 0.0,
                fade_in_sec: 0.03,
                fade_out_sec: 0.04,
            },
            layers: vec![layer],
            payload_gain_db: -20.0,
            stereo_width: 0.0,
            carrier_gain_db: 0.0,
            phase_seed: 0x51a7,
        }
    }

    fn request(project: Project, use_codec: bool) -> RenderRequest {
        RenderRequest {
            project,
            fft_size: 2048,
            window: WindowKind::Hann,
            view_start_sec: 0.0,
            view_end_sec: 6.0,
            preview_width: 760,
            split: true,
            use_codec,
            codec_preset: "mp3_128".into(),
        }
    }

    fn decode_header(binary: &[u8]) -> RenderMeta {
        assert_eq!(&binary[..4], b"SSG1");
        let json_len = u32::from_le_bytes(binary[4..8].try_into().unwrap()) as usize;
        serde_json::from_slice(&binary[16..16 + json_len]).unwrap()
    }

    fn wav_export(bypass_payload: bool) -> ExportOptions {
        ExportOptions {
            format: "wav".into(),
            bit_depth: 16,
            sample_rate: 44100,
            strip_metadata: true,
            tags: vec![],
            bypass_payload,
        }
    }

    fn brush_mask_region(x0: usize, x1: usize, y0: usize, y1: usize) -> String {
        let mut mask = vec![0u8; payload::BRUSH_WIDTH * payload::BRUSH_HEIGHT];
        for y in y0..y1 {
            for x in x0..x1 {
                mask[y * payload::BRUSH_WIDTH + x] = 255;
            }
        }
        base64::engine::general_purpose::STANDARD.encode(mask)
    }

    fn assert_samples_close(actual: &[f32], expected: &[f32]) {
        assert_eq!(actual.len(), expected.len());
        let max = actual.iter().zip(expected).map(|(a, b)| (a - b).abs()).fold(0.0_f32, f32::max);
        assert!(max < 1e-4, "max sample diff {max}");
    }

    #[test]
    fn render_cache_reuses_layers_when_only_offset_and_gain_change() {
        let mut engine = demo_engine();
        let project = demo_project();
        let first_binary = engine.render(&request(project.clone(), false), &|| false, 1).unwrap();
        let first = decode_header(&first_binary);
        assert!(first.synth_ms > 0.0, "первый синтез должен быть учтён");
        assert!(first.has_original);
        assert_eq!(first.width, 760);
        assert_eq!(first.height, 1024);
        assert!(first.peak_db < 0.0, "пик должен быть ниже 0 dBFS");
        let payload_bytes = first.width as usize * first.height as usize;
        let json_len = u32::from_le_bytes(first_binary[4..8].try_into().unwrap()) as usize;
        assert_eq!(first_binary.len(), 16 + json_len + payload_bytes * 2);
        let right_start = 16 + json_len;
        let right = &first_binary[right_start..right_start + payload_bytes];
        let left = &first_binary[right_start + payload_bytes..];
        assert!(right.iter().filter(|b| **b > 80).count() > 500, "на спектрограмме должен быть виден слой");
        assert!(left.iter().any(|b| *b > 80), "исходная подложка должна быть видна слева");

        let mut moved = project.clone();
        moved.layers[0].start_sec += 0.4;
        moved.payload_gain_db = -24.0;
        let second_binary = engine.render(&request(moved, false), &|| false, 2).unwrap();
        let second = decode_header(&second_binary);
        assert_eq!(second.synth_ms, 0.0, "смещение и громкость не должны запускать повторный ISTFT");
        assert!(second.audio_revision > first.audio_revision);
        assert!(second.peak_db < 0.0);
    }

    #[test]
    fn export_strips_all_tags_and_can_write_custom_ones() {
        let mut engine = demo_engine();
        let project = demo_project();
        let dir = temp_dir("export");
        let clean_path = dir.join("clean.flac");
        let clean = engine
            .export(
                &project,
                &ExportOptions {
                    format: "flac".into(),
                    bit_depth: 16,
                    sample_rate: 44100,
                    strip_metadata: true,
                    tags: vec![],
                    bypass_payload: false,
                },
                clean_path.to_str().unwrap(),
                &|| false,
            )
            .unwrap();
        assert!(clean.metadata_clean);
        assert!(clean.tags_written.is_empty());
        assert!(clean.peak_db < 0.0);
        let header = std::fs::read(&clean_path).unwrap();
        assert_eq!(&header[..4], b"fLaC");
        assert!(inspect_tags(&clean_path).unwrap().is_empty(), "в очищенном FLAC не должно быть тегов");
        let decoded = audio::decode_audio(clean_path.to_str().unwrap()).unwrap();
        assert_eq!(decoded.sample_rate, 44100);
        assert!((decoded.duration_sec() - 6.0).abs() < 0.08);
        assert!(decoded.peak() < 0.95);

        let tagged_path = dir.join("custom.flac");
        let tagged = engine
            .export(
                &project,
                &ExportOptions {
                    format: "flac".into(),
                    bit_depth: 24,
                    sample_rate: 44100,
                    strip_metadata: true,
                    tags: vec![TagEntry { key: "COMMENT".into(), value: "false trail".into() }],
                    bypass_payload: false,
                },
                tagged_path.to_str().unwrap(),
                &|| false,
            )
            .unwrap();
        assert!(!tagged.metadata_clean);
        assert_eq!(tagged.tags_written.len(), 1);
        let tags = inspect_tags(&tagged_path).unwrap();
        assert!(tags.iter().any(|t| t.contains("false trail")), "tags={tags:?}");
        assert!(!tags.iter().any(|t| t.contains("Russo") || t.contains("encoder")));

        let wav_path = dir.join("clean24.wav");
        let wav = engine
            .export(
                &project,
                &ExportOptions {
                    format: "wav".into(),
                    bit_depth: 24,
                    sample_rate: 48000,
                    strip_metadata: true,
                    tags: vec![],
                    bypass_payload: false,
                },
                wav_path.to_str().unwrap(),
                &|| false,
            )
            .unwrap();
        assert!(wav.metadata_clean);
        assert_eq!(wav.sample_rate, 48000);
        assert_eq!(wav.bit_depth, 24);
        let reader = hound::WavReader::open(&wav_path).unwrap();
        let spec = reader.spec();
        assert_eq!(spec.sample_rate, 48000);
        assert_eq!(spec.bits_per_sample, 24);
        assert_eq!(spec.channels, 2);
        assert!(inspect_tags(&wav_path).unwrap().is_empty());

        let tagged_wav_path = dir.join("custom.wav");
        let tagged_wav = engine
            .export(
                &project,
                &ExportOptions {
                    format: "wav".into(),
                    bit_depth: 16,
                    sample_rate: 44100,
                    strip_metadata: true,
                    tags: vec![
                        TagEntry { key: "TITLE".into(), value: "Tagged carrier".into() },
                        TagEntry { key: "COMMENT".into(), value: "second tag".into() },
                    ],
                    bypass_payload: false,
                },
                tagged_wav_path.to_str().unwrap(),
                &|| false,
            )
            .unwrap();
        assert_eq!(tagged_wav.tags_written.len(), 2);
        let tags = inspect_tags(&tagged_wav_path).unwrap();
        assert!(tags.iter().any(|tag| tag.contains("Tagged carrier")), "tags={tags:?}");
        assert!(tags.iter().any(|tag| tag.contains("second tag")), "tags={tags:?}");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn original_file_cannot_be_overwritten() {
        let dir = temp_dir("overwrite");
        let source_path = dir.join("source.wav");
        let bytes = audio::wav_bytes_16(&vec![0.0_f32; 44100 * 2], 44100).unwrap();
        std::fs::write(&source_path, bytes).unwrap();
        let mut engine = Engine::new();
        let info = engine.load_file(source_path.to_str().unwrap()).unwrap();
        assert_eq!(info.name, "source.wav");
        let project = Project {
            filters: CarrierFilters {
                low_pass_enabled: false,
                trim_end_sec: 1.0,
                ..CarrierFilters::default()
            },
            layers: vec![{
                let mut l = Layer::new_text(1);
                l.start_sec = 0.05;
                l.duration_sec = 0.5;
                l.max_hz = 10000.0;
                l
            }],
            payload_gain_db: -24.0,
            stereo_width: 0.0,
            carrier_gain_db: 0.0,
            phase_seed: 7,
        };
        let err = engine
            .export(
                &project,
                &ExportOptions {
                    format: "wav".into(),
                    bit_depth: 16,
                    sample_rate: 44100,
                    strip_metadata: true,
                    tags: vec![],
                    bypass_payload: false,
                },
                source_path.to_str().unwrap(),
                &|| false,
            )
            .unwrap_err()
            .to_string();
        assert!(err.contains("Нельзя перезаписать исходный"), "err={err}");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn codec_preview_is_real_mp3_roundtrip() {
        let mut engine = demo_engine();
        let project = demo_project();
        let binary = engine.render(&request(project, true), &|| false, 9).unwrap();
        let meta = decode_header(&binary);
        assert_eq!(meta.active_preview, "codec");
        let codec = meta.codec.expect("codec meta");
        assert!(codec.codec.contains("MP3"));
        assert_eq!(codec.bitrate_kbps, 128);
        assert!(codec.encoded_kb > 30);
        assert!(meta.warnings.iter().all(|w| !w.contains("Codec Preview недоступен")));
        let wav = engine.playback("mix", true, "mp3_128").unwrap();
        assert_eq!(&wav[..4], b"RIFF");
        assert_eq!(&wav[8..12], b"WAVE");
    }

    #[test]
    fn muted_and_none_layers_export_clean_carrier() {
        let mut engine = demo_engine();
        let dir = temp_dir("clean_export");

        let mut muted_project = demo_project();
        muted_project.layers[0].muted = true;
        let binary = engine.render(&request(muted_project.clone(), false), &|| false, 21).unwrap();
        let meta = decode_header(&binary);
        assert!(meta.readability.is_none());
        assert!(meta.layer_rasters.is_empty());
        assert!(meta.warnings.is_empty(), "warnings={:?}", meta.warnings);
        let muted_mix = engine.playback("mix", false, "mp3_128").unwrap();
        let muted_bypass = engine.playback("bypass", false, "mp3_128").unwrap();
        assert_eq!(muted_mix, muted_bypass, "muted layer must not change the mix");
        let muted_path = dir.join("muted.wav");
        engine.export(&muted_project, &wav_export(false), muted_path.to_str().unwrap(), &|| false).unwrap();
        let muted_file = audio::decode_audio(muted_path.to_str().unwrap()).unwrap();
        let expected = audio::decode_audio_bytes(muted_bypass, "wav").unwrap();
        assert_samples_close(&muted_file.samples, &expected.samples);

        let mut none_project = demo_project();
        none_project.layers[0].kind = PayloadKind::None;
        let binary = engine.render(&request(none_project.clone(), false), &|| false, 22).unwrap();
        let meta = decode_header(&binary);
        assert!(meta.readability.is_none());
        assert!(meta.layer_rasters.is_empty());
        assert_eq!(
            engine.playback("mix", false, "mp3_128").unwrap(),
            engine.playback("bypass", false, "mp3_128").unwrap(),
            "none layer must not change the mix"
        );
        let none_path = dir.join("none.wav");
        engine.export(&none_project, &wav_export(false), none_path.to_str().unwrap(), &|| false).unwrap();
        let none_file = audio::decode_audio(none_path.to_str().unwrap()).unwrap();
        assert_samples_close(&none_file.samples, &expected.samples);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn bypass_export_does_not_replace_cached_mix() {
        let mut engine = demo_engine();
        let project = demo_project();
        engine.render(&request(project.clone(), false), &|| false, 23).unwrap();
        let mix_before = engine.playback("mix", false, "mp3_128").unwrap();
        let bypass_before = engine.playback("bypass", false, "mp3_128").unwrap();
        assert_ne!(mix_before, bypass_before, "active payload must be present in the mix");

        let dir = temp_dir("bypass_export");
        let path = dir.join("bypass.wav");
        engine.export(&project, &wav_export(true), path.to_str().unwrap(), &|| false).unwrap();
        let mix_after = engine.playback("mix", false, "mp3_128").unwrap();
        assert_eq!(mix_before, mix_after, "clean export must not replace the cached mix");
        let exported = audio::decode_audio(path.to_str().unwrap()).unwrap();
        let expected = audio::decode_audio_bytes(bypass_before, "wav").unwrap();
        assert_samples_close(&exported.samples, &expected.samples);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn carrier_gain_changes_bypass_and_snr_without_resynth() {
        let mut engine = demo_engine();
        let project = demo_project();
        let first = decode_header(&engine.render(&request(project.clone(), false), &|| false, 24).unwrap());
        assert!(first.synth_ms > 0.0, "первый синтез должен быть учтён");
        let base_bypass = audio::decode_audio_bytes(engine.playback("bypass", false, "mp3_128").unwrap(), "wav").unwrap();
        let base_rms = dsp::rms_dbfs(&base_bypass.samples);
        let base_snr = first.layer_readings[0].snr_db;

        let mut quiet = project;
        quiet.carrier_gain_db = -12.0;
        let second = decode_header(&engine.render(&request(quiet, false), &|| false, 25).unwrap());
        assert_eq!(second.synth_ms, 0.0, "смена Carrier Gain не должна запускать синтез слоёв");
        assert!(second.audio_revision > first.audio_revision);
        let quiet_bypass = audio::decode_audio_bytes(engine.playback("bypass", false, "mp3_128").unwrap(), "wav").unwrap();
        let quiet_rms = dsp::rms_dbfs(&quiet_bypass.samples);
        let drop = base_rms - quiet_rms;
        assert!((drop - 12.0).abs() < 0.8, "Carrier Gain drop={drop}");
        let snr_delta = second.layer_readings[0].snr_db - base_snr;
        assert!((snr_delta - 12.0).abs() < 1.0, "SNR delta={snr_delta}");
    }

    #[test]
    fn brush_mask_is_synthesized_and_change_invalidates_cache() {
        let mut engine = demo_engine();
        let mut project = demo_project();
        project.layers[0].kind = PayloadKind::Brush;
        project.layers[0].brush_mask = brush_mask_region(120, 520, 30, 150);
        let first = decode_header(&engine.render(&request(project.clone(), false), &|| false, 26).unwrap());
        assert!(first.synth_ms > 0.0);
        assert!(first.layer_rasters.iter().any(|r| r.layer_id == 1 && r.width == 640 && r.height == 180));
        assert!(first.readability.is_some(), "непустая маска должна давать оценку читаемости");
        assert!(first.warnings.is_empty(), "warnings={:?}", first.warnings);

        let cached = decode_header(&engine.render(&request(project.clone(), false), &|| false, 27).unwrap());
        assert_eq!(cached.synth_ms, 0.0, "повторный рендер должен использовать кэш");

        project.layers[0].brush_mask = brush_mask_region(40, 300, 100, 170);
        let changed = decode_header(&engine.render(&request(project.clone(), false), &|| false, 28).unwrap());
        assert!(changed.synth_ms > 0.0, "новая маска должна пересобирать слой");

        project.layers[0].brush_mask.clear();
        let empty = decode_header(&engine.render(&request(project, false), &|| false, 29).unwrap());
        assert!(empty.readability.is_none());
        assert!(empty.warnings.iter().all(|w| !w.contains("Маска")));
    }

    #[test]
    fn codec_presets_switch_mp3_bitrate_and_cutoff() {
        let mut engine = demo_engine();
        let project = demo_project();

        let mut req128 = request(project.clone(), true);
        req128.codec_preset = "mp3_128".into();
        let meta128 = decode_header(&engine.render(&req128, &|| false, 30).unwrap());
        let codec128 = meta128.codec.expect("mp3 128 meta");
        assert_eq!(codec128.bitrate_kbps, 128);

        let mut req64 = request(project, true);
        req64.codec_preset = "mp3_64".into();
        let meta64 = decode_header(&engine.render(&req64, &|| false, 31).unwrap());
        let codec64 = meta64.codec.expect("mp3 64 meta");
        assert_eq!(meta64.active_preview, "codec");
        assert_eq!(codec64.bitrate_kbps, 64);
        assert!(codec64.codec.contains("64 kbps"), "codec={}", codec64.codec);
        assert!(codec64.encoded_kb < codec128.encoded_kb, "64 kbps must be smaller");
        let wav64 = engine.playback("mix", true, "mp3_64").unwrap();
        assert_eq!(&wav64[..4], b"RIFF");

        let dir = temp_dir("cutoff");
        let source = dir.join("tones.wav");
        let sr = 44100u32;
        let frames = sr as usize * 6;
        let mut tone_samples = vec![0.0_f32; frames * 2];
        for i in 0..frames {
            let t = i as f32 / sr as f32;
            let v = 0.25 * (std::f32::consts::TAU * 14250.0 * t).sin()
                + 0.25 * (std::f32::consts::TAU * 18250.0 * t).sin();
            tone_samples[i * 2] = v;
            tone_samples[i * 2 + 1] = v;
        }
        std::fs::write(&source, audio::wav_bytes_16(&tone_samples, sr).unwrap()).unwrap();
        let mut tone_engine = Engine::new();
        tone_engine.load_file(source.to_str().unwrap()).unwrap();
        let mut clean = demo_project();
        clean.layers[0].kind = PayloadKind::None;
        tone_engine.render(&request(clean.clone(), false), &|| false, 32).unwrap();
        let base = audio::decode_audio_bytes(
            tone_engine.playback("mix", false, "mp3_128").unwrap(),
            "wav",
        )
        .unwrap();
        let base_low = dsp::band_power(&base.samples, base.sample_rate, 0.5, 5.0, 13500.0, 15000.0);
        let base_high = dsp::band_power(&base.samples, base.sample_rate, 0.5, 5.0, 17500.0, 19000.0);
        assert!(base_low > 0.0 && base_high > 0.0);

        let mut req16 = request(clean.clone(), true);
        req16.codec_preset = "cutoff_16k".into();
        let meta16 = decode_header(&tone_engine.render(&req16, &|| false, 33).unwrap());
        let codec16 = meta16.codec.expect("cutoff 16k meta");
        assert_eq!(meta16.active_preview, "codec");
        assert_eq!(codec16.bitrate_kbps, 0);
        assert!(codec16.codec.contains("16000"), "codec={}", codec16.codec);
        let wav16 = tone_engine.playback("mix", true, "cutoff_16k").unwrap();
        let decoded16 = audio::decode_audio_bytes(wav16, "wav").unwrap();
        let low16 = dsp::band_power(&decoded16.samples, decoded16.sample_rate, 0.5, 5.0, 13500.0, 15000.0);
        let high16 = dsp::band_power(&decoded16.samples, decoded16.sample_rate, 0.5, 5.0, 17500.0, 19000.0);
        assert!(low16 > base_low * 0.9, "срез 16 кГц не должен гасить 14.25 кГц: low16={low16}, base={base_low}");
        assert!(high16 < base_high * 0.01, "срез 16 кГц должен гасить 18.25 кГц: high16={high16}, base={base_high}");

        let mut req14 = request(clean, true);
        req14.codec_preset = "cutoff_14k".into();
        let meta14 = decode_header(&tone_engine.render(&req14, &|| false, 34).unwrap());
        let codec14 = meta14.codec.expect("cutoff 14k meta");
        assert_eq!(codec14.bitrate_kbps, 0);
        assert!(codec14.codec.contains("14000"), "codec={}", codec14.codec);
        let wav14 = tone_engine.playback("mix", true, "cutoff_14k").unwrap();
        let decoded14 = audio::decode_audio_bytes(wav14, "wav").unwrap();
        let low14 = dsp::band_power(&decoded14.samples, decoded14.sample_rate, 0.5, 5.0, 13500.0, 15000.0);
        let high14 = dsp::band_power(&decoded14.samples, decoded14.sample_rate, 0.5, 5.0, 17500.0, 19000.0);
        assert!(low14 < base_low * 0.02, "срез 14 кГц должен гасить 14.25 кГц: low14={low14}, base={base_low}");
        assert!(high14 < base_high * 0.01, "срез 14 кГц должен гасить 18.25 кГц: high14={high14}, base={base_high}");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn large_layer_stacks_stay_cached_and_export_all_layers() {
        let mut engine = demo_engine();
        let count = LAYER_CACHE_CAPACITY + 4;
        let mut project = demo_project();
        project.layers = (0..count)
            .map(|index| {
                let mut layer = Layer::new_text((index + 1) as u32);
                layer.text = format!("L{index}");
                layer.font_size = 56.0;
                layer.start_sec = 0.1 + index as f32 * 0.12;
                layer.duration_sec = 0.2;
                layer.min_hz = 5200.0;
                layer.max_hz = 11200.0;
                layer
            })
            .collect();

        let first = decode_header(&engine.render(&request(project.clone(), false), &|| false, 60).unwrap());
        assert_eq!(first.layer_rasters.len(), count);
        assert_eq!(first.layer_readings.len(), count);
        assert_eq!(engine.layer_cache.len(), count);
        assert!(first.synth_ms > 0.0);

        let mut moved = project.clone();
        moved.layers[0].start_sec += 0.05;
        moved.payload_gain_db = -24.0;
        let second = decode_header(&engine.render(&request(moved, false), &|| false, 61).unwrap());
        assert_eq!(second.synth_ms, 0.0);
        assert_eq!(second.layer_readings.len(), count);
        assert_eq!(engine.layer_cache.len(), count);

        let dir = temp_dir("large_layer_export");
        let path = dir.join("many_layers.wav");
        let result = engine.export(&project, &wav_export(false), path.to_str().unwrap(), &|| false).unwrap();
        assert_eq!(result.sample_rate, 44100);
        assert_eq!(result.bit_depth, 16);
        assert!(result.metadata_clean);
        assert!(result.peak_db < 0.0);
        assert_eq!(engine.layer_cache.len(), count);
        assert!(inspect_tags(&path).unwrap().is_empty());
        let decoded = audio::decode_audio(path.to_str().unwrap()).unwrap();
        assert_eq!(decoded.sample_rate, 44100);
        assert!((decoded.duration_sec() - 6.0).abs() < 0.08);
        assert!(decoded.peak() < 0.95);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn spectral_carve_handles_boundary_layers_without_panicking() {
        let mut engine = demo_engine();
        let mut project = demo_project();
        project.filters.spectral_carve = true;
        project.layers[0].min_hz = 21550.0;
        project.layers[0].max_hz = 21600.0;
        let mut at_clip_end = Layer::new_text(2);
        at_clip_end.start_sec = 6.0;
        at_clip_end.duration_sec = 0.4;
        project.layers.push(at_clip_end);

        let binary = engine.render(&request(project, false), &|| false, 62).unwrap();
        let meta = decode_header(&binary);
        assert!(meta.warnings.iter().any(|warning| warning.contains("Слой 1")));
        assert!(meta.warnings.iter().any(|warning| warning.contains("Слой 2")));
    }

    #[test]
    fn whitespace_content_is_skipped_for_text_qr_morse_and_empty_brush() {
        let mut engine = demo_engine();
        let mut project = demo_project();
        let cases = [
            (PayloadKind::Text, " \n\t "),
            (PayloadKind::Qr, "   "),
            (PayloadKind::Morse, "\n\t"),
            (PayloadKind::Brush, ""),
        ];
        for (index, (kind, text)) in cases.into_iter().enumerate() {
            project.layers[0].kind = kind;
            project.layers[0].text = text.to_string();
            project.layers[0].brush_mask = String::new();
            let meta = decode_header(
                &engine
                    .render(&request(project.clone(), false), &|| false, 50 + index as u64)
                    .unwrap(),
            );
            assert!(meta.layer_rasters.is_empty(), "kind={kind:?}");
            assert!(meta.readability.is_none(), "kind={kind:?}");
            assert!(meta.warnings.is_empty(), "kind={kind:?} warnings={:?}", meta.warnings);
        }
    }
}
