import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  CarrierFilters,
  CodecPresetId,
  DisplaySettings,
  DroneParams,
  ExportSettings,
  Layer,
  LoadedAudio,
  PlaybackMode,
  PresetFile,
  Project,
  RenderData,
  RenderRequest,
  RasterInfo,
  SavedSession,
  TagEntry,
  ToastMessage,
} from "./types";
import * as api from "./lib/api";
import {
  clamp,
  createDefaultProject,
  DEFAULT_DISPLAY,
  DEFAULT_DRONE,
  defaultExportFor,
  defaultFilters,
  defaultLayerRange,
  effectiveDuration,
  formatBytes,
  formatKHz,
  formatTime,
  hexSeed,
  makeLayer,
  maxFrequencyHz,
  roundTo,
  signed,
  sourceStem,
} from "./lib/defaults";
import { useHistory } from "./hooks/useHistory";
import { usePlayer } from "./hooks/usePlayer";
import { TopBar } from "./components/TopBar";
import { EmptyState } from "./components/EmptyState";
import { CanvasPanel } from "./components/CanvasPanel";
import { Inspector } from "./components/Inspector";
import { DroneModal } from "./components/DroneModal";
import { ExportModal } from "./components/ExportModal";
import { AdvancedModal } from "./components/AdvancedModal";
import { Toasts } from "./components/Toasts";
import { Icon } from "./components/Icon";
import { IconButton } from "./components/controls";
import { normalizeLanguage, useI18n } from "./i18n";
import { localizeBackend } from "./i18n/backend";

const SESSION_KEY = "spectrostego.session.v1";
const AUDIO_EXTENSIONS = ["flac", "wav", "mp3", "m4a", "ogg"];
const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp"];
const VALID_FFT = [1024, 2048, 4096, 8192];
const VALID_PALETTES = ["magma", "inferno", "viridis", "grayscale", "audacity"];

function errorText(error: unknown): string {
  if (typeof error === "string") return localizeBackend(error);
  if (error instanceof Error) return localizeBackend(error.message);
  try { return localizeBackend(JSON.stringify(error)); } catch { return localizeBackend(String(error)); }
}

function isTextEditingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLSelectElement) return true;
  if (target instanceof HTMLInputElement) {
    return !["range", "checkbox", "radio", "button", "submit", "file"].includes(target.type);
  }
  return false;
}

function sanitizeDisplay(raw: Partial<DisplaySettings> | null | undefined): DisplaySettings {
  const d = { ...DEFAULT_DISPLAY, ...(raw ?? {}) } as DisplaySettings;
  if (!VALID_FFT.includes(d.fftSize)) d.fftSize = 2048;
  if (d.windowKind !== "hann" && d.windowKind !== "blackman") d.windowKind = "hann";
  if (!VALID_PALETTES.includes(d.palette)) d.palette = "magma";
  if (d.freqScale !== "linear" && d.freqScale !== "log") d.freqScale = "linear";
  d.dbFloor = clamp(Number(d.dbFloor) || -82, -120, -45);
  d.dbCeil = clamp(Number(d.dbCeil) || -8, Math.max(-35, d.dbFloor + 10), 0);
  d.split = Boolean(d.split);
  d.splitPos = clamp(Number(d.splitPos) || 0.5, 0.02, 0.98);
  return d;
}

function sanitizeProject(raw: unknown, loaded: LoadedAudio | null): Project {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<Project>;
  const demoLoaded = { sampleRate: 44100, durationSec: 12 } as LoadedAudio;
  const base = loaded ?? demoLoaded;
  const filterBase = defaultFilters(base.durationSec);
  const rawFilters = (r.filters && typeof r.filters === "object" ? r.filters : {}) as Partial<CarrierFilters>;
  const totalDuration = Math.max(0.01, base.durationSec);
  const rawTrimStart = Number(rawFilters.trimStartSec ?? 0);
  const rawTrimEnd = Number(rawFilters.trimEndSec ?? totalDuration);
  let trimStart = clamp(Number.isFinite(rawTrimStart) ? rawTrimStart : 0, 0, Math.max(0, totalDuration - 0.1));
  let trimEnd = clamp(Number.isFinite(rawTrimEnd) && rawTrimEnd > 0 ? rawTrimEnd : totalDuration, Math.min(0.1, totalDuration), totalDuration);
  if (trimEnd < trimStart + 0.1) {
    trimEnd = Math.min(totalDuration, Math.max(trimStart + 0.1, trimEnd));
    trimStart = Math.max(0, Math.min(trimStart, trimEnd - 0.1));
  }
  const filters: CarrierFilters = {
    ...filterBase,
    ...rawFilters,
    lowPassHz: clamp(Number(rawFilters.lowPassHz ?? filterBase.lowPassHz), 300, 2500),
    lowPassSlope: [12, 24, 36, 48].includes(Number(rawFilters.lowPassSlope)) ? Number(rawFilters.lowPassSlope) : 24,
    fadeInSec: clamp(Number(rawFilters.fadeInSec ?? filterBase.fadeInSec), 0, 10),
    fadeOutSec: clamp(Number(rawFilters.fadeOutSec ?? filterBase.fadeOutSec), 0, 10),
    trimStartSec: trimStart,
    trimEndSec: trimEnd,
    lowPassEnabled: rawFilters.lowPassEnabled ?? true,
    spectralCarve: Boolean(rawFilters.spectralCarve),
  };
  const durationBase = loaded ? effectiveDuration(loaded, filters) : 12;
  const rawLayers = Array.isArray(r.layers) && r.layers.length > 0 ? r.layers : [makeLayer(1, base.sampleRate, base.durationSec)];
  const layers: Layer[] = rawLayers.map((rawLayer, index) => {
    const l = (rawLayer && typeof rawLayer === "object" ? rawLayer : {}) as Partial<Layer>;
    const seed = makeLayer(Number(l.id) || index + 1, base.sampleRate, base.durationSec);
    const merged: Layer = { ...seed, ...l, id: Number(l.id) || index + 1, name: l.name || seed.name };
    merged.kind = ["text", "image", "qr", "morse", "brush", "none"].includes(merged.kind) ? merged.kind : "text";
    merged.minHz = clamp(Number(merged.minHz) || seed.minHz, 20, maxFrequencyHz(base.sampleRate) - 50);
    merged.maxHz = clamp(Number(merged.maxHz) || seed.maxHz, merged.minHz + 50, maxFrequencyHz(base.sampleRate));
    merged.startSec = clamp(Number(merged.startSec) || 0, 0, Math.max(0, durationBase - 0.12));
    merged.durationSec = clamp(Number(merged.durationSec) || seed.durationSec, 0.12, Math.max(0.12, durationBase - merged.startSec));
    merged.fontSize = clamp(Number(merged.fontSize) || 132, 36, 220);
    merged.tracking = clamp(Number(merged.tracking) || 0, -4, 24);
    merged.lineHeight = clamp(Number(merged.lineHeight) || 1.12, 0.85, 1.6);
    merged.outline = clamp(Number(merged.outline) || 0, 0, 6);
    merged.brightness = clamp(Number(merged.brightness) || 0, -1, 1);
    merged.contrast = clamp(Number(merged.contrast ?? 0.35), -1, 1.5);
    merged.gamma = clamp(Number(merged.gamma) || 1, 0.4, 2.4);
    merged.text = typeof merged.text === "string" ? merged.text : "";
    merged.fontId = merged.fontId || "builtin:russo";
    merged.logCompensate = Boolean(merged.logCompensate);
    merged.brushMask = typeof merged.brushMask === "string" ? merged.brushMask : "";
    merged.brushTool = merged.brushTool === "eraser" ? "eraser" : "brush";
    merged.brushShape = ["free", "rect", "ellipse"].includes(merged.brushShape) ? merged.brushShape : "free";
    merged.brushSize = clamp(Number(merged.brushSize) || 22, 2, 72);
    merged.brushHardness = clamp(Number(merged.brushHardness ?? 0.65), 0, 1);
    merged.brushOpacity = clamp(Number(merged.brushOpacity ?? 0.9), 0.05, 1);
    merged.muted = Boolean(merged.muted);
    merged.flipH = Boolean(merged.flipH);
    merged.flipV = Boolean(merged.flipV);
    return merged;
  });
  const rawExport = (r.exportSettings && typeof r.exportSettings === "object" ? r.exportSettings : {}) as Partial<ExportSettings>;
  const exportSettings: ExportSettings = {
    ...defaultExportFor(loaded),
    ...rawExport,
    format: rawExport.format === "wav" ? "wav" : "flac",
    bitDepth: rawExport.bitDepth === 24 ? 24 : 16,
    sampleRate: rawExport.sampleRate === 48000 ? 48000 : 44100,
    stripMetadata: rawExport.stripMetadata ?? true,
    tags: Array.isArray(rawExport.tags)
      ? rawExport.tags.filter((t): t is TagEntry => Boolean(t) && typeof t.key === "string" && typeof t.value === "string").slice(0, 24).map((t) => ({ key: t.key, value: t.value }))
      : [],
  };
  return {
    filters,
    layers,
    payloadGainDb: clamp(Number(r.payloadGainDb ?? -18), -48, 0),
    stereoWidth: clamp(Number(r.stereoWidth ?? 0), 0, 100),
    carrierGainDb: clamp(Number(r.carrierGainDb ?? 0), -24, 12),
    phaseSeed: (Number(r.phaseSeed ?? 0x51a7) >>> 0) || 0x51a7,
    exportSettings,
  };
}

function computeAutoDuration(layer: Layer, raster: RasterInfo, duration: number, nyq: number, plotW: number, plotH: number): number {
  const aspect = raster.width / Math.max(1, raster.height);
  const band = Math.max(50, layer.maxHz - layer.minHz);
  const raw = (aspect * band * duration * Math.max(120, plotH)) / (Math.max(200, plotW) * Math.max(1000, nyq));
  const maxDur = Math.max(0.35, duration - layer.startSec - 0.02);
  return roundTo(clamp(raw, 0.35, maxDur), 0.01);
}

function chooseLayerPlacement(sampleRate: number, active: Layer, clipDuration: number): { minHz: number; maxHz: number; startSec: number } {
  const cap = maxFrequencyHz(sampleRate);
  let minHz: number;
  let maxHz: number;
  if (active.minHz - 700 >= 1200) {
    // Свободная полоса под активным слоем: не перекрываем его буквы.
    maxHz = active.minHz - 500;
    minHz = Math.max(500, maxHz - 2300);
    if (maxHz - minHz < 700) minHz = Math.max(300, maxHz - 700);
  } else if (cap - (active.maxHz + 700) >= 900) {
    // Иначе поднимаем новый слой выше активного.
    minHz = active.maxHz + 500;
    maxHz = Math.min(cap, minHz + 2400);
  } else {
    const range = defaultLayerRange(sampleRate);
    minHz = Math.max(300, range.minHz - 1200);
    maxHz = Math.min(cap, minHz + 2200);
  }
  const preferredStart = active.startSec + active.durationSec * 0.52;
  const startSec = clamp(preferredStart, 0, Math.max(0, clipDuration - 0.45));
  return { minHz, maxHz, startSec };
}

export default function App() {
  const { t, language, setLanguage } = useI18n();
  const [loaded, setLoaded] = useState<LoadedAudio | null>(null);
  const [source, setSource] = useState<SavedSession["source"]>(null);
  const [display, setDisplay] = useState<DisplaySettings>({ ...DEFAULT_DISPLAY });
  const [droneParams, setDroneParams] = useState<DroneParams>({ ...DEFAULT_DRONE });
  const [selectedLayerId, setSelectedLayerId] = useState<number | null>(null);
  const [fonts, setFonts] = useState<import("./types").FontInfo[]>([]);
  const [fontsLoading, setFontsLoading] = useState(true);
  const [renderData, setRenderData] = useState<RenderData | null>(null);
  const [rendering, setRendering] = useState(false);
  const [viewStart, setViewStart] = useState(0);
  const [viewEnd, setViewEnd] = useState(1);
  const [freqViewStart, setFreqViewStart] = useState(0);
  const [freqViewEnd, setFreqViewEnd] = useState(1);
  const [plotSize, setPlotSize] = useState({ w: 1000, h: 600 });
  const [useCodec, setUseCodec] = useState(false);
  const [codecPreset, setCodecPreset] = useState<CodecPresetId>("mp3_128");
  const [glyphWarning, setGlyphWarning] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [droneOpen, setDroneOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [snapshotBusy, setSnapshotBusy] = useState(false);
  const [droneBusy, setDroneBusy] = useState(false);
  const [upsampling, setUpsampling] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [longTrackDismissed, setLongTrackDismissed] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const initialProject = useMemo(() => createDefaultProject({ sampleRate: 44100, durationSec: 12 } as LoadedAudio), []);
  const history = useHistory(initialProject);
  const project = history.project;
  const toastId = useRef(0);
  const addToast = useCallback((payload: Omit<ToastMessage, "id">) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-3), { ...payload, id }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), payload.tone === "error" ? 9000 : 6000);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const clipDuration = useMemo(() => (loaded ? effectiveDuration(loaded, project.filters) : 0), [loaded, project.filters]);
  const activeLayer = useMemo(() => project.layers.find((l) => l.id === selectedLayerId) ?? project.layers[0] ?? null, [project.layers, selectedLayerId]);
  const safeSelectedId = activeLayer?.id ?? 0;
  const handlePlayerError = useCallback((message: string) => addToast({ tone: "error", title: t("Player"), detail: message }), [addToast, t]);
  const player = usePlayer({ meta: renderData?.meta ?? null, useCodec, codecPreset, onError: handlePlayerError, t });

  const playerRef = useRef(player);
  playerRef.current = player;
  const loadedRef = useRef<LoadedAudio | null>(loaded);
  loadedRef.current = loaded;
  const projectRef = useRef(project);
  projectRef.current = project;
  const renderDataRef = useRef(renderData);
  renderDataRef.current = renderData;
  const activeLayerRef = useRef<Layer | null>(activeLayer);
  activeLayerRef.current = activeLayer;
  const plotSizeRef = useRef(plotSize);
  plotSizeRef.current = plotSize;
  const displayRef = useRef(display);
  displayRef.current = display;
  const pendingAutoFitRef = useRef(false);
  const prevClipRef = useRef(0);
  const renderSeqRef = useRef(0);
  const sessionReadyRef = useRef(false);
  const snapshotRef = useRef<(() => string | null) | null>(null);

  const patchDisplay = useCallback((patch: Partial<DisplaySettings>) => {
    setDisplay((prev) => ({ ...prev, ...patch }));
  }, []);
  const handleViewChange = useCallback((start: number, end: number) => {
    const s = clamp(start, 0, 0.999);
    const e = clamp(end, s + 0.001, 1);
    setViewStart(s);
    setViewEnd(e);
  }, []);
  const handleFreqViewChange = useCallback((start: number, end: number) => {
    const s = clamp(start, 0, 0.999);
    const e = clamp(end, s + 0.001, 1);
    setFreqViewStart(s);
    setFreqViewEnd(e);
  }, []);
  const resetView = useCallback(() => {
    setViewStart(0);
    setViewEnd(1);
    setFreqViewStart(0);
    setFreqViewEnd(1);
  }, []);
  const handlePlotSizeChange = useCallback((w: number, h: number) => {
    setPlotSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
  }, []);

  const applyLoaded = useCallback((info: LoadedAudio, nextProject: Project, nextSource: SavedSession["source"], autoFit: boolean, preserveDisplay = false) => {
    playerRef.current.stop();
    setLoaded(info);
    setSource(nextSource);
    history.reset(nextProject);
    setSelectedLayerId(nextProject.layers[0]?.id ?? null);
    if (!preserveDisplay) setDisplay({ ...DEFAULT_DISPLAY });
    setUseCodec(false);
    setRenderData(null);
    setViewStart(0);
    setViewEnd(1);
    setFreqViewStart(0);
    setFreqViewEnd(1);
    setBannerDismissed(false);
    setLongTrackDismissed(false);
    setGlyphWarning([]);
    pendingAutoFitRef.current = autoFit;
  }, [history.reset]);

  const showOpenError = useCallback((title: string, error: unknown) => {
    addToast({ tone: "error", title, detail: errorText(error) });
  }, [addToast]);

  const handleOpenAudio = useCallback(async (preselectedPath?: string) => {
    if (!api.isTauriRuntime() && !preselectedPath) {
      addToast({ tone: "error", title: t("Desktop app required"), detail: t("System dialogs are available in the desktop app. Launch SpectroStego.") });
      return;
    }
    let path = preselectedPath ?? null;
    try {
      if (!path) path = await api.openAudioDialog();
    } catch (error) {
      showOpenError(t("Could not open dialog"), error);
      return;
    }
    if (!path) return;
    setOpening(true);
    playerRef.current.stop();
    try {
      const info = await api.loadAudio(path);
      const preserveSettings = !loadedRef.current;
      const next = preserveSettings ? sanitizeProject(projectRef.current, info) : createDefaultProject(info);
      applyLoaded(info, next, { kind: "file", path: info.path ?? path, upsampled: false }, true, preserveSettings);
      addToast({
        tone: "success",
        title: t("Audio loaded"),
        detail: t("{name} · {sampleRate} · {duration} · {channels}", {
          name: info.name,
          sampleRate: formatKHz(info.sampleRate),
          duration: formatTime(info.durationSec, false),
          channels: info.channels === 1 ? t("mono") : t("stereo"),
        }),
      });
    } catch (error) {
      showOpenError(t("Could not load audio"), error);
    } finally {
      setOpening(false);
    }
  }, [addToast, applyLoaded, showOpenError, t]);

  const handleGenerateDrone = useCallback(async () => {
    if (!api.isTauriRuntime()) {
      addToast({ tone: "error", title: t("Desktop app required"), detail: t("The drone generator is available in the desktop app.") });
      return;
    }
    setDroneBusy(true);
    playerRef.current.stop();
    try {
      const params = { ...droneParams };
      const info = await api.generateDrone(params);
      const preserveSettings = !loadedRef.current;
      const next = preserveSettings ? sanitizeProject(projectRef.current, info) : createDefaultProject(info);
      applyLoaded(info, next, { kind: "drone", params }, true, preserveSettings);
      setDroneOpen(false);
      addToast({
        tone: "success",
        title: t("Clean carrier ready"),
        detail: t("{hz} Hz · {duration} · {sampleRate}", {
          hz: Math.round(params.baseHz),
          duration: formatTime(params.durationSec, false),
          sampleRate: formatKHz(info.sampleRate),
        }),
      });
    } catch (error) {
      showOpenError(t("Could not create carrier"), error);
    } finally {
      setDroneBusy(false);
    }
  }, [addToast, applyLoaded, droneParams, showOpenError, t]);

  const handleUpsample = useCallback(async () => {
    if (!loadedRef.current || upsampling) return;
    setUpsampling(true);
    try {
      const info = await api.convertRate(44100);
      setLoaded(info);
      setSource((prev) => (prev?.kind === "file" ? { ...prev, upsampled: true } : prev));
      setBannerDismissed(false);
      setRenderData(null);
      setViewStart(0);
      setViewEnd(1);
      setFreqViewStart(0);
      setFreqViewEnd(1);
      addToast({
        tone: "success",
        title: t("Sample rate raised to 44.1 kHz"),
        detail: t("The frequency grid for layers is wider. The source file on disk was not changed."),
      });
    } catch (error) {
      showOpenError(t("Upsampling failed"), error);
    } finally {
      setUpsampling(false);
    }
  }, [addToast, showOpenError, t, upsampling]);

  const handleSnapshot = useCallback(async () => {
    const base = loadedRef.current;
    if (!base || !renderDataRef.current) return;
    if (!api.isTauriRuntime()) {
      addToast({ tone: "error", title: t("Snapshot is available in the desktop app"), detail: t("Launch SpectroStego via Tauri.") });
      return;
    }
    setSnapshotBusy(true);
    try {
      const stem = sourceStem(base.path, sourceStem(base.name, "spectro"));
      const dataUrl = snapshotRef.current?.();
      if (!dataUrl) {
        addToast({ tone: "warning", title: t("Spectrogram is not ready yet"), detail: t("Wait for the chart to update and try again.") });
        return;
      }
      const target = await api.chooseSnapshotPath(`${stem}_spectrogram.png`);
      if (!target) return;
      await api.savePngSnapshot(target, dataUrl);
      addToast({ tone: "success", title: t("PNG snapshot saved"), detail: sourceStem(target, `${stem}_spectrogram.png`) });
    } catch (error) {
      showOpenError(t("Could not save snapshot"), error);
    } finally {
      setSnapshotBusy(false);
    }
  }, [addToast, showOpenError, t]);

  const finishImageImport = useCallback((path: string) => {
    const active = activeLayerRef.current;
    const base = loadedRef.current;
    if (!base) {
      addToast({ tone: "info", title: t("Load audio first"), detail: t("Then insert an image into the layer.") });
      return;
    }
    if (active && active.kind === "image") {
      pendingAutoFitRef.current = true;
      history.commit((draft) => {
        const layer = draft.layers.find((l) => l.id === active.id);
        if (layer) layer.imagePath = path;
        return draft;
      });
      addToast({ tone: "info", title: t("Image loaded"), detail: t("Proportions are fitted to the linear scale.") });
      return;
    }
    const dur = effectiveDuration(base, projectRef.current.filters);
    const id = Math.max(0, ...projectRef.current.layers.map((l) => l.id)) + 1;
    const layer = makeLayer(id, base.sampleRate, dur, "image");
    const activeNow = activeLayerRef.current ?? projectRef.current.layers[0];
    if (activeNow) Object.assign(layer, chooseLayerPlacement(base.sampleRate, activeNow, dur));
    layer.imagePath = path;
    layer.text = "";
    layer.fontSize = 132;
    pendingAutoFitRef.current = true;
    history.commit((draft) => {
      draft.layers.push(layer);
      return draft;
    });
    setSelectedLayerId(id);
    addToast({ tone: "info", title: t("Image added as a new layer"), detail: t("Proportions are fitted automatically.") });
  }, [addToast, history.commit, t]);

  const handleOpenImage = useCallback(async () => {
    try {
      const path = await api.openImageDialog();
      if (path) finishImageImport(path);
    } catch (error) {
      showOpenError(t("Could not select image"), error);
    }
  }, [finishImageImport, showOpenError, t]);

  const handlePasteImage = useCallback(async () => {
    if (!loadedRef.current) {
      addToast({ tone: "info", title: t("Load audio first") });
      return;
    }
    try {
      const path = await api.pasteImage();
      finishImageImport(path);
    } catch (error) {
      addToast({ tone: "error", title: t("Paste image"), detail: errorText(error) });
    }
  }, [addToast, finishImageImport, t]);

  const updateLayer = useCallback((id: number, patch: Partial<Layer>, coalesceKey?: string) => {
    history.commit((draft) => {
      const layer = draft.layers.find((l) => l.id === id);
      if (!layer) return draft;
      Object.assign(layer, patch);
      return draft;
    }, coalesceKey);
  }, [history.commit]);

  const updateFilters = useCallback((patch: Partial<CarrierFilters>, coalesceKey?: string) => {
    history.commit((draft) => {
      Object.assign(draft.filters, patch);
      if ("trimStartSec" in patch || "trimEndSec" in patch) {
        const base = loadedRef.current;
        if (base) {
          const dur = effectiveDuration(base, draft.filters);
          draft.layers = draft.layers.map((l) => {
            const startSec = clamp(l.startSec, 0, Math.max(0, dur - 0.12));
            return { ...l, startSec, durationSec: clamp(l.durationSec, 0.12, Math.max(0.12, dur - startSec)) };
          });
        }
      }
      return draft;
    }, coalesceKey);
  }, [history.commit]);

  const updateSynth = useCallback((patch: Partial<Pick<Project, "payloadGainDb" | "stereoWidth" | "carrierGainDb">>, coalesceKey?: string) => {
    history.commit((draft) => {
      Object.assign(draft, patch);
      return draft;
    }, coalesceKey);
  }, [history.commit]);

  const updateExportSettings = useCallback((settings: ExportSettings, coalesceKey?: string) => {
    history.commit((draft) => {
      draft.exportSettings = settings;
      return draft;
    }, coalesceKey);
  }, [history.commit]);

  const addLayer = useCallback(() => {
    const active = activeLayerRef.current;
    const base = loadedRef.current;
    if (!base || !active) return;
    const dur = effectiveDuration(base, projectRef.current.filters);
    const id = Math.max(0, ...projectRef.current.layers.map((l) => l.id)) + 1;
    const layer = makeLayer(id, base.sampleRate, dur, "text");
    layer.name = `Layer ${String(id).padStart(2, "0")}`;
    layer.text = `KEY ${String(id).padStart(2, "0")}`;
    layer.fontSize = 108;
    Object.assign(layer, chooseLayerPlacement(base.sampleRate, active, dur));
    layer.durationSec = clamp(active.durationSec * 0.5, 0.45, Math.max(0.45, dur - layer.startSec));
    pendingAutoFitRef.current = true;
    history.commit((draft) => {
      draft.layers.push(layer);
      return draft;
    });
    setSelectedLayerId(id);
  }, [history.commit]);

  const removeLayer = useCallback((id: number) => {
    if (projectRef.current.layers.length <= 1) return;
    const index = projectRef.current.layers.findIndex((l) => l.id === id);
    const next = projectRef.current.layers[index + 1] ?? projectRef.current.layers[index - 1];
    history.commit((draft) => {
      draft.layers = draft.layers.filter((l) => l.id !== id);
      return draft;
    });
    if (next) setSelectedLayerId(next.id);
  }, [history.commit]);

  const duplicateLayer = useCallback(() => {
    const active = activeLayerRef.current;
    const base = loadedRef.current;
    if (!active || !base) return;
    const dur = effectiveDuration(base, projectRef.current.filters);
    const id = Math.max(0, ...projectRef.current.layers.map((l) => l.id)) + 1;
    const latestStart = Math.max(0, dur - active.durationSec);
    const shifted = active.startSec + 0.5;
    const after = active.startSec + active.durationSec;
    const startSec = shifted <= latestStart + 1e-4
      ? shifted
      : after <= latestStart + 1e-4
        ? after
        : latestStart;
    const copy: Layer = {
      ...active,
      id,
      startSec: roundTo(clamp(startSec, 0, latestStart), 0.001),
    };
    history.commit((draft) => {
      const sourceIndex = draft.layers.findIndex((l) => l.id === active.id);
      if (sourceIndex < 0) draft.layers.push(copy);
      else draft.layers.splice(sourceIndex + 1, 0, copy);
      return draft;
    });
    setSelectedLayerId(id);
  }, [history.commit]);

  const changeKind = useCallback((id: number, kind: Layer["kind"]) => {
    const exist = projectRef.current.layers.find((l) => l.id === id);
    if (!exist) return;
    const target: Layer["kind"] = kind !== "none" && exist.kind === kind ? "none" : kind;
    if (target === exist.kind) return;
    pendingAutoFitRef.current = target !== "brush" && target !== "none";
    history.commit((draft) => {
      const layer = draft.layers.find((l) => l.id === id);
      if (!layer) return draft;
      layer.kind = target;
      if (target === "qr" && layer.text.trim() === "") layer.text = "https://example.org/key";
      if (target === "morse" && layer.text.trim() === "") layer.text = "SOS SPECTRO";
      return draft;
    });
  }, [history.commit]);

  const autoFitActive = useCallback(() => {
    const layer = activeLayerRef.current;
    const meta = renderDataRef.current?.meta;
    if (!layer || !meta) {
      addToast({ tone: "info", title: t("Proportions are still being calculated"), detail: t("Wait for the layer's first render and try again.") });
      return;
    }
    const raster = meta.layerRasters.find((r) => r.layerId === layer.id);
    if (!raster) {
      addToast({
        tone: "warning",
        title: t("The layer has no raster"),
        detail: t("Check the warnings: the image may not be loaded or the font may lack glyphs."),
      });
      return;
    }
    const durationSec = computeAutoDuration(layer, raster, meta.durationSec, meta.nyquistHz, plotSizeRef.current.w, plotSizeRef.current.h);
    history.commit((draft) => {
      const target = draft.layers.find((l) => l.id === layer.id);
      if (target) target.durationSec = durationSec;
      return draft;
    });
    addToast({
      tone: "info",
      title: t("Proportions fitted"),
      detail: t("Layer duration: {duration} s. The drawing's width and height are now matched on the linear scale.", { duration: durationSec.toFixed(2) }),
    });
  }, [addToast, history.commit, t]);

  const handleModeChange = useCallback((mode: PlaybackMode) => {
    playerRef.current.setMode(mode);
    if (mode !== "mix") setUseCodec(false);
  }, []);
  const handleOpenHelp = useCallback(() => {
    api.openHelpWindow(language).catch((error) => showOpenError(t("Could not open help"), error));
  }, [language, showOpenError, t]);

  useEffect(() => {
    api.syncHelpLanguage(language).catch(() => undefined);
  }, [language]);

  useEffect(() => {
    document.title = t("SpectroStego · spectral steganography");
  }, [t]);

  useEffect(() => {
    const blockWheelZoom = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) e.preventDefault();
    };
    const blockKeyZoom = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && ["0", "-", "_", "=", "+"].includes(e.key)) {
        e.preventDefault();
      }
    };
    const isWindows = navigator.userAgent.includes("Windows");
    const heldKeys = new Set<string>();
    const blockSystemMenu = (e: KeyboardEvent) => {
      if (!isWindows || e.key !== "Alt") return;
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (heldKeys.size === 0) e.preventDefault();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Alt") heldKeys.add(e.key);
      blockKeyZoom(e);
      blockSystemMenu(e);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== "Alt") heldKeys.delete(e.key);
      blockSystemMenu(e);
    };
    const clearHeldKeys = () => heldKeys.clear();
    window.addEventListener("wheel", blockWheelZoom, { passive: false, capture: true });
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", clearHeldKeys);
    return () => {
      window.removeEventListener("wheel", blockWheelZoom, { capture: true });
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", clearHeldKeys);
    };
  }, []);

  // Первичная загрузка шрифтов.
  useEffect(() => {
    let alive = true;
    if (!api.isTauriRuntime()) {
      setFontsLoading(false);
      return;
    }
    api.getFonts()
      .then((result) => { if (alive) setFonts(result); })
      .catch((error) => { if (alive) addToast({ tone: "warning", title: t("System fonts are unavailable"), detail: errorText(error) }); })
      .finally(() => { if (alive) setFontsLoading(false); });
    return () => { alive = false; };
  }, [addToast, t]);

  // Восстановление сессии при запуске.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!api.isTauriRuntime()) return;
        const raw = window.localStorage.getItem(SESSION_KEY);
        if (!raw) return;
        const session = JSON.parse(raw) as SavedSession;
        if (!session || session.version !== 1) return;
        const savedLanguage = normalizeLanguage(session.language);
        if (savedLanguage) setLanguage(savedLanguage);
        setDisplay(sanitizeDisplay(session.display));
        setDroneParams({ ...DEFAULT_DRONE, ...(session.droneParams ?? {}) });
        if (!session.source) {
          history.reset(sanitizeProject(session.project, null));
          return;
        }
        setRestoring(true);
        try {
          let info: LoadedAudio;
          if (session.source.kind === "file") {
            info = await api.loadAudio(session.source.path);
            if (session.source.upsampled) info = await api.convertRate(44100);
          } else {
            info = await api.generateDrone(session.source.params);
          }
          if (cancelled) return;
          const restored = sanitizeProject(session.project, info);
          setLoaded(info);
          setSource(session.source);
          history.reset(restored);
          setSelectedLayerId(session.selectedLayerId && restored.layers.some((l) => l.id === session.selectedLayerId) ? session.selectedLayerId : restored.layers[0]?.id ?? null);
          setViewStart(0);
          setViewEnd(1);
          setFreqViewStart(0);
          setFreqViewEnd(1);
          pendingAutoFitRef.current = false;
          addToast({
            tone: "info",
            title: t("Session restored"),
            detail: session.source.kind === "file" ? info.name : t("Clean sub-bass carrier"),
          });
        } catch (error) {
          if (!cancelled) {
            setDisplay(sanitizeDisplay(session.display));
            const fallback = sanitizeProject(session.project, null);
            history.reset(fallback);
            setSource(null);
            setSelectedLayerId(
              session.selectedLayerId && fallback.layers.some((l) => l.id === session.selectedLayerId)
                ? session.selectedLayerId
                : fallback.layers[0]?.id ?? null,
            );
            pendingAutoFitRef.current = false;
            addToast({
              tone: "info",
              title: t("Session source file is unavailable"),
              detail: t("Project settings were preserved. Load the audio again."),
            });
          }
        } finally {
          if (!cancelled) setRestoring(false);
        }
      } catch (error) {
        if (!cancelled) addToast({ tone: "warning", title: t("Could not read the saved session"), detail: errorText(error) });
      } finally {
        sessionReadyRef.current = true;
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Автосохранение параметров сессии.
  useEffect(() => {
    if (!sessionReadyRef.current || restoring) return;
    const timer = window.setTimeout(() => {
      try {
        const session: SavedSession = { version: 1, project, display, selectedLayerId, droneParams, source, language };
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {
        // localStorage может быть переполнен или запрещён: сессия не критична для работы.
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [project, display, selectedLayerId, droneParams, source, restoring, language]);

  // Дебаунс + отмена устаревших фоновых рендеров.
  useEffect(() => {
    if (!loaded) {
      setRenderData(null);
      setRendering(false);
      return;
    }
    const seq = ++renderSeqRef.current;
    const duration = effectiveDuration(loaded, project.filters);
    const request: RenderRequest = {
      project,
      fftSize: display.fftSize,
      window: display.windowKind,
      viewStartSec: viewStart * duration,
      viewEndSec: viewEnd * duration,
      previewWidth: Math.round(clamp(plotSize.w || 1000, 320, 1800)),
      split: display.split,
      useCodec,
      codecPreset,
    };
    setRendering(true);
    const timer = window.setTimeout(async () => {
      try {
        const data = await api.renderPreview(request);
        if (seq !== renderSeqRef.current) return;
        setRenderData(data);
        setRendering(false);
        if (useCodec && data.meta.activePreview !== "codec") {
          const warn = data.meta.warnings.find((w) => w.startsWith("Codec Preview"));
          addToast({ tone: "warning", title: t("Codec Preview failed"), detail: warn ? localizeBackend(warn) : t("Could not produce a compressed preview.") });
        }
      } catch (error) {
        if (seq !== renderSeqRef.current) return;
        const text = errorText(error);
        if (text === "cancelled" || text.includes("cancelled")) return;
        setRendering(false);
        addToast({ tone: "error", title: t("Render error"), detail: text });
      }
    }, 75);
    return () => window.clearTimeout(timer);
  }, [loaded, project, display.fftSize, display.windowKind, viewStart, viewEnd, display.split, plotSize.w, useCodec, codecPreset, addToast, t]);

  // Авто-пропорции после первого рендера нового слоя или подложки.
  useEffect(() => {
    if (!pendingAutoFitRef.current || !renderData || !loaded) return;
    const layer = activeLayerRef.current;
    if (!layer) {
      pendingAutoFitRef.current = false;
      return;
    }
    const raster = renderData.meta.layerRasters.find((r) => r.layerId === layer.id);
    if (!raster) {
      // Растр мог не появиться из-за ошибки содержимого. Не блокируем будущие авто-подгонки.
      pendingAutoFitRef.current = false;
      return;
    }
    pendingAutoFitRef.current = false;
    const durationSec = computeAutoDuration(layer, raster, renderData.meta.durationSec, renderData.meta.nyquistHz, plotSizeRef.current.w, plotSizeRef.current.h);
    if (Math.abs(durationSec - layer.durationSec) > 0.015) {
      history.commit((draft) => {
        const target = draft.layers.find((l) => l.id === layer.id);
        if (target) target.durationSec = durationSec;
        return draft;
      });
    }
  }, [renderData, loaded, history.commit]);

  // При изменении рабочего фрагмента возвращаем вид на весь клип и плейхед в начало.
  useEffect(() => {
    if (!loaded) {
      prevClipRef.current = 0;
      return;
    }
    if (Math.abs(prevClipRef.current - clipDuration) > 0.005) {
      prevClipRef.current = clipDuration;
      setViewStart(0);
      setViewEnd(1);
      setFreqViewStart(0);
      setFreqViewEnd(1);
      playerRef.current.seek(0);
    }
  }, [clipDuration, loaded]);

  // Проверка глифов выбранного шрифта.
  useEffect(() => {
    let alive = true;
    if (!loaded || !activeLayer || activeLayer.kind !== "text") {
      setGlyphWarning([]);
      return;
    }
    if (!api.isTauriRuntime()) return;
    const timer = window.setTimeout(() => {
      api.checkGlyphs(activeLayer.fontId, activeLayer.text)
        .then((missing) => { if (alive) setGlyphWarning(missing); })
        .catch(() => { if (alive) setGlyphWarning([]); });
    }, 140);
    return () => { alive = false; window.clearTimeout(timer); };
  }, [loaded, activeLayer?.id, activeLayer?.fontId, activeLayer?.text, activeLayer?.kind]);

  // Выбранный слой мог исчезнуть после Undo или удаления.
  useEffect(() => {
    if (!loaded || project.layers.length === 0) return;
    if (!project.layers.some((l) => l.id === selectedLayerId)) {
      setSelectedLayerId(project.layers[project.layers.length - 1].id);
    }
  }, [project.layers, selectedLayerId, loaded]);

  const handleSavePreset = useCallback(async () => {
    try {
      const path = await api.savePresetDialog();
      if (!path) return;
      const target = path.toLowerCase().endsWith(".json") ? path : `${path}.json`;
      const preset: PresetFile = { app: "SpectroStego", version: 1, project: projectRef.current, display: displayRef.current, droneParams };
      await api.saveTextFile(target, JSON.stringify(preset, null, 2));
      addToast({ tone: "success", title: t("Preset saved"), detail: sourceStem(target, "spectrostego-preset.json") });
    } catch (error) {
      showOpenError(t("Could not save preset"), error);
    }
  }, [addToast, droneParams, showOpenError, t]);

  const handleLoadPreset = useCallback(async () => {
    try {
      const path = await api.openPresetDialog();
      if (!path) return;
      const text = await api.readTextFile(path);
      const preset = JSON.parse(text) as PresetFile;
      if (!preset || preset.app !== "SpectroStego" || !preset.project || !Array.isArray(preset.project.layers)) {
        throw new Error(t("This is not a SpectroStego preset file."));
      }
      const restored = sanitizeProject(preset.project, loadedRef.current);
      history.reset(restored);
      setDisplay(sanitizeDisplay(preset.display));
      if (preset.droneParams) setDroneParams({ ...DEFAULT_DRONE, ...preset.droneParams });
      setSelectedLayerId(restored.layers[0]?.id ?? null);
      setViewStart(0);
      setViewEnd(1);
      setFreqViewStart(0);
      setFreqViewEnd(1);
      setUseCodec(false);
      playerRef.current.stop();
      pendingAutoFitRef.current = false;
      addToast({
        tone: "success",
        title: t("Preset loaded"),
        detail: t("{layers} layers · {lowPass}", {
          layers: restored.layers.length,
          lowPass: restored.filters.lowPassEnabled ? formatKHz(restored.filters.lowPassHz) : t("Low-Pass off"),
        }),
      });
    } catch (error) {
      showOpenError(t("Could not load preset"), error);
    }
  }, [addToast, history.reset, showOpenError, t]);

  const runExport = useCallback(async (settings: ExportSettings) => {
    const base = loadedRef.current;
    if (!base) return false;
    if (!api.isTauriRuntime()) {
      addToast({ tone: "error", title: t("Export is available in the desktop app"), detail: t("Launch SpectroStego via Tauri.") });
      return false;
    }
    setExporting(true);
    try {
      const ext = settings.format;
      const stem = sourceStem(base.path, sourceStem(base.name, "spectro"));
      let suggested = `${stem}_encoded.${ext}`;
      if (base.path) {
        const match = base.path.match(/^(.*)[\\/][^\\/]+$/);
        if (match) suggested = `${match[1]}${base.path.includes("\\") ? "\\" : "/"}${stem}_encoded.${ext}`;
      }
      const target = await api.chooseExportPath(suggested, ext);
      if (!target) return false;
      const sandboxTags = settings.tags.filter((t) => t.key.trim() && t.value.trim());
      const bypassPayload = playerRef.current.mode === "bypass";
      const result = await api.exportAudio(projectRef.current, { ...settings, bypassPayload }, target);
      setExportOpen(false);
      const metaNote = settings.stripMetadata
        ? sandboxTags.length > 0
          ? t("Source tags removed · user tags: {count}", { count: sandboxTags.length })
          : t("All metadata removed")
        : sandboxTags.length > 0
          ? t("Source metadata preserved · overridden tags: {count}", { count: sandboxTags.length })
          : t("Source metadata preserved");
      addToast({
        tone: "success",
        title: t("{format} ready", { format: result.format.toUpperCase() }),
        detail: [
          sourceStem(result.path, "mix"),
          formatKHz(result.sampleRate),
          t("{bits}-bit", { bits: result.bitDepth }),
          formatBytes(result.fileBytes),
          t("peak {peak} dBFS", { peak: signed(result.peakDb, 2) }),
          ...(bypassPayload ? [t("clean carrier, Bypass")] : []),
          metaNote,
        ].join(" · "),
      });
      return true;
    } catch (error) {
      showOpenError(t("Export failed"), error);
      return false;
    } finally {
      setExporting(false);
    }
  }, [addToast, showOpenError, t]);

  const dragHandlerRef = useRef<(paths: string[]) => void>(() => undefined);
  dragHandlerRef.current = (paths: string[]) => {
    if (paths.length === 0) return;
    const path = paths[0];
    const ext = path.split(".").pop()?.toLowerCase() ?? "";
    if (AUDIO_EXTENSIONS.includes(ext)) {
      void handleOpenAudio(path);
    } else if (IMAGE_EXTENSIONS.includes(ext)) {
      finishImageImport(path);
    } else {
      addToast({
        tone: "warning",
        title: t("Unsupported file"),
        detail: t("Drop audio (FLAC, WAV, MP3, M4A, OGG) or an image (PNG, JPG, WEBP)."),
      });
    }
  };

  useEffect(() => {
    if (!api.isTauriRuntime()) return;
    let disposed = false;
    let unlisten: (() => void) | undefined;
    api.listenForFileDrops(
      (paths) => setDragActive(paths.length > 0),
      () => setDragActive(false),
      (paths) => { setDragActive(false); dragHandlerRef.current(paths); },
    ).then((fn) => {
      if (disposed) fn();
      else unlisten = fn;
    }).catch(() => undefined);
    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  // Горячие клавиши.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = isTextEditingTarget(e.target);
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (e.key === "F1") {
        e.preventDefault();
        void handleOpenHelp();
        return;
      }
      if (mod && key === "z") {
        if (typing) return;
        e.preventDefault();
        if (e.shiftKey) history.redo(); else history.undo();
        return;
      }
      if (mod && key === "y") {
        if (typing) return;
        e.preventDefault();
        history.redo();
        return;
      }
      if (mod && key === "e") {
        e.preventDefault();
        if (loadedRef.current) setExportOpen(true);
        return;
      }
      if (mod && key === "o") {
        e.preventDefault();
        if (!opening) void handleOpenAudio();
        return;
      }
      if (mod && key === "v") {
        if (typing) return;
        if (loadedRef.current) {
          e.preventDefault();
          void handlePasteImage();
        }
        return;
      }
      if (typing || mod || e.altKey) return;
      if (!loadedRef.current) return;
      if (key === "s" || key === "ы") {
        e.preventDefault();
        handleModeChange(playerRef.current.mode === "solo" ? "mix" : "solo");
      } else if (key === "m" || key === "ь") {
        e.preventDefault();
        handleModeChange(playerRef.current.mode === "bypass" ? "mix" : "bypass");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [history.undo, history.redo, handleOpenAudio, handlePasteImage, handleModeChange, handleOpenHelp, opening]);

  const updateDisplayExport = useCallback((settings: ExportSettings) => updateExportSettings(settings, "export-settings"), [updateExportSettings]);
  const phaseSeed = project.phaseSeed;

  const workspace = loaded ? (
    <div className="workspace has-audio">
      <div className="center-area">
        {loaded.durationSec > 300 && clipDuration > 300.5 && !longTrackDismissed && (
          <div className="upsample-banner long-track-banner" role="status">
            <span className="banner-icon"><Icon name="info" size={17} /></span>
            <div className="banner-copy">
              <strong>{t("Track longer than 5 minutes: {duration}.", { duration: formatTime(loaded.durationSec, false) })}</strong>
              <span>{t("Long tracks use more memory for the spectrogram and export. You can trim the working range to the first 5 minutes; the source file will not change.")}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => {
                updateFilters({ trimStartSec: 0, trimEndSec: 300 });
                setLongTrackDismissed(true);
                addToast({
                  tone: "info",
                  title: t("Working range trimmed to 5 minutes"),
                  detail: t("You can change the boundaries in the Carrier: filters and fades section."),
                });
              }}
            >
              {t("Trim to 5 minutes")}
            </button>
            <button type="button" className="btn btn-quiet btn-small" onClick={() => setLongTrackDismissed(true)}>{t("Keep the full track")}</button>
          </div>
        )}
        {loaded.suggestUpsample && !bannerDismissed && loaded.sourceKind !== "drone" && (
          <div className="upsample-banner" role="status">
            <span className="banner-icon"><Icon name="warning" size={17} /></span>
            <div className="banner-copy">
              <strong>
                {loaded.sampleRate < 44100
                  ? t("Low sample rate: {rate}. The upper range is unavailable for layers.", { rate: formatKHz(loaded.sampleRate) })
                  : t("Above about {cutoff} the spectrum is almost empty, as with an old MP3.", { cutoff: formatKHz(loaded.estimatedCutoffHz) })}
              </strong>
              <span>
                {loaded.sampleRate < 44100
                  ? t("Upsampling to 44.1 kHz before embedding is recommended. It will not restore lost frequencies, but it extends the safe grid to {limit}.", { limit: formatKHz(44100 / 2 - 500) })
                  : t("The upper band is already lost in the source. Upsampling will not restore it; only the remaining spectrum is available for layers.")}
              </span>
            </div>
            {loaded.sampleRate < 44100 && (
              <button type="button" className="btn btn-secondary btn-small" onClick={handleUpsample} disabled={upsampling}>
                {upsampling ? t("Upsampling…") : t("Upsample to 44.1 kHz")}
              </button>
            )}
            <IconButton icon="close" label={t("Hide warning")} onClick={() => setBannerDismissed(true)} />
          </div>
        )}
        <CanvasPanel
          loaded={loaded}
          renderData={renderData}
          project={project}
          display={display}
          useCodec={useCodec}
          rendering={rendering}
          viewStart={viewStart}
          viewEnd={viewEnd}
          freqViewStart={freqViewStart}
          freqViewEnd={freqViewEnd}
          selectedLayerId={safeSelectedId}
          player={player}
          onDisplayChange={patchDisplay}
          onViewChange={handleViewChange}
          onFreqViewChange={handleFreqViewChange}
          onResetView={resetView}
          onSpaceTap={player.togglePlay}
          snapshotRef={snapshotRef}
          onPlotSizeChange={handlePlotSizeChange}
          onSelectLayer={setSelectedLayerId}
          onUpdateLayer={updateLayer}
          onBeginGesture={history.beginCoalesce}
          onOpenAdvanced={() => setAdvancedOpen(true)}
          onExitCodec={() => setUseCodec(false)}
        />
      </div>
      <Inspector
        fonts={fonts}
        fontsLoading={fontsLoading}
        project={project}
        selectedLayerId={safeSelectedId}
        loaded={loaded}
        meta={renderData?.meta ?? null}
        glyphWarning={glyphWarning}
        clipDuration={clipDuration}
        onSelectLayer={setSelectedLayerId}
        onAddLayer={addLayer}
        onDuplicateLayer={duplicateLayer}
        onRemoveLayer={removeLayer}
        onUpdateLayer={updateLayer}
        onChangeKind={changeKind}
        onFiltersChange={updateFilters}
        onSynthChange={updateSynth}
        onExportSettingsChange={updateExportSettings}
        onBeginGesture={history.beginCoalesce}
        onAutoProportion={autoFitActive}
        onOpenImage={handleOpenImage}
        onPasteImage={handlePasteImage}
        onOpenDrone={() => setDroneOpen(true)}
        onSavePreset={handleSavePreset}
        onLoadPreset={handleLoadPreset}
      />
    </div>
  ) : restoring ? (
    <main className="restoring-state" role="status">
      <div className="restoring-mark" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <strong>{t("Restoring session…")}</strong>
      <span>{t("Checking the carrier and settings of the last project.")}</span>
    </main>
  ) : (
    <div className="workspace empty-workspace">
      <EmptyState opening={opening} dragActive={dragActive} onOpen={() => void handleOpenAudio()} onCreateDrone={() => setDroneOpen(true)} />
    </div>
  );

  return (
    <div className={`app-shell ${loaded ? "has-project" : "is-empty"}`}>
      <TopBar
        loaded={loaded}
        meta={renderData?.meta ?? null}
        player={player}
        rendering={rendering}
        opening={opening}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        onOpen={() => void handleOpenAudio()}
        onExport={() => setExportOpen(true)}
        onUndo={history.undo}
        onRedo={history.redo}
        onModeChange={handleModeChange}
        onOpenHelp={handleOpenHelp}
        onSnapshot={() => void handleSnapshot()}
        snapshotBusy={snapshotBusy}
      />
      {workspace}
      {dragActive && loaded && (
        <div className="drop-overlay" aria-hidden="true">
          <div><Icon name="upload" size={26} /><strong>{t("Drop the file")}</strong><span>{t("Audio will replace the carrier. An image will go into the active layer or create a new one.")}</span></div>
        </div>
      )}

      <DroneModal
        open={droneOpen}
        params={droneParams}
        busy={droneBusy}
        onClose={() => { if (!droneBusy) setDroneOpen(false); }}
        onChange={setDroneParams}
        onGenerate={() => void handleGenerateDrone()}
      />
      <ExportModal
        open={exportOpen}
        project={project}
        loaded={loaded}
        meta={renderData?.meta ?? null}
        exporting={exporting}
        bypassActive={player.mode === "bypass"}
        onClose={() => { if (!exporting) setExportOpen(false); }}
        onSettingsChange={updateDisplayExport}
        onExport={runExport}
      />
      <AdvancedModal
        open={advancedOpen}
        display={display}
        activeLayer={activeLayer}
        phaseSeed={phaseSeed}
        meta={renderData?.meta ?? null}
        useCodec={useCodec}
        codecPreset={codecPreset}
        onClose={() => setAdvancedOpen(false)}
        onDisplayChange={patchDisplay}
        onReseedPhase={() => {
          history.commit((draft) => {
            let next = (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1;
            if (next === draft.phaseSeed) next = (next + 1) >>> 0;
            draft.phaseSeed = next;
            return draft;
          });
        }}
        onLogCompensate={(layerId, value) => updateLayer(layerId, { logCompensate: value })}
        onStartCodec={() => { setUseCodec(true); setAdvancedOpen(false); }}
        onExitCodec={() => setUseCodec(false)}
        onCodecPresetChange={(preset) => setCodecPreset(preset)}
      />
      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
