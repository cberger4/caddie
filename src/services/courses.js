import data from "../db.json" with { type: "json" };
export const resort = data.holes;
export function migratePrefs(saved) {
  const old = saved?.hole ?? 1;
  const n =
    saved?.edition === "resort"
      ? old
      : ({ 19: 24, 20: 23, 21: 25 }[old] ?? old);
  return {
    dark: false,
    mode: 1,
    spin: "Auto",
    ...saved,
    edition: "resort",
    hole: resort.some((h) => h.n === n) ? n : 1,
  };
}
