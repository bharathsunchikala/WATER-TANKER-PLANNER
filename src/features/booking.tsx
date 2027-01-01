import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Droplet,
  History,
  MapPin,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { active, useDemo } from "../store/demo";
import { format, money, predict, short, stepTime } from "../utils/model";
import { useT } from "../locales";
import { Button, Modal } from "../components/ui";
import { stages } from "../mocks/data";
import type { Order } from "../types";

const tanker = "/tanker.svg";
export const status = (o: Order) => stages[o.stage] ?? "rejected";
export function OrderLink({ order }: { order: Order }) {
  const t = useT();
  return (
    <Link className="orderRow" to={"/track?id=" + order.id}>
      <Truck />
      <div>
        <b>{order.name}</b>
        <small>
          {order.id} · {new Date(order.created).toLocaleDateString("en-IN")}
        </small>
      </div>
      <div className="ml-auto text-right">
        <b>{money(order.price)}</b>
        <small>{t(status(order))}</small>
      </div>
      <ChevronRight />
    </Link>
  );
}
export function Offers({ compact = false, fast = false }: { compact?: boolean; fast?: boolean }) {
  const t = useT();
  const { settings, orders, book } = useDemo();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [selected, select] = useState("");
  const p = predict(settings);
  const inTransit = active(orders[0]);
  const isCheap = search.get("sort") === "price";
  const sorted = p.offers
    .slice()
    .sort((a, b) =>
      fast ? a.hours - b.hours : isCheap ? a.price - b.price : Number(b === p.best) - Number(a === p.best),
    );
  const list = compact ? (p.best ? [p.best] : []) : sorted;
  const item = list.find((v) => v.name === selected);
  const full = settings.water === settings.capacity;
  if (compact && inTransit)
    return (
      <section className="card stack">
        <h2>
          <Truck />
          {t("track")}
        </h2>
        <OrderLink order={orders[0]} />
      </section>
    );
  return (
    <section className="card offers">
      <div className="between">
        <h2>
          <Sparkles />
          {t(compact ? "recommended" : "comparison")}
        </h2>
        {compact ? (
          <Link className="link" to="/book">
            {t("all")} <ChevronRight size={16} />
          </Link>
        ) : (
          <span className="muted">
            {t("budget")} {money(settings.budget)}
          </span>
        )}
      </div>
      {inTransit && <OrderLink order={orders[0]} />}
      {(!p.best || full) && <p className="noticeBox">{t(full ? "full" : "none")}</p>}
      {list.map((v) => (
        <div className="offer" key={v.name}>
          <img className="truckArt" src={tanker} alt="" />
          <div className="supplierInfo">
            <div className="row flex-wrap">
              <h3>{v.name}</h3>
              <span className="rating">
                <Star size={15} fill="#ffb423" stroke="#ffb423" />
                {v.rating}
              </span>
            </div>
            <div className="details">
              <Droplet />
              {format(v.litres)} L <i />
              <Clock3 />
              {v.hours} {t("hours")}
            </div>
            <div className="explanation">
              {v === p.best && (
                <span className="match">
                  <CheckCircle2 />
                  {t("best")}
                </span>
              )}
              {v === p.cheapest && !compact && <span className="match">{t("cheapest")}</span>}
              {!compact && v.available && v.affordable && <span>{t("open")}</span>}
            </div>
            <p>
              {!v.available
                ? t("offline")
                : !v.affordable
                  ? t("over")
                  : !v.onTime
                    ? (v === p.best ? t("fast") + " " : "") + t("late")
                    : v === p.best
                      ? t("reason")
                      : t("eta") + " " + v.hours + " " + t("hours")}
            </p>
          </div>
          <div className="price">
            <strong>{money(v.price)}</strong>
            {v.available && v.affordable && p.saving(v.price) > 0 && (
              <small title={t("vs")}>
                {t("saves")} {money(p.saving(v.price))}
              </small>
            )}
            {inTransit ? (
              <Button asChild>
                <Link to="/track">{t("track")}</Link>
              </Button>
            ) : (
              <Button disabled={!v.available || !v.affordable || full} onClick={() => select(v.name)}>
                {t("book")}
                <ArrowRight />
              </Button>
            )}
          </div>
        </div>
      ))}
      {item && (
        <Modal title={t("review")} close={() => select("")}>
          <div className="note">{t("demoOnly")}</div>
          {p.saving(item.price) > 0 && (
            <small>
              {t("saves")} {money(p.saving(item.price))} {t("vs")}
            </small>
          )}
          {[
            [t("address"), "Demo Heights, Madhapur, Hyderabad"],
            [t("supplier"), item.name],
            [t("quantity"), format(item.litres) + " L"],
            [t("price"), money(item.price)],
            [t("eta"), item.hours + " " + t("hours")],
          ].map(([k, v]) => (
            <div className="between" key={k}>
              <span>{k}</span>
              <b className="text-right">{v}</b>
            </div>
          ))}
          {!item.onTime && <p className="warning">{t("late")}</p>}
          {settings.water + item.litres > settings.capacity && (
            <p>
              {t("capacity")} · {format(settings.capacity)} L ({t("available")} +
              {format(settings.capacity - settings.water)} L)
            </p>
          )}
          <Button
            onClick={() => {
              if (book(item.name)) navigate("/track");
              select("");
            }}
          >
            {t("confirm")}
          </Button>
          <Button variant="outline" onClick={() => select("")}>
            {t("cancelBooking")}
          </Button>
        </Modal>
      )}
    </section>
  );
}

export function Tracking({ history = false }: { history?: boolean }) {
  const t = useT();
  const { orders, advance } = useDemo();
  const [params] = useSearchParams();
  const o = params.has("id") ? orders.find((v) => v.id === params.get("id")) : orders[0];
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    if (!active(o) || history) return;
    const timer = setInterval(() => tick(Date.now()), 200);
    return () => clearInterval(timer);
  }, [o, history]);
  if (!orders.length || (!o && !history))
    return (
      <section className="card empty">
        <History />
        <h2>{t(history ? "empty" : "noOrder")}</h2>
        <Button asChild>
          <Link to="/book">{t("book")}</Link>
        </Button>
      </section>
    );
  if (history)
    return (
      <section className="card">
        {orders.map((order) => (
          <OrderLink order={order} key={order.id} />
        ))}
      </section>
    );
  if (!o) return null;
  const fraction = Math.min(1, Math.max(0, (now - o.changed) / stepTime));
  const pct = Math.max(0, Math.min(100, 25 * (o.stage + fraction)));
  return (
    <section className="card stack">
      <div className="between">
        <h2>
          <Truck />
          {o.id}
        </h2>
        <span className="match">{t("simulated")}</span>
      </div>
      <div className="between">
        <h3>{o.name}</h3>
        <b>
          {money(o.price)} · {format(o.litres)} L
        </b>
      </div>
      {o.stage === -1 ? (
        <>
          <p className="warning">{t("rejected")}</p>
          <Button asChild>
            <Link to="/book">{t("book")}</Link>
          </Button>
        </>
      ) : (
        <>
          <div className="routeMap">
            <svg viewBox="0 0 600 130" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M0 116L123 80 220 113 297 49 361 98 600 38M65 0L100 130M440 0L483 130M310 0L230 130M0 26L600 90"
                fill="none"
                stroke="white"
                strokeWidth="9"
              />
              <path d="M40 90H560" stroke="#93beee" strokeWidth="6" strokeDasharray="8 4" />
              <path
                d="M40 90H560"
                pathLength="100"
                stroke="#155eef"
                strokeWidth="6"
                strokeDasharray={pct + " 100"}
              />
            </svg>
            <MapPin />
            <img src={tanker} style={{ left: 7 + pct * 0.86 + "%" }} alt="" />
          </div>
          <div className="between">
            <p>
              {o.driver} · {o.vehicle}
            </p>
            <b>
              {active(o)
                ? t("eta") + " " + short((o.hours * (100 - pct)) / 100) + " " + t("hours")
                : t("delivered")}
            </b>
          </div>
          <ol className="timeline">
            {stages.map((s, i) => (
              <li key={s} className={i <= o.stage ? "done" : ""}>
                <span>{i <= o.stage ? <Check /> : i + 1}</span>
                {t(s)}
              </li>
            ))}
          </ol>
          {active(o) && (
            <Button onClick={() => advance("next", o.id)}>
              {t("nextStep")} <ArrowRight />
            </Button>
          )}
        </>
      )}
      <Link to="/" className="link">
        {t("dashboard")}
        <ArrowRight />
      </Link>
    </section>
  );
}
