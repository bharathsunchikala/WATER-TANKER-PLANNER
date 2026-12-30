import { useEffect, useState } from "react";
import type { Language } from "./api";
import { BuildingPage } from "./BuildingPage";
import { DemoPage } from "./DemoPage";
import { recall, remember } from "./storage";
import { languages, texts } from "./texts";

export function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = recall<string>("language", "en");
    return languages.some(({ code }) => code === saved) ? (saved as Language) : "en";
  });
  const t = texts[language];
  const buildingCode = location.pathname.match(/^\/building\/([^/]+)/)?.[1];

  useEffect(() => {
    document.documentElement.lang = language;
    remember("language", language);
  }, [language]);

  return (
    <>
      <header className="top">
        <a className="name" href="/">
          Water Tanker Planner
        </a>
        <nav className="languages" aria-label="Language">
          {languages.map(({ code, name }) => (
            <button key={code} lang={code} aria-pressed={code === language} onClick={() => setLanguage(code)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      {buildingCode ? <BuildingPage code={buildingCode} language={language} t={t} /> : <DemoPage language={language} t={t} />}
      <footer className="bottom">
        <p>{t.official}</p>
        {!buildingCode && <p>{t.privacy}</p>}
        <p>
          <a href="https://github.com/bharathsunchikala/WATER-TANKER-PLANNER">{t.code}</a>
        </p>
      </footer>
    </>
  );
}
