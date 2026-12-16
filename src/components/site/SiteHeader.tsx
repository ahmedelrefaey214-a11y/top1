import { useRouterState } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { SiteLogo } from "@/components/site/SiteLogo";
import { LanguageSwitch } from "@/components/site/LanguageSwitch";
import { LocaleLink } from "@/components/site/LocaleLink";
import { useSiteSettings } from "@/hooks/use-cms";
import { useLocale } from "@/providers/LocaleProvider";
import { stripLocalePrefix } from "@/lib/i18n/locale-path";
import { cn } from "@/lib/utils";

const HEADER_NAV = [
  { label: "الرئيسية", href: "/" },
  { label: "المدونة", href: "/blog" },
  { label: "أعمالنا", href: "/portfolio" },
  { label: "من نحن", href: "/about" },
];

export function SiteHeader() {
  const { data: settings } = useSiteSettings();
  const { m, labelForHref } = useLocale();
  const navLinks = HEADER_NAV;
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const basePath = stripLocalePrefix(pathname);
  const menuId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusables = panel.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = focusables[0];
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || focusables.length === 0) return;
      const list = Array.from(focusables);
      const current = document.activeElement as HTMLElement | null;
      const idx = list.indexOf(current ?? list[0]!);
      if (e.shiftKey) {
        if (idx <= 0) {
          e.preventDefault();
          list[list.length - 1]?.focus();
        }
      } else if (idx === list.length - 1) {
        e.preventDefault();
        list[0]?.focus();
      }
    };

    panel.addEventListener("keydown", onKeyDown);
    const menuButton = menuBtnRef.current;
    return () => {
      panel.removeEventListener("keydown", onKeyDown);
      menuButton?.focus();
    };
  }, [open]);

  function isActive(href: string) {
    if (href === "/") return basePath === "/";
    return basePath === href || basePath.startsWith(`${href}/`);
  }

  return (
    <>
      <header className="site-header relative z-50">
        <div className="container-page">
          <div className="site-header-bar">
            <LocaleLink
              to="/"
              className="site-header-brand group flex items-center min-w-0 shrink-0"
              aria-label={`${settings?.siteName ?? "Top1Markting"} — ${m.nav.homeAria}`}
            >
              <SiteLogo imageClassName="!h-9 !max-w-[7.75rem] sm:!h-10 sm:!max-w-[8.75rem]" />
            </LocaleLink>

            <nav className="site-header-nav hidden lg:flex items-center justify-center gap-1" aria-label={m.nav.main}>
              {navLinks.map((l) => (
                <LocaleLink
                  key={l.href}
                  to={l.href}
                  className={cn("nav-link", isActive(l.href) && "nav-link-active")}
                >
                  {labelForHref(l.href, l.label)}
                </LocaleLink>
              ))}
            </nav>

            <div className="site-header-actions">
              <LanguageSwitch />
              <LocaleLink
                to="/contact"
                className="hidden sm:inline-flex btn-primary site-header-cta"
              >
                {m.nav.contactCta}
              </LocaleLink>
              <button
                ref={menuBtnRef}
                type="button"
                aria-label={open ? m.nav.closeMenu : m.nav.openMenu}
                aria-expanded={open}
                aria-controls={menuId}
                className="site-header-menu lg:hidden"
                onClick={() => setOpen((v) => !v)}
              >
                {open ? (
                  <X className="h-4 w-4" aria-hidden />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-foreground/15 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        )}
        onClick={() => setOpen(false)}
        aria-hidden={!open}
      />
      <div
        ref={panelRef}
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label={m.nav.menu}
        className={cn(
          "fixed top-[var(--site-header-offset)] inset-x-0 z-[45] lg:hidden transition-all duration-300",
          open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none",
        )}
      >
        <nav
          className="site-header-panel mx-3 rounded-[1.35rem] border border-border bg-surface p-2 shadow-[var(--shadow-card-hover)]"
          aria-label={m.nav.main}
        >
          {navLinks.map((l) => (
            <LocaleLink
              key={l.href}
              to={l.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex min-h-11 items-center rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                isActive(l.href)
                  ? "bg-accent text-primary font-semibold"
                  : "text-foreground hover:bg-muted",
              )}
            >
              {labelForHref(l.href, l.label)}
            </LocaleLink>
          ))}
          <LocaleLink
            to="/contact"
            onClick={() => setOpen(false)}
            className="btn-primary mt-2 w-full justify-center !text-sm min-h-11"
          >
            {m.nav.contactCta}
          </LocaleLink>
        </nav>
      </div>
    </>
  );
}
