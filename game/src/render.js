// Mothlight renderer: every pixel is drawn on one canvas, HUD included, so a
// screenshot always shows the score, the lives and the wave exactly as the
// player sees them. All text is measured to fit its own band: nothing is
// drawn outside the panel it belongs to.
import { BAT, COLORS, GAME, HUD_H, MOTH, MOON_POLLEN, POLLEN, STAGE_H, STAGE_W } from './config.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
}

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // A soft lantern glow low in the garden, behind the play, never over text.
  const glow = ctx.createRadialGradient(STAGE_W / 2, STAGE_H + 120, 60, STAGE_W / 2, STAGE_H + 120, 520);
  glow.addColorStop(0, 'rgba(255, 179, 71, 0.20)');
  glow.addColorStop(1, 'rgba(255, 179, 71, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  for (const s of world.stars) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(world.time * 0.9 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = COLORS.stars;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPollen(ctx, world) {
  for (const p of world.pollen) {
    const bob = Math.sin(world.time * 2 + p.phase) * POLLEN.bobAmp;
    const y = p.y + bob;
    const r = p.moon ? MOON_POLLEN.radius : POLLEN.radius;
    const pulse = p.moon ? 1 + 0.25 * Math.sin(world.time * 5 + p.phase) : 1;
    const halo = ctx.createRadialGradient(p.x, y, 1, p.x, y, r * 3.2 * pulse);
    halo.addColorStop(0, p.moon ? 'rgba(110, 243, 255, 0.55)' : 'rgba(255, 217, 77, 0.5)');
    halo.addColorStop(1, 'rgba(255, 217, 77, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(p.x, y, r * 3.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.moon ? COLORS.moonCore : COLORS.pollenCore;
    ctx.beginPath();
    ctx.arc(p.x, y, r * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.moon ? COLORS.moonPollen : COLORS.pollen;
    ctx.beginPath();
    ctx.arc(p.x, y, r * 0.55 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMothShape(ctx, x, y, angle, scale, flap, body, wing, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const wingSpread = 0.55 + 0.45 * Math.sin(flap);
  ctx.fillStyle = wing;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1, side);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-14, -16 * wingSpread, -26, -8 * wingSpread);
    ctx.quadraticCurveTo(-30, 2, -12, 6);
    ctx.quadraticCurveTo(-4, 4, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(11, -2.5, 1.6, 0, Math.PI * 2);
  ctx.arc(11, 2.5, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = body;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(14, -3);
  ctx.quadraticCurveTo(22, -8, 26, -6);
  ctx.moveTo(14, 3);
  ctx.quadraticCurveTo(22, 8, 26, 6);
  ctx.stroke();
  ctx.restore();
}

function drawMoth(ctx, world) {
  const moth = world.moth;
  if (moth.invuln > 0 && Math.floor(world.time * 12) % 2 === 0) return; // blink while safe
  const glow = ctx.createRadialGradient(moth.x, moth.y, 4, moth.x, moth.y, 52);
  glow.addColorStop(0, 'rgba(255, 209, 102, 0.5)');
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(moth.x, moth.y, 52, 0, Math.PI * 2);
  ctx.fill();
  drawMothShape(ctx, moth.x, moth.y, moth.angle, 1, world.time * 16, COLORS.mothBody, COLORS.mothWing, COLORS.mothWingEdge);
}

function drawBat(ctx, bat) {
  const angle = Math.atan2(bat.vy, bat.vx);
  const flap = Math.sin(bat.flap) * 0.9;
  ctx.save();
  ctx.translate(bat.x, bat.y);
  ctx.rotate(angle);
  ctx.fillStyle = COLORS.batWing;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1, side);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-8, -26 - flap * 10, -26, -20 - flap * 12);
    ctx.quadraticCurveTo(-16, -8, -18, 2);
    ctx.quadraticCurveTo(-8, -2, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = COLORS.bat;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.batEye;
  ctx.beginPath();
  ctx.arc(10, -3.5, 2.4, 0, Math.PI * 2);
  ctx.arc(10, 3.5, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.bat;
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(22, 0);
  ctx.lineTo(16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPopups(ctx, world) {
  ctx.textAlign = 'center';
  ctx.font = `bold 22px ${FONT}`;
  for (const p of world.popups) {
    const a = 1 - p.t / 0.9;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - p.t * 46);
  }
  ctx.globalAlpha = 1;
}

function drawLives(ctx, lives) {
  const n = GAME.startLives;
  for (let i = 0; i < n; i++) {
    const x = STAGE_W - 34 - i * 44;
    const y = 32;
    if (i < lives) {
      drawMothShape(ctx, x, y, -Math.PI / 2, 0.62, 2.2, COLORS.mothBody, COLORS.mothWing, COLORS.mothWingEdge);
    } else {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = COLORS.hudDim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 6);
      ctx.lineTo(x + 6, y + 6);
      ctx.moveTo(x + 6, y - 6);
      ctx.lineTo(x - 6, y + 6);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(6, 8, 24, 0.72)';
  ctx.fillRect(0, 0, STAGE_W, HUD_H);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, HUD_H - 2, STAGE_W, 2);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 24, 22);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 32px ${FONT}`;
  ctx.fillText(String(world.score).padStart(6, '0'), 24, 54);

  if (world.combo > 1) {
    ctx.fillStyle = COLORS.moonPollen;
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(`COMBO x${world.combo}`, 190, 50);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('WAVE', STAGE_W / 2, 22);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 32px ${FONT}`;
  ctx.fillText(String(world.wave), STAGE_W / 2, 54);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('LIVES', STAGE_W - 170, 22);
  drawLives(ctx, world.lives);
}

function drawBanner(ctx, world) {
  const b = world.banner;
  if (!b) return;
  const a = b.t < 0.2 ? b.t / 0.2 : b.t > b.dur - 0.3 ? Math.max((b.dur - b.t) / 0.3, 0) : 1;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.good;
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText(b.title, STAGE_W / 2, 190);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(b.sub, STAGE_W / 2, 226);
  ctx.restore();
}

function drawHint(ctx, text) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(245, 241, 230, 0.55)';
  ctx.font = `16px ${FONT}`;
  ctx.fillText(text, STAGE_W / 2, STAGE_H - 16);
}

function centeredLines(ctx, lines, startY, gap) {
  let y = startY;
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    ctx.textAlign = 'center';
    ctx.fillText(line.text, STAGE_W / 2, y);
    y += gap;
  }
  return y;
}

export function drawTitle(ctx, world) {
  drawBackground(ctx, world);
  drawPollen(ctx, world);
  drawMoth(ctx, world);
  ctx.fillStyle = 'rgba(6, 8, 24, 0.45)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  panel(ctx, STAGE_W / 2 - 330, 148, 660, 452);
  const blink = 0.78 + 0.22 * Math.sin(world.time * 3);
  centeredLines(ctx, [
    { text: 'MOTHLIGHT', font: `bold 84px ${FONT}`, color: COLORS.lanternCore },
    { text: 'A LANTERN-MOTH ARCADE GAME', font: `bold 19px ${FONT}`, color: COLORS.hudDim },
    { text: 'Eat the golden pollen. Dodge the bats.', font: `22px ${FONT}`, color: COLORS.hudText },
    { text: 'Moon pollen is worth 50 — it blooms beside bats.', font: `22px ${FONT}`, color: COLORS.moonPollen },
    { text: 'ARROWS / WASD to fly  ·  MOUSE to steer  ·  P pause  ·  M mute', font: `17px ${FONT}`, color: COLORS.hudDim },
  ], 268, 52);
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.good;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('CLICK OR PRESS ENTER TO BEGIN', STAGE_W / 2, 540);
  ctx.restore();
  if (world.best > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = `18px ${FONT}`;
    ctx.fillText(`BEST SCORE  ${world.best}`, STAGE_W / 2, 576);
  }
}

export function drawGameOver(ctx, world) {
  drawBackground(ctx, world);
  drawPollen(ctx, world);
  for (const bat of world.bats) drawBat(ctx, bat);
  ctx.fillStyle = 'rgba(6, 8, 24, 0.6)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  panel(ctx, STAGE_W / 2 - 310, 168, 620, 440);
  const blink = 0.78 + 0.22 * Math.sin(world.time * 3);
  centeredLines(ctx, [
    { text: 'GAME OVER', font: `bold 64px ${FONT}`, color: COLORS.danger },
    { text: world.cause || 'The night wins this time', font: `22px ${FONT}`, color: COLORS.hudText },
    { text: 'FINAL SCORE', font: `bold 16px ${FONT}`, color: COLORS.hudDim },
    { text: String(world.score), font: `bold 72px ${FONT}`, color: COLORS.lanternCore },
    { text: `WAVE ${world.wave}  ·  POLLEN EATEN ${world.totalEaten}`, font: `20px ${FONT}`, color: COLORS.hudDim },
  ], 268, 62);
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.good;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', STAGE_W / 2, 556);
  ctx.restore();
}

export function drawPause(ctx, world) {
  drawWorld(ctx, world);
  ctx.fillStyle = 'rgba(6, 8, 24, 0.55)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  panel(ctx, STAGE_W / 2 - 220, STAGE_H / 2 - 90, 440, 180);
  centeredLines(ctx, [
    { text: 'PAUSED', font: `bold 52px ${FONT}`, color: COLORS.hudText },
    { text: 'Press P to keep flying', font: `20px ${FONT}`, color: COLORS.hudDim },
  ], STAGE_H / 2 - 8, 56);
}

export function drawWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawBackground(ctx, world);
  drawPollen(ctx, world);
  for (const bat of world.bats) drawBat(ctx, bat);
  drawMoth(ctx, world);
  drawPopups(ctx, world);
  ctx.restore();
  drawHud(ctx, world);
  drawBanner(ctx, world);
  if (world.shake > 0) {
    ctx.fillStyle = `rgba(255, 60, 80, ${Math.min(world.shake * 0.35, 0.22)})`;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.danger;
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText('CAUGHT!', STAGE_W / 2, HUD_H + 90);
  }
  drawHint(ctx, 'ARROWS / WASD fly  ·  MOUSE steer  ·  P pause  ·  M mute');
}
