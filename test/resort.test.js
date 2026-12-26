import test from "node:test";
import assert from "node:assert/strict";
import { resort, migratePrefs } from "../src/services/courses.js";
import { solve, target } from "../src/services/shots.js";
import { levels, windRead, launchRisk } from "../src/services/coaching.js";
test("Edition mapping and expanded course", () => {
  assert.equal(resort.length, 27);
  assert.deepEqual(
    resort.slice(18).map((h) => h.p),
    [4, 3, 5, 3, 5, 4, 4, 3, 5],
  );
  for (const [old, n] of [
    [19, 24],
    [20, 23],
    [21, 25],
  ]) {
    assert.equal(migratePrefs({ hole: old }).hole, n);
    assert.equal(migratePrefs({ hole: old, edition: "resort" }).hole, old);
  }
  assert.equal(target(resort[25], 1), null);
  assert.equal(target(resort[23], 0), 155);
  assert.equal(target(resort[18], 0), 180);
  for (const [idx, h] of resort.entries()) {
    assert.equal(idx + 1, h.n);
    assert.equal(h.routes.length, 3);
    for (let mode = 0; mode < 3; mode++)
      for (let wind = 0; wind <= 60; wind++)
        for (let angle = 0; angle < 360; angle += 22.5) {
          const o = solve({
            distance: target(h, mode) ?? 150,
            mode,
            wind,
            angle,
          });
          assert.ok(names.includes(o.name));
          assert.ok(o.dots > 0 && o.dots <= 4 && Number.isFinite(o.aim));
        }
  }
});
test("Tutorial levels, mirrored aim and unsupported clubs", () => {
  levels.forEach((mph, i) => assert.equal(windRead(mph, 0, "9I").level, i));
  assert.deepEqual(windRead(4, 90, "7I").squares, [2.5, 5]);
  assert.equal(windRead(6, 90, "7I").level, 3);
  assert.equal(windRead(9, 90, "7I").level, 4);
  assert.equal(windRead(35, 90, "3I"), null);
  assert.equal(windRead(29, 90, "8I").squares, undefined);
  for (let a = 0; a < 180; a++) {
    let x = windRead(29, a, "3I"),
      y = windRead(29, (360 - a) % 360, "3I");
    assert.deepEqual(x.squares, y.squares);
    if (a) assert.notEqual(x.side, y.side);
  }
});
test("Pullback cannot bypass the far edge and launch risk depends on bounce", () => {
  let r = solve({
    distance: 95,
    spin: "Check",
    rollback: 5,
    back: 98,
    lock: 1,
  });
  assert.equal(r.carry, 100);
  assert.equal(r.total, 95);
  assert.ok(r.blocked);
  assert.ok(!launchRisk(r, { transfer: true }));
  assert.ok(launchRisk(solve({ distance: 160, lock: 6 }), {}));
});
import { clubs, restoreBag, currentShot } from "../src/services/clubs.js";
const names = ["Wedge", "9I", "7I", "5I", "3I", "3-Wood", "Driver"];
test("Resort-only bag, history and course descriptions", () => {
  const stale = ["4I", "6I", "8I", "Spoon"].map((name) => ({
    name,
    carry: 100,
    wind: 0,
    roll: 0,
  }));
  const bag = restoreBag([
    ...stale,
    { name: "5I", carry: 167, wind: 0.4, roll: 4, canCheck: false },
  ]);
  assert.deepEqual(
    clubs.map((c) => c.name),
    names,
  );
  assert.deepEqual(
    bag.map((c) => c.name),
    names,
  );
  assert.equal(bag[3].carry, 167);
  assert.equal(bag[3].canCheck, true);
  assert.equal(solve({ distance: 96 }, stale), null);
  for (const c of stale)
    assert.equal(currentShot({ ...c, edition: "resort" }), false);
  assert.ok(currentShot({ club: "Putter", edition: "resort" }));
  assert.doesNotMatch(JSON.stringify(resort), /spoon|[468](?:I\b|[- ]iron)/i);
});
test("3-Wood switch also controls automatic suggestions, lock, wind and reset", () => {
  const bag = restoreBag([{ name: "3-Wood", enabled: false }]);
  assert.equal(solve({ distance: 220 }).name, "3-Wood");
  assert.equal(solve({ distance: 220 }, bag).name, "Driver");
  assert.equal(solve({ distance: 220, lock: 5 }, bag), null);
  assert.deepEqual(windRead(4, 90, "3-Wood").squares, [4, 6]);
  assert.equal(restoreBag(bag)[5].enabled, false);
});
import film from "../src/aces.json" with { type: "json" };
test("Resort observations remain separate from calculated shots", () => {
  assert.deepEqual(
    levels,
    [0, 2, 4, 6, 9, 11, 13, 15, 17, 20, 22, 24, 26, 29, 31, 33],
  );
  assert.equal(windRead(17, 90, "5I").level, 8);
  assert.equal(windRead(26, 90, "3I").band, "Red");
  assert.equal(windRead(34, 90, "3I"), null);
  assert.equal(new Set(film.map((x) => x.id + x.result)).size, 9);
  for (const x of film) {
    assert.equal(resort[x.hole - 1].p, 3);
    assert.ok(
      levels.includes(x.wind) &&
        names.includes(x.club) &&
        x.id !== "qUI9spLlXds",
    );
  }
});
