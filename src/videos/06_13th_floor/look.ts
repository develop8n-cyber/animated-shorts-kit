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
export const MOOD=(_f:number)=>0.12;
export const CHAR_MOOD=1; // preserve the approved character's existing tint
export const INTERIOR_LIGHT={sun:0.72,sky:0.72,amb:0.78,rim:0.34,lamp:52,cool:1.1}; // brighten neutral/warm practical-lit surfaces; retain only a restrained cool fill
export const COLOUR={
  workshop:{
    vib:[0.12,0.08,0.3,0.5],
    hue:[0.05,0.12,0.08,0],
    hue2:[0.1,0.88]
  }
}; // restore warm, red and green set colours; keep only a subtle cool accent
export const BACKGROUND='#27231f';
export const FOG_COLOR='#6a6055';
export const BG_BLUE=0; // this interior uses warm-neutral haze, not the kit's generic blue night background
export const LAMP='#f2bd78';
export const BLACK=[0,0,0.004] as [number,number,number];
export const VIG=1.1;
