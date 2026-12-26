import test from "node:test";
import assert from "node:assert/strict";
import { solve, putt, target, windBands } from "../src/services/shots.js";
import { clubs, lies, cap } from "../src/services/clubs.js";
import data from "../src/db.json" with { type: "json" };
test("174 yd diagonal regression against original workbook", () => {
  const o = solve({ distance: 174, wind: 29, angle: 157.5 });
  assert.equal(o.name, "3I");
  assert.equal(o.dots.toFixed(2), "3.89");
  assert.equal(o.aim.toFixed(1), "-3.4");
  assert.equal(o.carry.toFixed(1), "166.2");
});
test("21 holes, 3 routes, 61 speeds and 16 compass positions", () => {
  assert.equal(data.holes.length, 21);
  for (const h of data.holes)
    for (const mode of [0, 1, 2])
      for (let wind = 0; wind <= 60; wind++)
        for (let angle = 0; angle < 360; angle += 22.5) {
          const distance = target(h, mode);
          const o = solve({ distance, mode, angle, wind });
          assert.ok(o.dots > 0 && o.dots <= 4 && Number.isFinite(o.aim));
          assert.ok(o.short || Math.abs(o.total - distance) < 0.001);
        }
});
test("all clubs respect lie caps, mirror crosswinds and restrict backspin", () => {
  for (const lie of lies)
    for (const [lock, c] of clubs.entries()) {
      const input = { lie, lock, wind: 60, distance: 999, spin: "Check" };
      const a = solve({ ...input, angle: 90 }),
        b = solve({ ...input, angle: 270 });
      assert.equal(a.name, c.name);
      assert.equal(a.dots, cap(lock, lie));
      assert.equal(a.check, c.canCheck);
      assert.ok(
        Math.abs(a.aim + b.aim) < 1e-7 && Math.abs(a.total - b.total) < 1e-7,
      );
    }
});
test("blocked carries, water behind and automatic checking", () => {
  assert.ok(solve({ distance: 150, front: 180 }).blocked);
  assert.ok(solve({ distance: 130, back: 129 }).blocked);
  assert.ok(solve({ distance: 140, back: 145 }).check);
  assert.equal(windBands({ distance: 150, front: 180 }, clubs, 3), "");
  assert.ok(solve({ distance: 1 }).dots > 0);
  assert.equal(solve({ distance: 0 }), null);
});
test("map override, rough, bunker and putts", () => {
  assert.equal(
    solve({ distance: 150, mapDots: 3, mapY: 150, lock: 2, spin: "Check" })
      .dots,
    3,
  );
  assert.equal(cap(2, "Rough"), 3);
  assert.equal(cap(8, "Bunker"), 1);
  assert.equal(putt(10, 4, 14), 1);
  assert.equal(putt(100, 0, 14), 4);
});
