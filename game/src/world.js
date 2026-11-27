// The world the turkey runs through: stage lookup and the scenery that
// scrolls past (fences, autumn trees, the barn, the kitchen). Scenery is
// derived from distance with a hash, so it is stable and never jumps.

import { CONFIG } from './config.js';
import { hash01 } from './random.js';

// Which stage the turkey is in at a given distance (metres).
export function stageFor(distance) {
  const stages = CONFIG.stages;
  let stage = stages[0];
  for (const s of stages) {
    if (distance >= s.from) stage = s;
  }
  return stage;
}

export function stageIndex(distance) {
  const stages = CONFIG.stages;
  let idx = 0;
  for (let i = 0; i < stages.length; i++) {
    if (distance >= stages[i].from) idx = i;
  }
  return idx;
}

// Background props for one screenful of world. `offsetPx` is how far the
// world has scrolled in pixels. Returns trees, fence posts and a big prop
// (barn or kitchen table) with screen x positions.
export function sceneryFor(offsetPx) {
  const trees = [];
  const fences = [];
  // Trees roughly every 170 px of world.
  const firstTree = Math.floor(offsetPx / 170);
  for (let i = firstTree - 1; i < firstTree + 10; i++) {
    const wx = i * 170 + hash01(i * 7 + 3) * 90;
    trees.push({
      x: wx - offsetPx,
      h: 120 + hash01(i * 11 + 1) * 90,
      leaf: Math.floor(hash01(i * 13 + 5) * 3),
      sway: hash01(i * 17 + 9),
    });
  }
  // Fence posts roughly every 90 px of world.
  const firstFence = Math.floor(offsetPx / 90);
  for (let i = firstFence - 1; i < firstFence + 17; i++) {
    fences.push({ x: i * 90 - offsetPx });
  }
  // One big prop per 900 px of world: a barn in stage 1, a kitchen table
  // with hanging pots in stage 2, a haystack in stage 0.
  const propSlot = Math.floor(offsetPx / 900);
  const propX = propSlot * 900 + 420 - offsetPx;
  const propKind = hash01(propSlot * 23 + 4) < 0.5 ? 'hay' : 'cart';
  return { trees, fences, propX, propKind };
}

// Distance (metres) left until the next stage starts, or Infinity.
export function metresToNextStage(distance) {
  for (const s of CONFIG.stages) {
    if (s.from > distance) return s.from - distance;
  }
  return Infinity;
}
