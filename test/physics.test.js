import test from "node:test";
import assert from "node:assert/strict";

import {
  applyHit,
  circleHitsCircle,
  integrateProjectile,
  launchVelocity,
  scoreRound
} from "../src/game/physics.js";

test("converts slingshot pull into capped launch velocity", () => {
  assert.deepEqual(launchVelocity({ x: 100, y: 200 }, { x: 40, y: 260 }), {
    x: 720,
    y: -720
  });
  assert.deepEqual(launchVelocity({ x: 100, y: 100 }, { x: -200, y: 100 }), {
    x: 1080,
    y: 0
  });
});

test("integrates projectile position and gravity", () => {
  const next = integrateProjectile({ x: 10, y: 20, vx: 100, vy: -50 }, 0.5, 200);
  assert.deepEqual(next, { x: 60, y: 20, vx: 100, vy: 50 });
});

test("detects overlapping circles", () => {
  assert.equal(circleHitsCircle({ x: 0, y: 0, radius: 10 }, { x: 19, y: 0, radius: 10 }), true);
  assert.equal(circleHitsCircle({ x: 0, y: 0, radius: 10 }, { x: 21, y: 0, radius: 10 }), false);
});

test("applies damage once and reports destruction", () => {
  assert.deepEqual(applyHit({ hp: 2, hit: false }, 1), { hp: 1, hit: true, destroyed: false });
  assert.deepEqual(applyHit({ hp: 1, hit: false }, 2), { hp: 0, hit: true, destroyed: true });
});

test("scores enemies, weak points, combo and remaining shots", () => {
  assert.equal(scoreRound({ enemies: 2, weakPoints: 3, combo: 4, shotsLeft: 1 }), 8700);
});
