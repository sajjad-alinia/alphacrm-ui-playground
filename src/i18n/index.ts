import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import de from "./locales/de.json";
import en from "./locales/en.json";
import fa from "./locales/fa.json";

export const SUPPORTED_LANGUAGES = ["en", "fa", "de"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_STORAGE_KEY = "alphacrm-playground-lang";
export const DEFAULT_LANGUAGE: SupportedLanguage = "en";

export const LANGUAGE_OPTIONS: ReadonlyArray<{
  code: SupportedLanguage;
  nativeName: string;
  dir: "ltr" | "rtl";
}> = [
  { code: "en", nativeName: "English", dir: "ltr" },
  { code: "fa", nativeName: "فارسی", dir: "rtl" },
  { code: "de", nativeName: "Deutsch", dir: "ltr" },
];

export function isSupportedLanguage(value: string | null | undefined): value is SupportedLanguage {
  return SUPPORTED_LANGUAGES.includes(value as SupportedLanguage);
}

export function normalizeLanguage(value: string | null | undefined): SupportedLanguage {
  if (!value) return DEFAULT_LANGUAGE;
  const base = value.toLowerCase().split("-")[0];
  return isSupportedLanguage(base) ? base : DEFAULT_LANGUAGE;
}

export function getLanguageDirection(lang: SupportedLanguage): "ltr" | "rtl" {
  return lang === "fa" ? "rtl" : "ltr";
}

export function readStoredLanguage(): SupportedLanguage {
  try {
    if (typeof window === "undefined") return DEFAULT_LANGUAGE;
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isSupportedLanguage(raw) ? raw : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function persistLanguage(lang: SupportedLanguage): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    }
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function applyDocumentLanguage(lang: SupportedLanguage): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.documentElement.dir = getLanguageDirection(lang);
}

const initialLanguage = readStoredLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fa: { translation: fa },
    de: { translation: de },
  },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: {
    escapeValue: false,
  },
});

applyDocumentLanguage(initialLanguage);

i18n.on("languageChanged", (nextLng: string) => {
  const normalized = normalizeLanguage(nextLng);
  persistLanguage(normalized);
  applyDocumentLanguage(normalized);
});

export function syncLanguageFromStorage(): SupportedLanguage {
  const stored = readStoredLanguage();
  if (normalizeLanguage(i18n.language) !== stored) {
    void i18n.changeLanguage(stored);
  } else {
    applyDocumentLanguage(stored);
  }
  return stored;
}

export default i18n;
