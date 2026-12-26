import React from "react";
import aces from "./aces.json";
export function MatchFilm({ hole, wind }) {
  const examples = aces.filter((x) => !hole || x.hole === hole);
  if (!examples.length) return null;
  if (hole)
    examples.sort((a, b) => Math.abs(a.wind - wind) - Math.abs(b.wind - wind));
  return (
    <details className="film">
      <summary>
        {hole ? "Hole " + hole + " · " : ""}NWN Aidan · {examples.length} ace{" "}
        {examples.length === 1 ? "sequence" : "sequences"}
      </summary>
      <p>
        From 10-second YouTube previews. Each result banner was visible. The
        last club shown and approximate meter fill may be from practice. Pin,
        spin and exact aim are unresolved. Use these clips for comparison only.
      </p>
      {examples.map((x) => (
        <div className="clip" key={x.id + x.result}>
          <b>
            Hole {x.hole} · {x.wind} mph {x.direction} · {x.club}
          </b>
          <p>
            {x.bar ? "Visible bar ≈ " + x.bar.toFixed(1) + " dots. " : ""}
            {x.note}
          </p>
          <a
            href={
              "https://www.youtube.com/watch?v=" +
              x.id +
              "&t=" +
              (x.result - 30) +
              "s"
            }
            target="_blank"
            rel="noreferrer"
          >
            Watch setup ↗ · result near {Math.floor(x.result / 60)}:
            {String(x.result % 60).padStart(2, "0")}
          </a>
        </div>
      ))}
    </details>
  );
}
