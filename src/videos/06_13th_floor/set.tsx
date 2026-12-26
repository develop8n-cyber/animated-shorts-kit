// The 13th Floor world: an elevator cabin that opens into a repeated 12th-floor corridor,
// with an impossible apartment doorway that reveals the same elevator and the resident's double.
import React,{useEffect,useMemo,useState} from 'react';
import * as THREE from 'three';
import {cancelRender,continueRender,delayRender} from 'remotion';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {SHOT_REAL} from './timeline';

export const AUDIO:{voice:string|null;bed:string|null}={voice:'06_13th_floor/audio_master.wav',bed:null};
type V3=[number,number,number];
const MODEL_NAMES=['security_camera_02','fire_alarm','ornate_mirror_01','modern_ceiling_lamp_01','hanging_industrial_lamp','potted_plant_04','korean_fire_extinguisher_01','painted_wooden_nightstand'] as const;
const TEX_NAMES=['beige_wall_001','concrete_wall_008','wood_floor','dirty_carpet','blue_metal_plate'] as const;
type ModelName=typeof MODEL_NAMES[number]; type TexName=typeof TEX_NAMES[number];
type Assets={models:Record<ModelName,THREE.Object3D>;tex:Record<TexName,THREE.Texture>};
const toonize=(root:THREE.Object3D)=>{
 root.traverse((o)=>{
  const mesh=o as THREE.Mesh; if(!mesh.isMesh)return;
  const convert=(m:THREE.Material)=>{
   const s=m as THREE.MeshStandardMaterial;
   return new THREE.MeshToonMaterial({color:s.color??new THREE.Color('#d7d4ce'),map:s.map??null,normalMap:s.normalMap??null,
    transparent:s.transparent,opacity:s.opacity,alphaMap:s.alphaMap??null,alphaTest:s.alphaTest,side:s.side});
  };
  mesh.material=Array.isArray(mesh.material)?mesh.material.map(convert):convert(mesh.material);
  mesh.castShadow=true;mesh.receiveShadow=true;
 });
};
const mat=(color:string,emissive?:string)=>new THREE.MeshToonMaterial({color,emissive:emissive??'#000000',emissiveIntensity:emissive?0.65:0});
const box=(g:THREE.Group,size:V3,pos:V3,color:string,rot:V3=[0,0,0])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat(color));m.position.set(...pos);m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
const cyl=(g:THREE.Group,rt:number,rb:number,h:number,pos:V3,color:string,rot:V3=[0,0,0])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,18),mat(color));m.position.set(...pos);m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
const sphere=(g:THREE.Group,size:V3,pos:V3,color:string)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mat(color));m.scale.set(...size);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
const makeModel=(n:ModelName):THREE.Object3D=>{
 const g=new THREE.Group();
 if(n==='security_camera_02'){
  box(g,[0.48,0.24,0.34],[0,0,0],'#343b48');cyl(g,0.14,0.14,0.15,[0,-0.18,0.02],'#596474');
  sphere(g,[0.13,0.13,0.035],[0,0,-0.19],'#111827');sphere(g,[0.055,0.055,0.025],[0,0,-0.225],'#72a8c9');
 }else if(n==='fire_alarm'){
  box(g,[0.42,0.36,0.18],[0,0,0],'#9c332e');box(g,[0.3,0.12,0.025],[0,-0.08,0.105],'#d7c6ae');
  sphere(g,[0.09,0.09,0.04],[0,0.08,0.12],'#ff614c');
 }else if(n==='ornate_mirror_01'){
  box(g,[0.94,1.5,0.12],[0,0,0],'#795a49');box(g,[0.79,1.34,0.035],[0,0,0.075],'#17202a');
  for(const x of [-0.47,0.47])box(g,[0.075,1.55,0.16],[x,0,0],'#c6a477');
  for(const y of [-0.75,0.75])box(g,[0.98,0.075,0.16],[0,y,0],'#c6a477');
  box(g,[0.04,1.22,0.012],[0,0,0.099],'#3d4854');
 }else if(n==='modern_ceiling_lamp_01'){
  cyl(g,0.13,0.13,0.46,[0,0,0],'#454d59');cyl(g,0.58,0.48,0.12,[0,-0.24,0],'#b7a88e');
  cyl(g,0.47,0.47,0.025,[0,-0.31,0],'#ffe5b4');sphere(g,[0.3,0.08,0.3],[0,-0.34,0],'#ffdda0');
 }else if(n==='hanging_industrial_lamp'){
  cyl(g,0.035,0.035,0.72,[0,0.25,0],'#343a44');cyl(g,0.14,0.14,0.06,[0,-0.11,0],'#4e535a');
  const shade=new THREE.Mesh(new THREE.ConeGeometry(0.52,0.38,24,1,true),mat('#343944'));shade.position.set(0,-0.32,0);shade.rotation.x=Math.PI;g.add(shade);
  const lampGlow=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,0.035,18),mat('#ffdca6'));lampGlow.position.set(0,-0.48,0);lampGlow.castShadow=true;lampGlow.receiveShadow=true;g.add(lampGlow);
 }else if(n==='potted_plant_04'){
  cyl(g,0.34,0.24,0.54,[0,0.27,0],'#745247');cyl(g,0.25,0.25,0.035,[0,0.55,0],'#282d2b');
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7, x=Math.cos(a)*0.22,z=Math.sin(a)*0.22;
   const leaf=sphere(g,[0.12,0.43,0.08],[x,0.92+(i%3)*0.07,z],'#405c49');leaf.rotation.z=Math.cos(a)*0.55;leaf.rotation.x=Math.sin(a)*0.35;}
  sphere(g,[0.13,0.42,0.13],[0,1.12,0],'#526e51');
 }else if(n==='korean_fire_extinguisher_01'){
  cyl(g,0.23,0.25,0.95,[0,0.51,0],'#a8322d');cyl(g,0.085,0.085,0.16,[0,1.08,0],'#444b55');
  box(g,[0.2,0.07,0.08],[0,1.2,0],'#242b33');cyl(g,0.035,0.035,0.28,[0.13,1.28,0],'#232a33');
  const hose=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.025,8,24,Math.PI*1.35),mat('#252c36'));hose.position.set(-0.2,0.91,0);hose.rotation.set(Math.PI/2,0,0);g.add(hose);
 }else if(n==='painted_wooden_nightstand'){
  box(g,[0.82,0.68,0.62],[0,0.57,0],'#695248');box(g,[0.9,0.08,0.68],[0,0.95,0],'#9a795f');
  for(const y of [0.68,0.38]){box(g,[0.72,0.22,0.035],[0,y,0.325],'#a17e64');sphere(g,[0.035,0.035,0.025],[0,y,0.36],'#d2b17a');}
  for(const x of [-0.32,0.32])for(const z of [-0.23,0.23])box(g,[0.08,0.28,0.08],[x,0.14,z],'#483b37');
 }
 return g;
};
const makeTexture=(n:TexName)=>{
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;
 const base:Record<TexName,string>={beige_wall_001:'#a59c91',concrete_wall_008:'#565b64',wood_floor:'#735a45',dirty_carpet:'#82776d',blue_metal_plate:'#5e6a68'};
 x.fillStyle=base[n];x.fillRect(0,0,256,256);
 for(let i=0;i<1800;i++){const px=(i*97)%256,py=(i*57+Math.floor(i/7)*13)%256;x.fillStyle=i%3===0?'rgba(235,225,210,.055)':'rgba(0,0,0,.065)';x.fillRect(px,py,i%5===0?3:1,i%4===0?2:1);}
 if(n==='wood_floor'){x.strokeStyle='rgba(20,13,12,.34)';x.lineWidth=3;for(let y=0;y<256;y+=64){x.beginPath();x.moveTo(0,y);x.lineTo(256,y);x.stroke();}for(let xx=0;xx<256;xx+=85){x.beginPath();x.moveTo(xx,0);x.lineTo(xx,256);x.stroke();}}
 if(n==='dirty_carpet'){x.strokeStyle='rgba(190,180,170,.06)';for(let y=0;y<256;y+=9){x.beginPath();x.moveTo(0,y);x.lineTo(256,y+5);x.stroke();}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
};
const loadAssets=async():Promise<Assets>=>{
 const models=Object.fromEntries(MODEL_NAMES.map(n=>[n,makeModel(n)])) as Record<ModelName,THREE.Object3D>;
 const tex={} as Record<TexName,THREE.Texture>; for(const n of TEX_NAMES) tex[n]=makeTexture(n);
 return {models,tex};
};
let cached:Assets|null=null,loading:Promise<Assets>|null=null;
export const useSetData=()=>{
 const [d,setD]=useState<Assets|null>(cached),[h]=useState(()=>cached?null:delayRender('13th Floor approved Poly Haven assets'));
 useEffect(()=>{
  if(h===null)return;
  (loading??=loadAssets()).then(a=>{cached=a;setD(a);},e=>cancelRender(e));
 },[h]);
 useEffect(()=>{if(d&&h!==null)requestAnimationFrame(()=>requestAnimationFrame(()=>continueRender(h)));},[d,h]);
 return d;
};
type P={d:Assets|null;f:number;st:Stage;cam:THREE.Vector3;vel:(THREE.Vector3|null)[];tod:Tod};
const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
const Model:React.FC<{d:Assets|null;n:ModelName;p:V3;s?:number;r?:V3}>=( {d,n,p,s=1,r=[0,0,0]} )=>{
 const obj=useMemo(()=>d?.models[n].clone(true)??null,[d,n]);
 return obj?<primitive object={obj} position={p} scale={s} rotation={r}/>:null;
};
const Plaque = ({text,p,ry}: {text:string;p:V3;ry:number})=>{
 const map=useMemo(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=220;const g=c.getContext('2d')!;
  g.fillStyle='#e7dec8';g.fillRect(0,0,512,220);g.strokeStyle='#282330';g.lineWidth=13;g.strokeRect(8,8,496,204);
  g.fillStyle='#8f3027';g.font='bold 142px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,112);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 },[text]);
 return <mesh position={p} rotation={[0,ry,0]}><planeGeometry args={[0.58,0.24]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
};
const ButtonGlyph = ({p,label}: {p:V3;label:string})=>{
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d')!;g.fillStyle='#111722';g.font='bold 84px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(label,64,68);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;},[label]);
 return <mesh position={p}><planeGeometry args={[0.10,0.10]}/><meshBasicMaterial map={map} transparent toneMapped={false}/></mesh>;
};
const Button = ({p,label,lit=false,pressed=false}: {p:V3;label:string;lit?:boolean;pressed?:boolean})=>{
 const mat=useMemo(()=>new THREE.MeshToonMaterial({color:lit?'#ffbd57':'#aeb5bd',emissive:lit?'#ff9a24':'#000000',emissiveIntensity:lit?1.1:0.05}),[lit]);
 const ring=useMemo(()=>new THREE.MeshToonMaterial({color:'#6f7580'}),[]);
 return <group position={p}>
  <mesh position={[0,0,pressed?-0.025:0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.075,0.075,0.045,20]}/><primitive object={ring} attach="material"/></mesh>
  <mesh position={[0,0.03,pressed?-0.025:0.015]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.052,0.052,0.025,20]}/><primitive object={mat} attach="material"/></mesh>
  <ButtonGlyph p={[0,0.052,0.043]} label={label}/>
 </group>;
};
const WallDoor = ({x,z,side,open=false}: {x:number;z:number;side:1|-1;open?:boolean})=>{
 return <group position={[x,0,z]}>
  {!open&&<mesh position={[0,1.2,0]}><boxGeometry args={[0.13,2.35,1.35]}/><meshToonMaterial color="#554b4d"/></mesh>}
  <mesh position={[side*0.09,1.2,open?0.55:0.68]}><boxGeometry args={[0.08,2.45,0.11]}/><meshToonMaterial color="#bd9466"/></mesh>
  <mesh position={[side*0.1,0.98,open?0.55:0.58]}><sphereGeometry args={[0.055,12,8]}/><meshToonMaterial color="#d7ba83"/></mesh>
 </group>;
};
const MainPanel = ({lit13,ground,lit12}: {lit13:boolean;ground:boolean;lit12:boolean})=>{
 const numbers=Array.from({length:12},(_,i)=>i+1);
 return <group position={[1.82,1.4,-0.45]} rotation={[0,-Math.PI/2,0]}>
  <mesh><boxGeometry args={[0.9,1.8,0.12]}/><meshToonMaterial color="#343944"/></mesh>
  {numbers.map(n=>{
   const col=(n-1)%3,row=Math.floor((n-1)/3);
   return <React.Fragment key={n}>
    <Button p={[-0.28+col*0.28,0.49-row*0.27,0.09]} label={String(n)} lit={n===12&&lit12}/>
   </React.Fragment>;
  })}
  <Button p={[0, -0.55,0.09]} label="13" lit={lit13} pressed={lit13}/>
  <Button p={[0.28,-0.55,0.09]} label="G" lit={ground}/>
 </group>;
};
const LabelScreen = ({text,p,ry=0}: {text:string;p:V3;ry?:number})=>{
 const map=useMemo(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d')!;
  g.fillStyle='#111722';g.fillRect(0,0,512,256);g.strokeStyle='#8c9aaa';g.lineWidth=12;g.strokeRect(7,7,498,242);
  g.fillStyle='#f4c77d';g.font='bold 154px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,128);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 },[text]);
 return <mesh position={p} rotation={[0,ry,0]}><planeGeometry args={[0.7,0.34]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
};
const PhoneDisplay:React.FC=()=>{
 const map=useMemo(()=>{
  const c=document.createElement('canvas');c.width=256;c.height=448;const g=c.getContext('2d')!;
  const bg=g.createLinearGradient(0,0,0,448);bg.addColorStop(0,'#1b3348');bg.addColorStop(1,'#101923');g.fillStyle=bg;g.fillRect(0,0,256,448);
  g.fillStyle='#8ea6ba';g.font='16px Arial';g.textAlign='center';g.fillText('9:41',128,34);
  g.fillStyle='#f5f6f7';g.font='bold 25px Arial';g.fillText('BUILDING',128,103);g.fillText('SECURITY',128,135);
  g.fillStyle='#9db5c7';g.font='15px Arial';g.fillText('CONNECTED',128,164);
  g.beginPath();g.arc(128,258,54,0,Math.PI*2);g.fillStyle='#277d69';g.fill();
  g.fillStyle='#ffffff';g.font='bold 58px Arial';g.fillText('☎',128,279);
  g.fillStyle='#98aaba';g.font='15px Arial';g.fillText('00:14',128,340);
  g.beginPath();g.arc(128,397,29,0,Math.PI*2);g.fillStyle='#c94d4d';g.fill();
  g.fillStyle='#ffffff';g.font='bold 13px Arial';g.fillText('END',128,402);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 },[]);
 return <mesh position={[0,0,0.021]}><planeGeometry args={[0.23,0.42]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
};
const Floor = ({d,f}: {d:Assets|null;f:number})=>{
 const carpet=useMemo(()=>new THREE.MeshToonMaterial({color:'#d2c3ad',map:d?.tex.dirty_carpet??null}),[d]);
 const metal=useMemo(()=>new THREE.MeshToonMaterial({color:'#a6a79a',map:d?.tex.blue_metal_plate??null}),[d]);
 const wood=useMemo(()=>new THREE.MeshToonMaterial({color:'#9a7c60',map:d?.tex.wood_floor??null}),[d]);
 const doorK=clamp((f/30-SHOT_REAL.doors1)/1.35); const doorOpen=doorK*doorK*(3-2*doorK);
 return <>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.04,-12]} receiveShadow><planeGeometry args={[5.1,27]}/><primitive object={carpet} attach="material"/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.005,0]} receiveShadow><planeGeometry args={[4.1,4.8]}/><primitive object={wood} attach="material"/></mesh>
  <mesh position={[0,3.2,-12]}><boxGeometry args={[5.15,0.1,27]}/><meshToonMaterial color="#514a43"/></mesh>
  <mesh position={[0,1.55,2.28]}><boxGeometry args={[4.2,3.1,0.13]}/><primitive object={metal} attach="material"/></mesh>
  <mesh position={[-2.5,1.55,-10.5]}><boxGeometry args={[0.12,3.1,16]}/><meshToonMaterial color="#70665b"/></mesh>
  <mesh position={[-2.5,1.55,-21]}><boxGeometry args={[0.12,3.1,2]}/><meshToonMaterial color="#70665b"/></mesh>
  <mesh position={[2.5,1.55,-4.625]}><boxGeometry args={[0.12,3.1,4.25]}/><meshToonMaterial color="#756c61"/></mesh>
  <mesh position={[2.5,1.55,-13.3875]}><boxGeometry args={[0.12,3.1,10.275]}/><meshToonMaterial color="#756c61"/></mesh>
  <mesh position={[2.5,1.55,-21.0375]}><boxGeometry args={[0.12,3.1,1.925]}/><meshToonMaterial color="#756c61"/></mesh>
  <mesh position={[-1.95,1.56,0]}><boxGeometry args={[0.13,3.1,4.5]}/><meshToonMaterial color="#5e6865"/></mesh>
  <mesh position={[1.95,1.56,0]}><boxGeometry args={[0.13,3.1,4.5]}/><meshToonMaterial color="#626b68"/></mesh>
  <mesh position={[-0.98-doorOpen*1.9,1.33,-2.23]}><boxGeometry args={[1.96,2.65,0.14]}/><meshToonMaterial color="#6d6256"/></mesh>
  <mesh position={[0.98+doorOpen*1.9,1.33,-2.23]}><boxGeometry args={[1.96,2.65,0.14]}/><meshToonMaterial color="#6d6256"/></mesh>
  <mesh position={[0,2.68,-2.23]}><boxGeometry args={[4.05,0.12,0.2]}/><meshToonMaterial color="#a89a84"/></mesh>
  <mesh position={[0,1.33,-2.30]}><boxGeometry args={[0.035,2.55,0.04]}/><meshToonMaterial color={doorOpen<0.08?'#f1d18b':'#202633'} emissive={doorOpen<0.08?'#c38c49':'#000000'} emissiveIntensity={0.45}/></mesh>
 </>;
};
const DoorsAndPlaques:React.FC=()=>{
 const zs=[-5.7,-9.7,-13.7,-17.7];
 return <>
  {zs.flatMap((z,i)=>[
   <WallDoor key={'l'+i} x={-2.43} z={z} side={-1}/>,
   <WallDoor key={'r'+i} x={2.43} z={z} side={1}/>,
   <Plaque key={'pl'+i} text="1204" p={[-2.34,2.05,z]} ry={Math.PI/2}/>,
   <Plaque key={'pr'+i} text="1204" p={[2.34,2.05,z]} ry={-Math.PI/2}/>
  ])}
  <WallDoor x={-2.43} z={-19.3} side={-1} open/>
  {/* An open frame, not a solid slab: leave the 1204 doorway clear so the apartment interior is visible. */}
  <mesh position={[-2.5,1.27,-20.0]}><boxGeometry args={[0.22,2.55,0.12]}/><meshToonMaterial color="#997a57"/></mesh>
  <mesh position={[-2.5,1.27,-18.6]}><boxGeometry args={[0.22,2.55,0.12]}/><meshToonMaterial color="#997a57"/></mesh>
  <mesh position={[-2.5,2.55,-19.3]}><boxGeometry args={[0.22,0.14,1.55]}/><meshToonMaterial color="#997a57"/></mesh>
  <mesh position={[-2.18,1.22,-19.95]} rotation={[0,0.95,0]}><boxGeometry args={[0.12,2.35,1.3]}/><meshToonMaterial color="#4b3c39"/></mesh>
  <WallDoor x={2.43} z={-7.5} side={1} open/>
  <Plaque text="1204" p={[2.34,2.05,-7.5]} ry={-Math.PI/2}/>
  <mesh position={[2.18,1.22,-7.5]} rotation={[0,-0.65,0]}><boxGeometry args={[0.12,2.35,1.3]}/><meshToonMaterial color="#4b3c39"/></mesh>
  <WallDoor x={2.43} z={-19.3} side={1} open/>
  <Plaque text="1204" p={[2.34,2.05,-19.3]} ry={-Math.PI/2}/>
  {/* This reveal doorway stays fully open; camera looks into the apartment, not at a door slab. */}
  <mesh position={[2.5,1.27,-20.0]}><boxGeometry args={[0.22,2.55,0.12]}/><meshToonMaterial color="#997a57"/></mesh>
  <mesh position={[2.5,1.27,-18.6]}><boxGeometry args={[0.22,2.55,0.12]}/><meshToonMaterial color="#997a57"/></mesh>
  <mesh position={[2.5,2.55,-19.3]}><boxGeometry args={[0.22,0.14,1.55]}/><meshToonMaterial color="#997a57"/></mesh>
  {/* Shallow apartment interiors behind both open doorways: warm floor and back/side walls give the reveal real depth. */}
  <mesh rotation={[-Math.PI/2,0,0]} position={[-4.35,-0.035,-19.3]}><planeGeometry args={[3.7,3.45]}/><meshToonMaterial color="#927a68"/></mesh>
  <mesh position={[-6.25,1.4,-19.3]}><boxGeometry args={[0.12,2.8,3.55]}/><meshToonMaterial color="#a99786"/></mesh>
  <mesh position={[-4.35,1.4,-17.55]}><boxGeometry args={[3.7,2.8,0.12]}/><meshToonMaterial color="#9c8979"/></mesh>
  <mesh position={[-4.35,1.4,-21.05]}><boxGeometry args={[3.7,2.8,0.12]}/><meshToonMaterial color="#9c8979"/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[4.35,-0.035,-19.3]}><planeGeometry args={[3.7,3.45]}/><meshToonMaterial color="#927a68"/></mesh>
  <mesh position={[6.25,1.4,-19.3]}><boxGeometry args={[0.12,2.8,3.55]}/><meshToonMaterial color="#a99786"/></mesh>
  <mesh position={[4.35,1.4,-17.55]}><boxGeometry args={[3.7,2.8,0.12]}/><meshToonMaterial color="#9c8979"/></mesh>
  <mesh position={[4.35,1.4,-21.05]}><boxGeometry args={[3.7,2.8,0.12]}/><meshToonMaterial color="#9c8979"/></mesh>
  <LabelScreen text="ELEVATOR" p={[-2.1,2.2,-19.25]} ry={Math.PI/2}/>
 </>;
};
const ElevatorLights = ({f}: {f:number})=>{
 const rt=f/30;
 return <>
  {[-5,-9,-13,-17].map((z,i)=><group key={i}>
   <mesh position={[0,3.0,z]}><boxGeometry args={[0.68,0.08,0.38]}/><meshToonMaterial color="#ffe4bb" emissive="#ffca83" emissiveIntensity={rt<3?0.3:0.65}/></mesh>
   <pointLight position={[0,2.82,z]} intensity={rt<3?2.2:3.0} distance={6} color="#ffd3a0"/>
  </group>)}
  <pointLight position={[0,2.6,0.1]} intensity={1.35} distance={6} color="#f0d8b7"/>
 </>;
};
export const SetBefore:React.FC<P>=({d,f})=><>
 <Floor d={d} f={f}/>
 <DoorsAndPlaques/>
 <ElevatorLights f={f}/>
 <MainPanel lit12={f/30>=SHOT_REAL.press12} lit13={f/30>=SHOT_REAL.button13} ground={f/30>=SHOT_REAL.escape}/>
 <LabelScreen text="12" p={[0,2.58,-2.06]}/>
</>;
export const SetAfter:React.FC<P>=({d,f})=>{
 const rt=f/30, lit=rt>=SHOT_REAL.button13, doubleTime=rt>=SHOT_REAL.double;
 return <>
  <Model d={d} n="modern_ceiling_lamp_01" p={[0,2.9,-7]} s={0.7}/>
  <Model d={d} n="hanging_industrial_lamp" p={[0,2.8,-13]} s={0.45}/>
  <Model d={d} n="security_camera_02" p={[-2.26,2.75,-4.8]} s={0.22} r={[0,-Math.PI/2,0]}/>
  <Model d={d} n="security_camera_02" p={[2.26,2.75,-16.8]} s={0.22} r={[0,Math.PI/2,0]}/>
  <Model d={d} n="fire_alarm" p={[2.28,2.3,-6.5]} s={0.24} r={[0,-Math.PI/2,0]}/>
  <Model d={d} n="ornate_mirror_01" p={[-2.34,1.45,-10.2]} s={0.6} r={[0,Math.PI/2,0]}/>
  <Model d={d} n="potted_plant_04" p={[2.05,0,-18.4]} s={0.7}/>
  <Model d={d} n="korean_fire_extinguisher_01" p={[2.19,0.12,-5.2]} s={0.55} r={[0,-Math.PI/2,0]}/>
  <Model d={d} n="painted_wooden_nightstand" p={[-1.5,0,-18.1]} s={0.55}/>
  <MainPanel lit12={rt>=SHOT_REAL.press12} lit13={lit} ground={rt>=SHOT_REAL.escape}/>
  {rt>=SHOT_REAL.security-0.25 && rt<SHOT_REAL.escape&&<group position={[0.72,1.2,-12.35]} rotation={[0,-0.16,0]}>
   <mesh><boxGeometry args={[0.27,0.48,0.035]}/><meshToonMaterial color="#11151e"/></mesh>
   <PhoneDisplay/>
  </group>}
  <group position={[-5.4,0,-19.3]} rotation={[0,Math.PI,0]}>
   <mesh position={[-1.42,1.55,0]}><boxGeometry args={[1.05,3.1,0.14]}/><meshToonMaterial color="#625b52"/></mesh>
   <mesh position={[1.42,1.55,0]}><boxGeometry args={[1.05,3.1,0.14]}/><meshToonMaterial color="#625b52"/></mesh>
   <mesh position={[0,2.75,0]}><boxGeometry args={[1.9,0.7,0.14]}/><meshToonMaterial color="#625b52"/></mesh>
   <mesh position={[1.8,1.45,-0.12]}><boxGeometry args={[0.12,1.8,0.7]}/><meshToonMaterial color="#756c60"/></mesh>
   <mesh position={[-1.82,1.4,-0.12]}><boxGeometry args={[0.12,1.8,0.7]}/><meshToonMaterial color="#756c60"/></mesh>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.025,-0.1]}><planeGeometry args={[3.8,4.2]}/><meshToonMaterial color="#655d58"/></mesh>
   <MainPanel lit12={true} lit13={doubleTime} ground={false}/>
  </group>
  {(rt>=SHOT_REAL.open-0.5&&rt<SHOT_REAL.escape)&&<pointLight position={[-4.35,2.25,-19.3]} intensity={4.2} distance={6} color="#ffd0a0"/>}
  {(rt>=SHOT_REAL.turn-0.5&&rt<SHOT_REAL.double)&&<pointLight position={[4.35,2.25,-19.3]} intensity={4.2} distance={6} color="#ffd0a0"/>}
  {doubleTime&&<pointLight position={[-7.0,1.0,-18.85]} intensity={2.4} distance={1.5} color="#ffad58"/>}
 </>;
};
