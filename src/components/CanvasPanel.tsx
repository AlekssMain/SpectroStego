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
import { useI18n } from "../i18n";
import { codecLabel, readabilityLabel } from "../i18n/backend";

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
  snapshotRef,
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
  snapshotRef: { current: (() => string | null) | null };
  onPlotSizeChange: (width: number, height: number) => void;
  onSelectLayer: (id: number) => void;
  onUpdateLayer: (id: number, patch: Partial<Layer>, coalesceKey: string) => void;
  onBeginGesture: () => void;
  onOpenAdvanced: () => void;
  onExitCodec: () => void;
}) {
  const { t } = useI18n();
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
    <section className="canvas-column" aria-label={t("Spectrogram and visualization")}>
      <div className="canvas-toolbar" role="toolbar" aria-label={t("Spectrogram display options")}>
        <div className="tool-group">
          <div className="compact-select">
            <label htmlFor="palette-select">{t("Palette")}</label>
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
            ariaLabel={t("Frequency axis scale")}
            value={display.freqScale}
            onChange={(freqScale) => onDisplayChange({ freqScale })}
            options={[
              { value: "linear", label: t("Lin."), title: t("Linear frequency scale") },
              { value: "log", label: "Log", title: t("Logarithmic frequency scale") },
            ]}
            className="segmented-compact"
          />
          <button
            type="button"
            className={`toggle-btn toolbar-toggle ${display.split ? "is-active" : ""}`}
            aria-pressed={display.split}
            title={t("Comparison curtain: source spectrum on the left, final mix on the right")}
            onClick={() => onDisplayChange({ split: !display.split })}
          >
            <Icon name="sliders" size={15} />
            <span>{t("Before / After")}</span>
          </button>
        </div>
        <div className="tool-group tool-group-right">
          <div className="zoom-group" role="group" aria-label={t("Time zoom")}>
            <span className="zoom-axis-label" aria-hidden="true">{t("sec")}</span>
            <IconButton icon="zoomOut" label={t("Zoom out time")} onClick={() => zoomBy(1.28)} disabled={viewEnd - viewStart >= 0.999} />
            <IconButton icon="zoomIn" label={t("Zoom in time")} onClick={() => zoomBy(0.78)} />
            <IconButton icon="fit" label={t("Show the whole range")} onClick={onResetView} disabled={!zoomed} />
          </div>
          <div className="zoom-group" role="group" aria-label={t("Frequency zoom")}>
            <span className="zoom-axis-label" aria-hidden="true">{t("Hz")}</span>
            <IconButton icon="zoomOut" label={t("Zoom out frequency")} onClick={() => zoomFreqBy(1.28)} disabled={freqViewEnd - freqViewStart >= 0.999} />
            <IconButton icon="zoomIn" label={t("Zoom in frequency")} onClick={() => zoomFreqBy(0.78)} />
          </div>
          <button type="button" className="btn btn-quiet btn-small advanced-trigger" onClick={onOpenAdvanced}>
            <Icon name="sliders" size={15} />
            <span>{t("Advanced")}</span>
          </button>
        </div>
      </div>

      {useCodec && meta?.activePreview === "codec" && meta.codec && (
        <div className="codec-banner" role="status">
          <span className="codec-banner-icon"><Icon name="headphones" size={16} /></span>
          <div className="codec-banner-copy">
            <strong>Codec Preview: {codecLabel(meta.codec, t)}</strong>
            <span>
              {meta.codec.bitrateKbps > 0
                ? t("PCM {source} → MP3 {encoded}. The chart and player show the decoded file.", {
                    source: formatBytes(meta.codec.sourceKb * 1024),
                    encoded: formatBytes(meta.codec.encodedKb * 1024),
                  })
                : t("PCM {source} → spectrum cutoff only. Audio is not encoded; the upper-band loss is simulated.", {
                    source: formatBytes(meta.codec.sourceKb * 1024),
                  })}
            </span>
          </div>
          <button type="button" className="btn btn-secondary btn-small" onClick={onExitCodec}>{t("Back to mix")}</button>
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
          snapshotRef={snapshotRef}
        />
        {readability && (
          <div
            className={`readability-badge level-${readability.level}`}
            role="status"
            aria-live="polite"
            title={`${t("Band SNR for the layer: {snr} dB. Payload RMS: {rms} dBFS.", { snr: signed(readability.snrDb, 1), rms: signed(readability.payloadDbfs, 1) })}${useCodec ? ` ${t("The estimate refers to the original mix before compression.")}` : ""}`}
          >
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>{readabilityLabel(readability.level, t)}</strong>
              <span className="numeric">
                {t("SNR {snr} dB · {rms} dBFS", { snr: signed(readability.snrDb, 1), rms: signed(readability.payloadDbfs, 1) })}
                {useCodec && meta?.activePreview === "codec" ? ` · ${t("before compression")}` : ""}
              </span>
            </div>
          </div>
        )}
        {!meta && (
          <div className="canvas-loading-note" role="status">{t("First render: fitting resolution to the chart width…")}</div>
        )}
      </div>

      <footer className="canvas-status">
        <div className="zone-legend" aria-label={t("Frequency color zones")}>
          <span><i className="zone-bass" /> {t("bass 20-500 Hz")}</span>
          <span><i className="zone-warn" /> {t("squeak 1-4 kHz")}</span>
          <span><i className="zone-stealth" /> {t("stealth 5-16 kHz")}</span>
        </div>
        <div className="status-metrics">
          {meta && (
            <>
              <span className="numeric">{formatKHz(meta.sampleRate)}</span>
              <span className="numeric">FFT {display.fftSize} · {display.windowKind === "hann" ? "Hann" : "Blackman"}</span>
              <span className="numeric render-time" title={t("Last background render time")}>
                {t("{ms} ms", { ms: meta.renderMs.toFixed(0) })}
              </span>
            </>
          )}
          {rendering && <span className="status-rendering">{t("updating…")}</span>}
        </div>
      </footer>
    </section>
  );
}
