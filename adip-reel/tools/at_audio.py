"""Formación AT reel: original music bed + sound design + voice -> final stereo mix.
usage: python3 tools/at_audio.py <voice.wav> <out.wav>"""
import json, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, lfilter

SR = 48000; TOTAL = 39.0; N = int(SR * TOTAL)
rng = np.random.default_rng(7)
edl = json.load(open('src/at/edl.json'))
W = edl['words']; CUTS = edl['offsets'][1:]
def T(w, nth=0):
    m = [x for x in W if x['w'].lower().strip('.,¿?') == w]
    return m[nth]['s']
OUTRO = 33.95
BAR = CUTS[0]; BEAT = BAR / 4  # the first bar is exactly the hook

def sos(kind, f, order=2): return butter(order, f, kind, fs=SR, output='sos')
def lp(x, f, o=2): return sosfilt(sos('low', f, o), x)
def hp(x, f, o=2): return sosfilt(sos('high', f, o), x)
def bp(x, a, b): return sosfilt(sos('band', [a, b]), x)
L = np.zeros(N); R = np.zeros(N)
def add(sig, t, gain=1.0, pan=0.0, bus=None):
    i = int(t * SR)
    if i >= N or i < 0: return
    sig = sig[:N - i]
    l, r = (L, R) if bus is None else bus
    l[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 - pan)) * 1.414
    r[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 + pan)) * 1.414
def env(n, a, d, curve=4.0):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-4), 1) * np.exp(-curve * np.maximum(t - a, 0) / d)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ------------------------------------------------------------------ music
ML = np.zeros(N); MR = np.zeros(N); MB = (ML, MR)
# D major, uplifting: Bm – G – D – A  (vi IV I V), one chord per bar
CH = [([59, 62, 66, 69], 35), ([55, 59, 62, 66], 31), ([57, 62, 66, 69], 38), ([57, 61, 64, 69], 33)]
def pad_note(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for det in (-0.006, 0, 0.007):
        ph = 2 * np.pi * f * (1 + det) * t
        x += np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph)
    e = np.minimum(t / 0.35, 1) * np.minimum((dur - t) / 0.5, 1)
    return lp(x, 1800) * e / 3
def pluck(f, dur=0.5, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.5 * bright * np.sin(4 * np.pi * f * t) * np.exp(-9 * t) + 0.25 * bright * np.sin(6 * np.pi * f * t) * np.exp(-14 * t)
    return x * env(n, 0.004, dur, 5.5)
def kick():
    n = int(0.32 * SR); t = np.arange(n) / SR
    f = 48 + 90 * np.exp(-t * 38)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
def hat(d=0.05):
    n = int(d * SR); return hp(rng.standard_normal(n), 7500) * env(n, 0.001, d, 6)
def snap():
    n = int(0.16 * SR); return bp(rng.standard_normal(n), 1300, 4200) * env(n, 0.001, 0.12, 6)
def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * np.minimum(t / 0.01, 1) * np.minimum((dur - t) / 0.06, 1)

nbars = int(np.ceil(TOTAL / BAR)) + 1
ARP = [0, 2, 1, 3, 2, 3, 1, 2]
# sections by bar index: energy 0 (intro/soft) .. 2 (full)
def energy(b):
    t = b * BAR
    if t < CUTS[0] - 0.01: return 0          # hook: filtered, no drums
    if abs(t - 6 * BAR) < 0.01 or abs(t - 7 * BAR) < 0.01: return 1  # course details: lighter
    if t >= OUTRO - BAR * 0.6: return 2
    return 2 if t >= CUTS[0] else 0
for b in range(nbars):
    t0 = b * BAR
    if t0 >= TOTAL: break
    notes, root = CH[b % 4]; e = energy(b)
    last = t0 + BAR > TOTAL - 1.2
    for m in notes: add(pad_note(midi(m), BAR + 0.3), t0, 0.05 if e else 0.06, bus=MB)
    add(pad_note(midi(notes[-1] + 12), BAR + 0.3), t0, 0.018, bus=MB)
    for k in range(8):  # eighth-note arpeggio, ping-pong
        if last and k > 0: break
        m = notes[ARP[k]] + 12
        add(pluck(midi(m), 0.55, 0.6 if e == 0 else 1.0), t0 + k * BEAT / 2, 0.085 if e else 0.06, pan=0.45 if k % 2 else -0.45, bus=MB)
        add(pluck(midi(m), 0.4, 0.4), t0 + k * BEAT / 2 + BEAT * 0.75, 0.028, pan=-0.6 if k % 2 else 0.6, bus=MB)  # echo
    if e >= 1 and not last:
        for k in range(4):
            add(bass(midi(root), BEAT * 0.86), t0 + k * BEAT, 0.2, bus=MB)
            add(kick(), t0 + k * BEAT, 0.34 if e == 2 else 0.24, bus=MB)
            add(hat(), t0 + k * BEAT + BEAT / 2, 0.05, pan=0.2, bus=MB)
            if e == 2:
                add(hat(0.03), t0 + k * BEAT + BEAT / 4, 0.022, pan=-0.3, bus=MB)
                add(hat(0.03), t0 + k * BEAT + 3 * BEAT / 4, 0.022, pan=0.3, bus=MB)
        for k in (1, 3): add(snap(), t0 + k * BEAT, 0.12 if e == 2 else 0.07, bus=MB)
# hook: music opens from a low-pass, like a curtain
tt = np.arange(N) / SR
openf = np.clip(tt / CUTS[0], 0, 1)
for ch in (ML, MR):
    dark = lp(ch, 700, 2)
    ch[:] = dark * (1 - openf) + ch * openf
# final chord: D major stab that rings out
END_HIT = (int(OUTRO / BAR) + 2) * BAR
for m in (50, 57, 62, 66, 69, 74): add(pluck(midi(m), 3.2, 1.0), END_HIT, 0.07, bus=MB)

# ------------------------------------------------------------------ voice + ducking
wf = wave.open(sys.argv[1]); v = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768
V = np.zeros(N); V[:len(v)] = v[:N]
envv = np.sqrt(lp(V ** 2, 6, 1).clip(0))
duck = 1 - 0.62 * np.clip(envv / 0.05, 0, 1)        # music sits ~8 dB lower under speech
duck = lp(duck, 4, 1)
level = np.where(tt < OUTRO, 0.62, 1.8); level = lp(level, 2.5, 1)   # music steps forward on the end card
fade = np.clip((TOTAL - tt) / 1.3, 0, 1) ** 1.5
ML *= duck * level * fade; MR *= duck * level * fade
L += ML; R += MR
_r = lambda x, a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
print('music under voice', _r(ML, 5, 30), 'voice', _r(V, 5, 30), 'music outro', _r(ML, 35, 38))

# ------------------------------------------------------------------ sound design
def whoosh(dur=0.7, f0=300, f1=5000, peak=0.55):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / n
    out = np.zeros(n); f = f0 * (f1 / f0) ** np.where(t < peak, t / peak, 1 - (t - peak) / (1 - peak) * 0.6)
    # time-varying band-pass by blocks
    B = 1024
    for i in range(0, n, B):
        fc = f[min(i, n - 1)]
        out[i:i + B] = sosfilt(sos('band', [fc * 0.6, min(fc * 1.6, SR / 2 - 100)], 1), x[max(0, i - 2048):i + B])[-len(out[i:i + B]):]
    e = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6)
    return out * e
def tick(f=2100, d=0.035):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.4 * hp(rng.standard_normal(n), 5000)) * env(n, 0.0008, d, 7)
def pop(f=520, d=0.11):
    n = int(d * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 260 * np.exp(-t * 60)) * t) * env(n, 0.002, d, 6)
def bell(f, d=1.1):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 5) + 0.2 * np.sin(2 * np.pi * f * 3.02 * t) * np.exp(-t * 9)) * env(n, 0.003, d, 5)
def sub(d=0.9):
    n = int(d * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(42 + 50 * np.exp(-t * 16)) / SR) * env(n, 0.004, d, 4.5)
def riser(d=1.4):
    n = int(d * SR); t = np.arange(n) / n
    return hp(rng.standard_normal(n), 1500) * t ** 3

# transitions
for at in (CUTS[0], CUTS[2]):
    add(whoosh(0.75), at - 0.42, 0.2); add(sub(0.6), at + 0.02, 0.2)
for at, g in ((T('así') - 0.1, 0.1), (CUTS[1] - 0.2, 0.11), (CUTS[3] - 0.1, 0.11), (T('representativo') - 0.25, 0.11), (CUTS[4] - 0.1, 0.1)):
    add(whoosh(0.55, 400, 3200), at - 0.1, g, pan=0.0)   # layout morphs
add(riser(1.3), OUTRO - 1.35, 0.045); add(whoosh(0.9, 250, 6000), OUTRO - 0.45, 0.24); add(sub(1.2), OUTRO + 0.05, 0.3)
# hook type
add(pop(440), T('dudando') - 0.08, 0.16); add(whoosh(0.3, 800, 3000), T('acompañamiento') - 0.2, 0.08); add(whoosh(0.3, 900, 3400), T('terapéutico') - 0.2, 0.08)
# 12: day roll + landing
for i in range(6): add(tick(1700 + 60 * i), T('12') - 0.28 + i * 0.05, 0.07, pan=-0.3)
add(bell(midi(78), 0.9), T('12') + 0.02, 0.07, pan=-0.3)
for w_ in ('última', 'comisión', '2026'): add(pop(380), T(w_) - 0.08, 0.1, pan=-0.3)
add(pop(330), T('momento') - 0.12, 0.16)
# role
add(pop(600, 0.08), T('dentro') - 0.08, 0.1, pan=-0.4); add(pop(700, 0.08), T('fuera') - 0.08, 0.1, pan=0.1)
for i in range(4): add(pop(520 + 70 * i, 0.07), T('junto') - 0.12 + i * 0.09, 0.08, pan=-0.5 + i * 0.2)
# 6 months: one tick per month as the ring fills
c0 = CUTS[2] + 0.32; c1 = T('6') + 0.12
for i in range(1, 7): add(tick(1500 + 90 * i, 0.045), c0 + (c1 - c0) * (i / 6) ** 0.8, 0.085, pan=-0.35)
add(bell(midi(81), 1.0), T('6') + 0.14, 0.075, pan=-0.3)
for i in range(6): add(pop(640, 0.05), T('clases') - 0.04 + i * 0.07, 0.05, pan=-0.2)
add(bell(midi(86), 0.6), T('sábados') - 0.06, 0.06, pan=0.3)
# certificate + backing
add(pop(330), T('certificado') - 0.12, 0.15); add(whoosh(0.4, 500, 2600), T('emitido') - 0.25, 0.09)
# 180: accelerating counter, then a bright landing
h0 = T('representativo') + 0.1; h1 = T('180') + 0.42; k = 0.0
while k < 1:
    add(tick(1900, 0.025), h0 + (h1 - h0) * k, 0.05, pan=-0.3); k += 0.028 + 0.05 * k
add(bell(midi(74), 1.4), h1, 0.09, pan=-0.2); add(bell(midi(81), 1.4), h1, 0.06, pan=0.2); add(sub(0.5), h1, 0.14)
add(pop(600, 0.08), T('válido') - 0.1, 0.09)
# job board + CTA
add(pop(360), T('bolsa') - 0.1, 0.13); add(pop(300), T('empleo') - 0.1, 0.16); add(pop(300), T('días') - 0.1, 0.16)
add(pop(520), T('comentanos') - 0.06, 0.1)
for i in range(2): add(tick(900, 0.03), T('abajo') - 0.05 + i * 0.16, 0.12)
add(bell(midi(86), 0.5), T('video') - 0.02, 0.06)
# end card reveals
s = OUTRO + 0.42
for dt, f in ((0.0, 500), (0.42, 420), (0.54, 420), (1.2, 330), (1.32, 330)): add(pop(f), s + dt, 0.1)
add(bell(midi(74), 1.6), s + 1.5, 0.08); add(bell(midi(78), 1.6), s + 1.5, 0.05, pan=0.3)

# ------------------------------------------------------------------ mix
L += V * 0.85; R += V * 0.85
mix = np.stack([L, R], 1)
peak = np.abs(mix).max(); print('peak', peak)
mix = mix * (0.95 / peak) if peak > 0.95 else mix
w = wave.open(sys.argv[2], 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
