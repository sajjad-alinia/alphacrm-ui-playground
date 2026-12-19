import { faIR as dayPickerPersianFaIR } from "@daypicker/persian";
import type { DayPickerLocale } from "@daypicker/react";
import { de as dayPickerDe } from "@daypicker/react/locale/de";
import { enUS as dayPickerEnUS } from "@daypicker/react/locale/en-US";
import type { SupportedLanguage } from "@/i18n";

/**
 * Calendar-independent ISO 8601 date-only value (`YYYY-MM-DD`).
 * Represents a pure calendar day without time-of-day or UTC timezone offset.
 */
export type IsoDateString = string;

export type CalendarSystem = "gregory" | "persian";
export type NumeralSystem = "latn" | "arabext";

const DAY_PICKER_LOCALES: Record<SupportedLanguage, DayPickerLocale> = {
  en: dayPickerEnUS,
  fa: dayPickerPersianFaIR,
  de: dayPickerDe,
};

const INTL_LOCALE_TAGS: Record<SupportedLanguage, string> = {
  en: "en-US",
  fa: "fa-IR",
  de: "de-DE",
};

export function getCalendarSystem(lang: SupportedLanguage): CalendarSystem {
  return lang === "fa" ? "persian" : "gregory";
}

export function getNumeralSystem(lang: SupportedLanguage): NumeralSystem {
  return lang === "fa" ? "arabext" : "latn";
}

export function getDayPickerLocale(lang: SupportedLanguage): DayPickerLocale {
  return DAY_PICKER_LOCALES[lang];
}

export function formatLocalizedNumber(value: number, lang: SupportedLanguage): string {
  return new Intl.NumberFormat(INTL_LOCALE_TAGS[lang], {
    numberingSystem: getNumeralSystem(lang),
  }).format(value);
}

/**
 * Normalizes a Date instance to local calendar noon (12:00:00) without UTC conversion.
 * Using local noon avoids historical midnight DST transitions (e.g., March equinox shifts)
 * while preserving exact local `getFullYear()`, `getMonth()`, and `getDate()`.
 */
export function normalizeLocalCalendarDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
}

/**
 * Returns today's local calendar date normalized to local noon (no UTC shifts).
 */
export function getTodayLocalCalendarDate(): Date {
  return normalizeLocalCalendarDate(new Date());
}

/**
 * Parses a calendar-independent `YYYY-MM-DD` string into a local Date at noon without UTC shift.
 */
export function parseLocalCalendarDate(isoDateString: IsoDateString): Date {
  const parts = isoDateString.split("-").map(Number);
  const year = parts[0] ?? 1970;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

/**
 * Formats a Date into a calendar-independent local `YYYY-MM-DD` string (never using `toISOString()` UTC).
 */
export function formatLocalISODate(date: Date): IsoDateString {
  const safe = normalizeLocalCalendarDate(date);
  const year = String(safe.getFullYear()).padStart(4, "0");
  const month = String(safe.getMonth() + 1).padStart(2, "0");
  const day = String(safe.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's date as a calendar-independent `YYYY-MM-DD` string.
 */
export function getTodayIsoDate(): IsoDateString {
  return formatLocalISODate(new Date());
}

function resolveDateInput(input: Date | IsoDateString): Date {
  return typeof input === "string"
    ? parseLocalCalendarDate(input)
    : normalizeLocalCalendarDate(input);
}

/**
 * Formats a date using `Intl.DateTimeFormat` with explicit calendar and numberingSystem settings:
 * - `fa` -> Persian (Jalali) calendar (`calendar: "persian"`, `numberingSystem: "arabext"`)
 * - `en` -> Gregorian calendar (`calendar: "gregory"`, `numberingSystem: "latn"`)
 * - `de` -> Gregorian calendar (`calendar: "gregory"`, `numberingSystem: "latn"`)
 */
export function formatLocalizedDate(input: Date | IsoDateString, lang: SupportedLanguage): string {
  const safeDate = resolveDateInput(input);
  return new Intl.DateTimeFormat(INTL_LOCALE_TAGS[lang], {
    calendar: getCalendarSystem(lang),
    numberingSystem: getNumeralSystem(lang),
    dateStyle: "long",
  }).format(safeDate);
}

/**
 * Formats a full date preview (including weekday) using `Intl.DateTimeFormat`
 * with explicit calendar and numberingSystem settings.
 */
export function formatLocalizedFullDate(
  input: Date | IsoDateString,
  lang: SupportedLanguage,
): string {
  const safeDate = resolveDateInput(input);
  const calendar = getCalendarSystem(lang);
  const numberingSystem = getNumeralSystem(lang);

  if (lang === "fa") {
    const weekday = new Intl.DateTimeFormat("fa-IR", {
      calendar,
      numberingSystem,
      weekday: "long",
    }).format(safeDate);
    const longDate = new Intl.DateTimeFormat("fa-IR", {
      calendar,
      numberingSystem,
      dateStyle: "long",
    }).format(safeDate);
    return `${weekday}، ${longDate}`;
  }

  return new Intl.DateTimeFormat(INTL_LOCALE_TAGS[lang], {
    calendar,
    numberingSystem,
    dateStyle: "full",
  }).format(safeDate);
}
