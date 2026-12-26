import React from "react";
import { windRead, launchRisk } from "./services/coaching";
const chapters = [
  [
    14,
    "Straight shots",
    "Stand comfortably with one or two hands. Try one hand swinging across your body, arm out and thumb forward. Set neutral there. For a recurring miss, turn toward the miss when resetting and keep your usual swing.",
  ],
  [
    97,
    "Predictable rollout",
    "On Switch and Switch 2, lift slowly until the white backswing line hovers at your intended dots. Keep a smooth tempo through impact. Even on a chip, finish fully to avoid accidental spin.",
  ],
  [
    182,
    "Putting",
    "Imagine rolling a ball gently from the shoulder with a quiet wrist. Picture it just passing the cup. Let the slope work. The creator reports some automatic pace correction. His 30 ft left-breaking example used about two dots aimed well right. A slight uphill example also took two dots. Check your own scale.",
  ],
  [
    370,
    "Backspin",
    "Reset with the arm extended as for driver. Hover at the same dots. Stop well before the reset position and recoil a little. Practice the gap first, then tune braking to power. The creator prefers maximum spin for consistency. Measure how far it pulls back.",
  ],
  [
    480,
    "Intentional curves",
    "Reset normally, twist away from the desired curve and reset again. Swing naturally. Try a few rehearsals and increase the twist if needed. On hole 7 the creator used default aim and a full driver with maximum left curve to reach the far fairway. Check the wind and trees first.",
  ],
  [
    564,
    "Launch roll",
    "A low first bounce can skim into a long roll instead of bouncing again. Partial driver, a rough-to-smooth transition or an uphill landing can contribute. The underlying friction explanation is speculative. With a tree blocking every higher line, a short low drive catching rough just before the green may skim onto it. Save this gamble for recovery.",
  ],
  [
    745,
    "Wind and green squares",
    "Start at untouched aim. The dark stripe runs from ball to cup and resets each lie, including putts. Count every light and dark stripe. Dark to dark is two squares. Enable Zoom in System Settings → Accessibility and double-press HOME for a closer view. Zoom adds no detail. On hole 1 the creator used 2 × 1.25 = 2.5 squares for a 4 mph example, one dark interval plus half a square. That pin and line matter.",
  ],
];
export function Lessons() {
  return (
    <article>
      <h2>Seven lessons · NWN Aidan</h2>
      <p>
        Player techniques for Switch Sports Resort. Test them in practice before
        using them in ranked play.
      </p>
      {chapters.map(([t, title, body], i) => (
        <details key={t}>
          <summary>
            {i + 1} · {title}
          </summary>
          <p>{body}</p>
          <a
            href={"https://www.youtube.com/watch?v=iHAGdN7Pv7A&t=" + t + "s"}
            target="_blank"
            rel="noreferrer"
          >
            Watch at {Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")}
          </a>
        </details>
      ))}
      <p>
        Build a pin notebook by saving results for each layout. Compare lines
        against stronger players in{" "}
        <a href="https://discord.gg/nssrgolf">the golf community</a> and review
        the creator’s match footage from the linked channel.
      </p>
    </article>
  );
}
export function Squares({ s, shot }) {
  const w = windRead(s.wind, s.angle, shot.name);
  if (!s.wind) return null;
  if (!w) return <p>Outside the tutorial wind range. Stress estimate only.</p>;
  const full = shot.dots >= 3;
  return (
    <div className="read">
      <b>
        {w.band} · level ≈ {w.level}
      </b>
      　
      {!w.side ? (
        "No level-based side push"
      ) : !w.squares ? (
        "No club square data"
      ) : !full ? (
        "Partial swing · skip square rule"
      ) : s.curve !== "Straight" ? (
        "Curve · skip square rule"
      ) : (
        <>
          <strong>
            {w.squares.join("–")} squares {w.side}
          </strong>
          <br />
          From the cup line on near-full approaches only.{" "}
          {s.cost < 0
            ? "Favor the high end downhill."
            : s.cost > 0
              ? "Favor the low end uphill."
              : shot.dots >= 3.9
                ? "Try the high end at full power."
                : "Start lower for less airtime."}{" "}
          Use instead of degrees or gaps. Diagonals are projected.
        </>
      )}
    </div>
  );
}
export function Swing({ s, shot, h, change, select, field }) {
  const curve = s.curve !== "Straight";
  return (
    <>
      {curve && (
        <p className="red">
          Straight baseline only. Curve distance and drift are unmodeled.
        </p>
      )}
      {launchRisk(shot, s) && (
        <p className="red">
          Skim risk · rollout may exceed the estimate.{" "}
          {s.back > 0
            ? "Back hazard entered. Change the landing zone."
            : "Try a higher approach to level turf."}
        </p>
      )}
      <details open={curve || !!shot?.check || s.rollback > 0}>
        <summary>Swing coach · {shot?.check ? "Backspin" : "Release"}</summary>
        <div className="pair">
          {select("bias", "Usual miss", ["Straight", "Left", "Right"])}
          {select("curve", "Wanted curve", ["Straight", "Left", "Right"])}
        </div>
        <p>
          {curve
            ? "Reset normally, twist " +
              (s.curve === "Left" ? "right" : "left") +
              " and reset again. Rehearse before swinging naturally."
            : s.bias === "Straight"
              ? "Reset with your arm extended and thumb forward."
              : "At reset turn slightly " +
                s.bias.toLowerCase() +
                " toward your usual miss. Swing naturally."}{" "}
          {shot && "Hover the white line at " + shot.dots.toFixed(2) + " dots."}{" "}
          {shot?.check
            ? "Stop well before neutral and recoil slightly."
            : "Follow through smoothly, even on chips."}
        </p>
        {h.n === 7 && (
          <p>
            Practice option from default aim · full driver, reset twisted fully
            right for maximum left curve. Check the far fairway first.
          </p>
        )}
        {(shot?.check || s.rollback > 0) && (
          <>
            {field("rollback", "Measured pullback", "yd", 0, 100)}
            <p>
              Applied to checked shots only. Use your own maximum-spin result.
              Zero assumes a stop at landing.
            </p>
          </>
        )}
        <label className="tick">
          <input
            type="checkbox"
            checked={s.transfer}
            onChange={(e) => change("transfer", e.target.checked)}
          />{" "}
          Rough first bounce onto smoother turf
        </label>
      </details>
    </>
  );
}
export function Putting({ s, resort, change }) {
  return (
    <>
      <p>
        Rock the shoulder with a quiet wrist. Roll just past the cup and let the
        slope work.
      </p>
      <label className="tick">
        <input
          type="checkbox"
          checked={s.shortPutt}
          onChange={(e) => change("shortPutt", e.target.checked)}
        />{" "}
        Very short sidehill putt
      </label>
      {s.shortPutt && (
        <p>
          {resort
            ? "Optional alternative · try about one dot, just outside the " +
              (s.breaks > 0 ? "left" : s.breaks < 0 ? "right" : "high") +
              " lip. This replaces the standard read above."
            : "Allow a wider break. The original Switch may reduce a firm stroke to around half a dot."}
        </p>
      )}
    </>
  );
}
