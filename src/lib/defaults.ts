import type {
  CarrierFilters,
  DisplaySettings,
  DroneParams,
  ExportSettings,
  Layer,
  LoadedAudio,
  PayloadKind,
  Project,
} from "../types";
import { getLanguage, translate, type Language, type Translator } from "../i18n";

export const APP_VERSION = "1.1.0";

export const DEFAULT_DISPLAY: DisplaySettings = {
  fftSize: 2048,
  windowKind: "hann",
  palette: "magma",
  freqScale: "linear",
  dbFloor: -82,
  dbCeil: -8,
  split: false,
  splitPos: 0.5,
};

export const DEFAULT_DRONE: DroneParams = {
  baseHz: 58,
  durationSec: 12,
  modulation: 0.58,
  saturation: 0.32,
  sampleRate: 44100,
};

export const DEFAULT_EXPORT: ExportSettings = {
  format: "flac",
  bitDepth: 16,
  sampleRate: 44100,
  stripMetadata: true,
  tags: [],
};

const PAYLOAD_LABEL_KEYS: Record<PayloadKind, Parameters<Translator>[0]> = {
  text: "Text",
  image: "Image",
  qr: "QR code",
  morse: "Morse",
  brush: "Brush",
  none: "Off",
};

export function payloadLabel(kind: PayloadKind, t: Translator = (key, vars) => translate(key, vars)): string {
  return t(PAYLOAD_LABEL_KEYS[kind]);
}

export const FONT_IDS = {
  display: "builtin:russo",
  bold: "builtin:play-bold",
  regular: "builtin:play",
};

export function maxFrequencyHz(sampleRate: number): number {
  return Math.max(1000, sampleRate / 2 - 500);
}

export function defaultLayerRange(sampleRate: number): { minHz: number; maxHz: number } {
  const cap = maxFrequencyHz(sampleRate);
  if (cap >= 13000) {
    return { minHz: 5200, maxHz: Math.min(12600, cap) };
  }
  if (cap >= 7000) {
    return { minHz: 3000, maxHz: Math.min(cap - 150, 9200) };
  }
  const top = Math.max(2500, cap - 120);
  return { minHz: Math.max(300, Math.min(1600, top * 0.25)), maxHz: top };
}

export function clampLayerToCap(layer: Layer, sampleRate: number, clipDuration?: number): Layer {
  const cap = maxFrequencyHz(sampleRate);
  let minHz = Math.max(20, Math.min(layer.minHz, cap - 50));
  let maxHz = Math.max(minHz + 50, Math.min(layer.maxHz, cap));
  if (maxHz > cap) {
    const range = Math.min(maxHz - minHz, cap - 20);
    maxHz = cap;
    minHz = Math.max(20, maxHz - range);
  }
  let startSec = Math.max(0, layer.startSec);
  let durationSec = Math.max(0.12, layer.durationSec);
  if (clipDuration && clipDuration > 0.12) {
    startSec = Math.min(startSec, Math.max(0, clipDuration - 0.12));
    durationSec = Math.min(durationSec, Math.max(0.12, clipDuration - startSec));
  }
  return { ...layer, minHz, maxHz, startSec, durationSec };
}

export function defaultFilters(durationSec: number): CarrierFilters {
  return {
    lowPassEnabled: true,
    lowPassHz: 2300,
    lowPassSlope: 24,
    spectralCarve: false,
    trimStartSec: 0,
    trimEndSec: Math.max(0.2, durationSec),
    fadeInSec: 0.03,
    fadeOutSec: 0.04,
  };
}

export function makeLayer(id: number, sampleRate: number, durationSec: number, kind: PayloadKind = "text"): Layer {
  const range = defaultLayerRange(sampleRate);
  const startSec = Math.min(0.42, Math.max(0, durationSec * 0.06));
  const maxDuration = Math.max(0.3, durationSec - startSec);
  return {
    id,
    name: `Layer ${String(id).padStart(2, "0")}`,
    kind,
    text: kind === "qr" ? "https://example.org/key" : kind === "morse" ? "SOS SPECTRO" : kind === "image" ? "" : "SPECTRO",
    fontId: FONT_IDS.display,
    fontSize: 132,
    tracking: 2,
    lineHeight: 1.12,
    outline: 1.25,
    imagePath: null,
    invert: false,
    brightness: 0,
    contrast: 0.35,
    gamma: 1,
    minHz: range.minHz,
    maxHz: range.maxHz,
    startSec,
    durationSec: Math.min(maxDuration, Math.max(0.8, durationSec * 0.62)),
    logCompensate: false,
    brushMask: "",
    brushTool: "brush",
    brushShape: "free",
    brushSize: 22,
    brushHardness: 0.65,
    brushOpacity: 0.9,
    muted: false,
    flipH: false,
    flipV: false,
  };
}

export function defaultExportFor(loaded: LoadedAudio | null): ExportSettings {
  return {
    ...DEFAULT_EXPORT,
    sampleRate: loaded?.sampleRate === 48000 ? 48000 : 44100,
    tags: [],
  };
}

export function createDefaultProject(loaded: LoadedAudio): Project {
  const layer = makeLayer(1, loaded.sampleRate, loaded.durationSec);
  return {
    filters: defaultFilters(loaded.durationSec),
    layers: [layer],
    payloadGainDb: -18,
    stereoWidth: 0,
    carrierGainDb: 0,
    phaseSeed: 0x51a7,
    exportSettings: defaultExportFor(loaded),
  };
}

export function effectiveDuration(loaded: LoadedAudio | null, filters: CarrierFilters): number {
  if (!loaded) return 0;
  const total = loaded.durationSec;
  const start = Math.min(Math.max(0, filters.trimStartSec), Math.max(0, total - 0.1));
  let end = filters.trimEndSec <= 0 ? total : Math.min(Math.max(filters.trimEndSec, 0), total);
  if (end <= start + 0.1) end = total;
  const finalStart = Math.min(start, Math.max(0, end - 0.1));
  return Math.max(0.1, end - finalStart);
}

export function layerTitle(layer: Layer, t: Translator): string {
  if (layer.kind === "none") return t("Mode not selected");
  if (layer.muted) return `${t("Mute")} · ${layerTitle({ ...layer, muted: false }, t)}`;
  if (layer.kind === "brush") return t("Brush drawing");
  if (layer.kind === "text") {
    const first = layer.text.split(/\r?\n/)[0].trim();
    return first ? first.slice(0, 14) : t("Empty text");
  }
  if (layer.kind === "image") {
    const name = layer.imagePath?.split(/[\\/]/).pop() || t("No file");
    return name.slice(0, 16);
  }
  if (layer.kind === "qr") return t("QR code");
  return t("Morse");
}

const NUMBER_LOCALES: Record<Language, string> = {
  ru: "ru-RU",
  en: "en-US",
  de: "de-DE",
  es: "es-ES",
};

export function formatHz(hz: number, digits = 0): string {
  return `${hz.toLocaleString(NUMBER_LOCALES[getLanguage()], { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${translate("Hz")}`;
}

export function formatKHz(hz: number): string {
  if (hz >= 1000) {
    const v = hz / 1000;
    return `${v.toLocaleString(NUMBER_LOCALES[getLanguage()], { maximumFractionDigits: 2 })} ${translate("kHz")}`;
  }
  return `${Math.round(hz)} ${translate("Hz")}`;
}

export function formatTime(sec: number, withMs = true): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const mins = Math.floor(safe / 60);
  const remain = safe - mins * 60;
  const whole = Math.floor(remain);
  const ms = Math.round((remain - whole) * 1000);
  const carry = ms === 1000 ? 1 : 0;
  const secs = whole + carry;
  const adjustedMs = carry ? 0 : ms;
  const ss = String(Math.min(59, secs)).padStart(2, "0");
  const mm = String(mins + (secs > 59 ? 1 : 0)).padStart(2, "0");
  return withMs ? `${mm}:${ss}.${String(adjustedMs).padStart(3, "0")}` : `${mm}:${ss}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} ${translate("B")}`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ${translate("KB")}`;
  return `${(bytes / 1024 / 1024).toFixed(2)} ${translate("MB")}`;
}

export function signed(value: number, digits = 0): string {
  const v = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value;
  return `${v > 0 ? "+" : ""}${v.toFixed(digits)}`;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export function roundTo(value: number, step: number): number {
  const decimals = Math.max(0, Math.min(6, Math.ceil(-Math.log10(step)) + 1));
  return Number((Math.round(value / step) * step).toFixed(decimals));
}

export function sourceStem(path: string | null | undefined, fallback: string): string {
  if (!path) return fallback;
  const name = path.split(/[\\/]/).pop() || fallback;
  return name.replace(/\.[^.]+$/, "");
}

export function hexSeed(seed: number): string {
  return `0x${(seed >>> 0).toString(16).toUpperCase().padStart(4, "0")}`;
}

export function deepClone<T>(value: T): T {
  return typeof structuredClone === "function" ? structuredClone(value) : (JSON.parse(JSON.stringify(value)) as T);
}
