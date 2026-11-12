"""Shared deterministic synthesis and stem finishing, no score or scene timing."""
import numpy as np
from scipy.signal import butter,sosfilt
class Synth:
    def __init__(self,duration,sr=48000,seed=21114):
        self.sr=sr;self.n=round(duration*sr);self.rng=np.random.default_rng(seed)
    def empty(self):return np.zeros((self.n,2),np.float32)
    def put(self,buf,y,t,gain=1,pan=0):
        if y.ndim==1:y=np.stack([y*np.sqrt((1-pan)/2),y*np.sqrt((1+pan)/2)],axis=1)
        a=round(t*self.sr);b=min(self.n,a+len(y))
        if a>=0 and b>a:buf[a:b]+=y[:b-a]*gain
    def tone(self,note,d=.2,kind='pulse',duty=.25):
        t=np.arange(round(d*self.sr))/self.sr;p=t*440*2**((note-69)/12)%1
        if kind=='pulse':y=np.where(p<duty,1.,-1.)
        elif kind=='wave':y=np.round((np.sin(p*2*np.pi)+.3*np.sin(p*6*np.pi))*6)/8
        else:y=np.round((1-4*np.abs(p-.5))*7)/7
        env=np.minimum(t/.008,1)*np.minimum((d-t)/.025,1)*np.exp(-t*.7)
        return (y*env).astype(np.float32)
    def noise(self,d=.1,cut=1600,decay=25):
        t=np.arange(round(d*self.sr))/self.sr;y=self.rng.normal(size=len(t));y=sosfilt(butter(2,cut,fs=self.sr,output='sos'),y)
        return (y*np.exp(-t*decay)*np.minimum(t/.003,1)).astype(np.float32)
    def lfsr(self,d=.07):
        reg=0x47A3;y=np.zeros(round(d*self.sr),np.float32)
        for k in range(len(y)):
            if k%5==0:reg=(reg>>1)|(((reg^(reg>>1))&1)<<14)
            y[k]=(1 if reg&1 else -1)*np.exp(-k/self.sr*55)
        return y
    def echo(self,buf):
        dry=buf.copy()
        for delay,gain in ((.18,.28),(.29,.18),(.37,.11),(.55,.06)):
            off=round(delay*self.sr);buf[off:]+=sosfilt(butter(2,3000,fs=self.sr,output='sos'),dry[:-off,::-1],axis=0)*gain
    def balance(self,voice,music,fx,amb,cues):
        mask=np.zeros(self.n,bool);duck=np.ones(self.n,np.float32)
        for c in cues:
            a=round(c['t0']*self.sr);b=round(c['speech_end']*self.sr);mask[a:b]=True
            aa=max(0,a-round(.06*self.sr));bb=min(self.n,b+round(.35*self.sr));env=np.ones(bb-aa,np.float32);r=10**(-7.5/20)
            if a>aa:env[:a-aa]=np.linspace(1,r,a-aa)
            env[a-aa:b-aa]=r
            if bb>b:env[b-aa:]=np.linspace(r,1,bb-b)
            duck[aa:bb]=np.minimum(duck[aa:bb],env)
        music*=duck[:,None]
        rms=lambda y:float(np.sqrt(np.mean(y[mask].astype(np.float64)**2)+1e-14))
        vr=rms(voice)
        for buf,rel in ((music,-20),(fx,-15),(amb,-22)):buf*=vr*10**(rel/20)/(rms(buf)+1e-9)
        return vr,rms
