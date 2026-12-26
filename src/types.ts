export type PayloadKind = "text" | "image" | "qr" | "morse" | "brush" | "none";
export type ActivePayloadKind = Exclude<PayloadKind, "none">;
export type BrushTool = "brush" | "eraser";
export type BrushShape = "free" | "rect" | "ellipse";
export type CodecPresetId = "mp3_128" | "mp3_64" | "cutoff_16k" | "cutoff_14k";

export interface Layer {
  id: number;
  name: string;
  kind: PayloadKind;
  text: string;
  fontId: string;
  fontSize: number;
  tracking: number;
  lineHeight: number;
  outline: number;
  imagePath: string | null;
  invert: boolean;
  brightness: number;
  contrast: number;
  gamma: number;
  minHz: number;
  maxHz: number;
  startSec: number;
  durationSec: number;
  logCompensate: boolean;
  brushMask: string;
  brushTool: BrushTool;
  brushShape: BrushShape;
  brushSize: number;
  brushHardness: number;
  brushOpacity: number;
  muted: boolean;
  flipH: boolean;
  flipV: boolean;
}

export interface CarrierFilters {
  lowPassEnabled: boolean;
  lowPassHz: number;
  lowPassSlope: number;
  spectralCarve: boolean;
  trimStartSec: number;
  trimEndSec: number;
  fadeInSec: number;
  fadeOutSec: number;
}

export type ExportFormat = "flac" | "wav";

export interface TagEntry {
  key: string;
  value: string;
}

export interface ExportSettings {
  format: ExportFormat;
  bitDepth: 16 | 24;
  sampleRate: 44100 | 48000;
  stripMetadata: boolean;
  tags: TagEntry[];
}

export interface Project {
  filters: CarrierFilters;
  layers: Layer[];
  payloadGainDb: number;
  stereoWidth: number;
  carrierGainDb: number;
  phaseSeed: number;
  exportSettings: ExportSettings;
}

export type WindowKind = "hann" | "blackman";
export type PaletteId = "magma" | "inferno" | "viridis" | "grayscale" | "audacity";
export type FrequencyScale = "linear" | "log";
export type PlaybackMode = "mix" | "solo" | "bypass";

export interface DisplaySettings {
  fftSize: 1024 | 2048 | 4096 | 8192;
  windowKind: WindowKind;
  palette: PaletteId;
  freqScale: FrequencyScale;
  dbFloor: number;
  dbCeil: number;
  split: boolean;
  splitPos: number;
}

export interface RenderRequest {
  project: Project;
  fftSize: number;
  window: WindowKind;
  viewStartSec: number;
  viewEndSec: number;
  previewWidth: number;
  split: boolean;
  useCodec: boolean;
  codecPreset: CodecPresetId;
}

export interface LoadedAudio {
  name: string;
  path: string | null;
  sampleRate: number;
  channels: number;
  durationSec: number;
  peakDb: number;
  estimatedCutoffHz: number;
  suggestUpsample: boolean;
  sourceKind: string;
}

export interface DroneParams {
  baseHz: number;
  durationSec: number;
  modulation: number;
  saturation: number;
  sampleRate: number;
}

export interface LayerReading {
  layerId: number;
  level: "good" | "bright" | "dim" | string;
  label: string;
  snrDb: number;
  payloadDbfs: number;
}

export interface RasterInfo {
  layerId: number;
  width: number;
  height: number;
}

export interface CodecMeta {
  codec: string;
  bitrateKbps: number;
  encodedKb: number;
  sourceKb: number;
  note: string;
}

export interface RenderMeta {
  renderId: number;
  width: number;
  height: number;
  hasOriginal: boolean;
  sampleRate: number;
  durationSec: number;
  nyquistHz: number;
  maxFreqHz: number;
  peakDb: number;
  truePeakDb: number;
  readability: LayerReading | null;
  layerReadings: LayerReading[];
  layerRasters: RasterInfo[];
  warnings: string[];
  renderMs: number;
  synthMs: number;
  activePreview: "mix" | "codec" | string;
  codec: CodecMeta | null;
  audioRevision: number;
}

export interface RenderData {
  meta: RenderMeta;
  energy: Uint8Array;
  original: Uint8Array | null;
  renderedViewStartSec: number;
  renderedViewEndSec: number;
}

export interface FontInfo {
  id: string;
  name: string;
  source: "builtin" | "system" | string;
  supportsCyrillic: boolean;
  supportsBasicLatin: boolean;
  supportsExtendedLatin: boolean;
  path: string | null;
}

export interface ExportOptions {
  format: ExportFormat;
  bitDepth: 16 | 24;
  sampleRate: 44100 | 48000;
  stripMetadata: boolean;
  tags: TagEntry[];
  bypassPayload?: boolean;
}

export interface ExportResult {
  path: string;
  format: ExportFormat;
  sampleRate: number;
  bitDepth: number;
  durationSec: number;
  fileBytes: number;
  tagsWritten: string[];
  metadataClean: boolean;
  peakDb: number;
  sha256: string;
}

export interface ToastMessage {
  id: number;
  tone: "info" | "success" | "warning" | "error";
  title: string;
  detail?: string;
}

export interface SavedSession {
  version: 1;
  project: Project;
  display: DisplaySettings;
  selectedLayerId: number | null;
  droneParams: DroneParams;
  source:
    | { kind: "file"; path: string; upsampled: boolean }
    | { kind: "drone"; params: DroneParams }
    | null;
  language?: string;
}

export interface PresetFile {
  app: "SpectroStego";
  version: 1;
  project: Project;
  display: DisplaySettings;
  droneParams: DroneParams;
}
