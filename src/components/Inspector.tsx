import type {
  CarrierFilters,
  ExportSettings,
  FontInfo,
  Layer,
  LoadedAudio,
  PayloadKind,
  Project,
  RenderMeta,
  WindowKind,
} from "../types";
import {
  clamp,
  formatKHz,
  layerTitle,
  maxFrequencyHz,
  PAYLOAD_LABELS,
  signed,
} from "../lib/defaults";
import { Accordion, IconButton, NumberField, Segmented, SelectField, Slider, Toggle } from "./controls";
import { Icon } from "./Icon";
import { MetadataEditor } from "./MetadataEditor";

const KEYLESS_CHANGE = "inspector-field";

function layerFileName(path: string | null): string {
  if (!path) return "";
  return path.split(/[\\/]/).pop() || path;
}

export function Inspector({
  fonts,
  fontsLoading,
  project,
  selectedLayerId,
  loaded,
  meta,
  glyphWarning,
  clipDuration,
  onSelectLayer,
  onAddLayer,
  onRemoveLayer,
  onUpdateLayer,
  onChangeKind,
  onFiltersChange,
  onSynthChange,
  onExportSettingsChange,
  onBeginGesture,
  onAutoProportion,
  onOpenImage,
  onPasteImage,
  onOpenDrone,
  onSavePreset,
  onLoadPreset,
}: {
  fonts: FontInfo[];
  fontsLoading: boolean;
  project: Project;
  selectedLayerId: number;
  loaded: LoadedAudio;
  meta: RenderMeta | null;
  glyphWarning: string[];
  clipDuration: number;
  onSelectLayer: (id: number) => void;
  onAddLayer: () => void;
  onRemoveLayer: (id: number) => void;
  onUpdateLayer: (id: number, patch: Partial<Layer>, coalesceKey?: string) => void;
  onChangeKind: (id: number, kind: PayloadKind) => void;
  onFiltersChange: (patch: Partial<CarrierFilters>, coalesceKey?: string) => void;
  onSynthChange: (patch: Partial<Pick<Project, "payloadGainDb" | "stereoWidth" | "carrierGainDb">>, coalesceKey?: string) => void;
  onExportSettingsChange: (settings: ExportSettings, coalesceKey?: string) => void;
  onBeginGesture: () => void;
  onAutoProportion: () => void;
  onOpenImage: () => void;
  onPasteImage: () => void;
  onOpenDrone: () => void;
  onSavePreset: () => void;
  onLoadPreset: () => void;
}) {
  const layer = project.layers.find((l) => l.id === selectedLayerId) ?? project.layers[0];
  const numLayer = project.layers.findIndex((l) => l.id === layer.id) + 1;
  const limits = {
    cap: maxFrequencyHz(loaded.sampleRate),
    maxStart: Math.max(0, clipDuration - 0.12),
    minDur: 0.12,
    maxDur: Math.max(0.12, clipDuration - layer.startSec),
    maxFade: Math.max(0.01, Math.min(2, clipDuration / 2)),
  };
  const update = (patch: Partial<Layer>, key?: string) => onUpdateLayer(layer.id, patch, key);
  const filters = project.filters;
  const fontsBuiltin = fonts.filter((f) => f.source === "builtin");
  const fontsSystem = fonts.filter((f) => f.source !== "builtin");
  const filePath = layer.imagePath;
  const lowPassSummary = filters.lowPassEnabled ? `ФНЧ ${formatKHz(filters.lowPassHz)}` : "ФНЧ выкл.";
  const filterSummary = `${lowPassSummary}${filters.spectralCarve ? " · Carve" : ""}`;
  const metadataSummary = project.exportSettings.stripMetadata
    ? project.exportSettings.tags.length > 0
      ? `Очистка + ${project.exportSettings.tags.length} тег.`
      : "Полная очистка"
    : project.exportSettings.tags.length > 0
      ? `Сохранение + ${project.exportSettings.tags.length} тег.`
      : "Сохранить теги";

  return (
    <aside className="inspector" aria-label="Инспектор проекта">
      <div className="inspector-scroll">
        <div className="layer-tabs-row">
          <div className="layer-tabs" role="group" aria-label="Слои контента">
            {project.layers.map((l, i) => {
              const selected = l.id === layer.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  className={`layer-tab ${selected ? "is-active" : ""}`}
                  aria-pressed={selected}
                  title={`${l.name}: ${layerTitle(l)}`}
                  onClick={() => onSelectLayer(l.id)}
                >
                  <span className="layer-tab-index numeric">{String(i + 1).padStart(2, "0")}</span>
                  <span className="layer-tab-title">{layerTitle(l)}</span>
                </button>
              );
            })}
          </div>
          <div className="layer-tab-actions">
            <IconButton icon="plus" label="Добавить слой" onClick={onAddLayer} disabled={project.layers.length >= 5} />
            <IconButton icon="trash" label="Удалить активный слой" onClick={() => onRemoveLayer(layer.id)} disabled={project.layers.length <= 1} />
          </div>
        </div>
        <p className="layer-count-hint">Слоёв: {project.layers.length} из 5. Каждый слой можно двигать и растягивать отдельно.</p>

        {meta && meta.warnings.length > 0 && (
          <div className="inspector-warnings" role="status">
            {meta.warnings.slice(0, 3).map((w, i) => (
              <div key={i}><Icon name="warning" size={14} /><span>{w}</span></div>
            ))}
            {meta.warnings.length > 3 && <span className="more-warnings">Ещё предупреждений: {meta.warnings.length - 3}</span>}
          </div>
        )}

        <section className="placement-block" aria-labelledby="placement-heading">
          <div className="section-heading">
            <h2 id="placement-heading">Размещение</h2>
            <span className="section-note numeric">{String(numLayer).padStart(2, "0")} · {PAYLOAD_LABELS[layer.kind]}</span>
          </div>
          <div className="placement-grid">
            <NumberField
              label="Мин. частота, Гц"
              value={layer.minHz}
              min={20}
              max={Math.max(20, layer.maxHz - 50)}
              step={10}
              onChange={(v) => update({ minHz: clamp(v, 20, layer.maxHz - 50) }, `${KEYLESS_CHANGE}:${layer.id}:minHz`)}
              title="Нижняя граница спектра слоя. Колесо мыши: ±10 Гц."
            />
            <NumberField
              label="Макс. частота, Гц"
              value={layer.maxHz}
              min={layer.minHz + 50}
              max={limits.cap}
              step={10}
              onChange={(v) => update({ maxHz: clamp(v, layer.minHz + 50, limits.cap) }, `${KEYLESS_CHANGE}:${layer.id}:maxHz`)}
              title={`Безопасный предел: ${Math.round(limits.cap)} Гц (Найквист минус 500 Гц). Колесо мыши: ±10 Гц.`}
            />
            <NumberField
              label="Старт, сек"
              value={layer.startSec}
              min={0}
              max={limits.maxStart}
              step={0.1}
              decimals={2}
              onChange={(v) => update({ startSec: clamp(v, 0, limits.maxStart) }, `${KEYLESS_CHANGE}:${layer.id}:start`)}
              title="Начало слоя относительно рабочего фрагмента. Колесо мыши: ±0.1 с."
            />
            <NumberField
              label="Длительность, сек"
              value={layer.durationSec}
              min={limits.minDur}
              max={limits.maxDur}
              step={0.1}
              decimals={2}
              onChange={(v) => update({ durationSec: clamp(v, limits.minDur, limits.maxDur) }, `${KEYLESS_CHANGE}:${layer.id}:duration`)}
              title="Длительность слоя. Колесо мыши: ±0.1 с."
            />
          </div>
          <div className="placement-foot">
            <span className="hint">Тяните рамку на графике. Shift: шаг 0.1×.</span>
            <button type="button" className="btn btn-quiet btn-small" onClick={onAutoProportion} disabled={layer.kind === "none" || layer.muted} title="Подобрать длительность так, чтобы пропорции рисунка на линейной спектрограмме были близки к исходным">
              <Icon name="fit" size={14} /> Авто-пропорции
            </button>
          </div>
          <div className="layer-tools-row">
            <Toggle
              checked={layer.kind !== "none" && !layer.muted}
              disabled={layer.kind === "none"}
              onChange={(v) => update({ muted: !v })}
              label="Слой участвует в миксе"
              hint="Mute: слой остаётся в проекте, но не встраивается и не экспортируется."
            />
            <div className="layer-flip-row" role="group" aria-label="Отражение слоя">
              <button
                type="button"
                className={`toggle-btn layer-flip-btn ${layer.flipH ? "is-active" : ""}`}
                aria-pressed={layer.flipH}
                disabled={layer.kind === "none"}
                onClick={() => update({ flipH: !layer.flipH })}
                title="Отразить по горизонтали: реверс во времени"
              >
                <Icon name="flipH" size={15} /><span>Flip H</span>
              </button>
              <button
                type="button"
                className={`toggle-btn layer-flip-btn ${layer.flipV ? "is-active" : ""}`}
                aria-pressed={layer.flipV}
                disabled={layer.kind === "none"}
                onClick={() => update({ flipV: !layer.flipV })}
                title="Отразить по вертикали: инверсия частот"
              >
                <Icon name="flipV" size={15} /><span>Flip V</span>
              </button>
            </div>
          </div>
        </section>

        <div className="accordion-stack">
          <Accordion
            title="Содержимое"
            summary={layerTitle(layer)}
            defaultOpen
            icon={layer.kind === "brush" ? "brush" : layer.kind === "image" ? "image" : layer.kind === "qr" ? "qr" : layer.kind === "morse" ? "morse" : "text"}
          >
            <Segmented<PayloadKind>
              ariaLabel="Тип содержимого слоя"
              value={layer.kind}
              onChange={(kind) => onChangeKind(layer.id, kind)}
              options={[
                { value: "text", label: "Текст", icon: "text" },
                { value: "image", label: "Картинка", icon: "image" },
                { value: "qr", label: "QR", icon: "qr" },
                { value: "morse", label: "Морзе", icon: "morse" },
                { value: "brush", label: "Кисть", icon: "brush" },
              ]}
              className="payload-kind-tabs"
            />

            {layer.kind === "text" && (
              <div className="content-fields">
                <div className="field-block">
                  <label htmlFor={`layer-text-${layer.id}`}>Надпись</label>
                  <textarea
                    id={`layer-text-${layer.id}`}
                    className="text-input textarea"
                    rows={3}
                    spellCheck={false}
                    placeholder="Введите текст. Можно несколько строк…"
                    value={layer.text}
                    onChange={(e) => update({ text: e.target.value }, `${KEYLESS_CHANGE}:${layer.id}:text`)}
                  />
                  <p className="hint">Перенос строки создаёт вторую строку на спектрограмме. Латиница и кириллица поддерживаются встроенными шрифтами.</p>
                </div>
                <SelectField
                  label="Шрифт"
                  value={layer.fontId}
                  onChange={(value) => update({ fontId: value })}
                  hint="Russo One и Play Bold дают самые плотные штрихи. Oswald и системные шрифты доступны в общем списке."
                >
                  <optgroup label="Встроенные гротески">
                    {fontsBuiltin.length === 0 && <option value={layer.fontId}>Загружаю шрифты…</option>}
                    {fontsBuiltin.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </optgroup>
                  {fontsSystem.length > 0 && (
                    <optgroup label={`Системные шрифты (${fontsSystem.length})`}>
                      {fontsSystem.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}{f.supportsCyrillic ? " · кириллица" : " · только латиница"}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {fontsLoading && <option value={layer.fontId}>Сканирую системные шрифты…</option>}
                </SelectField>
                {glyphWarning.length > 0 && (
                  <div className="inline-warning" role="alert">
                    <Icon name="warning" size={15} />
                    <span>В шрифте нет глифов: {glyphWarning.join(" ")}. Выберите шрифт с кириллицей или уберите эти символы.</span>
                  </div>
                )}
                <div className="slider-stack compact">
                  <Slider label="Размер шрифта" value={layer.fontSize} min={36} max={220} step={1} defaultValue={132}
                    onChange={(v) => update({ fontSize: v }, `${KEYLESS_CHANGE}:${layer.id}:fontSize`)}
                    format={(v) => `${Math.round(v)} px`} onGestureStart={onBeginGesture} />
                  <Slider label="Трекинг" value={layer.tracking} min={-4} max={24} step={0.5} defaultValue={2}
                    onChange={(v) => update({ tracking: v }, `${KEYLESS_CHANGE}:${layer.id}:tracking`)}
                    format={(v) => `${signed(v, 1)} px`} onGestureStart={onBeginGesture} />
                  <Slider label="Межстрочный интервал" value={layer.lineHeight} min={0.85} max={1.6} step={0.01} defaultValue={1.12}
                    onChange={(v) => update({ lineHeight: v }, `${KEYLESS_CHANGE}:${layer.id}:lineHeight`)}
                    format={(v) => `${v.toFixed(2)}×`} onGestureStart={onBeginGesture} />
                  <Slider label="Обводка" value={layer.outline} min={0} max={6} step={0.25} defaultValue={1.25}
                    onChange={(v) => update({ outline: v }, `${KEYLESS_CHANGE}:${layer.id}:outline`)}
                    format={(v) => `${v.toFixed(2)} px`} onGestureStart={onBeginGesture} />
                </div>
              </div>
            )}

            {layer.kind === "image" && (
              <div className="content-fields">
                <div className={`image-source-box ${filePath ? "has-file" : ""}`}>
                  <span className="image-source-icon"><Icon name="image" size={19} /></span>
                  <div className="image-source-copy">
                    <strong>{filePath ? layerFileName(filePath) : "PNG, JPG или WEBP"}</strong>
                    <span>{filePath ? "Изображение загружено" : "Перетащите файл в окно или вставьте из буфера"}</span>
                  </div>
                </div>
                <div className="button-row">
                  <button type="button" className="btn btn-secondary btn-small" onClick={onOpenImage}><Icon name="folder" size={15} /> {filePath ? "Заменить" : "Выбрать файл"}</button>
                  <button type="button" className="btn btn-secondary btn-small" onClick={onPasteImage}><Icon name="clipboard" size={15} /> Вставить (Ctrl+V)</button>
                </div>
                <Toggle checked={layer.invert} onChange={(v) => update({ invert: v })} label="Инвертировать цвета" hint="Белые участки становятся тишиной, тёмные начинают звучать." />
                <div className="slider-stack compact">
                  <Slider label="Яркость" value={Math.round(layer.brightness * 100)} min={-100} max={100} step={1} defaultValue={0}
                    onChange={(v) => update({ brightness: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:brightness`)}
                    format={(v) => `${signed(Math.round(v), 0)}%`} onGestureStart={onBeginGesture} />
                  <Slider label="Контраст" value={Math.round(layer.contrast * 100)} min={-100} max={100} step={1} defaultValue={35}
                    onChange={(v) => update({ contrast: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:contrast`)}
                    format={(v) => `${signed(Math.round(v), 0)}%`} onGestureStart={onBeginGesture} />
                  <Slider label="Гамма" value={layer.gamma} min={0.4} max={2.4} step={0.02} defaultValue={1}
                    onChange={(v) => update({ gamma: v }, `${KEYLESS_CHANGE}:${layer.id}:gamma`)}
                    format={(v) => v.toFixed(2)} onGestureStart={onBeginGesture}
                    hint="Гамма больше 1 подсвечивает светлые детали, меньше 1 усиливает тени." />
                </div>
                <p className="hint">Яркость пикселя задаёт амплитуду сигнала на соответствующей частоте. Перевод в оттенки серого выполняется автоматически.</p>
              </div>
            )}

            {layer.kind === "qr" && (
              <div className="content-fields">
                <div className="field-block">
                  <label htmlFor={`layer-qr-${layer.id}`}>Текст или ссылка для QR-кода</label>
                  <textarea
                    id={`layer-qr-${layer.id}`}
                    className="text-input textarea"
                    rows={2}
                    spellCheck={false}
                    placeholder="https://example.org/key"
                    value={layer.text}
                    onChange={(e) => update({ text: e.target.value }, `${KEYLESS_CHANGE}:${layer.id}:qrtext`)}
                  />
                </div>
                <div className="payload-note">
                  <span className="payload-note-label numeric">ECC M</span>
                  <p>Светлые модули становятся сигналом, тёмные дают тишину. Держите квадратные пропорции: нажмите «Авто-пропорции» после ввода. Размер подбирается автоматически, до 1800 байт.</p>
                </div>
              </div>
            )}

            {layer.kind === "morse" && (
              <div className="content-fields">
                <div className="field-block">
                  <label htmlFor={`layer-morse-${layer.id}`}>Сообщение азбукой Морзе</label>
                  <textarea
                    id={`layer-morse-${layer.id}`}
                    className="text-input textarea"
                    rows={2}
                    spellCheck={false}
                    placeholder="SOS SPECTRO"
                    value={layer.text}
                    onChange={(e) => update({ text: e.target.value }, `${KEYLESS_CHANGE}:${layer.id}:morsetext`)}
                  />
                </div>
                <div className="payload-note">
                  <Icon name="morse" size={17} />
                  <p>Точка кодируется коротким штрихом, тире длинным. Поддерживаются кириллица, латиница, цифры и знаки препинания. Пробел разделяет слова.</p>
                </div>
              </div>
            )}

            {layer.kind === "brush" && (
              <div className="content-fields">
                <Segmented<Layer["brushTool"]>
                  ariaLabel="Инструмент рисования"
                  value={layer.brushTool}
                  onChange={(brushTool) => update({ brushTool })}
                  options={[
                    { value: "brush", label: "Кисть", icon: "brush", title: "Добавляет сигнал по мазку" },
                    { value: "eraser", label: "Ластик", icon: "eraser", title: "Убирает сигнал с мазка" },
                  ]}
                  className="segmented-compact brush-tool-tabs"
                />
                <div className="slider-stack compact">
                  <Slider label="Размер кисти" value={layer.brushSize} min={2} max={72} step={1} defaultValue={22}
                    onChange={(v) => update({ brushSize: v }, `${KEYLESS_CHANGE}:${layer.id}:brushSize`)}
                    format={(v) => `${Math.round(v)} px`} onGestureStart={onBeginGesture} />
                  <Slider label="Жёсткость краёв" value={Math.round(layer.brushHardness * 100)} min={0} max={100} step={1} defaultValue={65}
                    onChange={(v) => update({ brushHardness: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:brushHardness`)}
                    format={(v) => `${Math.round(v)}%`} onGestureStart={onBeginGesture} />
                  <Slider label="Интенсивность мазка" value={Math.round(layer.brushOpacity * 100)} min={10} max={100} step={1} defaultValue={90}
                    onChange={(v) => update({ brushOpacity: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:brushOpacity`)}
                    format={(v) => `${Math.round(v)}%`} onGestureStart={onBeginGesture} />
                </div>
                <div className="brush-clear-row">
                  <button type="button" className="btn btn-secondary btn-small" onClick={() => update({ brushMask: "" })} disabled={!layer.brushMask}>
                    <Icon name="trash" size={15} /> Очистить рисунок
                  </button>
                </div>
                <p className="hint">Shift при клике или ведении проводит прямую от точки нажатия до курсора. Толщина задаётся в экранных пикселях на момент рисования, зум масштабирует готовый рисунок. Маска 640×180.</p>
                <p className="hint">Рамку можно двигать за плашку слоя, маркеры и числовые поля. Ctrl + перетаскивание внутри рамки тоже перемещает слой, не меняя рисунок.</p>
              </div>
            )}

            {layer.kind === "none" && (
              <div className="payload-note none-note">
                <Icon name="mute" size={17} />
                <p>Режим не выбран. Слой не встраивается и не экспортируется. Выберите режим выше, чтобы вернуть слой, или экспортируйте обработанную подложку без сигнала.</p>
              </div>
            )}
          </Accordion>

          <Accordion
            title="Синтез и громкость"
            summary={`${signed(project.carrierGainDb, 0)} / ${signed(project.payloadGainDb, 0)} дБ · ${Math.round(project.stereoWidth)}%`}
            defaultOpen
            icon="sliders"
          >
            <div className="slider-stack">
              <Slider
                label="Carrier Gain"
                value={project.carrierGainDb}
                min={-24}
                max={12}
                step={1}
                defaultValue={0}
                onChange={(v) => onSynthChange({ carrierGainDb: v }, `${KEYLESS_CHANGE}:carrierGain`)}
                format={(v) => `${signed(v, 0)} дБ`}
                onGestureStart={onBeginGesture}
                hint="Громкость исходного трека или дрона до микширования. Тихий трек можно поднять, перегруженный бас опустить; лимитер страхует пик на -1 dBFS."
              />
              <Slider
                label="Payload Gain"
                value={project.payloadGainDb}
                min={-48}
                max={0}
                step={1}
                defaultValue={-18}
                onChange={(v) => onSynthChange({ payloadGainDb: v }, `${KEYLESS_CHANGE}:gain`)}
                format={(v) => `${signed(v, 0)} дБ`}
                onGestureStart={onBeginGesture}
                hint="Оптимально: -22…-15 дБ (чётко видно на графике, почти не слышно ушам)."
              />
              <Slider
                label="Stereo Width"
                value={project.stereoWidth}
                min={0}
                max={100}
                step={1}
                defaultValue={0}
                onChange={(v) => onSynthChange({ stereoWidth: v }, `${KEYLESS_CHANGE}:width`)}
                format={(v) => `${Math.round(v)}%`}
                onGestureStart={onBeginGesture}
                hint="0%: центр, одинаково в L и R. 100%: левая половина рисунка уходит в L, правая в R. В моно слышны обе половины."
              />
            </div>
            <p className="hint synthesis-note">Фаза случайная для каждого кадра ISTFT. Микро-фейд 12 мс на краях слоя убирает щелчки. Пики микса ограничиваются мягким лимитером до -1 dBFS.</p>
          </Accordion>

          <Accordion title="Подложка: фильтры и фейды" summary={filterSummary} icon="sliders">
            <div className="content-fields">
              <div className="drone-entry">
                <div>
                  <strong>Саб-бас дрон</strong>
                  <p className="hint">Новая чистая подложка 40-110 Гц. Создание заменяет текущий проект.</p>
                </div>
                <button type="button" className="btn btn-secondary btn-small" onClick={onOpenDrone}>
                  <Icon name="wave" size={15} /> Создать дрон
                </button>
              </div>
              <Toggle
                checked={filters.lowPassEnabled}
                onChange={(v) => onFiltersChange({ lowPassEnabled: v })}
                label="Low-Pass: убрать высокие частоты"
                hint="Глобальный ФНЧ подложки. После него в верхней части спектра остаётся чистое поле для надписи."
              />
              <Slider
                label="Частота среза"
                value={filters.lowPassHz}
                min={300}
                max={2500}
                step={10}
                defaultValue={2300}
                disabled={!filters.lowPassEnabled}
                onChange={(v) => onFiltersChange({ lowPassHz: v }, `${KEYLESS_CHANGE}:lowpassHz`)}
                format={(v) => formatKHz(v)}
                onGestureStart={onBeginGesture}
              />
              <SelectField
                label="Крутизна спада"
                value={filters.lowPassSlope}
                disabled={!filters.lowPassEnabled}
                onChange={(v) => onFiltersChange({ lowPassSlope: Number(v) })}
              >
                <option value={12}>12 дБ/окт · мягкий</option>
                <option value={24}>24 дБ/окт · рекомендую</option>
                <option value={36}>36 дБ/окт · плотный</option>
                <option value={48}>48 дБ/окт · максимальный</option>
              </SelectField>
              <Toggle
                checked={filters.spectralCarve}
                onChange={(v) => onFiltersChange({ spectralCarve: v })}
                label="Spectral Carve: вырезать полосу только под слоями"
                hint="Band-stop только внутри прямоугольников активных слоёв, с затуханием около 42 дБ. Остальной спектр трека не трогается. При движении рамки подложка пересчитывается."
              />
              <div className="divider" />
              <div className="subsection-title">Обрезка и фейды</div>
              <div className="placement-grid">
                <NumberField
                  label="Начало трека, сек"
                  value={filters.trimStartSec}
                  min={0}
                  max={Math.max(0, loaded.durationSec - 0.2)}
                  step={0.1}
                  decimals={2}
                  onChange={(v) => onFiltersChange({ trimStartSec: clamp(v, 0, Math.max(0, Math.min(loaded.durationSec - 0.2, filters.trimEndSec - 0.15))) }, `${KEYLESS_CHANGE}:trimStart`)}
                />
                <NumberField
                  label="Конец трека, сек"
                  value={filters.trimEndSec <= 0 ? loaded.durationSec : filters.trimEndSec}
                  min={Math.min(loaded.durationSec, filters.trimStartSec + 0.15)}
                  max={loaded.durationSec}
                  step={0.1}
                  decimals={2}
                  onChange={(v) => onFiltersChange({ trimEndSec: clamp(v, Math.min(loaded.durationSec, filters.trimStartSec + 0.15), loaded.durationSec) }, `${KEYLESS_CHANGE}:trimEnd`)}
                />
              </div>
              <p className="hint">Рабочий фрагмент {clipDuration.toFixed(2)} с. Экспортируется только он.</p>
              <div className="form-grid-2">
                <Slider
                  label="Fade In"
                  value={filters.fadeInSec}
                  min={0}
                  max={limits.maxFade}
                  step={0.01}
                  defaultValue={0.03}
                  onChange={(v) => onFiltersChange({ fadeInSec: v }, `${KEYLESS_CHANGE}:fadeIn`)}
                  format={(v) => `${v.toFixed(2)} с`}
                  onGestureStart={onBeginGesture}
                />
                <Slider
                  label="Fade Out"
                  value={filters.fadeOutSec}
                  min={0}
                  max={limits.maxFade}
                  step={0.01}
                  defaultValue={0.04}
                  onChange={(v) => onFiltersChange({ fadeOutSec: v }, `${KEYLESS_CHANGE}:fadeOut`)}
                  format={(v) => `${v.toFixed(2)} с`}
                  onGestureStart={onBeginGesture}
                />
              </div>
              <p className="hint">Плавные фейды применяются к итоговому миксу на краях рабочего фрагмента.</p>
            </div>
          </Accordion>

          <Accordion title="Метаданные" summary={metadataSummary} icon="lock">
            <MetadataEditor
              settings={project.exportSettings}
              onChange={(settings) => onExportSettingsChange(settings, `${KEYLESS_CHANGE}:metadata`)}
              compact
            />
          </Accordion>
        </div>
      </div>
      <div className="inspector-footer">
        <div className="preset-actions">
          <button type="button" className="btn btn-secondary btn-small" onClick={onSavePreset}><Icon name="save" size={15} /> Сохранить пресет</button>
          <button type="button" className="btn btn-secondary btn-small" onClick={onLoadPreset}><Icon name="folder" size={15} /> Загрузить пресет</button>
        </div>
        <p className="autosave-note">Сессия сохраняется на этом компьютере автоматически.</p>
      </div>
    </aside>
  );
}
