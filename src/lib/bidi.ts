const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?:\+|00)?[\d٠-٩][\d٠-٩\s().-]{6,}[\d٠-٩]/g;
const LATIN_RE = /[A-Za-z][A-Za-z0-9+./:_-]*/g;
const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Phone numbers used in Arabic copy, including Arabic-Indic digits. */
export const PHONE_IN_TEXT_RE = /(?:\+|00)?[\d٠-٩][\d٠-٩\s().-]{6,}[\d٠-٩]/g;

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
  let bdiDepth = 0;
  return html.replace(/(<[^>]+>)|([^<]+)/g, (full, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      if (/^<bdi\b/i.test(tag)) bdiDepth += 1;
      else if (/^<\/bdi>/i.test(tag)) bdiDepth = Math.max(0, bdiDepth - 1);
      return tag;
    }
    if (text == null || bdiDepth > 0) return full;
    return splitBidiRuns(text)
      .map((part) => (part.ltr ? `<bdi dir="ltr">${part.text}</bdi>` : part.text))
      .join("");
  });
}

/** Phones that sit in Arabic text and are not already inside `<bdi dir="ltr">`. */
export function unwrappedPhonesInHtml(html: string): string[] {
  if (!html || !ARABIC_SCRIPT.test(html)) return [];
  const withoutBdi = html.replace(/<bdi\b[^>]*>[\s\S]*?<\/bdi>/gi, " ");
  const text = withoutBdi.replace(/<[^>]+>/g, " ");
  if (!ARABIC_SCRIPT.test(text)) return [];
  return [...text.matchAll(PHONE_IN_TEXT_RE)].map((match) => match[0].trim());
}

/** Phones in a plain Arabic string that `splitBidiRuns` would leave outside an LTR run. */
export function unwrappedPhonesInText(text: string): string[] {
  if (!text || !ARABIC_SCRIPT.test(text)) return [];
  const html = splitBidiRuns(text)
    .map((part) => (part.ltr ? `<bdi dir="ltr">${part.text}</bdi>` : part.text))
    .join("");
  return unwrappedPhonesInHtml(`<p>${html}</p>`);
}
