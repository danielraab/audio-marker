import { cookies } from "next/headers";
import type { AbstractIntlMessages } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { env } from "~/env";
import { FALLBACK_LOCALE, resolveLocale, type SupportedLocale } from "./locale";

async function loadMessages(
  locale: SupportedLocale,
): Promise<AbstractIntlMessages> {
  try {
    const mod: unknown = await import(`../messages/${locale}.json`);
    return (mod as { default: AbstractIntlMessages }).default;
  } catch {
    const fallback: unknown = await import(
      `../messages/${FALLBACK_LOCALE}.json`
    );
    return (fallback as { default: AbstractIntlMessages }).default;
  }
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const locale = resolveLocale(
    cookieStore.get("locale")?.value,
    env.DEFAULT_LOCALE,
  );

  return { locale, messages: await loadMessages(locale) };
});
