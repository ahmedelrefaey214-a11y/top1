import { splitBidiRuns } from "@/lib/bidi";

/** Render mixed Arabic copy with phones, emails, and Latin phrases isolated LTR. */
export function BidiText({ text, className }: { text: string; className?: string }) {
  const parts = splitBidiRuns(text);
  return (
    <span className={className}>
      {parts.map((part, index) =>
        part.ltr ? (
          <bdi key={`${index}-${part.text}`} dir="ltr">
            {part.text}
          </bdi>
        ) : (
          <span key={`${index}-${part.text}`}>{part.text}</span>
        ),
      )}
    </span>
  );
}
