import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Flag,
  Target,
  BookOpen,
  History,
  SlidersHorizontal,
  Moon,
  Sun,
  RotateCcw,
  Wind,
  ArrowUp,
  Minus,
  Plus,
  ChevronDown,
  Download,
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  BookmarkPlus,
  MapPin,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { resort as holes, migratePrefs } from "./services/courses";
import { levels, launchRisk } from "./services/coaching";
import { Lessons, Squares, Putting, Swing } from "./Coach";
import { sources } from "./db.json";
import { MatchNotes } from "./MatchNotes";
import { MatchFilm } from "./MatchFilm";
import Course from "./Course";
import { clubs, lies, restoreBag, currentShot } from "./services/clubs";
import { solve, target, putt, modes, windBands } from "./services/shots";
import { load, save, exportCSV } from "./services/storage";
const nav = [
  ["Planner", Target],
  ["Guide", BookOpen],
  ["History", History],
  ["Settings", SlidersHorizontal],
];
const initial = {
  wind: 0,
  angle: 0,
  lie: "Tee",
  mode: 1,
  spin: "Auto",
  distance: null,
  cost: 0,
  slope: 1,
  front: 0,
  back: 0,
  side: 0,
  lock: "",
  mapY: 0,
  mapDots: 0,
  tee: "",
  pin: "",
  slot: "",
  curve: "Straight",
  bias: "Straight",
  rollback: 0,
  transfer: false,
  shortPutt: false,
  flag: 0,
  offset: 0,
  feet: 12,
  pace: 0,
  breaks: 0,
};
const fmt = (n, d = 1) => n.toFixed(d),
  aim = (a) =>
    Math.abs(a) < 0.05
      ? "Straight"
      : fmt(Math.abs(a)) + "° " + (a < 0 ? "left" : "right");
const range = (n) => Array.from({ length: n }, (_, i) => i);
function Field({
  label,
  value,
  change,
  min = 0,
  max = 999,
  step = "any",
  unit = "",
  placeholder = "",
}) {
  return (
    <label>
      {label}
      <div className="value">
        <input
          aria-label={label}
          type="number"
          inputMode={min < 0 ? "text" : "decimal"}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          value={value ?? ""}
          onFocus={(e) => e.target.select()}
          onChange={(e) =>
            change(e.target.value === "" ? "" : Number(e.target.value))
          }
          onBlur={(e) => {
            if (e.target.value !== "")
              change(Math.max(min, Math.min(max, +e.target.value)));
          }}
        />
        {unit}
      </div>
    </label>
  );
}
function Select({ label, value, values, change }) {
  return (
    <label>
      {label}
      <div className="select">
        <select
          aria-label={label}
          value={value}
          onChange={(e) => change(e.target.value)}
        >
          {values.map((v, i) => (
            <option key={i} value={Array.isArray(v) ? v[0] : v}>
              {Array.isArray(v) ? v[1] : v}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </div>
    </label>
  );
}
function Compass({ angle, set }) {
  return (
    <div className="compass">
      {range(16).map((i) => {
        let a = i * 22.5,
          r = (a * Math.PI) / 180;
        return (
          <button
            key={i}
            aria-label={"Wind " + a + " degrees"}
            aria-pressed={angle === a}
            style={{
              left: 50 + 41 * Math.sin(r) + "%",
              top: 50 - 41 * Math.cos(r) + "%",
            }}
            onClick={() => set(a)}
          >
            <ArrowUp size={19} style={{ transform: "rotate(" + a + "deg)" }} />
          </button>
        );
      })}
      <div className="needle">
        <ArrowUp
          size={45}
          strokeWidth={2.6}
          style={{ transform: "rotate(" + angle + "deg)" }}
        />
        <b>{angle}°</b>
      </div>
    </div>
  );
}
function Meter({ dots, limit = 4 }) {
  return (
    <div className="meter">
      <div style={{ width: dots * 25 + "%" }} />
      {[1, 2, 3, 4].map((i) => (
        <i
          key={i}
          style={{ left: i * 25 + "%" }}
          className={dots >= i ? "hit" : ""}
        />
      ))}
      {limit < 4 && <span style={{ width: (4 - limit) * 25 + "%" }} />}
    </div>
  );
}
function Guide({ choose, bag, unit }) {
  const [query, search] = useState("");
  return (
    <main>
      <h1>Field guide · {holes.length} holes</h1>
      <article>
        <MatchFilm />
      </article>
      <Lessons />
      <article>
        <h2>Resort · carry by dot</h2>
        <p>
          Estimated flat carry in yards with no wind. Roll is the additional
          four-dot distance on level ground. Use the live meter to check your
          club.
        </p>
        <table className="scales">
          <thead>
            <tr>
              {["Club", "1", "2", "3", "4", "Roll"].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bag
              .filter((c) => c.enabled)
              .map((c) => (
                <tr key={c.name}>
                  <th>{c.name}</th>
                  {[1, 2, 3, 4].map((d) => (
                    <td key={d}>{fmt((c.carry * d) / 4)}</td>
                  ))}
                  <td>{c.roll}</td>
                </tr>
              ))}
          </tbody>
        </table>
        <p>
          Putter · {unit} ft per dot on level ground. Adjust carry, wind, roll
          and putting pace in Settings.
        </p>
      </article>
      <article>
        <h2>Course notes</h2>
        <input
          className="search"
          type="search"
          placeholder="Search holes or landmarks"
          aria-label="Search holes"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {holes
          .filter((h) =>
            [h.n, h.group, h.t, h.note, ...h.routes]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase()),
          )
          .map((h) => (
            <details key={h.n}>
              <summary>
                {String(h.n).padStart(2, "0")}　{h.t} · Par {h.p}
              </summary>
              <p>
                {h.group} · {h.note}
              </p>
              <MatchNotes hole={h.n} />
              {h.routes.map((r, i) => (
                <p key={i}>
                  <b>{modes[i]}</b>　{r}
                </p>
              ))}
              <button className="primary" onClick={() => choose(h.n)}>
                Plan hole {h.n}
                <ChevronRight />
              </button>
            </details>
          ))}
      </article>
      <article>
        <h2>Match reference</h2>
        <details>
          <summary>Pro League decisions</summary>
          <p>
            Use the live standings and the cut shown on your screen. Protect a
            qualifying score by aiming at the widest landing area. If a tie
            keeps you in, avoid lines that require an extra bounce to clear
            water.
          </p>
          <p>
            When a safe score would eliminate you, compare the Attack line with
            your tested shots on that pin. For closest to pin, enter the cup
            distance and account for the full roll.
          </p>
        </details>
        <details>
          <summary>Assumptions & sources</summary>
          <p>
            Flat carry interpolates four map marks. Wind uses a linear
            transverse and forward response. Roll, putting pace and suggested
            targets are unvalidated estimates. The margin combines a tenth of a
            dot and a 0.20 wind rate change. It is a stress test, not an error
            bound.
          </p>
          {sources.map(([id, t, u]) => (
            <a
              key={id}
              href={u}
              target="_blank"
              rel="noreferrer"
              className="line"
            >
              {id}. {t}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </details>
      </article>
    </main>
  );
}
function Settings({ bag, setBag, unit, setUnit, toggleWood }) {
  return (
    <main>
      <h1>Calibration</h1>
      <article>
        <h2>Putting pace</h2>
        <Field
          label="Feet per dot"
          min={1}
          max={100}
          value={unit}
          change={(v) => setUnit(v || 14)}
        />
        <p>
          Start with the live map marks. Adjust after measuring level putts.
        </p>
      </article>
      <article>
        <h2>Club distances</h2>
        <p>
          All starting values are estimates. Set flat four-dot carry in yards
          and wind response in yards per mph per 100 yards of carry. Roll is the
          additional distance at four dots on flat ground.
        </p>
        <label className="tick">
          <input
            type="checkbox"
            checked={bag.find((c) => c.name === "3-Wood").enabled}
            onChange={(e) => toggleWood(e.target.checked)}
          />{" "}
          Include 3-Wood
        </label>
        <p>
          Match the clubs on your screen. The 3-Wood is visible in the hole 20
          footage in Guide.
        </p>
        {bag.map(
          (c, i) =>
            c.enabled && (
              <div key={i} className="tune">
                <b>{c.name}</b>
                {["carry", "wind", "roll"].map((k) => (
                  <Field
                    key={k}
                    label={
                      k === "wind" ? "Wind" : k === "roll" ? "Roll" : "Carry"
                    }
                    min={k === "carry" ? 1 : 0}
                    max={k === "wind" ? 1.4 : k === "roll" ? 100 : 500}
                    value={c[k]}
                    change={(v) =>
                      setBag(
                        bag.map((o, j) => (j === i ? { ...o, [k]: v } : o)),
                      )
                    }
                  />
                ))}
              </div>
            ),
        )}
        <button
          className="secondary"
          onClick={() => {
            setBag(clubs.map((c, i) => ({ ...c, enabled: bag[i].enabled })));
            setUnit(14);
          }}
        >
          Restore starting estimates
        </button>
      </article>
    </main>
  );
}
function Log({ log: all, setLog }) {
  const log = all.filter(currentShot);
  const archive = all.filter((x) => !currentShot(x));
  let measured = log.filter((x) => x.unit === "yd" && x.actual !== "");
  return (
    <main>
      <h1>Shot history</h1>
      <article>
        <h2>{log.length} saved shots</h2>
        <p>
          {measured.length
            ? "Average absolute distance miss " +
              fmt(
                measured.reduce(
                  (s, r) => s + Math.abs(r.actual - r.finish),
                  0,
                ) / measured.length,
              ) +
              " yd across " +
              measured.length +
              " shots."
            : "Save a shot from the planner to start tracking your results."}{" "}
          Stored on this device.
        </p>
        <button
          disabled={!log.length}
          className="primary"
          onClick={() => exportCSV(log)}
        >
          <Download />
          Export CSV
        </button>
        {!!archive.length && (
          <button className="secondary" onClick={() => exportCSV(archive)}>
            Export older records ({archive.length})
          </button>
        )}
      </article>
      {log.map((r, i) => (
        <article key={r.date}>
          <div className="line">
            <b>
              Resort {r.hole} {r.slot && "· Pin " + r.slot} · {r.club}
            </b>
            <small>{new Date(r.date).toLocaleDateString()}</small>
          </div>
          <p>
            {r.dots} dots · {r.aim} · {r.lie} · {r.wind} mph
          </p>
          <p>
            Planned {r.finish} {r.unit} · Actual{" "}
            {r.actual === "" ? "—" : r.actual + " " + r.unit}
          </p>
          <p>{r.note}</p>
          <button
            className="plain"
            onClick={() => {
              if (confirm("Delete this shot?"))
                setLog(all.filter((x) => x !== r));
            }}
          >
            Delete
          </button>
        </article>
      ))}
    </main>
  );
}
function App() {
  const [tab, setTab] = useState(0),
    [prefs, setPrefs] = useState(() => migratePrefs(load("prefs", {}))),
    edition = "resort",
    prefix = "resort-",
    [bag, setBag] = useState(() =>
      restoreBag(load("resort-bag-v2", load("resort-clubs", []))),
    ),
    [unit, setUnit] = useState(() => load("resort-unit", 14)),
    [log, setLog] = useState(() =>
      load("log", []).map((x) => ({ edition: "original", ...x })),
    ),
    [warn, setWarn] = useState(false);
  const [s, set] = useState({ ...initial, mode: prefs.mode, spin: prefs.spin }),
    [green, setGreen] = useState(false),
    [form, setForm] = useState(null);
  const ready = bag.every(
    (c) =>
      !c.enabled ||
      (c.carry > 0 &&
        c.carry <= 500 &&
        c.wind !== "" &&
        c.wind >= 0 &&
        c.wind <= 1.4 &&
        c.roll !== "" &&
        c.roll >= 0 &&
        c.roll <= 100),
  );
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.dark ? "dark" : "light";
    setWarn(
      ![
        save("prefs", prefs),
        save(prefix + "unit", unit),
        save("log", log),
        ready && save("resort-bag-v2", bag),
      ].every(Boolean),
    );
  }, [prefs, bag, unit, log, ready]);
  const h = holes[prefs.hole - 1],
    distance = s.distance ?? target(h, s.mode);
  const go = (i) => {
    setTab(i);
    window.scrollTo(0, 0);
  };
  function change(key, v) {
    set({ ...s, [key]: v, ...(key === "lock" ? { mapY: 0, mapDots: 0 } : {}) });
    if (["mode", "spin"].includes(key)) setPrefs({ ...prefs, [key]: v });
  }
  function toggleWood(enabled) {
    if (bag[s.lock]?.name === "3-Wood" && !enabled) change("lock", "");
    setBag(
      bag.map((c) =>
        c.name === "3-Wood"
          ? { ...restoreBag([c]).find((x) => x.name === c.name), enabled }
          : c,
      ),
    );
  }
  function choose(n) {
    setPrefs({ ...prefs, edition, hole: n });
    set({ ...initial, mode: prefs.mode, spin: prefs.spin });
    setGreen(false);
    go(0);
  }
  const field = (key, label, u = "", min = 0, max = 999) => (
    <Field
      label={label}
      unit={u}
      min={min}
      max={max}
      value={key === "distance" ? distance : s[key]}
      change={(v) => change(key, v)}
    />
  );
  const select = (key, label, values) => (
    <Select
      label={label}
      values={values}
      value={s[key]}
      change={(v) => change(key, key === "slope" ? +v : v)}
    />
  );
  const opts = {
    ...s,
    distance,
    cost: +s.cost,
    angle: +s.angle,
    wind: +s.wind,
  };
  const invalidMap =
    (s.mapY || s.mapDots) &&
    (!s.mapY ||
      !s.mapDots ||
      s.lock === "" ||
      s.mapDots > 4 ||
      (4 * s.mapY) / s.mapDots > 500);
  const shot =
    ready && !invalidMap && s.wind !== "" && s.angle !== "" && solve(opts, bag);
  const valid = green
    ? s.feet > 0 && +s.feet + +s.pace > 0 && unit > 0
    : !!shot;
  const dots = green ? putt(+s.feet, +s.pace, unit) : shot?.dots || 0;
  const direction = green
    ? s.breaks
      ? Math.abs(s.breaks) + " cups " + (s.breaks > 0 ? "left" : "right")
      : "Straight"
    : shot
      ? aim(shot.aim)
      : "";
  const total = green ? dots * unit - s.pace : shot?.total;
  const msg = green
    ? +s.feet + +s.pace > 4 * unit
      ? "Beyond scale. Plan a lag."
      : "Read the last third of the slope first."
    : !shot
      ? ""
      : shot.blocked
        ? "Hazard on this line. Change the target."
        : shot.short
          ? "Beyond range. Pick a shorter landing area."
          : shot.thin
            ? "Little clearance. Try a wider lane."
            : s.spin === "Check" && !shot.check
              ? "Model uses normal release for woods."
              : shot.check && s.slope > 1
                ? "Downhill spin may not stop."
                : s.lie === "Tee"
                  ? h.routes[s.mode]
                  : [
                      "Center of landing area",
                      "Open side of target",
                      "Pin line if clear",
                    ][s.mode];
  const eligible =
    valid &&
    form?.actual > 0 &&
    form?.power >= 2 &&
    form.power <= (green ? 4 : shot.limit) &&
    (green
      ? !s.shortPutt && !s.pace && !s.breaks
      : s.curve === "Straight" &&
        !launchRisk(shot, s) &&
        !s.wind &&
        !s.cost &&
        s.slope === 1 &&
        !shot.check &&
        ["Tee", "Fairway"].includes(s.lie) &&
        !s.mapY);
  const adjusted = green
    ? 0.8 * unit + (0.2 * form?.actual) / form?.power
    : 0.8 * bag[shot?.i]?.carry +
      0.2 * ((4 * form?.actual) / form?.power - bag[shot?.i]?.roll);
  const learning = eligible && adjusted >= 1 && adjusted <= (green ? 100 : 500);
  function record(e) {
    e.preventDefault();
    const entry = {
      date: new Date().toISOString(),
      hole: h.n,
      edition,
      ...opts,
      mode: modes[s.mode],
      lie: green ? "Green" : s.lie,
      wind: green ? 0 : s.wind,
      club: green ? "Putter" : shot.name,
      unit: green ? "ft" : "yd",
      target: green ? s.feet : distance,
      finish: fmt(total),
      dots: fmt(dots, 2),
      aim: direction,
      carry: green ? 0 : fmt(shot.carry),
      roll: green ? fmt(total) : fmt(shot.roll),
      ...form,
      learn: !!(learning && form.learn),
    };
    if (learning && form.learn) {
      if (green) setUnit(+fmt(adjusted, 3));
      else
        setBag(
          bag.map((c, i) =>
            i === shot.i ? { ...c, carry: +fmt(adjusted, 3) } : c,
          ),
        );
    }
    setLog([entry, ...log]);
    setForm(null);
    go(2);
  }
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    function update() {
      setCompact(window.scrollY > 310);
    }
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const plan = (
    <main>
      {compact && valid && (
        <button
          className="compact"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <b>
            {green ? "Putter" : shot.name} · {fmt(dots, 2)} dots
          </b>
          <span>{direction}</span>
          <b>
            {green
              ? "Putt"
              : shot.blocked || shot.short
                ? shot.risk
                : shot.check
                  ? "Check"
                  : "Normal"}
          </b>
        </button>
      )}
      <div className="heading">
        <div>
          <small>SWITCH 2 · SPORTS RESORT · 27 HOLES</small>
          <h1>Shot planner</h1>
        </div>
        <button className="plain" onClick={() => choose(h.n)}>
          <RotateCcw size={16} />
          Reset
        </button>
      </div>
      <div className="layout">
        <section>
          <div className="holes">
            <button
              aria-label="Previous hole"
              onClick={() => choose(h.n === 1 ? holes.length : h.n - 1)}
            >
              <ChevronLeft />
            </button>
            <div className="select">
              <select
                aria-label="Hole"
                value={h.n}
                onChange={(e) => choose(+e.target.value)}
              >
                {["Resort", "Classic", "Special"].map((name, i) => (
                  <optgroup
                    key={name}
                    label={name + " · " + (9 * i + 1) + "–" + (9 * i + 9)}
                  >
                    {holes.slice(9 * i, 9 * i + 9).map((o) => (
                      <option key={o.n} value={o.n}>
                        Hole {o.n} · {o.t}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>
            <b>Par {h.p}</b>
            <button
              aria-label="Next hole"
              onClick={() => choose((h.n % holes.length) + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="hero">
            <Course />
            <div className="result">
              <div className="eyebrow">
                {valid ? "ESTIMATED SHOT" : "CHECK INPUTS"}
              </div>
              {valid ? (
                <>
                  <h2>
                    {green
                      ? "Putter"
                      : shot.name.length === 2
                        ? shot.name[0] + " Iron"
                        : shot.name}
                  </h2>
                  <div className="numbers">
                    {fmt(dots, 2)} <span>dots</span>　{fmt(dots * 25, 0)}
                    <span>%</span>
                  </div>
                  <Meter dots={dots} limit={green ? 4 : shot.limit} />
                  <div className="aim">
                    <Target size={17} /> {direction} ·{" "}
                    {green ? "Putt" : shot.check ? "Backspin" : "Normal"}
                  </div>
                </>
              ) : (
                <p>
                  {!ready
                    ? "Check club settings."
                    : invalidMap
                      ? "Lock a club and enter both map values."
                      : !distance
                        ? "Enter your live target distance."
                        : "Check distance, direction and wind."}
                </p>
              )}
            </div>
          </div>
          {valid && (
            <div className="strip">
              {(green
                ? [
                    ["Play as", fmt(+s.feet + +s.pace) + " ft"],
                    ["Scale", unit + " ft/dot"],
                    ["Limit", "4 dots"],
                  ]
                : [
                    ["Carry", fmt(shot.carry) + " yd"],
                    ["Roll", fmt(shot.roll) + " yd"],
                    ["Aim offset", fmt(shot.gaps, 2) + " gaps"],
                  ]
              ).map(([l, v]) => (
                <div key={l}>
                  <small>{l}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          )}
          {valid && (
            <div className="hint">
              {!green && (
                <b className={shot.blocked || shot.short ? "red" : ""}>
                  {shot.risk}
                </b>
              )}
              {msg}
            </div>
          )}
          {!green && shot && <Squares s={s} shot={shot} />}
          <div className="segments">
            {["Flight", "Putt"].map((v, i) => (
              <button
                key={v}
                aria-pressed={green === !!i}
                onClick={() => setGreen(!!i)}
              >
                {v}
              </button>
            ))}
          </div>
          {green ? (
            <article>
              <h2>Green read</h2>
              <Putting {...{ s, change }} />
              <div className="pair">
                {field("feet", "To cup", "ft", 0.1)}
                {field("pace", "Pace adjustment", "ft", -100)}
              </div>
              {field("breaks", "Break in cups (+ right)", "", -50, 50)}
              <p>
                Check the green overlay. Add pace uphill, subtract downhill.
                Enter the expected break and aim the opposite way. Use the
                visible dots first.
              </p>
            </article>
          ) : (
            <>
              <div className="pair">
                {field("distance", "Target finish", "yd", 1)}
                {select("lie", "Ball lie", lies)}
              </div>
              <p className="micro">
                {s.distance === null ? (
                  distance ? (
                    "Example distance. Replace with your live target."
                  ) : (
                    "No verified yardage. Enter your live distance."
                  )
                ) : (
                  <button
                    className="plain"
                    onClick={() => change("distance", null)}
                  >
                    Use route distance
                  </button>
                )}
              </p>
              <div className="segments">
                {modes.map((m, i) => (
                  <button
                    key={m}
                    aria-pressed={s.mode === i}
                    onClick={() => change("mode", i)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
        <section>
          {!green && (
            <>
              <article className="wind">
                <div className="line">
                  <h2>
                    <Wind /> Wind
                  </h2>
                  <button className="plain" onClick={() => change("wind", 0)}>
                    Calm
                  </button>
                </div>
                <div className="windgrid">
                  <Compass angle={s.angle} set={(a) => change("angle", a)} />
                  <div className="speed">
                    <label>
                      Speed
                      <input
                        aria-label="Wind speed"
                        type="number"
                        inputMode="numeric"
                        value={s.wind}
                        min="0"
                        max="60"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          change(
                            "wind",
                            e.target.value === "" ? "" : +e.target.value,
                          )
                        }
                      />
                      mph
                    </label>
                    <div className="pair">
                      {[-1, 1].map((x) => (
                        <button
                          key={x}
                          aria-label={
                            x === 1 ? "Increase wind" : "Decrease wind"
                          }
                          onClick={() =>
                            change(
                              "wind",
                              Math.max(0, Math.min(60, +s.wind + x)),
                            )
                          }
                        >
                          {x === 1 ? <Plus /> : <Minus />}
                        </button>
                      ))}
                    </div>
                    {field("angle", "Angle", "°", 0, 359.99)}
                  </div>
                </div>
                <div className="presets hudPresets">
                  {levels.map((x) => (
                    <button
                      key={x}
                      aria-pressed={s.wind === x}
                      onClick={() => change("wind", x)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <p>
                  Face your target and copy the upper arrow. ↑ helps, ↓ hurts, →
                  pushes right.
                </p>
                <details>
                  <summary>Wind levels · green squares</summary>
                  <Select
                    label="Tutorial level (m/s)"
                    value={levels.indexOf(+s.wind)}
                    values={[
                      [-1, "Custom mph"],
                      ...levels.map((v, i) => [i, i + " · " + v + " mph"]),
                    ]}
                    change={(i) => {
                      if (+i >= 0) change("wind", levels[+i]);
                    }}
                  />
                  <p>
                    Presets are observed HUD readings. Level mapping is
                    inferred. Other values use the nearest preset up to 33 mph.
                    Blue 1–5, yellow 6–10, red 11–15. The tutorial treats 6 to 9
                    mph as level 3 to 4, about 33% more. Yard estimates still
                    use entered mph.
                  </p>
                  <p>
                    Count every light and dark stripe from the initial cup line.
                    Near-full crosswind squares per level from lesson 7 · 9I
                    1–2, 7I 1.25–2.5, 5I 1.5–3, 3I and longer 2–3. Allow
                    separately for bounce. See Guide for examples.
                  </p>
                </details>
              </article>
              <article>
                <div className="pair">
                  {select("spin", "Spin", ["Auto", "Normal", "Check"])}
                  {select("lock", "Club", [
                    ["", "Auto"],
                    ...bag.flatMap((c, i) => (c.enabled ? [[i, c.name]] : [])),
                  ])}
                </div>
                {shot && (
                  <details>
                    <summary>Compare clubs · {distance} yd</summary>
                    <p>
                      Tap a club to lock it. Each row uses the same wind, lie
                      and hazard limits. Only the current lock uses your map
                      override.
                    </p>
                    {bag.map((c, i) => {
                      if (!c.enabled) return null;
                      const alt = solve(
                        {
                          ...opts,
                          lock: i,
                          mapY: String(i) === String(s.lock) ? opts.mapY : 0,
                        },
                        bag,
                      );
                      return (
                        alt && (
                          <button
                            key={c.name}
                            className="compare"
                            aria-pressed={shot.i === i}
                            onClick={() => {
                              if (String(i) !== String(s.lock))
                                change("lock", String(i));
                            }}
                          >
                            <b>{c.name}</b>
                            <span>
                              {fmt(alt.dots, 2)} dots · {aim(alt.aim)}
                              <br />
                              {fmt(alt.carry)} carry · {fmt(alt.total)} total
                            </span>
                            <small>{alt.risk}</small>
                          </button>
                        )
                      );
                    })}
                  </details>
                )}
                <Swing {...{ s, shot, h, change, select, field }} />
                <details>
                  <summary>Slopes & hazards</summary>
                  <div className="pair">
                    {field("cost", "Uphill cost ±", "yd", -500)}
                    {select("slope", "Landing slope", [
                      [1, "Flat"],
                      [0.5, "Uphill"],
                      [1.5, "Downhill"],
                    ])}
                    {field("front", "Must carry", "yd")}
                    {field("back", "Stop before", "yd")}
                    {field("side", "Side room", "yd")}
                    {field("flag", "To flag", "yd")}
                    {field("offset", "Route vs flag", "°", -180, 180)}
                  </div>
                  <p>
                    Measure edges from the ball. Zero skips a limit. Enter
                    effective extra yards uphill, negative downhill.
                  </p>
                  {s.flag > 0 && shot && (
                    <b>
                      Estimated leave{" "}
                      {fmt(
                        Math.sqrt(
                          Math.max(
                            0,
                            s.flag ** 2 +
                              total ** 2 -
                              2 *
                                s.flag *
                                total *
                                Math.cos((s.offset * Math.PI) / 180),
                          ),
                        ),
                      )}{" "}
                      yd
                    </b>
                  )}
                </details>
                <details>
                  <summary>Map scale & pin notes</summary>
                  <p>
                    Lock a club first. Enter a known map distance and its dot
                    value for a temporary scale.
                  </p>
                  <div className="pair">
                    {field("mapY", "Map distance", "yd")}
                    {field("mapDots", "At dots", "", 0, 4)}
                    {["tee", "pin"].map((k) => (
                      <label key={k}>
                        {k === "tee" ? "Tee tag" : "Pin tag"}
                        <input
                          className="search"
                          value={s[k]}
                          onChange={(e) => change(k, e.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                </details>
                <details>
                  <summary>Compare routes</summary>
                  {modes.map((m, i) => {
                    let d = s.distance ?? target(h, i),
                      o =
                        ready &&
                        solve(
                          { ...opts, mode: i, distance: d, lock: "", mapY: 0 },
                          bag,
                        );
                    return (
                      o && (
                        <p key={i}>
                          <b>
                            {m} · {d} yd · {o.name} · {fmt(o.dots, 2)} ·{" "}
                            {aim(o.aim)}
                          </b>
                          <br />
                          {h.routes[i]} · {o.risk}
                        </p>
                      )
                    );
                  })}
                  <p>
                    Auto club comparison. Custom yardage applies to every line.
                  </p>
                </details>
              </article>
            </>
          )}
          <article>
            {select("slot", "Pin notebook", [
              ["", "No pin assigned"],
              ...range(6).map((i) => [String(i + 1), "Pin " + (i + 1)]),
            ])}
            <p>
              Use your own six labels per hole. The tutorial reports six
              placements. Coordinates are unverified.
            </p>
            {s.slot &&
              log
                .filter(
                  (x) => currentShot(x) && x.hole === h.n && x.slot === s.slot,
                )
                .slice(0, 3)
                .map((x, i) => (
                  <p key={i}>
                    {x.club} · {x.dots} dots · {x.wind} mph · {x.angle}° ·{" "}
                    {x.actual || "—"} {x.unit} actual · {x.note}
                  </p>
                ))}
          </article>
          <button
            className="primary"
            disabled={!valid}
            onClick={() =>
              setForm({
                actual: "",
                miss: "",
                power: "",
                note: "",
                learn: false,
              })
            }
          >
            <BookmarkPlus size={19} />
            Save shot
          </button>
          <article>
            <h2>
              <MapPin /> {h.group}
            </h2>
            <p>{h.note}</p>
            <MatchNotes hole={h.n} wind={s.wind} />
            <MatchFilm hole={h.n} wind={s.wind} />
            {!green && shot && (
              <>
                <p>
                  From the target line, move {fmt(Math.abs(shot.drift))} yd{" "}
                  {shot.drift > 0 ? "left" : "right"} at landing depth. One gap
                  is one map dot spacing. Finish {fmt(total)} yd. Stress
                  allowance ±{fmt(shot.margin)} yd.
                </p>
                <p>
                  Modeled {shot.name} reach with entered limits at this angle ·{" "}
                  {windBands(opts, bag, shot.i) || "No fit"} mph. Unentered
                  hazards are ignored.
                </p>
              </>
            )}
            <p>
              Low confidence until calibrated. Verify the live dot scale and
              first bounce.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
  return (
    <>
      <header>
        <div>
          <div className="brand">
            <span>
              <Flag fill="currentColor" size={21} />
            </span>
            Fairway <small className="resortBadge">RESORT</small>
          </div>
          <nav>
            {nav.map(([title, Icon], i) => (
              <button key={i} aria-pressed={i === tab} onClick={() => go(i)}>
                <Icon size={20} />
                {title}
              </button>
            ))}
          </nav>
          <button
            className="theme"
            aria-label="Toggle theme"
            onClick={() => setPrefs({ ...prefs, dark: !prefs.dark })}
          >
            {prefs.dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {warn && (
        <p role="alert">
          Check calibration or local storage. Changes may be temporary.
        </p>
      )}
      {
        [
          plan,
          <Guide {...{ choose, bag, unit }} />,
          <Log log={log} setLog={setLog} />,
          <Settings {...{ bag, setBag, unit, setUnit, toggleWood }} />,
        ][tab]
      }
      {form && (
        <div className="overlay">
          <form onSubmit={record}>
            <h2>Record hole {h.n}</h2>
            <p>
              {green ? "Putter" : shot.name} · {fmt(dots, 2)} dots · {direction}
            </p>
            {["actual", "miss", "power"].map((k, i) => (
              <Field
                key={k}
                label={
                  ["Actual forward finish", "Right miss ±", "Actual dots"][i]
                }
                min={i === 1 ? -999 : 0}
                max={i === 2 ? (green ? 4 : shot.limit) : 999}
                value={form[k]}
                change={(v) => setForm({ ...form, [k]: v })}
                unit={i === 2 ? "" : green ? "ft" : "yd"}
              />
            ))}
            <label>
              Notes
              <input
                className="search"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </label>
            <label>
              <input
                type="checkbox"
                disabled={!learning}
                checked={!!learning && form.learn}
                onChange={(e) => setForm({ ...form, learn: e.target.checked })}
              />{" "}
              Update calibration from this clean shot
            </label>
            <p>
              Requires a level, calm, normal shot with at least 2 actual dots
              and measured finish. Blends in 20%.
            </p>
            <div className="pair">
              <button type="button" onClick={() => setForm(null)}>
                Cancel
              </button>
              <button className="primary">Save</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
