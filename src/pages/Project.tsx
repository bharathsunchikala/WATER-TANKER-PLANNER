import { BrainCircuit, ChartNoAxesCombined, GitBranch, Mic, ScanLine, Truck } from "lucide-react";
import { useT } from "../locales";
import { useDemo } from "../store/demo";
import { format, predict, short } from "../utils/model";
import { Link } from "react-router-dom";
import { Button } from "../components/ui";

export function Project({ about = false }: { about?: boolean }) {
  const t = useT();
  const s = useDemo((d) => d.settings);
  const p = predict(s);
  const sections = [
    [
      ChartNoAxesCombined,
      t("forecast"),
      `(${format(s.water)} L - ${format(s.reserve)} L) / ${format(p.usage)} L/h = ${short(p.hours)} h. ${t("formula")}`,
    ],
    [BrainCircuit, t("ml"), t("mlInfo")],
    [Mic, t("speech"), t("speechInfo")],
    [Truck, t("recommended"), t("recommendInfo")],
    [ScanLine, t("anomalyTitle"), t("anomalyInfo")],
    [GitBranch, t("architecture"), t("architectureInfo")],
  ] as const;
  return (
    <div className="stack">
      {about && (
        <section className="card stack proseBlock">
          <h2>
            <img width="38" src="/jalmitra.svg" alt="" />
            JalMitra AI
          </h2>
          <h3>Every Drop, Intelligently Managed.</h3>
          <p>{t("aboutIntro")}</p>
          <p>{t("aboutDemo")}</p>
          <Button asChild>
            <Link to="/explore">{t("explore")}</Link>
          </Button>
        </section>
      )}
      {!about && (
        <div className="charts">
          {sections.map(([Icon, title, body]) => (
            <section className="card stack proseBlock" key={title}>
              <h2>
                <Icon />
                {title}
              </h2>
              <p>{body}</p>
            </section>
          ))}
        </div>
      )}
      <section className="card stack proseBlock">
        <h2>{t("built")}</h2>
        <p>
          React · TypeScript · Vite · Tailwind CSS · shadcn/ui · Framer Motion · Lucide · Recharts · React
          Router · Zustand · Axios · React Hook Form · Zod · i18next · Web Speech API
        </p>
        <Link className="link" to="/sim">
          {t("sim")} →
        </Link>
      </section>
    </div>
  );
}
