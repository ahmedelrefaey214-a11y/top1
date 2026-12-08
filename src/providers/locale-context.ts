import { createContext } from "react";
import type { Locale } from "@/lib/i18n/locale";
import type { Messages } from "@/lib/i18n/messages";

export type LocaleContextValue = {
  locale: Locale;
  dir: "rtl" | "ltr";
  m: Messages;
  setLocale: (locale: Locale) => void;
  t: (template: string, vars?: Record<string, string | number>) => string;
  labelForHref: (href: string, fallback: string) => string;
};

export const LocaleContext = createContext<LocaleContextValue | null>(null);
