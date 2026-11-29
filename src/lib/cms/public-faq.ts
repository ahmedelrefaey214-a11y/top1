import type { FaqItem, WithId } from "@/types/cms";
import { dedupeFaqDocs, faqDedupeKey } from "@/lib/cms/faq-utils";

/** Replaces repeated “website timeline” FAQs with AI-visibility (ChatGPT / Gemini). */
export const AI_VISIBILITY_FAQ: WithId<FaqItem> = {
  id: "faq-ai-visibility",
  question: "هل تساعدون في الظهور داخل إجابات ChatGPT وGemini؟",
  answer:
    "نعم. نبني الموقع بمحتوى واضح يجيب أسئلة العملاء، وبنية صفحات سليمة، وبيانات منظمة (Schema) حيث يلزم. هذا يقوّي ظهورك في البحث التقليدي ويزيد فرص ذكر علامتك كمصدر موثوق في أدوات الذكاء الاصطناعي التي تعتمد على الويب.",
  questionEn: "Do you help brands show up in ChatGPT and Gemini answers?",
  answerEn:
    "Yes. We build clear pages that answer real customer questions, with sound structure and schema where needed. That strengthens classic search visibility and improves the chance AI tools cite your brand as a trusted web source.",
  order: 1,
  status: "published",
  createdAt: "",
  updatedAt: "",
};

export function sanitizePublicFaqs(items: WithId<FaqItem>[]): WithId<FaqItem>[] {
  const deduped = dedupeFaqDocs(items);
  const withoutDuration = deduped.filter(
    (item) => faqDedupeKey(item.question || "") !== "duration:website",
  );
  const withoutAiClone = withoutDuration.filter((item) => {
    const q = `${item.question || ""} ${item.questionEn || ""}`.toLowerCase();
    return !(q.includes("chatgpt") || q.includes("gemini"));
  });

  const rest = withoutAiClone.map((item, index) => ({
    ...item,
    order: index + 2,
  }));

  return [AI_VISIBILITY_FAQ, ...rest];
}
