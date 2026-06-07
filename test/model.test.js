import test from "node:test";
import assert from "node:assert/strict";

import {
  CHARACTERS,
  LEVELS,
  createInitialProgress,
  getCharacter,
  getStarsForScore,
  transitionScreen
} from "../src/game/model.js";

test("defines the five approved levels in order", () => {
  assert.deepEqual(
    LEVELS.map(({ name }) => name),
    ["Glass Awakening", "Impact Vector", "Triple Echo", "Chain Reaction", "Rift Citadel"]
  );
});

test("starts with level one unlocked and no stars", () => {
  assert.deepEqual(createInitialProgress(), {
    unlockedLevel: 1,
    stars: [0, 0, 0, 0, 0],
    scores: [0, 0, 0, 0, 0]
  });
});

test("maps the three characters to their approved skills", () => {
  assert.equal(getCharacter("volt").skill, "Impact Dash");
  assert.equal(getCharacter("nyx").skill, "Triple Split");
  assert.equal(getCharacter("zip").skill, "Chain Arc");
  assert.equal(Object.keys(CHARACTERS).length, 3);
});

test("awards zero through three stars from level thresholds", () => {
  const level = LEVELS[0];
  assert.equal(getStarsForScore(level, 0), 0);
  assert.equal(getStarsForScore(level, level.starThresholds[0]), 1);
  assert.equal(getStarsForScore(level, level.starThresholds[1]), 2);
  assert.equal(getStarsForScore(level, level.starThresholds[2]), 3);
});

test("allows only coherent screen transitions", () => {
  assert.equal(transitionScreen("menu", "PLAY"), "levels");
  assert.equal(transitionScreen("levels", "START"), "game");
  assert.equal(transitionScreen("game", "PAUSE"), "pause");
  assert.equal(transitionScreen("pause", "RESUME"), "game");
  assert.equal(transitionScreen("victory", "NEXT"), "levels");
  assert.throws(() => transitionScreen("menu", "VICTORY"), /Invalid transition/);
});
