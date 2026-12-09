"""Musica original (sintetizada), efectos y mezcla final -> public/historias/mix.wav
Requiere public/historias/voice.wav (build_voice.py)."""
import os, wave, subprocess, numpy as np
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','historias'); SR=48000; TOTAL=46.2
rng=np.random.default_rng(7)
def rd(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
def wr(p,x):
    x=np.clip(x,-1,1); w=wave.open(p,'w'); w.setnchannels(x.shape[1] if x.ndim>1 else 1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
N=int(TOTAL*SR); L=np.zeros(N,np.float32); R=np.zeros(N,np.float32)
def add(buf,t,x,g=1.0):
    i=int(t*SR)
    if i>=N or i<0: return
    x=x[:N-i]; buf[i:i+len(x)]+=x*g
def both(t,x,g=1.0,pan=0.0):
    add(L,t,x,g*(1-max(0,pan))); add(R,t,x,g*(1+min(0,pan)))
f_of=lambda m: 440*2**((m-69)/12)
def lp(x,a):
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def pluck(m,dur=1.2,bright=0.5):
    """Karplus-Strong: cuerda de nylon apagada"""
    f=f_of(m); n=int(SR/f); buf=rng.uniform(-1,1,n).astype(np.float32)
    buf=np.convolve(buf,np.ones(4)/4,'same'); out=np.empty(int(dur*SR),np.float32); d=0.996-0.0012*(m-50)/12
    for i in range(len(out)):
        out[i]=buf[i%n]; buf[i%n]=d*(bright*buf[i%n]+(1-bright)*buf[(i+1)%n])
    env=np.exp(-np.arange(len(out))/SR*2.2); return out*env
def keys(m,dur):
    t=np.arange(int(dur*SR))/SR; f=f_of(m)
    x=np.sin(2*np.pi*f*t+1.2*np.exp(-t*5)*np.sin(2*np.pi*f*2*t))+0.3*np.sin(2*np.pi*f*2.005*t)
    env=np.minimum(1,t/0.012)*np.exp(-t*1.6)*np.minimum(1,(dur-t)/0.08); return (x*env).astype(np.float32)
def bass(m,dur):
    t=np.arange(int(dur*SR))/SR; f=f_of(m)
    x=np.tanh(1.6*(np.sin(2*np.pi*f*t)+0.35*np.sin(4*np.pi*f*t)))
    return (x*np.minimum(1,t/0.01)*np.exp(-t*2.2)*np.minimum(1,(dur-t)/0.04)).astype(np.float32)
def kick():
    t=np.arange(int(0.28*SR))/SR; return (np.sin(2*np.pi*(48*t+ (110-48)*0.035*(1-np.exp(-t/0.035))))*np.exp(-t*14)).astype(np.float32)
def snap():
    t=np.arange(int(0.12*SR))/SR; n=rng.normal(0,1,len(t)).astype(np.float32); n=n-lp(n,0.25)
    return n*np.exp(-t*45)*0.8+np.sin(2*np.pi*1900*t)*np.exp(-t*70)*0.3
def shaker(v=1.0):
    t=np.arange(int(0.07*SR))/SR; n=rng.normal(0,1,len(t)).astype(np.float32); n=n-lp(n,0.5)
    return n*np.minimum(1,t/0.012)*np.exp(-t*50)*v
# ---- composicion: 100 bpm, Re mayor, D - A/C# - Bm - G ----
BPM=100; beat=60/BPM; bar=4*beat
CH=[ (50,[62,66,69,74]), (49,[61,64,69,73]), (47,[59,62,66,71]), (43,[59,62,67,71]) ]
ARP=[0,2,1,3,2,1,3,2]   # corcheas
nb=int(TOTAL/bar)+1
END_BAR=int(43.05/bar)+0  # compas donde cae el cierre
kcache={}; 
for b in range(nb):
    t0=b*bar; root,notes=CH[b%4]
    if t0>=43.0: break
    sec_full = t0>=4.8; breakdown = 13.4<=t0<20.6; lift = t0>=38.0
    for i,a in enumerate(ARP):
        tt=t0+i*beat/2+(0.012 if i%2 else 0)
        m=notes[a]+ (12 if (lift and i in(3,7)) else 0)
        if (m,) not in kcache: kcache[(m,)]=pluck(m)
        both(tt,kcache[(m,)],0.30*(1.0 if i%2==0 else 0.72),pan=(-0.35 if i%2 else 0.3))
    for m in notes[:3]: both(t0,keys(m-0,bar*0.98),0.055 if not breakdown else 0.075)
    if sec_full:
        for off,d in ((0,1.4),(1.5,0.45),(2.5,1.0),(3.5,0.4)):
            both(t0+off*beat,bass(root-12 if off not in(1.5,3.5) else root,d*beat),0.34 if not breakdown else 0.22)
        if not breakdown:
            for off in (0,2,2.5 if b%2 else 99): 
                if off<4: both(t0+off*beat,kick(),0.42)
    if t0>=2.4:
        for off in (1,3): both(t0+off*beat,snap(),0.16 if not breakdown else 0.09,pan=0.15)
    if t0>=8.7 and not breakdown:
        for i in range(8): both(t0+i*beat/2,shaker(1.0 if i%2 else 0.55),0.09,pan=-0.25)
# cierre: acorde final que queda sonando
tf=43.2
for j,m in enumerate([50,57,62,66,69,74]): both(tf+j*0.035,pluck(m,2.8,0.52),0.34,pan=(j-2.5)/6)
for m in (62,66,69): both(tf,keys(m,2.8),0.08)
both(tf,bass(38,2.4),0.36); both(tf,kick(),0.4)
mus=np.stack([L,R],1)
# reverb corto barato (ecos difusos)
for d,g in ((0.031,0.22),(0.047,0.17),(0.073,0.12),(0.113,0.08)):
    k=int(d*SR); mus[k:]+=mus[:-k][:, ::-1]*g
mus/=np.abs(mus).max()
# ---- efectos ----
def whoosh(dur=0.5,up=True):
    n=int(dur*SR); t=np.arange(n)/SR; x=rng.normal(0,1,n).astype(np.float32)
    a=np.linspace(0.02,0.35,n) if up else np.linspace(0.35,0.02,n); y=np.empty(n,np.float32); s=0.0
    for i in range(n): s+=a[i]*(x[i]-s); y[i]=s
    return y*np.sin(np.pi*t/dur)**2
def popfx(f=620):
    t=np.arange(int(0.11*SR))/SR; return (np.sin(2*np.pi*(f*t+f*0.6*0.03*(1-np.exp(-t/0.03))))*np.exp(-t*38)).astype(np.float32)
def thump():
    t=np.arange(int(0.16*SR))/SR; return (np.sin(2*np.pi*(70*t+60*0.03*(1-np.exp(-t/0.03))))*np.exp(-t*30)+0.15*rng.normal(0,1,len(t))*np.exp(-t*160)).astype(np.float32)
def tick():
    t=np.arange(int(0.03*SR))/SR; return (np.sin(2*np.pi*2400*t)*np.exp(-t*220)).astype(np.float32)
SL=np.zeros(N,np.float32); SRr=np.zeros(N,np.float32)
def fx(t,x,g,pan=0.0): add(SL,t,x,g*(1-max(0,pan))); add(SRr,t,x,g*(1+min(0,pan)))
for t in (2.72,8.62,13.27,20.55,27.95,42.9): fx(t,whoosh(0.5),0.30)
for t in (4.62,22.98,29.56): fx(t,whoosh(0.34,False),0.22)            # salida de las tarjetas de pregunta
for t,f,p in ((2.0,640,-.4),(9.86,700,.4),(11.0,820,-.4),(24.62,620,.4),(25.7,700,0),(26.9,800,-.4),(36.5,660,-.4)): fx(t,popfx(f),0.30,p)
for t in (1.26,4.9,9.6,10.68,12.86,15.16,16.2,16.9,20.18,30.4,32.04,35.96,37.56,38.44,38.68,40.5,41.22,42.4): fx(t,thump(),0.30)
for t in (37.9,38.08): fx(t,tick(),0.18,-.4)                               # terrones de azucar
for i in range(6): fx(33.3+i*0.11,popfx(520+i*60),0.12,.3)                 # cabezas
sfx=np.stack([SL,SRr],1)
# ---- mezcla con ducking ----
v=rd(os.path.join(H,'voice.wav')); v=np.pad(v,(0,max(0,N-len(v))))[:N]
env=np.abs(v); k=int(0.03*SR); env=np.convolve(env,np.ones(k)/k,'same')
rel=np.empty(N,np.float32); s=0.0; a_up=1-np.exp(-1/(0.04*SR)); a_dn=1-np.exp(-1/(0.45*SR))
for i in range(N):
    e=env[i]; s+=(a_up if e>s else a_dn)*(e-s); rel[i]=s
duck=1-0.72*np.clip(rel/0.05,0,1)          # hasta ~ -8 dB bajo la voz
fade=np.minimum(1,np.arange(N)/(0.05*SR))*np.minimum(1,(N-np.arange(N))/(1.2*SR))
mix=np.stack([v,v],1)*0.9 + mus*(0.10*duck*fade)[:,None] + sfx*0.36
wr(os.path.join(H,'_premix.wav'),mix/ max(1,np.abs(mix).max()))
wr(os.path.join(H,'music.wav'),mus*0.5)
subprocess.check_call(['ffmpeg','-v','error','-y','-i',os.path.join(H,'_premix.wav'),'-af','loudnorm=I=-14:TP=-1.0:LRA=9,alimiter=limit=0.89','-ar','48000',os.path.join(H,'mix.wav')])
os.remove(os.path.join(H,'_premix.wav')); print('ok')
