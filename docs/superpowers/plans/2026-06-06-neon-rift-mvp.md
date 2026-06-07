# Neon Rift MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a locally playable five-level neon slingshot game based on the approved Stitch visual direction.

**Architecture:** Use a dependency-free browser application with an HTML shell, CSS interface layer, and Canvas 2D game renderer. Keep deterministic progression, level data, scoring, and state transitions in importable modules tested with Node's built-in test runner; keep browser input, rendering, synthesized audio, and persistence behind small adapters.

**Tech Stack:** HTML5 Canvas, CSS, ES modules, Web Audio API, Node.js test runner, in-app browser E2E.

---

### Task 1: Project shell and deterministic game model

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `src/game/model.js`
- Create: `test/model.test.js`

- [ ] Write failing tests for the five approved levels, initial progress, legal screen transitions, star calculation, and character skill lookup.
- [ ] Run `npm test` and confirm failure because the model module is missing.
- [ ] Implement the minimum deterministic model API.
- [ ] Run `npm test` and confirm the model tests pass.

### Task 2: Physics and scoring

**Files:**
- Create: `src/game/physics.js`
- Create: `test/physics.test.js`

- [ ] Write failing tests for launch velocity, gravity integration, circle-to-target collision, weak-point damage, and score aggregation.
- [ ] Run `npm test` and confirm the physics tests fail for missing exports.
- [ ] Implement pure physics and scoring helpers.
- [ ] Run `npm test` and confirm all tests pass.

### Task 3: Canvas gameplay and original characters

**Files:**
- Create: `src/game/characters.js`
- Create: `src/game/renderer.js`
- Create: `src/game/engine.js`

- [ ] Add vector drawing functions for Volt, Nyx, and Zip with distinct silhouettes.
- [ ] Add the slingshot drag/release loop, projectile simulation, target towers, enemy and weak-point collisions.
- [ ] Add Impact Dash, Triple Split, and Chain Arc skills.
- [ ] Add squash/stretch, impact flash, shock ring, shards, trails, camera shake, and reduced-motion behavior.
- [ ] Exercise the engine through model and physics tests.

### Task 4: Full UI flow and synthesized sound

**Files:**
- Create: `src/app.js`
- Create: `src/audio.js`
- Create: `styles.css`

- [ ] Implement loading, main menu, five-level selection, gameplay HUD, pause/settings, victory, defeat, rotate prompt, and asset-error fallback.
- [ ] Implement progress persistence with defensive localStorage parsing.
- [ ] Implement Web Audio launch, impact, skill, victory, defeat, and button sounds with music/SFX controls.
- [ ] Implement desktop and mobile-landscape safe areas, keyboard access, focus states, and 44px minimum controls.

### Task 5: Verification

**Files:**
- Create: `scripts/serve.mjs`
- Create: `test/app-contract.test.js`

- [ ] Add contract tests asserting required screens, level names, controls, and accessibility labels exist.
- [ ] Run `npm test` and confirm all automated tests pass.
- [ ] Start `npm run dev`.
- [ ] Use the in-app browser to verify menu-to-game, aiming/launch, pause/resume, restart, victory/defeat routing, responsive landscape layout, and no console errors.
- [ ] Fix every discovered blocker and repeat the complete test suite.
