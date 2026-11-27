// The farmer: the chaser. He starts behind the turkey and never stops.
// He closes in whenever the turkey is slow or stumbling, and falls back
// whenever the turkey dashes. Catching the turkey ends the run.

import { CONFIG } from './config.js';

export function createFarmer() {
  return {
    x: CONFIG.farmerStartX,
    y: CONFIG.groundY,
    speed: 0,
    anim: 0,
    width: 70,
    height: 92,
  };
}

// One tick of the farmer. `turkey` is the player, `stage` the current
// stage (it adds a speed bonus). Returns 'caught' when he reaches the
// turkey, else null.
export function updateFarmer(f, turkey, stage, dt) {
  f.anim += dt;

  // His target speed depends on what the turkey is doing: fast when the
  // turkey is slow or stumbling, slow when the turkey dashes away.
  let target = CONFIG.farmerBaseSpeed + stage.farmerBonus;
  if (turkey.stumble > 0 || turkey.speed < CONFIG.runSpeed * 0.8) {
    target = CONFIG.farmerCatchUpSpeed + stage.farmerBonus;
  } else if (turkey.dashing) {
    target = CONFIG.farmerFallBackSpeed;
  }

  if (f.speed < target) f.speed = Math.min(target, f.speed + 0.12 * dt);
  else if (f.speed > target) f.speed = Math.max(target, f.speed - 0.1 * dt);

  // He runs at his own speed while the world scrolls at the turkey's
  // speed, so his screen x is the difference of the two.
  f.x += (f.speed - turkey.speed) * dt;

  // He never falls further back than his starting spot, and never runs
  // off the left edge.
  if (f.x < 10) f.x = 10;

  // Caught when his hands reach the turkey's tail.
  if (f.x + f.width / 2 + 14 >= turkey.x - turkey.width / 2) {
    return 'caught';
  }
  return null;
}

// How close the danger is, 0 (far away) to 1 (about to catch).
export function dangerLevel(f, turkey) {
  const gap = turkey.x - turkey.width / 2 - (f.x + f.width / 2);
  const span = 300;
  return Math.max(0, Math.min(1, 1 - gap / span));
}
