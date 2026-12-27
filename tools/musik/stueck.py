"""Alte Tanzmelodien mit echten Instrumenten setzen und rendern (numpy, scipy, ffmpeg nötig).
Vorher die Aufnahmen neben diese Datei nach klang/ holen (alle CC0): sgossner/vsco-2-ce → klang/vsco, freepats/spanish-classical-guitar,
freepats/world-percussion, freepats/ocarina1, sfzinstruments/ganjo, sfzinstruments/cithara-barbarica, sfzinstruments/Karoryfer.HorsePulse.
  python3 stueck.py alle        → mus3/<name>_{a,b}.wav (a Grundspur, b Kampfspur)
  ffmpeg -i mus3/w0_a.wav -b:a 72k -ar 32000 ../../musik/w0_a.mp3      (b-Spuren: -ac 1 -b:a 48k)
Ändert sich die Länge eines Stücks, muss LEN in musik.js angepasst werden. """
import sys,re,zlib,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
from klang import laden,SR
I,D=laden();OFF={'banjo':-12,'pferd':-12,'bass':12,'cspic':12,'cpizz':12,'cello':12,'vaspic':12,'vspic':12,'geigen':12,'geigenl':12,'horn':12,'hornk':12,'floete':12,'floetek':12,'oboe':12,'glock':12,'marimba':12}
KL={}
for n,q in I.items():
    KL[n]={}
    for k,L in q.items():
        z=k+OFF.get(n,0)
        for a,h in L:
            m=h if h and abs(h-z)<.75 else z
            s=a[int(.03*SR):int(.45*SR)].mean(1);r=np.sqrt((s**2).mean())+1e-6
            KL[n].setdefault(z,[]).append((a*(.12/r),m))
TR={n:[a*(.8/np.abs(a).max()) for a in L] for n,L in D.items() if L}
LANG={'cello','geigen','geigenl','horn','floete','oboe','okarina'};VOR={'cello':.07,'geigen':.09,'geigenl':.09,'horn':.03,'floete':.04,'oboe':.04,'okarina':.015}
rng=np.random.default_rng(7);CACHE={}
def ton(n,m,d,v):
    """ein Ton: Aufnahme mit dem nächsten Tonhöhenabstand, umgerechnet; d Sekunden"""
    q=KL[n];z=min(q,key=lambda k:abs(k-m)+(.3 if k>m else 0));V=q[z];a,h=V[rng.integers(len(V))];f=2**((m-h)/12);kl=n not in LANG
    L=int(min(len(a)/f-2,(d+(1.4 if kl else .16))*SR));x=np.arange(L)*f;i=x.astype(int);t=(x-i)[:,None];o=a[i]*(1-t)+a[np.minimum(i+1,len(a)-1)]*t
    r=int((.35 if kl else .14)*SR);r=min(r,L//2);e=np.ones(L);s=int(d*SR) if not kl else L-r;s=min(s,L-r);e[s:s+r]=np.cos(np.linspace(0,np.pi/2,r))**2;e[s+r:]=0
    return o*e[:,None]*v
class Spur:
    def __init__(s,L):s.t=np.zeros((L,2),np.float32);s.h=np.zeros((L,2),np.float32)
    def leg(s,a,t,g=1,pan=0,hall=.25):
        i=int(t*SR)
        if i<0:a=a[-i:];i=0
        a=a[:max(0,len(s.t)-i)]
        if not len(a):return
        l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414;b=a*np.array([l,r])*g;s.t[i:i+len(a)]+=b;s.h[i:i+len(a)]+=b*hall
def hallraum(sek=1.9):
    n=int(sek*SR);g=np.random.default_rng(3);x=g.standard_normal((n,2))*np.exp(-np.arange(n)/SR*6.9/sek)[:,None];x[:int(.012*SR)]=0;x=sosfilt(butter(2,[180,5200],'band',fs=SR,output='sos'),x,axis=0);return x/np.sqrt((x**2).sum(0))
IR=hallraum()
# ---------- Noten: ABC-Kurzschrift ----------
def abc(s,vz,L=1):
    """→ [(Beginn, Dauer, midi)] in Einheiten; vz = {'B':-1,…} Vorzeichen; Pickup beginnt negativ mit '~n~'"""
    o=[];t=0.
    for pre,acc,n,ok,le,bi in re.findall(r"(~)?([\^_=]?)([A-Ga-gz])([,']*)(\d*(?:/\d*)?)(-?)",s.replace('|',' ')):
        if le=='':d=1.
        elif '/' in le:
            a,b=le.split('/');d=float(a or 1)/float(b or 2)
        else:d=float(le)
        d*=L
        if n!='z':
            u=n.upper();m=60+{'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[u]+(12 if n.islower() else 0)+12*ok.count("'")-12*ok.count(',')
            m+={'^':1,'_':-1,'=':0}.get(acc,vz.get(u,0)) if acc else vz.get(u,0);o.append([t,d,m])
        t+=d
    return o,t
def akk(s):
    n=re.match(r'([A-G][b#]?)(m?)(5?)',s);r=({'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[n[1][0]]+(n[1][1:]=='#')-(n[1][1:]=='b'))%12;return r,(None if n[3] else 3 if n[2] else 4)
def lage(ak,tief=40,n=6):
    """Griff von unten: Grundton, Quinte, Oktave, Terz, Quinte, Oktave"""
    r,te=ak;b=tief+(r-tief)%12;L=[b,b+7,b+12]+([b+12+te] if te else [b+19])+[b+19,b+24];return L[:n]
# ---------- Setzen ----------
def setze(S):
    """S: v = Schläge (Schritte) pro Minute, T = Schritte je Takt, teile = {Name:(Noten, Akkorde je halbem Takt oder Takt)}, form = [(Teil, {…})]"""
    sek=60/S['v'];T=S['T'];tk=sek*T;tr=S.get('tr',0);n=sum(len(S['teile'][f[0]][1]) for f in S['form']);Lg=int((n*tk+3)*SR);A,B=Spur(Lg),Spur(Lg);N=[]
    zeit=lambda t:t*sek
    mix=dict(git=.5,lead=.62,zwei=.36,bass=.62,fl=.16,tr=.5,o1=.42,o2=.3,horn=.4,ktr=.72);mix.update(S.get('mix',{}))
    tt=0.
    for fi,(name,o) in enumerate(S['form']):
        noten,ak=S['teile'][name];nb=len(ak)
        for b in range(nb):
            t0=tt+b*T;C=ak[b] if isinstance(ak[b],list) else [ak[b]];teil=T/len(C)
            for ci,c in enumerate(C):
                a=akk(c);a=((a[0]+tr)%12,a[1]);ts=t0+ci*teil;letzt=b==nb-1
                # Gitarre, Leier oder Harfe
                if o.get('git',1):
                    ins=o.get('gi',S['gi']);P=o.get('gp',S['gp']);G=lage(a,S.get('gt',43 if ins!='leier' else 52));stp=T/len(P);i0=int(ci*teil/stp);i1=int((ci+1)*teil/stp)
                    for i in range(i0,i1):
                        z=P[i];t=zeit(t0+i*stp)+rng.normal(0,.004);ak_=1.12 if i==0 else 1.
                        if z=='.':continue
                        if z in 'xu':
                            Q=G if z=='x' else G[::-1][:4]
                            for j,m in enumerate(Q):A.leg(ton(ins,m,stp*sek*2.2,.5*ak_*(1 if z=='x' else .7)),t+j*.011,mix['git'],-.35,.22)
                        else:A.leg(ton(ins,G[int(z)],stp*sek*3,(.95 if i%3==0 else .75)*ak_),t,mix['git'],-.35+.05*int(z),.25)
                # Bass
                P=o.get('bp',S['bp']);stp=T/len(P)
                if o.get('bass',1):
                    r=28+(a[0]-28)%12
                    if r>36:r-=12
                    r=r if r>=28 else r+12
                    for i in range(int(ci*teil/stp),int((ci+1)*teil/stp)):
                        z=P[i]
                        if z!='.':A.leg(ton('bass',r+{'0':0,'5':7,'8':12,'4':-5}[z],stp*sek*1.6,1 if i==0 else .8),zeit(t0+i*stp)+rng.normal(0,.003),mix['bass'],0,.06)
                # Liegeton der Streicher
                if o.get('fl',1):
                    r=48+(a[0]-48)%12
                    for m,p in ((r-12,-.2),(r-5 if r-5>=43 else r+7,.25)):A.leg(ton('cello' if m<60 else 'geigenl',m,teil*sek*1.02,.9),zeit(ts)-VOR['cello'],mix['fl']*o.get('fl',1),p,.5)
                # Kampf: kurze Streicher
                P=S['op'];stp=T/len(P);r=36+(a[0]-36)%12
                for i in range(int(ci*teil/stp),int((ci+1)*teil/stp)):
                    z=P[i]
                    if z=='.':continue
                    m=r+{'0':0,'5':7,'8':12,'3':(a[1] or 7)}[z];v=(1.15 if i==0 else 1 if i%(len(P)//2)==0 else .8)
                    B.leg(ton('cspic',m,.2,v),zeit(t0+i*stp)+rng.normal(0,.004),mix['o1'],-.25,.2);B.leg(ton('vaspic',m+12,.2,v),zeit(t0+i*stp)+rng.normal(0,.004),mix['o2'],.3,.25)
                if b==0 and ci==0 or S.get('hornT') and b%2==0 and ci==0:
                    for m in (r,r+7):B.leg(ton('horn',m+(12 if m<45 else 0),min(1.6,tk*.8),1),zeit(ts)-.03,mix['horn'],.15,.5)
            # Trommeln
            def trom(sp,TP,g,fuell):
                for k,P in TP.items():
                    stp=T/len(P)
                    for i,z in enumerate(P):
                        if z=='.':continue
                        L=TR[k];sp.leg(L[rng.integers(len(L))]*(int(z)/9*rng.uniform(.88,1.06)),zeit(t0+i*stp)+rng.normal(0,.004),g*S.get('tg',{}).get(k,1),{'schelle':.4,'maraca':.45,'ei':-.45,'ka':.2,'kasta':-.4,'tenorh':.25,'tenor':-.15,'log1':-.3,'log2':.35,'bongo1':.3,'bongo2':-.3}.get(k,0),.16)
                if fuell and b==nb-1:
                    k=S.get('fill','tenor')
                    for j in range(4):sp.leg(TR[k][rng.integers(len(TR[k]))]*(.4+.15*j),zeit(t0+T-(4-j)*T/16),g*.8,-.3+.2*j,.2)
            if o.get('tr',1):trom(A,o.get('tp',S['tp']),mix['tr'],False)
            trom(B,S['kp'],mix['ktr'],True)
        B.leg(TR['becken'][0],zeit(tt),.25,.3,.4)
        # Melodie
        for ins,okt,g,pan in o.get('m',[]):
            for ti,(t,d,m) in enumerate(noten):
                h=m+tr+okt;s=d*sek;tz=zeit(tt+t)+rng.normal(0,.005);v=1.08 if abs(t%(T/2))<1e-6 else .92;g_=mix['lead']*g*{'oboe':1.35,'okarina':1.4,'geige':1.28,'floete':1.2,'leier':.86,'gitarre':.92}.get(ins,1)
                if ins=='geige':
                    A.leg(ton('vspic',h,.16,v*.8),tz,g_*.8,pan,.35)
                    if s>.2:A.leg(ton('geigen',h,s*.98,v*.85),tz-VOR['geigen']*.7,g_,pan,.45)
                elif ins=='floete':
                    if s<.24:A.leg(ton('floetek',h,s,v),tz-.01,g_*.9,pan,.45)
                    else:A.leg(ton('floete',h,s*.97,v),tz-VOR['floete'],g_,pan,.5)
                else:A.leg(ton(ins,h,s*(.95 if ins in LANG else 1),v),tz-VOR.get(ins,0),g_,pan,.4)
                N.append((round(tz,3),h,ins))
        if o.get('terz'):  # zweite Stimme: nächster Akkordton unter der Melodie auf den Schwerpunkten
            ins,g,pan=o['terz']
            for t,d,m in noten:
                if t<0 or t%(T/4)>1e-6:continue
                b=int(t//T)
                if b>=nb:continue
                C=ak[b] if isinstance(ak[b],list) else [ak[b]];c=akk(C[int((t%T)/(T/len(C)))]);r,te=c;K=[(r+x+tr)%12 for x in (0,te or 7,7)];h=m+tr+o.get('to',0)-3
                while h%12 not in K:h-=1
                A.leg(ton(ins,h,max(d,T/4)*sek*.95,.9),zeit(tt+t)-VOR.get(ins,0),mix['zwei']*g,pan,.45)
        tt+=nb*T
    W=[]
    for sp in (A,B):
        x=sp.t+np.stack([fftconvolve(sp.h[:,c],IR[:,c])[:len(sp.h)] for c in (0,1)],1)*.55;x=sosfilt(butter(2,38,'high',fs=SR,output='sos'),x,axis=0);W.append(x)
    return W,n*tk,N
MOL={'B':0};GD={'B':-1};EM={'F':1}
STK={}
def st(nr,**k):STK[nr]=k
# Lager: Nonesuch (Playford 1651)
A_=abc('ecde|cB/c/Ae|ecde|c2c e|ecde|cB/c/Ae|ecde|c2A2',MOL)[0];B_=abc('BGAB|cB/c/AB|BGAB|c2AB|BGAB|cB/c/AB|BGAB|c2A2',MOL)[0]
st('lager',v=104,T=4,gi='gitarre',gp='01324132',bp='0..5',op='0.5.8.5.',tp={'ei':'2.1.2.1.','rieseh':'4...2...'},kp={'riese':'7...4...'},mix=dict(git=.62,tr=.32,lead=.55),
 teile={'V':([],['Am','Am','G','Am']),'A':(A_,['Am','Am','Am','C','Am','Am','G','Am']),'B':(B_,['Em','Am','Em','Am','Em','Am','G','Am'])},
 form=[('V',{'tr':0,'fl':.6}),('A',{'m':[('okarina',12,.75,.2)]}),('B',{'m':[('okarina',12,.75,.2)]}),('V',{'gi':'harfe','gp':'02435342'}),('A',{'m':[('leier',12,.8,.3)],'terz':('cello',.8,-.3),'to':-12}),('B',{'m':[('floete',0,.8,.2)],'terz':('geigenl',.7,-.3)})])
# 0 Blumenwiese: Black Nag (Playford 1670)
A_=abc('A3BA2B3AB2|c3Bc2B2c2d2|e3dc2B3AB2|A6z6',MOL)[0];B_=abc('B2G2E2B2G2E2|B2G2E2B2G2E2|e2c2A2e2c2A2|e2c2A2e2c2A2|B2G2E2B2G2E2|B2G2E2B2c2d2|e3dc2B3cB2|A6z6',MOL)[0]
AA=[['Am','Em'],['Am','G'],['Am','G'],['Am','Am']];BB=[['Em','Em'],['Em','Em'],['Am','Am'],['Am','Am'],['Em','Em'],['Em','G'],['Am','Em'],['Am','Am']];VV=[['Am','Am'],['G','G'],['F','G'],['Am','Am']]
st('w0',v=600,T=12,gi='gitarre',gp='x.u.u.x.u.u.',bp='0...5.0...5.',op='0.5.8.0.5.8.',tp={'cajon':'8.....5.....','cajonh':'....4.....6.','schelle':'2.1.2.2.1.2.'},kp={'riese':'9.....7...5.','tenorh':'..4.6...4.6.','ka':'5.3.5.5.3.5.'},
 teile={'V':([],VV),'A':(A_,AA),'B':(B_,BB)},mix=dict(git=.42),
 form=[('V',{'gp':'0.2.3.4.3.2.','fl':.7}),('A',{'m':[('floete',12,.8,.2)]}),('A',{'m':[('floete',12,.8,.2)],'terz':('geigenl',.8,-.3)}),('B',{'m':[('geige',0,.8,.15)]}),('V',{'gi':'leier','gp':'0.2.3.4.3.2.'}),('A',{'m':[('leier',12,.9,.25)]}),('A',{'m':[('geige',0,.75,.1),('leier',12,.5,.3)]}),('B',{'m':[('floete',0,.8,.2),('leier',0,.6,-.2)],'terz':('geigenl',.7,-.4)})])
# 1 Herbstwald: Schottischer Branle (Arbeau 1589)
A_=abc('GABG|ABc2|cBAG|Bcd2|dfed|cBAG|GABG|ABc2|cBAG|Bcd2|cBAG|AFG2',GD)[0];B_=abc('d2de|fgfe|d2d2|cBA2|d2cB|A2G2|d2de|fgfe|d2d2|cBAG|AFG2|G4',GD)[0]
st('w1',v=236,T=4,gi='gitarre',gp='x.xux.xu',bp='0.50',op='0.580.58',tp={'rieseh':'7...4.5.','bongo1':'..3...4.','schelle':'..3...3.'},kp={'riese':'9..6..8.','tenor':'..5...5.','ka':'5.535.53'},
 teile={'V':([],['Gm','F','C','Gm']),'A':(A_,['Gm','F',['F','Gm'],'Gm',['Gm','Bb'],['F','Gm'],'Gm','F',['F','Gm'],'Gm',['F','Gm'],['F','Gm']]),'B':(B_,['Gm','Bb','Gm','F','Gm',['F','Gm'],'Gm','Bb','Gm',['F','Gm'],['F','Gm'],'Gm'])},
 form=[('V',{'gp':'0243.243','tr':0}),('V',{'gp':'0243.243'}),('A',{'m':[('geige',0,.85,.15)]}),('B',{'m':[('geige',0,.85,.15),('floete',12,.4,.35)]}),('V',{'gi':'leier','gp':'02432432'}),('A',{'m':[('leier',12,.9,.25)],'fl':.6}),('B',{'m':[('floete',12,.8,.2)],'terz':('geigenl',.8,-.3)}),('A',{'m':[('geige',0,.8,.1),('leier',12,.5,.3)],'terz':('horn',.7,-.2),'to':-12})])
# 2 Wurzelwald: Goddesses (Playford 1651)
A_=abc('AAcB/A/|BBdA/B/|AAcB/A/|eee2',MOL)[0];B_=abc('gec3/2e/|dBG3/2B/|cAG3/2B/|AAA2',MOL)[0]
AA=['Am','G','Am','Em'];BB=['C','G',['Am','Em'],'Am']
st('w2',v=190,T=4,gi='gitarre',gp='0.2.4.3.0.3.4.2.',bp='0..05.8.',op='0.080.58',fill='log1',tg={'log0':1.1},tp={'log0':'8..5..6.8..5.6..','log1':'..4...5...4...5.','maraca':'3.2.3.2.3.2.3.2.','rieseh':'5.......3.......'},kp={'riese':'9.....7.8.....6.','conga':'..5.6..5..5.6.55','tenor':'....7.......7...'},
 teile={'V':([],['Am','Am','G','Am']),'A':(A_,AA),'B':(B_,BB)},
 form=[('V',{'fl':.6}),('A',{'m':[('okarina',12,.8,.2)]}),('A',{'m':[('okarina',12,.8,.2)]}),('B',{'m':[('okarina',12,.8,.2)],'terz':('marimba',.9,-.3)}),('B',{'m':[('okarina',12,.8,.2)],'terz':('marimba',.9,-.3)}),('V',{'gi':'marimba','gp':'0.2.3.4.2.3.4.3.'}),('V',{'gi':'marimba','gp':'0.2.3.4.2.3.4.3.'}),('A',{'m':[('gitarre',0,.9,.25)]}),('A',{'m':[('gitarre',0,.9,.25),('floete',12,.45,-.2)]}),('B',{'m':[('floete',0,.85,.2)],'terz':('geigenl',.8,-.3)}),('B',{'m':[('floete',0,.8,.2),('gitarre',0,.6,.2)],'terz':('geigenl',.8,-.3)})])
# 3 Burgland: Schiarazula Marazula (Mainerio 1578)
A_=abc('d2c2d2c2|B2B2B2A2|G2F2G2A2|G2G2G2d2|d2c2d2c2|B2B2B2A2|G2F2G2A2|G2G2G2cB',GD)[0];B_=abc('A2G2A2B2|A2G2A2dc|B2G2G2^F2|G2G2G2cB|A2G2A2B2|A2G2A2dc|B2G2G2^F2|G6z2',GD)[0]
st('w3',v=330,T=8,gi='gitarre',gp='x.x.xuxu',bp='0...0.5.',op='0.0.5.80',hornT=1,tp={'tenor':'6..34.4.','schelle':'..3...3.','rieseh':'6...5...'},kp={'riese':'9..79...','tenor':'5.557.77','tenorh':'..6...66'},
 teile={'V':([],['Gm','F','Eb','F']),'A':(A_,['Gm','Gm','F','Gm','Gm','Gm','F','Gm']),'B':(B_,['F','F',['Gm','D5'],'Gm','F','F',['Gm','D5'],'Gm'])},
 form=[('V',{'gp':'0.2.4.2.'}),('A',{'m':[('oboe',0,.85,.2)]}),('B',{'m':[('oboe',0,.85,.2)],'terz':('horn',.8,-.2),'to':-12}),('V',{}),('A',{'m':[('horn',-12,.9,.0),('leier',12,.5,.3)]}),('B',{'m':[('geige',0,.8,.15)],'terz':('horn',.9,-.2),'to':-12})])
# 4 Leuchtgrotte: Cantiga 119 (Alfons X., 13. Jh.)
Z1='c2cc2A|c2cc2d|e2dcBA|G3G2A|B2BB2A|B2BB2A|c2c/B/A2G|A3A3';Z2='e2ed2f|g2fe2d|c2BA2G|c3c3|e2ed2f|g2fe2d|c2BA2G|A3A3'
A_=abc(Z1,EM)[0];B_=abc(Z2,EM)[0];AA=['Am','Am','Am','G','Em','Em','Am','Am'];BB=['Am','Em','Am','C','Am','Em',['Am','Em'],'Am']
st('w4',v=330,T=6,gi='harfe',gp='024354',bp='0..5..',op='0.5080',gt=45,tp={'rieseh':'5..3.2','ei':'2.12.1'},kp={'riese':'9..7.6','ka':'5.35.3','tenor':'...6.5'},mix=dict(git=.55,fl=.22),
 teile={'V':([],['Am','Am','G','Am']),'A':(A_,AA),'B':(B_,BB)},
 form=[('V',{'tr':0}),('A',{'m':[('floete',0,.8,.2)]}),('B',{'m':[('floete',0,.8,.2)],'terz':('geigenl',.7,-.3)}),('V',{'m':[]}),('A',{'m':[('glock',12,.45,.3),('harfe',0,.7,.2)]}),('B',{'m':[('geige',0,.7,.1),('glock',12,.3,.35)],'terz':('cello',.8,-.3),'to':-12}),('A',{'m':[('floete',0,.8,.2)],'terz':('harfe',.9,-.3)})])
# 5 Schneepass: Chestnut (Playford 1651)
A_=abc('Aedc|B3/2A/^GE|ABcc|dc/d/e2',MOL)[0];B_=abc('ee/f/gf/e/|dd/e/fe/d/|eeed/c/|d3/2c/c2|ef/e/f/e/d/c/|de/d/e/d/c/B/|cAAd|B3/2A/A2',MOL)[0]
AA=['Am','E',['Am','C'],['Dm','E']];BB=['Am','G',['Am','C'],['G','C'],['Am','F'],'G',['Am','Dm'],['Em','Am']]
st('w5',v=172,T=4,gi='gitarre',gp='01324132',bp='0.5.',op='0.580.58',tp={'schelle':'5.3.5.3.','rieseh':'5...3...'},kp={'riese':'9...7..6','schelle':'6.4.6.4.','tenor':'..6...66'},
 teile={'V':([],['Am','G','F','E']),'A':(A_,AA),'B':(B_,BB)},
 form=[('V',{'gi':'harfe','gp':'02435342','tr':0}),('A',{'m':[('floete',12,.75,.2)]}),('A',{'m':[('floete',12,.75,.2),('glock',12,.3,.35)]}),('B',{'m':[('floete',0,.8,.2),('glock',12,.3,.35)]}),('V',{'gi':'harfe','gp':'02435342'}),('A',{'m':[('leier',12,.85,.25)],'terz':('cello',.8,-.3),'to':-12}),('A',{'m':[('geige',0,.8,.1)],'terz':('cello',.8,-.3),'to':-12}),('B',{'m':[('geige',0,.8,.1),('glock',12,.3,.35)],'terz':('geigenl',.7,-.3)})])
# 6 Ruinen: Belle qui tiens ma vie (Arbeau 1589)
A_=abc('G2G^F|GAB2|BdcB|BAB2|G2G^F|GAB2|BdcB|BAB2',GD)[0];B_=abc('B2AA|GG^F2|D2E/F/G|G^FG2|B2AA|GG^F2|D2E/F/G|G^FG2',GD)[0]
AA=[['Gm','D5'],['Gm','Bb'],['Bb','C'],['Bb','Bb']]*2;BB=[['Bb','F'],['Gm','D5'],['Bb','C'],['D5','Gm']]*2
st('w6',v=132,T=4,gi='leier',gp='02432432',bp='0.0.',op='0.0080.8',hornT=1,tp={'tenor':'6..34.4.','rieseh':'7.......'},kp={'riese':'9...8.7.','tenor':'7.557.55','pauke':'9.......'},mix=dict(fl=.26,git=.42),
 teile={'V':([],['Gm','F','Eb','D']),'A':(A_,AA),'B':(B_,BB)},
 form=[('V',{}),('A',{'m':[('oboe',0,.8,.2)]}),('B',{'m':[('oboe',0,.8,.2)],'terz':('cello',.9,-.3),'to':-12}),('V',{'gi':'gitarre','gp':'x...x.xu'}),('A',{'m':[('geige',0,.85,.1)],'terz':('horn',.8,-.2),'to':-12,'gi':'gitarre'}),('B',{'m':[('geige',0,.85,.1)],'terz':('cello',.9,-.3),'to':-12,'gi':'gitarre'})])
# 7 Wüste: Saltarello (London, 14. Jh.)
E1='BcBA BcGA'.replace(' ','');A_=abc('e2A2e2A2|e2A2e4|d2BcdcBc|A2e2A4|A2B2cBcB|G2d2G4|A4d3c|BcBABcGA|B4F4|B4c2d2|e2A2e2A2|e2A2e4|d2BcdcBc|A2e2A4|A2B2cBcB|G2d2G4|A4d3c|BcBABABG|A4e4|A4z4',EM)[0]
B_=abc('d2A2d2A2|d2A2dcBc|A2e2A4|A2B2cBcB|d2A2d2A2|d2A2dcBc|A2e2A4|A2B2A4',EM)[0]
AA=['Am','Am','G','Am','Am','G',['Am','D'],'G','Em',['Em','Am'],'Am','Am','G','Am','Am','G',['Am','D'],'G','Am','Am'];BB=['D','D','Am','Am','D','D','Am','Am'];AA=[x+'5' if isinstance(x,str) and len(x)<3 else x for x in AA];AA=[[y.replace('m','')+'5' for y in x] if isinstance(x,list) else x.replace('m','').replace('5','')+'5' for x in AA];BB=[x.replace('m','')+'5' for x in BB]
st('w7',v=440,T=8,gi='gitarre',gp='0.22.0.2',bp='0..5.0..',op='0.080.80',fill='ka',tp={'doom':'8...6...','ka':'..45..53','schelle':'..3...3.'},kp={'riese':'9...8...','doom':'9..69...','ka':'5575.575','kasta':'..5...55'},mix=dict(git=.5,tr=.55),
 teile={'V':([],['A5','A5','G5','A5']),'A':(A_,AA),'B':(B_,BB)},
 form=[('V',{}),('A',{'m':[('leier',12,.95,.2)]}),('B',{'m':[('leier',12,.9,.2),('floete',12,.5,-.2)]}),('V',{'gp':'x.uxu.xu'}),('A',{'m':[('geige',0,.75,.1),('leier',12,.6,.3)],'gp':'x.uxu.xu'}),('B',{'m':[('floete',12,.8,.2)]})])
# 8 Nebelwiesen: Voltate in qua (Guglielmo Ebreo, um 1475)
A_=abc('c2cde2e2|ededc2c2|c2cde2e2|ededc2c2|dddcB2B2|c2B2A4|dddcB2B2|c2B2A4',MOL)[0]
st('w8',v=288,T=8,gi='harfe',gp='02435342',bp='0...5...',op='0.580.58',tp={'rieseh':'6...3...','ei':'3.2.3.2.','conga':'...3..4.'},kp={'riese':'9..7..8.','ka':'5.555.55','tenor':'....7...'},mix=dict(fl=.22),
 teile={'V':([],['Am','F','G','Am']),'A':(A_,['Am','C',['F','Am'],'C','G','Am',['Dm','E5'],'Am'])},
 form=[('V',{'tr':0}),('A',{'m':[('okarina',12,.8,.2)]}),('A',{'m':[('okarina',12,.8,.2)],'terz':('geigenl',.8,-.3)}),('V',{'gi':'gitarre','gp':'x.xuxuxu'}),('A',{'m':[('geige',0,.8,.1)],'gi':'gitarre','gp':'x.xuxuxu'}),('A',{'m':[('geige',0,.7,.1),('leier',12,.7,.3)],'gi':'gitarre','gp':'x.xuxuxu','terz':('cello',.8,-.3),'to':-12})])
# Boss: Tourdion (Arbeau 1589)
A_=abc('B2A2G2c3BA2|G2F2E2F3ED2|B2A2G2c3/2B/2A/2G/2'.split('|')[0]+'|G2F2E2F3ED2|B2A2G2c3BAG|G4F2G4z2',GD)[0];B_=abc('G2G2G2FGABc2|B3AA/G/AB6|B2B2B2ABcBAG|G4F2G4z2',GD)[0]
AA=[['Gm','F'],['C','Dm'],['Gm','F'],['Gm','Gm']];BB=[['Gm','F'],['Gm','Bb'],['Bb','F'],[ 'F','Gm']]
st('boss',v=520,T=12,gi='gitarre',gp='x.xuxux.xuxu',bp='0.0.5.0.0.8.',op='0.0.0.8.8.5.',hornT=1,tp={'riese':'9.....7...5.','cajonh':'..4.5...4.5.','schelle':'3.2.3.3.2.3.'},kp={'riese':'9...7.9...77','tenor':'7.556.7.5566','tenorh':'..6.....6.66','pauke':'9...........'},mix=dict(git=.42,fl=.24,horn=.5,o1=.5,o2=.4),
 teile={'V':([],[['Gm','Gm'],['Eb','F']]*2),'A':(A_,AA),'B':(B_,BB)},
 form=[('V',{}),('A',{'m':[('geige',0,.8,.1),('leier',12,.5,.3)]}),('A',{'m':[('geige',0,.8,.1),('leier',12,.5,.3)],'terz':('horn',.9,-.2),'to':-12}),('B',{'m':[('geige',0,.8,.1)],'terz':('cello',.9,-.3),'to':-12}),('B',{'m':[('geige',0,.8,.1),('floete',12,.5,.3)],'terz':('horn',.9,-.2),'to':-12}),('V',{'gp':'0.2.3.4.3.2.'}),('A',{'m':[('horn',-12,1,0),('leier',12,.6,.3)]}),('A',{'m':[('geige',0,.8,.1),('horn',-12,.7,-.1)]}),('B',{'m':[('geige',0,.85,.1),('leier',12,.5,.3)],'terz':('horn',.9,-.2),'to':-12})])
def schreib(f,x):
    import wave
    w=wave.open(f,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()
def pegel(x):
    """grobe Lautheit: Effektivwert der lauteren Hälfte in dB"""
    h=sosfilt(butter(1,180,'high',fs=SR,output='sos'),x.mean(1));n=SR//5;r=(h[:len(h)//n*n].reshape(-1,n)**2).mean(1);r=np.sort(r)[len(r)//2:];return 10*np.log10(r.mean()+1e-12)
def probe(nr):
    S=STK[nr];h=butter(2,[250,4500],'band',fs=SR,output='sos');o=[]
    for nur in (1,0):
        F=[(n,{**d,**({'git':0,'bass':0,'fl':0,'tr':0,'terz':None} if nur else {'m':[]})}) for n,d in S['form']];(a,b),L,N=setze({**S,'form':F});x=sosfilt(h,a.mean(1));T=S['T']*60/S['v'];t=0;R=[]
        for n,d in S['form']:
            nb=len(S['teile'][n][1]);q=x[int(t*SR):int((t+nb*T)*SR)];R.append(10*np.log10((q**2).mean()+1e-9));t+=nb*T
        o.append(R)
    print(nr,[ (S['form'][i][0]+'/'+'+'.join(m[0] for m in S['form'][i][1].get('m',[])),round(o[0][i]-o[1][i],1)) for i in range(len(o[0])) if S['form'][i][1].get('m')],flush=True)
def eins(nr):
    S=STK[nr];global rng;rng=np.random.default_rng(zlib.crc32(nr.encode()));(a,b),L,N=setze(S);ga=10**((-21-pegel(a))/20);gb=10**((-20.5-pegel(b))/20)
    lim=lambda x:np.tanh(x*1.15)/1.15
    a,b=lim(a*ga),lim(b*gb);schreib(f'mus3/{nr}_a.wav',a);schreib(f'mus3/{nr}_b.wav',b);schreib(f'mus3/{nr}_ab.wav',lim(a*.85+b*.85));print(nr,f'{L:.2f} s',f'Spitze {np.abs(a).max():.2f}/{np.abs(b).max():.2f}',f'Pegel {pegel(a):.1f}/{pegel(b):.1f}',flush=True);return L
if __name__=='__main__':
    Q=list(STK) if sys.argv[1]=='alle' else sys.argv[1:];import json,os;os.makedirs('mus3',exist_ok=True)
    from multiprocessing import Pool
    with Pool(2) as p:R=dict(zip(Q,p.map(eins,Q,chunksize=1)))
    f='mus3/laenge.json';J=json.load(open(f)) if os.path.exists(f) else {};J.update(R);json.dump(J,open(f,'w'))
