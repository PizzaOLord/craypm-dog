// The Man on the Hill: suburb street + the rule sign, the hill at the end of the street, and the man.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import {Suburb, RCar} from '../../engine/kits/suburb/suburb';
import {Roblox} from '../../engine/chars/roblox';
import {ROBLOX, type Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const Box: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string}> = ({p, s, c}) => (
  <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.85} /></mesh>
);

const Sign: React.FC = () => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 384;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = '#1c1c1c'; g.lineWidth = 18; g.strokeRect(14, 14, 484, 356);
    g.fillStyle = '#1c1c1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 110px sans-serif';
    g.fillText('NEVER', 256, 100); g.fillText('WAVE', 256, 200); g.fillText('BACK', 256, 300);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (<group position={[7, 0, 9]}>
    <Box p={[0.08, 0.7, 0]} s={[0.14, 1.4, 0.14]} c="#6b4a2f" />
    <mesh position={[0, 1.95, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.7, 1.28]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
  </group>);
};

const Hill: React.FC = () => (<group position={[62, 0, 12.5]}>
  {[0, 1, 2, 3, 4, 5, 6].map((i) => <Box key={i} p={[i * 0.6, i * 2 + 1, 0]} s={[30 - i * 3.8, 2, 34 - i * 4.4]} c={i % 2 ? '#5d9a48' : '#68a851'} />)}
</group>);

/** tall dark blocky figure, faces down the street (-x), one arm waving slowly */
const Man: React.FC = () => {
  const t = useCurrentFrame() / 30, swing = Math.sin(t * 2.6) * 0.45;
  const c = '#14161c';
  return (<group position={[60, 14, 12.5]}>
    <Box p={[0, 1.2, -0.45]} s={[0.7, 2.4, 0.7]} c={c} /><Box p={[0, 1.2, 0.45]} s={[0.7, 2.4, 0.7]} c={c} />
    <Box p={[0, 3.6, 0]} s={[0.9, 2.4, 1.8]} c={c} />
    <Box p={[0, 5.5, 0]} s={[1.2, 1.3, 1.3]} c={c} />
    <Box p={[0, 3.6, -1.2]} s={[0.55, 2.3, 0.55]} c={c} />
    <group position={[0, 4.5, 1.15]} rotation={[swing, 0, 0]}><Box p={[0, 1.15, 0]} s={[0.55, 2.3, 0.55]} c={c} /></group>
  </group>);
};

export const SetBefore: React.FC<P> = () => (<>
  <Suburb />
  <RCar p={[-14.5, 0, 9.45]} ry={Math.PI} col="#2f6fc0" /><RCar p={[-2, 0, 15.55]} ry={0} col="#f1f1ee" />
  <Sign /><Hill /><Man />
</>);
export const SetAfter: React.FC<P> = ({f}) => (<>{ROBLOX(f).map((c) => <Roblox key={c.who} c={c} />)}</>);
