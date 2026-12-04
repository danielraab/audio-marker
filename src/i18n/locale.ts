export const SUPPORTED_LOCALES = ["en", "de"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

/** Used when neither the cookie nor the configured default is supported. */
export const FALLBACK_LOCALE: SupportedLocale = "en";

function isSupportedLocale(
  value: string | undefined,
): value is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly (string | undefined)[]).includes(value);
}

export function resolveLocale(
  cookieLocale: string | undefined,
  defaultLocale: string | undefined,
): SupportedLocale {
  if (isSupportedLocale(cookieLocale)) return cookieLocale;
  if (isSupportedLocale(defaultLocale)) return defaultLocale;
  return FALLBACK_LOCALE;
}
