export const CHARACTERS = {
  volt: {
    id: "volt",
    name: "Volt",
    color: "#ff2bd6",
    accent: "#ff6b91",
    skill: "Impact Dash",
    skillZh: "冲刺重击"
  },
  nyx: {
    id: "nyx",
    name: "Nyx",
    color: "#14f1ff",
    accent: "#6b8cff",
    skill: "Triple Split",
    skillZh: "三体分裂"
  },
  zip: {
    id: "zip",
    name: "Zip",
    color: "#eaff4f",
    accent: "#ffb52e",
    skill: "Chain Arc",
    skillZh: "连锁电弧"
  }
};

export const LEVELS = [
  {
    id: 1,
    name: "Glass Awakening",
    nameZh: "玻璃觉醒",
    character: "volt",
    enemies: 1,
    weakPoints: 2,
    shots: 3,
    starThresholds: [3000, 6500, 10000],
    layout: "glass"
  },
  {
    id: 2,
    name: "Impact Vector",
    nameZh: "冲击矢量",
    character: "volt",
    enemies: 2,
    weakPoints: 3,
    shots: 3,
    starThresholds: [5000, 9000, 14000],
    layout: "vector"
  },
  {
    id: 3,
    name: "Triple Echo",
    nameZh: "三重回声",
    character: "nyx",
    enemies: 2,
    weakPoints: 3,
    shots: 3,
    starThresholds: [7000, 12000, 18000],
    layout: "echo"
  },
  {
    id: 4,
    name: "Chain Reaction",
    nameZh: "连锁反应",
    character: "zip",
    enemies: 3,
    weakPoints: 4,
    shots: 4,
    starThresholds: [9000, 15000, 22000],
    layout: "chain"
  },
  {
    id: 5,
    name: "Rift Citadel",
    nameZh: "裂隙堡垒",
    character: "nyx",
    enemies: 4,
    weakPoints: 5,
    shots: 5,
    starThresholds: [12000, 21000, 30000],
    layout: "citadel"
  }
];

const TRANSITIONS = {
  menu: { PLAY: "levels", LEVELS: "levels" },
  levels: { BACK: "menu", START: "game" },
  game: { PAUSE: "pause", VICTORY: "victory", DEFEAT: "defeat", QUIT: "menu" },
  pause: { RESUME: "game", RESTART: "game", LEVELS: "levels", QUIT: "menu" },
  victory: { RETRY: "game", LEVELS: "levels", NEXT: "levels", MENU: "menu" },
  defeat: { RETRY: "game", LEVELS: "levels", MENU: "menu" }
};

export function createInitialProgress() {
  return {
    unlockedLevel: 1,
    stars: [0, 0, 0, 0, 0],
    scores: [0, 0, 0, 0, 0]
  };
}

export function getCharacter(id) {
  const character = CHARACTERS[id];
  if (!character) throw new Error(`Unknown character: ${id}`);
  return character;
}

export function getStarsForScore(level, score) {
  return level.starThresholds.reduce((stars, threshold) => stars + Number(score >= threshold), 0);
}

export function transitionScreen(screen, event) {
  const next = TRANSITIONS[screen]?.[event];
  if (!next) throw new Error(`Invalid transition: ${screen} -> ${event}`);
  return next;
}

export function completeLevel(progress, levelIndex, score) {
  const level = LEVELS[levelIndex];
  const stars = getStarsForScore(level, score);
  const next = {
    unlockedLevel: Math.max(progress.unlockedLevel, Math.min(LEVELS.length, levelIndex + 2)),
    stars: [...progress.stars],
    scores: [...progress.scores]
  };
  next.stars[levelIndex] = Math.max(next.stars[levelIndex], stars);
  next.scores[levelIndex] = Math.max(next.scores[levelIndex], score);
  return next;
}
