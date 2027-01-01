import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  FlaskConical,
  Globe2,
  History,
  LayoutDashboard,
  LifeBuoy,
  MapPinned,
  Menu,
  Mic,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Truck,
  X,
} from "lucide-react";
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import { useDemo } from "../store/demo";
import { connected } from "../services/jalmitra";
import { predict } from "../utils/model";
import { languages, useT } from "../locales";
import { Button, Modal } from "../components/ui";
import { Alerts, Dashboard } from "../pages/Dashboard";
import { Offers, Tracking } from "../features/booking";
import { Voice } from "../features/Voice";
import { Project } from "../pages/Project";
import type { Role, Lang } from "../types";
import "../assets/theme.css";

const Admin = lazy(() => import("../pages/Admin"));
const Simulator = lazy(() => import("../pages/Operations").then((module) => ({ default: module.Simulator })));
const Supplier = lazy(() => import("../pages/Operations").then((module) => ({ default: module.Supplier })));
const links = [
  ["dashboard", LayoutDashboard],
  ["book", Truck],
  ["track", MapPinned],
  ["history", History],
  ["voice", Mic],
  ["sim", FlaskConical],
  ["explore", Sparkles],
  ["about", CircleHelp],
] as const;
const roles: Role[] = ["caretaker", "admin", "supplier"];
const steps = [
  ["level", "tourLevel"],
  ["voice", "tourVoice"],
  ["book", "tourBook"],
  ["track", "tourTrack"],
];
function Shell() {
  const { role, lang, dark, set, reset, advance, orders, settings } = useDemo();
  const t = useT();
  const navigate = useNavigate();
  const { pathname, key: locationKey } = useLocation();
  const [drawer, open] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!drawer) return;
    dismiss.current?.focus();
    const desktop = matchMedia("(min-width: 1051px)");
    const hide = () => open(false);
    desktop.addEventListener("change", hide);
    return () => {
      desktop.removeEventListener("change", hide);
      menu.current?.focus();
    };
  }, [drawer]);
  const [popup, pop] = useState("");
  const [version, bump] = useState(0);
  const [step, jump] = useState(0);
  const close = () => pop("");
  const title = pathname === "/" ? role + "Title" : pathname.slice(1);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("dark", dark);
  }, [dark, lang]);
  useEffect(() => {
    window.scrollTo(0, 0);
    open(false);
    pop("");
  }, [locationKey]);
  useEffect(() => {
    advance("auto");
    const timer = setInterval(() => advance("auto"), 500);
    return () => clearInterval(timer);
  }, [advance]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") open(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const nav = (start: number, end: number) =>
    links.slice(start, end).map(([key, Icon]) => (
      <NavLink onClick={() => open(false)} key={key} to={key === "dashboard" ? "/" : "/" + key}>
        <Icon />
        {t(key)}
      </NavLink>
    ));
  const start = () => {
    open(false);
    jump(0);
    pop("tour");
  };
  const forecast = predict(settings);
  const home = settings.remote?.home;
  const urgent = forecast.low || forecast.unusual || orders[0]?.stage === -1;
  return (
    <div className="shell">
      {drawer && <button className="shade" aria-label={t("close")} onClick={() => open(false)} />}
      <aside id="navigation" className={drawer ? "show" : ""}>
        <div className="brand">
          <img src="/jalmitra.svg" alt="" />
          <div className="brandText">
            <div>JalMitra <span>AI</span></div>
            <small>BUILD BY SUNCHIKALA BHARATH</small>
          </div>
          <button
            ref={dismiss}
            className="mobile ml-auto"
            aria-label={t("close")}
            onClick={() => open(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          <p>{t("workspace")}</p>
          {nav(0, 4)}
          <p>{t("tools")}</p>
          {nav(4, 8)}
        </nav>
        <div className="sideBottom">
          <button className="reset phoneTheme" onClick={() => set({ dark: !dark })}>
            {dark ? <Sun /> : <Moon />}
            {t(dark ? "light" : "dark")}
          </button>
          <button className="tourButton" onClick={start}>
            <Play size={16} fill="currentColor" />
            {t("start")}
          </button>
          <button
            className="reset"
            onClick={() => {
              open(false);
              pop("reset");
            }}
          >
            <RotateCcw size={17} />
            {t("reset")}
          </button>
        </div>
      </aside>
      <div className="content" inert={drawer}>
        <header className="bar">
          <button
            ref={menu}
            className="mobile"
            aria-label="Menu"
            aria-expanded={drawer}
            aria-controls="navigation"
            onClick={() => open(true)}
          >
            <Menu />
          </button>
          <div className="building">
            <span>
              <Building2 size={21} />
            </span>
            <div>
              {home?.name ?? "Demo Heights"}
              <small>{home?.location ?? "Madhapur, Hyderabad"}</small>
            </div>
          </div>
          <button className="demoMode" onClick={start}>
            <i />
            {t("demo")}
            {connected && " · API"}
          </button>
          <div className="barEnd">
            <label className="select lang">
              <Globe2 />
              <span>{languages[lang]}</span>
              <ChevronDown />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => set({ lang: e.target.value as Lang })}
              >
                {Object.entries(languages).map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="iconbtn theme"
              aria-label={t(dark ? "light" : "dark")}
              onClick={() => set({ dark: !dark })}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button className="iconbtn bell" aria-label={t("alerts")} onClick={() => pop("alerts")}>
              <Bell />
              {urgent && <i />}
            </button>
            <label className="select role">
              <b>{role === "admin" ? "AD" : role === "supplier" ? "TS" : "CT"}</b>
              <span>{t(role)}</span>
              <ChevronDown />
              <select
                aria-label="Role"
                value={role}
                onChange={(e) => {
                  set({ role: e.target.value as Role });
                  navigate("/");
                }}
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {t(r)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>
        <main>
          <div className="heading between">
            <div>
              <h1>{t(title)}</h1>
              <p>
                <CalendarDays />
                {new Date(home?.forecast.simulated_at ?? Date.now()).toLocaleDateString(lang + "-IN", {
                  weekday: "long",
                  timeZone: "Asia/Kolkata",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <Button variant="danger" onClick={() => pop("emergency")}>
              <LifeBuoy />
              {t("emergency")}
            </Button>
          </div>
          <motion.div
            key={pathname + role + version}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Suspense fallback={<div className="skeleton animate-pulse" aria-busy="true" />}>
              <Routes>
                <Route
                  path="/"
                  element={role === "admin" ? <Admin /> : role === "supplier" ? <Supplier /> : <Dashboard />}
                />
                <Route path="/voice" element={<Voice page />} />
                <Route path="/sim" element={<Simulator />} />
                <Route path="/book" element={<Offers />} />
                <Route path="/track" element={<Tracking />} />
                <Route path="/history" element={<Tracking history />} />
                <Route path="/explore" element={<Project />} />
                <Route path="/about" element={<Project about />} />
                <Route
                  path="*"
                  element={
                    <Link className="link" to="/">
                      {t("dashboard")}
                    </Link>
                  }
                />
              </Routes>
            </Suspense>
          </motion.div>
        </main>
      </div>
      {popup === "reset" && (
        <Modal title={t("reset")} close={close}>
          <p>{t("resetText")}</p>
          <Button
            onClick={async () => {
              if (!(await reset())) return;
              bump(version + 1);
              close();
              navigate("/");
            }}
          >
            {t("reset")}
          </Button>
          <Button variant="outline" onClick={close}>
            {t("cancel")}
          </Button>
        </Modal>
      )}
      {popup === "emergency" && (
        <Modal wide title={t("emergency")} close={close}>
          <p>{t("urgent")}</p>
          <Offers fast />
        </Modal>
      )}
      {popup === "alerts" && (
        <Modal title={t("alerts")} close={close}>
          <Alerts />
          <Button
            onClick={() => {
              close();
              navigate("/sim");
            }}
          >
            {t("sim")}
          </Button>
        </Modal>
      )}
      {popup === "tour" && (
        <Modal title={t("start")} close={close}>
          <progress value={step + 1} max={4} />
          <h3>
            {step + 1}/4 · {t(steps[step][0])}
          </h3>
          <p>{t(steps[step][1])}</p>
          <div className="between">
            <Button
              variant="outline"
              onClick={() => {
                set({ role: "caretaker" });
                navigate(["/", "/voice", "/book", "/track"][step]);
                close();
              }}
            >
              {t(steps[step][0])}
            </Button>
            <Button onClick={() => (step === 3 ? close() : jump(step + 1))}>
              {t(step === 3 ? "close" : "next")}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
function Session() {
  const { settings, refresh, busy, error, reset } = useDemo();
  const t = useT();
  const navigate = useNavigate();
  useEffect(() => {
    if (connected) void refresh();
  }, [refresh]);
  if (error)
    return (
      <section className="card stack recovery" role="alert">
        <h2>{t(error.kind)}</h2>
        {error.detail && <p>{error.detail}</p>}
        {error.kind === "expired" ? (
          <Button
            onClick={async () => {
              if (await reset(true)) navigate("/");
            }}
          >
            {t("restart")}
          </Button>
        ) : (
          <div className="chips">
            {error.retry && (
              <Button
                onClick={async () => {
                  if (await error.retry?.()) navigate("/track");
                }}
              >
                {t("retryBooking")}
              </Button>
            )}
            <Button variant={error.retry ? "outline" : "default"} onClick={() => void refresh()}>
              {t("refresh")}
            </Button>
          </div>
        )}
      </section>
    );
  if (connected && !settings.remote)
    return (
      <div className="card recovery" role="status">
        {t("loading")}
      </div>
    );
  return (
    <>
      {busy && (
        <div role="status" className="sync">
          {t("loading")}
        </div>
      )}
      <Shell />
    </>
  );
}
export default function Workspace() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Session />
      </BrowserRouter>
    </MotionConfig>
  );
}
