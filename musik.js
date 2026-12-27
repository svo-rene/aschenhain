/* Aschenhain – ruhige Musik je Welt. Der Browser spielt sie selbst (Web Audio), es gibt keine Musikdateien.
   MUS.api liefert {welt, stufe, leise}: welt = Aussehen des Akts (0–8), stufe 0 Lager, 1 unterwegs, 2 im Kampf, 3 Boss, leise = Faktor (beim Vorlesen und bei Fragen leiser), null = still.
   Ein Schritt ist eine Achtelnote, 8 Schritte sind ein Takt, 8 Takte ein Teil. Vier Teile wechseln sich ab, damit sich nichts festhört.
   Welt: g Grundton (MIDI), t Tonleiter in Halbtönen, v Tempo (Viertel pro Minute), ak Akkorde (Stufe je Takt), m Instrument, b Begleitung, A/B Melodie über je zwei Takte: Ziffer = Tonstufe, - = halten, . = Pause */
const MUS=(()=>{
const DUR=[0,2,4,5,7,9,11],MOLL=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],LYD=[0,2,4,6,7,9,11],MIX=[0,2,4,5,7,9,10],
WELT=[
 /* 0 Blumenwiese   */{g:60,t:DUR,v:92,ak:[0,4,5,3,0,4,3,4],m:'harfe',b:'zupf',A:'4-2-0-2-4-5-4---',B:'7-6-5-4-5-4-2---'},
 /* 1 Herbstwald    */{g:62,t:DOR,v:84,ak:[0,3,0,6,0,3,4,0],m:'gitarre',b:'zupf',A:'0-2-4---3-2-1---',B:'4-5-6-4-3---2-1-'},
 /* 2 Wurzelwald    */{g:57,t:DOR,v:76,ak:[0,0,3,3,6,6,3,0],m:'floete',b:'tupf',A:'4---3-2-0-----.-',B:'5---4-3-4-----2-'},
 /* 3 Burgland      */{g:55,t:MIX,v:96,ak:[0,6,3,0,0,6,3,4],m:'horn',b:'zupf',A:'0---4---5-4-2---',B:'7---6-5-4---3-4-'},
 /* 4 Leuchtgrotte  */{g:64,t:MOLL,v:68,ak:[0,5,2,6,0,5,3,4],m:'glocke',b:'tupf',A:'4-.-7-.-6-4-2---',B:'9-.-7-.-6-.-4---'},
 /* 5 Schneepass    */{g:65,t:DUR,v:80,ak:[0,2,5,3,0,2,3,4],m:'glocke',b:'zupf',A:'4-4-2-4-7---5-4-',B:'5-4-2-1-2---4---'},
 /* 6 Ruinen        */{g:61,t:MOLL,v:72,ak:[0,5,3,4,0,5,6,0],m:'harfe',b:'tupf',A:'7-6-4---5-4-2---',B:'3-4-5---4-2-1---'},
 /* 7 Wüste         */{g:62,t:[0,1,4,5,7,8,10],v:88,ak:[0,0,1,0,0,3,1,0],m:'gitarre',b:'trab',A:'0-1-2-1-0---4---',B:'5-4-3-2-1---0---'},
 /* 8 Nebelwiesen   */{g:63,t:LYD,v:74,ak:[0,1,0,5,0,1,4,1],m:'floete',b:'zupf',A:'4---5-3-2---1---',B:'7---6-4-5---3---'}],
LAGER={g:60,t:DUR,v:70,ak:[0,3,5,4,0,3,1,4],m:'harfe',b:'zupf',A:'2---4---7-5-4---',B:'5---4-2-1---2---'},
ton=(w,s)=>{const o=Math.floor(s/7);return w.g+12*o+w.t[s-7*o]},hz=m=>440*2**((m-69)/12);
/* Noten eines Schritts: [Instrument, Tonhöhe, Dauer in Schritten, Lautstärke 0–1] */
function noten(w,n,st){const L=[],i=n%8,tk=(n/8|0)%8,teil=(n/64|0)%4,ak=w.ak[tk],K=[ak,ak+2,ak+4],
  /* auf den betonten Zeiten den nächsten Ton des Akkords nehmen, damit es immer zusammenpasst */
  pass=s=>{for(const d of [0,-1,1,-2,2])if(K.some(k=>(k-s-d)%7===0))return s+d;return s};
  if(i===0)for(const k of K)L.push(['flaeche',ton(w,k-7),8.6,st===0?.8:.62]);
  /* Begleitung: gebrochener Akkord */
  if(st<3||i%2===0){const m={zupf:[0,1,2,3,2,1,2,1],tupf:[0,-1,2,-1,1,-1,2,-1],trab:[0,-1,2,1,0,-1,2,-1]}[w.b][i];
    if(m>=0&&!(teil===3&&i%2)&&!(st===0&&i%2))L.push(['zupf',ton(w,[ak,ak+2,ak+4,ak+7][m]),2,i===0?.55:.38])}
  /* Melodie: Teil 1 ganz, Teil 2 nur Begleitung, Teil 3 eine Oktave höher und leiser, Teil 4 nur die Antwort am Ende */
  if(teil===0||teil===2||teil===3&&tk>5){const F=[w.A,w.A,w.B,w.A][tk>>1],p=(tk%2)*8+i,z=F[p];if(z>='0'&&z<='9'){let d=1;while(F[p+d]==='-')d++;
    let s=+z;/* der zweite Durchgang endet auf dem Grundton */if(tk===7&&p>=12)s=ak;if(i%4===0)s=pass(s);L.push([w.m,ton(w,s)+(teil===2&&w.g<62?12:0),d,teil===2?.6:.8])}}
  if(st>=1&&(i===0||i===4&&st<2))L.push(['bass',ton(w,ak)-24,i?2:3,.6]);
  if(st>=2){if(i%2===0&&i)L.push(['bass',ton(w,i===6?ak+4:ak)-24,1.2,.5]);if(i%2)L.push(['rassel',0,1,i===7?.6:.35]);if(i===0||i===4&&st>2)L.push(['trommel',0,1,i?.6:.8])}
  if(st>=3){if(i===3||i===6)L.push(['trommel',5,1,.5]);if(i===0&&tk%2===0)L.push(['horn',ton(w,ak)-12,6,.5])}
  return L}
/* ein Ton: f Form, a Anschlag, h Anteil Halten, l Grenze der Höhen, p Lautstärke, o Obertöne [Faktor, Stärke] */
const INS={harfe:{f:'triangle',a:.004,k:1.5,l:2600,p:.075,o:[[2,.25]]},gitarre:{f:'triangle',a:.004,k:.95,l:2000,p:.085,o:[[2,.35],[3,.12]]},zupf:{f:'triangle',a:.005,k:.8,l:1500,p:.05},
  glocke:{f:'sine',a:.004,k:2.4,l:5000,p:.06,o:[[2.76,.22],[5.4,.07]]},floete:{f:'sine',a:.07,h:1,l:2200,p:.062,o:[[2,.16],[3,.05]]},horn:{f:'triangle',a:.09,h:1,l:900,p:.075,o:[[2,.3]]},
  flaeche:{f:'triangle',a:.9,h:1,l:750,p:.03,o:[[1.004,1]]},bass:{f:'triangle',a:.012,h:1,l:420,p:.1}};
let RAU=null;
function spiel(c,ziel,echo,[ins,mi,d,v],t,sek){
  if(ins==='trommel'||ins==='rassel'){const q=c.createGain();q.connect(ziel);
    if(ins==='trommel'){const o=c.createOscillator();o.frequency.setValueAtTime(95+mi*8,t);o.frequency.exponentialRampToValueAtTime(48+mi*4,t+.12);q.gain.setValueAtTime(.13*v,t);q.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(q);o.start(t);o.stop(t+.3)}
    else{if(!RAU||RAU.sampleRate!==c.sampleRate){RAU=c.createBuffer(1,c.sampleRate*.25|0,c.sampleRate);const a=RAU.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
      const s=c.createBufferSource(),h=c.createBiquadFilter();s.buffer=RAU;h.type='highpass';h.frequency.value=5200;q.gain.setValueAtTime(.022*v,t);q.gain.exponentialRampToValueAtTime(.0001,t+.07);s.connect(h);h.connect(q);s.start(t);s.stop(t+.09)}return}
  const I=INS[ins],f=hz(mi),L=I.h?d*sek:I.k,q=c.createGain(),l=c.createBiquadFilter(),e=t+L,p=I.p*v;l.type='lowpass';l.frequency.value=I.l;q.connect(l);l.connect(ziel);if(ins!=='bass')l.connect(echo);
  q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(p,t+I.a);if(I.h){q.gain.setValueAtTime(p,Math.max(t+I.a,e-I.a));q.gain.linearRampToValueAtTime(.0001,e+(ins==='flaeche'?.5:.06))}else q.gain.exponentialRampToValueAtTime(.0001,e);
  for(const [m,s] of [[1,1],...(I.o||[])]){const o=c.createOscillator();o.type=I.f;o.frequency.value=f*m;if(s===1)o.connect(q);else{const g=c.createGain();g.gain.value=s;o.connect(g);g.connect(q)}o.start(t);o.stop(e+(I.h?.55:.02))}}
/* Ausgang: Lautstärke, leises Echo als Raum */
function bauen(c,ziel,sek){const aus=c.createGain(),echo=c.createDelay(1),z=c.createGain(),r=c.createGain(),l=c.createBiquadFilter();echo.delayTime.value=Math.min(.95,sek*3);z.gain.value=.32;r.gain.value=.3;l.type='lowpass';l.frequency.value=1700;
  echo.connect(l);l.connect(z);z.connect(echo);l.connect(r);r.connect(aus);aus.connect(ziel);return {aus,echo}}
const sekV=(w,st)=>30/(w.v*(st>=3?1.16:st===2?1.06:1));
const M_={api:null,LAUT:.8,WELT,LAGER,noten,spiel,bauen,sekV,INS,n:0,next:0,w:null,bus:null,ctx:null,ziel:0};
/* Lautstärke weich verändern; nur wenn sich etwas ändert */
function regel(z,s){if(M_.ziel===z||!M_.bus)return;M_.ziel=z;const g=M_.bus.aus.gain,t=M_.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(z,t,s)}
M_.takt=()=>{const c=M_.ctx;if(!M_.api)return;const x=M_.api();if(!x||!x.ac){if(M_.bus)regel(0,.12);M_.spielt=false;return}
  if(!M_.bus||c!==x.ac){M_.ctx=x.ac;M_.bus=bauen(x.ac,x.ac.destination,.33);M_.bus.aus.gain.value=0;M_.ziel=0;M_.w=null}
  const C_=M_.ctx,t=C_.currentTime,w=x.stufe===0?LAGER:WELT[x.welt]||WELT[0];
  if(w!==M_.w){/* andere Welt: erst ausblenden, dann von vorn */if(M_.w&&M_.ziel>0){regel(0,.18);M_.neu=t+.7;M_.w=null;return}if(t<(M_.neu||0))return;M_.w=w;M_.n=0;M_.next=t+.1}
  M_.spielt=true;regel(M_.LAUT*x.leise,.35);if(M_.next<t)M_.next=t+.05;
  while(M_.next<t+.45){const s=sekV(w,x.stufe);for(const e of noten(w,M_.n,x.stufe))spiel(C_,M_.bus.aus,M_.bus.echo,e,M_.next,s);M_.n++;M_.next+=s}};
setInterval(()=>{try{M_.takt()}catch(e){M_.api=null;console.warn('Musik aus:',e)}},140);
return M_})();
