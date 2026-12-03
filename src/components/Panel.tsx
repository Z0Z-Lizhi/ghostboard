import type { ReactNode } from "react";

const RULE = "─".repeat(400);

/**
 * Terminal panel framed with box-drawing characters:
 *   ┌─[ TITLE ]──────────┐
 *   │ content            │
 *   └────────────────────┘
 * Top and bottom edges are text; the sides are CSS borders on the centre line of the corner cells.
 * Corners sit in fixed 1ch cells so they line up whatever width the fallback font draws them at.
 */
export default function Panel({
  title,
  level = 2,
  id,
  extra,
  tone = "green",
  className = "",
  children,
}: {
  title: ReactNode;
  level?: 1 | 2;
  id?: string;
  extra?: ReactNode;
  tone?: "green" | "amber";
  className?: string;
  children: ReactNode;
}) {
  const H = level === 1 ? "h1" : "h2";
  return (
    <section className={`panel ${tone === "amber" ? "panel-amber" : ""} ${className}`} aria-labelledby={id}>
      <div className="panel-edge">
        <span className="cell" aria-hidden>
          ┌
        </span>
        <span aria-hidden>─[</span>
        <H id={id} className="panel-title">
          {title}
        </H>
        <span aria-hidden>]</span>
        <span className="panel-fill" aria-hidden>
          {RULE}
        </span>
        {extra ? <span className="panel-extra">[{extra}]─</span> : null}
        <span className="cell" aria-hidden>
          ┐
        </span>
      </div>
      <div className="panel-body">{children}</div>
      <div className="panel-edge" aria-hidden>
        <span className="cell">└</span>
        <span className="panel-fill">{RULE}</span>
        <span className="cell">┘</span>
      </div>
    </section>
  );
}
