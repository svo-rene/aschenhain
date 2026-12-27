"""Instrumente aus freien Aufnahmen (CC0) laden: KL.ton(instrument, midi, laut) → Stereo-Array 44100 Hz"""
import glob,os,re,subprocess,numpy as np,pickle
SR=44100;B=os.path.dirname(os.path.abspath(__file__))+'/klang/';V=B+'vsco/'
def lies(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,dtype=np.float32).reshape(-1,2).copy()
def onset(a,th=.04):
    m=np.abs(a).max(1);p=m.max()
    if p<=0:return a
    i=int(np.argmax(m>p*th));i=max(0,i-60);a=a[i:].copy();n=min(60,len(a));a[:n]*=np.linspace(0,1,n)[:,None];return a
def hoehe(a,nah=None):
    """Grundfrequenz als MIDI-Zahl (Autokorrelation in der klingenden Mitte)"""
    x=a.mean(1);s=int(.06*SR);x=x[s:s+int(.35*SR)]
    if len(x)<4000:return None
    x=x-x.mean();x=x*np.hanning(len(x));F=np.fft.rfft(x,len(x)*2);r=np.fft.irfft(np.abs(F)**2)[:len(x)];r/=r[0]+1e-12
    lo,hi=int(SR/2500),int(SR/38);k=np.arange(len(r));r=r/(1-k/len(x)*.9+1e-9);seg=r[lo:min(hi,len(r)//1)]
    mx=seg.max();c=[i for i in range(1,len(seg)-1) if seg[i]>seg[i-1] and seg[i]>=seg[i+1] and seg[i]>mx*.88]
    if not c:return None
    i=c[0]+lo;y0,y1,y2=r[i-1],r[i],r[i+1];d=(y0-y2)/(2*(y0-2*y1+y2)+1e-12);return 69+12*np.log2(SR/(i+d)/440)
NN={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def klasse(n):
    n=n.lower();return (NN[n[0]]+(1 if '#' in n else -1 if len(n)>1 and n[1]=='b' else 0))%12
# Name: (Muster der Dateien, Regex mit Tonname und Oktave, Oktavversatz des Namens zu MIDI (C4=60 → 0), Regex für leise/laut)
DEF={
 'gitarre':(B+'spanish-classical-guitar/samples/*.flac',r'/([A-G]#?)(\d)\.flac'),
 'okarina':(B+'ocarina1/samples/*.flac',r'/([A-G]#?)(\d)(?:_01)?\.flac'),
 'banjo':(B+'ganjo/Common/Banjo_Common - *.wav',r'- ([A-G]#?)(\d)(?:_\d+)?\.wav'),
 'leier':(B+'cithara-barbarica/Samples/nail/*.wav',r'cithara_([a-g][b#]?)(\d)_'),
 'leierw':(B+'cithara-barbarica/Samples/finger/*.wav',r'cithara_([a-g][b#]?)(\d)_'),
 'pferd':(B+'Karoryfer.HorsePulse/Samples/f/*.wav',r'/([a-g][b#]?)(\d)_f'),
 'harfe':(V+'Strings/Harp/*.wav',r'KSHarp_([A-G]#?)(\d)_'),
 'bass':(V+'Strings/Solo Contrabass/Pizz/*v1*.wav',r'Pizz_([A-G]#?)(\d)_'),
 'cspic':(V+'Strings/Cello Section/spic/*v2*.wav',r'spic_([A-G]#?)(\d)_'),
 'cpizz':(V+'Strings/Cello Section/pizzT/*v2*.wav',r'pizzT_([A-G]#?)(\d)_'),
 'cello':(V+'Strings/Cello Section/susvib/*v1*.wav',r'susvib_([A-G]#?)(\d)_'),
 'vaspic':(V+'Strings/Viola Section/spic/*v2*.wav',r'spic_([A-G]#?)(\d)_'),
 'vspic':(V+'Strings/Violin Section/Spic/*v2*.wav',r'Spic_([A-G]#?)(\d)_'),
 'geigen':(V+'Strings/Violin Section/susVib/*v2*.wav',r'susVib_([A-G]#?)(\d)_'),
 'geigenl':(V+'Strings/Violin Section/susVib/*v1*.wav',r'susVib_([A-G]#?)(\d)_'),
 'horn':(V+'Brass/F Horn/sus/*v2*.wav',r'sus_([A-G]#?)(\d)_'),
 'hornk':(V+'Brass/F Horn/stac/*v2*.wav',r'stac_([A-G]#?)(\d)_'),
 'floete':(V+'Woodwinds/Flute/susvib/*.wav',r'susvib_([A-G]#?)(\d)_'),
 'floetek':(V+'Woodwinds/Flute/stac/*v2*.wav',r'stac_([A-G]#?)(\d)_'),
 'oboe':(V+'Woodwinds/Oboe/Vib/*v1*.wav',r'Vib_([A-G]#?)(\d)_'),
 'glock':(V+'Percussion/Glock/*.wav',r'medium_([A-G]#?)(\d)'),
 'marimba':(V+'Percussion/Marimba/*.wav',r'Outrigger_([A-G]#?)(\d)_'),
}
W=B+'world-percussion/samples/';P1=V+'VSCO 1 Percussion/'
TROM={'doom':W+'Darbuka/doom*','ka':W+'Darbuka/[!d]*','cajon':W+'CajonFlamenco/1*','cajonh':W+'CajonFlamenco/2*','schelle':W+'Tambourine/0[1-4]*','maraca':W+'Maracas/01*','ei':W+'EggShaker/*','klatsch':W+'HandClap/*','kasta':W+'Castanets/*',
 'riese':P1+'drums/other/ethnic/giant/mallet/*_f*','rieseh':P1+'drums/other/ethnic/giant/hand/*hit_f*','rand':P1+'drums/other/ethnic/giant/*rim*','tenor':P1+'drums/tenor/tenor_lower/tenor_ff_*','tenorh':P1+'drums/tenor/tenor_higher/*ff_*','log0':P1+'varWood/log_drum/slitdrum0_ff*','log1':P1+'varWood/log_drum/slitdrum1_ff*','log2':P1+'varWood/log_drum/slitdrum2_ff*','becken':P1+'varMetal/Cymbals/susp/susp_hit_hardmall_mf*','anschw':P1+'varMetal/Cymbals/susp/*roll*','bongo1':W+'Bongos/1_*','bongo2':W+'Bongos/2_*','conga':W+'Conga/*','pauke':V+'Percussion/Timpani/Timpani1_Hit_v3*'}
def laden():
    f=B+'inst.pkl'
    if os.path.exists(f):return pickle.load(open(f,'rb'))
    from concurrent.futures import ThreadPoolExecutor as T
    I={};D={};ex=T(4)
    for n,(g,rx) in DEF.items():
        L=[(p,re.search(rx,p)) for p in sorted(glob.glob(glob.escape(os.path.dirname(g))+'/'+os.path.basename(g)))];L=[(p,m) for p,m in L if m]
        # höchstens drei Varianten je Ton
        c={};K=[]
        for p,m in L:
            k=m[1].lower()+m[2];c[k]=c.get(k,0)+1
            if c[k]<=3:K.append((p,m))
        A=list(ex.map(lambda q:onset(lies(q[0])[:int(SR*7)]),K));I[n]={}
        for (p,m),a in zip(K,A):
            h=hoehe(a);pc=klasse(m[1]);nom=12*(int(m[2])+1)+pc
            I[n].setdefault(nom,[]).append((a,h))
    for n,g in TROM.items():
        L=sorted(glob.glob(glob.escape(os.path.dirname(g))+'/'+os.path.basename(g)))[:8];D[n]=[onset(a)[:int(SR*(5 if n in('becken','anschw') else 2.2))] for a in ex.map(lies,L)]
    pickle.dump((I,D),open(f,'wb'));return I,D
if __name__=='__main__':
    I,D=laden()
    for n,q in I.items():
        off=[round(h-k,2) for k,L in q.items() for a,h in L if h];oc=sorted({round(x/12)*12 for x in off});fe=[round(x-12*round(x/12),2) for x in off]
        print(f"{n:9} {len(q):3} Töne {min(q)}–{max(q)} Oktavversatz {[(o,sum(round(x/12)*12==o for x in off)) for o in oc]} Abweichung {np.median(fe):+.2f} max {max(map(abs,fe)):.2f} Länge {np.mean([len(a) for L in q.values() for a,_ in L])/SR:.1f}s Spitze {np.median([np.abs(a).max() for L in q.values() for a,_ in L]):.2f}")
    for n,L in D.items():print(f"{n:9} {len(L)} Schläge Spitze {[round(float(np.abs(a).max()),2) for a in L][:4]}")
