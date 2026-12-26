import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { DisplaySettings, Layer, Project, RenderData } from "../types";
import type { PreviewPlayer } from "../hooks/usePlayer";
import { buildPaletteLut } from "../lib/palettes";
import {
  BRUSH_HEIGHT,
  BRUSH_WIDTH,
  decodeBrushMask,
  drawBrushSegment,
  encodeBrushMask,
  stampBrushDab,
  type BrushPoint,
  type BrushStyle,
} from "../lib/brush";
import {
  clamp,
  effectiveDuration,
  formatKHz,
  formatTime,
  maxFrequencyHz,
  payloadLabel,
} from "../lib/defaults";
import type { LoadedAudio } from "../types";
import { useI18n, type Translator } from "../i18n";

const LEFT = 64;
const RIGHT = 22;
const TOP = 10;
const BOTTOM = 38;
const LOG_FMIN = 20;
const HANDLE_SIZE = 7;
const HANDLE_HIT = 9;

type HandleName = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
type DragMode = HandleName | "move";
type HitMode = DragMode | "brush";

interface DragState {
  kind: "split" | "pan" | "scrub" | "layer";
  startX: number;
  startY: number;
  startPos?: number;
  startViewStart?: number;
  viewSpan?: number;
  startFreqStart?: number;
  freqSpan?: number;
  layerId?: number;
  mode?: DragMode;
  layer?: Layer;
  layerYMin?: number;
  layerYMax?: number;
}

interface CursorState {
  x: number;
  y: number;
  freq: number;
  time: number;
}

interface Geometry {
  plotX: number;
  plotY: number;
  plotW: number;
  plotH: number;
  duration: number;
  nyq: number;
  cap: number;
  viewStart: number;
  viewSpan: number;
  freqLo: number;
  freqHi: number;
  freqScale: DisplaySettings["freqScale"];
}

interface BrushStrokeState {
  layer: Layer;
  baseMask: Uint8Array;
  workingMask: Uint8Array;
  start: BrushPoint;
  last: BrushPoint;
  startScreen: BrushPoint;
  lastScreen: BrushPoint;
  shape: Layer["brushShape"];
  shapeDrawn: boolean;
  straight: boolean;
  style: BrushStyle;
  strokeKey: string;
}

const VERT = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;
uniform sampler2D u_energy;
uniform sampler2D u_original;
uniform sampler2D u_palette;
uniform float u_floor;
uniform float u_ceil;
uniform float u_log;
uniform float u_hasOriginal;
uniform float u_split;
uniform float u_nyq;
uniform float u_viewStart;
uniform float u_viewSpan;
uniform float u_texStart;
uniform float u_texSpan;
uniform float u_freqLo;
uniform float u_freqHi;
void main() {
  float clipX = u_viewStart + v_uv.x * u_viewSpan;
  float tx = clamp((clipX - u_texStart) / max(u_texSpan, 0.00001), 0.0, 1.0);
  float freqPos = u_freqLo + v_uv.y * (u_freqHi - u_freqLo);
  float y = freqPos;
  if (u_log > 0.5) {
    float fmin = 20.0;
    float f = fmin * pow(u_nyq / fmin, freqPos);
    y = f / u_nyq;
  }
  float e;
  if (u_hasOriginal > 0.5 && v_uv.x < u_split) {
    e = texture(u_original, vec2(tx, y)).r;
  } else {
    e = texture(u_energy, vec2(tx, y)).r;
  }
  float db = -120.0 + e * 120.0;
  float t = clamp((db - u_floor) / max(u_ceil - u_floor, 1.0), 0.0, 1.0);
  vec3 c = texture(u_palette, vec2(t, 0.5)).rgb;
  outColor = vec4(c, 1.0);
}`;

interface GlState {
  gl: WebGL2RenderingContext;
  program: WebGLProgram;
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  energyTex: WebGLTexture;
  originalTex: WebGLTexture;
  paletteTex: WebGLTexture;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("WebGL shader allocation failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || "unknown shader error";
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

function initGl(canvas: HTMLCanvasElement): GlState {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) throw new Error("WebGL2 is unavailable in this environment");
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!program) throw new Error("WebGL program allocation failed");
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "WebGL link failed");
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  if (!vao || !vbo) throw new Error("WebGL buffer allocation failed");
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const makeTexture = (): WebGLTexture => {
    const tex = gl.createTexture();
    if (!tex) throw new Error("WebGL texture allocation failed");
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  };
  const energyTex = makeTexture();
  const originalTex = makeTexture();
  const paletteTex = makeTexture();
  const uniformNames = [
    "u_energy", "u_original", "u_palette", "u_floor", "u_ceil", "u_log",
    "u_hasOriginal", "u_split", "u_nyq", "u_viewStart", "u_viewSpan", "u_texStart", "u_texSpan",
    "u_freqLo", "u_freqHi",
  ];
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of uniformNames) uniforms[name] = gl.getUniformLocation(program, name);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  return { gl, program, vao, vbo, energyTex, originalTex, paletteTex, uniforms };
}

function niceStep(target: number): number {
  if (!Number.isFinite(target) || target <= 0) return 1;
  const exp = Math.floor(Math.log10(target));
  const base = 10 ** exp;
  const f = target / base;
  const mult = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return mult * base;
}

function formatFreqTick(hz: number): string {
  if (hz >= 1000) {
    const v = hz / 1000;
    return `${Number.isInteger(v) ? v : v.toFixed(1)}k`;
  }
  return `${Math.round(hz)}`;
}

function formatTimeTick(sec: number, step: number, t: Translator): string {
  if (step >= 1) return formatTime(sec, false);
  const digits = step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3;
  if (sec >= 60) return `${formatTime(sec, false)}.${Math.round((sec % 1) * 10 ** digits).toString().padStart(digits, "0")}`;
  return `${sec.toFixed(digits)}${t("s")}`;
}

function cursorForHandle(name: DragMode): string {
  if (name === "move") return "grab";
  if (name === "n" || name === "s") return "ns-resize";
  if (name === "e" || name === "w") return "ew-resize";
  if (name === "nw" || name === "se") return "nwse-resize";
  return "nesw-resize";
}

function handleCenters(x0: number, y0: number, x1: number, y1: number): Record<HandleName, [number, number]> {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  return {
    nw: [x0, y0], n: [mx, y0], ne: [x1, y0], e: [x1, my],
    se: [x1, y1], s: [mx, y1], sw: [x0, y1], w: [x0, my],
  };
}

function isLayerRenderable(layer: Layer): boolean {
  return layer.kind !== "none" && !layer.muted;
}

function layerTag(layer: Layer, index: number, t: Translator): string {
  const muted = layer.muted && layer.kind !== "none" ? ` · ${t("Mute").toUpperCase()}` : "";
  return `${String(index + 1).padStart(2, "0")} · ${payloadLabel(layer.kind, t).toUpperCase()}${muted}`;
}

function drawSplitLabels(ctx: CanvasRenderingContext2D, sx: number, py: number, t: Translator): void {
  const before = t("BEFORE");
  const after = t("AFTER");
  ctx.font = "600 9.5px 'JetBrains Mono', ui-monospace, monospace";
  const beforeWidth = Math.max(31, Math.ceil(ctx.measureText(before).width) + 12);
  const afterWidth = Math.max(47, Math.ceil(ctx.measureText(after).width) + 12);
  ctx.fillStyle = "rgba(11, 13, 16, 0.8)";
  ctx.fillRect(sx - 8 - beforeWidth, py + 23, beforeWidth, 17);
  ctx.fillRect(sx + 8, py + 23, afterWidth, 17);
  ctx.fillStyle = "#C7CCD4";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(before, sx - beforeWidth - 2, py + 32);
  ctx.fillText(after, sx + 14, py + 32);
}

function getLabelRect(x0: number, y0: number, tag: string, plotY: number, plotH: number): { x: number; y: number; w: number; h: number } {
  const w = Math.max(48, Math.ceil(tag.length * 5.85 + 13));
  const h = 17;
  let y = y0 - h - 3;
  if (y < plotY + 2) y = y0 + 3;
  y = clamp(y, plotY + 2, plotY + plotH - h - 2);
  return { x: x0, y, w, h };
}

function freqToNorm(hz: number, scale: DisplaySettings["freqScale"], nyq: number): number {
  if (scale === "log") {
    const f = clamp(hz, LOG_FMIN, nyq);
    return Math.log(f / LOG_FMIN) / Math.log(nyq / LOG_FMIN);
  }
  return clamp(hz / nyq, 0, 1);
}

function normToFreq(norm: number, scale: DisplaySettings["freqScale"], nyq: number): number {
  const p = clamp(norm, 0, 1);
  if (scale === "log") return LOG_FMIN * Math.pow(nyq / LOG_FMIN, p);
  return p * nyq;
}

function isFormTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("input, textarea, select, [role='slider'], [role='combobox'], .spectro-scrollbar"));
}

function OverlayScrollbar({
  orientation,
  style,
  viewportFraction,
  scrollFraction,
  onScroll,
  label,
}: {
  orientation: "horizontal" | "vertical";
  style: CSSProperties;
  viewportFraction: number;
  scrollFraction: number;
  onScroll: (fraction: number) => void;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ offset: number; thumb: number; range: number; track: number } | null>(null);
  const track = orientation === "horizontal" ? Number.parseFloat(String(style.width)) || 0 : Number.parseFloat(String(style.height)) || 0;
  const thumb = Math.max(26, Math.min(track, track * viewportFraction));
  const range = Math.max(1, track - thumb);
  const position = range * clamp(scrollFraction, 0, 1);
  const update = (clientX: number, clientY: number, offset: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const coordinate = orientation === "horizontal" ? clientX - rect.left : clientY - rect.top;
    onScroll(clamp((coordinate - offset) / range, 0, 1));
  };
  return (
    <div
      ref={ref}
      className={`spectro-scrollbar ${orientation}`}
      style={style}
      role="scrollbar"
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamp(scrollFraction, 0, 1) * 100)}
      tabIndex={0}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        const coordinate = orientation === "horizontal" ? e.clientX - rect.left : e.clientY - rect.top;
        const offset = coordinate >= position && coordinate <= position + thumb ? coordinate - position : thumb / 2;
        dragRef.current = { offset, thumb, range, track };
        e.currentTarget.classList.add("is-dragging");
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer may already be released */ }
        update(e.clientX, e.clientY, offset);
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current;
        if (drag) update(e.clientX, e.clientY, drag.offset);
      }}
      onPointerUp={(e) => {
        dragRef.current = null;
        e.currentTarget.classList.remove("is-dragging");
        try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* already released */ }
      }}
      onPointerCancel={(e) => {
        dragRef.current = null;
        e.currentTarget.classList.remove("is-dragging");
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 0.2 : 0.06;
        const decrease = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
        const increase = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
        if (e.key === decrease) {
          e.preventDefault();
          e.stopPropagation();
          onScroll(clamp(scrollFraction - step, 0, 1));
        } else if (e.key === increase) {
          e.preventDefault();
          e.stopPropagation();
          onScroll(clamp(scrollFraction + step, 0, 1));
        } else if (e.key === "Home" || e.key === "End") {
          e.preventDefault();
          e.stopPropagation();
          onScroll(e.key === "Home" ? 0 : 1);
        }
      }}
    >
      <div
        className="spectro-scrollbar-thumb"
        style={orientation === "horizontal" ? { left: position, width: thumb } : { top: position, height: thumb }}
      />
    </div>
  );
}

export interface SpectrogramViewProps {
  loaded: LoadedAudio;
  renderData: RenderData | null;
  project: Project;
  display: DisplaySettings;
  viewStart: number;
  viewEnd: number;
  freqViewStart: number;
  freqViewEnd: number;
  selectedLayerId: number;
  player: PreviewPlayer;
  onPlotSizeChange: (width: number, height: number) => void;
  onSelectLayer: (id: number) => void;
  onUpdateLayer: (id: number, patch: Partial<Layer>, coalesceKey: string) => void;
  onBeginGesture: () => void;
  onViewChange: (start: number, end: number) => void;
  onFreqViewChange: (start: number, end: number) => void;
  onSpaceTap: () => void;
  onSplitPosChange: (pos: number) => void;
  snapshotRef: { current: (() => string | null) | null };
}

export function SpectrogramView({
  loaded,
  renderData,
  project,
  display,
  viewStart,
  viewEnd,
  freqViewStart,
  freqViewEnd,
  selectedLayerId,
  player,
  onPlotSizeChange,
  onSelectLayer,
  onUpdateLayer,
  onBeginGesture,
  onViewChange,
  onFreqViewChange,
  onSpaceTap,
  onSplitPosChange,
  snapshotRef,
}: SpectrogramViewProps) {
  const { t } = useI18n();
  const stageRef = useRef<HTMLDivElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [cursor, setCursor] = useState<CursorState | null>(null);
  const [glError, setGlError] = useState<string | null>(null);
  const glRef = useRef<GlState | null>(null);
  const lastDataRef = useRef<RenderData | null>(null);
  const lastPaletteRef = useRef<string>("");
  const dragRef = useRef<DragState | null>(null);
  const brushRef = useRef<BrushStrokeState | null>(null);
  const brushPreviewRef = useRef<Map<number, { source: string; active: boolean; canvas: HTMLCanvasElement }>>(new Map());
  const spaceHeldRef = useRef(false);
  const spaceConsumedRef = useRef(false);
  const strokeNonceRef = useRef(0);
  const drawOverlayRef = useRef<() => void>(() => undefined);
  const drawGlRef = useRef<() => void>(() => undefined);
  const wheelRef = useRef<(e: WheelEvent) => void>(() => undefined);
  const pointerIdRef = useRef<number | null>(null);
  const wheelModifiersRef = useRef(0);
  const redrawFrameRef = useRef(0);
  const payloadBoxes = useMemo(
    () => project.layers.map((layer, index) => ({ layer, index })),
    [project.layers],
  );

  const plotX = LEFT;
  const plotY = TOP;
  const plotW = Math.max(10, size.w - LEFT - RIGHT);
  const plotH = Math.max(10, size.h - TOP - BOTTOM);
  const geometry: Geometry = useMemo(() => {
    const duration = renderData?.meta.durationSec ?? Math.max(0.1, effectiveDuration(loaded, project.filters));
    return {
      plotX,
      plotY,
      plotW,
      plotH,
      duration,
      nyq: renderData?.meta.nyquistHz ?? loaded.sampleRate / 2,
      cap: maxFrequencyHz(loaded.sampleRate),
      viewStart,
      viewSpan: Math.max(0.00001, viewEnd - viewStart),
      freqLo: clamp(freqViewStart, 0, 0.9999),
      freqHi: clamp(freqViewEnd, Math.max(freqViewStart + 0.0001, 0.0001), 1),
      freqScale: display.freqScale,
    };
  }, [renderData?.meta.durationSec, renderData?.meta.nyquistHz, loaded, project.filters, plotX, plotY, plotW, plotH, viewStart, viewEnd, freqViewStart, freqViewEnd, display.freqScale]);

  const timeToX = useCallback((sec: number, g: Geometry = geometry) => {
    const frac = sec / g.duration;
    return g.plotX + ((frac - g.viewStart) / g.viewSpan) * g.plotW;
  }, [geometry]);

  const xToTime = useCallback((x: number, g: Geometry = geometry) => {
    const frac = (x - g.plotX) / g.plotW;
    return clamp((g.viewStart + frac * g.viewSpan) * g.duration, 0, g.duration);
  }, [geometry]);

  const freqToY = useCallback((hz: number, g: Geometry = geometry) => {
    const norm = freqToNorm(hz, g.freqScale, g.nyq);
    const within = (norm - g.freqLo) / Math.max(1e-7, g.freqHi - g.freqLo);
    return g.plotY + g.plotH * (1 - within);
  }, [geometry]);

  const keyboardRef = useRef({ geometry, onViewChange, onFreqViewChange, onSpaceTap });
  keyboardRef.current = { geometry, onViewChange, onFreqViewChange, onSpaceTap };

  const yToFreq = useCallback((y: number, g: Geometry = geometry) => {
    const within = clamp(1 - (y - g.plotY) / g.plotH, 0, 1);
    return normToFreq(g.freqLo + within * (g.freqHi - g.freqLo), g.freqScale, g.nyq);
  }, [geometry]);

  const scheduleRedraw = useCallback(() => {
    if (redrawFrameRef.current) return;
    redrawFrameRef.current = requestAnimationFrame(() => {
      redrawFrameRef.current = 0;
      drawGlRef.current();
      drawOverlayRef.current();
    });
  }, []);

  const cancelActivePointer = useCallback(() => {
    dragRef.current = null;
    brushRef.current = null;
    const pointerId = pointerIdRef.current;
    pointerIdRef.current = null;
    if (pointerId !== null) {
      try { overlayRef.current?.releasePointerCapture(pointerId); } catch { /* pointer already released */ }
    }
    if (overlayRef.current) overlayRef.current.style.cursor = "default";
    setCursor(null);
    scheduleRedraw();
  }, [scheduleRedraw]);

  // ResizeObserver: синхронизирует канвасы с CSS-размером сцены.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let lastW = 0;
    let lastH = 0;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(0, Math.round(rect.width));
      const h = Math.max(0, Math.round(rect.height));
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      const pw = Math.max(0, Math.round(w - LEFT - RIGHT));
      const ph = Math.max(0, Math.round(h - TOP - BOTTOM));
      if (pw > 0 && ph > 0 && (pw !== lastW || ph !== lastH)) {
        lastW = pw;
        lastH = ph;
        onPlotSizeChange(pw, ph);
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [onPlotSizeChange]);

  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;
    try {
      const state = initGl(canvas);
      glRef.current = state;
      setGlError(null);
      return () => {
        const gl = state.gl;
        gl.deleteTexture(state.energyTex);
        gl.deleteTexture(state.originalTex);
        gl.deleteTexture(state.paletteTex);
        gl.deleteBuffer(state.vbo);
        gl.deleteVertexArray(state.vao);
        gl.deleteProgram(state.program);
        glRef.current = null;
      };
    } catch (error) {
      setGlError(String(error));
      return undefined;
    }
  }, []);

  const drawGl = useCallback(() => {
    const state = glRef.current;
    const canvas = glCanvasRef.current;
    if (!state || !canvas) return;
    const { gl } = state;
    const g = geometry;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(g.plotW * dpr));
    const ch = Math.max(1, Math.round(g.plotH * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0.024, 0.029, 0.039, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!renderData || g.plotW <= 10 || g.plotH <= 10) return;

    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    if (lastDataRef.current !== renderData) {
      gl.bindTexture(gl.TEXTURE_2D, state.energyTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, renderData.meta.width, renderData.meta.height, 0, gl.RED, gl.UNSIGNED_BYTE, renderData.energy);
      if (renderData.original) {
        gl.bindTexture(gl.TEXTURE_2D, state.originalTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, renderData.meta.width, renderData.meta.height, 0, gl.RED, gl.UNSIGNED_BYTE, renderData.original);
      }
      lastDataRef.current = renderData;
    }
    if (lastPaletteRef.current !== display.palette) {
      gl.bindTexture(gl.TEXTURE_2D, state.paletteTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, buildPaletteLut(display.palette));
      lastPaletteRef.current = display.palette;
    }

    gl.useProgram(state.program);
    gl.bindVertexArray(state.vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.energyTex);
    gl.uniform1i(state.uniforms.u_energy, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, state.originalTex);
    gl.uniform1i(state.uniforms.u_original, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, state.paletteTex);
    gl.uniform1i(state.uniforms.u_palette, 2);
    gl.uniform1f(state.uniforms.u_floor, display.dbFloor);
    gl.uniform1f(state.uniforms.u_ceil, Math.max(display.dbCeil, display.dbFloor + 1));
    gl.uniform1f(state.uniforms.u_log, display.freqScale === "log" ? 1 : 0);
    gl.uniform1f(state.uniforms.u_hasOriginal, display.split && renderData.original ? 1 : 0);
    gl.uniform1f(state.uniforms.u_split, display.splitPos);
    gl.uniform1f(state.uniforms.u_nyq, renderData.meta.nyquistHz);
    gl.uniform1f(state.uniforms.u_viewStart, viewStart);
    gl.uniform1f(state.uniforms.u_viewSpan, Math.max(0.00001, viewEnd - viewStart));
    gl.uniform1f(state.uniforms.u_freqLo, geometry.freqLo);
    gl.uniform1f(state.uniforms.u_freqHi, geometry.freqHi);
    const dur = Math.max(0.001, renderData.meta.durationSec);
    const texStart = renderData.renderedViewStartSec / dur;
    const texEnd = renderData.renderedViewEndSec / dur;
    gl.uniform1f(state.uniforms.u_texStart, texStart);
    gl.uniform1f(state.uniforms.u_texSpan, Math.max(0.00001, texEnd - texStart));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
  }, [renderData, display.palette, display.dbFloor, display.dbCeil, display.freqScale, display.split, display.splitPos, viewStart, viewEnd, geometry]);

  drawGlRef.current = drawGl;

  useEffect(() => {
    drawGl();
  }, [drawGl, size.w, size.h]);

  const brushStyleForLayer = useCallback((layer: Layer, g: Geometry): BrushStyle => {
    const boxW = Math.max(1, Math.abs(timeToX(layer.startSec + layer.durationSec, g) - timeToX(layer.startSec, g)));
    const boxH = Math.max(1, Math.abs(freqToY(layer.minHz, g) - freqToY(layer.maxHz, g)));
    return {
      tool: layer.brushTool,
      hardness: layer.brushHardness,
      opacity: layer.brushOpacity,
      radiusX: (layer.brushSize / 2) * BRUSH_WIDTH / boxW,
      radiusY: (layer.brushSize / 2) * BRUSH_HEIGHT / boxH,
    };
  }, [timeToX, freqToY]);

  const brushPointForLayer = useCallback((layer: Layer, x: number, y: number, g: Geometry): BrushPoint => {
    const t = xToTime(x, g);
    const f = yToFreq(y, g);
    let u = clamp((t - layer.startSec) / Math.max(0.0001, layer.durationSec), 0, 1);
    let v = clamp((layer.maxHz - f) / Math.max(0.1, layer.maxHz - layer.minHz), 0, 1);
    if (layer.flipH) u = 1 - u;
    if (layer.flipV) v = 1 - v;
    return {
      x: clamp(u * (BRUSH_WIDTH - 1), 0, BRUSH_WIDTH - 1),
      y: clamp(v * (BRUSH_HEIGHT - 1), 0, BRUSH_HEIGHT - 1),
    };
  }, [xToTime, yToFreq]);

  const findLayerHit = useCallback((x: number, y: number, g: Geometry): { layer: Layer; mode: HitMode; y0: number; y1: number } | null => {
    const active = project.layers.find((l) => l.id === selectedLayerId);
    if (active && isLayerRenderable(active)) {
      const x0 = timeToX(active.startSec, g);
      const x1 = timeToX(active.startSec + active.durationSec, g);
      const y0 = freqToY(active.maxHz, g);
      const y1 = freqToY(active.minHz, g);
      const centers = handleCenters(x0, y0, x1, y1);
      for (const [name, [hx, hy]] of Object.entries(centers) as [HandleName, [number, number]][]) {
        if (hx < g.plotX || hx > g.plotX + g.plotW || hy < g.plotY || hy > g.plotY + g.plotH) continue;
        if (Math.hypot(x - hx, y - hy) <= HANDLE_HIT) return { layer: active, mode: name as DragMode, y0, y1 };
      }
      const tag = layerTag(active, project.layers.indexOf(active), t);
      const label = getLabelRect(x0, y0, tag, g.plotY, g.plotH);
      if (x >= label.x && x <= label.x + label.w && y >= label.y && y <= label.y + label.h) {
        return { layer: active, mode: "move", y0, y1 };
      }
      if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
        return { layer: active, mode: active.kind === "brush" ? "brush" : "move", y0, y1 };
      }
    }
    for (let i = project.layers.length - 1; i >= 0; i--) {
      const layer = project.layers[i];
      if (layer.id === selectedLayerId || !isLayerRenderable(layer)) continue;
      const x0 = timeToX(layer.startSec, g);
      const x1 = timeToX(layer.startSec + layer.durationSec, g);
      const y0 = freqToY(layer.maxHz, g);
      const y1 = freqToY(layer.minHz, g);
      const tag = layerTag(layer, i, t);
      const label = getLabelRect(x0, y0, tag, g.plotY, g.plotH);
      if (x >= label.x && x <= label.x + label.w && y >= label.y && y <= label.y + label.h) {
        return { layer, mode: "move", y0, y1 };
      }
      if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
        return { layer, mode: layer.kind === "brush" ? "brush" : "move", y0, y1 };
      }
    }
    return null;
  }, [project.layers, selectedLayerId, timeToX, freqToY, t]);

  const updateCursor = useCallback((x: number, y: number, g: Geometry) => {
    if (x < g.plotX || x > g.plotX + g.plotW || y < g.plotY || y > g.plotY + g.plotH) {
      setCursor(null);
      return;
    }
    setCursor({ x, y, freq: yToFreq(y, g), time: xToTime(x, g) });
  }, [xToTime, yToFreq]);

  const seekAtX = useCallback((x: number, g: Geometry) => {
    player.seek(xToTime(x, g));
  }, [player, xToTime]);

  const localPoint = (e: { clientX: number; clientY: number }) => {
    const rect = overlayRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const beginBrushStroke = useCallback((layer: Layer, x: number, y: number, g: Geometry) => {
    onBeginGesture();
    const baseMask = decodeBrushMask(layer.brushMask);
    const workingMask = baseMask.slice();
    const start = brushPointForLayer(layer, x, y, g);
    const style = brushStyleForLayer(layer, g);
    const shape = layer.brushShape;
    const strokeKey = `stroke:${layer.id}:${++strokeNonceRef.current}`;
    brushRef.current = {
      layer,
      baseMask,
      workingMask,
      start,
      last: start,
      startScreen: { x, y },
      lastScreen: { x, y },
      shape,
      shapeDrawn: false,
      straight: false,
      style,
      strokeKey,
    };
    if (shape === "free") {
      stampBrushDab(workingMask, start.x, start.y, style);
      onUpdateLayer(layer.id, { brushMask: encodeBrushMask(workingMask) }, strokeKey);
    }
  }, [onBeginGesture, brushPointForLayer, brushStyleForLayer, onUpdateLayer]);

  const shapeOutlinePoints = (shape: Layer["brushShape"], from: BrushPoint, to: BrushPoint): BrushPoint[] => {
    if (shape === "rect") {
      return [from, { x: to.x, y: from.y }, to, { x: from.x, y: to.y }, from];
    }
    if (shape === "ellipse") {
      const cx = (from.x + to.x) / 2;
      const cy = (from.y + to.y) / 2;
      const rx = Math.abs(to.x - from.x) / 2;
      const ry = Math.abs(to.y - from.y) / 2;
      const steps = Math.max(24, Math.min(180, Math.ceil((rx + ry) * 0.6)));
      const points: BrushPoint[] = [];
      for (let i = 0; i <= steps; i++) {
        const angle = -Math.PI / 2 + (i / steps) * Math.PI * 2;
        points.push({ x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry });
      }
      return points;
    }
    return [];
  };

  const extendBrushStroke = (stroke: BrushStrokeState, x: number, y: number, g: Geometry, shiftKey: boolean) => {
    if (stroke.shape !== "free") {
      let tx = x;
      let ty = y;
      if (shiftKey) {
        const dx = tx - stroke.startScreen.x;
        const dy = ty - stroke.startScreen.y;
        const side = Math.max(Math.abs(dx), Math.abs(dy));
        tx = stroke.startScreen.x + Math.sign(dx) * side;
        ty = stroke.startScreen.y + Math.sign(dy) * side;
      }
      if (!stroke.shapeDrawn && tx === stroke.startScreen.x && ty === stroke.startScreen.y) return;
      if (stroke.shapeDrawn && tx === stroke.lastScreen.x && ty === stroke.lastScreen.y) return;
      stroke.workingMask.set(stroke.baseMask);
      const points = shapeOutlinePoints(stroke.shape, stroke.startScreen, { x: tx, y: ty });
      let previous: BrushPoint | null = null;
      for (const point of points) {
        const mapped = brushPointForLayer(stroke.layer, point.x, point.y, g);
        if (!previous) stampBrushDab(stroke.workingMask, mapped.x, mapped.y, stroke.style);
        else drawBrushSegment(stroke.workingMask, previous, mapped, stroke.style, false);
        previous = mapped;
      }
      stroke.shapeDrawn = true;
      stroke.lastScreen = { x: tx, y: ty };
      stroke.last = brushPointForLayer(stroke.layer, x, y, g);
      onUpdateLayer(stroke.layer.id, { brushMask: encodeBrushMask(stroke.workingMask) }, stroke.strokeKey);
      return;
    }
    const pt = brushPointForLayer(stroke.layer, x, y, g);
    let changed = false;
    if (shiftKey) {
      stroke.workingMask.set(stroke.baseMask);
      drawBrushSegment(stroke.workingMask, stroke.start, pt, stroke.style, true);
      stroke.straight = true;
      changed = true;
    } else if (stroke.straight) {
      stroke.workingMask.set(stroke.baseMask);
      drawBrushSegment(stroke.workingMask, stroke.start, stroke.last, stroke.style, true);
      drawBrushSegment(stroke.workingMask, stroke.last, pt, stroke.style, false);
      stroke.straight = false;
      changed = true;
    } else if (pt.x !== stroke.last.x || pt.y !== stroke.last.y) {
      drawBrushSegment(stroke.workingMask, stroke.last, pt, stroke.style, false);
      changed = true;
    }
    stroke.last = pt;
    if (changed) {
      onUpdateLayer(stroke.layer.id, { brushMask: encodeBrushMask(stroke.workingMask) }, stroke.strokeKey);
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (glError) return;
    if (pointerIdRef.current !== null) return;
    const { x, y } = localPoint(e);
    const g = geometry;
    const inPlot = x >= g.plotX && x <= g.plotX + g.plotW && y >= g.plotY && y <= g.plotY + g.plotH;
    const onTimeRuler = y > g.plotY + g.plotH && y <= size.h && x >= g.plotX && x <= g.plotX + g.plotW;
    const canvas = overlayRef.current;
    const capture = () => {
      pointerIdRef.current = e.pointerId;
      try { canvas?.setPointerCapture(e.pointerId); } catch { /* указатель уже отпущен */ }
    };
    e.preventDefault();
    const panRequested = inPlot && (e.button === 1 || e.button === 2 || e.altKey || (e.button === 0 && spaceHeldRef.current));
    if (panRequested) {
      if (!inPlot) return;
      if (e.button === 0) spaceConsumedRef.current = true;
      dragRef.current = {
        kind: "pan",
        startX: x,
        startY: y,
        startViewStart: viewStart,
        viewSpan: viewEnd - viewStart,
        startFreqStart: freqViewStart,
        freqSpan: freqViewEnd - freqViewStart,
      };
      capture();
      if (canvas) canvas.style.cursor = "grabbing";
      return;
    }
    if (e.button !== 0) return;
    try { canvas?.focus({ preventScroll: true }); } catch { /* canvas can be detached during a transition */ }
    if (display.split && inPlot) {
      const sx = g.plotX + display.splitPos * g.plotW;
      if (Math.abs(x - sx) <= 6) {
        dragRef.current = { kind: "split", startX: x, startY: y, startPos: display.splitPos };
        capture();
        if (canvas) canvas.style.cursor = "ew-resize";
        return;
      }
    }
    if (inPlot) {
      const hit = findLayerHit(x, y, g);
      if (hit) {
        onSelectLayer(hit.layer.id);
        if (hit.mode === "brush" && !(e.ctrlKey || e.metaKey)) {
          beginBrushStroke(hit.layer, x, y, g);
          capture();
          if (canvas) canvas.style.cursor = "crosshair";
          return;
        }
        const dragMode: DragMode = hit.mode === "brush" ? "move" : hit.mode;
        onBeginGesture();
        dragRef.current = {
          kind: "layer",
          startX: x,
          startY: y,
          layerId: hit.layer.id,
          mode: dragMode,
          layer: hit.layer,
          layerYMin: hit.y1,
          layerYMax: hit.y0,
        };
        capture();
        if (canvas) canvas.style.cursor = cursorForHandle(dragMode);
        return;
      }
      dragRef.current = { kind: "scrub", startX: x, startY: y };
      seekAtX(x, g);
      capture();
      return;
    }
    if (onTimeRuler) {
      dragRef.current = { kind: "scrub", startX: x, startY: y };
      seekAtX(x, g);
      capture();
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const { x, y } = localPoint(e);
    const g = geometry;
    const drag = dragRef.current;
    const canvas = overlayRef.current;
    if (brushRef.current) {
      const stroke = brushRef.current;
      extendBrushStroke(stroke, x, y, g, e.shiftKey);
      updateCursor(x, y, g);
      return;
    }
    if (drag) {
      if (drag.kind === "split") {
        const next = clamp((x - g.plotX) / g.plotW, 0.02, 0.98);
        if (canvas) canvas.style.cursor = "ew-resize";
        onSplitPosChange(next);
      } else if (drag.kind === "pan") {
        const span = drag.viewSpan ?? 1;
        const dx = ((x - drag.startX) / g.plotW) * span;
        const ns = clamp((drag.startViewStart ?? 0) - dx, 0, Math.max(0, 1 - span));
        const freqSpan = drag.freqSpan ?? 1;
        const dy = ((y - drag.startY) / g.plotH) * freqSpan;
        const nlo = clamp((drag.startFreqStart ?? 0) + dy, 0, Math.max(0, 1 - freqSpan));
        if (canvas) canvas.style.cursor = "grabbing";
        if (span < 0.9999) onViewChange(ns, ns + span);
        if (freqSpan < 0.9999) onFreqViewChange(nlo, nlo + freqSpan);
      } else if (drag.kind === "scrub") {
        seekAtX(clamp(x, g.plotX, g.plotX + g.plotW), g);
      } else if (drag.kind === "layer" && drag.layer && drag.layerId !== undefined && drag.mode) {
        const layer0 = drag.layer;
        let dx = x - drag.startX;
        let dy = y - drag.startY;
        if (e.shiftKey) {
          dx *= 0.1;
          dy *= 0.1;
        }
        const dt = (dx / g.plotW) * (g.viewSpan * g.duration);
        const nyq = g.nyq;
        const cap = g.cap;
        const mode = drag.mode;
        const patch: Partial<Layer> = {};
        if (mode === "move") {
          patch.startSec = clamp(layer0.startSec + dt, 0, Math.max(0, g.duration - layer0.durationSec));
          if (g.freqScale === "linear") {
            const dHz = (-dy / g.plotH) * nyq;
            const range = layer0.maxHz - layer0.minHz;
            let nmin = layer0.minHz + dHz;
            let nmax = layer0.maxHz + dHz;
            if (nmax > cap) { nmax = cap; nmin = cap - range; }
            if (nmin < 20) { nmin = 20; nmax = Math.min(cap, 20 + range); }
            patch.minHz = nmin;
            patch.maxHz = nmax;
          } else {
            const yMin0 = drag.layerYMin ?? freqToY(layer0.minHz, g);
            const yMax0 = drag.layerYMax ?? freqToY(layer0.maxHz, g);
            let shiftY = dy;
            const yCapTop = freqToY(cap, g);
            const yBottom = freqToY(LOG_FMIN, g);
            if (yMax0 + shiftY < yCapTop) shiftY += yCapTop - (yMax0 + shiftY);
            if (yMin0 + shiftY > yBottom) shiftY += yBottom - (yMin0 + shiftY);
            patch.minHz = clamp(yToFreq(yMin0 + shiftY, g), LOG_FMIN, cap - 50);
            patch.maxHz = clamp(yToFreq(yMax0 + shiftY, g), (patch.minHz ?? 20) + 50, cap);
          }
          if (canvas) canvas.style.cursor = "grabbing";
        } else {
          let ns = layer0.startSec;
          let ne = layer0.startSec + layer0.durationSec;
          let nmin = layer0.minHz;
          let nmax = layer0.maxHz;
          if (mode.includes("w")) ns = clamp(layer0.startSec + dt, 0, ne - 0.12);
          if (mode.includes("e")) ne = clamp(ne + dt, ns + 0.12, g.duration);
          if (mode.includes("n") || mode.includes("s")) {
            if (g.freqScale === "linear") {
              const dHz = (-dy / g.plotH) * nyq;
              if (mode.includes("n")) nmax = clamp(layer0.maxHz + dHz, layer0.minHz + 50, cap);
              if (mode.includes("s")) nmin = clamp(layer0.minHz + dHz, 20, layer0.maxHz - 50);
            } else {
              const yMin0 = drag.layerYMin ?? freqToY(layer0.minHz, g);
              const yMax0 = drag.layerYMax ?? freqToY(layer0.maxHz, g);
              if (mode.includes("n")) nmax = clamp(yToFreq(yMax0 + dy, g), layer0.minHz + 50, cap);
              if (mode.includes("s")) nmin = clamp(yToFreq(yMin0 + dy, g), 20, layer0.maxHz - 50);
            }
          }
          patch.startSec = ns;
          patch.durationSec = Math.max(0.12, ne - ns);
          patch.minHz = nmin;
          patch.maxHz = nmax;
          if (canvas) canvas.style.cursor = cursorForHandle(mode);
        }
        onUpdateLayer(drag.layerId, patch, `drag:${drag.layerId}:${mode}`);
      }
      updateCursor(x, y, g);
      return;
    }
    const inPlot = x >= g.plotX && x <= g.plotX + g.plotW && y >= g.plotY && y <= g.plotY + g.plotH;
    updateCursor(x, y, g);
    if (!canvas) return;
    if (inPlot && (spaceHeldRef.current || e.altKey)) {
      canvas.style.cursor = "grab";
      return;
    }
    if (display.split && inPlot && Math.abs(x - (g.plotX + display.splitPos * g.plotW)) <= 6) {
      canvas.style.cursor = "ew-resize";
      return;
    }
    if (inPlot) {
      const hit = findLayerHit(x, y, g);
      if (hit) {
        if (hit.mode === "brush") {
          canvas.style.cursor = e.ctrlKey || e.metaKey ? "grab" : "crosshair";
        } else {
          canvas.style.cursor = cursorForHandle(hit.mode);
        }
        return;
      }
      canvas.style.cursor = "crosshair";
    } else if (y > g.plotY + g.plotH && x >= g.plotX && x <= g.plotX + g.plotW) {
      canvas.style.cursor = "pointer";
    } else {
      canvas.style.cursor = "default";
    }
  };

  const endDrag = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (pointerIdRef.current !== null && pointerIdRef.current !== e.pointerId) return;
    if (brushRef.current) {
      const stroke = brushRef.current;
      const { x, y } = localPoint(e);
      extendBrushStroke(stroke, x, y, geometry, e.shiftKey);
      brushRef.current = null;
      pointerIdRef.current = null;
      try { overlayRef.current?.releasePointerCapture(e.pointerId); } catch { /* уже отпущен */ }
      if (overlayRef.current) overlayRef.current.style.cursor = spaceHeldRef.current ? "grab" : "default";
      updateCursor(x, y, geometry);
      return;
    }
    if (!dragRef.current) {
      pointerIdRef.current = null;
      return;
    }
    dragRef.current = null;
    pointerIdRef.current = null;
    try { overlayRef.current?.releasePointerCapture(e.pointerId); } catch { /* уже отпущен */ }
    if (overlayRef.current) overlayRef.current.style.cursor = "default";
    const { x, y } = localPoint(e);
    updateCursor(x, y, geometry);
  };

  // Wheel zoom: time by default, frequency with Ctrl/Meta/Alt. Shift+wheel arrives as deltaX on WebView2.
  wheelRef.current = (e: WheelEvent) => {
    e.preventDefault();
    const canvas = overlayRef.current;
    if (!canvas) return;
    if ((e.ctrlKey || e.metaKey) && !document.hasFocus()) {
      window.focus();
      drawGlRef.current();
      drawOverlayRef.current();
    }
    const modifiers = (e.shiftKey ? 1 : 0) | (e.altKey ? 2 : 0) | (e.ctrlKey || e.metaKey ? 4 : 0);
    if (modifiers !== wheelModifiersRef.current) {
      wheelModifiersRef.current = modifiers;
      if (pointerIdRef.current === null) {
        dragRef.current = null;
        brushRef.current = null;
        if (canvas) canvas.style.cursor = "default";
        setCursor(null);
      }
    }
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const g = geometry;
    if (x < g.plotX || x > g.plotX + g.plotW || y < g.plotY || y > g.plotY + g.plotH) {
      scheduleRedraw();
      return;
    }
    if (brushRef.current || dragRef.current) {
      scheduleRedraw();
      return;
    }
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? Math.max(1, window.innerHeight) : 1;
    const dominant = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    const delta = clamp(dominant * unit, -240, 240);
    if (delta === 0) {
      scheduleRedraw();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) {
      const span = g.freqHi - g.freqLo;
      const factor = Math.exp(delta * 0.0018);
      const nextSpan = clamp(span * factor, 0.025, 1);
      if (Math.abs(nextSpan - span) >= 1e-5) {
        const yFrac = clamp((g.plotY + g.plotH - y) / g.plotH, 0, 1);
        const anchor = g.freqLo + yFrac * span;
        const nlo = nextSpan >= 0.9995 ? 0 : clamp(anchor - yFrac * nextSpan, 0, 1 - nextSpan);
        onFreqViewChange(nlo, nlo + nextSpan);
      }
      scheduleRedraw();
      return;
    }
    const span = g.viewSpan;
    const minSpan = Math.max(0.012, Math.min(0.25, 0.8 / Math.max(0.5, g.duration)));
    const factor = Math.exp(delta * 0.0018);
    const nextSpan = clamp(span * factor, minSpan, 1);
    if (Math.abs(nextSpan - span) >= 1e-5) {
      const anchorFrac = (x - g.plotX) / g.plotW;
      const anchor = g.viewStart + anchorFrac * span;
      const ns = nextSpan >= 0.9995 ? 0 : clamp(anchor - anchorFrac * nextSpan, 0, 1 - nextSpan);
      onViewChange(ns, ns + nextSpan);
    }
    scheduleRedraw();
  };

  useEffect(() => {
    const canvas = overlayRef.current;
    if (!canvas) return;
    const handler = (e: WheelEvent) => wheelRef.current(e);
    canvas.addEventListener("wheel", handler, { passive: false });
    return () => canvas.removeEventListener("wheel", handler);
  }, []);

  useEffect(() => () => {
    if (redrawFrameRef.current) {
      cancelAnimationFrame(redrawFrameRef.current);
      redrawFrameRef.current = 0;
    }
  }, []);

  // Space: короткое нажатие переключает воспроизведение, удержание включает панораму.
  // Стрелки листают видимую область, когда соответствующий зум активен.
  useEffect(() => {
    const isTextEntry = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.isContentEditable) return true;
      return Boolean(target.closest("input:not([type='range']), textarea, select"));
    };
    const spaceBlocked = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      if (target.isContentEditable) return true;
      return Boolean(target.closest("input, textarea, select"));
    };
    const keyBlocked = (target: EventTarget | null): boolean => {
      if (isTextEntry(target)) return true;
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest("button, a, [role='button'], summary, [role='slider'], [role='combobox'], .spectro-scrollbar"));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector(".modal-backdrop")) return;
      if (e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (spaceBlocked(e.target)) return;
        if (!e.repeat) {
          spaceHeldRef.current = true;
          spaceConsumedRef.current = false;
          if (overlayRef.current) overlayRef.current.style.cursor = "grab";
        }
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (keyBlocked(e.target)) return;
      const g = keyboardRef.current.geometry;
      const span = g.viewSpan;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (span >= 0.999) return;
        const step = span * (e.shiftKey ? 0.35 : 0.12);
        const ns = clamp(g.viewStart + (e.key === "ArrowLeft" ? -step : step), 0, 1 - span);
        e.preventDefault();
        e.stopPropagation();
        keyboardRef.current.onViewChange(ns, ns + span);
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        const freqSpan = g.freqHi - g.freqLo;
        if (freqSpan >= 0.999) return;
        const step = freqSpan * (e.shiftKey ? 0.35 : 0.12);
        const nlo = clamp(g.freqLo + (e.key === "ArrowUp" ? step : -step), 0, 1 - freqSpan);
        e.preventDefault();
        e.stopPropagation();
        keyboardRef.current.onFreqViewChange(nlo, nlo + freqSpan);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== "Space" || !spaceHeldRef.current) return;
      spaceHeldRef.current = false;
      if (overlayRef.current) overlayRef.current.style.cursor = "default";
      const active = !document.querySelector(".modal-backdrop") && !spaceBlocked(e.target);
      if (active) {
        e.preventDefault();
        e.stopPropagation();
        if (!spaceConsumedRef.current) keyboardRef.current.onSpaceTap();
      }
      spaceConsumedRef.current = false;
    };
    const reset = () => {
      spaceHeldRef.current = false;
      spaceConsumedRef.current = false;
      wheelModifiersRef.current = 0;
      cancelActivePointer();
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", reset);
    };
  }, [cancelActivePointer]);

  const drawOverlay = useCallback(() => {
    const canvas = overlayRef.current;
    if (!canvas || size.w <= 0 || size.h <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(size.w * dpr));
    const ch = Math.max(1, Math.round(size.h * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);
    const g = geometry;
    const { plotX: px, plotY: py, plotW: pw, plotH: ph } = g;
    const mono = "'JetBrains Mono', ui-monospace, monospace";
    const sans = "'JetBrains Mono', ui-monospace, monospace";
    const viewStartSec = g.viewStart * g.duration;
    const viewEndSec = (g.viewStart + g.viewSpan) * g.duration;
    const visibleSpan = viewEndSec - viewStartSec;

    // Верхний 2D-слой прозрачен: сквозь него видно WebGL-текстуру спектрограммы.

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();

    // Семантические зоны у шкалы частот.
    const zones: { lo: number; hi: number; color: string }[] = [
      { lo: 20, hi: 500, color: "#4B6B86" },
      { lo: 1000, hi: 4000, color: "#F59E0B" },
      { lo: 5000, hi: 16000, color: "#2CA6A4" },
    ];
    for (const zone of zones) {
      if (zone.lo >= g.nyq) continue;
      const hi = Math.min(zone.hi, g.nyq);
      const yTop = freqToY(hi, g);
      const yBot = freqToY(zone.lo, g);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = zone.color;
      ctx.fillRect(px + 3, yTop, 3, Math.max(1, yBot - yTop));
      ctx.globalAlpha = 1;
    }

    // Горизонтальная сетка и подписи частот.
    ctx.font = `500 10px ${mono}`;
    ctx.textBaseline = "middle";
    const freqTicks: number[] = [];
    const fLo = normToFreq(g.freqLo, g.freqScale, g.nyq);
    const fHi = normToFreq(g.freqHi, g.freqScale, g.nyq);
    if (g.freqScale === "linear") {
      const step = niceStep(Math.max(1, fHi - fLo) / 7);
      for (let f = Math.ceil((fLo - 1e-6) / step) * step; f <= fHi + 1e-6; f += step) freqTicks.push(f);
    } else if (g.freqHi - g.freqLo > 0.8) {
      [20, 30, 50, 80, 100, 150, 200, 300, 500, 800, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 15000, 20000, 30000]
        .filter((f) => f <= g.nyq * 1.001)
        .forEach((f) => freqTicks.push(f));
    } else {
      const step = niceStep(Math.max(1, fHi - fLo) / 6);
      for (let f = Math.ceil((fLo - 1e-6) / step) * step; f <= fHi + 1e-6; f += step) freqTicks.push(f);
    }
    for (const f of freqTicks) {
      const y = Math.round(freqToY(f, g)) + 0.5;
      if (y < py + 6 || y > py + ph - 5) continue;
      ctx.strokeStyle = "rgba(225, 230, 238, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(px + pw, y);
      ctx.stroke();
    }

    // Вертикальная сетка времени.
    const timeStep = niceStep(visibleSpan / Math.max(4, Math.floor(pw / 105)));
    const firstTick = Math.ceil(viewStartSec / timeStep - 0.000001) * timeStep;
    for (let s = firstTick; s <= viewEndSec + 0.000001; s += timeStep) {
      const x = Math.round(timeToX(s, g)) + 0.5;
      if (x < px + 1 || x > px + pw - 1) continue;
      ctx.strokeStyle = "rgba(225, 230, 238, 0.055)";
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x, py + ph);
      ctx.stroke();
    }

    // Если первый рендер ещё не готов, показываем спокойный статус.
    if (!renderData) {
      ctx.fillStyle = "rgba(244, 241, 234, 0.72)";
      ctx.font = `500 13px ${sans}`;
      ctx.textAlign = "center";
      ctx.fillText(t("Rendering spectrogram…"), px + pw / 2, py + ph / 2);
      ctx.textAlign = "left";
    }

    const paintBrushMask = (layer: Layer, x0: number, y0: number, x1: number, y1: number, active: boolean) => {
      if (x1 < px || x0 > px + pw || y1 < py || y0 > py + ph) return;
      const source = layer.brushMask;
      let entry = brushPreviewRef.current.get(layer.id);
      if (!entry) {
        const canvas = document.createElement("canvas");
        canvas.width = BRUSH_WIDTH;
        canvas.height = BRUSH_HEIGHT;
        entry = { source: "\u0000", active: false, canvas };
        brushPreviewRef.current.set(layer.id, entry);
      }
      if (entry.source !== source || entry.active !== active) {
        const preview = entry.canvas.getContext("2d");
        if (preview) {
          const image = preview.createImageData(BRUSH_WIDTH, BRUSH_HEIGHT);
          const mask = decodeBrushMask(source);
          const red = active ? 255 : 196;
          const green = active ? 190 : 210;
          const blue = active ? 96 : 230;
          const alpha = active ? 0.82 : 0.32;
          for (let i = 0; i < mask.length; i++) {
            const v = mask[i];
            if (v === 0) continue;
            const o = i * 4;
            image.data[o] = red;
            image.data[o + 1] = green;
            image.data[o + 2] = blue;
            image.data[o + 3] = Math.round((v / 255) * alpha * 255);
          }
          preview.putImageData(image, 0, 0);
        }
        entry.source = source;
        entry.active = active;
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
      ctx.clip();
      ctx.translate(layer.flipH ? x1 : x0, layer.flipV ? y1 : y0);
      ctx.scale(layer.flipH ? -1 : 1, layer.flipV ? -1 : 1);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(entry.canvas, 0, 0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
      ctx.restore();
    };

    // Рамки слоёв.
    payloadBoxes.forEach(({ layer, index }) => {
      if (!isLayerRenderable(layer)) return;
      const x0 = timeToX(layer.startSec, g);
      const x1 = timeToX(layer.startSec + layer.durationSec, g);
      const y0 = freqToY(layer.maxHz, g);
      const y1 = freqToY(layer.minHz, g);
      if (x1 < px || x0 > px + pw || y1 < py || y0 > py + ph) return;
      const active = layer.id === selectedLayerId;
      const width = Math.max(1, x1 - x0);
      const height = Math.max(1, y1 - y0);
      ctx.save();
      if (active) {
        ctx.fillStyle = "rgba(245, 158, 11, 0.065)";
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = "rgba(12, 15, 20, 0.14)";
        ctx.strokeStyle = "rgba(226, 231, 238, 0.38)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
      }
      ctx.fillRect(x0, y0, width, height);
      if (layer.kind === "brush") {
        paintBrushMask(layer, x0, y0, x1, y1, active);
      }
      ctx.setLineDash([]);
      ctx.strokeRect(Math.round(x0) + 0.5, Math.round(y0) + 0.5, Math.max(1, Math.round(x1 - x0)), Math.max(1, Math.round(y1 - y0)));
      // Функциональная плашка слоя.
      const tag = layerTag(layer, index, t);
      ctx.font = `600 9.5px ${sans}`;
      const tagRect = getLabelRect(x0, y0, tag, py, ph);
      ctx.fillStyle = active ? "#F59E0B" : "#171B23";
      ctx.strokeStyle = active ? "#F59E0B" : "rgba(226, 231, 238, 0.26)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      roundRect(ctx, tagRect.x + 0.5, tagRect.y + 0.5, tagRect.w, tagRect.h, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = active ? "#1A1305" : "#E5E7EA";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, tagRect.x + 7, tagRect.y + tagRect.h / 2 + 0.5);
      // Ручки изменения размера.
      if (active) {
        const centers = handleCenters(x0, y0, x1, y1);
        for (const [hx, hy] of Object.values(centers)) {
          if (hx < px || hx > px + pw || hy < py || hy > py + ph) continue;
          ctx.fillStyle = "#11141A";
          ctx.strokeStyle = "#F59E0B";
          ctx.lineWidth = 1.5;
          ctx.fillRect(hx - HANDLE_SIZE / 2, hy - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
          ctx.strokeRect(hx - HANDLE_SIZE / 2 + 0.5, hy - HANDLE_SIZE / 2 + 0.5, HANDLE_SIZE - 1, HANDLE_SIZE - 1);
        }
      }
      ctx.restore();
    });

    // Шторка сравнения До / После.
    if (display.split && renderData?.original) {
      const sx = px + display.splitPos * pw;
      ctx.save();
      ctx.strokeStyle = "#F4F1EA";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sx, py);
      ctx.lineTo(sx, py + ph);
      ctx.stroke();
      ctx.fillStyle = "#F4F1EA";
      ctx.beginPath();
      ctx.moveTo(sx - 5, py + 8);
      ctx.lineTo(sx + 5, py + 8);
      ctx.lineTo(sx, py + 15);
      ctx.closePath();
      ctx.fill();
      drawSplitLabels(ctx, sx, py, t);
      ctx.restore();
    }

    // Курсор воспроизведения.
    const playTime = player.getTime();
    if (playTime >= viewStartSec - 0.001 && playTime <= viewEndSec + 0.001) {
      const x = timeToX(playTime, g);
      ctx.save();
      ctx.strokeStyle = "#F8F4EA";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x, py + ph);
      ctx.stroke();
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(x - 4.5, py);
      ctx.lineTo(x + 4.5, py);
      ctx.lineTo(x, py + 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Перекрестие точной частоты и времени.
    if (cursor && cursor.x >= px && cursor.x <= px + pw && cursor.y >= py && cursor.y <= py + ph) {
      ctx.save();
      ctx.strokeStyle = "rgba(244, 241, 234, 0.24)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(Math.round(cursor.x) + 0.5, py);
      ctx.lineTo(Math.round(cursor.x) + 0.5, py + ph);
      ctx.moveTo(px, Math.round(cursor.y) + 0.5);
      ctx.lineTo(px + pw, Math.round(cursor.y) + 0.5);
      ctx.stroke();
      ctx.restore();
    }

    // Контур кисти по диаметру в экранных пикселях.
    const activeBrush = payloadBoxes.find(({ layer }) => layer.id === selectedLayerId)?.layer;
    if (cursor && activeBrush && activeBrush.kind === "brush" && isLayerRenderable(activeBrush)) {
      const bx0 = timeToX(activeBrush.startSec, g);
      const bx1 = timeToX(activeBrush.startSec + activeBrush.durationSec, g);
      const by0 = freqToY(activeBrush.maxHz, g);
      const by1 = freqToY(activeBrush.minHz, g);
      const insideBox = cursor.x >= bx0 && cursor.x <= bx1 && cursor.y >= by0 && cursor.y <= by1;
      if (insideBox) {
        ctx.save();
        ctx.strokeStyle = activeBrush.brushTool === "eraser" ? "rgba(244, 241, 234, 0.9)" : "#F59E0B";
        ctx.lineWidth = 1.3;
        if (activeBrush.brushTool === "eraser") ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(cursor.x, cursor.y, Math.max(2, activeBrush.brushSize / 2), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore(); // конец clip

    // Подписи частот слева.
    ctx.font = `500 10px ${mono}`;
    ctx.fillStyle = "#8E96A2";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const f of freqTicks) {
      const y = freqToY(f, g);
      if (y < py + 8 || y > py + ph - 5) continue;
      ctx.fillText(formatFreqTick(f), px - 14, y);
      ctx.strokeStyle = "rgba(205, 212, 223, 0.26)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 5, Math.round(y) + 0.5);
      ctx.lineTo(px, Math.round(y) + 0.5);
      ctx.stroke();
    }
    ctx.textAlign = "left";
    ctx.fillStyle = "#5F6875";
    ctx.font = `600 10px ${sans}`;
    ctx.fillText(t("Hz"), 9, 15);
    ctx.fillText(t("sec"), 9, size.h - 9);

    // Время снизу.
    ctx.font = `500 10px ${mono}`;
    ctx.fillStyle = "#8E96A2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let s = firstTick; s <= viewEndSec + 0.000001; s += timeStep) {
      const x = timeToX(s, g);
      if (x < px + 8 || x > px + pw - 8) continue;
      ctx.fillText(formatTimeTick(s, timeStep, t), x, py + ph + 14);
      ctx.strokeStyle = "rgba(205, 212, 223, 0.26)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + 0.5, py + ph);
      ctx.lineTo(Math.round(x) + 0.5, py + ph + 4);
      ctx.stroke();
    }
    ctx.textAlign = "left";

    // Рамка поля.
    ctx.strokeStyle = "#1E232D";
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
  }, [size, geometry, renderData, payloadBoxes, selectedLayerId, display.split, display.splitPos, cursor, player, timeToX, freqToY, t]);

  const captureSnapshot = useCallback((): string | null => {
    const glCanvas = glCanvasRef.current;
    if (!glCanvas || !renderData || size.w <= 0 || size.h <= 0) return null;
    const glState = glRef.current;
    if (!glState || glState.gl.isContextLost()) return null;
    drawGlRef.current();
    const output = document.createElement("canvas");
    const scale = 2;
    output.width = Math.max(1, Math.round(size.w * scale));
    output.height = Math.max(1, Math.round(size.h * scale));
    const ctx = output.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = "#0B0D10";
    ctx.fillRect(0, 0, size.w, size.h);
    const g = geometry;
    const { plotX: px, plotY: py, plotW: pw, plotH: ph } = g;
    const mono = "'JetBrains Mono', ui-monospace, monospace";
    const sans = mono;
    const viewStartSec = g.viewStart * g.duration;
    const viewEndSec = (g.viewStart + g.viewSpan) * g.duration;
    const visibleSpan = viewEndSec - viewStartSec;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(glCanvas, px, py, pw, ph);

    const freqTicks: number[] = [];
    const fLo = normToFreq(g.freqLo, g.freqScale, g.nyq);
    const fHi = normToFreq(g.freqHi, g.freqScale, g.nyq);
    if (g.freqScale === "linear") {
      const step = niceStep(Math.max(1, fHi - fLo) / 7);
      for (let f = Math.ceil((fLo - 1e-6) / step) * step; f <= fHi + 1e-6; f += step) freqTicks.push(f);
    } else if (g.freqHi - g.freqLo > 0.8) {
      [20, 30, 50, 80, 100, 150, 200, 300, 500, 800, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 15000, 20000, 30000]
        .filter((f) => f <= g.nyq * 1.001)
        .forEach((f) => freqTicks.push(f));
    } else {
      const step = niceStep(Math.max(1, fHi - fLo) / 6);
      for (let f = Math.ceil((fLo - 1e-6) / step) * step; f <= fHi + 1e-6; f += step) freqTicks.push(f);
    }
    const timeStep = niceStep(visibleSpan / Math.max(4, Math.floor(pw / 105)));
    const firstTick = Math.ceil(viewStartSec / timeStep - 0.000001) * timeStep;

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    ctx.font = `500 10px ${mono}`;
    ctx.textBaseline = "middle";
    for (const f of freqTicks) {
      const y = Math.round(freqToY(f, g)) + 0.5;
      if (y < py + 6 || y > py + ph - 5) continue;
      ctx.strokeStyle = "rgba(225, 230, 238, 0.055)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(px + pw, y);
      ctx.stroke();
    }
    for (let s = firstTick; s <= viewEndSec + 0.000001; s += timeStep) {
      const x = Math.round(timeToX(s, g)) + 0.5;
      if (x < px + 1 || x > px + pw - 1) continue;
      ctx.strokeStyle = "rgba(225, 230, 238, 0.055)";
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x, py + ph);
      ctx.stroke();
    }
    if (display.split && renderData.original) {
      const sx = px + display.splitPos * pw;
      ctx.save();
      ctx.strokeStyle = "#F4F1EA";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sx, py);
      ctx.lineTo(sx, py + ph);
      ctx.stroke();
      ctx.fillStyle = "#F4F1EA";
      ctx.beginPath();
      ctx.moveTo(sx - 5, py + 8);
      ctx.lineTo(sx + 5, py + 8);
      ctx.lineTo(sx, py + 15);
      ctx.closePath();
      ctx.fill();
      drawSplitLabels(ctx, sx, py, t);
      ctx.restore();
    }
    ctx.restore();

    ctx.font = `500 10px ${mono}`;
    ctx.fillStyle = "#8E96A2";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (const f of freqTicks) {
      const y = freqToY(f, g);
      if (y < py + 8 || y > py + ph - 5) continue;
      ctx.fillText(formatFreqTick(f), px - 14, y);
      ctx.strokeStyle = "rgba(205, 212, 223, 0.26)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 5, Math.round(y) + 0.5);
      ctx.lineTo(px, Math.round(y) + 0.5);
      ctx.stroke();
    }
    ctx.textAlign = "left";
    ctx.fillStyle = "#5F6875";
    ctx.font = `600 10px ${sans}`;
    ctx.fillText(t("Hz"), 9, 15);
    ctx.fillText(t("sec"), 9, size.h - 9);
    ctx.font = `500 10px ${mono}`;
    ctx.fillStyle = "#8E96A2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let s = firstTick; s <= viewEndSec + 0.000001; s += timeStep) {
      const x = timeToX(s, g);
      if (x < px + 8 || x > px + pw - 8) continue;
      ctx.fillText(formatTimeTick(s, timeStep, t), x, py + ph + 14);
      ctx.strokeStyle = "rgba(205, 212, 223, 0.26)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + 0.5, py + ph);
      ctx.lineTo(Math.round(x) + 0.5, py + ph + 4);
      ctx.stroke();
    }
    ctx.textAlign = "left";
    ctx.strokeStyle = "#1E232D";
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    try {
      return output.toDataURL("image/png");
    } catch {
      return null;
    }
  }, [display, geometry, renderData, size.h, size.w, timeToX, freqToY, t]);

  snapshotRef.current = captureSnapshot;
  useEffect(() => () => {
    if (snapshotRef.current === captureSnapshot) snapshotRef.current = null;
  }, [captureSnapshot, snapshotRef]);

  drawOverlayRef.current = drawOverlay;
  useEffect(() => {
    drawOverlay();
  }, [drawOverlay, player.clockVersion, player.playing]);
  useEffect(() => {
    if (!player.playing) return;
    let raf = 0;
    const tick = () => {
      drawOverlayRef.current();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [player.playing]);

  const cursorReadout = cursor ? (
    <div
      className="canvas-hover-readout"
      style={{
        left: clamp(cursor.x + 14, 8, Math.max(8, size.w - 190)),
        top: clamp(cursor.y - 34, 6, Math.max(6, size.h - 38)),
      }}
      aria-hidden="true"
    >
      <span>{formatKHz(cursor.freq)}</span>
      <i />
      <span>{cursor.time.toFixed(3)} {t("s")}</span>
    </div>
  ) : null;

  return (
    <div className="spectro-stage" ref={stageRef}>
      <canvas
        ref={glCanvasRef}
        className="spectro-gl"
        style={{
          left: LEFT,
          top: TOP,
          width: Math.max(0, size.w - LEFT - RIGHT),
          height: Math.max(0, size.h - TOP - BOTTOM),
        }}
        aria-hidden="true"
      />
      <canvas
        ref={overlayRef}
        className="spectro-overlay"
        tabIndex={0}
        role="application"
        aria-label={t("Interactive spectrogram. Drag a layer frame with the mouse; in brush mode, draw on the canvas. The mouse wheel changes time zoom, Ctrl and the wheel zoom frequencies. Middle or right button, Alt or Space with the left button pans. Arrow keys scroll the zoomed area. Exact values are available in the inspector's numeric fields.")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={(e) => {
          if (pointerIdRef.current === e.pointerId) cancelActivePointer();
        }}
        onLostPointerCapture={(e) => {
          if (pointerIdRef.current === e.pointerId) cancelActivePointer();
        }}
        onPointerLeave={() => {
          if (!dragRef.current) setCursor(null);
        }}
        onContextMenu={(e) => e.preventDefault()}
        onDoubleClick={(e) => {
          const { x, y } = localPoint(e);
          const g = geometry;
          const inPlot = x >= g.plotX && x <= g.plotX + g.plotW && y >= g.plotY && y <= g.plotY + g.plotH;
          if (inPlot && !findLayerHit(x, y, g) && !(display.split && Math.abs(x - (g.plotX + display.splitPos * g.plotW)) <= 6)) {
            onViewChange(0, 1);
            onFreqViewChange(0, 1);
          }
        }}
      />
      {viewEnd - viewStart < 0.999 && (
        <OverlayScrollbar
          orientation="horizontal"
          style={{ left: plotX, top: plotY + plotH + 24, width: plotW, height: 10 }}
          viewportFraction={Math.max(0.02, viewEnd - viewStart)}
          scrollFraction={viewStart / Math.max(0.0001, 1 - (viewEnd - viewStart))}
          onScroll={(frac) => {
            const span = viewEnd - viewStart;
            const ns = frac * (1 - span);
            onViewChange(ns, ns + span);
          }}
          label={t("Horizontal spectrogram scroll")}
        />
      )}
      {freqViewEnd - freqViewStart < 0.999 && (
        <OverlayScrollbar
          orientation="vertical"
          style={{ left: plotX + plotW + 6, top: plotY, width: 10, height: plotH }}
          viewportFraction={Math.max(0.02, freqViewEnd - freqViewStart)}
          scrollFraction={(1 - (freqViewEnd - freqViewStart) - freqViewStart) / Math.max(0.0001, 1 - (freqViewEnd - freqViewStart))}
          onScroll={(frac) => {
            const span = freqViewEnd - freqViewStart;
            const lo = (1 - span) * (1 - frac);
            onFreqViewChange(lo, lo + span);
          }}
          label={t("Vertical frequency scroll")}
        />
      )}
      {glError && (
        <div className="canvas-error" role="alert">
          <strong>{t("Could not enable WebGL2.")}</strong>
          <span>{glError ? `${glError}. ` : ""}{t("Update the graphics driver or WebView2.")}</span>
        </div>
      )}
      {cursorReadout}
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}
