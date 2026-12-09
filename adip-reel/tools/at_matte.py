"""Person matte for every frame of public/at/edit.mp4 -> public/at/matte/m0000.png (white + alpha, 540x960).
usage: python3 tools/at_matte.py <tmpdir> [from] [to]"""
import os, subprocess, sys, glob
import numpy as np
from PIL import Image, ImageFilter
from rembg import new_session, remove

tmp = sys.argv[1]; os.makedirs(tmp, exist_ok=True); os.makedirs('public/at/matte', exist_ok=True)
if not glob.glob(f'{tmp}/f*.jpg'):
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', 'public/at/edit.mp4', '-vf', 'scale=540:960', '-q:v', '3', '-start_number', '0', f'{tmp}/f%04d.jpg'])
files = sorted(glob.glob(f'{tmp}/f*.jpg'))
a = int(sys.argv[2]) if len(sys.argv) > 2 else 0
b = int(sys.argv[3]) if len(sys.argv) > 3 else len(files)
ses = new_session(os.environ.get('MATTE_MODEL', 'u2net'))
for f in files[a:b]:
    n = os.path.basename(f)[1:5]
    out = f'public/at/matte/m{n}.png'
    if os.path.exists(out): continue
    m = remove(Image.open(f), session=ses, only_mask=True)
    # pull the edge in a little and feather it: the composite multiplies type under the hair, so a tight core is what we need
    m = m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2.2))
    rgba = Image.merge('RGBA', (Image.new('L', m.size, 255),) * 3 + (m,))
    rgba.save(out)
print('done', a, b)
