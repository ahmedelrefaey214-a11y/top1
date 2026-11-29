import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizePublicFaqs } from "../src/lib/cms/public-faq.ts";

describe("sanitizePublicFaqs", () => {
  it("replaces duration FAQs with ChatGPT/Gemini visibility FAQ", () => {
    const items = sanitizePublicFaqs([
      {
        id: "a",
        question: "ما هي مدة تنفيذ الموقع الإلكتروني؟",
        answer: "old",
        order: 1,
        status: "published",
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "b",
        question: "هل تخدمون السعودية والإمارات فقط؟",
        answer: "markets",
        order: 2,
        status: "published",
        createdAt: "",
        updatedAt: "",
      },
    ]);

    assert.equal(items[0]?.id, "faq-ai-visibility");
    assert.match(items[0]?.question || "", /ChatGPT/);
    assert.equal(
      items.some((item) => (item.question || "").includes("مدة")),
      false,
    );
    assert.equal(items.some((item) => item.id === "b"), true);
  });
});
