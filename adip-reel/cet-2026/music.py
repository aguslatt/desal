# Pista original para el video CET 2026: ukelele + bajo + palmas + campanitas, 100 BPM (compás = 2,4 s).
import json, wave, sys
import numpy as np
SR=44100; BEAT=.6; BAR=2.4
info=json.load(open(sys.argv[1])); total=info['total']; close=info['close']
chbars={round((t-.6)/BAR) for t in info['ch']}
nb=int(round(total/BAR)); N=int((total+1.5)*SR)
rng=np.random.default_rng(7)
mix=np.zeros((N,2))
def put(sig,t,g=1,pan=0):
    i=int(t*SR)
    if i>=N or i<0: return
    sig=sig[:N-i]; mix[i:i+len(sig),0]+=sig*g*(1-pan)/1; mix[i:i+len(sig),1]+=sig*g*(1+pan)/1
f=lambda m:440*2**((m-69)/12)
_ks={}
def pluck(m,dur=1.6):
    if m in _ks: return _ks[m]
    P=int(SR/f(m)); n=int(dur*SR); out=np.zeros(n+2*P); x=rng.uniform(-1,1,P)
    x=np.convolve(x,[.25,.5,.25],'same'); out[:P]=x
    for k in range(P,n,P):
        a=out[k-P:k]; b=np.concatenate(([out[k-P-1]],a[:-1])); out[k:k+P]=.4985*(a+b)
    out=out[:n]*np.exp(-np.arange(n)/(SR*.9)); _ks[m]=out; return out
def env(n,a=.005,d=.3): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-t/d)
def bell(m,d=.5):
    n=int(1.4*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f(m)*t)+.35*np.sin(2*np.pi*f(m)*3.01*t)*np.exp(-t/.12))*env(n,.002,d)
def bass(m):
    n=int(.9*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f(m)*t)+.3*np.sin(4*np.pi*f(m)*t))*env(n,.01,.35)
def kick():
    n=int(.3*SR); t=np.arange(n)/SR; ph=2*np.pi*(45*t+ (120-45)*.04*(1-np.exp(-t/.04))); return np.sin(ph)*np.exp(-t/.09)
def clap():
    n=int(.22*SR); t=np.arange(n)/SR; x=np.diff(rng.normal(size=n+1)); x=np.convolve(x,np.ones(6)/6,'same')
    e=sum(np.exp(-np.maximum(t-o,0)/.012)*(t>=o) for o in (0,.011,.022))*.5+np.exp(-t/.07)*.6; return x*e
def shaker():
    n=int(.07*SR); x=np.diff(np.diff(rng.normal(size=n+2))); return x*env(n,.004,.018)
CH={'C':([67,60,64,72],36,[76,79,84,79]),'G':([67,62,67,71],43,[74,79,83,79]),
    'Am':([69,60,64,69],45,[72,76,81,76]),'F':([69,60,65,69],41,[72,77,81,77])}
PROG=['C','G','Am','F']
K,CL,SH=kick(),clap(),shaker()
endbar=int(round(close/BAR))+1   # último compás con ritmo
for b in range(nb):
    t0=b*BAR; name=PROG[b%4]; notes,root,mel=CH[name]
    last=b>=endbar; intro=b<1; title=b in chbars
    if last:
        if b==endbar:
            for i,m in enumerate(CH['C'][0]): put(pluck(m,3.5) if False else pluck(m),t0+i*.03,.5,(i-1.5)*.2)
            put(bass(36),t0,.5); put(bell(84,1.2),t0+.1,.22)
        continue
    # ukelele: abajo en cada tiempo, arriba en los contratiempos 2 y 4
    for beat,up,g in [(0,0,.5),(1,0,.42),(1.5,1,.3),(2,0,.46),(3,0,.42),(3.5,1,.3)]:
        order=notes[::-1] if up else notes
        for i,m in enumerate(order): put(pluck(m),t0+beat*BEAT+i*.013,g*(.8 if title else 1),(i-1.5)*.18)
    if not intro:
        put(bass(root),t0,.55); put(bass(root),t0+1.5*BEAT,.35); put(bass(root+7),t0+2*BEAT,.45)
    for e in range(8): put(SH,t0+e*BEAT/2,.05 if e%2==0 else .09,.3)
    if title:   # corte de palmas en los títulos
        for beat in (0,1,2,2.5,3): put(CL,t0+beat*BEAT,.33)
        put(K,t0,.7)
    elif not intro:
        put(K,t0,.8); put(K,t0+2*BEAT,.8); put(K,t0+2.5*BEAT,.45)
        put(CL,t0+BEAT,.3); put(CL,t0+3*BEAT,.3)
    if b>=3 and not title:   # melodía de campanitas
        pat=[(0,0),(1,1),(1.5,2),(2.5,1)] if b%2 else [(0,2),(.5,1),(1.5,0),(2,1),(3,2)]
        for beat,i in pat: put(bell(mel[i]),t0+beat*BEAT,.14,-.25)
mix/=np.max(np.abs(mix)); mix=np.tanh(mix*1.6)/np.tanh(1.6)*.89
n=int(total*SR); fade=int(2.2*SR); mix=mix[:n]; mix[-fade:]*=np.linspace(1,0,fade)[:,None]**1.5
with wave.open(sys.argv[2],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
print('ok',n/SR,'s', 'compases de título', sorted(chbars))
