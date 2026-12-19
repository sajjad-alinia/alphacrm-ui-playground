import { Layers } from "lucide-react";
import { Direction } from "radix-ui";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { DatePickerDemo } from "@/components/date-picker-demo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeSelector } from "@/components/theme-selector";
import { TypographyDemo } from "@/components/typography-demo";
import { CustomerTable } from "@/features/customers/customer-table";
import {
  applyDocumentLanguage,
  getLanguageDirection,
  normalizeLanguage,
  syncLanguageFromStorage,
} from "@/i18n";

function PlaygroundShell() {
  const { t, i18n } = useTranslation();
  const activeLanguage = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);
  const direction = getLanguageDirection(activeLanguage);

  useEffect(() => {
    syncLanguageFromStorage();
  }, []);

  useEffect(() => {
    applyDocumentLanguage(activeLanguage);
  }, [activeLanguage]);

  return (
    <Direction.Provider dir={direction}>
      <div
        dir={direction}
        lang={activeLanguage}
        className="bg-background text-foreground min-h-screen"
      >
        <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-lg shadow-xs">
                <Layers className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-base leading-tight font-bold tracking-tight sm:text-lg">
                  {t("header.title")}
                </h1>
                <p className="text-muted-foreground text-xs">{t("header.subtitle")}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <LanguageSwitcher />
              <ThemeSelector />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <TypographyDemo />
            </div>
            <div className="lg:col-span-5">
              <DatePickerDemo />
            </div>
          </div>

          <CustomerTable />
        </main>
      </div>
    </Direction.Provider>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <PlaygroundShell />
    </ThemeProvider>
  );
}

export default App;
