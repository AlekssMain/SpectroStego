import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { HelpDictionary } from "../lib/helpSchema";
import { help as enHelp, ui as enUi } from "./en";
import { help as ruHelp, ui as ruUi } from "./ru";
import { help as deHelp, ui as deUi } from "./de";
import { help as esHelp, ui as esUi } from "./es";

export type Language = "ru" | "en" | "de" | "es";
export type UiKey = keyof typeof enUi;
export type Translator = (key: UiKey, vars?: Record<string, string | number>) => string;

export const LANGUAGES: readonly { id: Language; label: string }[] = [
  { id: "ru", label: "RU" },
  { id: "en", label: "EN" },
  { id: "de", label: "DE" },
  { id: "es", label: "ES" },
];

export const LANGUAGE_STORAGE_KEY = "spectrostego.locale";

const UI: Record<Language, Record<UiKey, string>> = { ru: ruUi, en: enUi, de: deUi, es: esUi };
const HELP: Record<Language, HelpDictionary> = { ru: ruHelp, en: enHelp, de: deHelp, es: esHelp };

let currentLanguage: Language = "en";

export function normalizeLanguage(value: unknown): Language | null {
  if (typeof value !== "string") return null;
  const base = value.trim().toLowerCase().split(/[-_]/)[0];
  return base === "ru" || base === "en" || base === "de" || base === "es" ? base : null;
}

function storedLanguage(): Language | null {
  try {
    return normalizeLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function detectInitialLanguage(queryLanguage?: string | null): Language {
  const explicit = normalizeLanguage(queryLanguage);
  if (explicit) return explicit;
  const stored = storedLanguage();
  if (stored) return stored;
  if (typeof navigator !== "undefined") {
    const system = normalizeLanguage(navigator.languages?.[0] ?? navigator.language);
    if (system) return system;
  }
  return "en";
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}

export function translateFor(language: Language, key: UiKey, vars?: Record<string, string | number>): string {
  const template = UI[language][key] ?? enUi[key] ?? key;
  return interpolate(template, vars);
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function translate(key: UiKey, vars?: Record<string, string | number>): string {
  return translateFor(currentLanguage, key, vars);
}

interface I18nValue {
  language: Language;
  setLanguage: (next: Language) => void;
  t: Translator;
  help: HelpDictionary;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ initialLanguage, children }: { initialLanguage?: Language; children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => initialLanguage ?? detectInitialLanguage());
  currentLanguage = language;

  const setLanguage = useCallback((next: Language) => {
    currentLanguage = next;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable or full; the in-memory choice still applies.
    }
    document.documentElement.lang = next;
    setLanguageState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = useMemo<Translator>(() => (key, vars) => translateFor(language, key, vars), [language]);
  const value = useMemo<I18nValue>(
    () => ({ language, setLanguage, t, help: HELP[language] }),
    [language, setLanguage, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("I18nProvider is missing");
  return value;
}
