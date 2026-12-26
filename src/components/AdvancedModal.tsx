import type { DisplaySettings, Layer, RenderMeta } from "../types";
import { formatBytes, hexSeed, signed } from "../lib/defaults";
import { Modal } from "./Modal";
import { SelectField, Slider, Toggle } from "./controls";
import { Icon } from "./Icon";

export function AdvancedModal({
  open,
  display,
  activeLayer,
  phaseSeed,
  meta,
  useCodec,
  onClose,
  onDisplayChange,
  onReseedPhase,
  onLogCompensate,
  onStartCodec,
  onExitCodec,
}: {
  open: boolean;
  display: DisplaySettings;
  activeLayer: Layer | null;
  phaseSeed: number;
  meta: RenderMeta | null;
  useCodec: boolean;
  onClose: () => void;
  onDisplayChange: (patch: Partial<DisplaySettings>) => void;
  onReseedPhase: () => void;
  onLogCompensate: (layerId: number, value: boolean) => void;
  onStartCodec: () => void;
  onExitCodec: () => void;
}) {
  return (
    <Modal
      open={open}
      title="Расширенные настройки"
      subtitle="Анализ спектрограммы, фаза синтеза и проверка стойкости к сжатию."
      onClose={onClose}
      width={650}
      footer={
        <>
          <span className="modal-foot-note">Базовые параметры остаются на главном экране.</span>
          <div className="modal-foot-actions">
            <button type="button" className="btn btn-primary" onClick={onClose}>Готово</button>
          </div>
        </>
      }
    >
      <div className="advanced-form">
        <section className="advanced-section">
          <h3><span>01</span> Анализ спектрограммы</h3>
          <div className="form-grid-2">
            <SelectField
              label="Размер окна FFT (отображение)"
              value={display.fftSize}
              onChange={(v) => onDisplayChange({ fftSize: Number(v) as DisplaySettings["fftSize"] })}
              hint="Больше окно: выше разрешение по частоте, но ниже по времени. 2048 подходит для большинства треков."
            >
              <option value={1024}>1024 · быстрый обзор</option>
              <option value={2048}>2048 · баланс</option>
              <option value={4096}>4096 · детали по частоте</option>
              <option value={8192}>8192 · максимальная точность</option>
            </SelectField>
            <SelectField
              label="Оконная функция"
              value={display.windowKind}
              onChange={(v) => onDisplayChange({ windowKind: v as DisplaySettings["windowKind"] })}
              hint="Hann даёт ровный рисунок. Blackman подавляет боковые лепестки, но сильнее размывает тонкие штрихи."
            >
              <option value="hann">Hann</option>
              <option value="blackman">Blackman</option>
            </SelectField>
          </div>
          <div className="form-grid-2">
            <Slider
              label="Нижняя граница отображения"
              value={display.dbFloor}
              min={-120}
              max={-45}
              step={1}
              defaultValue={-82}
              onChange={(v) => onDisplayChange({ dbFloor: v, dbCeil: Math.max(display.dbCeil, v + 10) })}
              format={(v) => `${Math.round(v)} дБ`}
              hint="Всё тише этого уровня станет фоном палитры."
            />
            <Slider
              label="Верхняя граница отображения"
              value={display.dbCeil}
              min={-35}
              max={0}
              step={1}
              defaultValue={-8}
              onChange={(v) => onDisplayChange({ dbCeil: Math.max(v, display.dbFloor + 10) })}
              format={(v) => `${Math.round(v)} дБ`}
              hint="Яркость самых громких участков. На файл и громкость не влияет."
            />
          </div>
        </section>

        <section className="advanced-section">
          <h3><span>02</span> Фаза ISTFT</h3>
          <div className="phase-row">
            <div>
              <span className="field-label">Случайная фаза для каждого кадра</span>
              <p className="hint">Синтез: ISTFT 2048, шаг 512, Hann, микро-фейд 12 мс. Seed: <strong className="mono">{hexSeed(phaseSeed)}</strong></p>
            </div>
            <button type="button" className="btn btn-secondary btn-small" onClick={onReseedPhase}>
              <Icon name="reset" size={15} /> Сменить фазу
            </button>
          </div>
          <p className="hint">Новый seed пересобирает буферы слоёв. Это помогает, если на слух заметен тональный призвук от случайных фаз.</p>
        </section>

        <section className="advanced-section">
          <h3><span>03</span> Компенсация Log-шкалы</h3>
          {activeLayer ? (
            <Toggle
              checked={activeLayer.logCompensate}
              onChange={(v) => onLogCompensate(activeLayer.id, v)}
              label={`Растянуть рисунок для активного слоя (${activeLayer.name})`}
              hint="Верхняя часть изображения заранее растягивается по логарифму частот. В лог-анализаторах (Spek, Sonic Visualiser) буквы выглядят ровнее. В линейном предпросмотре рисунок намеренно искажён."
            />
          ) : (
            <p className="hint">Добавьте слой, чтобы настроить компенсацию.</p>
          )}
        </section>

        <section className="advanced-section">
          <h3><span>04</span> Предпросмотр после сжатия</h3>
          <p className="hint">
            Микс кодируется в MP3 128 kbps (LAME, Joint Stereo) и сразу декодируется в памяти. График, читаемость и плеер переключаются на то, что услышит игрок после мессенджера.
          </p>
          {useCodec && meta?.codec ? (
            <div className="codec-result">
              <div>
                <strong>Активен: {meta.codec.codec}</strong>
                <p>PCM {formatBytes(meta.codec.sourceKb * 1024)} → MP3 {formatBytes(meta.codec.encodedKb * 1024)} · читаемость: {meta.readability?.label ?? "нет данных"}</p>
              </div>
              <button type="button" className="btn btn-secondary btn-small" onClick={onExitCodec}>Вернуться к оригиналу</button>
            </div>
          ) : (
            <div className="codec-start">
              <button type="button" className="btn btn-secondary" onClick={onStartCodec}>
                <Icon name="headphones" size={16} /> Предпросмотр после сжатия (MP3 128 kbps)
              </button>
              <span className="hint">Файл на диске не создаётся.</span>
            </div>
          )}
          {meta && useCodec && meta.activePreview === "codec" && (
            <div className="codec-metrics">
              <span>Пик после декодирования <strong className="numeric">{signed(meta.peakDb, 2)} dBFS</strong></span>
              <span>Рендер <strong className="numeric">{meta.renderMs.toFixed(0)} мс</strong></span>
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
}
