// Football practice-pitch set: grass-textured ground with painted lines, goal + rippling net,
// the 4-man wall's training blocks, sideline bench and crates (approved Poly Haven assets),
// the match ball on its deterministic flight, the Magnus airflow schematic, and the boat analogy.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon, lookColor} from '../../engine/look/look';
import {usePH, phMat, Prop, type PH} from '../../engine/look/ph';
import type {Stage} from './stage';
import {BALL_R, BALL_BIG, BAR_Y, GOAL_Z, NET_Z, POST_X, ballAt, netRipple} from './flight';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: '05_football_curve/voice.wav', bed: null};
export const useSetData = () => usePH();
type P = {d: PH | null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };

const lineMat = (c: string) => new THREE.MeshToonMaterial({color: lookColor(c)});

const Pitch: React.FC<{ph: PH | null}> = ({ph}) => {
  const grass = useMemo(() => ph ? phMat(ph, 'grass_ground', 10, 14, '#4f9a3d') : null, [ph]);
  const line = useMemo(() => lineMat('#f2f0e6'), []);
  const lineW = 0.12;
  const lines: [number, number, number, number][] = [
    // [x, z, w, d]  penalty box, six-yard box, spot + arc marks around the goal at z=-14
    [0, -11.5, 13.2, lineW], [-6.6, -12.75, lineW, 2.6], [6.6, -12.75, lineW, 2.6],
    [0, -12.9, 6.0, lineW], [-3.0, -13.45, lineW, 1.2], [3.0, -13.45, lineW, 1.2],
    [0, -4.5, 16.0, lineW], [-8.0, -2.25, lineW, 4.6], [8.0, -2.25, lineW, 4.6],
  ];
  return (<>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -7]} receiveShadow>
      <planeGeometry args={[34, 34]} />
      {grass ? <primitive object={grass} attach="material" /> : <meshToonMaterial color={lookColor('#4f9a3d')} />}
    </mesh>
    {lines.map((L, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[L[0], 0.012, L[1]]} receiveShadow>
        <planeGeometry args={[L[2], L[3]]} /><primitive object={line} attach="material" />
      </mesh>))}
    {/* penalty spot + free-kick spot */}
    {[[0.55, -0.2], [-0.8, 0.6]].map(([x, z], i) => (
      <mesh key={'s' + i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, z]}>
        <circleGeometry args={[0.11, 20]} /><primitive object={line} attach="material" />
      </mesh>))}
  </>);
};

const Goal: React.FC<{rt: number}> = ({rt}) => {
  const post = useMemo(() => new THREE.MeshToonMaterial({color: lookColor('#f4f2ea')}), []);
  const netM = useMemo(() => new THREE.MeshBasicMaterial({color: '#e8ecf2', wireframe: true, transparent: true, opacity: 0.55}), []);
  const rip = netRipple(rt);
  const postR = 0.06;
  const tube = (a: [number, number, number], b: [number, number, number], r: number, key: string) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return (<mesh key={key} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, 10]} /><primitive object={post} attach="material" /></mesh>);
  };
  return (<group>
    {tube([-POST_X, 0, GOAL_Z], [-POST_X, BAR_Y, GOAL_Z], postR, 'pl')}
    {tube([POST_X, 0, GOAL_Z], [POST_X, BAR_Y, GOAL_Z], postR, 'pr')}
    {tube([-POST_X, BAR_Y, GOAL_Z], [POST_X, BAR_Y, GOAL_Z], postR, 'bar')}
    {tube([-POST_X, BAR_Y, GOAL_Z], [-POST_X, 0, NET_Z], 0.03, 'sl')}
    {tube([POST_X, BAR_Y, GOAL_Z], [POST_X, 0, NET_Z], 0.03, 'sr')}
    {tube([-POST_X, BAR_Y, GOAL_Z], [-POST_X, BAR_Y, NET_Z], 0.03, 'tl')}
    {tube([POST_X, BAR_Y, GOAL_Z], [POST_X, BAR_Y, NET_Z], 0.03, 'tr')}
    {/* back net panel with a soft bulge when the ball lands */}
    <mesh position={[0, BAR_Y / 2, NET_Z + rip * 0.12]} rotation={[rip * 0.05, 0, 0]}>
      <planeGeometry args={[POST_X * 2, BAR_Y, 12, 6]} /><primitive object={netM} attach="material" />
    </mesh>
    {/* side nets */}
    {[-1, 1].map((sg) => (
      <mesh key={'sn' + sg} position={[sg * POST_X, BAR_Y / 2, (GOAL_Z + NET_Z) / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[NET_Z - GOAL_Z > 0 ? Math.abs(NET_Z - GOAL_Z) : 1.35, BAR_Y, 4, 6]} /><primitive object={netM} attach="material" />
      </mesh>))}
  </group>);
};

const Ball: React.FC<{ph: PH | null; rt: number}> = ({ph, rt}) => {
  if (rt >= 25.8 && rt < 42.8) return null;  // reveal diagram + boat analogy carry their own ball/boat
  const b = ballAt(rt);
  const fallback = useMemo(() => new THREE.MeshToonMaterial({color: lookColor('#f4f2ea')}), []);
  const s = BALL_R / 0.11;
  return (<group position={b.p} rotation={[b.rot, 0.4, b.rot * 0.3]}>
    {ph ? <Prop ph={ph} n="football" p={[0, 0, 0]} s={s} /> : (
      <mesh castShadow><sphereGeometry args={[BALL_R, 20, 16]} /><primitive object={fallback} attach="material" /></mesh>)}
  </group>);
};

const WallBlocks: React.FC<{ph: PH | null; rt: number}> = ({ph, rt}) => {
  if (!(rt >= 3.0 && rt < 18.9)) return null;
  const block = useMemo(() => ph ? phMat(ph, 'oak_wood_planks', 1, 1, '#8a6a44') : null, [ph]);
  const fb = useMemo(() => new THREE.MeshToonMaterial({color: lookColor('#7a9ab5')}), []);
  return (<>
    {[-1.95, -0.65, 0.65, 1.95].map((x, i) => (
      <mesh key={i} position={[x, 0.55, -7.05]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 1.1, 0.45]} />
        {block ? <primitive object={block} attach="material" /> : <meshToonMaterial color={lookColor('#7a9ab5')} />}
      </mesh>))}
    {fb && null}
  </>);
};

const Dressing: React.FC<{ph: PH | null}> = ({ph}) => (<>
  <Prop ph={ph} n="painted_wooden_bench" p={[-4.6, 0, 2.6]} ry={0.5} />
  <Prop ph={ph} n="wooden_crate_01" p={[4.4, 0, 1.8]} ry={0.4} />
  <Prop ph={ph} n="wooden_crate_01" p={[4.45, 0.35, 1.85]} ry={1.1} />
  <Prop ph={ph} n="grass_medium_02" p={[-5.4, 0, -3.4]} s={2.2} />
  <Prop ph={ph} n="grass_medium_02" p={[5.8, 0, -5.2]} s={2.6} ry={1.2} />
  <Prop ph={ph} n="grass_bermuda_01" p={[3.4, 0, -10.6]} s={3} ry={2.1} />
  <Prop ph={ph} n="grass_bermuda_01" p={[-3.8, 0, -9.8]} s={3.4} ry={0.7} />
  <Prop ph={ph} n="grass_bermuda_01" p={[-6.2, 0, 0.8]} s={2.6} ry={1.9} />
</>);

const Arrow: React.FC<{from: [number, number, number]; to: [number, number, number]; color: string; r?: number}> = ({from, to, color, r = 0.045}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({color}), [color]);
  const d = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const mid: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  return (<group position={mid} quaternion={q}>
    <mesh><cylinderGeometry args={[r, r, len * 0.78, 8]} /><primitive object={m} attach="material" /></mesh>
    <mesh position={[0, len * 0.44, 0]}><coneGeometry args={[r * 2.6, len * 0.22, 10]} /><primitive object={m} attach="material" /></mesh>
  </group>);
};

const Reveal: React.FC<{ph: PH | null; rt: number}> = ({ph, rt}) => {
  const u = sm((rt - 26) / 1.2) * (1 - sm((rt - 35.2) / 0.6));
  if (u <= 0.01) return null;
  const airM = useMemo(() => new THREE.MeshBasicMaterial({color: '#bfe0ff', transparent: true, opacity: 0.85}), []);
  const warmM = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffb37a', transparent: true, opacity: 0.5}), []);
  const coolM = useMemo(() => new THREE.MeshBasicMaterial({color: '#7ab8ff', transparent: true, opacity: 0.5}), []);
  const spin = (rt - 26) * 2.2;
  const s = BALL_R / 0.11 * 1.45;
  const stream = (yOff: number, bow: number, key: string) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const x = -1.7 + (i / 24) * 3.4;
      const yy = BALL_BIG[1] + yOff + Math.sin((i / 24) * Math.PI) * bow + 0.05 * Math.sin(rt * 3 + i * 0.7 + yOff * 10);
      pts.push(new THREE.Vector3(x, yy, BALL_BIG[2]));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return (<mesh key={key}><tubeGeometry args={[curve, 40, 0.028, 6]} /><primitive object={airM} attach="material" /></mesh>);
  };
  return (<group>
    <group position={BALL_BIG} rotation={[spin, 0.5, spin * 0.3]}>
      {ph ? <Prop ph={ph} n="football" p={[0, 0, 0]} s={s} /> : <mesh><sphereGeometry args={[0.48, 20, 16]} /><meshToonMaterial color={lookColor('#f4f2ea')} /></mesh>}
    </group>
    {stream(0.48, 0.16, 'a')}{stream(0.26, 0.07, 'b')}{stream(-0.26, -0.07, 'c')}{stream(-0.48, -0.16, 'd')}
    <mesh position={[BALL_BIG[0], BALL_BIG[1] + 0.44, BALL_BIG[2]]} scale={[1, 1, 1]}>
      <sphereGeometry args={[0.27, 14, 10]} /><primitive object={warmM} attach="material" />
    </mesh>
    <mesh position={[BALL_BIG[0], BALL_BIG[1] - 0.44, BALL_BIG[2]]}>
      <sphereGeometry args={[0.27, 14, 10]} /><primitive object={coolM} attach="material" />
    </mesh>
    <Arrow from={[-1.55, BALL_BIG[1], BALL_BIG[2]]} to={[1.55, BALL_BIG[1], BALL_BIG[2]]} color="#ffffff" />
    <Arrow from={[BALL_BIG[0], BALL_BIG[1] - 0.78, BALL_BIG[2]]} to={[BALL_BIG[0], BALL_BIG[1] + 0.78, BALL_BIG[2]]} color="#ffd75e" r={0.06} />
  </group>);
};

const Boat: React.FC<{rt: number}> = ({rt}) => {
  const u = sm((rt - 35.6) / 0.8) * (1 - sm((rt - 42.4) / 0.6));
  if (u <= 0.01) return null;
  const hullM = useMemo(() => new THREE.MeshToonMaterial({color: lookColor('#c8543a')}), []);
  const sailM = useMemo(() => new THREE.MeshToonMaterial({color: lookColor('#f4ead6'), side: THREE.DoubleSide}), []);
  const waterM = useMemo(() => new THREE.MeshToonMaterial({color: lookColor('#3d7ab8'), transparent: true, opacity: 0.9}), []);
  const t = cl((rt - 35.6) / 7.2);
  const x = -1.9 + 3.8 * t, z = -7 + 1.5 * sm(t);
  const bob = 0.05 * Math.sin(rt * 2.4);
  return (<group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -7]} receiveShadow>
      <planeGeometry args={[9, 5]} /><primitive object={waterM} attach="material" />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={'w' + i} rotation={[-Math.PI / 2, 0, 0]} position={[-3 + i * 2, 0.035, -7.6 + (i % 2) * 1.2 + 0.06 * Math.sin(rt * 2 + i * 2)]}>
        <planeGeometry args={[1.1, 0.09]} /><meshBasicMaterial color="#bfe0ff" />
      </mesh>))}
    <group position={[x, 0.18 + bob, z]} rotation={[0, -0.5, 0.04 * Math.sin(rt * 2.4)]}>
      <mesh castShadow><boxGeometry args={[1.5, 0.32, 0.55]} /><primitive object={hullM} attach="material" /></mesh>
      <mesh position={[0, 0.75, 0]} castShadow>
        <planeGeometry args={[0.08, 1.15]} /><primitive object={hullM} attach="material" />
      </mesh>
      <mesh position={[0.3, 0.72, 0.02]} rotation={[0, 0, -0.08]} castShadow>
        <planeGeometry args={[0.85, 1.05]} /><primitive object={sailM} attach="material" />
      </mesh>
    </group>
    <Arrow from={[-2.6, 0.75, -6.2]} to={[2.6, 0.75, -6.2]} color="#ffffff" r={0.035} />
    <Arrow from={[0, 0.35, -8.3]} to={[0, 0.35, -5.9]} color="#7ab8ff" r={0.035} />
  </group>);
};

export const SetBefore: React.FC<P> = ({d, f}) => {
  const rt = f / 30;
  return (<>
    <Pitch ph={d} />
    <Dressing ph={d} />
    <WallBlocks ph={d} rt={rt} />
    <Goal rt={rt} />
  </>);
};
export const SetAfter: React.FC<P> = ({d, f}) => {
  const rt = f / 30;
  return (<>
    <Ball ph={d} rt={rt} />
    <Reveal ph={d} rt={rt} />
    <Boat rt={rt} />
  </>);
};
