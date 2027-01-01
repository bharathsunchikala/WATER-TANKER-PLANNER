import { type FormEvent, useEffect, useRef, useState } from "react";
import type { Language } from "./api";
import { examples, type Texts } from "./texts";

export type Message = { from: "you" | "app"; lines: string[] };

type Props = {
  language: Language;
  t: Texts;
  messages: Message[];
  choices: string[];
  busy: boolean;
  onSend: (text: string) => void;
  onStartAgain: () => void;
};

// The chat box. Every message can also be sent with a button (SPEC.md, T3).
export function TryBox({ language, t, messages, choices, busy, onSend, onStartAgain }: Props) {
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const usedButton = useRef(false);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, choices]);

  // The buttons change after each message. Keep the place of people who use a keyboard or a screen reader.
  useEffect(() => {
    if (busy || !usedButton.current) return;
    usedButton.current = false;
    buttons.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [busy]);

  function press(message: string) {
    usedButton.current = true;
    onSend(message);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim() || busy) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <section className="box" aria-labelledby="try-title">
      <div className="box-top">
        <h2 id="try-title">{t.tryTitle}</h2>
        {messages.length > 0 && <button onClick={onStartAgain}>{t.startAgain}</button>}
      </div>

      <div className="log" role="log" ref={log}>
        {messages.length === 0 && <p className="intro">{t.tryIntro}</p>}
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.from}`}>
            <span className="who">{message.from === "you" ? t.you : t.app}: </span>
            {message.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        ))}
      </div>

      <div ref={buttons}>
        {choices.length > 0 ? (
          <div className="choices">
            {choices.map((choice) => (
              <button key={choice} disabled={busy} onClick={() => press(choice)}>
                {choice}
              </button>
            ))}
          </div>
        ) : (
          <ul className="examples">
            {examples[language].map(({ message, meaning }) => (
              <li key={message}>
                <button disabled={busy} onClick={() => press(message)}>
                  {message}
                  {meaning && <span>{meaning}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={submit}>
        <input value={text} onChange={(event) => setText(event.target.value)} maxLength={200} aria-label={t.yourMessage} placeholder={t.yourMessage} />
        <button disabled={busy || !text.trim()}>{t.send}</button>
      </form>
    </section>
  );
}
