# Pista original para el reel emotivo: piano suave + colchón de cuerdas + campanitas, 75 BPM (compás = 3,2 s).
import sys, wave
import numpy as np
SR=44100; BEAT=.8; BAR=3.2; total=float(sys.argv[1]); nb=int(round(total/BAR))
N=int((total+4)*SR); mix=np.zeros((N,2)); rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12)
def put(sig,t,g=1,pan=0):
    i=int(t*SR); sig=sig[:max(0,N-i)]; mix[i:i+len(sig),0]+=sig*g*(1-pan); mix[i:i+len(sig),1]+=sig*g*(1+pan)
def piano(m,dur=3.0):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.zeros(n); f0=f(m)
    for k in range(1,8):
        x+=np.sin(2*np.pi*f0*k*np.sqrt(1+.0004*k*k)*t)/k**1.6*np.exp(-t*(1.1+.55*k))
    return x*np.minimum(t/.006,1)
def pad(ms,dur):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for m in ms:
        for det in (-.12,.1): x+=np.sin(2*np.pi*f(m+det)*t+rng.uniform(0,6))+.25*np.sin(4*np.pi*f(m+det)*t)
    e=np.minimum(t/1.2,1)*np.minimum((dur-t)/1.0,1); return x*e/len(ms)
def bell(m):
    n=int(2.5*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f(m)*t)+.2*np.sin(2*np.pi*f(m)*4*t)*np.exp(-t/.1))*np.exp(-t/.7)*np.minimum(t/.004,1)
# C – G/B – Am – F  |  C – G/B – F – G   (y cierre en C)
CH={'C':(36,[48,55,60,64,67]),'G':(35,[47,55,59,62,67]),'Am':(33,[45,52,57,60,64]),'F':(29,[41,48,53,57,60]),'G7':(31,[43,50,55,59,62])}
PROG=['C','G','Am','F','C','G','F','G7']
MEL={'C':[(0,76),(2,79)],'G':[(0,74),(2,71)],'Am':[(0,72),(2,76)],'F':[(0,69),(1.5,72),(3,74)],'G7':[(0,74),(2,79),(3,77)]}
ARP=[0,2,3,4,3,2,3,2]
for b in range(nb):
    t0=b*BAR; last=b>=nb-2
    name='C' if last else PROG[b%8]; bass,ch=CH[name]
    lvl=min(1,.55+b*.06)
    if b==nb-1:
        for i,m in enumerate([36,48,55,60,64,72]): put(piano(m,5),t0+i*.07,.5,(i-2.5)*.1)
        put(pad([60,64,67,72],BAR+1.5),t0,.16); put(bell(84),t0+.5,.1); continue
    for e,i in enumerate(ARP):
        put(piano(ch[i]),t0+e*BEAT/2,(.42 if e%2==0 else .3)*lvl,(i-2)*.12)
    put(piano(bass+12,4),t0,.5*lvl); 
    if b>=1: put(pad([m+12 for m in ch[1:4]],BAR+.8),t0-.2,.13*lvl)
    if b>=2:
        for beat,m in MEL[name]:
            put(piano(m+ (12 if b>=8 else 0)),t0+beat*BEAT,.5*lvl,-.2); put(bell(m+12),t0+beat*BEAT,.07*lvl,.3)
# reverberación (convolución con ruido que decae)
n=int(2.2*SR); ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/(SR*.55))[:,None]; ir[:int(.012*SR)]=0
L=1<<int(np.ceil(np.log2(N+n))); wet=np.stack([np.fft.irfft(np.fft.rfft(mix[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:N] for c in (0,1)],1)
mix=mix/np.max(np.abs(mix))+.33*wet/np.max(np.abs(wet))
mix/=np.max(np.abs(mix)); mix=np.tanh(mix*1.4)/np.tanh(1.4)*.89
n=int(total*SR); mix=mix[:n]; fi=int(.3*SR); fo=int(2.5*SR); mix[:fi]*=np.linspace(0,1,fi)[:,None]; mix[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5
with wave.open(sys.argv[2],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
print('ok',nb,'compases')
