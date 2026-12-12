import { Fragment, type ReactNode } from "react";

// Below 640px a hyphenated word ("AI-generated", "e-commerce") is not split at its hyphen, and a
// trailing " →" stays with the word before it. The text is unchanged. From 640px up the spans generate
// no box (display: contents).
export function keepWords(text: string): ReactNode {
  return text.split(/(\S+-\S+(?: →)?|\S+ →)/u).map((part, i) => (i % 2
    ? <span key={i} className="max-sm:whitespace-nowrap sm:contents">{part}</span>
    : <Fragment key={i}>{part}</Fragment>));
}
