export function launchVelocity(anchor, pointer, strength = 12, maxSpeed = 1080) {
  const dx = anchor.x - pointer.x;
  const dy = anchor.y - pointer.y;
  const speed = Math.hypot(dx, dy);
  const scale = speed === 0 ? 0 : Math.min(strength, maxSpeed / speed);
  return {
    x: Math.round(dx * scale),
    y: Math.round(dy * scale)
  };
}

export function integrateProjectile(projectile, dt, gravity = 720) {
  const vy = projectile.vy + gravity * dt;
  return {
    x: projectile.x + projectile.vx * dt,
    y: projectile.y + ((projectile.vy + vy) / 2) * dt,
    vx: projectile.vx,
    vy
  };
}

export function circleHitsCircle(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= a.radius + b.radius;
}

export function applyHit(target, damage = 1) {
  const hp = Math.max(0, target.hp - damage);
  return {
    ...target,
    hp,
    hit: true,
    destroyed: hp === 0
  };
}

export function scoreRound({ enemies, weakPoints, combo, shotsLeft }) {
  return enemies * 2500 + weakPoints * 700 + combo * 150 + shotsLeft * 1000;
}
