/* Aschenhain – Steuerung mit den Fingern (Handy und Tablet, nur im Querformat).
   Linker Daumen: Joystick zum Laufen, er entsteht dort, wo der Daumen aufsetzt. Rechter Daumen: Halten greift an, Ziehen sieht sich um,
   rundherum die Knöpfe für Fähigkeiten, Ausweichen, Springen und Heiltrank. Wer einen Knopf hält und zieht, sieht sich dabei um.
   Die Werte landen in denselben Feldern wie beim Controller (PAD.mx/my laufen, PAD.lx/ly umsehen, PAD.held). */
const TOU={on:false,L:null,R:null,f:{},off:0,eat:0};
const touOpt=()=>Object.assign({s:1,hilf:1,gr:1},PAD.api&&PAD.api.topt());
/* Namen der Knöpfe in Texten (lang) und auf den Knöpfen (kurz) */
const TOUN={atk:'rechter Daumen (halten)',act0:'Knopf 1',act1:'Knopf 2',act2:'Knopf 3',act3:'Knopf 4',dash:'dem Pfeil-Knopf',jump:'⤒',flask:'dem Trank-Knopf',inv:'🎒',map:'Karten-Knopf',pause:'Pause-Knopf',tree:'🎒 Talente',craft:'🎒 Werkbank',kodex:'🎒 Kodex',vor:'🔊',labor:'🎒 Python-Labor'},
  TOUK={act0:'1',act1:'2',act2:'3',act3:'4'};
const TE=document.createElement('div');TE.id='touch';TE.hidden=true;TE.innerHTML='<div class="tst" id="tl"><i></i></div><div class="tst" id="tr"><i></i></div><button id="tj" aria-label="Springen">⤒</button><div id="tm"><button data-t="inv" aria-label="Inventar und Menüs">🎒</button><button data-t="map" aria-label="Karte"><svg viewBox="0 0 24 24" fill="none" stroke="#f3ecff" stroke-width="2" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14" stroke="#f2c14e"/></svg></button><button data-t="pause" aria-label="Pause"><svg viewBox="0 0 24 24" fill="#f3ecff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button></div>';
document.body.appendChild(TE);
const DREH=document.createElement('div');DREH.id='dreh';DREH.innerHTML='<div><svg viewBox="0 0 120 120" width="120"><g class="dh"><rect x="38" y="14" width="44" height="80" rx="8" fill="#241a33" stroke="#f2c14e" stroke-width="4"/><circle cx="60" cy="85" r="3" fill="#f2c14e"/></g></svg><h2>Dreh dein Handy quer</h2><p>Aschenhain läuft nur im Querformat. Das Spiel ist so lange angehalten.</p></div>';
document.body.appendChild(DREH);
const tid=i=>document.getElementById(i),/* Weg des Daumens bis zum vollen Ausschlag */TW=46;
function touSwitch(on){if(TOU.on===on)return;TOU.on=on;document.body.classList.toggle('touch',on);touLos();if(PAD.api)PAD.api.sw(PAD.on)}
/* Hauptzeiger ist der Finger: gleich mit Knöpfen starten */
if(matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0){TOU.on=true;document.body.classList.add('touch')}
/* Fenster an die Bildschirmhöhe anpassen */
function touMass(){const h=innerHeight,s=document.documentElement.style;s.setProperty('--vh0',h+'px');s.setProperty('--z',Math.max(.72,Math.min(1,h/450)).toFixed(3))}addEventListener('resize',touMass);touMass();
function touLos(){TOU.L=TOU.R=null;for(const k in TOU.f)delete TOU.f[k];PAD.mx=PAD.my=PAD.lx=PAD.ly=0;PAD.held={};for(const i of ['tl','tr'])touZeig(i,0,0);tid('tl').style.transform='';document.querySelectorAll('.tdr').forEach(e=>e.classList.remove('tdr'))}
const touZeig=(i,x,y)=>{const e=tid(i);e.firstChild.style.transform=`translate(${x*TW}px,${y*TW}px)`;e.classList.toggle('an',!!(x||y))};
const touSpiel=()=>PAD.api&&PAD.api.state()==='play';
const touHoch=()=>innerHeight>innerWidth;
/* Knopf unter dem Finger → Aktion */
function touAkt(e){const k=e&&e.closest&&e.closest('.sk,#tj,#tm button,#vorp');if(!k)return null;if(k.dataset.t)return [k,k.dataset.t];if(k.id==='tj')return [k,'jump'];if(k.id==='skd')return [k,'dash'];if(k.id==='skf')return [k,'flask'];const m=/^skq(\d)$/.exec(k.id);return m?[k,'act'+m[1]]:null}
addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;touSwitch(true);if(!touSpiel()||e.target.closest('.ov'))return;
  const b=touAkt(e.target);if(b){const [k,a]=b;k.classList.add('tdr');if(a==='jump')PAD.held.jump=true;else PAD.api.act(a);if(!touSpiel()){TOU.eat=performance.now()+500;return touLos()}TOU.f[e.pointerId]={k,a,x:e.clientX,y:e.clientY,w:0};return}
  const x=e.clientX,y=e.clientY,r=tid('tr').getBoundingClientRect(),rx=r.left+r.width/2,ry=r.top+r.height/2;
  if(!TOU.R&&Math.hypot(x-rx,y-ry)<r.width/2+14){TOU.R={id:e.pointerId,x:rx,y:ry};PAD.held.atk=true;PAD.api.act('atk');touStick(TOU.R,x,y);return}
  if(!TOU.L&&x<innerWidth*.42&&y>innerHeight*.22){/* Joystick unter den Daumen legen */const l=tid('tl'),w=l.offsetWidth/2,cx=Math.max(w+4,x),cy=Math.min(innerHeight-w-4,y);l.style.transform=`translate(${cx-w-l.offsetLeft}px,${cy-w-l.offsetTop}px)`;TOU.L={id:e.pointerId,x:cx,y:cy};touStick(TOU.L,x,y);return}
  TOU.f[e.pointerId]={x,y,w:0,frei:1}},true);
function touStick(s,x,y){let dx=(x-s.x)/TW,dy=(y-s.y)/TW;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}s.dx=dx;s.dy=dy;touZeig(s===TOU.L?'tl':'tr',dx,dy)}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(TOU.on&&e.isTrusted&&Math.abs(e.movementX)+Math.abs(e.movementY)>6)touSwitch(false);return}
  if(!TOU.on||!touSpiel())return;for(const s of [TOU.L,TOU.R])if(s&&s.id===e.pointerId)return touStick(s,e.clientX,e.clientY);
  /* Ziehen auf einem Knopf oder auf freier Fläche: umsehen */const f=TOU.f[e.pointerId];if(!f)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;f.w+=Math.hypot(dx,dy);if(f.w>(f.frei?3:12)){TOU.off=.5;PAD.api.blick(dx*.0062*touOpt().s,dy*.0045*touOpt().s)}},true);
function touWeg(e){const f=TOU.f[e.pointerId];if(f){delete TOU.f[e.pointerId];if(f.k)f.k.classList.remove('tdr');if(f.a==='jump')PAD.held.jump=false}
  if(TOU.L&&TOU.L.id===e.pointerId){TOU.L=null;touZeig('tl',0,0);tid('tl').style.transform='';PAD.mx=PAD.my=0}if(TOU.R&&TOU.R.id===e.pointerId){TOU.R=null;PAD.held.atk=false;touZeig('tr',0,0);PAD.lx=PAD.ly=0}}
addEventListener('pointerup',touWeg,true);addEventListener('pointercancel',touWeg,true);
/* Im Kampf kein Zoomen, kein Verschieben und keine nachgeahmten Mausklicks */
for(const t of ['touchstart','touchmove'])document.addEventListener(t,e=>{if((touSpiel()&&!e.target.closest('.ov,#dreh')||performance.now()<TOU.eat)&&e.cancelable)e.preventDefault()},{passive:false});
/* Ein Fenster ist gerade erst aufgegangen: Tippen aus dem Kampf heraus soll dort nichts auswählen */
document.addEventListener('click',e=>{if(TOU.on&&e.isTrusted&&performance.now()<TOU.eat){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>{if(TOU.on)e.preventDefault()});
/* Ganzer Bildschirm und Querformat, soweit der Browser es erlaubt (iPhones können das nur vom Home-Bildschirm aus) */
function touVoll(){const d=document.documentElement;if(!TOU.on||document.fullscreenElement||!d.requestFullscreen)return;try{d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
document.addEventListener('click',e=>{if(TOU.on&&e.target.closest('[data-play],#goOn,#resume,#mk,#dreh'))touVoll()},true);
/* Hochkant: Spiel anhalten */
const touDreh=()=>{if(TOU.on&&touHoch()&&touSpiel()){touLos();PAD.api.act('pause')}};addEventListener('resize',touDreh);
function touchTick(dt){if(!TOU.on)return;const sp=touSpiel();if(TOU.sp!==sp){TOU.sp=sp;TE.hidden=!sp;touLos();if(!sp&&PAD.api.state()==='pick')TOU.eat=performance.now()+450}if(!sp)return;touDreh();const o=touOpt();
  if(TOU.L){const [x,y]=[TOU.L.dx,TOU.L.dy],l=Math.hypot(x,y),k=l<.18?0:Math.min(1,(l-.18)/.62)/l;PAD.mx=x*k;PAD.my=y*k}
  if(TOU.R){const {dx:x,dy:y}=TOU.R,l=Math.hypot(x,y),k=l<.12?0:Math.pow((l-.12)/.88,1.5)/l*o.s*(PAD.api.aim()?.7:1);PAD.lx=x*k*3.3;PAD.ly=y*k*1.7;if(k)TOU.off=.35}
  /* Zielhilfe: Schaut man nicht selbst um, dreht sich der Blick sanft zum nächsten Gegner */
  if((TOU.off-=dt)<=0&&o.hilf)PAD.api.ziel(dt);
  if((TOU.n=(TOU.n||0)-dt)<=0){TOU.n=.5;TE.querySelector('[data-t="inv"]').classList.toggle('neu',!!document.querySelector('#tabh .hot'))}}
/* Hilfe und Einstellungen */
const touHelp=()=>[['Laufen','linker Daumen'],['Angreifen','rechten Daumen auf die Waffe halten'],['Umsehen','beim Halten ziehen oder daneben wischen'],['Fähigkeiten','Knöpfe 1 bis 4'],['Ausweichen','Knopf mit Pfeil'],['Springen','Knopf ⤒'],['Heiltrank','Knopf mit Flasche'],['Inventar, Talente, Karte','oben rechts'],['Pause','oben rechts']].map(([a,b])=>`<div class="w"><span>${a}</span><span>${b}</span></div>`).join('');
