// First 10 s of "The Man on the Hill". Word timings are estimates until the real voice is added.
export const FPS = 30;
export const OLD_TOTAL = 300;
const lines: [number, number, string][] = [
  [0.0, 3.2, 'In this town, never wave back at the man on the hill.'],
  [3.4, 6.4, 'Because if you wave, he comes down.'],
  [6.7, 9.7, 'And that night, your house goes empty.'],
];
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
for (const [a, b, text] of lines) {
  const w = text.split(' '), step = (b - a) / w.length, first = WORDS.length;
  w.forEach((x, i) => WORDS.push([x, a + i * step, a + (i + 1) * step]));
  for (let i = 0; i < w.length; i += 2) CAPS.push([first + i, first + Math.min(i + 1, w.length - 1)]);
}
export const SHOT_START: Record<string, number> = {sign: 0, hill: 99, kid: 198};
export const SHOT_REAL: Record<string, number> = {sign: 0, hill: 3.3, kid: 6.6};
export const WORDS_REAL = WORDS;
export const END_REAL = 10.0;
export const VOICE_END = 10.0;
export const WARP: [number, number][] = [[0, 0], [10, 10]];
export const warp = (t: number) => t;
