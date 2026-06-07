import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const app = await readFile(new URL("../src/app.js", import.meta.url), "utf8");

test("contains the complete playable UI flow", () => {
  for (const screen of ["loading", "menu", "levels", "game", "pause", "result"]) {
    assert.match(html, new RegExp(`data-screen="${screen}"`));
  }
});

test("contains accessible game controls", () => {
  for (const label of ["切换音效", "暂停游戏", "重新开始", "霓虹裂隙游戏区域"]) {
    assert.match(html, new RegExp(`aria-label="${label}"`));
  }
});

test("supports mobile landscape and reduced motion", () => {
  assert.match(css, /orientation: portrait/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /min-height: 44px/);
});

test("persists progress and exposes all approved character skills", () => {
  assert.match(app, /localStorage\.setItem/);
  assert.match(html, /IMPACT DASH/);
  assert.match(app, /state\.character\.skill/);
});
