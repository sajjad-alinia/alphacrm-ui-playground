import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import App from "@/App";
import { THEME_STORAGE_KEY } from "@/lib/themes";
import { selectTheme } from "@/test/theme-helpers";
import i18n, { applyDocumentLanguage, LANGUAGE_STORAGE_KEY } from "@/i18n";

describe("AlphaCRM Multilingual UI Playground", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    document.documentElement.className = "";
    await i18n.changeLanguage("en");
    window.localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    applyDocumentLanguage("en");
  });

  it("1. renders default English language with LTR direction", () => {
    render(<App />);

    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(screen.getByRole("heading", { name: "AlphaCRM UI Playground" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "AlphaCRM helps independent salespeople organize customers, track opportunities, and manage daily activities.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Date Picker Playground")).toBeInTheDocument();
    expect(screen.getByText("Customer Data Table")).toBeInTheDocument();
  });

  it("2. switches immediately to Persian translation and RTL direction while keeping email/phone LTR", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId("lang-btn-fa"));

    expect(document.documentElement.lang).toBe("fa");
    expect(document.documentElement.dir).toBe("rtl");
    expect(
      screen.getByRole("heading", { name: "آزمایشگاه رابط کاربری AlphaCRM" }),
    ).toBeInTheDocument();
    expect(screen.getByText("آزمایشگاه انتخابگر تاریخ")).toBeInTheDocument();
    expect(screen.getByText("جدول داده‌های مشتریان")).toBeInTheDocument();

    // Inherently LTR fields keep dir="ltr" inside RTL layout
    const emailCell = screen.getByText("lukas.schneider@nordlicht-gmbh.de");
    const phoneCell = screen.getByText("+49 30 5550142");
    expect(emailCell).toHaveAttribute("dir", "ltr");
    expect(phoneCell).toHaveAttribute("dir", "ltr");
  });

  it("3. switches immediately to German translation and LTR direction", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId("lang-btn-fa"));
    expect(document.documentElement.dir).toBe("rtl");

    await user.click(screen.getByTestId("lang-btn-de"));

    expect(document.documentElement.lang).toBe("de");
    expect(document.documentElement.dir).toBe("ltr");
    expect(screen.getByRole("heading", { name: "AlphaCRM UI-Playground" })).toBeInTheDocument();
    expect(screen.getByText("Datumsauswahl-Playground")).toBeInTheDocument();
    expect(screen.getByText("Kundendatentabelle")).toBeInTheDocument();
  });

  it("4. persists language selection in localStorage across re-mounts", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByTestId("lang-btn-fa"));
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("fa");

    unmount();

    // Simulate fresh startup reading persisted localStorage value
    await i18n.changeLanguage("en");
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "fa");

    render(<App />);

    await waitFor(() => {
      expect(document.documentElement.lang).toBe("fa");
      expect(document.documentElement.dir).toBe("rtl");
    });
    expect(
      screen.getByRole("heading", { name: "آزمایشگاه رابط کاربری AlphaCRM" }),
    ).toBeInTheDocument();
  });

  it("5. defaults to Light Default and switches/persists Dark and Light themes", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(document.documentElement.classList.contains("light-default")).toBe(true);
    expect(screen.getByTestId("theme-selector")).toHaveAttribute(
      "data-theme-value",
      "light-default",
    );

    await selectTheme(user, "dark-ocean");

    await waitFor(() => {
      expect(document.documentElement.classList.contains("dark-ocean")).toBe(true);
    });
    expect(document.documentElement.classList.contains("light-default")).toBe(false);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark-ocean");

    unmount();

    // Remount and verify the dark theme remains persisted
    render(<App />);
    await waitFor(() => {
      expect(document.documentElement.classList.contains("dark-ocean")).toBe(true);
    });

    // Switch back to light
    await selectTheme(user, "light-default");
    await waitFor(() => {
      expect(document.documentElement.classList.contains("light-default")).toBe(true);
    });
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light-default");
  });

  it("6. supports date selection in the Calendar popover, Clear Date, and Today actions", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Initial demo date is 2026-03-21 (March 21, 2026 / 1 Farvardin 1405)
    expect(screen.getByTestId("selected-date-iso")).toHaveTextContent("2026-03-21");

    // Open popover and select March 25, 2026
    await user.click(screen.getByTestId("date-picker-trigger"));
    const grid = await screen.findByRole("grid");
    const day25Cell = grid.querySelector('[data-day="2026-03-25"] button');
    expect(day25Cell).not.toBeNull();
    await user.click(day25Cell as HTMLElement);

    expect(screen.getByTestId("selected-date-iso")).toHaveTextContent("2026-03-25");
    expect(screen.getByTestId("formatted-date-preview")).toHaveTextContent("March 25, 2026");

    // Clear date
    await user.click(screen.getByTestId("date-clear-btn"));
    expect(screen.getByTestId("selected-date-summary")).toHaveTextContent("No date selected");
    expect(screen.queryByTestId("selected-date-iso")).not.toBeInTheDocument();

    // Click Today
    await user.click(screen.getByTestId("date-today-btn"));
    expect(screen.getByTestId("selected-date-iso")).toBeInTheDocument();
  });

  it("7. formats dates with explicit Gregorian (en/de) and Jalali (fa) calendars", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Initial demo date is 2026-03-21 (Saturday / 1 Farvardin 1405)
    expect(screen.getByTestId("selected-date-summary")).toHaveTextContent("March 21, 2026");
    expect(screen.getByTestId("formatted-date-preview")).toHaveTextContent(
      "Saturday, March 21, 2026",
    );

    await user.click(screen.getByTestId("lang-btn-fa"));
    expect(screen.getByTestId("selected-date-summary")).toHaveTextContent("۱ فروردین ۱۴۰۵");
    expect(screen.getByTestId("formatted-date-preview")).toHaveTextContent("شنبه، ۱ فروردین ۱۴۰۵");
    expect(screen.getByTestId("persian-calendar-note")).toHaveTextContent("جلالی");

    await user.click(screen.getByTestId("lang-btn-de"));
    expect(screen.getByTestId("selected-date-summary")).toHaveTextContent("21. März 2026");
    expect(screen.getByTestId("formatted-date-preview")).toHaveTextContent(
      "Samstag, 21. März 2026",
    );
  });

  it("8. preserves the selected date across language, calendar, and theme switching", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Select March 22, 2026 in English (Gregorian) === 2 Farvardin 1405 in Persian (Jalali)
    await user.click(screen.getByTestId("date-picker-trigger"));
    const grid = await screen.findByRole("grid");
    const day22Button = grid.querySelector('[data-day="2026-03-22"] button');
    expect(day22Button).not.toBeNull();
    await user.click(day22Button as HTMLElement);

    expect(screen.getByTestId("selected-date-iso")).toHaveTextContent("2026-03-22");
    expect(screen.getByTestId("selected-date-summary")).toHaveTextContent("March 22, 2026");

    // Switch to Persian: exact same underlying date preserved, displayed in Jalali
    await user.click(screen.getByTestId("lang-btn-fa"));
    expect(screen.getByTestId("selected-date-iso")).toHaveTextContent("2026-03-22");
    expect(screen.getByTestId("selected-date-summary")).toHaveTextContent("۲ فروردین ۱۴۰۵");

    // Toggle dark mode: selected date remains unchanged
    await selectTheme(user, "dark-violet");
    expect(screen.getByTestId("selected-date-iso")).toHaveTextContent("2026-03-22");

    // Switch to German: exact same underlying date preserved, displayed in Gregorian
    await user.click(screen.getByTestId("lang-btn-de"));
    expect(screen.getByTestId("selected-date-iso")).toHaveTextContent("2026-03-22");
    expect(screen.getByTestId("selected-date-summary")).toHaveTextContent("22. März 2026");
  });

  it("9. renders the Jalali Calendar in RTL for Persian with localized month navigation", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId("lang-btn-fa"));
    await user.click(screen.getByTestId("date-picker-trigger"));

    const grid = await screen.findByRole("grid");
    expect(grid.closest('[data-calendar-system="persian"]')).not.toBeNull();
    expect(grid.closest('[dir="rtl"]')).not.toBeNull();

    // 2026-03-21 opens Farvardin 1405 (فروردین ۱۴۰۵) in Persian Jalali calendar
    expect(screen.getByRole("status")).toHaveTextContent("فروردین ۱۴۰۵");

    // Navigate to next Jalali month (Ordibehesht 1405 -> اردیبهشت ۱۴۰۵) in RTL
    const nextMonthBtn = screen.getByRole("button", { name: /ماه بعد/ });
    await user.click(nextMonthBtn);
    expect(screen.getByRole("status")).toHaveTextContent("اردیبهشت ۱۴۰۵");

    // Navigate back to previous Jalali month (Farvardin 1405 -> فروردین ۱۴۰۵)
    const prevMonthBtn = screen.getByRole("button", { name: /ماه قبل/ });
    await user.click(prevMonthBtn);
    expect(screen.getByRole("status")).toHaveTextContent("فروردین ۱۴۰۵");
  });

  it("10. filters the customer table via global search across Name, Email, and Phone", async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByTestId("table-search-input");

    // Search by Name
    await user.type(searchInput, "Parisa Tehrani");
    expect(screen.getAllByTestId("customer-name-cell")).toHaveLength(1);
    expect(screen.getByText("Parisa Tehrani")).toBeInTheDocument();

    // Clear and search by Email domain
    await user.click(screen.getByTestId("table-clear-search"));
    await user.type(searchInput, "alpine-consulting.ch");
    expect(screen.getAllByTestId("customer-name-cell")).toHaveLength(1);
    expect(screen.getByText("Alice Hartmann")).toBeInTheDocument();

    // Clear and search by Phone prefix
    await user.click(screen.getByTestId("table-clear-search"));
    await user.type(searchInput, "+49 89");
    expect(screen.getAllByTestId("customer-name-cell")).toHaveLength(1);
    expect(screen.getByText("Jonas Becker")).toBeInTheDocument();
  });

  it("11. sorts the customer table by Name and Created At in ascending and descending order", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Unsorted initial first row is Lukas Schneider
    expect(screen.getAllByTestId("customer-name-cell")[0]).toHaveTextContent("Lukas Schneider");

    // Sort by Name ascending -> Alice Hartmann first
    await user.click(screen.getByTestId("sort-name-btn"));
    expect(screen.getAllByTestId("customer-name-cell")[0]).toHaveTextContent("Alice Hartmann");

    // Sort by Name descending -> Zara Zimmermann first
    await user.click(screen.getByTestId("sort-name-btn"));
    expect(screen.getAllByTestId("customer-name-cell")[0]).toHaveTextContent("Zara Zimmermann");

    // Sort by Created At ascending -> earliest 2025-02-14 (Alice Hartmann)
    await user.click(screen.getByTestId("sort-created-at-btn"));
    expect(screen.getAllByTestId("customer-name-cell")[0]).toHaveTextContent("Alice Hartmann");

    // Sort by Created At descending -> latest 2026-11-20 (Zara Zimmermann)
    await user.click(screen.getByTestId("sort-created-at-btn"));
    expect(screen.getAllByTestId("customer-name-cell")[0]).toHaveTextContent("Zara Zimmermann");
  });

  it("12. paginates 20 customers at 5 rows per page with Previous/Next controls and row selection", async () => {
    const user = userEvent.setup();
    render(<App />);

    const prevBtn = screen.getByTestId("table-prev-page");
    const nextBtn = screen.getByTestId("table-next-page");

    expect(screen.getAllByTestId("customer-name-cell")).toHaveLength(5);
    expect(screen.getByTestId("table-page-info")).toHaveTextContent("Page 1 of 4");
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).toBeEnabled();

    // Select a row checkbox and check selection summary
    await user.click(screen.getByTestId("select-row-CUST-001"));
    expect(screen.getByTestId("table-selected-summary")).toHaveTextContent(
      "1 of 20 row(s) selected",
    );

    // Navigate to Page 2, 3, 4
    await user.click(nextBtn);
    expect(screen.getByTestId("table-page-info")).toHaveTextContent("Page 2 of 4");
    expect(prevBtn).toBeEnabled();

    await user.click(nextBtn);
    expect(screen.getByTestId("table-page-info")).toHaveTextContent("Page 3 of 4");

    await user.click(nextBtn);
    expect(screen.getByTestId("table-page-info")).toHaveTextContent("Page 4 of 4");
    expect(nextBtn).toBeDisabled();

    // Go back one page
    await user.click(prevBtn);
    expect(screen.getByTestId("table-page-info")).toHaveTextContent("Page 3 of 4");

    // Open row actions dropdown and open View dialog
    const firstVisibleActionBtn = screen.getAllByRole("button", { name: /Open actions for/ })[0];
    expect(firstVisibleActionBtn).toBeDefined();
    await user.click(firstVisibleActionBtn as HTMLElement);
    const viewItem = await screen.findByRole("menuitem", { name: "View" });
    await user.click(viewItem);

    const dialog = await screen.findByTestId("view-customer-dialog");
    expect(within(dialog).getByText("Customer Details")).toBeInTheDocument();
  });

  it("13. displays translated empty states across English, Persian, and German", async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByTestId("table-search-input");
    await user.type(searchInput, "nonexistent-customer-xyz-999");

    expect(screen.getByTestId("table-empty-state")).toHaveTextContent("No customers found");

    await user.click(screen.getByTestId("lang-btn-fa"));
    expect(screen.getByTestId("table-empty-state")).toHaveTextContent("مشتری‌ای یافت نشد");

    await user.click(screen.getByTestId("lang-btn-de"));
    expect(screen.getByTestId("table-empty-state")).toHaveTextContent("Keine Kunden gefunden");
  });
});
