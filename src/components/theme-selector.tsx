import { Palette } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEFAULT_THEME, isAppTheme, THEME_GROUPS, type AppTheme } from "@/lib/themes";

/**
 * Tiny preview that re-scopes the theme's own CSS variables by carrying the theme class,
 * so the swatch colors come from the same tokens as the real theme (no hardcoded colors).
 */
function ThemeSwatch({ theme }: { theme: AppTheme }) {
  return (
    <span
      aria-hidden="true"
      data-testid={`theme-swatch-${theme}`}
      className={`${theme} bg-background border-border inline-flex h-4 w-9 shrink-0 items-center justify-center gap-0.5 rounded border`}
    >
      <span className="bg-primary size-2 rounded-full" />
      <span className="bg-accent size-2 rounded-full" />
      <span className="bg-foreground size-2 rounded-full" />
    </span>
  );
}

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();

  const activeTheme: AppTheme = isAppTheme(theme) ? theme : DEFAULT_THEME;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-testid="theme-selector"
          data-theme-value={activeTheme}
          aria-label={`${t("header.theme.label")}: ${t(`header.theme.names.${activeTheme}`)}`}
          className="gap-2"
        >
          <Palette className="size-4" aria-hidden="true" />
          <ThemeSwatch theme={activeTheme} />
          <span className="hidden text-xs font-medium sm:inline">
            {t(`header.theme.names.${activeTheme}`)}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52" data-testid="theme-menu">
        <DropdownMenuRadioGroup
          value={activeTheme}
          onValueChange={(value) => {
            if (isAppTheme(value)) setTheme(value);
          }}
        >
          {THEME_GROUPS.map((group, index) => (
            <div key={group.mode} role="group" aria-label={t(`header.theme.groups.${group.mode}`)}>
              {index > 0 ? <DropdownMenuSeparator /> : null}
              <DropdownMenuLabel className="text-muted-foreground text-xs">
                {t(`header.theme.groups.${group.mode}`)}
              </DropdownMenuLabel>
              {group.themes.map((id) => (
                <DropdownMenuRadioItem key={id} value={id} data-testid={`theme-option-${id}`}>
                  <ThemeSwatch theme={id} />
                  <span>{t(`header.theme.names.${id}`)}</span>
                </DropdownMenuRadioItem>
              ))}
            </div>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
