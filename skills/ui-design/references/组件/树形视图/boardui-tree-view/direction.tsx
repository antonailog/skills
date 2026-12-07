import { createContext, useContext, type ReactNode } from "react";
import { I18nProvider } from "react-aria-components";

export type Direction = "ltr" | "rtl";

const RTL_LOCALES = new Set(["ar", "he", "fa", "ur"]);

const DirectionContext = createContext<Direction>("ltr");

export function DirectionProvider({
  locale = "en-US",
  direction: dirProp,
  children,
}: {
  locale?: string;
  direction?: Direction;
  children: ReactNode;
}) {
  const lang = locale.split("-")[0].toLowerCase();
  const direction: Direction = dirProp ?? (RTL_LOCALES.has(lang) ? "rtl" : "ltr");

  return (
    <I18nProvider locale={locale}>
      <DirectionContext.Provider value={direction}>
        <div dir={direction} className="w-full">
          {children}
        </div>
      </DirectionContext.Provider>
    </I18nProvider>
  );
}

export function useDirection(): Direction {
  return useContext(DirectionContext);
}
