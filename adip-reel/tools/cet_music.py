"""Música original + diseño sonoro del reel CET, sintetizados (sin samples ni material de terceros).
uso: python3 tools/cet_music.py <workdir> [sfx.json]
Genera music.wav y sfx.wav (48 kHz, estéreo)."""
import sys, json, os, wave
import numpy as np

WORK = sys.argv[1]
SR = 48000
TOTAL = 55.2
BPM = 96.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(7)
N = int(TOTAL * SR)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def place(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4) * gain
    r = np.sin((pan + 1) * np.pi / 4) * gain
    buf[i : i + len(sig), 0] += sig * l
    buf[i : i + len(sig), 1] += sig * r


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def mallet(f, dur=1.4, bright=1.0):
    """marimba/kalimba: fundamental + inharmonic partial, soft attack click"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * env_exp(n, 0.32)
    s += 0.32 * bright * np.sin(2 * np.pi * f * 3.98 * t) * env_exp(n, 0.07)
    s += 0.12 * bright * np.sin(2 * np.pi * f * 9.1 * t) * env_exp(n, 0.02)
    s += 0.25 * np.sin(2 * np.pi * f * 2 * t) * env_exp(n, 0.16)
    a = int(0.003 * SR)
    s[:a] *= np.linspace(0, 1, a)
    return s


def pad(freqs, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for det in (-0.35, 0.3):
            ff = f * 2 ** (det / 120)
            s += np.sin(2 * np.pi * ff * t + rng.uniform(0, 6.28))
            s += 0.22 * np.sin(2 * np.pi * ff * 2 * t + rng.uniform(0, 6.28))
    a = int(0.5 * SR)
    r = int(0.7 * SR)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a) ** 1.5
    e[-r:] *= np.linspace(1, 0, r) ** 1.5
    trem = 1 + 0.06 * np.sin(2 * np.pi * 0.4 * t)
    return s * e * trem / (len(freqs) * 2)


def bass(f, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * env_exp(n, 0.2)
    e = env_exp(n, dur * 0.55)
    a = int(0.008 * SR)
    e[:a] *= np.linspace(0, 1, a)
    r = int(0.03 * SR)
    e[-r:] *= np.linspace(1, 0, r)
    return s * e


def kick():
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    f = 48 + 70 * np.exp(-t / 0.035)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    return s


def bp_noise(n, lo, hi):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    m = np.exp(-0.5 * ((np.log(f + 1) - np.log((lo * hi) ** 0.5)) / (np.log(hi / lo) / 2.4)) ** 2)
    return np.fft.irfft(X * m, n)


def shaker(dur=0.07, lo=5000, hi=11000):
    n = int(dur * SR)
    s = bp_noise(n, lo, hi)
    e = np.exp(-np.arange(n) / (dur * 0.3 * SR))
    a = int(0.004 * SR)
    e[:a] *= np.linspace(0, 1, a)
    return s * e / (np.abs(s).max() + 1e-9)


def snap():
    n = int(0.09 * SR)
    s = bp_noise(n, 1400, 3800) * np.exp(-np.arange(n) / (0.012 * SR))
    return s / (np.abs(s).max() + 1e-9)


# ---------------------------------------------------------------- music
music = np.zeros((N, 2))
# D major: D – Bm7 – G(add9) – A(sus)   one bar each
CH = [
    (38, [62, 66, 69, 73]),  # D  (D F# A C#) maj7 colour
    (35, [59, 62, 66, 69]),  # Bm7
    (31, [59, 62, 67, 69]),  # Gadd9
    (33, [57, 61, 64, 69]),  # A
]
ARP = [0, 2, 1, 3, 2, 1, 3, 2]  # eighths
T0 = 0.0
nbars = int(np.ceil(TOTAL / BAR))
HOOK_BARS = 2  # sparse intro under the hook (first ~5 s)
END_BAR = int(50.0 / BAR)  # last bars: resolve
for b in range(nbars):
    t = T0 + b * BAR
    root, notes = CH[b % 4]
    last = b >= END_BAR + 1
    if last:
        root, notes = CH[0]
    # pad
    place(music, pad([midi(n) for n in notes], BAR + 0.6), t, 0.2)
    # bass (enters after hook)
    if b >= HOOK_BARS and not last:
        place(music, bass(midi(root), BEAT * 1.6), t, 0.42)
        place(music, bass(midi(root), BEAT * 0.8), t + BEAT * 2.5, 0.3)
        if b % 2 == 1:
            place(music, bass(midi(root + 7), BEAT * 0.6), t + BEAT * 3.5, 0.22)
    elif last:
        place(music, bass(midi(38), BAR), t, 0.4)
    # mallet arpeggio: sparse in hook, fuller after; a breather every 8th bar
    breather = b % 8 == 7
    for k in range(8):
        if last and k > 3:
            break
        if b < HOOK_BARS and k % 2 == 1:
            continue
        if breather and k in (5, 6, 7):
            continue
        swing = 0.035 if k % 2 == 1 else 0
        n = notes[ARP[k]] + (12 if k in (3, 6) else 0)
        vel = 0.2 * (1.0 if k % 4 == 0 else 0.72) * rng.uniform(0.88, 1.05)
        place(music, mallet(midi(n + 12), 1.2, 0.9), t + k * BEAT / 2 + swing, vel, pan=0.35 * np.sin(k * 1.7 + b))
    # little answering melody (kalimba, higher) every other bar
    if b >= HOOK_BARS and b % 2 == 1 and not last:
        mel = [notes[3] + 12, notes[2] + 12, notes[3] + 12] if b % 4 == 1 else [notes[2] + 12, notes[3] + 12, notes[1] + 24]
        for j, n in enumerate(mel):
            place(music, mallet(midi(n + 12), 0.9, 0.5), t + BEAT * (2 + j * 0.75), 0.075, pan=-0.3)
    # light percussion
    if b >= HOOK_BARS and not last:
        full = b >= HOOK_BARS + 2 and not breather
        place(music, kick(), t, 0.36)
        place(music, kick(), t + BEAT * 2.5, 0.26)
        for k in range(8):
            g = 0.035 if k % 2 == 0 else 0.06
            if full or k % 2 == 1:
                place(music, shaker(), t + k * BEAT / 2 + (0.03 if k % 2 else 0), g, pan=0.4)
        if full:
            place(music, snap(), t + BEAT, 0.1, pan=-0.2)
            place(music, snap(), t + BEAT * 3, 0.12, pan=-0.2)
# final ring: D major spread
tend = (END_BAR + 2) * BAR
for j, n in enumerate([62, 66, 69, 74, 78]):
    place(music, mallet(midi(n + 12), 2.4, 0.7), min(tend, TOTAL - 2.6) + j * 0.07, 0.16, pan=(j - 2) * 0.25)

# gentle master: lowpass-ish warmth + fades
def smooth(x, k=5):
    ker = np.ones(k) / k
    return np.stack([np.convolve(x[:, c], ker, mode='same') for c in range(2)], axis=1)


music = 0.65 * music + 0.35 * smooth(music, 9)
fo = int(1.6 * SR)
music[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.3
fi = int(0.15 * SR)
music[:fi] *= np.linspace(0, 1, fi)[:, None]
music = np.tanh(music * 1.6) / 1.6
music /= np.abs(music).max() / 0.8

# ---------------------------------------------------------------- sfx
sfx = np.zeros((N, 2))


def whoosh(dur=0.9, lo=300, hi=5000, up=True):
    n = int(dur * SR)
    out = np.zeros(n)
    # swept band noise: sum of windows with moving centre
    K = 14
    for k in range(K):
        u = k / (K - 1)
        c = lo * (hi / lo) ** (u if up else 1 - u)
        seg = bp_noise(n, c * 0.7, c * 1.4)
        w = np.exp(-0.5 * ((np.arange(n) / n - u) / 0.16) ** 2)
        out += seg * w
    e = np.sin(np.pi * np.arange(n) / n) ** 1.5
    out *= e
    return out / (np.abs(out).max() + 1e-9)


def pop(f0=520, f1=880, dur=0.11):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / dur) ** 0.5
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.35))
    a = int(0.002 * SR)
    s[:a] *= np.linspace(0, 1, a)
    return s


def scribble(dur=0.7):
    """felt-tip on paper: band noise with irregular amplitude"""
    n = int(dur * SR)
    s = bp_noise(n, 1800, 6500)
    t = np.arange(n) / SR
    am = 0.55 + 0.45 * np.sin(2 * np.pi * (9 + 4 * np.sin(2 * np.pi * 1.3 * t)) * t)
    e = np.sin(np.pi * np.arange(n) / n) ** 0.6
    s = s * am * e
    return s / (np.abs(s).max() + 1e-9)


def tick(n_midi, dur=0.7):
    return mallet(midi(n_midi), dur, 1.2)


def thud():
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    f = 70 + 90 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)


EVENTS = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []
GEN = {
    'whoosh': lambda e: (whoosh(e.get('dur', 0.9), up=e.get('up', True)), 0.2),
    'pop': lambda e: (pop(e.get('f0', 520), e.get('f1', 880)), 0.16),
    'scribble': lambda e: (scribble(e.get('dur', 0.7)), 0.07),
    'tick': lambda e: (tick(e.get('note', 86)), 0.2),
    'thud': lambda e: (thud(), 0.3),
}
for e in EVENTS:
    sig, g = GEN[e['k']](e)
    place(sfx, sig, e['t'], g * e.get('g', 1.0), pan=e.get('pan', 0.0))


def save(name, x):
    x = np.clip(x, -1, 1)
    w = wave.open(os.path.join(WORK, name), 'wb')
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes())
    w.close()


save('music.wav', music)
save('sfx.wav', sfx)
print('ok', TOTAL, len(EVENTS))
