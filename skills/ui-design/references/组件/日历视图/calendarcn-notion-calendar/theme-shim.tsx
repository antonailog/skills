import * as React from "react"

export function useTheme() {
  const [theme, setThemeState] = React.useState<string>(() => {
    if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
      return "dark"
    }
    return "light"
  })

  const setTheme = React.useCallback((next: string) => {
    setThemeState(next)
  }, [])

  return {
    theme,
    resolvedTheme: theme === "system" ? "light" : theme,
    setTheme,
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode; [key: string]: unknown }) {
  return <>{children}</>
}
