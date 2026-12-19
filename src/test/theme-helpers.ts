import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import type { AppTheme } from "@/lib/themes";

/** Opens the theme dropdown and picks a theme, exactly like a user would. */
export async function selectTheme(user: UserEvent, theme: AppTheme): Promise<void> {
  await user.click(screen.getByTestId("theme-selector"));
  await user.click(await screen.findByTestId(`theme-option-${theme}`));
}
