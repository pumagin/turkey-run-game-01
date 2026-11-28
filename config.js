// Gobble's Great Escape — tuning constants and stage table.
// One place for every number the designers tweak: speeds, gravity, spawn
// cadence, stage boundaries and the escape distance.
export const GAME = {
  width: 1280,
  height: 720,
  groundY: 600,
  gravity: 2600,
  jumpVelocity: -980,
  slideTime: 0.55,
  baseSpeed: 340,
  maxSpeed: 640,
  speedGainPerMetre: 0.09,
  escapeDistance: 2000,
  startLives: 3,
  cornScore: 50,
  featherScore: 200,
  metreScore: 1,
};

export const STAGES = [
  {
    id: 'farmyard',
    name: '1 · THE FARMYARD',
    from: 0,
    skyTop: '#f7b733',
    skyBottom: '#fde9c8',
    hillFar: '#d9a05b',
    hillNear: '#a8642e',
    ground: '#8a5a2b',
    groundTop: '#c98f4e',
    banner: 'The farmyard — run, Gobble, run!',
  },
  {
    id: 'barn',
    name: '2 · THE OLD BARN',
    from: 600,
    skyTop: '#e2703a',
    skyBottom: '#f6c177',
    hillFar: '#9c4a2f',
    hillNear: '#6e2f1d',
    ground: '#5d3a1e',
    groundTop: '#96683a',
    banner: 'Through the barn — the farmer is close!',
  },
  {
    id: 'kitchen',
    name: '3 · THE KITCHEN',
    from: 1500,
    skyTop: '#7a2e2e',
    skyBottom: '#d98e4a',
    hillFar: '#5c2333',
    hillNear: '#3e1a24',
    ground: '#4a2c20',
    groundTop: '#7d4a2e',
    banner: 'The kitchen! Past the oven — freedom is near!',
  },
];

export function stageFor(distance) {
  let current = STAGES[0];
  for (const stage of STAGES) if (distance >= stage.from) current = stage;
  return current;
}

export const OBSTACLE_KINDS = {
  hay: { width: 64, height: 62, jumpable: true, label: 'Hay bale' },
  fence: { width: 46, height: 84, jumpable: true, label: 'Fence' },
  oven: { width: 96, height: 128, jumpable: true, label: 'Oven' },
  knife: { width: 54, height: 150, jumpable: false, label: 'Carving knife' },
  pumpkin: { width: 58, height: 52, jumpable: true, label: 'Pumpkin' },
};
