// Deterministic screenshot scenes (?shot=title|play|danger|end). Each one
// sets a fixed game state so a screenshot render is reproducible: same
// turkey, same farmer, same hazards, every time.

import { CONFIG } from './config.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createHazards } from './hazards.js';
import { stageFor } from './world.js';

// Build the fixed state for one named shot, on top of a fresh game state.
export function applyShot(state, name) {
  state.time = 120;
  state.hazards = createHazards();

  if (name === 'title') {
    state.mode = 'title';
    state.turkey = createTurkey();
    state.farmer = createFarmer();
    state.farmer.x = 120;
    state.distance = 0;
    state.score = 0;
    state.lives = CONFIG.startLives;
    state.cornCount = 0;
    state.offsetPx = 0;
    state.stage = stageFor(0);
    return state;
  }

  if (name === 'play') {
    state.mode = 'playing';
    state.distance = 120;
    state.score = 150;
    state.lives = 3;
    state.cornCount = 4;
    state.offsetPx = 120 * CONFIG.pxPerMetre;
    state.stage = stageFor(120);
    state.turkey = createTurkey();
    state.turkey.x = 320;
    state.turkey.anim = 8;
    state.turkey.speed = CONFIG.runSpeed;
    state.farmer = createFarmer();
    state.farmer.x = 80; // far enough back that the danger warning stays off
    state.hazards.ovens = [
      { x: 760, w: CONFIG.ovenW, h: CONFIG.ovenH, passed: false },
      { x: 1120, w: CONFIG.ovenW, h: CONFIG.ovenH, passed: false },
    ];
    state.hazards.corns = [
      { x: 560, y: CONFIG.groundY - 100, bob: 0.4, taken: false },
      { x: 606, y: CONFIG.groundY - 140, bob: 1.2, taken: false },
      { x: 652, y: CONFIG.groundY - 100, bob: 2.1, taken: false },
    ];
    state.hazards.knives = [];
    return state;
  }

  if (name === 'danger') {
    state.mode = 'playing';
    state.distance = 380;
    state.score = 860;
    state.lives = 1;
    state.cornCount = 21;
    state.offsetPx = 380 * CONFIG.pxPerMetre;
    state.stage = stageFor(380);
    state.turkey = createTurkey();
    state.turkey.x = 330;
    state.turkey.y = CONFIG.groundY - 60;
    state.turkey.onGround = false;
    state.turkey.vy = -4;
    state.turkey.anim = 20;
    state.turkey.speed = CONFIG.minSpeed;
    state.turkey.stumble = 18;
    state.farmer = createFarmer();
    state.farmer.x = 240; // right behind the turkey
    state.hazards.ovens = [
      { x: 700, w: CONFIG.ovenW, h: CONFIG.ovenH, passed: false },
    ];
    state.hazards.knives = [
      { x: 620, y: 180, vy: 8, spin: 0.05, rot: 0.2 },
      { x: 900, y: 90, vy: 9, spin: -0.06, rot: -0.25 },
      { x: 420, y: 300, vy: 8, spin: 0.04, rot: 0.1 },
    ];
    state.hazards.corns = [
      { x: 980, y: CONFIG.groundY - 110, bob: 0.9, taken: false },
    ];
    return state;
  }

  if (name === 'end') {
    state.mode = 'won';
    state.distance = CONFIG.winDistance;
    state.score = 1250;
    state.lives = 2;
    state.cornCount = 32;
    state.offsetPx = CONFIG.winDistance * CONFIG.pxPerMetre;
    state.stage = stageFor(CONFIG.winDistance);
    state.turkey = createTurkey();
    state.turkey.x = 640;
    state.turkey.anim = 4;
    state.farmer = createFarmer();
    state.farmer.x = 60;
    state.hazards.ovens = [];
    state.hazards.knives = [];
    state.hazards.corns = [];
    return state;
  }

  return state;
}

export const SHOT_NAMES = ['title', 'play', 'danger', 'end'];
