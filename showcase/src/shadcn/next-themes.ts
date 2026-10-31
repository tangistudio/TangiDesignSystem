// Stand-in for next-themes (used by shadcn's Toaster), wired to the showcase's own theme.
import { useTheme as useTangiTheme } from "@tangi/design/react";

export function useTheme() {
  const { theme } = useTangiTheme();
  return { theme, resolvedTheme: theme, setTheme: () => {} };
}
