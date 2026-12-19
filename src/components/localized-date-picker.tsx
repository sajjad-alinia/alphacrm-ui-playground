import { CalendarDays, CalendarIcon, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { getLanguageDirection, normalizeLanguage, type SupportedLanguage } from "@/i18n";
import {
  formatLocalISODate,
  formatLocalizedDate,
  getCalendarSystem,
  getDayPickerLocale,
  getNumeralSystem,
  getTodayIsoDate,
  getTodayLocalCalendarDate,
  parseLocalCalendarDate,
  type IsoDateString,
} from "@/lib/date-utils";
import { cn } from "@/lib/utils";

export interface LocalizedDatePickerProps {
  id?: string;
  /**
   * Calendar-independent ISO date-only string (`YYYY-MM-DD`), or `null` when cleared.
   */
  value: IsoDateString | null;
  /**
   * Fired when a calendar day is chosen, Today is clicked, or the date is cleared.
   */
  onChange: (nextValue: IsoDateString | null) => void;
  /**
   * Optional explicit language override; defaults to the active `i18next` language.
   */
  language?: SupportedLanguage;
  placeholder?: string;
  showQuickActions?: boolean;
  todayLabel?: string;
  clearLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function LocalizedDatePicker({
  id,
  value,
  onChange,
  language,
  placeholder,
  showQuickActions = true,
  todayLabel,
  clearLabel,
  disabled = false,
  className,
}: LocalizedDatePickerProps) {
  const { t, i18n } = useTranslation();
  const activeLanguage = language ?? normalizeLanguage(i18n.resolvedLanguage ?? i18n.language);
  const direction = getLanguageDirection(activeLanguage);
  const calendarSystem = getCalendarSystem(activeLanguage);
  const numerals = getNumeralSystem(activeLanguage);
  const locale = getDayPickerLocale(activeLanguage);

  const selectedDate = value ? parseLocalCalendarDate(value) : undefined;
  const syncKey = `${activeLanguage}:${value ?? ""}`;

  const [open, setOpen] = useState(false);
  const [fallbackMonth] = useState<Date>(() => getTodayLocalCalendarDate());
  const [browsedMonth, setBrowsedMonth] = useState<{ key: string; month: Date } | null>(null);

  const displayMonth =
    browsedMonth?.key === syncKey ? browsedMonth.month : (selectedDate ?? fallbackMonth);

  const handleMonthChange = (nextMonth: Date) => {
    setBrowsedMonth({ key: syncKey, month: nextMonth });
  };

  const handleSelectDate = (nextDate: Date | undefined) => {
    if (!nextDate) {
      onChange(null);
      return;
    }
    const isoDate = formatLocalISODate(nextDate);
    onChange(isoDate);
    setBrowsedMonth(null);
    setOpen(false);
  };

  const handleSelectToday = () => {
    const todayIso = getTodayIsoDate();
    onChange(todayIso);
    setBrowsedMonth(null);
  };

  const handleClearDate = () => {
    onChange(null);
    setBrowsedMonth(null);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              data-testid="date-picker-trigger"
              data-calendar-system={calendarSystem}
              className={cn(
                "w-full min-w-[260px] justify-start text-start font-normal sm:w-[280px]",
                !value && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
              <span>
                {value
                  ? formatLocalizedDate(value, activeLanguage)
                  : (placeholder ?? t("datePicker.placeholder"))}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              calendarSystem={calendarSystem}
              dir={direction}
              lang={activeLanguage}
              locale={locale}
              numerals={numerals}
              selected={selectedDate}
              onSelect={handleSelectDate}
              month={displayMonth}
              onMonthChange={handleMonthChange}
              autoFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {showQuickActions ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            data-testid="date-today-btn"
            onClick={handleSelectToday}
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            <span>{todayLabel ?? t("datePicker.todayButton")}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="date-clear-btn"
            disabled={disabled || !value}
            onClick={handleClearDate}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>{clearLabel ?? t("datePicker.clearButton")}</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}
