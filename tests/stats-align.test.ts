import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { alignStatsWithPortfolio } from "../src/lib/cms/stats-utils.ts";
import type { SiteStat, WithId } from "../src/types/cms.ts";

function stat(
  partial: Partial<WithId<SiteStat>> & Pick<SiteStat, "id" | "value" | "label">,
): WithId<SiteStat> {
  return {
    icon: "FolderCheck",
    order: 1,
    status: "published",
    createdAt: "",
    updatedAt: "",
    ...partial,
  };
}

const baseStats = [
  stat({ id: "stat-1783385561939", value: "25+", label: "مشروع تم إنجازه", order: 1 }),
  stat({ id: "stat-1783385594642", value: "15+", label: "عميل", order: 2 }),
  stat({ id: "stat-1783385646202", value: "99%", label: "رضا العملاء", order: 3 }),
  stat({ id: "stat-1783385881769", value: "24/7", label: "دعم فني واستجابة سريعة", order: 4 }),
];

describe("alignStatsWithPortfolio", () => {
  it("uses published project count and unique clients (10 projects / 9 unique)", () => {
    const portfolio = [
      { client: "الكابتن عبد الله الحربي" },
      { client: "الأستاذ محمود رضا" },
      { client: "الكابتن عبد الله الحربي" }, // مكرر
      { client: "الأستاذة سلمى علاء" },
      { client: "الأستاذة دعاء محمد" },
      { client: "دكتور أشرف الغندور" },
      { client: "الأستاذ رضا محمد" },
      { client: "الأستاذ فهد الشمري" },
      { client: "الأستاذ محمود نجيب" },
      { client: "المهندس محروس الصياد" },
    ];
    assert.equal(portfolio.length, 10);

    const aligned = alignStatsWithPortfolio(baseStats, portfolio);
    const values = Object.fromEntries(aligned.map((s) => [s.label.trim(), s.value]));

    assert.equal(values["مشروع تم إنجازه"], "10+");
    assert.equal(values["عميل"], "9+");
    assert.equal(values["دعم فني واستجابة سريعة"], "24/7");
    assert.equal(aligned.some((s) => s.value === "99%" || s.label.includes("رضا")), false);
    assert.equal(aligned.length, 3);
  });

  it("dedupes repeated client names when counting clients", () => {
    const aligned = alignStatsWithPortfolio(baseStats, [
      { client: "كابتن عبد الله" },
      { client: "كابتن عبد الله" },
      { client: "كابتن عبد الله" },
      { client: "الأستاذ محمود" },
    ]);
    assert.equal(aligned.find((s) => s.label.includes("مشروع"))?.value, "4+");
    assert.equal(aligned.find((s) => s.label.trim() === "عميل")?.value, "2+");
  });

  it("hides unproven satisfaction stats", () => {
    const aligned = alignStatsWithPortfolio(baseStats, [{ client: "A" }, { client: "B" }]);
    assert.equal(
      aligned.some((s) => /رضا|satisf/i.test(`${s.label} ${s.labelEn ?? ""} ${s.id}`)),
      false,
    );
    assert.equal(aligned.some((s) => String(s.value).includes("%")), false);
  });

  it("removes project/client counters when there are no published projects", () => {
    const aligned = alignStatsWithPortfolio(baseStats, []);
    assert.equal(aligned.some((s) => s.label.includes("مشروع")), false);
    assert.equal(aligned.some((s) => s.label.trim() === "عميل"), false);
    assert.equal(aligned.some((s) => s.label.includes("رضا")), false);
    assert.deepEqual(
      aligned.map((s) => s.value),
      ["24/7"],
    );
  });

  it("does not keep stale hardcoded 25+/15+ when portfolio exists", () => {
    const aligned = alignStatsWithPortfolio(baseStats, [
      { client: "one" },
      { client: "two" },
      { client: "three" },
    ]);
    assert.equal(aligned.some((s) => s.value === "25+" || s.value === "15+"), false);
    assert.equal(aligned.find((s) => s.label.includes("مشروع"))?.value, "3+");
    assert.equal(aligned.find((s) => s.label.trim() === "عميل")?.value, "3+");
  });
});
