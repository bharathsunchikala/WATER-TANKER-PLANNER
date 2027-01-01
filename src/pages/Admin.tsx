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
  const data = usageSeries(settings, days);
  const now = new Date();
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1).getTime();
  const delivered = orders.filter((o) => o.stage === 4);
  const offers = predict(settings).offers.map((o) => ({ ...o, name: o.name.split(" ")[0] }));
  const stats = [
    ["usage", format(data.reduce((s, v) => s + v.actual, 0)) + " L"],
    ["available", format(settings.water) + " L"],
    ["forecast", format(data.reduce((s, v) => s + v.predicted, 0)) + " L"],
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
          {[1, 7, 30].map((d, i) => (
            <Button key={d} variant={days === d ? "default" : "outline"} onClick={() => choose(d)}>
              {t(["today", "week", "month"][i])}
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
      <div className="charts">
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
          <h2>{t(days === 1 ? "rate" : "daily")} (L)</h2>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={data}>
              {axes()}
              <Bar dataKey="actual" name={t("actual")} fill="#06b6d4" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="card stack">
          <h2>
            {t("predicted")} / {t("actual")} (L)
          </h2>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={data}>
              {axes()}
              <Line dataKey="actual" name={t("actual")} stroke="#155eef" strokeWidth={2} />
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
      <Configuration />
    </div>
  );
}
