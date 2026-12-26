use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum PayloadKind {
    Text,
    Image,
    Qr,
    Morse,
    Brush,
    None,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Layer {
    pub id: u32,
    pub name: String,
    pub kind: PayloadKind,
    #[serde(default)]
    pub text: String,
    #[serde(default = "default_font")]
    pub font_id: String,
    #[serde(default = "default_font_size")]
    pub font_size: f32,
    #[serde(default = "default_tracking")]
    pub tracking: f32,
    #[serde(default = "default_line_height")]
    pub line_height: f32,
    #[serde(default = "default_outline")]
    pub outline: f32,
    #[serde(default)]
    pub image_path: Option<String>,
    #[serde(default)]
    pub invert: bool,
    #[serde(default)]
    pub brightness: f32,
    #[serde(default = "default_contrast")]
    pub contrast: f32,
    #[serde(default = "default_gamma")]
    pub gamma: f32,
    pub min_hz: f32,
    pub max_hz: f32,
    pub start_sec: f32,
    pub duration_sec: f32,
    #[serde(default)]
    pub log_compensate: bool,
    #[serde(default)]
    pub brush_mask: String,
    #[serde(default)]
    pub muted: bool,
    #[serde(default)]
    pub flip_h: bool,
    #[serde(default)]
    pub flip_v: bool,
}

fn default_font() -> String {
    "builtin:russo".into()
}
fn default_font_size() -> f32 {
    132.0
}
fn default_tracking() -> f32 {
    2.0
}
fn default_line_height() -> f32 {
    1.12
}
fn default_outline() -> f32 {
    1.25
}
fn default_contrast() -> f32 {
    0.35
}
fn default_gamma() -> f32 {
    1.0
}

impl Layer {
    pub fn new_text(id: u32) -> Self {
        Self {
            id,
            name: format!("Слой {:02}", id),
            kind: PayloadKind::Text,
            text: "SPECTRO".into(),
            font_id: default_font(),
            font_size: default_font_size(),
            tracking: default_tracking(),
            line_height: default_line_height(),
            outline: default_outline(),
            image_path: None,
            invert: false,
            brightness: 0.0,
            contrast: default_contrast(),
            gamma: default_gamma(),
            min_hz: 5200.0,
            max_hz: 12600.0,
            start_sec: 0.45,
            duration_sec: 4.0,
            log_compensate: false,
            brush_mask: String::new(),
            muted: false,
            flip_h: false,
            flip_v: false,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct CarrierFilters {
    #[serde(default = "default_lowpass_enabled")]
    pub low_pass_enabled: bool,
    #[serde(default = "default_lowpass_hz")]
    pub low_pass_hz: f32,
    #[serde(default = "default_lowpass_slope")]
    pub low_pass_slope: u32,
    #[serde(default)]
    pub spectral_carve: bool,
    #[serde(default)]
    pub trim_start_sec: f32,
    #[serde(default)]
    pub trim_end_sec: f32,
    #[serde(default = "default_fade")]
    pub fade_in_sec: f32,
    #[serde(default = "default_fade")]
    pub fade_out_sec: f32,
}

fn default_lowpass_enabled() -> bool {
    true
}
fn default_lowpass_hz() -> f32 {
    2300.0
}
fn default_lowpass_slope() -> u32 {
    24
}
fn default_fade() -> f32 {
    0.03
}

impl Default for CarrierFilters {
    fn default() -> Self {
        Self {
            low_pass_enabled: default_lowpass_enabled(),
            low_pass_hz: default_lowpass_hz(),
            low_pass_slope: default_lowpass_slope(),
            spectral_carve: false,
            trim_start_sec: 0.0,
            trim_end_sec: 0.0,
            fade_in_sec: default_fade(),
            fade_out_sec: default_fade(),
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    pub filters: CarrierFilters,
    pub layers: Vec<Layer>,
    pub payload_gain_db: f32,
    pub stereo_width: f32,
    #[serde(default)]
    pub carrier_gain_db: f32,
    #[serde(default = "default_phase_seed")]
    pub phase_seed: u32,
}

fn default_phase_seed() -> u32 {
    0x51A7
}

impl Default for Project {
    fn default() -> Self {
        Self {
            filters: CarrierFilters::default(),
            layers: vec![Layer::new_text(1)],
            payload_gain_db: -18.0,
            stereo_width: 0.0,
            carrier_gain_db: 0.0,
            phase_seed: default_phase_seed(),
        }
    }
}

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum WindowKind {
    Hann,
    Blackman,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RenderRequest {
    pub project: Project,
    pub fft_size: u32,
    pub window: WindowKind,
    pub view_start_sec: f32,
    pub view_end_sec: f32,
    pub preview_width: u32,
    pub split: bool,
    #[serde(default)]
    pub use_codec: bool,
    #[serde(default = "default_codec_preset")]
    pub codec_preset: String,
}

fn default_codec_preset() -> String {
    "mp3_128".into()
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoadedAudio {
    pub name: String,
    pub path: Option<String>,
    pub sample_rate: u32,
    pub channels: u16,
    pub duration_sec: f32,
    pub peak_db: f32,
    pub estimated_cutoff_hz: f32,
    pub suggest_upsample: bool,
    pub source_kind: String,
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct DroneParams {
    pub base_hz: f32,
    pub duration_sec: f32,
    pub modulation: f32,
    pub saturation: f32,
    #[serde(default = "default_drone_rate")]
    pub sample_rate: u32,
}

fn default_drone_rate() -> u32 {
    44100
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LayerReading {
    pub layer_id: u32,
    pub level: String,
    pub label: String,
    pub snr_db: f32,
    pub payload_dbfs: f32,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RasterInfo {
    pub layer_id: u32,
    pub width: u32,
    pub height: u32,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CodecMeta {
    pub codec: String,
    pub bitrate_kbps: u32,
    pub encoded_kb: u32,
    pub source_kb: u32,
    pub note: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RenderMeta {
    pub render_id: u64,
    pub audio_revision: u64,
    pub width: u32,
    pub height: u32,
    pub has_original: bool,
    pub sample_rate: u32,
    pub duration_sec: f32,
    pub nyquist_hz: f32,
    pub max_freq_hz: f32,
    pub peak_db: f32,
    pub true_peak_db: f32,
    pub readability: Option<LayerReading>,
    pub layer_readings: Vec<LayerReading>,
    pub layer_rasters: Vec<RasterInfo>,
    pub warnings: Vec<String>,
    pub render_ms: f32,
    pub synth_ms: f32,
    pub active_preview: String,
    pub codec: Option<CodecMeta>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TagEntry {
    pub key: String,
    pub value: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExportOptions {
    pub format: String,
    pub bit_depth: u32,
    pub sample_rate: u32,
    pub strip_metadata: bool,
    pub tags: Vec<TagEntry>,
    #[serde(default)]
    pub bypass_payload: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExportResult {
    pub path: String,
    pub format: String,
    pub sample_rate: u32,
    pub bit_depth: u32,
    pub duration_sec: f32,
    pub file_bytes: u64,
    pub tags_written: Vec<String>,
    pub metadata_clean: bool,
    pub peak_db: f32,
    pub sha256: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FontInfo {
    pub id: String,
    pub name: String,
    pub source: String,
    pub supports_cyrillic: bool,
    #[serde(default)]
    pub supports_basic_latin: bool,
    #[serde(default)]
    pub supports_extended_latin: bool,
    pub path: Option<String>,
}
