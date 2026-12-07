"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface AppearanceContextValue {
  portalContainer: HTMLElement | null | undefined;
  root: HTMLElement | null;
  motion: "auto" | "reduced" | "none";
}

const AppearanceContext = createContext<AppearanceContextValue>({
  portalContainer: undefined,
  root: null,
  motion: "auto",
});

export function AppearanceProvider({
  portalContainer,
  root = null,
  motion = "auto",
  children,
}: {
  portalContainer?: HTMLElement | null;
  root?: HTMLElement | null;
  motion?: "auto" | "reduced" | "none";
  children: ReactNode;
}) {
  return (
    <AppearanceContext.Provider value={{ portalContainer, root, motion }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useComponentDefaults<T extends object>(
  _component: string,
  _keys?: readonly (keyof T)[],
): Partial<T> {
  return {};
}

export function usePortalContainer(): HTMLElement | undefined {
  const ctx = useContext(AppearanceContext);
  return ctx.portalContainer ?? undefined;
}

export function useAppearanceRoot(): HTMLElement | null {
  return useContext(AppearanceContext).root;
}

export function useScopeMotion(): "auto" | "reduced" | "none" {
  return useContext(AppearanceContext).motion;
}
