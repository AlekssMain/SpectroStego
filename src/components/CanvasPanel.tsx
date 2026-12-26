import type {
  DisplaySettings,
  Layer,
  LoadedAudio,
  PaletteId,
  Project,
  RenderData,
} from "../types";
import type { PreviewPlayer } from "../hooks/usePlayer";
import { PALETTES } from "../lib/palettes";
import {
  clamp,
  formatBytes,
  formatKHz,
  signed,
} from "../lib/defaults";
import { SpectrogramView } from "./SpectrogramView";
import { Icon } from "./Icon";
import { IconButton, Segmented } from "./controls";

export function CanvasPanel({
  loaded,
  renderData,
  project,
  display,
  useCodec,
  rendering,
  viewStart,
  viewEnd,
  freqViewStart,
  freqViewEnd,
  selectedLayerId,
  player,
  onDisplayChange,
  onViewChange,
  onFreqViewChange,
  onResetView,
  onSpaceTap,
  onPlotSizeChange,
  onSelectLayer,
  onUpdateLayer,
  onBeginGesture,
  onOpenAdvanced,
  onExitCodec,
}: {
  loaded: LoadedAudio;
  renderData: RenderData | null;
  project: Project;
  display: DisplaySettings;
  useCodec: boolean;
  rendering: boolean;
  viewStart: number;
  viewEnd: number;
  freqViewStart: number;
  freqViewEnd: number;
  selectedLayerId: number;
  player: PreviewPlayer;
  onDisplayChange: (patch: Partial<DisplaySettings>) => void;
  onViewChange: (start: number, end: number) => void;
  onFreqViewChange: (start: number, end: number) => void;
  onResetView: () => void;
  onSpaceTap: () => void;
  onPlotSizeChange: (width: number, height: number) => void;
  onSelectLayer: (id: number) => void;
  onUpdateLayer: (id: number, patch: Partial<Layer>, coalesceKey: string) => void;
  onBeginGesture: () => void;
  onOpenAdvanced: () => void;
  onExitCodec: () => void;
}) {
  const meta = renderData?.meta ?? null;
  const zoomBy = (factor: number) => {
    const span = viewEnd - viewStart;
    const dur = meta?.durationSec ?? 1;
    const minSpan = Math.max(0.012, Math.min(0.25, 0.8 / Math.max(0.5, dur)));
    const next = clamp(span * factor, minSpan, 1);
    if (next >= 0.9995) {
      onViewChange(0, 1);
      return;
    }
    const center = viewStart + span / 2;
    const ns = clamp(center - next / 2, 0, 1 - next);
    onViewChange(ns, ns + next);
  };
  const zoomFreqBy = (factor: number) => {
    const span = freqViewEnd - freqViewStart;
    const next = clamp(span * factor, 0.025, 1);
    if (next >= 0.9995) {
      onFreqViewChange(0, 1);
      return;
    }
    const center = freqViewStart + span / 2;
    const ns = clamp(center - next / 2, 0, 1 - next);
    onFreqViewChange(ns, ns + next);
  };
  const zoomed = viewEnd - viewStart < 0.999 || freqViewEnd - freqViewStart < 0.999;
  const readability = meta?.readability;
  return (
    <section className="canvas-column" aria-label="Спектрограмма и визуализация">
      <div className="canvas-toolbar" role="toolbar" aria-label="Параметры отображения спектрограммы">
        <div className="tool-group">
          <div className="compact-select">
            <label htmlFor="palette-select">Палитра</label>
            <div className="select-wrap">
              <select
                id="palette-select"
                value={display.palette}
                onChange={(e) => onDisplayChange({ palette: e.target.value as PaletteId })}
              >
                {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
              <span className="select-chevron"><Icon name="chevron" size={13} /></span>
            </div>
          </div>
          <Segmented
            ariaLabel="Шкала оси частот"
            value={display.freqScale}
            onChange={(freqScale) => onDisplayChange({ freqScale })}
            options={[
              { value: "linear", label: "Лин.", title: "Линейная шкала частот" },
              { value: "log", label: "Log", title: "Логарифмическая шкала частот" },
            ]}
            className="segmented-compact"
          />
          <button
            type="button"
            className={`toggle-btn toolbar-toggle ${display.split ? "is-active" : ""}`}
            aria-pressed={display.split}
            title="Шторка сравнения: исходный спектр слева, итоговый микс справа"
            onClick={() => onDisplayChange({ split: !display.split })}
          >
            <Icon name="sliders" size={15} />
            <span>До / После</span>
          </button>
        </div>
        <div className="tool-group tool-group-right">
          <div className="zoom-group" role="group" aria-label="Масштаб времени">
            <span className="zoom-axis-label" aria-hidden="true">сек</span>
            <IconButton icon="zoomOut" label="Уменьшить масштаб времени" onClick={() => zoomBy(1.28)} disabled={viewEnd - viewStart >= 0.999} />
            <IconButton icon="zoomIn" label="Увеличить масштаб времени" onClick={() => zoomBy(0.78)} />
            <IconButton icon="fit" label="Показать весь фрагмент" onClick={onResetView} disabled={!zoomed} />
          </div>
          <div className="zoom-group" role="group" aria-label="Масштаб частот">
            <span className="zoom-axis-label" aria-hidden="true">Гц</span>
            <IconButton icon="zoomOut" label="Уменьшить масштаб частот" onClick={() => zoomFreqBy(1.28)} disabled={freqViewEnd - freqViewStart >= 0.999} />
            <IconButton icon="zoomIn" label="Увеличить масштаб частот" onClick={() => zoomFreqBy(0.78)} />
          </div>
          <button type="button" className="btn btn-quiet btn-small advanced-trigger" onClick={onOpenAdvanced}>
            <Icon name="sliders" size={15} />
            <span>Расширенные</span>
          </button>
        </div>
      </div>

      {useCodec && meta?.activePreview === "codec" && meta.codec && (
        <div className="codec-banner" role="status">
          <span className="codec-banner-icon"><Icon name="headphones" size={16} /></span>
          <div className="codec-banner-copy">
            <strong>Codec Preview: {meta.codec.codec}</strong>
            <span>
              {meta.codec.bitrateKbps > 0
                ? `PCM ${formatBytes(meta.codec.sourceKb * 1024)} → MP3 ${formatBytes(meta.codec.encodedKb * 1024)}. График и плеер показывают декодированный файл.`
                : `PCM ${formatBytes(meta.codec.sourceKb * 1024)} → только срез спектра. Аудио не кодируется, имитируется потеря верхней полосы.`}
            </span>
          </div>
          <button type="button" className="btn btn-secondary btn-small" onClick={onExitCodec}>Вернуться к миксу</button>
        </div>
      )}

      <div className="canvas-wrap">
        <SpectrogramView
          loaded={loaded}
          renderData={renderData}
          project={project}
          display={display}
          viewStart={viewStart}
          viewEnd={viewEnd}
          freqViewStart={freqViewStart}
          freqViewEnd={freqViewEnd}
          selectedLayerId={selectedLayerId}
          player={player}
          onPlotSizeChange={onPlotSizeChange}
          onSelectLayer={onSelectLayer}
          onUpdateLayer={onUpdateLayer}
          onBeginGesture={onBeginGesture}
          onViewChange={onViewChange}
          onFreqViewChange={onFreqViewChange}
          onSpaceTap={onSpaceTap}
          onSplitPosChange={(pos) => onDisplayChange({ splitPos: pos })}
        />
        {readability && (
          <div
            className={`readability-badge level-${readability.level}`}
            role="status"
            aria-live="polite"
            title={`SNR в полосе слоя: ${signed(readability.snrDb, 1)} дБ. RMS полезного сигнала: ${signed(readability.payloadDbfs, 1)} dBFS.${useCodec ? " Оценка относится к исходному миксу до сжатия." : ""}`}
          >
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>{readability.label}</strong>
              <span className="numeric">
                SNR {signed(readability.snrDb, 1)} дБ · {signed(readability.payloadDbfs, 1)} dBFS
                {useCodec && meta?.activePreview === "codec" ? " · до сжатия" : ""}
              </span>
            </div>
          </div>
        )}
        {!meta && (
          <div className="canvas-loading-note" role="status">Первый рендер: подбираю разрешение под ширину графика…</div>
        )}
      </div>

      <footer className="canvas-status">
        <div className="zone-legend" aria-label="Цветовая разметка частот">
          <span><i className="zone-bass" /> бас 20-500 Гц</span>
          <span><i className="zone-warn" /> писк 1-4 кГц</span>
          <span><i className="zone-stealth" /> стелс 5-16 кГц</span>
        </div>
        <div className="status-metrics">
          {meta && (
            <>
              <span className="numeric">{formatKHz(meta.sampleRate)}</span>
              <span className="numeric">FFT {display.fftSize} · {display.windowKind === "hann" ? "Hann" : "Blackman"}</span>
              <span className="numeric render-time" title="Время последнего фонового рендера">
                {meta.renderMs.toFixed(0)} мс
              </span>
            </>
          )}
          {rendering && <span className="status-rendering">обновляю…</span>}
        </div>
      </footer>
    </section>
  );
}
