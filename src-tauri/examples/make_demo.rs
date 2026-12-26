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
    println!("Carrier: {} Hz, {:.1} s", loaded.sample_rate, loaded.duration_sec);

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
    {
        let json_len = u32::from_le_bytes(rendered[4..8].try_into().unwrap()) as usize;
        let w = meta.width as usize;
        let h = meta.height as usize;
        let energy = &rendered[16 + json_len..16 + json_len + w * h];
        let mut img = image::GrayImage::new(w as u32, h as u32);
        for y in 0..h {
            for x in 0..w {
                img.put_pixel(x as u32, (h - 1 - y) as u32, image::Luma([energy[y * w + x]]));
            }
        }
        img.save(demo_dir.join("debug_energy.png"))?;
        std::fs::write(demo_dir.join("debug_energy.bin"), energy)?;
        println!("Energy first bytes: {:?}", &energy[..32.min(energy.len())]);
        let col_avg = |c: usize| -> u32 { (0..h).map(|y| energy[y * w + c] as u32).sum::<u32>() / h as u32 };
        println!("Energy column averages: {},{},{},{}", col_avg(0), col_avg(w / 4), col_avg(w / 2), col_avg(w - 1));
        let low = energy[..w * 80].iter().map(|v| *v as u32).sum::<u32>() / (w * 80) as u32;
        let high = energy[w * (h - 80)..].iter().map(|v| *v as u32).sum::<u32>() / (w * 80) as u32;
        println!("Energy average byte: low rows {low}, high rows {high}");
    }
    println!("Render: {:.1} ms, synth {:.1} ms, peak {:.2} dBFS, true peak {:.2} dBFS", meta.render_ms, meta.synth_ms, meta.peak_db, meta.true_peak_db);
    println!("Readability: {}", meta.readability.as_ref().map(|r| format!("{} ({:.1} дБ SNR, {:.1} dBFS)", r.label, r.snr_db, r.payload_dbfs)).unwrap_or_else(|| "n/a".into()));
    for w in &meta.warnings {
        println!("Warning: {w}");
    }
    println!("Rasters: {:?}", meta.layer_rasters);

    let base = demo_dir.join("spectro_demo");
    let flac = engine.export(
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
    println!("FLAC: {} bytes, clean={}, sha256={}", flac.file_bytes, flac.metadata_clean, flac.sha256);
    let wav = engine.export(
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
    println!("WAV 24/48: {} bytes, peak {:.2} dBFS, clean={}", wav.file_bytes, wav.peak_db, wav.metadata_clean);

    let mut codec_req = request.clone();
    codec_req.use_codec = true;
    let codec_out = engine.render(&codec_req, &|| false, 2)?;
    let codec_meta = parse_meta(&codec_out);
    if let Some(c) = codec_meta.codec {
        println!("Codec: {} {} KB -> {} KB", c.codec, c.source_kb, c.encoded_kb);
    } else {
        println!("Codec preview unavailable: {:?}", codec_meta.warnings);
    }
    std::fs::write(demo_dir.join("demo_meta.json"), serde_json::to_string_pretty(&meta)?)?;
    Ok(())
}
