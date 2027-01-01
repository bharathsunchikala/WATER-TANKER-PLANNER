import { useEffect, useRef, useState } from "react";
import { type Language, MissingError, type Screen, showBuilding } from "./api";
import { Notice } from "./Notice";
import { Scene } from "./Scene";
import type { Texts } from "./texts";

const MINUTE = 60 * 1000;

// The main screen for residents, opened with the private link
export function BuildingPage({ code, language, t }: { code: string; language: Language; t: Texts }) {
  const [screen, setScreen] = useState<Screen>();
  const [problem, setProblem] = useState<"missing" | "failed">();
  const updated = useRef(0);
  const number = useRef(0);

  async function refresh() {
    const mine = ++number.current;
    try {
      const shown = await showBuilding(code, language);
      if (mine !== number.current) return;
      updated.current = Date.now();
      setScreen(shown.screen);
      setProblem(undefined);
    } catch (error) {
      if (mine !== number.current) return;
      // An answer that can't be updated is soon wrong, so it goes away (SPEC.md, F11)
      if (Date.now() - updated.current > 30 * MINUTE || error instanceof MissingError) setScreen(undefined);
      setProblem(error instanceof MissingError ? "missing" : "failed");
    }
  }

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 5 * MINUTE);
    const whenVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", whenVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", whenVisible);
    };
  }, [code, language]);

  if (!screen) {
    const text = problem === "missing" ? t.noBuilding : problem ? t.notLoaded : t.loading;
    return <Notice text={text} action={problem && t.tryAgain} onAction={refresh} />;
  }
  return (
    <main className="page">
      <Scene screen={screen} label={t.building} warning={problem && t.oldScreen} t={t} />
    </main>
  );
}
