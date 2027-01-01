import { type FormEvent, useEffect, useState } from "react";
import { call, type Language, LoginError, newDemo, RefusedError, SpokenError } from "./api";
import { recall } from "./storage";
import { type CommitteeTexts, committeeTexts } from "./committeeTexts";
import { dayAndTime, monthName, number, rupees } from "./format";
import { Notice } from "./Notice";
import { languages, type Texts } from "./texts";

type Happened = { id: number; kind: string; time: string; feet: number | null; litres: number | null; private: boolean };
type Prices = { board_5000: number; board_10000: number; private_5000: number | null; private_10000: number | null };
type Month = {
  month: string;
  tankers: number;
  litres: number;
  total: number | null;
  per_flat: number | null;
  if_all_board: number;
  if_all_private: number | null;
};
type Person = { id: number; name: string; role: "watchman" | "committee"; email: string | null; joined: boolean; join_code: string | null };
type Everything = { name: string; link: string; history: Happened[]; costs: { prices: Prices; months: Month[] }; people: Person[] };
type Preview = Pick<Everything, "history" | "costs">;

// One function for every change: send it, load everything again, and show what went wrong
type Change = (path: string, method: string, body?: object, refused?: string) => Promise<boolean>;

// History, tanker log, costs and people (SPEC.md, S7 and section 9)
export function CommitteePage({ language, t, preview = false }: { language: Language; t: Texts; preview?: boolean }) {
  const c = committeeTexts[language];
  const [data, setData] = useState<Everything | Preview | "login">();
  const [problem, setProblem] = useState<string>();

  async function load() {
    try {
      if (preview || !(await call<{ database: boolean }>("/api/health")).database) {
        const { demo } = recall("demo", { demo: newDemo });
        setData(await call<Preview>("/api/try/committee", { demo }));
      } else {
        setData(await call<Everything>("/api/admin"));
      }
      setProblem(undefined);
    } catch (error) {
      if (error instanceof LoginError) setData("login");
      else setProblem(c.failed);
    }
  }
  useEffect(() => void load(), []);

  const change: Change = async (path, method, body, refused = c.failed) => {
    try {
      await call(path, body, method);
      await load();
      return true;
    } catch (error) {
      if (error instanceof LoginError) setData("login");
      else setProblem(error instanceof RefusedError ? refused : c.failed);
      return false;
    }
  };

  if (!data) return <Notice text={problem ?? c.loading} action={problem && t.tryAgain} onAction={load} />;
  if (data === "login") return <LoginForm c={c} onDone={load} />;
  if (!("people" in data)) return (
    <main className="reading preview">
      <h1>{t.previewLink}</h1>
      <p>{c.previewNote}</p>
      <p><a href="/">{c.residentsPage}</a></p>
      <Costs costs={data.costs} language={language} c={c} />
      <History history={data.history} language={language} c={c} />
    </main>
  );
  return (
    <main className="reading">
      <div className="title-row">
        <h1>{data.name}</h1>
        <button className="plain" onClick={() => change("/api/logout", "POST")}>
          {c.logOut}
        </button>
      </div>
      {problem && (
        <p className="warning" role="alert">
          {problem}
        </p>
      )}
      <p>
        <a href={data.link}>{c.residentsPage}</a>
        <br />
        <span className="note">{c.residentsNote}</span>
      </p>
      <Costs costs={data.costs} language={language} c={c} change={change} />
      <History history={data.history} language={language} c={c} change={change} />
      <People people={data.people} c={c} change={change} />
    </main>
  );
}

function LoginForm({ c, onDone }: { c: CommitteeTexts; onDone: () => void }) {
  const [problem, setProblem] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await call("/api/login", Object.fromEntries(new FormData(event.currentTarget)));
      onDone();
    } catch (error) {
      setProblem(error instanceof LoginError ? c.wrongLogin : error instanceof SpokenError ? c.tooMany : c.failed);
    }
  }

  return (
    <main className="reading">
      <h1>{c.loginTitle}</h1>
      <form className="fields" onSubmit={submit}>
        <label>
          {c.login}
          <input name="login" autoComplete="username" autoCapitalize="none" required />
        </label>
        <label>
          {c.password}
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {problem && (
          <p className="warning" role="alert">
            {problem}
          </p>
        )}
        <button>{c.logIn}</button>
      </form>
    </main>
  );
}

function Costs({ costs, language, c, change }: { costs: Everything["costs"]; language: Language; c: CommitteeTexts; change?: Change }) {
  const [saved, setSaved] = useState(false);
  const money = (value: number | null) => (value === null ? c.priceMissing : rupees(value));

  async function savePrices(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!change) return;
    const form = new FormData(event.currentTarget);
    const price = (name: string) => (form.get(name) ? Number(form.get(name)) : null);
    const names = ["board_5000", "board_10000", "private_5000", "private_10000"];
    setSaved(await change("/api/admin/prices", "PUT", Object.fromEntries(names.map((name) => [name, price(name)])), c.wrongPrices));
  }

  const field = (name: keyof Prices, label: string) => (
    <label>
      {label}
      <input name={name} type="number" inputMode="numeric" min="1" max="100000" defaultValue={costs.prices[name] ?? ""} />
    </label>
  );

  return (
    <section>
      <h2>{c.costs}</h2>
      {costs.months.map((month) => (
        <section className="block" key={month.month}>
          <h3>{monthName(month.month, language)}</h3>
          <dl>
            <dt>{c.tankers}</dt>
            <dd>{`${month.tankers} (${number(month.litres)} ${c.litres})`}</dd>
            <dt>{c.total}</dt>
            <dd>{money(month.total)}</dd>
            <dt>{c.perFlat}</dt>
            <dd>{money(month.per_flat)}</dd>
            <dt>{c.allBoard}</dt>
            <dd>{money(month.if_all_board)}</dd>
            <dt>{c.allPrivate}</dt>
            <dd>{money(month.if_all_private)}</dd>
          </dl>
        </section>
      ))}

      {change && <>
      <h3>{c.prices}</h3>
      <p className="note">{c.pricesNote}</p>
      <form className="fields two" onSubmit={savePrices} onChange={() => setSaved(false)}>
        {field("board_5000", `${c.board}, 5,000 ${c.litres}`)}
        {field("board_10000", `${c.board}, 10,000 ${c.litres}`)}
        {field("private_5000", `${c.private}, 5,000 ${c.litres}`)}
        {field("private_10000", `${c.private}, 10,000 ${c.litres}`)}
        <button>{c.savePrices}</button>
        {saved && <p role="status">{c.pricesSaved}</p>}
      </form>
      </>}
    </section>
  );
}

function History({ history, language, c, change }: { history: Happened[]; language: Language; c: CommitteeTexts; change?: Change }) {
  const [most, setMost] = useState(20);
  const amount = (event: Happened) => (event.litres !== null ? number(event.litres) : event.feet !== null ? String(Number(event.feet.toFixed(2))) : "");
  return (
    <section>
      <h2>{c.history}</h2>
      {history.length === 0 && <p>{c.nothingYet}</p>}
      <ul className="history">
        {history.slice(0, most).map((event) => (
          <li key={event.id}>
            <time dateTime={event.time}>{dayAndTime(event.time, language)}</time>
            <span>{c.kinds[event.kind](amount(event))}</span>
            {event.kind === "arrived" && !change && <span>{event.private ? c.private : c.board}</span>}
            {event.kind === "arrived" && change && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={event.private}
                  onChange={() => change(`/api/admin/tankers/${event.id}`, "PUT", { private: !event.private })}
                />
                {c.private}
              </label>
            )}
          </li>
        ))}
      </ul>
      {history.length > most && (
        <button className="plain" onClick={() => setMost(most + 50)}>
          {c.showOlder}
        </button>
      )}
    </section>
  );
}

function People({ people, c, change }: { people: Person[]; c: CommitteeTexts; change: Change }) {
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await change("/api/admin/people", "POST", Object.fromEntries(new FormData(form)))) form.reset();
  }

  return (
    <section>
      <h2>{c.people}</h2>
      <ul className="people">
        {people.map((person) => (
          <li key={person.id}>
            <div>
              <strong>{person.name}</strong>, {c.roles[person.role]}
              {person.email && `, ${person.email}`}
              <p className="note">{person.joined ? c.joined : c.notJoined(person.join_code ?? "")}</p>
            </div>
            <button className="plain" onClick={() => confirm(c.removeQuestion(person.name)) && change(`/api/admin/people/${person.id}`, "DELETE")}>
              {c.remove}
            </button>
          </li>
        ))}
      </ul>
      <h3>{c.addPerson}</h3>
      <form className="fields two" onSubmit={add}>
        <label>
          {c.name}
          <input name="name" maxLength={60} required />
        </label>
        <label>
          {c.role}
          <select name="role">
            <option value="watchman">{c.roles.watchman}</option>
            <option value="committee">{c.roles.committee}</option>
          </select>
        </label>
        <label>
          {c.language}
          <select name="language" defaultValue="te">
            {languages.map(({ code, name }) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {c.email}
          <input name="email" type="email" maxLength={200} />
        </label>
        <button>{c.addPerson}</button>
      </form>
    </section>
  );
}
