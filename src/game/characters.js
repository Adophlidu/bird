import { getCharacter } from "./model.js";

function glow(ctx, color, amount = 24) {
  ctx.shadowColor = color;
  ctx.shadowBlur = amount;
}

export function drawCharacter(ctx, id, x, y, size, options = {}) {
  const character = getCharacter(id);
  const { angle = 0, squash = 1, alpha = 1, expression = "focused" } = options;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1 / Math.sqrt(squash), squash);
  glow(ctx, character.color, size * .35);

  const gradient = ctx.createRadialGradient(-size * .18, -size * .22, 1, 0, 0, size * .72);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(.16, character.color);
  gradient.addColorStop(1, character.accent);
  ctx.fillStyle = gradient;
  ctx.strokeStyle = "rgba(255,255,255,.68)";
  ctx.lineWidth = Math.max(1.5, size * .025);

  ctx.beginPath();
  if (id === "volt") {
    ctx.moveTo(-size * .68, size * .12);
    ctx.quadraticCurveTo(-size * .48, -size * .62, -size * .08, -size * .46);
    ctx.lineTo(size * .12, -size * .82);
    ctx.lineTo(size * .28, -size * .42);
    ctx.quadraticCurveTo(size * .78, -size * .1, size * .55, size * .43);
    ctx.quadraticCurveTo(0, size * .77, -size * .68, size * .12);
  } else if (id === "nyx") {
    ctx.moveTo(-size * .72, size * .12);
    ctx.quadraticCurveTo(-size * .22, -size * .88, size * .15, -size * .48);
    ctx.quadraticCurveTo(size * .65, -size * .72, size * .7, -size * .18);
    ctx.quadraticCurveTo(size * .86, size * .27, size * .28, size * .54);
    ctx.quadraticCurveTo(-size * .3, size * .82, -size * .72, size * .12);
  } else {
    ctx.moveTo(-size * .82, size * .18);
    ctx.quadraticCurveTo(-size * .22, -size * .48, size * .2, -size * .58);
    ctx.quadraticCurveTo(size * .8, -size * .35, size * .62, size * .08);
    ctx.quadraticCurveTo(size * .4, size * .58, -size * .2, size * .52);
    ctx.lineTo(-size * .82, size * .18);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#071022";
  const eyeY = -size * .1;
  const eyeOffset = size * .18;
  for (const direction of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(direction * eyeOffset, eyeY, size * .08, expression === "dizzy" ? size * .04 : size * .11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#071022";
  ctx.lineWidth = size * .045;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (expression === "happy") ctx.arc(0, size * .1, size * .17, .1, Math.PI - .1);
  else if (expression === "dizzy") ctx.arc(0, size * .28, size * .16, Math.PI + .1, Math.PI * 2 - .1);
  else {
    ctx.moveTo(-size * .15, size * .16);
    ctx.lineTo(size * .16, size * .12);
  }
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,.85)";
  glow(ctx, "#fff", 12);
  ctx.beginPath();
  ctx.arc(-size * .16, -size * .22, size * .05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHeroTrio(canvas) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, rect.width * dpr);
  canvas.height = Math.max(1, rect.height * dpr);
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const time = performance.now() / 1000;
  const cx = rect.width / 2;
  const cy = rect.height / 2;
  ctx.strokeStyle = "rgba(16,239,255,.14)";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120 + i * 42, 70 + i * 25, -.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawCharacter(ctx, "volt", cx - 135, cy + Math.sin(time * 2) * 8, 82, { angle: -.25, expression: "focused" });
  drawCharacter(ctx, "nyx", cx, cy - 55 + Math.sin(time * 2 + 1) * 10, 105, { angle: .05, expression: "happy" });
  drawCharacter(ctx, "zip", cx + 145, cy + 18 + Math.sin(time * 2 + 2) * 8, 72, { angle: .28, expression: "happy" });
}
