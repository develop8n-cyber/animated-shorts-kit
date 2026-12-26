// Static collision volumes (x0,x1,y0,y1,z0,z1,name). The open corridor is intentionally walkable.
type Box=[number,number,number,number,number,number,string];
export const SOLIDS:Box[]=[
 [-2.12,-1.98,0,3.1,-2.5,2.45,'elevator side wall left'],
 [1.98,2.12,0,3.1,-2.5,2.45,'elevator side wall right'],
 [-2.1,2.1,3.05,3.18,-2.5,2.5,'elevator ceiling'],
 [-2.62,-2.48,0,3.1,-22,-2.5,'corridor wall left'],
 [2.48,2.62,0,3.1,-22,-2.5,'corridor wall right'],
 [-2.38,-1.12,0,2.4,-6.75,-6.55,'door 1204 left'],
 [1.12,2.38,0,2.4,-6.75,-6.55,'door 1204 right'],
 [-2.38,-1.12,0,2.4,-10.75,-10.55,'door 1204 left'],
 [1.12,2.38,0,2.4,-10.75,-10.55,'door 1204 right'],
 [-2.38,-1.12,0,2.4,-14.75,-14.55,'door 1204 left'],
 [1.12,2.38,0,2.4,-14.75,-14.55,'door 1204 right'],
];
export const LOGIC_SOLIDS:Box[]=SOLIDS;
export const GATE_WAIVERS:{key:string;kind:string;why:string}[]=[];
