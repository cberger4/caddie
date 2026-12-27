import { test } from "node:test";
import assert from "node:assert/strict";
import rounds from "../src/rounds.json" with { type: "json" };
test("Resort rounds and commentary references", () => {
  const { notes, clips } = rounds;
  assert.equal(clips.length, 216);
  assert.equal(new Set(notes.map((n) => n.hole)).size, 27);
  for (let j = 1; j <= 13; j++) {
    const round = clips.filter((c) => c[0] === j);
    if (j === 11) {
      assert.equal(round.length, 0);
      continue;
    }
    assert.equal(new Set(round.map((c) => c[2])).size, 18);
    for (const [i, [, id, h, t, w]] of round.entries()) {
      assert.ok(h >= 1 && h <= 27 && t > (round[i - 1]?.[3] ?? -1));
      assert.ok(w === null || (Number.isInteger(w) && w >= 0));
      assert.equal(id.length, 11);
    }
  }
  for (const n of notes) {
    const i = clips.findIndex(
      ([j, id, h, , w]) =>
        n.video === j && n.id === id && n.hole === h && w === n.wind,
    );
    assert.ok(i >= 0 && clips[i][3] <= n.seconds);
    if (clips[i + 1]?.[0] === n.video) assert.ok(n.seconds < clips[i + 1][3]);
  }
});
