// Lari, Kalkun, Lari! — game loop and state machine.
// Modes: 'title' -> 'playing' -> 'won' | 'caught'. The turkey runs right,
// the farmer chases from the left, ovens and knives threaten it, corn
// scores points, and 500 m of running reaches the forest.

import { CONFIG } from './config.js';
import { makeRng } from './random.js';
import { stageFor } from './world.js';
import { createTurkey, updateTurkey, stumbleTurkey, hurtTurkey } from './turkey.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { createHazards, updateHazards } from './hazards.js';
import { draw, TITLE_BUTTON, END_BUTTON } from './render.js';
import { createInput, clickedInside } from './input.js';
import { applyShot } from './shots.js';
import {
  unlockAudio,
  playJump,
  playCorn,
  playHit,
  playStumble,
  playCaught,
  playWin,
  playClick,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvasW;
canvas.height = CONFIG.canvasH;

const input = createInput(canvas);

function freshState() {
  return {
    mode: 'title',
    time: 0,
    distance: 0,
    score: 0,
    lives: CONFIG.startLives,
    cornCount: 0,
    offsetPx: 0,
    stage: stageFor(0),
    turkey: createTurkey(),
    farmer: createFarmer(),
    hazards: createHazards(),
    rng: makeRng(20261127),
    message: '',
    messageTimer: 0,
  };
}

let state = freshState();

// A ?shot= name freezes the game on one deterministic scene (for the
// screenshots). Without it the game starts on the title screen.
const shotName = new URLSearchParams(window.location.search).get('shot');
let frozen = false;
if (shotName) {
  applyShot(state, shotName);
  frozen = true;
}

function startRun() {
  state = freshState();
  state.mode = 'playing';
  playClick();
}

function endRun(won) {
  state.mode = won ? 'won' : 'caught';
  if (won) {
    state.score += state.lives * 100; // bonus for every heart kept
    playWin();
  } else {
    playCaught();
  }
}

function tick() {
  state.time += 1;

  if (state.mode === 'title') {
    // The world drifts slowly behind the title so it feels alive.
    state.offsetPx += 1;
    if (input.enterPressed || clickedInside(input, TITLE_BUTTON)) {
      unlockAudio();
      startRun();
    }
    input.consume();
    return;
  }

  if (state.mode === 'won' || state.mode === 'caught') {
    if (input.restartPressed || input.enterPressed || clickedInside(input, END_BUTTON)) {
      unlockAudio();
      startRun();
    }
    input.consume();
    return;
  }

  // --- playing ---
  if (frozen) return; // a screenshot scene never advances

  const t = state.turkey;
  const jumped = updateTurkey(t, { left: input.left, right: input.right, jump: input.jump() }, 1);
  if (jumped) playJump();

  // Distance and score grow with the turkey's speed.
  const scroll = t.speed;
  state.offsetPx += scroll;
  state.distance += scroll / CONFIG.pxPerMetre;
  state.score += Math.floor(scroll / CONFIG.pxPerMetre);

  // Stage changes as the distance grows.
  const newStage = stageFor(state.distance);
  if (newStage !== state.stage) {
    state.stage = newStage;
    state.message = `Memasuki ${newStage.name}!`;
    state.messageTimer = 120;
  }
  if (state.messageTimer > 0) state.messageTimer -= 1;

  // The farmer chases.
  const caught = updateFarmer(state.farmer, t, state.stage, 1);
  if (caught) {
    endRun(false);
    input.consume();
    return;
  }

  // Hazards and pickups.
  const events = updateHazards(state.hazards, state.rng, scroll, state.stage, t, 1);
  for (const ev of events) {
    if (ev.type === 'oven-hit') {
      stumbleTurkey(t, 42);
      playStumble();
    } else if (ev.type === 'knife-hit') {
      state.lives -= 1;
      hurtTurkey(t);
      playHit();
      if (state.lives <= 0) {
        endRun(false);
      }
    } else if (ev.type === 'corn') {
      state.score += CONFIG.cornScore;
      state.cornCount += 1;
      playCorn();
    } else if (ev.type === 'oven-cleared') {
      state.score += 5;
    }
  }

  // Reached the forest: escaped!
  if (state.distance >= CONFIG.winDistance) {
    state.distance = CONFIG.winDistance;
    endRun(true);
  }

  input.consume();
}

function frame() {
  tick();
  draw(ctx, state);
  // Stage-change toast.
  if (state.messageTimer > 0 && state.mode === 'playing') {
    ctx.fillStyle = 'rgba(60, 30, 8, 0.72)';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(state.message).width + 48;
    ctx.fillRect(640 - w / 2, 120, w, 48);
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(state.message, 640, 145);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
