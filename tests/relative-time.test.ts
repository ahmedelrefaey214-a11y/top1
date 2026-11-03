import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatRelativeTime } from "../src/lib/date-utils.ts";

const now = Date.parse("2026-11-03T12:00:00.000Z");

describe("formatRelativeTime", () => {
  it("formats Arabic buckets", () => {
    assert.equal(formatRelativeTime(new Date(now - 30_000).toISOString(), "ar", now), "منذ لحظات");
    assert.equal(formatRelativeTime(new Date(now - 5 * 60_000).toISOString(), "ar", now), "منذ 5 دقائق");
    assert.equal(formatRelativeTime(new Date(now - 2 * 60_000).toISOString(), "ar", now), "منذ دقيقتين");
    assert.equal(formatRelativeTime(new Date(now - 3 * 3600_000).toISOString(), "ar", now), "منذ 3 ساعات");
    assert.equal(formatRelativeTime(new Date(now - 2 * 86400_000).toISOString(), "ar", now), "منذ يومين");
    assert.equal(formatRelativeTime(new Date(now - 14 * 86400_000).toISOString(), "ar", now), "منذ أسبوعين");
    assert.equal(formatRelativeTime(new Date(now - 60 * 86400_000).toISOString(), "ar", now), "منذ شهرين");
    assert.equal(formatRelativeTime(new Date(now - 400 * 86400_000).toISOString(), "ar", now), "منذ سنة");
  });

  it("formats English buckets", () => {
    assert.equal(formatRelativeTime(new Date(now - 30_000).toISOString(), "en", now), "just now");
    assert.equal(formatRelativeTime(new Date(now - 5 * 60_000).toISOString(), "en", now), "5 minutes ago");
    assert.equal(formatRelativeTime(new Date(now - 1 * 3600_000).toISOString(), "en", now), "1 hour ago");
    assert.equal(formatRelativeTime(new Date(now - 3 * 86400_000).toISOString(), "en", now), "3 days ago");
    assert.equal(formatRelativeTime(new Date(now - 14 * 86400_000).toISOString(), "en", now), "2 weeks ago");
    assert.equal(formatRelativeTime(new Date(now - 90 * 86400_000).toISOString(), "en", now), "3 months ago");
    assert.equal(formatRelativeTime(new Date(now - 800 * 86400_000).toISOString(), "en", now), "2 years ago");
  });
});
