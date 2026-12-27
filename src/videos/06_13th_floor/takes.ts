// Thirteen continuous, subject-led camera takes. The solver frames the rig and named set props.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS:Props={
  floorIndicator:[[0,2.5,-2.06],[0.48,0.28,0.14]],
  elevatorDoors:[[0,1.35,-2.24],[1.75,1.45,0.18]],
  buttonPanel:[[1.78,1.35,-0.45],[0.28,0.92,0.18]],
  button13:[[1.73,0.85,-0.45],[0.12,0.12,0.10]],
  floor12:[[1.73,1.08,-0.17],[0.12,0.12,0.10]],
  hallway:[[0,1.1,-12.2],[2.15,1.2,9.7]],
  hallwayDoors:[[0,1.25,-12],[2.3,1.25,7.6]],
  apartmentNumber:[[-2.36,2.02,-9.7],[0.24,0.18,0.1]],
  openDoor:[[-2.18,1.25,-19.2],[0.85,1.35,0.35]],
  phone:[[0.72,1.2,-12.35],[0.24,0.42,0.1]],
  groundButton:[[1.73,0.85,-0.17],[0.12,0.12,0.10]],
  behindDoor:[[2.5,1.25,-19.3],[0.55,1.3,0.85]],
  doubleReveal:[[-5.4,1.15,-19.3],[2.1,1.45,2.4]],
  button13Double:[[-7.13,0.85,-18.85],[0.12,0.12,0.10]],
};
export const TAKES:Take[]=[
 {name:'hook',why:'cold open: impossible floor display into the unpressed button',keys:[
  K(R.hook,'prop:floorIndicator','MCU',42,5,38,{push:1.07}),
  K(R.hook+1.5,'prop:button13','CU',-72,2,36,{move:'arc',lead:0.3,dur:0.9,track:4}),
  K(R.hook+3.1,'teen','MCU',-16,4,40,{move:'pullpush',lead:0.3,dur:1.0,push:1.04,track:6})]},
 {name:'entry',why:'camera travels through closing elevator doors with the tired resident',keys:[
  K(R.entry,'teen','FS',12,7,43,{push:1.04}),
  K(R.entry+2.5,'prop:elevatorDoors','WS',0,8,42,{move:'dolly',lead:0.35,dur:1.4,track:6})]},
 {name:'press12',why:'push to the physical 12 button then return to the hand/face',keys:[
  K(R.press12,'prop:floor12','MCU',-90,4,36,{push:1.05}),
  K(R.press12+1.4,'teen','MCU',-18,5,39,{move:'arc',lead:0.3,dur:0.9,track:5})]},
 {name:'button13',why:'the button lights while the resident hand stays away from the panel',keys:[
  K(R.button13,'prop:button13','ECU',-90,2,34,{push:1.05}),
  K(R.button13+1.2,['teen','prop:buttonPanel'],'MS',-24,5,40,{move:'pullpush',lead:0.3,dur:1.0,track:6})]},
 {name:'doors1',why:'pull through the open doors and discover the identical corridor',keys:[
  K(R.doors1,'prop:floorIndicator','CU',0,4,38,{push:1.04}),
  K(R.doors1+1.8,'prop:hallway','WS',180,3,44,{move:'dolly',lead:0.3,dur:1.4,track:8})]},
 {name:'hallway',why:'lateral corridor travel reveals repeated 1204 plaques and doors',keys:[
  K(R.hallway,'prop:hallwayDoors','WS',180,0,44,{push:1.02}),
  K(R.hallway+2.0,'prop:apartmentNumber','MCU',90,4,38,{move:'arc',lead:0.35,dur:0.9,track:4}),
  K(R.hallway+3.5,'teen','MS',18,5,40,{move:'pullpush',lead:0.3,dur:0.9,track:6})]},
 {name:'open',why:'long high-angle creep toward the ajar apartment',keys:[
  K(R.open,'prop:openDoor','WS',90,10,44,{push:1.05}),
  K(R.open+1.5,'prop:openDoor','MCU',90,5,38,{move:'dolly',lead:0.3,dur:1.3,track:6})]},
 {name:'voice',why:'dark doorway silhouette then rack attention back to the listening resident',keys:[
  K(R.voice,'teen','MCU',-24,5,39,{push:1.05}),
  K(R.voice+1.5,'prop:openDoor','MCU',90,5,38,{move:'arc',lead:0.3,dur:1.1,track:5})]},
 {name:'security',why:'phone insert then the cold screen glow across the reaction',keys:[
  K(R.security,'prop:phone','CU',-15,4,36,{push:1.05}),
  K(R.security+1.3,'teen','MCU',-18,4,39,{move:'arc',lead:0.3,dur:0.9,track:5})]},
 {name:'escape',why:'urgent tracking move back into the lift and down to Ground',keys:[
  K(R.escape,'teen','FS',22,7,44,{push:1.04}),
  K(R.escape+2.2,'prop:groundButton','MCU',-90,4,36,{move:'dolly',lead:0.3,dur:0.9,track:4})]},
 {name:'loop',why:'match the first corridor composition to make the return unmistakable',keys:[
  K(R.loop,'prop:hallway','WS',180,3,44,{push:1.02}),
  K(R.loop+1.8,'prop:hallwayDoors','WS',180,3,44,{move:'dolly',lead:0.3,dur:1.2,track:6})]},
 {name:'turn',why:'a continuous shoulder arc reveals the open apartment behind the resident',keys:[
  K(R.turn,'teen','MS',18,6,40,{push:1.05}),
  K(R.turn+1.5,['teen','prop:behindDoor'],'MS',-35,5,40,{move:'arc',lead:0.3,dur:1.1,track:5})]},
 {name:'double',why:'travel through the impossible doorway, land on the identical double pressing 13',keys:[
  K(R.double,'prop:doubleReveal','WS',0,8,44,{push:1.03}),
  K(R.double+1.8,'prop:button13Double','MCU',90,4,36,{move:'arc',lead:0.3,dur:0.9,track:4}),
  K(R.double+3.1,'prop:doubleReveal','WS',0,8,44,{move:'pullpush',lead:0.3,dur:1.2,track:6})]},
];
// QA trigger: the elevator-stop insert uses the lit 12 indicator; corridor wides look down the hall from the far end at a lowered angle.
export const KICKS:Kick[]=[]; export const WHIPS:Whip[]=[]; export const FLASHES:Flash[]=[];

// Re-run the representative-frame QA against the corrected elevator and corridor compositions.
