import { useEffect, useState } from "react";
import { type Demo, type Language, newDemo, type Reply, type Screen, sendMessage, showDemo, SpokenError } from "./api";
import { Notice } from "./Notice";
import { Scene } from "./Scene";
import { recall, remember } from "./storage";
import type { Texts } from "./texts";
import { type Message, TryBox } from "./TryBox";

type Saved = { demo: Demo; messages: Message[]; choices: string[] };

const nothingYet: Saved = { demo: newDemo, messages: [], choices: [] };

// The home page: the demo building, and a box to send messages as the watchman
export function DemoPage({ language, t }: { language: Language; t: Texts }) {
  const [saved, setSaved] = useState<Saved>(() => ({ ...nothingYet, ...recall("demo", nothingYet) }));
  const [screen, setScreen] = useState<Screen>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => remember("demo", saved), [saved]);

  async function refresh(demo: Demo) {
    try {
      const shown = await showDemo(demo, language);
      const isNew = shown.demo.started !== demo.started; // the old copy was too old, so the server made a new one
      setSaved((before) => (isNew ? { ...nothingYet, demo: shown.demo } : { ...before, demo: shown.demo }));
      setScreen(shown.screen);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  // Ask again when the language changes, and when the visitor comes back to this page later
  useEffect(() => {
    refresh(saved.demo);
    const whenVisible = () => document.visibilityState === "visible" && refresh(saved.demo);
    document.addEventListener("visibilitychange", whenVisible);
    return () => document.removeEventListener("visibilitychange", whenVisible);
  }, [language, saved.demo.started]);

  async function send(text: string) {
    const messages: Message[] = [...saved.messages, { from: "you", lines: [text] }];
    setSaved({ ...saved, messages });
    setBusy(true);
    try {
      const reply: Reply = await sendMessage(saved.demo, language, text);
      // The examples are buttons here, so the list of examples in the reply is not needed
      const lines = reply.understood ? reply.lines : reply.lines.slice(0, 1);
      setSaved({ demo: reply.demo, messages: [...messages, { from: "app", lines }], choices: reply.choices });
      setScreen(reply.screen);
    } catch (error) {
      const line = error instanceof SpokenError ? error.message : t.failed;
      setSaved({ ...saved, messages: [...messages, { from: "app", lines: [line] }] });
    }
    setBusy(false);
  }

  if (!screen) return <Notice text={failed ? t.notLoaded : t.loading} action={failed ? t.tryAgain : undefined} onAction={() => refresh(saved.demo)} />;

  return (
    <main className="page with-box">
      <Scene screen={screen} label={t.demo} t={t}>
        <TryBox
          language={language}
          t={t}
          messages={saved.messages}
          choices={saved.choices}
          busy={busy}
          onSend={send}
          onStartAgain={() => refresh(newDemo)}
        />
      </Scene>
      <section className="how">
        <h2>{t.howTitle}</h2>
        <ol>
          {t.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
