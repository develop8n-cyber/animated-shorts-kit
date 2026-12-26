// The 13th Floor world: an elevator cabin that opens into a repeated 12th-floor corridor,
// with an impossible apartment doorway that reveals the same elevator and the resident's double.
import React,{useEffect,useMemo,useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {cancelRender,continueRender,delayRender,staticFile} from 'remotion';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';
import {SHOT_REAL} from './timeline';

export const AUDIO:{voice:string|null;bed:string|null}={voice:'06_13th_floor/voice.ogg',bed:null};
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
const loadAssets=async():Promise<Assets>=>{
 const gl=new GLTFLoader(),tl=new THREE.TextureLoader();
 const models=Object.fromEntries(await Promise.all(MODEL_NAMES.map(async n=>{
  const g=await gl.loadAsync(staticFile('polyhaven/models/'+n+'/'+n+'.gltf')); toonize(g.scene); return [n,g.scene];
 }))) as Record<ModelName,THREE.Object3D>;
 const tex=Object.fromEntries(await Promise.all(TEX_NAMES.map(async n=>{
  const t=await tl.loadAsync(staticFile('polyhaven/tex/'+n+'_diff.jpg'));t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return [n,t];
 }))) as Record<TexName,THREE.Texture>;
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
const Plaque:React.FC<{text:string;p:V3;ry:number}>={({text,p,ry})=>{
 const map=useMemo(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=220;const g=c.getContext('2d')!;
  g.fillStyle='#e7dec8';g.fillRect(0,0,512,220);g.strokeStyle='#282330';g.lineWidth=13;g.strokeRect(8,8,496,204);
  g.fillStyle='#8f3027';g.font='bold 142px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,112);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 },[text]);
 return <mesh position={p} rotation={[0,ry,0]}><planeGeometry args={[0.58,0.24]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
};
const ButtonGlyph:React.FC<{p:V3;label:string}>=({p,label})=>{
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d')!;g.fillStyle='#111722';g.font='bold 84px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(label,64,68);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;},[label]);
 return <mesh position={p}><planeGeometry args={[0.10,0.10]}/><meshBasicMaterial map={map} transparent toneMapped={false}/></mesh>;
};
const Button:React.FC<{p:V3;label:string;lit?:boolean;pressed?:boolean}>={({p,label,lit=false,pressed=false})=>{
 const mat=useMemo(()=>new THREE.MeshToonMaterial({color:lit?'#ffbd57':'#aeb5bd',emissive:lit?'#ff9a24':'#000000',emissiveIntensity:lit?1.1:0.05}),[lit]);
 const ring=useMemo(()=>new THREE.MeshToonMaterial({color:'#6f7580'}),[]);
 return <group position={p}>
  <mesh position={[0,0,pressed?-0.025:0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.075,0.075,0.045,20]}/><primitive object={ring} attach="material"/></mesh>
  <mesh position={[0,0.03,pressed?-0.025:0.015]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.052,0.052,0.025,20]}/><primitive object={mat} attach="material"/></mesh>
  <ButtonGlyph p={[0,0.052,0.043]} label={label}/>
 </group>;
};
const WallDoor:React.FC<{x:number;z:number;side:1|-1;open?:boolean}>={({x,z,side,open=false})=>{
 return <group position={[x,0,z]}>
  {!open&&<mesh position={[0,1.2,0]}><boxGeometry args={[0.13,2.35,1.35]}/><meshToonMaterial color="#554b4d"/></mesh>}
  <mesh position={[side*0.09,1.2,open?0.55:0.68]}><boxGeometry args={[0.08,2.45,0.11]}/><meshToonMaterial color="#bd9466"/></mesh>
  <mesh position={[side*0.1,0.98,open?0.55:0.58]}><sphereGeometry args={[0.055,12,8]}/><meshToonMaterial color="#d7ba83" metalness={0.65}/></mesh>
 </group>;
};
const MainPanel:React.FC<{lit13:boolean;ground:boolean}>={({lit13,ground})=>{
 const numbers=Array.from({length:12},(_,i)=>i+1);
 return <group position={[1.82,1.4,-0.45]} rotation={[0,-Math.PI/2,0]}>
  <mesh><boxGeometry args={[0.9,1.8,0.12]}/><meshToonMaterial color="#343944" metalness={0.7}/></mesh>
  {numbers.map(n=>{
   const col=(n-1)%3,row=Math.floor((n-1)/3);
   return <React.Fragment key={n}>
    <Button p={[-0.28+col*0.28,0.49-row*0.27,0.09]} label={String(n)} lit={n===12}/>
   </React.Fragment>;
  })}
  <Button p={[0, -0.55,0.09]} label="13" lit={lit13} pressed={lit13}/>
  <Button p={[0.28,-0.55,0.09]} label="G" lit={ground}/>
 </group>;
};
const LabelScreen:React.FC<{text:string;p:V3;ry?:number}>={({text,p,ry=0})=>{
 const map=useMemo(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d')!;
  g.fillStyle='#111722';g.fillRect(0,0,512,256);g.strokeStyle='#8c9aaa';g.lineWidth=12;g.strokeRect(7,7,498,242);
  g.fillStyle='#f4c77d';g.font='bold 154px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,128);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
 },[text]);
 return <mesh position={p} rotation={[0,ry,0]}><planeGeometry args={[0.7,0.34]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
};
const Floor:React.FC<{d:Assets|null}>={({d})=>{
 const carpet=useMemo(()=>new THREE.MeshToonMaterial({color:'#b8ad9e',map:d?.tex.dirty_carpet??null}),[d]);
 const metal=useMemo(()=>new THREE.MeshToonMaterial({color:'#8995a6',map:d?.tex.blue_metal_plate??null}),[d]);
 const wood=useMemo(()=>new THREE.MeshToonMaterial({color:'#75665c',map:d?.tex.wood_floor??null}),[d]);
 return <>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.04,-12]} receiveShadow><planeGeometry args={[5.1,27]}/><primitive object={carpet} attach="material"/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.005,0]} receiveShadow><planeGeometry args={[4.1,4.8]}/><primitive object={wood} attach="material"/></mesh>
  <mesh position={[0,3.2,-12]}><boxGeometry args={[5.15,0.1,27]}/><meshToonMaterial color="#191e2b"/></mesh>
  <mesh position={[0,1.55,2.28]}><boxGeometry args={[4.2,3.1,0.13]}/><primitive object={metal} attach="material"/></mesh>
  <mesh position={[-2.02,1.55,-10]}><boxGeometry args={[0.12,3.1,25]}/><meshToonMaterial color="#232b3a"/></mesh>
  <mesh position={[2.02,1.55,-10]}><boxGeometry args={[0.12,3.1,25]}/><meshToonMaterial color="#242a36"/></mesh>
  <mesh position={[-1.95,1.56,0]}><boxGeometry args={[0.13,3.1,4.5]}/><meshToonMaterial color="#26303d"/></mesh>
  <mesh position={[1.95,1.56,0]}><boxGeometry args={[0.13,3.1,4.5]}/><meshToonMaterial color="#27303c"/></mesh>
  <mesh position={[-1.05,1.33,-2.23]}><boxGeometry args={[0.48,2.52,0.14]}/><meshToonMaterial color="#536171"/></mesh>
  <mesh position={[1.05,1.33,-2.23]}><boxGeometry args={[0.48,2.52,0.14]}/><meshToonMaterial color="#536171"/></mesh>
  <mesh position={[0,1.28,-2.33]}><boxGeometry args={[3.1,2.65,0.1]}/><meshToonMaterial color="#171b28"/></mesh>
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
  <mesh position={[-2.18,1.22,-19.3]} rotation={[0,0.65,0]}><boxGeometry args={[0.12,2.35,1.3]}/><meshToonMaterial color="#4b3c39"/></mesh>
  <mesh position={[-2.5,1.27,-19.3]}><boxGeometry args={[0.22,2.55,1.55]}/><meshToonMaterial color="#997a57"/></mesh>
  <LabelScreen text="ELEVATOR" p={[-2.1,2.2,-19.25]} ry={Math.PI/2}/>
 </>;
};
const ElevatorLights:React.FC<{f:number}>={({f})=>{
 const rt=f/30;
 return <>
  {[-5,-9,-13,-17].map((z,i)=><group key={i}>
   <mesh position={[0,3.0,z]}><boxGeometry args={[0.68,0.08,0.38]}/><meshToonMaterial color="#ffe4bb" emissive="#ffca83" emissiveIntensity={rt<3?0.3:0.65}/></mesh>
   <pointLight position={[0,2.82,z]} intensity={rt<3?1.3:2.0} distance={5} color="#efbe8b"/>
  </group>)}
  <pointLight position={[0,2.6,0.1]} intensity={2.1} distance={5} color="#7f9ec9"/>
 </>;
};
export const SetBefore:React.FC<P>=({d,f})=><>
 <Floor d={d}/>
 <DoorsAndPlaques/>
 <ElevatorLights f={f}/>
 <MainPanel lit13={f/30>=SHOT_REAL.button13} ground={f/30>=SHOT_REAL.escape}/>
 <LabelScreen text="12" p={[0,2.58,-2.17]}/>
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
  <MainPanel lit13={lit} ground={rt>=SHOT_REAL.escape}/>
  <group position={[0.72,1.2,-12.35]} rotation={[0,-0.16,0]}>
   <mesh><boxGeometry args={[0.27,0.48,0.035]}/><meshToonMaterial color="#11151e"/></mesh>
   <mesh position={[0,0,0.021]}><planeGeometry args={[0.23,0.42]}/><meshBasicMaterial color="#86b6ee" /></mesh>
  </group>
  <group position={[-5.4,0,-19.3]} rotation={[0,Math.PI,0]}>
   <mesh position={[0,1.55,0]}><boxGeometry args={[3.9,3.1,0.14]}/><meshToonMaterial color="#2b3443"/></mesh>
   <mesh position={[1.8,1.45,-0.12]}><boxGeometry args={[0.12,1.8,0.7]}/><meshToonMaterial color="#3d4653"/></mesh>
   <mesh position={[-1.82,1.4,-0.12]}><boxGeometry args={[0.12,1.8,0.7]}/><meshToonMaterial color="#3d4653"/></mesh>
   <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.025,-0.1]}><planeGeometry args={[3.8,4.2]}/><meshToonMaterial color="#655d58"/></mesh>
   <MainPanel lit13={doubleTime} ground={false}/>
  </group>
  {doubleTime&&<pointLight position={[-7.0,1.0,-18.85]} intensity={2.4} distance={1.5} color="#ffad58"/>}
 </>;
};
