import type { BrushTool } from "../types";

export const BRUSH_WIDTH = 640;
export const BRUSH_HEIGHT = 180;

export interface BrushPoint {
  x: number;
  y: number;
}

export interface BrushStyle {
  tool: BrushTool;
  hardness: number;
  opacity: number;
  radiusX: number;
  radiusY: number;
}

export function decodeBrushMask(encoded: string | null | undefined): Uint8Array {
  const out = new Uint8Array(BRUSH_WIDTH * BRUSH_HEIGHT);
  if (!encoded) return out;
  try {
    const binary = atob(encoded);
    if (binary.length !== out.length) return out;
    for (let i = 0; i < out.length; i++) out[i] = binary.charCodeAt(i);
  } catch {
    out.fill(0);
  }
  return out;
}

export function encodeBrushMask(mask: Uint8Array): string {
  let any = false;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== 0) {
      any = true;
      break;
    }
  }
  if (!any) return "";
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < mask.length; i += chunk) {
    binary += String.fromCharCode(...mask.subarray(i, Math.min(mask.length, i + chunk)));
  }
  return btoa(binary);
}

export function stampBrushDab(mask: Uint8Array, x: number, y: number, style: BrushStyle): void {
  const rx = Math.max(0.7, style.radiusX);
  const ry = Math.max(0.7, style.radiusY);
  const hardness = Math.min(1, Math.max(0, style.hardness));
  const opacity = Math.min(1, Math.max(0.01, style.opacity));
  const minX = Math.max(0, Math.floor(x - rx));
  const maxX = Math.min(BRUSH_WIDTH - 1, Math.ceil(x + rx));
  const minY = Math.max(0, Math.floor(y - ry));
  const maxY = Math.min(BRUSH_HEIGHT - 1, Math.ceil(y + ry));
  if (minX > maxX || minY > maxY) return;
  const brush = style.tool === "brush";
  const target = opacity * 255;
  for (let py = minY; py <= maxY; py++) {
    const dy = (py - y) / ry;
    for (let px = minX; px <= maxX; px++) {
      const dx = (px - x) / rx;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 1) continue;
      let edge = 1;
      if (hardness < 0.995) {
        const t = Math.min(1, Math.max(0, (1 - dist) / (1 - hardness)));
        edge = t * t * (3 - 2 * t);
      }
      const idx = py * BRUSH_WIDTH + px;
      const current = mask[idx];
      if (brush) {
        mask[idx] = Math.round(current + (target - current) * edge);
      } else {
        mask[idx] = Math.round(current * (1 - edge * opacity));
      }
    }
  }
}

export function drawBrushSegment(
  mask: Uint8Array,
  from: BrushPoint,
  to: BrushPoint,
  style: BrushStyle,
  includeStart: boolean,
): void {
  const rx = Math.max(0.7, style.radiusX);
  const ry = Math.max(0.7, style.radiusY);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx) / Math.max(0.5, rx * 0.4), Math.abs(dy) / Math.max(0.5, ry * 0.4))));
  for (let i = includeStart ? 0 : 1; i <= steps; i++) {
    const t = i / steps;
    stampBrushDab(mask, from.x + dx * t, from.y + dy * t, style);
  }
}
