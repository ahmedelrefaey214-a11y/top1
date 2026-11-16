import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dedupeFaqs, faqDedupeKey } from "../src/lib/cms/faq-utils.ts";

describe("faq dedupe", () => {
  it("collapses near-duplicate website duration questions", () => {
    assert.equal(
      faqDedupeKey("ما هي مدة تنفيذ الموقع الإلكتروني؟"),
      faqDedupeKey("كم يستغرق تصميم موقع أو متجر إلكتروني؟"),
    );

    const items = dedupeFaqs([
      { question: "ما هي مدة تنفيذ الموقع الإلكتروني؟", answer: "a" },
      { question: "كم يستغرق تصميم موقع أو متجر إلكتروني؟", answer: "b" },
      { question: "كيف يتم التسعير؟ وهل فيه عرض ثابت؟", answer: "c" },
      { question: "هل يمكن تعديل الموقع بعد التسليم؟", answer: "d" },
    ]);

    assert.equal(items.length, 3);
    assert.equal(items[0]?.question, "ما هي مدة تنفيذ الموقع الإلكتروني؟");
    assert.equal(items[1]?.question, "كيف يتم التسعير؟ وهل فيه عرض ثابت؟");
    assert.equal(items[2]?.question, "هل يمكن تعديل الموقع بعد التسليم؟");
    assert.equal(
      items.some((item) => item.question.includes("كم يستغرق تصميم موقع")),
      false,
    );
  });

  it("keeps distinct non-duration questions", () => {
    const items = dedupeFaqs([
      { question: "هل تخدمون السعودية والإمارات فقط؟", answer: "1" },
      { question: "هل يشمل العمل تحسين محركات البحث SEO؟", answer: "2" },
      { question: "هل توفرون الاستضافة والنطاق؟", answer: "3" },
    ]);
    assert.equal(items.length, 3);
  });

  it("keeps the first duration question and drops later duplicates", () => {
    const items = dedupeFaqs([
      { question: "كم يستغرق تصميم موقع أو متجر إلكتروني؟", answer: "first" },
      { question: "ما هي مدة تنفيذ الموقع الإلكتروني؟", answer: "second" },
    ]);
    assert.equal(items.length, 1);
    assert.equal(items[0]?.answer, "first");
  });
});
