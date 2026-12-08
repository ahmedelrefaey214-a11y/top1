import {
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouterState } from "@tanstack/react-router";
import {
  applyDocumentLocale,
  DEFAULT_LOCALE,
  persistLocale,
  readStoredLocale,
  type Locale,
} from "@/lib/i18n/locale";
import { getPathLocale, isLocaleExemptPath } from "@/lib/i18n/locale-path";
import { getMessages, interpolate } from "@/lib/i18n/messages";
import { LocaleContext, type LocaleContextValue } from "@/providers/locale-context";

export type { LocaleContextValue };
export { LocaleContext };

function localeFromLocation(pathname: string): Locale {
  if (isLocaleExemptPath(pathname)) return readStoredLocale();
  return getPathLocale(pathname);
}

export function LocaleProvider({
  children,
  initialLocale = DEFAULT_LOCALE,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    const next = localeFromLocation(pathname);
    setLocaleState(next);
    applyDocumentLocale(next);
    if (!isLocaleExemptPath(pathname)) {
      persistLocale(next);
    }
  }, [pathname]);

  const value = useMemo<LocaleContextValue>(() => {
    const m = getMessages(locale);
    return {
      locale,
      dir: locale === "ar" ? "rtl" : "ltr",
      m,
      setLocale: (next) => {
        setLocaleState(next);
        persistLocale(next);
        applyDocumentLocale(next);
      },
      t: (template, vars) => interpolate(template, vars),
      labelForHref: (href, fallback) => {
        const map = m.href as Record<string, string>;
        return map[href] ?? fallback;
      },
    };
  }, [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

/** Admin and other trees without LocaleProvider stay Arabic. */
export function useLocaleOptional(): Locale {
  return useContext(LocaleContext)?.locale ?? DEFAULT_LOCALE;
}

export function useT() {
  const ctx = useContext(LocaleContext);
  return ctx?.m ?? getMessages(DEFAULT_LOCALE);
}
