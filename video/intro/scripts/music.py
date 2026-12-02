"""Nhạc nền intro Nam Bộ Ký Sự, tổng hợp hoàn toàn bằng code (không dùng mẫu âm thanh có bản quyền).
Nền: một lớp drone ấm (Đô-Sol) thở chậm như mặt nước. Trên nền: tiếng gảy kiểu đàn tranh (Karplus-Strong)
theo thang ngũ cung Đô-Rê-Fa-Sol-La, mỗi nhịp chuyển cảnh một chùm nốt, có láy luyến (bend) nhẹ ở nốt dài.
Kết: một hợp âm ngân dài khi tên web hiện ra. Âm vang đơn giản bằng đáp ứng xung tắt dần."""
import numpy as np, sys
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, lfilter
SR=48000
dur=float(sys.argv[1]) if len(sys.argv)>1 else 12.0
cuts=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else []
final=float(sys.argv[3]) if len(sys.argv)>3 else dur-3.5
N=int(SR*dur); t=np.arange(N)/SR
rng=np.random.default_rng(7)
def hz(m): return 440*2**((m-69)/12)
# drone
drone=np.zeros(N)
for m,a in [(36,.5),(43,.35),(48,.22),(55,.12)]:
    f=hz(m); drone+=a*np.sin(2*np.pi*f*t+0.3*np.sin(2*np.pi*0.11*t))
breath=0.6+0.4*np.sin(2*np.pi*t/5.5-1.2)
drone*=breath*np.clip(t/2.5,0,1)
b,a=butter(2,900/(SR/2)); drone=lfilter(b,a,drone)
# pluck
def pluck(f,length=2.6,bright=.5,bend=0.0):
    n=int(SR*length); p=int(SR/f)
    buf=rng.uniform(-1,1,p); b2,a2=butter(1,(2000+6000*bright)/(SR/2)); buf=lfilter(b2,a2,buf)
    out=np.zeros(n)
    for i in range(n):
        out[i]=buf[i%p]
        buf[i%p]=0.4985*(buf[i%p]+buf[(i+1)%p])
    if bend:
        # luyến: kéo cao độ lên rồi trả về (resample theo thời gian)
        tt=np.arange(n)/SR; warp=1+bend*np.sin(np.clip((tt-0.35)/0.9,0,1)*np.pi)
        idx=np.cumsum(warp); idx=idx[idx<n-1]
        out=np.interp(idx,np.arange(n),out); out=np.pad(out,(0,n-len(out)))
    env=np.exp(-np.arange(n)/SR*1.6)
    return out*env
mel=np.zeros(N)
scale=[60,62,65,67,69,72,74,77]   # Đô Rê Fa Sol La Đô Rê Fa
phr=[[67,69,72],[65,67,62],[69,72,74],[67,65,62],[72,69,67],[74,72,69]]
def put(sig,at,g):
    i=int(at*SR); j=min(N,i+len(sig)); mel[i:j]+=g*sig[:j-i]
for k,c in enumerate([0.15]+cuts):
    notes=phr[k%len(phr)]
    for q,m in enumerate(notes):
        put(pluck(hz(m),2.8,bright=.45,bend=(0.012 if q==len(notes)-1 else 0)), c+q*0.17, .5 if q==0 else .34)
    put(pluck(hz(notes[0]-12),3.0,bright=.25), c, .28)
# final chord
for q,m in enumerate([48,55,60,64-0+1,67,72]):   # Đô Sol Đô Fa Sol Đô (hợp âm ngũ cung treo)
    put(pluck(hz(m),4.5,bright=.35,bend=.006 if m==72 else 0), final+q*0.06, .3)
mix=0.55*drone+mel
# reverb
ir_len=int(SR*2.2); ir=rng.standard_normal(ir_len)*np.exp(-np.arange(ir_len)/SR*2.8); ir[0]=0
b3,a3=butter(1,3500/(SR/2)); ir=lfilter(b3,a3,ir)
wet=fftconvolve(mix,ir)[:N]; wet/=np.max(np.abs(wet))+1e-9
mix=mix/ (np.max(np.abs(mix))+1e-9)
out=0.72*mix+0.38*wet
fade=np.ones(N); fi=int(SR*0.4); fo=int(SR*1.6)
fade[:fi]=np.linspace(0,1,fi); fade[-fo:]=np.linspace(1,0,fo)**1.5
out*=fade
out=out/np.max(np.abs(out))*0.6
st=np.stack([out, np.roll(out,int(SR*0.011))],1)
wavfile.write(sys.argv[4] if len(sys.argv)>4 else 'public/music.wav',SR,(st*32767).astype(np.int16))
print('ok',dur)
