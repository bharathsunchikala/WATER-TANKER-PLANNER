import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Settings2, Truck, SlidersHorizontal } from "lucide-react";
import { Button, Stat } from "../components/ui";
import { Tank } from "../components/Tank";
import { useDemo, active } from "../store/demo";
import { useT } from "../locales";
import { defaults, scenarios, suppliers } from "../mocks/data";
import { format, money, predict, short } from "../utils/model";
import { OrderLink } from "../features/booking";
import { Alerts } from "./Dashboard";

export function Supplier() {
  const t = useT();
  const { orders, advance, settings, configure } = useDemo();
  const o = orders[0];
  const completed = orders.filter((x) => x.stage === 4);
  return (
    <div className="stack">
      <div className="stats">
        <Stat title={t("pending")} value={Number(o?.stage === 0)} />
        <Stat title={t("completed")} value={completed.length} />
        <Stat title={t("earnings")} value={money(completed.reduce((s, v) => s + v.price, 0))} />
      </div>
      <section className="card stack">
        <h2>
          <Truck />
          {t("track")}
        </h2>
        {active(o) ? (
          <>
            <OrderLink order={o} />
            <div className="row">
              <Button onClick={() => advance("next", o.id)}>
                {t(o.stage === 0 ? "accept" : "nextStep")}
              </Button>
              {o.stage === 0 && (
                <Button variant="danger" onClick={() => advance("reject", o.id)}>
                  {t("reject")}
                </Button>
              )}
            </div>
          </>
        ) : (
          <p>
            {t("noOrder")} ·{" "}
            <Link className="link" to="/book">
              {t("book")}
            </Link>
          </p>
        )}
      </section>
      <section className="card stack">
        <h2>{t("fleet")}</h2>
        {suppliers.map((v) => {
          const offline = settings.offline.includes(v.name);
          return (
            <label className="between" key={v.name}>
              {v.name}
              <span className="row">
                {t(offline ? "offline" : "open")}
                <input
                  type="checkbox"
                  checked={!offline}
                  onChange={() =>
                    configure({
                      offline: offline
                        ? settings.offline.filter((name) => name !== v.name)
                        : [...settings.offline, v.name],
                    })
                  }
                />
              </span>
            </label>
          );
        })}
      </section>
      <section className="card stack">
        <h2>{t("completed")}</h2>
        {completed.length ? completed.map((order) => <OrderLink order={order} key={order.id} />) : "0"}
      </section>
    </div>
  );
}

export function Simulator() {
  const t = useT();
  const { configure, settings: s, advance, orders } = useDemo();
  const p = predict(s);
  const fields = [
    ["water", 0, s.capacity, 100, "L"],
    ["rate", 50, 2500, 10, "L/h"],
    ["residents", 10, 600, 5, ""],
    ["capacity", 5000, 60000, 500, "L"],
    ["delay", 0, 24, 1, "h"],
    ["leak", 0, 1500, 10, "L/h"],
  ] as const;
  return (
    <div className="stack">
      <section className="card stack">
        <h2>
          <SlidersHorizontal />
          {t("readings")}
        </h2>
        <div className="chips">
          {(Object.keys(scenarios) as (keyof typeof scenarios)[]).map((k) => (
            <Button
              variant="soft"
              key={k}
              onClick={() => {
                if (k === "rejection" && orders[0]?.stage === 0) advance("reject", orders[0].id);
                else configure({ ...defaults, ...scenarios[k] });
              }}
            >
              {t(k)}
            </Button>
          ))}
        </div>
        <div className="simGrid">
          <div className="stack">
            {fields.map(([key, min, max, step, unit]) => (
              <label key={key}>
                <span className="between">
                  {t(key === "water" ? "available" : key === "rate" ? "baseUse" : key)}
                  <b>
                    {format(s[key])} {unit}
                  </b>
                </span>
                <input
                  aria-label={t(key === "water" ? "available" : key === "rate" ? "baseUse" : key)}
                  type="range"
                  value={s[key]}
                  min={min}
                  max={max}
                  step={step}
                  onChange={(e) => configure({ [key]: +e.target.value })}
                />
              </label>
            ))}
          </div>
          <div className="stack items-center">
            <Tank percent={p.percent} />
            <strong>
              {t("time")} · {short(p.hours)} {t("hours")}
            </strong>
            <p>
              {t("rate")} · {format(p.usage)} L/h
            </p>
            <p>{p.best ? p.best.name + " · " + money(p.best.price) : t("none")}</p>
            <Button asChild>
              <Link to="/book">{t("book")}</Link>
            </Button>
          </div>
        </div>
        <Alerts />
      </section>
    </div>
  );
}
const schema = z
  .object({
    capacity: z.number().int().min(5000).max(60000),
    rate: z.number().int().min(50).max(2500),
    budget: z.number().int().min(1).max(100000),
    reserve: z.number().int().min(0),
    threshold: z.number().min(1).max(100),
    approved: z.array(z.string()),
  })
  .refine((s) => s.reserve < s.capacity, { path: ["reserve"], message: "Reserve must be below capacity" });
export function Configuration() {
  const t = useT();
  const { settings, configure } = useDemo();
  const [saved, show] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: settings });
  return (
    <form
      className="stack card"
      onChange={() => show(false)}
      onSubmit={handleSubmit((v) => {
        configure(v);
        show(true);
      })}
    >
      <h2>
        <Settings2 />
        {t("settings")}
      </h2>
      <div className="fields">
        {(["capacity", "rate", "budget", "reserve", "threshold"] as const).map((k, i) => (
          <label key={k}>
            {t(k === "rate" ? "baseUse" : k)} ({["L", "L/h", "₹", "L", "%"][i]})
            <input type="number" {...register(k, { valueAsNumber: true })} />
            {errors[k] && <small role="alert">{t(k === "reserve" ? "invalidReserve" : "invalid")}</small>}
          </label>
        ))}
      </div>
      <b>{t("approved")}</b>
      <div className="chips">
        {suppliers.map((v) => (
          <label key={v.name} className="row">
            <input type="checkbox" value={v.name} {...register("approved")} />
            {v.name}
          </label>
        ))}
      </div>
      <div className="row">
        <Button>{t("save")}</Button>
        {saved && <span role="status">{t("saved")}</span>}
      </div>
    </form>
  );
}
