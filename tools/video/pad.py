import numpy as np, wave
from scipy.signal import fftconvolve, butter, lfilter
sr=44100; T=225.0; n=int(sr*T); t=np.arange(n)/sr
rng=np.random.default_rng(3)
def note(f): return 440*2**((f-69)/12)
# chord progression (MIDI), each 16s, slow crossfades: Dm9, Bbmaj7, Gm9, A7sus
prog=[[50,57,62,65,69,76],[46,53,58,62,65,69],[43,50,55,58,62,69],[45,52,57,62,64,67]]
out=np.zeros(n)
L=16.0
for k in range(int(T/L)+2):
    ch=prog[k%4]; st=k*L-4; en=st+L+8
    i0=max(0,int(st*sr)); i1=min(n,int(en*sr))
    if i1<=i0: continue
    tt=t[i0:i1]-st; env=np.sin(np.pi*np.clip(tt/(L+8),0,1))**2
    for m in ch:
        f=note(m)
        for det in (-0.06,0.06):
            ph=rng.uniform(0,6.28)
            out[i0:i1]+=env*0.06*np.sin(2*np.pi*f*(1+det/100)*tt+ph+0.3*np.sin(2*np.pi*0.1*tt))
            out[i0:i1]+=env*0.015*np.sin(2*np.pi*2*f*tt+ph)
# low drone
out+=0.05*np.sin(2*np.pi*note(38)*t)*(0.7+0.3*np.sin(2*np.pi*t/23))
# shimmer bells, sparse
for s in np.arange(6,T-6,5.3):
    m=rng.choice([74,76,77,81,84,86]); i0=int(s*sr); L2=int(4*sr); tt=np.arange(min(L2,n-i0))/sr
    out[i0:i0+len(tt)]+=0.035*np.exp(-tt*1.2)*np.sin(2*np.pi*note(m)*tt)
b,a=butter(2,3500/(sr/2)); out=lfilter(b,a,out)
ir=rng.standard_normal(int(sr*3.5))*np.exp(-np.arange(int(sr*3.5))/sr*1.6); ir/=np.abs(ir).sum()**0.5*30
wet=fftconvolve(out,ir)[:n]
mix=0.55*out+0.8*wet
fade=np.minimum(1,np.minimum(t/4,(T-t)/5)); mix*=fade
mix/=np.abs(mix).max()/0.5
st=np.stack([mix,np.roll(mix,int(0.012*sr))],1)
w=wave.open('ambient.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
