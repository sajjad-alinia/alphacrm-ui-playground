export const APP_THEMES = [
  "light-default",
  "light-ocean",
  "light-emerald",
  "dark-default",
  "dark-ocean",
  "dark-violet",
] as const;

export type AppTheme = (typeof APP_THEMES)[number];

export const DEFAULT_THEME: AppTheme = "light-default";

export const THEME_STORAGE_KEY = "alphacrm-playground-theme";

export const THEME_GROUPS: ReadonlyArray<{
  mode: "light" | "dark";
  themes: ReadonlyArray<AppTheme>;
}> = [
  { mode: "light", themes: ["light-default", "light-ocean", "light-emerald"] },
  { mode: "dark", themes: ["dark-default", "dark-ocean", "dark-violet"] },
];

export function isAppTheme(value: string | null | undefined): value is AppTheme {
  return APP_THEMES.includes(value as AppTheme);
}

export function isDarkTheme(theme: string | null | undefined): boolean {
  return typeof theme === "string" && theme.startsWith("dark-");
}
