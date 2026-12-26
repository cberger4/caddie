import test from "node:test";
import assert from "node:assert/strict";
import { resort, original, switchHole } from "../src/services/courses.js";
import { solve, target } from "../src/services/shots.js";
import { levels, windRead, launchRisk } from "../src/services/coaching.js";
test("Edition mapping and expanded course", () => {
  assert.equal(original.length, 21);
  assert.equal(resort.length, 27);
  assert.deepEqual(
    resort.slice(18).map((h) => h.p),
    [4, 3, 5, 3, 5, 4, 4, 3, 5],
  );
  for (const h of original)
    assert.equal(switchHole(switchHole(h.n, true), false), h.n);
  assert.equal(switchHole(26, false), 1);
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
  assert.ok(launchRisk(solve({ distance: 160, lock: 9 }), {}));
});
