import type { HelpDictionary } from "../lib/helpSchema";

export const ui = {
  "Player": "Player",
  "Desktop app required": "Desktop app required",
  "System dialogs are available in the desktop app. Launch SpectroStego.": "System dialogs are available in the desktop app. Launch SpectroStego.",
  "Could not open dialog": "Could not open dialog",
  "Audio loaded": "Audio loaded",
  "{name} · {sampleRate} · {duration} · {channels}": "{name} · {sampleRate} · {duration} · {channels}",
  "mono": "mono",
  "stereo": "stereo",
  "Could not load audio": "Could not load audio",
  "The drone generator is available in the desktop app.": "The drone generator is available in the desktop app.",
  "Clean carrier ready": "Clean carrier ready",
  "{hz} Hz · {duration} · {sampleRate}": "{hz} Hz · {duration} · {sampleRate}",
  "Could not create carrier": "Could not create carrier",
  "Sample rate raised to 44.1 kHz": "Sample rate raised to 44.1 kHz",
  "The frequency grid for layers is wider. The source file on disk was not changed.": "The frequency grid for layers is wider. The source file on disk was not changed.",
  "Upsampling failed": "Upsampling failed",
  "Snapshot is available in the desktop app": "Snapshot is available in the desktop app",
  "Launch SpectroStego via Tauri.": "Launch SpectroStego via Tauri.",
  "Spectrogram is not ready yet": "Spectrogram is not ready yet",
  "Wait for the chart to update and try again.": "Wait for the chart to update and try again.",
  "PNG snapshot saved": "PNG snapshot saved",
  "Could not save snapshot": "Could not save snapshot",
  "Load audio first": "Load audio first",
  "Then insert an image into the layer.": "Then insert an image into the layer.",
  "Image loaded": "Image loaded",
  "Proportions are fitted to the linear scale.": "Proportions are fitted to the linear scale.",
  "Image added as a new layer": "Image added as a new layer",
  "Proportions are fitted automatically.": "Proportions are fitted automatically.",
  "Could not select image": "Could not select image",
  "Paste image": "Paste image",
  "Proportions are still being calculated": "Proportions are still being calculated",
  "Wait for the layer's first render and try again.": "Wait for the layer's first render and try again.",
  "The layer has no raster": "The layer has no raster",
  "Check the warnings: the image may not be loaded or the font may lack glyphs.": "Check the warnings: the image may not be loaded or the font may lack glyphs.",
  "Proportions fitted": "Proportions fitted",
  "Layer duration: {duration} s. The drawing's width and height are now matched on the linear scale.": "Layer duration: {duration} s. The drawing's width and height are now matched on the linear scale.",
  "Could not open help": "Could not open help",
  "System fonts are unavailable": "System fonts are unavailable",
  "Session restored": "Session restored",
  "Clean sub-bass carrier": "Clean sub-bass carrier",
  "Session source file is unavailable": "Session source file is unavailable",
  "Project settings were preserved. Load the audio again.": "Project settings were preserved. Load the audio again.",
  "Could not read the saved session": "Could not read the saved session",
  "Codec Preview failed": "Codec Preview failed",
  "Could not produce a compressed preview.": "Could not produce a compressed preview.",
  "Render error": "Render error",
  "Preset saved": "Preset saved",
  "Could not save preset": "Could not save preset",
  "This is not a SpectroStego preset file.": "This is not a SpectroStego preset file.",
  "Preset loaded": "Preset loaded",
  "{layers} layers · {lowPass}": "{layers} layers · {lowPass}",
  "Low-Pass off": "Low-Pass off",
  "Could not load preset": "Could not load preset",
  "Export is available in the desktop app": "Export is available in the desktop app",
  "Source tags removed · user tags: {count}": "Source tags removed · user tags: {count}",
  "All metadata removed": "All metadata removed",
  "Source metadata preserved · overridden tags: {count}": "Source metadata preserved · overridden tags: {count}",
  "Source metadata preserved": "Source metadata preserved",
  "{format} ready": "{format} ready",
  "{bits}-bit": "{bits}-bit",
  "peak {peak} dBFS": "peak {peak} dBFS",
  "clean carrier, Bypass": "clean carrier, Bypass",
  "Export failed": "Export failed",
  "Unsupported file": "Unsupported file",
  "Drop audio (FLAC, WAV, MP3, M4A, OGG) or an image (PNG, JPG, WEBP).": "Drop audio (FLAC, WAV, MP3, M4A, OGG) or an image (PNG, JPG, WEBP).",
  "Track longer than 5 minutes: {duration}.": "Track longer than 5 minutes: {duration}.",
  "Long tracks use more memory for the spectrogram and export. You can trim the working range to the first 5 minutes; the source file will not change.": "Long tracks use more memory for the spectrogram and export. You can trim the working range to the first 5 minutes; the source file will not change.",
  "Working range trimmed to 5 minutes": "Working range trimmed to 5 minutes",
  "You can change the boundaries in the Carrier: filters and fades section.": "You can change the boundaries in the Carrier: filters and fades section.",
  "Trim to 5 minutes": "Trim to 5 minutes",
  "Keep the full track": "Keep the full track",
  "Low sample rate: {rate}. The upper range is unavailable for layers.": "Low sample rate: {rate}. The upper range is unavailable for layers.",
  "Above about {cutoff} the spectrum is almost empty, as with an old MP3.": "Above about {cutoff} the spectrum is almost empty, as with an old MP3.",
  "Upsampling to 44.1 kHz before embedding is recommended. It will not restore lost frequencies, but it extends the safe grid to {limit}.": "Upsampling to 44.1 kHz before embedding is recommended. It will not restore lost frequencies, but it extends the safe grid to {limit}.",
  "The upper band is already lost in the source. Upsampling will not restore it; only the remaining spectrum is available for layers.": "The upper band is already lost in the source. Upsampling will not restore it; only the remaining spectrum is available for layers.",
  "Upsampling…": "Upsampling…",
  "Upsample to 44.1 kHz": "Upsample to 44.1 kHz",
  "Hide warning": "Hide warning",
  "Restoring session…": "Restoring session…",
  "Checking the carrier and settings of the last project.": "Checking the carrier and settings of the last project.",
  "Drop the file": "Drop the file",
  "Audio will replace the carrier. An image will go into the active layer or create a new one.": "Audio will replace the carrier. An image will go into the active layer or create a new one.",
  "Advanced settings": "Advanced settings",
  "Spectrogram analysis, synthesis phase and compression resilience checks.": "Spectrogram analysis, synthesis phase and compression resilience checks.",
  "Basic parameters stay on the main screen.": "Basic parameters stay on the main screen.",
  "Done": "Done",
  "Spectrogram analysis": "Spectrogram analysis",
  "FFT window size (display)": "FFT window size (display)",
  "Larger window: better frequency resolution but worse time resolution. 2048 suits most tracks.": "Larger window: better frequency resolution but worse time resolution. 2048 suits most tracks.",
  "1024 · quick overview": "1024 · quick overview",
  "2048 · balanced": "2048 · balanced",
  "4096 · frequency detail": "4096 · frequency detail",
  "8192 · maximum precision": "8192 · maximum precision",
  "Window function": "Window function",
  "Hann gives an even image. Blackman suppresses side lobes but blurs fine strokes more.": "Hann gives an even image. Blackman suppresses side lobes but blurs fine strokes more.",
  "Display floor": "Display floor",
  "{value} dB": "{value} dB",
  "Everything quieter than this level becomes the palette background.": "Everything quieter than this level becomes the palette background.",
  "Display ceiling": "Display ceiling",
  "Brightness of the loudest areas. Does not affect the file or volume.": "Brightness of the loudest areas. Does not affect the file or volume.",
  "ISTFT phase": "ISTFT phase",
  "Random phase for each frame": "Random phase for each frame",
  "Synthesis: ISTFT 2048, hop 512, Hann, 12 ms micro-fade. Seed:": "Synthesis: ISTFT 2048, hop 512, Hann, 12 ms micro-fade. Seed:",
  "Change phase": "Change phase",
  "A new seed rebuilds layer buffers. This helps when random-phase tonal artifacts are audible.": "A new seed rebuilds layer buffers. This helps when random-phase tonal artifacts are audible.",
  "Log-scale compensation": "Log-scale compensation",
  "Stretch the drawing for the active layer": "Stretch the drawing for the active layer",
  "The upper part of the image is pre-stretched along the logarithmic frequency axis. In log analyzers (Spek, Sonic Visualiser) letters look more even. In the linear preview the drawing is intentionally distorted.": "The upper part of the image is pre-stretched along the logarithmic frequency axis. In log analyzers (Spek, Sonic Visualiser) letters look more even. In the linear preview the drawing is intentionally distorted.",
  "Add a layer to configure compensation.": "Add a layer to configure compensation.",
  "Post-compression preview": "Post-compression preview",
  "MP3 is encoded with LAME and immediately decoded in memory. Cutoffs at 16 and 14 kHz simulate upper-band loss in messengers without encoding. The chart and player switch to the result; the readability estimate refers to the original mix before compression.": "MP3 is encoded with LAME and immediately decoded in memory. Cutoffs at 16 and 14 kHz simulate upper-band loss in messengers without encoding. The chart and player switch to the result; the readability estimate refers to the original mix before compression.",
  "Compression scenario": "Compression scenario",
  "MP3 64 kbps loses more high-frequency detail than 128 kbps. Cutoffs at 16 and 14 kHz show upper-band filtering only.": "MP3 64 kbps loses more high-frequency detail than 128 kbps. Cutoffs at 16 and 14 kHz show upper-band filtering only.",
  "MP3 128 kbps · LAME, Joint Stereo": "MP3 128 kbps · LAME, Joint Stereo",
  "MP3 64 kbps · LAME, low bitrate": "MP3 64 kbps · LAME, low bitrate",
  "Cutoff above 16 kHz · Telegram, Discord (simulation)": "Cutoff above 16 kHz · Telegram, Discord (simulation)",
  "Cutoff above 14 kHz · heavy compression (simulation)": "Cutoff above 14 kHz · heavy compression (simulation)",
  "Active: {codec}": "Active: {codec}",
  "PCM {source} → MP3 {encoded} · readability: {readability}": "PCM {source} → MP3 {encoded} · readability: {readability}",
  "No data": "No data",
  "PCM {source} → {codec} · readability: {readability}": "PCM {source} → {codec} · readability: {readability}",
  "Back to original": "Back to original",
  "Post-compression preview ({preset})": "Post-compression preview ({preset})",
  "No file is written to disk.": "No file is written to disk.",
  "Peak after decoding": "Peak after decoding",
  "Render": "Render",
  "{ms} ms": "{ms} ms",
  "Spectrogram and visualization": "Spectrogram and visualization",
  "Spectrogram display options": "Spectrogram display options",
  "Palette": "Palette",
  "Frequency axis scale": "Frequency axis scale",
  "Lin.": "Lin.",
  "Linear frequency scale": "Linear frequency scale",
  "Logarithmic frequency scale": "Logarithmic frequency scale",
  "Comparison curtain: source spectrum on the left, final mix on the right": "Comparison curtain: source spectrum on the left, final mix on the right",
  "Before / After": "Before / After",
  "Time zoom": "Time zoom",
  "sec": "sec",
  "Zoom out time": "Zoom out time",
  "Zoom in time": "Zoom in time",
  "Show the whole range": "Show the whole range",
  "Frequency zoom": "Frequency zoom",
  "Hz": "Hz",
  "Zoom out frequency": "Zoom out frequency",
  "Zoom in frequency": "Zoom in frequency",
  "Advanced": "Advanced",
  "PCM {source} → MP3 {encoded}. The chart and player show the decoded file.": "PCM {source} → MP3 {encoded}. The chart and player show the decoded file.",
  "PCM {source} → spectrum cutoff only. Audio is not encoded; the upper-band loss is simulated.": "PCM {source} → spectrum cutoff only. Audio is not encoded; the upper-band loss is simulated.",
  "Back to mix": "Back to mix",
  "Band SNR for the layer: {snr} dB. Payload RMS: {rms} dBFS.": "Band SNR for the layer: {snr} dB. Payload RMS: {rms} dBFS.",
  "The estimate refers to the original mix before compression.": "The estimate refers to the original mix before compression.",
  "SNR {snr} dB · {rms} dBFS": "SNR {snr} dB · {rms} dBFS",
  "before compression": "before compression",
  "First render: fitting resolution to the chart width…": "First render: fitting resolution to the chart width…",
  "Frequency color zones": "Frequency color zones",
  "bass 20-500 Hz": "bass 20-500 Hz",
  "squeak 1-4 kHz": "squeak 1-4 kHz",
  "stealth 5-16 kHz": "stealth 5-16 kHz",
  "Last background render time": "Last background render time",
  "updating…": "updating…",
  "Double-click: reset. Shift: 0.1× step": "Double-click: reset. Shift: 0.1× step",
  "Mouse wheel: precise step": "Mouse wheel: precise step",
  "A drone of four harmonics with slow modulation. The top of the spectrum stays clear for the message.": "A drone of four harmonics with slow modulation. The top of the spectrum stays clear for the message.",
  "Duration: {duration}": "Duration: {duration}",
  "Cancel": "Cancel",
  "Creating carrier…": "Creating carrier…",
  "Create carrier": "Create carrier",
  "Sample rate": "Sample rate",
  "44 100 Hz": "44 100 Hz",
  "48 000 Hz": "48 000 Hz",
  "What you get": "What you get",
  "Stereo, with soft edges. Fundamental {base} Hz, harmonics up to {top} Hz.": "Stereo, with soft edges. Fundamental {base} Hz, harmonics up to {top} Hz.",
  "Base frequency": "Base frequency",
  "Deep bass is heard less well on phones than on headphones. 55–70 Hz sounds full without booming.": "Deep bass is heard less well on phones than on headphones. 55–70 Hz sounds full without booming.",
  "Duration": "Duration",
  "{value} s": "{value} s",
  "Modulation": "Modulation",
  "Slow volume breathing. 50–65% gives a lively background without pulsing.": "Slow volume breathing. 50–65% gives a lively background without pulsing.",
  "Saturation": "Saturation",
  "Adds odd harmonics and density. Above 75% the drone becomes noticeably dirtier.": "Adds odd harmonics and density. Above 75% the drone becomes noticeably dirtier.",
  "The spectrum you can read.": "The spectrum you can read.",
  "Load a track and write a message directly into its spectrogram. Or create a clean sub-bass drone if you do not have suitable music at hand.": "Load a track and write a message directly into its spectrogram. Or create a clean sub-bass drone if you do not have suitable music at hand.",
  "Drop audio here": "Drop audio here",
  "FLAC, WAV, MP3, M4A or OGG · up to 15 minutes is comfortable; long tracks can be trimmed": "FLAC, WAV, MP3, M4A or OGG · up to 15 minutes is comfortable; long tracks can be trimmed",
  "Opening…": "Opening…",
  "Choose audio file": "Choose audio file",
  "or": "or",
  "Create a clean sub-bass carrier": "Create a clean sub-bass carrier",
  "Available content types": "Available content types",
  "Multiline text": "Multiline text",
  "Monochrome images": "Monochrome images",
  "QR codes": "QR codes",
  "Morse code": "Morse code",
  "Spectrogram brush": "Spectrogram brush",
  "Audio, images and tags are processed only on this computer.": "Audio, images and tags are processed only on this computer.",
  "Mix export": "Mix export",
  "Bypass is active: the processed carrier is exported without embedded layers.": "Bypass is active: the processed carrier is exported without embedded layers.",
  "No active layers: the clean processed carrier is exported.": "No active layers: the clean processed carrier is exported.",
  "The output file contains the carrier, all active layers and the soft limiter.": "The output file contains the carrier, all active layers and the soft limiter.",
  "Mix peak: {peak}": "Mix peak: {peak}",
  "Encoding and cleaning…": "Encoding and cleaning…",
  "Export {format}": "Export {format}",
  "Bypass is active: only the processed carrier will be exported. Turn off Bypass to export the mix.": "Bypass is active: only the processed carrier will be exported. Turn off Bypass to export the mix.",
  "No active layers: the clean processed carrier will be exported.": "No active layers: the clean processed carrier will be exported.",
  "Format and quality": "Format and quality",
  "Format": "Format",
  "Export format": "Export format",
  "FLAC lossless": "FLAC lossless",
  "FLAC lossless, recommended for ARG.": "FLAC lossless, recommended for ARG.",
  "WAV PCM, uncompressed.": "WAV PCM, uncompressed.",
  "Bit depth": "Bit depth",
  "16-bit": "16-bit",
  "24-bit": "24-bit",
  "Suggested name": "Suggested name",
  "Source is protected from overwrite": "Source is protected from overwrite",
  "Duration {duration} · estimate {size}": "Duration {duration} · estimate {size}",
  "Metadata": "Metadata",
  "SpectroStego: Help": "SpectroStego: Help",
  "Help": "Help",
  "Help sections": "Help sections",
  "Low-Pass {freq}": "Low-Pass {freq}",
  "Cleanup + {count} tags": "Cleanup + {count} tags",
  "Full cleanup": "Full cleanup",
  "Preserve + {count} tags": "Preserve + {count} tags",
  "Keep tags": "Keep tags",
  "Project inspector": "Project inspector",
  "Content layers": "Content layers",
  "Layer {number}: {kind}": "Layer {number}: {kind}",
  "Add layer": "Add layer",
  "Duplicate layer": "Duplicate layer",
  "Remove active layer": "Remove active layer",
  "Layers: {count}. Each layer can be moved and resized independently.": "Layers: {count}. Each layer can be moved and resized independently.",
  "More warnings: {count}": "More warnings: {count}",
  "Placement": "Placement",
  "Min frequency, Hz": "Min frequency, Hz",
  "Lower edge of the layer spectrum. Mouse wheel: ±10 Hz.": "Lower edge of the layer spectrum. Mouse wheel: ±10 Hz.",
  "Max frequency, Hz": "Max frequency, Hz",
  "Safe limit: {cap} Hz (Nyquist minus 500 Hz). Mouse wheel: ±10 Hz.": "Safe limit: {cap} Hz (Nyquist minus 500 Hz). Mouse wheel: ±10 Hz.",
  "Start, s": "Start, s",
  "Layer start relative to the working range. Mouse wheel: ±0.1 s.": "Layer start relative to the working range. Mouse wheel: ±0.1 s.",
  "Duration, s": "Duration, s",
  "Layer duration. Mouse wheel: ±0.1 s.": "Layer duration. Mouse wheel: ±0.1 s.",
  "Drag the frame on the chart. Shift: 0.1× step.": "Drag the frame on the chart. Shift: 0.1× step.",
  "Pick a duration so that the drawing's proportions on the linear spectrogram are close to the original": "Pick a duration so that the drawing's proportions on the linear spectrogram are close to the original",
  "Auto proportions": "Auto proportions",
  "Layer is included in the mix": "Layer is included in the mix",
  "Mute: the layer stays in the project but is not embedded or exported.": "Mute: the layer stays in the project but is not embedded or exported.",
  "Layer mirroring": "Layer mirroring",
  "Flip horizontally: reverse in time": "Flip horizontally: reverse in time",
  "Flip vertically: invert frequencies": "Flip vertically: invert frequencies",
  "Content": "Content",
  "Layer content type": "Layer content type",
  "Text": "Text",
  "Image": "Image",
  "Morse": "Morse",
  "Brush": "Brush",
  "Caption": "Caption",
  "Enter text. Multiple lines are supported…": "Enter text. Multiple lines are supported…",
  "A line break creates a second line on the spectrogram. Built-in fonts support basic and extended Latin and Cyrillic.": "A line break creates a second line on the spectrogram. Built-in fonts support basic and extended Latin and Cyrillic.",
  "Font": "Font",
  "Russo One and Play Bold give the densest strokes. Installed system fonts appear in the shared list.": "Russo One and Play Bold give the densest strokes. Installed system fonts appear in the shared list.",
  "Built-in fonts": "Built-in fonts",
  "Loading fonts…": "Loading fonts…",
  "System fonts ({count})": "System fonts ({count})",
  " · Cyrillic + extended Latin": " · Cyrillic + extended Latin",
  " · Cyrillic + Latin": " · Cyrillic + Latin",
  " · Extended Latin (DE/ES)": " · Extended Latin (DE/ES)",
  " · Basic Latin": " · Basic Latin",
  " · Cyrillic": " · Cyrillic",
  " · Limited glyphs": " · Limited glyphs",
  "Scanning system fonts…": "Scanning system fonts…",
  "The font lacks glyphs: {glyphs}. Choose a font that supports these characters or remove them.": "The font lacks glyphs: {glyphs}. Choose a font that supports these characters or remove them.",
  "Font size": "Font size",
  "Tracking": "Tracking",
  "Line height": "Line height",
  "Outline": "Outline",
  "Drop a file into the window or paste from the clipboard": "Drop a file into the window or paste from the clipboard",
  "Replace": "Replace",
  "Choose file": "Choose file",
  "Paste (Ctrl+V)": "Paste (Ctrl+V)",
  "Invert colors": "Invert colors",
  "White areas become silence, dark areas produce signal.": "White areas become silence, dark areas produce signal.",
  "Brightness": "Brightness",
  "Contrast": "Contrast",
  "Gamma": "Gamma",
  "Gamma above 1 brightens light details; below 1 strengthens shadows.": "Gamma above 1 brightens light details; below 1 strengthens shadows.",
  "Pixel brightness sets the signal amplitude at the corresponding frequency. Conversion to grayscale is automatic.": "Pixel brightness sets the signal amplitude at the corresponding frequency. Conversion to grayscale is automatic.",
  "Text or link for the QR code": "Text or link for the QR code",
  "Bright modules become signal, dark modules produce silence. Keep square proportions: click Auto proportions after entering the text. The size is fitted automatically, up to 1800 bytes.": "Bright modules become signal, dark modules produce silence. Keep square proportions: click Auto proportions after entering the text. The size is fitted automatically, up to 1800 bytes.",
  "Morse message": "Morse message",
  "A dot is encoded as a short stroke and a dash as a long one. Cyrillic, Latin, digits and punctuation are supported. A space separates words.": "A dot is encoded as a short stroke and a dash as a long one. Cyrillic, Latin, digits and punctuation are supported. A space separates words.",
  "Drawing tool": "Drawing tool",
  "Adds signal along the stroke": "Adds signal along the stroke",
  "Eraser": "Eraser",
  "Removes signal along the stroke": "Removes signal along the stroke",
  "Tool shape": "Tool shape",
  "Freehand": "Freehand",
  "Freehand brush; Shift draws a straight line": "Freehand brush; Shift draws a straight line",
  "Rectangle": "Rectangle",
  "Rectangle outline; Shift draws a square": "Rectangle outline; Shift draws a square",
  "Ellipse": "Ellipse",
  "Ellipse outline; Shift draws a circle": "Ellipse outline; Shift draws a circle",
  "Brush size": "Brush size",
  "Edge hardness": "Edge hardness",
  "Stroke intensity": "Stroke intensity",
  "Clear drawing": "Clear drawing",
  "Shift while clicking or dragging draws a straight line from the press point to the cursor.": "Shift while clicking or dragging draws a straight line from the press point to the cursor.",
  "The rectangle stretches from the press point to the release point. Shift draws a square.": "The rectangle stretches from the press point to the release point. Shift draws a square.",
  "The ellipse stretches from the press point to the release point. Shift draws a circle.": "The ellipse stretches from the press point to the release point. Shift draws a circle.",
  "Thickness is set in screen pixels at drawing time; zoom scales the finished drawing. Mask 640×180.": "Thickness is set in screen pixels at drawing time; zoom scales the finished drawing. Mask 640×180.",
  "The frame can be moved by its label, handles and numeric fields. Ctrl + dragging inside the frame also moves the layer without changing the drawing.": "The frame can be moved by its label, handles and numeric fields. Ctrl + dragging inside the frame also moves the layer without changing the drawing.",
  "No mode selected. The layer is not embedded or exported. Choose a mode above to bring the layer back, or export the processed carrier without a signal.": "No mode selected. The layer is not embedded or exported. Choose a mode above to bring the layer back, or export the processed carrier without a signal.",
  "Synthesis and volume": "Synthesis and volume",
  "{carrier} / {payload} dB · {width}%": "{carrier} / {payload} dB · {width}%",
  "Volume of the source track or drone before mixing. A quiet track can be raised and a boomy bass lowered; the limiter protects peaks at -1 dBFS.": "Volume of the source track or drone before mixing. A quiet track can be raised and a boomy bass lowered; the limiter protects peaks at -1 dBFS.",
  "Optimal: -22…-15 dB (clearly visible on the chart, almost inaudible to the ear).": "Optimal: -22…-15 dB (clearly visible on the chart, almost inaudible to the ear).",
  "0%: center, identical in L and R. 100%: the left half of the drawing goes to L, the right half to R. Both halves are heard in mono.": "0%: center, identical in L and R. 100%: the left half of the drawing goes to L, the right half to R. Both halves are heard in mono.",
  "Phase is random for each ISTFT frame. A 12 ms micro-fade at layer edges removes clicks. Mix peaks are limited by a soft limiter to -1 dBFS.": "Phase is random for each ISTFT frame. A 12 ms micro-fade at layer edges removes clicks. Mix peaks are limited by a soft limiter to -1 dBFS.",
  "Carrier: filters and fades": "Carrier: filters and fades",
  "Sub-bass drone": "Sub-bass drone",
  "A new clean carrier at 40-110 Hz. Creating it replaces the current project.": "A new clean carrier at 40-110 Hz. Creating it replaces the current project.",
  "Create drone": "Create drone",
  "Low-Pass: remove high frequencies": "Low-Pass: remove high frequencies",
  "Global carrier low-pass filter. After it, the upper spectrum stays clear for the message.": "Global carrier low-pass filter. After it, the upper spectrum stays clear for the message.",
  "Cutoff frequency": "Cutoff frequency",
  "Roll-off slope": "Roll-off slope",
  "12 dB/oct · gentle": "12 dB/oct · gentle",
  "24 dB/oct · recommended": "24 dB/oct · recommended",
  "36 dB/oct · steep": "36 dB/oct · steep",
  "48 dB/oct · maximum": "48 dB/oct · maximum",
  "Spectral Carve: cut the band only under layers": "Spectral Carve: cut the band only under layers",
  "Band-stop only inside the rectangles of active layers, with about 42 dB attenuation. The rest of the track spectrum is untouched. When a frame moves, the carrier is recalculated.": "Band-stop only inside the rectangles of active layers, with about 42 dB attenuation. The rest of the track spectrum is untouched. When a frame moves, the carrier is recalculated.",
  "Trim and fades": "Trim and fades",
  "Track start, s": "Track start, s",
  "Track end, s": "Track end, s",
  "Working range {duration} s. Only this range is exported.": "Working range {duration} s. Only this range is exported.",
  "Smooth fades are applied to the final mix at the edges of the working range.": "Smooth fades are applied to the final mix at the edges of the working range.",
  "Save preset": "Save preset",
  "Load preset": "Load preset",
  "The session is saved automatically on this computer.": "The session is saved automatically on this computer.",
  "Remove all metadata": "Remove all metadata",
  "Full cleanup of the source: artist, title, album, cover art, encoder and service tags. The source file is not changed.": "Full cleanup of the source: artist, title, album, cover art, encoder and service tags. The source file is not changed.",
  "User tags": "User tags",
  "optional": "optional",
  "Written on top of the cleaned file. Useful for a decoy trail or a hint.": "Written on top of the cleaned file. Useful for a decoy trail or a hint.",
  "Source tags are kept; matching keys are replaced by the new values.": "Source tags are kept; matching keys are replaced by the new values.",
  "Tag key {number}": "Tag key {number}",
  "Tag value {number}": "Tag value {number}",
  "Value": "Value",
  "Remove tag {number}": "Remove tag {number}",
  "Add tag": "Add tag",
  "Close window": "Close window",
  "s": "s",
  "Mute": "Mute",
  "BEFORE": "BEFORE",
  "AFTER": "AFTER",
  "Rendering spectrogram…": "Rendering spectrogram…",
  "Interactive spectrogram. Drag a layer frame with the mouse; in brush mode, draw on the canvas. The mouse wheel changes time zoom, Ctrl and the wheel zoom frequencies. Middle or right button, Alt or Space with the left button pans. Arrow keys scroll the zoomed area. Exact values are available in the inspector's numeric fields.": "Interactive spectrogram. Drag a layer frame with the mouse; in brush mode, draw on the canvas. The mouse wheel changes time zoom, Ctrl and the wheel zoom frequencies. Middle or right button, Alt or Space with the left button pans. Arrow keys scroll the zoomed area. Exact values are available in the inspector's numeric fields.",
  "Horizontal spectrogram scroll": "Horizontal spectrogram scroll",
  "Vertical frequency scroll": "Vertical frequency scroll",
  "Could not enable WebGL2.": "Could not enable WebGL2.",
  "Update the graphics driver or WebView2.": "Update the graphics driver or WebView2.",
  "Close notification": "Close notification",
  "Playback time {time}, duration {total}": "Playback time {time}, duration {total}",
  "Updating spectrum…": "Updating spectrum…",
  "Player transport": "Player transport",
  "Pause (Space)": "Pause (Space)",
  "Play (Space)": "Play (Space)",
  "Stop (return to start)": "Stop (return to start)",
  "Loop the working range": "Loop the working range",
  "Listen only to the generated layers (S)": "Listen only to the generated layers (S)",
  "Listen only to the cleaned carrier without layers (M)": "Listen only to the cleaned carrier without layers (M)",
  "Action history": "Action history",
  "Undo (Ctrl+Z)": "Undo (Ctrl+Z)",
  "Redo (Ctrl+Y)": "Redo (Ctrl+Y)",
  "Loading audio": "Loading audio",
  "Open audio": "Open audio",
  "Loading…": "Loading…",
  "Language": "Language",
  "Switch language": "Switch language",
  "Help (F1)": "Help (F1)",
  "PNG snapshot": "PNG snapshot",
  "Export (Ctrl+E)": "Export (Ctrl+E)",
  "Export": "Export",
  "Could not start playback. Press Play again.": "Could not start playback. Press Play again.",
  "Could not prepare audio for the player: {error}": "Could not prepare audio for the player: {error}",
  "The audio is still being prepared. Try again in a moment.": "The audio is still being prepared. Try again in a moment.",
  "IPC returned an unexpected binary data format": "IPC returned an unexpected binary data format",
  "Corrupted spectrogram render response": "Corrupted spectrogram render response",
  "Inconsistent spectrogram dimensions": "Inconsistent spectrogram dimensions",
  "Spectrogram render response is truncated": "Spectrogram render response is truncated",
  "Save spectrogram snapshot": "Save spectrogram snapshot",
  "Audio files": "Audio files",
  "Open image": "Open image",
  "Image files": "Image files",
  "SpectroStego preset": "SpectroStego preset",
  "Mode not selected": "Mode not selected",
  "Brush drawing": "Brush drawing",
  "Empty text": "Empty text",
  "No file": "No file",
  "QR code": "QR code",
  "kHz": "kHz",
  "B": "B",
  "KB": "KB",
  "MB": "MB",
  "Too dim: blends into the track background": "Too dim: blends into the track background",
  "Too bright: clearly audible": "Too bright: clearly audible",
  "Excellent readability": "Excellent readability",
  "MP3 (LAME {bitrate} kbps, Joint Stereo)": "MP3 (LAME {bitrate} kbps, Joint Stereo)",
  "Simulated cutoff above {hz} Hz": "Simulated cutoff above {hz} Hz",
  "Upper-band cutoff simulation": "Upper-band cutoff simulation",
  "Actual encoding and decoding in memory. The readability estimate below refers to the original mix.": "Actual encoding and decoding in memory. The readability estimate below refers to the original mix.",
  "Audio is not encoded. A steep upper-band cutoff typical for messengers and voice modes is simulated.": "Audio is not encoded. A steep upper-band cutoff typical for messengers and voice modes is simulated.",
  "Title": "Title",
  "Artist": "Artist",
  "Album": "Album",
  "Comment": "Comment",
  "Genre": "Genre",
  "Year": "Year",
  "Track number": "Track number",
  "Encoder": "Encoder",
  "Description": "Description",
  "Copyright": "Copyright",
  "MP3 128 kbps": "MP3 128 kbps",
  "MP3 64 kbps": "MP3 64 kbps",
  "Cutoff above 16 kHz": "Cutoff above 16 kHz",
  "Cutoff above 14 kHz": "Cutoff above 14 kHz",
  "Action": "Action",
  "Control": "Control",
  "Off": "Off",
  "DSP core is unavailable": "DSP core is unavailable",
  "Could not load audio: {error}": "Could not load audio: {error}",
  "Background audio loading task: {error}": "Background audio loading task: {error}",
  "Could not create carrier: {error}": "Could not create carrier: {error}",
  "Background drone generation task: {error}": "Background drone generation task: {error}",
  "Could not change sample rate: {error}": "Could not change sample rate: {error}",
  "Background resampling task: {error}": "Background resampling task: {error}",
  "Background render task: {error}": "Background render task: {error}",
  "Background player task: {error}": "Background player task: {error}",
  "Export failed: {error}": "Export failed: {error}",
  "Background export task: {error}": "Background export task: {error}",
  "Font scan: {error}": "Font scan: {error}",
  "Glyph check: {error}": "Glyph check: {error}",
  "Clipboard is unavailable: {error}": "Clipboard is unavailable: {error}",
  "The clipboard contains no image. Copy a PNG/JPG and paste again.": "The clipboard contains no image. Copy a PNG/JPG and paste again.",
  "Corrupted image data in the clipboard": "Corrupted image data in the clipboard",
  "Could not create the temporary folder: {error}": "Could not create the temporary folder: {error}",
  "Could not save the clipboard image: {error}": "Could not save the clipboard image: {error}",
  "Background clipboard task: {error}": "Background clipboard task: {error}",
  "Folder does not exist: {path}": "Folder does not exist: {path}",
  "File is unavailable: {error}": "File is unavailable: {error}",
  "File is too large for a JSON preset (limit 8 MB)": "File is too large for a JSON preset (limit 8 MB)",
  "Could not read the file: {error}": "Could not read the file: {error}",
  "Could not open the help window: {error}": "Could not open the help window: {error}",
  "Could not update the help window title: {error}": "Could not update the help window title: {error}",
  "The snapshot file must have a .png extension": "The snapshot file must have a .png extension",
  "Invalid PNG snapshot format": "Invalid PNG snapshot format",
  "PNG snapshot exceeds the allowed size": "PNG snapshot exceeds the allowed size",
  "PNG decoding error: {error}": "PNG decoding error: {error}",
  "Invalid PNG snapshot data": "Invalid PNG snapshot data",
  "Could not save the PNG snapshot: {error}": "Could not save the PNG snapshot: {error}",
  "Could not open file {path}": "Could not open file {path}",
  "File format not recognized: {error}": "File format not recognized: {error}",
  "The file contains no audio track": "The file contains no audio track",
  "Codec not supported: {error}": "Codec not supported: {error}",
  "Stream read error: {error}": "Stream read error: {error}",
  "Could not decode audio: {error}": "Could not decode audio: {error}",
  "The file contains no decodable samples": "The file contains no decodable samples",
  "Resampler: {error}": "Resampler: {error}",
  "Resampling error: {error}": "Resampling error: {error}",
  "Resampling finalization error: {error}": "Resampling finalization error: {error}",
  "Empty raster layer": "Empty raster layer",
  "Frequency range is too narrow for FFT synthesis": "Frequency range is too narrow for FFT synthesis",
  "Invalid frequency range": "Invalid frequency range",
  "Frequency range is too narrow: minimum 50 Hz": "Frequency range is too narrow: minimum 50 Hz",
  "Maximum frequency exceeds the safe limit of {hz} Hz (Nyquist minus 500 Hz)": "Maximum frequency exceeds the safe limit of {hz} Hz (Nyquist minus 500 Hz)",
  "Upsampling is available only up to 44 100 or 48 000 Hz": "Upsampling is available only up to 44 100 or 48 000 Hz",
  "Audio is not loaded yet": "Audio is not loaded yet",
  "Load audio or create a drone first": "Load audio or create a drone first",
  "Layer {layer}: {error}": "Layer {layer}: {error}",
  "Layer {layer}: invalid position or duration": "Layer {layer}: invalid position or duration",
  "Layer {layer} starts outside the working range": "Layer {layer} starts outside the working range",
  "Layer {layer} extends beyond the working range and will be trimmed on export": "Layer {layer} extends beyond the working range and will be trimmed on export",
  "No audio": "No audio",
  "Carrier is not prepared": "Carrier is not prepared",
  "The mix is not ready yet": "The mix is not ready yet",
  "The limiter reduced peaks by {reduction} dB: peak before limiting was {peak} dBFS": "The limiter reduced peaks by {reduction} dB: peak before limiting was {peak} dBFS",
  "Layer {layer}: strokes are thinner than the FFT resolution ({hz} Hz). Reduce FFT size, widen the frequency range or increase stroke width.": "Layer {layer}: strokes are thinner than the FFT resolution ({hz} Hz). Reduce FFT size, widen the frequency range or increase stroke width.",
  "Codec Preview is unavailable: {error}": "Codec Preview is unavailable: {error}",
  "Codec Preview is not ready": "Codec Preview is not ready",
  "Unknown playback mode": "Unknown playback mode",
  "No audio for export": "No audio for export",
  "Cannot overwrite the source audio file. Choose another name, for example with the _encoded suffix.": "Cannot overwrite the source audio file. Choose another name, for example with the _encoded suffix.",
  "Failed to prepare one of the layers": "Failed to prepare one of the layers",
  "Export stopped to avoid data loss: {reason}": "Export stopped to avoid data loss: {reason}",
  "Only 16 and 24 bits are supported": "Only 16 and 24 bits are supported",
  "Could not create WAV file": "Could not create WAV file",
  "WAV 16-bit write error": "WAV 16-bit write error",
  "WAV 24-bit write error": "WAV 24-bit write error",
  "Could not finalize WAV file": "Could not finalize WAV file",
  "FLAC supports 16 or 24 bits": "FLAC supports 16 or 24 bits",
  "FLAC configuration: {error}": "FLAC configuration: {error}",
  "FLAC encoding error: {error}": "FLAC encoding error: {error}",
  "FLAC serialization error: {error}": "FLAC serialization error: {error}",
  "Could not write FLAC file": "Could not write FLAC file",
  "Unknown export format: {format}": "Unknown export format: {format}",
  "Unknown tag: {tag}": "Unknown tag: {tag}",
  "Tag {tag} is not supported by the metadata library": "Tag {tag} is not supported by the metadata library",
  "Could not open the file for metadata processing": "Could not open the file for metadata processing",
  "Could not determine the output file type": "Could not determine the output file type",
  "Could not parse the output file container": "Could not parse the output file container",
  "Could not save metadata: {error}": "Could not save metadata: {error}",
  "Could not open {path}": "Could not open {path}",
  "Could not determine the format": "Could not determine the format",
  "Could not read metadata": "Could not read metadata",
  "Could not read {path} for checksum": "Could not read {path} for checksum",
  "Bit depth must be 16 or 24 bits": "Bit depth must be 16 or 24 bits",
  "Export sample rate: 44 100 or 48 000 Hz": "Export sample rate: 44 100 or 48 000 Hz",
  "Export format: FLAC or WAV": "Export format: FLAC or WAV",
  "Export folder does not exist: {path}": "Export folder does not exist: {path}",
  "No write permission for {path}: {error}": "No write permission for {path}: {error}",
  "Export resampling": "Export resampling",
  "Codec Preview supports 44.1 or 48 kHz only": "Codec Preview supports 44.1 or 48 kHz only",
  "LAME: could not create the encoder": "LAME: could not create the encoder",
  "MP3 preset {bitrate} kbps is not supported": "MP3 preset {bitrate} kbps is not supported",
  "LAME returned an empty stream": "LAME returned an empty stream",
  "MP3 decoding after LAME": "MP3 decoding after LAME",
  "Unknown Codec Preview preset: {preset}": "Unknown Codec Preview preset: {preset}",
  "Could not write {path}": "Could not write {path}",
  "Could not load the font: the file is damaged or unsupported": "Could not load the font: the file is damaged or unsupported",
  "The built-in font is unavailable": "The built-in font is unavailable",
  "Font not found: {path}": "Font not found: {path}",
  "The font file is too large": "The font file is too large",
  "No access to the font {path}": "No access to the font {path}",
  "Enter text for the layer": "Enter text for the layer",
  "The selected font lacks glyphs: {glyphs}. Choose another font.": "The selected font lacks glyphs: {glyphs}. Choose another font.",
  "The text is empty: check the font size and glyphs": "The text is empty: check the font size and glyphs",
  "The image is empty": "The image is empty",
  "The image is not loaded": "The image is not loaded",
  "Image file not found: {path}": "Image file not found: {path}",
  "The image file is larger than 80 MB": "The image file is larger than 80 MB",
  "Could not read the image: {path}": "Could not read the image: {path}",
  "Could not decode the image. PNG, JPG and WEBP are supported.": "Could not decode the image. PNG, JPG and WEBP are supported.",
  "After processing, the image is completely black": "After processing, the image is completely black",
  "Enter text or a link for the QR code": "Enter text or a link for the QR code",
  "Data is too long for a QR code (about 1800 bytes maximum)": "Data is too long for a QR code (about 1800 bytes maximum)",
  "The QR code does not fit an allowed version: {error}": "The QR code does not fit an allowed version: {error}",
  "Enter text for Morse code": "Enter text for Morse code",
  "Character «{char}» is not supported by Morse code": "Character «{char}» is not supported by Morse code",
  "The brush mask is damaged: decoding error": "The brush mask is damaged: decoding error",
  "The brush mask is damaged: {bytes} bytes expected": "The brush mask is damaged: {bytes} bytes expected",
  "The layer mode is not selected": "The layer mode is not selected",
  "SpectroStego · spectral steganography": "SpectroStego · spectral steganography",
} as const;

export type UiKey = keyof typeof ui;

export const help: HelpDictionary = {
  "start": {
    "title": "Quick start",
    "blocks": [
      {
        "kind": "p",
        "text": "The basic workflow: prepare a carrier, add layer content and export the result. A PNG snapshot of the current spectrogram is also available."
      },
      {
        "kind": "steps",
        "items": [
          {
            "title": "Load a carrier.",
            "text": "Click Open audio, drop a file into the window or create a sub-bass drone. Input formats: FLAC, WAV, MP3, M4A and OGG. The source file on disk is never modified."
          },
          {
            "title": "Choose the layer content.",
            "text": "In the inspector open Content and select Text, Image, QR, Morse or Brush. Draw brush content directly on the canvas. Click the active mode button again to clear the mode."
          },
          {
            "title": "Set placement and level.",
            "text": "Set minimum and maximum frequency, start time and duration. Watch the readability indicator and adjust Payload Gain, Carrier Gain and Stereo Width if needed."
          },
          {
            "title": "Export or take a snapshot.",
            "text": "Click Export or press Ctrl+E to write FLAC or WAV with the chosen bit depth and sample rate. PNG snapshot saves a clean image of the current spectrogram with grid and axes."
          }
        ]
      },
      {
        "kind": "p",
        "note": true,
        "text": "The session is saved automatically on this computer. Undo and redo work with Ctrl+Z and Ctrl+Y. Presets are saved and loaded from the bottom of the inspector."
      },
      {
        "kind": "p",
        "note": true,
        "text": "The interface language is switched with RU | EN | DE | ES in the top bar. The open help window follows the selected language immediately."
      },
      {
        "kind": "p",
        "note": true,
        "text": "If all layers are empty or disabled, export remains available: the output is the processed carrier without an embedded signal."
      }
    ]
  },
  "carrier": {
    "title": "Carrier and filters",
    "blocks": [
      {
        "kind": "h2",
        "text": "Audio import"
      },
      {
        "kind": "ul",
        "items": [
          "Input formats: FLAC, WAV, MP3, M4A and OGG. Decoding uses the built-in Symphonia engine; external audio tools are not required.",
          "Open audio with the toolbar button, by dropping a file into the window or with Ctrl+O. Mono sources are copied to both left and right channels.",
          "Export supports 44.1 and 48 kHz. For sources below 44.1 kHz, a banner offers upsampling to 44.1 kHz. It widens the safe layer grid but does not restore lost high frequencies.",
          "If the top of the source spectrum is already cut off (for example in an old MP3), a separate warning is shown. Lost frequencies are not reconstructed.",
          "Tracks longer than 5 minutes can be trimmed to the first 300 seconds from the banner. The source file is not changed."
        ]
      },
      {
        "kind": "h2",
        "text": "Filters"
      },
      {
        "kind": "ul",
        "items": [
          "**Low-Pass:** enabled by the Low-Pass switch. Cutoff 300–2500 Hz in 10 Hz steps; slopes 12, 24, 36 or 48 dB/oct. Applied to the carrier before mixing.",
          "**Spectral Carve:** cuts the band only inside the rectangles of active layers, with about 42 dB attenuation and 15 ms edges. The rest of the carrier is untouched. Moving or resizing a frame recalculates the cut.",
          "**Trim:** Track start and Track end define the working range. Only this part is exported.",
          "**Fade In and Fade Out:** up to 2 seconds (and no more than half of the working range), in 0.01 s steps. Applied to the final mix and to Bypass."
        ]
      },
      {
        "kind": "h2",
        "text": "Sub-bass drone"
      },
      {
        "kind": "ul",
        "items": [
          "Creates a stereo carrier from a fundamental and harmonics up to 4× its frequency, with slow modulation and 0.75 s soft edges.",
          "Parameters: sample rate 44.1 or 48 kHz; base frequency 40–110 Hz; duration 5–120 s; modulation and saturation 0–100 %.",
          "Open the generator with Create drone in Carrier: filters and fades. Creating a new carrier replaces the current project."
        ]
      }
    ]
  },
  "layers": {
    "title": "Embedding modes",
    "blocks": [
      {
        "kind": "h2",
        "text": "General rules"
      },
      {
        "kind": "ul",
        "items": [
          "The number of layers is not limited. Select one with an inspector tab or by clicking its frame on the spectrogram. The plus button adds a layer, the duplicate button copies the active layer with all settings and moves the copy 0.5 s later, or directly after the original when there is no room. The trash button removes the active layer; the last layer cannot be removed.",
          "The layer tab strip scrolls horizontally. Drag it with the left mouse button or use the mouse wheel over it; a click without movement selects a tab, while movement of more than a few pixels scrolls the strip. The active tab is brought into view automatically, and the add, duplicate and remove buttons remain pinned on the right.",
          "Placement sets minimum and maximum frequency, start time and duration. The frame can be dragged and resized by its eight handles or moved with numeric fields.",
          "Auto proportions fits the layer duration to the drawing proportions on the linear frequency scale.",
          "Clicking the active mode button again selects None: the frame and signal disappear, but the layer stays in the project. Selecting any mode brings it back.",
          "The Layer is included in the mix switch mutes the layer. A muted layer is not embedded, exported or shown. Muted tabs are marked Mute.",
          "**Solo** plays only layer signals; **Bypass** plays only the processed carrier. While Bypass is on, export writes the clean carrier without layers.",
          "**Flip H** reverses the layer in time; **Flip V** inverts frequencies. Neither changes the stored text or brush mask.",
          "Empty layers (empty text, QR or Morse input, empty brush mask) are skipped and do not add signal."
        ]
      },
      {
        "kind": "h2",
        "text": "Text"
      },
      {
        "kind": "ul",
        "items": [
          "The Caption field is multiline. Each line break creates a new line of signal. Built-in fonts support basic and extended Latin and Cyrillic.",
          "Fonts: built-in Russo One, Play Bold and Play plus installed system fonts. The font list marks basic Latin, extended Latin (German and Spanish diacritics), Cyrillic and their combinations. Check for missing glyphs in the inspector before export.",
          "Font size 36–220 px; tracking -4 to 24 px; line height 0.85–1.6; outline 0–6 px."
        ]
      },
      {
        "kind": "h2",
        "text": "Image"
      },
      {
        "kind": "ul",
        "items": [
          "Formats PNG, JPG and WEBP; load with Choose file or paste with Ctrl+V. If the active layer is not an image, a new layer is created; the number of layers is not limited.",
          "Images are converted to grayscale. Bright pixels produce signal and dark pixels produce silence. Invert, brightness, contrast and gamma are adjustable.",
          "An image that becomes completely black after processing is treated as empty."
        ]
      },
      {
        "kind": "h2",
        "text": "QR code"
      },
      {
        "kind": "ul",
        "items": [
          "The QR field accepts up to 1800 bytes of UTF-8 text, including Cyrillic. Error correction level is M.",
          "Bright modules and the quiet zone produce signal, dark modules produce silence. Use Auto proportions for square modules."
        ]
      },
      {
        "kind": "h2",
        "text": "Morse"
      },
      {
        "kind": "ul",
        "items": [
          "Supports Cyrillic and Latin letters, digits and common punctuation. Dots are short strokes, dashes are long ones; spaces separate words.",
          "Unsupported characters stop synthesis for that layer and appear in the layer warning."
        ]
      },
      {
        "kind": "h2",
        "text": "Brush"
      },
      {
        "kind": "ul",
        "items": [
          "Draw inside the active layer frame. Brush adds signal, Eraser removes it.",
          "Tool shapes: Freehand (Shift draws a straight line), Rectangle and Ellipse (drag from corner to corner; Shift constrains to a square or circle).",
          "Brush size 2–72 px, edge hardness 0–100 %, stroke intensity 10–100 %. The mask is stored at 640×180 and synthesized through the same ISTFT pipeline.",
          "Each stroke is one Undo/Redo step. Clear drawing removes the whole mask as one step.",
          "The frame can be moved by its label, handles, numeric fields or Ctrl + dragging inside the frame. This preserves the drawing.",
          "The brush outline shows its diameter in screen pixels. The eraser outline is dashed."
        ]
      }
    ]
  },
  "sound": {
    "title": "Sound and readability",
    "blocks": [
      {
        "kind": "h2",
        "text": "Frequency range"
      },
      {
        "kind": "ul",
        "items": [
          "Each layer occupies a band from minimum to maximum frequency. The 5–16 kHz range is usually a good stealth band: clearly visible on a spectrogram, less noticeable to the ear.",
          "Low frequencies 20–500 Hz sound as rumble. The 1–4 kHz range is perceived as squeak and is the most annoying. Both zones are color-coded next to the frequency scale.",
          "The minimum frequency is at least 20 Hz and the band width at least 50 Hz. The maximum is limited to half the sample rate minus 500 Hz: 21 550 Hz at 44.1 kHz and 23 500 Hz at 48 kHz. Frames cannot leave this range.",
          "For sources below 44.1 kHz the top of the range is smaller. Upsampling widens the grid but does not restore lost frequencies."
        ]
      },
      {
        "kind": "h2",
        "text": "Volume and stereo"
      },
      {
        "kind": "ul",
        "items": [
          "**Carrier Gain** -24…+12 dB: carrier level after filters, trim and fades, before mixing. Applies to Mix and Bypass, not Solo.",
          "**Payload Gain** -48…0 dB: level of all layers. Values around -22…-15 dB are usually visible but barely audible.",
          "**Stereo Width** 0–100 %. At 0 % the drawing is centered and equal in L and R. At 100 % the left half goes to L and the right half to R; both halves remain audible in mono.",
          "Layer edges get a 12 ms micro-fade. ISTFT synthesis uses a 2048 window, hop 512, Hann window and random phase per frame. FFT size and window in Advanced settings affect display only.",
          "A soft limiter keeps peaks below 0 dBFS, with a target ceiling around -1 dBFS. Export also measures true peak with 4× oversampling."
        ]
      },
      {
        "kind": "h2",
        "text": "Readability indicator"
      },
      {
        "kind": "ul",
        "items": [
          "The badge above the canvas reports SNR and payload RMS for the active layer. SNR compares layer power with carrier power in the same band and layer time window.",
          "**Red (dim):** SNR below 6 dB; the layer blends into the track. Increase Payload Gain or lower Carrier Gain.",
          "**Yellow (bright):** SNR above 26 dB and payload RMS above -24 dBFS; the layer will be clearly audible. Lower Payload Gain if stealth matters.",
          "**Green (good):** the balanced case. The badge is recalculated after each render and refers to the original mix even when Codec Preview is active.",
          "Empty, muted or disabled layers have no indicator."
        ]
      }
    ]
  },
  "view": {
    "title": "Spectrogram and player",
    "blocks": [
      {
        "kind": "h2",
        "text": "Display"
      },
      {
        "kind": "ul",
        "items": [
          "**Frequency scale:** linear or logarithmic. The logarithmic scale stretches low frequencies and compresses high ones, as in Spek and Sonic Visualiser.",
          "**Log-scale compensation** in Advanced settings pre-stretches the active layer drawing along the logarithmic axis. In the linear preview the drawing looks intentionally distorted.",
          "**FFT size** 1024–8192; larger windows improve frequency resolution but worsen time resolution. **Window:** Hann gives an even image; Blackman suppresses side lobes more but blurs fine strokes.",
          "**Palettes:** Magma, Inferno, Viridis, Grayscale and Audacity Classic. **Display floor and ceiling** adjust the visible dB range only.",
          "**Color zones** next to the scale mark bass (20–500 Hz), squeak (1–4 kHz) and stealth (5–16 kHz).",
          "**Before / After** compares the original trimmed carrier on the left with the current mix on the right; drag the divider to move it."
        ]
      },
      {
        "kind": "h2",
        "text": "Zoom and pan"
      },
      {
        "kind": "ul",
        "items": [
          "Mouse wheel over the canvas, with or without Shift, zooms time around the cursor. Ctrl, Alt or ⌘ with the wheel zooms frequencies.",
          "A horizontal scrollbar appears under the time scale when time is zoomed; a vertical scrollbar appears on the right when frequencies are zoomed. Drag a thumb or click a track.",
          "The sec zoom group controls time zoom, the Hz group controls frequency zoom. The Fit button resets both.",
          "←/→ scroll time and ↑/↓ scroll frequency in a zoomed view. Shift moves faster.",
          "Pan with Space + left drag, middle or right drag, or Alt + left drag. Panning does not move layers.",
          "Double-click an empty spot to reset both zooms. Double-clicking a layer or the split line does not reset."
        ]
      },
      {
        "kind": "h2",
        "text": "Codec Preview"
      },
      {
        "kind": "ul",
        "items": [
          "Open Advanced settings → Post-compression preview. No file is written.",
          "MP3 128 and 64 kbps use real in-memory LAME encoding and decoding. Cutoffs above 16 and 14 kHz simulate upper-band removal without encoding.",
          "The chart and player show the selected scenario and the preset can be changed live. Readability still refers to the original mix.",
          "Back to mix leaves Codec Preview. Export always uses the project mix, not the preview."
        ]
      },
      {
        "kind": "h2",
        "text": "PNG snapshot"
      },
      {
        "kind": "ul",
        "items": [
          "The PNG snapshot button in the top bar saves the rendered spectrogram as a clean PNG with frequency and time grids and axis labels, without layer frames, cursor or other UI overlays. If Before / After is active, its divider and labels are included.",
          "The suggested name is <track>_spectrogram.png, where the track stem comes from the current carrier. The PNG is rendered at twice the canvas resolution."
        ]
      },
      {
        "kind": "h2",
        "text": "Player"
      },
      {
        "kind": "ul",
        "items": [
          "Top bar: Play/Pause, Stop, timecode, Loop, Solo and Bypass. Click the time ruler or an empty canvas spot to seek.",
          "Loop repeats the working range. Solo plays only layer signals; Bypass plays only the processed carrier. Mode switches do not change the project."
        ]
      }
    ]
  },
  "export": {
    "title": "Export and privacy",
    "blocks": [
      {
        "kind": "h2",
        "text": "File"
      },
      {
        "kind": "ul",
        "items": [
          "Open Export with the toolbar button or Ctrl+E. Formats: FLAC (lossless) or WAV PCM; 16 or 24 bits; 44.1 or 48 kHz.",
          "Sample-rate conversion uses rubato resampling; bit-depth conversion changes sample precision.",
          "The suggested name uses the _encoded suffix and the selected extension. The core prevents overwriting the source file.",
          "After export a summary shows format, sample rate, bit depth, size, peak and metadata state. The file SHA-256 and true peak are also computed."
        ]
      },
      {
        "kind": "h2",
        "text": "Metadata"
      },
      {
        "kind": "ul",
        "items": [
          "Remove all metadata is on by default. It strips source tags, cover art, encoder and service blocks.",
          "User tags: TITLE, ARTIST, ALBUM, COMMENT, GENRE, DATE, TRACKNUMBER, ENCODER, DESCRIPTION, COPYRIGHT. Tags with an empty key or value are not written.",
          "With cleanup on, user tags are written after cleaning, so original tags do not remain. With cleanup off, source text tags are kept and matching keys are overwritten.",
          "The source file is never modified; all operations work on a copy."
        ]
      },
      {
        "kind": "h2",
        "text": "Clean carrier"
      },
      {
        "kind": "ul",
        "items": [
          "If all layers are disabled or muted, export writes the processed carrier without an embedded signal; the export dialog shows a notice.",
          "With Bypass active, only the processed carrier is exported even if layers are active. Turn Bypass off before exporting a mix.",
          "The processed carrier includes trim, fades, Low-Pass, Spectral Carve, Carrier Gain and the soft limiter. Layers and Payload Gain are not included."
        ]
      },
      {
        "kind": "h2",
        "text": "Session, presets and privacy"
      },
      {
        "kind": "ul",
        "items": [
          "Project settings, layers, display, the last source and the interface language are saved in the local session and restored on the next launch.",
          "Save preset and Load preset store project, display and drone settings as JSON. A preset stores the image path, not the image itself.",
          "All audio, images, tags and local presets are processed on this computer. The app does not upload them."
        ]
      }
    ]
  },
  "keys": {
    "title": "Hotkeys and controls",
    "blocks": [
      {
        "kind": "p",
        "text": "⌘ means Command on macOS. Shortcuts apply when the main window is focused and the focus is not in a text field."
      },
      {
        "kind": "keys",
        "rows": [
          {
            "action": "Play / Pause",
            "keys": "Space (short press)"
          },
          {
            "action": "Pan time and frequency",
            "keys": "Space + left drag"
          },
          {
            "action": "Pan",
            "keys": "Middle or right mouse button; Alt + left drag"
          },
          {
            "action": "Time zoom",
            "keys": "Mouse wheel or Shift + mouse wheel over canvas"
          },
          {
            "action": "Frequency zoom",
            "keys": "Ctrl, Alt or ⌘ + mouse wheel over canvas"
          },
          {
            "action": "Scroll time",
            "keys": "←/→ when time is zoomed"
          },
          {
            "action": "Scroll frequency",
            "keys": "↑/↓ when frequencies are zoomed"
          },
          {
            "action": "Faster scroll",
            "keys": "Shift + arrows"
          },
          {
            "action": "Precise drag",
            "keys": "Shift + layer frame, sliders, numeric fields"
          },
          {
            "action": "Scroll layer tabs",
            "keys": "Drag the tab strip horizontally or use the mouse wheel over it"
          },
          {
            "action": "Straight brush line",
            "keys": "Shift while clicking or dragging in Freehand"
          },
          {
            "action": "Square / circle brush shape",
            "keys": "Shift while dragging Rectangle or Ellipse"
          },
          {
            "action": "Move brush frame",
            "keys": "Ctrl + drag inside frame; also label, handles, numeric fields"
          },
          {
            "action": "Scroll a zoomed view",
            "keys": "Drag a scrollbar thumb; click its track; arrows, Home and End when focused"
          },
          {
            "action": "Reset zoom",
            "keys": "Double-click empty canvas; Fit button"
          },
          {
            "action": "Reset a slider",
            "keys": "Double-click the slider"
          },
          {
            "action": "Fine adjustment",
            "keys": "Mouse wheel over a numeric field; Shift gives 0.1× step"
          },
          {
            "action": "Undo / Redo",
            "keys": "Ctrl+Z; Ctrl+Y or Ctrl+Shift+Z"
          },
          {
            "action": "Export",
            "keys": "Ctrl+E"
          },
          {
            "action": "Open audio",
            "keys": "Ctrl+O"
          },
          {
            "action": "Paste image",
            "keys": "Ctrl+V"
          },
          {
            "action": "Help",
            "keys": "F1 or the Help button"
          },
          {
            "action": "Close modal",
            "keys": "Esc"
          },
          {
            "action": "Solo",
            "keys": "S"
          },
          {
            "action": "Bypass",
            "keys": "M"
          }
        ]
      },
      {
        "kind": "h2",
        "text": "Notes"
      },
      {
        "kind": "ul",
        "items": [
          "Undo/Redo keeps up to 100 steps. Continuous slider changes coalesce into one step; each brush stroke is a separate step.",
          "Shift reduces frame drag speed tenfold. Shift makes sliders use 0.1× of the normal step.",
          "Space is not captured in input fields, lists or while a modal is open. Click the canvas first if the focus is elsewhere.",
          "Scrollbars appear only in a zoomed view. The horizontal thumb changes the visible time range; the vertical thumb changes the visible frequency band.",
          "Switching the language updates the main window, dialogs, toasts and an open help window without restart."
        ]
      }
    ]
  }
};
