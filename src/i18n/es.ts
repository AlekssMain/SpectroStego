import type { HelpDictionary } from "../lib/helpSchema";
import type { UiKey } from "./en";

export const ui = {
  "Player": "Reproductor",
  "Desktop app required": "Se necesita la aplicación de escritorio",
  "System dialogs are available in the desktop app. Launch SpectroStego.": "Los diálogos del sistema están disponibles en la aplicación de escritorio. Inicie SpectroStego.",
  "Could not open dialog": "No se pudo abrir el diálogo",
  "Audio loaded": "Audio cargado",
  "{name} · {sampleRate} · {duration} · {channels}": "{name} · {sampleRate} · {duration} · {channels}",
  "mono": "mono",
  "stereo": "estéreo",
  "Could not load audio": "No se pudo cargar el audio",
  "The drone generator is available in the desktop app.": "El generador de drones está disponible en la aplicación de escritorio.",
  "Clean carrier ready": "Portadora limpia lista",
  "{hz} Hz · {duration} · {sampleRate}": "{hz} Hz · {duration} · {sampleRate}",
  "Could not create carrier": "No se pudo crear la portadora",
  "Sample rate raised to 44.1 kHz": "Frecuencia de muestreo elevada a 44,1 kHz",
  "The frequency grid for layers is wider. The source file on disk was not changed.": "La rejilla de frecuencias para las capas es más amplia. El archivo original en disco no se modificó.",
  "Upsampling failed": "El sobremuestreo falló",
  "Snapshot is available in the desktop app": "La instantánea está disponible en la aplicación de escritorio",
  "Launch SpectroStego via Tauri.": "Inicie SpectroStego a través de Tauri.",
  "Spectrogram is not ready yet": "El espectrograma aún no está listo",
  "Wait for the chart to update and try again.": "Espere a que se actualice el gráfico e inténtelo de nuevo.",
  "PNG snapshot saved": "Instantánea PNG guardada",
  "Could not save snapshot": "No se pudo guardar la instantánea",
  "Load audio first": "Cargue audio primero",
  "Then insert an image into the layer.": "Después, inserte una imagen en la capa.",
  "Image loaded": "Imagen cargada",
  "Proportions are fitted to the linear scale.": "Las proporciones se ajustan a la escala lineal.",
  "Image added as a new layer": "Imagen añadida como nueva capa",
  "Proportions are fitted automatically.": "Las proporciones se ajustan automáticamente.",
  "Could not select image": "No se pudo seleccionar la imagen",
  "Paste image": "Pegar imagen",
  "Proportions are still being calculated": "Las proporciones aún se están calculando",
  "Wait for the layer's first render and try again.": "Espere al primer renderizado de la capa e inténtelo de nuevo.",
  "The layer has no raster": "La capa no tiene ráster",
  "Check the warnings: the image may not be loaded or the font may lack glyphs.": "Revise las advertencias: puede que la imagen no esté cargada o que a la fuente le falten glifos.",
  "Proportions fitted": "Proporciones ajustadas",
  "Layer duration: {duration} s. The drawing's width and height are now matched on the linear scale.": "Duración de la capa: {duration} s. El ancho y el alto del dibujo ya están armonizados en la escala lineal.",
  "Could not open help": "No se pudo abrir la ayuda",
  "System fonts are unavailable": "Las fuentes del sistema no están disponibles",
  "Session restored": "Sesión restaurada",
  "Clean sub-bass carrier": "Portadora limpia de subgraves",
  "Session source file is unavailable": "El archivo de origen de la sesión no está disponible",
  "Project settings were preserved. Load the audio again.": "Se conservaron los ajustes del proyecto. Cargue el audio de nuevo.",
  "Could not read the saved session": "No se pudo leer la sesión guardada",
  "Codec Preview failed": "Codec Preview falló",
  "Could not produce a compressed preview.": "No se pudo generar la vista previa comprimida.",
  "Render error": "Error de renderizado",
  "Preset saved": "Preajuste guardado",
  "Could not save preset": "No se pudo guardar el preajuste",
  "This is not a SpectroStego preset file.": "Este no es un archivo de preajuste de SpectroStego.",
  "Preset loaded": "Preajuste cargado",
  "{layers} layers · {lowPass}": "{layers} capas · {lowPass}",
  "Low-Pass off": "Low-Pass desactivado",
  "Could not load preset": "No se pudo cargar el preajuste",
  "Export is available in the desktop app": "La exportación está disponible en la aplicación de escritorio",
  "Source tags removed · user tags: {count}": "Etiquetas de origen eliminadas · etiquetas de usuario: {count}",
  "All metadata removed": "Se eliminaron todos los metadatos",
  "Source metadata preserved · overridden tags: {count}": "Metadatos de origen conservados · etiquetas sobrescritas: {count}",
  "Source metadata preserved": "Metadatos de origen conservados",
  "{format} ready": "{format} listo",
  "{bits}-bit": "{bits} bits",
  "peak {peak} dBFS": "pico {peak} dBFS",
  "clean carrier, Bypass": "portadora limpia, Bypass",
  "Export failed": "La exportación falló",
  "Unsupported file": "Archivo no compatible",
  "Drop audio (FLAC, WAV, MP3, M4A, OGG) or an image (PNG, JPG, WEBP).": "Arrastre audio (FLAC, WAV, MP3, M4A, OGG) o una imagen (PNG, JPG, WEBP).",
  "Track longer than 5 minutes: {duration}.": "Pista de más de 5 minutos: {duration}.",
  "Long tracks use more memory for the spectrogram and export. You can trim the working range to the first 5 minutes; the source file will not change.": "Las pistas largas usan más memoria para el espectrograma y la exportación. Puede recortar el rango de trabajo a los primeros 5 minutos; el archivo de origen no cambiará.",
  "Working range trimmed to 5 minutes": "Rango de trabajo recortado a 5 minutos",
  "You can change the boundaries in the Carrier: filters and fades section.": "Puede cambiar los límites en la sección «Portadora: filtros y fundidos».",
  "Trim to 5 minutes": "Recortar a 5 minutos",
  "Keep the full track": "Mantener la pista completa",
  "Low sample rate: {rate}. The upper range is unavailable for layers.": "Frecuencia de muestreo baja: {rate}. El rango superior no está disponible para las capas.",
  "Above about {cutoff} the spectrum is almost empty, as with an old MP3.": "Por encima de unos {cutoff} el espectro está casi vacío, como en un MP3 antiguo.",
  "Upsampling to 44.1 kHz before embedding is recommended. It will not restore lost frequencies, but it extends the safe grid to {limit}.": "Se recomienda el sobremuestreo a 44,1 kHz antes de incrustar. No restaurará las frecuencias perdidas, pero amplía la rejilla segura hasta {limit}.",
  "The upper band is already lost in the source. Upsampling will not restore it; only the remaining spectrum is available for layers.": "La banda superior ya se perdió en el origen. El sobremuestreo no la restaurará; para las capas solo está disponible el espectro restante.",
  "Upsampling…": "Aplicando sobremuestreo…",
  "Upsample to 44.1 kHz": "Sobremuestrear a 44,1 kHz",
  "Hide warning": "Ocultar advertencia",
  "Restoring session…": "Restaurando sesión…",
  "Checking the carrier and settings of the last project.": "Comprobando la portadora y los ajustes del último proyecto.",
  "Drop the file": "Suelte el archivo",
  "Audio will replace the carrier. An image will go into the active layer or create a new one.": "El audio sustituirá a la portadora. Una imagen irá a la capa activa o creará una nueva.",
  "Advanced settings": "Ajustes avanzados",
  "Spectrogram analysis, synthesis phase and compression resilience checks.": "Análisis del espectrograma, fase de síntesis y comprobación de resistencia a la compresión.",
  "Basic parameters stay on the main screen.": "Los parámetros básicos permanecen en la pantalla principal.",
  "Done": "Listo",
  "Spectrogram analysis": "Análisis del espectrograma",
  "FFT window size (display)": "Tamaño de ventana FFT (visualización)",
  "Larger window: better frequency resolution but worse time resolution. 2048 suits most tracks.": "Ventana más grande: mejor resolución en frecuencia pero peor en tiempo. 2048 sirve para la mayoría de las pistas.",
  "1024 · quick overview": "1024 · vista rápida",
  "2048 · balanced": "2048 · equilibrado",
  "4096 · frequency detail": "4096 · detalle en frecuencia",
  "8192 · maximum precision": "8192 · máxima precisión",
  "Window function": "Función de ventana",
  "Hann gives an even image. Blackman suppresses side lobes but blurs fine strokes more.": "Hann produce una imagen uniforme. Blackman suprime los lóbulos laterales, pero difumina más los trazos finos.",
  "Display floor": "Límite inferior de visualización",
  "{value} dB": "{value} dB",
  "Everything quieter than this level becomes the palette background.": "Todo lo que esté por debajo de este nivel se convierte en el fondo de la paleta.",
  "Display ceiling": "Límite superior de visualización",
  "Brightness of the loudest areas. Does not affect the file or volume.": "Brillo de las zonas más fuertes. No afecta al archivo ni al volumen.",
  "ISTFT phase": "Fase de ISTFT",
  "Random phase for each frame": "Fase aleatoria para cada trama",
  "Synthesis: ISTFT 2048, hop 512, Hann, 12 ms micro-fade. Seed:": "Síntesis: ISTFT 2048, salto 512, Hann, microfundido de 12 ms. Seed:",
  "Change phase": "Cambiar fase",
  "A new seed rebuilds layer buffers. This helps when random-phase tonal artifacts are audible.": "Una nueva semilla reconstruye los búferes de las capas. Ayuda cuando se oyen artefactos tonales de las fases aleatorias.",
  "Log-scale compensation": "Compensación de escala logarítmica",
  "Stretch the drawing for the active layer": "Estirar el dibujo para la capa activa",
  "The upper part of the image is pre-stretched along the logarithmic frequency axis. In log analyzers (Spek, Sonic Visualiser) letters look more even. In the linear preview the drawing is intentionally distorted.": "La parte superior de la imagen se estira de antemano según el eje logarítmico de frecuencias. En analizadores logarítmicos (Spek, Sonic Visualiser) las letras se ven más uniformes. En la vista previa lineal el dibujo se distorsiona a propósito.",
  "Add a layer to configure compensation.": "Añada una capa para configurar la compensación.",
  "Post-compression preview": "Vista previa tras la compresión",
  "MP3 is encoded with LAME and immediately decoded in memory. Cutoffs at 16 and 14 kHz simulate upper-band loss in messengers without encoding. The chart and player switch to the result; the readability estimate refers to the original mix before compression.": "El MP3 se codifica con LAME y se decodifica de inmediato en memoria. Los cortes a 16 y 14 kHz simulan la pérdida de la banda superior en mensajería sin codificar. El gráfico y el reproductor pasan al resultado; la valoración de legibilidad se refiere a la mezcla original antes de la compresión.",
  "Compression scenario": "Escenario de compresión",
  "MP3 64 kbps loses more high-frequency detail than 128 kbps. Cutoffs at 16 and 14 kHz show upper-band filtering only.": "El MP3 de 64 kbps pierde más detalle de alta frecuencia que el de 128 kbps. Los cortes a 16 y 14 kHz solo muestran el filtrado de la banda superior.",
  "MP3 128 kbps · LAME, Joint Stereo": "MP3 128 kbps · LAME, estéreo conjunto",
  "MP3 64 kbps · LAME, low bitrate": "MP3 64 kbps · LAME, bitrate bajo",
  "Cutoff above 16 kHz · Telegram, Discord (simulation)": "Corte por encima de 16 kHz · Telegram, Discord (simulación)",
  "Cutoff above 14 kHz · heavy compression (simulation)": "Corte por encima de 14 kHz · compresión fuerte (simulación)",
  "Active: {codec}": "Activo: {codec}",
  "PCM {source} → MP3 {encoded} · readability: {readability}": "PCM {source} → MP3 {encoded} · legibilidad: {readability}",
  "No data": "sin datos",
  "PCM {source} → {codec} · readability: {readability}": "PCM {source} → {codec} · legibilidad: {readability}",
  "Back to original": "Volver al original",
  "Post-compression preview ({preset})": "Vista previa tras la compresión ({preset})",
  "No file is written to disk.": "No se crea ningún archivo en disco.",
  "Peak after decoding": "Pico después de la decodificación",
  "Render": "Renderizado",
  "{ms} ms": "{ms} ms",
  "Spectrogram and visualization": "Espectrograma y visualización",
  "Spectrogram display options": "Opciones de visualización del espectrograma",
  "Palette": "Paleta",
  "Frequency axis scale": "Escala del eje de frecuencias",
  "Lin.": "Lin.",
  "Linear frequency scale": "Escala de frecuencia lineal",
  "Logarithmic frequency scale": "Escala de frecuencia logarítmica",
  "Comparison curtain: source spectrum on the left, final mix on the right": "Cortina de comparación: espectro original a la izquierda, mezcla final a la derecha",
  "Before / After": "Antes / Después",
  "Time zoom": "Zoom de tiempo",
  "sec": "s",
  "Zoom out time": "Alejar zoom de tiempo",
  "Zoom in time": "Acercar zoom de tiempo",
  "Show the whole range": "Mostrar todo el rango",
  "Frequency zoom": "Zoom de frecuencia",
  "Hz": "Hz",
  "Zoom out frequency": "Alejar zoom de frecuencia",
  "Zoom in frequency": "Acercar zoom de frecuencia",
  "Advanced": "Avanzado",
  "PCM {source} → MP3 {encoded}. The chart and player show the decoded file.": "PCM {source} → MP3 {encoded}. El gráfico y el reproductor muestran el archivo decodificado.",
  "PCM {source} → spectrum cutoff only. Audio is not encoded; the upper-band loss is simulated.": "PCM {source} → solo corte de espectro. El audio no se codifica; se simula la pérdida de la banda superior.",
  "Back to mix": "Volver a la mezcla",
  "Band SNR for the layer: {snr} dB. Payload RMS: {rms} dBFS.": "SNR de banda de la capa: {snr} dB. RMS de la carga: {rms} dBFS.",
  "The estimate refers to the original mix before compression.": "La valoración se refiere a la mezcla original antes de la compresión.",
  "SNR {snr} dB · {rms} dBFS": "SNR {snr} dB · {rms} dBFS",
  "before compression": "antes de la compresión",
  "First render: fitting resolution to the chart width…": "Primer renderizado: ajustando la resolución al ancho del gráfico…",
  "Frequency color zones": "Zonas de color de frecuencias",
  "bass 20-500 Hz": "graves 20-500 Hz",
  "squeak 1-4 kHz": "chillido 1-4 kHz",
  "stealth 5-16 kHz": "sigilo 5-16 kHz",
  "Last background render time": "Hora del último renderizado en segundo plano",
  "updating…": "actualizando…",
  "Double-click: reset. Shift: 0.1× step": "Doble clic: restablecer. Shift: paso de 0,1×",
  "Mouse wheel: precise step": "Rueda del ratón: paso preciso",
  "A drone of four harmonics with slow modulation. The top of the spectrum stays clear for the message.": "Un drone de cuatro armónicos con modulación lenta. La parte superior del espectro queda libre para el mensaje.",
  "Duration: {duration}": "Duración: {duration}",
  "Cancel": "Cancelar",
  "Creating carrier…": "Creando portadora…",
  "Create carrier": "Crear portadora",
  "Sample rate": "Frecuencia de muestreo",
  "44 100 Hz": "44 100 Hz",
  "48 000 Hz": "48 000 Hz",
  "What you get": "Qué obtendrá",
  "Stereo, with soft edges. Fundamental {base} Hz, harmonics up to {top} Hz.": "Estéreo, con bordes suaves. Tono fundamental {base} Hz, armónicos hasta {top} Hz.",
  "Base frequency": "Frecuencia base",
  "Deep bass is heard less well on phones than on headphones. 55–70 Hz sounds full without booming.": "Los graves profundos se oyen peor en teléfonos que en auriculares. 55–70 Hz suenan llenos sin retumbar.",
  "Duration": "Duración",
  "{value} s": "{value} s",
  "Modulation": "Modulación",
  "Slow volume breathing. 50–65% gives a lively background without pulsing.": "Un «respirar» lento del volumen. 50–65 % dan un fondo vivo sin pulsaciones.",
  "Saturation": "Saturación",
  "Adds odd harmonics and density. Above 75% the drone becomes noticeably dirtier.": "Añade armónicos impares y densidad. Por encima del 75 % el drone suena notablemente más sucio.",
  "The spectrum you can read.": "El espectro que se puede leer.",
  "Load a track and write a message directly into its spectrogram. Or create a clean sub-bass drone if you do not have suitable music at hand.": "Cargue una pista y escriba un mensaje directamente en su espectrograma. O cree un drone limpio de subgraves si no tiene música adecuada a mano.",
  "Drop audio here": "Arrastre audio aquí",
  "FLAC, WAV, MP3, M4A or OGG · up to 15 minutes is comfortable; long tracks can be trimmed": "FLAC, WAV, MP3, M4A u OGG · hasta 15 minutos es cómodo; las pistas largas se pueden recortar",
  "Opening…": "Abriendo…",
  "Choose audio file": "Elegir archivo de audio",
  "or": "o",
  "Create a clean sub-bass carrier": "Crear una portadora limpia de subgraves",
  "Available content types": "Tipos de contenido disponibles",
  "Multiline text": "Texto de varias líneas",
  "Monochrome images": "Imágenes monocromas",
  "QR codes": "Códigos QR",
  "Morse code": "Código Morse",
  "Spectrogram brush": "Pincel sobre el espectrograma",
  "Audio, images and tags are processed only on this computer.": "El audio, las imágenes y las etiquetas se procesan solo en este ordenador.",
  "Mix export": "Exportación de la mezcla",
  "Bypass is active: the processed carrier is exported without embedded layers.": "Bypass está activo: se exporta la portadora procesada sin capas incrustadas.",
  "No active layers: the clean processed carrier is exported.": "No hay capas activas: se exporta la portadora procesada limpia.",
  "The output file contains the carrier, all active layers and the soft limiter.": "El archivo de salida contiene la portadora, todas las capas activas y el limitador suave.",
  "Mix peak: {peak}": "Pico de la mezcla: {peak}",
  "Encoding and cleaning…": "Codificando y limpiando…",
  "Export {format}": "Exportar {format}",
  "Bypass is active: only the processed carrier will be exported. Turn off Bypass to export the mix.": "Bypass está activo: solo se exportará la portadora procesada. Desactive Bypass para exportar la mezcla.",
  "No active layers: the clean processed carrier will be exported.": "No hay capas activas: se exportará la portadora procesada limpia.",
  "Format and quality": "Formato y calidad",
  "Format": "Formato",
  "Export format": "Formato de exportación",
  "FLAC lossless": "FLAC sin pérdidas",
  "FLAC lossless, recommended for ARG.": "FLAC sin pérdidas, recomendado para ARG.",
  "WAV PCM, uncompressed.": "WAV PCM, sin compresión.",
  "Bit depth": "Profundidad de bits",
  "16-bit": "16 bits",
  "24-bit": "24 bits",
  "Suggested name": "Nombre sugerido",
  "Source is protected from overwrite": "El origen está protegido contra sobrescritura",
  "Duration {duration} · estimate {size}": "Duración {duration} · estimación {size}",
  "Metadata": "Metadatos",
  "SpectroStego: Help": "SpectroStego: Ayuda",
  "Help": "Ayuda",
  "Help sections": "Secciones de ayuda",
  "Low-Pass {freq}": "Low-Pass {freq}",
  "Cleanup + {count} tags": "Limpieza + {count} etiquetas",
  "Full cleanup": "Limpieza completa",
  "Preserve + {count} tags": "Conservar + {count} etiquetas",
  "Keep tags": "Conservar etiquetas",
  "Project inspector": "Inspector del proyecto",
  "Content layers": "Capas de contenido",
  "Layer {number}: {kind}": "Capa {number}: {kind}",
  "Add layer": "Añadir capa",
  "Duplicate layer": "Duplicar capa",
  "Remove active layer": "Eliminar capa activa",
  "Layers: {count}. Each layer can be moved and resized independently.": "Capas: {count}. Cada capa se puede mover y redimensionar por separado.",
  "More warnings: {count}": "Más advertencias: {count}",
  "Placement": "Colocación",
  "Min frequency, Hz": "Frec. mín., Hz",
  "Lower edge of the layer spectrum. Mouse wheel: ±10 Hz.": "Borde inferior del espectro de la capa. Rueda del ratón: ±10 Hz.",
  "Max frequency, Hz": "Frec. máx., Hz",
  "Safe limit: {cap} Hz (Nyquist minus 500 Hz). Mouse wheel: ±10 Hz.": "Límite seguro: {cap} Hz (Nyquist menos 500 Hz). Rueda del ratón: ±10 Hz.",
  "Start, s": "Inicio, s",
  "Layer start relative to the working range. Mouse wheel: ±0.1 s.": "Inicio de la capa respecto al rango de trabajo. Rueda del ratón: ±0,1 s.",
  "Duration, s": "Duración, s",
  "Layer duration. Mouse wheel: ±0.1 s.": "Duración de la capa. Rueda del ratón: ±0,1 s.",
  "Drag the frame on the chart. Shift: 0.1× step.": "Arrastre el marco en el gráfico. Shift: paso de 0,1×.",
  "Pick a duration so that the drawing's proportions on the linear spectrogram are close to the original": "Elegir una duración para que las proporciones del dibujo en el espectrograma lineal se acerquen a las originales",
  "Auto proportions": "Proporciones automáticas",
  "Layer is included in the mix": "La capa se incluye en la mezcla",
  "Mute: the layer stays in the project but is not embedded or exported.": "Mute: la capa permanece en el proyecto, pero no se incrusta ni se exporta.",
  "Layer mirroring": "Reflejo de la capa",
  "Flip horizontally: reverse in time": "Voltear horizontalmente: inversión en el tiempo",
  "Flip vertically: invert frequencies": "Voltear verticalmente: invertir frecuencias",
  "Content": "Contenido",
  "Layer content type": "Tipo de contenido de la capa",
  "Text": "Texto",
  "Image": "Imagen",
  "Morse": "Morse",
  "Brush": "Pincel",
  "Caption": "Texto",
  "Enter text. Multiple lines are supported…": "Introduzca texto. Se admiten varias líneas…",
  "A line break creates a second line on the spectrogram. Built-in fonts support basic and extended Latin and Cyrillic.": "Un salto de línea crea una segunda línea en el espectrograma. Las fuentes integradas admiten latín básico y extendido, además de cirílico.",
  "Font": "Fuente",
  "Russo One and Play Bold give the densest strokes. Installed system fonts appear in the shared list.": "Russo One y Play Bold dan los trazos más densos. Las fuentes del sistema instaladas aparecen en la lista común.",
  "Built-in fonts": "Fuentes integradas",
  "Loading fonts…": "Cargando fuentes…",
  "System fonts ({count})": "Fuentes del sistema ({count})",
  " · Cyrillic + extended Latin": " · cirílico + latín extendido",
  " · Cyrillic + Latin": " · cirílico + latín",
  " · Extended Latin (DE/ES)": " · latín extendido (DE/ES)",
  " · Basic Latin": " · latín básico",
  " · Cyrillic": " · cirílico",
  " · Limited glyphs": " · glifos limitados",
  "Scanning system fonts…": "Explorando fuentes del sistema…",
  "The font lacks glyphs: {glyphs}. Choose a font that supports these characters or remove them.": "A la fuente le faltan glifos: {glyphs}. Elija una fuente que admita estos caracteres o elimínelos.",
  "Font size": "Tamaño de fuente",
  "Tracking": "Interletraje",
  "Line height": "Altura de línea",
  "Outline": "Contorno",
  "Drop a file into the window or paste from the clipboard": "Arrastre un archivo a la ventana o pegue desde el portapapeles",
  "Replace": "Reemplazar",
  "Choose file": "Elegir archivo",
  "Paste (Ctrl+V)": "Pegar (Ctrl+V)",
  "Invert colors": "Invertir colores",
  "White areas become silence, dark areas produce signal.": "Las zonas blancas se convierten en silencio; las oscuras producen señal.",
  "Brightness": "Brillo",
  "Contrast": "Contraste",
  "Gamma": "Gamma",
  "Gamma above 1 brightens light details; below 1 strengthens shadows.": "Gamma mayor que 1 realza los detalles claros; menor que 1 refuerza las sombras.",
  "Pixel brightness sets the signal amplitude at the corresponding frequency. Conversion to grayscale is automatic.": "El brillo del píxel determina la amplitud de la señal en la frecuencia correspondiente. La conversión a escala de grises es automática.",
  "Text or link for the QR code": "Texto o enlace para el código QR",
  "Bright modules become signal, dark modules produce silence. Keep square proportions: click Auto proportions after entering the text. The size is fitted automatically, up to 1800 bytes.": "Los módulos claros se convierten en señal y los oscuros en silencio. Mantenga proporciones cuadradas: pulse Proporciones automáticas tras introducir el texto. El tamaño se ajusta automáticamente, hasta 1800 bytes.",
  "Morse message": "Mensaje en morse",
  "A dot is encoded as a short stroke and a dash as a long one. Cyrillic, Latin, digits and punctuation are supported. A space separates words.": "El punto se codifica como trazo corto y la raya como trazo largo. Se admiten cirílico, latino, dígitos y puntuación. Un espacio separa palabras.",
  "Drawing tool": "Herramienta de dibujo",
  "Adds signal along the stroke": "Añade señal a lo largo del trazo",
  "Eraser": "Borrador",
  "Removes signal along the stroke": "Elimina la señal a lo largo del trazo",
  "Tool shape": "Forma de la herramienta",
  "Freehand": "Mano alzada",
  "Freehand brush; Shift draws a straight line": "Pincel a mano alzada; Shift dibuja una línea recta",
  "Rectangle": "Rectángulo",
  "Rectangle outline; Shift draws a square": "Contorno de rectángulo; Shift dibuja un cuadrado",
  "Ellipse": "Elipse",
  "Ellipse outline; Shift draws a circle": "Contorno de elipse; Shift dibuja un círculo",
  "Brush size": "Tamaño del pincel",
  "Edge hardness": "Dureza del borde",
  "Stroke intensity": "Intensidad del trazo",
  "Clear drawing": "Borrar dibujo",
  "Shift while clicking or dragging draws a straight line from the press point to the cursor.": "Shift al hacer clic o arrastrar dibuja una línea recta desde el punto de pulsación hasta el cursor.",
  "The rectangle stretches from the press point to the release point. Shift draws a square.": "El rectángulo se estira desde el punto de pulsación hasta el de soltado. Shift dibuja un cuadrado.",
  "The ellipse stretches from the press point to the release point. Shift draws a circle.": "La elipse se estira desde el punto de pulsación hasta el de soltado. Shift dibuja un círculo.",
  "Thickness is set in screen pixels at drawing time; zoom scales the finished drawing. Mask 640×180.": "El grosor se fija en píxeles de pantalla al dibujar; el zoom escala el dibujo terminado. Máscara 640×180.",
  "The frame can be moved by its label, handles and numeric fields. Ctrl + dragging inside the frame also moves the layer without changing the drawing.": "El marco se puede mover con su etiqueta, los tiradores y los campos numéricos. Ctrl + arrastrar dentro del marco también mueve la capa sin cambiar el dibujo.",
  "No mode selected. The layer is not embedded or exported. Choose a mode above to bring the layer back, or export the processed carrier without a signal.": "Ningún modo seleccionado. La capa no se incrusta ni se exporta. Elija un modo arriba para recuperar la capa o exporte la portadora procesada sin señal.",
  "Synthesis and volume": "Síntesis y volumen",
  "{carrier} / {payload} dB · {width}%": "{carrier} / {payload} dB · {width} %",
  "Volume of the source track or drone before mixing. A quiet track can be raised and a boomy bass lowered; the limiter protects peaks at -1 dBFS.": "Volumen de la pista original o del drone antes de mezclar. Una pista silenciosa puede subirse y un bajo retumbante bajarse; el limitador protege los picos a -1 dBFS.",
  "Optimal: -22…-15 dB (clearly visible on the chart, almost inaudible to the ear).": "Óptimo: -22…-15 dB (bien visible en el gráfico, casi inaudible al oído).",
  "0%: center, identical in L and R. 100%: the left half of the drawing goes to L, the right half to R. Both halves are heard in mono.": "0 %: centro, idéntico en L y R. 100 %: la mitad izquierda del dibujo va a L y la derecha a R. En mono se oyen ambas mitades.",
  "Phase is random for each ISTFT frame. A 12 ms micro-fade at layer edges removes clicks. Mix peaks are limited by a soft limiter to -1 dBFS.": "La fase es aleatoria para cada trama ISTFT. Un microfundido de 12 ms en los bordes de la capa elimina chasquidos. Los picos de la mezcla se limitan con un limitador suave a -1 dBFS.",
  "Carrier: filters and fades": "Portadora: filtros y fundidos",
  "Sub-bass drone": "Drone de subgraves",
  "A new clean carrier at 40-110 Hz. Creating it replaces the current project.": "Una nueva portadora limpia de 40-110 Hz. Crearla sustituye el proyecto actual.",
  "Create drone": "Crear drone",
  "Low-Pass: remove high frequencies": "Low-Pass: eliminar frecuencias altas",
  "Global carrier low-pass filter. After it, the upper spectrum stays clear for the message.": "Filtro paso bajo global de la portadora. Después, la parte superior del espectro queda libre para el mensaje.",
  "Cutoff frequency": "Frecuencia de corte",
  "Roll-off slope": "Pendiente de atenuación",
  "12 dB/oct · gentle": "12 dB/oct · suave",
  "24 dB/oct · recommended": "24 dB/oct · recomendado",
  "36 dB/oct · steep": "36 dB/oct · pronunciado",
  "48 dB/oct · maximum": "48 dB/oct · máximo",
  "Spectral Carve: cut the band only under layers": "Spectral Carve: recortar la banda solo bajo las capas",
  "Band-stop only inside the rectangles of active layers, with about 42 dB attenuation. The rest of the track spectrum is untouched. When a frame moves, the carrier is recalculated.": "Banda eliminada solo dentro de los rectángulos de las capas activas, con unos 42 dB de atenuación. El resto del espectro de la pista no se toca. Al mover un marco, la portadora se recalcula.",
  "Trim and fades": "Recorte y fundidos",
  "Track start, s": "Inicio de pista, s",
  "Track end, s": "Fin de pista, s",
  "Working range {duration} s. Only this range is exported.": "Rango de trabajo {duration} s. Solo se exporta este rango.",
  "Smooth fades are applied to the final mix at the edges of the working range.": "Los fundidos suaves se aplican a la mezcla final en los bordes del rango de trabajo.",
  "Save preset": "Guardar preajuste",
  "Load preset": "Cargar preajuste",
  "The session is saved automatically on this computer.": "La sesión se guarda automáticamente en este ordenador.",
  "Remove all metadata": "Eliminar todos los metadatos",
  "Full cleanup of the source: artist, title, album, cover art, encoder and service tags. The source file is not changed.": "Limpieza completa del origen: artista, título, álbum, carátula, codificador y etiquetas de servicio. El archivo de origen no se modifica.",
  "User tags": "Etiquetas de usuario",
  "optional": "opcional",
  "Written on top of the cleaned file. Useful for a decoy trail or a hint.": "Se escriben sobre el archivo ya limpio. Útil para una pista falsa o una pista auxiliar.",
  "Source tags are kept; matching keys are replaced by the new values.": "Se conservan las etiquetas de origen; las claves coincidentes se sustituyen por los nuevos valores.",
  "Tag key {number}": "Clave de etiqueta {number}",
  "Tag value {number}": "Valor de etiqueta {number}",
  "Value": "Valor",
  "Remove tag {number}": "Eliminar etiqueta {number}",
  "Add tag": "Añadir etiqueta",
  "Close window": "Cerrar ventana",
  "s": "s",
  "Mute": "Mute",
  "BEFORE": "ANTES",
  "AFTER": "DESPUÉS",
  "Rendering spectrogram…": "Calculando el espectrograma…",
  "Interactive spectrogram. Drag a layer frame with the mouse; in brush mode, draw on the canvas. The mouse wheel changes time zoom, Ctrl and the wheel zoom frequencies. Middle or right button, Alt or Space with the left button pans. Arrow keys scroll the zoomed area. Exact values are available in the inspector's numeric fields.": "Espectrograma interactivo. Arrastre el marco de una capa con el ratón; en modo pincel, dibuje sobre el lienzo. La rueda del ratón cambia el zoom de tiempo; Ctrl y la rueda amplían las frecuencias. El botón central o derecho, Alt o Space con el botón izquierdo desplazan la vista. Las flechas desplazan la zona ampliada. Los valores exactos están en los campos numéricos del inspector.",
  "Horizontal spectrogram scroll": "Desplazamiento horizontal del espectrograma",
  "Vertical frequency scroll": "Desplazamiento vertical de frecuencias",
  "Could not enable WebGL2.": "No se pudo activar WebGL2.",
  "Update the graphics driver or WebView2.": "Actualice el controlador gráfico o WebView2.",
  "Close notification": "Cerrar notificación",
  "Playback time {time}, duration {total}": "Tiempo de reproducción {time}, duración {total}",
  "Updating spectrum…": "Actualizando espectro…",
  "Player transport": "Transporte del reproductor",
  "Pause (Space)": "Pausa (Space)",
  "Play (Space)": "Reproducir (Space)",
  "Stop (return to start)": "Detener (volver al inicio)",
  "Loop the working range": "Repetir el rango de trabajo",
  "Listen only to the generated layers (S)": "Escuchar solo las capas generadas (S)",
  "Listen only to the cleaned carrier without layers (M)": "Escuchar solo la portadora limpia sin capas (M)",
  "Action history": "Historial de acciones",
  "Undo (Ctrl+Z)": "Deshacer (Ctrl+Z)",
  "Redo (Ctrl+Y)": "Rehacer (Ctrl+Y)",
  "Loading audio": "Cargando audio",
  "Open audio": "Abrir audio",
  "Loading…": "Cargando…",
  "Language": "Idioma",
  "Switch language": "Cambiar idioma",
  "Help (F1)": "Ayuda (F1)",
  "PNG snapshot": "Instantánea PNG",
  "Export (Ctrl+E)": "Exportar (Ctrl+E)",
  "Export": "Exportar",
  "Could not start playback. Press Play again.": "No se pudo iniciar la reproducción. Pulse Reproducir de nuevo.",
  "Could not prepare audio for the player: {error}": "No se pudo preparar el audio para el reproductor: {error}",
  "The audio is still being prepared. Try again in a moment.": "El audio aún se está preparando. Inténtelo de nuevo en un momento.",
  "IPC returned an unexpected binary data format": "IPC devolvió un formato de datos binarios inesperado",
  "Corrupted spectrogram render response": "Respuesta de renderizado del espectrograma dañada",
  "Inconsistent spectrogram dimensions": "Dimensiones del espectrograma incoherentes",
  "Spectrogram render response is truncated": "La respuesta de renderizado del espectrograma está truncada",
  "Save spectrogram snapshot": "Guardar instantánea del espectrograma",
  "Audio files": "Archivos de audio",
  "Open image": "Abrir imagen",
  "Image files": "Archivos de imagen",
  "SpectroStego preset": "Preajuste de SpectroStego",
  "Mode not selected": "Ningún modo seleccionado",
  "Brush drawing": "Dibujo a pincel",
  "Empty text": "Texto vacío",
  "No file": "sin archivo",
  "QR code": "Código QR",
  "kHz": "kHz",
  "B": "B",
  "KB": "KB",
  "MB": "MB",
  "Too dim: blends into the track background": "Demasiado tenue: se funde con el fondo de la pista",
  "Too bright: clearly audible": "Demasiado brillante: claramente audible",
  "Excellent readability": "Legibilidad excelente",
  "MP3 (LAME {bitrate} kbps, Joint Stereo)": "MP3 (LAME {bitrate} kbps, estéreo conjunto)",
  "Simulated cutoff above {hz} Hz": "Simulación de corte por encima de {hz} Hz",
  "Upper-band cutoff simulation": "Simulación de corte de la banda superior",
  "Actual encoding and decoding in memory. The readability estimate below refers to the original mix.": "Codificación y decodificación reales en memoria. La valoración de legibilidad de abajo se refiere a la mezcla original.",
  "Audio is not encoded. A steep upper-band cutoff typical for messengers and voice modes is simulated.": "El audio no se codifica. Se simula un corte pronunciado de la banda superior, típico de mensajería y modos de voz.",
  "Title": "Título",
  "Artist": "Artista",
  "Album": "Álbum",
  "Comment": "Comentario",
  "Genre": "Género",
  "Year": "Año",
  "Track number": "Número de pista",
  "Encoder": "Codificador",
  "Description": "Descripción",
  "Copyright": "Derechos de autor",
  "MP3 128 kbps": "MP3 128 kbps",
  "MP3 64 kbps": "MP3 64 kbps",
  "Cutoff above 16 kHz": "Corte por encima de 16 kHz",
  "Cutoff above 14 kHz": "Corte por encima de 14 kHz",
  "Action": "Acción",
  "Control": "Control",
  "Off": "Desactivado",
  "DSP core is unavailable": "El núcleo DSP no está disponible",
  "Could not load audio: {error}": "No se pudo cargar el audio: {error}",
  "Background audio loading task: {error}": "Tarea en segundo plano de carga de audio: {error}",
  "Could not create carrier: {error}": "No se pudo crear la portadora: {error}",
  "Background drone generation task: {error}": "Tarea en segundo plano del generador de drones: {error}",
  "Could not change sample rate: {error}": "No se pudo cambiar la frecuencia de muestreo: {error}",
  "Background resampling task: {error}": "Tarea en segundo plano de remuestreo: {error}",
  "Background render task: {error}": "Tarea en segundo plano de renderizado: {error}",
  "Background player task: {error}": "Tarea en segundo plano del reproductor: {error}",
  "Export failed: {error}": "La exportación falló: {error}",
  "Background export task: {error}": "Tarea en segundo plano de exportación: {error}",
  "Font scan: {error}": "Exploración de fuentes: {error}",
  "Glyph check: {error}": "Comprobación de glifos: {error}",
  "Clipboard is unavailable: {error}": "El portapapeles no está disponible: {error}",
  "The clipboard contains no image. Copy a PNG/JPG and paste again.": "El portapapeles no contiene ninguna imagen. Copie un PNG/JPG y vuelva a pegar.",
  "Corrupted image data in the clipboard": "Datos de imagen dañados en el portapapeles",
  "Could not create the temporary folder: {error}": "No se pudo crear la carpeta temporal: {error}",
  "Could not save the clipboard image: {error}": "No se pudo guardar la imagen del portapapeles: {error}",
  "Background clipboard task: {error}": "Tarea en segundo plano del portapapeles: {error}",
  "Folder does not exist: {path}": "La carpeta no existe: {path}",
  "File is unavailable: {error}": "El archivo no está disponible: {error}",
  "File is too large for a JSON preset (limit 8 MB)": "El archivo es demasiado grande para un preajuste JSON (límite 8 MB)",
  "Could not read the file: {error}": "No se pudo leer el archivo: {error}",
  "Could not open the help window: {error}": "No se pudo abrir la ventana de ayuda: {error}",
  "Could not update the help window title: {error}": "No se pudo actualizar el título de la ventana de ayuda: {error}",
  "The snapshot file must have a .png extension": "El archivo de instantánea debe tener la extensión .png",
  "Invalid PNG snapshot format": "Formato de instantánea PNG no válido",
  "PNG snapshot exceeds the allowed size": "La instantánea PNG supera el tamaño permitido",
  "PNG decoding error: {error}": "Error de decodificación PNG: {error}",
  "Invalid PNG snapshot data": "Datos de instantánea PNG no válidos",
  "Could not save the PNG snapshot: {error}": "No se pudo guardar la instantánea PNG: {error}",
  "Could not open file {path}": "No se pudo abrir el archivo {path}",
  "File format not recognized: {error}": "Formato de archivo no reconocido: {error}",
  "The file contains no audio track": "El archivo no contiene ninguna pista de audio",
  "Codec not supported: {error}": "Códec no compatible: {error}",
  "Stream read error: {error}": "Error de lectura del flujo: {error}",
  "Could not decode audio: {error}": "No se pudo decodificar el audio: {error}",
  "The file contains no decodable samples": "El archivo no contiene muestras decodificables",
  "Resampler: {error}": "Remuestreador: {error}",
  "Resampling error: {error}": "Error de remuestreo: {error}",
  "Resampling finalization error: {error}": "Error al finalizar el remuestreo: {error}",
  "Empty raster layer": "Capa de ráster vacía",
  "Frequency range is too narrow for FFT synthesis": "El rango de frecuencias es demasiado estrecho para la síntesis FFT",
  "Invalid frequency range": "Rango de frecuencias no válido",
  "Frequency range is too narrow: minimum 50 Hz": "El rango de frecuencias es demasiado estrecho: mínimo 50 Hz",
  "Maximum frequency exceeds the safe limit of {hz} Hz (Nyquist minus 500 Hz)": "La frecuencia máxima supera el límite seguro de {hz} Hz (Nyquist menos 500 Hz)",
  "Upsampling is available only up to 44 100 or 48 000 Hz": "El sobremuestreo solo está disponible hasta 44 100 o 48 000 Hz",
  "Audio is not loaded yet": "El audio aún no está cargado",
  "Load audio or create a drone first": "Cargue audio o cree un drone primero",
  "Layer {layer}: {error}": "Capa {layer}: {error}",
  "Layer {layer}: invalid position or duration": "Capa {layer}: posición o duración no válidas",
  "Layer {layer} starts outside the working range": "La capa {layer} empieza fuera del rango de trabajo",
  "Layer {layer} extends beyond the working range and will be trimmed on export": "La capa {layer} se extiende más allá del rango de trabajo y se recortará al exportar",
  "No audio": "No hay audio",
  "Carrier is not prepared": "La portadora no está preparada",
  "The mix is not ready yet": "La mezcla aún no está lista",
  "The limiter reduced peaks by {reduction} dB: peak before limiting was {peak} dBFS": "El limitador redujo los picos en {reduction} dB: el pico antes de limitar era {peak} dBFS",
  "Layer {layer}: strokes are thinner than the FFT resolution ({hz} Hz). Reduce FFT size, widen the frequency range or increase stroke width.": "Capa {layer}: los trazos son más finos que la resolución FFT ({hz} Hz). Reduzca el FFT, amplíe el rango de frecuencias o aumente el grosor del trazo.",
  "Codec Preview is unavailable: {error}": "Codec Preview no está disponible: {error}",
  "Codec Preview is not ready": "Codec Preview no está listo",
  "Unknown playback mode": "Modo de reproducción desconocido",
  "No audio for export": "No hay audio para exportar",
  "Cannot overwrite the source audio file. Choose another name, for example with the _encoded suffix.": "No se puede sobrescribir el archivo de audio de origen. Elija otro nombre, por ejemplo con el sufijo _encoded.",
  "Failed to prepare one of the layers": "No se pudo preparar una de las capas",
  "Export stopped to avoid data loss: {reason}": "Exportación detenida para no perder datos: {reason}",
  "Only 16 and 24 bits are supported": "Solo se admiten 16 y 24 bits",
  "Could not create WAV file": "No se pudo crear el archivo WAV",
  "WAV 16-bit write error": "Error al escribir WAV de 16 bits",
  "WAV 24-bit write error": "Error al escribir WAV de 24 bits",
  "Could not finalize WAV file": "No se pudo finalizar el archivo WAV",
  "FLAC supports 16 or 24 bits": "FLAC admite 16 o 24 bits",
  "FLAC configuration: {error}": "Configuración FLAC: {error}",
  "FLAC encoding error: {error}": "Error de codificación FLAC: {error}",
  "FLAC serialization error: {error}": "Error de serialización FLAC: {error}",
  "Could not write FLAC file": "No se pudo escribir el archivo FLAC",
  "Unknown export format: {format}": "Formato de exportación desconocido: {format}",
  "Unknown tag: {tag}": "Etiqueta desconocida: {tag}",
  "Tag {tag} is not supported by the metadata library": "La etiqueta {tag} no es compatible con la biblioteca de metadatos",
  "Could not open the file for metadata processing": "No se pudo abrir el archivo para procesar los metadatos",
  "Could not determine the output file type": "No se pudo determinar el tipo del archivo de salida",
  "Could not parse the output file container": "No se pudo analizar el contenedor del archivo de salida",
  "Could not save metadata: {error}": "No se pudieron guardar los metadatos: {error}",
  "Could not open {path}": "No se pudo abrir {path}",
  "Could not determine the format": "No se pudo determinar el formato",
  "Could not read metadata": "No se pudieron leer los metadatos",
  "Could not read {path} for checksum": "No se pudo leer {path} para la suma de comprobación",
  "Bit depth must be 16 or 24 bits": "La profundidad de bits debe ser de 16 o 24 bits",
  "Export sample rate: 44 100 or 48 000 Hz": "Frecuencia de muestreo de exportación: 44 100 o 48 000 Hz",
  "Export format: FLAC or WAV": "Formato de exportación: FLAC o WAV",
  "Export folder does not exist: {path}": "La carpeta de exportación no existe: {path}",
  "No write permission for {path}: {error}": "Sin permiso de escritura en {path}: {error}",
  "Export resampling": "Remuestreo para la exportación",
  "Codec Preview supports 44.1 or 48 kHz only": "Codec Preview solo admite 44,1 o 48 kHz",
  "LAME: could not create the encoder": "LAME: no se pudo crear el codificador",
  "MP3 preset {bitrate} kbps is not supported": "El preajuste MP3 de {bitrate} kbps no es compatible",
  "LAME returned an empty stream": "LAME devolvió un flujo vacío",
  "MP3 decoding after LAME": "Decodificación MP3 después de LAME",
  "Unknown Codec Preview preset: {preset}": "Preajuste de Codec Preview desconocido: {preset}",
  "Could not write {path}": "No se pudo escribir {path}",
  "Could not load the font: the file is damaged or unsupported": "No se pudo cargar la fuente: el archivo está dañado o no es compatible",
  "The built-in font is unavailable": "La fuente integrada no está disponible",
  "Font not found: {path}": "Fuente no encontrada: {path}",
  "The font file is too large": "El archivo de fuente es demasiado grande",
  "No access to the font {path}": "Sin acceso a la fuente {path}",
  "Enter text for the layer": "Introduzca texto para la capa",
  "The selected font lacks glyphs: {glyphs}. Choose another font.": "A la fuente seleccionada le faltan glifos: {glyphs}. Elija otra fuente.",
  "The text is empty: check the font size and glyphs": "El texto está vacío: compruebe el tamaño de fuente y los glifos",
  "The image is empty": "La imagen está vacía",
  "The image is not loaded": "La imagen no está cargada",
  "Image file not found: {path}": "Archivo de imagen no encontrado: {path}",
  "The image file is larger than 80 MB": "El archivo de imagen supera los 80 MB",
  "Could not read the image: {path}": "No se pudo leer la imagen: {path}",
  "Could not decode the image. PNG, JPG and WEBP are supported.": "No se pudo decodificar la imagen. Se admiten PNG, JPG y WEBP.",
  "After processing, the image is completely black": "Tras el procesado, la imagen queda completamente negra",
  "Enter text or a link for the QR code": "Introduzca texto o un enlace para el código QR",
  "Data is too long for a QR code (about 1800 bytes maximum)": "Los datos son demasiado largos para un código QR (máximo unos 1800 bytes)",
  "The QR code does not fit an allowed version: {error}": "El código QR no cabe en una versión permitida: {error}",
  "Enter text for Morse code": "Introduzca texto para el código Morse",
  "Character «{char}» is not supported by Morse code": "El carácter «{char}» no es compatible con el código Morse",
  "The brush mask is damaged: decoding error": "La máscara del pincel está dañada: error de decodificación",
  "The brush mask is damaged: {bytes} bytes expected": "La máscara del pincel está dañada: se esperaban {bytes} bytes",
  "The layer mode is not selected": "No se ha seleccionado el modo de capa",
  "SpectroStego · spectral steganography": "SpectroStego · esteganografía espectral",
} satisfies Record<UiKey, string>;

export const help: HelpDictionary = {
  "start": {
    "title": "Inicio rápido",
    "blocks": [
      {
        "kind": "p",
        "text": "Flujo básico: preparar una portadora, añadir contenido a las capas y exportar el resultado. También se puede guardar la vista actual del espectrograma como una instantánea PNG."
      },
      {
        "kind": "steps",
        "items": [
          {
            "title": "Cargue una portadora.",
            "text": "Pulse Abrir audio, arrastre un archivo a la ventana o cree un drone de subgraves. Formatos de entrada: FLAC, WAV, MP3, M4A y OGG. El archivo de origen en disco nunca se modifica."
          },
          {
            "title": "Elija el contenido de la capa.",
            "text": "En el inspector abra Contenido y seleccione Texto, Imagen, QR, Morse o Pincel. El contenido de pincel se dibuja directamente sobre el lienzo. Pulse de nuevo el botón activo del modo para deseleccionarlo."
          },
          {
            "title": "Ajuste colocación y nivel.",
            "text": "Establezca la frecuencia mínima y máxima, el inicio y la duración. Vigile el indicador de legibilidad y ajuste Payload Gain, Carrier Gain y Stereo Width si es necesario."
          },
          {
            "title": "Exporte o tome una instantánea.",
            "text": "Pulse Exportar o Ctrl+E para escribir FLAC o WAV con la profundidad de bits y la frecuencia elegidas. Instantánea PNG guarda una imagen limpia del espectrograma actual con rejilla y ejes."
          }
        ]
      },
      {
        "kind": "p",
        "note": true,
        "text": "La sesión se guarda automáticamente en este ordenador. Deshacer y rehacer funcionan con Ctrl+Z y Ctrl+Y. Los preajustes se guardan y cargan desde la parte inferior del inspector."
      },
      {
        "kind": "p",
        "note": true,
        "text": "El idioma de la interfaz se cambia con RU | EN | DE | ES en la barra superior. La ventana de ayuda abierta sigue de inmediato el idioma seleccionado."
      },
      {
        "kind": "p",
        "note": true,
        "text": "Si todas las capas están vacías o desactivadas, la exportación sigue disponible: la salida es la portadora procesada sin señal incrustada."
      }
    ]
  },
  "carrier": {
    "title": "Portadora y filtros",
    "blocks": [
      {
        "kind": "h2",
        "text": "Importar audio"
      },
      {
        "kind": "ul",
        "items": [
          "Formatos de entrada: FLAC, WAV, MP3, M4A y OGG. La decodificación usa Symphonia integrado; no se necesitan herramientas de audio externas.",
          "Abra audio con el botón de la barra superior, arrastrando un archivo a la ventana o con Ctrl+O. Las fuentes mono se copian a los canales izquierdo y derecho.",
          "La exportación admite 44,1 y 48 kHz. Para fuentes por debajo de 44,1 kHz, un aviso ofrece sobremuestrear a 44,1 kHz. Amplía la rejilla segura de capas, pero no restaura las frecuencias altas perdidas.",
          "Si la parte superior del espectro de origen ya está cortada (por ejemplo, en un MP3 antiguo), se muestra un aviso aparte. Las frecuencias perdidas no se reconstruyen.",
          "Las pistas de más de 5 minutos se pueden recortar a los primeros 300 segundos desde el aviso. El archivo de origen no se modifica."
        ]
      },
      {
        "kind": "h2",
        "text": "Filtros"
      },
      {
        "kind": "ul",
        "items": [
          "**Low-Pass:** se activa con el interruptor Low-Pass. Frecuencia de corte 300–2500 Hz en pasos de 10 Hz; pendientes de 12, 24, 36 o 48 dB/oct. Se aplica a la portadora antes de mezclar.",
          "**Spectral Carve:** recorta la banda solo dentro de los rectángulos de las capas activas, con unos 42 dB de atenuación y bordes de 15 ms. El resto de la portadora no se toca. Mover o redimensionar un marco recalcula el corte.",
          "**Recorte:** Inicio de pista y Fin de pista definen el rango de trabajo. Solo se exporta esa parte.",
          "**Fade In y Fade Out:** hasta 2 segundos (y no más de la mitad del rango de trabajo), en pasos de 0,01 s. Se aplican a la mezcla final y a Bypass."
        ]
      },
      {
        "kind": "h2",
        "text": "Drone de subgraves"
      },
      {
        "kind": "ul",
        "items": [
          "Crea una portadora estéreo a partir de un tono fundamental y armónicos hasta 4× su frecuencia, con modulación lenta y bordes suaves de 0,75 s.",
          "Parámetros: frecuencia de muestreo 44,1 o 48 kHz; frecuencia base 40–110 Hz; duración 5–120 s; modulación y saturación 0–100 %.",
          "Abra el generador con Crear drone en Portadora: filtros y fundidos. Crear una nueva portadora sustituye el proyecto actual."
        ]
      }
    ]
  },
  "layers": {
    "title": "Modos de incrustación",
    "blocks": [
      {
        "kind": "h2",
        "text": "Reglas generales"
      },
      {
        "kind": "ul",
        "items": [
          "El número de capas no está limitado. Seleccione una con una pestaña del inspector o haciendo clic en su marco del espectrograma. El botón más añade una capa, el botón duplicar copia la capa activa con todos sus ajustes y desplaza la copia 0,5 s más tarde, o justo después del original cuando no hay espacio en la pista. El botón papelera elimina la capa activa; la última capa no se puede eliminar.",
          "La tira de pestañas de capas se desplaza horizontalmente. Arrástrela con el botón izquierdo del ratón o use la rueda del ratón sobre ella; un clic sin movimiento selecciona una pestaña, mientras que un movimiento de más de unos pocos píxeles desplaza la tira. La pestaña activa se lleva automáticamente a la zona visible y los botones de añadir, duplicar y eliminar permanecen fijos a la derecha.",
          "Colocación define la frecuencia mínima y máxima, el inicio y la duración. El marco se puede arrastrar, redimensionar con sus ocho tiradores o mover con campos numéricos.",
          "Proporciones automáticas ajusta la duración de la capa a las proporciones del dibujo en la escala lineal de frecuencias.",
          "Al pulsar de nuevo el botón activo del modo se selecciona None: el marco y la señal desaparecen, pero la capa permanece en el proyecto. Elegir cualquier modo la recupera.",
          "El interruptor La capa se incluye en la mezcla silencia la capa. Una capa silenciada no se incrusta, no se exporta y no se muestra. Las pestañas silenciadas llevan la marca Mute.",
          "**Solo** reproduce solo las señales de las capas; **Bypass** solo la portadora procesada. Con Bypass activo, la exportación escribe la portadora limpia sin capas.",
          "**Flip H** invierte la capa en el tiempo; **Flip V** invierte las frecuencias. Ninguno cambia el texto guardado ni la máscara de pincel.",
          "Las capas vacías (texto, QR o Morse vacíos, máscara de pincel vacía) se omiten y no añaden señal."
        ]
      },
      {
        "kind": "h2",
        "text": "Texto"
      },
      {
        "kind": "ul",
        "items": [
          "El campo Texto admite varias líneas. Cada salto de línea crea una nueva línea de señal. Las fuentes integradas admiten latín básico y extendido, además de cirílico.",
          "Fuentes: integradas Russo One, Play Bold y Play, además de las fuentes del sistema instaladas. La lista de fuentes marca latín básico, latín extendido (diacríticos alemanes y españoles), cirílico y sus combinaciones. Compruebe los glifos que falten en el inspector antes de exportar.",
          "Tamaño de fuente 36–220 px; interletraje -4 a 24 px; altura de línea 0,85–1,6; contorno 0–6 px."
        ]
      },
      {
        "kind": "h2",
        "text": "Imagen"
      },
      {
        "kind": "ul",
        "items": [
          "Formatos PNG, JPG y WEBP; cargue con Elegir archivo o pegue con Ctrl+V. Si la capa activa no es una imagen, se crea una nueva; el número de capas no está limitado.",
          "Las imágenes se convierten a escala de grises. Los píxeles claros producen señal y los oscuros silencio. Se pueden ajustar invertir, brillo, contraste y gamma.",
          "Una imagen que queda completamente negra tras el procesado se trata como vacía."
        ]
      },
      {
        "kind": "h2",
        "text": "Código QR"
      },
      {
        "kind": "ul",
        "items": [
          "El campo QR admite hasta 1800 bytes de texto UTF-8, incluido cirílico. El nivel de corrección de errores es M.",
          "Los módulos claros y la zona de silencio producen señal; los módulos oscuros, silencio. Use Proporciones automáticas para módulos cuadrados."
        ]
      },
      {
        "kind": "h2",
        "text": "Morse"
      },
      {
        "kind": "ul",
        "items": [
          "Admite letras cirílicas y latinas, dígitos y puntuación habitual. Los puntos son trazos cortos y las rayas, largos; los espacios separan palabras.",
          "Los caracteres no admitidos detienen la síntesis de esa capa y aparecen en el aviso de la capa."
        ]
      },
      {
        "kind": "h2",
        "text": "Pincel"
      },
      {
        "kind": "ul",
        "items": [
          "Dibuje dentro del marco de la capa activa. Pincel añade señal; Borrador la elimina.",
          "Formas de la herramienta: Mano alzada (Shift dibuja una línea recta), Rectángulo y Elipse (arrastre de esquina a esquina; Shift limita a cuadrado o círculo).",
          "Tamaño del pincel 2–72 px, dureza del borde 0–100 %, intensidad del trazo 10–100 %. La máscara se guarda a 640×180 y se sintetiza con la misma cadena ISTFT.",
          "Cada trazo es un paso de Undo/Redo. Borrar dibujo elimina toda la máscara como un paso.",
          "El marco se puede mover con su etiqueta, los tiradores, los campos numéricos o Ctrl + arrastrar dentro del marco. El dibujo se conserva.",
          "El contorno del pincel muestra su diámetro en píxeles de pantalla. El contorno del borrador es discontinuo."
        ]
      }
    ]
  },
  "sound": {
    "title": "Sonido y legibilidad",
    "blocks": [
      {
        "kind": "h2",
        "text": "Rango de frecuencias"
      },
      {
        "kind": "ul",
        "items": [
          "Cada capa ocupa una banda desde la frecuencia mínima hasta la máxima. El rango de 5–16 kHz suele ser una buena banda de sigilo: se ve bien en el espectrograma y se nota menos al oído.",
          "Las frecuencias bajas de 20–500 Hz suenan como retumbo. La banda de 1–4 kHz se percibe como un chillido y es la más molesta. Ambas zonas están marcadas con color junto a la escala de frecuencias.",
          "La frecuencia mínima es de al menos 20 Hz y el ancho de banda de al menos 50 Hz. El máximo está limitado a la mitad de la frecuencia de muestreo menos 500 Hz: 21 550 Hz a 44,1 kHz y 23 500 Hz a 48 kHz. Los marcos no pueden salir de este rango.",
          "Para fuentes por debajo de 44,1 kHz, la parte superior del rango es menor. El sobremuestreo amplía la rejilla, pero no restaura las frecuencias perdidas."
        ]
      },
      {
        "kind": "h2",
        "text": "Volumen y estéreo"
      },
      {
        "kind": "ul",
        "items": [
          "**Carrier Gain** -24…+12 dB: nivel de la portadora tras filtros, recorte y fundidos, antes de mezclar. Se aplica a Mix y Bypass, no a Solo.",
          "**Payload Gain** -48…0 dB: nivel de todas las capas. Los valores alrededor de -22…-15 dB suelen ser visibles pero apenas audibles.",
          "**Stereo Width** 0–100 %. Con 0 % el dibujo está centrado e igual en L y R. Con 100 %, la mitad izquierda va a L y la derecha a R; en mono se oyen ambas mitades.",
          "Los bordes de las capas reciben un microfundido de 12 ms. La síntesis ISTFT usa ventana de 2048, salto 512, ventana Hann y fase aleatoria por trama. El tamaño FFT y la ventana de Ajustes avanzados solo afectan a la visualización.",
          "Un limitador suave mantiene los picos por debajo de 0 dBFS, con un techo objetivo alrededor de -1 dBFS. La exportación también mide el pico real con sobremuestreo 4×."
        ]
      },
      {
        "kind": "h2",
        "text": "Indicador de legibilidad"
      },
      {
        "kind": "ul",
        "items": [
          "La insignia sobre el lienzo muestra el SNR y el RMS de la carga de la capa activa. El SNR compara la potencia de la capa con la de la portadora en la misma banda y ventana temporal de la capa.",
          "**Rojo (tenue):** SNR por debajo de 6 dB; la capa se funde con el fondo de la pista. Suba Payload Gain o baje Carrier Gain.",
          "**Amarillo (brillante):** SNR por encima de 26 dB y RMS de carga por encima de -24 dBFS; la capa se oirá claramente. Baje Payload Gain si importa el sigilo.",
          "**Verde (bueno):** el caso equilibrado. La insignia se recalcula tras cada renderizado y se refiere a la mezcla original incluso con Codec Preview activo.",
          "Las capas vacías, silenciadas o desactivadas no tienen indicador."
        ]
      }
    ]
  },
  "view": {
    "title": "Espectrograma y reproductor",
    "blocks": [
      {
        "kind": "h2",
        "text": "Visualización"
      },
      {
        "kind": "ul",
        "items": [
          "**Escala de frecuencias:** lineal o logarítmica. La logarítmica estira las frecuencias bajas y comprime las altas, como en Spek y Sonic Visualiser.",
          "**Compensación logarítmica** en Ajustes avanzados estira previamente el dibujo de la capa activa según el eje logarítmico. En la vista previa lineal el dibujo se ve distorsionado a propósito.",
          "**Tamaño FFT** 1024–8192; ventanas mayores mejoran la resolución en frecuencia pero empeoran la temporal. **Ventana:** Hann da una imagen uniforme; Blackman suprime más los lóbulos laterales pero difumina los trazos finos.",
          "**Paletas:** Magma, Inferno, Viridis, Grayscale y Audacity Classic. **Límite inferior y superior** solo cambian el rango de dB visible.",
          "**Zonas de color** junto a la escala marcan graves (20–500 Hz), chillido (1–4 kHz) y sigilo (5–16 kHz).",
          "**Antes / Después** compara la portadora recortada original a la izquierda con la mezcla actual a la derecha; arrastre el divisor para moverlo."
        ]
      },
      {
        "kind": "h2",
        "text": "Zoom y desplazamiento"
      },
      {
        "kind": "ul",
        "items": [
          "La rueda del ratón sobre el lienzo amplía el tiempo alrededor del cursor, también con Shift pulsado. Ctrl, Alt o ⌘ con la rueda amplían las frecuencias.",
          "Al ampliar el tiempo aparece una barra de desplazamiento horizontal bajo la escala temporal; al ampliar las frecuencias aparece una vertical a la derecha. Arrastre el pulsador o haga clic en la pista.",
          "El grupo de zoom s controla el tiempo y el grupo Hz las frecuencias. El botón Fit restablece ambos.",
          "←/→ desplazan el tiempo y ↑/↓ las frecuencias en una vista ampliada. Shift mueve más rápido.",
          "Desplace con Space + botón izquierdo, botón central o derecho, o Alt + botón izquierdo. Desplazar no mueve las capas.",
          "Doble clic en un punto vacío restablece ambos zooms. Hacer doble clic en una capa o en la línea divisoria no lo restablece."
        ]
      },
      {
        "kind": "h2",
        "text": "Codec Preview"
      },
      {
        "kind": "ul",
        "items": [
          "Ábralo en Ajustes avanzados → Vista previa tras la compresión. No se escribe ningún archivo.",
          "MP3 128 y 64 kbps usan codificación y decodificación LAME reales en memoria. Los cortes por encima de 16 y 14 kHz simulan la eliminación de la banda superior sin codificar.",
          "El gráfico y el reproductor muestran el escenario elegido y el preajuste se puede cambiar en vivo. La legibilidad sigue refiriéndose a la mezcla original.",
          "Volver a la mezcla sale de Codec Preview. La exportación usa siempre la mezcla del proyecto, no la vista previa."
        ]
      },
      {
        "kind": "h2",
        "text": "Instantánea PNG"
      },
      {
        "kind": "ul",
        "items": [
          "El botón Instantánea PNG de la barra superior guarda el espectrograma renderizado como un PNG limpio con rejillas de frecuencia y tiempo y etiquetas de ejes, sin marcos de capas, cursor ni otras superposiciones de la interfaz. Si Antes/Después está activo, se incluyen la línea divisoria y sus etiquetas.",
          "El nombre sugerido es <track>_spectrogram.png, donde el nombre base procede de la portadora actual. El PNG se renderiza al doble de resolución del lienzo."
        ]
      },
      {
        "kind": "h2",
        "text": "Reproductor"
      },
      {
        "kind": "ul",
        "items": [
          "Barra superior: Play/Pause, Stop, código de tiempo, Loop, Solo y Bypass. Haga clic en la regla de tiempo o en un punto vacío del lienzo para saltar.",
          "Loop repite el rango de trabajo. Solo reproduce solo las señales de las capas; Bypass solo la portadora procesada. Cambiar de modo no modifica el proyecto."
        ]
      }
    ]
  },
  "export": {
    "title": "Exportación y privacidad",
    "blocks": [
      {
        "kind": "h2",
        "text": "Archivo"
      },
      {
        "kind": "ul",
        "items": [
          "Abra Exportar con el botón de la barra superior o Ctrl+E. Formatos: FLAC (sin pérdidas) o WAV PCM; 16 o 24 bits; 44,1 o 48 kHz.",
          "La conversión de frecuencia de muestreo usa remuestreo rubato; la de profundidad de bits cambia la precisión de las muestras.",
          "El nombre sugerido usa el sufijo _encoded y la extensión elegida. El núcleo impide sobrescribir el archivo de origen.",
          "Tras exportar, un resumen muestra formato, frecuencia de muestreo, profundidad, tamaño, pico y estado de los metadatos. También se calculan el SHA-256 del archivo y el pico real."
        ]
      },
      {
        "kind": "h2",
        "text": "Metadatos"
      },
      {
        "kind": "ul",
        "items": [
          "Eliminar todos los metadatos está activado por defecto. Quita las etiquetas de origen, la carátula, el codificador y los bloques de servicio.",
          "Etiquetas de usuario: TITLE, ARTIST, ALBUM, COMMENT, GENRE, DATE, TRACKNUMBER, ENCODER, DESCRIPTION, COPYRIGHT. Las etiquetas con clave o valor vacíos no se escriben.",
          "Con la limpieza activada, las etiquetas de usuario se escriben después, por lo que no quedan las originales. Con la limpieza desactivada, se conservan las etiquetas de texto del origen y las claves coincidentes se sobrescriben.",
          "El archivo de origen nunca se modifica; todas las operaciones trabajan sobre una copia."
        ]
      },
      {
        "kind": "h2",
        "text": "Portadora limpia"
      },
      {
        "kind": "ul",
        "items": [
          "Si todas las capas están desactivadas o silenciadas, la exportación escribe la portadora procesada sin señal incrustada; el diálogo de exportación muestra un aviso.",
          "Con Bypass activo solo se exporta la portadora procesada, aunque haya capas activas. Desactive Bypass antes de exportar una mezcla.",
          "La portadora procesada incluye recorte, fundidos, Low-Pass, Spectral Carve, Carrier Gain y el limitador suave. Las capas y Payload Gain no se incluyen."
        ]
      },
      {
        "kind": "h2",
        "text": "Sesión, preajustes y privacidad"
      },
      {
        "kind": "ul",
        "items": [
          "Los ajustes del proyecto, las capas, la visualización, la última fuente y el idioma de la interfaz se guardan en la sesión local y se restauran en el siguiente inicio.",
          "Guardar preajuste y Cargar preajuste almacenan proyecto, visualización y ajustes del drone como JSON. Un preajuste guarda la ruta de la imagen, no la imagen.",
          "El audio, las imágenes, las etiquetas y los preajustes locales se procesan solo en este ordenador. La aplicación no los sube."
        ]
      }
    ]
  },
  "keys": {
    "title": "Atajos y controles",
    "blocks": [
      {
        "kind": "p",
        "text": "⌘ significa Command en macOS. Los atajos se aplican cuando la ventana principal tiene el foco y este no está en un campo de texto."
      },
      {
        "kind": "keys",
        "rows": [
          {
            "action": "Reproducir / Pausar",
            "keys": "Space (pulsación breve)"
          },
          {
            "action": "Desplazar tiempo y frecuencia",
            "keys": "Space + arrastrar con el botón izquierdo"
          },
          {
            "action": "Desplazar",
            "keys": "Botón central o derecho del ratón; Alt + botón izquierdo"
          },
          {
            "action": "Zoom de tiempo",
            "keys": "Rueda del ratón o Shift + rueda del ratón sobre el lienzo"
          },
          {
            "action": "Zoom de frecuencia",
            "keys": "Ctrl, Alt o ⌘ + rueda del ratón sobre el lienzo"
          },
          {
            "action": "Desplazar tiempo",
            "keys": "←/→ con zoom de tiempo"
          },
          {
            "action": "Desplazar frecuencia",
            "keys": "↑/↓ con zoom de frecuencia"
          },
          {
            "action": "Desplazamiento rápido",
            "keys": "Shift + flechas"
          },
          {
            "action": "Arrastre preciso",
            "keys": "Shift + marco de capa, deslizadores, campos numéricos"
          },
          {
            "action": "Desplazar pestañas de capas",
            "keys": "Arrastrar la tira de pestañas horizontalmente o usar la rueda del ratón sobre ella"
          },
          {
            "action": "Línea recta con el pincel",
            "keys": "Shift al hacer clic o arrastrar en Mano alzada"
          },
          {
            "action": "Cuadrado / círculo",
            "keys": "Shift al arrastrar Rectángulo o Elipse"
          },
          {
            "action": "Mover marco de pincel",
            "keys": "Ctrl + arrastrar dentro del marco; también etiqueta, tiradores, campos numéricos"
          },
          {
            "action": "Desplazar vista ampliada",
            "keys": "Arrastrar el pulsador; hacer clic en la pista; flechas, Home y End con foco"
          },
          {
            "action": "Restablecer zoom",
            "keys": "Doble clic en un punto vacío del lienzo; botón Fit"
          },
          {
            "action": "Restablecer deslizador",
            "keys": "Doble clic en el deslizador"
          },
          {
            "action": "Ajuste fino",
            "keys": "Rueda del ratón sobre un campo numérico; Shift da un paso de 0,1×"
          },
          {
            "action": "Deshacer / Rehacer",
            "keys": "Ctrl+Z; Ctrl+Y o Ctrl+Shift+Z"
          },
          {
            "action": "Exportar",
            "keys": "Ctrl+E"
          },
          {
            "action": "Abrir audio",
            "keys": "Ctrl+O"
          },
          {
            "action": "Pegar imagen",
            "keys": "Ctrl+V"
          },
          {
            "action": "Ayuda",
            "keys": "F1 o el botón Ayuda"
          },
          {
            "action": "Cerrar diálogo",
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
        "text": "Notas"
      },
      {
        "kind": "ul",
        "items": [
          "Undo/Redo guarda hasta 100 pasos. Los cambios continuos de un deslizador se agrupan en un paso; cada trazo de pincel es un paso aparte.",
          "Shift reduce diez veces la velocidad de arrastre de los marcos. Con Shift, los deslizadores usan 0,1× del paso normal.",
          "Space no se captura en campos de texto, listas ni con un diálogo abierto. Si el foco está en otro lugar, haga primero clic en el lienzo.",
          "Las barras de desplazamiento solo aparecen en una vista ampliada. El pulsador horizontal cambia el intervalo de tiempo visible; el vertical, la banda de frecuencias visible.",
          "Cambiar el idioma actualiza la ventana principal, los diálogos, los avisos y una ventana de ayuda abierta sin reiniciar."
        ]
      }
    ]
  }
};
