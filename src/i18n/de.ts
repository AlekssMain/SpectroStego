import type { HelpDictionary } from "../lib/helpSchema";
import type { UiKey } from "./en";

export const ui = {
  "Player": "Player",
  "Desktop app required": "Desktop-App erforderlich",
  "System dialogs are available in the desktop app. Launch SpectroStego.": "Systemdialoge sind in der Desktop-App verfügbar. Starten Sie SpectroStego.",
  "Could not open dialog": "Dialog konnte nicht geöffnet werden",
  "Audio loaded": "Audio geladen",
  "{name} · {sampleRate} · {duration} · {channels}": "{name} · {sampleRate} · {duration} · {channels}",
  "mono": "Mono",
  "stereo": "Stereo",
  "Could not load audio": "Audio konnte nicht geladen werden",
  "The drone generator is available in the desktop app.": "Der Drohnengenerator ist in der Desktop-App verfügbar.",
  "Clean carrier ready": "Sauberer Träger bereit",
  "{hz} Hz · {duration} · {sampleRate}": "{hz} Hz · {duration} · {sampleRate}",
  "Could not create carrier": "Träger konnte nicht erstellt werden",
  "Sample rate raised to 44.1 kHz": "Abtastrate auf 44,1 kHz erhöht",
  "The frequency grid for layers is wider. The source file on disk was not changed.": "Das Frequenzraster für Ebenen ist größer. Die Quelldatei auf dem Datenträger wurde nicht geändert.",
  "Upsampling failed": "Upsampling fehlgeschlagen",
  "Snapshot is available in the desktop app": "Der Schnappschuss ist in der Desktop-App verfügbar",
  "Launch SpectroStego via Tauri.": "Starten Sie SpectroStego über Tauri.",
  "Spectrogram is not ready yet": "Das Spektrogramm ist noch nicht bereit",
  "Wait for the chart to update and try again.": "Warten Sie auf die Aktualisierung des Diagramms und versuchen Sie es erneut.",
  "PNG snapshot saved": "PNG-Schnappschuss gespeichert",
  "Could not save snapshot": "Schnappschuss konnte nicht gespeichert werden",
  "Load audio first": "Zuerst Audio laden",
  "Then insert an image into the layer.": "Fügen Sie dann ein Bild in die Ebene ein.",
  "Image loaded": "Bild geladen",
  "Proportions are fitted to the linear scale.": "Die Proportionen werden an die lineare Skala angepasst.",
  "Image added as a new layer": "Bild als neue Ebene hinzugefügt",
  "Proportions are fitted automatically.": "Die Proportionen werden automatisch angepasst.",
  "Could not select image": "Bild konnte nicht ausgewählt werden",
  "Paste image": "Bild einfügen",
  "Proportions are still being calculated": "Die Proportionen werden noch berechnet",
  "Wait for the layer's first render and try again.": "Warten Sie auf das erste Rendern der Ebene und versuchen Sie es erneut.",
  "The layer has no raster": "Die Ebene hat kein Raster",
  "Check the warnings: the image may not be loaded or the font may lack glyphs.": "Prüfen Sie die Warnungen: Möglicherweise ist das Bild nicht geladen oder der Schriftart fehlen Glyphen.",
  "Proportions fitted": "Proportionen angepasst",
  "Layer duration: {duration} s. The drawing's width and height are now matched on the linear scale.": "Ebenendauer: {duration} s. Breite und Höhe der Zeichnung passen jetzt auf der linearen Skala zusammen.",
  "Could not open help": "Hilfe konnte nicht geöffnet werden",
  "System fonts are unavailable": "Systemschriften sind nicht verfügbar",
  "Session restored": "Sitzung wiederhergestellt",
  "Clean sub-bass carrier": "Sauberer Subbass-Träger",
  "Session source file is unavailable": "Die Quelldatei der Sitzung ist nicht verfügbar",
  "Project settings were preserved. Load the audio again.": "Die Projekteinstellungen wurden beibehalten. Laden Sie das Audio erneut.",
  "Could not read the saved session": "Die gespeicherte Sitzung konnte nicht gelesen werden",
  "Codec Preview failed": "Codec Preview fehlgeschlagen",
  "Could not produce a compressed preview.": "Die komprimierte Vorschau konnte nicht erstellt werden.",
  "Render error": "Renderfehler",
  "Preset saved": "Voreinstellung gespeichert",
  "Could not save preset": "Voreinstellung konnte nicht gespeichert werden",
  "This is not a SpectroStego preset file.": "Dies ist keine SpectroStego-Voreinstellungsdatei.",
  "Preset loaded": "Voreinstellung geladen",
  "{layers} layers · {lowPass}": "{layers} Ebenen · {lowPass}",
  "Low-Pass off": "Low-Pass aus",
  "Could not load preset": "Voreinstellung konnte nicht geladen werden",
  "Export is available in the desktop app": "Der Export ist in der Desktop-App verfügbar",
  "Source tags removed · user tags: {count}": "Quell-Tags entfernt · Benutzer-Tags: {count}",
  "All metadata removed": "Alle Metadaten entfernt",
  "Source metadata preserved · overridden tags: {count}": "Quell-Metadaten beibehalten · überschriebene Tags: {count}",
  "Source metadata preserved": "Quell-Metadaten beibehalten",
  "{format} ready": "{format} bereit",
  "{bits}-bit": "{bits}-Bit",
  "peak {peak} dBFS": "Spitze {peak} dBFS",
  "clean carrier, Bypass": "sauberer Träger, Bypass",
  "Export failed": "Export fehlgeschlagen",
  "Unsupported file": "Nicht unterstützte Datei",
  "Drop audio (FLAC, WAV, MP3, M4A, OGG) or an image (PNG, JPG, WEBP).": "Legen Sie Audio (FLAC, WAV, MP3, M4A, OGG) oder ein Bild (PNG, JPG, WEBP) ab.",
  "Track longer than 5 minutes: {duration}.": "Titel länger als 5 Minuten: {duration}.",
  "Long tracks use more memory for the spectrogram and export. You can trim the working range to the first 5 minutes; the source file will not change.": "Lange Titel benötigen mehr Speicher für Spektrogramm und Export. Sie können den Arbeitsbereich auf die ersten 5 Minuten kürzen; die Quelldatei wird nicht geändert.",
  "Working range trimmed to 5 minutes": "Arbeitsbereich auf 5 Minuten gekürzt",
  "You can change the boundaries in the Carrier: filters and fades section.": "Die Grenzen können Sie im Abschnitt „Träger: Filter und Fades“ ändern.",
  "Trim to 5 minutes": "Auf 5 Minuten kürzen",
  "Keep the full track": "Gesamten Titel behalten",
  "Low sample rate: {rate}. The upper range is unavailable for layers.": "Niedrige Abtastrate: {rate}. Der obere Bereich ist für Ebenen nicht verfügbar.",
  "Above about {cutoff} the spectrum is almost empty, as with an old MP3.": "Über etwa {cutoff} ist das Spektrum fast leer, wie bei einer alten MP3.",
  "Upsampling to 44.1 kHz before embedding is recommended. It will not restore lost frequencies, but it extends the safe grid to {limit}.": "Vor dem Einbetten wird Upsampling auf 44,1 kHz empfohlen. Verlorene Frequenzen werden nicht wiederhergestellt, aber das sichere Raster wird bis {limit} erweitert.",
  "The upper band is already lost in the source. Upsampling will not restore it; only the remaining spectrum is available for layers.": "Das obere Band fehlt bereits in der Quelle. Upsampling stellt es nicht wieder her; für Ebenen ist nur der verbleibende Spektrumteil verfügbar.",
  "Upsampling…": "Upsampling…",
  "Upsample to 44.1 kHz": "Auf 44,1 kHz hochsampleln",
  "Hide warning": "Warnung ausblenden",
  "Restoring session…": "Sitzung wird wiederhergestellt…",
  "Checking the carrier and settings of the last project.": "Träger und Einstellungen des letzten Projekts werden geprüft.",
  "Drop the file": "Datei loslassen",
  "Audio will replace the carrier. An image will go into the active layer or create a new one.": "Audio ersetzt den Träger. Ein Bild wird in die aktive Ebene eingefügt oder erstellt eine neue.",
  "Advanced settings": "Erweiterte Einstellungen",
  "Spectrogram analysis, synthesis phase and compression resilience checks.": "Spektrogrammanalyse, Synthesephase und Prüfung der Kompressionsbeständigkeit.",
  "Basic parameters stay on the main screen.": "Die Grundeinstellungen bleiben auf dem Hauptbildschirm.",
  "Done": "Fertig",
  "Spectrogram analysis": "Spektrogrammanalyse",
  "FFT window size (display)": "FFT-Fenstergröße (Anzeige)",
  "Larger window: better frequency resolution but worse time resolution. 2048 suits most tracks.": "Größeres Fenster: bessere Frequenzauflösung, aber schlechtere Zeitauflösung. 2048 passt für die meisten Titel.",
  "1024 · quick overview": "1024 · schnelle Übersicht",
  "2048 · balanced": "2048 · ausgewogen",
  "4096 · frequency detail": "4096 · Frequenzdetails",
  "8192 · maximum precision": "8192 · maximale Präzision",
  "Window function": "Fensterfunktion",
  "Hann gives an even image. Blackman suppresses side lobes but blurs fine strokes more.": "Hann liefert ein gleichmäßiges Bild. Blackman unterdrückt Nebenkeulen, verschmiert feine Striche aber stärker.",
  "Display floor": "Untere Anzeigegrenze",
  "{value} dB": "{value} dB",
  "Everything quieter than this level becomes the palette background.": "Alles Leisere als dieser Pegel wird zum Hintergrund der Palette.",
  "Display ceiling": "Obere Anzeigegrenze",
  "Brightness of the loudest areas. Does not affect the file or volume.": "Helligkeit der lautesten Bereiche. Hat keinen Einfluss auf Datei oder Lautstärke.",
  "ISTFT phase": "ISTFT-Phase",
  "Random phase for each frame": "Zufällige Phase für jeden Frame",
  "Synthesis: ISTFT 2048, hop 512, Hann, 12 ms micro-fade. Seed:": "Synthese: ISTFT 2048, Hop 512, Hann, 12 ms Micro-Fade. Seed:",
  "Change phase": "Phase ändern",
  "A new seed rebuilds layer buffers. This helps when random-phase tonal artifacts are audible.": "Ein neuer Seed baut die Puffer der Ebenen neu auf. Das hilft, wenn tonale Artefakte durch Zufallsphasen hörbar sind.",
  "Log-scale compensation": "Log-Skalen-Kompensation",
  "Stretch the drawing for the active layer": "Zeichnung für die aktive Ebene strecken",
  "The upper part of the image is pre-stretched along the logarithmic frequency axis. In log analyzers (Spek, Sonic Visualiser) letters look more even. In the linear preview the drawing is intentionally distorted.": "Der obere Teil des Bildes wird vorab entlang der logarithmischen Frequenzachse gestreckt. In Log-Analysatoren (Spek, Sonic Visualiser) wirken Buchstaben gleichmäßiger. In der linearen Vorschau wird die Zeichnung absichtlich verzerrt.",
  "Add a layer to configure compensation.": "Fügen Sie eine Ebene hinzu, um die Kompensation einzustellen.",
  "Post-compression preview": "Vorschau nach der Kompression",
  "MP3 is encoded with LAME and immediately decoded in memory. Cutoffs at 16 and 14 kHz simulate upper-band loss in messengers without encoding. The chart and player switch to the result; the readability estimate refers to the original mix before compression.": "MP3 wird mit LAME kodiert und sofort im Speicher dekodiert. Die Grenzen bei 16 und 14 kHz simulieren den Verlust des oberen Bands in Messengern ohne Kodierung. Diagramm und Player wechseln zum Ergebnis; die Lesbarkeitsbewertung bezieht sich auf den ursprünglichen Mix vor der Kompression.",
  "Compression scenario": "Kompressionsszenario",
  "MP3 64 kbps loses more high-frequency detail than 128 kbps. Cutoffs at 16 and 14 kHz show upper-band filtering only.": "MP3 mit 64 kbps verliert mehr Hochfrequenzdetails als 128 kbps. Die Grenzen bei 16 und 14 kHz zeigen nur die Filterung des oberen Bands.",
  "MP3 128 kbps · LAME, Joint Stereo": "MP3 128 kbps · LAME, Joint Stereo",
  "MP3 64 kbps · LAME, low bitrate": "MP3 64 kbps · LAME, niedrige Bitrate",
  "Cutoff above 16 kHz · Telegram, Discord (simulation)": "Schnitt über 16 kHz · Telegram, Discord (Simulation)",
  "Cutoff above 14 kHz · heavy compression (simulation)": "Schnitt über 14 kHz · starke Kompression (Simulation)",
  "Active: {codec}": "Aktiv: {codec}",
  "PCM {source} → MP3 {encoded} · readability: {readability}": "PCM {source} → MP3 {encoded} · Lesbarkeit: {readability}",
  "No data": "keine Daten",
  "PCM {source} → {codec} · readability: {readability}": "PCM {source} → {codec} · Lesbarkeit: {readability}",
  "Back to original": "Zurück zum Original",
  "Post-compression preview ({preset})": "Vorschau nach der Kompression ({preset})",
  "No file is written to disk.": "Es wird keine Datei auf dem Datenträger erstellt.",
  "Peak after decoding": "Spitzenwert nach dem Dekodieren",
  "Render": "Rendern",
  "{ms} ms": "{ms} ms",
  "Spectrogram and visualization": "Spektrogramm und Visualisierung",
  "Spectrogram display options": "Anzeigeoptionen des Spektrogramms",
  "Palette": "Palette",
  "Frequency axis scale": "Skala der Frequenzachse",
  "Lin.": "Lin.",
  "Linear frequency scale": "Lineare Frequenzskala",
  "Logarithmic frequency scale": "Logarithmische Frequenzskala",
  "Comparison curtain: source spectrum on the left, final mix on the right": "Vergleichsvorhang: Quellspektrum links, finaler Mix rechts",
  "Before / After": "Vorher / Nachher",
  "Time zoom": "Zeitzoom",
  "sec": "s",
  "Zoom out time": "Zeit herauszoomen",
  "Zoom in time": "Zeit hineinzoomen",
  "Show the whole range": "Gesamten Bereich anzeigen",
  "Frequency zoom": "Frequenzzoom",
  "Hz": "Hz",
  "Zoom out frequency": "Frequenz herauszoomen",
  "Zoom in frequency": "Frequenz hineinzoomen",
  "Advanced": "Erweitert",
  "PCM {source} → MP3 {encoded}. The chart and player show the decoded file.": "PCM {source} → MP3 {encoded}. Diagramm und Player zeigen die dekodierte Datei.",
  "PCM {source} → spectrum cutoff only. Audio is not encoded; the upper-band loss is simulated.": "PCM {source} → nur Spektrumschnitt. Audio wird nicht kodiert; der Verlust des oberen Bands wird simuliert.",
  "Back to mix": "Zurück zum Mix",
  "Band SNR for the layer: {snr} dB. Payload RMS: {rms} dBFS.": "Band-SNR der Ebene: {snr} dB. Nutzsignal-RMS: {rms} dBFS.",
  "The estimate refers to the original mix before compression.": "Die Bewertung bezieht sich auf den ursprünglichen Mix vor der Kompression.",
  "SNR {snr} dB · {rms} dBFS": "SNR {snr} dB · {rms} dBFS",
  "before compression": "vor der Kompression",
  "First render: fitting resolution to the chart width…": "Erstes Rendern: Auflösung wird an die Diagrammbreite angepasst…",
  "Frequency color zones": "Farbzonen der Frequenzen",
  "bass 20-500 Hz": "Bass 20-500 Hz",
  "squeak 1-4 kHz": "Quietschen 1-4 kHz",
  "stealth 5-16 kHz": "Stealth 5-16 kHz",
  "Last background render time": "Zeit des letzten Hintergrund-Renderns",
  "updating…": "aktualisiere…",
  "Double-click: reset. Shift: 0.1× step": "Doppelklick: zurücksetzen. Shift: Schritt 0,1×",
  "Mouse wheel: precise step": "Mausrad: präziser Schritt",
  "A drone of four harmonics with slow modulation. The top of the spectrum stays clear for the message.": "Ein Drohn aus vier Harmonischen mit langsamer Modulation. Der obere Spektrumteil bleibt für die Nachricht frei.",
  "Duration: {duration}": "Dauer: {duration}",
  "Cancel": "Abbrechen",
  "Creating carrier…": "Träger wird erstellt…",
  "Create carrier": "Träger erstellen",
  "Sample rate": "Abtastrate",
  "44 100 Hz": "44 100 Hz",
  "48 000 Hz": "48 000 Hz",
  "What you get": "Ergebnis",
  "Stereo, with soft edges. Fundamental {base} Hz, harmonics up to {top} Hz.": "Stereo, mit weichen Rändern. Grundton {base} Hz, Oberschwingungen bis {top} Hz.",
  "Base frequency": "Grundfrequenz",
  "Deep bass is heard less well on phones than on headphones. 55–70 Hz sounds full without booming.": "Tiefer Bass klingt auf Telefonen schlechter als über Kopfhörer. 55–70 Hz klingen voll, ohne zu dröhnen.",
  "Duration": "Dauer",
  "{value} s": "{value} s",
  "Modulation": "Modulation",
  "Slow volume breathing. 50–65% gives a lively background without pulsing.": "Langsames „Atmen“ der Lautstärke. 50–65 % ergeben einen lebendigen Hintergrund ohne Pulsieren.",
  "Saturation": "Sättigung",
  "Adds odd harmonics and density. Above 75% the drone becomes noticeably dirtier.": "Fügt ungerade Harmonische und Dichte hinzu. Über 75 % wird der Drohn merklich schmutziger.",
  "The spectrum you can read.": "Das Spektrum, das man lesen kann.",
  "Load a track and write a message directly into its spectrogram. Or create a clean sub-bass drone if you do not have suitable music at hand.": "Laden Sie einen Titel und schreiben Sie eine Nachricht direkt in sein Spektrogramm. Oder erstellen Sie einen sauberen Subbass-Drohn, wenn keine passende Musik zur Hand ist.",
  "Drop audio here": "Audio hier ablegen",
  "FLAC, WAV, MP3, M4A or OGG · up to 15 minutes is comfortable; long tracks can be trimmed": "FLAC, WAV, MP3, M4A oder OGG · bis 15 Minuten sind komfortabel; lange Titel können gekürzt werden",
  "Opening…": "Öffne…",
  "Choose audio file": "Audiodatei wählen",
  "or": "oder",
  "Create a clean sub-bass carrier": "Sauberen Subbass-Träger erstellen",
  "Available content types": "Verfügbare Inhaltstypen",
  "Multiline text": "Mehrzeiliger Text",
  "Monochrome images": "Monochrome Bilder",
  "QR codes": "QR-Codes",
  "Morse code": "Morsecode",
  "Spectrogram brush": "Spektrogramm-Pinsel",
  "Audio, images and tags are processed only on this computer.": "Audio, Bilder und Tags werden nur auf diesem Computer verarbeitet.",
  "Mix export": "Mix-Export",
  "Bypass is active: the processed carrier is exported without embedded layers.": "Bypass ist aktiv: Der bearbeitete Träger wird ohne eingebettete Ebenen exportiert.",
  "No active layers: the clean processed carrier is exported.": "Keine aktiven Ebenen: Der saubere bearbeitete Träger wird exportiert.",
  "The output file contains the carrier, all active layers and the soft limiter.": "Die Ausgabedatei enthält den Träger, alle aktiven Ebenen und den weichen Limiter.",
  "Mix peak: {peak}": "Mix-Spitzenwert: {peak}",
  "Encoding and cleaning…": "Kodiere und bereinige…",
  "Export {format}": "{format} exportieren",
  "Bypass is active: only the processed carrier will be exported. Turn off Bypass to export the mix.": "Bypass ist aktiv: Es wird nur der bearbeitete Träger exportiert. Schalten Sie Bypass aus, um den Mix zu exportieren.",
  "No active layers: the clean processed carrier will be exported.": "Keine aktiven Ebenen: Der saubere bearbeitete Träger wird exportiert.",
  "Format and quality": "Format und Qualität",
  "Format": "Format",
  "Export format": "Exportformat",
  "FLAC lossless": "FLAC verlustfrei",
  "FLAC lossless, recommended for ARG.": "FLAC verlustfrei, empfohlen für ARG.",
  "WAV PCM, uncompressed.": "WAV PCM, unkomprimiert.",
  "Bit depth": "Bittiefe",
  "16-bit": "16 Bit",
  "24-bit": "24 Bit",
  "Suggested name": "Vorgeschlagener Name",
  "Source is protected from overwrite": "Die Quelle ist vor Überschreiben geschützt",
  "Duration {duration} · estimate {size}": "Dauer {duration} · Schätzung {size}",
  "Metadata": "Metadaten",
  "SpectroStego: Help": "SpectroStego: Hilfe",
  "Help": "Hilfe",
  "Help sections": "Hilfebereiche",
  "Low-Pass {freq}": "Low-Pass {freq}",
  "Cleanup + {count} tags": "Bereinigung + {count} Tags",
  "Full cleanup": "Vollständige Bereinigung",
  "Preserve + {count} tags": "Behalten + {count} Tags",
  "Keep tags": "Tags behalten",
  "Project inspector": "Projektinspektor",
  "Content layers": "Inhaltsebenen",
  "Layer {number}: {kind}": "Ebene {number}: {kind}",
  "Add layer": "Ebene hinzufügen",
  "Duplicate layer": "Ebene duplizieren",
  "Remove active layer": "Aktive Ebene entfernen",
  "Layers: {count}. Each layer can be moved and resized independently.": "Ebenen: {count}. Jede Ebene lässt sich einzeln verschieben und skalieren.",
  "More warnings: {count}": "Weitere Warnungen: {count}",
  "Placement": "Platzierung",
  "Min frequency, Hz": "Min. Frequenz, Hz",
  "Lower edge of the layer spectrum. Mouse wheel: ±10 Hz.": "Unterkante des Ebenenspektrums. Mausrad: ±10 Hz.",
  "Max frequency, Hz": "Max. Frequenz, Hz",
  "Safe limit: {cap} Hz (Nyquist minus 500 Hz). Mouse wheel: ±10 Hz.": "Sicherheitsgrenze: {cap} Hz (Nyquist minus 500 Hz). Mausrad: ±10 Hz.",
  "Start, s": "Start, s",
  "Layer start relative to the working range. Mouse wheel: ±0.1 s.": "Ebenenbeginn relativ zum Arbeitsbereich. Mausrad: ±0,1 s.",
  "Duration, s": "Dauer, s",
  "Layer duration. Mouse wheel: ±0.1 s.": "Ebenendauer. Mausrad: ±0,1 s.",
  "Drag the frame on the chart. Shift: 0.1× step.": "Ziehen Sie den Rahmen im Diagramm. Shift: Schritt 0,1×.",
  "Pick a duration so that the drawing's proportions on the linear spectrogram are close to the original": "Dauer so wählen, dass die Proportionen der Zeichnung im linearen Spektrogramm den Originalproportionen nahekommen",
  "Auto proportions": "Auto-Proportionen",
  "Layer is included in the mix": "Ebene ist im Mix enthalten",
  "Mute: the layer stays in the project but is not embedded or exported.": "Mute: Die Ebene bleibt im Projekt, wird aber nicht eingebettet oder exportiert.",
  "Layer mirroring": "Spiegelung der Ebene",
  "Flip horizontally: reverse in time": "Horizontal spiegeln: Umkehrung in der Zeit",
  "Flip vertically: invert frequencies": "Vertikal spiegeln: Frequenzen invertieren",
  "Content": "Inhalt",
  "Layer content type": "Inhaltstyp der Ebene",
  "Text": "Text",
  "Image": "Bild",
  "Morse": "Morse",
  "Brush": "Pinsel",
  "Caption": "Beschriftung",
  "Enter text. Multiple lines are supported…": "Text eingeben. Mehrere Zeilen sind möglich…",
  "A line break creates a second line on the spectrogram. Built-in fonts support basic and extended Latin and Cyrillic.": "Ein Zeilenumbruch erzeugt eine zweite Zeile im Spektrogramm. Die eingebauten Schriften unterstützen Basis- und erweitertes Latein sowie Kyrillisch.",
  "Font": "Schriftart",
  "Russo One and Play Bold give the densest strokes. Installed system fonts appear in the shared list.": "Russo One und Play Bold liefern die dichtesten Striche. Installierte Systemschriften stehen in der gemeinsamen Liste zur Verfügung.",
  "Built-in fonts": "Eingebaute Schriften",
  "Loading fonts…": "Schriften werden geladen…",
  "System fonts ({count})": "Systemschriften ({count})",
  " · Cyrillic + extended Latin": " · Kyrillisch + erweitertes Latein",
  " · Cyrillic + Latin": " · Kyrillisch + Latein",
  " · Extended Latin (DE/ES)": " · erweitertes Latein (DE/ES)",
  " · Basic Latin": " · Basis-Latein",
  " · Cyrillic": " · Kyrillisch",
  " · Limited glyphs": " · eingeschränkte Glyphen",
  "Scanning system fonts…": "Systemschriften werden durchsucht…",
  "The font lacks glyphs: {glyphs}. Choose a font that supports these characters or remove them.": "Der Schriftart fehlen Glyphen: {glyphs}. Wählen Sie eine Schriftart, die diese Zeichen unterstützt, oder entfernen Sie sie.",
  "Font size": "Schriftgröße",
  "Tracking": "Laufweite",
  "Line height": "Zeilenhöhe",
  "Outline": "Kontur",
  "Drop a file into the window or paste from the clipboard": "Datei ins Fenster ziehen oder aus der Zwischenablage einfügen",
  "Replace": "Ersetzen",
  "Choose file": "Datei wählen",
  "Paste (Ctrl+V)": "Einfügen (Strg+V)",
  "Invert colors": "Farben invertieren",
  "White areas become silence, dark areas produce signal.": "Weiße Bereiche werden zu Stille, dunkle Bereiche erzeugen Signal.",
  "Brightness": "Helligkeit",
  "Contrast": "Kontrast",
  "Gamma": "Gamma",
  "Gamma above 1 brightens light details; below 1 strengthens shadows.": "Gamma über 1 hebt helle Details hervor; unter 1 verstärkt Schatten.",
  "Pixel brightness sets the signal amplitude at the corresponding frequency. Conversion to grayscale is automatic.": "Die Pixelhelligkeit bestimmt die Signalamplitude der entsprechenden Frequenz. Die Umwandlung in Graustufen erfolgt automatisch.",
  "Text or link for the QR code": "Text oder Link für den QR-Code",
  "Bright modules become signal, dark modules produce silence. Keep square proportions: click Auto proportions after entering the text. The size is fitted automatically, up to 1800 bytes.": "Helle Module werden zu Signal, dunkle Module zu Stille. Behalten Sie quadratische Proportionen: Klicken Sie nach der Eingabe auf Auto-Proportionen. Die Größe wird automatisch angepasst, bis 1800 Bytes.",
  "Morse message": "Morsecode-Nachricht",
  "A dot is encoded as a short stroke and a dash as a long one. Cyrillic, Latin, digits and punctuation are supported. A space separates words.": "Ein Punkt wird als kurzer Strich, ein Strich als langer Strich kodiert. Kyrillisch, Latein, Ziffern und Satzzeichen werden unterstützt. Ein Leerzeichen trennt Wörter.",
  "Drawing tool": "Zeichenwerkzeug",
  "Adds signal along the stroke": "Fügt entlang des Strichs Signal hinzu",
  "Eraser": "Radierer",
  "Removes signal along the stroke": "Entfernt Signal entlang des Strichs",
  "Tool shape": "Form des Werkzeugs",
  "Freehand": "Freihand",
  "Freehand brush; Shift draws a straight line": "Freihandpinsel; Shift zeichnet eine gerade Linie",
  "Rectangle": "Rechteck",
  "Rectangle outline; Shift draws a square": "Rechteckkontur; Shift zeichnet ein Quadrat",
  "Ellipse": "Ellipse",
  "Ellipse outline; Shift draws a circle": "Ellipsenkontur; Shift zeichnet einen Kreis",
  "Brush size": "Pinselgröße",
  "Edge hardness": "Kantenhärte",
  "Stroke intensity": "Strichintensität",
  "Clear drawing": "Zeichnung löschen",
  "Shift while clicking or dragging draws a straight line from the press point to the cursor.": "Shift beim Klicken oder Ziehen zeichnet eine gerade Linie vom Druckpunkt zum Cursor.",
  "The rectangle stretches from the press point to the release point. Shift draws a square.": "Das Rechteck spannt sich vom Druckpunkt bis zum Loslassen auf. Shift zeichnet ein Quadrat.",
  "The ellipse stretches from the press point to the release point. Shift draws a circle.": "Die Ellipse spannt sich vom Druckpunkt bis zum Loslassen auf. Shift zeichnet einen Kreis.",
  "Thickness is set in screen pixels at drawing time; zoom scales the finished drawing. Mask 640×180.": "Die Stärke wird beim Zeichnen in Bildschirmpixeln festgelegt; Zoom skaliert die fertige Zeichnung. Maske 640×180.",
  "The frame can be moved by its label, handles and numeric fields. Ctrl + dragging inside the frame also moves the layer without changing the drawing.": "Der Rahmen lässt sich über sein Label, die Griffe und Zahlenfelder verschieben. Strg + Ziehen innerhalb des Rahmens verschiebt die Ebene ebenfalls, ohne die Zeichnung zu ändern.",
  "No mode selected. The layer is not embedded or exported. Choose a mode above to bring the layer back, or export the processed carrier without a signal.": "Kein Modus ausgewählt. Die Ebene wird weder eingebettet noch exportiert. Wählen Sie oben einen Modus, um die Ebene zurückzuholen, oder exportieren Sie den bearbeiteten Träger ohne Signal.",
  "Synthesis and volume": "Synthese und Lautstärke",
  "{carrier} / {payload} dB · {width}%": "{carrier} / {payload} dB · {width} %",
  "Volume of the source track or drone before mixing. A quiet track can be raised and a boomy bass lowered; the limiter protects peaks at -1 dBFS.": "Lautstärke des Quelltitels oder Drohns vor dem Mischen. Ein leiser Titel kann angehoben, ein dröhnender Bass abgesenkt werden; der Limiter schützt Spitzen bei -1 dBFS.",
  "Optimal: -22…-15 dB (clearly visible on the chart, almost inaudible to the ear).": "Optimal: -22…-15 dB (deutlich im Diagramm sichtbar, für das Ohr fast unhörbar).",
  "0%: center, identical in L and R. 100%: the left half of the drawing goes to L, the right half to R. Both halves are heard in mono.": "0 %: Mitte, identisch in L und R. 100 %: Die linke Hälfte der Zeichnung geht nach L, die rechte nach R. Bei Mono sind beide Hälften zu hören.",
  "Phase is random for each ISTFT frame. A 12 ms micro-fade at layer edges removes clicks. Mix peaks are limited by a soft limiter to -1 dBFS.": "Die Phase ist für jeden ISTFT-Frame zufällig. Ein 12-ms-Micro-Fade an den Ebenenrändern entfernt Knackser. Mix-Spitzen werden durch einen weichen Limiter auf -1 dBFS begrenzt.",
  "Carrier: filters and fades": "Träger: Filter und Fades",
  "Sub-bass drone": "Subbass-Drohn",
  "A new clean carrier at 40-110 Hz. Creating it replaces the current project.": "Ein neuer sauberer Träger bei 40-110 Hz. Das Erstellen ersetzt das aktuelle Projekt.",
  "Create drone": "Drohn erstellen",
  "Low-Pass: remove high frequencies": "Low-Pass: hohe Frequenzen entfernen",
  "Global carrier low-pass filter. After it, the upper spectrum stays clear for the message.": "Globaler Tiefpass des Trägers. Danach bleibt der obere Spektrumteil für die Nachricht frei.",
  "Cutoff frequency": "Grenzfrequenz",
  "Roll-off slope": "Flankensteilheit",
  "12 dB/oct · gentle": "12 dB/Okt. · sanft",
  "24 dB/oct · recommended": "24 dB/Okt. · empfohlen",
  "36 dB/oct · steep": "36 dB/Okt. · steil",
  "48 dB/oct · maximum": "48 dB/Okt. · maximal",
  "Spectral Carve: cut the band only under layers": "Spectral Carve: Band nur unter Ebenen ausschneiden",
  "Band-stop only inside the rectangles of active layers, with about 42 dB attenuation. The rest of the track spectrum is untouched. When a frame moves, the carrier is recalculated.": "Band-Stop nur innerhalb der Rechtecke aktiver Ebenen, mit etwa 42 dB Dämpfung. Das übrige Spektrum des Titels bleibt unberührt. Beim Verschieben eines Rahmens wird der Träger neu berechnet.",
  "Trim and fades": "Kürzung und Fades",
  "Track start, s": "Titelanfang, s",
  "Track end, s": "Titelende, s",
  "Working range {duration} s. Only this range is exported.": "Arbeitsbereich {duration} s. Nur dieser Bereich wird exportiert.",
  "Smooth fades are applied to the final mix at the edges of the working range.": "Sanfte Fades werden am Rand des Arbeitsbereichs auf den finalen Mix angewendet.",
  "Save preset": "Voreinstellung speichern",
  "Load preset": "Voreinstellung laden",
  "The session is saved automatically on this computer.": "Die Sitzung wird auf diesem Computer automatisch gespeichert.",
  "Remove all metadata": "Alle Metadaten entfernen",
  "Full cleanup of the source: artist, title, album, cover art, encoder and service tags. The source file is not changed.": "Vollständige Bereinigung der Quelle: Interpret, Titel, Album, Cover, Encoder und Dienst-Tags. Die Quelldatei wird nicht geändert.",
  "User tags": "Benutzer-Tags",
  "optional": "optional",
  "Written on top of the cleaned file. Useful for a decoy trail or a hint.": "Werden zusätzlich in die bereinigte Datei geschrieben. Nützlich für eine falsche Spur oder einen Hinweis.",
  "Source tags are kept; matching keys are replaced by the new values.": "Quell-Tags bleiben erhalten; übereinstimmende Schlüssel werden durch die neuen Werte ersetzt.",
  "Tag key {number}": "Tag-Schlüssel {number}",
  "Tag value {number}": "Tag-Wert {number}",
  "Value": "Wert",
  "Remove tag {number}": "Tag {number} entfernen",
  "Add tag": "Tag hinzufügen",
  "Close window": "Fenster schließen",
  "s": "s",
  "Mute": "Mute",
  "BEFORE": "VORHER",
  "AFTER": "NACHHER",
  "Rendering spectrogram…": "Spektrogramm wird berechnet…",
  "Interactive spectrogram. Drag a layer frame with the mouse; in brush mode, draw on the canvas. The mouse wheel changes time zoom, Ctrl and the wheel zoom frequencies. Middle or right button, Alt or Space with the left button pans. Arrow keys scroll the zoomed area. Exact values are available in the inspector's numeric fields.": "Interaktives Spektrogramm. Ziehen Sie einen Ebenenrahmen mit der Maus; im Pinselmodus zeichnen Sie auf der Zeichenfläche. Das Mausrad ändert den Zeitzoom, Strg und das Rad zoomen die Frequenzen. Mittlere oder rechte Taste, Alt oder Space mit der linken Taste verschieben die Ansicht. Pfeiltasten scrollen den gezoomten Bereich. Genaue Werte stehen in den Zahlenfeldern des Inspektors.",
  "Horizontal spectrogram scroll": "Horizontales Scrollen des Spektrogramms",
  "Vertical frequency scroll": "Vertikales Scrollen der Frequenzen",
  "Could not enable WebGL2.": "WebGL2 konnte nicht aktiviert werden.",
  "Update the graphics driver or WebView2.": "Aktualisieren Sie den Grafiktreiber oder WebView2.",
  "Close notification": "Benachrichtigung schließen",
  "Playback time {time}, duration {total}": "Wiedergabezeit {time}, Dauer {total}",
  "Updating spectrum…": "Spektrum wird aktualisiert…",
  "Player transport": "Player-Steuerung",
  "Pause (Space)": "Pause (Leertaste)",
  "Play (Space)": "Wiedergabe (Leertaste)",
  "Stop (return to start)": "Stopp (zurück zum Anfang)",
  "Loop the working range": "Arbeitsbereich in Schleife abspielen",
  "Listen only to the generated layers (S)": "Nur die erzeugten Ebenen hören (S)",
  "Listen only to the cleaned carrier without layers (M)": "Nur den bereinigten Träger ohne Ebenen hören (M)",
  "Action history": "Aktionsverlauf",
  "Undo (Ctrl+Z)": "Rückgängig (Strg+Z)",
  "Redo (Ctrl+Y)": "Wiederholen (Strg+Y)",
  "Loading audio": "Audio wird geladen",
  "Open audio": "Audio öffnen",
  "Loading…": "Lade…",
  "Language": "Sprache",
  "Switch language": "Sprache wechseln",
  "Help (F1)": "Hilfe (F1)",
  "PNG snapshot": "PNG-Schnappschuss",
  "Export (Ctrl+E)": "Export (Strg+E)",
  "Export": "Export",
  "Could not start playback. Press Play again.": "Die Wiedergabe konnte nicht gestartet werden. Drücken Sie erneut Play.",
  "Could not prepare audio for the player: {error}": "Audio konnte nicht für den Player vorbereitet werden: {error}",
  "The audio is still being prepared. Try again in a moment.": "Das Audio wird noch vorbereitet. Versuchen Sie es gleich noch einmal.",
  "IPC returned an unexpected binary data format": "IPC hat ein unerwartetes Binärdatenformat zurückgegeben",
  "Corrupted spectrogram render response": "Beschädigte Render-Antwort des Spektrogramms",
  "Inconsistent spectrogram dimensions": "Inkonsistente Spektrogramm-Abmessungen",
  "Spectrogram render response is truncated": "Die Render-Antwort des Spektrogramms ist abgeschnitten",
  "Save spectrogram snapshot": "Spektrogramm-Schnappschuss speichern",
  "Audio files": "Audiodateien",
  "Open image": "Bild öffnen",
  "Image files": "Bilddateien",
  "SpectroStego preset": "SpectroStego-Voreinstellung",
  "Mode not selected": "Kein Modus ausgewählt",
  "Brush drawing": "Pinselzeichnung",
  "Empty text": "Leerer Text",
  "No file": "keine Datei",
  "QR code": "QR-Code",
  "kHz": "kHz",
  "B": "B",
  "KB": "KB",
  "MB": "MB",
  "Too dim: blends into the track background": "Zu dunkel: geht im Hintergrund des Titels unter",
  "Too bright: clearly audible": "Zu hell: deutlich hörbar",
  "Excellent readability": "Ausgezeichnete Lesbarkeit",
  "MP3 (LAME {bitrate} kbps, Joint Stereo)": "MP3 (LAME {bitrate} kbps, Joint Stereo)",
  "Simulated cutoff above {hz} Hz": "Simulierter Schnitt über {hz} Hz",
  "Upper-band cutoff simulation": "Simulation eines Schnitts im oberen Band",
  "Actual encoding and decoding in memory. The readability estimate below refers to the original mix.": "Tatsächliche Kodierung und Dekodierung im Speicher. Die Lesbarkeitsbewertung unten bezieht sich auf den ursprünglichen Mix.",
  "Audio is not encoded. A steep upper-band cutoff typical for messengers and voice modes is simulated.": "Audio wird nicht kodiert. Ein steiler Schnitt im oberen Band, wie er für Messenger und Sprachmodi typisch ist, wird simuliert.",
  "Title": "Titel",
  "Artist": "Interpret",
  "Album": "Album",
  "Comment": "Kommentar",
  "Genre": "Genre",
  "Year": "Jahr",
  "Track number": "Titelnummer",
  "Encoder": "Encoder",
  "Description": "Beschreibung",
  "Copyright": "Urheberrecht",
  "MP3 128 kbps": "MP3 128 kbps",
  "MP3 64 kbps": "MP3 64 kbps",
  "Cutoff above 16 kHz": "Schnitt über 16 kHz",
  "Cutoff above 14 kHz": "Schnitt über 14 kHz",
  "Action": "Aktion",
  "Control": "Steuerung",
  "Off": "Aus",
  "DSP core is unavailable": "DSP-Kern ist nicht verfügbar",
  "Could not load audio: {error}": "Audio konnte nicht geladen werden: {error}",
  "Background audio loading task: {error}": "Hintergrundaufgabe zum Laden von Audio: {error}",
  "Could not create carrier: {error}": "Träger konnte nicht erstellt werden: {error}",
  "Background drone generation task: {error}": "Hintergrundaufgabe des Drohngenerators: {error}",
  "Could not change sample rate: {error}": "Abtastrate konnte nicht geändert werden: {error}",
  "Background resampling task: {error}": "Hintergrundaufgabe zum Resampling: {error}",
  "Background render task: {error}": "Hintergrundaufgabe zum Rendern: {error}",
  "Background player task: {error}": "Hintergrundaufgabe des Players: {error}",
  "Export failed: {error}": "Export fehlgeschlagen: {error}",
  "Background export task: {error}": "Hintergrundaufgabe des Exports: {error}",
  "Font scan: {error}": "Schriftenscan: {error}",
  "Glyph check: {error}": "Glyphenprüfung: {error}",
  "Clipboard is unavailable: {error}": "Zwischenablage ist nicht verfügbar: {error}",
  "The clipboard contains no image. Copy a PNG/JPG and paste again.": "Die Zwischenablage enthält kein Bild. Kopieren Sie ein PNG/JPG und fügen Sie erneut ein.",
  "Corrupted image data in the clipboard": "Beschädigte Bilddaten in der Zwischenablage",
  "Could not create the temporary folder: {error}": "Temporärer Ordner konnte nicht erstellt werden: {error}",
  "Could not save the clipboard image: {error}": "Bild aus der Zwischenablage konnte nicht gespeichert werden: {error}",
  "Background clipboard task: {error}": "Hintergrundaufgabe der Zwischenablage: {error}",
  "Folder does not exist: {path}": "Ordner existiert nicht: {path}",
  "File is unavailable: {error}": "Datei ist nicht verfügbar: {error}",
  "File is too large for a JSON preset (limit 8 MB)": "Datei ist zu groß für eine JSON-Voreinstellung (Grenze 8 MB)",
  "Could not read the file: {error}": "Datei konnte nicht gelesen werden: {error}",
  "Could not open the help window: {error}": "Hilfefenster konnte nicht geöffnet werden: {error}",
  "Could not update the help window title: {error}": "Titel des Hilfefensters konnte nicht aktualisiert werden: {error}",
  "The snapshot file must have a .png extension": "Die Schnappschussdatei muss die Endung .png haben",
  "Invalid PNG snapshot format": "Ungültiges Format des PNG-Schnappschusses",
  "PNG snapshot exceeds the allowed size": "PNG-Schnappschuss überschreitet die zulässige Größe",
  "PNG decoding error: {error}": "PNG-Dekodierungsfehler: {error}",
  "Invalid PNG snapshot data": "Ungültige Daten des PNG-Schnappschusses",
  "Could not save the PNG snapshot: {error}": "PNG-Schnappschuss konnte nicht gespeichert werden: {error}",
  "Could not open file {path}": "Datei {path} konnte nicht geöffnet werden",
  "File format not recognized: {error}": "Dateiformat nicht erkannt: {error}",
  "The file contains no audio track": "Die Datei enthält keine Audiospur",
  "Codec not supported: {error}": "Codec wird nicht unterstützt: {error}",
  "Stream read error: {error}": "Fehler beim Lesen des Streams: {error}",
  "Could not decode audio: {error}": "Audio konnte nicht dekodiert werden: {error}",
  "The file contains no decodable samples": "Die Datei enthält keine dekodierbaren Samples",
  "Resampler: {error}": "Resampler: {error}",
  "Resampling error: {error}": "Resampling-Fehler: {error}",
  "Resampling finalization error: {error}": "Fehler beim Abschluss des Resamplings: {error}",
  "Empty raster layer": "Leere Rasterebene",
  "Frequency range is too narrow for FFT synthesis": "Frequenzbereich ist zu schmal für die FFT-Synthese",
  "Invalid frequency range": "Ungültiger Frequenzbereich",
  "Frequency range is too narrow: minimum 50 Hz": "Frequenzbereich ist zu schmal: mindestens 50 Hz",
  "Maximum frequency exceeds the safe limit of {hz} Hz (Nyquist minus 500 Hz)": "Die maximale Frequenz überschreitet die sichere Grenze von {hz} Hz (Nyquist minus 500 Hz)",
  "Upsampling is available only up to 44 100 or 48 000 Hz": "Upsampling ist nur bis 44 100 oder 48 000 Hz verfügbar",
  "Audio is not loaded yet": "Audio ist noch nicht geladen",
  "Load audio or create a drone first": "Laden Sie zuerst Audio oder erstellen Sie einen Drohn",
  "Layer {layer}: {error}": "Ebene {layer}: {error}",
  "Layer {layer}: invalid position or duration": "Ebene {layer}: ungültige Position oder Dauer",
  "Layer {layer} starts outside the working range": "Ebene {layer} beginnt außerhalb des Arbeitsbereichs",
  "Layer {layer} extends beyond the working range and will be trimmed on export": "Ebene {layer} reicht über den Arbeitsbereich hinaus und wird beim Export gekürzt",
  "No audio": "Kein Audio",
  "Carrier is not prepared": "Träger ist nicht vorbereitet",
  "The mix is not ready yet": "Der Mix ist noch nicht bereit",
  "The limiter reduced peaks by {reduction} dB: peak before limiting was {peak} dBFS": "Der Limiter hat Spitzen um {reduction} dB reduziert: Spitzenwert vor der Begrenzung war {peak} dBFS",
  "Layer {layer}: strokes are thinner than the FFT resolution ({hz} Hz). Reduce FFT size, widen the frequency range or increase stroke width.": "Ebene {layer}: Striche sind dünner als die FFT-Auflösung ({hz} Hz). Verkleinern Sie das FFT, erweitern Sie den Frequenzbereich oder erhöhen Sie die Strichstärke.",
  "Codec Preview is unavailable: {error}": "Codec Preview ist nicht verfügbar: {error}",
  "Codec Preview is not ready": "Codec Preview ist nicht bereit",
  "Unknown playback mode": "Unbekannter Wiedergabemodus",
  "No audio for export": "Kein Audio für den Export",
  "Cannot overwrite the source audio file. Choose another name, for example with the _encoded suffix.": "Die Quell-Audiodatei kann nicht überschrieben werden. Wählen Sie einen anderen Namen, zum Beispiel mit dem Suffix _encoded.",
  "Failed to prepare one of the layers": "Eine der Ebenen konnte nicht vorbereitet werden",
  "Export stopped to avoid data loss: {reason}": "Export wurde abgebrochen, um Datenverlust zu vermeiden: {reason}",
  "Only 16 and 24 bits are supported": "Nur 16 und 24 Bit werden unterstützt",
  "Could not create WAV file": "WAV-Datei konnte nicht erstellt werden",
  "WAV 16-bit write error": "Fehler beim Schreiben von WAV 16-bit",
  "WAV 24-bit write error": "Fehler beim Schreiben von WAV 24-bit",
  "Could not finalize WAV file": "WAV-Datei konnte nicht abgeschlossen werden",
  "FLAC supports 16 or 24 bits": "FLAC unterstützt 16 oder 24 Bit",
  "FLAC configuration: {error}": "FLAC-Konfiguration: {error}",
  "FLAC encoding error: {error}": "FLAC-Kodierungsfehler: {error}",
  "FLAC serialization error: {error}": "FLAC-Serialisierungsfehler: {error}",
  "Could not write FLAC file": "FLAC-Datei konnte nicht geschrieben werden",
  "Unknown export format: {format}": "Unbekanntes Exportformat: {format}",
  "Unknown tag: {tag}": "Unbekanntes Tag: {tag}",
  "Tag {tag} is not supported by the metadata library": "Tag {tag} wird von der Metadatenbibliothek nicht unterstützt",
  "Could not open the file for metadata processing": "Datei konnte nicht für die Metadatenverarbeitung geöffnet werden",
  "Could not determine the output file type": "Der Typ der Ausgabedatei konnte nicht bestimmt werden",
  "Could not parse the output file container": "Der Container der Ausgabedatei konnte nicht analysiert werden",
  "Could not save metadata: {error}": "Metadaten konnten nicht gespeichert werden: {error}",
  "Could not open {path}": "{path} konnte nicht geöffnet werden",
  "Could not determine the format": "Format konnte nicht bestimmt werden",
  "Could not read metadata": "Metadaten konnten nicht gelesen werden",
  "Could not read {path} for checksum": "{path} konnte für die Prüfsumme nicht gelesen werden",
  "Bit depth must be 16 or 24 bits": "Die Bittiefe muss 16 oder 24 Bit betragen",
  "Export sample rate: 44 100 or 48 000 Hz": "Export-Abtastrate: 44 100 oder 48 000 Hz",
  "Export format: FLAC or WAV": "Exportformat: FLAC oder WAV",
  "Export folder does not exist: {path}": "Exportordner existiert nicht: {path}",
  "No write permission for {path}: {error}": "Keine Schreibberechtigung für {path}: {error}",
  "Export resampling": "Resampling für den Export",
  "Codec Preview supports 44.1 or 48 kHz only": "Codec Preview unterstützt nur 44,1 oder 48 kHz",
  "LAME: could not create the encoder": "LAME: Der Encoder konnte nicht erstellt werden",
  "MP3 preset {bitrate} kbps is not supported": "MP3-Voreinstellung {bitrate} kbps wird nicht unterstützt",
  "LAME returned an empty stream": "LAME hat einen leeren Stream zurückgegeben",
  "MP3 decoding after LAME": "MP3-Dekodierung nach LAME",
  "Unknown Codec Preview preset: {preset}": "Unbekannte Codec-Preview-Voreinstellung: {preset}",
  "Could not write {path}": "{path} konnte nicht geschrieben werden",
  "Could not load the font: the file is damaged or unsupported": "Schriftart konnte nicht geladen werden: Die Datei ist beschädigt oder wird nicht unterstützt",
  "The built-in font is unavailable": "Die eingebaute Schriftart ist nicht verfügbar",
  "Font not found: {path}": "Schriftart nicht gefunden: {path}",
  "The font file is too large": "Die Schriftdatei ist zu groß",
  "No access to the font {path}": "Kein Zugriff auf die Schriftart {path}",
  "Enter text for the layer": "Geben Sie Text für die Ebene ein",
  "The selected font lacks glyphs: {glyphs}. Choose another font.": "Der ausgewählten Schriftart fehlen Glyphen: {glyphs}. Wählen Sie eine andere Schriftart.",
  "The text is empty: check the font size and glyphs": "Der Text ist leer: Prüfen Sie Schriftgröße und Glyphen",
  "The image is empty": "Das Bild ist leer",
  "The image is not loaded": "Das Bild ist nicht geladen",
  "Image file not found: {path}": "Bilddatei nicht gefunden: {path}",
  "The image file is larger than 80 MB": "Die Bilddatei ist größer als 80 MB",
  "Could not read the image: {path}": "Bild konnte nicht gelesen werden: {path}",
  "Could not decode the image. PNG, JPG and WEBP are supported.": "Bild konnte nicht dekodiert werden. PNG, JPG und WEBP werden unterstützt.",
  "After processing, the image is completely black": "Nach der Verarbeitung ist das Bild vollständig schwarz",
  "Enter text or a link for the QR code": "Geben Sie Text oder einen Link für den QR-Code ein",
  "Data is too long for a QR code (about 1800 bytes maximum)": "Die Daten sind zu lang für einen QR-Code (maximal etwa 1800 Bytes)",
  "The QR code does not fit an allowed version: {error}": "Der QR-Code passt in keine zulässige Version: {error}",
  "Enter text for Morse code": "Geben Sie Text für Morsecode ein",
  "Character «{char}» is not supported by Morse code": "Zeichen «{char}» wird vom Morsecode nicht unterstützt",
  "The brush mask is damaged: decoding error": "Die Pinselmaske ist beschädigt: Dekodierungsfehler",
  "The brush mask is damaged: {bytes} bytes expected": "Die Pinselmaske ist beschädigt: {bytes} Bytes erwartet",
  "The layer mode is not selected": "Der Ebenenmodus ist nicht ausgewählt",
  "SpectroStego · spectral steganography": "SpectroStego · spektrale Steganografie",
} satisfies Record<UiKey, string>;

export const help: HelpDictionary = {
  "start": {
    "title": "Schnellstart",
    "blocks": [
      {
        "kind": "p",
        "text": "Der grundlegende Arbeitsablauf: Träger vorbereiten, Ebeneninhalt hinzufügen und das Ergebnis exportieren. Zusätzlich lässt sich die aktuelle Spektrogramm-Anzeige als PNG-Schnappschuss speichern."
      },
      {
        "kind": "steps",
        "items": [
          {
            "title": "Träger laden.",
            "text": "Klicken Sie auf Audio öffnen, ziehen Sie eine Datei ins Fenster oder erstellen Sie einen Subbass-Drohn. Eingabeformate: FLAC, WAV, MP3, M4A und OGG. Die Quelldatei auf dem Datenträger wird nie geändert."
          },
          {
            "title": "Ebeneninhalt wählen.",
            "text": "Öffnen Sie im Inspektor Inhalt und wählen Sie Text, Bild, QR, Morse oder Pinsel. Pinselinhalt zeichnen Sie direkt auf der Zeichenfläche. Ein erneuter Klick auf die aktive Modus-Schaltfläche hebt die Auswahl auf."
          },
          {
            "title": "Platzierung und Pegel einstellen.",
            "text": "Legen Sie minimale und maximale Frequenz, Startzeit und Dauer fest. Beobachten Sie die Lesbarkeitsanzeige und passen Sie bei Bedarf Payload Gain, Carrier Gain und Stereo Width an."
          },
          {
            "title": "Exportieren oder Schnappschuss speichern.",
            "text": "Klicken Sie auf Export oder drücken Sie Ctrl+E, um FLAC oder WAV mit der gewählten Bittiefe und Abtastrate zu schreiben. PNG-Schnappschuss speichert ein sauberes Bild des aktuellen Spektrogramms mit Raster und Achsen."
          }
        ]
      },
      {
        "kind": "p",
        "note": true,
        "text": "Die Sitzung wird auf diesem Computer automatisch gespeichert. Rückgängig und Wiederholen funktionieren mit Ctrl+Z und Ctrl+Y. Voreinstellungen werden am unteren Rand des Inspektors gespeichert und geladen."
      },
      {
        "kind": "p",
        "note": true,
        "text": "Die Oberflächensprache wird mit RU | EN | DE | ES in der oberen Leiste umgeschaltet. Ein geöffnetes Hilfefenster folgt sofort der gewählten Sprache."
      },
      {
        "kind": "p",
        "note": true,
        "text": "Wenn alle Ebenen leer oder deaktiviert sind, bleibt der Export verfügbar: Ausgabe ist der bearbeitete Träger ohne eingebettetes Signal."
      }
    ]
  },
  "carrier": {
    "title": "Träger und Filter",
    "blocks": [
      {
        "kind": "h2",
        "text": "Audioimport"
      },
      {
        "kind": "ul",
        "items": [
          "Eingabeformate: FLAC, WAV, MP3, M4A und OGG. Die Dekodierung übernimmt das eingebaute Symphonia; externe Audio-Werkzeuge sind nicht erforderlich.",
          "Audio öffnen Sie über die Schaltfläche in der oberen Leiste, durch Ziehen einer Datei ins Fenster oder mit Ctrl+O. Mono-Quellen werden auf linken und rechten Kanal kopiert.",
          "Der Export unterstützt 44,1 und 48 kHz. Bei Quellen unter 44,1 kHz bietet ein Banner Upsampling auf 44,1 kHz an. Das erweitert das sichere Ebenenraster, stellt aber verlorene hohe Frequenzen nicht wieder her.",
          "Ist der obere Bereich des Quellspektrums bereits abgeschnitten (etwa bei einer alten MP3), erscheint eine separate Warnung. Verlorene Frequenzen werden nicht rekonstruiert.",
          "Titel länger als 5 Minuten lassen sich über das Banner auf die ersten 300 Sekunden kürzen. Die Quelldatei wird nicht geändert."
        ]
      },
      {
        "kind": "h2",
        "text": "Filter"
      },
      {
        "kind": "ul",
        "items": [
          "**Low-Pass:** wird über den Low-Pass-Schalter aktiviert. Grenzfrequenz 300–2500 Hz in 10-Hz-Schritten; Flanken 12, 24, 36 oder 48 dB/Okt. Wird vor dem Mischen auf den Träger angewendet.",
          "**Spectral Carve:** schneidet das Band nur innerhalb der Rechtecke aktiver Ebenen aus, mit etwa 42 dB Dämpfung und 15 ms Flanken. Der restliche Träger bleibt unberührt. Verschieben oder Größenänderung eines Rahmens berechnet den Schnitt neu.",
          "**Kürzung:** Titelanfang und Titelende definieren den Arbeitsbereich. Nur dieser Teil wird exportiert.",
          "**Fade In und Fade Out:** bis 2 Sekunden (und höchstens die Hälfte des Arbeitsbereichs) in 0,01-s-Schritten. Werden auf den finalen Mix und auf Bypass angewendet."
        ]
      },
      {
        "kind": "h2",
        "text": "Subbass-Drohn"
      },
      {
        "kind": "ul",
        "items": [
          "Erzeugt einen Stereoträger aus einem Grundton und Oberschwingungen bis zum 4-fachen seiner Frequenz, mit langsamer Modulation und weichen Kanten von 0,75 s.",
          "Parameter: Abtastrate 44,1 oder 48 kHz; Grundfrequenz 40–110 Hz; Dauer 5–120 s; Modulation und Sättigung 0–100 %.",
          "Der Generator wird über Drohn erstellen in Träger: Filter und Fades geöffnet. Ein neuer Träger ersetzt das aktuelle Projekt."
        ]
      }
    ]
  },
  "layers": {
    "title": "Einbettungsmodi",
    "blocks": [
      {
        "kind": "h2",
        "text": "Allgemeine Regeln"
      },
      {
        "kind": "ul",
        "items": [
          "Die Anzahl der Ebenen ist nicht begrenzt. Wählen Sie eine über eine Registerkarte im Inspektor oder durch Klick auf ihren Rahmen im Spektrogramm. Die Plus-Schaltfläche fügt eine Ebene hinzu, die Duplizieren-Schaltfläche kopiert die aktive Ebene mit allen Einstellungen und verschiebt die Kopie auf 0,5 s später oder direkt hinter das Original, wenn im Titel kein Platz ist. Die Papierkorb-Schaltfläche entfernt die aktive Ebene; die letzte Ebene kann nicht entfernt werden.",
          "Die Ebenen-Registerkarten lassen sich horizontal scrollen. Ziehen Sie die Leiste mit der linken Maustaste oder verwenden Sie das Mausrad darüber; ein Klick ohne Bewegung wählt eine Registerkarte, eine Bewegung von mehr als einigen Pixeln scrollt die Leiste. Die aktive Registerkarte wird automatisch sichtbar gemacht, und die Schaltflächen zum Hinzufügen, Duplizieren und Entfernen bleiben rechts fixiert.",
          "Platzierung legt minimale und maximale Frequenz, Startzeit und Dauer fest. Der Rahmen lässt sich ziehen, über die acht Griffe skalieren oder mit Zahlenfeldern verschieben.",
          "Auto-Proportionen passt die Ebenendauer an die Proportionen der Zeichnung auf der linearen Frequenzskala an.",
          "Ein erneuter Klick auf die aktive Modus-Schaltfläche wählt None: Rahmen und Signal verschwinden, die Ebene bleibt aber im Projekt. Die Wahl eines Modus holt sie zurück.",
          "Der Schalter Ebene ist im Mix enthalten schaltet die Ebene stumm. Eine stummgeschaltete Ebene wird nicht eingebettet, exportiert oder angezeigt. Stummgeschaltete Registerkarten sind mit Mute markiert.",
          "**Solo** gibt nur Ebenensignale wieder; **Bypass** nur den bearbeiteten Träger. Bei aktivem Bypass schreibt der Export den sauberen Träger ohne Ebenen.",
          "**Flip H** kehrt die Ebene in der Zeit um; **Flip V** invertiert die Frequenzen. Keines von beiden ändert gespeicherten Text oder Pinselmaske.",
          "Leere Ebenen (leerer Text, QR- oder Morse-Eingabe, leere Pinselmaske) werden übersprungen und fügen kein Signal hinzu."
        ]
      },
      {
        "kind": "h2",
        "text": "Text"
      },
      {
        "kind": "ul",
        "items": [
          "Das Feld Beschriftung ist mehrzeilig. Jeder Zeilenumbruch erzeugt eine neue Signalzeile. Eingebaute Schriften unterstützen Basis- und erweitertes Latein sowie Kyrillisch.",
          "Schriften: eingebaute Russo One, Play Bold und Play sowie installierte Systemschriften. Die Schriftliste kennzeichnet Basis-Latein, erweitertes Latein (deutsche und spanische Diakritika), Kyrillisch und deren Kombinationen. Prüfen Sie fehlende Glyphen vor dem Export im Inspektor.",
          "Schriftgröße 36–220 px; Laufweite -4 bis 24 px; Zeilenhöhe 0,85–1,6; Kontur 0–6 px."
        ]
      },
      {
        "kind": "h2",
        "text": "Bild"
      },
      {
        "kind": "ul",
        "items": [
          "Formate PNG, JPG und WEBP; laden mit Datei wählen oder einfügen mit Ctrl+V. Ist die aktive Ebene kein Bild, wird eine neue Ebene erstellt; die Anzahl der Ebenen ist nicht begrenzt.",
          "Bilder werden in Graustufen umgewandelt. Helle Pixel erzeugen Signal, dunkle Pixel Stille. Invertieren, Helligkeit, Kontrast und Gamma sind einstellbar.",
          "Ein Bild, das nach der Verarbeitung vollständig schwarz ist, gilt als leer."
        ]
      },
      {
        "kind": "h2",
        "text": "QR-Code"
      },
      {
        "kind": "ul",
        "items": [
          "Das QR-Feld akzeptiert bis zu 1800 Bytes UTF-8-Text, einschließlich Kyrillisch. Die Fehlerkorrekturstufe ist M.",
          "Helle Module und die Ruhezone erzeugen Signal, dunkle Module Stille. Für quadratische Module Auto-Proportionen verwenden."
        ]
      },
      {
        "kind": "h2",
        "text": "Morse"
      },
      {
        "kind": "ul",
        "items": [
          "Unterstützt kyrillische und lateinische Buchstaben, Ziffern und übliche Satzzeichen. Punkte sind kurze Striche, Striche lange; Leerzeichen trennen Wörter.",
          "Nicht unterstützte Zeichen stoppen die Synthese dieser Ebene und erscheinen in der Ebenenwarnung."
        ]
      },
      {
        "kind": "h2",
        "text": "Pinsel"
      },
      {
        "kind": "ul",
        "items": [
          "Zeichnen Sie innerhalb des Rahmens der aktiven Ebene. Pinsel fügt Signal hinzu, Radierer entfernt es.",
          "Werkzeugformen: Freihand (Shift zeichnet eine gerade Linie), Rechteck und Ellipse (von Ecke zu Ecke ziehen; Shift beschränkt auf Quadrat oder Kreis).",
          "Pinselgröße 2–72 px, Kantenhärte 0–100 %, Strichintensität 10–100 %. Die Maske wird mit 640×180 gespeichert und durch dieselbe ISTFT-Pipeline synthetisiert.",
          "Jeder Strich ist ein Undo/Redo-Schritt. Zeichnung löschen entfernt die gesamte Maske als einen Schritt.",
          "Der Rahmen lässt sich über Label, Griffe, Zahlenfelder oder Ctrl + Ziehen innerhalb des Rahmens verschieben. Die Zeichnung bleibt dabei erhalten.",
          "Die Pinselkontur zeigt ihren Durchmesser in Bildschirmpixeln. Die Radiererkontur ist gestrichelt."
        ]
      }
    ]
  },
  "sound": {
    "title": "Klang und Lesbarkeit",
    "blocks": [
      {
        "kind": "h2",
        "text": "Frequenzbereich"
      },
      {
        "kind": "ul",
        "items": [
          "Jede Ebene belegt ein Band von minimaler bis maximaler Frequenz. Der Bereich 5–16 kHz ist meist ein gutes Stealth-Band: im Spektrogramm deutlich sichtbar, für das Ohr weniger auffällig.",
          "Tiefe Frequenzen 20–500 Hz klingen als Grollen. Der Bereich 1–4 kHz wird als Quietschen wahrgenommen und ist am störendsten. Beide Zonen sind neben der Frequenzskala farbig markiert.",
          "Die minimale Frequenz beträgt mindestens 20 Hz, die Bandbreite mindestens 50 Hz. Das Maximum ist auf die halbe Abtastrate minus 500 Hz begrenzt: 21 550 Hz bei 44,1 kHz und 23 500 Hz bei 48 kHz. Rahmen können diesen Bereich nicht verlassen.",
          "Bei Quellen unter 44,1 kHz ist der obere Bereich kleiner. Upsampling erweitert das Raster, stellt verlorene Frequenzen aber nicht wieder her."
        ]
      },
      {
        "kind": "h2",
        "text": "Lautstärke und Stereo"
      },
      {
        "kind": "ul",
        "items": [
          "**Carrier Gain** -24…+12 dB: Pegel des Trägers nach Filtern, Kürzung und Fades, vor dem Mischen. Gilt für Mix und Bypass, nicht für Solo.",
          "**Payload Gain** -48…0 dB: Pegel aller Ebenen. Werte um -22…-15 dB sind meist sichtbar, aber kaum hörbar.",
          "**Stereo Width** 0–100 %. Bei 0 % ist die Zeichnung zentriert und in L und R gleich. Bei 100 % geht die linke Hälfte nach L und die rechte nach R; in Mono bleiben beide Hälften hörbar.",
          "Ebenenränder erhalten ein 12-ms-Micro-Fade. Die ISTFT-Synthese verwendet ein 2048er Fenster, Hop 512, Hann-Fenster und zufällige Phase pro Frame. FFT-Größe und Fenster in den erweiterten Einstellungen betreffen nur die Anzeige.",
          "Ein weicher Limiter hält Spitzen unter 0 dBFS, mit einer Zielgrenze um -1 dBFS. Der Export misst zusätzlich den True Peak mit 4-fachem Oversampling."
        ]
      },
      {
        "kind": "h2",
        "text": "Lesbarkeitsanzeige"
      },
      {
        "kind": "ul",
        "items": [
          "Das Badge über der Zeichenfläche meldet SNR und Payload-RMS der aktiven Ebene. SNR vergleicht die Ebenenleistung mit der Trägerleistung im gleichen Band und Zeitfenster der Ebene.",
          "**Rot (dunkel):** SNR unter 6 dB; die Ebene geht im Titel unter. Payload Gain erhöhen oder Carrier Gain senken.",
          "**Gelb (hell):** SNR über 26 dB und Payload-RMS über -24 dBFS; die Ebene ist deutlich hörbar. Payload Gain senken, wenn Tarnung wichtig ist.",
          "**Grün (gut):** der ausgewogene Fall. Das Badge wird nach jedem Rendern neu berechnet und bezieht sich auch bei aktivem Codec Preview auf den ursprünglichen Mix.",
          "Leere, stummgeschaltete oder deaktivierte Ebenen haben keine Anzeige."
        ]
      }
    ]
  },
  "view": {
    "title": "Spektrogramm und Player",
    "blocks": [
      {
        "kind": "h2",
        "text": "Anzeige"
      },
      {
        "kind": "ul",
        "items": [
          "**Frequenzskala:** linear oder logarithmisch. Die logarithmische Skala streckt tiefe Frequenzen und komprimiert hohe, wie in Spek und Sonic Visualiser.",
          "**Log-Skalen-Kompensation** in den erweiterten Einstellungen streckt die Zeichnung der aktiven Ebene vorab entlang der logarithmischen Achse. In der linearen Vorschau wirkt sie absichtlich verzerrt.",
          "**FFT-Größe** 1024–8192; größere Fenster verbessern die Frequenzauflösung, verschlechtern aber die Zeitauflösung. **Fenster:** Hann liefert ein gleichmäßiges Bild; Blackman unterdrückt Nebenkeulen stärker, verschmiert feine Striche aber.",
          "**Paletten:** Magma, Inferno, Viridis, Grayscale und Audacity Classic. **Untere und obere Anzeigegrenze** ändern nur den sichtbaren dB-Bereich.",
          "**Farbzonen** neben der Skala markieren Bass (20–500 Hz), Quietschen (1–4 kHz) und Stealth (5–16 kHz).",
          "**Vorher / Nachher** vergleicht den ursprünglichen gekürzten Träger links mit dem aktuellen Mix rechts; ziehen Sie die Trennlinie zum Verschieben."
        ]
      },
      {
        "kind": "h2",
        "text": "Zoom und Verschieben"
      },
      {
        "kind": "ul",
        "items": [
          "Das Mausrad über der Zeichenfläche zoomt die Zeit um den Cursor, auch mit gedrücktem Shift. Ctrl, Alt oder ⌘ mit dem Rad zoomen die Frequenzen.",
          "Beim Zeitzoom erscheint unter der Zeitskala ein horizontaler Scrollbalken, beim Frequenzzoom rechts ein vertikaler. Ziehen Sie den Regler oder klicken Sie in die Spur.",
          "Die Zoomgruppe s steuert den Zeitzoom, die Gruppe Hz den Frequenzzoom. Die Schaltfläche Fit setzt beide zurück.",
          "←/→ verschieben die Zeit, ↑/↓ die Frequenzen in einer gezoomten Ansicht. Shift bewegt schneller.",
          "Verschieben mit Space + linker Taste, mittlerer oder rechter Taste oder Alt + linker Taste. Das Verschieben bewegt keine Ebenen.",
          "Doppelklick auf eine leere Stelle setzt beide Zooms zurück. Doppelklick auf eine Ebene oder die Trennlinie setzt nicht zurück."
        ]
      },
      {
        "kind": "h2",
        "text": "Codec Preview"
      },
      {
        "kind": "ul",
        "items": [
          "Öffnen über Erweiterte Einstellungen → Vorschau nach der Kompression. Es wird keine Datei geschrieben.",
          "MP3 128 und 64 kbps nutzen echte LAME-Kodierung und -Dekodierung im Speicher. Schnitte über 16 und 14 kHz simulieren das Entfernen des oberen Bands ohne Kodierung.",
          "Diagramm und Player zeigen das gewählte Szenario; die Voreinstellung lässt sich live ändern. Die Lesbarkeit bezieht sich weiterhin auf den ursprünglichen Mix.",
          "Zurück zum Mix verlässt Codec Preview. Der Export nutzt immer den Projektmix, nicht die Vorschau."
        ]
      },
      {
        "kind": "h2",
        "text": "PNG-Schnappschuss"
      },
      {
        "kind": "ul",
        "items": [
          "Die Schaltfläche PNG-Schnappschuss in der oberen Leiste speichert das gerenderte Spektrogramm als sauberes PNG mit Frequenz- und Zeitraster und Achsenbeschriftungen, ohne Ebenenrahmen, Cursor oder andere UI-Überlagerungen. Bei aktivem Vorher/Nachher-Modus werden Trennlinie und Beschriftungen übernommen.",
          "Der vorgeschlagene Name ist <track>_spectrogram.png, wobei der Titelstamm vom aktuellen Träger stammt. Das PNG wird in doppelter Canvas-Auflösung gerendert."
        ]
      },
      {
        "kind": "h2",
        "text": "Player"
      },
      {
        "kind": "ul",
        "items": [
          "Obere Leiste: Play/Pause, Stop, Timecode, Loop, Solo und Bypass. Klicken Sie auf die Zeitskala oder eine leere Stelle der Zeichenfläche, um zu springen.",
          "Loop wiederholt den Arbeitsbereich. Solo spielt nur Ebenensignale, Bypass nur den bearbeiteten Träger. Modusschalter ändern das Projekt nicht."
        ]
      }
    ]
  },
  "export": {
    "title": "Export und Datenschutz",
    "blocks": [
      {
        "kind": "h2",
        "text": "Datei"
      },
      {
        "kind": "ul",
        "items": [
          "Export über die Schaltfläche in der oberen Leiste oder Ctrl+E. Formate: FLAC (verlustfrei) oder WAV PCM; 16 oder 24 Bit; 44,1 oder 48 kHz.",
          "Die Abtastratenumwandlung nutzt Rubato-Resampling; die Bittiefenumwandlung ändert die Sample-Präzision.",
          "Der vorgeschlagene Name verwendet das Suffix _encoded und die gewählte Endung. Der Kern verhindert das Überschreiben der Quelldatei.",
          "Nach dem Export zeigt eine Zusammenfassung Format, Abtastrate, Bittiefe, Größe, Spitze und Metadatenzustand. SHA-256 der Datei und True Peak werden ebenfalls berechnet."
        ]
      },
      {
        "kind": "h2",
        "text": "Metadaten"
      },
      {
        "kind": "ul",
        "items": [
          "Alle Metadaten entfernen ist standardmäßig aktiv. Es entfernt Quell-Tags, Cover, Encoder und Dienstblöcke.",
          "Benutzer-Tags: TITLE, ARTIST, ALBUM, COMMENT, GENRE, DATE, TRACKNUMBER, ENCODER, DESCRIPTION, COPYRIGHT. Tags mit leerem Schlüssel oder Wert werden nicht geschrieben.",
          "Bei aktiver Bereinigung werden Benutzer-Tags danach geschrieben, sodass Original-Tags nicht bleiben. Bei ausgeschalteter Bereinigung bleiben Text-Tags der Quelle erhalten und übereinstimmende Schlüssel werden überschrieben.",
          "Die Quelldatei wird nie geändert; alle Vorgänge arbeiten auf einer Kopie."
        ]
      },
      {
        "kind": "h2",
        "text": "Sauberer Träger"
      },
      {
        "kind": "ul",
        "items": [
          "Sind alle Ebenen deaktiviert oder stummgeschaltet, schreibt der Export den bearbeiteten Träger ohne eingebettetes Signal; der Exportdialog zeigt einen Hinweis.",
          "Bei aktivem Bypass wird nur der bearbeitete Träger exportiert, auch wenn Ebenen aktiv sind. Schalten Sie Bypass vor dem Export eines Mixes aus.",
          "Der bearbeitete Träger umfasst Kürzung, Fades, Low-Pass, Spectral Carve, Carrier Gain und den weichen Limiter. Ebenen und Payload Gain sind nicht enthalten."
        ]
      },
      {
        "kind": "h2",
        "text": "Sitzung, Voreinstellungen und Datenschutz"
      },
      {
        "kind": "ul",
        "items": [
          "Projekteinstellungen, Ebenen, Anzeige, die letzte Quelle und die Oberflächensprache werden in der lokalen Sitzung gespeichert und beim nächsten Start wiederhergestellt.",
          "Voreinstellung speichern und Voreinstellung laden speichern Projekt, Anzeige und Drohn-Einstellungen als JSON. Eine Voreinstellung enthält den Bildpfad, nicht das Bild selbst.",
          "Audio, Bilder, Tags und lokale Voreinstellungen werden nur auf diesem Computer verarbeitet. Die App lädt sie nicht hoch."
        ]
      }
    ]
  },
  "keys": {
    "title": "Tastenkürzel und Steuerung",
    "blocks": [
      {
        "kind": "p",
        "text": "⌘ steht auf macOS für Command. Kürzel gelten, wenn das Hauptfenster fokussiert und der Fokus nicht in einem Textfeld ist."
      },
      {
        "kind": "keys",
        "rows": [
          {
            "action": "Wiedergabe / Pause",
            "keys": "Space (kurzer Druck)"
          },
          {
            "action": "Zeit und Frequenz verschieben",
            "keys": "Space + linkes Ziehen"
          },
          {
            "action": "Verschieben",
            "keys": "Mittlere oder rechte Maustaste; Alt + linkes Ziehen"
          },
          {
            "action": "Zeitzoom",
            "keys": "Mausrad oder Shift + Mausrad über der Zeichenfläche"
          },
          {
            "action": "Frequenzzoom",
            "keys": "Ctrl, Alt oder ⌘ + Mausrad über der Zeichenfläche"
          },
          {
            "action": "Zeit scrollen",
            "keys": "←/→ bei Zeitzoom"
          },
          {
            "action": "Frequenz scrollen",
            "keys": "↑/↓ bei Frequenzzoom"
          },
          {
            "action": "Schneller scrollen",
            "keys": "Shift + Pfeile"
          },
          {
            "action": "Präzise ziehen",
            "keys": "Shift + Ebenenrahmen, Regler, Zahlenfelder"
          },
          {
            "action": "Ebenen-Registerkarten scrollen",
            "keys": "Die Registerkartenleiste horizontal ziehen oder das Mausrad darüber verwenden"
          },
          {
            "action": "Gerade Pinsellinie",
            "keys": "Shift beim Klicken oder Ziehen in Freihand"
          },
          {
            "action": "Quadrat- / Kreisform",
            "keys": "Shift beim Ziehen von Rechteck oder Ellipse"
          },
          {
            "action": "Pinselrahmen verschieben",
            "keys": "Ctrl + Ziehen im Rahmen; auch Label, Griffe, Zahlenfelder"
          },
          {
            "action": "Gezoomte Ansicht scrollen",
            "keys": "Scrollbalkenregler ziehen; in die Spur klicken; Pfeile, Home und End bei Fokus"
          },
          {
            "action": "Zoom zurücksetzen",
            "keys": "Doppelklick auf leere Zeichenfläche; Schaltfläche Fit"
          },
          {
            "action": "Regler zurücksetzen",
            "keys": "Doppelklick auf den Regler"
          },
          {
            "action": "Feineinstellung",
            "keys": "Mausrad über einem Zahlenfeld; Shift ergibt 0,1× Schritt"
          },
          {
            "action": "Rückgängig / Wiederholen",
            "keys": "Ctrl+Z; Ctrl+Y oder Ctrl+Shift+Z"
          },
          {
            "action": "Export",
            "keys": "Ctrl+E"
          },
          {
            "action": "Audio öffnen",
            "keys": "Ctrl+O"
          },
          {
            "action": "Bild einfügen",
            "keys": "Ctrl+V"
          },
          {
            "action": "Hilfe",
            "keys": "F1 oder die Schaltfläche Hilfe"
          },
          {
            "action": "Dialog schließen",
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
        "text": "Hinweise"
      },
      {
        "kind": "ul",
        "items": [
          "Undo/Redo speichert bis zu 100 Schritte. Kontinuierliche Regleränderungen werden zu einem Schritt zusammengefasst; jeder Pinselstrich ist ein eigener Schritt.",
          "Shift verlangsamt das Ziehen von Rahmen um das Zehnfache. Regler nutzen mit Shift 0,1× des normalen Schritts.",
          "Space wird in Eingabefeldern, Listen und bei geöffnetem Dialog nicht abgefangen. Klicken Sie zuerst auf die Zeichenfläche, wenn der Fokus woanders liegt.",
          "Scrollbalken erscheinen nur in gezoomter Ansicht. Der horizontale Regler ändert den sichtbaren Zeitbereich, der vertikale das sichtbare Frequenzband.",
          "Ein Sprachwechsel aktualisiert Hauptfenster, Dialoge, Hinweise und ein geöffnetes Hilfefenster ohne Neustart."
        ]
      }
    ]
  }
};
