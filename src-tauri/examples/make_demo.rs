use spectrostego_lib::engine::Engine;
use spectrostego_lib::model::*;
use std::path::PathBuf;

fn parse_meta(binary: &[u8]) -> RenderMeta {
    assert_eq!(&binary[..4], b"SSG1");
    let json_len = u32::from_le_bytes(binary[4..8].try_into().unwrap()) as usize;
    serde_json::from_slice(&binary[16..16 + json_len]).unwrap()
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let demo_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).parent().unwrap().join("demo");
    std::fs::create_dir_all(&demo_dir)?;

    let mut engine = Engine::new();
    let loaded = engine.generate_drone(&DroneParams {
        base_hz: 58.0,
        duration_sec: 12.0,
        modulation: 0.58,
        saturation: 0.32,
        sample_rate: 44100,
    })?;
    let mut layer = Layer::new_text(1);
    layer.text = "SPECTRO".into();
    layer.font_id = "builtin:russo".into();
    layer.font_size = 150.0;
    layer.tracking = 4.0;
    layer.outline = 1.4;
    layer.min_hz = 5700.0;
    layer.max_hz = 13200.0;
    layer.start_sec = 1.0;
    layer.duration_sec = 8.2;
    let project = Project {
        filters: CarrierFilters {
            low_pass_enabled: true,
            low_pass_hz: 2300.0,
            low_pass_slope: 24,
            spectral_carve: false,
            trim_start_sec: 0.0,
            trim_end_sec: 0.0,
            fade_in_sec: 0.04,
            fade_out_sec: 0.06,
        },
        layers: vec![layer],
        payload_gain_db: -17.0,
        stereo_width: 0.0,
        carrier_gain_db: 0.0,
        phase_seed: 0x51A7,
    };
    let request = RenderRequest {
        project: project.clone(),
        fft_size: 2048,
        window: WindowKind::Hann,
        view_start_sec: 0.0,
        view_end_sec: loaded.duration_sec,
        preview_width: 1500,
        split: true,
        use_codec: false,
        codec_preset: "mp3_128".into(),
    };
    let rendered = engine.render(&request, &|| false, 1)?;
    let meta = parse_meta(&rendered);

    let base = demo_dir.join("spectro_demo");
    engine.export(
        &project,
        &ExportOptions {
            format: "flac".into(),
            bit_depth: 16,
            sample_rate: 44100,
            strip_metadata: true,
            tags: vec![],
            bypass_payload: false,
        },
        &base.with_extension("flac").to_string_lossy(),
        &|| false,
    )?;
    engine.export(
        &project,
        &ExportOptions {
            format: "wav".into(),
            bit_depth: 24,
            sample_rate: 48000,
            strip_metadata: true,
            tags: vec![],
            bypass_payload: false,
        },
        &base.with_extension("wav").to_string_lossy(),
        &|| false,
    )?;
    std::fs::write(demo_dir.join("demo_meta.json"), serde_json::to_string_pretty(&meta)?)?;
    Ok(())
}
