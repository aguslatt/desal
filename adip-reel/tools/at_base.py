"""Formación AT reel: cut list -> graded SDR proxy, voice track and word timings on the edited timeline.
usage: python3 tools/at_base.py <source.mov> <whisper_words.json> <workdir>"""
import json, subprocess, sys, wave
import numpy as np

SRC, WORDS, WORK = sys.argv[1:4]
FPS = 30
# source frame ranges [from, to) kept in the edit (cut on real silences of the audio)
SEGS = [(1, 68), (108, 339), (342, 481), (515, 630), (680, 909), (916, 1152)]
GRADE = ("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,"
         "zscale=t=bt709:m=bt709:r=tv,scale=1620:2880:flags=lanczos,"
         "eq=gamma=1.16:contrast=1.07:saturation=1.2,format=yuv420p")

if '--video' in sys.argv:
    sel = '+'.join(f'between(n,{a},{b - 1})' for a, b in SEGS)
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-an', '-vf',
                           f"select='{sel}',setpts=N/{FPS}/TB,{GRADE}", '-r', str(FPS),
                           '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-g', '15', 'public/at/edit.mp4'])

# ---- audio: same cuts, short fades at every joint ----
wf = wave.open(f'{WORK}/src/a48.wav'); sr = wf.getframerate()
a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
out = []
for f0, f1 in SEGS:
    s = a[int(f0 / FPS * sr):int(f1 / FPS * sr)].copy()
    n = int(0.012 * sr); r = np.linspace(0, 1, n)
    s[:n] *= r; s[-n:] *= r[::-1]
    out.append(s)
v = np.concatenate(out)
w = wave.open(f'{WORK}/voice_raw.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((np.clip(v, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

# ---- words -> edited timeline ----
raw = json.load(open(WORDS))
KEY = {'acompañamiento', 'terapéutico', '12', 'diciembre', 'última', 'momento', 'AT', 'día', 'equipo', 'tratante', '6', 'meses',
       'vivo', 'sábados', 'certificado', 'PsicoSocial', 'Centro', 'Argentino', '180', 'horas', 'país', 'bolsa', 'empleo', 'pocos',
       'días', 'info', 'comentanos'}
# whisper word-index range spoken inside each kept segment
WIDX = [(0, 6), (13, 38), (39, 61), (67, 81), (90, 117), (118, 150)]
words = []; offs = []; t0 = 0.0
for (f0, f1), (w0, w1) in zip(SEGS, WIDX):
    a0, a1 = f0 / FPS, f1 / FPS
    offs.append(round(t0, 4))
    for i, x in enumerate(raw):
        if not (w0 <= i <= w1): continue
        txt = x['w']
        if i == 39: txt = 'Un'
        elif i == 40: txt = 'AT'
        elif i == 124: txt = 'entrás'
        elif i == 102: txt = 'PsicoSocial'
        bare = txt.strip('.,¿?¡!')
        words.append({'w': txt, 's': round(min(max(x['s'], a0 + 0.02), a1 - 0.2) - a0 + t0, 3),
                      'e': round(max(min(x['e'], a1 - 0.03), a0 + 0.08) - a0 + t0, 3), 'k': bare in KEY and i not in (5, 6, 47)})
    t0 += (f1 - f0) / FPS
json.dump({'total': round(t0, 4), 'offsets': offs, 'segs': SEGS, 'words': words}, open('src/at/edl.json', 'w'), ensure_ascii=False, indent=0)
print('total', t0, 'words', len(words))
print(' '.join(f"{x['w']}@{x['s']}" for x in words))
