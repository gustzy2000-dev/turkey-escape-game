// Lari, Kalkun, Lari! — tuning and constants.
// All distances in pixels on a 1280x720 canvas, all times in frames (60 fps).

export const CONFIG = {
  canvasW: 1280,
  canvasH: 720,
  groundY: 620,

  // Player movement
  gravity: 0.85,
  jumpVel: -15.5,
  runSpeed: 5.0, // steady run, px per frame
  dashSpeed: 8.6, // holding Right / D
  minSpeed: 2.0, // while stumbling
  accel: 0.35,
  pxPerMetre: 10, // 10 px of running = 1 m of distance

  // Goal and lives
  winDistance: 500, // metres to the forest
  startLives: 3,
  invulnFrames: 90, // after a knife hit

  // Farmer chase
  farmerStartX: 30,
  farmerBaseSpeed: 4.55,
  farmerCatchUpSpeed: 6.6, // when the turkey is slow or stumbling
  farmerFallBackSpeed: 3.1, // when the turkey dashes
  farmerCatchGap: 58, // farmer catches the turkey inside this gap

  // Hazards
  ovenW: 92,
  ovenH: 74,
  ovenGapMin: 95, // frames between ovens, scaled by stage
  ovenGapMax: 165,
  knifeW: 14,
  knifeH: 54,
  knifeFallSpeed: 7.5,
  cornScore: 10,
  cornBob: 6,

  // Stages: name, distance where it starts, knife spawn chance per frame,
  // farmer speed bonus, oven gap multiplier.
  stages: [
    { name: 'Halaman Peternakan', from: 0, knifeRate: 0.006, farmerBonus: 0.0, ovenGap: 1.0 },
    { name: 'Gudang', from: 150, knifeRate: 0.012, farmerBonus: 0.35, ovenGap: 0.85 },
    { name: 'Dapur', from: 350, knifeRate: 0.02, farmerBonus: 0.7, ovenGap: 0.7 },
  ],

  // Colours: a warm autumn palette, shared by the whole game.
  palette: {
    skyTop: '#ffe3a3',
    skyMid: '#ffc46b',
    skyLow: '#ff9d5c',
    sun: '#fff3c4',
    cloud: 'rgba(255, 248, 230, 0.9)',
    ground: '#8a5a2b',
    groundDark: '#6e451f',
    grass: '#c98a3d',
    fence: '#7a4a21',
    treeTrunk: '#6b3f1d',
    leafA: '#e07b2a',
    leafB: '#d94f1e',
    leafC: '#f2b234',
    barnRed: '#a63d2a',
    barnRoof: '#7c2d1e',
    kitchenWall: '#f3d9a4',
    kitchenTile: '#e8b96f',
    turkeyBody: '#8d5a2b',
    turkeyWing: '#6e451f',
    turkeyHead: '#c98a4b',
    turkeyBeak: '#e8a13c',
    turkeyWattle: '#d43d2a',
    turkeyTail: '#b06a1e',
    farmerShirt: '#3f6ea5',
    farmerPants: '#5b4636',
    farmerHat: '#e8c85a',
    farmerSkin: '#f0c08a',
    ovenBody: '#4a4a52',
    ovenDoor: '#2e2e34',
    ovenFire: '#ff7b1c',
    knifeBlade: '#dfe3e8',
    knifeHandle: '#3a2a1a',
    corn: '#f7c948',
    cornHusk: '#5f9e3a',
    hudBg: 'rgba(60, 30, 8, 0.72)',
    hudText: '#fff3d6',
    accent: '#d43d2a',
  },
};
