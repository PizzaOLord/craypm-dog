// One entry per shot. `at` is the first words of the line it belongs to (timing comes from the real narration).
import type {RobloxP, RWho, RExpr} from '../engine/chars/roblox';
import type {ManP, V} from './world';
import {HILL_X, HILL_Y, ROOM} from './world';
export type Scene = {cam: V; look: V; fov?: number; cam2?: V; look2?: V; actors?: RobloxP[]; man?: ManP; room?: {sofa?: number; curtain?: number; beds?: boolean; mittens?: boolean};
  burst?: number; water?: number; mood?: 'day' | 'dusk' | 'dawn'; blur?: number; fog?: number; shake?: number; gate?: boolean};
export type Shot = {at: string; draw: (t: number, u: number) => Scene};

const PI = Math.PI, E = PI / 2, W = -PI / 2;
const mix = (a: number, b: number, u: number) => a + (b - a) * Math.min(1, Math.max(0, u));
const talk = (t: number) => Math.abs(Math.sin(t * 13)) * 0.8;
const A = (who: RWho, p: V, ry: number, expr: RExpr = 'neutral', o: Partial<RobloxP> = {}): RobloxP => ({who, p, ry, expr, ...o});
const ON_HILL: ManP['p'] = [HILL_X - 6, HILL_Y, 12.5];
const HERO: V = [0, 0, 7];
const R = (x: number, z: number): V => [x, 0, ROOM + z];
const runner = (who: RWho, t: number, x0: number, z: number, expr: RExpr = 'scared'): RobloxP => A(who, [x0 + t * 4, 0, z], E, expr, {walk: (t * 4) / 0.9, run: 1, stepLen: 0.9});
const family = (t: number, expr: RExpr): RobloxP[] => [A('mom', R(-1.6, 0), 0, expr), A('dad', R(1.7, -0.2), 0, expr), A('leo', R(-0.4, 0.8), 0, expr), A('goggles', R(0.7, 0.9), 0, expr)];
const hillCrowd = (ry: number, expr: RExpr): RobloxP[] => ([['goggles', 0, 0], ['leo', 0, 1.3], ['mom', 1.2, -1.4], ['dad', 1.2, 2.6], ['maya', 0.4, -2.9], ['sam', 0.6, 4.2]] as [RWho, number, number][])
  .map(([who, x, z]) => A(who, [HILL_X - 11 + x, HILL_Y, 10.5 + z], ry, expr));
const toast = (t: number, expr: RExpr, speak = false): RobloxP[] => [A('mrsgreen', [HILL_X - 9, HILL_Y, 11], W, expr, {talk: speak ? talk(t) : 0, wave: 0}), A('ollie', [HILL_X - 9, HILL_Y, 14], W, 'smile', {nod: Math.sin(t * 5) * 0.08})];
const wide = (u: number): Scene => ({cam: [-9, 2.6, 9.5], look: [40, 9, 12.5], cam2: [-6, 2.4, 9.3], fov: 42, man: {p: ON_HILL, arm: 'wave', t: u * 4, sc: 1.6}});

export const SHOTS: Shot[] = [
  {at: 'In this town', draw: (t) => ({cam: [2.2, 2.1, 9], look: [14, 3, 8], cam2: [3.4, 2.1, 8.6], fov: 46, man: {p: ON_HILL, arm: 'wave', t, sc: 2.2}})},
  {at: 'Because if you wave', draw: (t) => ({cam: [62, 24, 12.5], look: [HILL_X, 30, 12.5], cam2: [76, 27, 12.5], fov: 34, man: {p: ON_HILL, arm: 'wave', t, sc: 1.6}})},
  {at: 'And that night', draw: () => ({cam: [0, 2.4, ROOM + 6.5], look: [0, 1, ROOM - 1], cam2: [0, 2, ROOM + 4.5], room: {beds: true, curtain: 0}, mood: 'dusk'})},
  {at: 'Last week', draw: (t) => ({cam: [5, 1.8, 11], look: [0, 1.3, 7], cam2: [4, 1.6, 10], actors: [A('mrsgreen', [0, 0, 6.6], 0.7, 'smile', {wave: 1, waveT: t}), A('sam', [1.3, 0, 7.2], 0.7, 'laugh', {wave: 1, waveT: t + 0.5})]})},
  {at: 'In the morning', draw: () => ({cam: [2.5, 2.6, ROOM + 4.5], look: [-0.4, 0.6, ROOM], cam2: [-1.5, 2.6, ROOM + 4.5], room: {beds: true}})},
  {at: 'So we have rules', draw: (_t, u) => ({cam: [-1.2, 2, ROOM + 4.5], look: [-2.4, 1.8, ROOM - 3], actors: [A('mom', R(-1.1, -1.8), PI, 'worried')], room: {curtain: mix(0, 1, u * 2)}})},
  {at: 'Eyes on your shoes', draw: () => ({cam: [1, 1.3, 11], look: [0, 1, 7], cam2: [0.6, 1.1, 10], actors: [A('maya', [-1, 0, 7], 0, 'worried', {nod: 0.6}), A('sam', [0.2, 0, 7.3], 0, 'worried', {nod: 0.6}), A('nina', [1.3, 0, 6.8], 0, 'worried', {nod: 0.6})]})},
  {at: 'Babies wear mittens', draw: () => ({cam: [0.8, 2.2, ROOM + 4], look: [0, 1.1, ROOM + 1], cam2: [0.2, 1.6, ROOM + 2.8], room: {mittens: true, curtain: 1}})},
  {at: 'And me', draw: () => ({cam: [2.6, 1.6, 7.6], look: [0, 1.35, 7], cam2: [2, 1.55, 7.3], actors: [A('goggles', HERO, E, 'smile')]})},
  {at: 'Without my glasses', draw: (t) => ({cam: [-6, 2, 9], look: [60, 14, 12.5], fov: 40, blur: 9, man: {p: ON_HILL, arm: 'wave', t, sc: 1.6}})},
  {at: 'Kids call me', draw: () => ({cam: [0.5, 1.7, 13], look: [0, 1.1, 7], cam2: [0.3, 1.6, 11.5], actors: [A('goggles', HERO, 0, 'sad'), A('sam', [-1.5, 0, 7.4], 0.8, 'laugh'), A('maya', [1.5, 0, 7.4], -0.8, 'grin')]})},
  {at: 'Grandpa says', draw: (t) => ({cam: [0, 1.8, 12], look: [0, 1.3, 7], cam2: [-0.2, 1.7, 10.5], actors: [A('ollie', [-0.9, 0, 7], 0.6, 'smile', {talk: talk(t)}), A('goggles', [0.9, 0, 7.2], -0.6, 'neutral')]})},
  {at: 'Then one evening', draw: (t) => ({cam: [-5, 2, 8.6], look: [20, 5, 11], cam2: [-3.6, 1.8, 8], mood: 'dusk', actors: [A('leo', [0, 0, 7.4], E, 'wow')], man: {p: ON_HILL, arm: 'wave', t, sc: 2}})},
  {at: 'and Leo is very', draw: (t, u) => ({cam: [2.8, 1.3, 8.2], look: [0, 1.2, 7.4], cam2: [2.1, 1.3, 7.9], mood: 'dusk', actors: [A('leo', [0, 0, 7.4], E, 'grin', {wave: mix(0, 1, u * 3), waveT: t})]})},
  {at: 'The man stopped', draw: (t, u) => ({cam: [70, 22, 12.5], look: [HILL_X - 8, 27, 12.5], cam2: [64, 20, 12.5], fov: 36, mood: 'dusk', man: {p: [ON_HILL[0] - Math.max(0, u - 0.5) * 16, HILL_Y - Math.max(0, u - 0.5) * 8, 12.5], arm: u < 0.5 ? 'still' : 'wave', t, walk: u > 0.5 ? t * 2 : 0, sc: 1.6}})},
  {at: 'Mom locked', draw: (_t, u) => ({cam: [0.6, 2, ROOM + 4], look: [2, 1.3, ROOM - 2.6], mood: 'dusk', actors: [A('mom', R(mix(0.4, 2, u * 2), -1.9), PI - 0.3, 'scared')], room: {sofa: -1, curtain: 1}})},
  {at: 'Dad pushed', draw: (t, u) => ({cam: [-0.5, 2.6, ROOM + 5], look: [1, 0.8, ROOM - 2], mood: 'dusk', actors: [A('dad', R(mix(-3.9, 1.1, u * 1.2), -2.1), E, 'angry', {walk: u * 8, stepLen: 0.56})], room: {sofa: Math.min(1, u * 1.2), curtain: 1}})},
  {at: 'Step. Step', draw: (t, u) => ({cam: [-4, 1.2, 9], look: [20, 4, 11], mood: 'dusk', shake: 1, man: {p: [mix(30, 14, u), 0, 11], arm: 'wave', t, walk: t * 1.6, sc: 1.2}})},
  {at: 'Everyone squeezed', draw: () => ({cam: [0, 1.8, ROOM + 6], look: [0, 1.1, ROOM], cam2: [0, 1.6, ROOM + 4.8], mood: 'dusk', actors: family(0, 'sleep'), room: {sofa: 1, curtain: 1}})},
  {at: 'But my glasses', draw: (_t, u) => ({cam: [0.7, 1.45, ROOM + 3.2], look: [0.7, 1.35, ROOM + 0.9], mood: 'dusk', fog: 1 - Math.max(0, u - 0.4) * 2.5, actors: [A('goggles', R(0.7, 0.9), 0, u > 0.7 ? 'wow' : 'worried')], room: {sofa: 1, curtain: 1}})},
  {at: 'He was at our gate', draw: (t) => ({cam: [-3, 1.6, 9], look: [5, 3.2, 7.4], cam2: [-2, 1.5, 8.6], fov: 52, mood: 'dusk', gate: true, man: {p: [5, 0, 7], arm: 'wave', t, sc: 0.85}})},
  {at: 'But his hand', draw: () => ({cam: [-1, 4, 10.5], look: [4.4, 5, 8.2], cam2: [1, 4.6, 9.8], mood: 'dusk', gate: true, man: {p: [5, 0, 7], arm: 'still', t: 0, sc: 0.85}})},
  {at: 'One finger', draw: () => ({cam: [1.6, 3.6, 12], look: [3.2, 3.8, 8], cam2: [2.4, 3.8, 10.8], mood: 'dusk', gate: true, man: {p: [5, 0, 7], arm: 'point', t: 0, sc: 0.85}})},
  {at: 'He was pointing', draw: () => ({cam: [2, 3, 17], look: [2, 3.2, 7], cam2: [0, 3, 17], mood: 'dusk', gate: true, actors: [A('goggles', HERO, E, 'wow')], man: {p: [5, 0, 7], arm: 'point', t: 0, sc: 0.85}})},
  {at: 'Behind us', draw: (_t, u) => ({cam: [-3.5, 1.7, 8.4], look: [0, 1.4, 7], mood: 'dusk', actors: [A('goggles', HERO, mix(E, W, u * 1.6), 'scared')]})},
  {at: 'The old dam', draw: (t) => ({cam: [-22, 8, 12.5], look: [-75, 12, 12.5], cam2: [-48, 9, 12.5], fov: 44, mood: 'dusk', burst: 0, shake: 0.3})},
  {at: 'RUN', draw: (t) => ({cam: [0.7, 1.5, ROOM + 4.2], look: [0.7, 1.35, ROOM + 0.9], mood: 'dusk', shake: 0.5, actors: [A('goggles', R(0.7, 0.9), 0, 'scared', {talk: talk(t)})], room: {sofa: 1, curtain: 1}})},
  {at: 'Nobody moved', draw: () => ({cam: [0, 1.8, ROOM + 6], look: [0, 1.1, ROOM], cam2: [0, 1.8, ROOM + 6.6], mood: 'dusk', actors: family(0, 'sleep'), room: {sofa: 1, curtain: 1}})},
  {at: 'So I did', draw: (_t, u) => ({cam: [0, 1.6, ROOM + 4.5], look: [2.2, 1.2, ROOM - 2], mood: 'dusk', actors: [A('goggles', R(mix(0.4, 2.6, u), mix(0.5, -1.8, u)), PI - 0.6, 'angry', {walk: u * 6, stepLen: 0.5})], room: {sofa: 0.4, curtain: 1}})},
  {at: 'I ran outside', draw: (t, u) => ({cam: [9, 1.4, 9.5], look: [0, 1.6, 7], cam2: [11, 1.8, 9.8], mood: 'dusk', actors: [A('goggles', [mix(-4, 1, u * 2), 0, 7], E, 'angry', {walk: u < 0.5 ? t * 5 : 0, run: u < 0.5 ? 1 : 0, arms: u > 0.45 ? {flex: 2.8 + Math.sin(t * 9) * 0.3, abd: 0.35, elbow: 0.2, k: 1} : undefined})]})},
  {at: 'Mom screamed', draw: (t) => ({cam: [t * 4 + 11, 2, 11], look: [t * 4, 1.3, 7], mood: 'dusk', actors: [runner('goggles', t, 2, 7, 'angry'), runner('mom', t, -1, 6.6), runner('dad', t, -3.2, 7.6)]})},
  {at: 'Then the whole street', draw: (t) => ({cam: [t * 4 + 16, 6, 16], look: [t * 4 + 2, 1.5, 8], mood: 'dusk', actors: [runner('goggles', t, 6, 8, 'angry'), runner('mom', t, 3, 6.8), runner('dad', t, 2, 9), runner('leo', t, 4, 10), runner('maya', t, 0, 7.4), runner('sam', t, -1, 9.6), runner('nina', t, -3, 6.4), runner('ollie', t, -4, 8.4)]})},
  {at: 'CRACK', draw: (t, u) => ({cam: [-30, 9, 16], look: [-75, 9, 12.5], cam2: [-22, 12, 18], fov: 50, mood: 'dusk', burst: u < 0.25 ? 0 : u, water: u < 0.25 ? undefined : mix(0, 5, u), shake: 1.4})},
  {at: 'When the sun', draw: () => ({cam: [HILL_X - 14, HILL_Y + 7, 26], look: [20, 0, 12.5], cam2: [HILL_X - 14, HILL_Y + 9, 22], fov: 52, mood: 'dawn', water: 4.5, burst: 1})},
  {at: 'And there were', draw: (t) => ({cam: [HILL_X - 17, HILL_Y + 2.4, 12.5], look: [HILL_X - 9, HILL_Y + 1.2, 12.5], cam2: [HILL_X - 15, HILL_Y + 2, 12.5], mood: 'dawn', water: 4.5, actors: toast(t, 'smile')})},
  {at: 'We tried', draw: (t) => ({cam: [HILL_X - 13, HILL_Y + 1.8, 11], look: [HILL_X - 9, HILL_Y + 1.3, 11], mood: 'dawn', water: 4.5, actors: toast(t, 'neutral', true)})},
  {at: 'You all shut', draw: (t) => ({cam: [HILL_X - 16, HILL_Y + 2.2, 13], look: [HILL_X - 9, HILL_Y + 1.2, 12.5], mood: 'dawn', water: 4.5, actors: toast(t, 'grin', true)})},
  {at: 'Now in this town', draw: (t) => ({cam: [HILL_X - 24, HILL_Y + 4, 12.5], look: [HILL_X - 6, HILL_Y + 3, 12.5], cam2: [HILL_X - 21, HILL_Y + 3.4, 12.5], mood: 'dawn', water: 4.5, actors: hillCrowd(E, 'smile'), man: {p: ON_HILL, arm: 'wave', t, sc: 1.1}})},
  {at: 'we look where', draw: (_t, u) => ({cam: [HILL_X - 24, HILL_Y + 3.4, 12.5], look: [HILL_X - 6, HILL_Y + 3, 12.5], cam2: [HILL_X - 19, HILL_Y + 2.6, 12.5], mood: 'dawn', water: 4.5, actors: hillCrowd(u > 0.35 ? W : E, u > 0.35 ? 'wow' : 'smile'), man: {p: ON_HILL, arm: 'point', t: 0, sc: 1.1}})},
];
