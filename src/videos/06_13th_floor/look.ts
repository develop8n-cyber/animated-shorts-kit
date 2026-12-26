// Midnight apartment building: cool steel and teal shadows, restrained amber practicals, deep but readable blacks.
import type {Tod} from '../../engine/look/look';
export const TOD:[number,Tod][]=[[0,'workshop']];
export const INTERIOR={
 shots:['hook','entry','press12','button13','doors1','hallway','open','voice','security','escape','loop','turn','double'] as string[],
 centre:[0,-9] as [number,number], pool:[0,1.4,-7] as [number,number,number],
 lamp:[0,2.7,-8] as [number,number,number], lampPt:[0,2.65,-8] as [number,number,number],
 cool:[0,2.4,-9] as [number,number,number], warm:[0,2.6,-8] as [number,number,number]
};
export const DOF=0.2;
export const MOOD=(_f:number)=>0.42;
export const CHAR_MOOD=1; // keep the approved character tint unchanged while the set gets a less-blue night balance
export const INTERIOR_COOL=3.0; // intensity override: the engine's default blue interior fill (24) overwhelmed the practical amber lights
export const LAMP='#f2bd78';
export const BLACK=[0,0,0.004] as [number,number,number];
export const VIG=1.1;
