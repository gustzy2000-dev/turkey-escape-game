// Hazards and pickups: ovens to jump over, carving knives that fall from
// the sky, and corn to collect. Spawning follows the distance the turkey
// has run; later stages spawn more, closer together.

import { CONFIG } from './config.js';
import { range } from './random.js';

export function createHazards() {
  return {
    ovens: [], // { x, w, h, passed }
    knives: [], // { x, y, vy, spin }
    corns: [], // { x, y, bob, taken }
    ovenTimer: 70,
    cornTimer: 30,
  };
}

function spawnOven(h, rng) {
  h.ovens.push({
    x: CONFIG.canvasW + 60,
    w: CONFIG.ovenW,
    h: CONFIG.ovenH,
    passed: false,
  });
}

function spawnKnife(h, rng) {
  h.knives.push({
    x: range(rng, 500, CONFIG.canvasW - 40),
    y: -60,
    vy: CONFIG.knifeFallSpeed + rng() * 2.5,
    spin: range(rng, -0.12, 0.12),
    rot: range(rng, -0.3, 0.3),
  });
}

function spawnCorn(h, rng, baseY) {
  // A little arc of three cobs, easy to grab while running.
  const x0 = CONFIG.canvasW + 40;
  const ys = [baseY - 90, baseY - 130, baseY - 90];
  for (let i = 0; i < 3; i++) {
    h.corns.push({ x: x0 + i * 46, y: ys[i], bob: rng() * 6.28, taken: false });
  }
}

// One tick. `scroll` is how many pixels the world moved this frame.
// Returns an array of events: { type: 'oven-hit' | 'knife-hit' | 'corn',
//   x, y } for the game to react to.
export function updateHazards(h, rng, scroll, stage, turkey, dt) {
  const events = [];

  // --- Spawning ---
  h.ovenTimer -= dt;
  if (h.ovenTimer <= 0) {
    spawnOven(h, rng);
    const gap = range(rng, CONFIG.ovenGapMin, CONFIG.ovenGapMax) * stage.ovenGap;
    h.ovenTimer = gap;
  }
  h.cornTimer -= dt;
  if (h.cornTimer <= 0) {
    spawnCorn(h, rng, CONFIG.groundY);
    h.cornTimer = range(rng, 170, 320);
  }
  if (rng() < stage.knifeRate * dt) {
    spawnKnife(h, rng);
  }

  // --- Ovens: scroll left, check collision and passing ---
  const tBox = {
    x: turkey.x - turkey.width / 2 + 8,
    y: turkey.y - turkey.height + 8,
    w: turkey.width - 16,
    h: turkey.height - 12,
  };
  for (const o of h.ovens) {
    o.x -= scroll;
    const oBox = { x: o.x - o.w / 2, y: CONFIG.groundY - o.h, w: o.w, h: o.h };
    const overlap =
      tBox.x < oBox.x + oBox.w && tBox.x + tBox.w > oBox.x &&
      tBox.y < oBox.y + oBox.h && tBox.y + tBox.h > oBox.y;
    if (overlap && turkey.onGround && turkey.invuln <= 0) {
      events.push({ type: 'oven-hit', x: o.x, y: CONFIG.groundY - o.h });
      // Push the oven behind so it does not hit twice.
      o.x = turkey.x - 200;
    }
    if (!o.passed && o.x + o.w / 2 < turkey.x - turkey.width / 2) {
      o.passed = true;
      events.push({ type: 'oven-cleared', x: o.x, y: CONFIG.groundY });
    }
  }
  h.ovens = h.ovens.filter((o) => o.x > -160);

  // --- Knives: fall and scroll a little, check collision ---
  for (const k of h.knives) {
    k.y += k.vy * dt;
    k.x -= scroll * 0.35;
    k.rot += k.spin * dt;
    const kBox = { x: k.x - 7, y: k.y - 26, w: 14, h: 52 };
    const overlap =
      turkey.invuln <= 0 &&
      tBox.x < kBox.x + kBox.w && tBox.x + tBox.w > kBox.x &&
      tBox.y < kBox.y + kBox.h && tBox.y + tBox.h > kBox.y;
    if (overlap) {
      events.push({ type: 'knife-hit', x: k.x, y: k.y });
      k.y = CONFIG.canvasH + 100; // remove after the hit
    }
  }
  h.knives = h.knives.filter((k) => k.y < CONFIG.canvasH + 40 && k.x > -60);

  // --- Corn: scroll, bob, check pickup ---
  for (const c of h.corns) {
    c.x -= scroll;
    c.bob += 0.08 * dt;
    if (!c.taken) {
      const dx = c.x - turkey.x;
      const dy = c.y + Math.sin(c.bob) * CONFIG.cornBob - (turkey.y - 40);
      if (dx * dx + dy * dy < 55 * 55) {
        c.taken = true;
        events.push({ type: 'corn', x: c.x, y: c.y });
      }
    }
  }
  h.corns = h.corns.filter((c) => c.x > -60 && !c.taken);

  return events;
}
