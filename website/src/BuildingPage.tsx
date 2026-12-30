import { useEffect, useState } from "react";
import { type Language, type Screen, showBuilding } from "./api";
import { Notice } from "./Notice";
import { Scene } from "./Scene";
import type { Texts } from "./texts";

const FIVE_MINUTES = 5 * 60 * 1000;

// The main screen for residents, opened with the private link
export function BuildingPage({ code, language, t }: { code: string; language: Language; t: Texts }) {
  const [screen, setScreen] = useState<Screen>();
  const [problem, setProblem] = useState<string>();

  async function refresh() {
    try {
      setScreen((await showBuilding(code, language)).screen);
      setProblem(undefined);
    } catch (error) {
      setProblem(String(error).includes("404") ? t.noBuilding : t.notLoaded);
    }
  }

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, FIVE_MINUTES);
    return () => clearInterval(timer);
  }, [code, language]);

  if (!screen) return <Notice text={problem ?? t.loading} action={problem && t.tryAgain} onAction={refresh} />;
  return (
    <main className="page">
      <Scene screen={screen} label={t.building} t={t} />
    </main>
  );
}
