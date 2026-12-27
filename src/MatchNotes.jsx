import React from "react";
import rounds from "./rounds.json";

function watch(id, t) {
  return (
    <a href={`https://youtu.be/${id}?t=${t}`} target="_blank" rel="noreferrer">
      {Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")} ↗
    </a>
  );
}
export function MatchNotes({ hole, wind }) {
  const distance = (w) =>
    w == null || wind == null ? Infinity : Math.abs(w - wind);
  const notes = rounds.notes
    .filter((n) => n.hole === hole)
    .sort((a, b) => distance(a.wind) - distance(b.wind));
  const visits = rounds.clips
    .filter((c) => c[2] === hole)
    .sort((a, b) => distance(a[4]) - distance(b[4]));
  return (
    <details className="roundNotes">
      <summary>
        Hole {hole} · Aidan’s decisions ({notes.length})
      </summary>
      <p>
        {wind != null && "Closest wind speeds first. "}Check the arrow, tee, pin
        and lie before copying a shot. Speeds are preview estimates. Power calls
        can describe intent.
      </p>
      {notes.map((n) => (
        <section key={n.id + n.seconds}>
          <b>
            {n.stage} · {n.wind} mph · M{n.video} {watch(n.id, n.seconds)}
          </b>
          <p>{n.plan}</p>
          <p>
            <strong>Result</strong>　{n.outcome}
          </p>
        </section>
      ))}
      <details>
        <summary>All {visits.length} visits · approximate starts</summary>
        {visits.map(([j, id, , t, w]) => (
          <div key={id}>
            Match {j} · {w == null ? "Unknown" : w + " mph"} {watch(id, t)}
          </div>
        ))}
      </details>
    </details>
  );
}
