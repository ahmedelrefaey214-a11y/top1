import { useContext } from "react";
import { getAdminMessages } from "@/lib/i18n/admin-messages";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { interpolate } from "@/lib/i18n/messages";
import { LocaleContext } from "@/providers/locale-context";

/**
 * Admin-only i18n. Kept out of LocaleProvider so `admin-messages` does not
 * ship in the public homepage / marketing JS graph.
 */
export function useAdminI18n() {
  const ctx = useContext(LocaleContext);
  const locale: Locale = ctx?.locale ?? DEFAULT_LOCALE;
  return {
    locale,
    dir: (ctx?.dir ?? (locale === "ar" ? "rtl" : "ltr")) as "rtl" | "ltr",
    a: getAdminMessages(locale),
    t: ctx?.t ?? ((template: string, vars?: Record<string, string | number>) => interpolate(template, vars)),
  };
}
