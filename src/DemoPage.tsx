import { useEffect, useRef, useState } from "react";
import { type Demo, type Language, newDemo, RefusedError, type Screen, sendMessage, showDemo, SpokenError } from "./api";
import { Notice } from "./Notice";
import { Scene } from "./Scene";
import { Scenarios } from "./Scenarios";
import { recall, remember } from "./storage";
import type { Texts } from "./texts";
import { type Message, TryBox } from "./TryBox";

type Saved = { demo: Demo; messages: Message[]; choices: string[] };

const nothingYet: Saved = { demo: newDemo, messages: [], choices: [] };
const readSaved = (): Saved => ({ ...nothingYet, ...recall("demo", nothingYet) });

// The home page: the demo building, and a box to send messages as the watchman
export function DemoPage({ language, t }: { language: Language; t: Texts }) {
  const [saved, setSaved] = useState(readSaved);
  const [screen, setScreen] = useState<Screen>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  // Answers can arrive late or in another order. These always hold the newest state.
  const newest = useRef(saved);
  const newestLanguage = useRef(language);
  const screenNumber = useRef(0); // only the answer to the last question may change the screen
  const startNumber = useRef(0); // "Start again" makes the answers to older messages worthless
  newestLanguage.current = language;

  function save(next: Saved) {
    newest.current = next;
    setSaved(next);
    remember("demo", next);
  }

  // Ask for the drawing again. This never changes the visitor's copy, unless the server had to start a new one.
  async function refresh() {
    const number = ++screenNumber.current;
    const { demo } = newest.current;
    try {
      const shown = await showDemo(demo, newestLanguage.current);
      if (number !== screenNumber.current) return;
      if (shown.demo.started !== demo.started) save({ ...nothingYet, demo: shown.demo });
      setScreen(shown.screen);
      setFailed(false);
    } catch (error) {
      if (number !== screenNumber.current) return;
      if (error instanceof RefusedError && demo.started) startAgain();
      else setFailed(true);
    }
  }

  function startAgain() {
    startNumber.current++;
    setBusy(false);
    save(nothingYet);
    refresh();
  }

  async function send(text: string) {
    const start = startNumber.current;
    const usedLanguage = newestLanguage.current;
    const before = newest.current;
    const messages: Message[] = [...before.messages, { from: "you", lines: [text] }];
    save({ ...before, messages });
    setBusy(true);
    try {
      const reply = await sendMessage(before.demo, usedLanguage, text);
      if (start !== startNumber.current) return;
      screenNumber.current++;
      // Without choices, the examples are buttons below the chat, so the reply does not need to list them
      const lines = reply.understood || reply.choices.length > 0 ? reply.lines : reply.lines.slice(0, 1);
      const isNew = before.demo.started !== null && reply.demo.started !== before.demo.started;
      const answer: Message = { from: "app", lines: isNew ? [t.startedAgain] : lines };
      const demo = isNew ? { ...reply.demo, waiting: null } : reply.demo;
      save({ demo, messages: isNew ? [answer] : [...messages, answer], choices: isNew ? [] : reply.choices });
      setScreen(reply.screen);
      setFailed(false);
    } catch (error) {
      if (start !== startNumber.current) return;
      const line = error instanceof SpokenError ? error.message : t.failed;
      save({ ...before, messages: [...messages, { from: "app", lines: [line] }] });
    }
    setBusy(false);
    if (usedLanguage !== newestLanguage.current) refresh();
  }

  // Ask again when the language changes, when the visitor comes back later, and when another tab changed the copy
  useEffect(() => {
    refresh();
    const whenVisible = () => document.visibilityState === "visible" && refresh();
    const whenOtherTab = (event: StorageEvent) => {
      if (event.key !== "demo") return;
      newest.current = readSaved();
      setSaved(newest.current);
      refresh();
    };
    document.addEventListener("visibilitychange", whenVisible);
    window.addEventListener("storage", whenOtherTab);
    return () => {
      document.removeEventListener("visibilitychange", whenVisible);
      window.removeEventListener("storage", whenOtherTab);
    };
  }, [language]);

  if (!screen) return <Notice text={failed ? t.notLoaded : t.loading} action={failed ? t.tryAgain : undefined} onAction={refresh} />;

  return (
    <main className="page with-box">
      <Scene screen={screen} label={t.demo} warning={failed ? t.oldScreen : undefined} t={t}>
        <TryBox language={language} t={t} messages={saved.messages} choices={saved.choices} busy={busy} onSend={send} onStartAgain={startAgain} />
      </Scene>
      {!!screen.scenarios?.length && (
        <Scenarios key={saved.demo.started} cases={screen.scenarios} language={language} />
      )}
      <section className="how">
        <h2>{t.howTitle}</h2>
        <ol>
          {t.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <a href="/demo/committee">{t.previewLink} →</a>
      </section>
    </main>
  );
}
