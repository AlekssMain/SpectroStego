[English](README.md) | [Русский](README.ru.md) | [Deutsch](README.de.md) | **Español**

# SpectroStego

SpectroStego es una aplicación de escritorio local para esteganografía espectral. Escribe texto, imágenes, códigos QR, código Morse y dibujos a pincel en bandas de frecuencia seleccionadas de una pista de audio y exporta el resultado como FLAC o WAV. El audio, las imágenes y los metadatos se procesan en el equipo local; el flujo de trabajo principal no utiliza conexión de red.

La interfaz está construida con React, TypeScript y Tailwind CSS. La decodificación de audio, la rasterización, la síntesis espectral, la mezcla, la generación de instantáneas y la exportación de archivos están implementadas en Rust. La capa de escritorio es Tauri v2.

![Ventana principal de SpectroStego](shots/final/studio-main.png)

## Características

- **Portadoras de audio:** entrada de FLAC, WAV, MP3, M4A y OGG mediante Symphonia; arrastrar y soltar; diálogos nativos; duplicación de mono a estéreo; sobremuestreo opcional a 44,1 kHz.
- **Procesamiento de la portadora:** recorte, Fade In / Fade Out, Low-Pass con pendientes de 12/24/36/48 dB por octava, Spectral Carve, Carrier Gain, limitación suave y generador de drones de subgraves.
- **Capas:** sin límite fijo de capas. Posicionamiento independiente de cada capa en frecuencia y tiempo, Mute, Solo/Bypass, Flip H/V y proporciones automáticas. El botón Duplicar copia la capa activa con todos sus ajustes, incluida su máscara de pincel, y desplaza la copia 0,5 segundos o la coloca justo después del original cuando no hay sitio en la pista.
- **Pestañas de capas:** arrastre la tira de pestañas para desplazarla horizontalmente, use la rueda del ratón sobre ella o haga clic en una pestaña para seleccionar la capa. La pestaña activa se desplaza automáticamente a la zona visible. Añadir, duplicar y eliminar permanecen fijados a la derecha.
- **Caché DSP:** los búferes sintetizados de las capas se almacenan en caché y se reutilizan cuando solo cambian la posición, la ganancia u otros ajustes de la mezcla. La caché conserva siempre las capas necesarias para el render actual.
- **Tipos de contenido:** texto multilínea, imágenes PNG/JPG/WEBP, códigos QR con nivel de corrección de errores M, código Morse y una máscara de pincel de 640×180.
- **Pincel:** pincel y borrador, mano alzada, rectángulo y elipse; Shift restringe líneas y formas; tamaño, dureza del borde e intensidad del trazo ajustables.
- **Fuentes:** Russo One, Play Bold y Play integradas, además de fuentes TTF/OTF instaladas. La lista de fuentes indica compatibilidad con latín básico, latín extendido (diacríticos alemanes y españoles), cirílico y sus combinaciones.
- **Espectrograma:** renderizado WebGL2, cinco paletas, escalas de frecuencia lineal y logarítmica, tamaño y ventana FFT seleccionables, un divisor Antes / Después y un indicador de legibilidad con SNR y RMS del payload.
- **Navegación:** zoom con la rueda, barras de desplazamiento, desplazamiento con teclado, paneo y Fit. Shift+rueda usa los deltas horizontales. Las teclas rápidas de zoom de WebView2 permanecen desactivadas; Windows suprime la pulsación aislada de Alt para que el bucle de menú nativo no robe el foco, y Ctrl/Command + rueda restaura el foco con un redibujado síncrono si es necesario.
- **Instantánea PNG:** guarda el espectrograma renderizado con rejillas de frecuencia y tiempo y etiquetas de ejes al doble de la resolución del lienzo, sin marcos de capas, tiradores de selección, cursor ni otras superposiciones interactivas. Si Antes / Después está activo, se incluyen el divisor y las etiquetas.
- **Exportación:** FLAC o WAV, 16 o 24 bits, 44,1 o 48 kHz, remuestreo rubato, limitación suave, eliminación de metadatos y etiquetas de usuario. El archivo de origen está protegido contra sobrescritura.
- **Idiomas de la interfaz:** ruso, inglés, alemán y español. El cambio de idioma actualiza la ventana principal y una ventana de Ayuda abierta. La elección se guarda en la sesión local.
- **Estado local:** autoguardado y restauración de sesión, preajustes JSON, deshacer/rehacer y una ventana de Ayuda nativa.

Encontrará más detalles en la Ayuda integrada (F1) y en [DESIGN.md](DESIGN.md).

## Capturas de pantalla

| | |
| --- | --- |
| ![Dibujo a pincel en el espectrograma](shots/final/brush-drawing.png) | ![Vista ampliada con barras de desplazamiento](shots/final/zoom-scrollbars.png) |
| ![Ventana de ayuda](shots/final/help-window.png) | ![Estado vacío](shots/final/empty-state.png) |

## Formatos compatibles

| Datos | Formatos |
| --- | --- |
| Audio de entrada | FLAC, WAV, MP3, M4A, OGG |
| Exportación de audio | FLAC (16 o 24 bits), WAV PCM (16 o 24 bits), 44,1 o 48 kHz |
| Imagen de contenido | PNG, JPG/JPEG, WEBP; imágenes del portapapeles |
| Fuentes | Fuentes TTF integradas y fuentes TTF/OTF instaladas |
| Instantánea PNG | PNG, doble resolución del lienzo |
| Preajustes y sesiones | Preajustes JSON, almacenamiento local de sesiones |

La aplicación no invoca FFmpeg ni ninguna otra utilidad de audio externa.

## Descarga e instalación

Las compilaciones de lanzamiento se publican en la página [GitHub Releases](https://github.com/AlekssMain/SpectroStego/releases) del repositorio.

### Windows

La página de lanzamientos proporciona un ejecutable portátil x64. Descárguelo y ejecútelo directamente; no se necesita instalador.

Requisitos:

- Windows 10 u 11 x64.
- Microsoft Edge WebView2 Runtime. Windows 11 lo incluye; en una instalación limpia de Windows 10, instale Evergreen WebView2 Runtime si falta.
- No se requiere FFmpeg, paquetes de códecs ni otras herramientas multimedia externas.

### Linux

Utilice el paquete o el AppImage adjunto a la página de lanzamientos para la distribución disponible. El flujo de trabajo de lanzamiento compila en Ubuntu 22.04. Los paquetes de distribución instalan sus dependencias de ejecución mediante el gestor de paquetes.

Para ejecutar un AppImage descargado:

```bash
chmod +x SpectroStego_*.AppImage
./SpectroStego_*.AppImage
```

Las compilaciones de Linux usan WebKitGTK 4.1 y GTK 3. Las bibliotecas de ejecución se suelen instalar con el paquete de distribución.

### macOS

En este lanzamiento no se proporcionan artefactos precompilados para macOS. Use las instrucciones de compilación desde el código fuente que aparecen abajo para generar `.app` y `.dmg`. Las compilaciones no están firmadas ni notarizadas; macOS puede pedir abrir la aplicación desde el menú contextual la primera vez.

## Compilación desde el código fuente

Requisitos comunes a todas las plataformas:

- Rust stable con Cargo. Instálelo desde [rustup.rs](https://rustup.rs/).
- Node.js 20 o posterior con npm.
- Dependencias Rust de Tauri v2, instaladas mediante `npm ci` o `npm install`.

El proyecto usa `package-lock.json`; `npm ci` es el comando de instalación reproducible. `npm install` también funciona.

Para desarrollo:

```bash
npm install
npm run tauri dev
```

### Windows

Instale:

- Rust stable con la herramienta `stable-x86_64-pc-windows-msvc`.
- Node.js 20 o posterior.
- Visual Studio 2022 Build Tools con la carga de trabajo **Desktop development with C++** y un Windows SDK.
- Microsoft Edge WebView2 Runtime.

Compilar y empaquetar:

```powershell
npm install
npm run tauri build
```

La compilación escribe el ejecutable y los instaladores en `src-tauri/target/release/`. El ejecutable portátil es `src-tauri/target/release/spectrostego.exe`.

Para una compilación portátil local sin instaladores, con el protocolo personalizado de Tauri activado y las marcas `--remap-path-prefix` derivadas de la máquina de compilación local:

```powershell
npm install
npm run release:build
```

`release:build` es un asistente de PowerShell para Windows. Ejecuta la compilación de producción del frontend, actualiza la fecha de modificación de `src-tauri/src/lib.rs` en el árbol de trabajo para que el crate de la aplicación vuelva a incrustar el frontend y compila con la característica `custom-protocol`. El ejecutable resultante es `src-tauri/target/release/spectrostego.exe`.

### Linux

Instale los paquetes del sistema de Tauri v2. Debian y Ubuntu:

```bash
sudo apt update
sudo apt install -y \
  build-essential curl wget file \
  libwebkit2gtk-4.1-dev libasound2-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev libxdo-dev \
  patchelf xdg-utils
```

Para Fedora, Arch y otras distribuciones, instale los equivalentes de los paquetes de desarrollo de WebKit2GTK 4.1, GTK 3, ALSA, OpenSSL, librsvg, libxdo y AppIndicator. El empaquetador de AppImage requiere `patchelf`.

Compilar y empaquetar:

```bash
npm install
npm run tauri build
```

Los resultados se escriben en `src-tauri/target/release/bundle/` como paquetes deb, rpm y AppImage cuando el host los admite. El ejecutable sin empaquetar es `src-tauri/target/release/spectrostego`.

### macOS

Instale:

- Xcode Command Line Tools: `xcode-select --install`.
- Rust stable desde rustup.
- Node.js 20 o posterior.

Compilar y empaquetar:

```bash
npm install
npm run tauri build
```

Resultados:

- `src-tauri/target/release/bundle/macos/SpectroStego.app`
- `src-tauri/target/release/bundle/dmg/`

La compilación predeterminada apunta a la arquitectura del host. Para compilar la otra arquitectura de macOS, instale su objetivo de Rust y páselo a Tauri, por ejemplo:

```bash
rustup target add x86_64-apple-darwin
npm run tauri build -- --target x86_64-apple-darwin
```

Use `aarch64-apple-darwin` para Apple Silicon.

Las compilaciones locales de macOS no están firmadas. Gatekeeper puede bloquearlas hasta que la aplicación esté firmada y notarizada.

## Atajos de teclado

| Acción | Control |
| --- | --- |
| Zoom temporal | Rueda del ratón o Shift+rueda sobre el espectrograma |
| Zoom de frecuencia | Ctrl, Alt o Command + rueda sobre el espectrograma |
| Desplazamiento | Space + arrastrar con el botón izquierdo; arrastrar con el botón central o derecho; Alt + arrastrar con el botón izquierdo |
| Desplazamiento de pestañas de capas | Arrastre la tira de pestañas con el botón izquierdo; rueda del ratón sobre las pestañas |
| Reproducir o pausar | Pulsación breve de Space cuando el foco no está en un campo de texto |
| Solo / Bypass | `S` / `M` |
| Deshacer / rehacer | `Ctrl+Z` / `Ctrl+Y` o `Ctrl+Shift+Z` |
| Abrir audio | `Ctrl+O` |
| Exportar | `Ctrl+E` |
| Pegar imagen | `Ctrl+V` |
| Ayuda | `F1` o el botón Ayuda |
| Arrastre preciso | Shift al arrastrar una capa, un deslizador o un campo numérico |

La tabla completa de atajos, los modificadores del pincel y los rangos de parámetros están en la Ayuda integrada.

## Pruebas y comprobaciones

```bash
npm run build
npm run test:core
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets
```

`npm run test:core` ejecuta las pruebas de Rust de DSP, exportación, metadatos, guardado de instantáneas PNG y motor. El asistente de compilación de lanzamiento para Windows está disponible como `npm run release:build`.

## Automatización de lanzamientos

El flujo de trabajo [.github/workflows/release.yml](.github/workflows/release.yml) se ejecuta con una etiqueta `v*`. Compila la aplicación en una matriz para Windows x64 y Ubuntu 22.04, ejecuta las pruebas principales y usa `tauri-apps/tauri-action@v0` para adjuntar los resultados a un lanzamiento de GitHub. El trabajo de Windows compila el ejecutable portátil sin empaquetar; el de Linux compila los paquetes estándar de Tauri.

El flujo de trabajo deriva marcas `--remap-path-prefix` para el espacio de trabajo, el directorio personal, Cargo home, rustup home y el directorio temporal mediante [scripts/set-remap-env.mjs](scripts/set-remap-env.mjs) antes de compilar. Las marcas se aplican a través del entorno de compilación de Cargo para que los resultados no incorporen rutas específicas de la máquina. El script de compilación de lanzamiento para Windows aplica la misma asignación mediante la variable codificada de Cargo `CARGO_ENCODED_RUSTFLAGS`.

## Estructura del proyecto

```text
SpectroStego/
  src/                    interfaz React + TypeScript, diccionarios y renderizador de Ayuda
    components/           espectrograma, inspector, diálogos y controles
    i18n/                 ru.ts, en.ts, de.ts, es.ts
    lib/                  puente de API, valores predeterminados, modelo de pincel y esquemas
  src-tauri/              motor DSP de Rust y comandos de Tauri
    src/                  audio, dsp, payload, export, engine, commands
    assets/fonts/         fuentes integradas y sus licencias
    tauri.windows.conf.json  ajustes de la ventana WebView2 de Windows
  demo/                   audio de demostración y recursos de referencia
  shots/final/            capturas de pantalla de la aplicación
  scripts/                asistentes de compilación y remapeo de rutas
  .github/workflows/      compilación por etiqueta y creación de lanzamientos de GitHub
  DESIGN.md               notas de diseño visual e interacción
  LICENSE                 licencia MIT
```

## Privacidad

El audio, las imágenes, las etiquetas, las sesiones locales y los preajustes se procesan en este equipo. La aplicación no los sube. El codificador y decodificador de Codec Preview y los escritores de FLAC/WAV se ejecutan en proceso.

## Limitaciones

- Los modos MP3 de Codec Preview realizan ida y vuelta reales con LAME. Los modos de 16 kHz y 14 kHz simulan un corte de la banda superior; no son implementaciones de OGG, Opus, AAC ni códecs específicos de mensajería.
- La máscara de pincel tiene un tamaño fijo de 640×180. El grosor del pincel se define en píxeles de pantalla al dibujar; el zoom escala la máscara terminada. No se implementan presión del lápiz ni suavizado de trazos.
- El tamaño y la ventana FFT de visualización son independientes de la síntesis de capas, que siempre usa ISTFT 2048, hop 512 y ventana Hann.
- El sobremuestreo no restaura frecuencias ya ausentes en el origen. Solo amplía la rejilla utilizable de capas hasta el nuevo límite de Nyquist.
- Las fuentes del sistema dependen de lo instalado. El selector de fuentes informa de cobertura de latín básico, latín extendido y cirílico, pero no puede hacer que una fuente admita glifos ausentes.
- El uso de memoria por capas crece con su número y duración. Los búferes sintetizados se conservan hasta la capacidad de la caché; el render actual se conserva aunque supere esa capacidad.
- El ejecutable no está firmado. LAME se distribuye bajo LGPL; revise los requisitos de distribución si redistribuye compilaciones.

## Licencia

MIT. Consulte [LICENSE](LICENSE).
