// Football-curve light story: bright daylight practice pitch throughout.
// Both engine light tiers work off this: Lite = REMOTION_LOOK=lite (soft premium light),
// Full = REMOTION_LOOK=full (adds face shading + brush line weight) — see references/07-08.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
/** gentler background blur than the street default (open pitch, subjects near the camera path) */
export const DOF = 0.28;
/** night mood 0..1 (0 = none): open-air day story, the engine mood stays off */
export const MOOD = (_f: number) => 0;
