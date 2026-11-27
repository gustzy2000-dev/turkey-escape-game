// The turkey: the player. It runs to the right, jumps over ovens, dashes
// when the player holds Right, and stumbles (loses speed) after hitting an
// oven. The turkey's screen x stays in a band; the world scrolls under it.

import { CONFIG } from './config.js';

export function createTurkey() {
  return {
    x: 300, // screen x
    y: CONFIG.groundY, // feet y
    vy: 0,
    onGround: true,
    speed: 0, // current run speed, px per frame
    dashing: false,
    stumble: 0, // frames of stumble left
    invuln: 0, // frames of invulnerability left
    anim: 0, // run-cycle frame counter
    width: 64,
    height: 72,
  };
}

// One tick of the turkey. `input` has { left, right, jump } booleans.
// Returns 'jumped' when a jump started this frame, else null.
export function updateTurkey(t, input, dt) {
  t.anim += dt;

  // Target speed: dash while holding Right, steady otherwise, slow while
  // stumbling, and a little slower while moving left.
  let target = CONFIG.runSpeed;
  t.dashing = false;
  if (input.right) {
    target = CONFIG.dashSpeed;
    t.dashing = true;
  } else if (input.left) {
    target = CONFIG.runSpeed * 0.55;
  }
  if (t.stumble > 0) {
    target = CONFIG.minSpeed;
    t.stumble -= dt;
  }
  if (t.speed < target) t.speed = Math.min(target, t.speed + CONFIG.accel);
  else if (t.speed > target) t.speed = Math.max(target, t.speed - CONFIG.accel * 1.4);

  // Screen x drifts a little with the controls, inside a band.
  if (input.right) t.x = Math.min(520, t.x + 1.6 * dt);
  else if (input.left) t.x = Math.max(170, t.x - 2.2 * dt);
  else t.x += (300 - t.x) * 0.02 * dt;

  // Jump: only from the ground.
  let jumped = null;
  if (input.jump && t.onGround) {
    t.vy = CONFIG.jumpVel;
    t.onGround = false;
    jumped = 'jumped';
  }

  // Gravity and landing.
  if (!t.onGround) {
    t.vy += CONFIG.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= CONFIG.groundY) {
      t.y = CONFIG.groundY;
      t.vy = 0;
      t.onGround = true;
    }
  }

  if (t.invuln > 0) t.invuln -= dt;
  return jumped;
}

// The turkey tripped on an oven: it stumbles and the farmer gains.
export function stumbleTurkey(t, frames) {
  t.stumble = Math.max(t.stumble, frames);
  t.speed = Math.min(t.speed, CONFIG.minSpeed + 1);
}

// The turkey was hit by a knife: it loses a life and flashes invulnerable.
export function hurtTurkey(t) {
  t.invuln = CONFIG.invulnFrames;
}

// Bounding box of the turkey's body, for collision checks.
export function turkeyBox(t) {
  return {
    x: t.x - t.width / 2 + 6,
    y: t.y - t.height + 6,
    w: t.width - 12,
    h: t.height - 10,
  };
}
