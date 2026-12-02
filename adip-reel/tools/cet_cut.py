"""Montaje CET (Liliana): corta el original, tone-map HLG->SDR + grade, y arma audio limpio.
uso: python3 tools/cet_cut.py <original.mov> <workdir> [--audio-only]"""
import subprocess, sys, json, os
SRC, WORK = sys.argv[1], sys.argv[2]
AUDIO_ONLY = '--audio-only' in sys.argv
FPS = 30
# (in, out) en segundos del original, en el orden del montaje
SEGS = [
    (63.22, 64.16),   # Siempre
    (64.94, 69.50),   # mirando el potencial que puedan tener
    (0.90, 3.88),     # (Mi) nombre es Liliana, soy la directora de acá de Equipo ADIP
    (5.63, 11.52),    # estamos trabajando acá con los más chiquitines de nuestro CET
    (80.42, 82.76),   # Acá todos los
    (84.04, 89.76),   # chiquitos que participan de esta sala tienen entre 5 y 9 añitos
    (17.46, 23.20),   # estamos en una etapa sensoriomotora, así que trabajamos a través de los estímulos
    (39.70, 62.44),   # En esta sala contamos con diferentes talleres ... posibilidades de cada uno
]
if os.path.exists(os.path.join(WORK, 'segs.json')):
    SEGS = [tuple(x) for x in json.load(open(os.path.join(WORK, 'segs.json')))]
SEGS = [(round(a * FPS) / FPS, round(b * FPS) / FPS) for a, b in SEGS]
GRADE = ("zscale=w=1620:h=2880:f=lanczos,zscale=t=linear:npl=203,format=gbrpf32le,tonemap=hable:desat=0,"
         "zscale=p=bt709:t=bt709:m=bt709:r=tv,format=yuv420p,"
         "colorchannelmixer=rr=0.975:bb=1.03,eq=gamma=1.07:contrast=1.05:saturation=1.05,unsharp=5:5:0.35")
n = len(SEGS)
aparts = ''.join(
    f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.025,afade=t=out:st={b-a-0.03:.3f}:d=0.03[a{i}];"
    for i, (a, b) in enumerate(SEGS))
acat = ''.join(f"[a{i}]" for i in range(n)) + (
    f"concat=n={n}:v=0:a=1,highpass=f=85,afftdn=nr=10:nf=-42:tn=0,"
    "equalizer=f=220:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=2.5,"
    "acompressor=threshold=-20dB:ratio=3:attack=8:release=140:makeup=3,"
    "loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000[a]")
if not AUDIO_ONLY:
    # un proceso por segmento (el original es 4K HDR: así no se acumulan cuadros en memoria)
    lst = []
    for i, (a, b) in enumerate(SEGS):
        out = os.path.join(WORK, f'seg{i}.mp4')
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.4f}', '-i', SRC, '-frames:v', str(round((b - a) * FPS)), '-an',
                               '-vf', GRADE, '-r', str(FPS), '-c:v', 'libx264', '-crf', '15', '-preset', 'fast', '-g', '15',
                               '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', out])
        lst.append(f"file 'seg{i}.mp4'")
    open(os.path.join(WORK, 'list.txt'), 'w').write('\n'.join(lst))
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(WORK, 'list.txt'), '-c', 'copy',
                           os.path.join(WORK, 'edit.mp4')])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-filter_complex', aparts + acat, '-map', '[a]',
                       '-ac', '1', os.path.join(WORK, 'voice.wav')])
off = [0.0]
for a, b in SEGS: off.append(off[-1] + (b - a))
json.dump({'segments': SEGS, 'offsets': off[:-1], 'total': off[-1]}, open(os.path.join(WORK, 'cuts.json'), 'w'))
print('total', off[-1], [round(x, 2) for x in off])
