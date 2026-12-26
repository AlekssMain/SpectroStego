export type HelpSectionId = "start" | "carrier" | "layers" | "sound" | "view" | "export" | "keys";

export const HELP_SECTION_IDS: readonly HelpSectionId[] = ["start", "carrier", "layers", "sound", "view", "export", "keys"];

export type HelpBlock =
  | { kind: "p"; text: string; note?: boolean }
  | { kind: "h2"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "steps"; items: { title: string; text?: string }[] }
  | { kind: "keys"; rows: { action: string; keys: string }[] };

export interface HelpSection {
  title: string;
  blocks: HelpBlock[];
}

export type HelpDictionary = Record<HelpSectionId, HelpSection>;
