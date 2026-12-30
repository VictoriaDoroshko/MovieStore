import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { locale as urlLocale } from "next/root-params";
import { routing } from "./routing";

/** `explicit` comes from calls such as `getTranslations({ locale })`. */
export default getRequestConfig(async ({ locale: explicit }) => {
  const requested = explicit ?? (await urlLocale());
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
