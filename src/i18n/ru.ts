import type { HelpDictionary } from "../lib/helpSchema";
import type { UiKey } from "./en";

export const ui = {
  "Player": "Плеер",
  "Desktop app required": "Нужен настольный клиент",
  "System dialogs are available in the desktop app. Launch SpectroStego.": "Системный диалог доступен в приложении Tauri. Запустите SpectroStego.",
  "Could not open dialog": "Не удалось открыть диалог",
  "Audio loaded": "Аудио загружено",
  "{name} · {sampleRate} · {duration} · {channels}": "{name} · {sampleRate} · {duration} · {channels}",
  "mono": "моно",
  "stereo": "стерео",
  "Could not load audio": "Не удалось загрузить аудио",
  "The drone generator is available in the desktop app.": "Генератор дрона работает в приложении Tauri.",
  "Clean carrier ready": "Чистая подложка готова",
  "{hz} Hz · {duration} · {sampleRate}": "{hz} Гц · {duration} · {sampleRate}",
  "Could not create carrier": "Не удалось создать подложку",
  "Sample rate raised to 44.1 kHz": "Частота поднята до 44,1 кГц",
  "The frequency grid for layers is wider. The source file on disk was not changed.": "Сетка частот для слоёв расширена. Исходный файл на диске не изменён.",
  "Upsampling failed": "Апсемплинг не выполнен",
  "Snapshot is available in the desktop app": "Снимок доступен в настольном приложении",
  "Launch SpectroStego via Tauri.": "Запустите SpectroStego через Tauri.",
  "Spectrogram is not ready yet": "Спектрограмма ещё не готова",
  "Wait for the chart to update and try again.": "Дождитесь обновления графика и повторите.",
  "PNG snapshot saved": "Снимок PNG сохранён",
  "Could not save snapshot": "Не удалось сохранить снимок",
  "Load audio first": "Сначала загрузите аудио",
  "Then insert an image into the layer.": "Затем вставьте картинку в слой.",
  "Image loaded": "Картинка загружена",
  "Proportions are fitted to the linear scale.": "Пропорции подбираются под линейную шкалу.",
  "Image added as a new layer": "Картинка добавлена новым слоем",
  "Proportions are fitted automatically.": "Пропорции подбираются автоматически.",
  "Could not select image": "Не удалось выбрать изображение",
  "Paste image": "Вставка изображения",
  "Proportions are still being calculated": "Пропорции ещё рассчитываются",
  "Wait for the layer's first render and try again.": "Дождитесь первого рендера слоя и повторите.",
  "The layer has no raster": "У слоя нет растра",
  "Check the warnings: the image may not be loaded or the font may lack glyphs.": "Проверьте предупреждения: возможно, изображение не загружено или шрифт не содержит глифов.",
  "Proportions fitted": "Пропорции подобраны",
  "Layer duration: {duration} s. The drawing's width and height are now matched on the linear scale.": "Длительность слоя: {duration} с. Ширина и высота рисунка на линейной шкале теперь согласованы.",
  "Could not open help": "Не удалось открыть справку",
  "System fonts are unavailable": "Системные шрифты недоступны",
  "Session restored": "Сессия восстановлена",
  "Clean sub-bass carrier": "Чистая саб-бас подложка",
  "Session source file is unavailable": "Исходный файл сессии недоступен",
  "Project settings were preserved. Load the audio again.": "Настройки проекта сохранены. Загрузите аудио заново.",
  "Could not read the saved session": "Не удалось прочитать сохранённую сессию",
  "Codec Preview failed": "Codec Preview не сработал",
  "Could not produce a compressed preview.": "Не удалось получить сжатый предпросмотр.",
  "Render error": "Ошибка рендера",
  "Preset saved": "Пресет сохранён",
  "Could not save preset": "Не удалось сохранить пресет",
  "This is not a SpectroStego preset file.": "Это не файл пресета SpectroStego.",
  "Preset loaded": "Пресет загружен",
  "{layers} layers · {lowPass}": "{layers} слоёв · {lowPass}",
  "Low-Pass off": "ФНЧ выкл.",
  "Could not load preset": "Не удалось загрузить пресет",
  "Export is available in the desktop app": "Экспорт доступен в настольном приложении",
  "Source tags removed · user tags: {count}": "Теги исходника удалены · пользовательских тегов: {count}",
  "All metadata removed": "Все метаданные удалены",
  "Source metadata preserved · overridden tags: {count}": "Метаданные исходника сохранены · переопределено тегов: {count}",
  "Source metadata preserved": "Метаданные исходника сохранены",
  "{format} ready": "{format} готов",
  "{bits}-bit": "{bits} бит",
  "peak {peak} dBFS": "пик {peak} dBFS",
  "clean carrier, Bypass": "чистая подложка, Bypass",
  "Export failed": "Экспорт не выполнен",
  "Unsupported file": "Файл не поддерживается",
  "Drop audio (FLAC, WAV, MP3, M4A, OGG) or an image (PNG, JPG, WEBP).": "Перетащите аудио (FLAC, WAV, MP3, M4A, OGG) или изображение (PNG, JPG, WEBP).",
  "Track longer than 5 minutes: {duration}.": "Трек длиннее 5 минут: {duration}.",
  "Long tracks use more memory for the spectrogram and export. You can trim the working range to the first 5 minutes; the source file will not change.": "Для длинных треков расходуется больше памяти на спектрограмму и экспорт. Можно сразу обрезать рабочий фрагмент до первых 5 минут, исходный файл не изменится.",
  "Working range trimmed to 5 minutes": "Рабочий фрагмент сокращён до 5 минут",
  "You can change the boundaries in the Carrier: filters and fades section.": "Границы можно изменить в разделе «Подложка: фильтры и фейды».",
  "Trim to 5 minutes": "Обрезать до 5 минут",
  "Keep the full track": "Оставить весь трек",
  "Low sample rate: {rate}. The upper range is unavailable for layers.": "Низкая частота: {rate}. Верхний диапазон недоступен для слоёв.",
  "Above about {cutoff} the spectrum is almost empty, as with an old MP3.": "Выше ~{cutoff} спектр почти пуст, как у старого MP3.",
  "Upsampling to 44.1 kHz before embedding is recommended. It will not restore lost frequencies, but it extends the safe grid to {limit}.": "Рекомендуем апсемплинг до 44 100 Гц перед встраиванием. Он не вернёт потерянные частоты, но расширит безопасную сетку до {limit}.",
  "The upper band is already lost in the source. Upsampling will not restore it; only the remaining spectrum is available for layers.": "Верхняя полоса уже потеряна в исходнике. Апсемплинг её не восстановит; для слоёв доступна только оставшаяся часть спектра.",
  "Upsampling…": "Апсемплирую…",
  "Upsample to 44.1 kHz": "Апсемплировать до 44,1 кГц",
  "Hide warning": "Скрыть предупреждение",
  "Restoring session…": "Восстанавливаю сессию…",
  "Checking the carrier and settings of the last project.": "Проверяю подложку и настройки последнего проекта.",
  "Drop the file": "Отпустите файл",
  "Audio will replace the carrier. An image will go into the active layer or create a new one.": "Аудио заменит подложку. Картинка попадёт в активный слой или создаст новый.",
  "Advanced settings": "Расширенные настройки",
  "Spectrogram analysis, synthesis phase and compression resilience checks.": "Анализ спектрограммы, фаза синтеза и проверка стойкости к сжатию.",
  "Basic parameters stay on the main screen.": "Базовые параметры остаются на главном экране.",
  "Done": "Готово",
  "Spectrogram analysis": "Анализ спектрограммы",
  "FFT window size (display)": "Размер окна FFT (отображение)",
  "Larger window: better frequency resolution but worse time resolution. 2048 suits most tracks.": "Больше окно: выше разрешение по частоте, но ниже по времени. 2048 подходит для большинства треков.",
  "1024 · quick overview": "1024 · быстрый обзор",
  "2048 · balanced": "2048 · баланс",
  "4096 · frequency detail": "4096 · детали по частоте",
  "8192 · maximum precision": "8192 · максимальная точность",
  "Window function": "Оконная функция",
  "Hann gives an even image. Blackman suppresses side lobes but blurs fine strokes more.": "Hann даёт ровный рисунок. Blackman подавляет боковые лепестки, но сильнее размывает тонкие штрихи.",
  "Display floor": "Нижняя граница отображения",
  "{value} dB": "{value} дБ",
  "Everything quieter than this level becomes the palette background.": "Всё тише этого уровня станет фоном палитры.",
  "Display ceiling": "Верхняя граница отображения",
  "Brightness of the loudest areas. Does not affect the file or volume.": "Яркость самых громких участков. На файл и громкость не влияет.",
  "ISTFT phase": "Фаза ISTFT",
  "Random phase for each frame": "Случайная фаза для каждого кадра",
  "Synthesis: ISTFT 2048, hop 512, Hann, 12 ms micro-fade. Seed:": "Синтез: ISTFT 2048, шаг 512, Hann, микро-фейд 12 мс. Seed:",
  "Change phase": "Сменить фазу",
  "A new seed rebuilds layer buffers. This helps when random-phase tonal artifacts are audible.": "Новый seed пересобирает буферы слоёв. Это помогает, если на слух заметен тональный призвук от случайных фаз.",
  "Log-scale compensation": "Компенсация Log-шкалы",
  "Stretch the drawing for the active layer": "Растянуть рисунок для активного слоя",
  "The upper part of the image is pre-stretched along the logarithmic frequency axis. In log analyzers (Spek, Sonic Visualiser) letters look more even. In the linear preview the drawing is intentionally distorted.": "Верхняя часть изображения заранее растягивается по логарифму частот. В лог-анализаторах (Spek, Sonic Visualiser) буквы выглядят ровнее. В линейном предпросмотре рисунок намеренно искажён.",
  "Add a layer to configure compensation.": "Добавьте слой, чтобы настроить компенсацию.",
  "Post-compression preview": "Предпросмотр после сжатия",
  "MP3 is encoded with LAME and immediately decoded in memory. Cutoffs at 16 and 14 kHz simulate upper-band loss in messengers without encoding. The chart and player switch to the result; the readability estimate refers to the original mix before compression.": "MP3 кодируется через LAME и сразу декодируется в памяти. Срезы 16 и 14 кГц имитируют потерю верхней полосы в мессенджерах без кодирования. График и плеер переключаются на результат; оценка читаемости относится к исходному миксу до сжатия.",
  "Compression scenario": "Сценарий сжатия",
  "MP3 64 kbps loses more high-frequency detail than 128 kbps. Cutoffs at 16 and 14 kHz show upper-band filtering only.": "MP3 64 kbps теряет больше верхних деталей, чем 128 kbps. Срезы 16 и 14 кГц показывают только фильтрацию верхней полосы.",
  "MP3 128 kbps · LAME, Joint Stereo": "MP3 128 kbps · LAME, Joint Stereo",
  "MP3 64 kbps · LAME, low bitrate": "MP3 64 kbps · LAME, низкий битрейт",
  "Cutoff above 16 kHz · Telegram, Discord (simulation)": "Срез выше 16 кГц · Telegram, Discord (симуляция)",
  "Cutoff above 14 kHz · heavy compression (simulation)": "Срез выше 14 кГц · жёсткое сжатие (симуляция)",
  "Active: {codec}": "Активен: {codec}",
  "PCM {source} → MP3 {encoded} · readability: {readability}": "PCM {source} → MP3 {encoded} · читаемость: {readability}",
  "No data": "нет данных",
  "PCM {source} → {codec} · readability: {readability}": "PCM {source} → {codec} · читаемость: {readability}",
  "Back to original": "Вернуться к оригиналу",
  "Post-compression preview ({preset})": "Предпросмотр после сжатия ({preset})",
  "No file is written to disk.": "Файл на диске не создаётся.",
  "Peak after decoding": "Пик после декодирования",
  "Render": "Рендер",
  "{ms} ms": "{ms} мс",
  "Spectrogram and visualization": "Спектрограмма и визуализация",
  "Spectrogram display options": "Параметры отображения спектрограммы",
  "Palette": "Палитра",
  "Frequency axis scale": "Шкала оси частот",
  "Lin.": "Лин.",
  "Linear frequency scale": "Линейная шкала частот",
  "Logarithmic frequency scale": "Логарифмическая шкала частот",
  "Comparison curtain: source spectrum on the left, final mix on the right": "Шторка сравнения: исходный спектр слева, итоговый микс справа",
  "Before / After": "До / После",
  "Time zoom": "Масштаб времени",
  "sec": "сек",
  "Zoom out time": "Уменьшить масштаб времени",
  "Zoom in time": "Увеличить масштаб времени",
  "Show the whole range": "Показать весь фрагмент",
  "Frequency zoom": "Масштаб частот",
  "Hz": "Гц",
  "Zoom out frequency": "Уменьшить масштаб частот",
  "Zoom in frequency": "Увеличить масштаб частот",
  "Advanced": "Расширенные",
  "PCM {source} → MP3 {encoded}. The chart and player show the decoded file.": "PCM {source} → MP3 {encoded}. График и плеер показывают декодированный файл.",
  "PCM {source} → spectrum cutoff only. Audio is not encoded; the upper-band loss is simulated.": "PCM {source} → только срез спектра. Аудио не кодируется, имитируется потеря верхней полосы.",
  "Back to mix": "Вернуться к миксу",
  "Band SNR for the layer: {snr} dB. Payload RMS: {rms} dBFS.": "SNR в полосе слоя: {snr} дБ. RMS полезного сигнала: {rms} dBFS.",
  "The estimate refers to the original mix before compression.": "Оценка относится к исходному миксу до сжатия.",
  "SNR {snr} dB · {rms} dBFS": "SNR {snr} дБ · {rms} dBFS",
  "before compression": "до сжатия",
  "First render: fitting resolution to the chart width…": "Первый рендер: подбираю разрешение под ширину графика…",
  "Frequency color zones": "Цветовая разметка частот",
  "bass 20-500 Hz": "бас 20-500 Гц",
  "squeak 1-4 kHz": "писк 1-4 кГц",
  "stealth 5-16 kHz": "стелс 5-16 кГц",
  "Last background render time": "Время последнего фонового рендера",
  "updating…": "обновляю…",
  "Double-click: reset. Shift: 0.1× step": "Двойной клик: сброс. Shift: шаг 0.1×",
  "Mouse wheel: precise step": "Колесо мыши: точный шаг",
  "A drone of four harmonics with slow modulation. The top of the spectrum stays clear for the message.": "Дрон из четырёх гармоник с медленной модуляцией. Верх спектра остаётся свободным для надписи.",
  "Duration: {duration}": "Длительность: {duration}",
  "Cancel": "Отмена",
  "Creating carrier…": "Создаю подложку…",
  "Create carrier": "Создать подложку",
  "Sample rate": "Частота дискретизации",
  "44 100 Hz": "44 100 Гц",
  "48 000 Hz": "48 000 Гц",
  "What you get": "Что получится",
  "Stereo, with soft edges. Fundamental {base} Hz, harmonics up to {top} Hz.": "Стерео, с мягкими краями. Основной тон {base} Гц, гармоники до {top} Гц.",
  "Base frequency": "Базовая частота",
  "Deep bass is heard less well on phones than on headphones. 55–70 Hz sounds full without booming.": "Глубокий бас слушается на телефонах хуже, чем в наушниках. 55–70 Гц звучат плотно и не гудят.",
  "Duration": "Длительность",
  "{value} s": "{value} с",
  "Modulation": "Модуляция",
  "Slow volume breathing. 50–65% gives a lively background without pulsing.": "Медленное «дыхание» громкости. 50–65% дают живой фон без пульсаций.",
  "Saturation": "Сатурация",
  "Adds odd harmonics and density. Above 75% the drone becomes noticeably dirtier.": "Добавляет нечётные гармоники и плотность. Выше 75% дрон становится заметно грязнее.",
  "The spectrum you can read.": "Спектр, который можно прочесть.",
  "Load a track and write a message directly into its spectrogram. Or create a clean sub-bass drone if you do not have suitable music at hand.": "Загрузите трек и напишите сообщение прямо в его спектрограмме. Или создайте чистый саб-бас дрон, если под рукой нет подходящей музыки.",
  "Drop audio here": "Перетащите аудио сюда",
  "FLAC, WAV, MP3, M4A or OGG · up to 15 minutes is comfortable; long tracks can be trimmed": "FLAC, WAV, MP3, M4A или OGG · до 15 минут комфортно, длинные треки можно обрезать",
  "Opening…": "Открываю…",
  "Choose audio file": "Выбрать аудиофайл",
  "or": "или",
  "Create a clean sub-bass carrier": "Создать чистую саб-бас подложку",
  "Available content types": "Доступные типы контента",
  "Multiline text": "Многострочный текст",
  "Monochrome images": "Монохромные картинки",
  "QR codes": "QR-коды",
  "Morse code": "Азбука Морзе",
  "Spectrogram brush": "Кисть по спектрограмме",
  "Audio, images and tags are processed only on this computer.": "Аудио, изображения и теги обрабатываются только на этом компьютере.",
  "Mix export": "Экспорт микса",
  "Bypass is active: the processed carrier is exported without embedded layers.": "Bypass активен: экспортируется обработанная подложка без встроенных слоёв.",
  "No active layers: the clean processed carrier is exported.": "Активных слоёв нет: экспортируется чистая обработанная подложка.",
  "The output file contains the carrier, all active layers and the soft limiter.": "Готовый файл содержит подложку, все активные слои и мягкий лимитер.",
  "Mix peak: {peak}": "Пик микса: {peak}",
  "Encoding and cleaning…": "Кодируем и очищаем…",
  "Export {format}": "Экспортировать {format}",
  "Bypass is active: only the processed carrier will be exported. Turn off Bypass to export the mix.": "Bypass активен: будет экспортирована только обработанная подложка без слоёв. Выключите Bypass, чтобы экспортировать микс.",
  "No active layers: the clean processed carrier will be exported.": "Активных слоёв нет: будет экспортирована чистая обработанная подложка.",
  "Format and quality": "Формат и качество",
  "Format": "Формат",
  "Export format": "Формат экспорта",
  "FLAC lossless": "FLAC без потерь",
  "FLAC lossless, recommended for ARG.": "FLAC без потерь, рекомендуется для ARG.",
  "WAV PCM, uncompressed.": "WAV PCM, без сжатия.",
  "Bit depth": "Глубина",
  "16-bit": "16 бит",
  "24-bit": "24 бита",
  "Suggested name": "Предлагаемое имя",
  "Source is protected from overwrite": "Исходник защищён от перезаписи",
  "Duration {duration} · estimate {size}": "Длительность {duration} · ориентир {size}",
  "Metadata": "Метаданные",
  "SpectroStego: Help": "SpectroStego: Справка",
  "Help": "Справка",
  "Help sections": "Разделы справки",
  "Low-Pass {freq}": "ФНЧ {freq}",
  "Cleanup + {count} tags": "Очистка + {count} тег.",
  "Full cleanup": "Полная очистка",
  "Preserve + {count} tags": "Сохранение + {count} тег.",
  "Keep tags": "Сохранить теги",
  "Project inspector": "Инспектор проекта",
  "Content layers": "Слои контента",
  "Layer {number}: {kind}": "Слой {number}: {kind}",
  "Add layer": "Добавить слой",
  "Duplicate layer": "Дублировать слой",
  "Remove active layer": "Удалить активный слой",
  "Layers: {count}. Each layer can be moved and resized independently.": "Слоёв: {count}. Каждый слой можно двигать и растягивать отдельно.",
  "More warnings: {count}": "Ещё предупреждений: {count}",
  "Placement": "Размещение",
  "Min frequency, Hz": "Мин. частота, Гц",
  "Lower edge of the layer spectrum. Mouse wheel: ±10 Hz.": "Нижняя граница спектра слоя. Колесо мыши: ±10 Гц.",
  "Max frequency, Hz": "Макс. частота, Гц",
  "Safe limit: {cap} Hz (Nyquist minus 500 Hz). Mouse wheel: ±10 Hz.": "Безопасный предел: {cap} Гц (Найквист минус 500 Гц). Колесо мыши: ±10 Гц.",
  "Start, s": "Старт, сек",
  "Layer start relative to the working range. Mouse wheel: ±0.1 s.": "Начало слоя относительно рабочего фрагмента. Колесо мыши: ±0.1 с.",
  "Duration, s": "Длительность, сек",
  "Layer duration. Mouse wheel: ±0.1 s.": "Длительность слоя. Колесо мыши: ±0.1 с.",
  "Drag the frame on the chart. Shift: 0.1× step.": "Тяните рамку на графике. Shift: шаг 0.1×.",
  "Pick a duration so that the drawing's proportions on the linear spectrogram are close to the original": "Подобрать длительность так, чтобы пропорции рисунка на линейной спектрограмме были близки к исходным",
  "Auto proportions": "Авто-пропорции",
  "Layer is included in the mix": "Слой участвует в миксе",
  "Mute: the layer stays in the project but is not embedded or exported.": "Mute: слой остаётся в проекте, но не встраивается и не экспортируется.",
  "Layer mirroring": "Отражение слоя",
  "Flip horizontally: reverse in time": "Отразить по горизонтали: реверс во времени",
  "Flip vertically: invert frequencies": "Отразить по вертикали: инверсия частот",
  "Content": "Содержимое",
  "Layer content type": "Тип содержимого слоя",
  "Text": "Текст",
  "Image": "Картинка",
  "Morse": "Морзе",
  "Brush": "Кисть",
  "Caption": "Надпись",
  "Enter text. Multiple lines are supported…": "Введите текст. Можно несколько строк…",
  "A line break creates a second line on the spectrogram. Built-in fonts support basic and extended Latin and Cyrillic.": "Перенос строки создаёт вторую строку на спектрограмме. Встроенные шрифты поддерживают базовую и расширенную латиницу, а также кириллицу.",
  "Font": "Шрифт",
  "Russo One and Play Bold give the densest strokes. Installed system fonts appear in the shared list.": "Russo One и Play Bold дают самые плотные штрихи. Установленные системные шрифты доступны в общем списке.",
  "Built-in fonts": "Встроенные шрифты",
  "Loading fonts…": "Загружаю шрифты…",
  "System fonts ({count})": "Системные шрифты ({count})",
  " · Cyrillic + extended Latin": " · кириллица + расширенная латиница",
  " · Cyrillic + Latin": " · кириллица + латиница",
  " · Extended Latin (DE/ES)": " · расширенная латиница (DE/ES)",
  " · Basic Latin": " · базовая латиница",
  " · Cyrillic": " · кириллица",
  " · Limited glyphs": " · ограниченный набор глифов",
  "Scanning system fonts…": "Сканирую системные шрифты…",
  "The font lacks glyphs: {glyphs}. Choose a font that supports these characters or remove them.": "В шрифте нет глифов: {glyphs}. Выберите шрифт, поддерживающий эти символы, или уберите их.",
  "Font size": "Размер шрифта",
  "Tracking": "Трекинг",
  "Line height": "Межстрочный интервал",
  "Outline": "Обводка",
  "Drop a file into the window or paste from the clipboard": "Перетащите файл в окно или вставьте из буфера",
  "Replace": "Заменить",
  "Choose file": "Выбрать файл",
  "Paste (Ctrl+V)": "Вставить (Ctrl+V)",
  "Invert colors": "Инвертировать цвета",
  "White areas become silence, dark areas produce signal.": "Белые участки становятся тишиной, тёмные начинают звучать.",
  "Brightness": "Яркость",
  "Contrast": "Контраст",
  "Gamma": "Гамма",
  "Gamma above 1 brightens light details; below 1 strengthens shadows.": "Гамма больше 1 подсвечивает светлые детали, меньше 1 усиливает тени.",
  "Pixel brightness sets the signal amplitude at the corresponding frequency. Conversion to grayscale is automatic.": "Яркость пикселя задаёт амплитуду сигнала на соответствующей частоте. Перевод в оттенки серого выполняется автоматически.",
  "Text or link for the QR code": "Текст или ссылка для QR-кода",
  "Bright modules become signal, dark modules produce silence. Keep square proportions: click Auto proportions after entering the text. The size is fitted automatically, up to 1800 bytes.": "Светлые модули становятся сигналом, тёмные дают тишину. Держите квадратные пропорции: нажмите «Авто-пропорции» после ввода. Размер подбирается автоматически, до 1800 байт.",
  "Morse message": "Сообщение азбукой Морзе",
  "A dot is encoded as a short stroke and a dash as a long one. Cyrillic, Latin, digits and punctuation are supported. A space separates words.": "Точка кодируется коротким штрихом, тире длинным. Поддерживаются кириллица, латиница, цифры и знаки препинания. Пробел разделяет слова.",
  "Drawing tool": "Инструмент рисования",
  "Adds signal along the stroke": "Добавляет сигнал по мазку",
  "Eraser": "Ластик",
  "Removes signal along the stroke": "Убирает сигнал с мазка",
  "Tool shape": "Форма инструмента",
  "Freehand": "Свободно",
  "Freehand brush; Shift draws a straight line": "Свободная кисть; Shift строит прямую",
  "Rectangle": "Прямоугольник",
  "Rectangle outline; Shift draws a square": "Контур прямоугольника; Shift строит квадрат",
  "Ellipse": "Эллипс",
  "Ellipse outline; Shift draws a circle": "Контур эллипса; Shift строит круг",
  "Brush size": "Размер кисти",
  "Edge hardness": "Жёсткость краёв",
  "Stroke intensity": "Интенсивность мазка",
  "Clear drawing": "Очистить рисунок",
  "Shift while clicking or dragging draws a straight line from the press point to the cursor.": "Shift при клике или ведении проводит прямую от точки нажатия до курсора.",
  "The rectangle stretches from the press point to the release point. Shift draws a square.": "Прямоугольник растягивается от точки нажатия до отпускания кнопки. Shift строит квадрат.",
  "The ellipse stretches from the press point to the release point. Shift draws a circle.": "Эллипс растягивается от точки нажатия до отпускания кнопки. Shift строит круг.",
  "Thickness is set in screen pixels at drawing time; zoom scales the finished drawing. Mask 640×180.": "Толщина задаётся в экранных пикселях на момент рисования, зум масштабирует готовый рисунок. Маска 640×180.",
  "The frame can be moved by its label, handles and numeric fields. Ctrl + dragging inside the frame also moves the layer without changing the drawing.": "Рамку можно двигать за плашку слоя, маркеры и числовые поля. Ctrl + перетаскивание внутри рамки тоже перемещает слой, не меняя рисунок.",
  "No mode selected. The layer is not embedded or exported. Choose a mode above to bring the layer back, or export the processed carrier without a signal.": "Режим не выбран. Слой не встраивается и не экспортируется. Выберите режим выше, чтобы вернуть слой, или экспортируйте обработанную подложку без сигнала.",
  "Synthesis and volume": "Синтез и громкость",
  "{carrier} / {payload} dB · {width}%": "{carrier} / {payload} дБ · {width}%",
  "Volume of the source track or drone before mixing. A quiet track can be raised and a boomy bass lowered; the limiter protects peaks at -1 dBFS.": "Громкость исходного трека или дрона до микширования. Тихий трек можно поднять, перегруженный бас опустить; лимитер страхует пик на -1 dBFS.",
  "Optimal: -22…-15 dB (clearly visible on the chart, almost inaudible to the ear).": "Оптимально: -22…-15 дБ (чётко видно на графике, почти не слышно ушам).",
  "0%: center, identical in L and R. 100%: the left half of the drawing goes to L, the right half to R. Both halves are heard in mono.": "0%: центр, одинаково в L и R. 100%: левая половина рисунка уходит в L, правая в R. В моно слышны обе половины.",
  "Phase is random for each ISTFT frame. A 12 ms micro-fade at layer edges removes clicks. Mix peaks are limited by a soft limiter to -1 dBFS.": "Фаза случайная для каждого кадра ISTFT. Микро-фейд 12 мс на краях слоя убирает щелчки. Пики микса ограничиваются мягким лимитером до -1 dBFS.",
  "Carrier: filters and fades": "Подложка: фильтры и фейды",
  "Sub-bass drone": "Саб-бас дрон",
  "A new clean carrier at 40-110 Hz. Creating it replaces the current project.": "Новая чистая подложка 40-110 Гц. Создание заменяет текущий проект.",
  "Create drone": "Создать дрон",
  "Low-Pass: remove high frequencies": "Low-Pass: убрать высокие частоты",
  "Global carrier low-pass filter. After it, the upper spectrum stays clear for the message.": "Глобальный ФНЧ подложки. После него в верхней части спектра остаётся чистое поле для надписи.",
  "Cutoff frequency": "Частота среза",
  "Roll-off slope": "Крутизна спада",
  "12 dB/oct · gentle": "12 дБ/окт · мягкий",
  "24 dB/oct · recommended": "24 дБ/окт · рекомендую",
  "36 dB/oct · steep": "36 дБ/окт · плотный",
  "48 dB/oct · maximum": "48 дБ/окт · максимальный",
  "Spectral Carve: cut the band only under layers": "Spectral Carve: вырезать полосу только под слоями",
  "Band-stop only inside the rectangles of active layers, with about 42 dB attenuation. The rest of the track spectrum is untouched. When a frame moves, the carrier is recalculated.": "Band-stop только внутри прямоугольников активных слоёв, с затуханием около 42 дБ. Остальной спектр трека не трогается. При движении рамки подложка пересчитывается.",
  "Trim and fades": "Обрезка и фейды",
  "Track start, s": "Начало трека, сек",
  "Track end, s": "Конец трека, сек",
  "Working range {duration} s. Only this range is exported.": "Рабочий фрагмент {duration} с. Экспортируется только он.",
  "Smooth fades are applied to the final mix at the edges of the working range.": "Плавные фейды применяются к итоговому миксу на краях рабочего фрагмента.",
  "Save preset": "Сохранить пресет",
  "Load preset": "Загрузить пресет",
  "The session is saved automatically on this computer.": "Сессия сохраняется на этом компьютере автоматически.",
  "Remove all metadata": "Удалить все метаданные",
  "Full cleanup of the source: artist, title, album, cover art, encoder and service tags. The source file is not changed.": "Полная зачистка исходника: исполнитель, название, альбом, обложка, кодировщик и служебные теги. Исходный файл не изменяется.",
  "User tags": "Пользовательские теги",
  "optional": "необязательно",
  "Written on top of the cleaned file. Useful for a decoy trail or a hint.": "Записываются поверх очищенного файла. Удобно для ложного следа или подсказки.",
  "Source tags are kept; matching keys are replaced by the new values.": "Исходные теги сохраняются, совпадающие ключи заменяются новыми значениями.",
  "Tag key {number}": "Ключ тега {number}",
  "Tag value {number}": "Значение тега {number}",
  "Value": "Значение",
  "Remove tag {number}": "Удалить тег {number}",
  "Add tag": "Добавить тег",
  "Close window": "Закрыть окно",
  "s": "с",
  "Mute": "Mute",
  "BEFORE": "ДО",
  "AFTER": "ПОСЛЕ",
  "Rendering spectrogram…": "Считаю спектрограмму…",
  "Interactive spectrogram. Drag a layer frame with the mouse; in brush mode, draw on the canvas. The mouse wheel changes time zoom, Ctrl and the wheel zoom frequencies. Middle or right button, Alt or Space with the left button pans. Arrow keys scroll the zoomed area. Exact values are available in the inspector's numeric fields.": "Интерактивная спектрограмма. Перетаскивайте рамку слоя мышью, в режиме кисти рисуйте по холсту. Колесо мыши изменяет масштаб времени, Ctrl и колесо масштабируют частоты. Средняя или правая кнопка, Alt или Space с левой кнопкой панорамируют. Стрелки листают увеличенную область. Точные значения доступны в числовых полях инспектора.",
  "Horizontal spectrogram scroll": "Горизонтальная прокрутка спектрограммы",
  "Vertical frequency scroll": "Вертикальная прокрутка частот",
  "Could not enable WebGL2.": "Не удалось включить WebGL2.",
  "Update the graphics driver or WebView2.": "Обновите драйвер видеокарты или WebView2.",
  "Close notification": "Закрыть уведомление",
  "Playback time {time}, duration {total}": "Время воспроизведения {time}, длительность {total}",
  "Updating spectrum…": "Обновляю спектр…",
  "Player transport": "Транспорт плеера",
  "Pause (Space)": "Пауза (Space)",
  "Play (Space)": "Воспроизвести (Space)",
  "Stop (return to start)": "Стоп (в начало)",
  "Loop the working range": "Зациклить рабочий фрагмент",
  "Listen only to the generated layers (S)": "Слушать только сгенерированные слои (S)",
  "Listen only to the cleaned carrier without layers (M)": "Слушать только очищенную подложку без слоёв (M)",
  "Action history": "История действий",
  "Undo (Ctrl+Z)": "Отменить (Ctrl+Z)",
  "Redo (Ctrl+Y)": "Повторить (Ctrl+Y)",
  "Loading audio": "Загружаю аудио",
  "Open audio": "Открыть аудио",
  "Loading…": "Загружаю…",
  "Language": "Язык",
  "Switch language": "Сменить язык",
  "Help (F1)": "Справка (F1)",
  "PNG snapshot": "Снимок PNG",
  "Export (Ctrl+E)": "Экспорт (Ctrl+E)",
  "Export": "Экспорт",
  "Could not start playback. Press Play again.": "Не удалось запустить воспроизведение. Нажмите Play ещё раз.",
  "Could not prepare audio for the player: {error}": "Не удалось подготовить звук для плеера: {error}",
  "The audio is still being prepared. Try again in a moment.": "Звук ещё готовится. Попробуйте через мгновение.",
  "IPC returned an unexpected binary data format": "IPC вернул неожиданный формат бинарных данных",
  "Corrupted spectrogram render response": "Повреждённый ответ рендера спектрограммы",
  "Inconsistent spectrogram dimensions": "Несогласованные размеры спектрограммы",
  "Spectrogram render response is truncated": "Ответ рендера обрезан",
  "Save spectrogram snapshot": "Сохранить снимок спектрограммы",
  "Audio files": "Аудио",
  "Open image": "Открыть изображение",
  "Image files": "Изображения",
  "SpectroStego preset": "Пресет SpectroStego",
  "Mode not selected": "Режим не выбран",
  "Brush drawing": "Рисунок кистью",
  "Empty text": "Пустой текст",
  "No file": "нет файла",
  "QR code": "QR-код",
  "kHz": "кГц",
  "B": "Б",
  "KB": "КБ",
  "MB": "МБ",
  "Too dim: blends into the track background": "Слишком тускло: сливается с фоном трека",
  "Too bright: clearly audible": "Слишком ярко: будет сильно слышно на слух",
  "Excellent readability": "Отличная читаемость",
  "MP3 (LAME {bitrate} kbps, Joint Stereo)": "MP3 (LAME {bitrate} kbps, Joint Stereo)",
  "Simulated cutoff above {hz} Hz": "Симуляция среза выше {hz} Гц",
  "Upper-band cutoff simulation": "Симуляция среза верхней полосы",
  "Actual encoding and decoding in memory. The readability estimate below refers to the original mix.": "Реальное кодирование и декодирование в памяти. Оценка читаемости ниже относится к исходному миксу.",
  "Audio is not encoded. A steep upper-band cutoff typical for messengers and voice modes is simulated.": "Аудио не кодируется. Имитируется жёсткий срез верхней полосы, характерный для мессенджеров и голосовых режимов.",
  "Title": "Название",
  "Artist": "Исполнитель",
  "Album": "Альбом",
  "Comment": "Комментарий",
  "Genre": "Жанр",
  "Year": "Год",
  "Track number": "Номер трека",
  "Encoder": "Кодировщик",
  "Description": "Описание",
  "Copyright": "Правообладатель",
  "MP3 128 kbps": "MP3 128 kbps",
  "MP3 64 kbps": "MP3 64 kbps",
  "Cutoff above 16 kHz": "Срез выше 16 кГц",
  "Cutoff above 14 kHz": "Срез выше 14 кГц",
  "Action": "Действие",
  "Control": "Управление",
  "Off": "Выкл",
  "DSP core is unavailable": "DSP-ядро недоступно",
  "Could not load audio: {error}": "Не удалось загрузить аудио: {error}",
  "Background audio loading task: {error}": "Фоновая задача загрузки аудио: {error}",
  "Could not create carrier: {error}": "Не удалось создать дрон: {error}",
  "Background drone generation task: {error}": "Фоновая задача генератора дрона: {error}",
  "Could not change sample rate: {error}": "Не удалось изменить частоту дискретизации: {error}",
  "Background resampling task: {error}": "Фоновая задача ресемплинга: {error}",
  "Background render task: {error}": "Фоновая задача рендера: {error}",
  "Background player task: {error}": "Фоновая задача плеера: {error}",
  "Export failed: {error}": "Ошибка экспорта: {error}",
  "Background export task: {error}": "Фоновая задача экспорта: {error}",
  "Font scan: {error}": "Сканирование шрифтов: {error}",
  "Glyph check: {error}": "Проверка глифов: {error}",
  "Clipboard is unavailable: {error}": "Буфер обмена недоступен: {error}",
  "The clipboard contains no image. Copy a PNG/JPG and paste again.": "В буфере обмена нет изображения. Скопируйте PNG/JPG и повторите вставку.",
  "Corrupted image data in the clipboard": "Повреждённые данные изображения в буфере обмена",
  "Could not create the temporary folder: {error}": "Не удалось создать временную папку: {error}",
  "Could not save the clipboard image: {error}": "Не удалось сохранить изображение из буфера: {error}",
  "Background clipboard task: {error}": "Фоновая задача буфера обмена: {error}",
  "Folder does not exist: {path}": "Папка не существует: {path}",
  "File is unavailable: {error}": "Файл недоступен: {error}",
  "File is too large for a JSON preset (limit 8 MB)": "Файл слишком большой для JSON-пресета (лимит 8 МБ)",
  "Could not read the file: {error}": "Не удалось прочитать файл: {error}",
  "Could not open the help window: {error}": "Не удалось открыть окно справки: {error}",
  "Could not update the help window title: {error}": "Не удалось обновить заголовок справки: {error}",
  "The snapshot file must have a .png extension": "Файл снимка должен иметь расширение .png",
  "Invalid PNG snapshot format": "Некорректный формат PNG-снимка",
  "PNG snapshot exceeds the allowed size": "PNG-снимок превышает допустимый размер",
  "PNG decoding error: {error}": "Ошибка декодирования PNG: {error}",
  "Invalid PNG snapshot data": "Некорректные данные PNG-снимка",
  "Could not save the PNG snapshot: {error}": "Не удалось сохранить PNG-снимок: {error}",
  "Could not open file {path}": "Не удалось открыть файл {path}",
  "File format not recognized: {error}": "Формат файла не распознан: {error}",
  "The file contains no audio track": "В файле нет аудиодорожки",
  "Codec not supported: {error}": "Кодек не поддерживается: {error}",
  "Stream read error: {error}": "Ошибка чтения потока: {error}",
  "Could not decode audio: {error}": "Не удалось декодировать аудио: {error}",
  "The file contains no decodable samples": "Файл не содержит декодируемых сэмплов",
  "Resampler: {error}": "Ресемплер: {error}",
  "Resampling error: {error}": "Ошибка ресемплинга: {error}",
  "Resampling finalization error: {error}": "Ошибка завершения ресемплинга: {error}",
  "Empty raster layer": "Пустой растровый слой",
  "Frequency range is too narrow for FFT synthesis": "Диапазон частот слишком узок для FFT-синтеза",
  "Invalid frequency range": "Некорректный диапазон частот",
  "Frequency range is too narrow: minimum 50 Hz": "Диапазон частот слишком узок: минимум 50 Гц",
  "Maximum frequency exceeds the safe limit of {hz} Hz (Nyquist minus 500 Hz)": "Максимальная частота выше безопасного предела {hz} Гц (Найквист минус 500 Гц)",
  "Upsampling is available only up to 44 100 or 48 000 Hz": "Апсемплинг доступен только до 44 100 или 48 000 Гц",
  "Audio is not loaded yet": "Аудио ещё не загружено",
  "Load audio or create a drone first": "Сначала загрузите аудио или создайте дрон",
  "Layer {layer}: {error}": "Слой {layer}: {error}",
  "Layer {layer}: invalid position or duration": "Слой {layer}: некорректная позиция или длительность",
  "Layer {layer} starts outside the working range": "Слой {layer} начинается за пределами рабочего фрагмента",
  "Layer {layer} extends beyond the working range and will be trimmed on export": "Слой {layer} выходит за границу рабочего фрагмента и будет обрезан при экспорте",
  "No audio": "Нет аудио",
  "Carrier is not prepared": "Подложка не подготовлена",
  "The mix is not ready yet": "Микс ещё не готов",
  "The limiter reduced peaks by {reduction} dB: peak before limiting was {peak} dBFS": "Лимитер смягчил пики на {reduction} дБ: пик до лимитера {peak} dBFS",
  "Layer {layer}: strokes are thinner than the FFT resolution ({hz} Hz). Reduce FFT size, widen the frequency range or increase stroke width.": "Слой {layer}: штрихи тоньше разрешения FFT ({hz} Гц). Уменьшите FFT, увеличьте диапазон частот или толщину.",
  "Codec Preview is unavailable: {error}": "Codec Preview недоступен: {error}",
  "Codec Preview is not ready": "Codec Preview не готов",
  "Unknown playback mode": "Неизвестный режим воспроизведения",
  "No audio for export": "Нет аудио для экспорта",
  "Cannot overwrite the source audio file. Choose another name, for example with the _encoded suffix.": "Нельзя перезаписать исходный аудиофайл. Выберите другое имя, например с суффиксом _encoded.",
  "Failed to prepare one of the layers": "не удалось подготовить один из слоёв",
  "Export stopped to avoid data loss: {reason}": "Экспорт остановлен, чтобы не потерять данные: {reason}",
  "Only 16 and 24 bits are supported": "Поддерживаются только 16 и 24 бит",
  "Could not create WAV file": "Не удалось создать WAV-файл",
  "WAV 16-bit write error": "Ошибка записи WAV 16-bit",
  "WAV 24-bit write error": "Ошибка записи WAV 24-bit",
  "Could not finalize WAV file": "Не удалось завершить WAV-файл",
  "FLAC supports 16 or 24 bits": "FLAC поддерживает 16 или 24 бит",
  "FLAC configuration: {error}": "Конфигурация FLAC: {error}",
  "FLAC encoding error: {error}": "Ошибка кодирования FLAC: {error}",
  "FLAC serialization error: {error}": "Ошибка сериализации FLAC: {error}",
  "Could not write FLAC file": "Не удалось записать FLAC-файл",
  "Unknown export format: {format}": "Неизвестный формат экспорта: {format}",
  "Unknown tag: {tag}": "Неизвестный тег: {tag}",
  "Tag {tag} is not supported by the metadata library": "Тег {tag} не поддерживается библиотекой метаданных",
  "Could not open the file for metadata processing": "Не удалось открыть файл для обработки метаданных",
  "Could not determine the output file type": "Не удалось определить тип выходного файла",
  "Could not parse the output file container": "Не удалось разобрать контейнер выходного файла",
  "Could not save metadata: {error}": "Не удалось сохранить метаданные: {error}",
  "Could not open {path}": "Не удалось открыть {path}",
  "Could not determine the format": "Не удалось определить формат",
  "Could not read metadata": "Не удалось прочитать метаданные",
  "Could not read {path} for checksum": "Не удалось прочитать {path} для контрольной суммы",
  "Bit depth must be 16 or 24 bits": "Глубина цвета должна быть 16 или 24 бит",
  "Export sample rate: 44 100 or 48 000 Hz": "Частота дискретизации экспорта: 44 100 или 48 000 Гц",
  "Export format: FLAC or WAV": "Формат экспорта: FLAC или WAV",
  "Export folder does not exist: {path}": "Папка для экспорта не существует: {path}",
  "No write permission for {path}: {error}": "Нет прав на запись в {path}: {error}",
  "Export resampling": "Ресемплинг для экспорта",
  "Codec Preview supports 44.1 or 48 kHz only": "Codec Preview поддерживает частоту 44.1 или 48 кГц",
  "LAME: could not create the encoder": "LAME: не удалось создать кодировщик",
  "MP3 preset {bitrate} kbps is not supported": "MP3-пресет {bitrate} kbps не поддерживается",
  "LAME returned an empty stream": "LAME вернул пустой поток",
  "MP3 decoding after LAME": "Декодирование MP3 после LAME",
  "Unknown Codec Preview preset: {preset}": "Неизвестный пресет Codec Preview: {preset}",
  "Could not write {path}": "Не удалось записать {path}",
  "Could not load the font: the file is damaged or unsupported": "Не удалось загрузить шрифт: файл повреждён или не поддерживается",
  "The built-in font is unavailable": "Встроенный шрифт недоступен",
  "Font not found: {path}": "Шрифт не найден: {path}",
  "The font file is too large": "Файл шрифта слишком большой",
  "No access to the font {path}": "Нет доступа к шрифту {path}",
  "Enter text for the layer": "Введите текст для слоя",
  "The selected font lacks glyphs: {glyphs}. Choose another font.": "В выбранном шрифте нет глифов: {glyphs}. Выберите другой шрифт.",
  "The text is empty: check the font size and glyphs": "Текст получился пустым: проверьте размер шрифта и глифы",
  "The image is empty": "Изображение пустое",
  "The image is not loaded": "Изображение не загружено",
  "Image file not found: {path}": "Файл изображения не найден: {path}",
  "The image file is larger than 80 MB": "Файл изображения больше 80 МБ",
  "Could not read the image: {path}": "Не удалось прочитать изображение: {path}",
  "Could not decode the image. PNG, JPG and WEBP are supported.": "Не удалось декодировать изображение. Поддерживаются PNG, JPG, WEBP.",
  "After processing, the image is completely black": "После преобразований изображение полностью чёрное",
  "Enter text or a link for the QR code": "Введите текст или ссылку для QR-кода",
  "Data is too long for a QR code (about 1800 bytes maximum)": "Слишком длинные данные для QR-кода (максимум около 1800 байт)",
  "The QR code does not fit an allowed version: {error}": "QR-код не помещается в допустимую версию: {error}",
  "Enter text for Morse code": "Введите текст для азбуки Морзе",
  "Character «{char}» is not supported by Morse code": "Символ «{char}» не поддерживается азбукой Морзе",
  "The brush mask is damaged: decoding error": "Маска кисти повреждена: ошибка декодирования",
  "The brush mask is damaged: {bytes} bytes expected": "Маска кисти повреждена: ожидалось {bytes} байт",
  "The layer mode is not selected": "Режим слоя не выбран",
  "SpectroStego · spectral steganography": "SpectroStego · Спектральная стеганография",
} satisfies Record<UiKey, string>;

export const help: HelpDictionary = {
  "start": {
    "title": "Быстрый старт",
    "blocks": [
      {
        "kind": "p",
        "text": "Базовый сценарий: подготовить подложку, нанести сигнал и экспортировать файл. Текущую спектрограмму можно сохранить отдельным PNG-снимком."
      },
      {
        "kind": "steps",
        "items": [
          {
            "title": "Загрузите подложку.",
            "text": "Нажмите «Открыть аудио», перетащите файл в окно или создайте саб-бас дрон. Входные форматы: FLAC, WAV, MP3, M4A и OGG. Исходный файл на диске не изменяется."
          },
          {
            "title": "Выберите содержимое слоя.",
            "text": "В инспекторе откройте «Содержимое» и выберите Текст, Картинку, QR, Морзе или Кисть. Для кисти рисуйте прямо на холсте. Повторный клик по активной кнопке режима снимает выбор."
          },
          {
            "title": "Настройте размещение и громкость.",
            "text": "Задайте минимальную и максимальную частоту, время старта и длительность. Следите за индикатором читаемости и при необходимости измените Payload Gain, Carrier Gain и Stereo Width."
          },
          {
            "title": "Экспортируйте или снимите PNG.",
            "text": "Нажмите «Экспорт» или Ctrl+E, чтобы записать FLAC или WAV с выбранной битностью и частотой. «Снимок PNG» сохраняет чистый график спектрограммы с сеткой и осями."
          }
        ]
      },
      {
        "kind": "p",
        "note": true,
        "text": "Сессия сохраняется на этом компьютере автоматически. Undo и Redo работают через Ctrl+Z и Ctrl+Y. Пресеты сохраняются и загружаются кнопками внизу инспектора."
      },
      {
        "kind": "p",
        "note": true,
        "text": "Язык интерфейса переключается кнопками RU | EN | DE | ES в верхней панели. Открытое окно справки сразу следует за выбранным языком."
      },
      {
        "kind": "p",
        "note": true,
        "text": "Если все слои пусты или выключены, экспорт остаётся доступным: на выходе будет обработанная подложка без встроенного сигнала."
      }
    ]
  },
  "carrier": {
    "title": "Подложка и фильтры",
    "blocks": [
      {
        "kind": "h2",
        "text": "Импорт аудио"
      },
      {
        "kind": "ul",
        "items": [
          "Входные форматы: FLAC, WAV, MP3, M4A и OGG. Декодирование выполняет встроенный Symphonia, внешние аудиоутилиты не нужны.",
          "Аудио открывается кнопкой в верхней панели, перетаскиванием файла в окно или через Ctrl+O. Моно дублируется в левый и правый канал.",
          "Экспорт поддерживает 44,1 и 48 кГц. Для исходников ниже 44,1 кГц баннер предлагает апсемплинг до 44,1 кГц. Он расширяет безопасную сетку частот, но не восстанавливает потерянные высокие частоты.",
          "Если верх спектра исходника уже обрезан (например, у старого MP3), появляется отдельное предупреждение. Потерянные частоты не восстанавливаются.",
          "Трек длиннее 5 минут можно обрезать до первых 300 секунд кнопкой в баннере. Исходный файл не изменяется."
        ]
      },
      {
        "kind": "h2",
        "text": "Фильтры"
      },
      {
        "kind": "ul",
        "items": [
          "**Low-Pass:** включается переключателем Low-Pass. Частота среза 300–2500 Гц с шагом 10 Гц; крутизна 12, 24, 36 или 48 дБ/окт. Применяется к подложке до микширования.",
          "**Spectral Carve:** вырезает полосу только внутри прямоугольников активных слоёв с затуханием около 42 дБ и краями 15 мс. Остальной спектр подложки не изменяется. При перемещении или изменении размера рамки вырез пересчитывается.",
          "**Обрезка:** поля «Начало трека» и «Конец трека» задают рабочий фрагмент. Экспортируется только он.",
          "**Fade In и Fade Out:** до 2 секунд (и не больше половины рабочего фрагмента) с шагом 0,01 с. Применяются к итоговому миксу и к Bypass."
        ]
      },
      {
        "kind": "h2",
        "text": "Саб-бас дрон"
      },
      {
        "kind": "ul",
        "items": [
          "Создаёт стерео подложку из основного тона и гармоник до 4× базовой частоты, с медленной модуляцией и мягкими краями 0,75 с.",
          "Параметры: частота дискретизации 44,1 или 48 кГц; базовая частота 40–110 Гц; длительность 5–120 с; модуляция и сатурация 0–100%.",
          "Генератор открывается кнопкой «Создать дрон» в разделе «Подложка: фильтры и фейды». Создание новой подложки заменяет текущий проект."
        ]
      }
    ]
  },
  "layers": {
    "title": "Режимы встраивания",
    "blocks": [
      {
        "kind": "h2",
        "text": "Общие правила"
      },
      {
        "kind": "ul",
        "items": [
          "Количество слоёв не ограничено. Слой выбирается вкладкой в инспекторе или кликом по его рамке на спектрограмме. Кнопка «+» добавляет слой, кнопка дублирования копирует активный слой со всеми настройками и сдвигает копию на 0,5 с вперёд или ставит сразу после оригинала, если места в треке недостаточно. Кнопка «корзина» удаляет активный слой; последний слой удалить нельзя.",
          "Лента вкладок слоёв прокручивается по горизонтали. Потяните её левой кнопкой мыши или используйте колесо мыши над ней; клик без движения выбирает вкладку, а движение больше нескольких пикселей прокручивает ленту. Активная вкладка автоматически прокручивается в видимую область, а кнопки добавления, дублирования и удаления остаются закреплёнными справа.",
          "Блок «Размещение» задаёт минимальную и максимальную частоту, время старта и длительность. Рамку можно двигать, менять её размер за восемь маркеров и перемещать числовыми полями.",
          "«Авто-пропорции» подбирают длительность слоя под пропорции рисунка на линейной шкале частот.",
          "Повторный клик по активной кнопке режима выбирает None: рамка и сигнал исчезают, но слой остаётся в проекте. Выбор любого режима возвращает слой.",
          "Переключатель «Слой участвует в миксе» выключает слой (Mute). Выключенный слой не встраивается, не экспортируется и не показывается. Вкладка помечается Mute.",
          "**Solo** оставляет в плеере только сигналы слоёв; **Bypass** — только обработанную подложку. Пока Bypass включён, экспортируется чистая подложка без слоёв.",
          "**Flip H** разворачивает слой во времени; **Flip V** инвертирует частоты. Ни то, ни другое не меняет сохранённый текст или маску кисти.",
          "Пустые слои (пустой текст, QR или Морзе, пустая маска кисти) пропускаются и не добавляют сигнал."
        ]
      },
      {
        "kind": "h2",
        "text": "Текст"
      },
      {
        "kind": "ul",
        "items": [
          "Поле «Надпись» многострочное. Каждый перенос строки создаёт новую строку сигнала. Встроенные шрифты поддерживают базовую и расширенную латиницу, а также кириллицу.",
          "Шрифты: встроенные Russo One, Play Bold и Play, а также установленные системные шрифты. Список шрифтов помечает базовую латиницу, расширенную латиницу (немецкая и испанская диакритика), кириллицу и их сочетания. Проверяйте отсутствующие глифы в инспекторе до экспорта.",
          "Размер шрифта 36–220 px; трекинг от -4 до 24 px; межстрочный интервал 0,85–1,6; обводка 0–6 px."
        ]
      },
      {
        "kind": "h2",
        "text": "Картинка"
      },
      {
        "kind": "ul",
        "items": [
          "Форматы PNG, JPG и WEBP; загрузка кнопкой «Выбрать файл» или вставка через Ctrl+V. Если активный слой не является картинкой, создаётся новый слой; количество слоёв не ограничено.",
          "Изображение переводится в оттенки серого. Светлые пиксели дают сигнал, тёмные — тишину. Доступны инверсия, яркость, контраст и гамма.",
          "Полностью чёрное после преобразований изображение считается пустым."
        ]
      },
      {
        "kind": "h2",
        "text": "QR-код"
      },
      {
        "kind": "ul",
        "items": [
          "Поле QR принимает до 1800 байт текста UTF-8, включая кириллицу. Уровень коррекции ошибок — M.",
          "Светлые модули и тихая зона дают сигнал, тёмные модули — тишину. Для квадратных модулей используйте «Авто-пропорции»."
        ]
      },
      {
        "kind": "h2",
        "text": "Морзе"
      },
      {
        "kind": "ul",
        "items": [
          "Поддерживаются кириллица, латиница, цифры и распространённые знаки препинания. Точка — короткий штрих, тире — длинный; пробелы разделяют слова.",
          "Неподдерживаемые символы останавливают сборку слоя и попадают в предупреждение слоя."
        ]
      },
      {
        "kind": "h2",
        "text": "Кисть"
      },
      {
        "kind": "ul",
        "items": [
          "Рисование выполняется внутри рамки активного слоя. «Кисть» добавляет сигнал, «Ластик» удаляет.",
          "Формы инструмента: «Свободно» (Shift строит прямую), «Прямоугольник» и «Эллипс» (растягивание от угла к углу; Shift ограничивает квадратом или кругом).",
          "Размер кисти 2–72 px, жёсткость краёв 0–100%, интенсивность мазка 10–100%. Маска хранится как 640×180 и синтезируется тем же ISTFT-пайплайном.",
          "Каждый мазок — один шаг Undo/Redo. «Очистить рисунок» удаляет всю маску одним шагом.",
          "Рамку можно двигать за плашку, маркеры, числовые поля или Ctrl + перетаскиванием внутри рамки. Рисунок при этом сохраняется.",
          "Контур кисти показывает диаметр в экранных пикселях. Контур ластика пунктирный."
        ]
      }
    ]
  },
  "sound": {
    "title": "Звук и читаемость",
    "blocks": [
      {
        "kind": "h2",
        "text": "Частотный диапазон"
      },
      {
        "kind": "ul",
        "items": [
          "Каждый слой занимает полосу от минимальной до максимальной частоты. Диапазон 5–16 кГц обычно хорош для скрытия: он хорошо виден на спектрограмме, но менее заметен на слух.",
          "Низкие частоты 20–500 Гц воспринимаются как гул. Полоса 1–4 кГц звучит как писк и сильнее всего раздражает слух. Обе зоны отмечены цветом у шкалы частот.",
          "Минимальная частота — не ниже 20 Гц, ширина полосы — не меньше 50 Гц. Максимум ограничен половиной частоты дискретизации минус 500 Гц: 21 550 Гц при 44,1 кГц и 23 500 Гц при 48 кГц. Рамка не может выйти за этот предел.",
          "Для исходников ниже 44,1 кГц верхняя граница меньше. Апсемплинг расширяет сетку, но не возвращает потерянные частоты."
        ]
      },
      {
        "kind": "h2",
        "text": "Громкость и стерео"
      },
      {
        "kind": "ul",
        "items": [
          "**Carrier Gain** от -24 до +12 дБ: громкость подложки после фильтров, обрезки и фейдов, до микширования. Действует на Mix и Bypass, не на Solo.",
          "**Payload Gain** от -48 до 0 дБ: громкость всех слоёв. Значения около -22…-15 дБ обычно видимы, но почти не слышны.",
          "**Stereo Width** 0–100%. При 0% рисунок в центре и одинаков в L и R. При 100% левая половина уходит в L, правая — в R; в моно слышны обе половины.",
          "На краях слоя действует микро-фейд 12 мс. Синтез ISTFT: окно 2048, шаг 512, окно Hann, случайная фаза для каждого кадра. Размер FFT и окно в «Расширенных настройках» влияют только на отображение.",
          "Мягкий лимитер удерживает пики ниже 0 dBFS с целевым уровнем около -1 dBFS. При экспорте также измеряется истинный пик с передискретизацией 4×."
        ]
      },
      {
        "kind": "h2",
        "text": "Индикатор читаемости"
      },
      {
        "kind": "ul",
        "items": [
          "Индикатор над холстом показывает SNR и RMS полезного сигнала активного слоя. SNR сравнивает мощность слоя с мощностью подложки в той же полосе и временном окне слоя.",
          "**Красный (тускло):** SNR ниже 6 дБ; слой сливается с треком. Увеличьте Payload Gain или уменьшите Carrier Gain.",
          "**Жёлтый (ярко):** SNR выше 26 дБ и RMS сигнала выше -24 dBFS; слой будет отчётливо слышен. Уменьшите Payload Gain, если важна скрытность.",
          "**Зелёный (хорошо):** сбалансированный случай. Индикатор пересчитывается после каждого рендера и относится к исходному миксу, даже когда включён Codec Preview.",
          "У пустых, выключенных или отключённых слоёв индикатора нет."
        ]
      }
    ]
  },
  "view": {
    "title": "Спектрограмма и плеер",
    "blocks": [
      {
        "kind": "h2",
        "text": "Отображение"
      },
      {
        "kind": "ul",
        "items": [
          "**Шкала частот:** линейная или логарифмическая. Логарифмическая растягивает низкие частоты и сжимает высокие, как в Spek и Sonic Visualiser.",
          "**Log-компенсация** в «Расширенных настройках» заранее растягивает рисунок активного слоя по логарифмической оси. В линейном предпросмотре рисунок выглядит намеренно искажённым.",
          "**FFT** 1024–8192: больше окно — лучше разрешение по частоте, но хуже по времени. **Окно:** Hann даёт ровный рисунок; Blackman сильнее подавляет боковые лепестки, но размывает тонкие штрихи.",
          "**Палитры:** Magma, Inferno, Viridis, Grayscale и Audacity Classic. **Границы отображения** меняют только видимый диапазон дБ.",
          "**Цветовые зоны** у шкалы обозначают бас (20–500 Гц), писк (1–4 кГц) и стелс (5–16 кГц).",
          "**До / После** сравнивает исходную обрезанную подложку слева с текущим миксом справа; линию можно перетаскивать."
        ]
      },
      {
        "kind": "h2",
        "text": "Зум и панорама"
      },
      {
        "kind": "ul",
        "items": [
          "Колесо мыши над холстом масштабирует время вокруг курсора, в том числе с зажатым Shift. Ctrl, Alt или ⌘ с колесом масштабируют частоты.",
          "При увеличении времени под шкалой появляется горизонтальный скроллбар, при увеличении частот справа — вертикальный. Ползунок можно тянуть, по направляющей — кликать.",
          "Группа «сек» управляет масштабом времени, группа «Гц» — масштабом частот. Кнопка Fit сбрасывает оба масштаба.",
          "←/→ листают время, ↑/↓ — частоты в увеличенном виде. Shift ускоряет сдвиг.",
          "Панорама: Space + левая кнопка, средняя или правая кнопка, либо Alt + левая кнопка. Панорама не двигает слои.",
          "Двойной клик по пустому месту сбрасывает оба масштаба. Двойной клик по слою или линии шторки не сбрасывает."
        ]
      },
      {
        "kind": "h2",
        "text": "Codec Preview"
      },
      {
        "kind": "ul",
        "items": [
          "Открывается через «Расширенные настройки» → «Предпросмотр после сжатия». Файл не создаётся.",
          "MP3 128 и 64 kbps используют реальное кодирование и декодирование LAME в памяти. Срезы выше 16 и 14 кГц имитируют удаление верхней полосы без кодирования.",
          "График и плеер показывают выбранный сценарий, пресет можно менять на лету. Читаемость по-прежнему относится к исходному миксу.",
          "«Вернуться к миксу» выключает Codec Preview. Экспорт всегда использует микс проекта, а не предпросмотр."
        ]
      },
      {
        "kind": "h2",
        "text": "Снимок PNG"
      },
      {
        "kind": "ul",
        "items": [
          "Кнопка «Снимок PNG» в верхней панели сохраняет отрисованную спектрограмму чистым PNG с сеткой частот и времени и подписями осей, без рамок слоёв, курсора и других элементов интерфейса. Если включён режим «До / После», в снимок входят разделитель и подписи.",
          "Предлагаемое имя — <track>_spectrogram.png, где основа имени берётся из текущей подложки. PNG рендерится в двойном разрешении холста."
        ]
      },
      {
        "kind": "h2",
        "text": "Плеер"
      },
      {
        "kind": "ul",
        "items": [
          "Верхняя панель: Play/Pause, Stop, таймкод, Loop, Solo и Bypass. Клик по временной шкале или пустому месту холста перематывает воспроизведение.",
          "Loop повторяет рабочий фрагмент. Solo играет только сигналы слоёв, Bypass — только обработанную подложку. Переключатели не меняют проект."
        ]
      }
    ]
  },
  "export": {
    "title": "Экспорт и конфиденциальность",
    "blocks": [
      {
        "kind": "h2",
        "text": "Файл"
      },
      {
        "kind": "ul",
        "items": [
          "Экспорт открывается кнопкой в верхней панели или Ctrl+E. Форматы: FLAC (без потерь) или WAV PCM; 16 или 24 бита; 44,1 или 48 кГц.",
          "При смене частоты используется ресемплинг rubato; при смене битности — преобразование разрядности.",
          "Предлагаемое имя получает суффикс _encoded и выбранное расширение. Ядро защищает исходный файл от перезаписи.",
          "После экспорта показываются формат, частота, битность, размер, пик и состояние метаданных. Также вычисляются SHA-256 файла и истинный пик."
        ]
      },
      {
        "kind": "h2",
        "text": "Метаданные"
      },
      {
        "kind": "ul",
        "items": [
          "«Удалить все метаданные» включено по умолчанию. Удаляются теги исходника, обложка, кодировщик и служебные блоки.",
          "Пользовательские теги: TITLE, ARTIST, ALBUM, COMMENT, GENRE, DATE, TRACKNUMBER, ENCODER, DESCRIPTION, COPYRIGHT. Теги с пустым ключом или значением не записываются.",
          "При включённой очистке пользовательские теги записываются после неё, поэтому исходные теги не остаются. При выключенной очистке текстовые теги исходника сохраняются, а совпадающие ключи заменяются.",
          "Исходный файл не изменяется: все операции выполняются с копией."
        ]
      },
      {
        "kind": "h2",
        "text": "Чистая подложка"
      },
      {
        "kind": "ul",
        "items": [
          "Если все слои отключены или выключены через Mute, экспортируется обработанная подложка без встроенного сигнала; окно экспорта показывает уведомление.",
          "При активном Bypass экспортируется только обработанная подложка, даже если слои активны. Перед экспортом микса выключите Bypass.",
          "Обработанная подложка включает обрезку, фейды, Low-Pass, Spectral Carve, Carrier Gain и мягкий лимитер. Слои и Payload Gain в неё не входят."
        ]
      },
      {
        "kind": "h2",
        "text": "Сессия, пресеты и конфиденциальность"
      },
      {
        "kind": "ul",
        "items": [
          "Параметры проекта, слои, отображение, последний источник и язык интерфейса сохраняются в локальной сессии и восстанавливаются при следующем запуске.",
          "«Сохранить пресет» и «Загрузить пресет» сохраняют проект, отображение и параметры дрона в JSON. Пресет хранит путь к изображению, а не сам файл.",
          "Аудио, изображения, теги и локальные пресеты обрабатываются только на этом компьютере. Приложение их не загружает."
        ]
      }
    ]
  },
  "keys": {
    "title": "Горячие клавиши и управление",
    "blocks": [
      {
        "kind": "p",
        "text": "⌘ означает Command на macOS. Сочетания работают, когда главное окно активно и фокус не находится в поле ввода."
      },
      {
        "kind": "keys",
        "rows": [
          {
            "action": "Воспроизведение / Пауза",
            "keys": "Space (короткое нажатие)"
          },
          {
            "action": "Панорама по времени и частотам",
            "keys": "Space + перетаскивание левой кнопкой"
          },
          {
            "action": "Панорама",
            "keys": "Средняя или правая кнопка мыши; Alt + левая кнопка"
          },
          {
            "action": "Зум времени",
            "keys": "Колесо мыши или Shift + колесо мыши над холстом"
          },
          {
            "action": "Зум частот",
            "keys": "Ctrl, Alt или ⌘ + колесо мыши над холстом"
          },
          {
            "action": "Сдвиг по времени",
            "keys": "←/→ при зуме времени"
          },
          {
            "action": "Сдвиг по частотам",
            "keys": "↑/↓ при зуме частот"
          },
          {
            "action": "Ускоренный сдвиг",
            "keys": "Shift + стрелки"
          },
          {
            "action": "Точное перетаскивание",
            "keys": "Shift + рамка слоя, ползунки, числовые поля"
          },
          {
            "action": "Прокрутка вкладок слоёв",
            "keys": "Потянуть ленту вкладок по горизонтали или использовать колесо мыши над ней"
          },
          {
            "action": "Прямая линия кистью",
            "keys": "Shift при клике или ведении в режиме «Свободно»"
          },
          {
            "action": "Квадрат или круг",
            "keys": "Shift при растягивании прямоугольника или эллипса"
          },
          {
            "action": "Перемещение рамки кисти",
            "keys": "Ctrl + перетаскивание внутри рамки; также плашка, маркеры, числовые поля"
          },
          {
            "action": "Прокрутка увеличенной области",
            "keys": "Перетаскивание ползунка; клик по направляющей; стрелки, Home и End на фокусе"
          },
          {
            "action": "Сброс масштаба",
            "keys": "Двойной клик по пустому месту холста; кнопка Fit"
          },
          {
            "action": "Сброс ползунка",
            "keys": "Двойной клик по ползунку"
          },
          {
            "action": "Точная подстройка",
            "keys": "Колесо мыши над числовым полем; Shift даёт шаг 0.1×"
          },
          {
            "action": "Отменить / Повторить",
            "keys": "Ctrl+Z; Ctrl+Y или Ctrl+Shift+Z"
          },
          {
            "action": "Экспорт",
            "keys": "Ctrl+E"
          },
          {
            "action": "Открыть аудио",
            "keys": "Ctrl+O"
          },
          {
            "action": "Вставить изображение",
            "keys": "Ctrl+V"
          },
          {
            "action": "Справка",
            "keys": "F1 или кнопка «Справка»"
          },
          {
            "action": "Закрыть модальное окно",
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
        "text": "Примечания"
      },
      {
        "kind": "ul",
        "items": [
          "Undo/Redo хранит до 100 шагов. Непрерывные изменения одного ползунка объединяются в один шаг; каждый мазок кисти — отдельный шаг.",
          "Shift замедляет перетаскивание рамки в 10 раз. Ползунки с Shift используют шаг 0.1× от обычного.",
          "Space не перехватывается в полях ввода, списках и при открытом модальном окне. Если фокус в другом месте, сначала кликните по холсту.",
          "Скроллбары появляются только в увеличенном виде. Горизонтальный ползунок меняет видимый интервал времени, вертикальный — видимую полосу частот.",
          "Смена языка обновляет главное окно, диалоги, уведомления и открытое окно справки без перезапуска."
        ]
      }
    ]
  }
};
