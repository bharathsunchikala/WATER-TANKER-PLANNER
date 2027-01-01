import { useState } from "react";
import type { Language, Scenario } from "./api";
import { number } from "./format";

const copy = {
  en: {
    title: "What if the tanker takes longer?",
    intro: "Try different conditions at the current water level. This leaves your demo unchanged.",
    use: "Daily use", delivery: "Delivery time", usual: "Usual", hours: "h", litres: "L",
    result: "Scenario forecast", wait: "Time to book", buffer: "Safety margin",
    short: "Shortfall", reset: "Reset", total: "Water left at this rate",
  },
  te: {
    title: "ట్యాంకర్ రావడానికి ఎక్కువ సమయం పడితే?",
    intro: "ప్రస్తుత నీటి మట్టంతో వేర్వేరు పరిస్థితులను చూడండి. మీ డెమో మారదు.",
    use: "రోజువారీ వినియోగం", delivery: "డెలివరీ సమయం", usual: "సాధారణం", hours: "గం.", litres: "లీ.",
    result: "ఈ పరిస్థితిలో అంచనా", wait: "బుక్ చేయడానికి సమయం", buffer: "అదనపు సమయం",
    short: "సమయం తక్కువ", reset: "మళ్లీ మొదలుపెట్టండి", total: "ఈ వాడకంతో నీళ్లు ఉండే సమయం",
  },
  hi: {
    title: "अगर टैंकर देर से आए तो?",
    intro: "पानी के मौजूदा स्तर पर अलग-अलग स्थितियाँ आज़माएँ। आपका डेमो नहीं बदलेगा।",
    use: "रोज़ की खपत", delivery: "डिलीवरी का समय", usual: "सामान्य", hours: "घं.", litres: "ली.",
    result: "इस स्थिति में अनुमान", wait: "बुक करने का समय", buffer: "अतिरिक्त समय",
    short: "समय की कमी", reset: "रीसेट", total: "इस दर पर बचा पानी",
  },
};

export function Scenarios({ cases, language }: { cases: Scenario[]; language: Language }) {
  const t = copy[language];
  const [use, setUse] = useState(100);
  const [delay, setDelay] = useState(0);
  const current = cases.find(c => c.use_percent === use && c.extra_hours === delay)!;
  const spare = current.hours_left - current.delivery - current.buffer;
  const hours = (value: number) => `${Number(value.toFixed(1))} ${t.hours}`;
  const parts = [
    { name: t.wait, value: Math.max(0, spare) },
    { name: t.delivery, value: current.delivery },
    { name: t.buffer, value: current.buffer },
  ];

  return (
    <section className="scenario" aria-labelledby="scenario-title">
      <div>
        <h2 id="scenario-title">{t.title}</h2>
        <p>{t.intro}</p>
        <fieldset>
          <legend>{t.use} · {number(current.daily_litres)} {t.litres}</legend>
          {cases.filter(c => c.extra_hours === 0).map(({ use_percent: value }) => (
            <button key={value} onClick={() => setUse(value)} aria-pressed={use === value}>
              {value === 100 ? t.usual : `${value > 100 ? "+" : ""}${value - 100}%`}
            </button>
          ))}
        </fieldset>
        <fieldset>
          <legend>{t.delivery} · {hours(current.delivery)}</legend>
          {cases.filter(c => c.use_percent === 100).map(({ extra_hours: value }) => (
            <button key={value} onClick={() => setDelay(value)} aria-pressed={delay === value}>
              {value ? "+" + hours(value) : t.usual}
            </button>
          ))}
        </fieldset>
      </div>
      <div className="projection">
        <div className="box-top">
          <strong>{t.result}</strong>
          <button onClick={() => { setUse(100); setDelay(0); }}>{t.reset}</button>
        </div>
        <div role="status">
          <h3 className={current.urgent ? "urgent" : ""}>{current.deadline}</h3>
          <p>{current.range}</p>
          <p className="remaining">{t.total} · {hours(current.hours_left)}</p>
          <div className="timeline" aria-hidden="true">
            {parts.map(part => <span key={part.name} style={{ flexGrow: part.value }} />)}
          </div>
          <ul>
            {parts.map(part => <li key={part.name}>{part.name} <b>{hours(part.value)}</b></li>)}
          </ul>
          {spare < -0.05 && <p className="urgent">{t.short} · {hours(-spare)}</p>}
        </div>
      </div>
    </section>
  );
}
