// HUD values seen in NWN Aidan match previews. The level assignment follows the tutorial.
export const levels = [
  0, 2, 4, 6, 9, 11, 13, 15, 17, 20, 22, 24, 26, 29, 31, 33,
];
export function nearestLevel(mph) {
  return levels.reduce(
    (best, v, i) =>
      Math.abs(mph - v) < Math.abs(mph - levels[best]) ? i : best,
    0,
  );
}
export function windRead(mph, angle, club) {
  if (
    mph === "" ||
    angle === "" ||
    mph < 0 ||
    mph > 33 ||
    angle < 0 ||
    angle >= 360
  )
    return null;
  const level = nearestLevel(mph);
  const band =
    level === 0 ? "Calm" : level <= 5 ? "Blue" : level <= 10 ? "Yellow" : "Red";
  const cross = level * Math.sin((angle * Math.PI) / 180);
  const range = {
    "9I": [1, 2],
    "7I": [1.25, 2.5],
    "5I": [1.5, 3],
    "3I": [2, 3],
    "3-Wood": [2, 3],
    Driver: [2, 3],
  }[club];
  const squares = range?.map(
    (v) => Math.round(v * Math.abs(cross) * 100) / 100,
  );
  return {
    level,
    band,
    squares,
    side: Math.abs(cross) < 1e-6 ? "" : cross > 0 ? "left" : "right",
  };
}
export function launchRisk(shot, s) {
  return (
    !!shot &&
    !shot.check &&
    (s.transfer || (shot.name === "Driver" && shot.dots < 4) || s.slope === 0.5)
  );
}
