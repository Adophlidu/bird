import { drawCharacter } from "./characters.js";

export function drawBackdrop(ctx, width, height, time) {
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#080b22");
  bg.addColorStop(.48, "#111538");
  bg.addColorStop(1, "#160b30");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.globalAlpha = .38;
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % width;
    const y = (i * 97) % height;
    ctx.fillStyle = i % 5 ? "#7991ca" : "#15efff";
    ctx.fillRect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "rgba(16,239,255,.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 42) {
    const y = height * .76 + Math.sin(x * .012 + time) * 10;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function drawSlingshot(ctx, anchor, pull) {
  const point = pull || anchor;
  ctx.lineCap = "round";
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#26345c";
  ctx.beginPath();
  ctx.moveTo(anchor.x - 42, anchor.y + 105);
  ctx.lineTo(anchor.x - 28, anchor.y + 12);
  ctx.moveTo(anchor.x + 42, anchor.y + 105);
  ctx.lineTo(anchor.x + 28, anchor.y + 12);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#ff21d5";
  ctx.shadowColor = "#ff21d5";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(anchor.x - 28, anchor.y + 14);
  ctx.lineTo(point.x, point.y);
  ctx.lineTo(anchor.x + 28, anchor.y + 14);
  ctx.stroke();
  ctx.shadowBlur = 0;
}

export function drawTrajectory(ctx, anchor, pull) {
  if (!pull) return;
  const dx = anchor.x - pull.x;
  const dy = anchor.y - pull.y;
  ctx.fillStyle = "#10efff";
  ctx.shadowColor = "#10efff";
  ctx.shadowBlur = 12;
  for (let i = 1; i < 17; i++) {
    const t = i * .065;
    const x = anchor.x + dx * 12 * t;
    const y = anchor.y + dy * 12 * t + 360 * t * t;
    ctx.globalAlpha = 1 - t * .55;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2, 5 - i * .15), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

export function drawTower(ctx, tower) {
  ctx.lineCap = "square";
  for (const beam of tower.beams) {
    ctx.strokeStyle = beam.glass ? "rgba(16,239,255,.72)" : "#647092";
    ctx.lineWidth = beam.glass ? 10 : 18;
    ctx.shadowColor = beam.glass ? "#10efff" : "transparent";
    ctx.shadowBlur = beam.glass ? 14 : 0;
    ctx.beginPath();
    ctx.moveTo(beam.x1, beam.y1);
    ctx.lineTo(beam.x2, beam.y2);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  for (const weak of tower.weakPoints) {
    if (weak.destroyed) continue;
    ctx.fillStyle = weak.hit ? "#fff" : "#ff21d5";
    ctx.shadowColor = "#ff21d5";
    ctx.shadowBlur = weak.hit ? 28 : 18;
    ctx.beginPath();
    ctx.arc(weak.x, weak.y, weak.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  for (const enemy of tower.enemies) {
    if (!enemy.destroyed) drawCharacter(ctx, enemy.character, enemy.x, enemy.y, enemy.radius * 1.35, { expression: "dizzy", angle: enemy.angle });
  }
  ctx.shadowBlur = 0;
}

export function drawParticles(ctx, particles) {
  for (const particle of particles) {
    ctx.globalAlpha = Math.max(0, particle.life);
    ctx.fillStyle = particle.color;
    ctx.shadowColor = particle.color;
    ctx.shadowBlur = 12;
    if (particle.ring) {
      ctx.strokeStyle = particle.color;
      ctx.lineWidth = 4 * particle.life;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius * (1.4 - particle.life), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.angle);
      ctx.fillRect(-particle.size / 2, -particle.size / 5, particle.size, particle.size / 2.5);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}
