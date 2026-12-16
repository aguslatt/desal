# Piano solo, lento y con mucho aire, para la "carta": 50 BPM (compás = 4,8 s).
import sys, wave
import numpy as np
SR=44100; BEAT=1.2; BAR=4.8; total=float(sys.argv[1]); nb=int(round(total/BAR))
N=int((total+5)*SR); mix=np.zeros((N,2)); rng=np.random.default_rng(5)
f=lambda m:440*2**((m-69)/12)
def put(sig,t,g=1,pan=0):
    i=max(0,int(t*SR)); sig=sig[:max(0,N-i)]; mix[i:i+len(sig),0]+=sig*g*(1-pan); mix[i:i+len(sig),1]+=sig*g*(1+pan)
def piano(m,vel=1,dur=5.0):
    n=int(dur*SR); t=np.arange(n)/SR; x=np.zeros(n); f0=f(m); br=.9+.5*vel
    for k in range(1,9):
        x+=np.sin(2*np.pi*f0*k*np.sqrt(1+.0005*k*k)*t+rng.uniform(0,.5))/k**(2.2-br*.5)*np.exp(-t*(.7+.45*k))
    return x*np.minimum(t/.008,1)*vel
CH={'C':(36,[48,55,64]),'Am':(33,[45,52,60]),'F':(29,[41,48,57]),'G':(31,[43,50,59]),'Em':(28,[40,47,55])}
PROG=['C','Am','F','G','C','Em','F','G','Am','F','C','C']
# melodía sencilla, notas largas (tiempo, nota)
MEL=[[],[],[(0,72),(2,69)],[(0,71),(2,74)],[(0,76),(2,72),(3,74)],[(0,71),(2,67)],[(0,69),(2,72),(3,74)],[(0,74),(2,71)],
     [(0,76),(1,79),(2,76)],[(0,77),(2,72),(3,69)],[(0,67),(2,72)],[]]
for b in range(nb):
    t0=b*BAR; name=PROG[b%len(PROG)]; bass,ch=CH[name]; h=lambda: rng.uniform(-.012,.012)
    if b==nb-1:
        for i,m in enumerate([36,48,55,60,64]): put(piano(m,.6,7),t0+i*.09,.6,(i-2)*.1)
        continue
    put(piano(bass+12,.7),t0+h(),.6)
    for e,i in enumerate([0,1,2,1,0,1,2,1]):   # corcheas muy suaves
        put(piano(ch[i],.45 if e%2 else .55),t0+e*BEAT/2+h(),.42,(i-1)*.15)
    for beat,m in MEL[b%len(MEL)]: put(piano(m,.75),t0+beat*BEAT+h(),.62,-.15)
n=int(3.0*SR); ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/(SR*.75))[:,None]; ir[:int(.02*SR)]=0
ir=np.stack([np.convolve(ir[:,c],np.ones(10)/10,'same') for c in (0,1)],1)   # reverberación más oscura
L=1<<int(np.ceil(np.log2(N+n))); wet=np.stack([np.fft.irfft(np.fft.rfft(mix[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:N] for c in (0,1)],1)
mix=mix/np.max(np.abs(mix))+.4*wet/np.max(np.abs(wet))
mix/=np.max(np.abs(mix)); mix=np.tanh(mix*1.3)/np.tanh(1.3)*.85
n=int(total*SR); mix=mix[:n]; fo=int(3*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5
with wave.open(sys.argv[2],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
print('ok',nb)
