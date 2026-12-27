/* Aschenhain – Musik je Welt: alte Tänze und Lieder (13. bis 17. Jahrhundert), gesetzt für Gitarre, Leier, Harfe, Flöte, Streicher, Horn und Handtrommeln.
   Die Stücke liegen als Dateien in musik/, gebaut werden sie mit tools/musik/stueck.py aus freien Aufnahmen (CC0, siehe README).
   Jedes Stück hat zwei gleich lange Spuren: a läuft immer, b (große Trommeln, kurze Streicher, Horn) kommt im Kampf dazu.
   MUS.api liefert {ac, welt, stufe, leise}: welt = Aussehen des Akts (0–8), stufe 0 Lager, 1 unterwegs, 2 im Kampf, 3 Boss, leise = Faktor (beim Vorlesen und bei Fragen leiser), null = still. */
const MUS=(()=>{
/* Länge einer Runde in Sekunden. Der Nachklang am Ende der Datei überlappt mit der nächsten Runde. */
const LEN={lager:92.3077,w0:48.0,w1:73.2203,w2:55.5789,w3:58.1818,w4:52.3636,w5:55.814,w6:72.7273,w7:69.8182,w8:66.6667,boss:49.8462},
  M_={api:null,LAUT:.34,LEN,n:0,ziel:0,name:null,stufe:0,spielt:false,ctx:null},BUF={},ORDER=[];
let bus=null,ga=null,gb=null,next=0,Q=[],frei=0,seitAus=0,EL=null;
/* Dateien laden und auf 32 kHz auspacken (spart Speicher). Höchstens drei Stücke bleiben im Speicher. */
const auspacken=d=>{const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let c;try{c=new O(2,1,32000)}catch(e){c=M_.ctx}return new Promise((ja,nein)=>{const p=c.decodeAudioData(d,ja,nein);if(p&&p.catch)p.catch(nein)})};
function laden(k){if(BUF[k])return BUF[k];const b=BUF[k]={};ORDER.push(k);while(ORDER.length>3){const i=ORDER.findIndex(x=>x!==k&&x!==M_.name);if(i<0)break;delete BUF[ORDER.splice(i,1)[0]]}
  /* das Lager hat nur die ruhige Spur */Promise.all((k==='lager'?['a']:['a','b']).map(s=>fetch(`musik/${k}_${s}.mp3`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(auspacken))).then(([a,s])=>{b.a=a;b.b=s},()=>{b.weg=1;if(location.protocol==='file:')M_.datei=1});return b}
const sanft=(g,z,s)=>{const t=M_.ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(z,t,s)};
function regel(z,s){if(M_.ziel===z||!bus)return;M_.ziel=z;sanft(bus,z,s)}
function halt(){for(const q of Q)try{q.stop()}catch(e){}Q=[];M_.name=null}
function runde(b,t){for(const [s,g] of [[b.a,ga],[b.b,gb]]){if(!s)continue;const q=M_.ctx.createBufferSource();q.buffer=s;q.connect(g);q.start(t);Q.push(q);q.onended=()=>{Q=Q.filter(x=>x!==q)}}M_.n++}
/* Ohne Server (Datei direkt geöffnet) darf der Browser nicht laden: dann zwei einfache Abspieler */
function einfach(x){if(!x){if(EL)for(const e of EL.e)e.pause();M_.spielt=false;M_.ziel=0;return}const k=stueck(x);if(!EL||EL.k!==k){if(EL)for(const e of EL.e)e.pause();EL={k,e:(k==='lager'?['a','a']:['a','b']).map(s=>{const e=new Audio(`musik/${k}_${s}.mp3`);e.volume=0;return e})};M_.n++}
  const [a,b]=EL.e,z=M_.LAUT*x.leise,v=[z*(x.stufe>1?.85:1),x.stufe>1?z*.85:0];M_.ziel=z;M_.spielt=true;M_.name=k;if(a.currentTime>=LEN[k]||a.ended){a.currentTime=b.currentTime=0;M_.n++}EL.e.forEach((e,i)=>{e.volume+=(v[i]-e.volume)*.3;if(e.paused)e.play().catch(()=>{})});if(Math.abs(a.currentTime-b.currentTime)>.08)b.currentTime=a.currentTime}
const stueck=x=>x.stufe===0?'lager':x.stufe===3?'boss':'w'+(LEN['w'+x.welt]?x.welt:0);
M_.takt=()=>{if(!M_.api)return;const x=M_.api();if(M_.datei)return einfach(x&&x.ac?x:null);
  if(!x||!x.ac){M_.spielt=false;if(bus){regel(0,.12);if(M_.name&&++seitAus>14)halt()}return}seitAus=0;
  if(!bus||M_.ctx!==x.ac){M_.ctx=x.ac;bus=x.ac.createGain();ga=x.ac.createGain();gb=x.ac.createGain();bus.gain.value=0;gb.gain.value=0;ga.connect(bus);gb.connect(bus);bus.connect(x.ac.destination);M_.ziel=0;M_.name=null;M_.stufe=-1}
  const t=M_.ctx.currentTime,k=stueck(x),b=laden(k);
  if(k!==M_.name){/* Das alte Stück läuft, bis das neue geladen ist. Dann ausblenden und von vorn beginnen. */if(!b.a){if(!M_.name)return}else{if(M_.name){regel(0,.16);frei=t+.6;const alt=Q;Q=[];M_.name=null;setTimeout(()=>{for(const q of alt)try{q.stop()}catch(e){}},600);return}if(t<frei)return;M_.name=k;next=t+.08;M_.stufe=-1}}
  M_.spielt=true;regel(M_.LAUT*x.leise,.35);
  if(M_.stufe!==x.stufe){const auf=x.stufe>1;sanft(ga,auf?.85:1,.3);sanft(gb,auf?.9:0,auf?.25:1.2);M_.stufe=x.stufe}
  const l=BUF[M_.name];if(l&&l.a&&next<t+1){if(next<t)next=t+.05;runde(l,next);next+=LEN[M_.name]}};
setInterval(()=>{try{M_.takt()}catch(e){M_.api=null;console.warn('Musik aus:',e)}},140);
return M_})();
