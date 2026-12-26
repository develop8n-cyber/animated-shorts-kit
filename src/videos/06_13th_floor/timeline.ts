// Temporary deterministic timings. GitHub Actions replaces this file from the performed narration
// with Whisper word timestamps before type-check, gates, still review and final render.
export const FPS = 30;
export const OLD_TOTAL = 1704;
export const WORDS: [string, number, number][] = [
  ['You',0,0.22],['live',0.22,0.42],['on',0.42,0.55],['the',0.55,0.66],['12th',0.66,0.95],['floor.',0.95,1.35],
  ['But',1.55,1.8],['tonight,',1.8,2.25],['your',2.25,2.45],['elevator',2.45,2.9],['takes',2.9,3.12],['you',3.12,3.3],['somewhere',3.3,3.8],['your',3.8,4],['building',4,4.42],['says',4.42,4.7],["doesn't",4.7,5.05],['exist.',5.05,5.55]
];
export const CAPS: [number,number][] = [[0,5],[6,9],[10,13],[14,17]];
export const SHOT_START: Record<string,number> = {hook:0,entry:165,press12:300,button13:390,doors1:570,hallway:690,open:870,voice:960,security:1050,escape:1200,loop:1320,turn:1410,double:1500};
export const SHOT_REAL: Record<string,number> = {hook:0,entry:5.5,press12:10,button13:13,doors1:19,hallway:23,open:29,voice:32,security:35,escape:40,loop:44,turn:47,double:50};
export const WORDS_REAL = WORDS;
export const END_REAL = 56.8;
export const VOICE_END = 56.8;
export const WARP: [number,number][] = [[0,0],[56.8,56.8]];
export const warp = (t:number) => t;
