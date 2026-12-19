import { Info } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LocalizedDatePicker } from "@/components/localized-date-picker";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { normalizeLanguage } from "@/i18n";
import { formatLocalizedDate, formatLocalizedFullDate, type IsoDateString } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

/**
 * Calendar-independent date-only initial value:
 * - Gregorian (`en` / `de`): March 21, 2026
 * - Persian Jalali (`fa`): 1 Farvardin 1405 (۱ فروردین ۱۴۰۵)
 */
const INITIAL_DEMO_DATE_ISO: IsoDateString = "2026-03-21";

export function DatePickerDemo() {
  const { t, i18n } = useTranslation();
  const activeLanguage = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);

  const [selectedIsoDate, setSelectedIsoDate] = useState<IsoDateString | null>(
    INITIAL_DEMO_DATE_ISO,
  );

  return (
    <Card data-testid="date-picker-section">
      <CardHeader>
        <CardTitle className="text-xl">{t("datePicker.title")}</CardTitle>
        <CardDescription>{t("datePicker.description")}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="followup-date-trigger">{t("datePicker.fieldLabel")}</Label>
          <LocalizedDatePicker
            id="followup-date-trigger"
            value={selectedIsoDate}
            onChange={setSelectedIsoDate}
            language={activeLanguage}
          />
        </div>

        <div className="bg-muted/40 grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-muted-foreground text-xs font-medium">
              {t("datePicker.selectedLabel")}
            </p>
            <p data-testid="selected-date-summary" className="text-sm font-semibold">
              {selectedIsoDate
                ? formatLocalizedDate(selectedIsoDate, activeLanguage)
                : t("datePicker.noDateSelected")}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-muted-foreground text-xs font-medium">
              {t("datePicker.previewLabel")}
            </p>
            <p data-testid="formatted-date-preview" className="text-sm font-semibold">
              {selectedIsoDate
                ? formatLocalizedFullDate(selectedIsoDate, activeLanguage)
                : t("datePicker.noDateSelected")}
            </p>
            {selectedIsoDate ? (
              <p className="text-muted-foreground text-xs">
                <span>{t("datePicker.isoLabel")}: </span>
                <code
                  dir="ltr"
                  data-testid="selected-date-iso"
                  className="bg-background inline-block rounded border px-1.5 py-0.5 font-mono text-[11px]"
                >
                  {selectedIsoDate}
                </code>
              </p>
            ) : null}
          </div>
        </div>

        <Alert
          data-testid="persian-calendar-note"
          className={cn(
            "transition-colors",
            activeLanguage === "fa"
              ? "border-primary/40 bg-primary/10"
              : "bg-muted/30 border-border",
          )}
        >
          <Info className="size-4" aria-hidden="true" />
          <AlertTitle>{t("datePicker.persianCalendarNoteTitle")}</AlertTitle>
          <AlertDescription>{t("datePicker.persianCalendarNote")}</AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
