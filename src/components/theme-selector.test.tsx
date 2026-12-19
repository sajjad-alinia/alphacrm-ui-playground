/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import App from "@/App";
import i18n, { applyDocumentLanguage } from "@/i18n";
import { APP_THEMES, isDarkTheme, THEME_STORAGE_KEY, type AppTheme } from "@/lib/themes";
import { selectTheme } from "@/test/theme-helpers";

const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

const DARK_THEMES = APP_THEMES.filter((t) => isDarkTheme(t));

function currentThemeClasses(): string[] {
  return APP_THEMES.filter((t) => document.documentElement.classList.contains(t));
}

describe("Six selectable themes", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    document.documentElement.className = "";
    await i18n.changeLanguage("en");
    applyDocumentLanguage("en");
  });

  it("1. offers all six themes grouped under Light and Dark, with previews", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId("theme-selector"));
    const menu = await screen.findByTestId("theme-menu");

    expect(within(menu).getByRole("group", { name: "Light themes" })).toBeInTheDocument();
    expect(within(menu).getByRole("group", { name: "Dark themes" })).toBeInTheDocument();
    for (const id of APP_THEMES) {
      expect(within(menu).getByTestId(`theme-option-${id}`)).toBeInTheDocument();
      expect(within(menu).getByTestId(`theme-swatch-${id}`)).toHaveClass(id);
    }
    expect(within(menu).getAllByRole("menuitemradio")).toHaveLength(6);
    expect(within(menu).getByRole("menuitemradio", { name: "Light Default" })).toBeChecked();
  });

  it("2. switching updates exactly one root theme class for every theme", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(currentThemeClasses()).toEqual(["light-default"]);
    for (const id of APP_THEMES) {
      await selectTheme(user, id);
      await waitFor(() => expect(currentThemeClasses()).toEqual([id]));
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe(id);
      expect(screen.getByTestId("theme-selector")).toHaveAttribute("data-theme-value", id);
    }
  });

  it("3. defines tokens for all six themes and the dark: variant matches all three dark themes", () => {
    const variant = /@custom-variant dark\s*\(([\s\S]*?)\n\);/.exec(css)?.[1] ?? "";
    expect(variant).not.toBe("");
    for (const id of DARK_THEMES) {
      expect(variant).toContain(`.${id},`);
      expect(variant).toContain(`.${id} *`);
    }
    expect(variant).not.toContain("light-");

    const tokens = [
      "background",
      "foreground",
      "card",
      "card-foreground",
      "popover",
      "popover-foreground",
      "primary",
      "primary-foreground",
      "secondary",
      "secondary-foreground",
      "muted",
      "muted-foreground",
      "accent",
      "accent-foreground",
      "destructive",
      "border",
      "input",
      "ring",
      "chart-1",
      "chart-2",
      "chart-3",
      "chart-4",
      "chart-5",
    ];
    for (const id of APP_THEMES) {
      const block = new RegExp(`\\.${id}\\s*\\{([\\s\\S]*?)\\n\\}`).exec(css)?.[1] ?? "";
      expect(block, `${id} block`).not.toBe("");
      for (const token of tokens) {
        expect(block, `${id} --${token}`).toContain(`--${token}:`);
      }
    }
  });

  it("4. restores the persisted theme after remount", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await selectTheme(user, "light-emerald");
    unmount();

    document.documentElement.className = "";
    render(<App />);
    await waitFor(() => expect(currentThemeClasses()).toEqual(["light-emerald"]));
    expect(screen.getByTestId("theme-selector")).toHaveAttribute(
      "data-theme-value",
      "light-emerald",
    );
  });

  it("5. keeps language, layout direction, selected date and table state when the theme changes", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Language -> Persian (RTL)
    await user.click(screen.getByTestId("lang-btn-fa"));
    // Date -> Jalali day
    await user.click(screen.getByTestId("date-picker-trigger"));
    const grid = await screen.findByRole("grid");
    const day = Array.from(grid.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "۱۵",
    );
    await user.click(day as HTMLElement);
    const isoBefore = screen.getByTestId("selected-date-iso").textContent;

    // Table: search + page navigation
    await user.type(screen.getByTestId("table-search-input"), "ir");
    const pageInfoBefore = screen.getByTestId("table-page-info").textContent;
    const namesBefore = screen.getAllByTestId("customer-name-cell").map((c) => c.textContent);
    await user.click(screen.getByTestId("sort-name-btn"));
    const sortedNames = screen.getAllByTestId("customer-name-cell").map((c) => c.textContent);

    for (const id of ["dark-violet", "light-ocean", "dark-default"] as AppTheme[]) {
      await selectTheme(user, id);
      await waitFor(() => expect(currentThemeClasses()).toEqual([id]));

      expect(document.documentElement.lang).toBe("fa");
      expect(document.documentElement.dir).toBe("rtl");
      expect(screen.getByTestId("selected-date-iso").textContent).toBe(isoBefore);
      expect((screen.getByTestId("table-search-input") as HTMLInputElement).value).toBe("ir");
      expect(screen.getByTestId("table-page-info").textContent).toBe(pageInfoBefore);
      expect(screen.getAllByTestId("customer-name-cell").map((c) => c.textContent)).toEqual(
        sortedNames,
      );
    }
    expect(namesBefore.length).toBeGreaterThan(0);
  });

  it("6. keeps table pagination on the same page when the theme changes", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId("table-next-page"));
    await user.click(screen.getByTestId("table-next-page"));
    expect(screen.getByTestId("table-page-info")).toHaveTextContent("Page 3 of 4");

    await selectTheme(user, "dark-ocean");
    expect(screen.getByTestId("table-page-info")).toHaveTextContent("Page 3 of 4");
  });

  it("7. works in Persian RTL: translated labels and keyboard navigation", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByTestId("lang-btn-fa"));

    const trigger = screen.getByTestId("theme-selector");
    expect(trigger).toHaveAccessibleName(/پوسته/);

    trigger.focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByTestId("theme-menu");
    expect(menu.closest('[dir="rtl"]')).not.toBeNull();
    expect(within(menu).getByText("پوسته‌های روشن")).toBeInTheDocument();
    expect(within(menu).getByText("پوسته‌های تیره")).toBeInTheDocument();
    expect(within(menu).getByText("تیره بنفش")).toBeInTheDocument();

    // Keyboard: first item is focused; ArrowDown twice -> "روشن زمردی", Enter selects
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await waitFor(() => expect(currentThemeClasses()).toEqual(["light-emerald"]));
    expect(document.documentElement.lang).toBe("fa");
  });

  it("8. translates theme names in English, Persian and German", async () => {
    const user = userEvent.setup();
    render(<App />);
    await selectTheme(user, "dark-ocean");
    expect(screen.getByTestId("theme-selector")).toHaveAccessibleName("Theme: Dark Ocean");

    await user.click(screen.getByTestId("lang-btn-de"));
    expect(screen.getByTestId("theme-selector")).toHaveAccessibleName("Design: Dunkel Ozean");

    await user.click(screen.getByTestId("lang-btn-fa"));
    expect(screen.getByTestId("theme-selector")).toHaveAccessibleName("پوسته: تیره اقیانوسی");
  });
});
