import { useState } from "react";
import {
  Clock3,
  Droplets,
  Gauge,
  PencilLine,
  TriangleAlert,
  Waves,
  Truck,
  ShieldCheck,
  AudioLines,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useT } from "../locales";
import { useDemo, active } from "../store/demo";
import { format, predict, short } from "../utils/model";
import { Button, Modal } from "../components/ui";
import { Tank } from "../components/Tank";
import { Voice } from "../features/Voice";
import { Offers, status } from "../features/booking";

export function Alerts({ compact = false }: { compact?: boolean }) {
  const { settings, orders } = useDemo();
  const t = useT();
  const p = predict(settings);
  const inTransit = active(orders[0]);
  return (
    <div className="alerts">
      <div className={p.low ? "warning" : "good"}>
        {p.low ? <TriangleAlert /> : <ShieldCheck />}
        <span>
          <b>{t(p.low ? "low" : "safe")}</b>
          {p.low &&
            (!compact || p.best || inTransit || p.hours === 0) &&
            " · " +
              (p.hours === 0
                ? t("criticalAlert")
                : inTransit
                  ? t(status(orders[0]))
                  : !p.best
                    ? t(settings.remote ? "needsHelp" : "none")
                    : t("warning"))}
        </span>
      </div>
      {settings.remote && !settings.remote.home.forecast.sensor_online && (
        <p className="warning">{t("sensorOff")}</p>
      )}
      {!compact && p.unusual && (
        <div className="warning">
          <Gauge />
          <div>
            {t(settings.remote ? "alertCount" : "anomaly")}
            {settings.remote && " · " + settings.remote.analytics.anomalies}
            {settings.remote?.alerts.slice(0, 3).map((a, i) => (
              <p key={i}>
                {t(a.severity)} ·{" "}
                {new Date(a.created_at).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST ·{" "}
                {a.explanation} {a.recommended_action}
              </p>
            ))}
          </div>
        </div>
      )}
      {!compact && orders[0]?.stage === -1 && (
        <Link to="/book" className="warning">
          <Truck />
          {t("rejected")} · {t("book")}
        </Link>
      )}
    </div>
  );
}

function Water() {
  const { settings: s, configure, busy } = useDemo();
  const t = useT();
  const p = predict(s);
  const [level, set] = useState<number | null>(null);
  return (
    <section className="card water">
      <div className="between">
        <h2>
          <Waves />
          {t("level")}
        </h2>
        <button className="link" onClick={() => set(s.water)}>
          <PencilLine size={16} />
          {t("adjust")}
        </button>
      </div>
      <div className="waterBody">
        <Tank percent={p.percent} />
        <div className="metrics">
          <div>
            <span>
              <Droplets />
              {t("available")}
            </span>
            <strong>{format(s.water)} L</strong>
            <small> / {format(s.capacity)} L</small>
          </div>
          <div>
            <span>
              <Clock3 />
              {t("time")}
            </span>
            <strong>
              {short(p.hours)} {t("hours")}
            </strong>
          </div>
          <div>
            <span>
              <Gauge />
              {t("rate")}
            </span>
            <strong>
              {format(p.usage)} L/{t("hr")}
            </strong>
          </div>
        </div>
      </div>
      {s.remote && (
        <small>
          {t("forecast")} · {t(s.remote.home.forecast.model)} ·{" "}
          {format(s.remote.home.forecast.next_24h_litres)} L / 24 h
        </small>
      )}
      <Alerts compact />
      {level !== null && (
        <Modal title={t("adjust")} close={() => set(null)}>
          <div className="flex justify-center">
            <Tank percent={(100 * level) / s.capacity} />
          </div>
          <label>
            {t("available")} · {format(level)} L
            <input
              aria-label={t("level")}
              type="range"
              min="0"
              max={s.capacity}
              step="1"
              value={level}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <div className="chips">
            {[0, 25, 50, 75, 100].map((n) => (
              <Button key={n} variant="soft" onClick={() => set(Math.round((s.capacity * n) / 100))}>
                {n}%
              </Button>
            ))}
          </div>
          <Button
            disabled={busy}
            onClick={() => {
              configure({ water: level });

              set(null);
            }}
          >
            {t("save")}
          </Button>
        </Modal>
      )}
    </section>
  );
}

export function Dashboard() {
  const t = useT();
  return (
    <div className="stack dash">
      <div className="topGrid">
        <Water />
        <Voice />
      </div>
      <Offers compact />
      <div className="quick">
        {(
          [
            ["track", Truck],
            ["voice", AudioLines],
            ["sim", Gauge],
          ] as const
        ).map(([key, Icon]) => (
          <Link className="card" key={key} to={"/" + key}>
            <Icon />
            {t(key)}
            <ArrowUpRight className="ml-auto" />
          </Link>
        ))}
      </div>
    </div>
  );
}
