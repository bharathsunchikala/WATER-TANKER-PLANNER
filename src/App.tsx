import "./styles.css";
import { lazy, Suspense, useEffect, useState } from "react";
import type { Language } from "./api";
import { BuildingPage } from "./BuildingPage";
import { DemoPage } from "./DemoPage";
import { recall, remember } from "./storage";
import { languages, type Texts, texts } from "./texts";

// These pages load only when someone opens them, so the first page stays small
const AccuracyPage = lazy(() => import("./AccuracyPage").then((page) => ({ default: page.AccuracyPage })));
const CommitteePage = lazy(() => import("./CommitteePage").then((page) => ({ default: page.CommitteePage })));
const TankersPage = lazy(() => import("./TankersPage").then((page) => ({ default: page.TankersPage })));

function Page({ path, language, t }: { path: string; language: Language; t: Texts }) {
  const code = path.match(/^\/building\/([^/]+)/)?.[1];
  if (code) return <BuildingPage code={code} language={language} t={t} />;
  if (path === "/accuracy") return <AccuracyPage language={language} t={t} />;
  if (path === "/tankers") return <TankersPage language={language} />;
  if (path === "/committee") return <CommitteePage language={language} t={t} />;
  if (path === "/demo/committee") return <CommitteePage language={language} t={t} preview />;
  return <DemoPage language={language} t={t} />;
}

export function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = recall<string>("language", "en");
    return languages.some(({ code }) => code === saved) ? (saved as Language) : "en";
  });
  const t = texts[language];
  const path = location.pathname.replace(/(.)\/$/, "$1");

  useEffect(() => {
    document.documentElement.lang = language;
    remember("language", language);
  }, [language]);

  return (
    <>
      <header className="top">
        <a className="name" href="/">
          <img src="/jalmitra.svg" width="30" height="30" alt="" />
          JalMitra AI · API
        </a>
        <nav className="languages" aria-label="Language">
          {languages.map(({ code, name }) => (
            <button key={code} lang={code} aria-pressed={code === language} onClick={() => setLanguage(code)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      <Suspense fallback={<main className="notice" />}>
        <Page path={path} language={language} t={t} />
      </Suspense>
      <footer className="bottom">
        <nav aria-label={t.morePages}>
          <a href="/accuracy">{t.accuracyLink}</a>
          <a href="/tankers">{t.tankersLink}</a>
          <a href="/committee">{t.committeeLink}</a>
        </nav>
        <p>{t.official}</p>
        {path === "/" && <p>{t.privacy}</p>}
      </footer>
    </>
  );
}
