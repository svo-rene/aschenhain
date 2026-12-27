/* Aschenhain – Steuerung mit Controller (Gamepad API des Browsers).
   Im Kampf liefert padTick Laufrichtung, Blickrichtung und Aktionen. In Fenstern wandert ein goldener Rahmen
   von Knopf zu Knopf, A klickt. game.js meldet sich mit PAD.api = {…} an und ruft padTick(dt) in jedem Bild auf. */
const PAD={on:false,mx:0,my:0,lx:0,ly:0,held:{},api:null,el:null,sig:null,rect:null,st:'',wait:0,rep:0,old:[],typ:'xbox',id:''};
/* Knopf → Aktion im Kampf (Standardbelegung der Browser, bei allen Herstellern gleich angeordnet) */
const PADMAP={0:'jump',1:'dash',2:'flask',3:'act3',6:'act0',4:'act1',5:'act2',7:'atk',8:'map',9:'pause',10:'vor',12:'inv',13:'craft',14:'kodex',15:'tree'};
const PADN={xbox:['A','B','X','Y','LB','RB','LT','RT','Ansicht','Menü','L3','R3','↑','↓','←','→'],
  ps:['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3','↑','↓','←','→'],
  nin:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3','↑','↓','←','→']};
const padN=i=>PADN[PAD.typ][i];
/* Beschriftung einer Aktion, z. B. act0 → LT. Nichts, solange mit Tastatur gespielt wird. */
const padLabel=a=>{if(!PAD.on)return '';const i=Object.keys(PADMAP).find(k=>PADMAP[k]===a);if(i===undefined)return '';return (i>11&&i<16?'Kreuz ':'')+padN(i)};
const padShort=a=>padLabel(a).replace('Kreuz ','').replace('Ansicht','⧉').replace('Menü','☰');
const padOpt=()=>Object.assign({s:1,inv:0,buzz:1},PAD.api&&PAD.api.opt());
const padBuzz=a=>{if(!PAD.on||!padOpt().buzz||a<.08||performance.now()-(PAD.bz||0)<90)return;PAD.bz=performance.now();try{const v=PAD.gp&&PAD.gp.vibrationActuator;const p=v&&v.playEffect&&v.playEffect('dual-rumble',{duration:90+a*260,strongMagnitude:Math.min(1,a*1.6),weakMagnitude:Math.min(1,a*2)});if(p&&p.catch)p.catch(()=>{})}catch(e){}};

/* ---------- Auswahl in Fenstern ---------- */
const PADSEL='button:not(:disabled),summary,input:not(:disabled):not([type=file]),select,textarea,[tabindex="0"]';
const padScroller=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p);if(/auto|scroll/.test(o.overflowY)&&p.scrollHeight>p.clientHeight+2)return p}return null};
/* Rahmen um den ganzen Text, wenn ein Kästchen in einer Beschriftung sitzt */
const padBox=e=>(e.matches('input[type=checkbox],input[type=radio]')&&e.closest('label')||e).getBoundingClientRect();
function padList(){const L=[];for(const o of document.querySelectorAll('.ov')){if(o.hidden||!o.getClientRects().length)continue;for(const e of o.querySelectorAll(PADSEL)){const r=padBox(e);if(r.width<4||r.height<4||getComputedStyle(e).visibility==='hidden')continue;L.push(e)}}return L}
/* Woran ein Knopf nach dem Neuzeichnen wiedererkannt wird */
const padSig=e=>e.id?'#'+CSS.escape(e.id):(k=>k.length?e.tagName.toLowerCase()+k.map(a=>`[${a}="${CSS.escape(e.getAttribute(a))}"]`).join(''):null)(e.getAttributeNames().filter(a=>/^data-/.test(a)));
function padFocus(e,quiet){if(!e)return;PAD.el=e;PAD.sig=padSig(e);
  const svg=e.closest('svg');if(!svg&&!quiet)e.scrollIntoView({block:'nearest',inline:'nearest'});
  if(!e.matches('textarea,input[type=text]'))try{e.focus({preventScroll:true,focusVisible:true})}catch(x){}
  if(!quiet){if(svg&&e.dataset.n&&PAD.api)PAD.api.node(e.dataset.n);const r=padBox(e);e.dispatchEvent(new MouseEvent('mouseover',{bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2}))}}
const PADSTART={menu:'[data-play]',char:'#goOn',pause:'#resume',dead:'#again',tree:'#tlanes~* .on,.an.learn',atlas:'[data-aact="go"],[data-n].sel,[data-n].open'};
function padStart(L){const q=PADSTART[PAD.st];if(q)for(const s of q.split(',')){const e=L.find(x=>x.matches(s));if(e)return e}return L.find(e=>!e.closest('.whead,.thead,.tabs,.vor'))||L[0]}
/* Nächster Knopf in Richtung dx/dy: kurzer Weg zählt, seitlicher Versatz zählt doppelt */
function padMove(dx,dy){const L=padList(),cur=PAD.el;if(!L.length)return;if(!cur||!L.includes(cur))return padFocus(padStart(L));
  const a=padBox(cur),cs=padScroller(cur),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bd=1e9,fern=null,fd=1e9;
  for(const e of L){if(e===cur)continue;const b=padBox(e),x=b.left+b.width/2,y=b.top+b.height/2,along=(x-ax)*dx+(y-ay)*dy;if(along<4)continue;
    const es=padScroller(e);if(es&&es!==cs&&!es.contains(cur)){const s=es.getBoundingClientRect();if(y<s.top-2||y>s.bottom+2)continue}
    const gap=Math.max(0,dx?dx>0?b.left-a.right:a.left-b.right:dy>0?b.top-a.bottom:a.top-b.bottom),side=dx?Math.max(0,b.top-a.bottom,a.top-b.bottom):Math.max(0,b.left-a.right,a.left-b.right),off=dx?Math.abs(y-ay):Math.abs(x-ax);
    const d=gap+side*2+off*.35+along*.05;/* Was weit seitlich liegt, zählt nur, wenn es sonst nichts gibt */if(side>gap*2+(dx?30:60)){if(d<fd){fd=d;fern=e}continue}
    if(d<bd){bd=d;best=e}}
  const vor=cs?cs.scrollTop:0;if(!best&&dy&&cs)cs.scrollTop+=dy*120;if(best)padFocus(best);else if(fern&&!(cs&&cs.scrollTop!==vor))padFocus(fern)}
function padClick(){const e=PAD.el;if(!e||!e.isConnected)return;
  if(e.matches('select')){e.selectedIndex=(e.selectedIndex+1)%e.options.length;e.dispatchEvent(new Event('change',{bubbles:true}));return}
  if(e.matches('textarea,input[type=text]')){e.focus();return PAD.api.say('Zum Schreiben brauchst du die Tastatur.')}
  const r=padBox(e);if(e.click)e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2}));
  /* Ort im Atlas gewählt: gleich weiter zu „Betreten“ */if(PAD.st==='atlas'&&e.dataset.n){const b=document.querySelector('#aside [data-aact="go"]');if(b)padFocus(b)}}
/* Rahmen und Tastenhilfe zeichnen; nach dem Neuzeichnen eines Fensters denselben Knopf wiederfinden */
function padRing(){const g=document.getElementById('pring'),h=document.getElementById('phelp'),st=PAD.st,show=PAD.on&&st!=='play';h.hidden=!show;if(!show){g.hidden=true;return}
  if(!PAD.el||!PAD.el.isConnected||!PAD.el.getClientRects().length||PAD.el.disabled||PAD.el.closest('[hidden]')){const L=padList();let e=null;if(PAD.sig)try{e=L.find(x=>x.matches(PAD.sig))}catch(x){}
    if(!e&&PAD.rect&&PAD.stE===st){const c=PAD.rect;let bd=260;for(const x of L){const r=padBox(x),d=Math.hypot(r.left-c.left,r.top-c.top);if(d<bd){bd=d;e=x}}}padFocus(e||padStart(L),!!e)}
  PAD.stE=st;const e=PAD.el;if(!e||!e.isConnected){g.hidden=true;return}const r=padBox(e);PAD.rect=r;g.hidden=false;g.style.transform=`translate(${r.left-5}px,${r.top-5}px)`;g.style.width=r.width+10+'px';g.style.height=r.height+10+'px';
  const t=[`<b>${padN(0)}</b> ${st==='pick'?'nehmen':'auswählen'}`];if(st==='inv'&&e.matches('[data-bag],[data-gem],[data-w]'))t.push(`<b>${padN(2)}</b> ${e.dataset.w?'herausnehmen':'gleich benutzen'}`);if(st!=='pick'&&st!=='menu'&&st!=='dead'&&st!=='code')t.push(`<b>${padN(1)}</b> zurück`);if(PAD.api.win())t.push(`<b>${padN(4)}</b> <b>${padN(5)}</b> Fenster wechseln`);if(st==='atlas')t.push('<b>rechter Stick</b> Karte schieben');
  const s=t.join('<i></i>');if(h.dataset.s!==s){h.dataset.s=s;h.innerHTML=s}}

/* ---------- Umschalten zwischen Controller und Maus/Tastatur ---------- */
function padSwitch(on){if(PAD.on===on)return;PAD.on=on;PAD.mx=PAD.my=PAD.lx=PAD.ly=0;PAD.held={};document.body.classList.toggle('pad',on);if(PAD.api)PAD.api.sw(on)}
addEventListener('gamepadconnected',e=>{padTyp(e.gamepad);if(PAD.api)PAD.api.say('Controller erkannt. Du kannst jederzeit zwischen Controller und Tastatur wechseln.')});
addEventListener('gamepaddisconnected',()=>{if(!PAD.on)return;padSwitch(false);if(PAD.api)PAD.api.lost()});
addEventListener('keydown',e=>{if(e.isTrusted)padSwitch(false)},true);addEventListener('mousedown',e=>{if(e.isTrusted)padSwitch(false)},true);
addEventListener('mousemove',e=>{if(PAD.on&&e.isTrusted&&Math.abs(e.movementX)+Math.abs(e.movementY)>6)padSwitch(false)},true);
function padTyp(g){if(PAD.id===g.id)return;PAD.id=g.id;const s=g.id.toLowerCase();PAD.typ=/054c|dualsense|dualshock|playstation|wireless controller/.test(s)&&!/xbox/.test(s)?'ps':/057e|nintendo|pro controller|joy-con/.test(s)?'nin':'xbox'}
/* Stick mit toter Mitte: kleine Ausschläge fein, volle Ausschläge schnell */
const padStick=(x,y,dz=.16)=>{const l=Math.hypot(x,y);if(l<dz)return [0,0,0];const k=Math.min(1,(l-dz)/(1-dz));return [x/l*k,y/l*k,k]};

function padTick(dt){const A=PAD.api;if(!A||!navigator.getGamepads)return;let g=null;try{for(const q of navigator.getGamepads())if(q&&q.connected&&q.buttons.length>=10&&(!g||q.timestamp>g.timestamp))g=q}catch(e){}if(!g){PAD.old=[];return}
  PAD.gp=g;padTyp(g);const B=g.buttons.map((b,i)=>b.pressed||b.value>(i===6||i===7?.35:.5)),neu=B.map((b,i)=>b&&!PAD.old[i]);PAD.old=B;
  const [mx,my,ml]=padStick(g.axes[0]||0,g.axes[1]||0,.2),[lx,ly,ll]=padStick(g.axes[2]||0,g.axes[3]||0);
  if(!PAD.on){if(!neu.some(Boolean)&&ml<.3&&ll<.3)return;padSwitch(true)}
  const st=A.state(),o=padOpt();
  /* Neues Fenster: Wer gerade springt oder ausweicht, soll nicht aus Versehen etwas anklicken */
  if(st!==PAD.st){PAD.st=st;PAD.wait=st==='pick'?.5:.18;PAD.el=PAD.sig=PAD.rect=null;PAD.rep=.3}
  if(st==='play'){PAD.mx=mx;PAD.my=my;/* Blick: feine Mitte, am Gegner etwas langsamer */const k=Math.pow(ll,.9)*o.s*(ll>.05&&A.aim()?.62:1);PAD.lx=lx*k*3.6;PAD.ly=ly*k*2.3*(o.inv?-1:1);PAD.held={jump:B[0],atk:B[7]};
    for(const i in PADMAP)if(neu[i]&&PADMAP[i]!=='jump')A.act(PADMAP[i]);
    if(A.state()==='play')return padRing()}
  PAD.mx=PAD.my=PAD.lx=PAD.ly=0;PAD.held={};if(st==='play')return;
  if((PAD.wait-=dt)>0)return padRing();
  const dx=B[15]||mx>.55?1:B[14]||mx<-.55?-1:0,dy=B[13]||my>.55?1:B[12]||my<-.55?-1:0;
  if(dx||dy){if((PAD.rep-=dt)<=0||!PAD.dir){PAD.rep=PAD.dir?.11:.36;PAD.dir=1;Math.abs(mx)>Math.abs(my)||dx&&!dy?padMove(dx,0):padMove(0,dy)}}else{PAD.dir=0;PAD.rep=0}
  if(ll>.1){if(st==='atlas')A.pan(lx*dt*900,ly*dt*900);else{const s=PAD.el&&padScroller(PAD.el);if(s){s.scrollTop+=ly*dt*1100;s.scrollLeft+=lx*dt*1100}}}
  if(neu[0]){if(!PAD.el)padRing();padClick()}
  else if(neu[1])A.back();
  else if(neu[2]&&PAD.el&&st==='inv')PAD.el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
  else if(neu[4]||neu[5])A.tab(neu[5]?1:-1);
  else if(neu[9]&&(st==='pause'||A.win()))A.back();
  else if(neu[3]&&st==='inv'||neu[8]&&st==='map')A.back();
  PAD.st=st;if(A.state()==='play'){PAD.el=null}padRing()}
