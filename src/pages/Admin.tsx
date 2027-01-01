import { useState } from "react";
import {
  Area,
  AreaChart,
  BarChart,
  Bar,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { useT } from "../locales";
import { useDemo } from "../store/demo";
import { format, money, predict, usageSeries } from "../utils/model";
import { Stat, Button } from "../components/ui";
import { Configuration } from "./Operations";
import { Alerts } from "./Dashboard";

export default function Admin() {
  const { settings, orders } = useDemo();
  const [days, choose] = useState(7);
  const t = useT();
  const live = settings.remote;
  const data: { label: string; actual: number; predicted?: number }[] = live
    ? live.analytics.consumption.slice(-24 * days).map((r) => ({
        label: new Date(r.simulated_at).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "numeric",
          timeZone: "Asia/Kolkata",
        }),
        actual: r.usage_litres,
      }))
    : usageSeries(settings, days);
  const curve = live?.home.forecast.hourly_litres.map((predicted, i) => ({
    label: "+" + (i + 1) + " h",
    predicted,
  }));
  const now = new Date();
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1).getTime();
  const delivered = orders.filter((o) => o.stage === 4);
  const offers = predict(settings).offers.map((o) => ({ ...o, name: live ? o.name : o.name.split(" ")[0] }));
  const stats = live
    ? [
        ["sessionUse", format(live.analytics.consumed_litres) + " L"],
        ["available", format(settings.water) + " L"],
        ["tomorrow", format(live.home.forecast.next_24h_litres) + " L"],
        ["sessionSpent", money(live.analytics.expenditure_paise / 100)],
        ["total", Object.values(live.analytics.bookings_by_status).reduce((a, b) => a + b, 0)],
        ["alertCount", live.analytics.anomalies],
      ]
    : [
        ["usage", format(data.reduce((s, v) => s + v.actual, 0)) + " L"],
        ["available", format(settings.water) + " L"],
        ["forecast", format(data.reduce((s, v) => s + (v.predicted ?? 0), 0)) + " L"],
        [
          "spent",
          money(
            delivered
              .filter((o) => o.changed >= new Date(now.getFullYear(), now.getMonth(), 1).getTime())
              .reduce((s, o) => s + o.price, 0),
          ),
        ],
        ["total", orders.filter((o) => o.created >= cutoff).length],
        ["savings", money(delivered.filter((o) => o.changed >= cutoff).reduce((s, o) => s + o.saving, 0))],
      ];
  const axes = (key = "label") => (
    <>
      <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
      <XAxis dataKey={key} fontSize={11} minTickGap={15} />
      <YAxis fontSize={11} width={50} />
      <Tooltip contentStyle={{ color: "var(--ink)", background: "var(--card)", borderRadius: 10 }} />
      <Legend />
    </>
  );
  return (
    <div className="stack">
      <div className="between flex-wrap">
        <span className="muted">{t("readings")}</span>
        <div className="chips">
          {(live ? [1, 7] : [1, 7, 30]).map((d, i) => (
            <Button key={d} variant={days === d ? "default" : "outline"} onClick={() => choose(d)}>
              {t(live && i === 0 ? "lastDay" : ["today", "week", "month"][i])}
            </Button>
          ))}
        </div>
      </div>
      <Alerts />
      <div className="stats">
        {stats.map(([key, value]) => (
          <Stat key={key} title={t(String(key))} value={value} />
        ))}
      </div>
      {live && !data.length && <p className="note">{t("emptyUsage")}</p>}
      <div className="charts">
        {!!data.length && (
          <>
            <section className="card stack">
              <h2>{t("trend")} (L)</h2>
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={data}>
                  {axes()}
                  <Area
                    type="monotone"
                    dataKey="actual"
                    name={t("usage")}
                    stroke="#155eef"
                    strokeWidth={3}
                    fill="#155eef"
                    fillOpacity={0.15}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </section>
            <section className="card stack">
              <h2>{t(live || days === 1 ? "rate" : "daily")} (L)</h2>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={data}>
                  {axes()}
                  <Bar dataKey="actual" name={t("actual")} fill="#06b6d4" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>
          </>
        )}
        <section className="card stack">
          <h2>{live ? t("tomorrow") : t("predicted") + " / " + t("actual")} (L)</h2>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart<{ label: string; actual?: number; predicted?: number }> data={curve ?? data}>
              {axes()}
              {!live && <Line dataKey="actual" name={t("actual")} stroke="#155eef" strokeWidth={2} />}
              <Line
                dataKey="predicted"
                name={t("predicted")}
                stroke="#f59e0b"
                strokeDasharray="5 5"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>
        <section className="card stack">
          <h2>{t("comparison")} (₹)</h2>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={offers}>
              {axes("name")}
              <Bar dataKey="price" name={t("price")} fill="#155eef" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>
      {live ? (
        <section className="card stack">
          <h2>{t("settings")}</h2>
          <p>
            {t("capacity")} · {format(settings.capacity)} L · {t("reserve")} · {format(settings.reserve)} L ·{" "}
            {t("budget")} · {money(settings.budget)}
          </p>
        </section>
      ) : (
        <Configuration />
      )}
    </div>
  );
}
