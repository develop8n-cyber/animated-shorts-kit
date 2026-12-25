// Football-curve staging (identity warp: old frame = real frame). Flat 2D cut-outs in the 3D pitch:
// the kicker (youngwoman) and keeper (man) carry the story; a 4-man wall stands in the practice beats.
// There is no kick action in the rig: kicks are staged as a run-up ending in a `bounce` hop exactly
// when the ball launches (see flight.ts), which reads as the strike at this framing.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {KICKER, KEEPER_HOME, REST} from './flight';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const WALL: {who: PersonP['who']; x: number}[] = [
  {who: 'teen', x: -1.95}, {who: 'shopper2', x: -0.65}, {who: 'cop', x: 0.65}, {who: 'rancher', x: 1.95},
];
const wall = (P: PersonP[]) =>
  WALL.forEach((w, i) => P.push({who: w.who, p: [w.x, 0, -6.55], act: i % 2 ? 'idle' : 'cross', expr: 'neutral'}));

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    case 'hook': {
      const run = lerp3([-1.9, 0, 2.0], KICKER, clamp01(lf / 30));
      P.push({who: 'youngwoman', p: lf < 30 ? run : KICKER, ...seq(lf, [[0, 'walk', 'happy'], [29, 'bounce', 'grin'], [58, 'cheer', 'grin']]), gaze: [2.9, 1.4, -15]});
      P.push({who: 'man', p: [0.8, 0, KEEPER_HOME[2]], ...seq(lf, [[0, 'idle', 'neutral'], [62, 'idle', 'sad'], [78, 'slump', 'sad']]), gaze: [2.9, 1.4, -15]});
      break;
    }
    case 'practice': {
      const run = lerp3([-2.1, 0, 2.2], KICKER, clamp01(lf / 42));
      P.push({who: 'youngwoman', p: lf < 42 ? run : KICKER, ...seq(lf, [[0, 'walk', 'happy'], [44, 'idle', 'happy']]), gaze: KEEPER_HOME});
      P.push({who: 'man', p: KEEPER_HOME, ...seq(lf, [[0, 'idle', 'smug'], [36, 'point', 'smug'], [125, 'cross', 'smug']]), gaze: REST});
      wall(P);
      break;
    }
    case 'misses': {
      P.push({who: 'youngwoman', p: KICKER, ...seq(lf, [[0, 'idle', 'happy'], [19, 'bounce', 'grin'], [42, 'idle', 'neutral'], [63, 'bounce', 'happy'], [92, 'slump', 'sad']]), gaze: [4.5, 1.2, -14]});
      P.push({who: 'man', p: KEEPER_HOME, ...seq(lf, [[0, 'idle', 'smug'], [78, 'shrug', 'smug']]), gaze: REST});
      wall(P);
      break;
    }
    case 'third': {
      const run = lerp3([-2.0, 0, 2.1], KICKER, clamp01(lf / 40));
      P.push({who: 'youngwoman', p: lf < 40 ? run : KICKER, ...seq(lf, [[0, 'walk', 'happy'], [44, 'bounce', 'grin'], [75, 'proud', 'happy'], [188, 'cheer', 'grin']]), gaze: [4.2, 1.6, -14]});
      P.push({who: 'man', p: KEEPER_HOME, ...seq(lf, [[0, 'idle', 'smug'], [117, 'talk', 'smug'], [196, 'idle', 'shock']]), talk: lf >= 117 && lf < 196, gaze: REST});
      wall(P);
      break;
    }
    case 'payoff': {
      P.push({who: 'youngwoman', p: KICKER, act: 'cheer', expr: 'grin', gaze: [2.7, 1.4, -15]});
      P.push({who: 'man', p: KEEPER_HOME, ...seq(lf, [[0, 'idle', 'shock'], [26, 'slump', 'sad']]), gaze: [2.7, 1.4, -15]});
      break;
    }
    case 'question': {
      P.push({who: 'youngwoman', p: KICKER, ...seq(lf, [[0, 'idle', 'neutral'], [36, 'think', 'neutral']]), gaze: [2.7, 1.4, -15]});
      P.push({who: 'man', p: KEEPER_HOME, act: 'slump', expr: 'sad', gaze: [2.7, 1.4, -15]});
      break;
    }
    case 'reveal': {
      P.push({who: 'youngwoman', p: [-2.4, 0, -5.2], act: 'present', expr: 'happy', gaze: [0, 1.6, -7]});
      P.push({who: 'man', p: KEEPER_HOME, act: 'idle', expr: 'neutral', gaze: [0, 1.6, -7]});
      break;
    }
    case 'analogy': {
      P.push({who: 'youngwoman', p: [-2.7, 0, -4.4], act: 'present', expr: 'happy', gaze: [0, 0.6, -7]});
      break;
    }
    case 'reverse': {
      P.push({who: 'youngwoman', p: KICKER, ...seq(lf, [[0, 'idle', 'happy'], [108, 'walk', 'happy'], [120, 'bounce', 'grin'], [152, 'proud', 'happy']]), gaze: [-2.3, 1.4, -15]});
      P.push({who: 'man', p: KEEPER_HOME, ...seq(lf, [[0, 'idle', 'neutral'], [120, 'idle', 'worried']]), gaze: REST});
      break;
    }
    case 'sting': {
      const dive = clamp01((lf - 10) / 34);
      P.push({who: 'man', p: lerp3(KEEPER_HOME, [2.15, 0, -13.35], dive), ...seq(lf, [[0, 'idle', 'worried'], [10, 'bounce', 'shock'], [46, 'slump', 'sad']]), gaze: REST});
      P.push({who: 'youngwoman', p: KICKER, ...seq(lf, [[0, 'proud', 'happy'], [125, 'present', 'smug']]), gaze: [2.15, 1, -13.3]});
      break;
    }
    default:
      P.push({who: 'youngwoman', p: KICKER, act: 'idle', expr: 'neutral'});
      P.push({who: 'man', p: KEEPER_HOME, act: 'idle', expr: 'neutral'});
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [] as CarP[], meters: [] as MeterP[], things: {}, clock: 9 + f / 30 / 120, nStoryCars: 0};
}
