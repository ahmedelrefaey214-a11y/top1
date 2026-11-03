type RelativeLocale = "ar" | "en";

function isArabic(locale: string): boolean {
  return locale === "ar" || locale.startsWith("ar-");
}

function unitLabel(
  locale: RelativeLocale,
  n: number,
  unit: "minute" | "hour" | "day" | "week" | "month" | "year",
): string {
  if (locale === "en") {
    const singular =
      unit === "minute"
        ? "minute"
        : unit === "hour"
          ? "hour"
          : unit === "day"
            ? "day"
            : unit === "week"
              ? "week"
              : unit === "month"
                ? "month"
                : "year";
    return n === 1 ? `1 ${singular} ago` : `${n} ${singular}s ago`;
  }

  if (n === 1) {
    return unit === "minute"
      ? "منذ دقيقة"
      : unit === "hour"
        ? "منذ ساعة"
        : unit === "day"
          ? "منذ يوم"
          : unit === "week"
            ? "منذ أسبوع"
            : unit === "month"
              ? "منذ شهر"
              : "منذ سنة";
  }

  if (n === 2) {
    return unit === "minute"
      ? "منذ دقيقتين"
      : unit === "hour"
        ? "منذ ساعتين"
        : unit === "day"
          ? "منذ يومين"
          : unit === "week"
            ? "منذ أسبوعين"
            : unit === "month"
              ? "منذ شهرين"
              : "منذ سنتين";
  }

  const plural =
    unit === "minute"
      ? "دقائق"
      : unit === "hour"
        ? "ساعات"
        : unit === "day"
          ? "أيام"
          : unit === "week"
            ? "أسابيع"
            : unit === "month"
              ? "أشهر"
              : "سنوات";
  return `منذ ${n} ${plural}`;
}

/** تاريخ مطلق من Firestore — للعرض التقليدي عند الحاجة */
export function formatPostDate(iso: string, locale: string = "ar-SA"): string {
  try {
    return new Date(iso).toLocaleDateString(locale, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

/**
 * وقت نسبي للمقالات: منذ دقيقة / ساعة / يوم / أسبوع / شهر / سنة
 * يقبل locale مثل "ar" أو "ar-SA" أو "en".
 */
export function formatRelativeTime(
  iso: string,
  locale: string = "ar",
  nowMs: number = Date.now(),
): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return formatPostDate(iso, locale);

  const rel: RelativeLocale = isArabic(locale) ? "ar" : "en";
  const diffMs = Math.max(0, nowMs - t);
  const mins = Math.floor(diffMs / 60_000);

  if (mins < 1) return rel === "ar" ? "منذ لحظات" : "just now";
  if (mins < 60) return unitLabel(rel, mins, "minute");

  const hours = Math.floor(mins / 60);
  if (hours < 24) return unitLabel(rel, hours, "hour");

  const days = Math.floor(hours / 24);
  if (days < 7) return unitLabel(rel, days, "day");

  const weeks = Math.floor(days / 7);
  if (days < 30) return unitLabel(rel, weeks, "week");

  const months = Math.floor(days / 30);
  if (days < 365) return unitLabel(rel, Math.max(1, months), "month");

  const years = Math.floor(days / 365);
  return unitLabel(rel, Math.max(1, years), "year");
}
