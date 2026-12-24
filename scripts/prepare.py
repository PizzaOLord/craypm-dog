#!/usr/bin/env python3
"""Get the narration, apply the kid-voice trick, time every word, then write timing.json and build/mix.wav."""
import difflib, json, math, os, re, subprocess, urllib.request
import numpy as np

SR, PITCH, SPEED = 44100, 1.36, 1.25
os.makedirs('build', exist_ok=True)
src = json.load(open('audio/source.json'))
script = open('script.txt', encoding='utf-8').read()
narr = 'audio/narration.mp3'

def valid(path):
    return os.path.exists(path) and os.path.getsize(path) > 100_000

def get_narration():
    if valid(narr):
        return print('Using audio/narration.mp3')
    try:
        urllib.request.urlretrieve(src['url'], narr)
        if valid(narr):
            return print('Downloaded the generated narration')
    except Exception as e:
        print('Download link failed (it expires):', e)
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key:
        raise SystemExit('No narration. Add audio/narration.mp3 to the repo, or set the ELEVENLABS_API_KEY secret.')
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{src['voice_id']}?output_format=mp3_44100_128",
        data=json.dumps({'text': script, 'model_id': src['api_model']}).encode(),
        headers={'xi-api-key': key, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=600) as r, open(narr, 'wb') as f:
        f.write(r.read())

def decode(path, filters=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path] + (['-af', filters] if filters else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, check=True, capture_output=True).stdout, dtype=np.float32).copy()

norm = lambda w: re.sub(r"[^a-z0-9]", '', w.lower())

def word_times(words, duration):
    """Whisper times matched to the script words; gaps are interpolated."""
    times = [None] * len(words)
    try:
        from faster_whisper import WhisperModel
        segs, _ = WhisperModel('small.en', device='cpu', compute_type='int8').transcribe(narr, word_timestamps=True)
        heard = [(norm(w.word), w.start, w.end) for s in segs for w in s.words]
        sm = difflib.SequenceMatcher(a=[norm(w) for w in words], b=[h[0] for h in heard], autojunk=False)
        for a, b, n in sm.get_matching_blocks():
            for k in range(n):
                times[a + k] = (heard[b + k][1], heard[b + k][2])
        print('Whisper matched', sum(t is not None for t in times), 'of', len(words), 'words')
    except ImportError:
        print('faster-whisper not installed: estimating word times')
    i = 0
    while i < len(words):
        if times[i] is not None:
            i += 1; continue
        j = i
        while j < len(words) and times[j] is None:
            j += 1
        a = times[i - 1][1] if i else 0.0
        b = max(a, times[j][0] if j < len(words) else duration)
        weight = [len(w) + 2 for w in words[i:j]]
        for k, wt in enumerate(weight):
            step = (b - a) * wt / sum(weight[k:])
            times[i + k] = (a, a + step); a += step
        i = j
    return times

get_narration()
raw = decode(narr)
voice = decode(narr, f'aresample={SR},asetrate={int(SR*PITCH)},atempo={SPEED/PITCH:.6f},aresample={SR}')
words = script.split()
times = [(a / SPEED, b / SPEED) for a, b in word_times(words, len(raw) / SR)]
end = len(voice) / SR + 2.0
frames = math.ceil(end * 30)

anchors = re.findall(r"\{at: '([^']+)'", open('src/film/shots.ts', encoding='utf-8').read())
plain, pos, shots = [norm(w) for w in words], 0, []
for phrase in anchors:
    want = [norm(w) for w in phrase.split()]
    hit = next((i for i in range(pos, len(plain)) if plain[i:i + len(want)] == want), None)
    if hit is None:
        raise SystemExit(f'Shot line not found in script.txt: {phrase}')
    shots.append(round(max(0.0, times[hit][0] - 0.08), 3)); pos = hit + 1
shots[0] = 0.0
json.dump({'frames': frames, 'shots': shots, 'words': [[w, round(a, 3), round(b, 3)] for w, (a, b) in zip(words, times)]},
          open('src/film/timing.json', 'w'))

# ---------- original music and sound effects (synthesised here, no licences needed) ----------
rng = np.random.default_rng(7)
N = int(end * SR)
music, fx = np.zeros(N, np.float32), np.zeros(N, np.float32)
T = lambda d: np.arange(int(d * SR)) / SR

def add(bus, at, sig, gain):
    i = int(at * SR)
    if 0 <= i < N:
        n = min(len(sig), N - i); bus[i:i + n] += (sig[:n] * gain).astype(np.float32)

def tone(f, d, attack=0.02, decay=1.5):
    t = T(d)
    return (np.sin(2*np.pi*f*t) + 0.3*np.sin(4*np.pi*f*t)) * np.minimum(1, t/attack) * np.exp(-t*decay) * np.minimum(1, (d-t)/0.05)

def noise(d, smooth):
    x = np.convolve(rng.standard_normal(int(d * SR)), np.ones(smooth) / smooth, 'same')
    return x / (np.abs(x).max() + 1e-9)

def thud():
    t = T(0.6); return np.sin(2*np.pi*(70*t - 30*t*t)) * np.exp(-t*7) + 0.4*noise(0.6, 60)*np.exp(-t*14)
def boom():
    t = T(2.0); return np.sin(2*np.pi*(52*t - 9*t*t)) * np.exp(-t*2) + 0.5*noise(2.0, 120)*np.exp(-t*3)
def crack():
    t = T(0.9); return noise(0.9, 3)*np.exp(-t*9) + 0.6*noise(0.9, 30)*np.exp(-t*4)
def flood():
    t = T(5.0); return noise(5.0, 25) * np.minimum(1, t/0.7) * np.exp(-np.maximum(0, t-2)*1.1)

when = lambda phrase: shots[anchors.index(phrase)]
stop, calm = when('The man stopped'), when('When the sun')
chords = {'mystery': [220, 261.6, 329.6], 'tense': [146.8, 174.6, 220], 'warm': [261.6, 329.6, 392]}
beat, t, k = 0.5, 0.0, 0
while t < end:
    mood = 'warm' if t >= calm else 'tense' if t >= stop else 'mystery'
    c = chords[mood]
    if mood == 'tense':
        add(music, t, thud(), 0.35 if k % 2 == 0 else 0.18)
        add(music, t, tone(c[k % 3], 0.45, decay=5), 0.35)
    else:
        add(music, t, tone(c[[0, 1, 2, 1][k % 4]] * 2, 1.4, decay=2.5), 0.3)
    if k % 8 == 0:
        for f in c:
            add(music, t, tone(f / 2, 4.2, attack=0.8, decay=0.25), 0.2)
    t += beat; k += 1

add(fx, 0.0, boom(), 0.5)
for w, (a, _) in zip(words, times):
    if w == 'Step.': add(fx, a, thud(), 0.9)
    if w == 'CRACK.': add(fx, a, crack(), 0.9); add(fx, a + 0.05, boom(), 0.7)
    if w.startswith('BWOOOSH'): add(fx, a, flood(), 0.6)
for phrase, sound, gain in [('The man stopped', boom(), 0.5), ('He was pointing', boom(), 0.7), ('The old dam', crack(), 0.6), ('Dad pushed', noise(1.0, 90), 0.35)]:
    add(fx, when(phrase), sound, gain)

v = np.zeros(N, np.float32)
v[:len(voice)] = voice[:N]
v *= 0.85 / (np.abs(v).max() + 1e-9)
env = np.convolve(np.abs(v), np.ones(SR // 5) / (SR // 5), 'same') if N < 2_000_000 else None
if env is None:
    hop = SR // 20
    blocks = np.array([np.abs(v[i:i + hop]).mean() for i in range(0, N, hop)])
    env = np.repeat(np.convolve(blocks, np.ones(5) / 5, 'same'), hop)[:N]
music *= 0.22 * (1 - 0.55 * np.clip(env / 0.08, 0, 1))
fade = np.minimum(1, np.minimum(np.arange(N) / (0.3 * SR), (N - np.arange(N)) / (1.5 * SR)))
mix = np.clip((v + music + fx * 0.45) * fade, -0.98, 0.98).astype(np.float32)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'build/mix.wav'],
               input=mix.tobytes(), check=True)
print(f'Done: {end:.1f} s, {frames} frames, {len(shots)} shots')
