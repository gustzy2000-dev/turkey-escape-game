// All canvas drawing: the autumn farm, the turkey, the farmer, the
// hazards, the HUD, and the title / end screens. Everything is drawn with
// canvas shapes; no images or external fonts are used.

import { CONFIG } from './config.js';
import { stageIndex, sceneryFor } from './world.js';
import { dangerLevel } from './farmer.js';

const P = CONFIG.palette;

export const TITLE_BUTTON = { x: 490, y: 470, w: 300, h: 72 };
export const END_BUTTON = { x: 490, y: 520, w: 300, h: 72 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.55, P.skyMid);
  g.addColorStop(1, P.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.groundY);
  // Sun
  ctx.fillStyle = P.sun;
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.45)';
  ctx.beginPath();
  ctx.arc(1080, 110, 74, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds
  ctx.fillStyle = P.cloud;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + time * 0.25) % (CONFIG.canvasW + 320)) - 160;
    const cy = 70 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48, cy + 8, 46, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, stageIdx) {
  ctx.fillStyle = P.ground;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.canvasW, CONFIG.canvasH - CONFIG.groundY);
  ctx.fillStyle = P.groundDark;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.canvasW, 8);
  // Grass tufts along the ground line.
  ctx.strokeStyle = P.grass;
  ctx.lineWidth = 3;
  for (let x = 12; x < CONFIG.canvasW; x += 46) {
    const h = 8 + ((x * 37) % 13);
    ctx.beginPath();
    ctx.moveTo(x, CONFIG.groundY + 2);
    ctx.lineTo(x - 4, CONFIG.groundY - h);
    ctx.moveTo(x + 6, CONFIG.groundY + 2);
    ctx.lineTo(x + 10, CONFIG.groundY - h - 4);
    ctx.stroke();
  }
  // Kitchen stage: a checkered floor band instead of dirt.
  if (stageIdx === 2) {
    for (let x = 0; x < CONFIG.canvasW; x += 64) {
      ctx.fillStyle = (x / 64) % 2 === 0 ? P.kitchenTile : P.kitchenWall;
      ctx.fillRect(x, CONFIG.groundY + 10, 64, CONFIG.canvasH - CONFIG.groundY - 10);
    }
  }
}

function drawTree(ctx, x, h, leaf, sway, time) {
  const top = CONFIG.groundY - h;
  ctx.fillStyle = P.treeTrunk;
  ctx.fillRect(x - 7, top + h * 0.45, 14, h * 0.55);
  const wob = Math.sin(time * 0.02 + sway * 6) * 3;
  const cols = [P.leafA, P.leafB, P.leafC];
  ctx.fillStyle = cols[leaf];
  ctx.beginPath();
  ctx.arc(x + wob, top + h * 0.28, h * 0.3, 0, Math.PI * 2);
  ctx.arc(x - h * 0.16 + wob, top + h * 0.42, h * 0.22, 0, Math.PI * 2);
  ctx.arc(x + h * 0.16 + wob, top + h * 0.42, h * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cols[(leaf + 1) % 3];
  ctx.beginPath();
  ctx.arc(x + wob, top + h * 0.14, h * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

function drawFence(ctx, x) {
  ctx.fillStyle = P.fence;
  ctx.fillRect(x - 4, CONFIG.groundY - 52, 8, 52);
  ctx.fillRect(x - 46, CONFIG.groundY - 44, 92, 7);
  ctx.fillRect(x - 46, CONFIG.groundY - 24, 92, 7);
}

function drawBarn(ctx, x) {
  const w = 260, h = 200;
  const y = CONFIG.groundY - h;
  ctx.fillStyle = P.barnRed;
  ctx.fillRect(x - w / 2, y + 60, w, h - 60);
  ctx.fillStyle = P.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14, y + 66);
  ctx.lineTo(x, y);
  ctx.lineTo(x + w / 2 + 14, y + 66);
  ctx.closePath();
  ctx.fill();
  // Door
  ctx.fillStyle = '#5b2318';
  ctx.fillRect(x - 34, y + 110, 68, 90);
  ctx.strokeStyle = '#e8c85a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 110);
  ctx.lineTo(x, y + 200);
  ctx.stroke();
  // Hay loft window
  ctx.fillStyle = '#ffe3a3';
  ctx.fillRect(x - 18, y + 74, 36, 26);
}

function drawScenery(ctx, state) {
  const stageIdx = stageIndex(state.distance);
  const sc = sceneryFor(state.offsetPx);
  // Far trees first.
  for (const t of sc.trees) {
    if (t.x > -120 && t.x < CONFIG.canvasW + 120) {
      drawTree(ctx, t.x, t.h, t.leaf, t.sway, state.time);
    }
  }
  // Big prop: barn in the barn stage, haystack or cart elsewhere.
  if (stageIdx === 1 && sc.propX > -200 && sc.propX < CONFIG.canvasW + 200) {
    drawBarn(ctx, sc.propX);
  } else if (sc.propX > -120 && sc.propX < CONFIG.canvasW + 120) {
    if (sc.propKind === 'hay') {
      ctx.fillStyle = P.leafC;
      ctx.beginPath();
      ctx.arc(sc.propX, CONFIG.groundY, 56, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#c98a1e';
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(sc.propX + i * 18, CONFIG.groundY - 8);
        ctx.lineTo(sc.propX + i * 14, CONFIG.groundY - 44);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = P.fence;
      ctx.fillRect(sc.propX - 50, CONFIG.groundY - 46, 100, 12);
      ctx.fillStyle = '#3a2a1a';
      ctx.beginPath();
      ctx.arc(sc.propX - 30, CONFIG.groundY - 8, 14, 0, Math.PI * 2);
      ctx.arc(sc.propX + 30, CONFIG.groundY - 8, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Fences in the farmyard stage.
  if (stageIdx === 0) {
    for (const f of sc.fences) {
      if (f.x > -60 && f.x < CONFIG.canvasW + 60) drawFence(ctx, f.x);
    }
  }
}

function drawOven(ctx, o) {
  const x = o.x - o.w / 2;
  const y = CONFIG.groundY - o.h;
  ctx.fillStyle = P.ovenBody;
  roundRect(ctx, x, y, o.w, o.h, 8);
  ctx.fill();
  ctx.fillStyle = P.ovenDoor;
  roundRect(ctx, x + 12, y + 16, o.w - 24, o.h - 28, 5);
  ctx.fill();
  // Fire glow in the door window.
  ctx.fillStyle = P.ovenFire;
  ctx.beginPath();
  ctx.ellipse(x + o.w / 2, y + 40, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.ellipse(x + o.w / 2, y + 42, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Chimney with a puff of smoke.
  ctx.fillStyle = '#3a3a42';
  ctx.fillRect(x + o.w - 26, y - 18, 16, 20);
  ctx.fillStyle = 'rgba(230, 230, 235, 0.75)';
  ctx.beginPath();
  ctx.arc(x + o.w - 18, y - 30, 9, 0, Math.PI * 2);
  ctx.arc(x + o.w - 10, y - 42, 12, 0, Math.PI * 2);
  ctx.fill();
  // Danger sign.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.moveTo(x + o.w / 2, y - 2);
  ctx.lineTo(x + o.w / 2 - 10, y + 12);
  ctx.lineTo(x + o.w / 2 + 10, y + 12);
  ctx.closePath();
  ctx.fill();
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.rot);
  ctx.fillStyle = P.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(7, -6);
  ctx.lineTo(5, 8);
  ctx.lineTo(-5, 8);
  ctx.lineTo(-7, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.knifeHandle;
  roundRect(ctx, -5, 8, 10, 18, 4);
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, c) {
  const y = c.y + Math.sin(c.bob) * CONFIG.cornBob;
  ctx.fillStyle = P.cornHusk;
  ctx.beginPath();
  ctx.moveTo(c.x - 12, y - 8);
  ctx.lineTo(c.x - 22, y + 14);
  ctx.lineTo(c.x - 6, y + 10);
  ctx.closePath();
  ctx.moveTo(c.x + 12, y - 8);
  ctx.lineTo(c.x + 22, y + 14);
  ctx.lineTo(c.x + 6, y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.corn;
  ctx.beginPath();
  ctx.ellipse(c.x, y, 12, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a416';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(c.x + i * 6 - 1, y - 12, 2, 24);
  }
}

function drawTurkey(ctx, t, time) {
  const bob = t.onGround ? Math.sin(t.anim * 0.35) * 3 : 0;
  const blink = t.invuln > 0 && Math.floor(time / 6) % 2 === 0;
  if (blink) return; // flash while invulnerable
  const x = t.x;
  const y = t.y + bob;
  ctx.save();
  ctx.translate(x, y);
  // Tail feathers.
  ctx.fillStyle = P.turkeyTail;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.35 - 0.2);
    ctx.beginPath();
    ctx.ellipse(-30, -52, 9, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = P.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  const flap = t.onGround ? Math.sin(t.anim * 0.35) * 6 : -14;
  ctx.fillStyle = P.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-6, -32 + flap * 0.4, 20, 13, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.fillStyle = P.turkeyHead;
  ctx.beginPath();
  ctx.ellipse(24, -58, 9, 20, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(30, -76, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = P.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(40, -78);
  ctx.lineTo(52, -74);
  ctx.lineTo(40, -70);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = P.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(38, -66, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(33, -79, 3, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  const run = t.onGround ? Math.sin(t.anim * 0.35) * 10 : 6;
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-8 + run, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8 - run, 0);
  ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, f, time) {
  const x = f.x;
  const y = f.y;
  const run = Math.sin(f.anim * 0.4) * 8;
  ctx.save();
  ctx.translate(x, y);
  // Legs.
  ctx.strokeStyle = P.farmerPants;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-6, -44);
  ctx.lineTo(-6 + run, 0);
  ctx.moveTo(6, -44);
  ctx.lineTo(6 - run, 0);
  ctx.stroke();
  // Body / shirt.
  ctx.fillStyle = P.farmerShirt;
  roundRect(ctx, -20, -88, 40, 48, 10);
  ctx.fill();
  // Overalls straps.
  ctx.fillStyle = P.farmerPants;
  ctx.fillRect(-14, -88, 7, 26);
  ctx.fillRect(7, -88, 7, 26);
  // Arms reaching forward.
  ctx.strokeStyle = P.farmerSkin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -76);
  ctx.lineTo(34 + run * 0.4, -66);
  ctx.moveTo(14, -64);
  ctx.lineTo(32 - run * 0.4, -52);
  ctx.stroke();
  // Head.
  ctx.fillStyle = P.farmerSkin;
  ctx.beginPath();
  ctx.arc(4, -102, 15, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = P.farmerHat;
  ctx.beginPath();
  ctx.ellipse(4, -112, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(4, -114, 13, Math.PI, 0);
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(-4, -96, 16, 4);
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.fillStyle = P.hudBg;
  roundRect(ctx, 16, 14, 330, 92, 12);
  ctx.fill();
  ctx.fillStyle = P.hudText;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Skor ${state.score}`, 32, 40);
  ctx.font = '20px sans-serif';
  ctx.fillText(`Jarak ${Math.floor(state.distance)} m / ${CONFIG.winDistance} m`, 32, 72);
  // Hearts, top right of the panel.
  drawHearts(ctx, 250, 40, state.lives);
  // Stage label, top centre.
  ctx.fillStyle = P.hudBg;
  roundRect(ctx, 500, 14, 280, 44, 12);
  ctx.fill();
  ctx.fillStyle = P.hudText;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.stage.name, 640, 37);
  // Distance progress bar, bottom.
  const prog = Math.min(1, state.distance / CONFIG.winDistance);
  ctx.fillStyle = 'rgba(60, 30, 8, 0.55)';
  roundRect(ctx, 240, 692, 800, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ee081';
  roundRect(ctx, 240, 692, 800 * prog, 14, 7);
  ctx.fill();
  // Forest flag at the end of the bar.
  ctx.fillStyle = '#2f7d32';
  ctx.fillRect(1034, 668, 4, 24);
  ctx.beginPath();
  ctx.moveTo(1038, 668);
  ctx.lineTo(1062, 674);
  ctx.lineTo(1038, 680);
  ctx.closePath();
  ctx.fill();
  // Danger flash when the farmer is close.
  const danger = dangerLevel(state.farmer, state.turkey);
  if (danger > 0.45 && state.mode === 'playing') {
    ctx.fillStyle = `rgba(212, 61, 42, ${(danger - 0.45) * 0.45})`;
    ctx.fillRect(0, 0, 120, CONFIG.canvasH);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('DIA DEKAT!', 16, 160);
  }
}

function drawHearts(ctx, x, y, lives) {
  for (let i = 0; i < CONFIG.startLives; i++) {
    const cx = x + i * 34;
    ctx.fillStyle = i < lives ? '#e8452c' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(cx, y + 9);
    ctx.bezierCurveTo(cx - 12, y - 4, cx - 4, y - 12, cx, y - 4);
    ctx.bezierCurveTo(cx + 4, y - 12, cx + 12, y - 4, cx, y + 9);
    ctx.fill();
  }
}

function drawButton(ctx, rect, label) {
  ctx.fillStyle = P.accent;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.6)';
  ctx.lineWidth = 3;
  roundRect(ctx, rect.x + 4, rect.y + 4, rect.w - 8, rect.h - 8, 10);
  ctx.stroke();
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(40, 18, 4, 0.45)';
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('LARI, KALKUN, LARI!', 640, 190);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('Kalkun kabur dari makan malam Thanksgiving!', 640, 250);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px sans-serif';
  ctx.fillText('Lompat oven, hindari pisau, kumpulkan jagung.', 640, 300);
  ctx.fillText('Petani mengejarmu — sampai ke hutan di 500 m!', 640, 332);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('← → / A D bergerak   •   Spasi / ↑ lompat   •   klik juga bisa', 640, 392);
  drawButton(ctx, TITLE_BUTTON, 'MULAI');
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('Tekan Enter atau klik MULAI', 640, 580);
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(40, 18, 4, 0.55)';
  ctx.fillRect(0, 0, CONFIG.canvasW, CONFIG.canvasH);
  ctx.textAlign = 'center';
  if (state.mode === 'won') {
    ctx.fillStyle = '#7ee081';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('LOLOS!', 640, 200);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '28px sans-serif';
    ctx.fillText('Kalkun sampai ke hutan. Thanksgiving batal!', 640, 260);
  } else {
    ctx.fillStyle = '#ff8a70';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('KETANGKAP!', 640, 200);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '28px sans-serif';
    ctx.fillText('Petani berhasil menangkap kalkun itu...', 640, 260);
  }
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`Skor akhir: ${state.score}`, 640, 340);
  ctx.font = '24px sans-serif';
  ctx.fillText(`Jarak: ${Math.floor(state.distance)} m  •  Jagung: ${state.cornCount}`, 640, 384);
  ctx.fillText(`Tahap terjauh: ${state.stage.name}`, 640, 420);
  drawButton(ctx, END_BUTTON, 'MAIN LAGI');
  ctx.font = '20px sans-serif';
  ctx.fillText('Tekan R atau klik MAIN LAGI', 640, 620);
}

// Main entry: draw the whole frame for the current state.
export function draw(ctx, state) {
  const stageIdx = stageIndex(state.distance);
  drawSky(ctx, state.time);
  drawScenery(ctx, state);
  drawGround(ctx, stageIdx);
  for (const o of state.hazards.ovens) drawOven(ctx, o);
  for (const c of state.hazards.corns) drawCorn(ctx, c);
  for (const k of state.hazards.knives) drawKnife(ctx, k);
  drawTurkey(ctx, state.turkey, state.time);
  drawFarmer(ctx, state.farmer, state.time);
  if (state.mode === 'playing') drawHud(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'won' || state.mode === 'caught') drawEnd(ctx, state);
}
