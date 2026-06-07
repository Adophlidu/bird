import { RiftAudio } from "./audio.js";
import {
  CHARACTERS,
  LEVELS,
  completeLevel,
  createInitialProgress,
  getStarsForScore
} from "./game/model.js";
import { drawHeroTrio } from "./game/characters.js";
import { RiftEngine } from "./game/engine.js";

const STORAGE_KEY = "neon-rift-progress-v1";
const audio = new RiftAudio();
const screens = [...document.querySelectorAll("[data-screen]")];
const heroCanvas = document.querySelector("#hero-canvas");
const gameCanvas = document.querySelector("#game-canvas");
let screen = "loading";
let selectedLevel = 0;
let lastResult = null;
let progress = loadProgress();

const engine = new RiftEngine(gameCanvas, {
  onUpdate: updateHud,
  onVictory: result => showResult(true, result),
  onDefeat: result => showResult(false, result)
}, audio);

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      Number.isInteger(saved?.unlockedLevel) &&
      Array.isArray(saved?.stars) &&
      Array.isArray(saved?.scores)
    ) return saved;
  } catch {}
  return createInitialProgress();
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function showScreen(next) {
  screen = next;
  for (const element of screens) {
    element.classList.toggle("screen--active", element.dataset.screen === next || (next === "victory" || next === "defeat") && element.dataset.screen === "result");
  }
  if (next === "menu") renderMenu();
  if (next === "levels") renderLevels();
  if (next !== "game" && next !== "pause") engine.stop();
}

function totalStars() {
  return progress.stars.reduce((sum, value) => sum + value, 0);
}

function renderMenu() {
  document.querySelector("#menu-progress").textContent = `${progress.unlockedLevel}/5 LEVELS`;
  document.querySelector("#menu-stars").textContent = `${totalStars()}/15 STARS`;
  const strip = document.querySelector("#character-strip");
  strip.innerHTML = Object.values(CHARACTERS).map(character => `
    <article class="character-chip">
      <div><strong style="color:${character.color}">${character.name}</strong><span> · ${character.skillZh}</span></div>
      <span>${character.skill}</span>
    </article>
  `).join("");
  drawHeroTrio(heroCanvas);
}

function renderLevels() {
  document.querySelector("#level-progress").textContent = `${progress.unlockedLevel}/5 LEVELS`;
  document.querySelector("#level-stars").textContent = `${totalStars()}/15 STARS`;
  const grid = document.querySelector("#level-grid");
  grid.innerHTML = LEVELS.map((level, index) => {
    const locked = index + 1 > progress.unlockedLevel;
    const stars = progress.stars[index];
    return `
      <article class="level-card ${selectedLevel === index ? "selected" : ""} ${locked ? "locked" : ""}" data-level="${index}">
        <span class="level-number">0${level.id} ${locked ? "· LOCKED" : stars ? "· CLEARED" : "· AVAILABLE"}</span>
        <div class="level-art" aria-hidden="true"></div>
        <h3>${level.name}<small>${level.nameZh}</small></h3>
        <div class="level-stars" aria-label="${stars} stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
        ${locked
          ? `<p class="lock-copy">Complete Level ${index} to unlock</p>`
          : `<button class="neon-button ${selectedLevel === index ? "neon-button--primary" : ""}" data-start-level="${index}">${selectedLevel === index ? "PLAY SELECTED" : "SELECT"}</button>`}
      </article>
    `;
  }).join("");
}

function startLevel(index = selectedLevel) {
  selectedLevel = index;
  showScreen("game");
  engine.start(index);
  const level = LEVELS[index];
  document.querySelector("#pause-level").textContent = `LEVEL 0${level.id} · ${level.name.toUpperCase()}`;
}

function updateHud(state) {
  if (!state?.level) return;
  document.querySelector("#hud-level").textContent = `0${state.level.id}: ${state.level.name.toUpperCase()} / ${state.level.nameZh}`;
  document.querySelector("#hud-enemies").textContent = `ENEMIES ${state.enemiesLeft}/${state.level.enemies}`;
  document.querySelector("#hud-score").textContent = state.score.toLocaleString("en-US").padStart(7, "0");
  document.querySelector("#hud-combo").textContent = `x${state.combo} COMBO`;
  const skillButton = document.querySelector("#skill-button");
  skillButton.innerHTML = `<span>ABILITY</span><strong>${state.character.skill.toUpperCase()} / ${state.character.skillZh}</strong>`;
  skillButton.classList.toggle("ready", !state.skillUsed);
  document.querySelector("#shot-queue").innerHTML = Array.from({ length: state.level.shots }, (_, index) => {
    const used = index >= state.shotsLeft;
    const active = index === state.shotsLeft - 1;
    return `<span class="shot-dot ${used ? "used" : ""} ${active ? "active" : ""}">${state.character.name[0]}</span>`;
  }).join("");
}

function showResult(victory, state) {
  lastResult = { victory, state };
  if (victory) {
    progress = completeLevel(progress, selectedLevel, state.score);
    saveProgress();
    audio.victory();
  } else audio.defeat();

  const level = LEVELS[selectedLevel];
  const stars = victory ? getStarsForScore(level, state.score) : 0;
  const modal = document.querySelector(".result-modal");
  modal.classList.toggle("defeat", !victory);
  document.querySelector("#result-kicker").textContent = victory ? "RIFT STABILIZED / 裂隙稳定" : "SIGNAL LOST / 信号丢失";
  document.querySelector("#result-title").textContent = victory ? "VICTORY / 胜利" : "DEFEAT / 失败";
  document.querySelector("#result-level").textContent = `0${level.id}: ${level.name} / ${level.nameZh}`;
  document.querySelector("#result-stars").textContent = victory ? `${"★".repeat(stars)}${"☆".repeat(3 - stars)}` : "☆☆☆";
  document.querySelector("#result-score").textContent = state.score.toLocaleString("en-US");
  document.querySelector("#result-breakdown").innerHTML = `
    <div class="result-line"><span>Enemies Remaining</span><b>${state.enemiesLeft}/${level.enemies}</b></div>
    <div class="result-line"><span>Combo Peak</span><b>x${state.combo}</b></div>
    <div class="result-line"><span>Creatures Remaining</span><b>${state.shotsLeft}</b></div>
  `;
  document.querySelector("#result-tip").textContent = victory
    ? "Clean fracture. Higher combos and unused creatures increase your score."
    : `${state.character.name}: Trigger ${state.character.skill} while airborne to reach the weak points.`;
  document.querySelector("[data-action='result-primary']").textContent = victory && selectedLevel < LEVELS.length - 1 ? "NEXT / 下一关" : "RETRY / 重试";
  showScreen(victory ? "victory" : "defeat");
}

function handleAction(action) {
  audio.button();
  if (action === "play" || action === "levels") showScreen("levels");
  else if (action === "back-menu" || action === "quit" || action === "result-menu") showScreen("menu");
  else if (action === "pause") { engine.pause(); showScreen("pause"); }
  else if (action === "resume") { showScreen("game"); engine.resume(); }
  else if (action === "restart") startLevel(selectedLevel);
  else if (action === "pause-levels" || action === "result-levels") showScreen("levels");
  else if (action === "skill") engine.activateSkill();
  else if (action === "toggle-audio") audio.muted = !audio.muted;
  else if (action === "result-primary") {
    if (lastResult?.victory && selectedLevel < LEVELS.length - 1) {
      selectedLevel += 1;
      startLevel(selectedLevel);
    } else startLevel(selectedLevel);
  }
}

document.addEventListener("click", event => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action) handleAction(action);
  const start = event.target.closest("[data-start-level]")?.dataset.startLevel;
  if (start !== undefined) {
    const index = Number(start);
    if (selectedLevel === index) startLevel(index);
    else { selectedLevel = index; renderLevels(); }
  }
  const card = event.target.closest("[data-level]");
  if (card && Number(card.dataset.level) + 1 <= progress.unlockedLevel) {
    selectedLevel = Number(card.dataset.level);
    renderLevels();
  }
  const shake = event.target.closest("[data-shake]")?.dataset.shake;
  if (shake) {
    document.querySelectorAll("[data-shake]").forEach(button => button.classList.toggle("active", button.dataset.shake === shake));
    engine.cameraShake = shake;
  }
});

document.querySelector("#music-volume").addEventListener("input", event => {
  audio.musicVolume = event.target.value / 100;
  document.querySelector("#music-output").textContent = `${event.target.value}%`;
});
document.querySelector("#sfx-volume").addEventListener("input", event => {
  audio.sfxVolume = event.target.value / 100;
  document.querySelector("#sfx-output").textContent = `${event.target.value}%`;
});
document.querySelector("#reduce-motion").addEventListener("change", event => {
  engine.reduceMotion = event.target.checked;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && screen === "game") handleAction("pause");
  else if (event.key === "Escape" && screen === "pause") handleAction("resume");
  else if (event.code === "Space" && screen === "game") { event.preventDefault(); handleAction("skill"); }
});
window.addEventListener("resize", () => { if (screen === "menu") drawHeroTrio(heroCanvas); });

setTimeout(() => showScreen("menu"), 900);
