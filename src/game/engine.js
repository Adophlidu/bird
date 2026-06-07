import { LEVELS, getCharacter } from "./model.js";
import { circleHitsCircle, integrateProjectile, launchVelocity, scoreRound } from "./physics.js";
import { drawCharacter } from "./characters.js";
import { drawBackdrop, drawParticles, drawSlingshot, drawTower, drawTrajectory } from "./renderer.js";

const WORLD = { width: 1280, height: 720 };

function createTower(levelIndex) {
  const level = LEVELS[levelIndex];
  const baseX = 870;
  const ground = 560;
  const beams = [
    { x1: baseX - 100, y1: ground, x2: baseX - 55, y2: ground - 260 },
    { x1: baseX + 100, y1: ground, x2: baseX + 55, y2: ground - 260 },
    { x1: baseX - 92, y1: ground - 58, x2: baseX + 92, y2: ground - 58, glass: true },
    { x1: baseX - 75, y1: ground - 150, x2: baseX + 75, y2: ground - 150, glass: true },
    { x1: baseX - 58, y1: ground - 245, x2: baseX + 58, y2: ground - 245, glass: true }
  ];
  if (levelIndex > 0) beams.push({ x1: baseX - 130, y1: ground, x2: baseX + 130, y2: ground, glass: true });
  if (levelIndex > 2) beams.push({ x1: baseX - 125, y1: ground - 245, x2: baseX + 125, y2: ground - 245 });

  const weakPoints = Array.from({ length: level.weakPoints }, (_, index) => ({
    x: baseX + (index % 2 ? 66 : -66),
    y: ground - 70 - index * 70,
    radius: 18,
    hp: 1,
    hit: false,
    destroyed: false
  }));
  const enemies = Array.from({ length: level.enemies }, (_, index) => ({
    x: baseX + (index % 2 ? 38 : -38),
    y: ground - 105 - index * 118,
    radius: 25,
    character: index % 2 ? "volt" : "zip",
    angle: index % 2 ? .15 : -.12,
    hp: 1,
    destroyed: false
  }));
  return { beams, weakPoints, enemies };
}

export class RiftEngine {
  constructor(canvas, callbacks, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.callbacks = callbacks;
    this.audio = audio;
    this.anchor = { x: 190, y: 465 };
    this.cameraShake = "med";
    this.reduceMotion = false;
    this.boundPointerDown = event => this.pointerDown(event);
    this.boundPointerMove = event => this.pointerMove(event);
    this.boundPointerUp = event => this.pointerUp(event);
    this.canvas.addEventListener("pointerdown", this.boundPointerDown);
    this.canvas.addEventListener("pointermove", this.boundPointerMove);
    this.canvas.addEventListener("pointerup", this.boundPointerUp);
    this.canvas.addEventListener("pointercancel", this.boundPointerUp);
    this.loop = this.loop.bind(this);
  }

  start(levelIndex = 0) {
    this.levelIndex = levelIndex;
    this.level = LEVELS[levelIndex];
    this.tower = createTower(levelIndex);
    this.characterId = this.level.character;
    this.shotsLeft = this.level.shots;
    this.score = 0;
    this.combo = 1;
    this.dragging = false;
    this.pull = null;
    this.projectiles = [];
    this.particles = [];
    this.skillUsed = false;
    this.active = true;
    this.shotInProgress = false;
    this.lastTime = performance.now();
    this.callbacks.onUpdate?.(this.snapshot());
    if (!this.frame) this.frame = requestAnimationFrame(this.loop);
  }

  resume() {
    this.active = true;
    this.lastTime = performance.now();
  }

  pause() {
    this.active = false;
  }

  stop() {
    this.active = false;
    this.projectiles = [];
  }

  setOptions({ reduceMotion, cameraShake }) {
    this.reduceMotion = reduceMotion;
    this.cameraShake = cameraShake;
  }

  snapshot() {
    return {
      level: this.level,
      score: this.score,
      combo: this.combo,
      shotsLeft: this.shotsLeft,
      enemiesLeft: this.tower?.enemies.filter(enemy => !enemy.destroyed).length ?? 0,
      skillUsed: this.skillUsed,
      character: getCharacter(this.characterId)
    };
  }

  pointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * WORLD.width / rect.width,
      y: (event.clientY - rect.top) * WORLD.height / rect.height
    };
  }

  pointerDown(event) {
    if (!this.active || this.shotInProgress || this.shotsLeft <= 0) return;
    const point = this.pointer(event);
    if (Math.hypot(point.x - this.anchor.x, point.y - this.anchor.y) < 100) {
      this.dragging = true;
      this.pull = point;
      this.canvas.setPointerCapture?.(event.pointerId);
    }
  }

  pointerMove(event) {
    if (!this.dragging) return;
    const point = this.pointer(event);
    const dx = point.x - this.anchor.x;
    const dy = point.y - this.anchor.y;
    const length = Math.hypot(dx, dy);
    const cap = 125;
    this.pull = length > cap
      ? { x: this.anchor.x + dx / length * cap, y: this.anchor.y + dy / length * cap }
      : point;
  }

  pointerUp() {
    if (!this.dragging || !this.pull) return;
    const velocity = launchVelocity(this.anchor, this.pull);
    if (Math.hypot(velocity.x, velocity.y) < 120) {
      this.dragging = false;
      this.pull = null;
      return;
    }
    this.projectiles = [{
      x: this.pull.x,
      y: this.pull.y,
      vx: velocity.x,
      vy: velocity.y,
      radius: 30,
      character: this.characterId,
      rotation: 0,
      life: 0
    }];
    this.dragging = false;
    this.pull = null;
    this.shotInProgress = true;
    this.shotsLeft -= 1;
    this.skillUsed = false;
    this.audio.launch();
    this.callbacks.onUpdate?.(this.snapshot());
  }

  activateSkill() {
    if (!this.active || !this.shotInProgress || this.skillUsed || this.projectiles.length === 0) return;
    this.skillUsed = true;
    this.audio.skill();
    if (this.characterId === "volt") {
      for (const projectile of this.projectiles) {
        projectile.vx *= 1.75;
        projectile.vy *= .72;
        projectile.radius *= 1.15;
      }
    } else if (this.characterId === "nyx") {
      const original = this.projectiles[0];
      this.projectiles = [-1, 0, 1].map(offset => ({
        ...original,
        vy: original.vy + offset * 180,
        y: original.y + offset * 18,
        radius: 24
      }));
    } else {
      const targets = [...this.tower.weakPoints, ...this.tower.enemies].filter(target => !target.destroyed);
      targets.slice(0, 3).forEach((target, index) => {
        setTimeout(() => this.hitTarget(target, target.x, target.y, 1), index * 90);
      });
    }
    this.callbacks.onUpdate?.(this.snapshot());
  }

  hitTarget(target, x, y, damage = 1) {
    if (target.destroyed) return;
    target.hp = Math.max(0, target.hp - damage);
    target.hit = true;
    target.destroyed = target.hp === 0;
    this.combo += 1;
    this.score += target.character ? 2500 : 700;
    this.spawnImpact(x, y);
    this.audio.impact();
    this.callbacks.onUpdate?.(this.snapshot());
  }

  spawnImpact(x, y) {
    this.particles.push({ x, y, radius: 100, life: 1, ring: true, color: "#10efff" });
    this.particles.push({ x, y, radius: 75, life: 1, ring: true, color: "#ff21d5" });
    const count = this.reduceMotion ? 5 : 18;
    for (let index = 0; index < count; index++) {
      const angle = Math.PI * 2 * index / count;
      this.particles.push({
        x, y, vx: Math.cos(angle) * (130 + index * 7), vy: Math.sin(angle) * (130 + index * 7),
        angle, size: 8 + index % 4 * 3, life: 1, color: index % 2 ? "#ff21d5" : "#10efff"
      });
    }
    this.shake = this.reduceMotion ? 0 : { low: 4, med: 9, high: 15 }[this.cameraShake];
  }

  update(dt) {
    if (!this.active) return;
    for (const projectile of this.projectiles) {
      Object.assign(projectile, integrateProjectile(projectile, dt, 690));
      projectile.rotation += dt * 7;
      projectile.life += dt;

      for (const target of [...this.tower.weakPoints, ...this.tower.enemies]) {
        if (!target.destroyed && circleHitsCircle(projectile, target)) {
          this.hitTarget(target, target.x, target.y, this.characterId === "volt" && this.skillUsed ? 2 : 1);
          projectile.vx *= .52;
          projectile.vy = -Math.abs(projectile.vy) * .35;
          projectile.x -= 15;
        }
      }
    }

    this.projectiles = this.projectiles.filter(projectile =>
      projectile.x < WORLD.width + 120 && projectile.y < WORLD.height + 120 && projectile.x > -120 && projectile.life < 7
    );

    for (const particle of this.particles) {
      particle.life -= dt * (particle.ring ? 1.5 : 1.8);
      if (!particle.ring) {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 280 * dt;
      }
    }
    this.particles = this.particles.filter(particle => particle.life > 0);
    this.shake = Math.max(0, (this.shake || 0) - dt * 30);

    if (this.shotInProgress && this.projectiles.length === 0) {
      this.shotInProgress = false;
      this.skillUsed = false;
      const enemiesLeft = this.tower.enemies.filter(enemy => !enemy.destroyed).length;
      if (enemiesLeft === 0) {
        this.score += scoreRound({
          enemies: this.level.enemies,
          weakPoints: this.tower.weakPoints.filter(point => point.destroyed).length,
          combo: this.combo,
          shotsLeft: this.shotsLeft
        });
        this.active = false;
        this.callbacks.onVictory?.(this.snapshot());
      } else if (this.shotsLeft <= 0) {
        this.active = false;
        this.callbacks.onDefeat?.(this.snapshot());
      }
      this.callbacks.onUpdate?.(this.snapshot());
    }
  }

  render(time) {
    const { ctx } = this;
    ctx.save();
    if (this.shake) ctx.translate((Math.random() - .5) * this.shake, (Math.random() - .5) * this.shake);
    drawBackdrop(ctx, WORLD.width, WORLD.height, time);
    drawTower(ctx, this.tower);
    drawTrajectory(ctx, this.anchor, this.pull);
    drawSlingshot(ctx, this.anchor, this.pull);

    if (!this.shotInProgress) {
      drawCharacter(ctx, this.characterId, this.pull?.x ?? this.anchor.x, this.pull?.y ?? this.anchor.y, 40, {
        angle: this.pull ? -.2 : 0,
        squash: this.pull ? .82 : 1
      });
    }
    for (const projectile of this.projectiles) {
      drawCharacter(ctx, projectile.character, projectile.x, projectile.y, projectile.radius, {
        angle: projectile.rotation,
        squash: projectile.vx > 700 ? .68 : 1
      });
      ctx.strokeStyle = "rgba(16,239,255,.32)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(projectile.x, projectile.y);
      ctx.lineTo(projectile.x - projectile.vx * .05, projectile.y - projectile.vy * .05);
      ctx.stroke();
    }
    drawParticles(ctx, this.particles);
    ctx.restore();
  }

  loop(now) {
    const dt = Math.min(.034, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.update(dt);
    if (this.tower) this.render(now / 1000);
    this.frame = requestAnimationFrame(this.loop);
  }
}
