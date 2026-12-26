// Estimated starting scales. Only calibrated fields may be restored from storage.
export const clubs = [
  ["Wedge", 80, 0.75, 3, true],
  ["9I", 100, 0.72, 4, true],
  ["7I", 130, 0.66, 5, true],
  ["5I", 160, 0.6, 6, true],
  ["3I", 200, 0.54, 8, true],
  ["3-Wood", 220, 0.48, 12, false],
  ["Driver", 245, 0.42, 16, false],
].map(([name, carry, wind, roll, canCheck]) => ({
  name,
  carry,
  wind,
  roll,
  canCheck,
  enabled: true,
}));
export function restoreBag(saved) {
  return clubs.map((c) => {
    const prev = Array.isArray(saved) && saved.find((x) => x?.name === c.name);
    if (!prev) return { ...c };
    const valid = (k, max) =>
      Number.isFinite(prev[k]) && prev[k] >= 0 && prev[k] <= max;
    return {
      ...c,
      carry: valid("carry", 500) && prev.carry > 0 ? prev.carry : c.carry,
      wind: valid("wind", 1.4) ? prev.wind : c.wind,
      roll: valid("roll", 100) ? prev.roll : c.roll,
      enabled: c.name !== "3-Wood" || prev.enabled !== false,
    };
  });
}
export function currentShot(x) {
  return (
    x.edition === "resort" &&
    (x.club === "Putter" || clubs.some((c) => c.name === x.club))
  );
}
export const lies = ["Tee", "Fairway", "Rough", "Bunker", "Fringe"];
export function cap(i, lie, club = clubs[i]) {
  if (lie === "Rough") return 3;
  if (lie !== "Bunker") return 4;
  return club?.name === "Wedge" ? 3 : club?.canCheck ? 2 : 1;
}
export function chooseClub(options, lie, lock) {
  if (lock !== "" && lock != null)
    return options.find((o) => o.i === Number(lock)) ?? null;
  const pool = options.filter((o) => lie !== "Bunker" || o.canCheck);
  if (!pool.length) return null;
  return (
    pool.find((o) => !o.short && !o.blocked && !o.thin) ||
    pool.find((o) => !o.short && !o.blocked) ||
    pool.find((o) => !o.short) ||
    pool.reduce((a, b) => (a.total >= b.total ? a : b))
  );
}
