import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Direction } from "radix-ui";
import { useState } from "react";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import { LocalizedDatePicker } from "@/components/localized-date-picker";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeSelector } from "@/components/theme-selector";
import i18n, { applyDocumentLanguage, getLanguageDirection, type SupportedLanguage } from "@/i18n";
import type { IsoDateString } from "@/lib/date-utils";
import { selectTheme } from "@/test/theme-helpers";

function ControlledPickerHarness({
  initialValue = "2026-03-21",
  initialLanguage = "en",
}: {
  initialValue?: IsoDateString | null;
  initialLanguage?: SupportedLanguage;
}) {
  const [value, setValue] = useState<IsoDateString | null>(initialValue);
  const [lang, setLang] = useState<SupportedLanguage>(initialLanguage);
  const dir = getLanguageDirection(lang);

  return (
    <ThemeProvider>
      <Direction.Provider dir={dir}>
        <div dir={dir} lang={lang}>
          <div className="flex gap-2">
            <button type="button" data-testid="set-en" onClick={() => setLang("en")}>
              EN
            </button>
            <button type="button" data-testid="set-fa" onClick={() => setLang("fa")}>
              FA
            </button>
            <button type="button" data-testid="set-de" onClick={() => setLang("de")}>
              DE
            </button>
            <ThemeSelector />
          </div>
          <LocalizedDatePicker value={value} onChange={setValue} language={lang} />
          <span data-testid="raw-iso-value">{value ?? "null"}</span>
        </div>
      </Direction.Provider>
    </ThemeProvider>
  );
}

describe("LocalizedDatePicker reusable component", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    document.documentElement.className = "";
    await i18n.changeLanguage("en");
    applyDocumentLanguage("en");
  });

  it("switches automatically between Gregorian (@daypicker/react) and Jalali (@daypicker/persian) while preserving the underlying ISO date", async () => {
    const user = userEvent.setup();
    render(<ControlledPickerHarness initialValue="2026-03-21" initialLanguage="en" />);

    const trigger = screen.getByTestId("date-picker-trigger");
    expect(trigger).toHaveAttribute("data-calendar-system", "gregory");
    expect(trigger).toHaveTextContent("March 21, 2026");

    // Open Gregorian calendar in English (LTR)
    await user.click(trigger);
    let grid = await screen.findByRole("grid");
    expect(grid.closest('[data-calendar-system="gregory"]')).not.toBeNull();
    expect(grid.closest('[dir="ltr"]')).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("March 2026");

    // Switch to Persian -> Jalali calendar (RTL, Persian numerals, Farvardin 1405)
    await user.click(screen.getByTestId("set-fa"));
    expect(trigger).toHaveAttribute("data-calendar-system", "persian");
    expect(trigger).toHaveTextContent("۱ فروردین ۱۴۰۵");
    expect(screen.getByTestId("raw-iso-value")).toHaveTextContent("2026-03-21");

    await user.click(trigger);
    grid = await screen.findByRole("grid");
    expect(grid.closest('[data-calendar-system="persian"]')).not.toBeNull();
    expect(grid.closest('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("فروردین ۱۴۰۵");

    // Switch to German -> Gregorian calendar (LTR, Latin numerals, März 2026)
    await user.click(screen.getByTestId("set-de"));
    expect(trigger).toHaveAttribute("data-calendar-system", "gregory");
    expect(trigger).toHaveTextContent("21. März 2026");
    expect(screen.getByTestId("raw-iso-value")).toHaveTextContent("2026-03-21");
  });

  it("selects a Jalali day in Persian and maps it accurately to the calendar-independent date across languages and Dark/Light themes", async () => {
    const user = userEvent.setup();
    render(<ControlledPickerHarness initialValue="2026-03-21" initialLanguage="fa" />);

    // Open Persian Jalali calendar (Farvardin 1405)
    await user.click(screen.getByTestId("date-picker-trigger"));
    const grid = await screen.findByRole("grid");

    // Select 15 Farvardin 1405 (۱۵) === 2026-04-04 in Gregorian
    const day15Button = Array.from(grid.querySelectorAll("button")).find(
      (btn) => btn.textContent?.trim() === "۱۵",
    );
    expect(day15Button).toBeDefined();
    await user.click(day15Button as HTMLElement);

    expect(screen.getByTestId("raw-iso-value")).toHaveTextContent("2026-04-04");
    expect(screen.getByTestId("date-picker-trigger")).toHaveTextContent("۱۵ فروردین ۱۴۰۵");

    // Toggle Dark theme and verify selected date & trigger remain intact
    await selectTheme(user, "dark-ocean");
    await waitFor(() => {
      expect(document.documentElement.classList.contains("dark-ocean")).toBe(true);
    });
    expect(screen.getByTestId("raw-iso-value")).toHaveTextContent("2026-04-04");
    expect(screen.getByTestId("date-picker-trigger")).toHaveTextContent("۱۵ فروردین ۱۴۰۵");

    // Switch to English & German and verify exact Gregorian equivalent (April 4, 2026)
    await user.click(screen.getByTestId("set-en"));
    expect(screen.getByTestId("raw-iso-value")).toHaveTextContent("2026-04-04");
    expect(screen.getByTestId("date-picker-trigger")).toHaveTextContent("April 4, 2026");

    await user.click(screen.getByTestId("set-de"));
    expect(screen.getByTestId("raw-iso-value")).toHaveTextContent("2026-04-04");
    expect(screen.getByTestId("date-picker-trigger")).toHaveTextContent("4. April 2026");
  });

  it("supports Jalali month navigation and keyboard accessibility in RTL", async () => {
    const user = userEvent.setup();
    render(<ControlledPickerHarness initialValue="2026-03-21" initialLanguage="fa" />);

    await user.click(screen.getByTestId("date-picker-trigger"));
    const grid = await screen.findByRole("grid");
    expect(screen.getByRole("status")).toHaveTextContent("فروردین ۱۴۰۵");

    // Keyboard navigation: focus selected day ۱ and press ArrowLeft (next day in RTL -> ۲)
    const day1Button = Array.from(grid.querySelectorAll("button")).find(
      (btn) => btn.textContent?.trim() === "۱" && !btn.closest("[data-outside]"),
    ) as HTMLButtonElement | undefined;
    expect(day1Button).toBeDefined();
    day1Button?.focus();
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toHaveTextContent("۲");

    // Month navigation: Next month -> Ordibehesht 1405 (اردیبهشت ۱۴۰۵)
    await user.click(screen.getByRole("button", { name: /ماه بعد/ }));
    expect(screen.getByRole("status")).toHaveTextContent("اردیبهشت ۱۴۰۵");

    // Previous month -> back to Farvardin 1405 (فروردین ۱۴۰۵)
    await user.click(screen.getByRole("button", { name: /ماه قبل/ }));
    expect(screen.getByRole("status")).toHaveTextContent("فروردین ۱۴۰۵");
  });
});
