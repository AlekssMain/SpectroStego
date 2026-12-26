# SpectroStego

SpectroStego is a local desktop studio for spectral steganography. It embeds readable text, monochrome images, QR codes, Morse code and freehand brush drawings into selected frequency bands of an audio track, then exports the result as FLAC or WAV.

The frontend is React, TypeScript and Tailwind CSS. Audio decoding, synthesis, masking and export are implemented in Rust, with a Tauri v2 desktop shell. The interface uses a bundled JetBrains Mono family and the application makes no network requests for its core workflow.

![SpectroStego main window with a rendered layer](shots/final/studio-main.png)

## Features

- **Audio carriers:** FLAC, WAV, MP3, M4A and OGG import through the built-in Symphonia decoder; drag and drop and native dialogs; automatic mono-to-stereo duplication.
- **Carrier controls:** trim, fade in and fade out, low-pass filter with 12/24/36/48 dB per octave slopes, Spectral Carve, carrier gain, soft limiting and a sub-bass drone generator.
- **Layer content:** multiline text, PNG/JPG/WEBP images, QR codes with error correction level M, Morse code and a 640×180 brush mask.
- **Brush:** brush and eraser, freehand strokes, rectangles and ellipses. Hold Shift for a straight line, square or circle. Size, edge hardness and stroke intensity are adjustable; each stroke is one undo step.
- **Layers:** up to five layers; per-layer frequency and time placement; Mute, Solo/Bypass for preview, Flip H and Flip V; automatic proportions; empty layers are skipped.
- **Spectrogram:** WebGL2 rendering, five palettes, linear and logarithmic frequency scales, selectable FFT size and window, a draggable before/after divider and a readability indicator with SNR and payload RMS.
- **Navigation:** time zoom with the wheel, frequency zoom with Ctrl/Alt/⌘ + wheel, scrollbars, keyboard scrolling, Space-drag panning and a Fit reset.
- **Codec Preview:** real in-memory MP3 128/64 kbps round trips through LAME, plus 16 kHz and 14 kHz upper-band cutoff simulations.
- **Export:** FLAC lossless or WAV PCM, 16 or 24 bits, 44.1 or 48 kHz, rubato resampling, optional metadata cleanup and custom tags. The source file is protected from overwrite.
- **PNG snapshot:** saves the current spectrogram as a clean PNG with grid and axis labels, without layer frames, cursor or UI overlays.
- **Interface languages:** Russian, English, German and Spanish. The language selector sits in the top bar; an open help window follows a language change immediately. The chosen language is stored in the session.
- **Session and presets:** local autosave/restore, JSON presets, undo/redo and a native help window with seven sections.

More detail is available in the built-in help (F1) and in [DESIGN.md](DESIGN.md).

## Screenshots

| | |
| --- | --- |
| ![Brush shapes on the spectrogram](shots/final/brush-drawing.png) | ![Zoomed view with scrollbars](shots/final/zoom-scrollbars.png) |
| ![Help window](shots/final/help-window.png) | ![Empty state](shots/final/empty-state.png) |

## Requirements

- Windows 10 or 11 x64 with Microsoft Edge WebView2 Runtime
- Node.js 20 or newer and npm
- Rust stable with the `stable-x86_64-pc-windows-msvc` toolchain
- Visual Studio 2022 Build Tools with the C++ workload and Windows SDK

## Run from source

```powershell
npm install
npm run tauri dev
```

## Build

```powershell
npm run release:build
```

The application binary is written to `src-tauri/target/release/spectrostego.exe`. The release script type-checks and builds the frontend, derives `--remap-path-prefix` flags for the project, Cargo home, Rustup home, user home and temporary directory, and exports them through Cargo's encoded RUSTFLAGS variable before invoking `cargo build --release --features custom-protocol`. The `custom-protocol` feature embeds the frontend so the executable runs without a development server. This keeps machine-specific build paths out of the binary without storing local paths in the repository. Release builds use LTO, one codegen unit, stripped symbols and `panic = "abort"`. For development, `npm run tauri dev` and `npm run build` are sufficient.

## Checks

```powershell
npm run build
npm run test:core
cd src-tauri
cargo clippy --all-targets
```

`npm run test:core` runs the Rust test suite. `npm run demo` regenerates the demo assets in `demo/` through the real DSP engine.

## Controls

| Action | Control |
| --- | --- |
| Select or move a layer | Click its tab or frame; drag the frame or its label. In brush mode, Ctrl + drag inside the frame moves it without changing the drawing. |
| Resize a layer | Drag any of the eight frame handles, or use the numeric fields. |
| Draw | Select Brush content and drag inside the layer frame. Use the Brush/Eraser and shape controls in the inspector. |
| Straight line, square or circle | Hold Shift while drawing Freehand, Rectangle or Ellipse. |
| Zoom time / frequency | Mouse wheel / Ctrl or Alt + mouse wheel over the canvas. |
| Scroll a zoomed view | Drag a scrollbar, use the arrow keys, or Shift + arrows for a larger step. |
| Pan | Space + left drag, middle or right drag, or Alt + left drag. |
| Play or pause | Short press of Space when focus is not in a text field. |
| Solo / Bypass | `S` / `M`. |
| Undo / redo | `Ctrl+Z` / `Ctrl+Y` or `Ctrl+Shift+Z`. |
| Export / open audio | `Ctrl+E` / `Ctrl+O`. |
| Paste an image | `Ctrl+V`. |
| Help | `F1` or the Help button. |

The complete shortcut table, brush modifiers and parameter ranges are in the in-app help.

## Project layout

```text
SpectroStego/
  src/                    React + TypeScript interface, i18n dictionaries and help renderer
    i18n/                 ru.ts, en.ts, de.ts, es.ts
    components/           spectrogram, inspector, dialogs, help and controls
    lib/                  API bridge, defaults, brush model, help schema
  src-tauri/              Rust DSP engine and Tauri commands
    src/                  audio, dsp, payload, export, engine, commands
    assets/fonts/         bundled Russo One, Play and Play Bold with OFL licenses
  demo/                   demo audio and generated reference assets
  shots/final/            application screenshots
  scripts/                release build and path-remapping helper
  .github/workflows/      tagged release build
  DESIGN.md               visual and interaction design notes
  LICENSE                 MIT license
```

## Privacy

Audio, images, tags, local sessions and presets are processed on this computer. The application does not upload them. The Codec Preview encoder and decoder and the FLAC/WAV writers all run in-process.

## Limitations

- Codec Preview MP3 modes are real LAME round trips. The 16 kHz and 14 kHz modes are upper-band cutoff simulations, not OGG/Opus/AAC or messenger-specific codecs.
- The brush mask resolution is fixed at 640×180. Brush thickness is defined in screen pixels at drawing time; zoom scales the finished mask. Pen pressure and stroke smoothing are not implemented.
- Display FFT size and window are independent of layer synthesis, which always uses ISTFT 2048, hop 512 and a Hann window.
- Upsampling does not restore frequencies already absent from the source. It only widens the usable layer grid up to the new Nyquist limit.
- System fonts depend on what is installed. The bundled fonts cover Latin and Cyrillic.
- The executable is not code-signed. LAME is distributed under LGPL; review its distribution requirements if you redistribute builds.

## License

MIT. See [LICENSE](LICENSE).
