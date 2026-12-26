import { clubs, cap, chooseClub } from "./clubs.js";
export const modes = ["Protect", "Compete", "Attack"];
export function target(h, m) {
  return h.p === 3
    ? h.y
    : h.t === "Split river"
      ? [155, 220, 245][m]
      : h.p === 5
        ? [205, 240, 260][m]
        : [180, 220, 245][m];
}
export function putt(feet, pace, unit) {
  return Math.min(4, Math.max(0, (feet + pace) / unit));
}
export function solve(input, bag = clubs) {
  const {
    distance,
    wind = 0,
    angle = 0,
    lie = "Tee",
    cost = 0,
    slope = 1,
    front = 0,
    back = 0,
    side = 0,
    spin = "Auto",
    rollback = 0,
    lock = "",
    mode = 1,
  } = input;
  if (!(
    distance > 0 &&
    distance <= 999 &&
    wind >= 0 &&
    wind <= 60 &&
    angle >= 0 &&
    angle < 360 &&
    distance + cost > 0 &&
    Math.min(front, back, side, rollback) >= 0
  ))
    return null;
  const rad = (angle * Math.PI) / 180;
  const options = bag.map(
    ({ carry: base, wind: rate, roll, canCheck, name }, i) => {
      if (input.mapY > 0 && input.mapDots > 0 && String(lock) === String(i))
        base = (4 * input.mapY) / input.mapDots;
      const limit = cap(i, lie, bag[i]),
        check =
          canCheck &&
          (spin === "Check" ||
            (spin === "Auto" && back > 0 && back - distance < 9));
      // Wind ratios relative to flat carry. Cancel the transverse component before solving range.
      const y = (wind * Math.cos(rad) * rate) / 100,
        x = (wind * Math.sin(rad) * rate) / 100;
      const aim = -Math.asin(x),
        forward = Math.cos(aim) + y,
        run = (check ? 0 : roll * slope) / base;
      const pull = check ? +rollback : 0;
      const dots = Math.min(
          limit,
          (4 * (distance + cost + pull)) / (base * (forward + run)),
        ),
        flat = (base * dots) / 4;
      const carry = Math.max(0, flat * forward - cost),
        total = Math.max(0, carry + flat * run - pull),
        far = Math.max(carry, total),
        drift = x * flat;
      const margin = flat * 0.002 * wind + base / 40,
        short = total < distance - 0.001,
        blocked =
          (front > 0 && Math.min(carry, total) <= front) ||
          (back > 0 && far >= back);
      const thin =
        (front > 0 && Math.min(carry, total) - front <= margin) ||
        (back > 0 && back - far <= margin) ||
        (side > 0 && side <= margin);
      return {
        i,
        name,
        canCheck,
        dots,
        limit,
        aim: (aim * 180) / Math.PI,
        drift,
        gaps: (Math.abs(drift) * 4) / base,
        carry,
        total,
        roll: total - carry,
        margin,
        short,
        blocked,
        thin,
        check,
        risk: blocked
          ? "Blocked"
          : short
            ? "Short"
            : thin || wind >= 20 || !["Tee", "Fairway"].includes(lie)
              ? "High risk"
              : mode === 2
                ? "Aggressive"
                : "Review",
      };
    },
  );
  return chooseClub(
    options.filter(
      (o) => bag[o.i].enabled !== false && clubs.some((c) => c.name === o.name),
    ),
    lie,
    lock,
  );
}
export function windBands(input, bag, i) {
  const bands = [];
  for (let wind = 0; wind <= 60; wind++) {
    const o = solve({ ...input, lock: i, wind }, bag);
    if (o && !o.blocked && !o.thin && !o.short) {
      let last = bands.at(-1);
      if (last && last[1] === wind - 1) last[1] = wind;
      else bands.push([wind, wind]);
    }
  }
  return bands.map(([a, b]) => (a === b ? String(a) : a + "–" + b)).join(", ");
}
