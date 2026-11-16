import type { PortfolioItem, SiteStat, WithId } from "@/types/cms";

function labelOf(stat: Pick<SiteStat, "label" | "labelEn">): string {
  return `${stat.label ?? ""} ${stat.labelEn ?? ""}`.toLowerCase();
}

export function isProjectsStat(stat: Pick<SiteStat, "label" | "labelEn" | "id">): boolean {
  const id = (stat.id || "").toLowerCase();
  if (id.includes("project")) return true;
  const label = labelOf(stat);
  return label.includes("مشروع") || label.includes("project");
}

export function isClientsStat(stat: Pick<SiteStat, "label" | "labelEn" | "id">): boolean {
  const id = (stat.id || "").toLowerCase();
  if (id.includes("client") || id.includes("customer")) return true;
  const label = labelOf(stat);
  return (
    (label.includes("عميل") || label.includes("client") || label.includes("customer")) &&
    !label.includes("رضا") &&
    !label.includes("satisf")
  );
}

/** إحصائيات رضا غير موثّقة — تُخفى من العرض العام حتى يتوفر دليل. */
export function isUnprovenSatisfactionStat(
  stat: Pick<SiteStat, "label" | "labelEn" | "id" | "value">,
): boolean {
  const id = (stat.id || "").toLowerCase();
  if (id.includes("satisf") || id.includes("رضا")) return true;
  const label = labelOf(stat);
  if (label.includes("رضا") || label.includes("satisf")) return true;
  const value = String(stat.value ?? "").trim();
  // نسب مئوية مرتبطة بالعملاء/الرضا بدون إثبات
  if (value.endsWith("%") && (label.includes("عميل") || label.includes("client") || label.includes("customer"))) {
    return true;
  }
  return false;
}

export function uniqueClients(portfolio: Array<Pick<PortfolioItem, "client">>): number {
  const names = new Set(
    portfolio
      .map((p) => (p.client || "").trim().toLowerCase())
      .filter(Boolean),
  );
  return names.size;
}

/**
 * يضبط أرقام المشاريع/العملاء من الأعمال المنشورة،
 * ويخفي إحصائيات الرضا غير الموثقة من العرض العام.
 */
export function alignStatsWithPortfolio(
  stats: WithId<SiteStat>[],
  portfolio: Array<Pick<PortfolioItem, "client">>,
): WithId<SiteStat>[] {
  const projects = portfolio.length;
  const clients = uniqueClients(portfolio);

  const withoutUnproven = stats.filter((stat) => !isUnprovenSatisfactionStat(stat));

  if (projects <= 0) {
    // لا نعرض عدّادات مشاريع/عملاء مضلّلة عند غياب أعمال منشورة
    return withoutUnproven.filter((stat) => !isProjectsStat(stat) && !isClientsStat(stat));
  }

  return withoutUnproven.map((stat) => {
    if (isProjectsStat(stat)) {
      return { ...stat, value: `${projects}+` };
    }
    if (isClientsStat(stat)) {
      return { ...stat, value: `${Math.max(clients, 0)}+` };
    }
    return stat;
  });
}
