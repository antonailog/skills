export const FALLBACK_LOCALE = "en-US";

export function useLocale(): string {
  return FALLBACK_LOCALE;
}

export function numberFormatter(
  locale = FALLBACK_LOCALE,
  options?: Intl.NumberFormatOptions,
) {
  return new Intl.NumberFormat(locale, options);
}

export function createFormatters(locale = FALLBACK_LOCALE) {
  return {
    number: (value: number, options?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(locale, options).format(value),
  };
}

export type MessageMap = Record<string, string>;

export function useMessages<T extends MessageMap>(defaults: T) {
  const fn = (key: keyof T, params?: Record<string, string | number>) => {
    let text = String(defaults[key] ?? key);
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  };
  fn.locale = FALLBACK_LOCALE;
  return fn;
}

export const ratingEnglish = {
  noRatingsYet: "{label}: no ratings yet",
  outOf: "{label}: {value} out of {max}{value2}",
  noRatingsYet2: "No ratings yet",
  ratings: "· {value} ratings",
  noRating: "No rating",
  ofStars: "{value} of {max} stars{value2}",
  fromRatings: ", from {value} ratings",
  notLikely: "Not likely",
  veryLikely: "Very likely",
};

export const labelEnglish = {
  required: "required",
};
