import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes";
import { APP_THEMES, DEFAULT_THEME, THEME_STORAGE_KEY } from "@/lib/themes";

/**
 * next-themes writes the selected theme id (e.g. `dark-ocean`) as a single class on <html>.
 * The matching CSS variable blocks live in `src/index.css`.
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      themes={[...APP_THEMES]}
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
      enableColorScheme={false}
      storageKey={THEME_STORAGE_KEY}
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
