import { useEffect, useState } from "react";
import { accuracyTexts } from "./accuracyTexts";
import { call, type Language } from "./api";
import { number } from "./format";
import { Notice } from "./Notice";
import type { Texts } from "./texts";

type Result = {
  hours: number;
  count: number;
  left_out: number;
  planner_error: number | null;
  baseline_error: number | null;
  planner_share: number | null;
  baseline_share: number | null;
  planner_closer: number;
  verdict: "too_early" | "planner_better" | "baseline_better" | "draw";
};
type Tank = { label: string; live: Result[]; replayed: Result[] | null };

// How good the forecasts were for real tanks (SPEC.md, section 8)
export function AccuracyPage({ language, t }: { language: Language; t: Texts }) {
  const [tanks, setTanks] = useState<Tank[]>();
  const [failed, setFailed] = useState(false);
  const a = accuracyTexts[language];

  async function load() {
    try {
      setTanks((await call<{ tanks: Tank[] }>("/api/accuracy")).tanks);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  useEffect(() => void load(), []);

  if (!tanks) return <Notice text={failed ? a.notLoaded : a.loading} action={failed ? t.tryAgain : undefined} onAction={load} />;
  return (
    <main className="reading">
      <h1>{a.title}</h1>
      <p>{a.intro}</p>
      {tanks.length === 0 && <p>{a.noTanks}</p>}
      {tanks.map((tank, index) => (
        <section key={index}>
          <h2>{a.labels[tank.label] ?? tank.label}</h2>
          <Results results={tank.live} a={a} />
          {tank.replayed && (
            <>
              <h3>{a.replayedTitle}</h3>
              <p>{a.replayed}</p>
              <Results results={tank.replayed} a={a} />
            </>
          )}
        </section>
      ))}
      <h2>{a.howTitle}</h2>
      <p>{a.how}</p>
      <p>{a.leftOutWhy}</p>
    </main>
  );
}

function Results({ results, a }: { results: Result[]; a: (typeof accuracyTexts)["en"] }) {
  const error = (litres: number | null, share: number | null) =>
    litres === null || share === null ? "–" : a.error(number(litres), (share * 100).toFixed(1));
  return (
    <>
      <div className="wide-table">
        <table>
          <thead>
            <tr>
              <td />
              {results.map((result) => (
                <th key={result.hours} scope="col">
                  {a.ahead(result.hours)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <Row name={a.comparisons} values={results.map((r) => String(r.count))} />
            <Row name={a.plannerError} values={results.map((r) => error(r.planner_error, r.planner_share))} />
            <Row name={a.baselineError} values={results.map((r) => error(r.baseline_error, r.baseline_share))} />
            <Row name={a.closer} values={results.map((r) => (r.count ? a.outOf(r.planner_closer, r.count) : "–"))} />
            <Row name={a.leftOut} values={results.map((r) => String(r.left_out))} />
          </tbody>
        </table>
      </div>
      <ul className="verdicts">
        {results.map((result) => (
          <li key={result.hours}>
            <strong>{a.ahead(result.hours)}:</strong> {a.verdicts[result.verdict]}
          </li>
        ))}
      </ul>
    </>
  );
}

function Row({ name, values }: { name: string; values: string[] }) {
  return (
    <tr>
      <th scope="row">{name}</th>
      {values.map((value, index) => (
        <td key={index}>{value}</td>
      ))}
    </tr>
  );
}
