/* Aschenhain – Spiellogik. Daten (Gebiete, Fragen, Gems) stehen in data.js. */
{
const $=id=>document.getElementById(id);
const T=THREE,R=Math.random,TAU=Math.PI*2,V3=T.Vector3;
const rand=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>v<a?a:v>b?b:v;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const RC=['#f3ecff','#7aa2ff','#f2c14e'],RN=['normal','magic','rare'];
const AUTO_UNLOCK=[1,5,12,20],ACT_KEYS=['Q','E','R','RMB'];
const nextXp=l=>Math.floor(5+l*l*1.6+l*4);

/* ================= Speicherstand ================= */
let M={chars:{},custom:'',only:false,draft:''};
try{const s=JSON.parse(localStorage.getItem('aschenhain-v2')||'null');if(s)Object.assign(M,s)}catch(e){}
try{if(!M.custom){const o=JSON.parse(localStorage.getItem('aschenhain-meta')||'null');if(o&&o.custom){M.custom=o.custom;M.only=!!o.only}}}catch(e){}
const save=()=>{try{localStorage.setItem('aschenhain-v2',JSON.stringify(M))}catch(e){}};
const hot=window.claude?.hot;
hot?.snapshot?.(()=>M);
let C=null;
function newChar(name){const id='c'+Date.now().toString(36)+Math.floor(R()*1e4);
  M.chars[id]=fixChar({id,name,auto:[{id:'arcane',sup:[null]},null,null,null],act:[{id:'nova',sup:[null]},null,null,null],inv:[{s:'multi'}],orbs:{aug:1,map:1}});
  save();return id}
function fixChar(c){c.auto=c.auto||[null,null,null,null];c.act=c.act||[null,null,null,null];c.inv=c.inv||[];c.gear=c.gear||{};c.asc=c.asc||{};c.tree=c.tree||[];
  c.lvl=c.lvl||1;c.xp=c.xp||0;c.gold=c.gold||0;c.maxArea=c.maxArea||0;c.deaths=c.deaths||0;c.mapLvl=c.mapLvl||{};
  c.orbs=Object.assign({aug:0,reroll:0,qual:0,sock:0,map:0},c.orbs||{});if(c.stones){c.orbs.sock+=c.stones;c.stones=0}
  delete c.ups;c.ascE=Math.max(c.ascE||0,Object.keys(c.asc).length);return c}

/* ================= Menü: Charaktere, eigene Fragen, Sichern/Laden ================= */
function customQs(){return M.custom.split('\n').map(l=>l.split(';').map(s=>s.trim()).filter(Boolean)).filter(a=>a.length>=3)}
let delArm=null;
function renderMenu(){
  const cs=Object.values(M.chars);
  $('chars').innerHTML=cs.length?cs.map(c=>`<div><span><b>${esc(c.name)}</b> · Stufe ${c.lvl} · Gebiet ${c.maxArea+1}: ${esc(AREAS[Math.min(c.maxArea,AREAS.length-1)].n)}</span><span class="row">
    <button class="mini" data-play="${esc(c.id)}">Spielen</button><button class="mini ghost" data-del="${esc(c.id)}">${delArm===c.id?'Wirklich löschen?':'Löschen'}</button></span></div>`).join('')
    :'<div><span>Noch kein Charakter. Gib unten einen Namen ein.</span></div>';
  if($('cq').value!==M.custom)$('cq').value=M.custom;$('only').checked=!!M.only;$('codeOn').checked=M.code!==false;if($('nn').value!==M.draft)$('nn').value=M.draft||'';
  const n=customQs().length;$('cqn').textContent=n?n+(n>1?' eigene Fragen erkannt':' eigene Frage erkannt'):'';
}
$('chars').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.play){delArm=null;openChar(b.dataset.play)}
  else if(b.dataset.del){if(delArm===b.dataset.del){delete M.chars[b.dataset.del];delArm=null;save()}else delArm=b.dataset.del;renderMenu()}});
$('mk').onclick=()=>{const n=$('nn').value.trim()||'Held';const id=newChar(n);M.draft='';$('nn').value='';save();openChar(id)};
$('nn').addEventListener('input',()=>{M.draft=$('nn').value;save()});
$('nn').addEventListener('keydown',e=>{if(e.key==='Enter')$('mk').click()});
$('cq').addEventListener('input',()=>{M.custom=$('cq').value;save();renderMenu()});
$('only').addEventListener('change',()=>{M.only=$('only').checked;save()});
$('codeOn').addEventListener('change',()=>{M.code=$('codeOn').checked;save()});
$('exp').onclick=async()=>{const txt=JSON.stringify({game:'aschenhain',v:2,chars:M.chars,custom:M.custom,only:M.only},null,1);
  $('impt').value=txt;try{await navigator.clipboard.writeText(txt);$('impm').textContent='Kopiert. In eine Datei wie aschenhain.json einfügen und speichern.'}
  catch(e){$('impt').select();$('impm').textContent='Kopieren wurde blockiert. Der Text steht im Feld darunter und ist markiert: mit Strg+C kopieren.'}};
function importText(txt){try{const d=JSON.parse(txt);if(!d||typeof d.chars!=='object')throw 0;let n=0;
    for(const c of Object.values(d.chars)){if(!c||!c.name)continue;for(const [k,o] of Object.entries(M.chars))if(o.name===c.name)delete M.chars[k];M.chars[c.id||('c'+n+Date.now())]=fixChar(c);n++}
    if(typeof d.custom==='string'&&d.custom.trim()){M.custom=d.custom;M.only=!!d.only}save();renderMenu();$('impm').textContent=n+(n===1?' Charakter geladen.':' Charaktere geladen.')}
  catch(e){$('impm').textContent='Das ist kein gültiger Aschenhain-Spielstand.'}}
$('imp').onclick=()=>importText($('impt').value);
$('impf').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;f.text().then(importText);e.target.value=''});

/* ================= Charakter-Bildschirm & Händler ================= */
const SHOP=[{id:'reroll',c:40},{id:'aug',c:60},{id:'qual',c:90},{id:'map',c:100},{id:'sock',c:150},{id:'sup',n:'Zufälliges Support-Gem',c:80},{id:'skill',n:'Zufälliges Skill-Gem',d:'Bevorzugt eines, das du noch nicht hast',c:250}];
function openChar(id){C=fixChar(M.chars[id]);state='char';['menu','dead','pause','pick','gems','tree','craft'].forEach(i=>$(i).hidden=true);$('hud').hidden=true;$('char').hidden=false;
  if(!scene.fog)buildWorld(0);renderChar()}
function renderChar(){
  $('cn').textContent=C.name;
  const tp=treePts(),ap=ascPts(),orbN=Object.values(C.orbs).reduce((a,b)=>a+b,0);
  $('cinfo').textContent=`Stufe ${C.lvl} · ${C.gold} Gold · ${orbN} Kugeln · ${C.deaths} Tode`+(tp?` · ${tp} freie Talentpunkte`:'')+(ap?` · ${ap} freie Aufstiegspunkte`:'');
  $('areas').innerHTML=AREAS.map((a,i)=>`<button data-a="${i}" ${i>C.maxArea?'disabled':''}><i style="background:#${a.cry.toString(16).padStart(6,'0')}"></i>${i+1} · ${esc(a.n)}${C.mapLvl[i]?' <b style="color:#ff6a5e">Karte +'+C.mapLvl[i]+'</b>':''}<span>${esc(a.topic)}${i>C.maxArea?' · gesperrt':''}</span></button>`).join('');
  $('shop').innerHTML=SHOP.map(s=>{const o=ORBS[s.id];return `<div><span><b>${esc(s.n||o.n)}</b>${o?' · '+esc(o.d)+' <span style="opacity:.7">(hast du: '+C.orbs[s.id]+')</span>':s.d?' · '+s.d:''}</span><button data-buy="${s.id}" ${C.gold<s.c?'disabled':''}>${s.c} Gold</button></div>`}).join('');
}
$('areas').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)startArea(+b.dataset.a)});
$('shop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const s=SHOP.find(x=>x.id===b.dataset.buy);C.gold-=s.c;
  let msg;if(ORBS[s.id]){C.orbs[s.id]++;msg=ORBS[s.id].n+' gekauft. Anwenden in der Werkbank.'}else{const g=randGem(s.id==='skill'?1:0);C.inv.push(g);msg='Gekauft: '+gemName(g)+'. Unter „Gems verwalten“ einsetzen.'}
  save();renderChar();$('shopm').textContent=msg});
$('back').onclick=toMenu;
$('gemsBtn').onclick=()=>openGems('char');
$('treeBtn').onclick=()=>openTree('char');
$('craftBtn').onclick=()=>openCraft('char');

/* ================= Three.js-Szene ================= */
const canvas=$('c');
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene=new T.Scene();
scene.background=new T.Color(0x3a2c4a);scene.fog=new T.Fog(0x3a2c4a,8,56);
const cam=new T.PerspectiveCamera(78,1,.05,200);cam.rotation.order='YXZ';scene.add(cam);
scene.add(new T.HemisphereLight(0xc2b0ff,0x3a2a1a,.8));
const sun=new T.DirectionalLight(0xffb27a,.75);sun.position.set(-30,40,20);scene.add(sun);
const BOX=new T.BoxGeometry(1,1,1);
const MC={};
const mat=(c,e)=>{const k=c+'_'+(e?1:0);return MC[k]||(MC[k]=e?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}))};
const WHITE=new T.MeshBasicMaterial({color:0xffffff});
function box(w,h,d,c,x,y,z,par,e){const m=new T.Mesh(BOX,mat(c,e));m.scale.set(w,h,d);m.position.set(x,y,z);(par||scene).add(m);return m}
function tex(cols,n=32){const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d');
  for(let y=0;y<n;y+=4)for(let x=0;x<n;x+=4){const v=R();g.fillStyle=v<.45?cols[0]:v<.78?cols[1]:v<.93?cols[2]:cols[3];g.fillRect(x,y,4,4)}
  const t=new T.CanvasTexture(cv);t.magFilter=t.minFilter=T.NearestFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(70,70);return t}

/* ---------- Welt ---------- */
const ARENA=56,obs=[];
const ground=new T.Mesh(new T.PlaneGeometry(260,260),new T.MeshLambertMaterial());ground.rotation.x=-Math.PI/2;scene.add(ground);
let W=new T.Group(),crystal,cl,emb=[];
function buildWorld(ai){
  const A_=AREAS[ai];scene.remove(W);W=new T.Group();scene.add(W);obs.length=0;emb=[];
  scene.background.setHex(A_.fog);scene.fog.color.setHex(A_.fog);
  const old=ground.material.map;ground.material.map=tex(A_.g);ground.material.needsUpdate=true;if(old)old.dispose();
  for(let i=0;i<95;i++){const x=rand(-ARENA,ARENA),z=rand(-ARENA,ARENA);if(Math.hypot(x,z)<10)continue;
    if(R()<.62){const h=rand(2.5,4.5),s=rand(2.4,3.6);box(.8,h,.8,0x4a3426,x,h/2,z,W);box(s,s*.8,s,pick(A_.leaf),x,h+s*.3,z,W);box(s*.6,s*.5,s*.6,pick(A_.leaf),x,h+s*.85,z,W);obs.push({x,z,r:.7})}
    else{const s=rand(1,2.4);box(s,s*.7,s*1.1,pick(A_.rock),x,s*.35,z,W);obs.push({x,z,r:s*.62})}}
  for(let i=0;i<8;i++){const a=i/8*TAU,x=Math.cos(a)*7,z=Math.sin(a)*7,h=i%3?rand(1.2,2.6):4;box(1,h,1,0x8a8278,x,h/2,z,W);if(h>3)box(1.4,.4,1.4,0x9a9286,x,h,z,W);obs.push({x,z,r:.75})}
  crystal=box(.7,1.4,.7,A_.cry,0,1.1,0,W,1);box(2.2,.4,2.2,pick(A_.rock),0,.2,0,W);obs.push({x:0,z:0,r:1.2});
  cl=new T.PointLight(A_.cry,1.2,16);cl.position.set(0,2,0);W.add(cl);
  for(let a=-ARENA-2;a<=ARENA+2;a+=2)for(const [x,z] of [[a,-ARENA-2],[a,ARENA+2],[-ARENA-2,a],[ARENA+2,a]]){const h=rand(2,5);box(2,h,2,pick(A_.rock),x,h/2,z,W)}
  for(let i=0;i<70;i++)emb.push({m:box(.08,.08,.08,A_.cry,rand(-50,50),rand(.5,8),rand(-50,50),W,1),s:rand(.2,.6),o:R()*TAU});
}

/* ---------- Stab in der Hand, Skill-Effekte am Spieler ---------- */
const vm=new T.Group();cam.add(vm);vm.position.set(.42,-.44,-.75);vm.rotation.set(-.45,0,-.15);
box(.07,1,.07,0x6b4a2a,0,0,0,vm);box(.2,.06,.2,0xd8b04a,0,.45,0,vm);
const gem=box(.16,.16,.16,0xc58bff,0,.56,0,vm,1);gem.add(new T.PointLight(0xb07bff,.7,7));
let kick=0;
const whirlM=new T.Group();for(let i=0;i<3;i++){const b=box(2.6,.08,.22,0xe8e8ff,0,0,0,whirlM,1);b.rotation.y=i/3*Math.PI}whirlM.visible=false;scene.add(whirlM);
const auraM=new T.Mesh(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:0xff6a2a,transparent:true,opacity:.55,side:T.DoubleSide}));auraM.rotation.x=-Math.PI/2;auraM.visible=false;scene.add(auraM);

/* ---------- Sound ---------- */
let AC=null;const last={};
function sfx(t){if(!AC)return;const n=AC.currentTime;if(last[t]&&n-last[t]<.04)return;last[t]=n;
  const S={shot:['square',740,300,.05,.025],hit:['triangle',220,90,.07,.04],kill:['square',300,60,.12,.05],nova:['sine',900,120,.45,.12],fire:['sawtooth',180,60,.35,.08],
    zap:['sawtooth',1400,300,.2,.05],hurt:['square',140,60,.2,.1],lvl:['triangle',440,880,.4,.1],pick:['sine',1200,1600,.05,.03],dash:['triangle',300,900,.15,.06],
    heal:['sine',500,1000,.3,.08],gold:['square',1600,2400,.08,.03],wrong:['sawtooth',200,80,.5,.08],item:['triangle',600,1500,.25,.07],slash:['triangle',500,150,.12,.06]}[t];
  const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
  o.type=S[0];o.frequency.setValueAtTime(S[1],n);o.frequency.exponentialRampToValueAtTime(S[2],n+S[3]);
  g.gain.setValueAtTime(S[4],n);g.gain.exponentialRampToValueAtTime(.0001,n+S[3]);o.start(n);o.stop(n+S[3]+.02)}

/* ================= Zustand ================= */
let state='menu',P,run,A=0,tA=0,phase,done,shrineT,qdeck=[],portal=null,enc=null,codeUsed=false;
let enemies=[],bolts=[],eproj=[],drops=[],shrines=[],parts=[],fx=[],blades=[],later=[],orbs=[],rains=[],spawnT=0;
let RT={auto:[],act:[]};const DASH={t:0},FL={t:0};
const DM=()=>P.dmg*(1+P.G.dmg/100),MX=()=>Math.round((P.max+P.G.life)*P.lifeMul),LV=()=>1+.1*(C.lvl-1),ARM=()=>P.G.arm+P.arm;

/* ---------- Gems ---------- */
function mods(g){const m={dmg:1,rate:1,area:1,proj:0,pierce:0,chain:0,burn:0,chill:0,leech:0,echo:0,luck:0};
  for(const s of g.sup||[])if(s)for(const [k,v] of Object.entries(SUPS[s].mod)){if(k==='dmg'||k==='rate'||k==='area')m[k]*=v;else m[k]+=v}return m}
const DEFG={m:mods({sup:[]}),id:'none',sk:{tags:[]}};
const gemName=g=>g.s?SUPS[g.s].n+' (Support)':SKILLS[g.id].n;
const fits=(s,id)=>!SUPS[s].tag||SUPS[s].tag.split('|').some(t=>SKILLS[id].tags.includes(t));
function owned(){return [...C.auto,...C.act,...C.inv].filter(g=>g&&g.id).map(g=>g.id)}
function randGem(pSkill){if(R()<pSkill){const own=owned(),free=Object.keys(SKILLS).filter(k=>!own.includes(k));return {id:pick(free.length?free:Object.keys(SKILLS)),sup:[null]}}
  return {s:pick(Object.keys(SUPS))}}
function applyGems(){
  RT.auto=C.auto.map((g,i)=>g&&C.lvl>=AUTO_UNLOCK[i]?{g,sk:SKILLS[g.id],m:mods(g),t:.3+i*.2,id:g.id}:null);
  RT.act=C.act.map(g=>g?{g,sk:SKILLS[g.id],m:mods(g),t:0,cdMax:1,id:g.id}:null);
  if(P){P.auraOn=false;P.whirlT=0}
  renderBar()}
function renderBar(){
  const one=(id,key,g,small,lock)=>{const sk=g&&SKILLS[g.id];return `<div class="sk${small?' small':''}${lock?' lock':''}" id="${id}" title="${sk?esc(sk.n):''}" style="${sk?'border-color:'+sk.col+'80':''}"><span class="ab" style="color:${sk?sk.col:'#fff6'}">${lock?lock:sk?sk.ab:'–'}</span><div class="cd"></div><b>${key}</b></div>`};
  $('skills').innerHTML=C.auto.map((g,i)=>one('ska'+i,'A',g,1,C.lvl<AUTO_UNLOCK[i]?AUTO_UNLOCK[i]:0)).join('')+'<span class="sep"></span>'+
    one('skd','⇧',{id:'_dash'}&&null,0,0).replace('–','<svg viewBox="0 0 30 30" width="26"><polyline points="4,16 14,16 14,8 26,16 14,24 14,16" fill="#c9a8ff"/></svg>')+
    C.act.map((g,i)=>one('skq'+i,ACT_KEYS[i]==='RMB'?'RM':ACT_KEYS[i],g,0,0)).join('')+
    `<div class="sk" id="skf"><svg viewBox="0 0 30 30" width="28"><rect x="12" y="3" width="6" height="7" fill="#c9b89a"/><circle cx="15" cy="18" r="9" fill="#e0453a"/></svg><div class="cd"></div><b>F</b><em></em></div>`}

/* ---------- Gem-Fenster ---------- */
let sel=null,gemsFrom='play';
function openGems(from){if(from==='play'&&state!=='play'&&state!=='pause')return;gemsFrom=from;sel=null;$('gmsg').textContent='Klicke ein Gem im Vorrat und dann einen Platz oder eine Fassung. Klick auf etwas Eingesetztes legt es zurück in den Vorrat. Neue Fassungen gibt es in der Werkbank mit der Fassungskugel.';
  if(from!=='char'){state='gems';document.exitPointerLock?.()}['char','pause','tree','craft'].forEach(i=>$(i).hidden=true);$('gems').hidden=false;renderGems()}
function closeGems(){$('gems').hidden=true;save();if(gemsFrom==='char'){renderChar();$('char').hidden=false}else{applyGems();state='play';tryLock()}}
$('gclose').onclick=closeGems;
function supHtml(s){const S=SUPS[s];return `<span class="plus">${esc(S.p)}</span> · <span class="minus">${esc(S.m)}</span>${S.tag?' · passt zu: '+S.tag.split('|').map(t=>TAGN[t]).join(' oder '):''}`}
function renderGems(){
  const slot=(type,i)=>{const g=C[type][i],w=type+':'+i,key=type==='auto'?'Auto '+(i+1):ACT_KEYS[i]==='RMB'?'Rechtsklick':ACT_KEYS[i];
    if(type==='auto'&&C.lvl<AUTO_UNLOCK[i])return `<div class="slot lockd"><button class="gemb" disabled><b>${key}</b>ab Stufe ${AUTO_UNLOCK[i]}</button></div>`;
    if(!g)return `<div class="slot"><button class="gemb" data-slot="${w}"><b>${key}</b><span style="opacity:.6">leer</span></button></div>`;
    const sk=SKILLS[g.id];
    return `<div class="slot" style="border-color:${sk.col}60"><button class="gemb" data-slot="${w}"><b style="background:${sk.col}40">${key}</b>${esc(sk.n)}</button>
      <p>${esc(sk.d)}${sk.minus?' <span class="minus">'+esc(sk.minus)+'</span>':''}</p>
      <div class="socks">${g.sup.map((s,j)=>`<button class="sock${s?' on':''}" data-sock="${w}:${j}" title="${s?esc(SUPS[s].p+' / '+SUPS[s].m):''}">${s?esc(SUPS[s].n):'leere Fassung'}</button>`).join('')}
</div></div>`};
  $('gauto').innerHTML=[0,1,2,3].map(i=>slot('auto',i)).join('');
  $('gact').innerHTML=[0,1,2,3].map(i=>slot('act',i)).join('');
  $('ginv').innerHTML=C.inv.length?C.inv.map((g,i)=>g.s?`<button class="inv sp4${sel===i?' sel':''}" data-inv="${i}"><h4>${esc(SUPS[g.s].n)}</h4>Support · ${supHtml(g.s)}</button>`
    :`<button class="inv sk4${sel===i?' sel':''}" data-inv="${i}"><h4 style="color:${SKILLS[g.id].col}">${esc(SKILLS[g.id].n)}</h4>${SKILLS[g.id].auto?'Auto-Attacke':'Aktiver Skill'} · ${esc(SKILLS[g.id].d)}${SKILLS[g.id].minus?' <span class="minus">'+esc(SKILLS[g.id].minus)+'</span>':''} · ${g.sup.length} Fassung${g.sup.length>1?'en':''}</button>`).join('')
    :'<p style="opacity:.7">Leer. Gems gibt es aus Schreinen, von Bossen, seltenen Gegnern und beim Händler.</p>';
}
$('gems').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const msg=t=>$('gmsg').textContent=t;const it=sel!==null?C.inv[sel]:null;
  if(b.dataset.inv!==undefined){const i=+b.dataset.inv;sel=sel===i?null:i;msg(sel===null?'':C.inv[sel].s?'Jetzt eine Fassung eines passenden Skills anklicken.':'Jetzt einen '+(SKILLS[C.inv[sel].id].auto?'Auto-Platz':'aktiven Platz')+' anklicken.')}
  else if(b.dataset.slot){const [type,i]=b.dataset.slot.split(':');const cur=C[type][i];
    if(it&&it.s)msg('Support-Gems kommen in eine Fassung, nicht auf einen Platz.');
    else if(it){if(!!SKILLS[it.id].auto!==(type==='auto'))return msg(SKILLS[it.id].auto?'Das ist eine Auto-Attacke. Sie gehört auf einen Auto-Platz.':'Das ist ein aktiver Skill. Er gehört auf Q, E, R oder Rechtsklick.');
      C[type][i]=it;C.inv.splice(sel,1);if(cur)C.inv.push(cur);sel=null;msg(SKILLS[it.id].n+' eingesetzt.')}
    else if(cur){C.inv.push(cur);C[type][i]=null;msg(SKILLS[cur.id].n+' liegt wieder im Vorrat.')}}
  else if(b.dataset.sock){const [type,i,j]=b.dataset.sock.split(':');const g=C[type][i],cur=g.sup[j];
    if(it&&it.id)msg('Skill-Gems kommen auf einen Platz, nicht in eine Fassung.');
    else if(it){if(!fits(it.s,g.id))return msg(SUPS[it.s].n+' passt nicht zu '+SKILLS[g.id].n+'. Es braucht: '+SUPS[it.s].tag.split('|').map(t=>TAGN[t]).join(' oder ')+'.');
      if(g.sup.includes(it.s)&&cur!==it.s)return msg('Dieses Support-Gem steckt schon in '+SKILLS[g.id].n+'.');
      g.sup[j]=it.s;C.inv.splice(sel,1);if(cur)C.inv.push({s:cur});sel=null;msg(SUPS[it.s].n+' verstärkt jetzt '+SKILLS[g.id].n+'.')}
    else if(cur){C.inv.push({s:cur});g.sup[j]=null;msg(SUPS[cur].n+' liegt wieder im Vorrat.')}}
  save();renderGems()});

/* ================= Gebiete & Lauf ================= */
function clearArea(){
  for(const e of enemies)scene.remove(e.g);for(const b of [...bolts,...eproj,...drops,...orbs])scene.remove(b.m);for(const s of shrines)scene.remove(s.g);
  if(portal)scene.remove(portal.g);enemies=[];bolts=[];eproj=[];drops=[];shrines=[];orbs=[];rains=[];portal=null;later=[];endEnc();
}
function buildP(){
  for(const b of blades)scene.remove(b);blades=[];
  P={x:0,z:5,y:0,vy:0,yaw:0,pitch:0,hp:0,max:100,lifeMul:1,arm:0,taken:1,spd:6.5,dmg:1,as:1,proj:0,pierce:0,cdr:1,regen:.5,onKill:0,magnet:3.5,area:1,chain:0,crit:.05,mleech:0,noRegen:0,
     inc:{all:0,fire:0,chain:0,area:0,proj:0,melee:0,cold:0,dot:0,bolt:0},
     flask:3,flaskMax:3,flaskKills:0,inv:0,dashT:0,dx:0,dz:0,bob:0,frostT:4,whirlT:0,whirlTick:0,auraOn:false,auraTick:0,G:{arm:0,life:0,dmg:0,spd:0,regen:0,crit:0},K:C.asc};
  for(const id of C.tree)if(TN[id])applyFx(TN[id].fx);
  for(const c of ASCT)for(const [id,,,fx] of c.nodes)if(C.asc[id]&&fx)applyFx(fx);
  if(C.asc.blade){addBlade();addBlade()}
  P.as=Math.max(.3,P.as);P.cdr=Math.max(.35,P.cdr);
  calcG();P.hp=MX();P.flask=P.flaskMax;applyGems();
}
function deck(ai){const c=customQs();return shuffle(M.only&&c.length?c:c.concat(QS[ai]))}
function drawQ(){if(!qdeck.length)qdeck=deck(A);return qdeck.pop()}
function startArea(ai){
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}
  buildP();run={start:ai,kills:0,asked:0,correct:0,gold:0,map:C.mapLvl[ai]||0};C.mapLvl[ai]=0;save();DASH.t=0;FL.t=0;
  ['menu','char','dead','pause','pick','gems','tree','craft'].forEach(i=>$(i).hidden=true);$('hud').hidden=false;
  enterArea(ai);state='play';tryLock()}
function enterArea(ai){
  if(run&&run.start!==ai)run.map=0;clearArea();A=ai;buildWorld(ai);P.x=0;P.z=5;P.yaw=0;P.pitch=0;tA=0;spawnT=2;done=0;codeUsed=false;phase='shrines';shrineT=5;qdeck=deck(ai);
  if(ai>C.maxArea)C.maxArea=ai;save();
  banner('Gebiet '+(ai+1)+': '+AREAS[ai].n,AREAS[ai].topic)}

/* ---------- Gegner ---------- */
const TYPES={
  zombie:{hp:32,spd:2.3,dmg:9,xp:1,s:1,skin:0x6f9a4a,body:0x4a5f8a,leg:0x3e3a5a,eye:0xff3b2f,arms:-1.4},
  skel:{hp:24,spd:3.3,dmg:8,xp:1,s:.95,skin:0xe6e1d3,body:0xd6d0c0,leg:0xc9c3b3,eye:0x66e0ff,arms:-.2,thin:1},
  imp:{hp:16,spd:5,dmg:6,xp:1,s:.7,skin:0xb8322a,body:0x8a2420,leg:0x5a1814,eye:0xffd23b,arms:-.6,horns:1},
  hexer:{hp:45,spd:2.1,dmg:10,xp:3,s:1.05,skin:0x9a8a7a,body:0x2b2440,leg:0x2b2440,eye:0x7dff7a,arms:-.9,ranged:1,hood:1},
  brute:{hp:150,spd:1.8,dmg:20,xp:6,s:1.75,skin:0x7a5a7e,body:0x4a3a2e,leg:0x3a2e26,eye:0xff8a2a,arms:-.3}
};
function limb(par,x,y,w,h,c,s){const p=new T.Group();p.position.set(x*s,y*s,0);par.add(p);return [p,box(w*s,h*s,w*s,c,0,-h*s/2,0,p)]}
function spawn(type,elite=0,boss=false,at,st=0){
  const D=TYPES[type],s=D.s*(boss?1.6:1)*(elite?1.2:1),g=new T.Group(),pm=[],lw=D.thin?.22:.32,bw=type==='brute'?1.1:.75;
  const [l1,m1]=limb(g,-.2,.8,lw,.8,D.leg,s),[l2,m2]=limb(g,.2,.8,lw,.8,D.leg,s);
  pm.push(m1,m2,box(bw*s,.85*s,.45*s,D.body,0,1.22*s,0,g));
  const [a1,m3]=limb(g,-(bw/2+.15),1.6,lw*.9,.75,D.skin,s),[a2,m4]=limb(g,bw/2+.15,1.6,lw*.9,.75,D.skin,s);
  a1.rotation.x=a2.rotation.x=D.arms;
  pm.push(m3,m4,box(.55*s,.55*s,.55*s,D.skin,0,1.93*s,0,g));
  if(D.hood)pm.push(box(.66*s,.5*s,.66*s,D.body,0,2.08*s,-.05*s,g));
  if(D.horns)pm.push(box(.1*s,.3*s,.1*s,0x2a1a14,-.2*s,2.3*s,0,g),box(.1*s,.3*s,.1*s,0x2a1a14,.2*s,2.3*s,0,g));
  if(D.ranged)box(.18*s,.18*s,.18*s,D.eye,-(bw/2+.15)*s,1.05*s,.45*s,g,1);
  const ec=elite===2?0xffd23b:elite===1?0x7aa2ff:st?0x5fd0ff:D.eye;
  box(.12*s,.08*s,.05*s,ec,-.13*s,1.97*s,.28*s,g,1);box(.12*s,.08*s,.05*s,ec,.13*s,1.97*s,.28*s,g,1);
  if(elite)box(.5*s,.12*s,.5*s,ec,0,2.35*s,0,g,1);
  let x,z;if(at){x=at.x+rand(-3,3);z=at.z+rand(-3,3)}else{const a=R()*TAU,d=rand(24,34);x=P.x+Math.cos(a)*d;z=P.z+Math.sin(a)*d}
  g.position.set(clamp(x,-ARENA,ARENA),0,clamp(z,-ARENA,ARENA));scene.add(g);
  const am=1+A*.75,hm=am*(1+tA/60*.3)*(elite===2?6:elite===1?2.8:1)*(boss?12:1)*(1+.6*st);
  const e={g,type,D,pm,legs:[l1,l2],arms:[a1,a2],hp:D.hp*hm,max:D.hp*hm,spd:D.spd*(elite?1.1:1)*(1+A*.05)*(1+st*.04),dmg:D.dmg*(1+A*.35)*(1+tA/300)*(elite?1.3:1)*(boss?1.4:1)*(1+.25*st),
    r:.45*s,h:2.2*s,elite,xp:D.xp*(elite===2?8:elite===1?3:1)*(boss?15:1)*(st?2:1)*(1+A*.5),anim:R()*9,atk:0,hitT:0,slowT:0,bladeT:0,boss,st,dots:[],dotN:0,dotT:0};
  enemies.push(e);return e;
}
function poolType(){const d=tA+A*40,p=['zombie','zombie','skel'];if(d>25)p.push('skel','imp');if(d>50)p.push('imp','imp');if(d>80)p.push('hexer');if(d>110)p.push('brute');return pick(p)}

/* ---------- Beute ---------- */
const SLOTS={helm:['Helm',[['arm',6,12],['life',5,15]]],chest:['Brustpanzer',[['arm',14,26]]],boots:['Stiefel',[['arm',4,9],['spd',3,6]]],ring:['Ring',[['dmg',4,8]]]};
const AFF={arm:['Rüstung',6,16,''],life:['Leben',10,25,''],dmg:['Schaden',5,12,' %'],spd:['Tempo',4,8,' %'],regen:['Regeneration',.5,1.5,'/s'],crit:['Krit',2,5,' %']};
const INAMES={helm:['Eisenhaube','Aschenhelm','Rabenmaske'],chest:['Kettenhemd','Schuppenpanzer','Grabwams'],boots:['Wanderstiefel','Schattentreter','Glutsohlen'],ring:['Knochenring','Mondring','Funkenreif']};
const PRE=['Des Bitfürsten','Der Schleife','Des Compilers','Des Routers','Der Chiffre','Des Schlüssels'];
const rnd=(k,v)=>k==='regen'?Math.round(v*10)/10:Math.round(v);
function rollAff(sc){const k=pick(Object.keys(AFF)),f=AFF[k];return [k,rnd(k,rand(f[1],f[2])*(k==='crit'||k==='spd'?1:sc))]}
function genItem(rar,lvlA){const slot=pick(Object.keys(SLOTS)),sc=(1+(lvlA??A)*.5+(lvlA===undefined?tA/200:0))*(1+rar*.25),base={},aff=[];
  for(const [k,a,b] of SLOTS[slot][1])base[k]=rnd(k,(base[k]||0)+rand(a,b)*sc);
  for(let i=0;i<rar;i++)aff.push(rollAff(sc));
  const it={slot,rar,base,aff,q:0,sc,name:pick(INAMES[slot])};setRar(it);return it}
function setRar(it){it.rar=Math.min(2,it.aff.length);if(it.rar===2&&!it.name.includes(':'))it.name=pick(PRE)+': '+it.name}
function istats(it){if(!it.base){it.base=it.stats||{};it.aff=[];it.q=0;it.sc=1;delete it.stats}
  const st={};for(const [k,v] of [...Object.entries(it.base),...it.aff])st[k]=(st[k]||0)+v;for(const k in st)st[k]=rnd(k,st[k]*(1+.1*(it.q||0)));return st}
const score=it=>it?Object.entries(istats(it)).reduce((s,[k,v])=>s+v*({arm:1,life:1,dmg:3,spd:3,regen:10,crit:4}[k]),0):0;
const idesc=it=>Object.entries(istats(it)).map(([k,v])=>'+'+String(v).replace('.',',')+AFF[k][3]+' '+AFF[k][0]).join(', ')+(it.q?' · geläutert '+it.q+'/3':'');
function calcG(){const G={arm:0,life:0,dmg:0,spd:0,regen:0,crit:0};for(const s in C.gear)for(const [k,v] of Object.entries(istats(C.gear[s])))G[k]+=v;P.G=G;P.hp=Math.min(P.hp,MX());
  $('gear').innerHTML=Object.keys(SLOTS).map(s=>{const it=C.gear[s];return it?`<div style="color:${RC[it.rar]}">${esc(it.name)} <span style="opacity:.75">${esc(idesc(it))}</span></div>`:''}).join('')+
    (Object.keys(C.asc).length?`<div style="color:var(--gold)">Aufstieg: ${ASCT.filter(c=>c.nodes.some(n=>C.asc[n[0]])).map(c=>c.n).join(', ')}</div>`:'')+(ARM()?`<div>Schadensreduktion ${Math.round(ARM()/(ARM()+100)*100)} %</div>`:'')}
function gainItem(it){const cur=C.gear[it.slot];sfx('item');
  if(score(it)>score(cur)){C.gear[it.slot]=it;calcG();toast('Angelegt: '+it.name+' · '+idesc(it),RC[it.rar])}
  else{const g=5+it.rar*10+A*5;C.gold+=g;run.gold+=g;toast(it.name+' eingeschmolzen: +'+g+' Gold',RC[it.rar])}}
function randOrb(){let r=R()*Object.values(ORBS).reduce((a,o)=>a+o.w,0);for(const [k,o] of Object.entries(ORBS)){if((r-=o.w)<=0)return k}return 'aug'}
function gainOrb(k){C.orbs[k]++;sfx('item');toast(ORBS[k].n+' · K für die Werkbank',ORBS[k].col)}
function gainGem(g){C.inv.push(g);sfx('item');toast('Neues Gem: '+gemName(g)+' · Tab zum Einsetzen',g.s?'#8aa0c8':'#3fe0b0');save()}
const ORBG=new T.OctahedronGeometry(.22);
function drop(kind,x,z,v){let m;
  if(kind==='xp')m=new T.Mesh(ORBG,mat(v>=3?0xb07bff:0x5ff2e6,1));
  else if(kind==='gold'){m=new T.Mesh(BOX,mat(0xffd23b,1));m.scale.set(.3,.08,.3)}
  else{m=new T.Group();const c=kind==='orb'?parseInt(ORBS[v].col.slice(1),16):kind==='gem'?(v.s?0x8aa0c8:0x3fe0b0):[0xf3ecff,0x7aa2ff,0xf2c14e][v.rar];
    if(kind==='orb'){const o=new T.Mesh(new T.SphereGeometry(.25,8,6),mat(c,1));m.add(o)}else if(kind==='gem'){const o=new T.Mesh(ORBG,mat(c,1));o.scale.setScalar(1.8);m.add(o)}else box(.45,.45,.45,c,0,0,0,m,1);
    const b=new T.Mesh(BOX,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.45,fog:false}));b.scale.set(.07,4,.07);b.position.y=2;m.add(b)}
  m.position.set(x,.5,z);scene.add(m);drops.push({m,kind,v})}

/* ---------- Kampf-Helfer ---------- */
function fwd(){return new V3(0,0,-1).applyQuaternion(cam.quaternion)}
function fwd2(){return {x:-Math.sin(P.yaw),z:-Math.cos(P.yaw)}}
function muzzle(){return gem.getWorldPosition(new V3())}
function chest(e){return new V3(e.g.position.x,e.h*.6,e.g.position.z)}
function targets(n,range){const f=fwd(),list=[];
  for(const e of enemies){if(e.dead)continue;const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz);if(d>range)continue;list.push([d*((dx*f.x+dz*f.z)/(d||1)>.35?1:1.8),e])}
  return list.sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1])}
function aimPoint(){const f=fwd(),c=cam.position;let d=20;if(f.y<-.04)d=Math.min(25/Math.max(.2,Math.hypot(f.x,f.z)),c.y/-f.y);
  return new V3(clamp(c.x+f.x*d,-ARENA,ARENA),0,clamp(c.z+f.z*d,-ARENA,ARENA))}
const dns=[];
function dmgNum(p,txt,col,sz){if(dns.length>45)dns.shift().el.remove();const el=document.createElement('div');el.className='dn';el.textContent=txt;el.style.color=col;if(sz)el.style.fontSize=sz+'px';$('dn').appendChild(el);
  dns.push({el,p:p.clone().add(new V3(rand(-.3,.3),0,rand(-.3,.3))),life:.8})}
const dmgOf=(g,base)=>{let inc=1+P.inc.all;for(const t of g.sk.tags)inc+=P.inc[t]||0;return base*DM()*g.m.dmg*LV()*Math.max(.1,inc)};
function applyFx(fx){for(const [k,v] of Object.entries(fx)){if(k.startsWith('inc.'))P.inc[k.slice(4)]+=v;
  else({life:()=>P.max+=v,lifeMul:()=>P.lifeMul+=v,arm:()=>P.arm+=v,as:()=>P.as*=1+v,cdr:()=>P.cdr*=1-v,spd:()=>P.spd*=1+v,crit:()=>P.crit+=v,regen:()=>P.regen+=v,
    proj:()=>P.proj+=v,chain:()=>P.chain+=v,area:()=>P.area*=1+v,more:()=>P.dmg*=1+v,taken:()=>P.taken*=1+v,noRegen:()=>P.noRegen=1,kill:()=>P.onKill+=v,
    flask:()=>P.flaskMax+=v,mleech:()=>P.mleech+=v}[k]||(()=>0))()}}
function damage(e,a,col='#fff'){if(e.dead)return 0;const crit=R()<P.crit+P.G.crit/100;if(crit)a*=2;a=Math.max(1,Math.round(a));e.hp-=a;e.hitT=.1;
  dmgNum(chest(e).setY(e.h+.2),a+(crit?'!':''),crit?'#ffd23b':col);sfx('hit');if(e.hp<=0)kill(e);return a}
function hit(e,a,col,g){if(e.dead)return;if(g){if(g.m.luck)e.luck=1;if(g.m.chill)e.slowT=Math.max(e.slowT,2)}if(P.K.frost2&&e.slowT>0)a*=1.25;
  const d=damage(e,a,col);if(g&&g.m.burn&&!e.dead)e.dots.push({dps:d*g.m.burn/3,t:3});
  const lch=(g?g.m.leech:0)+(g&&g.sk.tags.includes('melee')?P.mleech:0);if(lch)P.hp=Math.min(MX(),P.hp+d*lch)}
function kill(e){
  e.dead=true;scene.remove(e.g);run.kills++;sfx('kill');
  burst(chest(e),e.D.skin,e.boss?40:12,5);burst(chest(e),e.D.body,e.boss?20:6,4);
  const x=e.g.position.x,z=e.g.position.z,n=Math.min(Math.ceil(e.xp),12);for(let i=0;i<n;i++)drop('xp',x+rand(-.7,.7),z+rand(-.7,.7),e.xp/n);
  const lk=(e.luck?2:1)*(1+.6*run.map);
  if(R()<.3*lk||e.elite)drop('gold',x+rand(-.5,.5),z+rand(-.5,.5),Math.ceil(rand(1,3)*(1+A*.5)*(e.elite?4:1)*lk));
  if(e.elite&&R()<.12*lk||e.st&&R()<.03*e.st||R()<.004*lk)drop('orb',x+rand(-.6,.6),z+rand(-.6,.6),randOrb());
  if(e.boss){for(let i=0;i<2;i++)drop('orb',x+rand(-2,2),z+rand(-2,2),randOrb());for(let i=0;i<2;i++)drop('item',x+rand(-2,2),z+rand(-2,2),genItem(2));drop('gem',x+rand(-2,2),z+rand(-2,2),randGem(1));drop('gem',x+rand(-2,2),z+rand(-2,2),randGem(0));
    for(let i=0;i<6;i++)drop('gold',x+rand(-2,2),z+rand(-2,2),10+A*5);
    spawnShrine('asc',x,z);phase='asc';banner('Der Wächter fällt','Der goldene Aufstiegsschrein ist erschienen')}
  else if(e.elite){drop('item',x,z,genItem(e.elite===2?2:R()<.5?1:2));if(R()<.06*lk)drop('gem',x+1,z,randGem(.25))}
  else if(e.st&&R()<.07*e.st*lk)drop('item',x,z,genItem(R()<.2*e.st?2:1));
  else if(R()<.012*lk)drop('item',x,z,genItem(R()<.3?1:0));
  if(e.st&&!e.elite)drop('gold',x,z,Math.ceil((2+2*e.st)*(1+A*.5)));
  if(P.onKill)P.hp=Math.min(MX(),P.hp+P.onKill);
  if(P.K.pyro3&&e.dots.length)explodeAt(chest(e),2.5,dmgOf({m:DEFG.m,sk:{tags:['fire','area']}},30),null,true,true);
  if(P.K.reaper&&run.kills%10===0){P.hp=Math.min(MX(),P.hp+MX()*.1);P.dmg*=1.02}
  if(++P.flaskKills>=25||e.elite||e.boss){P.flaskKills=0;if(P.flask<P.flaskMax)P.flask++}
}
function burst(p,col,n,spd){for(let i=0;i<n&&parts.length<280;i++){const m=new T.Mesh(BOX,mat(col));m.scale.setScalar(rand(.08,.2));m.position.copy(p);scene.add(m);
  parts.push({m,v:new V3(rand(-1,1)*spd,rand(.5,1.6)*spd,rand(-1,1)*spd),life:rand(.4,.9)})}}
function hurt(d){if(P.inv>0||state!=='play')return;d*=100/(100+ARM())*P.taken;if(P.K.iron&&P.hp<MX()*.35)d*=.6;
  P.hp-=d;P.inv=.4;sfx('hurt');$('vig').style.opacity=1;setTimeout(()=>$('vig').style.opacity=0,180);
  if(P.hp<=0&&P.K.iron3&&!P.lastStand){P.lastStand=1;P.hp=MX()*.3;P.inv=1.5;toast('Letztes Gefecht!','#9dff8a');return}
  if(P.hp<=0)end(false)}
function addFx(obj,life,upd,shared){scene.add(obj);fx.push({obj,life,max:life,upd,shared})}
function beam(a,b,col){addFx(new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:col,transparent:true})),.25,(o,k)=>o.material.opacity=k)}

/* ================= Skills ================= */
const BOLTM=mat(0xc58bff,1),FIREM=mat(0xff8a2a,1),EPM=mat(0x7dff7a,1),ARRM=mat(0x9dff8a,1),ORBM=mat(0x7ad8ff,1);
function bolt(g,e,base,kind){const o=muzzle(),sp=kind==='fire'?24:30,v=chest(e).sub(o).normalize().multiplyScalar(sp);
  const m=kind==='fire'?new T.Mesh(new T.SphereGeometry(.28,8,6),FIREM):new T.Mesh(BOX,BOLTM);if(kind!=='fire')m.scale.setScalar(.2);m.position.copy(o);scene.add(m);
  bolts.push({m,v,sp,life:1.3,dmg:dmgOf(g,base),pierce:g.m.pierce+P.pierce,chain:kind==='fire'?0:g.m.chain,hit:new Set(),k:kind,g})}
function explodeAt(p,r,dmg,g,fire,second){if(!second)sfx('fire');
  for(const e of enemies)if(Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<r+e.r)hit(e,dmg,'#ffb35a',g);
  const m=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:fire?0xff7a2a:0x9fe3ff,transparent:true}));m.position.copy(p);
  addFx(m,.35,(o,k)=>{o.scale.setScalar(.4+(1-k)*r);o.material.opacity=k*.8});burst(p,0xff8a2a,second?6:16,6);
  if(fire&&!second&&P.K.pyro)for(let i=0;i<3;i++){const a=i/3*TAU+R(),q=new V3(p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r);later.push({t:.15+i*.12,f:()=>explodeAt(q,r*.55,dmg*.5,g,true,true)})}}
function chainFrom(first,jumps,from,g,base){sfx('zap');const seen=new Set(),pts=[from];let cur=first;
  for(let i=0;i<=jumps&&cur;i++){seen.add(cur);const c=chest(cur),p0=pts[pts.length-1];
    for(let j=1;j<=4;j++){const q=p0.clone().lerp(c,j/5);q.x+=rand(-.4,.4);q.y+=rand(-.4,.4);q.z+=rand(-.4,.4);pts.push(q)}pts.push(c);
    hit(cur,dmgOf(g,base),'#bfe6ff',g);let nx=null,nd=9;
    for(const e of enemies){if(e.dead||seen.has(e))continue;const d=Math.hypot(e.g.position.x-cur.g.position.x,e.g.position.z-cur.g.position.z);if(d<nd){nd=d;nx=e}}cur=nx}
  addFx(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xdff3ff,transparent:true})),.25,(o,k)=>o.material.opacity=k)}
function ring(x,z,r,col,life,grow){const m=new T.Mesh(new T.RingGeometry(.85,1,48),new T.MeshBasicMaterial({color:col,transparent:true,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,.15,z);
  addFx(m,life,(o,k)=>{o.scale.setScalar(grow?1+(1-k)*(r-1):r);o.material.opacity=grow?k:.4+.4*Math.sin(k*30)})}
const SKF={
  arcane(g){const ts=targets(Math.max(1,1+g.m.proj+P.proj),24);if(!ts.length)return false;ts.forEach(e=>bolt(g,e,12,'arcane'));sfx('shot');kick=Math.max(kick,.6)},
  fireball(g){const ts=targets(Math.max(1,1+Math.floor((g.m.proj+P.proj)/2)),22);if(!ts.length)return false;ts.forEach(e=>bolt(g,e,30,'fire'));sfx('fire');kick=1},
  chainl(g){const t=targets(1,22)[0];if(!t)return false;chainFrom(t,3+P.chain+g.m.chain,muzzle(),g,26);kick=1},
  slash(g){const f=fwd2(),r=3.4*g.m.area*P.area;let any=false;
    for(const e of enemies){const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz)||1;if(d<r+e.r&&(dx*f.x+dz*f.z)/d>.2){hit(e,dmgOf(g,30),'#fff',g);any=true}}
    if(!any)return false;sfx('slash');
    const grp=new T.Group(),m=new T.Mesh(new T.RingGeometry(r*.55,r,20,1,Math.PI/2-1.1,2.2),new T.MeshBasicMaterial({color:0xf0f0ff,transparent:true,side:T.DoubleSide}));
    m.rotation.x=-Math.PI/2;grp.add(m);grp.position.set(P.x,1,P.z);grp.rotation.y=P.yaw;
    addFx(grp,.18,(o,k)=>{o.children[0].material.opacity=k*.8;o.rotation.y=P.yaw+(k-.5)*.8});
    grp.geometry=m.geometry;grp.material=m.material},
  nova(g){sfx('nova');const r=6*g.m.area*P.area;
    for(const e of enemies){const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz);if(d<r+e.r){e.slowT=3.5;hit(e,dmgOf(g,22),'#9fe3ff',g);if(d>.01&&!e.boss){e.g.position.x+=dx/d*2;e.g.position.z+=dz/d*2}}}
    ring(P.x,P.z,r,0x9fe3ff,.45,true);for(let i=0;i<24;i++){const a=i/24*TAU;burst(new V3(P.x+Math.cos(a)*2,.4,P.z+Math.sin(a)*2),0xbfefff,1,4)}},
  whirl(g){P.whirlT=3*(g.m.echo?2:1);P.whirlG=g;P.whirlTick=0;sfx('dash')},
  meteor(g){const p=aimPoint(),r=5*g.m.area*P.area;ring(p.x,p.z,r,0xff5a3a,1.5,false);
    const ball=new T.Mesh(new T.SphereGeometry(.9,10,8),FIREM);ball.position.set(p.x+6,24,p.z);addFx(ball,1.5,(o,k)=>{o.position.y=.5+k*24;o.position.x=p.x+k*6},true);
    later.push({t:1.5,f:()=>explodeAt(p.clone().setY(.5),r,dmgOf(g,130),g,true)})},
  aura(g){P.auraOn=!P.auraOn;P.auraG=g;toast(P.auraOn?'Glutmantel an':'Glutmantel aus','#ff8a2a')},
  drain(g){const ts=targets(Math.max(1,3+g.m.proj+P.proj),22);if(!ts.length)return false;sfx('zap');
    ts.forEach(e=>{e.dots.push({dps:dmgOf(g,70)/4,t:4,heal:.5});if(g.m.luck)e.luck=1;if(g.m.chill)e.slowT=2;beam(muzzle(),chest(e),0xb07bff)})},
  rain(g){rains.push({p:aimPoint(),t:2,acc:0,g});ring(rains[rains.length-1].p.x,rains[rains.length-1].p.z,5*g.m.area*P.area,0x9dff8a,2,false)},
  orb(g){const f=fwd2(),m=new T.Mesh(new T.SphereGeometry(.4,10,8),ORBM);m.position.set(P.x+f.x*1.5,1.3,P.z+f.z*1.5);scene.add(m);
    orbs.push({m,v:new V3(f.x*4,0,f.z*4),life:4,g,tick:0})}
};
function fire(rt,isAct){const r=SKF[rt.id](rt);if(r===false)return false;
  if(rt.m.echo&&!rt.sk.noEcho)later.push({t:isAct?.35:.25,f:()=>SKF[rt.id](rt)});return true}
function castAct(i){const rt=RT.act[i];if(!rt||state!=='play'||rt.t>0)return;
  if(fire(rt,true)){rt.cdMax=rt.sk.cd*Math.max(.35,P.cdr)/rt.m.rate;rt.t=rt.cdMax}}
function dash(){if(DASH.t>0)return;DASH.t=3*Math.max(.35,P.cdr);const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0);let mx=-Math.sin(P.yaw),mz=-Math.cos(P.yaw);
  if(f||r){mx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r;mz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r}
  const l=Math.hypot(mx,mz);P.dx=mx/l*42;P.dz=mz/l*42;P.dashT=.17;P.inv=.35;sfx('dash');burst(new V3(P.x,.5,P.z),0xc58bff,10,3);
  if(P.K.blade3){for(const e of enemies)if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<3.5+e.r)hit(e,dmgOf({m:DEFG.m,sk:{tags:['melee','area']}},40),'#fff',null);ring(P.x,P.z,3.5,0xe8e8ff,.3,true)}}
function flask(){if(FL.t>0||P.flask<=0||P.hp>=MX())return;FL.t=1;P.flask--;P.hp=Math.min(MX(),P.hp+MX()*(P.K.reaper3?.65:.45));sfx('heal');burst(new V3(P.x,1,P.z),0x9dff8a,14,3)}
function addBlade(){blades.push(box(.9,.12,.25,0xd8d8e8,0,-5,0,scene,1))}

/* ================= Auswahl: Stufenaufstieg, Fragen, Aufstieg ================= */
let offer=[];
function openPick(title,text,opts){state='pick';offer=opts;$('pt').textContent=title;$('pq').textContent=text;
  $('cards').innerHTML=opts.map((o,i)=>`<button class="card ${o.cls||RN[o.r||0]}" data-i="${i}"><kbd>${i+1}</kbd><h3>${esc(o.n)}</h3>${o.d?`<p>${esc(o.d)}</p>`:''}</button>`).join('');
  $('pick').hidden=false;$('hint').hidden=true;document.exitPointerLock?.()}
function closePick(){$('pick').hidden=true;state='play';save();tryLock()}
function choose(i){if(state==='pick'&&offer[i])offer[i].f()}
$('cards').addEventListener('click',e=>{const b=e.target.closest('.card');if(b)choose(+b.dataset.i)});
function levelUp(){C.xp-=nextXp(C.lvl);C.lvl++;sfx('lvl');burst(new V3(P.x,1,P.z),0xf2c14e,20,4);save();
  if(AUTO_UNLOCK.includes(C.lvl)){applyGems();toast('Stufe '+C.lvl+'! Neuer Auto-Platz frei (Tab) und +1 Talentpunkt (T)','#3fe0b0')}
  else toast('Stufe '+C.lvl+'! +1 Talentpunkt · Taste T','#f2c14e')}
function openQuiz(kind){const q=drawQ(),right=q[1];run.asked++;
  openPick(kind==='asc'?'Aufstiegsprüfung':'Wissensschrein · '+AREAS[A].topic,q[0],shuffle(q.slice(1)).map(a=>({n:a,cls:'ans',f:()=>answer(a===right,right,kind)})))}
function answer(ok,right,kind){
  if(kind==='asc'){
    if(ok){run.correct++;sfx('lvl');C.xp+=Math.ceil(nextXp(C.lvl)*.3);return openAsc()}
    sfx('wrong');return openPick('Leider falsch','Richtig wäre: „'+right+'“. Der Aufstieg bleibt diesmal verwehrt, das Portal öffnet sich trotzdem.',[{n:'Weiter',f:()=>{closePick();openPortal()}}])}
  if(ok){run.correct++;sfx('lvl');C.xp+=Math.ceil(nextXp(C.lvl)*.15);closePick();return startWave()}
  sfx('wrong');
  if(enc.stage===0){endEnc();return openPick('Leider falsch','Richtig wäre: „'+right+'“. Der Schrein verdirbt: Eine Elite-Horde bricht hervor, und der Schrein erscheint gleich woanders neu.',
    [{n:'Kämpfen',f:()=>{closePick();for(let i=0;i<3+A;i++)spawn(poolType(),1,false,{x:P.x+rand(-12,12),z:P.z+rand(-12,12)});shrineT=10}}])}
  const lost=enc.gold,li=enc.items.length+enc.gems.length+enc.orbs.length;done++;endEnc();
  openPick('Leider falsch','Richtig wäre: „'+right+'“. Der Schrein zerfällt und nimmt den Schatz mit ('+lost+' Gold und '+li+' weitere Schätze). Immerhin gilt er als gereinigt.',[{n:'Weiter',f:closePick}])}
function openAsc(){const all=ASCT.reduce((n,c)=>n+c.nodes.length,0);
  if(C.ascE>=all){C.gold+=150;return openPick('Aufstieg vollendet','Alle Aufstiegsknoten sind schon verdient. Du bekommst 150 Gold.',[{n:'Weiter',f:()=>{closePick();openPortal()}}])}
  C.ascE=Math.min(all,C.ascE+2);save();
  openPick('Aufstieg!','Du bekommst 2 Aufstiegspunkte. Verteile sie im Talentbaum, gern auch auf verschiedene Klassen.',
    [{n:'Jetzt verteilen',r:2,f:()=>{$('pick').hidden=true;openPortal();openTree('play')}},{n:'Später (Taste T)',f:()=>{closePick();openPortal()}}])}

/* ---------- Schrein-Prüfung: Frage richtig → Welle → sichern oder höher pokern ---------- */
const MAXST=5;
function startEnc(x,z){const r=new T.Mesh(new T.RingGeometry(9.6,10,64),new T.MeshBasicMaterial({color:0x5fd0ff,transparent:true,opacity:.5,side:T.DoubleSide}));
  r.rotation.x=-Math.PI/2;r.position.set(x,.1,z);scene.add(r);enc={x,z,stage:0,gold:0,items:[],gems:[],orbs:[],mobs:[],ring:r,active:false};openQuiz('quiz')}
function endEnc(){if(enc)scene.remove(enc.ring);enc=null}
function startWave(){const s=++enc.stage,n=5+3*s+A;enc.mobs=[];enc.active=true;
  enc.ring.material.color.setHex([0x5fd0ff,0x7aa2ff,0xc58bff,0xff8a2a,0xff3b2f][s-1]);
  for(let i=0;i<n;i++){const a=i/n*TAU,d=rand(6,10);enc.mobs.push(spawn(poolType(),R()<.08+.1*s?(R()<.04*s?2:1):0,false,{x:enc.x+Math.cos(a)*d,z:enc.z+Math.sin(a)*d},s))}
  if(s>=4)enc.mobs.push(spawn('brute',s===5?2:1,false,{x:enc.x,z:enc.z},s));
  banner('Schrein-Prüfung · Stufe '+s,n+' Wächter erheben sich')}
function waveCleared(){const s=enc.stage;enc.active=false;sfx('item');
  enc.gold+=Math.round((15+10*s*s)*(1+A*.5));
  enc.items.push(genItem(s>=3?2:R()<.4*s?2:1));if(s>=4)enc.items.push(genItem(2));
  if(s>=2)enc.gems.push(randGem(s>=3?.5:.3));if(s>=4)enc.gems.push(randGem(.6));enc.orbs.push(randOrb());if(s>=3)enc.orbs.push(randOrb());if(s===5)enc.orbs.push('map');
  const loot=enc.gold+' Gold, '+enc.items.length+(enc.items.length>1?' Gegenstände':' Gegenstand')+' ('+enc.items.map(i=>['normal','magisch','selten'][i.rar]).join(', ')+')'+
    (enc.gems.length?', '+enc.gems.map(gemName).join(', '):'')+(enc.orbs.length?', '+enc.orbs.map(k=>ORBS[k].n).join(', '):'');
  const opts=[{n:'Schatz sichern',d:loot+'. Der Schrein gilt als gereinigt.',r:1,f:()=>{
    C.gold+=enc.gold;run.gold+=enc.gold;sfx('gold');enc.items.forEach(gainItem);enc.gems.forEach(g=>C.inv.push(g));enc.orbs.forEach(k=>C.orbs[k]++);
    if(enc.gems.length)toast('Neue Gems: '+enc.gems.map(gemName).join(', ')+' · Tab zum Einsetzen','#3fe0b0');
    done++;endEnc();closePick()}}];
  if(s<MAXST)opts.push({n:'Noch eine Frage wagen',d:'Stufe '+(s+1)+': mehr und stärkere Wächter, mehr Elite, bessere Beute'+(s===1?', ab jetzt auch Gems':s===2?', ab jetzt mehr Kugeln':'')+'. Bei falscher Antwort ist der ganze Schatz verloren.',r:2,f:()=>openQuiz('quiz')});
  openPick('Stufe '+s+' bestanden','Im Schatz liegen: '+loot+'.',opts)}

/* ---------- Code-Schrein: echte Python-Aufgabe, ausgeführt mit Natter ---------- */
const NATTER='https://cdn.jsdelivr.net/npm/@natterjs/web@0.2.0/dist/natter-web.js';
let NAT=null,natP=null,kc=null;
function loadNatter(){if(NAT)return Promise.resolve(NAT);if(!natP)natP=import(NATTER).then(m=>NAT=m,e=>{natP=null;throw e});return natP}
function openCode(x,z){codeUsed=true;C.codeDone=C.codeDone||[];
  const tasks=CODE[A],open=tasks.filter(t=>!C.codeDone.includes(t.f)),t=pick(open.length?open:tasks);
  kc={t,x,z,runner:null,busy:false,tok:'§'+Math.random().toString(36).slice(2,8)};
  state='code';document.exitPointerLock?.();$('hint').hidden=true;
  $('kt').textContent='Code-Schrein · '+AREAS[A].topic;$('ka').textContent=t.a;
  const key='aschenhain-code-'+t.f;$('ked').value=localStorage.getItem(key)||t.s;
  $('kout').textContent='';$('ktests').innerHTML='';$('kstat').textContent=NAT?'':'Python wird geladen …';
  $('code').hidden=false;setTimeout(()=>$('ked').focus(),50);
  loadNatter().then(()=>{if(kc&&!kc.busy)$('kstat').textContent=''},()=>{if(!kc)return;
    $('code').hidden=true;kc=null;state='play';toast('Python konnte nicht geladen werden (kein Internet?). Hier steht stattdessen ein Wissensschrein.','#ff8a7a');startEnc(x,z)})}
function kOut(t,cls){const el=$('kout'),sp=document.createElement('span');if(cls)sp.className=cls;sp.textContent=t;el.appendChild(sp);el.scrollTop=el.scrollHeight}
function pyStr(s){return JSON.stringify(s)}
async function runCode(check){if(!kc||kc.busy)return;let N;try{N=await loadNatter()}catch(e){return}
  const t=kc.t,src=$('ked').value;try{localStorage.setItem('aschenhain-code-'+t.f,src)}catch(e){}
  kc.busy=true;$('kout').textContent='';if(check)$('ktests').innerHTML='';$('kstat').textContent='läuft …';
  let out='',why='';const tok=kc.tok;
  const harness=check?'\n\n__T = ['+t.t.map(([c,e])=>'('+pyStr(c)+', lambda: '+c+', '+e+')').join(', ')+']\n'+
    'for __i, (__l, __f, __e) in enumerate(__T):\n    try:\n        __g = __f()\n        print("'+tok+'", __i, "1" if __g == __e else "0", repr(__g), sep="|")\n'+
    '    except Exception as __x:\n        print("'+tok+'", __i, "E", type(__x).__name__ + ": " + str(__x), sep="|")\n':'';
  const r=N.createRunner({
    onOutput:(txt,kind)=>{out+=txt;if(!check||!txt.includes(tok))kOut(txt,kind==='err'?'err':'')},
    onError:(err,{source})=>{try{const d=N.describeError(err,{lang:'de',source});why=d.title+(d.line&&!/Zeile/.test(d.title)?' (Zeile '+d.line+')':'')+': '+d.text}catch(e){why=String(err&&err.message||err)}kOut('\n'+why+'\n','err')},
    onInput:()=>{why='input() wird hier nicht gebraucht: Die Funktion bekommt ihre Werte als Parameter.';kOut('\n'+why+'\n','err');r.stop()}});
  kc.runner=r;const to=setTimeout(()=>{why='Abgebrochen nach 3 Sekunden. Läuft eine Schleife endlos?';kOut('\n'+why+'\n','err');r.stop()},3000);
  let res;try{res=await r.run(src+harness,{seed:7})}catch(e){res='error';kOut('\n'+e.message+'\n','err')}
  clearTimeout(to);if(!kc)return;kc.busy=false;kc.runner=null;
  // Ausgaben ohne Testzeilen zeigen
  if(check){$('kout').textContent='';const lines=out.split('\n'),own=lines.filter(l=>!l.startsWith(tok)).join('\n').trim();if(own)kOut(own+'\n');if(why)kOut(why+'\n','err')}
  if(!check){$('kstat').textContent=res==='done'?'fertig':'';return}
  const got={};for(const l of out.split('\n'))if(l.startsWith(tok+'|')){const [,i,st,...rest]=l.split('|');got[i]=[st,rest.join('|')]}
  let ok=0;$('ktests').innerHTML=t.t.map(([c,e],i)=>{const g=got[i];if(g&&g[0]==='1')ok++;
    return `<li class="${g&&g[0]==='1'?'ok':'no'}">${g&&g[0]==='1'?'✔':'✘'} ${esc(c)}<br>${g?(g[0]==='E'?'Fehler: '+esc(g[1]):(g[0]==='1'?'= '+esc(e):'erwartet '+esc(e)+', bekommen '+esc(g[1]))):'nicht erreicht'}</li>`}).join('');
  $('kstat').textContent=ok+' von '+t.t.length+' Tests bestanden';
  if(ok===t.t.length&&res==='done'){sfx('lvl');setTimeout(()=>codeWon(),700)}else sfx('wrong')}
function closeCode(){if(kc&&kc.runner)kc.runner.stop();$('code').hidden=true;const k=kc;kc=null;return k}
function codeWon(){const k=closeCode();if(!k)return;C.codeDone=C.codeDone||[];if(!C.codeDone.includes(k.t.f))C.codeDone.push(k.t.f);run.correct++;
  const g=Math.round(120*(1+A*.6)),its=[genItem(2),genItem(R()<.5?2:1)],gm=randGem(.6),ob=[randOrb(),randOrb(),'sock'];
  C.xp+=Math.ceil(nextXp(C.lvl)*.4);C.gold+=g;run.gold+=g;sfx('gold');its.forEach(gainItem);C.inv.push(gm);ob.forEach(o=>C.orbs[o]++);done++;save();
  burst(new V3(k.x,1,k.z),0x3fe0b0,40,6);
  openPick('Code-Schrein gemeistert!','Alle Tests bestanden. Belohnung: '+g+' Gold, 2 Gegenstände, '+gemName(gm)+', '+ob.map(o=>ORBS[o].n).join(', ')+' und viel Erfahrung. Der Schrein gilt als gereinigt.',[{n:'Weiter',r:2,f:closePick}])}
function giveCode(){const k=closeCode();if(!k)return;sfx('wrong');
  openPick('Code-Schrein aufgegeben','Der Schrein verdirbt: Eine Elite-Horde bricht hervor. Gleich erscheint ein normaler Wissensschrein. Dein Code bleibt gespeichert, du kannst die Aufgabe im nächsten Durchlauf erneut versuchen.',
    [{n:'Kämpfen',f:()=>{closePick();for(let i=0;i<3+A;i++)spawn(poolType(),1,false,{x:P.x+rand(-12,12),z:P.z+rand(-12,12)});shrineT=8}}])}
$('krun').onclick=()=>runCode(false);$('kchk').onclick=()=>runCode(true);$('kgive').onclick=giveCode;
$('ked').addEventListener('keydown',e=>{const ta=e.target;
  if(e.key==='Tab'){e.preventDefault();const a=ta.selectionStart,b=ta.selectionEnd,v=ta.value;
    if(a===b&&!e.shiftKey){ta.setRangeText('    ',a,b,'end')}
    else{const ls=v.lastIndexOf('\n',a-1)+1,blk=v.slice(ls,b),nb=e.shiftKey?blk.replace(/^ {1,4}/gm,''):blk.replace(/^/gm,'    ');ta.setRangeText(nb,ls,b,'select')}}
  else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();runCode(false)}
  else if(e.key==='Enter'){e.preventDefault();const a=ta.selectionStart,v=ta.value,ls=v.lastIndexOf('\n',a-1)+1,line=v.slice(ls,a),ind=line.match(/^ */)[0]+(/:\s*$/.test(line)?'    ':'');ta.setRangeText('\n'+ind,a,ta.selectionEnd,'end')}});

/* ---------- Schreine & Portal ---------- */
function spawnShrine(kind,x,z){
  if(x===undefined){const a=R()*TAU,d=rand(15,25);x=P.x+Math.cos(a)*d;z=P.z+Math.sin(a)*d}
  const o={x:clamp(x,-ARENA+4,ARENA-4),z:clamp(z,-ARENA+4,ARENA-4)};pushOut(o,1.8);
  const c=kind==='asc'?0xf2c14e:kind==='code'?0x3fe0b0:0x5fd0ff,g=new T.Group();g.position.set(o.x,0,o.z);
  box(1.8,.5,1.8,0x6b6670,0,.25,0,g);box(1.2,.3,1.2,0x8a8278,0,.65,0,g);for(const [a,b] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])box(.25,1.6,.25,0x8a8278,a,.8,b,g);
  const top=box(.7,.7,.7,c,0,1.7,0,g,1);
  const bm=new T.Mesh(BOX,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.3,fog:false}));bm.scale.set(.35,30,.35);bm.position.y=15;g.add(bm);
  const lt=new T.PointLight(c,1,8);lt.position.y=2;g.add(lt);
  scene.add(g);shrines.push({g,top,kind,x:o.x,z:o.z})}
function openPortal(){phase='portal';const f=fwd2(),x=clamp(P.x+f.x*6,-ARENA+3,ARENA-3),z=clamp(P.z+f.z*6,-ARENA+3,ARENA-3),g=new T.Group();
  g.position.set(x,0,z);g.rotation.y=P.yaw;const lastA=A===AREAS.length-1,c=lastA?0xf2c14e:AREAS[A+1].cry;
  const rg=new T.Mesh(new T.TorusGeometry(1.5,.22,6,24),mat(c,1));rg.position.y=1.9;g.add(rg);
  const disc=new T.Mesh(new T.CircleGeometry(1.35,24),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.45,side:T.DoubleSide}));disc.position.y=1.9;g.add(disc);
  scene.add(g);portal={g,ring:rg,x,z};
  if(!lastA&&C.maxArea<A+1){C.maxArea=A+1;save()}
  banner('Portal geöffnet',lastA?'Der Weg aus dem Aschenhain':'Weiter nach '+AREAS[A+1].n+' · '+AREAS[A+1].topic)}


/* ================= Talentbaum ================= */
const TN={},TE=[];
(()=>{const add=(id,r,a,k,spec,col,sec)=>{TN[id]={id,x:Math.sin(a)*r*52,y:-Math.cos(a)*r*52,k,col,sec,n:k==='s'?spec[0]:spec[0],d:k==='s'?'':spec[1],fx:k==='s'?spec[1]:spec[2]}};
  TN.start={id:'start',x:0,y:0,k:'start',col:'#f3ecff',n:'Anfang',d:'Hier beginnt jeder Weg. Lerne in jede Richtung, ganz ohne Klasse.',fx:{}};
  SECTORS.forEach((S,s)=>{const a=s/6*TAU,p='s'+s+'_';
    add(p+1,1,a,'s',S.small,S.col,s);add(p+2,2,a,'s',S.small,S.col,s);add(p+3,3,a,'n',S.notable,S.col,s);add(p+4,4,a,'s',S.small,S.col,s);add(p+5,5,a,'s',S.small,S.col,s);add(p+6,6.15,a,'k',S.key,S.col,s);
    add(p+'a',2.85,a+.42,'s',S.spur,S.col,s);add(p+'b',3.75,a+.47,'s',S.spur,S.col,s);add(p+'c',4.7,a+.5,'n',S.spurN,S.col,s);
    add('r'+s,2.05,a+TAU/12,'s',RINGN,'#f3ecff',s);
    TE.push(['start',p+1],[p+1,p+2],[p+2,p+3],[p+3,p+4],[p+4,p+5],[p+5,p+6],[p+2,p+'a'],[p+'a',p+'b'],[p+'b',p+'c'],['r'+s,p+2],['r'+s,'s'+((s+1)%6)+'_2'])})})();
const NB={};for(const [a,b] of TE){(NB[a]=NB[a]||[]).push(b);(NB[b]=NB[b]||[]).push(a)}
const treePts=()=>C?C.lvl-1-C.tree.length:0;
const ascPts=()=>C?C.ascE-Object.keys(C.asc).length:0;
const has=id=>id==='start'||C.tree.includes(id);
const canTake=id=>!has(id)&&NB[id].some(has);
function canDrop(id){if(!C.tree.includes(id))return false;const rest=new Set(C.tree.filter(x=>x!==id)),seen=new Set(['start']),q=['start'];
  while(q.length){const c=q.pop();for(const n of NB[c])if(rest.has(n)&&!seen.has(n)){seen.add(n);q.push(n)}}return [...rest].every(x=>seen.has(x))}
let tsel='start',treeFrom='play';
function openTree(from){if(from==='play'&&state!=='play'&&state!=='pick'&&state!=='pause')return;treeFrom=from;if(from!=='char'){state='tree';document.exitPointerLock?.()}
  ['char','pause','pick','gems','craft'].forEach(i=>$(i).hidden=true);$('tree').hidden=false;renderTree()}
function closeTree(){$('tree').hidden=true;save();if(treeFrom==='char'){renderChar();$('char').hidden=false}else{refreshP();state='play';tryLock()}}
$('tclose').onclick=closeTree;
function refreshP(){const keep={x:P.x,z:P.z,y:P.y,yaw:P.yaw,pitch:P.pitch,hp:P.hp/MX(),flask:P.flask};buildP();Object.assign(P,keep);P.hp=keep.hp*MX();P.flask=Math.min(keep.flask,P.flaskMax)}
function renderTree(){
  const L=TE.map(([a,b])=>`<line x1="${TN[a].x}" y1="${TN[a].y}" x2="${TN[b].x}" y2="${TN[b].y}" class="${has(a)&&has(b)?'on':''}"/>`).join('');
  const N=Object.values(TN).map(n=>{const r={s:9,n:15,k:21,start:14}[n.k],on=has(n.id),av=canTake(n.id);
    return `<circle cx="${n.x}" cy="${n.y}" r="${r}" data-n="${n.id}" tabindex="0" role="button" aria-label="${esc(n.n)}" class="${tsel===n.id?'selc':''}"
      fill="${on?n.col:av?'#3a2e4e':'#1d1629'}" stroke="${on?'#f2c14e':av?n.col:'#4a4058'}"/>`}).join('');
  const lab=Object.values(TN).filter(n=>n.k==='n'||n.k==='k').map(n=>`<text x="${n.x}" y="${n.y+(n.y>=0?(n.k==='k'?38:30):-(n.k==='k'?28:22))}">${esc(n.n)}</text>`).join('');
  const sec=SECTORS.map((S,s)=>{const a=s/6*TAU;return `<text x="${Math.sin(a)*6.15*52+(Math.sin(a)>.1?-8:Math.sin(a)<-.1?8:0)}" y="${-Math.cos(a)*6.15*52+(Math.cos(a)>0?-44:56)}" style="fill:${S.col};font:700 15px 'Pixelify Sans',sans-serif">${esc(S.n)}</text>`}).join('');
  $('tsvg').innerHTML=L+N+lab+sec;
  $('tpts').innerHTML=`Talentpunkte frei: <b style="color:var(--gold)">${treePts()}</b> <span style="font:14px system-ui;opacity:.75">· 1 pro Stufe</span>`;
  const n=TN[tsel],on=has(n.id),kind={s:'Kleiner Knoten',n:'Großer Knoten',k:'Schlüsselstein',start:'Startpunkt'}[n.k];
  $('tinfo').innerHTML=`<h4 style="color:${n.col}">${esc(n.n)}</h4><p style="opacity:.75">${kind}${n.sec!==undefined?' · '+esc(SECTORS[n.sec].n):''}</p>${n.d?`<p>${esc(n.d)}</p>`:''}
    ${n.id==='start'?'':on?`<button class="mini ghost" data-tact="drop" ${canDrop(n.id)?'':'disabled'}>Verlernen</button>${canDrop(n.id)?'':'<p style="font-size:13px;opacity:.7;margin-top:6px">Erst die Knoten dahinter verlernen.</p>'}`
      :`<button class="mini" data-tact="take" ${canTake(n.id)&&treePts()>0?'':'disabled'}>Lernen (1 Punkt)</button>${canTake(n.id)?'':'<p style="font-size:13px;opacity:.7;margin-top:6px">Nur Knoten neben gelernten Knoten lassen sich lernen.</p>'}`}`;
  $('apts').innerHTML=`Aufstiegspunkte frei: <b style="color:var(--gold)">${ascPts()}</b> · 2 pro bestandener Aufstiegsprüfung. Klassen lassen sich frei mischen.`;
  $('asc').innerHTML=ASCT.map(c=>`<div><h5 style="color:${c.col}">${esc(c.n)}</h5>${c.nodes.map(([id,nm,d],i)=>{const on=!!C.asc[id],can=!on&&(i===0||C.asc[c.nodes[i-1][0]])&&ascPts()>0,
    last=on&&(i===2||!C.asc[c.nodes[i+1][0]]);return `<button class="an${on?' on':can?' can':''}" data-asc="${id}" ${on&&!last||!on&&!can?'disabled':''} title="${on?'Klick: verlernen':'Klick: lernen'}"><b>${esc(nm)}</b>${esc(d)}</button>`}).join('')}</div>`).join('');
}
$('tsvg').addEventListener('click',e=>{const c=e.target.closest('circle');if(!c)return;const id=c.dataset.n;
  if(tsel===id&&canTake(id)&&treePts()>0){C.tree.push(id);sfx('pick')}tsel=id;renderTree()});
$('tsvg').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('circle');if(c){e.preventDefault();tsel=c.dataset.n;renderTree();$('tinfo').querySelector('button')?.focus()}}});
$('tinfo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.tact==='take'&&canTake(tsel)&&treePts()>0)C.tree.push(tsel);else if(b.dataset.tact==='drop'&&canDrop(tsel))C.tree=C.tree.filter(x=>x!==tsel);sfx('pick');save();renderTree()});
$('asc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const id=b.dataset.asc;if(C.asc[id])delete C.asc[id];else C.asc[id]=1;sfx('pick');save();renderTree()});

/* ================= Werkbank: Kugeln mit Fragen ================= */
let csel=null,cquiz=null,craftFrom='play';
function openCraft(from){if(from==='play'&&state!=='play'&&state!=='pause')return;craftFrom=from;cquiz=null;$('cmsg').textContent='';if(from!=='char'){state='craft';document.exitPointerLock?.()}
  ['char','pause','pick','gems','tree'].forEach(i=>$(i).hidden=true);$('craft').hidden=false;renderCraft()}
function closeCraft(){if(cquiz){C.orbs[cquiz.orb]=Math.max(0,C.orbs[cquiz.orb]-1);cquiz=null;toast('Frage abgebrochen: Die Kugel ist verbraucht.','#ff8a7a')}$('craft').hidden=true;save();if(craftFrom==='char'){renderChar();$('char').hidden=false}else{calcG();state='play';tryLock()}}
$('cclose').onclick=closeCraft;
function craftQ(){const c=customQs(),ai=Math.floor(R()*(C.maxArea+1));return pick(M.only&&c.length?c:c.concat(QS[ai]))}
function targetsFor(k){const t=ORBS[k].t;
  if(t==='item')return Object.keys(SLOTS).filter(s=>C.gear[s]).map(s=>({id:'i:'+s,n:C.gear[s].name,col:RC[C.gear[s].rar],d:SLOTS[s][0]+' · '+idesc(C.gear[s])+' · '+C.gear[s].aff.length+'/4 Zusatzwerte',
    ok:k==='aug'?C.gear[s].aff.length<4:k==='reroll'?C.gear[s].aff.length>0:(C.gear[s].q||0)<3,why:k==='aug'?'Schon 4 Zusatzwerte.':k==='reroll'?'Hat noch keine Zusatzwerte.':'Schon 3-mal geläutert.'}));
  if(t==='gem')return [...C.auto.map((g,i)=>g&&{id:'g:auto:'+i,g}),...C.act.map((g,i)=>g&&{id:'g:act:'+i,g})].filter(Boolean).map(o=>({id:o.id,n:SKILLS[o.g.id].n,col:SKILLS[o.g.id].col,d:o.g.sup.length+' von 5 Fassungen',ok:o.g.sup.length<5,why:'Hat schon 5 Fassungen.'}));
  return AREAS.map((a,i)=>({id:'m:'+i,n:(i+1)+' · '+a.n,col:'#'+a.cry.toString(16).padStart(6,'0'),d:a.topic+' · Kartenstufe '+(C.mapLvl[i]||0)+' von 3',ok:i<=C.maxArea&&(C.mapLvl[i]||0)<3,why:i>C.maxArea?'Gebiet noch gesperrt.':'Schon Kartenstufe 3.'}))}
function renderCraft(){
  $('corbs').innerHTML=Object.entries(ORBS).map(([k,o])=>`<button class="inv${csel===k?' sel':''}" data-orb="${k}" ${C.orbs[k]?'':'disabled'}><div class="orb"><i style="background:${o.col};color:${o.col}"></i><div><h4 style="color:${o.col}">${esc(o.n)} · ${C.orbs[k]}</h4>${esc(o.d)}</div></div></button>`).join('')
    +'<p style="font-size:14px;opacity:.75">Kugeln findest du bei Elite-Gegnern, Bossen, in Schrein-Schätzen und beim Händler.</p>';
  if(cquiz){$('ctt').textContent='Frage';
    $('ctgt').innerHTML=`<div class="quiz"><p>${esc(cquiz.q[0])}</p>${cquiz.ans.map((a,i)=>`<button class="tg" data-ans="${i}"><b>${i+1}</b> · ${esc(a)}</button>`).join('')}</div>`;return}
  if(!csel){$('ctt').textContent='Ziel';$('ctgt').innerHTML='<p style="opacity:.75">Wähle links eine Kugel.</p>';return}
  const ts=targetsFor(csel);$('ctt').textContent='Ziel für '+ORBS[csel].n;
  $('ctgt').innerHTML=ts.length?ts.map(t=>`<button class="tg" data-tgt="${t.id}" ${t.ok?'':'disabled'}><h4 style="color:${t.col}">${esc(t.n)}</h4>${esc(t.d)}${t.ok?'':' · <span class="minus">'+esc(t.why)+'</span>'}</button>`).join(''):'<p style="opacity:.75">Kein passendes Ziel. Lege zuerst einen Gegenstand an oder setze ein Gem ein.</p>'}
function applyOrb(k,tid){const [t,a,b]=tid.split(':');
  if(t==='i'){const it=C.gear[a],sc=it.sc||1+C.maxArea*.5;
    if(k==='aug'){it.aff.push(rollAff(sc));setRar(it);return 'Neuer Zusatzwert: '+idesc(it)}
    if(k==='reroll'){it.aff=it.aff.map(()=>rollAff(sc));return 'Neu gewürfelt: '+idesc(it)}
    if(k==='qual'){it.q=(it.q||0)+1;return 'Geläutert: '+idesc(it)}}
  if(t==='g'){const g=C[a][b];g.sup.push(null);if(state!=='char')applyGems();return SKILLS[g.id].n+' hat jetzt '+g.sup.length+' Fassungen. Support-Gems setzt du im Gem-Fenster ein.'}
  if(t==='m'){C.mapLvl[a]=(C.mapLvl[a]||0)+1;return AREAS[a].n+' ist jetzt Kartenstufe '+C.mapLvl[a]+'. Wirkt beim nächsten Start dieses Gebiets.'}}
$('craft').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.orb){if(cquiz)return;csel=csel===b.dataset.orb?null:b.dataset.orb;$('cmsg').textContent=''}
  else if(b.dataset.tgt){const q=craftQ();cquiz={q,ans:shuffle(q.slice(1)),orb:csel,tgt:b.dataset.tgt};$('cmsg').textContent='Beantworte die Frage, damit die Kugel wirkt.'}
  else if(b.dataset.ans!==undefined){const ok=cquiz.ans[+b.dataset.ans]===cquiz.q[1];C.orbs[cquiz.orb]--;
    if(ok){sfx('lvl');$('cmsg').textContent='Richtig! '+applyOrb(cquiz.orb,cquiz.tgt)}else{sfx('wrong');$('cmsg').textContent='Leider falsch. Richtig wäre: „'+cquiz.q[1]+'“. Die Kugel ist verbraucht.'}
    cquiz=null;if(!C.orbs[csel])csel=null;save()}
  renderCraft()});
addEventListener('keydown',e=>{if(state!=='craft'&&!(craftFrom==='char'&&!$('craft').hidden))return;if(cquiz&&/^Digit[1-6]$/.test(e.code)){const b=$('ctgt').querySelector(`[data-ans="${+e.code.slice(5)-1}"]`);if(b)b.click()}});

/* ================= Eingabe ================= */
const keys={};let locked=false,lockOk=false,drag=false;const sens=.0022;
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('textarea,input'))return;
  if(e.code==='Space'||e.code==='Tab')e.preventDefault();keys[e.code]=true;
  if(state==='play'){
    if(e.code==='KeyQ')castAct(0);else if(e.code==='KeyE')castAct(1);else if(e.code==='KeyR')castAct(2);else if(e.code==='KeyC')castAct(3);
    else if(e.code==='ShiftLeft'||e.code==='ShiftRight')dash();else if(e.code==='KeyF')flask();
    else if(e.code==='Tab'||e.code==='KeyI')openGems('play');else if(e.code==='KeyT')openTree('play');else if(e.code==='KeyK')openCraft('play');else if(e.code==='Escape'&&!locked)pause()}
  else if(state==='gems'&&(e.code==='Tab'||e.code==='Escape'||e.code==='KeyI'))closeGems();
  else if(state==='tree'&&(e.code==='KeyT'||e.code==='Escape'))closeTree();
  else if(state==='craft'&&(e.code==='KeyK'||e.code==='Escape'))closeCraft();
  else if(state==='pick'&&/^Digit[1-6]$/.test(e.code))choose(+e.code.slice(5)-1);
  else if(state==='code'&&e.code==='Escape')$('ked').focus()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(locked)lockOk=true;else if(state==='play'&&lockOk)pause();$('hint').hidden=locked||state!=='play'});
addEventListener('mousemove',e=>{if(state!=='play'||!(locked||drag))return;P.yaw-=e.movementX*sens;P.pitch=clamp(P.pitch-e.movementY*sens,-1.45,1.45)});
canvas.addEventListener('mousedown',e=>{if(state!=='play')return;if(!locked){drag=true;tryLock()}else if(e.button===2)castAct(3)});
addEventListener('mouseup',()=>drag=false);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function tryLock(){try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function pause(){state='pause';$('pause').hidden=false}
function toMenu(){state='menu';clearArea();['dead','pause','pick','char','gems','tree','craft','code'].forEach(i=>$(i).hidden=true);$('hud').hidden=true;C=null;renderMenu();$('menu').hidden=false;document.exitPointerLock?.()}
$('again').onclick=()=>startArea(A);
$('tochar').onclick=()=>{clearArea();openChar(C.id)};
$('resume').onclick=()=>{$('pause').hidden=true;state='play';tryLock()};
$('pgems').onclick=()=>{$('pause').hidden=true;state='play';openGems('play')};
$('ptree').onclick=()=>{$('pause').hidden=true;state='play';openTree('play')};
$('pcraft').onclick=()=>{$('pause').hidden=true;state='play';openCraft('play')};
$('quit').onclick=()=>{save();clearArea();openChar(C.id)};
function end(won){state='dead';document.exitPointerLock?.();$('pause').hidden=true;
  if(!won){C.deaths++;C.xp=Math.max(0,C.xp-Math.floor(nextXp(C.lvl)*.1))}save();
  $('dt').textContent=won?'Der Aschenhain ist befreit':'Gefallen in '+AREAS[A].n;
  $('final').innerHTML=[['Gebiet',(A+1)+' / '+AREAS.length],['Stufe',C.lvl],['Kills',run.kills],['Fragen richtig',run.correct+' / '+run.asked],['Gold',run.gold]].map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('');
  $('best2').textContent=won?'Alle Gebiete geschafft. Du kannst jedes Gebiet erneut spielen.':'Beute, Gems und Stufen bleiben erhalten. Beim Tod gehen 10 % Erfahrung der aktuellen Stufe verloren.';$('dead').hidden=false}

/* ================= HUD ================= */
let toastT,banT;
function toast(s,col){const el=$('toast');el.textContent=s;el.style.color=col||'#fff';el.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>el.style.opacity=0,2800)}
function banner(a,b){$('bt').textContent=a;$('bs').textContent=b||'';$('banner').style.opacity=1;clearTimeout(banT);banT=setTimeout(()=>$('banner').style.opacity=0,3200)}
const rc=$('radar').getContext('2d');
function radar(){rc.clearRect(0,0,130,130);const c=65,k=65/32,cs=Math.cos(P.yaw),sn=Math.sin(P.yaw);
  rc.strokeStyle='#ffffff25';rc.beginPath();rc.arc(c,c,32,0,TAU);rc.stroke();
  const dot=(x0,z0,col,s)=>{const dx=x0-P.x,dz=z0-P.z;let x=(dx*cs-dz*sn)*k,y=(dx*sn+dz*cs)*k;const l=Math.hypot(x,y);if(l>58){x*=58/l;y*=58/l}rc.fillStyle=col;rc.fillRect(c+x-s/2,c+y-s/2,s,s)};
  for(const e of enemies)dot(e.g.position.x,e.g.position.z,e.boss?'#ff3b2f':e.elite===2?'#ffd23b':e.elite?'#7aa2ff':e.D.ranged?'#7dff7a':'#ff8a7a',e.boss?8:e.elite?5:3);
  for(const d of drops)if(d.kind==='item'||d.kind==='gem'||d.kind==='orb')dot(d.m.position.x,d.m.position.z,d.kind==='gem'?'#3fe0b0':d.kind==='orb'?ORBS[d.v].col:RC[d.v.rar],4);
  for(const s of shrines)dot(s.x,s.z,s.kind==='asc'?'#f2c14e':s.kind==='code'?'#3fe0b0':'#5fd0ff',10);
  if(portal)dot(portal.x,portal.z,'#c58bff',10);
  rc.fillStyle='#fff';rc.beginPath();rc.moveTo(c,c-7);rc.lineTo(c-5,c+5);rc.lineTo(c+5,c+5);rc.fill()}
function setCd(id,k){const el=$(id);if(el)el.children[1].style.height=Math.max(0,Math.min(1,k))*100+'%'}
function hud(){
  $('hp').firstElementChild.style.transform=`scaleX(${Math.max(0,P.hp/MX())})`;$('hp').lastElementChild.textContent=Math.ceil(Math.max(0,P.hp))+' / '+MX();
  $('xp').firstElementChild.style.transform=`scaleX(${Math.min(1,C.xp/nextXp(C.lvl))})`;
  $('area').innerHTML=`Gebiet <b>${A+1}</b> ${esc(AREAS[A].n)}`+(run.map?` <b style="color:#ff6a5e">Karte +${run.map}</b>`:'');$('lv').textContent=C.lvl;$('kl').textContent=run.kills;$('gd').textContent=C.gold;
  $('goal').textContent=enc&&enc.active?`Schrein-Prüfung Stufe ${enc.stage}: ${enc.mobs.filter(m=>!m.dead).length} Wächter übrig · Schatz ${enc.gold} Gold`
    :phase==='shrines'?`Wissensschreine ${done} / 3 · folge dem `+(shrines[0]&&shrines[0].kind==='code'?'grünen Lichtstrahl (Code-Schrein)':'blauen Lichtstrahl'):phase==='boss'?'Besiege den Wächter':phase==='asc'?'Lege am goldenen Schrein die Aufstiegsprüfung ab':'Betritt das Portal';
  RT.auto.forEach((rt,i)=>{if(rt)setCd('ska'+i,rt.t/(rt.sk.cd/(rt.m.rate*P.as)))});
  RT.act.forEach((rt,i)=>{if(!rt)return;setCd('skq'+i,rt.t/rt.cdMax);$('skq'+i).classList.toggle('on',rt.id==='aura'&&P.auraOn||rt.id==='whirl'&&P.whirlT>0)});
  $('tabh').textContent='Tab · Gems   T · Talente'+(treePts()+ascPts()?' ('+(treePts()+ascPts())+' frei)':'')+'   K · Werkbank';
  setCd('skd',DASH.t/(3*Math.max(.35,P.cdr)));setCd('skf',P.flask?FL.t:1);$('skf').querySelector('em').textContent=P.flask}

/* ================= Spiel-Update ================= */
function pushOut(o,r){for(const b of obs){const dx=o.x-b.x,dz=o.z-b.z,m=r+b.r;if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz);if(d<m&&d>1e-4){o.x=b.x+dx/d*m;o.z=b.z+dz/d*m}}
  o.x=clamp(o.x,-ARENA,ARENA);o.z=clamp(o.z,-ARENA,ARENA)}
let saveT=0;
function update(dt){
  tA+=dt;if((saveT+=dt)>10){saveT=0;save()}
  if(keys.ArrowLeft)P.yaw+=2.4*dt;if(keys.ArrowRight)P.yaw-=2.4*dt;if(keys.ArrowUp)P.pitch=Math.min(1.45,P.pitch+1.5*dt);if(keys.ArrowDown)P.pitch=Math.max(-1.45,P.pitch-1.5*dt);
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  const mx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r,mz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r,ml=Math.hypot(mx,mz),sp=P.spd*(1+P.G.spd/100)*(P.whirlT>0?.7:1);
  if(P.dashT>0){P.dashT-=dt;P.x+=P.dx*dt;P.z+=P.dz*dt}else if(ml>0){P.x+=mx/ml*sp*dt;P.z+=mz/ml*sp*dt;P.bob+=dt*11}
  if(keys.Space&&P.y<=0)P.vy=7.5;P.vy-=22*dt;P.y=Math.max(0,P.y+P.vy*dt);
  pushOut(P,.45);
  cam.position.set(P.x,1.6+P.y+Math.sin(P.bob)*.05,P.z);cam.rotation.set(P.pitch,P.yaw,0);cam.updateMatrixWorld();
  if(!P.noRegen)P.hp=Math.min(MX(),P.hp+(P.regen+P.G.regen)*dt);P.inv-=dt;DASH.t-=dt;FL.t-=dt;
  // Skills
  for(const rt of RT.auto)if(rt&&(rt.t-=dt)<=0&&fire(rt,false))rt.t=rt.sk.cd/(rt.m.rate*P.as);
  for(const rt of RT.act)if(rt)rt.t-=dt;
  if(P.K.frost&&(P.frostT-=dt)<=0){P.frostT=4;SKF.nova(DEFG)}
  if(P.whirlT>0){P.whirlT-=dt;whirlM.visible=true;whirlM.position.set(P.x,1,P.z);whirlM.rotation.y+=dt*18;
    if((P.whirlTick-=dt)<=0){P.whirlTick=.25;const g=P.whirlG,rr=2.8*g.m.area*P.area;for(const e of enemies)if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<rr+e.r)hit(e,dmgOf(g,15),'#fff',g);sfx('slash')}}
  else whirlM.visible=false;
  auraM.visible=P.auraOn;
  if(P.auraOn){const g=P.auraG,rr=4.5*g.m.area*P.area;auraM.position.set(P.x,.12,P.z);auraM.scale.setScalar(rr*(1+Math.sin(tA*8)*.03));
    P.hp=Math.max(1,P.hp-MX()*.02*dt);
    if((P.auraTick-=dt)<=0){P.auraTick=.25;for(const e of enemies)if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<rr+e.r)hit(e,dmgOf(g,5),'#ffb35a',g);
      burst(new V3(P.x+rand(-rr,rr),.3,P.z+rand(-rr,rr)),0xff8a2a,2,2)}}
  for(const rn of rains){rn.t-=dt;rn.acc+=dt;const g=rn.g,rr=5*g.m.area*P.area;
    while(rn.acc>.08){rn.acc-=.08;for(let k=0;k<1+g.m.proj*.5;k++){const a=R()*TAU,d=Math.sqrt(R())*rr,x=rn.p.x+Math.cos(a)*d,z=rn.p.z+Math.sin(a)*d;
      const m=new T.Mesh(BOX,ARRM);m.scale.set(.06,.9,.06);addFx(m,.15,(o,kk)=>o.position.set(x,.45+kk*8,z),true);
      later.push({t:.15,f:()=>{for(const e of enemies)if(Math.hypot(e.g.position.x-x,e.g.position.z-z)<1.1+e.r)hit(e,dmgOf(g,8),'#9dff8a',g)}})}}}
  rains=rains.filter(r=>r.t>0);
  for(const o of orbs){o.m.position.addScaledVector(o.v,dt);o.life-=dt;o.m.rotation.y+=dt*4;
    if((o.tick-=dt)<=0){o.tick=.3;const g=o.g,rr=5*g.m.area*P.area,p=o.m.position;
      enemies.filter(e=>!e.dead&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<rr).sort((a,b)=>Math.hypot(a.g.position.x-p.x,a.g.position.z-p.z)-Math.hypot(b.g.position.x-p.x,b.g.position.z-p.z))
        .slice(0,1+g.m.chain+P.chain).forEach(e=>{beam(p.clone(),chest(e),0xbfe6ff);hit(e,dmgOf(g,16),'#bfe6ff',g)});sfx('zap')}}
  orbs=orbs.filter(o=>{if(o.life>0)return true;scene.remove(o.m);return false});
  for(const l of later)if((l.t-=dt)<=0)l.f();later=later.filter(l=>l.t>0);
  kick=Math.max(0,kick-dt*6);vm.position.z=-.75+kick*.1;vm.position.y=-.44+Math.sin(P.bob*.5)*.02;gem.rotation.y+=dt*3;
  // Kampagne
  if(phase==='shrines'){if(done>=3){phase='boss';spawn('brute',2,true);banner('Der Wächter erscheint','Besiege ihn, um das Gebiet abzuschließen')}
    else if(!shrines.length&&!enc&&(shrineT-=dt)<=0){const k=done===1&&!codeUsed&&M.code!==false&&CODE[A]?'code':'quiz';if(k==='code')loadNatter().catch(()=>{});spawnShrine(k)}}
  if(enc&&enc.active&&enc.mobs.every(m=>m.dead)){hud();return waveCleared()}
  if(enc)enc.ring.rotation.z+=dt*.3;
  spawnT-=dt;
  if(spawnT<=0){spawnT=Math.max(.3,(phase==='portal'?2.5:1.4)-tA/100)*(enc?2.5:1);const n=1+Math.floor((tA+A*30)/45);
    for(let i=0;i<n*(1+.4*run.map)&&enemies.length<170;i++){const q=R();spawn(poolType(),q<.012+A*.006+.02*run.map?2:q<.07+A*.01+.05*run.map?1:0)}}
  // Gegner
  for(const e of enemies){if(e.dead)continue;const p=e.g.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz)||1,es=e.spd*(e.slowT>0?.4:1);let move=true;
    if(e.D.ranged&&d<13){move=d>9;if((e.atk-=dt)<=0){e.atk=2.4;const m=new T.Mesh(BOX,EPM);m.scale.setScalar(.35);m.position.copy(chest(e));scene.add(m);
      eproj.push({m,v:new V3(P.x,1.2,P.z).sub(m.position).normalize().multiplyScalar(10),life:3,dmg:e.dmg})}}
    if(move&&d>e.r+.6){p.x+=dx/d*es*dt;p.z+=dz/d*es*dt}
    if(!e.D.ranged&&(e.atk-=dt)<=0&&d<e.r+.8&&P.y<1.2){e.atk=1;hurt(e.dmg)}
    e.g.rotation.y=Math.atan2(dx,dz);
    e.anim+=dt*es*2.8;const sw=Math.sin(e.anim)*.7;e.legs[0].rotation.x=sw;e.legs[1].rotation.x=-sw;e.arms[0].rotation.x=e.D.arms+sw*.4;e.arms[1].rotation.x=e.D.arms-sw*.4;
    if(e.hitT>0||e.fl){e.hitT-=dt;const on=e.hitT>0;if(on!==e.fl){e.fl=on;e.pm.forEach(m=>{if(on){m.userData.m=m.userData.m||m.material;m.material=WHITE}else m.material=m.userData.m})}}
    if(e.dots.length){let s=0,h=0;for(const o of e.dots){const x=Math.min(dt,o.t);o.t-=dt;s+=o.dps*x;if(o.heal)h+=o.dps*x*o.heal}e.dots=e.dots.filter(o=>o.t>0);
      e.hp-=s;e.dotN+=s;P.hp=Math.min(MX(),P.hp+h);if((e.dotT-=dt)<=0){e.dotT=.5;if(e.dotN>=1)dmgNum(chest(e).setY(e.h),Math.round(e.dotN),'#ff9a5a',14);e.dotN=0;if(R()<.5)burst(chest(e),0xff8a2a,1,1)}
      if(e.hp<=0)kill(e)}
    e.slowT-=dt;e.bladeT-=dt}
  for(let i=0;i<enemies.length;i++){const a=enemies[i].g.position,ra=enemies[i].r;for(let j=i+1;j<enemies.length;j++){const b=enemies[j].g.position,dx=b.x-a.x,dz=b.z-a.z,m=ra+enemies[j].r;
    if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz);if(d<m&&d>1e-4){const pu=(m-d)/2/d;a.x-=dx*pu;a.z-=dz*pu;b.x+=dx*pu;b.z+=dz*pu}}}
  for(const e of enemies)pushOut(e.g.position,e.r);
  blades.forEach((b,i)=>{const a=tA*3.2+i/blades.length*TAU;b.position.set(P.x+Math.cos(a)*2.4,1,P.z+Math.sin(a)*2.4);b.rotation.y=-a;
    for(const e of enemies)if(!e.dead&&e.bladeT<=0&&Math.hypot(e.g.position.x-b.position.x,e.g.position.z-b.position.z)<e.r+.6){e.bladeT=.35;damage(e,dmgOf({m:DEFG.m,sk:{tags:['melee']}},14)*1.5,'#e8e8ff')}});
  // Geschosse
  for(const b of bolts){b.m.position.addScaledVector(b.v,dt);b.life-=dt;b.m.rotation.x+=dt*8;b.m.rotation.y+=dt*6;const p=b.m.position;
    if(b.k==='fire'){let boom=p.y<.15||b.life<=0;if(!boom)for(const e of enemies)if(!e.dead&&p.y<e.h+.3&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<e.r+.4){boom=true;break}
      if(boom){explodeAt(p.clone(),2.6*b.g.m.area*P.area,b.dmg,b.g,true);b.life=0}continue}
    for(const e of enemies){if(e.dead||b.hit.has(e))continue;if(p.y<e.h+.2&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<e.r+.3){b.hit.add(e);hit(e,b.dmg,'#e0c8ff',b.g);burst(p,0xc58bff,3,2);
      if(P.K.storm&&R()<.12)chainFrom(e,3,p.clone(),DEFG,20);
      if(b.chain>0){let nx=null,nd=10;for(const o of enemies){if(o.dead||b.hit.has(o))continue;const dd=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(dd<nd){nd=dd;nx=o}}
        if(nx){b.chain--;b.v=chest(nx).sub(p).normalize().multiplyScalar(b.sp);b.life=1;break}}
      if(b.pierce--<=0){b.life=0;break}}}}
  bolts=bolts.filter(b=>{if(b.life>0)return true;scene.remove(b.m);if(b.k==='fire')b.m.geometry.dispose();return false});
  for(const b of eproj){b.m.position.addScaledVector(b.v,dt);b.life-=dt;b.m.rotation.y+=dt*5;const p=b.m.position;if(Math.hypot(p.x-P.x,p.z-P.z)<.6&&p.y<1.9+P.y&&p.y>P.y){hurt(b.dmg);b.life=0}}
  eproj=eproj.filter(b=>{if(b.life>0)return true;scene.remove(b.m);return false});
  enemies=enemies.filter(e=>!e.dead);
  // Beute
  for(const o of drops){const p=o.m.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz)||1;o.m.rotation.y+=dt*3;p.y=.5+Math.sin(tA*4+p.x)*.12;
    const big=o.kind==='item'||o.kind==='gem'||o.kind==='orb';
    if(!big&&d<P.magnet){const s=(14+(P.magnet-d)*4)*dt;p.x+=dx/d*s;p.z+=dz/d*s}
    if(d<(big?1.3:.8)){o.got=1;if(o.kind==='xp'){C.xp+=o.v;sfx('pick')}else if(o.kind==='gold'){C.gold+=o.v;run.gold+=o.v;sfx('gold')}else if(o.kind==='gem')gainGem(o.v);else if(o.kind==='orb')gainOrb(o.v);else gainItem(o.v)}}
  drops=drops.filter(o=>{if(!o.got)return true;scene.remove(o.m);return false});
  let touch=null;for(const s of shrines){s.top.rotation.y+=dt*2;s.top.position.y=1.7+Math.sin(tA*3)*.15;if(Math.hypot(P.x-s.x,P.z-s.z)<1.7)touch=s}
  if(portal){portal.ring.rotation.z+=dt*2;if(Math.hypot(P.x-portal.x,P.z-portal.z)<1.8){if(A===AREAS.length-1)return end(true);return enterArea(A+1)}}
  if(touch){scene.remove(touch.g);shrines.splice(shrines.indexOf(touch),1);hud();return touch.kind==='asc'?openQuiz('asc'):touch.kind==='code'?openCode(touch.x,touch.z):startEnc(touch.x,touch.z)}
  if(C.xp>=nextXp(C.lvl))levelUp();
  hud();radar();
}
function common(dt,clock){
  for(const p of parts){p.v.y-=20*dt;p.m.position.addScaledVector(p.v,dt);if(p.m.position.y<.05){p.m.position.y=.05;p.v.multiplyScalar(.5)}p.life-=dt;if(p.life<.2)p.m.scale.multiplyScalar(.9)}
  parts=parts.filter(p=>{if(p.life>0)return true;scene.remove(p.m);return false});
  for(const f of fx){f.life-=dt;f.upd(f.obj,Math.max(0,f.life/f.max))}
  fx=fx.filter(f=>{if(f.life>0)return true;scene.remove(f.obj);if(!f.shared)f.obj.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});return false});
  const w=innerWidth,h=innerHeight;
  for(const n of dns){n.life-=dt;n.p.y+=dt*1.4;const v=n.p.clone().project(cam);
    if(v.z>1||n.life<=0)n.el.style.opacity=0;else{n.el.style.opacity=Math.min(1,n.life*2.5);n.el.style.transform=`translate(${(v.x*.5+.5)*w}px,${(-v.y*.5+.5)*h}px) translate(-50%,-50%)`}}
  for(let i=dns.length-1;i>=0;i--)if(dns[i].life<=0){dns[i].el.remove();dns.splice(i,1)}
  for(const e of emb){e.m.position.y+=e.s*dt;e.m.position.x+=Math.sin(clock*.5+e.o)*dt*.3;if(e.m.position.y>9)e.m.position.y=.3}
  if(crystal){crystal.rotation.y+=dt;crystal.position.y=1.2+Math.sin(clock*2)*.15;cl.intensity=1.1+Math.sin(clock*5)*.2}
}

/* ================= Schleife ================= */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
buildWorld(0);
const boot=d=>{if(d&&d.chars)Object.assign(M,d);renderMenu()};
hot?.ready?hot.ready(boot):boot(hot?.data);
let prev=performance.now(),clock=0;
function frame(now){const dt=Math.min(.05,(now-prev)/1000);prev=now;clock+=dt;
  if(state==='play')update(dt);
  else if(state==='menu'||state==='char'){cam.position.set(Math.sin(clock*.05)*16,2.6,Math.cos(clock*.05)*16);cam.lookAt(0,1.5,0)}
  common(state==='play'||state==='menu'||state==='char'?dt:0,clock);
  renderer.render(scene,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.__aschenhain={get P(){return P},get C(){return C},get enc(){return enc},get shrines(){return shrines},get state(){return state},get enemies(){return enemies},QS,SKF,RT,startArea,openGems,openCode,loadNatter,runCode,get kc(){return kc},spawnShrine,spawn,poolType,get done(){return done}};
}
