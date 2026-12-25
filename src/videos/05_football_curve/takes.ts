// Football-curve camera: one continuous take per beat, keys name a subject + size + angle and the
// engine solves the framing. `at` times are real seconds (identity warp: same as old-frame seconds).
// Ball keys use the static `ballpath` prop box (kicker -> goal corridor) so the solver follows the
// flight corridor; the visible ball itself is placed by flight.ts in the set.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {REST, GOAL_Z, POST_X, BAR_Y, NET_Z, BALL_BIG} from './flight';

export const PROPS: Props = {
  ballpath: [[1.6, 1.3, -8.5], [2.4, 1.1, 5.0]],
  goalmouth: [[0, BAR_Y / 2, GOAL_Z], [POST_X, BAR_Y / 2, 0.3]],
  bigball: [BALL_BIG, [0.95, 0.75, 0.5] as V3],
  boatpath: [[0, 0.5, -7], [1.9, 0.4, 0.8]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'low on the kicker, then follow the bend into the net', keys: [
    K(R.hook, 'youngwoman', 'MS', -32, 12, 48, {push: 1.05}),
    K(R.hook + 1.05, 'prop:ballpath', 'WS', 28, 14, 48, {move: 'arc', lead: 0.3, dur: 1.55, track: 4, smooth: 3}),
    K(R.hook + 2.55, 'prop:goalmouth', 'FS', -20, 10, 46, {move: 'arc', lead: 0.3, dur: 0.45, track: 4, smooth: 3})]},
  {name: 'practice', why: 'wide practice pitch, drift to the keeper point', keys: [
    K(R.practice, ['youngwoman', 'man'], 'WS', 24, 14, 46, {push: 1.06}),
    K(R.practice + 2.0, 'man', 'MS', 18, 10, 42, {move: 'arc', lead: 0.3, dur: 1.2, push: 1.05})]},
  {name: 'misses', why: 'track both kicks from the side, end on the dejected kicker', keys: [
    K(R.misses, 'prop:ballpath', 'WS', 55, 8, 46, {track: 4, smooth: 3}),
    K(R.misses + 4.4, 'youngwoman', 'MS', 30, 6, 42, {move: 'pan', dur: 0.9, track: 6})]},
  {name: 'third', why: 'push in on the strike, ride the long bend, land on the smirk', keys: [
    K(R.third, 'youngwoman', 'MS', -24, 6, 42, {push: 1.06}),
    K(R.third + 1.5, 'prop:ballpath', 'WS', -30, 12, 46, {move: 'arc', lead: 0.3, dur: 1.4, track: 4, smooth: 3}),
    K(R.third + 4.6, 'man', 'MCU', -12, 4, 40, {move: 'arc', lead: 0.3, dur: 1.6, track: 6})]},
  {name: 'payoff', why: 'ball in net, keeper turns too late', keys: [
    K(R.payoff, 'prop:goalmouth', 'FS', 16, 8, 44, {push: 1.08, track: 4})]},
  {name: 'question', why: 'high on the net, settle on the thinking kicker', keys: [
    K(R.question, 'prop:goalmouth', 'MS', -10, 22, 44, {track: 4}),
    K(R.question + 1.6, 'youngwoman', 'MS', -20, 8, 42, {move: 'pan', dur: 1.2, track: 6})]},
  {name: 'reveal', why: 'push through to the schematic ball with airflow', keys: [
    K(R.reveal, 'prop:bigball', 'WS', 8, 8, 46, {push: 1.06, track: 4}),
    K(R.reveal + 4.2, 'prop:bigball', 'FS', -8, 6, 44, {move: 'arc', lead: 0.3, dur: 1.6, push: 1.05, track: 4})]},
  {name: 'analogy', why: 'boat crossing the current beside the pitch', keys: [
    K(R.analogy, 'prop:boatpath', 'FS', 14, 16, 44, {track: 4, push: 1.05})]},
  {name: 'reverse', why: 'close on the opposite-side strike, follow the opposite curl', keys: [
    K(R.reverse, 'youngwoman', 'MS', -22, 6, 42, {push: 1.05}),
    K(R.reverse + 4.0, 'prop:ballpath', 'WS', -26, 10, 46, {move: 'arc', lead: 0.3, dur: 1.4, track: 4, smooth: 3})]},
  {name: 'sting', why: 'keeper dives the old way; pull back to boot-watch sting', keys: [
    K(R.sting, 'man', 'FS', 20, 8, 44, {track: 5}),
    K(R.sting + 4.4, ['man', 'youngwoman'], 'WS', 24, 16, 48, {move: 'arc', lead: 0.3, dur: 1.8, track: 6})]},
];
export const KICKS: Kick[] = [
  {t: 0.95, a: 6, z: 0.02}, {t: 9.35, a: 5, z: 0.015}, {t: 10.85, a: 5, z: 0.015},
  {t: 13.8, a: 6, z: 0.02}, {t: 46.8, a: 6, z: 0.02},
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
