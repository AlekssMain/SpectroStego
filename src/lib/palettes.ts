import type { PaletteId } from "../types";

export interface PaletteDefinition {
  id: PaletteId;
  label: string;
  stops: [number, string][];
}

export const PALETTES: PaletteDefinition[] = [
  {
    id: "magma",
    label: "Magma",
    stops: [
      [0, "#000004"], [0.13, "#1b0c41"], [0.27, "#4a0c6b"], [0.4, "#781c6d"],
      [0.54, "#a52c60"], [0.67, "#cf4446"], [0.78, "#ed6925"], [0.87, "#fb9b06"],
      [0.94, "#f7d13d"], [1, "#fcffa4"],
    ],
  },
  {
    id: "inferno",
    label: "Inferno",
    stops: [
      [0, "#000004"], [0.12, "#160b39"], [0.25, "#420a68"], [0.38, "#6a176e"],
      [0.5, "#932667"], [0.61, "#bc3754"], [0.72, "#dd513a"], [0.81, "#f37819"],
      [0.89, "#fca50a"], [0.96, "#f6d746"], [1, "#fcffa4"],
    ],
  },
  {
    id: "viridis",
    label: "Viridis",
    stops: [
      [0, "#440154"], [0.13, "#482878"], [0.26, "#3e4989"], [0.38, "#31688e"],
      [0.5, "#26828e"], [0.62, "#1f9e89"], [0.73, "#35b779"], [0.83, "#6ece58"],
      [0.93, "#b5de2b"], [1, "#fde725"],
    ],
  },
  {
    id: "grayscale",
    label: "Grayscale",
    stops: [[0, "#000000"], [1, "#ffffff"]],
  },
  {
    id: "audacity",
    label: "Audacity Classic",
    stops: [
      [0, "#000016"], [0.14, "#00007a"], [0.28, "#440099"], [0.43, "#ac0064"],
      [0.57, "#e02b2b"], [0.7, "#ff7c00"], [0.83, "#ffdc32"], [0.94, "#fbffba"], [1, "#ffffff"],
    ],
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function buildPaletteLut(id: PaletteId): Uint8Array {
  const def = PALETTES.find((p) => p.id === id) ?? PALETTES[0];
  const lut = new Uint8Array(256 * 4);
  const stops = def.stops.map(([pos, color]) => ({ pos, rgb: hexToRgb(color) }));
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let a = stops[0];
    let b = stops[stops.length - 1];
    for (let s = 0; s < stops.length - 1; s++) {
      if (t >= stops[s].pos && t <= stops[s + 1].pos) {
        a = stops[s];
        b = stops[s + 1];
        break;
      }
    }
    const span = Math.max(1e-6, b.pos - a.pos);
    const k = Math.min(1, Math.max(0, (t - a.pos) / span));
    lut[i * 4] = Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * k);
    lut[i * 4 + 1] = Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * k);
    lut[i * 4 + 2] = Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * k);
    lut[i * 4 + 3] = 255;
  }
  return lut;
}

export function paletteGradientCss(id: PaletteId): string {
  const def = PALETTES.find((p) => p.id === id) ?? PALETTES[0];
  return `linear-gradient(90deg, ${def.stops.map(([pos, color]) => `${color} ${Math.round(pos * 100)}%`).join(", ")})`;
}
