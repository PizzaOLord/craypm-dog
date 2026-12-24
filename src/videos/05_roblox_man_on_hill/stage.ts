// 05 roblox test staging: mom + kid walk in from the left (street side of the sidewalk), dad from the right (shop side);
// they spot each other, wave, pass, the kid looks back and waves again. Roblox characters live in ROBLOX(f) (engine/chars/roblox).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {RobloxP} from '../../engine/chars/roblox';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const K: CarP[] = [{p: [12.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [-13.5, 0, 9.45], ry: Math.PI, col: '#a8443a'}, {p: [-3, 0, 16.95], ry: 0, col: '#d8b45a'}];
  return {people: [], carts: [], extra: [], cars: K, meters: [], things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
// ---- walking: piecewise speed (m/s) -> distance; steps = distance / step length
const sm = (a: number, b: number, t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const dist = (t: number, v1: number, v2: number) => {   // fast until 3 s, slower while greeting 3..7 s, fast again
  let d = 0; const dt = 1 / 60; for (let s = 0; s < t; s += dt) { const k = sm(2.6, 3.4, s) - sm(6.6, 7.4, s); d += (v1 * (1 - k) + v2 * k) * dt; } return d; };
const Z_MOM = 6.95, Z_KID = 7.85, Z_DAD = 5.6;
// metres per step: must equal the foot travel the Roblox IK walk uses (v3), otherwise the planted feet skate
const STEP = {mom: 0.5, kid: 0.5, dad: 0.56};
export const LEFT0 = -5.6, RIGHT0 = 6.2;
export function ROBLOX(f: number): RobloxP[] {
  const t = f / 30;
  // Goggles stands on the sidewalk looking up the street toward the hill (+x)
  return [{who: 'goggles', p: [0, 0, 7.85], ry: Math.PI / 2, expr: t > 8 ? 'scared' : 'worried', look: 0.5 * (1 - sm(7.2, 8.2, t))}];
}
export const GAP = (_f: number) => 0;
