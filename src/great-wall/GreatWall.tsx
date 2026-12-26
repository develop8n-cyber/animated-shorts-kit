import React from 'react';
import {
  AbsoluteFill, Audio, Easing, interpolate, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';

const FPS = 30;
const DURATION = 45 * FPS;
const CUTS = [0, 114, 246, 369, 465, 606, 783, 915, 1020, 1092, 1233, 1350];
const CAPTIONS = [
  'Ek desert section mein, unhone Great Wall ke andar branches daba di thi.',
  'You see, Great Wall centuries mein bani; har region ne apne local materials use kiye.',
  'Han ke western desert mein pathar kam tha — ret, gravel, reeds aur red willow aas-paas milte the.',
  'Branches? Fortress bana rahe ho ya jhaadi?',
  'Pehle test mein, loose ret hawa mein udti hai aur deewar ka kinara bikharne lagta hai.',
  'Mitti aur gravel ki layer pack hoti hai. Phir timber frame mein agla layer.',
  'Red willow aur reeds bichhti hain. Layer, branches, layer.',
  'Ab toh bushes bhi wall ke andar hain!',
  'Wait — ye branches wall ko mazboot kaise banati hain?',
  'You see, woody bundles packed earth ko reinforce karte hain, jaise roots soil ko pakadti hain.',
  'Is desert wall ki sabse smart cheez... uske andar chhupi hui thi.',
];
const LABELS = [
  'THE HIDDEN STRUCTURE', 'A WALL BUILT OVER CENTURIES', 'THE WESTERN DESERT',
  'THE MOCKERY', 'THE FIRST FAILURE', 'BUILDING THE CORE', 'LAYER BY LAYER',
  'THE RIVAL RETURNS', 'LOOK CLOSER', 'ROOTS HOLD SOIL', 'THE STING',
];
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const shotAt = (f: number) => {
  for (let i = 0; i < CUTS.length - 1; i++) if (f < CUTS[i + 1]) return i;
  return 10;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const views = [
  [[0, 4.5, 15], [0, 1.7, 1]],
  [[11, 8, 17], [0, 1.3, -2]],
  [[7, 5, 12], [0, 1, 1]],
  [[-5, 4.2, 10], [0, 1.6, 1]],
  [[-1, 3.6, 9], [0, 1.5, 0]],
  [[4, 5.4, 12], [0, 1.8, 0]],
  [[0, 3.6, 8], [0, 1.7, 1]],
  [[5, 4.5, 11], [0, 1.6, 0]],
  [[0, 2.8, 7], [0, 1.8, 1]],
  [[-3, 5, 10], [0, 1.3, 0]],
  [[10, 9, 19], [0, 1.6, -3]],
] as const;

const CameraRig: React.FC<{frame: number}> = ({frame}) => {
  const {camera} = useThree();
  const s = shotAt(frame);
  const t = clamp01((frame - CUTS[s]) / Math.max(1, CUTS[s + 1] - CUTS[s]));
  const eased = Easing.inOut(Easing.cubic)(t);
  const a = views[s];
  const b = views[Math.min(10, s + 1)];
  camera.position.set(
    mix(a[0][0], b[0][0], eased),
    mix(a[0][1], b[0][1], eased),
    mix(a[0][2], b[0][2], eased),
  );
  camera.lookAt(
    mix(a[1][0], b[1][0], eased),
    mix(a[1][1], b[1][1], eased),
    mix(a[1][2], b[1][2], eased),
  );
  camera.updateProjectionMatrix();
  return null;
};

const Desert: React.FC<{frame: number; shot: number}> = ({frame, shot}) => {
  const revealT = clamp01((frame - CUTS[6]) / 58);
  const collapseT = clamp01((frame - CUTS[4]) / 75);
  const showCut = [0, 5, 6, 8, 9].includes(shot);
  const showFrame = shot === 5 || shot === 6;
  const showRoots = shot === 9;
  return (
    <>
      <color attach="background" args={['#e9b879']} />
      <fog attach="fog" args={['#e9b879', 24, 78]} />
      <ambientLight intensity={0.72} color="#ffe6c2" />
      <hemisphereLight args={['#f3d7b0', '#8d5638', 0.72]} />
      <directionalLight position={[-7, 13, 8]} intensity={2.0} color="#fff0d5" castShadow />
      <directionalLight position={[8, 5, -8]} intensity={0.55} color="#9ab0d2" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, -2]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#b9824e" roughness={1} />
      </mesh>
      {[
        [-17, 2.0, -12, 8, 3, 7], [15, 1.5, -17, 10, 2.8, 8],
        [-12, 1.1, 10, 9, 2.2, 7], [14, 1.4, 8, 10, 2.8, 7],
        [0, 0.7, -26, 18, 2, 8],
      ].map((d, i) => (
        <mesh key={'dune'+i} position={[d[0], d[1], d[2]]} scale={[d[3], d[4], d[5]]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color={i % 2 ? '#d19a62' : '#c58a55'} roughness={1} />
        </mesh>
      ))}
      {/* The long desert wall: earthen masonry with a repeating parapet and beacon towers. */}
      {Array.from({length: 12}, (_, i) => {
        const x = -10.5 + i * 1.9;
        const z = -5.4 + i * 0.82;
        return (
          <group key={'wall'+i} position={[x, 0, z]} rotation={[0, -0.38, 0]}>
            <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.0, 2.24, 1.15]} />
              <meshStandardMaterial color={i % 3 === 0 ? '#a9663e' : '#b67549'} roughness={0.96} />
            </mesh>
            <mesh position={[0, 2.32, 0]} castShadow>
              <boxGeometry args={[2.08, 0.2, 1.24]} />
              <meshStandardMaterial color="#d3a16c" roughness={0.9} />
            </mesh>
            {[-0.68, 0, 0.68].map((bx, j) => (
              <mesh key={'crenel'+j} position={[bx, 2.62, 0]} castShadow>
                <boxGeometry args={[0.42, 0.42, 1.1]} />
                <meshStandardMaterial color="#b8794e" roughness={1} />
              </mesh>
            ))}
            {i === 2 || i === 9 ? <Tower /> : null}
          </group>
        );
      })}
      {/* A near cross-section makes the hidden construction legible. */}
      {showCut ? (
        <group position={[0, 1.5, 2.7]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[6.5, 3.0, 0.42]} />
            <meshStandardMaterial color="#8d5739" roughness={1} />
          </mesh>
          {[
            {y:-1.12, c:'#8c6346', h:0.56},
            {y:-0.56, c:'#c18a56', h:0.56},
            {y:0.0, c:'#a96d43', h:0.56},
            {y:0.56, c:'#ca9561', h:0.56},
            {y:1.12, c:'#b87b4d', h:0.56},
          ].map((layer, i) => (
            <mesh key={'layer'+i} position={[0, layer.y, 0.24]} scale={[1, i > 2 ? revealT : 1, 1]}>
              <boxGeometry args={[6.36, layer.h, 0.12]} />
              <meshStandardMaterial color={layer.c} roughness={1} />
            </mesh>
          ))}
          {/* reed and willow bundles embedded between compacted earth courses */}
          {[ -0.58, 0.56 ].map((y, row) => (
            <group key={'bundle'+row} position={[0, y, 0.37]}>
              {Array.from({length: 17}, (_, i) => (
                <mesh key={i} position={[-2.85 + i * 0.35, ((i % 3) - 1) * 0.025, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.035, 0.035, 0.56, 6]} />
                  <meshStandardMaterial color={i % 2 ? '#8c5a31' : '#a77a43'} roughness={1} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ) : null}
      {/* Desert materials: loose gravel, reeds and red-willow branches. */}
      {shot === 2 || shot === 6 ? Array.from({length: 44}, (_, i) => (
        <mesh key={'stone'+i} position={[-8 + (i * 17 % 160) / 10, 0.04, -3 + (i * 13 % 110) / 10]} rotation={[0, i * 0.4, 0]}>
          <dodecahedronGeometry args={[0.12 + (i % 4) * 0.035, 0]} />
          <meshStandardMaterial color={i % 2 ? '#9a7658' : '#d2b28d'} roughness={1} />
        </mesh>
      )) : null}
      {shot === 2 || shot === 6 ? Array.from({length: 18}, (_, i) => (
        <group key={'reed'+i} position={[-8 + (i * 13 % 150) / 10, 0.15, -2 + (i * 19 % 120) / 10]}>
          <mesh position={[0, 0.55, 0]} rotation={[0, 0, ((i%4)-1.5)*0.08]}>
            <cylinderGeometry args={[0.035, 0.055, 1.1, 5]} />
            <meshStandardMaterial color="#a6a05c" roughness={1} />
          </mesh>
          <mesh position={[0.12, 0.35, 0]} rotation={[0, 0, -0.18]}>
            <cylinderGeometry args={[0.02, 0.04, 0.75, 5]} />
            <meshStandardMaterial color="#8e884d" roughness={1} />
          </mesh>
        </group>
      )) : null}
      {/* A temporary timber form supports the compacted-earth course. */}
      {showFrame ? (
        <group position={[0, 0, 1.6]}>
          {[-3.2, 3.2].map((x, i) => (
            <mesh key={'post'+i} position={[x, 1.8, 0]} castShadow>
              <boxGeometry args={[0.18, 3.6, 0.18]} />
              <meshStandardMaterial color="#76502e" roughness={1} />
            </mesh>
          ))}
          {[0.45, 2.9].map((y, i) => (
            <mesh key={'beam'+i} position={[0, y, 0]} castShadow>
              <boxGeometry args={[6.7, 0.18, 0.18]} />
              <meshStandardMaterial color="#8a6138" roughness={1} />
            </mesh>
          ))}
          {Array.from({length: 7}, (_, i) => (
            <mesh key={'brace'+i} position={[-2.7 + i*0.9, 1.62, -0.28]} rotation={[0, 0, Math.PI/2]}>
              <cylinderGeometry args={[0.035,0.035,2.4,6]} />
              <meshStandardMaterial color="#9b7448" />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* Loose earth falls during the failed first test. */}
      {shot === 4 ? Array.from({length: 30}, (_, i) => {
        const t = collapseT;
        return (
          <mesh key={'fall'+i} position={[-2.8 + (i*7%56)/10, 2.2 - t*(1.2 + (i%4)*0.25), 2.1 + (i%5)*0.18]}>
            <boxGeometry args={[0.16 + (i%3)*0.05, 0.12, 0.13]} />
            <meshStandardMaterial color={i%2 ? '#b87a4c' : '#d6a36e'} />
          </mesh>
        );
      }) : null}
      {/* Roots as a visual analogy, not a literal component of the wall. */}
      {showRoots ? (
        <group position={[0, 0.6, 2.6]}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.12,0.22,1.8,8]} />
            <meshStandardMaterial color="#76502f" />
          </mesh>
          {Array.from({length: 9}, (_, i) => (
            <mesh key={'root'+i} position={[-2.0 + i*0.5, -0.02 + (i%3)*0.12, 0.12]} rotation={[0,0,(i-4)*0.13]}>
              <cylinderGeometry args={[0.025,0.06,1.25 + (i%3)*0.25,6]} />
              <meshStandardMaterial color="#79512e" roughness={1} />
            </mesh>
          ))}
        </group>
      ) : null}
    </>
  );
};

const Tower: React.FC = () => (
  <group position={[0, 2.1, 0]}>
    <mesh position={[0, 0.7, 0]} castShadow>
      <boxGeometry args={[1.55, 3.2, 1.65]} />
      <meshStandardMaterial color="#a7653e" roughness={1} />
    </mesh>
    <mesh position={[0, 2.42, 0]} castShadow>
      <boxGeometry args={[1.85, 0.34, 1.95]} />
      <meshStandardMaterial color="#d09a66" />
    </mesh>
    <mesh position={[0, 2.9, 0]}>
      <coneGeometry args={[1.1, 0.85, 4]} />
      <meshStandardMaterial color="#75513c" roughness={1} />
    </mesh>
  </group>
);

const Worker2D: React.FC<{role: 'hero'|'rival'; pose: 'talk'|'work'|'smirk'}> = ({role, pose}) => {
  const hero = role === 'hero';
  const robe = hero ? '#315c70' : '#9d4f37';
  const skin = '#d99d72';
  return (
    <svg width="240" height="410" viewBox="0 0 240 410" aria-label={hero ? 'Builder' : 'Rival worker'}>
      <ellipse cx="120" cy="398" rx="72" ry="10" fill="#3d2c20" opacity="0.22" />
      <path d="M85 245 L72 365 L107 365 L125 280 L145 365 L178 365 L160 240 Z" fill={hero ? '#273b45' : '#5a3930'} />
      <path d="M65 180 Q120 150 175 182 L195 302 Q120 334 45 302 Z" fill={robe} stroke="#172a32" strokeWidth="5" />
      <path d="M70 202 Q33 215 28 270 L42 277 L88 235" fill={robe} stroke="#172a32" strokeWidth="8" strokeLinecap="round" />
      <path d={pose === 'work' ? 'M168 206 Q208 180 218 135' : 'M168 206 Q202 210 218 184'} fill="none" stroke={robe} strokeWidth="25" strokeLinecap="round" />
      <circle cx="220" cy={pose === 'work' ? 132 : 182} r="14" fill={skin} />
      <path d="M77 115 Q72 45 120 42 Q174 42 165 120 L157 160 L82 158 Z" fill="#2d2826" />
      <ellipse cx="120" cy="125" rx="48" ry="57" fill={skin} stroke="#623e2c" strokeWidth="4" />
      <path d="M74 108 Q100 75 164 104 Q161 72 131 65 Q84 63 74 108" fill="#302823" />
      <circle cx="103" cy="128" r="4.5" fill="#2d211d" /><circle cx="137" cy="128" r="4.5" fill="#2d211d" />
      {pose === 'smirk' ? <path d="M104 151 Q124 166 145 148" fill="none" stroke="#6d342b" strokeWidth="5" strokeLinecap="round" /> :
        <path d="M105 151 Q122 155 139 151" fill="none" stroke="#6d342b" strokeWidth="4" strokeLinecap="round" />}
      {hero ? <path d="M83 178 L120 218 L158 178" fill="none" stroke="#d7b77c" strokeWidth="7" /> : <path d="M85 188 L155 188" stroke="#e0bd82" strokeWidth="8" />}
    </svg>
  );
};

const Overlay: React.FC<{frame: number; shot: number; width: number; height: number}> = ({frame, shot, width, height}) => {
  const titleOpacity = interpolate(frame - CUTS[shot], [0, 14], [0, 1], {extrapolateLeft:'clamp', extrapolateRight:'clamp'});
  const showHero = shot === 5 || shot === 9;
  const showRival = shot === 3 || shot === 7;
  const textSize = width < 700 ? 25 : 40;
  return (
    <AbsoluteFill style={{pointerEvents:'none'}}>
      <div style={{position:'absolute', top:height*0.055, left:0, right:0, textAlign:'center', opacity:titleOpacity}}>
        <div style={{display:'inline-block', padding:'12px 25px', border:'2px solid rgba(255,229,195,.55)', borderRadius:40, background:'rgba(39,24,18,.45)', color:'#ffe6c4', letterSpacing:4, fontFamily:'Arial, sans-serif', fontSize:width<700?13:22, fontWeight:800}}>
          {LABELS[shot]}
        </div>
      </div>
      {showHero ? <div style={{position:'absolute', left:width*0.02, bottom:height*0.18, transform:'scale('+(width/1080)+')', transformOrigin:'bottom left'}}>
        <Worker2D role="hero" pose="work"/>
      </div> : null}
      {showRival ? <div style={{position:'absolute', right:width*0.015, bottom:height*0.18, transform:'scale('+(width/1080)+')', transformOrigin:'bottom right'}}>
        <Worker2D role="rival" pose="smirk"/>
      </div> : null}
      {shot === 3 || shot === 7 ? <div style={{position:'absolute', right:width*0.05, bottom:height*0.48, background:'#fff0d7', color:'#583522', borderRadius:18, padding:'12px 18px', fontSize:width<700?18:30, fontWeight:900, boxShadow:'0 8px 20px rgba(0,0,0,.25)'}}>
        {shot === 3 ? 'BRANCHES?!' : 'BUSHES INSIDE?!'}
      </div> : null}
      <div style={{position:'absolute', left:'5%', right:'5%', bottom:'5.2%', display:'flex', justifyContent:'center'}}>
        <div style={{maxWidth:'100%', padding:'18px 24px', borderRadius:18, background:'rgba(27,20,16,.78)', border:'1px solid rgba(255,221,176,.42)', color:'#fff6e9', textAlign:'center', fontFamily:'Arial, sans-serif', fontSize:textSize, fontWeight:800, lineHeight:1.24, textShadow:'0 2px 8px rgba(0,0,0,.7)'}}>
          {CAPTIONS[shot]}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const GreatWall: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shot = shotAt(frame);
  return (
    <AbsoluteFill style={{backgroundColor:'#e9b879'}}>
      <Audio src={staticFile('great-wall/voice.mp3')} volume={1} />
      <Audio src={staticFile('great-wall/music.mp3')} volume={0.2} />
      <ThreeCanvas width={width} height={height} shadows="percentage" gl={{antialias:true}} camera={{fov:40, near:0.1, far:200}}>
        <CameraRig frame={frame}/>
        <Desert frame={frame} shot={shot}/>
      </ThreeCanvas>
      <Overlay frame={frame} shot={shot} width={width} height={height}/>
    </AbsoluteFill>
  );
};
