"""Head track from the person mattes -> src/at/track.json (source coords on a 1080x1920 basis, smoothed per shot)."""
import glob, json
import numpy as np
from PIL import Image
fs = sorted(glob.glob('public/at/matte/m*.png'))
raw = []
for f in fs:
    a = np.asarray(Image.open(f).split()[3], dtype=np.float32) / 255
    rows = (a > 0.5).sum(1)
    ys = np.where(rows > 12)[0]
    if len(ys) == 0: raw.append(raw[-1] if raw else (270, 300, 110)); continue
    yt = ys[0]
    band = a[yt + 8:yt + 60] > 0.5
    ws = band.sum(1); w = float(np.median(ws))
    xs = np.where(band.any(0))[0]
    cx = float((band * np.arange(a.shape[1])).sum() / max(band.sum(), 1))
    raw.append((cx, yt + 0.62 * w, w))
raw = np.array(raw) * 2  # 540 -> 1080 basis
# split into shots on jumps, smooth inside each
cuts = [0] + [i for i in range(1, len(raw)) if abs(raw[i, 0] - raw[i - 1, 0]) + abs(raw[i, 1] - raw[i - 1, 1]) > 38] + [len(raw)]
out = raw.copy()
k = np.exp(-0.5 * (np.arange(-24, 25) / 9.0) ** 2); k /= k.sum()
for a0, a1 in zip(cuts, cuts[1:]):
    for c in range(3):
        seg = raw[a0:a1, c]
        if len(seg) < 4: continue
        # median to kill outliers (hand/certificate above the head), then gaussian
        med = np.array([np.median(seg[max(0, i - 7):i + 8]) for i in range(len(seg))])
        pad = np.pad(med, 24, mode='edge')
        out[a0:a1, c] = np.convolve(pad, k, mode='valid')
    out[a0:a1, 2] = np.median(raw[a0:a1, 2])  # one head size per shot: used to normalise the zoom
json.dump({'x': [round(v, 1) for v in out[:, 0]], 'y': [round(v, 1) for v in out[:, 1]], 'w': [round(v, 1) for v in out[:, 2]],
           'cuts': cuts[1:-1]}, open('src/at/track.json', 'w'))
print('frames', len(raw), 'shots at', cuts[1:-1])
for i in range(0, len(out), 45): print(i, out[i].round())
