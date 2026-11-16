import type { FaqItem, WithId } from "@/types/cms";

/** تطبيع سؤال FAQ للمقارنة */
export function normalizeFaqQuestion(question: string): string {
  return question
    .normalize("NFKC")
    .replace(/[؟?!.،,؛;:：]/gu, "")
    .replace(/\s+/gu, " ")
    .trim()
    .toLowerCase();
}

/**
 * مفتاح تجميع للتكرار القريب — أسئلة مدة تنفيذ الموقع/المتجر تُعامل كسؤال واحد.
 */
export function faqDedupeKey(question: string): string {
  const n = normalizeFaqQuestion(question);
  const aboutSite =
    n.includes("موقع") ||
    n.includes("متجر") ||
    n.includes("website") ||
    n.includes("store");
  const aboutDuration =
    n.includes("مدة") ||
    n.includes("يستغرق") ||
    n.includes("كم يوم") ||
    n.includes("how long") ||
    n.includes("timeline") ||
    n.includes("duration");
  if (aboutSite && aboutDuration) return "duration:website";
  return n;
}

/** يبقي أول ظهور لكل سؤال (أو مجموعة متشابهة) حسب ترتيب القائمة */
export function dedupeFaqs<T extends Pick<FaqItem, "question">>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key = faqDedupeKey(item.question || "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function dedupeFaqDocs(items: WithId<FaqItem>[]): WithId<FaqItem>[] {
  return dedupeFaqs(items);
}
