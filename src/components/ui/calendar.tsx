import { DayPicker as PersianDayPicker } from "@daypicker/persian";
import {
  DayPicker as GregorianDayPicker,
  type DayPickerLocale,
  type DayPickerProps,
} from "@daypicker/react";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { CalendarSystem } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

export type CalendarProps = DayPickerProps & {
  locale?: DayPickerLocale;
  /**
   * Selects the underlying DayPicker v10 calendar engine:
   * - `"gregory"` -> `@daypicker/react`
   * - `"persian"` -> `@daypicker/persian` (Jalali / Solar Hijri)
   */
  calendarSystem?: CalendarSystem;
};

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  calendarSystem = "gregory",
  dir,
  components,
  ...props
}: CalendarProps) {
  const sharedClassNames: DayPickerProps["classNames"] = {
    months: "relative flex flex-col sm:flex-row gap-4",
    month: "flex flex-col gap-4 w-full",
    month_caption: "flex justify-center pt-1 relative items-center w-full h-7",
    caption_label: "text-sm font-medium select-none",
    nav: "absolute inset-x-0 top-1 flex items-center justify-between px-1 z-10 pointer-events-none",
    button_previous: cn(
      buttonVariants({ variant: "outline" }),
      "size-7 bg-transparent p-0 opacity-70 hover:opacity-100 pointer-events-auto",
    ),
    button_next: cn(
      buttonVariants({ variant: "outline" }),
      "size-7 bg-transparent p-0 opacity-70 hover:opacity-100 pointer-events-auto",
    ),
    month_grid: "w-full border-collapse",
    weekdays: "flex",
    weekday:
      "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem] text-center select-none",
    week: "flex w-full mt-2",
    day: cn("relative p-0 text-center text-sm focus-within:relative focus-within:z-20", "size-9"),
    day_button: cn(
      buttonVariants({ variant: "ghost" }),
      "size-9 p-0 font-normal aria-selected:opacity-100",
      "in-data-selected:bg-primary in-data-selected:text-primary-foreground in-data-selected:hover:bg-primary in-data-selected:hover:text-primary-foreground in-data-selected:focus:bg-primary in-data-selected:focus:text-primary-foreground",
      "in-data-today:not-in-data-selected:bg-accent in-data-today:not-in-data-selected:text-accent-foreground",
      "in-data-outside:text-muted-foreground in-data-outside:opacity-50",
      "in-data-disabled:text-muted-foreground in-data-disabled:opacity-50",
    ),
    selected: "rounded-md",
    today: "rounded-md",
    outside: "text-muted-foreground opacity-50",
    disabled: "text-muted-foreground opacity-50",
    hidden: "invisible",
    ...classNames,
  };

  const sharedComponents: DayPickerProps["components"] = {
    Chevron: ({ className: chevronClassName, orientation, ...chevronProps }) => {
      // DayPicker's default Nav passes hardcoded "left"/"right" regardless of `dir`.
      // Flip horizontal chevrons in RTL so Previous (on the right) points right and Next (on the left) points left.
      if (orientation === "left") {
        return (
          <ChevronLeftIcon
            className={cn("size-4 rtl:rotate-180", chevronClassName)}
            {...chevronProps}
          />
        );
      }
      if (orientation === "right") {
        return (
          <ChevronRightIcon
            className={cn("size-4 rtl:rotate-180", chevronClassName)}
            {...chevronProps}
          />
        );
      }
      if (orientation === "up") {
        return <ChevronUpIcon className={cn("size-4", chevronClassName)} {...chevronProps} />;
      }
      return <ChevronDownIcon className={cn("size-4", chevronClassName)} {...chevronProps} />;
    },
    ...components,
  };

  if (calendarSystem === "persian") {
    return (
      <div data-calendar-system="persian">
        <PersianDayPicker
          showOutsideDays={showOutsideDays}
          dir={dir ?? "rtl"}
          className={cn("p-3", className)}
          classNames={sharedClassNames}
          components={sharedComponents}
          {...props}
        />
      </div>
    );
  }

  return (
    <div data-calendar-system="gregory">
      <GregorianDayPicker
        showOutsideDays={showOutsideDays}
        dir={dir ?? "ltr"}
        className={cn("p-3", className)}
        classNames={sharedClassNames}
        components={sharedComponents}
        {...props}
      />
    </div>
  );
}

export { Calendar };
