export const clubs = [
  "Wedge",
  "9I",
  "8I",
  "7I",
  "6I",
  "5I",
  "4I",
  "3I",
  "Spoon",
  "Driver",
].map((name, i) => ({
  name,
  carry: [80, 100, 115, 130, 145, 160, 180, 200, 220, 245][i],
  wind: [0.75, 0.72, 0.69, 0.66, 0.63, 0.6, 0.57, 0.54, 0.48, 0.42][i],
  roll: [3, 4, 4, 5, 5, 6, 7, 8, 12, 16][i],
  canCheck: i < 8,
}));
export const lies = ["Tee", "Fairway", "Rough", "Bunker", "Fringe"];
export function cap(i, lie) {
  return lie === "Rough"
    ? 3
    : lie === "Bunker"
      ? i === 0
        ? 3
        : i < 8
          ? 2
          : 1
      : 4;
}
export function chooseClub(options, lie, lock) {
  if (lock !== "" && lock != null) return options[Number(lock)];
  const pool = options.filter((o) => o.i < 8 || lie !== "Bunker");
  return (
    pool.find((o) => !o.short && !o.blocked) ||
    pool.find((o) => !o.short) ||
    pool.reduce((a, b) => (a.total >= b.total ? a : b))
  );
}
