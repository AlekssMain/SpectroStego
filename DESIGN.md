# SpectroStego design notes

## Direction

SpectroStego is a working tool for audio and ARG production. The interface is a dark studio built around one dominant object: the live spectrogram. Chrome is quiet and dense; the chart carries the color and the motion. Interactions are functional only: playback cursor, hover states, short modal transitions and toasts. Transitions are disabled under `prefers-reduced-motion`.

## Palette

| Role | Color | Purpose |
| --- | --- | --- |
| Background | `#0B0D10` | Matte neutral base that lets the spectrogram remain the brightest surface. |
| Panels | `#101319`, `#12161D` | Separate controls from the chart without shadows or glass. |
| Primary text | `#F2EFE8` | Warm white for long working sessions; does not compete with the Magma palette. |
| Secondary text | `#929DAC` | Hints, axis labels and metadata with enough contrast on dark surfaces. |
| Accent | `#F59E0B` | Amber marks export, transport, active layers and active selections. |

Semantic green, yellow and red are reserved for readability status. Teal and muted blue appear only in the frequency-zone service strip. Spectrogram palettes are data visualization, not interface decoration.

## Typography

- JetBrains Mono is bundled in weights 400, 500, 600 and 700. Cyrillic, Latin, umlauts, Spanish accents and inverted punctuation come from the local font files; no network font request is made.
- One monospaced family makes the interface read like a measuring instrument: labels, hertz, decibels and timecodes align to one grid. Tabular numerals keep values from jumping as sliders move.
- Hierarchy uses weight, size and color rather than additional families. Modal and section headings use the same family at smaller sizes and weight 600. Long German and Russian labels wrap inside the inspector instead of clipping.

## Layout

- One focus per screen: the spectrogram. The top bar, inspector and status strip stay subordinate in size and contrast.
- The empty state centers on two actions: load audio or create a drone. The vertical spectral-bar motif repeats in the brand mark and the restoring-session state.
- The inspector layer strip handles any number of layers. Tabs scroll horizontally while the add, duplicate and remove buttons stay pinned at the right edge.
- No card grid or nested boxes. Inspector sections are divided by 1 px lines; inputs sit into the surface rather than floating above it.
- Radii carry meaning: controls 4–6 px, modals 10 px, circles only for the Play button and switches.
- Shadows appear only on modals, toasts and the coordinate readout.
- Gradients encode value in slider fills and spectrogram palettes only.
- Horizontal and vertical scrollbars appear inside the axis margins only when the corresponding zoom is active. They do not cover data.

## Controls and interaction

- **Brush:** the tool draws on the same spectrogram, inside the active layer frame. The mask is 640×180. The active layer shows the mask as a translucent amber overlay; inactive layers use muted blue-gray. Tool contours show the brush diameter in screen pixels; the eraser contour is dashed.
- **Brush shapes:** freehand, rectangle and ellipse are a compact segmented control. The thickness slider sets brush size and the stroke intensity slider sets mask brightness. Shift produces a straight line, square or circle. A separate clear action removes the whole mask.
- **Layers:** layer count is not capped. Each tab selects its layer. The strip supports pointer drag and horizontal wheel scrolling; a click below the drag threshold still selects. The active tab is scrolled into view after add, duplicate, removal or selection from the spectrogram. Duplicate copies the complete active layer, including the brush mask, and moves the copy by 0.5 seconds or directly after the original when the track ends.
- **Font selection:** each option appends coverage labels for basic Latin, extended Latin with German and Spanish diacritics, Cyrillic and their combinations. The list is generated from the font glyph tables rather than from a static whitelist.
- **Navigation:** WebView2 zoom hotkeys stay disabled. The wheel, with or without Shift, zooms time; Ctrl/Alt/Command + wheel zooms frequency. Shift+wheel uses the horizontal delta reported by the webview. Wheel input is non-passive, cancels native page zoom and schedules a redraw for every event. On Windows, standalone Alt keydown and keyup are suppressed when no other key is held, preventing the native menu loop from taking focus. If Ctrl/Command + wheel arrives without document focus, the window is focused and both canvas layers are redrawn synchronously in addition to the scheduled frame. Zoom introduces thin scrollbars with amber hover and drag states. Space or Alt with a drag pans. All navigation controls use the same dark tracks and amber selection language.
- **PNG snapshot:** a camera button sits next to Help and Export. The saved image is the chart only: WebGL spectrogram, grid, frequency and time axes and optional split divider. Layer frames, handles, cursor and other UI overlays are excluded. It is rendered at twice the canvas resolution.
- **Language switch:** RU | EN | DE | ES is a compact segmented control in the top bar next to Help. The active language uses the same amber background as other segmented controls. Switching updates the interface, os-level dialog titles, toasts and an open help window without a restart.
- **Toasts and modals:** toasts report the result or the failing operation, not a generic alert. Error details are translated before they appear; technical OS error text is preserved inside the localized context. Modals keep focus, close on Escape when idle and restore focus to the trigger.

## Help window

- The help window is a separate native window at 680×560, resizable down to 560×420. It uses the same surfaces, line color and local JetBrains Mono as the main window.
- A left navigation lists seven sections. The right side is a scrollable article with paragraphs, numbered steps, bullet lists, notes and a shortcut table. The table's key column is highlighted with the amber family color and monospaced type.
- Help content comes from the same four language dictionaries as the interface. Titles, section navigation and the window title change immediately with the selected language.

## Iconography and copy

- Icons are drawn in one 1.7 px stroke: transport, layers, content types, brush, camera, duplicate, help and trash. Each icon names one action or content type. There are no decorative sparks, lightning bolts or emoji.
- Labels and hints describe the result, for example `Optimal: -22…-15 dB` or `Source is protected from overwrite`. Marketing slogans are avoided.
- UI copy uses regular dashes where possible.

## Accessibility and adaptation

- All actions are keyboard reachable. Controls are native buttons, selects, range inputs, textareas and `role="switch"` toggles.
- Focus rings are a visible amber 2 px outline. Status chips pair color with text.
- The top bar hides history controls on narrower windows, compacts the snapshot button to its camera icon and wraps the transport on small widths. The inspector moves below the chart on narrow viewports; at 760 px and below, touch targets grow to 44 px.
- The language selector remains available at every breakpoint and uses native buttons with `aria-pressed`.
- Layer tabs remain focusable buttons. Horizontal wheel and drag scrolling do not replace keyboard selection, and the mouse-drag threshold prevents accidental selection changes.
- Dialog titles, file-dialog captions, filter names and help headings are localized. The in-app document title follows the chosen language.
- The interface layout avoids horizontal page overflow and preserves scrollable inspector sections at 1280 px and above.
