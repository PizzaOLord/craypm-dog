// Hill, the man, sign, dam, water and the indoor room. The man is one component so he always looks the same.
import React, {useMemo} from 'react';
import * as THREE from 'three';
export type V = [number, number, number];
export const Box: React.FC<{p: V; s: V; c: string; r?: V; o?: number}> = ({p, s, c, r, o}) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.85} transparent={o !== undefined} opacity={o ?? 1} /></mesh>);

export const HILL_X = 100, HILL_Y = 24;
export const Hill = () => (<group position={[HILL_X, 0, 12.5]}>
  {[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} p={[0, i * 4 + 2, 0]} s={[52 - i * 7, 4, 56 - i * 7]} c={i % 2 ? '#5d9a48' : '#6bab52'} />)}
</group>);

export type ManP = {p: V; arm: 'wave' | 'point' | 'still'; t: number; walk?: number; sc?: number};
export const Man: React.FC<ManP> = ({p, arm, t, walk = 0, sc = 1}) => {
  const c = '#14161c', step = Math.sin(walk * Math.PI);
  const rot: V = arm === 'point' ? [0, 0, Math.PI / 2] : arm === 'wave' ? [Math.sin(t * 3) * 0.5 + 0.15, 0, 0] : [Math.PI - 0.12, 0, 0];
  return (<group position={p} scale={sc}>
    {[-1, 1].map((s) => <group key={s} position={[0, 2.4, s * 0.45]} rotation={[0, 0, s * step * 0.45]}><Box p={[0, -1.2, 0]} s={[0.7, 2.4, 0.7]} c={c} /></group>)}
    <Box p={[0, 3.6, 0]} s={[0.9, 2.4, 1.8]} c={c} />
    <Box p={[0, 5.5, 0]} s={[1.2, 1.3, 1.3]} c={c} />
    <Box p={[-0.62, 5.6, -0.28]} s={[0.05, 0.14, 0.22]} c="#f4f1d8" /><Box p={[-0.62, 5.6, 0.28]} s={[0.05, 0.14, 0.22]} c="#f4f1d8" />
    <Box p={[0, 3.6, -1.2]} s={[0.55, 2.3, 0.55]} c={c} />
    <group position={[0, 4.5, 1.2]} rotation={rot}>
      <Box p={[0, 1.1, 0]} s={[0.55, 2.2, 0.55]} c={c} />
      <Box p={[0, 2.35, 0]} s={[0.6, 0.4, 0.6]} c="#3a3f4d" />
      {arm === 'point' ? <Box p={[0, 2.85, 0]} s={[0.17, 0.65, 0.17]} c="#8d93a5" />
        : [-0.2, 0, 0.2].map((z) => <Box key={z} p={[0, 2.75, z]} s={[0.15, 0.45, 0.13]} c="#8d93a5" />)}
    </group>
  </group>);
};

export const Sign = () => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 384;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#1c1c1c'; g.lineWidth = 18; g.strokeRect(14, 14, 484, 356);
    g.fillStyle = '#1c1c1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 108px sans-serif';
    ['NEVER', 'WAVE', 'BACK'].forEach((w, i) => g.fillText(w, 256, 95 + i * 100));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return (<group position={[7, 0, 7.6]}>
    <Box p={[0.08, 0.7, 0]} s={[0.14, 1.4, 0.14]} c="#6b4a2f" />
    <mesh position={[0, 1.95, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.7, 1.28]} /><meshStandardMaterial map={tex} /></mesh>
  </group>);
};

export const Gate = () => (<group position={[3.5, 0, 7]}>
  {[-1.3, -0.65, 0, 0.65, 1.3].map((z) => <Box key={z} p={[0, 0.5, z]} s={[0.1, 1, 0.14]} c="#e9e4d8" />)}
  <Box p={[0, 0.75, 0]} s={[0.08, 0.12, 2.8]} c="#e9e4d8" />
</group>);

const CRACK: [number, number, number][] = [[0, 19, 0.5], [0.9, 16, -0.6], [-0.3, 13, 0.55], [0.8, 10, -0.45], [-0.2, 7, 0.4], [0.5, 4, -0.3]];
export const Dam: React.FC<{burst: number; t: number}> = ({burst, t}) => (<group position={[-75, 0, 12.5]}>
  <Box p={[-1, 11, -22]} s={[5, 22, 34]} c="#9a9c9f" /><Box p={[-1, 11, 22]} s={[5, 22, 34]} c="#9a9c9f" />
  {burst < 0.3 ? <Box p={[-1, 11, 0]} s={[5, 22, 10]} c="#9a9c9f" /> : null}
  {burst < 0.3 ? CRACK.map(([z, y, r], i) => <Box key={i} p={[1.6, y, z]} s={[0.2, 4, 0.7]} r={[r, 0, 0]} c="#16181c" />) : null}
  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const k = (t * 1.6 + i / 9) % 1, w = burst > 0.3 ? 5 : 0.7;
    return <Box key={i} p={[2 + k * (6 + burst * 25), 13 - k * k * 12, (i - 4) * w * 0.25]} s={[w, w, w]} c="#bfe6ff" />; })}
</group>);

export const Water: React.FC<{y: number}> = ({y}) => <Box p={[-10, y - 1, 12.5]} s={[320, 2, 220]} c="#3f8fd0" o={0.88} />;

/** indoor room, built far from the street at z = ROOM */
export const ROOM = 300;
export const Room: React.FC<{sofa: number; curtain: number; beds: boolean; mittens: boolean}> = ({sofa, curtain, beds, mittens}) => (<group position={[0, 0, ROOM]}>
  <Box p={[0, -0.1, 1]} s={[12, 0.2, 10]} c="#b98a5a" />
  <Box p={[0, 2.5, -3]} s={[12, 5, 0.2]} c="#e8d6b8" />
  <Box p={[-6, 2.5, 1]} s={[0.2, 5, 8]} c="#dcc8a8" /><Box p={[6, 2.5, 1]} s={[0.2, 5, 8]} c="#dcc8a8" />
  <Box p={[-2.6, 2.3, -2.85]} s={[2.2, 1.8, 0.1]} c="#24345c" />
  <Box p={[-3.2 - (1 - curtain) * 0.9, 2.3, -2.7]} s={[1.2, 2.1, 0.12]} c="#a8323e" /><Box p={[-2 + (1 - curtain) * 0.9, 2.3, -2.7]} s={[1.2, 2.1, 0.12]} c="#a8323e" />
  <Box p={[2.6, 1.3, -2.85]} s={[1.5, 2.6, 0.12]} c="#7a4a2a" /><Box p={[3.1, 1.3, -2.74]} s={[0.12, 0.12, 0.1]} c="#e7c35a" />
  {sofa >= 0 ? <group position={[-2.5 + sofa * 5.1, 0, -2.1]}><Box p={[0, 0.35, 0]} s={[2.4, 0.7, 0.9]} c="#3f7a6a" /><Box p={[0, 0.95, -0.35]} s={[2.4, 0.7, 0.25]} c="#356a5c" /></group> : null}
  {beds ? [-2, 1.2].map((x) => <group key={x} position={[x, 0, 0]}><Box p={[0, 0.35, 0]} s={[1.5, 0.5, 2.6]} c="#7a4a2a" /><Box p={[0, 0.66, 0.1]} s={[1.4, 0.16, 2.3]} c="#f2f0ea" />
    <Box p={[0, 0.82, -0.85]} s={[0.9, 0.18, 0.5]} c="#ffffff" /><Box p={[0.25, 0.77, 0.6]} s={[1, 0.1, 1.2]} r={[0, 0.35, 0]} c="#5b7fc4" /></group>) : null}
  {mittens ? <group><Box p={[0, 0.5, 1]} s={[1.6, 1, 1]} c="#8a5a36" />{[-0.3, 0.3].map((x) => <group key={x}><Box p={[x, 1.2, 1]} s={[0.32, 0.4, 0.2]} c="#e0453c" /><Box p={[x + Math.sign(x) * 0.2, 1.15, 1]} s={[0.14, 0.2, 0.16]} c="#e0453c" /><Box p={[x, 0.99, 1]} s={[0.34, 0.1, 0.22]} c="#ffffff" /></group>)}</group> : null}
</group>);
