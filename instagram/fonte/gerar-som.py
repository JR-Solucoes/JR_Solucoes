# python3 gerar-som.py   (precisa do numpy e do ffmpeg). Trilha original do video-animacao, 120 batidas por minuto.
import os,tempfile
import numpy as np,subprocess,wave
R=44100;T=20.5;N=int(R*T);t=np.arange(N)/R;rng=np.random.default_rng(3);L=np.zeros(N);Rr=np.zeros(N);duck=np.ones(N)
def add(at,s,g=1,pan=0):
    i=int(at*R);
    if i<0:s=s[-i:];i=0
    n=min(len(s),N-i)
    if n>0:L[i:i+n]+=s[:n]*g*(1-max(0,pan));Rr[i:i+n]+=s[:n]*g*(1+min(0,pan))
x=lambda d:np.arange(int(R*d))/R
def filt(s,lo,hi):
    F=np.fft.rfft(s);f=np.fft.rfftfreq(len(s),1/R);F*=1/(1+(f/hi)**6)*(1-1/(1+(f/max(lo,1))**6));return np.fft.irfft(F,len(s))
q=x(.32);kick=np.sin(2*np.pi*(48*q+ (110/28)*(1-np.exp(-28*q))))*np.exp(-9*q)
h=x(.06);hat=filt(rng.normal(size=len(h)),7000,14000)*np.exp(-70*h)
c=x(.22);clap=filt(rng.normal(size=len(c)),900,5000)*(np.exp(-22*c)+.6*np.exp(-160*np.abs(c-.012)))
m=lambda n:440*2**((n-69)/12)
def pluck(n,d=.38):
    a=x(d);return sum(np.sin(2*np.pi*m(n)*k*a)*np.exp(-(7+4*k)*a)/k**1.3 for k in range(1,6))*np.minimum(1,a/.004)
def bass(n,d=.24):
    a=x(d);return np.tanh(1.6*(np.sin(2*np.pi*m(n)*a)+.35*np.sin(4*np.pi*m(n)*a)))*np.minimum(1,a/.005)*np.minimum(1,(d-a)/.04)
def pad(ns,d):
    a=x(d);e=np.minimum(1,a/.25)*np.minimum(1,(d-a)/.3);return sum(np.sin(2*np.pi*m(n)*(1+w)*a) for n in ns for w in(-.0018,.0018))*e/len(ns)
A=[(45,[57,60,64,67]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]  # Am7 F C G
for b in range(41):
    at=b*.5;ac=A[(b//4)%4];fim=at>=16.5;quebra=11.5<=at<12.5
    if not quebra and at<19.5:
        add(at,kick,.62);i=int(at*R);w=int(.3*R);duck[i:i+w]=np.minimum(duck[i:i+w],(.35+.65*np.linspace(0,1,w))[:len(duck[i:i+w])])
        if b%2:add(at,clap,.16)
        add(at+.25,hat,.13,.25);add(at+.125,hat,.05,-.3);add(at+.375,hat,.05,-.3)
        for o in(.25,.375 if b%2 else .25):add(at+o,bass(ac[0]-12+12*(ac[0]<43)),.17)
    if at<19.5:
        for j,o in enumerate((0,.125,.25,.375)):
            if (b*4+j)%16 in(0,3,6,8,11,14):add(at+o,pluck(ac[1][(b+j)%4]+12),.12,.35*(-1)**j)
P=np.zeros(N)
for k in range(11):
    s=pad(A[k%4][1],2.15);i=int(k*2*R);n=min(len(s),N-i);P[i:i+n]+=s[:n]*.13
L+=P;Rr+=P;
for v in(L,Rr):pass
wsh=x(.5);w=filt(rng.normal(size=len(wsh)),500,6000)*np.sin(np.pi*wsh/.5)**3
S=lambda v:v*duck*.35+v*.65
L,Rr=S(L),S(Rr)
for cte in(2.5,4,5.5,7,8.5,10,11.5,16.5):add(cte-.2,w,.2 if cte<11 else .3,.2*(-1)**int(cte*2))
k=x(.05);add(14.35,np.sin(2*np.pi*1400*k)*np.exp(-90*k),.3)
for j,n in enumerate((76,81)):add(14.6+j*.09,pluck(n,.6),.2)
for n in(57,64,69,72):add(19.5,pluck(n,1),.16)
st=np.stack([L,Rr],1);env=np.minimum(1,(T-t)/.7)[:,None]*np.minimum(1,(t+.01)/.02)[:,None];st=np.tanh(st*1.15)*env;st*=.85/np.abs(st).max()
W=os.path.join(tempfile.mkdtemp(),'som.wav')
with wave.open(W,'wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(R);f.writeframes((st*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i',W,'-af','loudnorm=I=-15:TP=-1.5:LRA=9','-ar','44100','-c:a','aac','-b:a','160k',os.path.join(os.path.dirname(os.path.abspath(__file__)),'som-animacao.m4a')],check=True)
