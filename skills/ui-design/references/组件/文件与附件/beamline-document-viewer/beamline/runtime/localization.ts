"use client";

import { useMemo } from "react";
import {
  createTranslator,
  FALLBACK_LOCALE,
  type MessageDefinitions,
  type Translator,
} from "./messages";

export type { Translator };

export function useLocale(): string {
  return FALLBACK_LOCALE;
}

export function numberFormatter(
  locale = FALLBACK_LOCALE,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  return new Intl.NumberFormat(locale, options);
}

export function useMessages<T extends MessageDefinitions>(
  namespace: string,
  defaults: T,
): Translator<T> {
  return useMemo(() => createTranslator(namespace, defaults, FALLBACK_LOCALE), [namespace, defaults]);
}
