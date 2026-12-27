/* Aschenhain – flotte Musik je Welt: Schlagzeug, hüpfender Bass, Begleitung und eine kurze Melodie zum Mitsummen. Der Browser spielt sie selbst (Web Audio), es gibt keine Musikdateien.
   MUS.api liefert {welt, stufe, leise}: welt = Aussehen des Akts (0–8), stufe 0 Lager, 1 unterwegs, 2 im Kampf, 3 Boss, leise = Faktor (beim Vorlesen und bei Fragen leiser), null = still.
   Ein Schritt ist eine Sechzehntelnote, 16 Schritte sind ein Takt, 8 Takte ein Teil. Vier Teile wechseln sich ab, damit sich nichts festhört.
   Welt: g Grundton (MIDI), t Tonleiter in Halbtönen, v Tempo (Viertel pro Minute), ak Akkorde (Stufe je Takt), m Instrument der Melodie, s Schlagzeug, b Bass, c Begleitung,
   A/B Melodie über je zwei Takte: Ziffer = Tonstufe, - = halten, . = Pause */
const MUS=(()=>{
const DUR=[0,2,4,5,7,9,11],MOLL=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],LYD=[0,2,4,6,7,9,11],MIX=[0,2,4,5,7,9,10],
/* Schlagzeug: k große Trommel, s Klatschen oder kleine Trommel, h Becken, x Zusatz */
TROM={pop:{k:'x..x..x.x.....x.',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'},folk:{k:'x.....x.x.x.....',s:'....x.......x.x.',h:'..x...x...x...x.',x:['schelle','x...x...x...x...']},
  funk:{k:'x..x......x..x..',s:'....x..x....x...',h:'x.xxx.x.x.xxx.x.',x:['holz','..x..x....x..x..']},marsch:{k:'x...x...x...x...',s:'x.x.x.xxx.x.xxxx',h:'....x.......x...'},
  elektro:{k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.'},schnee:{k:'x.....x.x.....x.',s:'....x.......x...',h:'',x:['schelle','x.x.x.x.x.x.x.x.']},
  orient:{k:'x.......x.x.....',s:'',h:'..x...x...x...x.',x:['holz','...x..x.....x.xx']},rock:{k:'x..x..x...x.x...',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.'}},
/* Bass: 0 Grundton, 4 Quinte, 7 Oktave des Akkords */
BASS={huepf:'0..0..7.0..0.47.',folk:'0...4...0...4.7.',funk:'0..0..7..0.4..7.',marsch:'0...0.0.4...4.4.',achtel:'0.0.0.0.0.0.0.7.',okt:'0.7.0.7.0.7.0.7.',orient:'0..0..4.0..0.4..'},
/* Begleitung: x ganzer Akkord kurz, 0–3 einzelner Akkordton */
BEGL={off:'..x...x...x...x.',synk:'x..x..x...x..x..',arp:'0123212301232123',arp2:'0.2.1.3.0.2.1.3.',stoss:'x.....x.....x...'},
WELT=[
 /* 0 Blumenwiese: Sommer-Pop     */{g:60,t:DUR,v:122,ak:[0,4,5,3,0,4,3,4],m:'puls',s:'pop',b:'huepf',c:'off',A:'4-.4-.5-7---5-4-2-.2-.4-5-4-2---',B:'5-.5-.7-9---7-5-4-.5-.4-2-0-1---'},
 /* 1 Herbstwald: Tanz am Feuer    */{g:62,t:DOR,v:118,ak:[0,3,0,6,0,3,4,0],m:'gitarre',s:'folk',b:'folk',c:'off',A:'0-2-4-.4-5-4-2--3-.3-.2-0---.-0-',B:'4-4-5-6-7---6-4-5-.4-.2-0-------'},
 /* 2 Wurzelwald: Dschungel-Funk   */{g:57,t:DOR,v:108,ak:[0,0,3,3,6,6,3,0],m:'marimba',s:'funk',b:'funk',c:'synk',A:'0..2..4.2..0..3.4..4..5.4-2-0---',B:'7..6..4.6-5-4---3..4..2.0-------'},
 /* 3 Burgland: Helden-Marsch      */{g:55,t:MIX,v:124,ak:[0,6,3,0,0,6,3,4],m:'horn',s:'marsch',b:'marsch',c:'stoss',A:'0---0-4-----5-4-6---5-4---3-4---',B:'7---7-9-----8-7-6-.6-.5-4-------'},
 /* 4 Leuchtgrotte: Kristall-Elektro */{g:64,t:MOLL,v:120,ak:[0,5,2,6,0,5,3,4],m:'glocke',s:'elektro',b:'okt',c:'arp',A:'7-.4-.7-9-.7-.4-5-.4-.2-4---..2-',B:'9-.9-.7-8-.7-.5-4-.5-.6-7-------'},
 /* 5 Schneepass: Schlittenfahrt   */{g:65,t:DUR,v:128,ak:[0,2,5,3,0,2,3,4],m:'glocke',s:'schnee',b:'huepf',c:'off',A:'2-4-7-.7-5-4-5--4-2-4-.4-2-1-2--',B:'7-9-9-.7-5-7-5--4-5-4-.2-1-2----'},
 /* 6 Ruinen: Rock in der Dämmerung */{g:61,t:MOLL,v:116,ak:[0,5,3,4,0,5,6,0],m:'puls',s:'rock',b:'achtel',c:'synk',A:'0-.0-.2-4-.4-.2-5-.5-.4-2---1-0-',B:'7-.7-.6-4-.4-.5-6-.5-.4-4-------'},
 /* 7 Wüste: Basar                 */{g:62,t:[0,1,4,5,7,8,10],v:116,ak:[0,0,1,0,0,3,1,0],m:'gitarre',s:'orient',b:'orient',c:'off',A:'4-5-4-2-1-2-4---4-2-1-0-1---0---',B:'7-7-8-7-5-4-5---5-4-2-1-0-------'},
 /* 8 Nebelwiesen: Neon-Synth      */{g:63,t:LYD,v:114,ak:[0,1,0,5,0,1,4,1],m:'puls',s:'elektro',b:'achtel',c:'arp2',A:'4-.7-.6-4---2-4-5-.5-.4-1---2---',B:'9-.8-.7-6---4-6-8-.7-.5-4-------'}],
LAGER={g:60,t:DUR,v:100,ak:[0,3,5,4,0,3,1,4],m:'marimba',s:'folk',b:'folk',c:'off',A:'4-.2-.0-2-4-2---0-.2-.4-5-4-2---',B:'7-.5-.4-5-4-2---4-.2-.1-0-------'},
ton=(w,s)=>{const o=Math.floor(s/7);return w.g+12*o+w.t[s-7*o]},hz=m=>440*2**((m-69)/12);
/* Noten eines Schritts: [Instrument, Tonhöhe, Dauer in Schritten, Lautstärke 0–1] */
function noten(w,n,st){const L=[],i=n%16,tk=(n/16|0)%8,teil=(n/128|0)%4,ak=w.ak[tk],K=[ak,ak+2,ak+4,ak+7],T=TROM[w.s],voll=st>=2,
  /* Atempause: Im dritten Teil setzt das Schlagzeug vier Takte aus und baut sich wieder auf, im Kampf nie */
  ruh=!voll&&teil===2&&tk<4,auf=!voll&&teil===2&&tk===3,
  pass=s=>{for(const d of [0,-1,1,-2,2])if(K.some(k=>(k-s-d)%7===0))return s+d;return s},an=(p,j=i)=>p&&p[j]==='x';
  if(n%128===0&&(n||voll)||st===3&&i===0&&tk%4===0)L.push(['zisch',0,1,.7]);
  if(i===0)for(const k of K.slice(0,3))L.push(['flaeche',ton(w,k-7),17,ruh?.9:.5]);
  /* Schlagzeug */
  if(!ruh){if(an(T.k))L.push(['trommel',0,1,st===0?.55:i?.8:1]);if(an(T.s))L.push(['klatsch',0,1,(T===TROM.marsch?i%4===2||i%2?.3:.7:.85)*(st===0?.5:1)]);
    if(tk===7&&i>11&&st)L.push(['tom',(15-i)*3,1,.75])}
  else if(auf&&i>=8)L.push(['klatsch',0,1,.25+(i-8)*.08]);
  if(an(T.h)||voll&&i%2===0)L.push(['becken',0,1,i%4===2?.8:.45]);if(voll&&i%2)L.push(['becken',0,1,.28]);
  if(T.x&&an(T.x[1]))L.push([T.x[0],0,1,i%4===0?.8:.5]);
  if(st>=3&&(i===3||i===6||i===11))L.push(['tom',i===6?0:5,1,.7]);
  /* Bass */
  {const z=BASS[w.b][i];if(z!=='.'&&!(ruh&&i))L.push(['bass',ton(w,ak+ +z)-24,ruh?12:1.7,i===0?1:.8])}
  /* Begleitung */
  {const z=BEGL[w.c][i];if(z==='x'){for(const k of K.slice(0,3))L.push(['zupf',ton(w,k),1.5,st===0?.42:.5])}else if(z!=='.')L.push(['zupf',ton(w,K[z]),1.5,i%4===0?.75:.55])}
  /* Melodie: Teil 1 ganz, Teil 2 mit zweiter Stimme, Teil 3 erst Pause, Teil 4 mit heller Oktave */
  if(!ruh){const F=[w.A,w.A,w.B,w.A][tk>>1],p=(tk%2)*16+i,z=F[p];if(z>='0'&&z<='9'){let d=1;while(F[p+d]==='-')d++;
    let s=+z;if(tk===7&&p>=24)s=ak;if(i%8===0||d>3)s=pass(s);L.push([w.m,ton(w,s),d,.9]);
    if(teil===1||st>=3)L.push([w.m==='horn'?'horn':'zupf',ton(w,pass(s-2)),d,.6]);if(teil===3)L.push(['glocke',ton(w,s)+12,d,.3])}}
  if(st>=3&&(i===0||i===6)&&tk%2===0)for(const k of [ak,ak+4])L.push(['horn',ton(w,k)-12,i?3:4,.6]);
  return L}
/* ein Ton: f Form, a Anschlag, h bis zum Ende halten, k Ausklang in Sekunden, l Grenze der Höhen [Anschlag, danach], p Lautstärke, o Obertöne [Faktor, Stärke] */
const INS={puls:{f:'square',a:.004,h:1,l:[3600,1500],p:.05,o:[[1.006,.7]]},gitarre:{f:'sawtooth',a:.003,k:.5,l:[4200,700],p:.088,o:[[2,.3]]},marimba:{f:'sine',a:.002,k:.42,l:[6000,3000],p:.15,o:[[3.98,.28],[2,.25]]},
  glocke:{f:'sine',a:.002,k:1.1,l:[7000,5000],p:.1,o:[[2.76,.22],[5.4,.08]]},horn:{f:'sawtooth',a:.025,h:1,l:[2400,1300],p:.066,o:[[1.005,.8]]},zupf:{f:'triangle',a:.003,k:.2,l:[3600,1200],p:.055,o:[[2,.3]]},
  flaeche:{f:'triangle',a:.25,h:1,l:[800,800],p:.018,o:[[1.004,1]]},bass:{f:'sawtooth',a:.004,h:1,l:[1100,320],p:.17,o:[[.5,.5]]}};
/* Geräusche: [Filter, Höhe, Ausklang, Lautstärke] */
const GER={becken:['highpass',7800,.045,.05],klatsch:['bandpass',1700,.15,.2],schelle:['highpass',6200,.09,.045],holz:['bandpass',2600,.05,.17],zisch:['highpass',4200,1.1,.05]};
let RAU=null;
function spiel(c,ziel,echo,[ins,mi,d,v],t,sek){
  if(ins==='trommel'||ins==='tom'){const q=c.createGain(),o=c.createOscillator(),b=ins==='tom';o.frequency.setValueAtTime(b?210+mi*9:165,t);o.frequency.exponentialRampToValueAtTime(b?95+mi*5:46,t+(b?.16:.09));q.gain.setValueAtTime((b?.15:.3)*v,t);q.gain.exponentialRampToValueAtTime(.0001,t+(b?.2:.24));o.connect(q);q.connect(ziel);o.start(t);o.stop(t+.26);return}
  if(GER[ins]){const [ty,f,k,p]=GER[ins];if(!RAU||RAU.sampleRate!==c.sampleRate){RAU=c.createBuffer(1,c.sampleRate*1.2|0,c.sampleRate);const a=RAU.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
    const s=c.createBufferSource(),h=c.createBiquadFilter(),q=c.createGain();s.buffer=RAU;h.type=ty;h.frequency.value=f;if(ty==='bandpass')h.Q.value=ins==='holz'?6:.9;q.gain.setValueAtTime(p*v,t);q.gain.exponentialRampToValueAtTime(.0001,t+k);s.connect(h);h.connect(q);q.connect(ziel);if(ins==='klatsch')q.connect(echo);s.start(t);s.stop(t+k+.02);return}
  const I=INS[ins],f=hz(mi),L=I.h?Math.max(.06,d*sek*.92):I.k,q=c.createGain(),l=c.createBiquadFilter(),e=t+L,p=I.p*v;l.type='lowpass';l.frequency.setValueAtTime(I.l[0],t);l.frequency.exponentialRampToValueAtTime(I.l[1],t+.14);q.connect(l);l.connect(ziel);if(ins!=='bass'&&ins!=='flaeche')l.connect(echo);
  q.gain.setValueAtTime(.0001,t);q.gain.linearRampToValueAtTime(p,t+I.a);if(I.h){q.gain.setValueAtTime(p,Math.max(t+I.a,e-.03));q.gain.linearRampToValueAtTime(.0001,e+(ins==='flaeche'?.2:.03))}else q.gain.exponentialRampToValueAtTime(.0001,e);
  for(const [m,s] of [[1,1],...(I.o||[])]){const o=c.createOscillator();o.type=I.f;o.frequency.value=f*m;if(s===1)o.connect(q);else{const g=c.createGain();g.gain.value=s;o.connect(g);g.connect(q)}o.start(t);o.stop(e+(I.h?.22:.02))}}
/* Ausgang: Begrenzer, damit nichts übersteuert, und ein leises Echo als Raum */
function bauen(c,ziel,sek){const aus=c.createGain(),sum=c.createDynamicsCompressor(),echo=c.createDelay(1),z=c.createGain(),r=c.createGain(),l=c.createBiquadFilter();sum.threshold.value=-20;sum.ratio.value=4;sum.attack.value=.004;sum.release.value=.12;echo.delayTime.value=Math.min(.95,sek);z.gain.value=.28;r.gain.value=.22;l.type='lowpass';l.frequency.value=2400;
  echo.connect(l);l.connect(z);z.connect(echo);l.connect(r);r.connect(sum);sum.connect(aus);aus.connect(ziel);return {aus,ein:sum,echo}}
const sekV=(w,st)=>15/(w.v*(st>=3?1.12:st===2?1.04:1));
const M_={api:null,LAUT:.5,WELT,LAGER,noten,spiel,bauen,sekV,INS,TROM,BASS,BEGL,n:0,next:0,w:null,bus:null,ctx:null,ziel:0};
/* Lautstärke weich verändern; nur wenn sich etwas ändert */
function regel(z,s){if(M_.ziel===z||!M_.bus)return;M_.ziel=z;const g=M_.bus.aus.gain,t=M_.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(z,t,s)}
M_.takt=()=>{const c=M_.ctx;if(!M_.api)return;const x=M_.api();if(!x||!x.ac){if(M_.bus)regel(0,.12);M_.spielt=false;return}
  if(!M_.bus||c!==x.ac){M_.ctx=x.ac;M_.bus=bauen(x.ac,x.ac.destination,.375);M_.bus.aus.gain.value=0;M_.ziel=0;M_.w=null}
  const C_=M_.ctx,t=C_.currentTime,w=x.stufe===0?LAGER:WELT[x.welt]||WELT[0];
  if(w!==M_.w){/* andere Welt: erst ausblenden, dann von vorn */if(M_.w&&M_.ziel>0){regel(0,.18);M_.neu=t+.7;M_.w=null;return}if(t<(M_.neu||0))return;M_.w=w;M_.n=0;M_.next=t+.1;M_.bus.echo.delayTime.setValueAtTime(sekV(w,1)*3,t)}
  M_.spielt=true;regel(M_.LAUT*x.leise,.35);if(M_.next<t)M_.next=t+.05;
  while(M_.next<t+.4){const s=sekV(w,x.stufe);for(const e of noten(w,M_.n,x.stufe))spiel(C_,M_.bus.ein,M_.bus.echo,e,M_.next,s);M_.n++;M_.next+=s}};
setInterval(()=>{try{M_.takt()}catch(e){M_.api=null;console.warn('Musik aus:',e)}},140);
return M_})();
