import { describe, expect, it } from "vite-plus/test";
import {
  formatLocalISODate,
  formatLocalizedDate,
  formatLocalizedFullDate,
  formatLocalizedNumber,
  getCalendarSystem,
  getNumeralSystem,
  parseLocalCalendarDate,
} from "@/lib/date-utils";

describe("date-utils Intl calendar formatting and date-only safety", () => {
  it("parses and formats YYYY-MM-DD at local noon without UTC or DST day shifts", () => {
    const parsed = parseLocalCalendarDate("2026-03-21");
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(2);
    expect(parsed.getDate()).toBe(21);
    expect(parsed.getHours()).toBe(12);
    expect(formatLocalISODate(parsed)).toBe("2026-03-21");
  });

  it("maps language codes to explicit calendar and numeral systems", () => {
    expect(getCalendarSystem("en")).toBe("gregory");
    expect(getNumeralSystem("en")).toBe("latn");

    expect(getCalendarSystem("de")).toBe("gregory");
    expect(getNumeralSystem("de")).toBe("latn");

    expect(getCalendarSystem("fa")).toBe("persian");
    expect(getNumeralSystem("fa")).toBe("arabext");
  });

  it("formats identical date-only values in Gregorian (en/de) and Jalali (fa) via Intl.DateTimeFormat", () => {
    const nowruzIso = "2026-03-21"; // March 21, 2026 === 1 Farvardin 1405

    expect(formatLocalizedDate(nowruzIso, "en")).toBe("March 21, 2026");
    expect(formatLocalizedFullDate(nowruzIso, "en")).toBe("Saturday, March 21, 2026");

    expect(formatLocalizedDate(nowruzIso, "fa")).toBe("۱ فروردین ۱۴۰۵");
    expect(formatLocalizedFullDate(nowruzIso, "fa")).toBe("شنبه، ۱ فروردین ۱۴۰۵");

    expect(formatLocalizedDate(nowruzIso, "de")).toBe("21. März 2026");
    expect(formatLocalizedFullDate(nowruzIso, "de")).toBe("Samstag, 21. März 2026");
  });

  it("formats numbers according to the active locale numberingSystem", () => {
    expect(formatLocalizedNumber(20, "en")).toBe("20");
    expect(formatLocalizedNumber(20, "fa")).toBe("۲۰");
    expect(formatLocalizedNumber(20, "de")).toBe("20");
  });
});
