"""Voz: recorta el audio original con exactitud de muestra segun segs.json y lo limpia (ruido, EQ, compresion, nivel)."""
import json, subprocess, sys, os, wave, numpy as np
SRC=sys.argv[1]; H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','historias'); SR=48000
raw=subprocess.run(['ffmpeg','-v','error','-i',SRC,'-vn','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
segs=json.load(open(os.path.join(H,'segs.json')))['segs']; out=[]
for s in segs:
    a=int(round(s['src_in']*SR)); n=int(round((s['t1']-s['t0'])*SR)); y=x[a:a+n].copy()
    f=int(0.012*SR); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); out.append(y)
y=np.concatenate(out)
w=wave.open(os.path.join(H,'voice_raw.wav'),'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); w.close()
af=("highpass=f=85,afftdn=nr=10:nf=-32:tn=0,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=3.5,"
    "equalizer=f=8000:t=q:w=1.5:g=1.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=3,"
    "loudnorm=I=-16:TP=-1.5:LRA=7")
subprocess.check_call(['ffmpeg','-v','error','-y','-i',os.path.join(H,'voice_raw.wav'),'-af',af,'-ar',str(SR),'-ac','1',os.path.join(H,'voice.wav')])
print(len(y)/SR)
