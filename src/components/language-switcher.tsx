import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { LANGUAGE_OPTIONS, normalizeLanguage, type SupportedLanguage } from "@/i18n";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const activeLanguage = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

  const handleLanguageChange = (lang: SupportedLanguage) => {
    if (lang !== activeLanguage) {
      void i18n.changeLanguage(lang);
    }
  };

  return (
    <div
      role="group"
      aria-label={t("header.languageLabel")}
      data-testid="language-switcher"
      className="bg-muted/60 inline-flex items-center gap-1 rounded-lg border p-1"
    >
      <span className="text-muted-foreground hidden items-center gap-1.5 px-2 text-xs font-medium sm:inline-flex">
        <Languages className="size-3.5" aria-hidden="true" />
        <span>{t("header.languageLabel")}</span>
      </span>
      {LANGUAGE_OPTIONS.map((option) => {
        const isActive = activeLanguage === option.code;
        return (
          <Button
            key={option.code}
            type="button"
            size="sm"
            variant={isActive ? "default" : "ghost"}
            lang={option.code}
            dir={option.dir}
            data-testid={`lang-btn-${option.code}`}
            aria-pressed={isActive}
            onClick={() => handleLanguageChange(option.code)}
            className="h-7 px-2.5 text-xs font-medium"
          >
            {option.nativeName}
          </Button>
        );
      })}
    </div>
  );
}
