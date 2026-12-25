// Ball flight choreography (deterministic, pure function of real seconds).
// Layout: kicker near origin, goal line at z=-14 (mouth x in [-3.66, 3.66], bar y=2.44),
// net back at z=-15.4. Paths are cubic Beziers tuned so scoring balls pass just outside
// the post then bend back inside (cartoon Magnus bend, concentrated late in the flight).
import type {V3} from '../../engine/core/clock';

export const BALL_R = 0.22;
export const REST: V3 = [0.55, BALL_R, -0.2];        // ball on the spot in front of the kicker
export const KICKER: V3 = [-0.8, 0, 0.6];
export const KEEPER_HOME: V3 = [0, 0, -13.15];
export const GOAL_Z = -14;
export const POST_X = 3.66;
export const BAR_Y = 2.44;
export const NET_Z = -15.35;
export const BALL_BIG: V3 = [0, 1.9, -5.0];           // reveal-diagram ball centre (in front of the wall)

export type Flight = {t0: number; dur: number; spin: number; pts: [V3, V3, V3, V3]; scores: boolean};
const P = (x: number, y: number, z: number): V3 => [x, y, z];
export const FLIGHTS: Flight[] = [
  // F0 hook (kick ~0.95s): wide right of the post, bends back into the net at "scored"
  {t0: 0.95, dur: 1.75, spin: 1, scores: true, pts: [REST, P(3.4, 1.7, -5.5), P(5.6, 2.1, -11), P(2.9, 1.5, NET_Z)]},
  // F1 first miss: sails wide, barely bends
  {t0: 9.35, dur: 1.45, spin: 0.4, scores: false, pts: [REST, P(2.2, 1.8, -6), P(4.4, 2.0, -11), P(6.6, 1.1, -16.8)]},
  // F2 second miss: bends a little, still outside
  {t0: 10.85, dur: 1.7, spin: 0.7, scores: false, pts: [REST, P(1.8, 1.7, -6), P(3.6, 1.9, -11), P(5.3, 1.2, -16.4)]},
  // F3 the third: slow dramatic bend; crosses the plane outside ~16.3s, snaps into the net ~19.5s (payoff line)
  {t0: 13.8, dur: 5.7, spin: 1, scores: true, pts: [REST, P(3.2, 1.7, -5.5), P(6.2, 2.0, -12.5), P(2.7, 1.4, NET_Z)]},
  // F4 reverse spin: curls the opposite way (keeper dives the old way in the sting)
  {t0: 46.8, dur: 4.2, spin: -1, scores: true, pts: [REST, P(-2.6, 1.7, -5.5), P(-4.6, 1.9, -11.5), P(-2.3, 1.4, NET_Z)]},
];
export const NET_HITS = FLIGHTS.filter((f) => f.scores).map((f) => f.t0 + f.dur);

const bez = (pts: [V3, V3, V3, V3], u: number): V3 => {
  const w0 = (1 - u) ** 3, w1 = 3 * (1 - u) ** 2 * u, w2 = 3 * (1 - u) * u * u, w3 = u ** 3;
  return [0, 1, 2].map((i) => w0 * pts[0][i] + w1 * pts[1][i] + w2 * pts[2][i] + w3 * pts[3][i]) as V3;
};
/** ball centre + spin angle (rad) at real time rt; teleports back to the spot between kicks (hidden by cuts) */
export function ballAt(rt: number): {p: V3; rot: number} {
  let settled: V3 = REST;
  for (const f of FLIGHTS) {
    if (rt < f.t0) return {p: settled, rot: 0};
    if (rt <= f.t0 + f.dur) { const u = (rt - f.t0) / f.dur; return {p: bez(f.pts, u), rot: u * f.spin * Math.PI * 5}; }
    settled = f.pts[3];
    if (rt > f.t0 + f.dur + 0.55) settled = REST;
  }
  return {p: settled, rot: 0};
}
/** net ripple 0..1 (decaying wobble) just after each scoring flight lands */
export const netRipple = (rt: number) => NET_HITS.reduce((a, t) => { const d = rt - t; return d >= 0 && d < 1.4 ? Math.max(a, Math.exp(-d * 3.2) * Math.abs(Math.sin(d * 16))) : a; }, 0);
