import type { CSSProperties } from "react";
/**
 * A heading whose characters rise in one after another. CJK characters animate individually;
 * Latin words stay unbroken (letters animate inside a no-wrap word). Screen readers get the
 * plain text through aria-label.
 */
export function SplitTitle({ text }: { text: string }) {
  let index = 0;
  const glyph = (char: string) => <span key={index} className="split-char" style={{ "--i": index++ } as CSSProperties}>{char}</span>;
  return <span className="split-title" aria-hidden="true">{text.split(/(\s+)/).map((token, n) => {
    if (!token) return null;
    if (/^\s+$/.test(token)) return " ";
    if (/[　-鿿＀-￯]/.test(token)) return Array.from(token).map(glyph);
    return <span key={`w${n}`} className="split-word">{Array.from(token).map(glyph)}</span>;
  })}</span>;
}
