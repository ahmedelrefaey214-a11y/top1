import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildBlogPostHead,
  buildPortfolioItemHead,
  buildServiceHead,
  pickLocaleMeta,
  titleFromSlug,
  webPageSchema,
} from "@/lib/seo";
import { buildAuthorHead } from "@/lib/seo/authority-head";
import type { Author, BlogPost, PortfolioItem, Service } from "@/types/cms";

const ARABIC = /[\u0600-\u06FF]/;

type Head = {
  meta: Array<Record<string, string>>;
  links: Array<Record<string, string>>;
  scripts: Array<{ type: string; children: string }>;
};

function titleOf(head: Head) {
  return head.meta.find((m) => "title" in m)?.title ?? "";
}
function descriptionOf(head: Head) {
  return head.meta.find((m) => m.name === "description")?.content ?? "";
}
function schemas(head: Head) {
  return head.scripts.map((s) => JSON.parse(s.children) as Record<string, unknown>);
}
function schemaOf(head: Head, type: string) {
  return schemas(head).find((s) => s["@type"] === type);
}

const timestamps = { createdAt: "2026-01-01", updatedAt: "2026-01-02", publishedAt: "2026-01-01" };

/** Post with Arabic-only metadata — the English page must not reuse it. */
const arabicOnlyPost: BlogPost = {
  id: "seo-technical-audit-test",
  slug: "seo-technical-audit-test",
  title: "تحسين محركات البحث بالشارقة",
  excerpt: "مقتطف عربي",
  content: "<p>محتوى</p>",
  category: "SEO",
  tags: [],
  author: "Top1",
  readTime: 5,
  views: 0,
  trending: false,
  status: "published",
  metaTitle: "تحسين محركات البحث بالشارقة | خدمات SEO",
  metaDescription: "وصف عربي للمقال",
  ...timestamps,
};

const bilingualPost: BlogPost = {
  ...arabicOnlyPost,
  id: "bilingual-test",
  slug: "bilingual-test",
  titleEn: "SEO in Sharjah",
  excerptEn: "English excerpt",
  contentEn: "<p>English</p>",
  metaTitleEn: "SEO Services in Sharjah | Top1Markting",
  metaDescriptionEn: "English description for the article.",
};

describe("pickLocaleMeta", () => {
  it("skips Arabic-script candidates for English", () => {
    assert.equal(pickLocaleMeta("en", "عنوان", "", undefined, "English"), "English");
  });
  it("keeps the first non-empty candidate for Arabic", () => {
    assert.equal(pickLocaleMeta("ar", "", "عنوان", "English"), "عنوان");
  });
  it("returns an empty string when nothing qualifies", () => {
    assert.equal(pickLocaleMeta("en", "عربي فقط"), "");
  });
  it("builds a label from the existing slug", () => {
    assert.equal(titleFromSlug("seo-services-dubai"), "SEO Services Dubai");
  });
});

describe("blog post head", () => {
  it("uses English metadata on English pages when available", () => {
    const head = buildBlogPostHead(bilingualPost, bilingualPost.slug, "en") as Head;
    assert.equal(titleOf(head), "SEO Services in Sharjah | Top1Markting");
    assert.equal(descriptionOf(head), "English description for the article.");
    const article = schemaOf(head, "BlogPosting")!;
    assert.equal(article.inLanguage, "en");
    assert.equal(article.headline, "SEO in Sharjah");
    assert.equal(article.description, "English description for the article.");
  });

  it("never falls back to Arabic metadata on English pages", () => {
    const head = buildBlogPostHead(arabicOnlyPost, arabicOnlyPost.slug, "en") as Head;
    const allText = [titleOf(head), descriptionOf(head)].join(" ");
    assert.doesNotMatch(allText, ARABIC);
    assert.equal(titleOf(head), "SEO Technical Audit Test");
    const article = schemaOf(head, "BlogPosting")!;
    assert.doesNotMatch(String(article.headline), ARABIC);
    assert.doesNotMatch(String(article.description), ARABIC);
  });

  it("keeps Arabic metadata on Arabic pages", () => {
    const head = buildBlogPostHead(bilingualPost, bilingualPost.slug, "ar") as Head;
    assert.equal(titleOf(head), arabicOnlyPost.metaTitle);
    assert.equal(descriptionOf(head), arabicOnlyPost.metaDescription);
    assert.equal(schemaOf(head, "BlogPosting")!.inLanguage, "ar-SA");
  });

  it("preserves canonical and reciprocal hreflang", () => {
    const en = buildBlogPostHead(bilingualPost, bilingualPost.slug, "en") as Head;
    const canonical = en.links.find((l) => l.rel === "canonical")!.href;
    assert.match(canonical, /\/en\/blog\/bilingual-test$/);
    const langs = en.links.filter((l) => l.rel === "alternate").map((l) => `${l.hrefLang}=${l.href}`);
    assert.ok(langs.some((l) => /^ar=.*\/ar\/blog\/bilingual-test$/.test(l)));
    assert.ok(langs.some((l) => /^en=.*\/en\/blog\/bilingual-test$/.test(l)));
    assert.ok(langs.some((l) => /^x-default=.*\/ar\/blog\/bilingual-test$/.test(l)));
  });
});

describe("service, portfolio and author heads", () => {
  const service: Service = {
    id: "svc",
    slug: "seo",
    title: "تحسين محركات البحث",
    shortDescription: "وصف قصير",
    description: "<p>وصف</p>",
    icon: "x",
    features: [],
    order: 1,
    status: "published",
    metaTitle: "خدمات تحسين محركات البحث (SEO)",
    metaDescription: "وصف الخدمة",
    ...timestamps,
  };

  it("service: English page gets English-only title, description and schema", () => {
    const head = buildServiceHead(service, "seo", undefined, "en") as Head;
    assert.doesNotMatch(titleOf(head), ARABIC);
    assert.doesNotMatch(descriptionOf(head), ARABIC);
    assert.doesNotMatch(String(schemaOf(head, "Service")!.name), ARABIC);
    assert.equal(schemaOf(head, "WebPage")!.inLanguage, "en");
  });

  it("service: English fields win when present; Arabic page unchanged", () => {
    const withEn = { ...service, metaTitleEn: "SEO Services", metaTitle: "SEO Services" };
    assert.equal(titleOf(buildServiceHead(withEn, "seo", undefined, "en") as Head), "SEO Services");
    const ar = buildServiceHead(service, "seo", undefined, "ar") as Head;
    assert.equal(titleOf(ar), service.metaTitle);
    assert.equal(schemaOf(ar, "WebPage")!.inLanguage, "ar-SA");
  });

  it("portfolio: English page never shows Arabic metadata", () => {
    const item: PortfolioItem = {
      id: "vee",
      slug: "vee",
      title: "VEE\nمتجر أزياء",
      category: "متجر",
      description: "وصف",
      imageUrl: "",
      tags: [],
      order: 1,
      status: "published",
      metaTitle: "VEE | متجر أزياء نسائية",
      metaDescription: "وصف المشروع",
      ...timestamps,
    };
    const head = buildPortfolioItemHead(item, "vee", "en") as Head;
    assert.doesNotMatch(titleOf(head), ARABIC);
    assert.doesNotMatch(descriptionOf(head), ARABIC);
    assert.doesNotMatch(String(schemaOf(head, "CreativeWork")!.name), ARABIC);
  });

  it("author: English page never shows Arabic metadata", () => {
    const author = {
      id: "a1",
      slug: "ahmed-refaei",
      name: "أحمد الرفاعي",
      role: "مؤسس",
      bio: "نبذة",
      metaTitle: "أحمد الرفاعي | مؤسس Top1Markting",
      metaDescription: "نبذة عربية",
      ...timestamps,
    } as unknown as Author;
    const head = buildAuthorHead(author, "en") as Head;
    assert.equal(titleOf(head), "Ahmed Refaei | Top1Markting");
    assert.doesNotMatch(descriptionOf(head), ARABIC);
  });
});

describe("webPageSchema inLanguage", () => {
  it("follows the page locale", () => {
    assert.equal(webPageSchema({ title: "t", description: "d", url: "u", locale: "en" }).inLanguage, "en");
    assert.equal(webPageSchema({ title: "t", description: "d", url: "u", locale: "ar" }).inLanguage, "ar-SA");
  });
});
