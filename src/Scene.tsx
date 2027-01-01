import { type ReactNode, useEffect, useRef } from "react";
import type { Screen } from "./api";
import { SumpDrawing } from "./SumpDrawing";
import type { Texts } from "./texts";

const ACT_NOW = ["book_now", "finished"];

type Props = { screen: Screen; label: string; warning?: string; t: Texts; children?: ReactNode };

// The question, the answer, and the sump below the ground. The chat box goes between the drawing and the details.
export function Scene({ screen, label, warning, t, children }: Props) {
  const answer = useRef<HTMLDivElement>(null);
  const water = screen.sump.feet;

  // When the water changes, the visitor must see it
  useEffect(() => {
    if (answer.current && answer.current.getBoundingClientRect().top < 0) answer.current.scrollIntoView();
  }, [water, screen.code]);

  return (
    <>
      <div className="above">
        <h1>{t.question}</h1>
        <div ref={answer}>
          <p className={ACT_NOW.includes(screen.code) ? "answer act-now" : "answer"} aria-live="polite">
            {screen.text.replace(/ (AM|PM)/g, "\u00a0$1")}
          </p>
          <p className="label">{label}</p>
          {warning && (
            <p className="warning" role="status">
              {warning}
            </p>
          )}
        </div>
      </div>
      <div className="earth">
        <SumpDrawing sump={screen.sump} t={t} />
      </div>
      {children}
      <ul className="details">
        {screen.details.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </>
  );
}
