import { useEffect, useRef, useState } from "react";
import { AudioLines, Mic, SendHorizontal, Square, Trash2, Volume2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button, Modal } from "../components/ui";
import { active, useDemo } from "../store/demo";
import { useSpeech } from "../hooks/speech";
import { useT } from "../locales";
import { interpret, RequestError } from "../services/jalmitra";
import { intent } from "../utils/intent";
import { format, money, predict, short } from "../utils/model";
import { status } from "./booking";

export function Voice({ page = false }: { page?: boolean }) {
  const t = useT();
  const { lang, settings, chat, set, orders, configure } = useDemo();
  const { say, listen, error, listening, volume, stop, fail } = useSpeech();
  const [open, show] = useState(false);
  const [value, change] = useState("");
  const [busy, wait] = useState(false);
  const [action, go] = useState("");
  const turn = useRef(0);
  const [reading, review] = useState<number | null>(null);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    wait(false);
    review(null);
    go("");
    return () => {
      turn.current++;
    };
  }, [lang]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [chat, open, busy]);
  const p = predict(settings);
  const describe = (s: typeof settings) =>
    t("available") +
    " " +
    format(s.water) +
    " L. " +
    t("time") +
    " " +
    short(predict(s).hours) +
    " " +
    t("hours") +
    ".";
  async function ask(text: string) {
    if (!text.trim() || busy) return;
    stop();
    fail("");
    show(true);
    change("");
    wait(true);
    go("");
    const current = ++turn.current;
    review(null);
    text = text.trim().slice(0, 300);
    try {
      const result = settings.remote ? await interpret({ text, language: lang }) : null;
      if (turn.current !== current) return;
      const key = result
        ? (
            {
              book_tanker: "book",
              compare_prices: "cheap",
              track_booking: "track",
              cancel_request: "track",
              check_water_level: "water",
              check_remaining_time: "water",
              report_water_level: "reading",
              report_leakage: "leak",
              check_consumption: "usage",
              unknown: "unknown",
            } as const
          )[result.intent]
        : intent(text);
      let reply = describe(settings);
      if (key === "book" || key === "cheap") {
        const offer = key === "cheap" ? p.cheapest : p.best;
        if (active(orders[0])) {
          reply = t(status(orders[0]));
          go("/track");
        } else if (settings.water === settings.capacity) reply = t("full");
        else if (p.wait) reply = t("sufficient");
        else if (!offer) reply = t("none");
        else {
          reply =
            offer.name +
            " · " +
            money(offer.price) +
            ". " +
            t("eta") +
            " " +
            offer.hours +
            " " +
            t("hours") +
            ". " +
            (!offer.onTime ? t("late") : key === "book" ? t("reason") : "");
          go(key === "cheap" ? "/book?sort=price" : "/book");
        }
      } else if (key === "track") {
        reply = orders.length ? t(status(orders[0])) + " · " + orders[0].id.slice(0, 10) : t("noOrder");
        go("/track");
      } else if (key === "quarter" || key === "half") {
        const water = Math.round(settings.capacity / (key === "half" ? 2 : 4));
        configure({ water });
        reply = describe({ ...settings, water });
      } else if (key === "reading" && result) {
        const { water_percentage, quantity_litres } = result.entities;
        const amount =
          water_percentage === null
            ? quantity_litres
            : Math.round((settings.capacity * water_percentage) / 100);
        review(amount);
        reply = amount === null ? t("adjust") : format(amount) + " L";
      } else if (key === "usage") reply = format(settings.remote!.analytics.consumed_litres) + " L";
      else if (key === "leak") reply = "";
      else if (key === "unknown") reply = t("help");
      if (result) reply = (result.localized_response + " " + reply).trim();
      set({ chat: [...chat.slice(-29), { question: text, reply, lang }] });
      wait(false);
      say(reply);
    } catch (e) {
      if (turn.current !== current) return;
      wait(false);
      change(text);
      if (e instanceof RequestError && e.status === 401) void useDemo.getState().refresh();
      else fail("network");
    }
  }
  function trigger() {
    show(true);
    listen(ask);
  }
  const form = (
    <form
      className="command"
      onSubmit={(e) => {
        e.preventDefault();
        ask(value);
      }}
    >
      <input
        value={value}
        maxLength={300}
        onChange={(e) => change(e.target.value)}
        placeholder={t("type")}
        aria-label={t("type")}
      />
      <button disabled={!value.trim() || busy} aria-label={t("send")}>
        <SendHorizontal size={19} />
      </button>
    </form>
  );
  const mic = (
    <button
      className={"mic " + (listening ? "recording" : "")}
      aria-label={t(listening ? "listening" : "tap")}
      disabled={busy}
      onClick={trigger}
    >
      {listening ? <Square fill="currentColor" /> : <Mic size={37} strokeWidth={2.3} />}
    </button>
  );
  const body = (
    <div className="stack">
      <div className="between">
        <b>JalMitra AI</b>
        <Button
          variant="ghost"
          disabled={!chat.length || busy}
          onClick={() => {
            stop();
            go("");
            review(null);
            set({ chat: [] });
          }}
        >
          <Trash2 />
          {t("clear")}
        </Button>
      </div>
      <div className="chat" role="log" ref={log}>
        {!chat.length && <p>{describe(settings)}</p>}
        {chat.map(({ question, reply, lang }, i) => (
          <div key={i}>
            <div className="bubble user">{question}</div>
            <div className="bubble">
              {reply}{" "}
              <button aria-label={t("replay")} onClick={() => say(reply, lang)}>
                <Volume2 size={18} />
              </button>
            </div>
          </div>
        ))}
        {busy && <div className="animate-pulse">{t("thinking")}</div>}
        {reading !== null && (
          <Button
            onClick={() => {
              configure({ water: reading });
              review(null);
            }}
          >
            {t("save")} · {format(reading)} L
          </Button>
        )}
        {action && (
          <Button asChild>
            <Link to={action}>{t(action === "/track" ? "track" : "book")}</Link>
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="warning">
          {t(error)}
        </p>
      )}
      <small>{t("try")}</small>
      <div className="chips">
        {["qBook", "qWater", "qCheap", "qTrack", "qLevel"].map((k) => (
          <Button variant="soft" key={k} disabled={busy} onClick={() => ask(t(k))}>
            {t(k)}
          </Button>
        ))}
      </div>
      {listening && (
        <div className="meter">
          {Array.from({ length: 36 }, (_, i) => (
            <i key={i} style={{ height: 4 + Math.min(60, volume) * Math.abs(Math.sin(i * 5)) }} />
          ))}
          {t("listening")}
        </div>
      )}
      <div className="row voiceControls">
        {mic}
        {form}
      </div>
    </div>
  );
  if (page) return <section className="card">{body}</section>;
  return (
    <section className="voice card">
      <div className="between">
        <h2>
          <AudioLines />
          {t("voice")}
        </h2>
        <button
          className="listen"
          onClick={() => {
            say(describe(settings));
            if (!window.speechSynthesis) show(true);
          }}
        >
          <Volume2 size={17} />
          {t("listen")}
        </button>
      </div>
      <div className="sound">
        <svg viewBox="0 0 440 150" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 33 }, (_, i) => (
            <path
              key={i}
              d={`M-20 ${70 + i} C80 ${-75 + i * 6} 127 ${197 - i * 4} 220 78 S370 ${8 + i * 5} 465 ${110 - i * 2}`}
              stroke={i % 3 ? "#5de4ff" : "#b5edff"}
              strokeWidth=".85"
              opacity={0.26 + i * 0.009}
              fill="none"
            />
          ))}
        </svg>
        {mic}
      </div>
      <h3>{t("tap")}</h3>
      <button className="example" onClick={() => ask(t("qBook"))}>
        {t("example")} “{t("qBook")}”
      </button>
      {form}
      {(open || error) && (
        <Modal
          title={t("voice")}
          wide
          close={() => {
            turn.current++;
            wait(false);
            stop();
            show(false);
            fail("");
          }}
        >
          {body}
        </Modal>
      )}
    </section>
  );
}
