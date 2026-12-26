**English** | [Русский](README.ru.md) | [Deutsch](README.de.md) | [Español](README.es.md)

# SpectroStego

SpectroStego is a local desktop application for spectral steganography. It writes text, images, QR codes, Morse code and brush drawings into selected frequency bands of an audio track and exports the result as FLAC or WAV. Audio, images and metadata are processed on the local machine; the core workflow does not use a network connection.

The interface is built with React, TypeScript and Tailwind CSS. Audio decoding, rasterization, spectral synthesis, mixing, snapshot rendering and file export are implemented in Rust. The desktop shell is Tauri v2.

![SpectroStego main window](shots/final/studio-main.png)

## Features

- **Audio carriers:** FLAC, WAV, MP3, M4A and OGG input through Symphonia; drag and drop; native file dialogs; mono-to-stereo duplication; optional upsampling to 44.1 kHz.
- **Carrier processing:** trim, fade in/out, Low-Pass with 12/24/36/48 dB per octave slopes, Spectral Carve, Carrier Gain, soft limiting and a sub-bass drone generator.
- **Layers:** no fixed layer-count cap. Per-layer frequency and time placement, Mute, Solo/Bypass, Flip H/V and automatic proportions. The duplicate button copies the active layer with all settings, including its brush mask, and offsets the copy by 0.5 seconds, or places it directly after the original when the track has no room.
- **Layer tabs:** drag the tab strip to scroll horizontally, use the mouse wheel over it, or click a tab to select it. The active tab scrolls into view automatically. Add, duplicate and remove remain pinned on the right.
- **DSP cache:** synthesized layer buffers are cached and reused when only position, gain or other mix settings change. The cache always retains the layers required by the current render.
- **Payload types:** multiline text, PNG/JPG/WEBP images, QR codes with error correction level M, Morse code and a 640×180 brush mask.
- **Brush:** brush and eraser, freehand, rectangle and ellipse; Shift constrains lines and shapes; adjustable size, edge hardness and stroke intensity.
- **Fonts:** bundled Russo One, Play Bold and Play, plus installed TTF/OTF fonts. The font list reports basic Latin, extended Latin (German and Spanish diacritics), Cyrillic and their combinations.
- **Spectrogram:** WebGL2 rendering, five palettes, linear and logarithmic frequency scales, selectable FFT size and window, a Before/After divider and a readability indicator with SNR and payload RMS.
- **Navigation:** wheel zoom, scrollbars, keyboard scrolling, panning and Fit. Shift+wheel uses horizontal deltas. WebView2 zoom hotkeys stay disabled; Windows suppresses standalone Alt so the native menu loop cannot steal focus, and Ctrl/Command + wheel restores focus with a synchronous redraw if needed.
- **PNG snapshot:** saves the rendered spectrogram with frequency/time grids and axis labels at twice the canvas resolution, without layer frames, selection handles, cursor or other interactive overlays. When Before/After is active, its divider and labels are included.
- **Export:** FLAC or WAV, 16 or 24 bits, 44.1 or 48 kHz, rubato resampling, soft limiting, metadata removal and user tags. The source file is protected from overwrite.
- **Interface languages:** Russian, English, German and Spanish. The language switch updates the main window and an open Help window. The choice is stored in the local session.
- **Local state:** session autosave/restore, JSON presets, undo/redo and a native Help window.

More detail is available in the in-app Help (F1) and in [DESIGN.md](DESIGN.md).

## Screenshots

| | |
| --- | --- |
| ![Brush drawing on the spectrogram](shots/final/brush-drawing.png) | ![Zoomed view with scrollbars](shots/final/zoom-scrollbars.png) |
| ![Help window](shots/final/help-window.png) | ![Empty state](shots/final/empty-state.png) |

## Supported formats

| Data | Formats |
| --- | --- |
| Input audio | FLAC, WAV, MP3, M4A, OGG |
| Audio export | FLAC (16 or 24-bit), WAV PCM (16 or 24-bit), 44.1 or 48 kHz |
| Image payload | PNG, JPG/JPEG, WEBP; images from the clipboard |
| Fonts | Bundled TTF fonts and installed TTF/OTF fonts |
| PNG snapshot | PNG, twice the canvas resolution |
| Presets and sessions | JSON presets, local session storage |

The application does not call FFmpeg or another external audio utility.

## Download and install

Release builds are attached to the [GitHub Releases](https://github.com/AlekssMain/SpectroStego/releases) page for the repository.

### Windows

The release page provides a portable x64 executable. Download it and run it directly; no installer is required.

Requirements:

- Windows 10 or 11 x64.
- Microsoft Edge WebView2 Runtime. Windows 11 includes it; on a clean Windows 10 installation, install the Evergreen WebView2 Runtime if it is missing.
- No FFmpeg, codec pack or other external media tool is required.

### Linux

Use the package or AppImage attached to the release page for the available distribution. The release workflow builds on Ubuntu 22.04. Distribution packages install their runtime dependencies through the package manager.

To run a downloaded AppImage:

```bash
chmod +x SpectroStego_*.AppImage
./SpectroStego_*.AppImage
```

Linux builds use WebKitGTK 4.1 and GTK 3. The runtime libraries are normally installed with the distribution package.

### macOS

Prebuilt macOS artifacts are not provided in this release. Use the source build instructions below to produce the `.app` and `.dmg`. Builds are not signed or notarized; macOS may require opening the application from the context menu on first launch.

## Build from source

Requirements common to all platforms:

- Rust stable with Cargo. Install from [rustup.rs](https://rustup.rs/).
- Node.js 20 or newer with npm.
- Tauri v2 Rust dependencies, installed by `npm ci` or `npm install`.

The project uses `package-lock.json`; `npm ci` is the reproducible install command. `npm install` works as well.

For development:

```bash
npm install
npm run tauri dev
```

### Windows

Install:

- Rust stable with the `stable-x86_64-pc-windows-msvc` toolchain.
- Node.js 20 or newer.
- Visual Studio 2022 Build Tools with the **Desktop development with C++** workload and a Windows SDK.
- Microsoft Edge WebView2 Runtime.

Build and bundle:

```powershell
npm install
npm run tauri build
```

The build writes the executable and installers under `src-tauri/target/release/`. The portable executable is `src-tauri/target/release/spectrostego.exe`.

For a local portable release without installers, with Tauri's custom protocol enabled and `--remap-path-prefix` flags derived from the local build machine:

```powershell
npm install
npm run release:build
```

`release:build` is a Windows PowerShell helper. It runs the frontend production build, updates the modification time of `src-tauri/src/lib.rs` in the working tree so the application crate re-embeds the frontend, and builds with the `custom-protocol` feature. The resulting executable is `src-tauri/target/release/spectrostego.exe`.

### Linux

Install the Tauri v2 system packages. Debian and Ubuntu:

```bash
sudo apt update
sudo apt install -y \
  build-essential curl wget file \
  libwebkit2gtk-4.1-dev libasound2-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev libxdo-dev \
  patchelf xdg-utils
```

For Fedora, Arch and other distributions, install the equivalents of WebKit2GTK 4.1, GTK 3, ALSA, OpenSSL, librsvg, libxdo and AppIndicator development packages. `patchelf` is required by the AppImage bundler.

Build and bundle:

```bash
npm install
npm run tauri build
```

Outputs are written to `src-tauri/target/release/bundle/` as deb, rpm and AppImage packages where the host supports them. The unbundled executable is `src-tauri/target/release/spectrostego`.

### macOS

Install:

- Xcode Command Line Tools: `xcode-select --install`.
- Rust stable from rustup.
- Node.js 20 or newer.

Build and bundle:

```bash
npm install
npm run tauri build
```

Outputs:

- `src-tauri/target/release/bundle/macos/SpectroStego.app`
- `src-tauri/target/release/bundle/dmg/`

The default build targets the host architecture. To build the other macOS architecture, install its Rust target and pass it to Tauri, for example:

```bash
rustup target add x86_64-apple-darwin
npm run tauri build -- --target x86_64-apple-darwin
```

Use `aarch64-apple-darwin` for Apple Silicon.

Local macOS builds are unsigned. Gatekeeper may block them until the application is signed and notarized.

## Hotkeys

| Action | Control |
| --- | --- |
| Time zoom | Mouse wheel or Shift+wheel over the spectrogram |
| Frequency zoom | Ctrl, Alt or Command + wheel over the spectrogram |
| Pan | Space + left drag; middle or right drag; Alt + left drag |
| Layer tab scrolling | Drag the tab strip with the left button; mouse wheel over the tabs |
| Play or pause | Short press of Space when focus is not in a text field |
| Solo / Bypass | `S` / `M` |
| Undo / redo | `Ctrl+Z` / `Ctrl+Y` or `Ctrl+Shift+Z` |
| Open audio | `Ctrl+O` |
| Export | `Ctrl+E` |
| Paste an image | `Ctrl+V` |
| Help | `F1` or the Help button |
| Precise drag | Shift while dragging a layer, slider or numeric field |

The complete shortcut table, brush modifiers and parameter ranges are in the in-app Help.

## Tests and checks

```bash
npm run build
npm run test:core
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets
```

`npm run test:core` runs the Rust DSP, export, metadata, PNG snapshot save and engine tests. The release helper on Windows is available as `npm run release:build`.

## Release automation

The workflow [.github/workflows/release.yml](.github/workflows/release.yml) runs on a `v*` tag. It builds the application in a matrix for Windows x64 and Ubuntu 22.04, runs the core tests, and uses `tauri-apps/tauri-action@v0` to attach the results to a GitHub release. The Windows job builds the unbundled portable executable; the Linux job builds the standard Tauri packages.

The workflow derives `--remap-path-prefix` flags for the workspace, user home, Cargo home, rustup home and temporary directory through [scripts/set-remap-env.mjs](scripts/set-remap-env.mjs) before compiling. The flags are applied through Cargo's build environment so that build outputs do not embed machine-specific paths. The Windows release build script applies the same mapping through Cargo's encoded `CARGO_ENCODED_RUSTFLAGS` variable.

## Project layout

```text
SpectroStego/
  src/                    React + TypeScript interface, dictionaries and Help renderer
    components/           spectrogram, inspector, dialogs and controls
    i18n/                 ru.ts, en.ts, de.ts, es.ts
    lib/                  API bridge, defaults, brush model and schemas
  src-tauri/              Rust DSP engine and Tauri commands
    src/                  audio, dsp, payload, export, engine, commands
    assets/fonts/         bundled fonts and their licenses
    tauri.windows.conf.json  Windows WebView2 window settings
  demo/                   demo audio and reference assets
  shots/final/            application screenshots
  scripts/                release build and path-remapping helpers
  .github/workflows/      tagged release build and GitHub release creation
  DESIGN.md               visual and interaction notes
  LICENSE                 MIT license
```

## Privacy

Audio, images, tags, local sessions and presets are processed on this computer. The application does not upload them. The Codec Preview encoder and decoder and the FLAC/WAV writers run in-process.

## Limitations

- Codec Preview MP3 modes perform real LAME round trips. The 16 kHz and 14 kHz modes simulate upper-band cutoff; they are not OGG, Opus, AAC or messenger-specific codec implementations.
- The brush mask is fixed at 640×180. Brush thickness is defined in screen pixels at drawing time; zoom scales the finished mask. Pen pressure and stroke smoothing are not implemented.
- Display FFT size and window are independent of layer synthesis, which always uses ISTFT 2048, hop 512 and a Hann window.
- Upsampling does not restore frequencies already absent from the source. It only widens the usable layer grid up to the new Nyquist limit.
- System fonts depend on what is installed. The font selector reports basic Latin, extended Latin and Cyrillic coverage but cannot make a font support missing glyphs.
- Layer memory use grows with the number and duration of layers. Up to the cache capacity, synthesized buffers are retained; the current render is retained even when it exceeds that capacity.
- The executable is not code-signed. LAME is distributed under LGPL; review its distribution requirements if redistributing builds.

## License

MIT. See [LICENSE](LICENSE).
