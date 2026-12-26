import type { CodecMeta } from "../types";
import { translate, type Translator, type UiKey } from ".";

export function readabilityLabel(level: string, t: Translator): string {
  if (level === "dim") return t("Too dim: blends into the track background");
  if (level === "bright") return t("Too bright: clearly audible");
  if (level === "good") return t("Excellent readability");
  return t("No data");
}

export function codecLabel(meta: CodecMeta, t: Translator): string {
  if (meta.bitrateKbps > 0) {
    return t("MP3 (LAME {bitrate} kbps, Joint Stereo)", { bitrate: meta.bitrateKbps });
  }
  const cutoff = meta.codec.match(/(\d+)/);
  return cutoff
    ? t("Simulated cutoff above {hz} Hz", { hz: Number(cutoff[1]) })
    : t("Upper-band cutoff simulation");
}

export function codecNote(meta: CodecMeta, t: Translator): string {
  return meta.bitrateKbps > 0
    ? t("Actual encoding and decoding in memory. The readability estimate below refers to the original mix.")
    : t("Audio is not encoded. A steep upper-band cutoff typical for messengers and voice modes is simulated.");
}

const EXACT_MESSAGES: Record<string, UiKey> = {
  "DSP-ядро недоступно": "DSP core is unavailable",
  "В файле нет аудиодорожки": "The file contains no audio track",
  "Файл не содержит декодируемых сэмплов": "The file contains no decodable samples",
  "Пустой растровый слой": "Empty raster layer",
  "Диапазон частот слишком узок для FFT-синтеза": "Frequency range is too narrow for FFT synthesis",
  "Некорректный диапазон частот": "Invalid frequency range",
  "Диапазон частот слишком узок: минимум 50 Гц": "Frequency range is too narrow: minimum 50 Hz",
  "Апсемплинг доступен только до 44 100 или 48 000 Гц": "Upsampling is available only up to 44 100 or 48 000 Hz",
  "Аудио ещё не загружено": "Audio is not loaded yet",
  "Сначала загрузите аудио или создайте дрон": "Load audio or create a drone first",
  "Нет аудио": "No audio",
  "Подложка не подготовлена": "Carrier is not prepared",
  "Микс ещё не готов": "The mix is not ready yet",
  "Сначала загрузите аудио": "Load audio first",
  "Codec Preview не готов": "Codec Preview is not ready",
  "Неизвестный режим воспроизведения": "Unknown playback mode",
  "Нет аудио для экспорта": "No audio for export",
  "Нельзя перезаписать исходный аудиофайл. Выберите другое имя, например с суффиксом _encoded.": "Cannot overwrite the source audio file. Choose another name, for example with the _encoded suffix.",
  "не удалось подготовить один из слоёв": "Failed to prepare one of the layers",
  "Поддерживаются только 16 и 24 бит": "Only 16 and 24 bits are supported",
  "Не удалось создать WAV-файл": "Could not create WAV file",
  "Ошибка записи WAV 16-bit": "WAV 16-bit write error",
  "Ошибка записи WAV 24-bit": "WAV 24-bit write error",
  "Не удалось завершить WAV-файл": "Could not finalize WAV file",
  "FLAC поддерживает 16 или 24 бит": "FLAC supports 16 or 24 bits",
  "Не удалось записать FLAC-файл": "Could not write FLAC file",
  "Не удалось открыть файл для обработки метаданных": "Could not open the file for metadata processing",
  "Не удалось определить тип выходного файла": "Could not determine the output file type",
  "Не удалось разобрать контейнер выходного файла": "Could not parse the output file container",
  "Не удалось определить формат": "Could not determine the format",
  "Не удалось прочитать метаданные": "Could not read metadata",
  "Глубина цвета должна быть 16 или 24 бит": "Bit depth must be 16 or 24 bits",
  "Частота дискретизации экспорта: 44 100 или 48 000 Гц": "Export sample rate: 44 100 or 48 000 Hz",
  "Формат экспорта: FLAC или WAV": "Export format: FLAC or WAV",
  "Ресемплинг для экспорта": "Export resampling",
  "Codec Preview поддерживает частоту 44.1 или 48 кГц": "Codec Preview supports 44.1 or 48 kHz only",
  "LAME: не удалось создать кодировщик": "LAME: could not create the encoder",
  "LAME вернул пустой поток": "LAME returned an empty stream",
  "Декодирование MP3 после LAME": "MP3 decoding after LAME",
  "Не удалось загрузить шрифт: файл повреждён или не поддерживается": "Could not load the font: the file is damaged or unsupported",
  "Встроенный шрифт недоступен": "The built-in font is unavailable",
  "Файл шрифта слишком большой": "The font file is too large",
  "Введите текст для слоя": "Enter text for the layer",
  "Текст получился пустым: проверьте размер шрифта и глифы": "The text is empty: check the font size and glyphs",
  "Изображение пустое": "The image is empty",
  "Изображение не загружено": "The image is not loaded",
  "Файл изображения больше 80 МБ": "The image file is larger than 80 MB",
  "Не удалось декодировать изображение. Поддерживаются PNG, JPG, WEBP.": "Could not decode the image. PNG, JPG and WEBP are supported.",
  "После преобразований изображение полностью чёрное": "After processing, the image is completely black",
  "Введите текст или ссылку для QR-кода": "Enter text or a link for the QR code",
  "Слишком длинные данные для QR-кода (максимум около 1800 байт)": "Data is too long for a QR code (about 1800 bytes maximum)",
  "Введите текст для азбуки Морзе": "Enter text for Morse code",
  "Маска кисти повреждена: ошибка декодирования": "The brush mask is damaged: decoding error",
  "Режим слоя не выбран": "The layer mode is not selected",
  "В буфере обмена нет изображения. Скопируйте PNG/JPG и повторите вставку.": "The clipboard contains no image. Copy a PNG/JPG and paste again.",
  "Повреждённые данные изображения в буфере обмена": "Corrupted image data in the clipboard",
  "Файл слишком большой для JSON-пресета (лимит 8 МБ)": "File is too large for a JSON preset (limit 8 MB)",
  "Файл снимка должен иметь расширение .png": "The snapshot file must have a .png extension",
  "Некорректный формат PNG-снимка": "Invalid PNG snapshot format",
  "PNG-снимок превышает допустимый размер": "PNG snapshot exceeds the allowed size",
  "Некорректные данные PNG-снимка": "Invalid PNG snapshot data",
};

type Vars = Record<string, string | number>;
type Loc = (value: string) => string;
interface Rule {
  re: RegExp;
  key: UiKey;
  vars: (match: RegExpMatchArray, loc: Loc) => Vars;
}

const RULES: Rule[] = [
  { re: /^Не удалось загрузить аудио: ([\s\S]+)$/, key: "Could not load audio: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Фоновая задача загрузки аудио: ([\s\S]+)$/, key: "Background audio loading task: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось создать дрон: ([\s\S]+)$/, key: "Could not create carrier: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Фоновая задача генератора дрона: ([\s\S]+)$/, key: "Background drone generation task: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось изменить частоту дискретизации: ([\s\S]+)$/, key: "Could not change sample rate: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Фоновая задача ресемплинга: ([\s\S]+)$/, key: "Background resampling task: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Фоновая задача рендера: ([\s\S]+)$/, key: "Background render task: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Фоновая задача плеера: ([\s\S]+)$/, key: "Background player task: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ошибка экспорта: ([\s\S]+)$/, key: "Export failed: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Фоновая задача экспорта: ([\s\S]+)$/, key: "Background export task: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Сканирование шрифтов: ([\s\S]+)$/, key: "Font scan: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Проверка глифов: ([\s\S]+)$/, key: "Glyph check: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Буфер обмена недоступен: ([\s\S]+)$/, key: "Clipboard is unavailable: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось создать временную папку: ([\s\S]+)$/, key: "Could not create the temporary folder: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось сохранить изображение из буфера: ([\s\S]+)$/, key: "Could not save the clipboard image: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Фоновая задача буфера обмена: ([\s\S]+)$/, key: "Background clipboard task: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Папка не существует: ([\s\S]+)$/, key: "Folder does not exist: {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^Файл недоступен: ([\s\S]+)$/, key: "File is unavailable: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось прочитать файл: ([\s\S]+)$/, key: "Could not read the file: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось открыть окно справки: ([\s\S]+)$/, key: "Could not open the help window: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось обновить заголовок справки: ([\s\S]+)$/, key: "Could not update the help window title: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ошибка декодирования PNG: ([\s\S]+)$/, key: "PNG decoding error: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось сохранить PNG-снимок: ([\s\S]+)$/, key: "Could not save the PNG snapshot: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось открыть файл ([\s\S]+)$/, key: "Could not open file {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^Не удалось открыть ([\s\S]+)$/, key: "Could not open {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^Формат файла не распознан: ([\s\S]+)$/, key: "File format not recognized: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Кодек не поддерживается: ([\s\S]+)$/, key: "Codec not supported: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ошибка чтения потока: ([\s\S]+)$/, key: "Stream read error: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось декодировать аудио: ([\s\S]+)$/, key: "Could not decode audio: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ресемплер: ([\s\S]+)$/, key: "Resampler: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ошибка ресемплинга: ([\s\S]+)$/, key: "Resampling error: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ошибка завершения ресемплинга: ([\s\S]+)$/, key: "Resampling finalization error: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Максимальная частота выше безопасного предела ([\d.,]+) Гц \(Найквист минус 500 Гц\)$/, key: "Maximum frequency exceeds the safe limit of {hz} Hz (Nyquist minus 500 Hz)", vars: (m) => ({ hz: m[1] }) },
  { re: /^Слой (\d+): штрихи тоньше разрешения FFT \(([\d.,]+) Гц\)\. Уменьшите FFT, увеличьте диапазон частот или толщину\.$/, key: "Layer {layer}: strokes are thinner than the FFT resolution ({hz} Hz). Reduce FFT size, widen the frequency range or increase stroke width.", vars: (m) => ({ layer: m[1], hz: m[2] }) },
  { re: /^Слой (\d+): некорректная позиция или длительность$/, key: "Layer {layer}: invalid position or duration", vars: (m) => ({ layer: m[1] }) },
  { re: /^Слой (\d+) начинается за пределами рабочего фрагмента$/, key: "Layer {layer} starts outside the working range", vars: (m) => ({ layer: m[1] }) },
  { re: /^Слой (\d+) выходит за границу рабочего фрагмента и будет обрезан при экспорте$/, key: "Layer {layer} extends beyond the working range and will be trimmed on export", vars: (m) => ({ layer: m[1] }) },
  { re: /^Слой (\d+): ([\s\S]+)$/, key: "Layer {layer}: {error}", vars: (m, loc) => ({ layer: m[1], error: loc(m[2]) }) },
  { re: /^Лимитер смягчил пики на ([\d.,]+) дБ: пик до лимитера ([\d.,]+) dBFS$/, key: "The limiter reduced peaks by {reduction} dB: peak before limiting was {peak} dBFS", vars: (m) => ({ reduction: m[1], peak: m[2] }) },
  { re: /^Codec Preview недоступен: ([\s\S]+)$/, key: "Codec Preview is unavailable: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Экспорт остановлен, чтобы не потерять данные: ([\s\S]+)$/, key: "Export stopped to avoid data loss: {reason}", vars: (m, loc) => ({ reason: loc(m[1]) }) },
  { re: /^Конфигурация FLAC: ([\s\S]+)$/, key: "FLAC configuration: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ошибка кодирования FLAC: ([\s\S]+)$/, key: "FLAC encoding error: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Ошибка сериализации FLAC: ([\s\S]+)$/, key: "FLAC serialization error: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Неизвестный формат экспорта: ([\s\S]+)$/, key: "Unknown export format: {format}", vars: (m) => ({ format: m[1] }) },
  { re: /^Неизвестный тег: ([\s\S]+)$/, key: "Unknown tag: {tag}", vars: (m) => ({ tag: m[1] }) },
  { re: /^Тег ([\s\S]+) не поддерживается библиотекой метаданных$/, key: "Tag {tag} is not supported by the metadata library", vars: (m) => ({ tag: m[1] }) },
  { re: /^Не удалось сохранить метаданные: ([\s\S]+)$/, key: "Could not save metadata: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Не удалось прочитать ([\s\S]+) для контрольной суммы$/, key: "Could not read {path} for checksum", vars: (m) => ({ path: m[1] }) },
  { re: /^Папка для экспорта не существует: ([\s\S]+)$/, key: "Export folder does not exist: {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^Нет прав на запись в ([\s\S]+): ([\s\S]+)$/, key: "No write permission for {path}: {error}", vars: (m, loc) => ({ path: m[1], error: loc(m[2]) }) },
  { re: /^MP3-пресет ([\s\S]+) kbps не поддерживается$/, key: "MP3 preset {bitrate} kbps is not supported", vars: (m) => ({ bitrate: m[1] }) },
  { re: /^Неизвестный пресет Codec Preview: ([\s\S]+)$/, key: "Unknown Codec Preview preset: {preset}", vars: (m) => ({ preset: m[1] }) },
  { re: /^Не удалось записать ([\s\S]+)$/, key: "Could not write {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^Шрифт не найден: ([\s\S]+)$/, key: "Font not found: {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^Нет доступа к шрифту ([\s\S]+)$/, key: "No access to the font {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^В выбранном шрифте нет глифов: ([\s\S]+)\. Выберите другой шрифт\.$/, key: "The selected font lacks glyphs: {glyphs}. Choose another font.", vars: (m) => ({ glyphs: m[1] }) },
  { re: /^Файл изображения не найден: ([\s\S]+)$/, key: "Image file not found: {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^Не удалось прочитать изображение: ([\s\S]+)$/, key: "Could not read the image: {path}", vars: (m) => ({ path: m[1] }) },
  { re: /^QR-код не помещается в допустимую версию: ([\s\S]+)$/, key: "The QR code does not fit an allowed version: {error}", vars: (m, loc) => ({ error: loc(m[1]) }) },
  { re: /^Символ «([\s\S])» не поддерживается азбукой Морзе$/, key: "Character «{char}» is not supported by Morse code", vars: (m) => ({ char: m[1] }) },
  { re: /^Маска кисти повреждена: ожидалось (\d+) байт$/, key: "The brush mask is damaged: {bytes} bytes expected", vars: (m) => ({ bytes: m[1] }) },
];

export function localizeBackend(text: string, depth = 0): string {
  if (depth > 6) return text;
  const exact = EXACT_MESSAGES[text];
  if (exact) return translate(exact);
  const loc: Loc = (value) => localizeBackend(value, depth + 1);
  for (const rule of RULES) {
    const match = text.match(rule.re);
    if (match) return translate(rule.key, rule.vars(match, loc));
  }
  return text;
}
