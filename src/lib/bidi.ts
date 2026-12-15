const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?:\+|00)?\d[\d\s().-]{6,}\d/g;
const LATIN_RE = /[A-Za-z][A-Za-z0-9+./:_-]*/g;

export type BidiPart = { text: string; ltr: boolean };

function collectMatches(text: string): Array<{ start: number; end: number }> {
  const hits: Array<{ start: number; end: number }> = [];
  for (const re of [EMAIL_RE, PHONE_RE, LATIN_RE]) {
    re.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(text))) {
      hits.push({ start: match.index, end: match.index + match[0].length });
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: Array<{ start: number; end: number }> = [];
  for (const hit of hits) {
    const last = merged[merged.length - 1];
    if (last && hit.start <= last.end) {
      last.end = Math.max(last.end, hit.end);
      continue;
    }
    merged.push({ ...hit });
  }
  return merged;
}

/** Split mixed RTL copy into Arabic runs and LTR phones, emails, and Latin phrases. */
export function splitBidiRuns(text: string): BidiPart[] {
  if (!text) return [];
  const matches = collectMatches(text);
  if (matches.length === 0) return [{ text, ltr: false }];
  const parts: BidiPart[] = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.start > cursor) parts.push({ text: text.slice(cursor, match.start), ltr: false });
    parts.push({ text: text.slice(match.start, match.end), ltr: true });
    cursor = match.end;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), ltr: false });
  return parts;
}

/** Wrap LTR runs in `<bdi dir="ltr">` inside an HTML fragment's text nodes. */
export function isolateBidiInHtml(html: string): string {
  if (!html) return html;
  return html.replace(/(<[^>]+>)|([^<]+)/g, (full, tag: string | undefined, text: string | undefined) => {
    if (tag || text == null) return full;
    return splitBidiRuns(text)
      .map((part) => (part.ltr ? `<bdi dir="ltr">${part.text}</bdi>` : part.text))
      .join("");
  });
}
