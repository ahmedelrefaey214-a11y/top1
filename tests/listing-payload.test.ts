import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { slimBlogPostForListing } from "@/lib/seo/static-page-loaders";
import type { BlogPost, WithId } from "@/types/cms";

const post: WithId<BlogPost> = {
  id: "p1",
  slug: "seo-services-dubai",
  title: "خدمات SEO بدبي",
  titleEn: "SEO Services in Dubai",
  excerpt: "مقتطف",
  excerptEn: "Excerpt",
  content: "<h2>نص المقال الكامل</h2>".repeat(500),
  contentEn: "<h2>Full English article</h2>".repeat(500),
  category: "SEO",
  tags: ["seo"],
  author: "Top1",
  readTime: 7,
  views: 0,
  trending: false,
  status: "published",
  metaTitle: "عنوان",
  metaDescription: "وصف",
  metaTitleEn: "Title",
  metaDescriptionEn: "Description",
  faqSchema: '{"@type":"FAQPage"}',
  imagePrompt: "brief",
  keywords: ["seo dubai"],
  createdAt: "2026-01-01",
  updatedAt: "2026-01-02",
  publishedAt: "2026-01-01",
};

describe("slimBlogPostForListing", () => {
  const slim = slimBlogPostForListing(post);

  it("drops Arabic and English article bodies and draft-only fields", () => {
    assert.equal(slim.content, "");
    assert.equal("contentEn" in slim, false);
    assert.equal("faqSchema" in slim, false);
    assert.equal("imagePrompt" in slim, false);
    assert.equal("keywords" in slim, false);
    assert.ok(JSON.stringify(slim).length < 1000);
  });

  it("keeps card and listing-schema fields in both languages", () => {
    assert.equal(slim.slug, post.slug);
    assert.equal(slim.title, post.title);
    assert.equal(slim.titleEn, post.titleEn);
    assert.equal(slim.excerpt, post.excerpt);
    assert.equal(slim.excerptEn, post.excerptEn);
    assert.equal(slim.metaTitleEn, post.metaTitleEn);
    assert.equal(slim.readTime, 7);
    assert.equal(slim.publishedAt, post.publishedAt);
  });

  it("does not mutate the source post", () => {
    assert.ok(post.content.length > 0);
    assert.ok(post.contentEn && post.contentEn.length > 0);
  });
});
