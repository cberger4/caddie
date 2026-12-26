import data from "../db.json" with { type: "json" };
export const original = data.holes;
function special(n, p, t, y, note, ...routes) {
  return {
    n,
    p,
    t,
    y,
    note: note + " Map-based suggestions [49–51]. Check the live yardage.",
    group: "Special / " + (n - 18),
    routes,
  };
}
export const resort = [
  ...original.slice(0, 18),
  special(
    19,
    4,
    "Left elbow",
    366,
    "Reported 366 yd. The turn tightens near sand on the right.",
    "Stop in the broad lane before the bend",
    "Target the stripe left of the right trap",
    "Cut inside only if a helping wind clears the corner",
  ),
  special(
    20,
    3,
    "Pond behind",
    168,
    "Downhill with sand on both sides. Water punishes a long bounce.",
    "Center of the front half",
    "Land between the traps with room to roll",
    "Check near the flag only with room behind",
  ),
  special(
    21,
    5,
    "Cliff elbow",
    494,
    "Reported 492–496 yd. The approach turns right across water.",
    "Hold the broad left fairway",
    "Set up a spoon from the elbow",
    "Try for two only with a clear carry to the narrow green",
  ),
  special(
    22,
    3,
    "Pond carry",
    195,
    "Downhill over water. Check the far bank and left bunker.",
    "Take the widest center stripe beyond water",
    "Land right of the left trap",
    "Use a checked iron if it clears the bank",
  ),
  special(
    23,
    5,
    "Waterfall bend",
    0,
    "Longer version of original 20. The tee moved back. Plan three shots around the cliff.",
    "Follow the left lane around the bend",
    "Stay left of right sand to open the narrow approach",
    "Cut the bend only with verified clearance over the cliff",
  ),
  {
    ...original[18],
    n: 24,
    group: "Special / 6",
    note: "Original 19 layout. Measure the far bank again before trying the green. [49]",
  },
  special(
    25,
    4,
    "Hourglass",
    0,
    "Original 21 layout. Paired sand narrows the straight lane.",
    "Stop before the pinch",
    "Use the central stripe between traps",
    "Carry both traps only with space to release",
  ),
  special(
    26,
    3,
    "Target island",
    null,
    "Water surrounds this green. Enter the displayed distance to start.",
    "Aim at the island center",
    "Clear the front lip and check the back edge",
    "Play for the pin only with space on both sides",
  ),
  special(
    27,
    5,
    "Volcano islands",
    594,
    "Reported 594 yd. Check each water crossing and watch for trees blocking the next line.",
    "Center of the first island",
    "Pick the widest stripe with a view of the next island",
    "Skip a section only if the full water gap clears",
  ),
];
export function switchHole(n, toResort) {
  if (n <= 18) return n;
  return toResort
    ? { 19: 24, 20: 23, 21: 25 }[n] || 1
    : { 24: 19, 23: 20, 25: 21 }[n] || 1;
}
