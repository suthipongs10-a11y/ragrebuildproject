import type { Anim } from '../knight/anims';
import type { WolfPose } from './rig';

/** Paw row: paws are round capsules, this centre puts their bottom pixel on frame.baseline. */
const G = 44.4;

const STAND: WolfPose = {
  hip: [15, 33],
  chest: [27, 32],
  head: [31.5, 26.5],
  headDeg: -4,
  face: 'calm',
  pawFN: [30, G],
  pawFF: [27.5, G],
  pawBN: [16.5, G],
  pawBF: [13.5, G],
  tail: 0.25,
  wave: 0,
};

function pose(over: Partial<WolfPose>): WolfPose {
  return { ...STAND, ...over };
}

/** Poses whose low tail would run off the back of the frame are drawn this much further forward. */
const ROOM_FOR_TAIL = 2;
/** The bite lunge reaches past the nose side of the frame; the runtime lunge tween supplies the distance instead. */
const ROOM_FOR_NOSE = -2;

function ahead(p: WolfPose, dx = ROOM_FOR_TAIL): WolfPose {
  const m = (q: readonly [number, number]): [number, number] => [q[0] + dx, q[1]];
  return { ...p, hip: m(p.hip), chest: m(p.chest), head: m(p.head), pawFN: m(p.pawFN), pawFF: m(p.pawFF), pawBN: m(p.pawBN), pawBF: m(p.pawBF) };
}

const RUN_WAVE = 1.05;

export const WOLF_ANIMS: Record<string, Anim<WolfPose>> = {
  idle: {
    loop: true,
    ms: [240, 220, 240, 220],
    frames: [
      pose({}),
      pose({ chest: [27, 32.4], head: [31.5, 27], wave: 1.6, headDeg: -3 }),
      pose({ chest: [27, 32.8], head: [31.5, 27.4], wave: 3.2, headDeg: -2, face: 'snarl' }),
      pose({ chest: [27, 32.4], head: [31.5, 27], wave: 4.8, headDeg: -3 }),
    ],
  },
  run: {
    loop: true,
    ms: [80, 80, 80, 80, 80, 80],
    airborne: [2],
    frames: [
      pose({ hip: [15, 31.8], chest: [27, 32.6], head: [32, 27.5], headDeg: 4, pawFN: [24, 41], pawFF: [22, G], pawBN: [19.5, G], pawBF: [22, 42], tail: 0.6, wave: 0 }),
      pose({ hip: [15, 32.4], chest: [28, 31.2], head: [33, 26], headDeg: 0, pawFN: [32.5, 39.5], pawFF: [30.5, 41.5], pawBN: [10.5, G], pawBF: [13.5, 42.5], tail: 0.75, wave: RUN_WAVE }),
      pose({ hip: [15, 31.4], chest: [28, 30.6], head: [33.5, 25.5], headDeg: -2, pawFN: [35, 41], pawFF: [33, 42.5], pawBN: [8, 41], pawBF: [10, 40], tail: 0.85, wave: RUN_WAVE * 2 }),
      pose({ hip: [15, 32], chest: [28, 32], head: [33, 27], headDeg: 4, pawFN: [33.5, 42], pawFF: [31, G], pawBN: [10.5, 40], pawBF: [12.5, 40.5], tail: 0.8, wave: RUN_WAVE * 3 }),
      pose({ hip: [15, 31.4], chest: [28, 32.8], head: [33, 28], headDeg: 6, pawFN: [29, G], pawFF: [27, G], pawBN: [15.5, 39.5], pawBF: [17.5, 40.5], tail: 0.7, wave: RUN_WAVE * 4 }),
      pose({ hip: [15, 31.6], chest: [27.5, 33], head: [32.5, 28], headDeg: 5, pawFN: [24.5, G], pawFF: [26.5, 41], pawBN: [18, 41.5], pawBF: [20.5, G], tail: 0.6, wave: RUN_WAVE * 5 }),
    ],
  },
  attack: {
    loop: false,
    impact: 2,
    ms: [170, 70, 90, 110, 140],
    airborne: [1],
    frames: [
      // Anticipation: haunches down, head low, lips back.
      ahead(pose({ hip: [13, 35], chest: [25, 34.5], head: [29.5, 30], headDeg: 12, face: 'snarl', pawFN: [29, G], pawFF: [27, G], pawBN: [14.5, G], pawBF: [11.5, G], tail: 0.1, wave: 0.5 })),
      // Lunge: stretched long, jaws wide.
      ahead(pose({ hip: [17, 31], chest: [30, 29.5], head: [35.5, 24.5], headDeg: -14, face: 'snarl', pawFN: [37, 37.5], pawFF: [35, 39.5], pawBN: [9, 42], pawBF: [11, 43], tail: 0.95, wave: 1.4 }), ROOM_FOR_NOSE),
      // Bite: jaws snap shut at full reach (impact).
      ahead(pose({ hip: [17.5, 32.5], chest: [30.5, 31.5], head: [35.5, 27.5], headDeg: 8, face: 'calm', pawFN: [37, G], pawFF: [34.5, G], pawBN: [12.5, G], pawBF: [15, 43], tail: 0.7, wave: 2.2 }), ROOM_FOR_NOSE),
      // Worry the bite, start to pull back.
      ahead(pose({ hip: [16.5, 32.8], chest: [29.5, 32.2], head: [34.5, 27.5], headDeg: 2, face: 'snarl', pawFN: [35, G], pawFF: [33, G], pawBN: [14, G], pawBF: [16, G], tail: 0.5, wave: 3 }), ROOM_FOR_NOSE / 2),
      pose({ hip: [15.5, 33], chest: [28, 32.2], head: [32.5, 26.5], headDeg: -3, pawFN: [31, G], pawFF: [28.5, G], pawBN: [16.5, G], pawBF: [13.5, G], tail: 0.3, wave: 3.8 }),
    ],
  },
  hurt: {
    loop: false,
    ms: [120, 170],
    frames: [
      ahead(pose({ hip: [13.5, 33.5], chest: [25.5, 31], head: [29.5, 24.5], headDeg: -26, face: 'hurt', pawFN: [29, 42.5], pawFF: [27, G], pawBN: [15, G], pawBF: [12, G], tail: -0.3, wave: 1 })),
      ahead(pose({ hip: [14.5, 33.4], chest: [26.5, 32.2], head: [31, 26.5], headDeg: -10, face: 'hurt', pawFN: [29.5, G], pawFF: [27, G], pawBN: [16, G], pawBF: [13, G], tail: 0, wave: 2 })),
    ],
  },
  death: {
    loop: false,
    ms: [130, 150, 160, 200, 500],
    frames: [
      ahead(pose({ hip: [13, 33.5], chest: [25, 30.5], head: [29, 24], headDeg: -32, face: 'hurt', pawFN: [28.5, 42], pawFF: [26.5, G], pawBN: [14.5, G], pawBF: [11.5, G], tail: -0.4, wave: 1 })),
      ahead(pose({ hip: [14, 36], chest: [26.5, 36], head: [31.5, 31], headDeg: 14, face: 'hurt', pawFN: [31, G], pawFF: [28.5, G], pawBN: [17.5, G], pawBF: [12, G], tail: -0.2, wave: 2 })),
      ahead(pose({ hip: [14, 37], chest: [26, 37.5], head: [31.5, 33.5], headDeg: 24, face: 'hurt', pawFN: [32, G], pawFF: [30, G], pawBN: [8.5, G], pawBF: [11, G], tail: 0, wave: 3 })),
      ahead(pose({ hip: [14, 38.6], chest: [26, 38.2], head: [32, 36], headDeg: 20, face: 'hurt', pawFN: [34, G], pawFF: [32, 43.5], pawBN: [6.5, G], pawBF: [8.5, 43.5], tail: 0, wave: 4 })),
      ahead(pose({ hip: [14, 38.6], chest: [26, 38.2], head: [32, 36.6], headDeg: 22, face: 'hurt', pawFN: [34.5, G], pawFF: [32.5, 43.8], pawBN: [6, G], pawBF: [8, 43.8], tail: -0.1, wave: 4.5 })),
    ],
  },
};
