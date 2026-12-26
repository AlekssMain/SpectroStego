import { useEffect, useRef, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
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
  payloadLabel,
  signed,
} from "../lib/defaults";
import { Accordion, IconButton, NumberField, Segmented, SelectField, Slider, Toggle } from "./controls";
import { Icon } from "./Icon";
import { MetadataEditor } from "./MetadataEditor";
import { useI18n, type Translator } from "../i18n";
import { localizeBackend } from "../i18n/backend";

const KEYLESS_CHANGE = "inspector-field";
const TAB_DRAG_THRESHOLD = 5;

interface TabsDragState {
  pointerId: number;
  startX: number;
  startY: number;
  startScroll: number;
  dragging: boolean;
}

function layerFileName(path: string | null): string {
  if (!path) return "";
  return path.split(/[\\/]/).pop() || path;
}

function fontSupportLabel(font: FontInfo, t: Translator): string {
  if (font.supportsCyrillic && font.supportsExtendedLatin) return t(" · Cyrillic + extended Latin");
  if (font.supportsCyrillic && font.supportsBasicLatin) return t(" · Cyrillic + Latin");
  if (font.supportsExtendedLatin) return t(" · Extended Latin (DE/ES)");
  if (font.supportsBasicLatin) return t(" · Basic Latin");
  if (font.supportsCyrillic) return t(" · Cyrillic");
  return t(" · Limited glyphs");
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
  onDuplicateLayer,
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
  onDuplicateLayer: () => void;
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
  const { t } = useI18n();
  const layer = project.layers.find((l) => l.id === selectedLayerId) ?? project.layers[0];
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabsDragRef = useRef<TabsDragState | null>(null);
  const suppressTabClickRef = useRef(false);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? Math.max(1, el.clientWidth) : 1;
      const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = dominant * unit;
      if (delta === 0) return;
      el.scrollLeft = clamp(el.scrollLeft + delta, 0, max);
      e.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      const active = el.querySelector<HTMLElement>(".layer-tab.is-active");
      if (!active) return;
      const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      active.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest", inline: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [layer.id, project.layers.length]);

  useEffect(() => {
    const reset = () => {
      tabsDragRef.current = null;
      suppressTabClickRef.current = false;
      tabsRef.current?.classList.remove("is-dragging");
    };
    window.addEventListener("blur", reset);
    return () => window.removeEventListener("blur", reset);
  }, []);

  const startTabDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = tabsRef.current;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    suppressTabClickRef.current = false;
    tabsDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScroll: el.scrollLeft,
      dragging: false,
    };
  };

  const moveTabDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = tabsRef.current;
    const drag = tabsDragRef.current;
    if (!el || !drag || drag.pointerId !== e.pointerId) return;
    if ((e.buttons & 1) === 0) {
      tabsDragRef.current = null;
      el.classList.remove("is-dragging");
      return;
    }
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.dragging) {
      if (Math.hypot(dx, dy) < TAB_DRAG_THRESHOLD) return;
      drag.dragging = true;
      suppressTabClickRef.current = true;
      el.classList.add("is-dragging");
      try { el.setPointerCapture(e.pointerId); } catch { /* pointer already released */ }
    }
    el.scrollLeft = drag.startScroll - dx;
    e.preventDefault();
  };

  const finishTabDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = tabsRef.current;
    const drag = tabsDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    tabsDragRef.current = null;
    el?.classList.remove("is-dragging");
    if (drag.dragging) {
      try { el?.releasePointerCapture(e.pointerId); } catch { /* pointer already released */ }
      window.setTimeout(() => { suppressTabClickRef.current = false; }, 0);
    } else {
      suppressTabClickRef.current = false;
    }
  };

  const abortTabDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = tabsDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    tabsDragRef.current = null;
    tabsRef.current?.classList.remove("is-dragging");
    suppressTabClickRef.current = false;
  };

  const blockTabClickAfterDrag = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressTabClickRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    suppressTabClickRef.current = false;
  };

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
  const lowPassSummary = filters.lowPassEnabled ? t("Low-Pass {freq}", { freq: formatKHz(filters.lowPassHz) }) : t("Low-Pass off");
  const filterSummary = `${lowPassSummary}${filters.spectralCarve ? " · Carve" : ""}`;
  const metadataSummary = project.exportSettings.stripMetadata
    ? project.exportSettings.tags.length > 0
      ? t("Cleanup + {count} tags", { count: project.exportSettings.tags.length })
      : t("Full cleanup")
    : project.exportSettings.tags.length > 0
      ? t("Preserve + {count} tags", { count: project.exportSettings.tags.length })
      : t("Keep tags");

  return (
    <aside className="inspector" aria-label={t("Project inspector")}>
      <div className="inspector-scroll">
        <div className="layer-tabs-row">
          <div
            className="layer-tabs"
            role="group"
            aria-label={t("Content layers")}
            ref={tabsRef}
            onPointerDown={startTabDrag}
            onPointerMove={moveTabDrag}
            onPointerUp={finishTabDrag}
            onPointerCancel={abortTabDrag}
            onLostPointerCapture={abortTabDrag}
            onPointerLeave={() => {
              if (tabsDragRef.current && !tabsDragRef.current.dragging) tabsDragRef.current = null;
            }}
            onClickCapture={blockTabClickAfterDrag}
          >
            {project.layers.map((l, i) => {
              const selected = l.id === layer.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  className={`layer-tab ${selected ? "is-active" : ""}`}
                  aria-pressed={selected}
                  title={t("Layer {number}: {kind}", { number: String(i + 1).padStart(2, "0"), kind: layerTitle(l, t) })}
                  onClick={() => onSelectLayer(l.id)}
                >
                  <span className="layer-tab-index numeric">{String(i + 1).padStart(2, "0")}</span>
                  <span className="layer-tab-title">{layerTitle(l, t)}</span>
                </button>
              );
            })}
          </div>
          <div className="layer-tab-actions">
            <IconButton icon="plus" label={t("Add layer")} onClick={onAddLayer} />
            <IconButton icon="copy" label={t("Duplicate layer")} onClick={onDuplicateLayer} />
            <IconButton icon="trash" label={t("Remove active layer")} onClick={() => onRemoveLayer(layer.id)} disabled={project.layers.length <= 1} />
          </div>
        </div>
        <p className="layer-count-hint">{t("Layers: {count}. Each layer can be moved and resized independently.", { count: project.layers.length })}</p>

        {meta && meta.warnings.length > 0 && (
          <div className="inspector-warnings" role="status">
            {meta.warnings.slice(0, 3).map((w, i) => (
              <div key={i}><Icon name="warning" size={14} /><span>{localizeBackend(w)}</span></div>
            ))}
            {meta.warnings.length > 3 && <span className="more-warnings">{t("More warnings: {count}", { count: meta.warnings.length - 3 })}</span>}
          </div>
        )}

        <section className="placement-block" aria-labelledby="placement-heading">
          <div className="section-heading">
            <h2 id="placement-heading">{t("Placement")}</h2>
            <span className="section-note numeric">{String(numLayer).padStart(2, "0")} · {payloadLabel(layer.kind, t)}</span>
          </div>
          <div className="placement-grid">
            <NumberField
              label={t("Min frequency, Hz")}
              value={layer.minHz}
              min={20}
              max={Math.max(20, layer.maxHz - 50)}
              step={10}
              onChange={(v) => update({ minHz: clamp(v, 20, layer.maxHz - 50) }, `${KEYLESS_CHANGE}:${layer.id}:minHz`)}
              title={t("Lower edge of the layer spectrum. Mouse wheel: ±10 Hz.")}
            />
            <NumberField
              label={t("Max frequency, Hz")}
              value={layer.maxHz}
              min={layer.minHz + 50}
              max={limits.cap}
              step={10}
              onChange={(v) => update({ maxHz: clamp(v, layer.minHz + 50, limits.cap) }, `${KEYLESS_CHANGE}:${layer.id}:maxHz`)}
              title={t("Safe limit: {cap} Hz (Nyquist minus 500 Hz). Mouse wheel: ±10 Hz.", { cap: Math.round(limits.cap) })}
            />
            <NumberField
              label={t("Start, s")}
              value={layer.startSec}
              min={0}
              max={limits.maxStart}
              step={0.1}
              decimals={2}
              onChange={(v) => update({ startSec: clamp(v, 0, limits.maxStart) }, `${KEYLESS_CHANGE}:${layer.id}:start`)}
              title={t("Layer start relative to the working range. Mouse wheel: ±0.1 s.")}
            />
            <NumberField
              label={t("Duration, s")}
              value={layer.durationSec}
              min={limits.minDur}
              max={limits.maxDur}
              step={0.1}
              decimals={2}
              onChange={(v) => update({ durationSec: clamp(v, limits.minDur, limits.maxDur) }, `${KEYLESS_CHANGE}:${layer.id}:duration`)}
              title={t("Layer duration. Mouse wheel: ±0.1 s.")}
            />
          </div>
          <div className="placement-foot">
            <span className="hint">{t("Drag the frame on the chart. Shift: 0.1× step.")}</span>
            <button type="button" className="btn btn-quiet btn-small" onClick={onAutoProportion} disabled={layer.kind === "none" || layer.muted} title={t("Pick a duration so that the drawing's proportions on the linear spectrogram are close to the original")}>
              <Icon name="fit" size={14} /> {t("Auto proportions")}
            </button>
          </div>
          <div className="layer-tools-row">
            <Toggle
              checked={layer.kind !== "none" && !layer.muted}
              disabled={layer.kind === "none"}
              onChange={(v) => update({ muted: !v })}
              label={t("Layer is included in the mix")}
              hint={t("Mute: the layer stays in the project but is not embedded or exported.")}
            />
            <div className="layer-flip-row" role="group" aria-label={t("Layer mirroring")}>
              <button
                type="button"
                className={`toggle-btn layer-flip-btn ${layer.flipH ? "is-active" : ""}`}
                aria-pressed={layer.flipH}
                disabled={layer.kind === "none"}
                onClick={() => update({ flipH: !layer.flipH })}
                title={t("Flip horizontally: reverse in time")}
              >
                <Icon name="flipH" size={15} /><span>Flip H</span>
              </button>
              <button
                type="button"
                className={`toggle-btn layer-flip-btn ${layer.flipV ? "is-active" : ""}`}
                aria-pressed={layer.flipV}
                disabled={layer.kind === "none"}
                onClick={() => update({ flipV: !layer.flipV })}
                title={t("Flip vertically: invert frequencies")}
              >
                <Icon name="flipV" size={15} /><span>Flip V</span>
              </button>
            </div>
          </div>
        </section>

        <div className="accordion-stack">
          <Accordion
            title={t("Content")}
            summary={layerTitle(layer, t)}
            defaultOpen
            icon={layer.kind === "brush" ? "brush" : layer.kind === "image" ? "image" : layer.kind === "qr" ? "qr" : layer.kind === "morse" ? "morse" : "text"}
          >
            <Segmented<PayloadKind>
              ariaLabel={t("Layer content type")}
              value={layer.kind}
              onChange={(kind) => onChangeKind(layer.id, kind)}
              options={[
                { value: "text", label: t("Text"), icon: "text" },
                { value: "image", label: t("Image"), icon: "image" },
                { value: "qr", label: "QR", icon: "qr" },
                { value: "morse", label: t("Morse"), icon: "morse" },
                { value: "brush", label: t("Brush"), icon: "brush" },
              ]}
              className="payload-kind-tabs"
            />

            {layer.kind === "text" && (
              <div className="content-fields">
                <div className="field-block">
                  <label htmlFor={`layer-text-${layer.id}`}>{t("Caption")}</label>
                  <textarea
                    id={`layer-text-${layer.id}`}
                    className="text-input textarea"
                    rows={3}
                    spellCheck={false}
                    placeholder={t("Enter text. Multiple lines are supported…")}
                    value={layer.text}
                    onChange={(e) => update({ text: e.target.value }, `${KEYLESS_CHANGE}:${layer.id}:text`)}
                  />
                  <p className="hint">{t("A line break creates a second line on the spectrogram. Built-in fonts support basic and extended Latin and Cyrillic.")}</p>
                </div>
                <SelectField
                  label={t("Font")}
                  value={layer.fontId}
                  onChange={(value) => update({ fontId: value })}
                  hint={t("Russo One and Play Bold give the densest strokes. Installed system fonts appear in the shared list.")}
                >
                  <optgroup label={t("Built-in fonts")}>
                    {fontsBuiltin.length === 0 && <option value={layer.fontId}>{t("Loading fonts…")}</option>}
                    {fontsBuiltin.map((f) => <option key={f.id} value={f.id}>{f.name}{fontSupportLabel(f, t)}</option>)}
                  </optgroup>
                  {fontsSystem.length > 0 && (
                    <optgroup label={t("System fonts ({count})", { count: fontsSystem.length })}>
                      {fontsSystem.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}{fontSupportLabel(f, t)}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {fontsLoading && <option value={layer.fontId}>{t("Scanning system fonts…")}</option>}
                </SelectField>
                {glyphWarning.length > 0 && (
                  <div className="inline-warning" role="alert">
                    <Icon name="warning" size={15} />
                    <span>{t("The font lacks glyphs: {glyphs}. Choose a font that supports these characters or remove them.", { glyphs: glyphWarning.join(" ") })}</span>
                  </div>
                )}
                <div className="slider-stack compact">
                  <Slider label={t("Font size")} value={layer.fontSize} min={36} max={220} step={1} defaultValue={132}
                    onChange={(v) => update({ fontSize: v }, `${KEYLESS_CHANGE}:${layer.id}:fontSize`)}
                    format={(v) => `${Math.round(v)} px`} onGestureStart={onBeginGesture} />
                  <Slider label={t("Tracking")} value={layer.tracking} min={-4} max={24} step={0.5} defaultValue={2}
                    onChange={(v) => update({ tracking: v }, `${KEYLESS_CHANGE}:${layer.id}:tracking`)}
                    format={(v) => `${signed(v, 1)} px`} onGestureStart={onBeginGesture} />
                  <Slider label={t("Line height")} value={layer.lineHeight} min={0.85} max={1.6} step={0.01} defaultValue={1.12}
                    onChange={(v) => update({ lineHeight: v }, `${KEYLESS_CHANGE}:${layer.id}:lineHeight`)}
                    format={(v) => `${v.toFixed(2)}×`} onGestureStart={onBeginGesture} />
                  <Slider label={t("Outline")} value={layer.outline} min={0} max={6} step={0.25} defaultValue={1.25}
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
                    <strong>{filePath ? layerFileName(filePath) : "PNG, JPG, WEBP"}</strong>
                    <span>{filePath ? t("Image loaded") : t("Drop a file into the window or paste from the clipboard")}</span>
                  </div>
                </div>
                <div className="button-row">
                  <button type="button" className="btn btn-secondary btn-small" onClick={onOpenImage}><Icon name="folder" size={15} /> {filePath ? t("Replace") : t("Choose file")}</button>
                  <button type="button" className="btn btn-secondary btn-small" onClick={onPasteImage}><Icon name="clipboard" size={15} /> {t("Paste (Ctrl+V)")}</button>
                </div>
                <Toggle checked={layer.invert} onChange={(v) => update({ invert: v })} label={t("Invert colors")} hint={t("White areas become silence, dark areas produce signal.")} />
                <div className="slider-stack compact">
                  <Slider label={t("Brightness")} value={Math.round(layer.brightness * 100)} min={-100} max={100} step={1} defaultValue={0}
                    onChange={(v) => update({ brightness: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:brightness`)}
                    format={(v) => `${signed(Math.round(v), 0)}%`} onGestureStart={onBeginGesture} />
                  <Slider label={t("Contrast")} value={Math.round(layer.contrast * 100)} min={-100} max={100} step={1} defaultValue={35}
                    onChange={(v) => update({ contrast: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:contrast`)}
                    format={(v) => `${signed(Math.round(v), 0)}%`} onGestureStart={onBeginGesture} />
                  <Slider label={t("Gamma")} value={layer.gamma} min={0.4} max={2.4} step={0.02} defaultValue={1}
                    onChange={(v) => update({ gamma: v }, `${KEYLESS_CHANGE}:${layer.id}:gamma`)}
                    format={(v) => v.toFixed(2)} onGestureStart={onBeginGesture}
                    hint={t("Gamma above 1 brightens light details; below 1 strengthens shadows.")} />
                </div>
                <p className="hint">{t("Pixel brightness sets the signal amplitude at the corresponding frequency. Conversion to grayscale is automatic.")}</p>
              </div>
            )}

            {layer.kind === "qr" && (
              <div className="content-fields">
                <div className="field-block">
                  <label htmlFor={`layer-qr-${layer.id}`}>{t("Text or link for the QR code")}</label>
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
                  <p>{t("Bright modules become signal, dark modules produce silence. Keep square proportions: click Auto proportions after entering the text. The size is fitted automatically, up to 1800 bytes.")}</p>
                </div>
              </div>
            )}

            {layer.kind === "morse" && (
              <div className="content-fields">
                <div className="field-block">
                  <label htmlFor={`layer-morse-${layer.id}`}>{t("Morse message")}</label>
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
                  <p>{t("A dot is encoded as a short stroke and a dash as a long one. Cyrillic, Latin, digits and punctuation are supported. A space separates words.")}</p>
                </div>
              </div>
            )}

            {layer.kind === "brush" && (
              <div className="content-fields">
                <Segmented<Layer["brushTool"]>
                  ariaLabel={t("Drawing tool")}
                  value={layer.brushTool}
                  onChange={(brushTool) => update({ brushTool })}
                  options={[
                    { value: "brush", label: t("Brush"), icon: "brush", title: t("Adds signal along the stroke") },
                    { value: "eraser", label: t("Eraser"), icon: "eraser", title: t("Removes signal along the stroke") },
                  ]}
                  className="segmented-compact brush-tool-tabs"
                />
                <div className="field-block">
                  <span className="field-label">{t("Tool shape")}</span>
                  <Segmented<Layer["brushShape"]>
                    ariaLabel={t("Tool shape")}
                    value={layer.brushShape}
                    onChange={(brushShape) => update({ brushShape })}
                    options={[
                      { value: "free", label: t("Freehand"), title: t("Freehand brush; Shift draws a straight line") },
                      { value: "rect", label: t("Rectangle"), title: t("Rectangle outline; Shift draws a square") },
                      { value: "ellipse", label: t("Ellipse"), title: t("Ellipse outline; Shift draws a circle") },
                    ]}
                    className="segmented-compact brush-shape-tabs"
                  />
                </div>
                <div className="slider-stack compact">
                  <Slider label={t("Brush size")} value={layer.brushSize} min={2} max={72} step={1} defaultValue={22}
                    onChange={(v) => update({ brushSize: v }, `${KEYLESS_CHANGE}:${layer.id}:brushSize`)}
                    format={(v) => `${Math.round(v)} px`} onGestureStart={onBeginGesture} />
                  <Slider label={t("Edge hardness")} value={Math.round(layer.brushHardness * 100)} min={0} max={100} step={1} defaultValue={65}
                    onChange={(v) => update({ brushHardness: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:brushHardness`)}
                    format={(v) => `${Math.round(v)}%`} onGestureStart={onBeginGesture} />
                  <Slider label={t("Stroke intensity")} value={Math.round(layer.brushOpacity * 100)} min={10} max={100} step={1} defaultValue={90}
                    onChange={(v) => update({ brushOpacity: v / 100 }, `${KEYLESS_CHANGE}:${layer.id}:brushOpacity`)}
                    format={(v) => `${Math.round(v)}%`} onGestureStart={onBeginGesture} />
                </div>
                <div className="brush-clear-row">
                  <button type="button" className="btn btn-secondary btn-small" onClick={() => update({ brushMask: "" })} disabled={!layer.brushMask}>
                    <Icon name="trash" size={15} /> {t("Clear drawing")}
                  </button>
                </div>
                <p className="hint">
                  {layer.brushShape === "free"
                    ? t("Shift while clicking or dragging draws a straight line from the press point to the cursor.")
                    : layer.brushShape === "rect"
                      ? t("The rectangle stretches from the press point to the release point. Shift draws a square.")
                      : t("The ellipse stretches from the press point to the release point. Shift draws a circle.")}
                  {" "}{t("Thickness is set in screen pixels at drawing time; zoom scales the finished drawing. Mask 640×180.")}
                </p>
                <p className="hint">{t("The frame can be moved by its label, handles and numeric fields. Ctrl + dragging inside the frame also moves the layer without changing the drawing.")}</p>
              </div>
            )}

            {layer.kind === "none" && (
              <div className="payload-note none-note">
                <Icon name="mute" size={17} />
                <p>{t("No mode selected. The layer is not embedded or exported. Choose a mode above to bring the layer back, or export the processed carrier without a signal.")}</p>
              </div>
            )}
          </Accordion>

          <Accordion
            title={t("Synthesis and volume")}
            summary={t("{carrier} / {payload} dB · {width}%", {
              carrier: signed(project.carrierGainDb, 0),
              payload: signed(project.payloadGainDb, 0),
              width: Math.round(project.stereoWidth),
            })}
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
                format={(v) => `${signed(v, 0)} dB`}
                onGestureStart={onBeginGesture}
                hint={t("Volume of the source track or drone before mixing. A quiet track can be raised and a boomy bass lowered; the limiter protects peaks at -1 dBFS.")}
              />
              <Slider
                label="Payload Gain"
                value={project.payloadGainDb}
                min={-48}
                max={0}
                step={1}
                defaultValue={-18}
                onChange={(v) => onSynthChange({ payloadGainDb: v }, `${KEYLESS_CHANGE}:gain`)}
                format={(v) => `${signed(v, 0)} dB`}
                onGestureStart={onBeginGesture}
                hint={t("Optimal: -22…-15 dB (clearly visible on the chart, almost inaudible to the ear).")}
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
                hint={t("0%: center, identical in L and R. 100%: the left half of the drawing goes to L, the right half to R. Both halves are heard in mono.")}
              />
            </div>
            <p className="hint synthesis-note">{t("Phase is random for each ISTFT frame. A 12 ms micro-fade at layer edges removes clicks. Mix peaks are limited by a soft limiter to -1 dBFS.")}</p>
          </Accordion>

          <Accordion title={t("Carrier: filters and fades")} summary={filterSummary} icon="sliders">
            <div className="content-fields">
              <div className="drone-entry">
                <div>
                  <strong>{t("Sub-bass drone")}</strong>
                  <p className="hint">{t("A new clean carrier at 40-110 Hz. Creating it replaces the current project.")}</p>
                </div>
                <button type="button" className="btn btn-secondary btn-small" onClick={onOpenDrone}>
                  <Icon name="wave" size={15} /> {t("Create drone")}
                </button>
              </div>
              <Toggle
                checked={filters.lowPassEnabled}
                onChange={(v) => onFiltersChange({ lowPassEnabled: v })}
                label={t("Low-Pass: remove high frequencies")}
                hint={t("Global carrier low-pass filter. After it, the upper spectrum stays clear for the message.")}
              />
              <Slider
                label={t("Cutoff frequency")}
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
                label={t("Roll-off slope")}
                value={filters.lowPassSlope}
                disabled={!filters.lowPassEnabled}
                onChange={(v) => onFiltersChange({ lowPassSlope: Number(v) })}
              >
                <option value={12}>{t("12 dB/oct · gentle")}</option>
                <option value={24}>{t("24 dB/oct · recommended")}</option>
                <option value={36}>{t("36 dB/oct · steep")}</option>
                <option value={48}>{t("48 dB/oct · maximum")}</option>
              </SelectField>
              <Toggle
                checked={filters.spectralCarve}
                onChange={(v) => onFiltersChange({ spectralCarve: v })}
                label={t("Spectral Carve: cut the band only under layers")}
                hint={t("Band-stop only inside the rectangles of active layers, with about 42 dB attenuation. The rest of the track spectrum is untouched. When a frame moves, the carrier is recalculated.")}
              />
              <div className="divider" />
              <div className="subsection-title">{t("Trim and fades")}</div>
              <div className="placement-grid">
                <NumberField
                  label={t("Track start, s")}
                  value={filters.trimStartSec}
                  min={0}
                  max={Math.max(0, loaded.durationSec - 0.2)}
                  step={0.1}
                  decimals={2}
                  onChange={(v) => onFiltersChange({ trimStartSec: clamp(v, 0, Math.max(0, Math.min(loaded.durationSec - 0.2, filters.trimEndSec - 0.15))) }, `${KEYLESS_CHANGE}:trimStart`)}
                />
                <NumberField
                  label={t("Track end, s")}
                  value={filters.trimEndSec <= 0 ? loaded.durationSec : filters.trimEndSec}
                  min={Math.min(loaded.durationSec, filters.trimStartSec + 0.15)}
                  max={loaded.durationSec}
                  step={0.1}
                  decimals={2}
                  onChange={(v) => onFiltersChange({ trimEndSec: clamp(v, Math.min(loaded.durationSec, filters.trimStartSec + 0.15), loaded.durationSec) }, `${KEYLESS_CHANGE}:trimEnd`)}
                />
              </div>
              <p className="hint">{t("Working range {duration} s. Only this range is exported.", { duration: clipDuration.toFixed(2) })}</p>
              <div className="form-grid-2">
                <Slider
                  label="Fade In"
                  value={filters.fadeInSec}
                  min={0}
                  max={limits.maxFade}
                  step={0.01}
                  defaultValue={0.03}
                  onChange={(v) => onFiltersChange({ fadeInSec: v }, `${KEYLESS_CHANGE}:fadeIn`)}
                  format={(v) => t("{value} s", { value: v.toFixed(2) })}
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
                  format={(v) => t("{value} s", { value: v.toFixed(2) })}
                  onGestureStart={onBeginGesture}
                />
              </div>
              <p className="hint">{t("Smooth fades are applied to the final mix at the edges of the working range.")}</p>
            </div>
          </Accordion>

          <Accordion title={t("Metadata")} summary={metadataSummary} icon="lock">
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
          <button type="button" className="btn btn-secondary btn-small" onClick={onSavePreset}><Icon name="save" size={15} /> {t("Save preset")}</button>
          <button type="button" className="btn btn-secondary btn-small" onClick={onLoadPreset}><Icon name="folder" size={15} /> {t("Load preset")}</button>
        </div>
        <p className="autosave-note">{t("The session is saved automatically on this computer.")}</p>
      </div>
    </aside>
  );
}
