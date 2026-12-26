import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open, save } from "@tauri-apps/plugin-dialog";
import type {
  CodecPresetId,
  DroneParams,
  ExportOptions,
  ExportResult,
  FontInfo,
  LoadedAudio,
  Project,
  RenderData,
  RenderMeta,
  RenderRequest,
} from "../types";
import { translate } from "../i18n";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function toArrayBuffer(value: unknown): ArrayBuffer {
  if (value instanceof ArrayBuffer) return value;
  if (ArrayBuffer.isView(value)) {
    const view = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    const copy = new Uint8Array(view.byteLength);
    copy.set(view);
    return copy.buffer;
  }
  if (Array.isArray(value)) return new Uint8Array(value as number[]).buffer;
  throw new Error(translate("IPC returned an unexpected binary data format"));
}

export function parseRenderBinary(buffer: ArrayBuffer, req: RenderRequest): RenderData {
  const view = new DataView(buffer);
  const magic = new TextDecoder("ascii").decode(new Uint8Array(buffer, 0, 4));
  if (magic !== "SSG1") throw new Error(translate("Corrupted spectrogram render response"));
  const jsonLen = view.getUint32(4, true);
  const width = view.getUint32(8, true);
  const height = view.getUint32(12, true);
  const meta = JSON.parse(new TextDecoder("utf-8").decode(new Uint8Array(buffer, 16, jsonLen))) as RenderMeta;
  if (meta.width !== width || meta.height !== height) throw new Error(translate("Inconsistent spectrogram dimensions"));
  const pixelBytes = width * height;
  const offset = 16 + jsonLen;
  if (offset + pixelBytes > buffer.byteLength) throw new Error(translate("Spectrogram render response is truncated"));
  const energy = new Uint8Array(buffer, offset, pixelBytes);
  const original = meta.hasOriginal && offset + pixelBytes * 2 <= buffer.byteLength
    ? new Uint8Array(buffer, offset + pixelBytes, pixelBytes)
    : null;
  return {
    meta,
    energy,
    original,
    renderedViewStartSec: req.viewStartSec,
    renderedViewEndSec: req.viewEndSec,
  };
}

export async function loadAudio(path: string): Promise<LoadedAudio> {
  return invoke<LoadedAudio>("load_audio", { path });
}

export async function generateDrone(params: DroneParams): Promise<LoadedAudio> {
  return invoke<LoadedAudio>("generate_drone", { params });
}

export async function convertRate(targetRate: number): Promise<LoadedAudio> {
  return invoke<LoadedAudio>("convert_rate", { targetRate });
}

export async function renderPreview(request: RenderRequest): Promise<RenderData> {
  const raw = await invoke<ArrayBuffer | Uint8Array | number[]>("render_preview", { request });
  return parseRenderBinary(toArrayBuffer(raw), request);
}

export async function getPlayback(mode: "mix" | "solo" | "bypass", useCodec: boolean, codecPreset: CodecPresetId = "mp3_128"): Promise<ArrayBuffer> {
  const raw = await invoke<ArrayBuffer | Uint8Array | number[]>("get_playback", { mode, useCodec, codecPreset });
  return toArrayBuffer(raw);
}

export async function exportAudio(project: Project, options: ExportOptions, outputPath: string): Promise<ExportResult> {
  return invoke<ExportResult>("export_audio", { project, options, outputPath });
}

export async function getFonts(): Promise<FontInfo[]> {
  return invoke<FontInfo[]>("get_fonts");
}

export async function checkGlyphs(fontId: string, text: string): Promise<string[]> {
  return invoke<string[]>("check_glyphs", { fontId, text });
}

export async function pasteImage(): Promise<string> {
  return invoke<string>("paste_image");
}

export async function saveTextFile(path: string, content: string): Promise<void> {
  return invoke<void>("save_text_file", { path, content });
}

export async function readTextFile(path: string): Promise<string> {
  return invoke<string>("read_text_file", { path });
}

export async function cancelRender(): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("cancel_render").catch(() => undefined);
}

export async function openHelpWindow(language: string): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("open_help_window", { language });
}

export async function syncHelpLanguage(language: string): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke("sync_help_language", { language });
}

export async function savePngSnapshot(path: string, dataUrl: string): Promise<void> {
  await invoke("save_png_snapshot", { path, dataUrl });
}

export async function chooseSnapshotPath(defaultPath: string): Promise<string | null> {
  const result = await save({
    title: translate("Save spectrogram snapshot"),
    defaultPath,
    filters: [{ name: "PNG", extensions: ["png"] }],
  });
  if (!result) return null;
  return result.toLowerCase().endsWith(".png") ? result : `${result}.png`;
}

export async function openAudioDialog(): Promise<string | null> {
  const result = await open({
    title: translate("Open audio"),
    multiple: false,
    directory: false,
    filters: [{ name: translate("Audio files"), extensions: ["flac", "wav", "mp3", "m4a", "ogg"] }],
  });
  return typeof result === "string" ? result : null;
}

export async function openImageDialog(): Promise<string | null> {
  const result = await open({
    title: translate("Open image"),
    multiple: false,
    directory: false,
    filters: [{ name: translate("Image files"), extensions: ["png", "jpg", "jpeg", "webp"] }],
  });
  return typeof result === "string" ? result : null;
}

export async function savePresetDialog(): Promise<string | null> {
  const result = await save({
    title: translate("Save preset"),
    defaultPath: "spectrostego-preset.json",
    filters: [{ name: translate("SpectroStego preset"), extensions: ["json"] }],
  });
  return result ?? null;
}

export async function openPresetDialog(): Promise<string | null> {
  const result = await open({
    title: translate("Load preset"),
    multiple: false,
    directory: false,
    filters: [{ name: translate("SpectroStego preset"), extensions: ["json"] }],
  });
  return typeof result === "string" ? result : null;
}

export async function chooseExportPath(suggestedPath: string, format: "flac" | "wav"): Promise<string | null> {
  const result = await save({
    title: translate("Mix export"),
    defaultPath: suggestedPath,
    filters: [{ name: format === "flac" ? translate("FLAC lossless") : "WAV PCM", extensions: [format] }],
  });
  if (!result) return null;
  return result.toLowerCase().endsWith(`.${format}`) ? result : `${result}.${format}`;
}

export async function listenForFileDrops(
  onOver: (paths: string[]) => void,
  onLeave: () => void,
  onDrop: (paths: string[]) => void,
): Promise<() => void> {
  if (!isTauriRuntime()) return () => undefined;
  const webview = getCurrentWebview();
  const unlisten = await webview.onDragDropEvent((event) => {
    if (event.payload.type === "enter") onOver(event.payload.paths);
    else if (event.payload.type === "drop") onDrop(event.payload.paths);
    else if (event.payload.type === "leave") onLeave();
  });
  return unlisten;
}
