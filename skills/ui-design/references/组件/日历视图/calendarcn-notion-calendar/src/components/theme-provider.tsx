"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "../../theme-shim";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
