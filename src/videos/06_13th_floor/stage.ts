// The 13th Floor — frame-driven performances. The same teen rig is reused for the resident and the double.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix3=(a:V3,b:V3,t:number):V3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export function stage(f:number):Stage {
  const s=shotAt(f), lf=s.lf, P:PersonP[]=[];
  const main=(p:V3, act:Parameters<typeof seq>[1][number][1]='idle', expr:Parameters<typeof seq>[1][number][2]='neutral', gaze:V3|string='cam')=>{
    P.push({who:'teen',p,act,expr,gaze:gaze as any,view:'auto'});
  };
  switch(s.name){
    case 'hook':
      P.push({who:'teen',p:[0,0,0.45],...seq(lf,[[0,'tired','tired'],[54,'think','worried'],[105,'lookSide','shock']]),gaze:[1.78,1.55,-0.45]});
      break;
    case 'entry':
      P.push({who:'teen',p:mix3([0,0,1.6],[0,0,0.45],clamp(lf/85)),...seq(lf,[[0,'tiredWalk','tired'],[76,'idle','tired']]),gaze:[0,1.1,-2.4]});
      break;
    case 'press12':
      P.push({who:'teen',p:[0,0,0.55],...seq(lf,[[0,'think','neutral'],[30,'point','neutral'],[72,'idle','neutral']]),gaze:[1.78,1.1,-0.45]});
      break;
    case 'button13':
      P.push({who:'teen',p:[0,0,0.55],...seq(lf,[[0,'idle','neutral'],[42,'lookSide','worried'],[75,'slump','shock']]),gaze:[1.78,1.1,-0.45],sweat:true});
      break;
    case 'doors1':
      P.push({who:'teen',p:[0,0,0.45],...seq(lf,[[0,'idle','worried'],[52,'think','worried']]),gaze:[0,1.2,-7]});
      break;
    case 'hallway': {
      const z=-3.1-10.2*clamp(lf/140);
      P.push({who:'teen',p:[0,0,z],...seq(lf,[[0,'walk','tired'],[120,'idle','worried']]),gaze:[0,1.2,-18]});
      break;
    }
    case 'open':
      P.push({who:'teen',p:[0,0,-13.8],...seq(lf,[[0,'walk','worried'],[35,'idle','worried']]),gaze:[-2.15,1.4,-19.1]});
      break;
    case 'voice':
      P.push({who:'teen',p:[0,0,-14],...seq(lf,[[0,'idle','worried'],[38,'lookSide','shock'],[68,'slump','worried']]),gaze:[-2.15,1.35,-19.1],sweat:true});
      break;
    case 'security':
      P.push({who:'teen',p:[0,0,-12.8],...seq(lf,[[0,'phone','worried'],[42,'phone','sad'],[78,'lookSide','shock']]),gaze:[0.7,1.2,-12.2]});
      break;
    case 'escape':
      P.push({who:'teen',p:mix3([0,0,-12],[0,0,0.4],clamp(lf/145)),...seq(lf,[[0,'walk','worried'],[90,'tiredWalk','worried'],[135,'point','shock']]),gaze:[0,1.2,-2.2]});
      break;
    case 'loop':
      P.push({who:'teen',p:[0,0,-5.5],...seq(lf,[[0,'idle','worried'],[55,'think','shock']]),gaze:[0,1.25,-17]});
      break;
    case 'turn':
      P.push({who:'teen',p:[0,0,-7.2],...seq(lf,[[0,'lookSide','worried'],[28,'lookSide','shock'],[70,'slump','shock']]),gaze:[2.05,1.2,-7.5],sweat:true});
      break;
    case 'double':
      P.push({who:'teen',p:[0,0,-9.1],...seq(lf,[[0,'idle','shock'],[46,'lookSide','shock'],[100,'slump','worried']]),gaze:[0,1.2,-19.4],sweat:true});
      // The double is the exact same rig, identity, proportions and costume. Its pointing action lands on the 13 button.
      P.push({who:'teen',p:[0,0,-20.0],...seq(lf,[[0,'idle','neutral'],[34,'point','neutral'],[65,'point','smirk']]),gaze:[-1.78,1.05,-20.6]});
      break;
    default:
      main([0,0,0.5]);
  }
  autoGaze(P,[]);
  return {people:P,carts:[],extra:[],cars:[],meters:[],things:{},clock:23,nStoryCars:0};
}
