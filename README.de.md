[English](README.md) | [Русский](README.ru.md) | **Deutsch** | [Español](README.es.md)

# SpectroStego

SpectroStego ist eine lokale Desktop-Anwendung für spektrale Steganografie. Sie schreibt Text, Bilder, QR-Codes, Morsecode und Pinselzeichnungen in ausgewählte Frequenzbänder einer Audiospur und exportiert das Ergebnis als FLAC oder WAV. Audio, Bilder und Metadaten werden auf dem lokalen Rechner verarbeitet; der zentrale Arbeitsablauf benötigt keine Netzwerkverbindung.

Die Oberfläche basiert auf React, TypeScript und Tailwind CSS. Audiodekodierung, Rasterung, Spektralsynthese, Mischung, Snapshot-Erzeugung und Dateiexport sind in Rust implementiert. Die Desktop-Hülle ist Tauri v2.

![Hauptfenster von SpectroStego](shots/final/studio-main.png)

## Funktionen

- **Audio-Träger:** FLAC, WAV, MP3, M4A und OGG über Symphonia; Drag-and-drop; native Dateidialoge; Mono-zu-Stereo-Duplizierung; optionales Upsampling auf 44,1 kHz.
- **Trägerverarbeitung:** Zuschnitt, Fade In / Fade Out, Low-Pass mit 12/24/36/48 dB pro Oktave, Spectral Carve, Carrier Gain, weiche Begrenzung und ein Subbass-Drone-Generator.
- **Ebenen:** kein festes Ebenenlimit. Individuelle Platzierung jeder Ebene in Frequenz und Zeit, Mute, Solo/Bypass, Flip H/V und automatische Proportionen. Die Schaltfläche zum Duplizieren kopiert die aktive Ebene mit allen Einstellungen, einschließlich ihrer Pinselmaske, und verschiebt die Kopie um 0,5 Sekunden oder platziert sie direkt hinter dem Original, wenn in der Spur kein Platz ist.
- **Ebenen-Registerkarten:** Ziehen Sie die Registerkartenleiste, um sie horizontal zu scrollen, verwenden Sie das Mausrad darüber oder klicken Sie auf eine Registerkarte, um die Ebene auszuwählen. Die aktive Registerkarte wird automatisch in den sichtbaren Bereich gescrollt. Hinzufügen, Duplizieren und Entfernen bleiben rechts fixiert.
- **DSP-Cache:** Synthetisierte Puffer der Ebenen werden zwischengespeichert und wiederverwendet, wenn sich nur Position, Gain oder andere Mix-Einstellungen ändern. Der Cache behält stets die für den aktuellen Render benötigten Ebenen.
- **Inhaltstypen:** mehrzeiliger Text, PNG/JPG/WEBP-Bilder, QR-Codes mit Fehlerkorrekturstufe M, Morsecode und eine Pinselmaske mit 640×180 Pixeln.
- **Pinsel:** Pinsel und Radierer, Freihand, Rechteck und Ellipse; Shift begrenzt Linien und Formen; Größe, Kantenhärte und Strichintensität sind einstellbar.
- **Schriften:** mitgelieferte Russo One, Play Bold und Play sowie installierte TTF/OTF-Schriften. Die Schriftliste meldet Unterstützung für Basis-Latein, erweitertes Latein (deutsche und spanische Diakritika), Kyrillisch und deren Kombinationen.
- **Spektrogramm:** WebGL2-Rendering, fünf Paletten, lineare und logarithmische Frequenzskalen, wählbare FFT-Größe und wählbares FFT-Fenster, eine Vorher/Nachher-Trennlinie und eine Lesbarkeitsanzeige mit SNR und Payload-RMS.
- **Navigation:** Mausradzoom, Scrollbalken, Tastaturscrollen, Verschieben und Fit. Shift+Mausrad verwendet horizontale Deltas. Die Zoom-Hotkeys von WebView2 bleiben deaktiviert; unter Windows wird ein alleinstehendes Alt unterdrückt, damit die native Menüschleife den Fokus nicht an sich zieht, und Ctrl/Command + Mausrad stellt bei Bedarf den Fokus mit einer synchronen Neuzeichnung wieder her.
- **PNG-Schnappschuss:** speichert das gerenderte Spektrogramm mit Frequenz- und Zeitraster sowie Achsenbeschriftungen in doppelter Canvas-Auflösung, ohne Ebenenrahmen, Auswahlgriffe, Cursor oder andere interaktive Überlagerungen. Bei aktivem Vorher/Nachher-Modus werden Trennlinie und Beschriftungen einbezogen.
- **Export:** FLAC oder WAV, 16 oder 24 Bit, 44,1 oder 48 kHz, rubato-Resampling, weiche Begrenzung, Metadatenentfernung und Benutzer-Tags. Die Quelldatei ist gegen Überschreiben geschützt.
- **Oberflächensprachen:** Russisch, Englisch, Deutsch und Spanisch. Der Sprachwechsel aktualisiert das Hauptfenster und ein geöffnetes Hilfefenster. Die Auswahl wird in der lokalen Sitzung gespeichert.
- **Lokaler Zustand:** automatisches Speichern und Wiederherstellen der Sitzung, JSON-Presets, Undo/Redo und ein natives Hilfefenster.

Weitere Details stehen in der integrierten Hilfe (F1) und in [DESIGN.md](DESIGN.md).

## Screenshots

| | |
| --- | --- |
| ![Pinselzeichnung im Spektrogramm](shots/final/brush-drawing.png) | ![Gezoomte Ansicht mit Scrollbalken](shots/final/zoom-scrollbars.png) |
| ![Hilfefenster](shots/final/help-window.png) | ![Leerer Zustand](shots/final/empty-state.png) |

## Unterstützte Formate

| Daten | Formate |
| --- | --- |
| Eingangsaudio | FLAC, WAV, MP3, M4A, OGG |
| Audioexport | FLAC (16 oder 24 Bit), WAV PCM (16 oder 24 Bit), 44,1 oder 48 kHz |
| Bildinhalt | PNG, JPG/JPEG, WEBP; Bilder aus der Zwischenablage |
| Schriften | Mitgelieferte TTF-Schriften und installierte TTF/OTF-Schriften |
| PNG-Schnappschuss | PNG, doppelte Canvas-Auflösung |
| Presets und Sitzungen | JSON-Presets, lokale Sitzungsspeicherung |

Die Anwendung ruft weder FFmpeg noch ein anderes externes Audiowerkzeug auf.

## Download und Installation

Release-Builds werden auf der Seite [GitHub Releases](https://github.com/AlekssMain/SpectroStego/releases) des Repositories bereitgestellt.

### Windows

Die Release-Seite enthält eine portable x64-Executable. Laden Sie sie herunter und starten Sie sie direkt; ein Installer ist nicht erforderlich.

Voraussetzungen:

- Windows 10 oder 11 x64.
- Microsoft Edge WebView2 Runtime. Windows 11 enthält sie; auf einer sauberen Windows-10-Installation installieren Sie die Evergreen WebView2 Runtime, falls sie fehlt.
- FFmpeg, Codec-Pakete oder andere externe Medienwerkzeuge sind nicht erforderlich.

### Linux

Verwenden Sie das Paket oder das AppImage von der Release-Seite für die verfügbare Distribution. Der Release-Workflow baut auf Ubuntu 22.04. Distributionspakete installieren ihre Laufzeitabhängigkeiten über den Paketmanager.

So starten Sie ein heruntergeladenes AppImage:

```bash
chmod +x SpectroStego_*.AppImage
./SpectroStego_*.AppImage
```

Linux-Builds verwenden WebKitGTK 4.1 und GTK 3. Die Laufzeitbibliotheken werden normalerweise mit dem Distributionspaket installiert.

### macOS

Fertige macOS-Artefakte werden in diesem Release nicht bereitgestellt. Verwenden Sie die unten stehenden Anweisungen zum Bau aus dem Quellcode, um `.app` und `.dmg` zu erzeugen. Builds sind weder signiert noch notarisiert; macOS kann beim ersten Start das Öffnen über das Kontextmenü verlangen.

## Build aus dem Quellcode

Gemeinsame Voraussetzungen für alle Plattformen:

- Rust stable mit Cargo. Installation von [rustup.rs](https://rustup.rs/).
- Node.js 20 oder neuer mit npm.
- Rust-Abhängigkeiten von Tauri v2, installiert durch `npm ci` oder `npm install`.

Das Projekt verwendet `package-lock.json`; `npm ci` ist der reproduzierbare Installationsbefehl. `npm install` funktioniert ebenfalls.

Für die Entwicklung:

```bash
npm install
npm run tauri dev
```

### Windows

Installieren:

- Rust stable mit der Toolchain `stable-x86_64-pc-windows-msvc`.
- Node.js 20 oder neuer.
- Visual Studio 2022 Build Tools mit der Workload **Desktop development with C++** und einem Windows SDK.
- Microsoft Edge WebView2 Runtime.

Bauen und paketieren:

```powershell
npm install
npm run tauri build
```

Der Build schreibt die Executable und Installer unter `src-tauri/target/release/`. Die portable Executable ist `src-tauri/target/release/spectrostego.exe`.

Für einen lokalen portablen Release ohne Installer, mit aktiviertem Tauri-Custom-Protokoll und aus dem lokalen Build-Rechner abgeleiteten `--remap-path-prefix`-Flags:

```powershell
npm install
npm run release:build
```

`release:build` ist ein Windows-PowerShell-Helfer. Er startet den Produktions-Build des Frontends, aktualisiert die Änderungszeit von `src-tauri/src/lib.rs` im Arbeitsbaum, damit das Anwendungs-Crate das Frontend erneut einbettet, und baut mit dem Feature `custom-protocol`. Die resultierende Executable ist `src-tauri/target/release/spectrostego.exe`.

### Linux

Installieren Sie die Systempakete für Tauri v2. Debian und Ubuntu:

```bash
sudo apt update
sudo apt install -y \
  build-essential curl wget file \
  libwebkit2gtk-4.1-dev libasound2-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev libxdo-dev \
  patchelf xdg-utils
```

Für Fedora, Arch und andere Distributionen installieren Sie die Entsprechungen der Entwicklungspakete für WebKit2GTK 4.1, GTK 3, ALSA, OpenSSL, librsvg, libxdo und AppIndicator. `patchelf` wird vom AppImage-Bundler benötigt.

Bauen und paketieren:

```bash
npm install
npm run tauri build
```

Die Ausgaben werden unter `src-tauri/target/release/bundle/` als deb-, rpm- und AppImage-Pakete geschrieben, sofern der Host sie unterstützt. Die ungepackte Executable ist `src-tauri/target/release/spectrostego`.

### macOS

Installieren:

- Xcode Command Line Tools: `xcode-select --install`.
- Rust stable von rustup.
- Node.js 20 oder neuer.

Bauen und paketieren:

```bash
npm install
npm run tauri build
```

Ausgaben:

- `src-tauri/target/release/bundle/macos/SpectroStego.app`
- `src-tauri/target/release/bundle/dmg/`

Der Standard-Build zielt auf die Architektur des Host-Rechners. Um die andere macOS-Architektur zu bauen, installieren Sie deren Rust-Target und übergeben es an Tauri, zum Beispiel:

```bash
rustup target add x86_64-apple-darwin
npm run tauri build -- --target x86_64-apple-darwin
```

Verwenden Sie `aarch64-apple-darwin` für Apple Silicon.

Lokale macOS-Builds sind nicht signiert. Gatekeeper kann sie blockieren, bis die Anwendung signiert und notarisiert ist.

## Tastenkürzel

| Aktion | Steuerung |
| --- | --- |
| Zeitzoom | Mausrad oder Shift+Mausrad über dem Spektrogramm |
| Frequenzzoom | Ctrl, Alt oder Command + Mausrad über dem Spektrogramm |
| Verschieben | Space + linkes Ziehen; Ziehen mit mittlerer oder rechter Maustaste; Alt + linkes Ziehen |
| Ebenen-Registerkarten scrollen | Die Registerkartenleiste mit der linken Maustaste ziehen; Mausrad über den Registerkarten |
| Wiedergabe oder Pause | Kurzes Drücken von Space, wenn der Fokus nicht in einem Textfeld liegt |
| Solo / Bypass | `S` / `M` |
| Rückgängig / Wiederholen | `Ctrl+Z` / `Ctrl+Y` oder `Ctrl+Shift+Z` |
| Audio öffnen | `Ctrl+O` |
| Export | `Ctrl+E` |
| Bild einfügen | `Ctrl+V` |
| Hilfe | `F1` oder die Schaltfläche Hilfe |
| Präzises Ziehen | Shift beim Ziehen einer Ebene, eines Reglers oder eines Zahlenfelds |

Die vollständige Tastenkürzeltabelle, Pinselmodifikatoren und Parameterbereiche stehen in der integrierten Hilfe.

## Tests und Prüfungen

```bash
npm run build
npm run test:core
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets
```

`npm run test:core` führt die Rust-Tests für DSP, Export, Metadaten, PNG-Schnappschuss-Speichern und Engine aus. Der Release-Helfer unter Windows ist als `npm run release:build` verfügbar.

## Release-Automatisierung

Der Workflow [.github/workflows/release.yml](.github/workflows/release.yml) läuft bei einem `v*`-Tag. Er baut die Anwendung in einer Matrix für Windows x64 und Ubuntu 22.04, führt die Kerntests aus und verwendet `tauri-apps/tauri-action@v0`, um die Ergebnisse an ein GitHub-Release anzuhängen. Der Windows-Job erstellt die ungepackte portable Executable; der Linux-Job erstellt die Standard-Tauri-Pakete.

Der Workflow leitet über [scripts/set-remap-env.mjs](scripts/set-remap-env.mjs) vor dem Kompilieren `--remap-path-prefix`-Flags für Workspace, Benutzer-Home, Cargo-Home, rustup-Home und temporäres Verzeichnis ab. Die Flags werden über die Build-Umgebung von Cargo angewendet, damit Ausgabedateien keine maschinenspezifischen Pfade einbetten. Das Windows-Release-Buildskript wendet dieselbe Zuordnung über die kodierte Cargo-Variable `CARGO_ENCODED_RUSTFLAGS` an.

## Projektstruktur

```text
SpectroStego/
  src/                    React-+-TypeScript-Oberfläche, Wörterbücher und Hilfe-Renderer
    components/           Spektrogramm, Inspektor, Dialoge und Steuerelemente
    i18n/                 ru.ts, en.ts, de.ts, es.ts
    lib/                  API-Brücke, Standardwerte, Pinselmodell und Schemas
  src-tauri/              Rust-DSP-Engine und Tauri-Befehle
    src/                  audio, dsp, payload, export, engine, commands
    assets/fonts/         mitgelieferte Schriften und ihre Lizenzen
    tauri.windows.conf.json  Fenstereinstellungen für WebView2 unter Windows
  demo/                   Demo-Audio und Referenzmaterialien
  shots/final/            Anwendungsscreenshots
  scripts/                Build- und Pfad-Remapping-Helfer für Releases
  .github/workflows/      Release-Build per Tag und GitHub-Release-Erstellung
  DESIGN.md               Notizen zu visuellem Design und Interaktion
  LICENSE                 MIT-Lizenz
```

## Datenschutz

Audio, Bilder, Tags, lokale Sitzungen und Presets werden auf diesem Rechner verarbeitet. Die Anwendung lädt sie nicht hoch. Encoder und Decoder der Codec-Vorschau sowie die FLAC/WAV-Schreiber laufen im Prozess.

## Einschränkungen

- Die MP3-Modi der Codec-Vorschau führen echte LAME-Roundtrips aus. Die Modi 16 kHz und 14 kHz simulieren eine Absenkung des oberen Bands; sie sind keine Implementierungen von OGG, Opus, AAC oder messenger-spezifischen Codecs.
- Die Pinselmaske ist fest auf 640×180 Pixel begrenzt. Die Pinselstärke wird beim Zeichnen in Bildschirmpixeln definiert; Zoomen skaliert die fertige Maske. Stiftdruck und Strichglättung sind nicht implementiert.
- FFT-Größe und -Fenster der Anzeige sind unabhängig von der Ebenensynthese, die stets ISTFT 2048, Hop 512 und ein Hann-Fenster verwendet.
- Upsampling stellt bereits im Quellmaterial fehlende Frequenzen nicht wieder her. Es erweitert nur das nutzbare Ebenenraster bis zur neuen Nyquist-Grenze.
- Systemschriften hängen von der Installation ab. Die Schriftauswahl meldet Abdeckung für Basis-Latein, erweitertes Latein und Kyrillisch, kann aber keine fehlenden Glyphen in einer Schrift ergänzen.
- Der Speicherbedarf von Ebenen wächst mit Anzahl und Dauer. Synthetisierte Puffer werden bis zur Cache-Kapazität vorgehalten; der aktuelle Render bleibt auch dann erhalten, wenn er diese Kapazität überschreitet.
- Die Executable ist nicht codesigniert. LAME wird unter LGPL verteilt; prüfen Sie die Verteilungsanforderungen, wenn Sie Builds weitergeben.

## Lizenz

MIT. Siehe [LICENSE](LICENSE).
