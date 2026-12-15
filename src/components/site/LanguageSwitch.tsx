import { useRouter, useRouterState } from "@tanstack/react-router";
import { alternateLocalePath, isLocaleExemptPath } from "@/lib/i18n/locale-path";
import type { Locale } from "@/lib/i18n/locale";
import { useLocale } from "@/providers/LocaleProvider";

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { locale, setLocale, m } = useLocale();
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const target: Locale = locale === "ar" ? "en" : "ar";
  const path = pathname || "/";
  const nextPath = isLocaleExemptPath(path) ? path : alternateLocalePath(path, target);
  const href = nextPath;

  function go(event: { preventDefault: () => void }) {
    event.preventDefault();
    const livePath = window.location.pathname || pathname;
    const search = window.location.search;
    const hash = window.location.hash;
    if (isLocaleExemptPath(livePath)) {
      setLocale(target);
      return;
    }
    const dest = alternateLocalePath(livePath, target);
    if (dest === livePath) return;
    setLocale(target);
    void router.navigate({ href: `${dest}${search}${hash}` });
  }

  return (
    <a
      href={href}
      className={`lang-switch lang-switch-opt ${className}`.trim()}
      aria-label={target === "en" ? m.lang.switchToEn : m.lang.switchToAr}
      hrefLang={target}
      dir="ltr"
      onClick={go}
    >
      {target === "en" ? "EN" : "ع"}
    </a>
  );
}
