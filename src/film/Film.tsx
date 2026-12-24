import '@fontsource/archivo-black';
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Suburb, RCar, SkyDome} from '../engine/kits/suburb/suburb';
import {Roblox} from '../engine/chars/roblox';
import {Hill, Man, Sign, Gate, Dam, Water, Room, ROOM, type V} from './world';
import {SHOTS, type Scene} from './shots';
import timing from './timing.json';

const lerp = (a: V, b: V, u: number): V => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const MOODS = {day: {bg: '#bfe0fb', sun: '#fff3df', s: 2.6, sky: '#dcecff', a: 1.3}, dusk: {bg: '#3b3f66', sun: '#ffb27a', s: 1.7, sky: '#8e97c9', a: 1.0}, dawn: {bg: '#ffd9b0', sun: '#ffd29a', s: 2.4, sky: '#ffe9d6', a: 1.2}};

const Rig: React.FC<{pos: V; look: V; fov: number}> = ({pos, look, fov}) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  cam.position.set(...pos); cam.fov = fov; cam.near = 0.1; cam.far = 900; cam.lookAt(...look); cam.updateProjectionMatrix();
  return null;
};

const Lights: React.FC<{mood: keyof typeof MOODS; at: V}> = ({mood, at}) => {
  const m = MOODS[mood], target = React.useMemo(() => new THREE.Object3D(), []);
  target.position.set(...at);
  return (<>
    <color attach="background" args={[m.bg]} />
    <hemisphereLight args={[m.sky, '#7a6a55', m.a]} />
    <primitive object={target} />
    <directionalLight target={target} position={[at[0] - 8, at[1] + 14, at[2] + 10]} color={m.sun} intensity={m.s} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006}
      shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
  </>);
};

export const Film: React.FC = () => {
  const f = useCurrentFrame(), now = f / 30;
  let i = 0; while (i + 1 < SHOTS.length && timing.shots[i + 1] <= now) i++;
  const start = i === 0 ? 0 : timing.shots[i], end = i + 1 < SHOTS.length ? timing.shots[i + 1] : timing.frames / 30;
  const t = now - start, u = Math.min(1, t / Math.max(0.3, end - start));
  const s: Scene = SHOTS[i].draw(t, u);
  const k = (s.shake ?? 0) * 0.07;
  const pos = lerp(s.cam, s.cam2 ?? s.cam, u), look = lerp(s.look, s.look2 ?? s.look, u);
  pos[0] += Math.sin(now * 47) * k; pos[1] += Math.sin(now * 61) * k;
  const indoor = look[2] > ROOM - 20, room = s.room ?? {};
  const words = timing.words as [string, number, number][];
  let w = -1; while (w + 1 < words.length && words[w + 1][1] <= now) w++;
  const cap = w >= 0 && now < words[w][2] + 0.35 ? words[w][0].replace(/["“”]/g, '') : '';
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{filter: s.blur ? `blur(${s.blur}px)` : undefined}}>
        <ThreeCanvas width={720} height={1280} shadows camera={{fov: 45, position: [0, 2, 10]}}>
          <Rig pos={pos} look={look} fov={s.fov ?? 45} />
          <Lights mood={s.mood ?? 'day'} at={[look[0], 0, look[2]]} />
          {indoor ? <Room sofa={room.sofa ?? -1} curtain={room.curtain ?? 0} beds={!!room.beds} mittens={!!room.mittens} /> : (<>
            <SkyDome night={false} />
            <Suburb />
            <RCar p={[-14.5, 0, 9.45]} ry={Math.PI} col="#2f6fc0" /><RCar p={[-2, 0, 15.55]} ry={0} col="#f1f1ee" />
            <Hill /><Sign />
            {s.gate ? <Gate /> : null}
            <Dam burst={s.burst ?? 0} t={now} />
            {s.water !== undefined ? <Water y={s.water} /> : null}
          </>)}
          {s.man ? <Man {...s.man} /> : null}
          {(s.actors ?? []).map((c) => <Roblox key={c.who} c={{...c, t: now}} />)}
        </ThreeCanvas>
      </AbsoluteFill>
      {s.mood === 'dusk' && !indoor ? <AbsoluteFill style={{background: 'rgba(30,30,90,0.18)'}} /> : null}
      {s.fog ? <AbsoluteFill style={{background: '#eef3f8', opacity: Math.max(0, Math.min(0.92, s.fog))}} /> : null}
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 300}}>
        <div style={{fontFamily: 'Archivo Black, sans-serif', fontSize: 76, color: /^(wave|run|pointing|empty|crack|step)/i.test(cap) ? '#ffd23f' : '#fff',
          WebkitTextStroke: '12px #111', paintOrder: 'stroke fill', textAlign: 'center'}}>{cap}</div>
      </AbsoluteFill>
    </AbsoluteFill>);
};
