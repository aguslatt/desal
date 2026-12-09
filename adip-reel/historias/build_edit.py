"""Corta el material original de Matías (no destructivo) -> public/historias/base.mp4 + voice_raw.wav + segs.json
uso: python3 build_edit.py /ruta/Matias-CET.mp4"""
import json, subprocess, sys, os
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'historias')
FPS = 30
# (id, in, out) en segundos del original
SEGS = [
 ('hola',     11.78, 13.52),  # Hola, ¿qué tal? Me llamo Matías
 ('edad',     14.26, 15.36),  # tengo 24 años
 ('q1',       31.27, 35.22),  # ¿Hace cuántos años...? Hace mucho. Desde que era chiquito
 ('venir',    15.80, 17.78),  # me gusta mucho venir a ADIP, al CET
 ('musica',   17.78, 20.85),  # me gusta mucho hacer música, vendo pulseras
 ('divierto', 24.18, 25.75),  # me divierto mucho
 ('meta',     39.68, 46.90),  # el año que viene empiezo secundaria...
 ('animales', 47.02, 54.42),
 ('q3',       54.46, 64.72),
 ('onda',     25.86, 27.36),  # buena onda todos
 ('recomiendo', 29.02, 31.22),
 ('chau',     64.80, 66.93),
]
segs=[]; t=0; parts=[]
TMP=os.path.join(OUT,'_parts'); os.makedirs(TMP,exist_ok=True)
for i,(name,a,b) in enumerate(SEGS):
    fa=round(a*FPS); fb=round(b*FPS); a=fa/FPS; b=fb/FPS; d=b-a
    segs.append(dict(id=name, src_in=a, src_out=b, t0=t/FPS, t1=(t+fb-fa)/FPS)); t+=fb-fa
    p=os.path.join(TMP,f'{i:02d}.mkv'); parts.append(p)
    subprocess.check_call(['ffmpeg','-v','error','-y','-ss',f'{a:.4f}','-i',SRC,'-frames:v',str(fb-fa),'-t',f'{d:.4f}',
      '-vf','scale=1620:2880:flags=lanczos','-af',f'afade=t=in:d=0.02,afade=t=out:st={d-0.03:.3f}:d=0.03,apad=whole_dur={d:.4f}',
      '-r','30','-c:v','libx264','-crf','15','-preset','fast','-g','15','-pix_fmt','yuv420p','-threads','3',
      '-c:a','pcm_s16le','-ar','48000','-ac','1',p])
json.dump(dict(fps=FPS,total=t/FPS,segs=segs), open(os.path.join(OUT,'segs.json'),'w'), indent=1)
lst=os.path.join(TMP,'list.txt'); open(lst,'w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in parts))
subprocess.check_call(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-map','0:v','-c:v','copy',os.path.join(OUT,'base.mp4'),
  '-map','0:a','-c:a','pcm_s16le',os.path.join(OUT,'voice_raw.wav')])
print('total',t/FPS)
