export const FALLBACK_LOCALE = "en-US";

export type MessageValue =
  | string
  | { zero?: string; one?: string; two?: string; few?: string; many?: string; other: string };

export type MessageDefinitions = Record<string, MessageValue>;

export interface Formatters {
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
  date: (value: Date | number, options?: Intl.DateTimeFormatOptions) => string;
}

export function createFormatters(locale = FALLBACK_LOCALE): Formatters {
  return {
    number: (value, options) => new Intl.NumberFormat(locale, options).format(value),
    date: (value, options) => new Intl.DateTimeFormat(locale, options).format(value),
  };
}

export interface Translator<T extends MessageDefinitions = MessageDefinitions> {
  (key: keyof T & string, values?: Record<string, string | number>): string;
  locale: string;
  number: Formatters["number"];
  date: Formatters["date"];
}

export function createTranslator<T extends MessageDefinitions>(
  _namespace: string,
  defaults: T,
  locale = FALLBACK_LOCALE,
): Translator<T> {
  const fmt = createFormatters(locale);
  const plural = new Intl.PluralRules(locale);

  const fn = ((key: keyof T & string, values?: Record<string, string | number>) => {
    const entry = defaults[key];
    let template: string;
    if (typeof entry === "string") {
      template = entry;
    } else if (entry) {
      const forms = entry as { zero?: string; one?: string; two?: string; few?: string; many?: string; other: string };
      const count = typeof values?.count === "number" ? values.count : Number(values?.count ?? 0);
      const form = plural.select(count) as keyof typeof forms;
      template = forms[form] ?? forms.other;
    } else {
      template = String(key);
    }
    if (!values) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) => {
      const v = values[name];
      return v === undefined ? match : String(v);
    });
  }) as Translator<T>;

  fn.locale = locale;
  fn.number = fmt.number;
  fn.date = fmt.date;
  return fn;
}
