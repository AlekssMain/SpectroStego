use anyhow::{anyhow, bail, Result};
use rayon::prelude::*;
use rustfft::{num_complex::Complex32, Fft, FftPlanner};
use std::sync::Arc;

use crate::audio::{self, AudioBuffer};
use crate::model::WindowKind;

pub const SYNTH_FFT_SIZE: usize = 2048;
pub const SYNTH_HOP: usize = SYNTH_FFT_SIZE / 4;
/// Амплитуда тонального эквивалента одного полного бина до усиления Payload Gain.
/// Подобрана так, чтобы слой из десятков активных бинов не перегружал сумматор.
pub const SYNTH_AMP_PER_BIN: f32 = 0.052;

#[derive(Clone, Debug)]
pub struct Raster {
    pub width: usize,
    pub height: usize,
    /// Яркость 0..1, строки сверху вниз (как изображение).
    pub data: Vec<f32>,
}

impl Raster {
    pub fn sample(&self, x: f32, y: f32) -> f32 {
        if self.width == 0 || self.height == 0 || self.data.is_empty() {
            return 0.0;
        }
        let x = x.clamp(0.0, (self.width - 1) as f32);
        let y = y.clamp(0.0, (self.height - 1) as f32);
        let x0 = x.floor() as usize;
        let y0 = y.floor() as usize;
        let x1 = (x0 + 1).min(self.width - 1);
        let y1 = (y0 + 1).min(self.height - 1);
        let fx = x - x0 as f32;
        let fy = y - y0 as f32;
        let p00 = self.data[y0 * self.width + x0];
        let p10 = self.data[y0 * self.width + x1];
        let p01 = self.data[y1 * self.width + x0];
        let p11 = self.data[y1 * self.width + x1];
        (p00 * (1.0 - fx) + p10 * fx) * (1.0 - fy) + (p01 * (1.0 - fx) + p11 * fx) * fy
    }
}

fn periodic_hann(n: usize) -> Vec<f32> {
    (0..n)
        .map(|i| 0.5 - 0.5 * (std::f32::consts::TAU * i as f32 / n as f32).cos())
        .collect()
}

fn blackman(n: usize) -> Vec<f32> {
    (0..n)
        .map(|i| {
            let p = std::f32::consts::TAU * i as f32 / n as f32;
            0.42 - 0.5 * p.cos() + 0.08 * (2.0 * p).cos()
        })
        .collect()
}

fn analysis_window(n: usize, kind: WindowKind) -> Vec<f32> {
    match kind {
        WindowKind::Hann => periodic_hann(n),
        WindowKind::Blackman => blackman(n),
    }
}

#[derive(Clone, Copy, Debug, serde::Serialize, serde::Deserialize)]
pub struct CarveRegion {
    pub start_sec: f32,
    pub end_sec: f32,
    pub min_hz: f32,
    pub max_hz: f32,
}

/// STFT-энергия для WebGL-текстуры. Возвращает width*height байт:
/// 0 = -120 дБ, 255 = 0 дБ. Строки идут от нижних частот к верхним.
pub fn spectrogram_bytes(
    buffer: &AudioBuffer,
    view_start_sec: f32,
    view_end_sec: f32,
    width: usize,
    fft_size: usize,
    kind: WindowKind,
    cancel: &(dyn Fn() -> bool + Sync),
) -> Result<Vec<u8>> {
    spectrogram_bytes_slice(
        &buffer.samples,
        buffer.sample_rate,
        view_start_sec,
        view_end_sec,
        width,
        fft_size,
        kind,
        cancel,
    )
}

/// Вариант без обёртки AudioBuffer: позволяет считать STFT прямо по кэшированному миксу.
#[allow(clippy::too_many_arguments)]
pub fn spectrogram_bytes_slice(
    samples: &[f32],
    sample_rate: u32,
    view_start_sec: f32,
    view_end_sec: f32,
    width: usize,
    fft_size: usize,
    kind: WindowKind,
    cancel: &(dyn Fn() -> bool + Sync),
) -> Result<Vec<u8>> {
    if samples.is_empty() {
        return Ok(vec![0; width * (fft_size / 2)]);
    }
    let sr = sample_rate as f32;
    let total = samples.len() / 2;
    let duration = total as f32 / sr;
    let height = fft_size / 2;
    let window = analysis_window(fft_size, kind);
    let window_sum: f32 = window.iter().sum::<f32>();
    let view_start = view_start_sec.max(0.0).min(duration);
    let view_end = view_end_sec.max(view_start + 0.0001).min(duration.max(view_start + 0.0001));
    // Считаем столбцы независимо (удобно для Rayon), затем транспонируем в row-major:
    // WebGL texImage2D ожидает строки «низкая частота → высокая» подряд.
    let mut columns = vec![0_u8; width * height];

    columns.par_chunks_mut(height).enumerate().for_each_init(
        || {
            let mut planner = FftPlanner::<f32>::new();
            let fft: Arc<dyn Fft<f32>> = planner.plan_fft_forward(fft_size);
            (fft, vec![Complex32::new(0.0, 0.0); fft_size])
        },
        |(fft, frame), (col, out_col)| {
            if cancel() {
                out_col.fill(0);
                return;
            }
            let sec = view_start + (col as f32 + 0.5) / width as f32 * (view_end - view_start);
            let center = (sec * sr).round() as isize;
            let start = center - (fft_size / 2) as isize;
            frame.fill(Complex32::new(0.0, 0.0));
            for i in 0..fft_size {
                let idx = start + i as isize;
                if idx >= 0 && (idx as usize) < total {
                    let u = idx as usize;
                    let mono = 0.5 * (samples[u * 2] + samples[u * 2 + 1]);
                    frame[i].re = mono * window[i];
                }
            }
            fft.process(frame);
            let scale = 2.0 / window_sum.max(1e-9);
            for (k, slot) in out_col.iter_mut().enumerate() {
                let mag = frame[k].norm() * scale;
                let db = 20.0 * (mag + 1e-10).log10();
                let q = ((db + 120.0) / 120.0).clamp(0.0, 1.0);
                *slot = (q * 255.0).round() as u8;
            }
        },
    );
    if cancel() {
        bail!("cancelled");
    }
    let mut out = vec![0_u8; width * height];
    for col in 0..width {
        let src = &columns[col * height..(col + 1) * height];
        for (row, value) in src.iter().enumerate() {
            out[row * width + col] = *value;
        }
    }
    Ok(out)
}

/// Spectral Carve: вырезает полосу внутри прямоугольника(ов) слоя из подложки.
/// Вне прямоугольника реконструкция совпадает с исходником (STFT с Hann, hop=N/4).
/// Внутри полосы остаётся -42 дБ, края смягчены 15 мс.
pub fn spectral_carve(input: &AudioBuffer, regions: &[CarveRegion]) -> AudioBuffer {
    if regions.is_empty() || input.samples.is_empty() {
        return input.clone();
    }
    let n = SYNTH_FFT_SIZE;
    let hop = SYNTH_HOP;
    let sr = input.sample_rate as f32;
    let total = input.frames();
    let window = periodic_hann(n);
    let half = (n / 2) as isize;
    let frame_count = ((total as isize + half + hop as isize) / hop as isize).max(1) as usize;
    let mut out = vec![0.0_f32; total * 2];
    let mut norm = vec![0.0_f32; total];
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(n);
    let ifft = planner.plan_fft_inverse(n);
    let mut lbuf = vec![Complex32::new(0.0, 0.0); n];
    let mut rbuf = vec![Complex32::new(0.0, 0.0); n];
    let mut gains = vec![1.0_f32; n / 2 + 1];
    const ATTENUATION: f32 = 0.0079; // около -42 дБ
    let edge = 0.015_f32;

    for f in 0..frame_count {
        let start: isize = f as isize * hop as isize - (n / 2) as isize;
        let center_sec = (start + (n / 2) as isize) as f32 / sr;
        let mut any = false;
        for (k, gain) in gains.iter_mut().enumerate() {
            let hz = k as f32 * sr / n as f32;
            let mut gate: f32 = 0.0;
            for r in regions {
                if center_sec < r.start_sec - edge || center_sec > r.end_sec + edge {
                    continue;
                }
                let t_gate = if r.end_sec - r.start_sec <= 2.0 * edge {
                    let c = 0.5 * (r.start_sec + r.end_sec);
                    (1.0 - (center_sec - c).abs() / edge.max(r.end_sec - r.start_sec)).clamp(0.0, 1.0)
                } else {
                    ((center_sec - (r.start_sec - edge)) / (2.0 * edge))
                        .clamp(0.0, 1.0)
                        .min(((r.end_sec + edge) - center_sec) / (2.0 * edge)).clamp(0.0, 1.0)
                };
                let freq_margin = 20.0_f32.min((r.max_hz - r.min_hz) * 0.1);
                let f_gate = if hz < r.min_hz - freq_margin || hz > r.max_hz + freq_margin {
                    0.0
                } else if hz < r.min_hz + freq_margin {
                    ((hz - (r.min_hz - freq_margin)) / (2.0 * freq_margin)).clamp(0.0, 1.0)
                } else if hz > r.max_hz - freq_margin {
                    (((r.max_hz + freq_margin) - hz) / (2.0 * freq_margin)).clamp(0.0, 1.0)
                } else {
                    1.0
                };
                gate = gate.max(t_gate * f_gate);
            }
            *gain = 1.0 - (1.0 - ATTENUATION) * gate;
            any |= gate > 0.0001;
        }
        lbuf.fill(Complex32::new(0.0, 0.0));
        rbuf.fill(Complex32::new(0.0, 0.0));
        for i in 0..n {
            let idx = start + i as isize;
            if idx >= 0 && (idx as usize) < total {
                let u = idx as usize;
                let w = window[i];
                lbuf[i].re = input.samples[u * 2] * w;
                rbuf[i].re = input.samples[u * 2 + 1] * w;
            }
        }
        fft.process(&mut lbuf);
        fft.process(&mut rbuf);
        if any {
            for k in 0..=n / 2 {
                let g = gains[k];
                lbuf[k] *= g;
                rbuf[k] *= g;
                if k > 0 && k < n / 2 {
                    let mirror = n - k;
                    lbuf[mirror] *= g;
                    rbuf[mirror] *= g;
                }
            }
        }
        ifft.process(&mut lbuf);
        ifft.process(&mut rbuf);
        let inv_n = 1.0 / n as f32;
        for i in 0..n {
            let idx = start + i as isize;
            if idx >= 0 && (idx as usize) < total {
                let u = idx as usize;
                let w = window[i];
                out[u * 2] += lbuf[i].re * inv_n * w;
                out[u * 2 + 1] += rbuf[i].re * inv_n * w;
                norm[u] += w * w;
            }
        }
    }
    for i in 0..total {
        let d = norm[i].max(1e-6);
        out[i * 2] /= d;
        out[i * 2 + 1] /= d;
    }
    AudioBuffer {
        sample_rate: input.sample_rate,
        samples: out,
        original_channels: input.original_channels,
    }
}

/// Жёсткий срез верха спектра для симуляции потерь мессенджеров.
/// Полоса выше cutoff гасится полностью, переход занимает около 200 Гц.
pub fn high_cut(input: &AudioBuffer, cutoff_hz: f32) -> AudioBuffer {
    if input.samples.is_empty() {
        return input.clone();
    }
    let n = SYNTH_FFT_SIZE;
    let hop = SYNTH_HOP;
    let sr = input.sample_rate as f32;
    let cutoff = cutoff_hz.clamp(1000.0, sr * 0.49);
    let total = input.frames();
    let window = periodic_hann(n);
    let half = (n / 2) as isize;
    let frame_count = ((total as isize + half + hop as isize) / hop as isize).max(1) as usize;
    let mut out = vec![0.0_f32; total * 2];
    let mut norm = vec![0.0_f32; total];
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(n);
    let ifft = planner.plan_fft_inverse(n);
    let mut lbuf = vec![Complex32::new(0.0, 0.0); n];
    let mut rbuf = vec![Complex32::new(0.0, 0.0); n];
    let mut gains = vec![1.0_f32; n / 2 + 1];
    for (k, gain) in gains.iter_mut().enumerate() {
        let hz = k as f32 * sr / n as f32;
        *gain = if hz <= cutoff - 120.0 {
            1.0
        } else if hz >= cutoff + 80.0 {
            0.0
        } else {
            let t = ((cutoff + 80.0 - hz) / 200.0).clamp(0.0, 1.0);
            t * t * (3.0 - 2.0 * t)
        };
    }
    for f in 0..frame_count {
        let start = f as isize * hop as isize - half;
        lbuf.fill(Complex32::new(0.0, 0.0));
        rbuf.fill(Complex32::new(0.0, 0.0));
        for i in 0..n {
            let idx = start + i as isize;
            if idx >= 0 && (idx as usize) < total {
                let u = idx as usize;
                let w = window[i];
                lbuf[i].re = input.samples[u * 2] * w;
                rbuf[i].re = input.samples[u * 2 + 1] * w;
            }
        }
        fft.process(&mut lbuf);
        fft.process(&mut rbuf);
        for k in 0..=n / 2 {
            let g = gains[k];
            lbuf[k] *= g;
            rbuf[k] *= g;
            if k > 0 && k < n / 2 {
                let mirror = n - k;
                lbuf[mirror] *= g;
                rbuf[mirror] *= g;
            }
        }
        ifft.process(&mut lbuf);
        ifft.process(&mut rbuf);
        let inv_n = 1.0 / n as f32;
        for i in 0..n {
            let idx = start + i as isize;
            if idx >= 0 && (idx as usize) < total {
                let u = idx as usize;
                let w = window[i];
                out[u * 2] += lbuf[i].re * inv_n * w;
                out[u * 2 + 1] += rbuf[i].re * inv_n * w;
                norm[u] += w * w;
            }
        }
    }
    for i in 0..total {
        let d = norm[i].max(1e-6);
        out[i * 2] /= d;
        out[i * 2 + 1] /= d;
    }
    AudioBuffer { sample_rate: input.sample_rate, samples: out, original_channels: input.original_channels }
}

fn xorshift(state: &mut u32) -> u32 {
    let mut x = *state;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    *state = x;
    x
}

fn frame_seed(seed: u32, layer_id: u32, frame: usize) -> u32 {
    let mut x = seed
        ^ layer_id.wrapping_mul(0x9E37_79B9)
        ^ (frame as u32).wrapping_mul(0x85EB_CA6B);
    if x == 0 {
        x = 0xA341_316C;
    }
    x
}

#[derive(Clone, Debug)]
pub struct SynthSpec {
    pub sample_rate: u32,
    pub min_hz: f32,
    pub max_hz: f32,
    pub duration_sec: f32,
    pub stereo_width: f32,
    pub log_compensate: bool,
    pub phase_seed: u32,
    pub layer_id: u32,
}

/// Обратное STFT: амплитуда яркости пикселя → бин → случайная фаза → IFFT → overlap-add.
/// Каждый слой кэшируется как отдельный стерео-буфер и при микшировании только складывается
/// с offset, поэтому перемещение рамки и Payload Gain не запускают синтез повторно.
pub fn synthesize_layer(
    raster: &Raster,
    spec: &SynthSpec,
    cancel: &(dyn Fn() -> bool + Sync),
) -> Result<Vec<f32>> {
    if raster.width == 0 || raster.height == 0 || raster.data.is_empty() {
        bail!("Пустой растровый слой");
    }
    let sr = spec.sample_rate as f32;
    let nyq = sr * 0.5;
    let min_hz = spec.min_hz.clamp(20.0, nyq - 500.0);
    let max_hz = spec.max_hz.clamp(min_hz + 50.0, nyq - 500.0);
    let duration = spec.duration_sec.clamp(0.12, 300.0);
    let total = ((duration * sr).round() as usize).max(SYNTH_FFT_SIZE);
    if raster.data.iter().all(|v| *v <= 0.001) {
        return Ok(vec![0.0_f32; total * 2]);
    }
    let n = SYNTH_FFT_SIZE;
    let hop = SYNTH_HOP;
    let half = (n / 2) as isize;
    let frames = ((total as isize + half + hop as isize - 1) / hop as isize).max(1) as usize;
    let window = periodic_hann(n);
    let mut out_l = vec![0.0_f32; total];
    let mut out_r = vec![0.0_f32; total];
    let mut norm = vec![0.0_f32; total];
    let mut planner = FftPlanner::<f32>::new();
    let ifft = planner.plan_fft_inverse(n);
    let mut lbuf = vec![Complex32::new(0.0, 0.0); n];
    let mut rbuf = vec![Complex32::new(0.0, 0.0); n];
    let bin_hz = sr / n as f32;
    let k_min = ((min_hz / bin_hz).ceil() as usize).max(1);
    let k_max = ((max_hz / bin_hz).floor() as usize).min(n / 2 - 1);
    if k_max < k_min {
        bail!("Диапазон частот слишком узок для FFT-синтеза");
    }
    let width_f = spec.stereo_width.clamp(0.0, 100.0) / 100.0;
    let log_min = min_hz.max(1.0).ln();
    let log_span = (max_hz.max(min_hz + 1.0) / min_hz.max(1.0)).ln().max(1e-5);
    let inv_n = 1.0 / n as f32;
    let mag_scale = SYNTH_AMP_PER_BIN * n as f32 * 0.5;

    for f in 0..frames {
        if cancel() {
            bail!("cancelled");
        }
        lbuf.fill(Complex32::new(0.0, 0.0));
        rbuf.fill(Complex32::new(0.0, 0.0));
        let center_sample = f * hop;
        let u = if total > 1 {
            (center_sample as f32 / (total - 1) as f32).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let x = u * (raster.width.saturating_sub(1)) as f32;
        let sx = (u * 2.0 - 1.0).clamp(-1.0, 1.0);
        // Плавный переход между левой и правой половинами вблизи центра.
        let t = ((sx + 0.075) / 0.15).clamp(0.0, 1.0);
        let t = t * t * (3.0 - 2.0 * t);
        let pan_l = (t * std::f32::consts::FRAC_PI_2).cos();
        let pan_r = (t * std::f32::consts::FRAC_PI_2).sin();
        let gl = 1.0 + width_f * (pan_l - 1.0);
        let gr = 1.0 + width_f * (pan_r - 1.0);
        let mut rng = frame_seed(spec.phase_seed, spec.layer_id, f);
        for k in k_min..=k_max {
            let hz = k as f32 * bin_hz;
            let row_f = if spec.log_compensate {
                // При предыскажении log-анализатор увидит исходные пропорции.
                (1.0 - (hz.max(min_hz).ln() - log_min) / log_span) * (raster.height - 1) as f32
            } else {
                (1.0 - ((hz - min_hz) / (max_hz - min_hz)).clamp(0.0, 1.0)) * (raster.height - 1) as f32
            };
            let b = raster.sample(x, row_f);
            if b <= 0.001 {
                // Всё равно продвигаем генератор, чтобы соседние кадры не коррелировали.
                let _ = xorshift(&mut rng);
                continue;
            }
            let phase = (xorshift(&mut rng) as f32 / u32::MAX as f32) * std::f32::consts::TAU;
            let (sin_p, cos_p) = phase.sin_cos();
            let m = b * mag_scale;
            let re = m * cos_p;
            let im = m * sin_p;
            lbuf[k] = Complex32::new(re * gl, im * gl);
            rbuf[k] = Complex32::new(re * gr, im * gr);
            let mirror = n - k;
            lbuf[mirror] = Complex32::new(re * gl, -im * gl);
            rbuf[mirror] = Complex32::new(re * gr, -im * gr);
        }
        ifft.process(&mut lbuf);
        ifft.process(&mut rbuf);
        let start = center_sample as isize - half;
        for i in 0..n {
            let idx = start + i as isize;
            if idx >= 0 && (idx as usize) < total {
                let p = idx as usize;
                let w = window[i] * inv_n;
                out_l[p] += lbuf[i].re * w;
                out_r[p] += rbuf[i].re * w;
                norm[p] += window[i] * window[i];
            }
        }
    }
    let mut samples = vec![0.0_f32; total * 2];
    for i in 0..total {
        let d = norm[i].max(1e-5);
        samples[i * 2] = out_l[i] / d;
        samples[i * 2 + 1] = out_r[i] / d;
        if !samples[i * 2].is_finite() {
            samples[i * 2] = 0.0;
        }
        if !samples[i * 2 + 1].is_finite() {
            samples[i * 2 + 1] = 0.0;
        }
    }
    audio::micro_fade(&mut samples, spec.sample_rate, 12.0);
    Ok(samples)
}

pub fn add_layer_at(out: &mut [f32], layer: &[f32], start_frame: usize, gain: f32) {
    let dst_frames = out.len() / 2;
    let src_frames = layer.len() / 2;
    if start_frame >= dst_frames {
        return;
    }
    let n = (dst_frames - start_frame).min(src_frames);
    for i in 0..n {
        out[(start_frame + i) * 2] += layer[i * 2] * gain;
        out[(start_frame + i) * 2 + 1] += layer[i * 2 + 1] * gain;
    }
}

/// Средняя спектральная мощность в полосе за указанный интервал.
pub fn band_power(
    samples: &[f32],
    sr: u32,
    start_sec: f32,
    duration_sec: f32,
    min_hz: f32,
    max_hz: f32,
) -> f32 {
    let total = samples.len() / 2;
    if total == 0 {
        return 0.0;
    }
    let start = ((start_sec.max(0.0) * sr as f32) as usize).min(total);
    let len = ((duration_sec.max(0.05) * sr as f32) as usize).min(total.saturating_sub(start));
    if len == 0 {
        return 0.0;
    }
    let n = 2048usize.min(len.max(256));
    let hop = (n / 2).max(64);
    let window = periodic_hann(n);
    let mut planner = FftPlanner::<f32>::new();
    let fft = planner.plan_fft_forward(n);
    let mut buf = vec![Complex32::new(0.0, 0.0); n];
    let bin_hz = sr as f32 / n as f32;
    let k0 = ((min_hz / bin_hz).ceil() as usize).max(1);
    let k1 = ((max_hz / bin_hz).floor() as usize).min(n / 2 - 1);
    if k1 < k0 {
        return 0.0;
    }
    let mut sum = 0.0_f64;
    let mut count = 0usize;
    let mut offset = 0usize;
    loop {
        if offset >= len {
            break;
        }
        buf.fill(Complex32::new(0.0, 0.0));
        for i in 0..n {
            let p = start + offset + i;
            if p < total && offset + i < len {
                let mono = 0.5 * (samples[p * 2] + samples[p * 2 + 1]);
                buf[i].re = mono * window[i];
            }
        }
        fft.process(&mut buf);
        for bin in &buf[k0..=k1] {
            sum += bin.norm_sqr() as f64;
        }
        count += 1;
        if offset + n >= len {
            break;
        }
        offset += hop;
    }
    if count == 0 {
        0.0
    } else {
        (sum / count as f64) as f32
    }
}

pub fn rms_dbfs(samples: &[f32]) -> f32 {
    if samples.is_empty() {
        return -120.0;
    }
    let mean = samples.iter().map(|v| (*v as f64) * (*v as f64)).sum::<f64>() / samples.len() as f64;
    10.0 * (mean.max(1e-24)).log10() as f32
}

#[allow(clippy::too_many_arguments)]
pub fn readability_reading(
    layer_id: u32,
    payload_raw: &[f32],
    carrier_processed: &[f32],
    sr: u32,
    layer_start: f32,
    layer_duration: f32,
    min_hz: f32,
    max_hz: f32,
    gain_linear: f32,
    carrier_gain_linear: f32,
) -> crate::model::LayerReading {
    let p_payload = band_power(payload_raw, sr, 0.0, layer_duration, min_hz, max_hz) * gain_linear * gain_linear;
    let p_carrier = band_power(carrier_processed, sr, layer_start, layer_duration, min_hz, max_hz)
        * carrier_gain_linear
        * carrier_gain_linear;
    let snr_db = 10.0 * ((p_payload + 1e-24) / (p_carrier + 1e-24)).log10();
    let payload_dbfs = rms_dbfs(&payload_raw.iter().map(|v| v * gain_linear).collect::<Vec<_>>());
    let (level, label) = if snr_db < 6.0 {
        ("dim", "Слишком тускло: сливается с фоном трека")
    } else if snr_db > 26.0 && payload_dbfs > -24.0 {
        ("bright", "Слишком ярко: будет сильно слышно на слух")
    } else {
        ("good", "Отличная читаемость")
    };
    crate::model::LayerReading {
        layer_id,
        level: level.into(),
        label: label.into(),
        snr_db,
        payload_dbfs,
    }
}

pub fn validate_frequency_range(min_hz: f32, max_hz: f32, sample_rate: u32) -> Result<()> {
    let cap = sample_rate as f32 * 0.5 - 500.0;
    if !min_hz.is_finite() || !max_hz.is_finite() {
        bail!("Некорректный диапазон частот");
    }
    if min_hz < 20.0 || max_hz < min_hz + 50.0 {
        return Err(anyhow!("Диапазон частот слишком узок: минимум 50 Гц"));
    }
    if max_hz > cap + 0.5 {
        return Err(anyhow!(
            "Максимальная частота выше безопасного предела {:.0} Гц (Найквист минус 500 Гц)",
            cap
        ));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn raster_checker(w: usize, h: usize) -> Raster {
        Raster {
            width: w,
            height: h,
            data: vec![1.0; w * h],
        }
    }

    #[test]
    fn istft_produces_finite_band_limited_audio() {
        let sr = 44100;
        let raster = raster_checker(80, 40);
        let spec = SynthSpec {
            sample_rate: sr,
            min_hz: 6000.0,
            max_hz: 10000.0,
            duration_sec: 0.6,
            stereo_width: 0.0,
            log_compensate: false,
            phase_seed: 7,
            layer_id: 1,
        };
        let out = synthesize_layer(&raster, &spec, &|| false).unwrap();
        assert!(out.iter().all(|v| v.is_finite()));
        assert!(out.iter().any(|v| v.abs() > 0.001));
        assert_eq!(out.len() % 2, 0);
        // Энергия должна быть в заданной полосе, а не в басах.
        let hi = band_power(&out, sr, 0.05, 0.5, 6000.0, 10000.0);
        let lo = band_power(&out, sr, 0.05, 0.5, 50.0, 3000.0);
        assert!(hi > lo * 30.0, "hi={hi}, lo={lo}");
    }

    #[test]
    fn stereo_width_splits_halves_but_survives_mono() {
        let sr = 44100;
        let raster = raster_checker(120, 20);
        let mut spec = SynthSpec {
            sample_rate: sr,
            min_hz: 5000.0,
            max_hz: 9000.0,
            duration_sec: 0.8,
            stereo_width: 100.0,
            log_compensate: false,
            phase_seed: 9,
            layer_id: 2,
        };
        let wide = synthesize_layer(&raster, &spec, &|| false).unwrap();
        spec.stereo_width = 0.0;
        let center = synthesize_layer(&raster, &spec, &|| false).unwrap();
        let energy = |s: &[f32], ch: usize, from: usize, to: usize| -> f32 {
            (from..to).map(|i| s[i * 2 + ch] * s[i * 2 + ch]).sum()
        };
        let n = wide.len() / 2;
        // В первой четверти широкий сигнал должен быть громче в левом канале, чем в правом.
        let ll = energy(&wide, 0, n / 8, n / 4);
        let lr = energy(&wide, 1, n / 8, n / 4);
        assert!(ll > lr * 5.0, "ll={ll}, lr={lr}");
        let mono: Vec<f32> = wide.chunks(2).flat_map(|p| { let m = 0.5 * (p[0] + p[1]); [m, m] }).collect();
        assert!(rms_dbfs(&mono) > rms_dbfs(&wide) - 8.0);
        assert!(rms_dbfs(&center) > -50.0);
    }

    #[test]
    fn wideband_spectrogram_is_binary_sized() {
        let sr = 44100;
        let n = sr as usize;
        let mut samples = vec![0.0_f32; n * 2];
        for i in 0..n {
            let v = 0.4 * (std::f32::consts::TAU * 5000.0 * i as f32 / sr as f32).sin();
            samples[i * 2] = v;
            samples[i * 2 + 1] = v;
        }
        let buf = AudioBuffer { sample_rate: 44100, samples, original_channels: 2 };
        let img = spectrogram_bytes(&buf, 0.0, 1.0, 128, 512, WindowKind::Hann, &|| false).unwrap();
        assert_eq!(img.len(), 128 * 256);
        assert!(img.iter().any(|q| *q > 180));
        assert!(img.contains(&0));
    }

    #[test]
    fn spectrogram_rows_are_frequency_and_columns_are_time() {
        let sr = 44100u32;
        let frames = sr as usize;
        let mut samples = vec![0.0_f32; frames * 2];
        // Тон 5 кГц звучит только в первой половине секунды.
        for i in 0..frames / 2 {
            let v = 0.5 * (std::f32::consts::TAU * 5000.0 * i as f32 / sr as f32).sin();
            samples[i * 2] = v;
            samples[i * 2 + 1] = v;
        }
        let buf = AudioBuffer { sample_rate: sr, samples, original_channels: 2 };
        let (w, h) = (64usize, 256usize);
        let img = spectrogram_bytes(&buf, 0.0, 1.0, w, h * 2, WindowKind::Hann, &|| false).unwrap();
        let tone_row = ((5000.0 / (sr as f32 / 2.0)) * h as f32).round() as usize;
        let early = img[tone_row * w + 8];
        let late = img[tone_row * w + 56];
        assert!(early > 160, "ранний столбец должен содержать тон, q={early}");
        assert!(late < 20, "поздний столбец должен быть тишиной, q={late}");
        let far_row = tone_row + 60;
        let off_tone = img[far_row * w + 8];
        assert!(off_tone < 40, "соседняя полоса не должна быть яркой, q={off_tone}");
    }

    #[test]
    fn high_cut_removes_upper_band_and_preserves_lower_band() {
        let sr = 44100u32;
        let frames = sr as usize;
        let mut samples = vec![0.0_f32; frames * 2];
        for i in 0..frames {
            let t = i as f32 / sr as f32;
            let v = 0.25 * (std::f32::consts::TAU * 14250.0 * t).sin()
                + 0.25 * (std::f32::consts::TAU * 18250.0 * t).sin();
            samples[i * 2] = v;
            samples[i * 2 + 1] = v;
        }
        let input = AudioBuffer { sample_rate: sr, samples, original_channels: 2 };
        let output = high_cut(&input, 16000.0);
        let low_in = band_power(&input.samples, sr, 0.1, 0.8, 13500.0, 15000.0);
        let low_out = band_power(&output.samples, sr, 0.1, 0.8, 13500.0, 15000.0);
        let high_in = band_power(&input.samples, sr, 0.1, 0.8, 17500.0, 19000.0);
        let high_out = band_power(&output.samples, sr, 0.1, 0.8, 17500.0, 19000.0);
        assert!(low_out > low_in * 0.95, "low_in={low_in}, low_out={low_out}");
        assert!(high_out < high_in * 0.01, "high_in={high_in}, high_out={high_out}");
    }

    #[test]
    fn frequency_range_rejects_reversed_narrow_and_non_finite_bands() {
        let sr = 44100;
        assert!(validate_frequency_range(1000.0, 1000.0, sr).is_err());
        assert!(validate_frequency_range(2000.0, 1000.0, sr).is_err());
        assert!(validate_frequency_range(1000.0, 1049.0, sr).is_err());
        assert!(validate_frequency_range(1000.0, 1050.0, sr).is_ok());
        assert!(validate_frequency_range(10.0, 1000.0, sr).is_err());
        assert!(validate_frequency_range(20.0, 21550.0, sr).is_ok());
        assert!(validate_frequency_range(20.0, 21551.0, sr).is_err());
        assert!(validate_frequency_range(f32::NAN, 1000.0, sr).is_err());
        assert!(validate_frequency_range(1000.0, f32::INFINITY, sr).is_err());
    }
}
