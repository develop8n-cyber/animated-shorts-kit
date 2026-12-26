#!/usr/bin/env python3
"""Create a restrained, original horror ambience/SFX stem timed to the supplied 13th Floor narration."""
import argparse, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('voice');ap.add_argument('output')
    a=ap.parse_args()
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',a.voice],text=True).strip())
    sr=48000;n=int(dur*sr);t=np.arange(n,dtype=np.float64)/sr
    bed=np.zeros((n,2),dtype=np.float64)
    # Low, slowly shifting elevator drone. Kept under the spoken performance.
    mod=0.72+0.28*np.sin(2*np.pi*0.035*t)
    drone=(0.48*np.sin(2*np.pi*39*t)+0.24*np.sin(2*np.pi*52.3*t+0.7)+0.13*np.sin(2*np.pi*78*t+1.2))*mod
    bed[:,0]+=0.035*drone;bed[:,1]+=0.032*np.sin(2*np.pi*39.6*t+0.18)*mod
    rng=np.random.default_rng(13013)
    noise=rng.normal(0,1,n)
    lo=sosfilt(butter(3,180,fs=sr,output='sos',btype='lowpass'),noise)
    bed[:,0]+=0.003*lo;bed[:,1]+=0.003*np.roll(lo,137)
    def env(length,attack=0.02,release=0.2):
        m=int(length*sr);x=np.ones(m);aa=min(m,int(attack*sr));rr=min(m,int(release*sr))
        if aa:x[:aa]=np.linspace(0,1,aa)
        if rr:x[-rr:]*=np.linspace(1,0,rr)
        return x
    def add(start,signal,gain=0.1,pan=0.0):
        i=max(0,int(start*sr));j=min(n,i+len(signal))
        if j<=i:return
        sig=signal[:j-i]*gain
        l=np.sqrt((1-pan)/2);r=np.sqrt((1+pan)/2)
        bed[i:j,0]+=sig*l;bed[i:j,1]+=sig*r
    def tone(freq,length,fall=3.0,phase=0):
        x=np.arange(int(length*sr))/sr
        return np.sin(2*np.pi*freq*x+phase)*np.exp(-fall*x)*env(length,0.004,min(0.12,length/2))
    def filtered_noise(length,low,high):
        x=rng.normal(0,1,int(length*sr))
        return sosfilt(butter(3,[low,high],fs=sr,output='sos',btype='bandpass'),x)*env(length,0.05,0.25)
    def door(start,length,opening):
        x=filtered_noise(length,170,1500)
        t0=np.arange(len(x))/sr
        sweep=np.sin(2*np.pi*(95+70*np.sin(2*np.pi*0.4*t0))*t0)
        add(start,0.55*x+0.22*sweep,0.11,0.15 if opening else -0.15)
        add(start+length-0.16,tone(78,0.2,10),0.18,0)
    # Elevator doors close, button, lift starts.
    door(5.25,1.05,False)
    add(6.45,tone(740,0.24,7)+0.5*tone(1110,0.2,8),0.23,0.08)
    add(7.30,0.45*filtered_noise(2.25,28,160)+0.4*np.sin(2*np.pi*43*np.arange(int(2.25*sr))/sr)*env(2.25,0.2,0.5),0.12,0)
    # A distant building creak.
    add(19.80,filtered_noise(1.0,350,1800),0.13,-0.18)
    # Uneasy arrival chime and doors open.
    add(28.52,tone(880,0.65,2.4)+0.55*tone(1320,0.8,2.1,0.2),0.22,0)
    door(29.08,1.25,True)
    # Slow, individually placed hallway footsteps.
    for k in range(6):
        start=31.65+k*0.55
        impact=filtered_noise(0.12,70,260)
        add(start,impact,0.22,(-0.35 if k%2==0 else 0.35))
        add(start+0.035,tone(62,0.16,20),0.12,0)
    add(38.95,filtered_noise(1.2,260,1300),0.11,0.22)
    # Phone-line dropout/static.
    add(40.55,filtered_noise(1.15,900,7800),0.16,0)
    # Identity reveal stings: sub impact, bowed metallic cluster, short tail.
    for start,base in [(43.72,55),(49.62,48)]:
        add(start,tone(base,1.25,1.6)+0.38*tone(base*1.5,1.0,2.2)+0.25*tone(base*2.08,0.8,3.0),0.28,0)
        add(start+0.08,filtered_noise(0.36,500,4200),0.12,0)
    # Tail down to zero exactly at narration end.
    tail=int(2.0*sr)
    if n>tail:
        bed[-tail:]*=np.linspace(1,0,tail)[:,None]
    peak=float(np.max(np.abs(bed)))
    if peak>0.38:bed*=0.38/peak
    sf.write(a.output,bed.astype(np.float32),sr,subtype='PCM_16')
    print(f'Wrote {a.output}: {dur:.3f}s, {sr}Hz stereo, peak {np.max(np.abs(bed)):.4f}')
if __name__=='__main__':main()
