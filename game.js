/* Aschenhain – Spiellogik. Daten (Gebiete, Fragen, Gems) stehen in data.js. */
{
const $=id=>document.getElementById(id);
const T=THREE,R=Math.random,TAU=Math.PI*2,V3=T.Vector3;
const rand=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>v<a?a:v>b?b:v;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const RC=['#f3ecff','#7aa2ff','#f2c14e','#ff8a2a'],RN=['normal','magic','rare','unique'];
const AUTO_UNLOCK=[1,5,12,20];
const nextXp=l=>Math.floor(5+l*l*1.6+l*4);
/* Systeme werden nach und nach freigeschaltet (Aktnummer ab 0) */
const UNL={gems:1,tree:0,craft:1,labor:3},UNLN={gems:'Fähigkeiten',tree:'Talentbaum',craft:'Werkbank',labor:'Python-Labor'};
/* Fachpaket der Figur (pakete.js). grund: ohne Informatik, also kein Python, keine Bits, alle Aufgaben aus dem Paket. klein: kurze Texte für Jüngere */
const PAK=()=>C&&C.focus&&PAKID[C.focus.pk]||PAKID.inf11,grund=()=>!PAK().inf,klein=()=>!!PAK().klein,lbName=i=>PAK().LB[i].n;
const unl=k=>!!C&&!(k==='craft'&&klein())&&(k==='labor'?!grund()&&!!(C.scr&&C.scr.length):C.maxArea>=UNL[k]||!!(C.unl&&C.unl[k]));
/* Schriftrollen: schalten Python-Werkzeuge im Labor Stück für Stück frei und erklären sie */
const SCR=[
 {id:'f1',tr:'filter',n:'Der Beutefilter',c:150,a:['seltenheit'],x:'Eine Funktion bekommt Werte und gibt ein Ergebnis zurück. Dein Beutefilter ist die Funktion behalten(g): Für jeden Gegenstand g, der fällt, ruft das Spiel sie auf. Gibt sie True zurück, bleibt der Gegenstand liegen, bei False frisst ihn dein Begleiter, oder er wird zu Gold. Der Filter prüft auch die Karten, die du bei Schreinen und Wächtern zur Wahl bekommst: Was er ablehnt, wird einmal gegen etwas anderes getauscht.\n\nMit g.seltenheit liest du ein Attribut des Gegenstands: "normal", "magisch", "selten" oder "legendär". Mit == vergleichst du zwei Werte. if führt die eingerückten Zeilen nur aus, wenn die Bedingung wahr ist. return beendet die Funktion sofort.',
  ex:'def behalten(g):\n    if g.seltenheit == "normal":\n        return False\n    return True\n'},
 {id:'f2',tr:'filter',n:'Wahrheitswerte: g.besser',c:250,a:['besser'],x:'g.besser ist ein Wahrheitswert (bool): True, wenn der Gegenstand besser ist als dein angelegter, sonst False. Bedingungen verknüpfst du mit or (mindestens eine ist wahr), and (beide sind wahr) und not (das Gegenteil). Ein Vergleich wie g.seltenheit == "selten" ist selbst schon ein Wahrheitswert, den du direkt zurückgeben kannst.',
  ex:'def behalten(g):\n    if g.besser:\n        return True\n    return g.seltenheit == "selten" or g.seltenheit == "legendär"\n'},
 {id:'f3',tr:'filter',n:'Texte und Listen: g.platz und g.name',c:350,a:['platz','name'],x:'g.platz ist ein Text (str): "waffe", "nebenhand", "helm", "brust", "hose", "handschuhe", "stiefel", "amulett" oder "ring". g.name ist der Name des Gegenstands. Mit in prüfst du, ob ein Wert in einer Liste vorkommt (g.platz in ["ring", "helm"]) oder ob ein Teiltext in einem Text steht ("Ring" in g.name). != heißt „ungleich“.',
  ex:'def behalten(g):\n    if g.besser:\n        return True\n    if g.platz in ["ring", "helm"]:\n        return g.seltenheit != "normal"\n    return g.seltenheit == "legendär"\n'},
 {id:'f4',tr:'filter',n:'Dictionaries: g.werte',c:450,a:['werte'],x:'g.werte ist ein Dictionary: Es ordnet Schlüsseln Werte zu, z. B. g.werte["leben"]. Mögliche Schlüssel sind ruestung, leben, schaden, tempo, regeneration, krit, kritschaden, angriffstempo, abklingzeit, wirkungsbereich, wirkdauer, leben_pro_sieg sowie feuer, kaelte, blitz, nahkampf, geschoss, flaeche und dauer (Schaden einer Art, dauer = Schaden über Zeit). Nicht jeder Gegenstand hat jeden Schlüssel, und ein fehlender Schlüssel löst einen KeyError aus. g.werte.get("schaden", 0) liefert stattdessen 0, wenn der Schlüssel fehlt.',
  ex:'def behalten(g):\n    if g.besser:\n        return True\n    if g.werte.get("schaden", 0) >= 10:\n        return True\n    return g.werte.get("leben", 0) + g.werte.get("ruestung", 0) >= 40\n'},
 {id:'b1',tr:'buddy',n:'Der Begleiter-Golem',c:250,a:['abstand'],x:'Ein Golem kämpft an deiner Seite. Jede Sekunde ruft das Spiel deine Funktion ziel(gegner) auf, und der Golem schießt auf den Gegner, den sie zurückgibt. gegner ist eine Liste, nach Abstand sortiert: gegner[0] ist das erste Element und damit der nächste Gegner, len(gegner) ist die Anzahl. Jeder Gegner hat das Attribut abstand (in Metern).',
  ex:'def ziel(gegner):\n    # gegner[0] ist der nächste Gegner\n    return gegner[0]\n'},
 {id:'b2',tr:'buddy',n:'Schleifen: den Schwächsten finden',c:350,a:['leben','max_leben'],x:'Mit for g in gegner: gehst du die Liste Element für Element durch. Für ein Minimum merkst du dir den bisher besten Kandidaten und ersetzt ihn, sobald du einen besseren findest. leben ist das aktuelle Leben, max_leben das volle. So erledigt der Golem angeschlagene Gegner zuerst.',
  ex:'def ziel(gegner):\n    bester = gegner[0]\n    for g in gegner:\n        if g.leben < bester.leben:\n            bester = g\n    return bester\n'},
 {id:'b3',tr:'buddy',n:'Gegnerarten: elite, boss, typ',c:450,a:['elite','boss','typ'],x:'elite und boss sind Wahrheitswerte, typ ist ein Text: "schlurfer", "klapper", "imp", "hexer" (Fernkämpfer), "brute" oder die besondere Art eines Akts, zum Beispiel "synapsling" oder "konstruktor". Mit mehreren Schleifen hintereinander baust du eine Rangfolge: Zuerst suchst du das Wichtigste. Findest du nichts, greift die nächste Regel.',
  ex:'def ziel(gegner):\n    for g in gegner:\n        if g.typ == "hexer":\n            return g\n    for g in gegner:\n        if g.elite or g.boss:\n            return g\n    return gegner[0]\n'}];
const SCRI=Object.fromEntries(SCR.map(s=>[s.id,s])),hasS=id=>!!(C&&C.scr&&C.scr.includes(id));
const nextOf=tr=>SCR.find(s=>s.tr===tr&&!hasS(s.id));
function nextScr(){if(grund())return null;const c=['filter','buddy'].map(nextOf).filter(Boolean);return c.length?pick(c).id:null}

/* Waffen: Die Hauptwaffe bringt die ersten Angriff mit. h:2 = zweihändig, q:1 = mit Köcher */
const WPN={schwert:{n:'Schwert',sk:'slash',h:1,wie:'Halte gedrückt für drei Hiebe hintereinander. Der dritte ist der stärkste.',nm:['Eisenschwert','Glutklinge','Bitschneide']},
  zweihand:{n:'Zweihandschwert',sk:'slash',h:2,wie:'Halten holt aus, Loslassen schlägt zu. Mit vollem Schwung triffst du rundherum.',m:{dmg:1.6,rate:.72,area:1.35},nm:['Großschwert','Aschenhammer','Torbrecher']},
  zauberstab:{n:'Zauberstab',sk:'arcane',h:1,wie:'Halte gedrückt für viele schnelle Schüsse.',nm:['Funkenrute','Leuchtzweig','Eschenrute']},
  stab:{n:'Stab',sk:'fireball',h:2,wie:'Halten lädt den Feuerball auf, Loslassen wirft ihn. Je länger, desto größer.',nm:['Wanderstab','Glutstab','Runenstab']},
  bogen:{n:'Bogen',sk:'arrow',h:2,q:1,wie:'Halten spannt den Bogen, Loslassen schießt. Voll gespannt ist der Schuss am stärksten.',nm:['Kurzbogen','Eibenbogen','Sturmbogen']},
  armbrust:{n:'Armbrust',sk:'xbow',h:2,q:1,wie:'Ein starker Schuss, danach lädt sie von allein nach. Ausweichen macht das Nachladen kürzer.',nm:['Handarmbrust','Bolzenwerfer','Stahlarmbrust']}};
const OFF={schild:{n:'Schild',nm:['Holzschild','Turmschild','Runenschild'],base:[['arm',8,16],['life',6,14]]},koecher:{n:'Köcher',nm:['Lederköcher','Federköcher','Glutköcher'],base:[['dmg',4,8],['crit',1,3]]}};
const offOk=(ot,w)=>!w||(ot==='schild'?WPN[w.wt].h===1:!!WPN[w.wt].q);
const itype=it=>it.wt?(WPN[it.wt]||OFF[it.wt]).n:SLOTS[it.slot][0];
/* Klassen: Startwaffe und ein fester Bonus. Fähigkeiten, Talente und Aufstieg stehen allen offen. */
const CLS={ritter:{n:'Ritter',w:'schwert',o:'schild',fx:{lifeMul:.3},d:'Schwert und Schild. +30 % Leben und 6 Plätze mehr im Rucksack.'},
  magier:{n:'Magier',w:'stab',fx:{cdr:.2},d:'Stab mit Feuerball. Aktive Fähigkeiten laden 20 % schneller.'},
  golem:{n:'Golemancer',w:'zauberstab',d:'Zauberstab mit arkanen Pfeilen. Ein Steingolem kämpft mit, ab Stufe 10 ein zweiter. Golems machen 30 % mehr Schaden.'},
  pfad:{n:'Pfadfinderin',w:'bogen',o:'koecher',fx:{spd:.15},d:'Bogen und Köcher. 15 % schneller unterwegs.'}};
const BAGBUY=[300,700,1500],bagMax=()=>20+(C&&C.cls==='ritter'?6:0)+4*(C&&C.bagX||0);
const lockTxt=k=>k==='labor'?'mit der ersten Schriftrolle (Code-Schrein in Akt 1, Gebiet 3)':k==='gems'?'nach dem ersten Akt-Boss':'ab Akt '+(UNL[k]+1);

/* ================= Speicherstand ================= */
let M={chars:{},draft:''};
try{const s=JSON.parse(localStorage.getItem('aschenhain-v2')||'null');if(s)Object.assign(M,s)}catch(e){}
const save=()=>{try{keepStat();localStorage.setItem('aschenhain-v2',JSON.stringify(M))}catch(e){}};
/* ================= Tastenbelegung =================
   Jede Aktion hat bis zu zwei Tasten. Gespeichert wird e.code (unabhängig vom Tastaturlayout), dazu Mouse0–Mouse4 und WheelUp/WheelDown.
   M.keys enthält nur geänderte Aktionen, M.klab die Beschriftung selbst belegter Tasten. Alles im Spiel fragt kb()/kn()/ks() ab. */
const ACTS=[['fwd','Vorwärts',['KeyW']],['back','Rückwärts',['KeyS']],['left','Nach links',['KeyA']],['right','Nach rechts',['KeyD']],['jump','Springen',['Space']],['dash','Dash (Ausweichen)',['ShiftLeft','ShiftRight']],['atk','Angreifen (halten)',['Mouse0','KeyG']],
  ['act0','Aktive Fähigkeit 1',['KeyQ']],['act1','Aktive Fähigkeit 2',['KeyE']],['act2','Aktive Fähigkeit 3',['KeyR']],['act3','Aktive Fähigkeit 4',['Mouse2','KeyC']],['flask','Heiltrank',['KeyF']],
  ['inv','Inventar & Charakter',['KeyI','Tab']],['tree','Talentbaum',['KeyT']],['craft','Werkbank',['KeyK']],['kodex','Kodex',['KeyJ']],['labor','Python-Labor',['KeyL']],['map','Weltkarte',['KeyM']],['pause','Pause / Menü',['KeyP']],['vor','Vorlesen',['KeyV']],
  ['lookL','Umsehen: links',['ArrowLeft']],['lookR','Umsehen: rechts',['ArrowRight']],['lookU','Umsehen: hoch',['ArrowUp']],['lookD','Umsehen: runter',['ArrowDown']]];
const KDEF=Object.fromEntries(ACTS.map(a=>[a[0],a[2]])),ACTN=Object.fromEntries(ACTS.map(a=>[a[0],a[1]]));
/* Das Fenster „Fähigkeiten“ gibt es nicht mehr: Seine selbst belegte Taste öffnet jetzt das Inventar. */
if(M.keys&&M.keys.gems){const c=M.keys.gems.find(Boolean),v=M.keys.inv||KDEF.inv;if(c&&!v.includes(c))M.keys.inv=[v[0],c];delete M.keys.gems}
const kb=a=>M.keys&&M.keys[a]||KDEF[a],/* Selbst belegte Tasten gehen vor, falls eine neue Standardtaste dazukommt */actOf=c=>{const a=ACTS.find(x=>M.keys&&M.keys[x[0]]&&M.keys[x[0]].includes(c))||ACTS.find(x=>kb(x[0]).includes(c));return a?a[0]:''};
const KNAME={Space:'Leertaste',ShiftLeft:'Shift links',ShiftRight:'Shift rechts',ControlLeft:'Strg links',ControlRight:'Strg rechts',AltLeft:'Alt',AltRight:'Alt Gr',MetaLeft:'Win/Cmd',MetaRight:'Win/Cmd',Tab:'Tab',Enter:'Enter',Escape:'Esc',Backspace:'Rücktaste',CapsLock:'Feststelltaste',
  ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Mouse0:'Linksklick',Mouse1:'Mittelklick',Mouse2:'Rechtsklick',Mouse3:'Maus 4',Mouse4:'Maus 5',WheelUp:'Rad ↑',WheelDown:'Rad ↓',
  Insert:'Einfg',Delete:'Entf',Home:'Pos1',End:'Ende',PageUp:'Bild ↑',PageDown:'Bild ↓',NumpadAdd:'Num +',NumpadSubtract:'Num −',NumpadMultiply:'Num *',NumpadDivide:'Num /',NumpadEnter:'Num Enter',NumpadDecimal:'Num ,',
  Minus:'ß',Equal:'´',BracketLeft:'Ü',BracketRight:'+',Semicolon:'Ö',Quote:'Ä',Backslash:'#',Comma:',',Period:'.',Slash:'-',Backquote:'^',IntlBackslash:'<'};
const KSHORT={Space:'Leer',ShiftLeft:'⇧',ShiftRight:'⇧',ControlLeft:'Strg',ControlRight:'Strg',AltLeft:'Alt',AltRight:'AltGr',Mouse0:'Klick',Mouse1:'MM',Mouse2:'RM',Mouse3:'M4',Mouse4:'M5',WheelUp:'R↑',WheelDown:'R↓',Enter:'↵',Backspace:'⌫',CapsLock:'⇪'};
const LAY={};try{navigator.keyboard?.getLayoutMap?.().then(m=>m.forEach((v,k)=>{if(/^Key|^Digit/.test(k)&&v.length===1)LAY[k]=v.toUpperCase()})).catch(()=>{})}catch(e){}
function keyName(c){if(!c)return '–';let m;const L=M.klab&&M.klab[c]||LAY[c];
  return (m=/^Key(.)$/.exec(c))?L||m[1]:(m=/^Digit(.)$/.exec(c))?m[1]:(m=/^Numpad(\d)$/.exec(c))?'Num '+m[1]:KNAME[c]||L||c}
const keyShort=c=>{if(!c)return '–';let m;return KSHORT[c]||((m=/^Numpad(\d)$/.exec(c))?'N'+m[1]:keyName(c).replace(/^Num /,'N').slice(0,4))};
/* Anzeige der ersten Taste einer Aktion: lang (Texte) und kurz (Leiste) */
const kn=a=>{const q=padLabel(a);if(q)return q;if(TOU.on&&TOUN[a])return TOUN[a];const c=kb(a).find(Boolean);return c?keyName(c):'nicht belegt'},ks=a=>PAD.on&&a==='labor'?'':TOU.on&&!PAD.on?TOUK[a]||'':padShort(a)||keyShort(kb(a).find(Boolean));
const hot=window.claude?.hot;
hot?.snapshot?.(()=>M);
let C=null;
function newChar(name,cls='ritter'){const id='c'+Date.now().toString(36)+Math.floor(R()*1e4),K=CLS[cls],gear={weapon:genItem(0,0,'weapon',K.w)};if(K.o)gear.off=genItem(0,0,'off',K.o);
  M.chars[id]=fixChar({id,name,cls,gear,auto:[{id:WPN[K.w].sk,sup:[null],wpn:1},null,null,null],act:[{id:'nova',sup:[null]},null,null,null],inv:[{s:WPN[K.w].sk==='slash'?'brut':'multi'}],orbs:{aug:1,map:1}});
  save();return id}
const exN=c=>Object.values(c.exam||{}).filter(v=>v===1).length;
function fixChar(c){/* „einzigartig“ hieß in alten Beutefiltern, was jetzt „legendär“ heißt */if(c.py)for(const k of ['filter','buddy'])if(typeof c.py[k]==='string')c.py[k]=c.py[k].replace(/(["'])einzigartig\1/g,'$1legendär$1');c.auto=c.auto||[null,null,null,null];c.act=c.act||[null,null,null,null];c.inv=c.inv||[];c.gear=c.gear||{};c.asc=c.asc||{};c.sock=c.sock||{};
  /* c.tal: je Wahl im Talentbaum die Spalte. Alte Stände hatten c.tree mit Knoten-Namen: Alle Punkte und eingesetzten Wissenssteine kommen zurück. */
  if(c.tree){if(!Array.isArray(c.stones))c.stones=[];c.stones.push(...Object.values(c.sock).filter(Boolean));c.sock={};if(c.tree.length)c.talNew=1;for(const k of ['tree','mast','respec','treeHelp'])delete c[k]}c.tal=(c.tal||[]).filter(k=>LANES.some(l=>l.k===k)).slice(0,Math.max(0,(c.lvl||1)-1));
  /* talV 2: ab dem dritten Kapitel gibt es neue Wahlen. Punkte ab dort kommen zurück, die ersten zehn bleiben. */
  if((c.talV||1)<2){if(c.tal.length>10){c.tal.length=10;c.talNew=1}c.talV=2}
  c.lvl=c.lvl||1;c.xp=c.xp||0;c.gold=c.gold||0;c.maxArea=c.maxArea||0;c.deaths=c.deaths||0;c.mapLvl=c.mapLvl||{};
  c.box=c.box||{};if(!c.scr)c.scr=c.maxArea>=3?SCR.map(s=>s.id):[];c.kodex=c.kodex||{};c.atlas=c.atlas||{done:{},open:false};
  c.orbs=Object.assign({aug:0,reroll:0,qual:0,sock:0,map:0},c.orbs||{});
  /* Alte Stände: stones war früher eine Zahl (Fassungskugeln). Nur dann umrechnen. Kaputte Zähler wie „2[object Object]“ reparieren. */
  for(const k in c.orbs)c.orbs[k]=Math.min(999,Math.max(0,parseInt(c.orbs[k])||0));if(typeof c.stones==='number'){c.orbs.sock+=c.stones;c.stones=[]}if(!Array.isArray(c.stones))c.stones=[];c.stones=c.stones.filter(s=>s&&s.fx);for(const s of c.stones)if(s.t)s.t=s.t.replace('Kleine gelernte Knoten im Umkreis wirken 50 % stärker.','Dazu +8 % Schaden für alles.');
  /* Akte: maxArea ist der erreichte Akt, zone das erreichte Gebiet darin. Alte Stände starten in Gebiet 1 ihres Akts. */
  for(const k in c.gear)if(!c.gear[k])delete c.gear[k];[...Object.values(c.gear),...(c.bag||[]),...(c.stock&&c.stock.items||[])].forEach(fixName);c.zone=clamp(parseInt(c.zone)||0,0,ZONES_PER_ACT);if(c.prog&&c.prog.a===undefined)delete c.prog;c.kills=c.kills||0;
  delete c.ups;
  /* Aufstieg: c.exam je Akt 1 = bestanden, 0 = offen, -1 = verpasst (offen nach dem nächsten geschafften Gebiet). Alte Stände bekamen 2 Punkte je Prüfung (c.ascE): umrechnen und neu verteilen lassen. */
  if(!c.exam){c.exam={};const n=Math.min(AREAS.length,Math.ceil(Math.max(c.ascE||0,Object.keys(c.asc).length)/2)),B=[...AREAS.keys()],bk=B.filter(a=>(c.bossK||{})[a]);
    [...bk,...B.filter(a=>!bk.includes(a))].slice(0,n).forEach(a=>c.exam[a]=1);bk.forEach(a=>{if(c.exam[a]===undefined)c.exam[a]=0});if(n)c.ascNew=1;c.asc={}}delete c.ascE;
  /* c.kam: geheime Kammern. n Zettel gefunden, s Stand (0 versteckt, 1 gefunden, 2 Prüfung verpasst, 3 Prüfung offen, 4 geschafft), at Knoten davor, m vergebliche Suchen. Jede geschaffte Kammer gibt einen Aufstiegspunkt (c.ascX). */
  c.kam=Object.assign({n:[0,0,0],s:[0,0,0],at:[0,0,0],m:[0,0,0]},c.kam);c.ascX=c.kam.s.filter(x=>x===4).length;
  {const ok={};let left=exN(c)+c.ascX;const ws=ASCT.filter(w=>(!w.cls||w.cls===c.cls)&&w.t[0].some(n=>c.asc[n.id])).slice(0,ASCMAX);for(const w of ws)for(const t of w.t){const n=t.find(n=>c.asc[n.id]);if(!n||left<1)break;ok[n.id]=1;left--}c.asc=ok}
  /* c.plan: Reihenfolge der Lernbereiche, mit der gespielt wurde. Hat sie sich geändert, bleiben Aktnummer und Beute, nur die Themenauswahl wird umgerechnet. */
  /* c.focus: pk Paket, lb und sub gewählte Lernbereiche und Unterthemen darin. Früher stand dort st (0 Informatik, 1 Klasse 1 mit den Nummern ab 9). */
  if(c.focus&&!c.focus.pk){const F=c.focus;if(F.st===1){F.pk='mathe1';F.sub=(F.sub||[]).map(k=>'0.'+String(k).split('.')[1]);F.lb=[]}else F.pk='inf11';delete F.st}
  {const pl=c.plan||(c.lvl>1||c.maxArea>0||c.focus?[0,1,2,3,4,5,6,7,8]:ORD);if(pl.join()!==ORD.join()){const m=i=>AKT[pl[i]];if(c.focus&&c.focus.pk==='inf11'){c.focus.lb=(c.focus.lb||[]).map(m);c.focus.sub=(c.focus.sub||[]).map(k=>{const [i,u]=String(k).split('.');return m(+i)+'.'+u})}if(c.maxArea>0)c.planNew=1}c.plan=ORD.slice()}
  c.py=c.py||{};for(const k in c.py)if(typeof c.py[k]==='string')c.py[k]=c.py[k].replace(/leben_pro_kill/g,'leben_pro_sieg').replace(/(["'])zombie\1/g,'$1schlurfer$1').replace(/(["'])skel\1/g,'$1klapper$1');if(!c.pet)c.pet={id:c.py.buddyOn?'golem':null,own:{}};if(!c.unl)c.unl=c.lvl>1||c.maxArea>0?{gems:1,tree:1,craft:1}:{};c.seen=c.seen||{};return c}

/* ================= Menü: Charaktere, Sichern/Laden ================= */
let delArm=null,pakArm=null;
/* Paket einer Figur, null wenn es auf diesem Gerät nicht geladen ist */
const pakVon=c=>c.focus&&c.focus.pk?PAKID[c.focus.pk]||null:/* Stand vor den Fachpaketen */c.focus&&c.focus.st===1?PAKID.mathe1:PAKID.inf11;
function renderMenu(){
  const cs=Object.values(M.chars);
  $('chars').innerHTML=cs.length?cs.map(c=>`<div><span><b>${esc(c.name)}</b>${c.cls&&CLS[c.cls]?' · '+CLS[c.cls].n:''} · ${esc(pakVon(c)?pakVon(c).n:(c.focus.pn||'Fachpaket')+' (fehlt)')} · Stufe ${c.lvl} · Akt ${c.maxArea+1} (${esc(ortN(c,Math.min(c.maxArea,AREAS.length-1)))}), ${(c.zone||0)>=ZONES_PER_ACT?'Boss-Arena':'Gebiet '+((c.zone||0)+1)}</span><span class="row">
    <button class="mini" data-play="${esc(c.id)}">Spielen</button><button class="mini ghost" data-del="${esc(c.id)}">${delArm===c.id?'Wirklich löschen?':'Löschen'}</button></span></div>`).join('')
    :'<div><span>Noch kein Charakter. Wähle unten deine Klassenstufe.</span></div>';
  $('codeOn').checked=codeAn();$('gfxLow').checked=!gfxHi();$('shakeOff').checked=M.shake===false;$('sndOff').checked=M.snd===false;$('musOff').checked=M.mus===false;if($('nn').value!==M.draft)$('nn').value=M.draft||'';
  renderNeu();renderKeyHelp();pakZeig();
}
$('chars').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.play){delArm=null;const c=M.chars[b.dataset.play];if(!pakVon(c)&&pakArm!==b.dataset.play){pakArm=b.dataset.play;$('pakm').innerHTML='<p class="warn">Das Fachpaket „'+esc(c.focus.pn||'')+'“ ist auf diesem Gerät nicht geladen. Lade die Tabelle hier noch einmal. Oder klick erneut auf „Spielen“, dann geht es mit Informatik weiter.</p>';$('pakbox').open=true;$('pakbox').scrollIntoView({block:'nearest'});return}
    if(!pakVon(c))delete c.focus;pakArm=null;openChar(b.dataset.play)}
  else if(b.dataset.del){if(delArm===b.dataset.del){delete M.chars[b.dataset.del];delArm=null;save()}else delArm=b.dataset.del;renderMenu()}});
let selCls='ritter';
function renderCls(){$('clsp').innerHTML=Object.entries(CLS).map(([k,c])=>`<button class="clsb${selCls===k?' on':''}" data-cls="${k}"><i class="clsi" aria-hidden="true">${clsIco(c.w,'weapon')}${c.o?clsIco(c.o,'off'):''}</i><b>${esc(c.n)}</b><span>${esc(c.d)}</span></button>`).join('')}
/* Bild der Startwaffe für die Figurenwahl */
function clsIco(wt,slot){try{return teilIco({slot,wt,rar:2,name:'',base:{},aff:[],q:0,sc:1})}catch(e){return ''}}
$('clsp').addEventListener('click',e=>{const b=e.target.closest('[data-cls]');if(b){selCls=b.dataset.cls;renderCls()}});
/* ---------- Themenwahl ----------
   Zuerst ist alles an, man wählt ab, was noch nicht dran war. S: Menge aus „Lernbereich.Unterthema“. Gespeichert wird wie bisher in focus: leer heißt alles. */
const thAlle=p=>p.LB.flatMap((l,i)=>l.subs.map((_,u)=>i+'.'+u)),thSet=(p,F)=>(F.lb||[]).length||(F.sub||[]).length?new Set(thAlle(p).filter(k=>F.lb.includes(+k.split('.')[0])||F.sub.includes(k))):new Set(thAlle(p)),
  thFoc=(p,S)=>{const o={lb:[],sub:[]};if(S.size===thAlle(p).length)return o;p.LB.forEach((l,i)=>{const L=l.subs.map((_,u)=>i+'.'+u),w=L.filter(k=>S.has(k));if(w.length===L.length)o.lb.push(i);else o.sub.push(...w)});return o},
  /* kurz in Worten: alles, alles außer …, oder die gewählten Namen */thTxt=(p,S)=>{const nm=T_=>{const o=[];p.LB.forEach((l,i)=>{const L=l.subs.map((_,u)=>i+'.'+u),w=L.filter(k=>T_.has(k));if(w.length===L.length&&p.LB.length>1)o.push(l.n);else w.forEach(k=>o.push(l.subs[+k.split('.')[1]]))});return o},A_=thAlle(p),off=new Set(A_.filter(k=>!S.has(k)));if(!off.size)return 'alles';const o=nm(off),w=nm(S);if(o.length<=2&&o.length<w.length+1&&off.size<S.size)return 'alles außer '+o.join(' und ');return w.slice(0,2).join(', ')+(w.length>2?' und '+(w.length-2)+' weitere':'')};
let thMsg='';
function thHtml(p,S,offen){const A_=thAlle(p),one=p.LB.length<2;return `<div class="thk"><span>${thMsg?`<b class="warn">${esc(thMsg)}</b>`:S.size===A_.length?'Alles ist an.':`<b>${S.size} von ${A_.length} Themen</b> sind an.`}</span><button class="mini ghost" data-tha="1" ${S.size===A_.length?'hidden':''}>Alles an</button></div>`+
  p.LB.map((l,i)=>{const n=l.subs.filter((_,u)=>S.has(i+'.'+u)).length,z=l.subs.length,nur=n&&S.size===n;return `<div class="flb ${n===z?'on':n?'teil':'aus'}"><div class="flh"><label><input type="checkbox" data-flb="${i}" data-teil="${n&&n<z?1:0}" ${n?'checked':''}> <b>${esc(l.n)}</b> <small>${l.Q.length} Fragen${n&&n<z?` · ${n} von ${z} Themen`:''}</small></label>${one||nur?'':`<button class="mini ghost" data-nur="${i}" aria-label="Nur ${esc(l.n)}">nur das</button>`}</div>`+
    (z>1?`<details data-fd="${i}" ${offen(i,n>0&&n<z)?'open':''}><summary>Unterthemen</summary><div class="fsb">`+l.subs.map((s,u)=>`<label class="${S.has(i+'.'+u)?'on':''}"><input type="checkbox" data-fsub="${i}.${u}" ${S.has(i+'.'+u)?'checked':''}> <span>${esc(s)}</span></label>`).join('')+'</div></details>':'')+'</div>'}).join('')}
const thTeil=el=>el.querySelectorAll('[data-teil="1"]').forEach(x=>x.indeterminate=true);
/* Klick auf ein Feld oder einen Knopf: neue Menge oder null, wenn der Klick nicht dazugehört. Ein Thema bleibt immer an. */
function thKlick(p,S,t){const d=t.dataset,N=new Set(S),L=i=>p.LB[i].subs.map((_,u)=>i+'.'+u);thMsg='';if(d.tha)return new Set(thAlle(p));if(d.nur!==undefined)return new Set(L(+d.nur));
  if(d.flb!==undefined){const K=L(+d.flb),voll=K.every(k=>S.has(k));/* teilweise an: erst alles an, der nächste Klick schaltet ab */for(const k of K)voll?N.delete(k):N.add(k)}else if(d.fsub)N.has(d.fsub)?N.delete(d.fsub):N.add(d.fsub);else return null;
  if(!N.size){thMsg='Ein Thema muss an bleiben.';return new Set(S)}return N}
/* Neuer Charakter in drei Schritten: Klassenstufe, Themen, Figur. NEU.w: gewählte Themen */
const NEU={s:1,pk:null,w:new Set()},neuPk=id=>{NEU.pk=id;NEU.w=new Set(id&&PAKID[id]?thAlle(PAKID[id]):[]);thMsg='';thOff.clear()},thOff=new Map(),
  /* Unterthemen gleich offen zeigen, wenn es wenige Lernbereiche sind und Platz ist */thAuf=(p,M_)=>(i,teil)=>M_.has(i)?M_.get(i):teil||p.LB.length<2||p.LB.length<5&&innerHeight>=640;
function neuGo(s){if(s>1&&!PAKID[NEU.pk])return;NEU.s=s;renderNeu();const b=s===3?$('nn'):$('neu').querySelector('.npane:not([hidden]) button');if(b&&!TOU.on)b.focus({preventScroll:true});if(s>1&&innerHeight<700)$('neu').scrollIntoView({block:'start'})}
function renderNeu(){if(NEU.pk&&!PAKID[NEU.pk]){neuPk(null);NEU.s=1}const S=PAKID[NEU.pk],s=NEU.s;
  $('nsteps').innerHTML=[['Klassenstufe',S&&s>1?S.k:''],['Themen',S&&s>2?thTxt(S,NEU.w):''],['Figur','']].map(([n,v],i)=>`<button class="nst${i+1===s?' on':''}" data-ns="${i+1}" ${i+1>s?'disabled':''} ${i+1===s?'aria-current="step"':''}><i>${i+1<s?'✓':i+1}</i><span>${n}${v?`<small>${esc(v)}</small>`:''}</span></button>`).join('');
  [1,2,3].forEach(i=>$('np'+i).hidden=i!==s);
  if(s===1)$('np1').innerHTML='<p class="nq">In welcher Klasse bist du?</p><div class="nstufen">'+PAKETE.map(p=>`<button class="clsb gr${NEU.pk===p.id?' on':''}" data-nst="${esc(p.id)}"><b>${esc(p.k)}</b><em>${esc(p.f)}</em><span>${esc(p.d||p.LB.length+(p.LB.length===1?' Lernbereich':' Lernbereiche')+', '+pakZahl(p)+' Fragen')}</span></button>`).join('')+'</div>';
  if(s===2){const sc=$('np2').querySelector('.focuslb')?.scrollTop||0;$('np2').innerHTML=`<p class="nq">Was hattet ihr schon? <small>Schalte ab, was noch nicht dran war.</small></p><div class="focuslb">${thHtml(S,NEU.w,thAuf(S,thOff))}</div><div class="nend"><small>Im Lager lässt sich das jederzeit ändern.</small><button class="mini" id="nw">Weiter</button></div>`;thTeil($('np2'));$('np2').querySelector('.focuslb').scrollTop=sc}
  if(s===3)renderCls()}
$('neu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ns)return neuGo(+d.ns);if(b.id==='nw')return neuGo(3);
  if(d.nst){if(NEU.pk!==d.nst)neuPk(d.nst);thMsg='';return neuGo(2)}
  if(d.tha||d.nur!==undefined)neuTh(b)});
const neuTh=t=>{const N=thKlick(PAKID[NEU.pk],NEU.w,t);if(!N)return;NEU.w=N;const d=t.dataset,k=d.flb!==undefined?`[data-flb="${d.flb}"]`:d.fsub?`[data-fsub="${d.fsub}"]`:d.nur!==undefined?`[data-flb="${d.nur}"]`:'[data-flb]';renderNeu();$('np2').querySelector(k)?.focus({preventScroll:true})};
$('neu').addEventListener('change',e=>neuTh(e.target));
$('neu').addEventListener('toggle',e=>{const i=e.target.dataset.fd;if(i!==undefined)thOff.set(+i,e.target.open)},true);
$('mk').onclick=()=>{const n=$('nn').value.trim()||'Held',id=newChar(n,selCls),c=M.chars[id];
  if(PAKID[NEU.pk]){const S=PAKID[NEU.pk];c.focus={pk:S.id,pn:S.n,...thFoc(S,NEU.w)};if(S.leicht)c.easy=true}NEU.s=1;neuPk(null);M.draft='';$('nn').value='';save();openChar(id)};
$('nn').addEventListener('input',()=>{M.draft=$('nn').value;save()});
$('nn').addEventListener('keydown',e=>{if(e.key==='Enter')$('mk').click()});
$('codeOn').addEventListener('change',()=>{M.code=$('codeOn').checked;save()});
$('gfxLow').addEventListener('change',()=>{M.gfx=$('gfxLow').checked?'low':'hi';save();applyGfx()});
$('shakeOff').addEventListener('change',()=>{M.shake=!$('shakeOff').checked;save()});$('sndOff').addEventListener('change',()=>{M.snd=!$('sndOff').checked;save()});$('musOff').addEventListener('change',()=>{M.mus=!$('musOff').checked;save()});
$('exp').onclick=async()=>{const txt=JSON.stringify({game:'aschenhain',v:2,chars:M.chars,keys:M.keys,klab:M.klab},null,1);
  $('impt').value=txt;try{await navigator.clipboard.writeText(txt);$('impm').textContent='Kopiert. In eine Datei wie aschenhain.json einfügen und speichern.'}
  catch(e){$('impt').select();$('impm').textContent='Kopieren wurde blockiert. Der Text steht im Feld darunter und ist markiert: mit Strg+C kopieren.'}};
function importText(txt){try{const d=JSON.parse(txt);if(!d||typeof d.chars!=='object')throw 0;let n=0;
    for(const c of Object.values(d.chars)){if(!c||!c.name)continue;for(const [k,o] of Object.entries(M.chars))if(o.name===c.name)delete M.chars[k];M.chars[c.id||('c'+n+Date.now())]=fixChar(c);n++}
    /* Tastenbelegung nur übernehmen, wenn sie bekannte Aktionen mit Text-Codes enthält */
    let kk=0;if(d.keys&&typeof d.keys==='object'){M.keys={};for(const [a,v] of Object.entries(d.keys))if(KDEF[a]&&Array.isArray(v)){M.keys[a]=[0,1].map(i=>typeof v[i]==='string'&&v[i].length<24?v[i]:null);kk++}
      M.klab={};if(d.klab&&typeof d.klab==='object')for(const [c,l] of Object.entries(d.klab))if(typeof l==='string'&&l.length<4)M.klab[c]=l}
    save();renderMenu();$('impm').textContent=n+(n===1?' Charakter geladen.':' Charaktere geladen.')+(kk?' Tastenbelegung übernommen.':'')}
  catch(e){$('impm').textContent='Das ist kein gültiger Aschenhain-Spielstand.'}}
$('imp').onclick=()=>importText($('impt').value);
$('impf').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;f.text().then(importText);e.target.value=''});

/* ================= Charakter-Bildschirm & Händler ================= */
/* Preise im Kugelladen wachsen mit dem erreichten Akt, sonst wären sie später geschenkt */
const shopC=s=>Math.round(s.c*(1+.5*C.maxArea)/10)*10;
const SHOP=[{id:'reroll',c:40},{id:'aug',c:60},{id:'qual',c:90},{id:'map',c:100},{id:'sock',c:150},{id:'sup',n:'Zufälliger Verstärker',c:80},{id:'skill',n:'Zufällige Fähigkeit',d:'Bevorzugt eine, die du noch nicht hast',c:250}];
function openChar(id){C=fixChar(M.chars[id]);for(const n of Object.values(ATLAS.N))n.extra=(C.atlas.extra||{})[n.id]||[];state='char';['menu','dead','pause','pick','tree','craft','kodex','code','mapov'].forEach(i=>$(i).hidden=true);$('hud').hidden=true;$('char').hidden=false;clearLoot();
  mapFrom='char';mapArm=false;msel={a:C.maxArea,z:C.zone};$('campmap').appendChild($('wmap'));
  if(hasT('einring')&&C.gear.ring2){/* Alte Stände: Aus „Zweiter Ring“ wurde „Ein Ring“ */gearFix();toast('Neu: Jeder hat jetzt zwei Ringplätze. Dein Talent heißt nun „Ein Ring“ und verdreifacht dafür die Werte eines Rings.','#f2c14e')}
  if(!scene.fog)buildWorld(0);renderChar()}
function renderChar(){const F=fixFocus(),ST=PAK(),GR=grund();
  $('cn').textContent=C.name;
  const tp=treePts(),ap=ascPts(),orbN=Object.values(C.orbs).reduce((a,b)=>a+b,0);
  $('cinfo').innerHTML=`<span>${esc(CLS[C.cls]?CLS[C.cls].n:'Figur')}</span><span>Stufe <b>${C.lvl}</b></span><span><b>${C.gold}</b> Gold</span>`+(C.easy?`<span title="Entspannter Modus">😌 ${Math.round((1-easyK())*100)} % weniger Schaden</span>`:'');$('kodexBtn').innerHTML=`📖 Kodex<small>${stQs().filter(q=>q.m&&C.kodex[q.id]).length} von ${stQs().filter(q=>q.m).length} Merksätzen</small>`;$('shorth').hidden=!M.short;
  if(C.planNew){campMsg='Die Gebiete haben eine neue Reihenfolge. Du bleibst in Akt '+(C.maxArea+1)+', alles Gesammelte behältst du. Verpasste Themen kannst du über die Karte nachholen.';C.planNew=0;save()}$('cnote').hidden=!campMsg;$('cnote').textContent=campMsg;
  $('atlasBtn').hidden=!C.atlas.open;$('short').checked=!!M.short;$('easy').checked=!!C.easy;$('rastAn').value=haltG();
  $('focusStufe').innerHTML=PAKETE.map(p=>`<option value="${esc(p.id)}">${esc(p.n)}</option>`).join('');$('focusStufe').value=ST.id;$('focusHilf').hidden=ST.LB.length<2;$('vorAn').checked=vorAn();$('vorAn').disabled=!sprOk();$('vorHin').hidden=sprOk();$('laborBtn').hidden=GR;$('shortCode').hidden=GR;
  const TS=thSet(ST,F);$('focusLb').innerHTML=thHtml(ST,TS,thAuf(ST,focOpen));thTeil($('focusLb'));
  const fn=focusOn()?focusQs().length:0;$('focusInfo').innerHTML=!fn?ST.LB.length<2?'':'In jedem Akt ist ein anderer Lernbereich dran.':`<b>${fn} Fragen</b> aus deinen Themen kommen in jedem Akt${GR?'.':', auch an den Code-Schreinen.'}`+(fn<40&&!ST.klein?' <span class="warn">Das sind wenige, sie werden sich wiederholen.</span>':'');
  const sh=!!M.short;
  $('focusSum').innerHTML='<b>'+esc(ST.n)+'</b> · '+esc(thTxt(ST,TS))+' <small>Themen ändern</small>';
  $('goOn').innerHTML=`▶ ${C.kills||C.zone||C.maxArea?'Weiterspielen':'Los geht’s'}<small>Akt ${C.maxArea+1} · ${esc(AREAS[C.maxArea].n)} · ${C.zone>=ZONES_PER_ACT?'Boss-Arena':'Gebiet '+(C.zone+1)}</small>`;
  renderMap();
  for(const [b,k] of [['treeBtn','tree'],['craftBtn','craft'],['laborBtn','labor']]){$(b).hidden=k==='labor'&&grund()||k==='craft'&&klein();$(b).disabled=!unl(k);$(b).title='';$(b).innerHTML=({tree:'✦ ',craft:'🔨 ',labor:'🐍 '})[k]+esc(UNLN[k])+(unl(k)?k==='tree'&&tp+ap?`<small class="warn">${tp+ap===1?'1 Punkt':tp+ap+' Punkte'} frei</small>`:k==='craft'&&orbN?`<small>${orbN===1?'1 Kugel':orbN+' Kugeln'}</small>`:'':' <small>🔒 '+lockTxt(k)+'</small>')}
  const bes=bestTeile().length,ng=C.inv.filter(g=>g&&g.nw).length;$('invBtn').innerHTML='🎒 Inventar'+(bes?`<small class="warn">${bes===1?'1 besseres Teil':bes+' bessere Teile'}</small>`:'');$('gemBtn').innerHTML='✴ Fähigkeiten'+(ng?`<small class="warn">${ng} neu</small>`:'');$('shopBtn').innerHTML=`🪙 Händler<small>${C.gold} Gold</small>`;
  renderTrader();
  $('shop').innerHTML=SHOP.filter(s=>s.id==='sup'||s.id==='skill'?unl('gems'):unl('craft')).map(s=>{const o=ORBS[s.id];return wkF(o?`<i class="kug" style="background:${o.col}"></i>`:'🎁',o?o.col:'#cfc4de',s.n||o.n,o?'Kugel für die Werkbank · hast du: '+C.orbs[s.id]:'Überraschung',o?o.d:s.d||'Du siehst erst nach dem Kauf, welcher es ist.',`<button data-buy="${s.id}" ${C.gold<shopC(s)?'disabled':''}>${C.gold<shopC(s)?'Dir fehlen '+(shopC(s)-C.gold)+' Gold':'Kaufen · <b>'+shopC(s)+'</b> 🪙'}</button>`)}).join('');
  $('shoph').hidden=!$('shop').children.length;
}
$('goOn').onclick=()=>startArea(C.maxArea,false);
$('short').addEventListener('change',()=>{M.short=$('short').checked;msel=M.short?{a:msel.a,z:0}:{a:C.maxArea,z:C.zone};save();renderChar()});
/* Themenbereiche: ganzer Lernbereich (focus.lb) oder einzelne Unterthemen (focus.sub, Schlüssel „LB.Unterthema“) */
const focOpen=new Map(),focTh=t=>{const p=PAK(),N=thKlick(p,thSet(p,C.focus),t);if(!N)return;Object.assign(C.focus,thFoc(p,N));save();renderChar();thMsg='';const d=t.dataset,k=d.flb!==undefined?`[data-flb="${d.flb}"]`:d.fsub?`[data-fsub="${d.fsub}"]`:'[data-flb]';$('focusLb').querySelector(k)?.focus({preventScroll:true})};
$('focusLb').addEventListener('change',e=>focTh(e.target));
$('focusLb').addEventListener('click',e=>{const b=e.target.closest('button');if(b)focTh(b)});
$('focusLb').addEventListener('toggle',e=>{const i=e.target.dataset.fd;if(i!==undefined)focOpen.set(+i,e.target.open)},true);
$('focusStufe').addEventListener('change',()=>{const p=PAKID[$('focusStufe').value];C.focus={pk:p.id,pn:p.n,lb:[],sub:[]};focOpen.clear();fixFocus();save();renderChar()});
$('rastAn').addEventListener('change',()=>haltS($('rastAn').value));
$('easy').addEventListener('change',()=>{C.easy=$('easy').checked;save();renderChar()});
$('kodexBtn').onclick=()=>openKodex('char');
$('shop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const s=SHOP.find(x=>x.id===b.dataset.buy);if(C.gold<shopC(s))return;C.gold-=shopC(s);
  let msg;if(ORBS[s.id]){C.orbs[s.id]++;msg=ORBS[s.id].n+' gekauft. Anwenden in der Werkbank.'}else{const g=randGem(s.id==='skill'?1:0);newGem(g);msg='Gekauft: '+gemName(g)+'. Einsetzen kannst du es unter „Fähigkeiten“.'}
  save();renderChar();if(!$('inv').hidden){refreshP();renderInv()}$('shopm').textContent=msg});
$('back').onclick=toMenu;
/* Händler: feste Angebote (neu nach jedem Wächter), Rucksack anlegen oder verkaufen, Gems verkaufen */
const stockKey=()=>Object.values(C.bossK||{}).reduce((s,n)=>s+n,0)*100+C.maxArea*10+(C.zone||0);
function restock(){const a=C.maxArea+(C.zone||0)/(ZONES_PER_ACT+1),own=owned(),free=GEMSK().filter(k=>!own.includes(k));
  C.stock={at:stockKey(),items:[genItem(1,a),genItem(2,a,'weapon'),genItem(R()<.5?1:2,a),genItem(R()<.5?1:2,a,pick(['legs','gloves','amulet','ring']))],skill:pick(free.length?free:GEMSK()),sup:randGem(0)}}
/* Preisfaktor: in den ersten beiden Akten ist Ware günstiger, weil dort noch wenig Gold fällt */
const PK=()=>C.maxArea<1?3:C.maxArea<2?4.5:6,buyP=it=>Math.max(40,Math.round(Math.round((6+it.rar*14+(it.uid?80:0))*(it.sc||1))*PK()/5)*5);
const rrCost=()=>(30+30*C.maxArea)*(1+(C.stock&&C.stock.rr||0)),UPC=()=>200*(C.maxArea+1);
/* Außerhalb der Informatik heißen Fähigkeiten ohne Fachwörter */
const SKG={whirl:'Wirbelwind',drain:'Kraftzapfer',tower:'Blitzturm',ping:'Schallring',wurm:'Leuchtwurm',wolke:'Nebelwolke',falle:'Frostfalle',wand:'Feuerwand',sprung:'Sprungschlag',funk:'Rundschuss',korb:'Strudel',flut:'Flutwelle',speer:'Lichtspeer',strahl:'Lichtstrahl',brute:'Dauerfeuer',hieb:'Wuchtschlag',stapel:'Stapelschlag',serie:'Schlagserie',unicast:'Zielschuss',multicast:'Fächerschuss',strom:'Pfeilstrom',puffer:'Schutzblase',turbo:'Turbo',marke:'Zielmarke',takt:'Schnelltakt',cache:'Zauberspeicher',kuehl:'Kältehauch',backup:'Heilquelle',viren:'Schutzschirm'};
for(const k in SKG){const n=SKILLS[k].n;Object.defineProperty(SKILLS[k],'n',{get:()=>typeof PAKID!=='undefined'&&grund()?SKG[k]:n,enumerable:true})}
const SKIC={ice:'🧊',wave:'💨',pause:'☕',tower:'🗼',arcane:'✦',fireball:'🔥',chainl:'⚡',arrow:'➶',xbow:'➹',slash:'⚔',nova:'❄',whirl:'🌀',meteor:'☄',aura:'♨',drain:'💧',rain:'☔',orb:'🔮',ping:'🏓',wurm:'🐛',wolke:'🦠',falle:'🛑',kreis:'🔋',klon:'👥',wand:'🧱',sprung:'🦘',funk:'📡',korb:'🗑️',flut:'🌊',spannung:'🌩️',speer:'🔱',strahl:'🔦',zaehler:'⏱️',brute:'🔨',satellit:'🛰️',takt:'⏫',cache:'📥',kuehl:'🌬️',backup:'💾',viren:'🛡️',hieb:'✂️',stapel:'🥞',serie:'🔢',unicast:'🎯',multicast:'🏹',strom:'🚿',puffer:'🧱',turbo:'🚀',marke:'🔎'};
const wHint=x=>{if(x.slot==='weapon'&&C.gear.weapon&&x.wt!==C.gear.weapon.wt)return '<br><small style="color:#ffb35a">⚠ Andere Waffenart: Anlegen ändert deinen Angriff zu „'+esc(SKILLS[WPN[x.wt].sk].n)+'“. '+esc(WPN[x.wt].wie)+'</small>';
  if(equipErr(x))return '<br><small style="color:#ffb35a">⚠ '+esc(equipErr(x))+'</small>';return ''};
const wkF=(ic,col,n,art,d,bt,roh)=>`<div class="wk"><span class="li ge" style="border-color:${col}">${ic}</span><h5 style="color:${col}">${esc(n)}</h5><i class="ty">${esc(art)}</i><p>${roh?d:esc(d)}</p>${bt}</div>`;
function renderTrader(){const bk=Object.values(C.bossK||{}).reduce((s,n)=>s+n,0);if(!C.stock||C.stock.at!==stockKey())restock();const S=C.stock;C.bag=C.bag||[];
  const b=(k,c,lbl='Kaufen')=>{const no=c>C.gold;return `<button data-tr="${k}" ${no?'disabled':''}>${no?'Dir fehlen '+(c-C.gold)+' Gold':lbl+' · <b>'+c+'</b> 🪙'}</button>`};
  let h=`<div class="wkh"><h4>Ausrüstung</h4><small>Neue Ware nach jedem geschafften Gebiet</small>${S.items.some(Boolean)||rrCost()<=C.gold?b('rr',rrCost(),'Andere Ware'):''}</div><div class="wks">`+
    S.items.map((x,i)=>x?`<div class="wk loot ${RN[x.rar]}"><h5>${esc(x.name)}</h5>${lootOpt({it:x}).h}${b('bi'+i,buyP(x))}</div>`:`<div class="wk leer">Verkauft</div>`).join('')+'</div>';
  const F=[];if(unl('gems')){if(S.skill){const K=SKILLS[S.skill];F.push(wkF(gemIco({id:S.skill}),K.col,K.n,'Fähigkeit · '+(K.aura?'Aura':ART[K.t].n),K.d,b('bs',gemBuy({id:1}))))}if(S.sup)F.push(wkF(gemIco(S.sup),'#8ab0e8',gemName(S.sup),'Verstärker',SUPS[S.sup.s].p+` <em class="down">${esc(SUPS[S.sup.s].m)}</em>`,b('bp',gemBuy(S.sup)),1))}
  if((C.bagX||0)<BAGBUY.length)F.push(wkF('🎒','#e8b84a','Größerer Rucksack','4 Plätze mehr','Du hast jetzt '+bagMax()+' Plätze.',b('bx',BAGBUY[C.bagX||0])));
  if(bk>=1)for(const s of ['filter','buddy'].map(nextOf).filter(Boolean))F.push(wkF('📜','#f0e0b0',s.n,'Schriftrolle fürs Python-Labor',s.x.split('. ')[0]+'.',b('sc'+SCR.indexOf(s),s.c)));
  if(F.length)h+='<div class="wkh"><h4>Fähigkeiten und Nützliches</h4></div><div class="wks">'+F.join('')+'</div>';
  $('trader').innerHTML=h}
$('trader').addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt||bt.disabled)return;const k=bt.dataset.tr,i=+k.slice(2),S=C.stock;let msg='';
  if(k.startsWith('bi')){const x=S.items[i];C.gold-=buyP(x);S.items[i]=null;if(equipErr(x)||x.slot==='weapon'&&C.gear.weapon&&C.gear.weapon.wt!==x.wt){toBag(x);msg='Gekauft: '+x.name+' (liegt im Rucksack)'}else{equip(x);msg='Gekauft und angelegt: '+x.name}}
  else if(k==='bs'){C.gold-=gemBuy({id:1});newGem({id:S.skill,sup:[null]});msg='Gekauft: '+SKILLS[S.skill].n+'. Einsetzen kannst du es unter „Fähigkeiten“.';S.skill=null}
  else if(k==='bp'){C.gold-=gemBuy(S.sup);newGem(S.sup);msg='Gekauft: '+gemName(S.sup);S.sup=null}
  else if(k.startsWith('sc')){const s=SCR[i];C.gold-=s.c;C.scr.push(s.id);msg='Gekauft: Schriftrolle „'+s.n+'“. Im Python-Labor unter „Schriftrollen“ nachlesen.'}
  else if(k==='rr'){C.gold-=rrCost();const n=(S.rr||0)+1;restock();C.stock.rr=n;msg='Der Händler holt neue Ware hervor.'}
  else if(k==='bx'){C.gold-=BAGBUY[C.bagX||0];C.bagX=(C.bagX||0)+1;msg='Rucksack erweitert: jetzt '+bagMax()+' Plätze.'}
  save();renderChar();if(!$('inv').hidden){refreshP();renderInv()}$('shopm').textContent=msg});
$('invBtn').onclick=()=>openInv('char');$('gemBtn').onclick=()=>openInv('char','gem');$('shopBtn').onclick=()=>openInv('char','shop');
$('treeBtn').onclick=()=>openTree('char');
$('craftBtn').onclick=()=>openCraft('char');

/* ================= Weltkarte =================
   Eine gemalte Karte mit neun Ländern (Akten). Der Weg führt durch alle Gebiete, jeder Ort ist anklickbar.
   Dasselbe Element (#wmap) steht im Lager neben den Knöpfen und im Spiel im Fenster #mapov (Taste M).
   Koordinaten: 1000×600. Das Gelände wird einmal in 250×150 Pixeln gezeichnet (4 Einheiten je Pixel) und groß skaliert. */
const MAPC=[[180,492],[500,508],[812,488],[826,302],[500,312],[176,300],[182,112],[500,122],[818,112]],MAPDY=[10,-10,12,-8,12,0];
const mapPt=(a,z)=>({x:MAPC[a][0]+(z-2.5)*46*(a>2&&a<6?-1:1),y:MAPC[a][1]+MAPDY[z]});
/* Kleine Pixelbilder. l/L Laub, t Stamm, r/R Fels, w Schnee, c Kristall, d dunkel */
const MSPR={baum:['.lLl.','lLlll','lllll','.lll.','..t..','..t..'],tanne:['..l..','.lLl.','.lll.','lLlll','lllll','..t..'],berg:['....w....','...wwR...','..wwRRr..','..RRRrr..','.RRRRrrr.','RRRRrrrrr'],fels:['.RR..','RRrr.','Rrrrr'],
  kristall:['..c..','.cw..','.ccc.','cwccc','.ccc.'],burg:['R.R.R.R.R','RRRRRRRRR','.RrRRRrR.','.RRRRRRR.','.RrRdRrR.','.RRRdRRR.','.RRRdRRR.'],hoehle:['..RRRR..','.RRddrr.','RRddddrr','RddddddR','RddddddR'],
  grab:['.RR.','RRRR','RdRr','RRRr','RRRr'],kaktus:['..l..','l.l.l','l.lll','lll..','..l..','..l..'],saeule:['RRR','.R.','.R.','.r.','.R.','RRR'],pilz:['.lLl.','lLlLl','lllll','..w..','..w..'],gras:['l.l','lll']};
const MDEC=byPlan([[['baum',16],['gras',50],['fels',5]],[['baum',64]],[['tanne',44],['baum',18],['gras',20]],[['burg',4],['fels',22],['tanne',14]],[['hoehle',9],['kristall',16],['fels',14]],[['berg',22],['tanne',18]],[['grab',30],['fels',10],['tanne',10]],[['kaktus',14],['saeule',18],['fels',10]],[['pilz',40],['kristall',10]]]);
const hexc=n=>'#'+n.toString(16).padStart(6,'0');
let mapImg={},msel={a:0,z:0},mapFrom='char',mapArm=false;
/* Neuer Stil: Inseln (karte.js). Die alte Pixelkarte bleibt für ?alt=1. */
function mapTerrain(open){if(mapImg[open])return mapImg[open];if(!STIL.AUS)return mapImg[open]=KARTE(open,AREAS,MAPC,MDEC,mapPt);const W=250,H=150,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  let sd=7;const rn=()=>{sd=sd*16807%2147483647;return sd/2147483647},nz=[...Array(40*24)].map(rn),
    noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,n=(a,b)=>nz[(b%24)*40+a%40];return (n(i,j)*(1-u)+n(i+1,j)*u)*(1-v)+(n(i,j+1)*(1-u)+n(i+1,j+1)*u)*v};
  const reg=new Int8Array(W*H).fill(-1);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const px=x*4+(noise(x/9,y/9)-.5)*64,py=y*4+(noise(x/9+11,y/9+7)-.5)*64;let b=-1,bd=9;
    MAPC.forEach(([cx,cy],i)=>{const d=Math.hypot((px-cx)/178,(py-cy)/108);if(d<bd){bd=d;b=i}});if(bd<1.02)reg[y*W+x]=b}
  /* Gesperrte Länder liegen im Dunst: Farben zum Nebelblau gemischt */
  const mix=(c,l)=>{const v=parseInt(c.slice(1),16),r=v>>16,gg=v>>8&255,b=v&255,k=l?.74:0;return `rgb(${r*(1-k)+58*k|0},${gg*(1-k)+52*k|0},${b*(1-k)+78*k|0})`},lk=i=>i>open;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=reg[y*W+x];
    if(r<0){let coast=false;for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2],[0,-4]]){const q=x+dx,w=y+dy;if(q>=0&&w>=0&&q<W&&w<H&&reg[w*W+q]>=0)coast=true}
      g.fillStyle=coast?'#2f5f7a':noise(x/3,y/1.5)>.8?'#24435e':'#1b3148'}
    else{const v=nz[((y>>1)*37+(x>>1)*11)%nz.length],a=AREAS[r].g;let edge=false;for(const [dx,dy] of [[1,0],[0,1]]){const q=x+dx,w=y+dy;if(q<W&&w<H&&reg[w*W+q]>=0&&reg[w*W+q]!==r)edge=true}
      const sea=y+1<H&&reg[(y+1)*W+x]<0;g.fillStyle=sea?'#17121f':edge&&(x+y)%4<2?'#0b0812':mix(v<.45?a[0]:v<.78?a[1]:v<.92?a[2]:a[3],lk(r))}
    g.fillRect(x,y,1,1)}
  /* Bäume, Berge, Burgen … abseits von Weg und Schild */
  const put=[];MDEC.forEach((list,i)=>{const [cx,cy]=MAPC[i],A_=AREAS[i],pts=[0,1,2,3,4,5].map(z=>mapPt(i,z));
    for(const [k,n] of list)for(let j=0,t=0;j<n&&t<n*12;t++){const x=cx+(rn()-.5)*350,y=cy+(rn()-.5)*210,s=MSPR[k],w=s[0].length*4;
      const ok=(q,p)=>reg[clamp(p/4|0,0,H-1)*W+clamp(q/4|0,0,W-1)]===i;if(!ok(x-w/2,y)||!ok(x+w/2,y)||!ok(x,y-s.length*4))continue;
      if(pts.some(p=>Math.abs(p.x-x)<20+w/2&&y>p.y-22&&y-s.length*4<p.y+22)||Math.abs(x-cx)<108+w/2&&y>cy-74&&y-s.length*4<cy-26)continue;
      put.push({x:Math.round(x/4),y:Math.round(y/4),s,i,l:hexc(A_.leaf[rn()*A_.leaf.length|0])});j++}});
  put.sort((a,b)=>a.y-b.y);for(const o of put){const A_=AREAS[o.i],C_={l:o.l,L:o.l,t:'#4a3222',r:hexc(A_.rock[1]),R:hexc(A_.rock[0]),w:'#e6ecf2',c:hexc(A_.cry),d:'#0e0a14'},w=o.s[0].length;
    g.fillStyle='#0006';g.fillRect(o.x-(w>>1),o.y,w,1);
    o.s.forEach((row,j)=>[...row].forEach((ch,k)=>{if(ch==='.')return;const X=o.x-(w>>1)+k,Y=o.y-o.s.length+j;g.fillStyle=mix(C_[ch],lk(o.i));g.fillRect(X,Y,1,1);if(ch==='L'){g.fillStyle='#fff3';g.fillRect(X,Y,1,1)}}))}
  return mapImg[open]=cv.toDataURL()}
/* Glatte Kurve durch alle Orte */
function mapPath(p){let d=`M${p[0].x} ${p[0].y}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c,k=6;d+=`C${b.x+(c.x-a.x)/k} ${b.y+(c.y-a.y)/k} ${c.x-(e.x-b.x)/k} ${c.y-(e.y-b.y)/k} ${c.x} ${c.y}`}return d}
const mapMax=a=>a<C.maxArea?ZONES_PER_ACT:a===C.maxArea?C.zone:-1,mapShort=()=>mapFrom==='char'&&!!M.short,SHORTSEQ=()=>[0,CODE_ZONE,ZONES_PER_ACT],
  mapCan=(a,z)=>mapShort()?SHORTSEQ().includes(z):z<=mapMax(a),mapDone=(a,z)=>z<mapMax(a)||a<C.maxArea||a===AREAS.length-1&&z===ZONES_PER_ACT&&C.atlas.open,
  zShort=z=>z<ZONES_PER_ACT?'Gebiet '+(z+1)+' · '+ZNAME[z]:'Boss-Arena';
/* Warum man gerade nicht reisen kann ('' = reisen geht) */
const mapBlock=()=>mapFrom!=='play'?'':run.short?'In der Kurzrunde kannst du nicht reisen.':run.atlas?'Im Atlas kannst du nicht reisen. Geh dafür zuerst ins Lager.':'';
function renderMap(){const sh=mapShort(),live=mapFrom==='play',here=live&&!run.atlas?{a:A,z:Z}:live?null:{a:C.maxArea,z:C.zone},all=[];
  for(let a=0;a<AREAS.length;a++)for(let z=0;z<=ZONES_PER_ACT;z++)all.push({a,z,...mapPt(a,z)});
  const upto=all.filter(p=>p.a<C.maxArea||p.a===C.maxArea&&p.z<=C.zone);
  let h=`<image href="${mapTerrain(sh?AREAS.length:C.maxArea)}" width="1000" height="600" preserveAspectRatio="none"${STIL.AUS?' style="image-rendering:pixelated"':''}/><path class="mr0" d="${mapPath(all)}"/><path class="mr1" d="${mapPath(all)}"/>`+(upto.length>1?`<path class="mr2" d="${mapPath(upto)}"/>`:'');
  AREAS.forEach((a,i)=>{const [cx,cy]=MAPC[i],lock=!sh&&i>C.maxArea,w=a.n.length*10.5+(lock?104:84);
    h+=`<g class="ml${lock?' lock':''}${msel.a===i?' sel':''}" data-ma="${i}"><rect x="${cx-w/2}" y="${cy-66}" width="${w}" height="32" rx="16"/><text x="${cx}" y="${cy-44}" class="mn">${lock?'🔒 ':''}Akt ${i+1} · ${esc(a.n)}</text>${C.mapLvl[i]?`<text x="${cx+w/2+4}" y="${cy-44}" class="mk">+${C.mapLvl[i]}</text>`:''}</g>`});
  /* Handy: statt der kleinen Karte eine Liste der Akte mit Thema und Fortschritt */
  $('mlist').innerHTML=AREAS.map((a,i)=>{const lock=!sh&&i>C.maxArea;return `<button class="ma${msel.a===i?' on':''}${lock?' lock':''}" data-ma="${i}"><b>${lock?'🔒':i+1}</b><span>${esc(a.n)}<small>${esc(aktThema(i,200)||lbName(0))}</small></span><i>${[0,1,2,3,4,5].map(z=>`<s class="${!sh&&mapDone(i,z)?'mfe':here&&here.a===i&&here.z===z?'mda':''}"></s>`).join('')}</i></button>`}).join('');
  for(const p of all){const can=mapCan(p.a,p.z),b=p.z===ZONES_PER_ACT,dn=!sh&&mapDone(p.a,p.z),hr=!sh&&here&&here.a===p.a&&here.z===p.z,s=msel.a===p.a&&msel.z===p.z,r=b?18:14;
    h+=`<g class="mz${can?'':' lock'}${dn?' done':''}${hr?' here':''}${s?' sel':''}${b?' boss':''}" data-ma="${p.a}" data-mz="${p.z}" ${can?'tabindex="0"':''} role="button" aria-label="Akt ${p.a+1}, ${zShort(p.z)}${can?dn?', geschafft':'':', gesperrt'}"><title>Akt ${p.a+1} · ${zShort(p.z)}${can?dn?' · geschafft':'':' · gesperrt'}</title><circle class="mh" cx="${p.x}" cy="${p.y}" r="22"/>${s?`<circle class="ms" cx="${p.x}" cy="${p.y}" r="${r+6}"/>`:''}<circle class="mc" cx="${p.x}" cy="${p.y}" r="${r}"/><text x="${p.x}" y="${p.y+(b?7:6)}">${b?'★':dn?'✓':p.z+1}</text>${b&&!sh&&(C.exam[p.a]===0||C.exam[p.a]===-1)?`<g class="mex${C.exam[p.a]?' wt':''}"><title>Aufstiegsprüfung ${C.exam[p.a]?'nach dem nächsten Gebiet wieder offen':'offen'}</title><circle cx="${p.x+17}" cy="${p.y-15}" r="11"/><text x="${p.x+17}" y="${p.y-9}">!</text></g>`:''}</g>`}
  if(here&&!sh){const p=mapPt(here.a,here.z),t=live?'Du bist hier':'Hier geht es weiter',w=t.length*8+16,x=clamp(p.x,w/2+6,994-w/2);h+=`<g class="mpin"><path d="M${p.x} ${p.y+20}l-8 11h16z"/><rect x="${x-w/2}" y="${p.y+31}" width="${w}" height="22" rx="5"/><text x="${x}" y="${p.y+47}">${t}</text></g>`}
  $('wsvg').innerHTML=h;renderMapDet(here);const on=$('mlist').querySelector('.on');if(on&&on.offsetParent)$('mlist').scrollTop=Math.max(0,on.offsetTop-60)}
function renderMapDet(here){const {a,z}=msel,ar=AREAS[a],sh=mapShort(),live=mapFrom==='play',can=mapCan(a,z),isH=here&&here.a===a&&here.z===z,b=z===ZONES_PER_ACT,code=z===CODE_ZONE&&codeAn(),n=SHRN[z]+(z===CODE_ZONE&&!code?1:0),bl=mapBlock();
  const chips=[...Array(ZONES_PER_ACT+1).keys()].map(k=>{const c=mapCan(a,k),dn=mapDone(a,k)&&!sh,hr=!sh&&here&&here.a===a&&here.z===k,bo=k===ZONES_PER_ACT;
    return `<button class="mzb${k===z?' on':''}${dn?' done':''}${hr?' dran':''}${bo?' bo':''}" data-mz="${k}" data-ma="${a}" ${c?'':'disabled'}><b>${!c?'🔒':bo?'★':dn?'✓':k+1}</b><span>${bo?'Boss':ZNAME[k]}<small>${hr?live?'hier':'weiter':dn?'geschafft':!c?'gesperrt':bo?'Großer Kampf':'offen'}</small></span></button>`}).join('');
  const info=sh?'Kurzrunde: Gebiet 1, Gebiet 3'+(codeAn()?' mit Code-Schrein':'')+', dann der Boss „'+ar.boss+'“. Danach kommt die Auswertung.':
    !can?(a===C.maxArea?'Noch gesperrt. Schaffe zuerst '+(z===C.zone+1?'':'die Gebiete davor, als Nächstes ')+zShort(C.zone)+'.':'Noch gesperrt. Besiege zuerst den Boss von Akt '+a+': '+AREAS[a-1].boss+'.'):
    b?'Akt-Boss: '+ar.boss+', ein Kampf in drei Phasen. '+(C.exam[a]===1?'Aufstiegsprüfung bestanden.':C.exam[a]===-1?'Aufstiegsprüfung: nach dem nächsten geschafften Gebiet wieder offen.':C.exam[a]===0?'Die Aufstiegsprüfung ist offen.':'Danach wartet die Aufstiegsprüfung.'):n+(n>1?' Wissensschreine':' Wissensschrein')+(code?' und 1 Code-Schrein (Python)':'')+(a||z?' · Ereignis: '+evN(evArt(EVS[(z+a*2)%EVS.length])):'')+' · Wächter am Ende: '+MINIB[z%MINIB.length];
  const go=sh?'Kurzrunde starten':isH?live?'Du bist hier':'Weiterspielen':mapArm?'Wirklich reisen?':mapDone(a,z)?'Noch einmal spielen':live?'Hierhin reisen':'Betreten';
  $('mdet').innerHTML=`<div class="mdi"><h4 style="color:${hexc(ar.cry)}">Akt ${a+1} · ${esc(ar.n)}${sh?'':' <span>'+esc(zShort(z))+'</span>'}</h4><p>${esc(info)}</p><p class="mdt">📚 Thema: ${esc(focusOn()?'deine gewählten Lernbereiche':aktThema(a,200)||lbName(0))}${C.mapLvl[a]?` · <b class="warn">Karte +${C.mapLvl[a]}: mehr Gegner, bessere Beute</b>`:''}${mapArm?' · <b class="warn">Dein jetziges Gebiet beginnt dann später wieder von vorn.</b>':bl?' · <b class="warn">'+bl+'</b>':''}</p></div>`+
    `<button id="mgo" ${!can||live&&isH||bl?'disabled':''}>${can?go:'🔒 Gesperrt'}</button>`+(!sh&&b&&C.exam[a]===0?`<button id="mex" class="mini">Zur Aufstiegsprüfung</button>`:'')+(sh?'':`<div class="mzs">${chips}</div>`)}
function mapPick(a,z){mapArm=false;
  if(z===undefined)z=mapShort()?0:a===msel.a?msel.z:a===C.maxArea?C.zone:0;msel={a,z};renderMap()}
function mapGo(){if(!mapCan(msel.a,msel.z)||mapBlock())return;const {a,z}=msel;
  if(mapFrom==='play'){if(a===A&&z===Z)return;if(!mapArm){mapArm=true;return renderMap()}save();$('mapov').hidden=true;return startArea(a,false,undefined,z)}
  mapShort()?startArea(a,true):startArea(a,false,undefined,z)}
$('wmap').addEventListener('click',e=>{if(e.target.closest('#mgo'))return mapGo();
  if(e.target.closest('#mex')){if(mapFrom==='char')return openTree('char','asc');noLock=true;try{closeMap()}finally{noLock=false}return openTree('play','asc')}const b=e.target.closest('[data-ma]');if(!b||b.disabled)return;mapPick(+b.dataset.ma,b.dataset.mz===undefined?undefined:+b.dataset.mz)});
$('wsvg').addEventListener('dblclick',e=>{if(mapFrom==='char'&&e.target.closest('[data-mz]'))mapGo()});
$('wsvg').addEventListener('keydown',e=>{const b=e.target.closest('[data-mz]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();mapPick(+b.dataset.ma,+b.dataset.mz);$('mgo').focus()}});
/* Karte im laufenden Spiel */
function openMap(from){if(state!=='play'&&state!=='pause')return;mapFrom='play';mapArm=false;state='map';document.exitPointerLock?.();$('pause').hidden=true;$('mapslot').appendChild($('wmap'));$('mapov').hidden=false;
  msel=run.atlas?{a:C.maxArea,z:C.zone}:{a:A,z:Z};renderMap()}
function closeMap(){$('mapov').hidden=true;state='play';tryLock()}
$('mclose').onclick=closeMap;

/* ================= Three.js-Szene ================= */
const canvas=$('c');
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
const PRMAX=Math.min(devicePixelRatio,1.5);let PR=PRMAX;renderer.setPixelRatio(PR);
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
/* Handys starten mit schneller Grafik und ohne Code-Schreine, beides lässt sich einschalten */
const gfxHi=()=>M.gfx?M.gfx!=='low':!TOU.on,codeAn=()=>PAK().LB.some(l=>l.code.length)&&(M.code===undefined?!TOU.on:M.code!==false),prTop=()=>gfxHi()?PRMAX:Math.min(TOU.on?1.3:1,PRMAX);
STIL.grob=()=>!gfxHi();/* schnelle Grafik: einfachere Rundungen */
const scene=new T.Scene();
scene.fog=new T.Fog(0x3a2c4a,14,72);
const cam=new T.PerspectiveCamera(78,1,.05,260);cam.rotation.order='YXZ';scene.add(cam);
const hemi=new T.HemisphereLight(0xc2b0ff,0x3a2a1a,.85);scene.add(hemi);
const sun=new T.DirectionalLight(0xffc48a,.95);sun.position.set(-38,52,26);scene.add(sun);scene.add(sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-66,right:66,top:66,bottom:-66,near:1,far:160});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
const BOX=new T.BoxGeometry(1,1,1);
const MC={};
const mat=(c,e)=>{const k=c+'_'+(e?1:0);return MC[k]||(MC[k]=e?new T.MeshBasicMaterial({color:c,toneMapped:false}):new T.MeshLambertMaterial({color:c}))};
/* NST: neuer Stil an (stil.js). Einzelne Blöcke bekommen dort runde Kanten, leuchtende Würfel werden Kristalle */
let NST=false;const RBX=(()=>{const f=STIL.form([1,1,1,0,0,0,0,{b:.6}]),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(f.n,3));g.setIndex([...f.i]);return g})(),KRU=new T.OctahedronGeometry(.62).scale(.85,1.25,.85);
function box(w,h,d,c,x,y,z,par,e){const m=new T.Mesh(NST?e&&w===h&&h===d?KRU:RBX:BOX,mat(c,e));m.scale.set(w,h,d);m.position.set(x,y,z);(par||scene).add(m);return m}
function tex(cols,n=32){const cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d');
  for(let y=0;y<n;y+=4)for(let x=0;x<n;x+=4){const v=R();g.fillStyle=v<.45?cols[0]:v<.78?cols[1]:v<.93?cols[2]:cols[3];g.fillRect(x,y,4,4)}
  const t=new T.CanvasTexture(cv);t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(60,60);t.anisotropy=4;return t}
/* Graue Pixel-Struktur für alle Blöcke: Farbe kommt aus den Eckpunkten */
const PIXT=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=16;const g=cv.getContext('2d');
  for(let y=0;y<16;y+=4)for(let x=0;x<16;x+=4){const v=200+Math.floor(R()*55);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,4,4)}
  g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,15,16,1);g.fillRect(15,0,1,16);
  const t=new T.CanvasTexture(cv);t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
/* Weicher Lichtpunkt für Leuchten, Funken und Blitze */
const GLOWT=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(.6,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,64,64);return new T.CanvasTexture(cv)})();
const SHADT=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(.6,'rgba(0,0,0,.3)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new T.CanvasTexture(cv)})();
/* Leuchten: Farbe wird addiert wie bisher. In hellen Gebieten (LDK>0, neuer Stil) dunkelt sie zugleich den Hintergrund ab, sonst würden Effekte dort weiß verblassen. */
const LDK={value:0},LMIX={blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor},
  leucht=m=>{Object.assign(m,LMIX);m.onBeforeCompile=s=>{s.uniforms.ldk=LDK;s.fragmentShader='uniform float ldk;\n'+s.fragmentShader.replace(/}\s*$/,'gl_FragColor=vec4(gl_FragColor.rgb*gl_FragColor.a,min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b))*gl_FragColor.a)*ldk);}')};m.customProgramCacheKey=()=>'leucht';return m};
function glow(col,size,op=1){const s=new T.Sprite(leucht(new T.SpriteMaterial({map:GLOWT,color:col,transparent:true,depthWrite:false,toneMapped:false,opacity:op})));s.scale.setScalar(size);return s}
const ADD=(col,op=1)=>leucht(new T.MeshBasicMaterial({color:col,transparent:true,depthWrite:false,toneMapped:false,opacity:op,side:T.DoubleSide}));
/* Damit Gegner nicht mit der Umgebung verschwimmen: dunkler Umriss (in jedes Modell eingebaut, siehe mergeBoxes), helles Randlicht,
   fast weißes Licht statt der Farbe des Gebiets, halb so viel Nebel. Die Umgebung wird dafür blasser gezeichnet (calm). */
const RIM={value:new T.Color(0x5ff2e6)},MOBK={value:1};
/* EMAT normal, EHIT kurz nach einem Treffer: hell, aber Gesicht und Kleidung bleiben erkennbar. glo: 0–1 Leuchten, −1 Umriss (normal zeigt dann zur Ecke) */
const EMAT=new T.MeshLambertMaterial({vertexColors:true,map:PIXT}),EHIT=new T.MeshLambertMaterial({vertexColors:true,map:PIXT,emissive:0x6a6a72});
EMAT.onBeforeCompile=EHIT.onBeforeCompile=s=>{s.uniforms.uRim=RIM;s.uniforms.uMob=MOBK;s.vertexShader='uniform vec3 uRim;uniform float uMob;attribute float glo;\n'+s.vertexShader
  .replace('#include <begin_vertex>','#include <begin_vertex>\n if(glo<-.5)transformed+=normal*clamp(-(modelViewMatrix*vec4(position,1.)).z*.0034,.014,.11);')
  /* Umriss auf dem Sehstrahl etwas nach hinten schieben: Er bleibt am selben Bildpunkt, zeichnet aber keine Striche auf den eigenen Körper */
  .replace('#include <project_vertex>','#include <project_vertex>\n if(glo<-.5)gl_Position=projectionMatrix*vec4(mvPosition.xyz*(1.+.2*length(modelMatrix[0].xyz)/length(mvPosition.xyz)),1.);')
  .replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\n fogDepth*=.55;\n#endif')
  .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n if(glo<-.5)vLightFront=vec3(1.);else{float rimK=1.0-abs(dot(normalize(transformedNormal),normalize(-mvPosition.xyz)));vLightFront=mix(vec3(dot(vLightFront,vec3(.3,.59,.11))),vLightFront,.3);vLightFront=mix(vLightFront*uMob+uRim*pow(rimK,2.2),vec3(2.7),glo);}')};
/* Umgebung: weniger Farbe und je Gebiet passende Helligkeit */
const CALM={value:new T.Vector2(.6,1)},calm=m=>{const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o&&o(s);s.uniforms.uCalm=CALM;s.fragmentShader='uniform vec2 uCalm;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb=mix(vec3(dot(gl_FragColor.rgb,vec3(.3,.59,.11))),gl_FragColor.rgb,uCalm.x)*uCalm.y;\n#include <tonemapping_fragment>')};m.customProgramCacheKey=()=>o?'calm'+m.id:'calm';return m};

/* ---------- Gelände ---------- */
/* AX/AZ: halbe Breite und Länge des Gebiets. FLAT: ebene Boss-Arena */
const obs=[],PO=[];/* PO: Teiche {x,z,r,R,y}, flach genug zum Durchwaten */let HSEED=0,AX=56,AZ=56,FLAT=0;
function ht(x,z){let h=hh0(x,z);for(const p of PO){const d=Math.hypot(x-p.x,z-p.z);if(d<p.R){let k=d<p.r?1:(p.R-d)/(p.R-p.r);k=k*k*(3-2*k);h+=(p.y-.75-h)*k}}return h}
function hh0(x,z){const k=FLAT?0:Math.min(1,Math.max(0,(Math.hypot(x,z)-11)/15));if(!k)return 0;
  return k*(Math.sin(x*.105+HSEED)*Math.cos(z*.088+HSEED*.7)*1.35+Math.sin((x+z)*.047+HSEED*1.3)*.95+Math.sin(x*.21-z*.17+HSEED)*.22)}
const H=(x,z)=>ht(x,z);
const GEO=new T.PlaneGeometry(240,240,120,120);GEO.rotateX(-Math.PI/2);GEO.setAttribute('color',new T.BufferAttribute(new Float32Array(GEO.attributes.position.count*3),3));
const ground=new T.Mesh(GEO,calm(new T.MeshLambertMaterial({vertexColors:true})));ground.receiveShadow=true;scene.add(ground);
/* Himmel: Farbverlauf, Sterne und eine ferne Sonne */
const SKYU={top:{value:new T.Color()},hor:{value:new T.Color()},bot:{value:new T.Color()}};
const sky=new T.Mesh(new T.SphereGeometry(240,24,16),new T.ShaderMaterial({uniforms:SKYU,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top,hor,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.0?mix(hor,top,pow(min(1.0,h*1.6),.7)):mix(hor,bot,min(1.0,-h*5.0));gl_FragColor=vec4(c,1.0);}'}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const stars=(()=>{const n=600,a=new Float32Array(n*3);for(let i=0;i<n;i++){const u=R()*TAU,v=Math.acos(R()*.92),r=230;a[i*3]=Math.cos(u)*Math.sin(v)*r;a[i*3+1]=Math.cos(v)*r;a[i*3+2]=Math.sin(u)*Math.sin(v)*r}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.8,depthWrite:false}));p.frustumCulled=false;p.renderOrder=-9;return p})();
scene.add(stars);
const sunDisc=glow(0xffd9a0,70,.9);sunDisc.material.fog=false;sunDisc.renderOrder=-8;scene.add(sunDisc);
/* Blockwelt: alle festen Blöcke eines Gebiets in einem Modell */
/* Aussehen hängt am Lernbereich, nicht an der Aktnummer */
const LA=ai=>AREAS[ai].id;
let WB=[],WG=[],WMS=[],mobA=-1;const MOBG={};
/* Würfel aus 8 Ecken (Bit 0 = x, 1 = y, 2 = z), Flächen nach innen gedreht */
const HULL=[0,1,3,0,3,2, 4,6,7,4,7,5, 0,2,6,0,6,4, 1,5,7,1,7,3, 0,4,5,0,5,1, 2,3,7,2,7,6];
function wbox(w,h,d,c,x,y,z,glowy,rot){(glowy?WG:WB).push([w,h,d,c,x,y,z,rot])}
const BP=BOX.attributes.position.array,BN=BOX.attributes.normal.array,BI=BOX.index.array,TC=new T.Color();
const ROT=new T.Matrix4(),EUL=new T.Euler(),RV=new T.Vector3();
/* out: Umrissfarbe. Jeder größere Block bekommt eine umgestülpte, leicht größere Hülle: Man sieht nur ihre Rückseite, also einen Rand. */
function mergeBoxes(list,lit,mob,out){if(NST)return mergeForms(list,lit,mob,out);const HL=out===undefined?[]:list.filter(q=>Math.max(q[0],q[1],q[2])>.24),n0=list.length*24,nv=n0+HL.length*8,pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),col=new Float32Array(nv*3),glo=mob?new Float32Array(nv):null,idx=new Uint32Array(list.length*36+HL.length*36),us=mob?1.4:.5;
  list.forEach(([w,h,d,c,x,y,z,q],b)=>{TC.setHex(c);const j=mob?.95+R()*.1:lit?.92+R()*.16:1,rot=q&&(q.rx||q.ry||q.rz),gl=q&&q.g||0;if(rot)ROT.makeRotationFromEuler(EUL.set(q.rx||0,q.ry||0,q.rz||0));
    for(let v=0;v<24;v++){const o=(b*24+v)*3,px=BP[v*3]*w,py=BP[v*3+1]*h,pz=BP[v*3+2]*d,nx=BN[v*3],ny=BN[v*3+1],nz=BN[v*3+2];
      RV.set(px,py,pz);if(rot)RV.applyMatrix4(ROT);pos[o]=RV.x+x;pos[o+1]=RV.y+y;pos[o+2]=RV.z+z;RV.set(nx,ny,nz);if(rot)RV.applyMatrix4(ROT);nor[o]=RV.x;nor[o+1]=RV.y;nor[o+2]=RV.z;
      const u=(b*24+v)*2,ax=px+x,ay=py+y,az=pz+z;if(Math.abs(ny)>.5){uv[u]=ax*us;uv[u+1]=az*us}else if(Math.abs(nx)>.5){uv[u]=az*us;uv[u+1]=ay*us}else{uv[u]=ax*us;uv[u+1]=ay*us}
      const k=mob?gl?1:(py<0?.74:1.06)*(ny>.5?1.14:1)*j:lit?(py<0?.55:1)*(ny>.5?1.1:1)*j:1;col[o]=TC.r*k;col[o+1]=TC.g*k;col[o+2]=TC.b*k;if(mob)glo[b*24+v]=gl}
    for(let i=0;i<36;i++)idx[b*36+i]=BI[i]+b*24});
  if(HL.length){TC.setHex(out);HL.forEach(([w,h,d,c,x,y,z,q],b)=>{const rot=q&&(q.rx||q.ry||q.rz);if(rot)ROT.makeRotationFromEuler(EUL.set(q.rx||0,q.ry||0,q.rz||0));
    for(let v=0;v<8;v++){const i=n0+b*8+v,o=i*3,sx=v&1?1:-1,sy=v&2?1:-1,sz=v&4?1:-1;RV.set(sx*w/2,sy*h/2,sz*d/2);if(rot)RV.applyMatrix4(ROT);pos[o]=RV.x+x;pos[o+1]=RV.y+y;pos[o+2]=RV.z+z;
      RV.set(sx,sy,sz);if(rot)RV.applyMatrix4(ROT);nor[o]=RV.x;nor[o+1]=RV.y;nor[o+2]=RV.z;col[o]=TC.r;col[o+1]=TC.g;col[o+2]=TC.b;glo[i]=-1}
    const o=list.length*36+b*36;for(let i=0;i<36;i++)idx[o+i]=HULL[i]+n0+b*8})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setAttribute('color',new T.BufferAttribute(col,3));if(mob)g.setAttribute('glo',new T.BufferAttribute(glo,1));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();return g}
/* Neuer Stil (stil.js): dasselbe mit runden und geschliffenen Formen. NST: Das Gebiet benutzt ihn. off: erster Punkt jedes Teils, damit evClean es wegräumen kann. */
const SONNE=new V3(-.55,.72,.42);
function mergeForms(list,lit,mob,out){const F=list.map(STIL.form),H=out===undefined?[]:list.map((q,i)=>Math.max(q[0],q[1],q[2])>.24&&!(q[7]&&q[7].wo)?i:-1).filter(i=>i>=0),off=[];let nv=0,ni=0;F.forEach(f=>{off.push(nv);nv+=f.p.length/3;ni+=f.i.length});off.push(nv);for(const i of H){nv+=F[i].p.length/3;ni+=F[i].i.length}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2).fill(.03),col=new Float32Array(nv*3),glo=mob?new Float32Array(nv):null,idx=new Uint32Array(ni);let o=0,io=0;
  const leg=(q,f,um)=>{const [w,h,d,c,x,y,z,m]=q,sx=f.u?w:1,sy=f.u?h:1,sz=f.u?d:1,rot=m&&(m.rx||m.ry||m.rz),gl=m&&m.g||0,n=f.p.length/3,j=.95+R()*.1,flat=m&&(m.f==='i'||m.f==='o');TC.setHex(um?out:c);if(rot)ROT.makeRotationFromEuler(EUL.set(m.rx||0,m.ry||0,m.rz||0));let jj=1;
    for(let v=0;v<n;v++){const a=v*3,b=(o+v)*3,py=f.p[a+1]*(f.u?1:1/h),D=um?f.h:f.n;RV.set(f.p[a]*sx,f.p[a+1]*sy,f.p[a+2]*sz);if(rot)RV.applyMatrix4(ROT);pos[b]=RV.x+x;pos[b+1]=RV.y+y;pos[b+2]=RV.z+z;
      if(um)RV.set(D[a],D[a+1],D[a+2]);else RV.set(D[a]/sx,D[a+1]/sy,D[a+2]/sz).normalize();if(rot)RV.applyMatrix4(ROT);nor[b]=RV.x;nor[b+1]=RV.y;nor[b+2]=RV.z;
      if(flat&&v%3===0){jj=.95+R()*.1;/* Moos auf flachen Oberseiten */if(m.mo&&!um)TC.setHex(RV.y>.62?m.mo:c)}const k=um?1:lit===2?(m&&m.wo?1.5+.4*RV.y:.74+.34*Math.max(-.4,RV.dot(SONNE))):!lit||gl?.86+.2*RV.y+.1*RV.x:(.9+py*(mob?.3:.42))*j*jj;col[b]=TC.r*k;col[b+1]=TC.g*k;col[b+2]=TC.b*k;if(mob)glo[o+v]=um?-1:gl}
    if(um)for(let i=0;i<f.i.length;i+=3){idx[io++]=f.i[i]+o;idx[io++]=f.i[i+2]+o;idx[io++]=f.i[i+1]+o}else for(const i of f.i)idx[io++]=i+o;o+=n};
  list.forEach((q,i)=>leg(q,F[i]));for(const i of H)leg(list[i],F[i],1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));if(mob)g.setAttribute('glo',new T.BufferAttribute(glo,1));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();g.userData.off=off;return g}
/* Einzelnes Ding (Waffe, Beute, Schrein) aus Formen: ein Teil mit Licht, ein leuchtender Teil */
function formG(L,m){const g=new T.Group(),a=L.filter(q=>!(q[7]&&q[7].g)),b=L.filter(q=>q[7]&&q[7].g);if(a.length)g.add(new T.Mesh(mergeForms(a,1),m||FMAT));if(b.length)g.add(new T.Mesh(mergeForms(b,0),WGMAT));return g}
const FMAT=new T.MeshPhongMaterial({vertexColors:true,specular:0x55585f,shininess:48});
/* Ausrüstung in der Welt: etwas dunkler und wärmer, sonst überstrahlt das Tageslicht Gold und Leder */
const TEILM=FMAT.clone();TEILM.color.setRGB(.74,.6,.55);
/* Bäume und Felsen direkt vor der Kamera lösen sich auf, damit sie nie die Sicht versperren. Alles unter Hüfthöhe bleibt stehen. */
const nahWeg=m=>{const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.vertexShader='varying vec3 vNah;varying float vHoe;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvNah=mvPosition.xyz;vHoe=(modelMatrix*vec4(transformed,1.)).y-cameraPosition.y;');
  s.fragmentShader='varying vec3 vNah;varying float vHoe;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(vHoe>-.8){float nd=length(vNah);if(nd<3.4){vec2 q=mod(floor(gl_FragCoord.xy),4.);float b=mod(q.x*5.+q.y*3.+mod(q.x*q.y,2.)*2.,8.)/8.;if((nd-1.6)/1.8<b+.06)discard;}}')};m.customProgramCacheKey=()=>'nahweg';return m},
  WMAT=nahWeg(calm(new T.MeshLambertMaterial({vertexColors:true,map:PIXT}))),WGMAT=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),FARMAT=new T.MeshBasicMaterial({vertexColors:true,fog:false});
/* Gras als Instanzen */
const WIND={value:0},GRASSG=(()=>{const g=new T.BufferGeometry(),p=[],n=[];for(let i=0;i<3;i++){const a=i/3*TAU,b=(i+1)/3*TAU,m=(a+b)/2;p.push(Math.sin(a)*.6,-.5,Math.cos(a)*.6,Math.sin(b)*.6,-.5,Math.cos(b)*.6,0,.5,0);for(let k=0;k<3;k++)n.push(Math.sin(m)*.5,.85,Math.cos(m)*.5)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g})(),GRASSM=new T.MeshLambertMaterial();
GRASSM.onBeforeCompile=s=>{s.uniforms.uW=WIND;s.vertexShader='uniform float uW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n float wd=sin(uW*1.7+instanceMatrix[3].x*.45+instanceMatrix[3].z*.3)*.8+sin(uW*3.1+instanceMatrix[3].x*1.3)*.3;transformed.x+=wd*max(0.,position.y+.5)*1.6;\n#endif')};calm(GRASSM);
const GRASSN=6600,grass=new T.InstancedMesh(GRASSG,GRASSM,GRASSN);grass.frustumCulled=false;scene.add(grass);
for(let i=0;i<GRASSN;i++)grass.setColorAt(i,TC.setHex(0xffffff));
/* Weiche Schatten unter Gegnern */
const SHN=220,SHG=new T.PlaneGeometry(1,1);SHG.rotateX(-Math.PI/2);
const blobs=new T.InstancedMesh(SHG,new T.MeshBasicMaterial({map:SHADT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),SHN);blobs.frustumCulled=false;blobs.count=0;blobs.renderOrder=1;scene.add(blobs);
let W=new T.Group(),crystal,cl,emb=[],embP=null,cryGlow;
/* Trampelpfad vom Eingang zum Wächter, nur aufgemalt */
const pathX=z=>Math.sin(z*.13+HSEED)*AX*.22*Math.min(1,Math.max(0,(AZ-6-Math.abs(z))/9));
const mix=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
/* Bodentextur im neuen Stil: weiche Flecken statt Bildpunkte */
function texW(cols){const n=512,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d');g.fillStyle=cols[0];g.fillRect(0,0,n,n);
  const fleck=(x,y,r,c,a)=>{for(const ox of [-n,0,n])for(const oy of [-n,0,n]){if(x+ox<-r||x+ox>n+r||y+oy<-r||y+oy>n+r)continue;const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}};
  for(let i=0;i<46;i++)fleck(R()*n,R()*n,rand(40,120),pick(cols),.5);g.lineCap='round';for(let i=0;i<900;i++){const x=R()*n,y=R()*n,l=rand(4,11);g.globalAlpha=.22;g.strokeStyle=pick(cols.slice(1));g.lineWidth=rand(1.5,3);g.beginPath();g.moveTo(x,y);g.lineTo(x+rand(-3,3),y-l);g.stroke()}
  const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(20,20);t.anisotropy=4;return t}
/* Wasser: sanfte Wellenringe, heller Rand */
const WASM=new T.ShaderMaterial({uniforms:{uW:WIND,uT:{value:new T.Vector3()},uF:{value:new T.Vector3()},uE:{value:1}},transparent:true,depthWrite:false,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv-.5;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:'uniform float uW,uE;uniform vec3 uT,uF;varying vec2 u;varying vec3 w;void main(){float r=length(u)*2.,a=sin(w.x*1.7+uW*1.1+sin(w.z*1.3+uW*.7)*1.2)*sin(w.z*1.9-uW*.9+sin(w.x*.9)*1.1),f=smoothstep(.8,.97,a)*.5,ra=smoothstep(.93,.97,r+a*.012)*.6;vec3 c=mix(uT,uF,smoothstep(.2,.95,r))+f*uE+ra;gl_FragColor=vec4(c,.88);}'});
function buildWorld(ai,L){L=L||{};AX=L.ax||56;AZ=L.az||56;FLAT=L.flat?1:0;const zl=!!L.ax;
  const nst=STIL.an(LA(ai)),PA=nst?{...STIL.PAL[LA(ai)],...(L.kam?STIL.KAM:{})}:null,A_=PA?{...AREAS[ai],...PA}:AREAS[ai];NST=nst;LDK.value=nst?.85:0;PO.length=0;scene.remove(W);W.traverse(o=>{if(o.geometry&&o.geometry!==BOX&&o.geometry!==RBX&&o.geometry!==KRU)o.geometry.dispose()});W=new T.Group();scene.add(W);obs.length=0;emb=[];embP=null;if(mobA!==ai){mobA=ai;for(const k in MOBG){for(const q of MOBG[k].all)q.dispose();delete MOBG[k]}}WB=[];WG=[];HSEED=ai*1.73+.4+(L.seed||0)*.61;
  if(nst&&!FLAT){const s=HSEED*7%1>.5?1:-1;for(const k of [s,-s]){const r=rand(3.6,5.2),x=k*(AX-r-5),z=k*s*rand(AZ*.12,AZ*.42);let y=1e9;for(let i=0;i<24;i++)y=Math.min(y,hh0(x+Math.cos(i/24*TAU)*(r+3),z+Math.sin(i/24*TAU)*(r+3)));PO.push({x,z,r:r*.8,R:r+3,y:y+.1})}}
  // Farben: Horizont = Nebel, Himmel oben dunkler, Licht passend zum Gebiet
  const fogC=L.kam?mix(A_.fog,0x05030c,.72):mix(A_.fog,0xffffff,.12),hor=mix(fogC,A_.cry,.12),top=PA?new T.Color(PA.top):mix(A_.fog,0x0a0a24,.62),dark=!PA&&top.getHSL({}).l<.12;
  SKYU.hor.value.copy(hor);SKYU.top.value.copy(top);SKYU.bot.value.copy(mix(A_.fog,0x000000,.35));scene.fog.color.copy(hor);
  hemi.color.copy(mix(hor,0xffffff,.45));hemi.groundColor.copy(mix(A_.g[0],0x000000,.3));RIM.value.copy(mix(mix(A_.cry,0xffffff,.65),0x000000,.55));{const [sat,hell,mob]=PA?PA.calm:LOOK.CALM[LA(ai)]||LOOK.CALM[0];CALM.value.set(sat,hell);MOBK.value=mob}
  stars.material.opacity=PA?PA.stern||0:dark?.9:.35;sun.color.copy(PA?new T.Color(PA.sonne):mix(0xffc48a,A_.cry,.15));hemi.intensity=PA?PA.licht[0]:.85;sun.intensity=PA?PA.licht[1]:.95;sunDisc.material.color.setHex(PA?PA.scheibe:0xffd9a0);
  // Boden formen
  const pa=GEO.attributes.position,ca=GEO.attributes.color,gc=A_.g.map(s=>new T.Color(s));
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),y=ht(x,z);pa.setY(i,y);const n=Math.sin(x*.37+z*.21)*Math.cos(z*.31-x*.13);
    const n2=Math.sin(x*.9+z*1.7+HSEED)*Math.sin(x*1.3-z*.7),k=PA?.93+n*.09+n2*.03+y*.03:.86+n*.13+n2*.05+y*.045,pw=zl&&!FLAT?Math.max(0,1-Math.abs(x-pathX(z))/2.6)*(Math.abs(z)<AZ?1:0)*.38:0;if(PA){const q=Math.min(1,pw*3.4),[a,b,c]=PA.weg;let u=0;for(const p of PO)u=Math.max(u,1-Math.max(0,Math.hypot(x-p.x,z-p.z)-p.r)/(p.R-p.r+.6));const g=Math.max(q,Math.min(1,u*1.5));ca.setXYZ(i,k*(1+(a-1)*g),k*(1+(b-1)*g),k*(1+(c-1)*g*.6))}else ca.setXYZ(i,k*(1+pw*1.15),k*(1+pw),k*(.97+n*.03+pw*.7))}
  pa.needsUpdate=ca.needsUpdate=true;GEO.computeVertexNormals();
  const old=ground.material.map;ground.material.map=PA?texW(A_.g):tex(A_.g);ground.material.needsUpdate=true;if(old)old.dispose();
  // Bäume und Felsen
  const nt=Math.round(110*AX*AZ/3136*(zl?1.4:1));
  for(let i=0;i<nt;i++){const x=rand(-AX,AX),z=rand(-AZ,AZ);if(FLAT?Math.max(Math.abs(x),Math.abs(z))<AX-3:Math.hypot(x,z)<(zl?5:10)||zl&&(Math.hypot(x,z-AZ+5)<6||Math.hypot(x,z+AZ-9)<8)||PO.some(p=>Math.hypot(x-p.x,z-p.z)<p.R))continue;const y0=ht(x,z);
    const w0=[WB.length,WG.length];/* w: Blöcke dieses Hindernisses, damit evClean es auch sichtbar wegräumen kann */if(R()<.6){nst?STIL.baum(wbox,x,y0,z,A_,R):LOOK.tree(LA(ai),wbox,x,y0,z,A_,R);obs.push({x,z,r:.7,w:[w0[0],WB.length,w0[1],WG.length]})}
    else{const s=rand(1,2.6);nst?STIL.fels(wbox,x,y0,z,s,A_,R):LOOK.rock(LA(ai),wbox,x,y0,z,s,A_,R);obs.push({x,z,r:s*.62,w:[w0[0],WB.length,w0[1],WG.length]})}}
  // Kleinkram am Boden, stößt nirgends an
  for(let i=0,n=Math.round((zl?150:210)*(FLAT?.7:1));i<n;i++){const x=rand(-AX,AX),z=rand(-AZ,AZ);if(Math.hypot(x,z)<3||zl&&!FLAT&&Math.abs(x-pathX(z))<1.6||FLAT&&Math.hypot(x,z)<AX*.6||PO.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+1.5))continue;nst?STIL.klein(wbox,x,ht(x,z),z,A_,R):LOOK.deco(LA(ai),wbox,x,ht(x,z),z,A_,R)}
  if(!zl||FLAT)for(let i=0;i<8;i++){const a=i/8*TAU,pr=FLAT?AX-1.5:7,x=Math.cos(a)*pr,z=Math.sin(a)*pr,h=i%3?rand(1.2,2.6):4,e=nst?{f:'e'}:undefined;wbox(1,h,1,0x8a8278,x,h/2,z,0,e);if(h>3){wbox(1.4,.4,1.4,0x9a9286,x,h,z,0,e);nst?wbox(.5,.9,.5,A_.cry,x,h+.7,z,1,{f:'o'}):wbox(.3,.3,.3,A_.cry,x,h+.4,z,1)}obs.push({x,z,r:.75})}
  /* Geheime Kammer: Säulenring mit leuchtenden Bits, davor ein Lichtkreis am Boden */
  if(L.kam)for(let i=0;i<16;i++){const a=(i+.5)/16*TAU,x=Math.cos(a)*(AX-5),z=Math.sin(a)*(AZ-5),q={ry:-a};wbox(1.5,.6,1.5,0x3a3448,x,.3,z,0,q);wbox(1,7,1,0x2a2536,x,3.5,z,0,q);wbox(1.5,.5,1.5,0x3a3448,x,7.1,z,0,q);for(let k=0;k<4;k++)wbox(1.08,k%2^i%2?.5:.14,.42,A_.cry,x,1.6+k*1.3,z,1,q);obs.push({x,z,r:.85})}
  if(!FLAT){const e=nst?{f:'e'}:undefined;wbox(2.2,.4,2.2,pick(A_.rock),0,.2,0,0,e);wbox(3,.2,3,0x575360,0,.05,0,0,e);obs.push({x:0,z:0,r:1.2})}
  // Rand aus Felsen, dahinter ferne Berge
  const rim=[];for(let a=-AX-2;a<=AX+2;a+=2)rim.push([a,-AZ-2],[a,AZ+2]);for(let a=-AZ;a<=AZ;a+=2)rim.push([-AX-2,a],[AX+2,a]);
  for(const [x,z] of rim){if(nst){STIL.rand(wbox,x,ht(x,z),z,A_,R);continue}const h=rand(2.5,6),y0=ht(x,z);wbox(2,h,2,pick(A_.rock),x,y0+h/2-.5,z);if(R()<.3)wbox(1.4,1,1.4,pick(A_.leaf),x,y0+h,z)}
  const far=[];if(nst)STIL.ferne(far,A_,hor,mix,R);for(let i=0;i<(nst?0:90);i++){const a=i/90*TAU+rand(-.02,.02),d=rand(95,135),h=rand(12,42),w=rand(10,22);far.push([w,h,w,mix(pick(A_.rock),hor,.55+d/400).getHex(),Math.cos(a)*d,h/2-2,Math.sin(a)*d]);
    if(R()<.5)far.push([w*.5,h*.4,w*.5,mix(pick(A_.leaf),hor,.6).getHex(),Math.cos(a)*d,h+h*.15-2,Math.sin(a)*d])}
  // Blockwolken, im selben Modell wie die fernen Berge
  for(let i=0;i<(nst?0:16);i++){const a=rand(0,TAU),d=rand(110,190),x=Math.cos(a)*d,z=Math.sin(a)*d,y=rand(48,88),w=rand(16,34),cc=mix(hor,0xffffff,dark?.05:.16).getHex(),cu=mix(hor,0xffffff,dark?.12:.3).getHex(),q={ry:-a};
    far.push([w*.4,3,w,cc,x,y,z,q],[w*.28,3.4,w*.6,cu,x,y+2.4,z,q],[w*.34,2.4,w*.5,cc,x+rand(-6,6),y-.8,z+rand(-12,12),q])}
  const fm=new T.Mesh(mergeBoxes(far,nst?2:false),FARMAT);W.add(fm);
  const wm=new T.Mesh(mergeBoxes(WB,true),WMAT);wm.castShadow=wm.receiveShadow=true;W.add(wm);
  WMS=[wm,WG.length?new T.Mesh(mergeBoxes(WG,false),WGMAT):null];if(WMS[1])W.add(WMS[1]);
  if(PO.length){const t=PA.teich,U=WASM.uniforms;U.uT.value.fromArray(t[0]);U.uF.value.fromArray(t[1]);U.uE.value=PA.eis?.25:1}
  for(const p of PO){const gw=new T.CircleGeometry(1,56),ga=gw.attributes.position;for(let i=1;i<ga.count;i++){const a=Math.atan2(ga.getY(i),ga.getX(i));let q=p.r*.7;while(q<p.R&&ht(p.x+Math.cos(a)*q,p.z-Math.sin(a)*q)<p.y-.22)q+=.1;ga.setXY(i,Math.cos(a)*(q+.12),Math.sin(a)*(q+.12))}const m=new T.Mesh(gw,WASM);m.rotation.x=-Math.PI/2;m.position.set(p.x,p.y-.24,p.z);m.renderOrder=1;W.add(m);const L=[];for(let i=0;i<9;i++){const a=R()*TAU,d=rand(.3,.95)*p.r,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,s=rand(.5,.95);L.push([s,PA.eis?.12:.05,s,i%2?PA.teich[2]:STIL.mx(PA.teich[2],0xffffff,.18),x,p.y-.2,z,{f:PA.eis?'e':'z'}]);if(i%3===0&&!PA.eis)L.push([.3,.2,.3,PA.teich[3],x,p.y-.08,z,{f:'e',t:1.7}])}for(let i=0;i<16;i++){const a=R()*TAU,d=p.r+rand(.2,1.1),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,h=rand(.9,1.6);L.push([.06,h,.06,PA.teich[4],x,p.y-.3+h/2,z,{f:'e',rz:rand(-.12,.12)}]);if(i%2)L.push([.13,.36,.13,0x7a4a2a,x,p.y-.3+h,z,{f:'z'}])}W.add(new T.Mesh(mergeForms(L,1),WMAT))}
  // Gras
  const gr=LOOK.GR[LA(ai)]||LOOK.GR[0],gcol=gc.slice(0,nst?4:2).map(c=>c.clone().multiplyScalar(nst?1.12:1.5)),fl=gr[2],D=new T.Object3D();let gi=0;
  while(gi<GRASSN){const x=rand(-AX,AX),z=rand(-AZ,AZ),onP=zl&&!FLAT&&Math.abs(x-pathX(z))<1.1&&R()<.85;if(onP||PO.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.8))continue;const y0=ht(x,z),f=R()<gr[1],col=pick(gcol),big=Math.sin(x*.4+HSEED)*Math.cos(z*.35)>.25?1.45:1;
    if(f){D.position.set(x,y0+.24,z);D.rotation.set(Math.PI,R()*3,0);D.scale.set(.13,.16,.13);D.updateMatrix();grass.setMatrixAt(gi,D.matrix);grass.setColorAt(gi++,TC.setHex(pick(fl)));continue}
    for(let k=0;k<3&&gi<GRASSN;k++){const h=rand(.18,.42)*gr[0]*big;D.position.set(x+rand(-.16,.16),y0+h/2-.02,z+rand(-.16,.16));D.rotation.set(rand(-.3,.3),R()*3,rand(-.3,.3));D.scale.set(nst?.075:.05,h,nst?.075:.05);D.updateMatrix();
      grass.setMatrixAt(gi,D.matrix);grass.setColorAt(gi++,TC.copy(col).multiplyScalar(rand(.8,1.25)))}}
  grass.instanceMatrix.needsUpdate=true;grass.instanceColor.needsUpdate=true;grass.visible=gfxHi();
  // Kristall in der Mitte
  if(FLAT)crystal=null;else{crystal=nst?new T.Mesh(mergeForms([[1,2,1,A_.cry,0,0,0,{f:'o'}]],0),WGMAT):box(.7,1.4,.7,A_.cry,0,1.1,0,W,1);if(nst)W.add(crystal);cryGlow=glow(A_.cry,5,.55);cryGlow.position.set(0,1.2,0);W.add(cryGlow);
  cl=new T.PointLight(A_.cry,1.4,18);cl.position.set(0,2,0);W.add(cl)}
  {const n=zl?60:100,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=rand(-AX,AX);a[i*3+1]=rand(.5,9);a[i*3+2]=rand(-AZ,AZ);emb.push({s:rand(.2,.6),o:R()*TAU})}
    const eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(a,3));embP=new T.Points(eg,new T.PointsMaterial({map:GLOWT,color:A_.cry,size:.5,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,opacity:.9}));embP.frustumCulled=false;W.add(embP)}
  renderer.shadowMap.needsUpdate=true;
}
function applyGfx(){const hi=gfxHi();renderer.shadowMap.enabled=hi;grass.visible=hi;PR=prTop();renderer.setPixelRatio(PR);if(typeof resize==='function')resize();
  scene.fog.near=hi?14:10;scene.fog.far=hi?72:56;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});renderer.shadowMap.needsUpdate=true}

/* ---------- Partikel: zwei Instanz-Pools (Leuchtfunken + Brocken) ---------- */
function makePool(n,material,geo){const m=new T.InstancedMesh(STIL.AUS?BOX:geo,material,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,TC.setHex(0xffffff));m.count=0;scene.add(m);return {m,a:[],n}}
const SPK=makePool(900,leucht(new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false})),new T.OctahedronGeometry(.62));
const DEB=makePool(400,new T.MeshLambertMaterial(),new T.IcosahedronGeometry(.62,0));
const pmax=()=>gfxHi()?1:.5;
function spark(p,col,n,spd,o={}){const P_=SPK,cap=P_.n*pmax();for(let i=0;i<n&&P_.a.length<cap;i++){const a=R()*TAU,u=o.flat?0:rand(-.3,1),l=rand(.3,1)*spd;
  P_.a.push({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*l*(o.flat?1:.8),vy:(o.up!==undefined?o.up*rand(.6,1.2):u*l),vz:Math.sin(a)*l*(o.flat?1:.8),life:o.life?o.life*rand(.7,1.2):rand(.25,.6),max:0,s:(o.size||.12)*rand(.6,1.3),g:o.grav!==undefined?o.grav:6,c:col})}}
function debris(p,col,n,spd,big=1){const P_=DEB,cap=P_.n*pmax();for(let i=0;i<n&&P_.a.length<cap;i++){const a=R()*TAU,l=rand(.3,1)*spd;
  P_.a.push({x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*l,vy:rand(.6,1.4)*spd,vz:Math.sin(a)*l,life:rand(.7,1.3),max:0,s:rand(.1,.22)*big,g:22,c:col,bounce:1})}}
function burst(p,col,n,spd){spark(p,col,Math.ceil(n*.7),spd*1.2,{grav:8,size:.13});debris(p,col,Math.floor(n*.4),spd)}
function updPool(P_,dt){const arr=P_.a,ma=P_.m.instanceMatrix.array;let j=0;
  for(let i=0;i<arr.length;i++){const q=arr[i];if(!q.max)q.max=q.life;q.life-=dt;if(q.life<=0)continue;
    q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.bounce){const gy=ht(q.x,q.z)+q.s*.5;if(q.y<gy){q.y=gy;q.vy*=-.35;q.vx*=.6;q.vz*=.6}}else{q.vx*=1-dt*2;q.vz*=1-dt*2}
    const s=q.s*(q.bounce?Math.min(1,q.life*3):Math.min(1,q.life/q.max*1.6)),o=j*16;
    const sp=P_===SPK?Math.hypot(q.vx,q.vy,q.vz):0;
    if(sp>1.5){const l=s*Math.min(5,1+sp*.22),th=s*.7,fx_=q.vx/sp,fy=q.vy/sp,fz=q.vz/sp,h=Math.hypot(fx_,fz)||1e-3,rx=fz/h,rz=-fx_/h;
      ma[o]=rx*th;ma[o+1]=0;ma[o+2]=rz*th;ma[o+3]=0;ma[o+4]=fy*rz*th;ma[o+5]=(fz*rx-fx_*rz)*th;ma[o+6]=-fy*rx*th;ma[o+7]=0;ma[o+8]=fx_*l;ma[o+9]=fy*l;ma[o+10]=fz*l;ma[o+11]=0;ma[o+12]=q.x;ma[o+13]=q.y;ma[o+14]=q.z;ma[o+15]=1}
    else{ma[o]=s;ma[o+1]=0;ma[o+2]=0;ma[o+3]=0;ma[o+4]=0;ma[o+5]=s;ma[o+6]=0;ma[o+7]=0;ma[o+8]=0;ma[o+9]=0;ma[o+10]=s;ma[o+11]=0;ma[o+12]=q.x;ma[o+13]=q.y;ma[o+14]=q.z;ma[o+15]=1}
    if(q.ci!==j){P_.m.setColorAt(j,TC.setHex(q.c));q.ci=j;P_.cd=1}arr[j++]=q}
  arr.length=j;P_.m.count=j;P_.m.instanceMatrix.needsUpdate=true;if(P_.cd){P_.m.instanceColor.needsUpdate=true;P_.cd=0}}
/* Kurzes Aufleuchten: drei feste Lichter, die wandern (keine neuen Lichter → kein Ruckeln) */
const FLASH=[0,1,2].map(()=>{const l=new T.PointLight(0xffffff,0,14,2);scene.add(l);return {l,t:0,max:1,i:0}});
function flash(p,col,i=2.5,life=.25,dist=14){const f=FLASH.reduce((a,b)=>a.t<b.t?a:b);f.l.position.set(p.x,p.y+.5,p.z);f.l.color.setHex(col);f.l.distance=dist;f.i=i;f.t=f.max=life}
function puff(p,col,size,life=.3,op=1){const s=glow(col,size*.4,op);s.position.copy(p);addFx(s,life,(o,k)=>{o.scale.setScalar(size*(1.15-k*.75));o.material.opacity=op*k},'mat')}
let shake=0,hstop=0;
const addShake=a=>{padBuzz(a);shake=Math.min(.6,shake+a*(M.shake===false?0:1))};

/* ---------- Stab in der Hand, Skill-Effekte am Spieler ---------- */
/* Waffe in der Hand: Modell je Waffenart, Animationen für Angriff, Zaubern, Spannen und Blocken */
const vm=new T.Group();cam.add(vm);
let vmW=null,vmO=null,vmKey='',vmArt='',gem=null,gemGlow=null,kick=0,vmArrow=null,vmString=null,vmBolt=null,vmHand=null,vmBlock=0;
const VMA={t:9,d:.25,k:''};
function vmGroup(par,pos,rot){const g=new T.Group();g.position.set(...pos);g.rotation.set(...rot);g.userData.p=pos;g.userData.r=rot;par.add(g);return g}
function magicTip(g,y,s,col,lc){gem=box(s,s,s,col,0,y,0,g,1);gem.add(new T.PointLight(lc,.7,7));gemGlow=glow(col,s*4.4,.8);gemGlow.userData.s0=s*4.4;gem.add(gemGlow)}
/* Bogen: Griff und Wurfarme sind mit der Sehne nach -z gebaut, die Gruppe dreht sie zum Spieler hin. Die Sehne besteht aus zwei Hälften von den Enden zum Pfeilende. */
const BOH=[[.19,-.2,-.84],[.09,.15,-.46]];
function bogenG(){const g=new T.Group();g.rotation.y=Math.PI;vmW.add(g);return g}
function sehneG(g){vmString=new T.Group();g.add(vmString);for(const s of [1,-1])box(.005,1,.005,0xf4eedd,0,0,0,vmString,1).userData.s=s;sehneZ(0)}
/* Pfeil: beginnt genau an der Sehne, Spitze nach vorn. Dazu zwei Hände: eine am Griff, eine an der Sehne. */
/* Armbrust: die Sehne hängt an den Enden des Bügels und wird in der Mitte zurückgezogen */
function sehneAG(){vmString=new T.Group();vmW.add(vmString);for(const s of [1,-1])box(1,.006,.006,0xf4eedd,0,0,0,vmString,1).userData.s=s;sehneA(0)}
function sehneA(p){for(const m of vmString.children){const s=m.userData.s;m.scale.x=Math.hypot(.355,p);m.position.set(.1775*s,.05,-.2+p/2);m.rotation.y=Math.atan2(p,.355)*s}}
/* Hand am Griff, Ärmel läuft zum unteren Bildrand */
function faust(x,y,z,l){const F=0x234a68,H=0xc07a50,g=new T.Group();g.position.set(x,y,z);vmW.add(g);box(.1,.11,.1,H,0,0,0,g);for(let i=0;i<3;i++)box(.11,.03,.06,H,0,.036-i*.034,-.035,g);
  const a=new T.Group();a.quaternion.copy(vmW.quaternion).invert();g.add(a);const d=new T.Group();d.rotation.set(l?.85:.7,l?-.25:.3,0);a.add(d);box(.1,.1,.42,F,0,0,.25,d);box(.11,.11,.05,0x18344c,0,0,.07,d)}
function pfeilG(g){const F=0x234a68,H=0xc07a50;vmArrow=new T.Group();vmArrow.position.set(0,.03,-.2);g.add(vmArrow);box(.014,.014,.7,0xb08a5a,0,0,.35,vmArrow);box(.034,.034,.05,0xd3dae4,0,0,.7,vmArrow);box(.018,.018,.05,0xd3dae4,0,0,.74,vmArrow);
  for(let i=0;i<3;i++){const h=new T.Group();h.rotation.z=i*2.094;vmArrow.add(h);box(.004,.024,.09,i?0xf0a63a:0xd8483a,0,.017,.085,h)}plainTip(vmArrow,0,0,.76);
  const l=new T.Group();g.add(l);box(.085,.1,.1,H,0,-.045,.005,l);for(let i=0;i<3;i++)box(.095,.028,.06,H,0,-.012-i*.031,-.035,l);box(.09,.1,.3,F,.03,-.17,-.13,l).rotation.x=-.75;
  vmHand=new T.Group();vmHand.position.set(0,.03,-.2);g.add(vmHand);box(.07,.075,.07,H,-.012,-.012,-.04,vmHand);box(.03,.022,.05,H,.018,.012,.005,vmHand);box(.03,.022,.05,H,.018,-.018,.005,vmHand);box(.09,.09,.3,F,-.06,-.07,-.19,vmHand).rotation.set(-.35,.35,0)}
function sehneZ(p){for(const m of vmString.children){const l=Math.hypot(.51,p);m.scale.y=l;m.position.set(0,.255*m.userData.s+.015,-.2-p/2);m.rotation.x=Math.atan2(p,.51)*m.userData.s}}
function plainTip(g,x,y,z){gem=new T.Object3D();gem.position.set(x,y,z);g.add(gem);gemGlow=null}
function buildVM(){const wt=C&&C.gear&&C.gear.weapon?C.gear.weapon.wt:C&&hasT('hand')?'hand':'stab',ot=C&&C.gear&&C.gear.off?C.gear.off.wt:'',key=wt+'|'+ot,art=STIL.AUS?'':[C&&C.gear&&C.gear.weapon,C&&C.gear&&C.gear.off].map(x=>x?teilForm(x)+'.'+x.rar:'').join();if(key===vmKey&&art===vmArt)return;vmKey=key;vmArt=art;
  if(vmW)vm.remove(vmW);if(vmO)vm.remove(vmO);vmO=null;vmArrow=vmString=vmBolt=null;
  if(!STIL.AUS)return buildVMn(wt,ot);
  if(wt==='hand'){vmW=vmGroup(vm,[.4,-.4,-.68],[-.5,0,-.1]);box(.13,.3,.13,0x4a3a6a,0,-.16,0,vmW);box(.12,.13,.12,0xd8a888,0,.05,0,vmW);magicTip(vmW,.24,.1,0xc58bff,0xb07bff)}
  else if(wt==='stab'){vmW=vmGroup(vm,[.42,-.44,-.75],[-.45,0,-.15]);box(.07,1,.07,0x6b4a2a,0,0,0,vmW);box(.2,.06,.2,0xd8b04a,0,.45,0,vmW);magicTip(vmW,.56,.16,0xc58bff,0xb07bff)}
  else if(wt==='zauberstab'){vmW=vmGroup(vm,[.36,-.36,-.62],[-.7,0,-.2]);box(.045,.5,.045,0x3a2a1e,0,0,0,vmW);box(.07,.08,.07,0xd8b04a,0,-.2,0,vmW);box(.06,.06,.06,0x7ad8ff,0,.24,0,vmW,1);magicTip(vmW,.3,.09,0x9fe8ff,0x7ad8ff)}
  else if(wt==='schwert'){vmW=vmGroup(vm,[.4,-.46,-.62],[-.35,.2,-.45]);box(.06,.2,.06,0x5a3a22,0,-.1,0,vmW);box(.26,.05,.08,0xd8b04a,0,.02,0,vmW);box(.08,.72,.025,0xdfe4ee,0,.4,0,vmW);box(.03,.72,.03,0xf5f7ff,0,.4,.005,vmW,1);box(.05,.06,.025,0xdfe4ee,0,.79,0,vmW);plainTip(vmW,0,.75,0)}
  else if(wt==='zweihand'){vmW=vmGroup(vm,[.32,-.55,-.7],[-.25,.35,-.75]);box(.07,.38,.07,0x4a2e1c,0,-.12,0,vmW);box(.4,.07,.1,0x8a8278,0,.1,0,vmW);box(.13,1.05,.035,0xc9ced8,0,.66,0,vmW);box(.04,1.05,.04,0xeef1f8,0,.66,.005,vmW,1);plainTip(vmW,0,1.15,0)}
  else if(wt==='bogen'){vmW=vmGroup(vm,...BOH);const bo=bogenG();box(.06,.22,.07,0x4a2e1c,0,0,0,bo);
    for(const s of [1,-1]){const l=box(.045,.42,.05,0x8a5a32,0,.3*s,-.06,bo);l.rotation.x=.28*s;const tp=box(.04,.12,.04,0x6b4a2a,0,.52*s,-.16,bo);tp.rotation.x=.6*s}
    sehneG(bo);pfeilG(bo)}
  else if(wt==='armbrust'){vmW=vmGroup(vm,[.24,-.3,-.62],[-.02,.2,.05]);box(.09,.08,.62,0x5a3a22,0,0,0,vmW);box(.07,.12,.14,0x4a2e1c,0,-.08,.22,vmW);box(.66,.045,.05,0x6b6670,0,.02,-.28,vmW);
    sehneAG();vmBolt=box(.02,.02,.4,0xe0c890,0,.07,-.2,vmW);plainTip(vmW,0,.07,-.35)}
  if(ot==='schild'){vmO=vmGroup(vm,[-.64,-.6,-.74],[0,.55,.1]);box(.4,.5,.06,0x6b4a2a,0,0,0,vmO);box(.5,.06,.07,0x8a8278,0,.27,0,vmO);box(.5,.06,.07,0x8a8278,0,-.27,0,vmO);box(.13,.13,.05,0xd8b04a,0,0,.04,vmO,1)}
  else if(ot==='koecher'){vmO=vmGroup(vm,[-.62,-.62,-.5],[.3,0,.35]);box(.14,.42,.14,0x5a3a22,0,0,0,vmO);for(const x of [-.03,.03])box(.012,.14,.012,0x9a7a52,x,.27,0,vmO),box(.04,.05,.01,0x9dff8a,x,.36,0,vmO,1)}}
/* Waffen im neuen Stil: gleiche Haltung und gleiche Bewegung wie bisher */
function buildVMn(wt,ot){const gw=C&&C.gear&&C.gear.weapon,go=C&&C.gear&&C.gear.off,W_=(k,it)=>RUEST.modell(k,it?teilForm(it):0,it?it.rar:0),P_={hand:[[.4,-.4,-.68],[-.5,0,-.1]],stab:[[.42,-.44,-.75],[-.45,0,-.15]],zauberstab:[[.36,-.36,-.62],[-.7,0,-.2]],schwert:[[.4,-.46,-.62],[-.35,.2,-.45]],zweihand:[[.32,-.55,-.7],[-.25,.35,-.75]],bogen:BOH,armbrust:[[.24,-.3,-.62],[-.02,.2,.05]]}[wt];
  vmW=vmGroup(vm,...P_);const add=(L,par=vmW)=>{const g=formG(L,TEILM);par.add(g);return g},kr=(y,s,c,lc)=>{gem=new T.Mesh(mergeForms([[s,s*1.5,s,c,0,0,0,{f:'o'}]],0),WGMAT);gem.position.y=y;gem.add(new T.PointLight(lc,.7,7));gemGlow=glow(c,s*4.4,.7);gemGlow.userData.s0=s*4.4;gem.add(gemGlow);vmW.add(gem)};const bo=wt==='bogen'?bogenG():vmW;if(wt==='schwert')faust(0,-.1,0);else if(wt==='zweihand'){faust(0,-.03,0);faust(0,-.22,0,1)}else if(wt==='zauberstab')faust(0,-.13,0);else if(wt==='stab')faust(0,-.02,0);else if(wt==='armbrust')faust(0,-.12,.2);add(W_(wt,gw&&gw.wt===wt?gw:null),bo);
  if(wt==='hand')kr(.26,.1,0xc58bff,0xb07bff);else if(wt==='stab')kr(.58,.16,0xc58bff,0xb07bff);else if(wt==='zauberstab')kr(.3,.1,0x9fe8ff,0x7ad8ff);else if(wt==='schwert')plainTip(vmW,0,.85,0);else if(wt==='zweihand')plainTip(vmW,0,1.3,0);
  else if(wt==='bogen'){sehneG(bo);pfeilG(bo)}
  else if(wt==='armbrust'){sehneAG();vmBolt=add([[.025,.4,.025,0xe0c890,0,0,0,{f:'z',rx:1.57}],[.06,.12,.04,0xdfe8f2,0,0,-.22,{f:'o',rx:1.57}]]);vmBolt.position.set(0,.07,-.2);plainTip(vmW,0,.07,-.35)}
  if(ot==='schild'){vmO=vmGroup(vm,[-.62,-.58,-.82],[0,.55,.1]);add(W_('schild',go),vmO).scale.setScalar(.86)}else if(ot==='koecher'){vmO=vmGroup(vm,[-.62,-.62,-.5],[.3,0,.35]);add(W_('koecher',go),vmO)}}
function vmAnim(k,d){VMA.t=0;VMA.k=k;VMA.d=d}
const ease=s=>s<0?0:s>1?1:s*s*(3-2*s);
function updVM(dt){if(!vmW)return;VMA.t+=dt;kick=Math.max(0,kick-dt*6);vmBlock=Math.max(0,vmBlock-dt);
  const wt=vmKey.split('|')[0],u=vmW.userData,s=VMA.t/VMA.d,sw=s<1?Math.sin(s*Math.PI):0,bobY=Math.sin(P.bob*.5)*.02,bobX=Math.cos(P.bob*.25)*.012;
  vmW.position.set(u.p[0]+bobX,u.p[1]+bobY,u.p[2]);vmW.rotation.set(...u.r);
  const atk=VMA.k==='atk',cast=VMA.k==='cast';
  if(cast&&s<1){vmW.rotation.x-=sw*.55;vmW.position.z-=sw*.1}
  else if(wt==='schwert'&&atk&&s<1.6){const a=ease(s),back=s>1?ease((s-1)/.6):0;vmW.rotation.y=u.r[1]+(.9-2.2*a)*(1-back);vmW.rotation.x=u.r[0]-sw*.5;vmW.position.x=u.p[0]-.28*a*(1-back);vmW.rotation.z=u.r[2]+.5*a*(1-back)}
  else if(wt==='zweihand'&&atk&&s<1.5){const up=s<.35?ease(s/.35):1,down=s<.35?0:ease((s-.35)/.4),back=s>.75?ease((s-.75)/.75):0;vmW.rotation.x=u.r[0]+(-1.1*up+2.1*down)*(1-back);vmW.position.y=u.p[1]+(.15*up-.2*down)*(1-back)}
  else if((wt==='stab'||wt==='zauberstab')&&atk&&s<1){vmW.position.z=u.p[2]-sw*.16;vmW.rotation.x=u.r[0]-sw*(wt==='stab'?.25:.6)}
  else if(wt==='armbrust'&&atk&&s<1){vmW.position.z=u.p[2]+sw*.14;vmW.rotation.x=u.r[0]+sw*.25}
  else if(wt==='bogen'&&atk&&s<1){vmW.position.z=u.p[2]+sw*.05}
  {const k=ATK.lad>0?ladK():0,q=ease(k),z=k>=1?Math.sin(tA*38)*.006:0;if(k&&wt==='zweihand'){vmW.rotation.x-=1.05*q;vmW.position.y+=.13*q+z}else if(k&&wt==='stab'){vmW.position.z+=.1*q;vmW.rotation.x-=.22*q;vmW.position.x+=z;if(R()<k*.8)spark(muzzle(),pick([0xff8a2a,0xffc04a]),1,.8+k,{grav:-1.5,life:.25,size:.06+.1*k})}else if(k&&wt==='bogen')vmW.position.x+=z*.6}
  if(wt==='bogen'||wt==='armbrust'){const rt=RT.auto[0],dr=!rt?1:wt==='bogen'?ladK():clamp(1-rt.t/cd0(rt),0,1),rel=atk&&VMA.t<.14;
    if(wt==='bogen'){const pull=rel?0:ease(dr)*.2;sehneZ(pull);vmArrow.visible=!rel;vmArrow.position.z=vmHand.position.z=-.2-pull}
    else{vmBolt.visible=!rel&&dr>.8;sehneA(rel?-.02:Math.min(1,ease(dr)*1.15)*.2)}}
  if(gem&&gemGlow)gem.rotation.y+=dt*3;
  if(vmO){const o=vmO.userData,b=ease(Math.min(1,vmBlock*4));vmO.position.set(o.p[0]+bobX+(vmKey.endsWith('schild')?.22*b:0),o.p[1]+bobY+(vmKey.endsWith('schild')?.2*b:0),o.p[2]);vmO.rotation.set(o.r[0],o.r[1]-.3*b,o.r[2])}}
const whirlM=new T.Group();whirlM.visible=false;scene.add(whirlM);
const auraM=new T.Mesh(new T.RingGeometry(.9,1,56),ADD(0xff6a2a,.7));auraM.rotation.x=-Math.PI/2;auraM.visible=false;auraM.renderOrder=2;auraM.material.depthTest=false;scene.add(auraM);
const auraD=new T.Mesh(new T.CircleGeometry(1,40),ADD(0xff4a1a,.12));auraD.rotation.x=-Math.PI/2;auraM.add(auraD);

/* ---------- Sound ---------- */
let AC=null;const last={};
/* Bausteine für Boss-Töne: Ton gleitet von f0 nach f1, Rauschen durch einen wandernden Filter. t = Sekunden ab jetzt */
/* Gemeinsamer Ausgang mit Begrenzer: Viele Einschläge auf einmal werden nicht zu laut */
let SOUT=null;const sndOut=()=>{if(!SOUT||SOUT.context!==AC){SOUT=AC.createDynamicsCompressor();SOUT.threshold.value=-14;SOUT.ratio.value=12;SOUT.attack.value=.002;SOUT.release.value=.15;SOUT.connect(AC.destination)}return SOUT};
const sndOn=()=>AC&&M.snd!==false;
/* Musik (musik.js): im Lager ruhig, im Kampf mit Bass und Trommel, beim Boss schneller. Bei Fragen, in Fenstern und beim Vorlesen leiser */
const musAn=()=>M.mus!==false&&M.snd!==false;let musK=0;
MUS.api=()=>{if(!AC||!C||!musAn()||document.hidden||!['play','char','atlas','dead'].includes(state)&&!paused())return null;const lager=['char','atlas','dead'].includes(state)||!run;
  if(!lager&&state==='play'){const boss=phase==='boss'&&enemies.some(e=>e.boss&&!e.dead);if(boss)musK=3;else{let n=0;for(const e of enemies)if(!e.dead&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<11)n++;if(n>2)musK=2,musT=tA+3;else if(tA>musT||musK===3)musK=1}}
  return {ac:AC,welt:lager?0:LA(A),stufe:lager?0:musK||1,leise:SPR.laut?.25:state==='pick'||state==='code'?.45:state==='play'||lager?1:.6}};let musT=0;
function tone(ty,f0,f1,t,d,v){if(!sndOn())return;const n=AC.currentTime+Math.max(0,t),o=AC.createOscillator(),q=AC.createGain();o.connect(q);q.connect(sndOut());o.type=ty;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+d);
  q.gain.setValueAtTime(.0001,n);q.gain.exponentialRampToValueAtTime(v,n+Math.min(.03,d*.3));q.gain.setValueAtTime(v,n+d*.6);q.gain.exponentialRampToValueAtTime(.0001,n+d);o.start(n);o.stop(n+d+.02)}
let NOISE=null;function hiss(f0,f1,t,d,v,Q=1.2){if(!sndOn())return;if(!NOISE){NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NOISE.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const n=AC.currentTime+Math.max(0,t),s=AC.createBufferSource(),b=AC.createBiquadFilter(),q=AC.createGain();s.buffer=NOISE;s.loop=true;b.type='bandpass';b.Q.value=Q;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+d);s.connect(b);b.connect(q);q.connect(sndOut());
  q.gain.setValueAtTime(.0001,n);q.gain.exponentialRampToValueAtTime(v,n+Math.min(.05,d*.4));q.gain.setValueAtTime(v,n+d*.7);q.gain.exponentialRampToValueAtTime(.0001,n+d);s.start(n);s.stop(n+d+.02)}
function sfx(t){if(!sndOn())return;const n=AC.currentTime;if(last[t]&&n-last[t]<.04)return;last[t]=n;
  const S={shot:['square',740,300,.05,.025],hit:['triangle',220,90,.07,.04],kill:['square',300,60,.12,.05],nova:['sine',900,120,.45,.12],fire:['sawtooth',180,60,.35,.08],
    zap:['sawtooth',1400,300,.2,.05],hurt:['square',140,60,.2,.1],lvl:['triangle',440,880,.4,.1],pick:['sine',1200,1600,.05,.03],dash:['triangle',300,900,.15,.06],
    heal:['sine',500,1000,.3,.08],gold:['square',1600,2400,.08,.03],wrong:['sawtooth',200,80,.5,.08],item:['triangle',600,1500,.25,.07],voll:['sine',880,1320,.09,.045],genau:['triangle',1320,1980,.14,.06],laden:['square',160,240,.05,.03],slash:['triangle',500,150,.12,.06]}[t];
  const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
  o.type=S[0];o.frequency.setValueAtTime(S[1],n);o.frequency.exponentialRampToValueAtTime(S[2],n+S[3]);
  g.gain.setValueAtTime(S[4],n);g.gain.exponentialRampToValueAtTime(.0001,n+S[3]);o.start(n);o.stop(n+S[3]+.02)}

/* ================= Zustand ================= */
/* Kampagne: Jeder Lernbereich ist ein Akt mit ZONES_PER_ACT kleinen Gebieten und einer Boss-Arena.
   A = Akt, Z = Gebiet im Akt (ZONES_PER_ACT = Arena), zone = Inhalt des laufenden Gebiets, done = gereinigte Schreine darin. */
const ZONES_PER_ACT=5,CODE_ZONE=2,ZNAME=['Eingang','Pfad','Lichtung','Tiefen','Schwelle'],ZDIM=[[20,44],[24,40],[18,48],[26,38],[22,46]],
  SHRN=[1,2,1,2,2],/* Wissensschreine je Gebiet */MINIB=['Der Pförtner','Die Zöllnerin','Der Brückenwart','Die Schrankenwärterin','Der Türsteher'];
let state='menu',P,run,A=0,Z=0,zone=null,tA=0,phase,done=0,portal=null,enc=null;
/* In einer geheimen Kammer des Atlas? */
const kamOn=()=>!!(run&&run.atlas&&run.atlas.ev==='kammer');
/* ---------- Die Gegner passen sich an: C.ad von −3 (Hilfe) bis 6, ab Akt 5 bis 10 (stark) ----------
   Nach jedem Gebiet zählt, wie viel Schaden man abbekommen hat und wie lange normale Gegner standen. Jede Niederlage senkt den Wert sofort.
   Nach Niederlagen gegen einen Boss wird dieser zusätzlich etwas schwächer. In der Kurzrunde ist beides aus. */
const adV=()=>C&&run&&!run.short?C.ad||0:0,adHp=(v=adV())=>v>0?1.28**v:1+.08*v,adDm=(v=adV())=>v>0?1+.1*v:1+.12*v,adLk=()=>1+.08*Math.max(0,adV());
const bZ=()=>raidOn()?'r':Z,bossHelp=()=>!run||run.short||run.atlas&&!raidOn()||!C.bossD||C.bossD.a!==A||C.bossD.z!==bZ()?0:Math.min(3,C.bossD.n);
function adEval(){if(!run||run.short||!zone.st)return;const s=zone.st,v=C.ad||0,tt=s.n>=8?s.tt/s.n:null;let d=0;
  if(C.adL!==A+':'+Z){if(tt===null)d=s.d<.6?1:s.d>3?-1:0;else d=s.d<.5&&tt<.6?2:s.d<1.2&&tt<1.5?s.lo>.8&&tt<1?2:1:s.d>3||tt>4.5?-1:0;
    /* Knapp überlebt: nicht noch stärker machen, außer man hat die Gefahr selbst gewählt */if(s.lo<.45)d=Math.min(d,s.lo<.2&&zone.heat<2?-1:0)}
  C.adL='';/* Wer gerade viele Fragen verpasst, bekommt nicht auch noch stärkere Gegner. In Akt 1 steigt es höchstens auf 3. */if(adj()<0)d=Math.min(d,0);C.ad=clamp(v+d,-3,A>3||run.atlas?10:Math.max(v,A?6:3));if(C.ad>v&&C.ad>0)later.push({t:4.6,f:()=>toast('💪 Stark gespielt! Die Gegner werden zäher, dafür gibt es '+Math.round(C.ad*8)+' % mehr Gold und Erfahrung.','#f2c14e')})}
/* Zitadellen mit eigenem Atlas-Boss: gleich in die Arena, ohne Schreine davor */
const raidOn=()=>!!(run&&run.atlas&&run.atlas.ev==='zitadelle'&&RAID[A]&&!grund()),arOn=()=>isArena()||kamOn()||raidOn(),bossNm=()=>kamOn()?run.atlas.boss:raidOn()?RAID[A].n:AREAS[A].boss||'Wächter';
const isArena=()=>Z>=ZONES_PER_ACT&&!(run&&run.atlas);
const zName=z=>z>=ZONES_PER_ACT?'Boss-Arena':'Gebiet '+(z+1)+' von '+ZONES_PER_ACT+' · '+ZNAME[z%ZNAME.length];
/* Stärke von Gegnern und Beute: wächst mit Akt und Gebiet, der Atlas liegt darüber */
const TIER=()=>run&&run.atlas?8:A+Math.min(Z,ZONES_PER_ACT)/(ZONES_PER_ACT+1),GK=()=>(1+TIER()*.5)*adLk();
/* Erfahrung: XPT = EP-Einheit je Akt, LEXP = erwartete Stufe am Ende des Akts. Wer weit darüber liegt, bekommt weniger. */
const XPT=[.4,.6,1.2,1.9,3,4.3,5.8,7.3,9.4],LEXP=[5,9,13,16,20,24,27,31,35];
const XPK=t=>{const i=Math.min(8,Math.floor(t)),f=Math.min(1,t-i);return XPT[i]+((XPT[i+1]||XPT[8]*1.25)-XPT[i])*f};
const xpPen=()=>run.atlas?1:clamp(1-.25*(C.lvl-LEXP[A]-1),.15,1);
let towers=[],enemies=[],bolts=[],eproj=[],drops=[],shrines=[],parts=[],fx=[],blades=[],later=[],orbs=[],rains=[],fields=[],lure=null;
let RT={auto:[],act:[]};const DASH={t:0},FL={t:0};
const DM=()=>(segOn('wut')?1.25:1)*P.dmg*(1+P.G.dmg/100)*(P.reapK||1)*ascDM()*(P.T.wut?1+1.2*(1-clamp(P.hp/MX(),0,1)):1)*(P.T.gold?1+Math.min(.6,.03*Math.floor(C.gold/100)):1)*(P.T.panzer?1+Math.min(1,ARM()*.004):1)*(P.wutT>0?1+P.X.tN:1)*(P.mkN?1+.03*P.mkN:1)*(P.U.gray?P.hp>MX()*.8?1+.5*P.U.gray:.85:1),MX=()=>Math.round((P.max+P.G.life)*P.lifeMul),LV=()=>1+.1*(C.lvl-1),ARM=()=>P.G.arm+P.arm,
  /* Rüstung wirkt gegen die Gegner des Akts, in dem man gerade steht. Im Lager zählt der Akt, in dem es weitergeht. Inventar, Händler und Feld rechnen alle hiermit. */
  inCamp=()=>state==='char'||state==='menu'||!run,armT=()=>inCamp()?C.maxArea+Math.min(C.zone||0,ZONES_PER_ACT)/(ZONES_PER_ACT+1):TIER(),armWhere=()=>inCamp()?'Akt '+(C.maxArea+1):run.atlas?'Atlas':'Akt '+(A+1),
  ARMK=()=>110*(1+armT()*.55),armRed=()=>Math.min(.62,ARM()/(ARM()+ARMK())),
  AS=()=>P.as*(1+P.G.as/100)*(P.ladT>0?2:1)*(P.T.pilot?2:1)*(P.rauN?1+.06*P.rauN:1)*(1+.25*auP('takt'))*(1+P.X.auT*nAu())*(P.swT>0?1+P.X.kS:1)*(P.U.babbage?P.babV>0?1+.6*P.babV:.75:1)*weTempo()*(P.Q.u_zE>0?2:1)*(1+P.X.warm*(P.Q.waN||0))*(P.K.ziel5&&P.Q.still>.4?1.5:1),REG=()=>P.U.cerf?0:(P.regen+P.G.regen)*P.healK,CDR=()=>Math.max(.35,P.cdr*(1-Math.min(.5,P.G.cdr/100))),AR=()=>P.area*(1+P.G.aoe/100);

/* ---------- Gems ---------- */
function mods(g){const m={dmg:1,rate:1,area:1,proj:0,pierce:0,chain:0,burn:0,chill:0,leech:0,echo:0,luck:0,shatter:0,aur:0,cost:0,verb:0,all:0,lern:0,swung:0,hart:0,reg:0,lauf:0,weh:0,boss:0,streu:0};
  for(const s of g.sup||[])if(s)for(const [k,v] of Object.entries(SUPS[s].mod)){if(k==='dmg'||k==='rate'||k==='area')m[k]*=v;else m[k]+=v}return m}
/* Stärke einer Fähigkeit durch Verstärker: gilt für Schaden, Heilung, Schild und Auren. stk zählt für Unterstützung auch den Schadenswert mit. */
const allK=m=>Math.max(.3,1+m.all+(m.lern?m.lern*Math.min(5,zone&&zone.lrn||0):0)+(m.swung&&P.swgT>0?m.swung:0)),stk=g=>g.m.dmg*allK(g.m)*(g.sk&&g.sk.t==='u'?hilfK():1);
const DEFG={m:mods({sup:[]}),id:'none',sk:{tags:[]}};
const gemName=g=>g.s?SUPS[g.s].n+' (Verstärker)':SKILLS[g.id].n;
/* Warum ein Verstärker nicht zu einer Fähigkeit passt ('' = passt). Verstärker ohne Wirkung werden nicht angenommen. */
function fitWhy(s,id){const S=SUPS[s],K=SKILLS[id];if(S.mod.echo&&K.noEcho)return S.n+' wirkt bei '+K.n+' nicht: Diese Fähigkeit lässt sich nicht doppelt auslösen.';
  if(S.tag&&!S.tag.split('|').some(t=>K.tags.includes(t)))return S.n+' passt nicht zu '+K.n+'. Es braucht: '+S.tag.split('|').map(t=>TAGN[t]).join(' oder ')+'.';
  const Q=S.mod,allg=Q.all||Q.aur||Q.verb;
  if(K.pw&&!allg&&!(Q.area>1&&id==='kuehl'))return S.n+' wirkt bei '+K.n+' nicht: Diese Aura macht selbst keinen Schaden.';
  if(K.nd&&(Q.burn||Q.chill||Q.leech||Q.luck||Q.boss||Q.streu))return S.n+' wirkt bei '+K.n+' nicht: Diese Fähigkeit trifft keine Gegner.';return ''}
const fits=(s,id)=>!fitWhy(s,id);
function owned(){return [...C.auto,...C.act,...C.inv].filter(g=>g&&g.id).map(g=>g.id)}
const GEMSK=()=>Object.keys(SKILLS).filter(k=>!SKILLS[k].wpn);
function randGem(pSkill){if(R()<pSkill){const own=owned(),free=GEMSK().filter(k=>!own.includes(k));return {id:pick(free.length?free:GEMSK()),sup:[null]}}
  return {s:pickSup()}}
/* Neue Verstärker passen immer zu mindestens einer Fähigkeit, die gerade eingesetzt ist */
function pickSup(){const on=[...C.auto,...C.act].filter(Boolean),L=Object.keys(SUPS).filter(s=>on.some(g=>fits(s,g.id)));return pick(L.length?L:Object.keys(SUPS))}
function applyGems(){buildVM();
  RT.auto=C.auto.map((g,i)=>g&&C.lvl>=AUTO_UNLOCK[i]&&!(g.wpn&&!C.gear.weapon&&hasT('hand'))?{g,sk:SKILLS[g.id],m:mods(g),t:.3+i*.2,id:g.id}:null);
  {const w=C.gear.weapon,r=RT.auto[0];if(r&&C.auto[0].wpn&&w&&WPN[w.wt].m)for(const [k,v] of Object.entries(WPN[w.wt].m))r.m[k]*=v}
  RT.act=C.act.map(g=>g?{g,sk:SKILLS[g.id],m:mods(g),t:0,cdMax:1,id:g.id,act:1}:null);
  if(P&&P.U.thompson){const o=RT.act.find(r=>r&&!r.sk.aura);if(o)o.one=1}
  /* Huffman: Zusätzliche Geschosse werden zu Schaden. Armbrust und Feuerball bekämen nur jedes zweite. */
  if(P&&P.U.huffman)for(const r of [...RT.auto,...RT.act])if(r&&r.sk.tags.includes('proj')){const n=Math.max(0,r.m.proj+P.pack);r.m.proj=0;r.m.dmg*=1+.7*(r.id==='xbow'||r.id==='fireball'?Math.floor(n/2):n)}
  if(P){P.whirlT=0;P.strT=0;auraSet()}
  renderBar()}
/* Auren: P.AU enthält je Aura ihre Stärke (1 = normal). Sie wirken, solange sie auf einem Tasten-Platz liegen, mit „Freie Plätze“ auch auf Auto-Plätzen. */
function auraSet(){const L=[...RT.act,...RT.auto].filter(r=>r&&r.sk.aura);/* Vollausbau: alle Auren auf Zeit */if(P.Q.voll>0)for(const k in SKILLS)if(SKILLS[k].aura&&!L.some(r=>r.id===k))L.push({g:{id:k,sup:[]},sk:SKILLS[k],m:mods({sup:[]}),id:k});P.AU={};P.AUr={};P.auC=0;for(const r of L){const m=r.m;P.AU[r.id]=(1+m.aur)*(m.verb?L.length>1?1+m.verb*(L.length-1):.9:1);P.AUr[r.id]=r;P.auC+=m.cost}
  /* Verstärker, die auf die Figur wirken: jede Sorte zählt höchstens dreimal */const n={},S_=P.SG={hart:0,reg:0,lauf:0,weh:0};for(const r of [...RT.auto,...RT.act])if(r)for(const k in S_)if(r.m[k]&&(n[k]=(n[k]||0)+1)<=3)S_[k]+=r.m[k]}
/* Talente für Auren und Hilfe: hilfK gilt für beides, auBig nur für Auren */
const nAu=()=>P.AU?Object.keys(P.AU).length:0,hilfK=()=>1+P.X.auK+.03*(P.Q.lad||0)+(P.X.rU&&low()?P.X.rU:0),auBig=()=>(P.T.zen&&P.Q.ruh>4?2:1)*(P.T.einzig&&nAu()===1?2.5:1);
const auP=k=>{const v=P.AU&&P.AU[k];return v?v*hilfK()*auBig()*(SKILLS[k].pw?allK(P.AUr[k].m):1):0},supDef=()=>P.SG?(1-Math.min(.21,P.SG.hart))*(1+P.SG.weh)*(1-Math.min(.35,P.X.auS*nAu())):1;
function renderBar(){
  const one=(id,key,g,small,lock)=>{const sk=g&&SKILLS[g.id];return `<div class="sk${small?' small':''}${lock?' lock':''}" id="${id}" title="${lock?'Wird ab Stufe '+lock+' frei':sk?esc(sk.n):'leer'}" style="${sk?'border-color:'+sk.col+'80':''}"><span class="ab" style="color:${sk?sk.col:'#fff6'}">${lock?'🔒<small>'+lock+'</small>':sk?(SKIC[g.id]||sk.ab):'–'}</span><div class="cd"></div><b>${key}</b></div>`};
  $('skills').innerHTML=C.auto.map((g,i)=>one('ska'+i,g&&SKILLS[g.id].aura?'Aura':i?'mit':ks('atk'),g,1,C.lvl<AUTO_UNLOCK[i]?AUTO_UNLOCK[i]:0)).join('')+'<span class="sep"></span>'+
    /* Handy: Waffe auf dem rechten Joystick zeigen */(()=>{const q=document.querySelector('#tr i'),r=RT.auto[0];if(q)q.innerHTML=r?SKIC[r.id]||'⚔️':'👊';return ''})()+one('skd',ks('dash'),null,0,0).replace('title="leer"','title="Dash (Ausweichen): kurzer Sprint, du bist dabei unverwundbar · Taste '+esc(kn('dash'))+'"').replace('–','<svg viewBox="0 0 30 30" width="26"><polyline points="4,16 14,16 14,8 26,16 14,24 14,16" fill="#c9a8ff"/></svg>')+
    C.act.map((g,i)=>one('skq'+i,g&&SKILLS[g.id].aura?'Aura':ks('act'+i),g,0,0)).join('')+
    `<div class="sk" id="skf"><svg viewBox="0 0 30 30" width="28"><rect x="12" y="3" width="6" height="7" fill="#c9b89a"/><circle cx="15" cy="18" r="9" fill="#e0453a"/></svg><div class="cd"></div><b>${esc(ks('flask'))}</b><em></em></div>`;$('skf').title='Heiltrank · Taste '+kn('flask')}

/* ---------- Fähigkeiten und Verstärker: Plätze im Inventar ----------
   Ein Platz heißt w: 'auto:0' oder 'act:2' ist eine Fähigkeit, 'auto:0:1' die Fassung 1 darin. */
function locked_(k){if(unl(k))return false;toast(UNLN[k]+' gibt es '+lockTxt(k)+'.','#c9a8ff');return true}
const SUPI={kraftw:'⚙️',lern:'🎓',schwung:'🎢',schutzs:'🧥',spar:'🔌',leicht:'🪶',boss:'👑',streu:'🎊',multi:'🎇',brut:'💪',haste:'⏩',area:'⭕',pierce:'📌',fork:'🔗',burn:'🧨',chill:'🥶',leech:'🔋',echo:'🔁',konz:'🔍',salve:'🎆',eiskern:'💎',nachgl:'🕯️',wdh:'♻️',bohr:'🔩',hilfe:'💊',luck:'🍀',feld:'🔆',verbund:'🤝'};
const GSL=['auto','act'].flatMap(t=>[0,1,2,3].map(i=>t+':'+i)),gKey=w=>{const [t,i]=w.split(':');return t==='auto'?'Angriff '+(+i+1):kn('act'+i)};
const gemAt=w=>{const [t,i,j]=w.split(':'),g=C[t][i];return j===undefined?g:g&&g.sup[j]?{s:g.sup[j]}:null};
const gemSet=(w,g)=>{const [t,i,j]=w.split(':');if(j===undefined)C[t][i]=g;else C[t][i].sup[j]=g?g.s:null};
const gemSocks=()=>GSL.flatMap(w=>{const g=gemAt(w);return g?g.sup.map((s,j)=>w+':'+j):[]});
/* Warum g nicht an den Platz w passt ('' = passt) */
function gemErr(g,w){const [t,i,j]=w.split(':'),cur=C[t][i];if(!unl('gems'))return 'Fähigkeiten wechseln kannst du '+lockTxt('gems')+'.';
  if(t==='auto'&&C.lvl<AUTO_UNLOCK[i])return 'Dieser Platz wird ab Stufe '+AUTO_UNLOCK[i]+' frei.';
  if(j===undefined)return g.s?'Verstärker kommen in die kleinen runden Fassungen unter einer Fähigkeit.':cur&&cur.wpn?'Dieser Platz gehört deiner Waffe. Mit einer anderen Waffe ändert sich auch der Angriff.'
    :!!SKILLS[g.id].auto===(t==='auto')||t==='auto'&&SKILLS[g.id].aura&&hasT('frei')?'':SKILLS[g.id].auto?SKILLS[g.id].n+' ist ein Angriff und gehört auf einen Angriffsplatz.':SKILLS[g.id].n+(SKILLS[g.id].aura?' ist eine Aura. Sie gehört auf ':' löst du per Taste aus. Die Fähigkeit gehört auf ')+[0,1,2,3].map(n=>kn('act'+n)).join(', ')+'.';
  if(!g.s)return 'Fähigkeiten kommen auf die großen Plätze, nicht in eine Fassung.';
  return fitWhy(g.s,cur.id)||(cur.sup[j]!==g.s&&cur.sup.includes(g.s)?SUPS[g.s].n+' steckt schon in '+SKILLS[cur.id].n+'.':'')}
const gemSay=(g,w)=>g.s?SUPS[g.s].n+' verstärkt jetzt '+SKILLS[gemAt(w.split(':').slice(0,2).join(':')).id].n+'.':SKILLS[g.id].n+' liegt jetzt auf '+gKey(w)+'.';
const gemOk=(w,m)=>{invSel=null;invFilter='';invMsg=m;if(P)refreshP();save();return true},gemNo=m=>{invMsg=m;return false};
/* Aus dem Vorrat auf einen Platz. Was dort lag, kommt in den Vorrat. */
function gemPut(n,w){const g=C.inv[n],er=gemErr(g,w);if(er)return gemNo(er);const old=gemAt(w);delete g.nw;C.inv.splice(n,1);gemSet(w,g);if(old)C.inv.push(old);return gemOk(w,gemSay(g,w))}
function gemTake(w){const g=gemAt(w);if(!g)return false;if(!unl('gems'))return gemNo(gemErr(g,w));if(g.wpn)return gemNo(gemErr({id:'arcane'},w));gemSet(w,null);C.inv.push(g);return gemOk(null,(g.s?SUPS[g.s]:SKILLS[g.id]).n+' liegt wieder im Vorrat.')}
/* Von Platz zu Platz. Passt das andere Teil auf den ersten Platz, tauschen beide. */
function gemMove(a,b){const g=gemAt(a),o=gemAt(b);if(!g||a===b)return false;if(g.wpn)return gemNo(gemErr({id:'arcane'},a));
  if(!g.s){const er=gemErr(g,b);if(er)return gemNo(er);gemSet(b,g);gemSet(a,o);return gemOk(b,gemSay(g,b))}
  gemSet(a,null);const er=gemErr(g,b);if(er){gemSet(a,g);return gemNo(er)}gemSet(b,g);if(o){if(gemErr(o,a))C.inv.push(o);else gemSet(a,o)}return gemOk(b,gemSay(g,b))}
/* Doppelklick, Rechtsklick und „Einsetzen“: nimmt den ersten freien Platz, der passt */
function gemAuto(n){const g=C.inv[n],all=(g.s?gemSocks():GSL).filter(w=>!gemErr(g,w)),free=all.find(w=>!gemAt(w));if(free)return gemPut(n,free);invSel={gem:n};
  return gemNo(!unl('gems')?gemErr(g,'act:0'):all.length?'Kein passender Platz ist frei. Klick auf einen leuchtenden Platz, um zu tauschen.':'Passt zu keiner Fähigkeit, die du gerade benutzt.')}
/* Zu welchen Arten ein Verstärker passt: ✓ zu allen, „teils“ nur zu manchen */
function supArt(s){const L=Object.entries(ART).map(([t,a])=>{const K=Object.keys(SKILLS).filter(k=>SKILLS[k].t===t),n=K.filter(k=>fits(s,k)).length;return n?`<span class="sart${n<K.length?' tl':''}">${a.ic} ${a.n}${n<K.length?' (teils)':''}</span>`:''}).join('');return `<div class="sarts">${L}</div>`}
function gemHtml(g){const vl=t=>'<div class="vl">'+t+'</div>';if(g.s){const S=SUPS[g.s],f=GSL.map(gemAt).filter(x=>x&&fits(g.s,x.id)).map(x=>SKILLS[x.id].n);
    return `<b class="tn" style="color:#8ab0e8">${esc(S.n)}</b><i>Verstärker${S.tag?' · braucht '+S.tag.split('|').map(t=>TAGN[t]).join(' oder '):''}</i>${supArt(g.s)}<div class="up">${esc(S.p)}</div><div class="down">${esc(S.m)}</div>`+vl(f.length?'Passt bei dir zu: '+esc([...new Set(f)].join(', ')):'Passt zu keiner Fähigkeit, die du gerade benutzt.')}
  const K=SKILLS[g.id],on=g.sup.filter(Boolean),fr=g.sup.length-on.length;
  return `<b class="tn" style="color:${K.col}">${esc(K.n)}</b><i>${K.auto?'Angriff · greift mit an, solange du angreifst':K.aura?'Aura · wirkt von selbst, solange sie auf einem Tasten-Platz liegt':'Aktive Fähigkeit · löst du per Taste aus'}</i><div>${rolH(K)}</div><div>${esc(K.d)}</div>${K.minus?`<div class="ux">⚠ ${esc(K.minus)}</div>`:''}${elPaar(g.id)}${K.w&&!grund()?`<div class="wis">📘 ${esc(K.w)}</div>`:''}`+
    on.map(s=>`<div class="af">${SUPI[s]} ${esc(SUPS[s].n)}: ${esc(SUPS[s].p)} <span class="down">(${esc(SUPS[s].m)})</span></div>`).join('')+vl(fr?fr+(fr>1?' freie Fassungen':' freie Fassung')+' für Verstärker':'Alle Fassungen belegt. Mehr gibt es mit der Fassungskugel.')}
const gemIco=g=>g.s?SUPI[g.s]:SKIC[g.id]||SKILLS[g.id].ab;
/* Links die Plätze, rechts der Vorrat. Ist etwas ausgewählt, leuchten die passenden Plätze oder die passenden Teile im Vorrat. */
function renderGems(){const on=invSel&&invSel.gem!==undefined?C.inv[invSel.gem]:null,at=invSel&&invSel.w,mark=w=>(on?gemErr(on,w)?' dim':' tgt':'')+(at===w?' sel':'');
  $('igtip').innerHTML=!unl('gems')?'🔒 Wechseln kannst du Fähigkeiten '+esc(lockTxt('gems'))+'.':on?`Tippe auf einen <b>leuchtenden Platz</b>. Dort passt „${esc((on.s?SUPS[on.s]:SKILLS[on.id]).n)}“.`:at?gemAt(at)?'Rechts siehst du, was hier auch passt. Antippen tauscht.':'Wähle rechts aus, was <b>hierher</b> soll.':'Tippe auf einen Platz oder auf etwas im Vorrat.';
  const slot=w=>{const [t,i]=w.split(':'),g=C[t][i],lk=t==='auto'&&C.lvl<AUTO_UNLOCK[i],k=`<b>${g&&SKILLS[g.id].aura?'Aura':t==='auto'?+i?'mit':esc(ks('atk'))||'⚔️':esc(ks('act'+i))}</b>`;
    if(lk)return `<div class="gs zu"><button class="it empty" disabled title="Wird ab Stufe ${AUTO_UNLOCK[i]} frei"><span>🔒</span></button><div class="gx"><small>Freier Platz ab Stufe ${AUTO_UNLOCK[i]}</small></div></div>`;
    const S=g&&SKILLS[g.id];return `<div class="gs${g?'':' frei'}"><button class="it${g?'':' empty'}${mark(w)}" data-w="${w}" ${g?`style="border-color:${S.col}"`:''} aria-label="${esc(gKey(w))}: ${g?esc(S.n):'leer'}"><span ${g?`style="color:${S.col}"`:''}>${g?gemIco(g):'+'}</span>${k}</button><div class="gx">`+
      (g?`<h5 style="color:${S.col}">${esc(S.n)}</h5><small>${g.wpn&&C.gear.weapon?esc(WPN[C.gear.weapon.wt].wie):esc(S.d)}</small>`:`<h5>Noch frei</h5><small>${unl('gems')?'Antippen und rechts etwas aussuchen':'Nutzbar '+esc(lockTxt('gems'))}</small>`)+'</div>'+
      (g?`<div class="gf">${g.sup.map((s,j)=>`<button class="so${s?' on':''}${mark(w+':'+j)}" data-w="${w}:${j}" aria-label="${esc(S.n)}, Fassung ${j+1}: ${s?esc(SUPS[s].n):'leer'}"><i>${s?SUPI[s]:'＋'}</i>${s?esc(SUPS[s].n):'Verstärker'}</button>`).join('')}</div>`:'')+'</div>'};
  $('igems').innerHTML=`<div><h4>Angriff <small>Deine Waffe. Die Plätze darunter greifen mit an</small></h4><div class="gr">${GSL.slice(0,4).map(slot).join('')}</div></div><div><h4>Auf Tastendruck <small>Auren wirken hier von selbst</small></h4><div class="gr">${GSL.slice(4).map(slot).join('')}</div></div>`;
  const seen={};C.inv.forEach((g,i)=>{const k=g.s||'#'+i;(seen[k]=seen[k]||{g,i:[],nw:0}).i.push(i);if(g.nw)seen[k].nw=1});const pas=g=>!at||!gemErr(g,at),L=Object.values(seen).sort((a,b)=>pas(b.g)-pas(a.g)),
    kar=({g,i,nw})=>{const S=g.s?SUPS[g.s]:SKILLS[g.id];return `<button class="it gk ${g.s?'sup':'skl'}${on&&i.includes(invSel.gem)?' sel':''}${pas(g)?at?' tgt':'':' dim'}" data-gem="${i[0]}" ${g.s?'':`style="border-color:${S.col}"`} aria-label="${esc(gemName(g))}"><span ${g.s?'':`style="color:${S.col}"`}>${gemIco(g)}</span><div><h5>${esc(S.n)}${i.length>1?' ×'+i.length:''}${nw?'<em class="nw">Neu</em>':''}</h5><small>${esc(g.s?S.p+' · '+S.m:(S.auto?'Greift mit an. ':S.aura?'Aura. ':'')+S.d)}</small></div></button>`};
  $('istashn').textContent=C.inv.length||'';
  $('istash').innerHTML=L.length?[['Fähigkeiten',x=>!x.g.s],['Verstärker',x=>x.g.s]].sort((a,b)=>at?L.some(x=>b[1](x)&&pas(x.g))-L.some(x=>a[1](x)&&pas(x.g)):0).map(([n,f])=>{const M=L.filter(f);return M.length?`<h4>${n}</h4>`+M.map(kar).join(''):''}).join('')
    :`<p class="hintp">Noch leer. ${unl('gems')?'Neue gibt es von Schreinen, Wächtern, seltenen Gegnern und beim Händler.':'Neue Fähigkeiten gibt es '+esc(lockTxt('gems'))+'.'}</p>`}
/* Detailfeld für die Auswahl, null wenn nichts davon ausgewählt ist */
function gemDet(){if(!invSel)return null;const row=(b,h)=>`<div class="row" style="justify-content:flex-start">${b}</div><div class="tt">${h}</div>`;
  if(invSel.gem!==undefined){const g=C.inv[invSel.gem];return g?row((unl('gems')?'<button class="mini" data-ia="gput">Einsetzen</button>':'<button class="mini" disabled>🔒 Einsetzbar '+esc(lockTxt('gems'))+'</button>')+(invFrom==='char'?`<button class="mini ghost" data-ia="gsell">Verkaufen: ${gemP(g)} Gold</button>`:''),gemHtml(g)):null}
  if(!invSel.w)return null;const w=invSel.w,g=gemAt(w),so=w.split(':').length>2;
  if(!g)return `<p class="hintp">${so?'Leere Fassung':'Freier Platz ('+esc(gKey(w))+')'}. Tippe im Vorrat an, was hierher soll.</p>`;
  return row(g.wpn?'<span style="opacity:.7;font-size:14px">Dieser Angriff kommt von deiner Waffe. Mit einer anderen Waffe ändert er sich.</span>':`<button class="mini ghost" data-ia="goff">${so?'Herausnehmen':'Ablegen'}</button>`,gemHtml(g))}

/* ================= Gebiete & Lauf ================= */
function clearArea(){
  for(const e of enemies)scene.remove(e.g);for(const b of [...bolts,...eproj,...drops,...orbs])scene.remove(b.m);for(const s of shrines)scene.remove(s.g);
  for(const h of hz)scene.remove(h.m);hz=[];$('bossbar').hidden=true;$('loottip').hidden=true;
  for(const t of towers)scene.remove(t.g);towers=[];fields.forEach(fieldFree);fields=[];lure=null;for(const t of trails)scene.remove(t.m);trails=[];if(portal)scene.remove(portal.g);GRID.clear();SPK.a.length=0;DEB.a.length=0;blobs.count=0;shake=0;enemies=[];bolts=[];eproj=[];drops=[];shrines=[];orbs=[];rains=[];zauberFree();portal=null;later=[];lootQ=null;endEnc();pzEnd();raidEnd();SPN=0;evClear();
}
function buildP(){
  for(const b of blades)scene.remove(b);blades=[];
  P={x:0,z:5,y:0,gy:0,vy:0,yaw:0,pitch:0,hp:0,max:100,lifeMul:1,arm:0,taken:1,spd:6.5,dmg:1,as:1,proj:0,pierce:0,cdr:1,regen:.5,onKill:0,magnet:3.5,area:1,chain:0,crit:.05,mleech:0,healK:1,
     inc:{all:0,fire:0,chain:0,area:0,proj:0,melee:0,cold:0,dot:0,bolt:0},X:Object.fromEntries(Object.keys(XF).map(k=>[k,0])),blT:0,
     flask:3,flaskMax:3,flaskKills:0,inv:0,dashT:0,dx:0,dz:0,bob:0,frostT:4,whirlT:0,whirlTick:0,auraTick:0,G:G0(),K:C.asc,Q:{}};/* Q: Zähler und Wartezeiten der Aufstiegswege */
  P.T={};for(const t of bigs())P.T[t.id]=1;talFx(applyFx);stoneFx();
  if(CLS[C.cls]&&CLS[C.cls].fx)applyFx(CLS[C.cls].fx);
  for(const w of ASCT)for(const n of w.t.flat())if(C.asc[n.id]&&n.fx)applyFx(n.fx);
  /* P.U[id]: Stärke des legendären Effekts, 2 beim Talent „Ein Ring“ */
  P.U={};for(const s in C.gear){const g=C.gear[s];if(g&&g.uid&&UNIQ[g.uid]){const n=P.U[g.uid]=ringK(s)>1?2:1;for(let i=0;i<n;i++)if(UNIQ[g.uid].fx)applyFx(UNIQ[g.uid].fx)}}
  if(P.U.huffman){P.pack=P.proj;P.proj=0}
  if(P.T.glas)P.lifeMul*=.5;if(C.asc.blade){addBlade();addBlade()}for(let i=0;i<P.X.klinge+(P.K.blade6?1:0);i++)addBlade();
  P.as=Math.max(.3,P.as);P.cdr=CDR();
  calcG();P.hp=MX();P.flask=P.flaskMax;applyGems();
}
/* Fragen ziehen: passender Anforderungsbereich, Leitner-Gewichtung (falsch beantwortete kommen öfter) */
/* Gebiete und Bosse heißen je nach Fach anders (orte, bosse im Paket) */
const AN0=AREAS.map(a=>[a.n,a.boss]),ortN=(c,i)=>(pakVon(c)?.orte||[])[i]||AN0[i][0];
function pakNamen(){const p=PAK();AREAS.forEach((a,i)=>{a.n=(p.orte||[])[i]||AN0[i][0];a.boss=(p.bosse||[])[i]||AN0[i][1]});for(const n of Object.values(ATLAS.N))if(n.z>=0){n.nm0=n.nm0||n.name;n.name=n.nm0.replace(AN0[n.z][0],()=>AREAS[n.z].n)}}
function fixFocus(){const F=C.focus=C.focus||{};delete F.afb;if(!PAKID[F.pk]){F.pk='inf11';F.lb=F.sub=[]}const p=PAK();F.pn=p.n;pakNamen();F.lb=(F.lb||[]).filter(i=>p.LB[i]);F.sub=(F.sub||[]).filter(k=>{const [i,u]=String(k).split('.').map(Number);return p.LB[i]&&!F.lb.includes(i)&&p.LB[i].subs[u]});return F}
/* Alle Fragen des Pakets. Ohne Auswahl gehört zu jedem Akt ein Lernbereich: Gibt es weniger als neun, wiederholen sie sich, gibt es mehr, teilen sich mehrere einen Akt. */
const stQs=()=>PAK().LB.flatMap(l=>l.Q),lbAkt=a=>{const n=PAK().LB.length,L=[];if(n<=AREAS.length)return [a%n];for(let i=a%AREAS.length;i<n;i+=AREAS.length)L.push(i);return L},
  aktThema=(a,n)=>{if(!grund())return AREAS[a].topic;if(PAK().LB.length<2||focusOn())return '';const s=lbAkt(a).map(lbName).join(', ');return s.length>n?s.slice(0,n-1)+'…':s};
const focusOn=()=>!!(C&&C.focus&&((C.focus.lb||[]).length||(C.focus.sub||[]).length));
/* Lernbereiche, aus denen gerade Fragen und Code-Aufgaben kommen: die Auswahl, sonst das Thema des Akts */
const focusLbs=(ai=A)=>focusOn()?[...new Set([...(C.focus.lb||[]),...(C.focus.sub||[]).map(k=>+k.split('.')[0])])].sort((a,b)=>a-b):lbAkt(ai);
const focusQs=(ai=A)=>{const L=focusQa(ai);return PAK().plus&&plus10()?L.filter(q=>!q.u):L},focusQa=(ai=A)=>focusOn()?PAK().LB.flatMap(({Q},i)=>(C.focus.lb||[]).includes(i)?Q:Q.filter(q=>(C.focus.sub||[]).includes(i+'.'+q.u))):lbAkt(ai).flatMap(i=>PAK().LB[i].Q);
/* Die Stufe wird nie von selbst schwerer: Erst kommen alle Fragen der Stufe einmal (im Lauf noch nicht gesehene), ab ★★ danach ungesehene leichtere,
   dann wiederholen sich die Fragen der Stufe, die am längsten nicht dran waren. Schwerere Stufen gibt es nur, wenn die Auswahl gar keine leichteren enthält. */
/* Muster einer Frage: gleicher Versuch oder gleicher Text mit anderen Zahlen. Die letzten sechs kommen seltener. */
/* Zwei Rechenschritte (q.zw) gibt es nur, wenn es gerade gut läuft: nach fünf richtigen in Folge oft, bei einer Zusatzfrage manchmal */
/* danach erst zwei normale Aufgaben */
const zwOk=wag=>(C.zwN===undefined||C.qN-C.zwN>=2)&&(adj()>0||!!wag&&adj()===0),ZWT='Hier brauchst du zwei Schritte: erst ein Zwischenergebnis, dann die Lösung.';
const muster=q=>q.v?'v:'+q.v.a:q.q.replace(/\d+(,\d+)?/g,'#').slice(0,70),musN=q=>{C.mu=[...(C.mu||[]),muster(q)].slice(-6)};
function drawQ(afb,ai=A,wag,flt){C.qLast=C.qLast||{};C.qN=C.qN||0;
  const rq=againQ(afb,ai,wag,flt);if(rq)return rq;
  let base=focusQs(ai);{const B=zwOk(wag)?base:base.filter(q=>!q.zw);if(B.length)base=B}if(flt&&base.some(flt))base=base.filter(flt);/* Einstieg: Die ersten Fragen in Akt 1 kommen aus dem Alltag (e:1 in data.js) */if(ai===0&&!focusOn()&&C.qN<4&&!wag&&base.some(q=>q.e&&C.qLast[q.id]===undefined))base=base.filter(q=>q.e);
  const lv=k=>base.filter(q=>!q.afb||q.afb===k),seen=run&&run.seenQ||new Set(),un=a=>a.filter(q=>!seen.has(q.id));
  let pool=afb?lv(afb):base,k=afb||0;
  if(afb)for(const j of [afb-1,afb-2,afb+1,afb+2])if(!pool.length&&j>=1&&j<=3){pool=lv(j);k=j}
  if(!pool.length)pool=base.length?base:stQs();
  let fresh=un(pool);for(let j=k-1;afb&&!fresh.length&&j>=1;j--)fresh=un(lv(j));
  const take=q=>{seen.add(q.id);C.qLast[q.id]=++C.qN;if(q.zw)C.zwN=C.qN;musN(q);return q},mu=C.mu||[];
  if(!fresh.length){const old=[...pool].sort((a,b)=>(C.qLast[a.id]||0)-(C.qLast[b.id]||0));return take(pick(old.slice(0,Math.max(1,Math.min(3,Math.floor(old.length/3))))))}
  const w=fresh.map(q=>{const b=C.box[q.id],l=C.qLast[q.id];return (b===undefined?3:[5,2,1][b]??.4)*(l===undefined?1:Math.min(1,.08+(C.qN-l)/(fresh.length*1.5)))*(mu.includes(muster(q))?.05:1)*(q.zw?adj()>0?3:1.5:1)});
  let r=R()*w.reduce((a,b)=>a+b,0);for(let i=0;i<fresh.length;i++)if((r-=w[i])<=0)return take(fresh[i]);return take(fresh[0])}
/* Code-Aufgaben für den Code-Schrein */
/* t.u: Unterthemen, die man für die Aufgabe braucht */const codeTasks=()=>focusLbs().flatMap(i=>PAK().LB[i].code.filter(t=>!t.u||t.u.every(u=>tkIn(i,u))));
/* Zuletzt falsch beantwortete Fragen (box 0) kommen nach zwei anderen Fragen wieder, aber nie zwei hintereinander.
   Bei einem Wagnis nur, wenn sie mindestens so schwer sind wie verlangt. Fragen aus früheren Akten kommen seltener. */
const weakQs=()=>stQs().filter(q=>C.box[q.id]===0);
function againQ(afb,ai,wag,flt){if(C.qRep){C.qRep=0;return null}const own=new Set(focusQs(ai)),due=weakQs().filter(q=>C.qN-(C.qLast[q.id]||0)>=2&&(!q.zw||adj()>=0)&&(!wag||q.afb>=afb)&&(!flt||flt(q))).sort((a,b)=>(C.qLast[a.id]||0)-(C.qLast[b.id]||0));
  const q=due.find(q=>own.has(q))||(!focusOn()&&R()<.35?due.find(q=>lbAkt(C.maxArea).includes(q.ai)||q.ai<C.maxArea):null);if(!q)return null;
  C.qRep=1;C.qLast[q.id]=++C.qN;/* Gibt es dieselbe Aufgabe mit anderen Zahlen, kommt die: So zählt das Verstehen, nicht das Merken */const m=muster(q),G=/\d/.test(q.q)?stQs().filter(p=>p!==q&&p.ai===q.ai&&p.u===q.u&&p.afb<=Math.max(q.afb,afb||0)&&p.r!==q.r&&muster(p)===m&&p.q!==q.q&&(!flt||flt(p))&&C.box[p.id]!==0):[];/* beim Rechnen eine ähnliche Aufgabe: fast gleiches Ergebnis, fast gleicher Summand */if(q.z&&G.length>3&&G.every(p=>p.z)){const w=p=>Math.abs(p.z[0]+p.z[1]-q.z[0]-q.z[1])+Math.abs(Math.min(...p.z)-Math.min(...q.z));G.sort((a,b)=>w(a)-w(b)).splice(3)}const z=G.length?pick(G):q;if(z!==q){z.fuer=q.id;C.qLast[z.id]=C.qN}if(run&&run.seenQ)run.seenQ.add(z.id);musN(z);z.rep=1;return z}
/* Die Schwierigkeit folgt den letzten Antworten (C.hist, neueste zuletzt): fünf richtige in Folge heben sie um eine Stufe, unter 60 % richtig senkt sie. */
const adj=()=>{const h=C.hist||[];return h.length>=5&&h.slice(-5).every(x=>x)?1:h.length>=5&&h.filter(x=>x).length/h.length<.6?-1:0};
const AFBN={1:'★ Grundwissen',2:'★★ Anwenden',3:'★★★ Beurteilen'};
const afbT=a=>klein()?AFBN[a].split(' ')[0]:AFBN[a];
/* höchste Stufe, die es im Paket gibt: Die eingebauten Pakete üben nur AFB 1 und 2 */const maxAfb=()=>PAK().LB.some(l=>l.Q.some(q=>q.afb===3))?3:2;
const stAfb=s=>clamp(shrAfb()+Math.floor(s/2)+adj(),1,maxAfb());
function learn(q,ok){const a=adj();q.rep=0;if(q.fuer){if(ok){C.box[q.fuer]=1;if(run)run.wrong=run.wrong.filter(x=>x.id!==q.fuer)}q.fuer=0}C.hist=(C.hist||[]).concat(ok?1:0).slice(-8);
  if(ok){const first=!C.kodex[q.id];C.box[q.id]=(C.box[q.id]||0)+1;if(first&&q.m)C.kodex[q.id]=1;if(run)run.wrong=run.wrong.filter(x=>x!==q)}
  else{C.box[q.id]=0;if(run)run.wrong.push(q)}
  const b=adj();return b===a?'':b>0?'5 richtige Antworten in Folge: Die nächsten Fragen werden etwas schwerer.':b<0?'Die nächsten Fragen werden etwas leichter.':b>a?'Es läuft besser: Die nächsten Fragen sind wieder normal schwer.':'Die nächsten Fragen sind wieder normal schwer.'}
const merke=q=>q.m&&!q.mx?'\n\nMerke: '+q.m:'';
function startArea(ai,short,node,zi){
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}
  buildP();const old=run;campMsg='';run={start:ai,cid:C.id,kills:0,asked:0,correct:0,gold:0,map:C.mapLvl[ai]||0,wrong:[],seenQ:new Set(),short:!!short&&!node,seq:short&&!node?[0,CODE_ZONE,ZONES_PER_ACT]:null,atlasK:1,lootK:1};
  /* Kills, Fragen und Gold zählen für den ganzen Akt und überstehen Niederlage und Lagerbesuch. Schon gestellte Fragen bleiben gemerkt, damit sie sich nicht häufen. */
  if(!node&&!short&&C.actS&&C.actS.a===ai)for(const k of STATK)run[k]=C.actS[k]||0;
  if(old&&old.cid===C.id&&!old.atlas&&!node){run.seenQ=old.seenQ;run.wrong=old.wrong.slice(-6)}
  if(node){run.atlas=node;run.ev=ATEV[node.ev]||{};run.mods=node.mods.concat(node.extra||[]).filter(m=>node.kam!==undefined||modOk(node).includes(m));run.atlasK=1+.35*node.r;run.lootK=1+.15*node.r+run.mods.reduce((a,m)=>a+AMOD[m].l,0);run.map=0}C.mapLvl[ai]=0;save();DASH.t=0;FL.t=0;
  ['menu','char','dead','pause','pick','tree','craft','mapov'].forEach(i=>$(i).hidden=true);$('hud').hidden=false;clearLoot();
  enterArea(ai,node?0:zi!==undefined?zi:short?0:ai===C.maxArea?C.zone:0);state='play';tryLock()}
const INTRO={
  start:['Willkommen im Aschenhain','{gehen}\nAngreifen: {atk}. {waffe}\nSpezialangriff: {act0} · Ausweichen: {dash} · Heilen: {flask}\n\nFolge dem blauen Lichtstrahl zum Wissensschrein und beantworte die Frage. Danach kommt der Wächter, und hinter ihm öffnet sich das Portal.{tasten}'],
  gems:['Neu: Fähigkeiten (Taste {inv})','Angriffe feuern mit, solange du angreifst. Aktive Fähigkeiten löst du mit {act0}, {act1}, {act2} oder {act3} aus. Auren liegen auf denselben Plätzen, wirken aber von selbst.\n\nEin Verstärker ist ein Zusatz, der eine Fähigkeit verändert (zum Beispiel mehr Geschosse). Jede Fähigkeit hat dafür freie Steckplätze, die „Fassungen“.\n\nBeides liegt im Inventar: links deine Plätze, rechts dein Vorrat. Zieh ein Symbol auf einen leuchtenden Platz oder klick doppelt darauf. Jeder Akt-Boss lässt dich eine neue Fähigkeit oder einen Verstärker wählen.'],
  tree:['Neu: Talentbaum (Taste {tree})','Jede Stufe bringt einen Talentpunkt. Dafür wählst du eins von sechs Talenten: Nahkampf, Geschosse, Magie, Verteidigung, Auren und Hilfe oder eins, das allen hilft. 💡 zeigt dir, was gut zu deinen Fähigkeiten passt.\n\nDas gewählte Talent rastet ein. Später kannst du es gegen Gold wechseln.'],
  labor:['Neu: Python-Labor (Taste {labor})','Deine erste Schriftrolle! Im Python-Labor programmierst du dein Spiel selbst, zum Beispiel einen Beutefilter oder einen Begleiter-Golem. Jede Schriftrolle schaltet ein neues Python-Werkzeug frei und erklärt es. Was noch gesperrt ist, kann dein Code noch nicht benutzen.'],
  craft:['Neu: Werkbank (Taste {craft})','Kugeln verändern Ausrüstung, Fähigkeiten und Karten. Bevor eine Kugel wirkt, beantwortest du eine Frage. Ist die Antwort falsch, ist die Kugel verbraucht.']};
/* Am Handy Daumen statt Tasten */
const ktxt=s=>(s=s.replace(TOU.on&&!PAD.on?'Angreifen: {atk}':'§','Angreifen: rechter Daumen auf der Waffe').replace('{waffe}',C&&C.gear.weapon?WPN[C.gear.weapon.wt].wie:''),TOU.on&&!PAD.on?s.replace('{gehen}','Linker Daumen: laufen. Rechter Daumen: ziehen zum Schauen.').replace('{tasten}','').replace(' (Taste {inv})',' ({inv})').replace(/ \(Taste \{(\w+)\}\)/,' ({$1})'):s.replace('{gehen}',klein()?'Laufen: {fwd}, {left}, {back}, {right}':'{fwd}{left}{back}{right}: laufen. Maus: schauen.').replace('Angreifen: {atk}','Angreifen: '+(kn('atk')==='Linksklick'?'linke Maustaste':kn('atk'))).replace('{tasten}','\n\nTasten ändern: Pause-Menü, „Tastenbelegung“.')).replace(/\{(\w+)\}/g,(m,a)=>KDEF[a]?kn(a):m).replace(/(\(|: )dem /g,'$1');
const INTROK={
  start:['Willkommen!','Lauf zum blauen Licht. Dort wartet eine Aufgabe.\n\n{gehen}\nAngreifen: {atk}. {waffe}\nAusweichen: {dash}\nHeilen: {flask}'],
  gems:['Neue Kräfte!','Du hast neue Kräfte. Sie liegen in deinem Rucksack.\n\nZieh eine Kraft auf einen freien Platz. Dann kannst du sie benutzen.'],
  tree:['Du bist stärker!','Such dir etwas aus, das du besser können willst.\n\nDas Zeichen 💡 zeigt dir, was gut passt.'],
  craft:['Die Werkbank','Hier machst du deine Sachen besser. Vorher löst du eine Aufgabe.']};
/* lange Erklärung oder die kurze Fassung für Jüngere */
const kurzT=(a,b)=>klein()?b:a;
function intro(k){if(C.seen[k])return;C.seen[k]=1;save();const [t,d]=(klein()&&INTROK[k]||INTRO[k]).map(ktxt),open={gems:()=>openInv('play'),tree:()=>openTree('play'),craft:()=>openCraft('play'),labor:()=>openLabor('play')}[k];
  openPick(t,d,open?[{n:'Jetzt ansehen',r:2,f:()=>{closePick();open()}},{n:'Später',f:closePick}]:[{n:'Los geht’s',r:2,f:closePick}])}
function enterArea(ai,zi=0){serAus();P.trf=[];document.body.classList.toggle('grund',grund());if(buddy){rmMate(buddy);buddy=null}mins.forEach(rmMate);mins=[];
  if(run.start!==ai)run.map=0;clearArea();A=ai;Z=zi;if(keepP()){if(run.statA!==undefined&&run.statA!==ai)for(const k of STATK)run[k]=0;run.statA=ai}bossHint=null;const ar=arOn(),dm=kamOn()||raidOn()?[26,26]:run.atlas?[28,50]:ar?[26,26]:ZDIM[Z%ZDIM.length];
  buildWorld(ai,{ax:dm[0],az:dm[1],flat:ar,kam:kamOn()||raidOn(),seed:Z+1+(run.atlas?run.atlas.r*3+7:0)});P.x=0;P.z=AZ-5;P.gy=ht(P.x,P.z);P.yaw=0;P.pitch=0;P.lastStand=0;P.reapK=1;P.Q={};P.hp=MX();P.flask=P.flaskMax;tA=0;phase='zone';
  if(keepP()){if(ai>C.maxArea){C.maxArea=ai;C.zone=0}if(ai===C.maxArea&&Z>C.zone)C.zone=Z}save();
  populate();petSpawn();syncMins();
  {let t=1.2;for(const k of ['start','gems','tree','craft','labor'])if(!C.seen[k]&&(k==='start'||unl(k)&&(k!=='tree'||C.lvl>1&&!klein()))){later.push({t,f:()=>{if(state==='play')intro(k);else C.seen[k]=0}});t+=.3}}
  banner(run.atlas?run.atlas.name:'Akt '+(ai+1)+' · '+AREAS[ai].n,kamOn()||raidOn()?'Hier wartet '+bossNm():ar?'Boss-Arena: '+AREAS[ai].boss:zName(Z)+(done?' · '+done+' von '+zone.shr.length+' Schreinen sind schon gereinigt':''))}
const keepP=()=>!!run&&!run.short&&!run.atlas;
const STATK=['kills','asked','correct','gold'],statN=()=>keepP()?'Akt':'Lauf';
function keepStat(){if(C&&run&&run.cid===C.id&&run.statA===A&&keepP())C.actS={a:A,kills:run.kills,asked:run.asked,correct:run.correct,gold:run.gold}}
/* Gebiet füllen: feste Gegnergruppen (sie schlafen, bis du nah kommst), Schreine und der Platz des Wächters. Nichts spawnt nach. */
function populate(){const at=run.atlas,ev=run.ev||{},ar=arOn(),mods=run.mods||[];zone={heat:0,shr:[],total:0,dead:0,wx:0,wz:ar?-6:-AZ+9,arena:ar};done=0;zone.st={d:0,tt:0,n:0,lo:1};/* Mutige nehmen einen Teil der Gefahr aus dem Akt mit zum Boss, bis sie dort verlieren */if(ar&&!at&&keepP()&&C.hA&&C.hA.a===A&&C.hA.m>1&&!(C.bossD&&C.bossD.a===A)){zone.heat=Math.min(3,C.hA.m>>1);later.push({t:5,f:()=>toast('🔥 Du bringst Gefahr '+zone.heat+' mit zum Boss: Er ist stärker, dafür gibt es bessere Beute.','#ffb35a')})}
  if(ar)return;
  const pr=keepP()&&C.prog&&C.prog.a===A&&C.prog.z===Z?C.prog.sh:[],codeOk=codeAn()&&codeTasks().length>0;
  const kinds=Array(at?ev.shr||3:SHRN[Z]||1).fill('quiz');
  if(at)(ev.code||[]).forEach(i=>{if(codeOk)kinds[i]='code'});else if(Z===CODE_ZONE)kinds.push(codeOk?'code':'quiz');
  kinds.forEach((kind,i)=>{const z=AZ-15-(i+1)*(2*AZ-34)/(kinds.length+1),x0=(i%2?-1:1)*rand(4,AX-7),x=PO.some(p=>Math.hypot(x0-p.x,z-p.z)<p.R+3)?-x0:x0,s={kind,x,z,done:pr[i]?1:0,fails:0};
    zone.shr.push(s);if(s.done)done++;else spawnShrine(kind,x,z,i)});
  const tot=Math.round(((A||at?28:13)+Z*3.5+(at?16:0))*(1+.25*run.map)*(mods.includes('horde')?1.5:1)*(1+.08*Math.max(0,adV()))),np=Math.max(3,Math.round(tot/4.6));
  const nE=((A||at?1:0)+(Z>=2?1:0)+(Z>=4?1:0)+run.map+(at?1:0)+(adV()>=2?1:0)+(adV()>=5?1:0))*(mods.includes('elite')?2:1),nR=((A&&Z>=2)||at?1:0)+(run.map>=2?1:0),ord=shuffle([...Array(np-1).keys()].map(i=>i+1));
  for(let i=0;i<np;i++){let x=rand(-(AX-5),AX-5);const z=AZ-20-(i+.5+rand(-.25,.25))*(2*AZ-36)/np;
    for(const s of zone.shr)if(Math.hypot(s.x-x,s.z-z)<8)x=clamp(x+(x>s.x?8:-8),-(AX-4),AX-4);
    const k=ord.indexOf(i),el=k>=0&&k<nR?2:k>=0&&k<nR+nE?1:0,n=Math.max(2,Math.round(tot/np+rand(-1,1))-(el?1:0)),ty=poolType();
    for(let j=0;j<n;j++){const e=spawn(R()<.7?ty:poolType(),j?0:el,false,{x,z});e.sleep=1;e.pk=i;e.zn=1;zone.total++}}
  artPlatz(at);
  /* Ereignis: im allerersten Gebiet noch keins, damit man in Ruhe ankommt */
  zone.evd=keepP()&&C.prog&&C.prog.a===A&&C.prog.z===Z&&C.prog.ev?1:0;if(!zone.evd&&(A||Z||at))evSpawn(evArt(at?pick(EVS):EVS[(Z+A*2)%EVS.length]))}
function saveProg(si=-1){if(keepP())C.prog={a:A,z:Z,sh:zone.shr.map((s,i)=>s.done||i===si?1:0),ev:zone.evd?1:0}}
function shrineDone(si){const S=zone.shr[si];if(S&&!S.done){S.done=1;done++}saveProg();save()}
/* Anforderungsbereich der ersten Frage: Akt 1 bleibt bei ★, später steigt er von Gebiet zu Gebiet */
const shrAfb=()=>run.atlas?2:A===0?1:Math.min(3,1+Math.floor(Z*3/ZONES_PER_ACT));
function nextStop(){if(run.short){const i=run.seq.indexOf(Z);return i>=0&&i<run.seq.length-1?{a:A,z:run.seq[i+1]}:null}
  if(Z<ZONES_PER_ACT)return {a:A,z:Z+1};return A<AREAS.length-1?{a:A+1,z:0}:null}

/* ---------- Gegner ---------- */
/* Raster: Gegner in 4-m-Zellen, damit Treffer nur in der Nähe gesucht werden */
const GRID=new Map(),GC=4;let EID=0;
function gridBuild(){GRID.clear();for(const e of enemies){if(e.dead)continue;const k=(Math.floor(e.g.position.x/GC)+64)<<8|(Math.floor(e.g.position.z/GC)+64);let c=GRID.get(k);if(!c)GRID.set(k,c=[]);c.push(e)}}
function near(x,z,r,fn){const x0=Math.floor((x-r)/GC)+64,x1=Math.floor((x+r)/GC)+64,z0=Math.floor((z-r)/GC)+64,z1=Math.floor((z+r)/GC)+64;
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const c=GRID.get(i<<8|j);if(c)for(const e of c)if(!e.dead)fn(e)}}
function nearList(x,z,r){const a=[];near(x,z,r,e=>a.push(e));return a}
/* Nur Gegner im Blickfeld werden animiert */
const FR=new T.Frustum(),FRM=new T.Matrix4(),SPH=new T.Sphere();
function updView(){FRM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(FRM)}
function inView(p,h){SPH.center.set(p.x,p.y+h*.5,p.z);SPH.radius=h;return FR.intersectsSphere(SPH)}
const TYPES={
  zombie:{hp:32,spd:2.3,dmg:9,xp:1,s:1,skin:0x6f9a4a,body:0x4a5f8a,leg:0x3e3a5a,eye:0xff3b2f,arms:-1.4},
  skel:{hp:24,spd:3.3,dmg:8,xp:1,s:.95,skin:0xe6e1d3,body:0xd6d0c0,leg:0xc9c3b3,eye:0x66e0ff,arms:-.2,thin:1},
  imp:{hp:16,spd:5,dmg:6,xp:1,s:.7,skin:0xb8322a,body:0x8a2420,leg:0x5a1814,eye:0xffd23b,arms:-.6,horns:1},
  hexer:{hp:45,spd:2.1,dmg:10,xp:3,s:1.05,skin:0x9a8a7a,body:0x2b2440,leg:0x2b2440,eye:0x7dff7a,arms:-.9,ranged:1,hood:1},
  brute:{hp:150,spd:1.8,dmg:20,xp:6,s:1.75,skin:0x7a5a7e,body:0x4a3a2e,leg:0x3a2e26,eye:0xff8a2a,arms:-.3},
  /* besondere Art je Akt, Verhalten siehe ARTF */
  kippbit:{hp:46,spd:2.4,dmg:9,xp:3,s:1,skin:0x3f5fae,body:0x24365e,leg:0x24365e,eye:0x8ffcf2,arms:-.3,art:1},
  schleifling:{hp:60,spd:2.6,dmg:10,xp:3,s:1.05,skin:0xd8782a,body:0x6a3a8a,leg:0x6a3a8a,eye:0xffe86a,arms:0,art:1},
  synapsling:{hp:38,spd:2.6,dmg:6,xp:4,s:1,skin:0xe08ac0,body:0x8a4a88,leg:0x8a4a88,eye:0x7af0ff,arms:0,art:1},
  klammerling:{hp:44,spd:3,dmg:9,xp:2,s:1,skin:0xe8a03a,body:0x7a3a2a,leg:0x7a3a2a,eye:0x8ff0ff,arms:-.5,art:1},
  huepfpaket:{hp:48,spd:3,dmg:10,xp:3,s:.95,skin:0xc08a4a,body:0x2a4a9a,leg:0x2a4a9a,eye:0x9adfff,arms:-.4,art:1},
  konstruktor:{hp:95,spd:0,dmg:6,xp:5,s:1.15,skin:0x9a3a48,body:0x2f4a8a,leg:0x3a3e4a,eye:0xffe08a,arms:0,art:1},
  koeder:{hp:70,spd:3.6,dmg:12,xp:4,s:.85,skin:0x8a5a2e,body:0x5a3a1e,leg:0x5a3a1e,eye:0xff4a5a,arms:0,art:1},
  dublette:{hp:62,spd:2.7,dmg:9,xp:3,s:1.05,skin:0x2f8a8a,body:0x7a2a3a,leg:0x7a2a3a,eye:0xffe86a,arms:0,art:1},
  stapler:{hp:72,spd:2,dmg:10,xp:4,s:1,skin:0x4f7ab0,body:0x5a3a7a,leg:0x5a3a7a,eye:0xffe86a,arms:0,art:1}
};
/* Modelle je Art, Akt, Variante und Augenfarbe. Alle gleichen Gegner teilen sich eines, jeder besteht nur aus fünf Teilen (Körper, Arme, Beine). */
function mobGeo(type,v,ec,elite,boss){const k=[type,v,ec,elite,boss||''].join();if(MOBG[k])return MOBG[k];const D=TYPES[type],mo={D,eye:ec,elite,boss,look:LA(A)},m=NST&&STIL.gegner(type,v,mo)||(D.art?LOOK.art:LOOK.mob)(type,LA(A),v,mo),cs=Math.cos(D.arms),sn=Math.sin(D.arms),mg=l=>mergeBoxes(l,true,true,elite===2?0xc87a10:elite===1?0x2a5ae0:0x08060c);
  /* Fernansicht: dasselbe Aussehen in einem Stück, ohne die kleinsten Teile */
  const big=q=>q[7]&&q[7].g||Math.max(q[0],q[1],q[2])>.28&&q[0]*q[1]*q[2]>.006,at=(l,x,y,rot)=>l.filter(big).map(q=>[q[0],q[1],q[2],q[3],q[4]+x,y+(rot?q[5]*cs-q[6]*sn:q[5]),rot?q[5]*sn+q[6]*cs:q[6],rot?{...q[7],rx:(q[7]&&q[7].rx||0)+D.arms}:q[7]]);
  const o={B:mg(m.B),L:m.L.map(mg),A:m.A.map(mg),s:m.s,lo:mg([...m.B.filter(big),...at(m.L[0],-.2,.8),...at(m.L[1],.2,.8),...at(m.A[0],-m.s,1.6,1),...at(m.A[1],m.s,1.6,1)])};o.all=[o.B,...o.L,...o.A,o.lo];return MOBG[k]=o}
function limb(par,x,y,geo,s){const p=new T.Mesh(geo,EMAT);p.position.set(x*s,y*s,0);p.scale.setScalar(s);par.add(p);return p}
function spawn(type,elite=0,boss=false,at,st=0){
  const D=TYPES[type],mini=boss==='mini',s=D.s*(boss?(mini?1.1:1.45):1)*(elite?1.2:1),g=new T.Group(),sv=s*(boss?1:rand(.94,1.08));
  const ec=elite===2?0xffd23b:elite===1?0x7aa2ff:st?0x5fd0ff:D.eye,MG=mobGeo(type,boss?0:D.art?spV||0:Math.floor(R()*4),ec,elite,boss);
  const body=limb(g,0,0,MG.B,sv),l1=limb(g,-.2,.8,MG.L[0],sv),l2=limb(g,.2,.8,MG.L[1],sv),a1=limb(g,-MG.s,1.6,MG.A[0],sv),a2=limb(g,MG.s,1.6,MG.A[1],sv),pm=[body,l1,l2,a1,a2];
  a1.rotation.x=a2.rotation.x=D.arms;
  let x,z;if(at){x=at.x+rand(-3,3);z=at.z+rand(-3,3)}else{const a=R()*TAU,d=rand(24,34);x=P.x+Math.cos(a)*d;z=P.z+Math.sin(a)*d}
  x=clamp(x,-AX,AX);z=clamp(z,-AZ,AZ);g.position.set(x,ht(x,z),z);
  const lo=limb(g,0,0,MG.lo,sv);lo.visible=false;scene.add(g);
  const e0=A===0&&!run.atlas?.75:1,tr=TIER(),mods=run.mods||[],/* Zehn Ausrüstungsplätze: Gegner ab Akt 2 etwas zäher und stärker, gleicht rund die Hälfte aus */gl=1+.18*Math.min(1,tr/3),gd=1+.2*Math.min(1,tr/6),am=e0*gl*(1+tr*.75)*run.atlasK*(mods.includes('zaeh')?1.4:1)*(boss&&run.atlas&&run.atlas.ev==='zitadelle'?2:1),hh=st&&enc?enc.h0:zone.heat,ah=boss?(adV()>0?1+.12*adV():adHp())*(1-.12*bossHelp()):adHp(),ad=adDm()*(boss?1-.12*bossHelp():1),hm=hHp(hh)*am*ah*(kamOn()&&boss?1.6:1)*(boss?(mini?MINIHP()*(1+.15*hh):BOSSHP()):elite===2?6:elite===1?2.8:1)*(1+.6*st),big=s>1.3?1.2:1;
  const e={g,type,D,pm,body,sv,legs:[l1,l2],arms:[a1,a2],hp:D.hp*hm,max:D.hp*hm,spd:D.spd*(elite?1.1:1)*(1+A*.05)*(1+st*.04)*(mods.includes('schnell')?1.2:1),dmg:D.dmg*hDm(hh)*ad*e0*gd*(1+tr*.35)*(1+.2*(run.atlasK-1))*(elite?1.3:1)*(boss?(mini?.75:1.4):1)*(1+.25*st),
    r:.45*s*big,kd:Math.min(s+1.2+Math.max(0,s-1.3)*1.2,2.7+.45*s*big),h:2.2*s,lo,id:++EID,elite,xp:boss?0:D.xp*(elite===2?5:elite===1?2.5:1)*(st?.5:1)*XPK(tr)*adLk(),anim:R()*9,atk:0,hitT:0,slowT:0,bladeT:0,boss,st,dots:[],dotN:0,dotT:0};
  if(elite&&!boss){giveAffixes(e,elite===2?2:1);if(run.mods&&run.mods.includes('feuer')&&!e.aff.includes('brennend')){e.aff.push('brennend');e.fireT=1}}
  if(boss){e.bt=2.5;e.castT=0;e.ph=0;e.bn=mini?MINIB[Z%MINIB.length]:bossNm();$('bossbar').hidden=false;$('bossname').textContent=e.bn}
  enemies.push(e);return e;
}
const EAFF={
  brennend:{n:'Brennend',col:'#ff7a3a',c:0xff7a3a},
  frostig:{n:'Frostig',col:'#9fe3ff',c:0x9fe3ff},
  schnell:{n:'Schnell',col:'#ffe14a',c:0xffe14a},
  gepanzert:{n:'Gepanzert',col:'#c0c4d0',c:0xc0c4d0},
  beschwoerer:{n:'Beschwörer',col:'#c58bff',c:0xc58bff}};
function label(txt,col,w=320,bg){txt=txt.replace(/f([ilft])/g,'f\u200C$1');const cv=document.createElement('canvas');cv.width=w;cv.height=48;const g=cv.getContext('2d');g.font='700 30px Fredoka,sans-serif';g.textAlign='center';g.textBaseline='middle';
  if(bg){g.fillStyle=bg;g.fillRect(0,0,w,48)}g.lineWidth=6;g.strokeStyle='#000';g.strokeText(txt,w/2,24);g.fillStyle=col;g.fillText(txt,w/2,24);
  const t=new T.CanvasTexture(cv),sp=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false}));sp.scale.set(w/48*.55,.55,1);sp.renderOrder=5;
  /* Wer direkt am Schild steht, sieht hindurch: Sonst füllt eine Zahl den ganzen Bildschirm */
  sp.onBeforeRender=(a,b,c,d,m)=>{const e=sp.matrixWorld.elements,f=c.matrixWorld.elements,l=Math.hypot(e[12]-f[12],e[13]-f[13],e[14]-f[14]);m.opacity=evt&&sp.parent===evt.g&&(liveOn()||shd)?0:/* Ereignis-Schilder stören sonst die Aufgabe am Schrein */clamp((.52-Math.hypot(e[4],e[5],e[6])/Math.max(.1,l))/.2,.08,1)};return sp}
/* ---------- Antworten in der Spielwelt: jede hat eine eigene Farbe und ein eigenes Zeichen ----------
   Dasselbe Zeichen steht auf dem Schild, in der Aufgabe oben, auf der kleinen Karte und am Bildrand. Grün und Rot fehlen, sie heißen schon richtig und falsch. */
const ANTF=['#3d9dff','#ff9a2e','#d873ff','#ffe04a','#3fe6dc','#ff86bd','#f4f4ff','#c89a68'],
  ANTZ=['M0-1L1.05.85H-1.05Z','M0-1.15L.95 0L0 1.15L-.95 0Z','M1 0A1 1 0 1 1-1 0A1 1 0 1 1 1 0Z','M-.88-.88H.88V.88H-.88Z','M0-1.15L.32-.38L1.12-.34L.5.18L.7 1L0 .54L-.7 1L-.5.18L-1.12-.34L-.32-.38Z','M-.36-1.05H.36V-.36H1.05V.36H.36V1.05H-.36V.36H-1.05V-.36H-.36Z','M0 1L-1.05-.85H1.05Z','M-.5-.95H.5L1.05 0L.5.95H-.5L-1.05 0Z'],
  antI=i=>i%8,antC=i=>parseInt(ANTF[antI(i)].slice(1),16),antZ=(g,i,x,y,r,c=ANTF[antI(i)])=>{g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=c;g.fill(new Path2D(ANTZ[antI(i)]));g.restore()},
  antS=i=>`<svg class="az" viewBox="-1.2 -1.2 2.4 2.4" aria-hidden="true"><path d="${ANTZ[antI(i)]}" fill="${ANTF[antI(i)]}"/></svg>`;
/* Großes Antwortschild: bis zu zwei Zeilen, Rand in der Farbe der Antwort. z = Nummer der Antwort oder nichts */
function tafel(t,z,c='#ffffff',bg='#0a1526f2'){t=(''+t).replace(/f([ilft])/g,'f\u200C$1');const cv=document.createElement('canvas'),g=cv.getContext('2d'),F='700 50px Fredoka,sans-serif',hz=z!==undefined;g.font=F;
  let L=[t];if(t.length>13&&/ /.test(t)){const W=t.split(' ');let b=1e9;for(let i=1;i<W.length;i++){const a=[W.slice(0,i).join(' '),W.slice(i).join(' ')],m=Math.max(...a.map(s=>g.measureText(s).width));if(m<b){b=m;L=a}}}
  const tw=Math.max(...L.map(s=>g.measureText(s).width)),sy=hz?58:0,w=cv.width=Math.ceil(Math.max(96,tw+sy+44)),h=cv.height=L.length>1?134:80,col=hz?ANTF[antI(z)]:'#9fe3ff',R0=16;
  g.beginPath();g.moveTo(4+R0,4);g.arcTo(w-4,4,w-4,h-4,R0);g.arcTo(w-4,h-4,4,h-4,R0);g.arcTo(4,h-4,4,4,R0);g.arcTo(4,4,w-4,4,R0);g.closePath();g.fillStyle=bg;g.fill();g.lineWidth=7;g.strokeStyle=col;g.stroke();
  if(hz)antZ(g,z,42,h/2,20);g.font=F;g.textAlign='center';g.textBaseline='middle';g.lineWidth=8;g.lineJoin='round';g.strokeStyle='#000';g.fillStyle=c;const mx=(w+sy)/2;L.forEach((s,i)=>{const y=h/2+2+(i-(L.length-1)/2)*56;g.strokeText(s,mx,y);g.fillText(s,mx,y)});
  const tx=new T.CanvasTexture(cv);tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:false,fog:false,toneMapped:false}));sp.scale.set(w*.0088,h*.0088,1);sp.renderOrder=6;
  sp.onBeforeRender=(a,b,c,d,m)=>{const e=sp.matrixWorld.elements,f=c.matrixWorld.elements,l=Math.hypot(e[12]-f[12],e[13]-f[13],e[14]-f[14]);m.opacity=clamp((.7-Math.hypot(e[4],e[5],e[6])/Math.max(.1,l))/.25,.08,1)};return sp}
/* Schilder stapeln: ferne größer, und was auf dem Bildschirm ein näheres verdecken würde, rückt darüber */
function tafelLage(L,dt){const o=[],kl=L.length>4?.8:1;for(const p of L.filter(p=>p.lb&&p.lb.visible).map(p=>({p,d:Math.max(1.5,Math.hypot(p.x-P.x,p.z-P.z))})).sort((a,b)=>a.d-b.d)){const {p:q,d}=p,k=clamp(d/7,1.2,4)*kl,a=Math.atan2(q.x-P.x,q.z-P.z),w=q.ls.x*k/2/d,h=q.ls.y*k/2/d,y0=q.g.position.y-P.gy-1.6;let v=(y0+2.1)/d;
    for(let i=0;i<o.length;i++){const b=o[i];let u=Math.abs(a-b.a);if(u>Math.PI)u=TAU-u;if(u<w+b.w&&Math.abs(v-b.v)<h+b.h-.002){v=b.v+b.h+h+.006;i=-1}}o.push({a,w,h,v});const y=v*d-y0;q.lb.scale.copy(q.ls).multiplyScalar(k);q.lb.position.y=q.ly1===undefined?y:q.lb.position.y+(y-q.lb.position.y)*Math.min(1,dt*7);q.ly1=1}}
/* Farbiger Lichtstrahl über einer Antwort: von überall zu finden */
function antLicht(g,z,r,x=0,y=0,zz=0){const s=new T.Mesh(STRAHLG,ADDV(antC(z),.55));s.material.fog=false;s.scale.set(r*1.5,11,r*1.5);s.position.set(x,y+5.5,zz);s.renderOrder=1;g.add(s);return s}
/* Antworten, zu denen man gerade laufen kann: [{x,z,t,n}] für Karte und Bildrand */
function antwL(){const L=[];if(shd&&!(shd.wait>0)&&!verOn())for(const p of shd.plates){if(!p.done&&p.an!==undefined)L.push({x:p.x,z:p.z,t:''+p.o,n:p.an})}
  if(liveOn())for(const p of enc.live.L)if(p.g&&p.an!==undefined)L.push({x:p.x,z:p.z,t:p.lt||'',n:p.an});const s=L.every(a=>a.t.length<4);for(const a of L)a.s=s;return L}
/* Was nicht im Bild ist, steht als Pfeil am linken oder rechten Rand */
function antRand(){const el=$('arand'),L=state==='play'?antwL():[];let h='';if(L.length){const cs=Math.cos(P.yaw),sn=Math.sin(P.yaw),hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)*.94,S=[[],[]];
    for(const a of L){const dx=a.x-P.x,dz=a.z-P.z,w=Math.atan2(dx*cs-dz*sn,-(dx*sn+dz*cs));if(Math.abs(w)>hf)S[w>0?1:0].push({...a,w:Math.abs(w)})}
    h=S.map((s,i)=>`<div class="${i?'anr':'anl'}">`+s.sort((a,b)=>a.w-b.w).slice(0,4).map(a=>`<span style="border-color:${ANTF[antI(a.n)]}">${i?'':'<b>◀</b>'}${antS(a.n)}${esc(a.t)}${i?'<b>▶</b>':''}</span>`).join('')+'</div>').join('')}
  if(h!==antRand.h)el.innerHTML=antRand.h=h}
function giveAffixes(e,n){const ks=shuffle(Object.keys(EAFF)).slice(0,n);e.aff=ks;
  for(const k of ks){if(k==='schnell')e.spd*=1.55;if(k==='gepanzert'){e.armored=1;for(const [x,z] of [[-.5,0],[.5,0]])box(.15,.9*e.D.s,.8*e.D.s,0x9aa0b0,x*e.D.s*1.6,1.2*e.D.s,z,e.g)}
    if(k==='frostig'){const r=new T.Mesh(new T.RingGeometry(3.7,4,40),new T.MeshBasicMaterial({color:0x9fe3ff,transparent:true,opacity:.35,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.12;e.g.add(r)}
    if(k==='brennend')e.fireT=1;if(k==='beschwoerer')e.sumT=3}
  const lb=label(ks.map(k=>EAFF[k].n).join(' · '),EAFF[ks[0]].col);lb.scale.multiplyScalar(.7);lb.position.y=e.h+.6;e.g.add(lb);e.lbl=lb}
/* ================= Eine eigene Gegnerart je Akt =================
   Reihenfolge wie die Akte. n Name, d Regel in einem Satz (steht beim ersten Treffen auf dem Bildschirm und danach im Kodex).
   ARTF[k]: ini Aufbau, tick eigenes Verhalten (true: läuft nicht von selbst weiter), an Bewegung, tod nach dem Sieg.
   e.zt Zeitgeber, e.zu Zustand. Angekündigte Flächen verschwinden, wenn der Gegner vorher besiegt ist. */
const GART=['kippbit','schleifling','synapsling','klammerling','huepfpaket','koeder','konstruktor','dublette','stapler'];
const ARTN={
  kippbit:{n:'Kippbit',d:'Es springt zwischen 0 und 1 hin und her. Bei 1 schützt es ein Feld, bei 0 trifft man es besonders gut.'},
  schleifling:{n:'Schleifling',d:'Er rollt dreimal auf dich zu, dann ist seine Schleife zu Ende. Weich den Bahnen aus und greif in der Pause an.'},
  synapsling:{n:'Synapsling',d:'Er schützt bis zu drei Gegner über leuchtende Verbindungen. Besiege ihn zuerst, dann sind sie kurz betäubt.'},
  klammerling:{n:'Klammerling',d:'Klammern treten immer als Paar auf. Besiege beide innerhalb von vier Sekunden, sonst kommt die erste zurück.'},
  huepfpaket:{n:'Hüpfpaket',d:'Es verschwindet und landet neben dir. Der Kreis am Boden zeigt vorher, wo. Direkt nach der Landung ist es kurz verwirrt.'},
  konstruktor:{n:'Konstruktor',d:'Er bleibt stehen und erzeugt immer neue kleine Objekte. Ist er besiegt, verschwinden sie alle.'},
  koeder:{n:'Köder-Truhe',d:'Sieht aus wie ein Geschenk, ist aber eine Falle. Bleib auf Abstand und schau genau hin, dann ist sie entlarvt und lässt Gold fallen.'},
  dublette:{n:'Dublette',d:'Doppelt gespeichert: Besiegst du sie, bleiben zwei kleinere Kopien übrig.'},
  stapler:{n:'Stapler',d:'Er wirft immer den obersten Block seines Stapels. Ist der Stapel leer, trifft man ihn besonders gut.'}};
const ARTG={kippbit:{n:'Blinkling',d:'Er schaltet ständig um. Beim Schild 🛡 ist er geschützt, beim Stern ★ trifft man ihn besonders gut.'},schleifling:{n:'Rollling',d:'Er rollt dreimal auf dich zu, dann macht er Pause. Weich den Bahnen aus und greif in der Pause an.'},synapsling:{n:'Schutzling',d:ARTN.synapsling.d},klammerling:{n:'Zwilling',d:'Zwillinge treten immer zu zweit auf. Besiege beide innerhalb von vier Sekunden, sonst kommt der erste zurück.'},
  huepfpaket:{n:'Hüpfkiste',d:'Sie verschwindet und landet neben dir. Der Kreis am Boden zeigt vorher, wo. Direkt nach der Landung ist sie kurz verwirrt.'},konstruktor:{n:'Baumeister',d:'Er bleibt stehen und baut immer neue kleine Helfer. Ist er besiegt, verschwinden sie alle.'},dublette:{n:'Doppelling',d:'Besiegst du ihn, bleiben zwei kleinere übrig.'}},artN=k=>grund()&&ARTG[k]||ARTN[k];
const KOEDT=['Gratis-Schazt!!!','Du hast gewonen!','Gold in 24 Stundn','Nur heute: 100 % Rabat','Bitte Passwort eingebn'];
const ARTM={};
/* gelb gefärbt: jetzt gut zu treffen */
function artMat(k){if(ARTM[k])return ARTM[k];const m=EMAT.clone();m.onBeforeCompile=EMAT.onBeforeCompile;m.color.setHex(0xffe08a);m.emissive.setHex(0x5a4200);return ARTM[k]=m}
function artFarbe(e,k){e.mat=k?artMat(k):null;if(!(e.hitT>0))e.pm.forEach(m=>m.material=e.mat||EMAT)}
const ARTL={};
function artLab(e,t,c='#ffffff',k=1.1,y=.5){if(e.al&&e.al.userData.t===t)return;if(e.al)e.g.remove(e.al);e.al=null;if(!t)return;const q=t+c;ARTL[q]=ARTL[q]||label(t,c,Math.max(60,t.length*18+30),'#120c20d9');const l=e.al=ARTL[q].clone();l.scale.multiplyScalar(k);l.userData={t};l.position.y=e.h+y;e.g.add(l)}
/* Schwächephase: mehr Schaden, gelbe Farbe, kleine Sterne */
const artSchwach=(e,t)=>{e.schw=tA+t;artFarbe(e,'schwach')};
/* Schaden, den ein Gegner wirklich nimmt */
const artK=e=>(e.lnk>tA?.5:1)*(e.type==='kippbit'?e.zu?.25:1.35:1)*(e.schw>tA?1.6:1);
const artTele=(e,...a)=>{const q=tele(...a);q.sm=1;q.own=e;return q};
const V0=new V3(),V1=new V3(),QU=new T.Quaternion(),UPV=new V3(0,1,0);
const ARTF={
  kippbit:{ini(e){e.zt=rand(.4,2.4);e.zu=0;const m=e.fd=new T.Mesh(BOX,ADD(0x5ff2e6,.26));m.scale.set(1.5,1.6,1.4).multiplyScalar(e.D.s);m.position.y=1.15*e.D.s;m.visible=false;e.g.add(m);e.weg=[m.material];artLab(e,grund()?'★':'0','#ffe08a',1.5);artFarbe(e,'schwach')},
    tick(e,dt){if((e.zt-=dt)>0)return;e.zt=2.4;e.zu^=1;e.fd.visible=!!e.zu;artFarbe(e,e.zu?'':'schwach');artLab(e,grund()?e.zu?'🛡':'★':String(e.zu),e.zu?'#5ff2e6':'#ffe08a',1.5);spark(chest(e),e.zu?0x5ff2e6:0xffe08a,8,2.5,{life:.3,size:.1})},
    an(e,dt){if(e.zu){e.fd.rotation.y+=dt*1.5;e.fd.material.opacity=.2+.09*Math.sin(tA*9)}}},
  schleifling:{ini(e){e.zu=0;e.zt=rand(.3,1.4);e.dr=0},
    tick(e,dt,d,dx,dz){const p=e.g.position,ziel=()=>{const L=Math.min(17,d+6),a=Math.atan2(dx,dz),x=clamp(p.x+Math.sin(a)*L,1.5-AX,AX-1.5),z=clamp(p.z+Math.cos(a)*L,1.5-AZ,AZ-1.5),l=Math.hypot(x-p.x,z-p.z);e.to=[x,z];e.dreh=Math.atan2(x-p.x,z-p.z);artTele(e,'r',(p.x+x)/2,(p.z+z)/2,2,l,.85,e.dmg*1.5,e.dreh);artLab(e,'i = '+e.zu2,'#ffd23b',1.2)};
      if(e.zu===0){if((e.zt-=dt)<=0&&d<14){e.zu=1;e.zu2=0;e.zt=.85;ziel()}return}
      e.atk=Math.max(e.atk,.4);
      if(e.zu===1){if((e.zt-=dt)<=0){e.zu=2;e.zt=.32;e.ab=[p.x,p.z]}return 1}
      if(e.zu===2){e.zt-=dt;const k=Math.min(1,1-e.zt/.32);p.x=e.ab[0]+(e.to[0]-e.ab[0])*k;p.z=e.ab[1]+(e.to[1]-e.ab[1])*k;e.thru=.2;debris(V0.set(p.x,p.y+.2,p.z).clone(),0x5a4a3a,1,2);
        if(k>=1){if(++e.zu2<3){e.zu=1;e.zt=.85;ziel()}else{e.zu=3;e.zt=2.8;e.dreh=undefined;artLab(e,'Ende','#8dffc4',1.2);artSchwach(e,2.8)}}return 1}
      if((e.zt-=dt)<=0){e.zu=0;e.zt=rand(1,2);artLab(e);artFarbe(e)}return 1},
    an(e,dt,d,es){e.dr+=dt*(e.zu===2?26:e.zu===1?14:e.zu===3?0:es*1.3);const liegt=e.zu===3?1:0;e.kp=(e.kp||0)+(liegt-(e.kp||0))*Math.min(1,dt*8);e.body.rotation.set(e.dr,0,0);e.body.position.y=(.9-.55*e.kp)*e.sv;e.g.rotation.order='YXZ';e.g.rotation.z=1.25*e.kp;if(e.dreh!==undefined)e.g.rotation.y=e.dreh}},
  synapsling:{ini(e){e.zt=0;e.ln=[0,1,2].map(()=>{const m=new T.Mesh(BOX,ADD(0xff7ae0,.75));m.visible=false;e.g.add(m);return m});e.weg=e.ln.map(m=>m.material);e.zi=[]},
    tick(e,dt,d,dx,dz,es){if((e.zt-=dt)<=0){e.zt=.4;const p=e.g.position;e.zi=nearList(p.x,p.z,9).filter(o=>!o.dead&&o!==e&&!o.sleep&&!o.nt&&o.type!=='synapsling').map(o=>[Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z),o]).filter(o=>o[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,3).map(o=>o[1])}
      for(const o of e.zi)if(!o.dead)o.lnk=tA+.25;e.atk=1;const p=e.g.position;/* hält Abstand und bleibt hinter seinen Schützlingen */if(d<8){p.x-=dx/d*es*dt;p.z-=dz/d*es*dt}return d<11},
    an(e){e.hop=.5+Math.sin(tA*2.2+e.id)*.18;e.body.scale.setScalar(e.sv*(1+.05*Math.sin(tA*6+e.id)));e.legs.forEach((l,i)=>l.rotation.x=Math.sin(tA*3+i)*.3);e.arms.forEach((l,i)=>l.rotation.z=(i?-1:1)*(.5+Math.sin(tA*2.6+i)*.25));
      e.g.updateMatrixWorld();const k=e.g.scale.x,y0=e.h*.7/k;e.ln.forEach((m,i)=>{const o=e.zi[i];if(!(m.visible=!!o&&!o.dead&&Math.hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z)<12))return;e.g.worldToLocal(V0.copy(chest(o)));V0.y-=y0;const l=V0.length();m.position.copy(V0).multiplyScalar(.5);m.position.y+=y0;m.quaternion.setFromUnitVectors(UPV,V0.multiplyScalar(1/l));m.scale.set(.07,l,.07);m.material.opacity=.5+.35*Math.sin(tA*9+i*2)})},
    tod(e){for(const o of e.zi)if(!o.dead){o.lnk=0;o.stopT=Math.max(o.stopT||0,1.6);beam(chest(e),chest(o),0xff7ae0);spark(chest(o),0xff7ae0,10,3,{life:.4})}}},
  klammerling:{ini(e){artLab(e,e.sei?')':'(','#5ad8ff',1.2)},
    tick(e,dt){if(!(e.kt>0))return;const n=Math.ceil(e.kt);e.kt-=dt;artLab(e,'noch '+n+' s','#ff9a8a',1.2);if(R()<.4)spark(V0.set(e.kx[0]+rand(-.5,.5),ht(...e.kx)+.2,e.kx[1]+rand(-.5,.5)).clone(),0x5ad8ff,1,1,{up:3,grav:-1,life:.6});
      if(e.kt<=0){e.kt=0;const b=spawnArt('klammerling',{x:e.kx[0],z:e.kx[1]},1-e.sei);b.add=1;b.xp=0;b.hp=b.max*.5;b.wdh=e.wdh=(e.wdh||0)+1;b.par=e;e.par=b;b.g.position.set(e.kx[0],ht(...e.kx),e.kx[1]);artLab(e,e.sei?')':'(','#5ad8ff',1.2);ring(e.kx[0],e.kx[1],3,0x5ad8ff,.5,true);puff(chest(b),0x5ad8ff,5,.4)}},
    tod(e){const o=e.par;if(!o||o.dead){sfx('lvl');spark(chest(e),0x8dffc4,20,4,{life:.6});return}if((e.wdh||0)<2){o.kt=4;o.kx=[e.g.position.x,e.g.position.z];ring(o.kx[0],o.kx[1],2,0x5ad8ff,.8,false)}o.par=null}},
  huepfpaket:{ini(e){e.zt=rand(1,3);e.zu=0},
    tick(e,dt,d){const p=e.g.position;e.zt-=dt;if(e.zu===0){if(e.zt>0||d>18)return;const a=R()*TAU,x=clamp(P.x+Math.sin(a)*2.2,2-AX,AX-2),z=clamp(P.z+Math.cos(a)*2.2,2-AZ,AZ-2),o={x,z};pushOut(o,.8);e.to=[o.x,o.z];e.zu=1;e.zt=1.05;e.nt=1;e.immT=1.05;e.g.visible=false;puff(chest(e),0xffb35a,5,.35);spark(chest(e),0x7aa2ff,14,4,{life:.4});artTele(e,'c',o.x,o.z,2.3,0,1.05,e.dmg*1.5);return 1}
      if(e.zu===1){e.atk=1;if(e.zt<=.25&&!e.g.visible){p.x=e.to[0];p.z=e.to[1];e.g.visible=true;e.hop=9}if(e.zt<=0){e.zu=2;e.zt=1.7;e.hop=0;e.nt=0;e.immT=0;artSchwach(e,1.7);e.qu=.3}return 1}
      e.atk=Math.max(e.atk,.5);if(e.zt<=0){e.zu=0;e.zt=rand(2.4,3.8);artFarbe(e)}return 1},
    an(e,dt,d,es){if(e.zu===1)e.hop=Math.max(0,e.zt*36);else if(e.zu===0){e.anim+=dt*es*3;e.hop=Math.abs(Math.sin(e.anim))*.35;const s=Math.sin(e.anim)*.6;e.legs[0].rotation.x=s;e.legs[1].rotation.x=-s}else e.hop=0;e.qu=Math.max(0,(e.qu||0)-dt);const q=e.qu/.3;e.body.scale.set(e.sv*(1+.3*q),e.sv*(1-.4*q),e.sv*(1+.3*q));e.g.rotation.z=e.zu===2?Math.sin(tA*14)*.08:0}},
  konstruktor:{ini(e){e.zt=1.5;e.ki=[]},
    tick(e,dt,d){e.atk=1;e.ki=e.ki.filter(o=>!o.dead);if((e.zt-=dt)<=0&&d<17&&e.ki.length<3&&enemies.length<150){e.zt=3.6;const p=e.g.position,a=toP(p),x=p.x+Math.sin(a)*1.9,z=p.z+Math.cos(a)*1.9,o=spawn('imp',0,false,{x,z});o.g.position.set(x,ht(x,z),z);o.add=1;o.xp=0;o.hp=o.max*=.6;o.sk=.8;o.g.scale.setScalar(.8);o.fab=e;e.ki.push(o);e.qu=.4;ring(x,z,1.6,0xffd86a,.4,true);spark(chest(o),0xffd86a,10,3,{life:.4});beam(chest(e),chest(o),0xffd86a);artLab(e,'new','#ffd86a',1.1);later.push({t:.8,f:()=>{if(!e.dead)artLab(e)}})}return 1},
    an(e,dt){for(const [i,a] of e.arms.entries())a.rotation.x+=dt*(i?-1:1)*(e.zt<1?7:2);e.qu=Math.max(0,(e.qu||0)-dt);const q=Math.sin(e.qu/.4*Math.PI);e.body.scale.set(e.sv*(1+.12*q),e.sv*(1-.12*q),e.sv*(1+.12*q));if(R()<.08)spark(V0.set(e.g.position.x,e.g.position.y+e.h+.2,e.g.position.z).clone(),0x9a9aa8,1,.5,{up:1.5,grav:-1,life:.9,size:.16})},
    tod(e){for(const o of e.ki)if(!o.dead){o.dead=true;scene.remove(o.g);puff(chest(o),0xffd86a,3,.35)}}},
  koeder:{ini(e){e.tarn=e.nt=1;e.gz=0;e.dir=R()*TAU;e.arms[0].position.set(0,.72*e.sv,-.42*e.sv);e.lt=pick(KOEDT);artLab(e,e.lt,'#ffe58a',1.1,.55);e.al.visible=false},
    tick(e,dt,d,dx,dz){const p=e.g.position;if(e.tarn){e.atk=1;e.al.visible=d<13;const f=fwd2(),b=-(dx*f.x+dz*f.z)/d;/* genau hinschauen, ohne hinzugehen */if(d>3.9&&d<11&&b>.985)e.gz+=dt;else e.gz=Math.max(0,e.gz-dt);
        if(e.gz>1.2||e.hp<e.max){artAuf(e);e.stopT=2.6;artSchwach(e,2.6);sfx('lvl');toast('🎣 Köder erkannt: Die Truhe ist kurz wehrlos','#8dffc4');for(let i=0;i<3;i++)drop('gold',p.x+rand(-1.5,1.5),p.z+rand(-1.5,1.5),Math.ceil(2*GK()));return 1}
        if(d<3.2){artAuf(e);artTele(e,'c',p.x,p.z,3.4,0,.6,e.dmg*1.9);e.zt=.6;e.zu=1;sfx('wrong');toast('🎣 Das war ein Köder!','#ffb3a6')}return 1}
      if(e.zu&&(e.zt-=dt)>0)return 1;e.zu=0;if(!(e.schw>tA))artFarbe(e)},
    an(e,dt,d,es){if(e.tarn){e.g.rotation.y=e.dir;e.arms[0].rotation.x=0;return}e.anim+=dt*es*2.6;e.hop=e.stopT>0?0:Math.abs(Math.sin(e.anim))*.4;e.arms[0].rotation.x=e.stopT>0?-1.5+Math.sin(tA*20)*.05:-.35-.5*Math.abs(Math.sin(tA*7))}},
  dublette:{ini(){},tick(){},an(e,dt,d,es){e.anim+=dt*es*2.4;const s=Math.abs(Math.sin(e.anim));e.hop=s*.45;e.body.scale.set(e.sv*(1.1-.14*s),e.sv*(.88+.18*s),e.sv*(1.1-.14*s))},
    tod(e){if(e.kl)return;const p=e.g.position,a=R()*TAU;for(const s of [-1,1]){const x=p.x+Math.sin(a)*s*1.3,z=p.z+Math.cos(a)*s*1.3,o=spawnArt('dublette',{x,z});o.g.position.set(x,ht(x,z),z);o.kl=o.add=1;o.xp=0;o.hp=o.max=e.max*.4;raidBig(o,.62);o.stopT=.35;ring(x,z,1.4,0xe8c04a,.35,true)}}},
  stapler:{ini(e){e.zt=rand(1,2);e.zu=0;e.bl=[0,1,2].map(i=>{const m=new T.Mesh(BOX,mat([0xb07bff,0x7ad8ff,0xff7ae0][i]));m.scale.set(1,.62,1).multiplyScalar(e.sv);m.position.y=(1.28+i*.68)*e.sv;e.g.add(m);return m})},
    tick(e,dt,d){e.atk=1;e.zt-=dt;const n=e.bl.filter(b=>b.visible).length;
      if(e.zu===0){if(e.zt<=0&&d<17){const b=e.bl[n-1],x=P.x,z=P.z,m=new T.Mesh(BOX,b.material),a=b.getWorldPosition(new V3());m.scale.copy(b.scale);b.visible=false;artTele(e,'c',x,z,2.1,0,1.1,e.dmg*1.4);const c=new V3(x,ht(x,z)+.3,z);addFx(m,1.1,(o,k)=>{o.position.lerpVectors(a,c,1-k);o.position.y+=Math.sin((1-k)*Math.PI)*4;o.rotation.x=o.rotation.z=(1-k)*6},true);artLab(e,'pop','#ff7ae0',1.1);e.qu=.3;
          if(n===1){e.zu=1;e.zt=3.2;artSchwach(e,3.2);later.push({t:.6,f:()=>{if(!e.dead&&e.zu)artLab(e,'leer','#ffe08a',1.1)}})}else e.zt=1.7}return d<10}
      if(e.zt<=0){e.bl[n].visible=true;spark(chest(e),0xb07bff,6,2,{life:.3});artLab(e,'push','#7ad8ff',1.1);e.zt=.45;artFarbe(e);if(n===2){e.zu=0;e.zt=1.6}}return 1},
    an(e,dt,d,es){e.anim+=dt*es*2.8;const mv=d>=10&&e.zu===0,s=mv?Math.sin(e.anim)*.6:0;e.legs[0].rotation.x=s;e.legs[1].rotation.x=-s;e.bl.forEach((b,i)=>{b.rotation.y=Math.sin(tA*1.6+i)*.09;b.position.x=Math.sin(e.anim+i*.7)*.05*(mv?1:.3)})}}};
function artAuf(e){e.tarn=e.nt=0;artLab(e);puff(chest(e),0xffd23b,5,.35);e.pk=-1}
/* Gegner einer besonderen Art. sei: linke oder rechte Klammer */
let spV=null;
function spawnArt(k,at,sei=0){spV=sei;const e=spawn(k,0,false,at);spV=null;e.art=ARTF[k];e.sei=sei;e.art.ini(e);return e}
/* Beim ersten Treffen steht die Regel auf dem Bildschirm */
function artNeu(e,d){if(d>(e.tarn?9:13)||bannerOn||C.seen['a_'+e.type])return;/* Der Köder verrät sich erst, wenn er offen ist */if(e.tarn)return;C.seen['a_'+e.type]=1;save();const a=artN(e.type);banner('Neu: '+a.n,a.d);after('banner',6.5,()=>{$('banner').style.opacity=0;bannerOn=0})}
/* Je Gebiet drei bis fünf, im allerersten noch keine. Im Atlas kommen andere Arten dazu */
function artPlatz(at){if(!A&&!Z&&!at)return;const n=(A?3:2)+(Z>2?1:0)+(at?1:0);
  for(let i=0;i<n;i++){const k=at&&i>1?pick(GART):GART[A],o={x:rand(-(AX-5),AX-5),z:AZ-20-(i+.5)*(2*AZ-36)/n+rand(-3,3)};for(const s of zone.shr)if(Math.hypot(s.x-o.x,s.z-o.z)<8)o.x=clamp(o.x+(o.x>s.x?8:-8),-(AX-4),AX-4);pushOut(o,1.4);
    const L=k==='klammerling'?[spawnArt(k,o,0),spawnArt(k,{x:o.x+2,z:o.z},1)]:[spawnArt(k,o)];if(L[1]){L[0].par=L[1];L[1].par=L[0]}
    /* Gruppe: wacht mit den anderen in der Nähe auf */
    let pk=2000+i;if(k!=='koeder')for(const m of enemies)if(m.zn&&!m.art&&Math.hypot(m.g.position.x-o.x,m.g.position.z-o.z)<9){pk=m.pk;break}
    for(const e of L){if(k==='koeder'){e.g.position.set(o.x,ht(o.x,o.z),o.z);continue}e.sleep=1;e.pk=pk;e.zn=1;zone.total++}}}
let hz=[];
function hazard(x,z,r,life,dps,col){const m=new T.Mesh(new T.CircleGeometry(r,24),ADD(col,.45));m.material.depthTest=false;m.renderOrder=2;m.rotation.x=-Math.PI/2;m.position.set(x,ht(x,z)+.08,z);scene.add(m);hz.push({x,z,r,t:life,max:life,dps,m,col})}
/* Angekündigte Angriffe: Die Form am Boden füllt sich, dann gibt es Schaden.
   c Kreis (a Radius) · r Streifen (a Breite, b Länge, rot Richtung) · o Ring (a außen, b innen, innen ist sicher) · k Kegel (a Radius, b halber Winkel, rot Richtung) */
/* Aussehen: pinke Fläche (hebt sich von Feuer und orangem Boden ab), die sich füllt, dazu ein weißer, pulsierender Rand mit klaren Kanten.
   Bei Ringen ist die sichere Mitte grün, sobald dort kein früherer Angriff mehr droht. */
const TMAT=(col,op)=>new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,depthTest:false,side:T.DoubleSide,toneMapped:false});
let curAtk='';
function tele(shape,x,z,a,b,delay,dmg,rot,o={}){const grp=new T.Group(),E=.3,geo=shape==='c'?new T.CircleGeometry(a,32):shape==='o'?new T.RingGeometry(b,a,48):shape==='k'?new T.CircleGeometry(a,20,-Math.PI/2-b,2*b):new T.PlaneGeometry(a,b);
  const out=new T.Mesh(geo,TMAT(0xc0105a,.32)),fill=new T.Mesh(geo,TMAT(0xff2f7a,.5)),em=TMAT(0xffffff,.95),eg=[];let safeM=null;
  if(shape==='c')eg.push(new T.RingGeometry(a-E,a,48));
  else if(shape==='o'){eg.push(new T.RingGeometry(a-E,a,64));safeM=new T.Group();const sd=new T.Mesh(new T.CircleGeometry(b,40),TMAT(0x2fe08a,.3)),sr=new T.Mesh(new T.RingGeometry(b-E,b,48),TMAT(0x7dffb8,.95));sr.position.z=.02;safeM.add(sd,sr)}
  else if(shape==='k'){eg.push(new T.RingGeometry(a-E,a,24,1,-Math.PI/2-b,2*b));for(const s of [-1,1]){const g=new T.PlaneGeometry(E,a);g.translate(0,a/2,0);g.rotateZ(-Math.PI+s*b);eg.push(g)}}
  else for(const s of [-1,1]){const g1=new T.PlaneGeometry(a,E);g1.translate(0,s*(b-E)/2,0);const g2=new T.PlaneGeometry(E,b);g2.translate(s*(a-E)/2,0,0);eg.push(g1,g2)}
  const parts=[out,fill,new T.Mesh(eg.length>1?joinG(eg):eg[0],em)];if(safeM)parts.push(safeM);
  parts.forEach((m,i)=>{m.rotation.x=-Math.PI/2;m.position.y=i*.01;m.renderOrder=2+(i>1?1:0);grp.add(m)});if(safeM)safeM.traverse(o=>{o.renderOrder=3});
  grp.position.set(x,ht(x,z)+.1,z);grp.rotation.y=rot||0;scene.add(grp);
  const q={tele:1,shape,x,z,a,b,rot:rot||0,t:delay,max:delay,dmg,m:grp,fill,em,safeM,k:curAtk,mid:o.mid,pk:o.pk};
  if(o.lab){const l=label(o.lab,'#ffffff',Math.max(70,o.lab.length*20+36),'#3a0a2ae6');l.scale.multiplyScalar(1.7);l.position.set(0,1.1,o.lz||0);l.renderOrder=6;grp.add(l)}
  if(o.fall){const f=q.fall=new T.Group(),m=new T.Mesh(new T.BoxGeometry(1.1,1.1,1.1),new T.MeshBasicMaterial({color:atkC(curAtk),toneMapped:false}));m.rotation.set(.6,.5,0);f.add(m,glow(atkC(curAtk),4.5,.8));f.visible=false;grp.add(f)}
  hz.push(q);return q}
function inTele(h){const dx=P.x-h.x,dz=P.z-h.z,d=Math.hypot(dx,dz);if(h.shape==='c')return d<h.a+.3;if(h.shape==='o')return d<h.a+.3&&d>h.b+.2;
  if(h.shape==='k')return d<h.a+.3&&(d<.6||(dx*Math.sin(h.rot)+dz*Math.cos(h.rot))/d>Math.cos(h.b+.05));
  const c=Math.cos(h.rot),s=Math.sin(h.rot),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<h.a/2+.3&&Math.abs(lz)<h.b/2+.3}
function hurtDot(d){if(state!=='play')return;d*=(segOn('schutz')?.75:1)*petDef()*(1-armRed())*P.taken*easyK()*supDef()*(1-.12*Math.min(3,auP('viren')));d=absorb(d);if(d>0)treffer('feld',d);P.hp-=d;if(P.hp<=0){if(P.T.phoenix||P.K.iron3||P.K.iron7||P.K.zeit6){P.hp=0;P.inv=0;P.blT=1;return hurt(0)}end(false)}}
const easyK=()=>C.easy?Math.max(.4,.7-.02*C.deaths):1;
/* Leben der Wächter als Vielfaches eines Brockens */
const MINIHP=()=>A===0&&!run.atlas?3:4.5+.6*A,BOSSHP=()=>run.atlas?34+5*A:A===0?24:A===1?30:34+5*A;
/* Boss-Angriffe. Jeder gibt zurück, wie lange der Boss dabei stehen bleibt. s streckt die Vorwarnzeit (Akt 1 ist langsamer). */
const toP=p=>Math.atan2(P.x-p.x,P.z-p.z);
const BATK={
  stampf(e,s){for(let i=0;i<3;i++){const a=R()*TAU,d=i?rand(3,6):0;tele('c',P.x+Math.cos(a)*d,P.z+Math.sin(a)*d,2.6,0,(1.3+.25*i)*s,e.dmg*1.6)}return 1.2},
  spalt(e,s){const p=e.g.position,a=toP(p),L=24;tele('r',p.x+Math.sin(a)*L/2,p.z+Math.cos(a)*L/2,2.6,L,1.1*s,e.dmg*2.2,a);return 1.6},
  nova(e,s){const p=e.g.position;tele('c',p.x,p.z,8,0,1.5*s,e.dmg*2);return 1.7*s},
  ring(e,s){const p=e.g.position;tele('o',p.x,p.z,19,6.5,1.8*s,e.dmg*2);return 1.9*s},
  kreuz(e,s){const p=e.g.position,a=toP(p)+Math.PI/4;for(let i=0;i<4;i++)tele('r',p.x,p.z,3,64,(i<2?1.4:2.7)*s,e.dmg*2,a+i*Math.PI/2+(i<2?0:Math.PI/4),{mid:1});return 2.8*s},
  wellen(e,s){const p=e.g.position;tele('c',p.x,p.z,6,0,1.3*s,e.dmg*1.8);tele('o',p.x,p.z,12,6,2.2*s,e.dmg*1.8);tele('o',p.x,p.z,18,12,3.1*s,e.dmg*1.8);return 3.1*s},
  kegel(e,s){const p=e.g.position,a=toP(p);tele('k',p.x,p.z,16,.5,1.2*s,e.dmg*2,a);for(const o of [-1.25,1.25])tele('k',p.x,p.z,16,.5,2.3*s,e.dmg*2,a+o);return 2.3*s},
  regen(e,s){for(let i=0;i<8;i++){const a=R()*TAU,d=rand(0,9);tele('c',P.x+Math.cos(a)*d,P.z+Math.sin(a)*d,2.1,0,(1.2+i*.18)*s,e.dmg*1.3,0,{fall:1})}return 1.4},
  ruf(e,s){const p=e.g.position;if(enemies.filter(m=>m.add&&!m.dead).length>=6)return BATK.stampf(e,s);
    for(let i=0;i<(A?3:2);i++){const m=spawn(A>3&&!i?'hexer':'skel',0,false,{x:p.x,z:p.z});m.add=1;m.xp=0}banner(e.bn,'ruft Verstärkung');return 1.2},
  ansturm(e,s){const p=e.g.position,a=toP(p),L=Math.min(28,Math.hypot(P.x-p.x,P.z-p.z)+7),tx=clamp(p.x+Math.sin(a)*L,-AX+2,AX-2),tz=clamp(p.z+Math.cos(a)*L,-AZ+2,AZ-2);
    tele('r',p.x+Math.sin(a)*L/2,p.z+Math.cos(a)*L/2,3.6,L,1.3*s,e.dmg*2.4,a);later.push({t:1.3*s,f:()=>{if(!e.dead)e.rush={x:tx,z:tz,t:.3}}});return 1.3*s+.7},
  /* ---- Spezialangriffe, je Akt-Boss einer, passend zum Lernbereich. e.hx merkt sich die Zeitpunkte der Einschläge ---- */
  bits(e,s){const c=bMid(e),W=5.6,v=rint(0,3),bit=(i,j)=>[(i+j)%2,i%2,j%2,((i>>1)+j)%2][v],t1=1.8*s,t2=1.6*s,put=(b,t)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(bit(i,j)===b)tele('r',c.x+(i-1.5)*W,c.z+(j-1.5)*W,W-.3,W-.3,t,e.dmg*1.6,0,{mid:2,lab:grund()?'':String(b)})};
    put(1,t1);bLater(e,t1,()=>put(0,t2));e.hx=[t1,t1+t2];return t1+t2},
  schleife(e,s){const p=e.g.position,a=toP(p)+Math.PI/10,w=R()<.5?1:-1,N=10,dt=.16*s,t0=1.3*s,rd=(o,t)=>{for(let i=0;i<N;i++){const r=a+o+w*i/N*TAU,L=24;tele('r',p.x+Math.sin(r)*L/2,p.z+Math.cos(r)*L/2,2.2,L,t+i*dt,e.dmg*1.6,r)}},t2=t0+N*dt;
    rd(0,t0);bLater(e,t2-.3,()=>rd(Math.PI/N,1.3*s));e.hx=[t0+N*dt/2,t2+1*s+N*dt/2];return t2+1.3*s+N*dt-.3},
  wurzel(e,s){const p=e.g.position,a=toP(p),L=8,ast=(x,z,r,n,t)=>{const x2=x+Math.sin(r)*L,z2=z+Math.cos(r)*L;tele('r',(x+x2)/2,(z+z2)/2,2.8-(2-n)*.4,L,t,e.dmg*1.8,r);if(n>0)for(const q of [-1,1])ast(x2,z2,r+q*(n>1?.55:.4),n-1,t+.55*s)};
    ast(p.x,p.z,a,2,1.2*s);ast(p.x,p.z,a+2.1,1,1.2*s);ast(p.x,p.z,a-2.1,1,1.2*s);return 1.6*s},
  erben(e,s){const p=e.g.position,a=toP(p),H=[[0,0,1.4*s]];for(const [i,q] of [-1,1].entries()){const x=clamp(p.x+Math.cos(a)*q*8,-AX+3,AX-3),z=clamp(p.z-Math.sin(a)*q*8,-AZ+3,AZ-3);H.push([x-p.x,z-p.z,(2.2+i*.8)*s]);bGhost(e,x,z,(2.2+i*.8)*s+.4)}
    for(const [dx,dz,t] of H){const x=p.x+dx,z=p.z+dz;tele('k',x,z,18,.42,t,e.dmg*1.8,toP({x,z}))}return 1.8*s},
  automat(e,s){const c=bMid(e),N=shuffle([0,1,2,3,4,5]).map((k,i)=>({x:c.x+Math.sin(k/6*TAU)*8.5,z:c.z+Math.cos(k/6*TAU)*8.5})),t0=1.3*s,d=.45*s,l=N[5];N.forEach((n,i)=>{if(i<5)tele('c',n.x,n.z,3.5,0,t0+i*d,e.dmg*1.6,0,{lab:'q'+i})});
    const t1=t0+5*d+1.3*s;tele('o',l.x,l.z,26,4,t1,e.dmg*1.8,0,{lab:'sicher'});return t0+3*d},
  pakete(e,s){const c=bMid(e),q=R()<.5?0:Math.PI/2,t1=1.4*s,lane=(r,t)=>{for(let i=0;i<4;i++){const o=(i-1.5)*6.4;tele('r',c.x+Math.cos(r)*o,c.z-Math.sin(r)*o,3,44,t+i*.14*s,e.dmg*1.6,r+(i%2?Math.PI:0),{pk:1})}};
    lane(q,t1);bLater(e,t1,()=>lane(q+Math.PI/2,1.5*s));e.hx=[t1,t1+.42*s,t1+1.5*s,t1+1.92*s];return t1+1.5*s},
  hydra(e,s){const p=e.g.position,a=toP(p),o=shuffle([0,1,2]);for(let i=0;i<6;i++){const n=o.indexOf(i%3);tele('k',p.x,p.z,19,Math.PI/6-.02,(1.5+n*.95)*s,e.dmg*1.8,a+i/6*TAU,{lab:n+1+'.',lz:7})}return 3.4*s},
  tabelle(e,s){const c=bMid(e),W=5,q=R()<.5?0:Math.PI/2,li=(r,L,t)=>{for(const i of L){const o=(i-2)*W;tele('r',c.x+Math.cos(r)*o,c.z-Math.sin(r)*o,W-.25,25,t,e.dmg*1.6,r)}};
    li(q,[0,2,4],1.6*s);bLater(e,1.6*s,()=>li(q+Math.PI/2,[0,2,4],1.5*s));bLater(e,3.1*s,()=>li(q,[1,3],1.4*s));e.hx=[1.6*s,3.1*s,4.5*s];return 4.5*s},
  /* Atlas-Bosse: Verbindung zwischen den beiden Tabellen · Kreise, die kleinere Kreise aufrufen, und zurück · Streifen, die wie beim Caesar-Verfahren weiterrücken */
  kette(e,s){const o=raid&&raid.f?(raid.e===e?raid.f:raid.e):{g:{position:{x:P.x,z:P.z}}},p=e.g.position,q=o.g.position,x=(p.x+q.x)/2,z=(p.z+q.z)/2,r=Math.atan2(q.x-p.x,q.z-p.z),t=1.5*s;tele('r',x,z,4.4,60,t,e.dmg*1.8,r,{mid:1});bLater(e,t-.2,()=>{for(const i of [-1,1])tele('r',x+Math.sin(r)*i*7,z+Math.cos(r)*i*7,4.4,60,1.5*s,e.dmg*1.6,r+Math.PI/2,{mid:1})});e.hx=[t,t+1.3*s];return t+1.1*s},
  stapel(e,s){const x=P.x,z=P.z,a=R()*TAU,t=1.4*s,au=(n,d)=>{for(let i=0;i<n;i++){const r=a+i/n*TAU;tele('c',clamp(x+Math.sin(r)*d,-AX,AX),clamp(z+Math.cos(r)*d,-AZ,AZ),n>4?2.6:3.6,0,1.3*s,e.dmg*1.5)}};tele('c',x,z,5,0,t,e.dmg*1.9);bLater(e,t-.2,()=>au(4,8.6));bLater(e,t+.9*s,()=>au(7,13.5));bLater(e,t+2*s,()=>{const q=curAtk;curAtk=q;tele('c',x,z,5,0,1.4*s,e.dmg*1.9)});e.hx=[t,t+1.1*s,t+2.2*s,t+3.4*s];return t+2.2*s},
  schluessel(e,s){const c=bMid(e),q=R()<.5?0:Math.PI/2,W=5,li=(m,t)=>{for(let i=-4;i<5;i++)if(((i%3)+3)%3===m)tele('r',c.x+Math.cos(q)*i*W,c.z-Math.sin(q)*i*W,W-.3,46,t,e.dmg*1.6,q,{lab:'+'+m})};const w=1.35*s;li(0,1.6*s);bLater(e,1.6*s-.25,()=>li(1,w));bLater(e,1.6*s-.5+w,()=>li(2,w));e.hx=[1.6*s,1.6*s-.25+w,1.6*s-.5+2*w];return 1.6*s+w},
  /* Leiterbahnen mit rechten Winkeln · Pivot, dann die eine und die andere Hälfte · dreimal derselbe Aufruf mit anderer Form · Klammern von außen nach innen · Ring, dann Stern · vorwärts durch die Schichten und in den Lücken zurück */
  leiter(e,s){const p=e.g.position,q=Math.abs(P.x-p.x)>Math.abs(P.z-p.z)?Math.PI/2:0,ux=Math.sin(q),uz=Math.cos(q),v=(P.x-p.x)*ux+(P.z-p.z)*uz<0?-1:1,W=3.2,L=7.5,t0=1.3*s,H=[];
    for(const o of [-1,0,1]){let x=p.x+uz*o*8,z=p.z-ux*o*8,k=o||(R()<.5?1:-1);for(let i=0;i<4;i++){const t=t0+i*.45*s;tele('r',x+ux*v*L/2,z+uz*v*L/2,W,L+W,t,e.dmg*1.6,q);x+=ux*v*L;z+=uz*v*L;if(i<3&&i%2===(o?0:1)){tele('r',x+uz*k*2,z-ux*k*2,W,4+W,t+.2*s,e.dmg*1.6,q+Math.PI/2);x+=uz*k*4;z-=ux*k*4;k=-k}H.push(t)}}e.hx=[0,1,2,3].map(i=>t0+i*.45*s);return t0+1.4*s},
  teilung(e,s){const p=e.g.position,a=toP(p),x=(p.x+P.x)/2,z=(p.z+P.z)/2,w=R()<.5?1:-1,t=1.3*s,h=(q,d,l)=>tele('r',x+Math.cos(a)*q*10.4,z-Math.sin(a)*q*10.4,17,50,d,e.dmg*1.7,a,{lab:l,mid:1});tele('r',x,z,3.4,50,t,e.dmg*1.9,a,{lab:'Pivot',mid:1});bLater(e,t-.3,()=>h(w,1.6*s,'kleiner'));bLater(e,t+1.2*s,()=>h(-w,1.6*s,'größer'));e.hx=[t,t-.3+1.6*s,t+2.8*s];return t+2.2*s},
  ueberladen(e,s){const t=1.2*s;tele('c',P.x,P.z,4,0,t,e.dmg*1.6,0,{lab:'zeichne(Kreis)'});bLater(e,t-.1,()=>{const a=toP(e.g.position);for(const o of [0,Math.PI/2])tele('r',P.x,P.z,3,30,1.3*s,e.dmg*1.6,a+o,{mid:1,...(o?{}:{lab:'zeichne(Kreuz)'})})});bLater(e,t+1.2*s,()=>tele('o',P.x,P.z,17,5,1.6*s,e.dmg*1.7,0,{lab:'zeichne(Ring)'}));e.hx=[t,t-.1+1.3*s,t+2.8*s];return t+2.2*s},
  klammern(e,s){const p=e.g.position,a=toP(p),x=(p.x+P.x)/2,z=(p.z+P.z)/2,t0=1.4*s;[['(',')',13],['[',']',8],['{','}',3]].forEach(([l,r,d],i)=>{for(const q of [-1,1])tele('r',x+Math.cos(a)*q*d,z-Math.sin(a)*q*d,i>1?5.9:4.8,50,t0+i*.95*s,e.dmg*1.7,a,{lab:q>0?r:l,mid:1})});return t0+1.6*s},
  topologie(e,s){const x=P.x,z=P.z,N=5,r0=9,a=R()*TAU,t0=1.4*s,h=r0*Math.cos(Math.PI/N),l=2*r0*Math.sin(Math.PI/N)+1.5;for(let i=0;i<N;i++){const b=a+(i+.5)/N*TAU;tele('r',x+Math.sin(b)*h,z+Math.cos(b)*h,l,3,t0+i*.12*s,e.dmg*1.6,b)}
    bLater(e,t0+.3*s,()=>{for(let i=0;i<N;i++){const b=a+i/N*TAU;tele('r',x+Math.sin(b)*8,z+Math.cos(b)*8,2.6,16,1.5*s,e.dmg*1.7,b)}});e.hx=[t0+.24*s,t0+1.8*s];return t0+1.9*s},
  schichten(e,s){const p=e.g.position,a=toP(p),D=[5,10.5,16,21.5],t0=1.2*s,put=(k,g,t)=>{for(let i=-3;i<4;i++){if(((i+k)%2+2)%2!==g)continue;const q=i*4.4;tele('c',p.x+Math.sin(a)*D[k]+Math.cos(a)*q,p.z+Math.cos(a)*D[k]-Math.sin(a)*q,2.55,0,t,e.dmg*1.6)}};for(let k=0;k<4;k++)put(k,0,t0+k*.4*s);const t1=t0+1.2*s;bLater(e,t1,()=>{for(let k=0;k<4;k++)put(k,1,(1.3+(3-k)*.4)*s)});e.hx=[t0,t0+.4*s,t0+.8*s,t1,...[1.3,1.7,2.1,2.5].map(q=>t1+q*s)];return t1+1.9*s},
  punkte(e,s){for(let i=0;i<8;i++){const f=()=>tele('c',P.x,P.z,2.4,0,1.05*s,e.dmg*1.3,0,{fall:1});i?bLater(e,i*.4*s,f):f()}e.hx=[0,1,2,3,4,5,6,7].map(i=>(1.05+i*.4)*s);return 3*s}};
/* Mitte zwischen Boss und Figur: dort liegen die Muster der Spezialangriffe */
const bMid=e=>({x:clamp((P.x+e.g.position.x)/2,-Math.max(0,AX-12),Math.max(0,AX-12)),z:clamp((P.z+e.g.position.z)/2,-Math.max(0,AZ-12),Math.max(0,AZ-12))});
/* Zweiter Teil eines Angriffs: entfällt, wenn der Boss vorher besiegt, betäubt oder geschützt ist */
const bLater=(e,t,f)=>{const c=e.cast,k=curAtk;later.push({t,f:()=>{if(e.dead||e.cast!==c||!c)return;curAtk=k;f();curAtk=''}})};
const BSIG=byPlan(['bits','schleife','wurzel','erben','automat','pakete','hydra','tabelle','punkte']);
/* ---------- Handschrift der Angriffe: eigene Bewegung, eigene Farbe, eigener Ton ----------
   Der Ton beginnt mit dem Ausholen und endet mit dem Einschlag. So erkennt man den Angriff auch, wenn man gerade nicht hinsieht. */
const ATKC={stampf:0xe0a860,spalt:0xff8a2a,nova:0xb07bff,ring:0x5fd0ff,kreuz:0xff4a5a,wellen:0x4ae0c0,kegel:0xffd23b,regen:0xff6a2a,ruf:0x9dff8a,ansturm:0xff3b2f},atkC=k=>ATKC[k]||AREAS[A].cry;
const BSND={
  stampf:T_=>T_.forEach(t=>{/* höher als eine echte Trommel, damit auch Laptop-Lautsprecher sie wiedergeben */tone('triangle',230,120,t-.5,.15,.17);tone('triangle',230,120,t-.25,.15,.21)}),
  spalt:T_=>{hiss(350,4200,0,T_[0],.13,2.5);tone('sawtooth',150,620,0,T_[0],.045)},
  nova:T_=>{tone('sine',85,540,0,T_[0],.1);tone('triangle',86,560,0,T_[0],.05)},
  ring:T_=>{tone('triangle',200,1300,.3,.4,.06);tone('sine',1300,170,.75,Math.max(.2,T_[0]-.75),.07)},
  kreuz:T_=>T_.forEach(t=>[.9,.6,.3].forEach((d,i)=>tone('square',700+i*160,700+i*160,t-d,.1,.055))),
  wellen:T_=>T_.forEach((t,i)=>tone('triangle',170*1.3**i,340*1.3**i,t-.55,.5,.08)),
  kegel:T_=>T_.forEach((t,i)=>hiss(260,1700,i?T_[i-1]+.1:0,i?t-T_[i-1]-.1:t,.26,3)),
  regen:T_=>{for(let i=0;i<5;i++)tone('sine',2300-i*150,700,.15+i*.22,.45,.035)},
  ruf:()=>{for(const f of [147,220,294])tone('sawtooth',f*.97,f,0,.9,.03)},
  ansturm:T_=>{let t=0,d=.26;while(t<T_[0]-.05){tone('square',62,52,t,.08,.07);hiss(300,200,t,.09,.05);t+=d;d*=.86}},
  leiter:T_=>T_.forEach((t,i)=>{tone('square',1200+i*180,1200+i*180,t-.3,.05,.045);tone('square',1500+i*180,1500+i*180,t-.15,.05,.045);hiss(3000,5200,t-.12,.12,.08,3)}),
  teilung:T_=>{tone('sawtooth',300,300,0,T_[0]*.9,.04);tone('triangle',300,150,T_[0],T_[1]-T_[0],.11);tone('triangle',300,600,T_[1],T_[2]-T_[1],.11)},
  ueberladen:T_=>T_.forEach((t,i)=>[0,1,2].forEach(j=>tone(['sine','square','triangle'][i],[440,370,520][i]*(1+j*.25),[440,370,520][i]*(1+j*.25),t-.6+j*.18,.14,i===1?.04:.09))),
  klammern:T_=>T_.forEach((t,i)=>{tone('triangle',260+i*130,260+i*130,t-.5,.16,.1);tone('triangle',390+i*195,390+i*195,t-.2,.16,.1)}),
  topologie:T_=>{for(let i=0;i<5;i++)tone('sine',660,660,i*T_[0]/5,.12,.08);tone('sawtooth',220,880,T_[0],T_[1]-T_[0],.045)},
  schichten:T_=>T_.forEach((t,i)=>tone('sine',300*1.22**(i<4?i:7-i),330*1.22**(i<4?i:7-i),t-.35,.3,.09)),
  spezial:T_=>{const f=1+A*.05;[330,415,495].forEach((q,i)=>tone('sine',q*f,q*f,i*.09,.8,.05));T_.forEach(t=>tone('triangle',980*f,980*f,t-.28,.1,.05))}};
const boom=()=>{hiss(900,90,0,.35,.22,.7);tone('sine',125,38,0,.42,.2)},roar=()=>{tone('sawtooth',120,62,0,1,.07);tone('sawtooth',127,66,0,1,.06);hiss(500,180,0,.9,.1,1)};
/* Haltung je Angriff. q Zielwerte (ax/bx Arme vor und zurück, az/bz Arme zur Seite, l0/l1 Beine, lean Oberkörper, tw Drehung, hop Höhe), u Ausholen 0..1, h Nachklang des Einschlags 1..0, i Nummer des Einschlags */
const POSE={
  stampf(q,u,h,i){const n=(i+(h>0?1:0))%2;if(h>.25){q.lean=.22;q.ax=q.bx=.2}else{q[n?'l1':'l0']=-1.7*u;q.az=-.9*u;q.bz=.9*u;q.lean=-.18*u;q.hop=.35*u}},
  spalt(q,u,h){if(h>0){q.ax=q.bx=-.35;q.lean=.5;q.l0=-.5}else{q.ax=q.bx=-.3-2.9*u;q.lean=-.32*u;q.l1=.35*u}},
  nova(q,u,h){if(h>0){q.az=-1.9;q.bz=1.9;q.hop=.5*h;q.lean=-.25}else{q.ax=q.bx=-1.5*u;q.az=.55*u;q.bz=-.55*u;q.lean=.45*u;q.hop=-.35*u;q.roll=u>.5?Math.sin(tA*45)*.03:0}},
  ring(q,u,h){if(h>0){q.az=-1.2;q.bz=1.2;q.lean=.35;q.hop=0}else if(u<.3){q.hop=-.4*u/.3;q.lean=.3*u/.3;q.ax=q.bx=.6}else{q.hop=5*Math.sin((u-.3)/.7*Math.PI);q.ax=q.bx=-3;q.l0=q.l1=.5}},
  kreuz(q,u,h,i){q.az=-1.55;q.bz=1.55;q.ax=q.bx=0;q.tw=(i+u*u)*Math.PI*1.5;q.hop=.25*u},
  wellen(q,u,h,i){if(h>.3){q[i%2?'ax':'bx']=-.3;q.lean=.38}else{q[i%2?'bx':'ax']=-3*u;q.lean=-.15*u}},
  kegel(q,u,h,i){const d=i%2?-1:1;q.ax=q.bx=-1.55;q.az=-.35;q.bz=.35;q.tw=h>0?d*1.3*(1-h*.2):d*(-1.25)*u;if(h>0)q.tw*=-1},
  regen(q,u){q.ax=q.bx=-3.05;q.az=-.35;q.bz=.35;q.lean=-.28;q.roll=Math.sin(tA*30)*.025},
  ruf(q,u,h){if(u<.45&&!h){q.lean=-.35;q.ax=q.bx=-.6}else{q.lean=.35;q.ax=q.bx=.9;q.az=-.7;q.bz=.7;q.roll=Math.sin(tA*40)*.04}},
  ansturm(q,u,h){if(h>0){q.lean=.65;q.ax=q.bx=-1.4}else{q.lean=.5*u;q.ax=q.bx=1*u;q.l1=.2+Math.sin(tA*16)*.6}},
  leiter(q,u,h,i){const k=i%2?'bx':'ax',z=i%2?'bz':'az',s=i%2?1:-1;q[k]=h>.3?-1.5:-1.5-1.4*u;q[z]=s*.5*u;q.lean=h>.3?.35:-.1;q.tw=s*.35*u},
  teilung(q,u,h,i){if(!i){q.ax=q.bx=-3*u;q.lean=-.2*u}else{const d=i%2?-1:1;q.az=-1.5;q.bz=1.5;q.ax=q.bx=-.4;q.tw=d*(h>.3?1.1:-.8*u);q.lean=.15}},
  ueberladen(q,u,h,i){if(i===0){q.ax=q.bx=-1.6;q.az=.5*u;q.bz=-.5*u;q.hop=.4*u}else if(i===1){q.az=-1.55;q.bz=1.55;q.tw=u*u*Math.PI}else{q.hop=2.2*Math.sin(Math.min(1,u)*Math.PI);q.ax=q.bx=-3;q.l0=q.l1=.4}},
  klammern(q,u,h,i){const w=1.7*(1-u);if(h>.35){q.az=.25;q.bz=-.25;q.ax=q.bx=-1.5;q.lean=.3}else{q.az=-w;q.bz=w;q.ax=q.bx=-1.35;q.lean=-.15*(1-u)}},
  topologie(q,u,h,i){if(!i){q.ax=-3;q.bx=-.2;q.tw=u*TAU;q.hop=.3*u}else{q.az=-1.9*u;q.bz=1.9*u;q.hop=1.2*u;q.lean=h>.3?.4:-.2}},
  schichten(q,u,h,i){const v=i<4;q.ax=q.bx=v?-.4-2*(1-u):-1.5-1.4*u;q.lean=v?.35*u:-.35*u;q.hop=.25*Math.sin(u*Math.PI)},
  betaeubt(q){q.lean=.4;q.ax=q.bx=.1;q.hop=-.2;q.roll=Math.sin(tA*3)*.06},
  schild(q){q.az=-1;q.bz=1;q.ax=q.bx=0;q.hop=1.1+Math.sin(tA*1.8)*.18;q.l0=.25;q.l1=.1},
  auftritt(q,u,h,i,c){const t=c.t;if(t<.6){q.hop=17*(1-(t/.6)**2);q.ax=q.bx=-2.8}else if(t<1){q.lean=.45;q.ax=q.bx=-.4;q.hop=0}else POSE.ruf(q,1,0)},
  phase(q){POSE.ruf(q,1,0)}};
Object.assign(POSE,{bits:POSE.regen,schleife:POSE.kreuz,wurzel:POSE.spalt,erben:POSE.ruf,automat:POSE.stampf,pakete:POSE.kegel,hydra:POSE.kegel,tabelle:POSE.wellen,punkte:POSE.regen,kette:POSE.kreuz,stapel:POSE.regen,schluessel:POSE.wellen});
function bossPose(e,dt,es,near){const c=e.cast,D=e.D,q=e.q||(e.q={ax:D.arms,bx:D.arms,az:0,bz:0,l0:0,l1:0,lean:0,tw:0,hop:0,roll:0}),z={ax:D.arms,bx:D.arms,az:0,bz:0,l0:0,l1:0,lean:0,tw:0,hop:0,roll:0};let r=9,u=0;
  if(c){c.t+=dt;let i=0;while(i<c.hits.length&&c.hits[i]<=c.t)i++;const p=i?c.hits[i-1]:0,n=c.hits[i],h=i?Math.max(0,1-(c.t-p)/.4):0;u=n===undefined?0:clamp((c.t-p)/Math.max(.05,n-p),0,1);POSE[c.k](z,u,h,i,c);r=h>0?26:13;if(c.t>(c.hits[c.hits.length-1]||c.end||.9)+.45)e.cast=null}
  else if(e.stunT>0)POSE.betaeubt(z);else if(shd&&shd.e===e)POSE.schild(z);
  else{e.anim+=dt*es*2.8;const sw=Math.sin(e.anim)*.7*(e.castT>0?0:1),hi=near&&e.atk>.55?-Math.sin((1-Math.min(1,e.atk))/.45*Math.PI)*1.5:0;z.l0=sw;z.l1=-sw;z.ax+=sw*.4+hi;z.bx+=-sw*.4+hi;z.hop=Math.abs(sw)*.07}
  if(!c&&Math.abs(q.tw)>Math.PI)q.tw-=TAU*Math.round(q.tw/TAU);
  for(const k in z)q[k]+=(z[k]-q[k])*Math.min(1,dt*(k==='hop'&&c?30:r));
  e.arms[0].rotation.set(q.ax,0,q.az);e.arms[1].rotation.set(q.bx,0,q.bz);e.legs[0].rotation.x=q.l0;e.legs[1].rotation.x=q.l1;e.body.position.y=0;e.hop=q.hop;e.g.rotation.order='YXZ';e.g.rotation.x=q.lean;e.g.rotation.z=q.roll;e.g.rotation.y+=q.tw;
  /* Leuchten in den Händen: wächst beim Ausholen, in der Farbe des Angriffs */
  if(!e.hg)e.hg=e.arms.map(a=>{const s=glow(0xffffff,1,.9);s.position.set(0,-.85,.12);a.add(s);return s});
  const on=c&&u>0&&c.k!=='auftritt'&&c.k!=='phase';for(const s of e.hg){s.visible=!!on;if(on){s.material.color.setHex(atkC(c.k));s.scale.setScalar(.5+1.7*u+Math.sin(tA*30)*.12)}}
  if(on&&R()<.5){const w=new V3();e.arms[R()<.5?0:1].localToWorld(w.set(0,-.85,.1));spark(w,atkC(c.k),1,1.2,{up:c.k==='regen'?7:1.5,grav:-1,life:.5,size:.14})}
  if(e.au)e.au.rotation.y+=dt*(1.2+e.ph*.8)}
/* Durchsichtige Kopie des Bosses (Vererbung) */
function bGhost(e,x,z,life){const gr=new T.Group(),m=new T.MeshBasicMaterial({color:atkC('erben'),transparent:true,opacity:.3,depthWrite:false,toneMapped:false});e.pm.forEach((p,i)=>{const q=new T.Mesh(p.geometry,m);q.position.copy(p.position);q.scale.copy(p.scale);if(i>2)q.rotation.x=-2.8;gr.add(q)});gr.position.set(x,ht(x,z),z);gr.rotation.y=toP({x,z});
  addFx(gr,life,(o,k)=>{m.opacity=.28*Math.min(1,k*5);o.children.slice(3).forEach(a=>a.rotation.x=k*life<.4?-.4:-2.8)},'geo')}
/* Risse im Boden: rein optisch, verblassen nach zwei Sekunden */
const CRG={};function crackG(sh,a,b,w){const key=[sh,a.toFixed(1),(b||0).toFixed(1),w].join();if(CRG[key])return CRG[key];const P_=[],I=[],seg=(x0,z0,x1,z1,w0,w1)=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,o=P_.length/3;P_.push(x0+nx*w0,0,z0+nz*w0,x0-nx*w0,0,z0-nz*w0,x1+nx*w1,0,z1+nz*w1,x1-nx*w1,0,z1-nz*w1);I.push(o,o+1,o+2,o+1,o+3,o+2)},
    zig=(x,z,r,L,n)=>{for(let i=0;i<n;i++){const q=r+rand(-.55,.55),x2=x+Math.sin(q)*L/n,z2=z+Math.cos(q)*L/n;seg(x,z,x2,z2,w*(1-i/n),w*(1-(i+1)/n));if(i&&R()<.5){const v=q+(R()<.5?1:-1)*.9;seg(x2,z2,x2+Math.sin(v)*L/n*.7,z2+Math.cos(v)*L/n*.7,w*.5,.01)}x=x2;z=z2}};
  if(sh==='c')for(let i=0;i<7;i++)zig(0,0,i/7*TAU+rand(-.2,.2),a*.95,3);else if(sh==='o')for(let i=0;i<14;i++){const r=i/14*TAU;zig(Math.sin(r)*b,Math.cos(r)*b,r,Math.min(6,a-b),3)}else if(sh==='k')for(let i=-2;i<3;i++)zig(0,0,i/2*b*.85,a*.95,6);else{zig(0,-b/2,0,b,Math.max(3,Math.round(b/3)));zig(a*.2,-b/2,0,b*.7,Math.max(2,Math.round(b/4)))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setIndex(I);return CRG[key]=g}
/* Brocken, die aus dem Boden brechen und wieder versinken */
let SPN=0;function spikes(L,col){const n=gfxHi()?1:2,g=new T.Group(),st=mat(AREAS[A].rock[0]),gl=mat(col,1);/* nichts direkt vor der Kamera */L=L.filter(([x,z],i)=>i%n===0&&Math.hypot(x-P.x,z-P.z)>4.5).slice(0,Math.max(0,60-SPN));if(!L.length)return;for(const [i,[x,z,hh]] of L.entries()){const s=rand(.35,.6),m=new T.Mesh(NST?KRU:BOX,i%3?st:gl);m.scale.set(NST?s*1.5:s,NST?hh*1.3:hh,NST?s*1.5:s);m.position.set(x,ht(x,z)+hh*.3,z);m.rotation.set(rand(-.35,.35),R()*3,rand(-.35,.35));g.add(m)}
  SPN+=L.length;addFx(g,.95,(o,k)=>{const t=1-k;o.position.y=t<.1?-1.8*(1-t/.1):t>.55?-2.2*((t-.55)/.45):0},true);later.push({t:.9,f:()=>SPN-=L.length})}
function bossHit(h){const col=atkC(h.k),low=!FLAT,W=(lx,lz)=>[h.x+lx*Math.cos(h.rot)+lz*Math.sin(h.rot),h.z-lx*Math.sin(h.rot)+lz*Math.cos(h.rot)],L=[];
  for(const [w,cc,op,y] of [[.34,0x0a0608,.75,.05],[.13,col,.95,.07]]){const m=new T.Mesh(crackG(h.shape,h.a,h.b,w),TMAT(cc,op));m.material.depthTest=!low;m.renderOrder=1;m.position.set(h.x,ht(h.x,h.z)+y,h.z);m.rotation.y=h.rot;addFx(m,2.2,(o,k)=>{o.material.opacity=op*Math.min(1,k*1.6)},'geo')}
  if(h.shape==='c'){const n=h.a>4?12:6;for(let i=0;i<n;i++){const a=i/n*TAU+R()*.4,d=h.a*rand(.35,.85);L.push([h.x+Math.sin(a)*d,h.z+Math.cos(a)*d,rand(.9,1.9)])}ring(h.x,h.z,h.a*1.25,col,.4,true)}
  else if(h.shape==='o'){for(let i=0;i<18;i++){const a=i/18*TAU,d=Math.min(h.b+rand(1,6),h.a);L.push([h.x+Math.sin(a)*d,h.z+Math.cos(a)*d,rand(1,2)])}ring(h.x,h.z,h.a,col,.6,true)}
  else if(h.shape==='k'){for(let d=2;d<h.a;d+=2.2)for(const q of [-.6,0,.6])if(R()<.8)L.push([h.x+Math.sin(h.rot+q*h.b)*d,h.z+Math.cos(h.rot+q*h.b)*d,rand(.8,1.8)])}
  else{const n=Math.min(14,Math.max(3,Math.round(h.b/2)));if(!h.pk)for(let i=0;i<n;i++)L.push([...W(rand(-.32,.32)*h.a,(i+.5)/n*h.b-h.b/2),rand(.9,2)]);
    else{const p=new T.Group();p.add(new T.Mesh(NST?KRU:BOX,mat(col,1)),glow(col,6,.8));p.children[0].scale.set(1.8,1.8,1.8);const [x0,z0]=W(0,-h.b/2),[x1,z1]=W(0,h.b/2);addFx(p,.4,(o,k)=>{o.position.set(x1+(x0-x1)*k,1.4,z1+(z0-z1)*k);o.rotation.y=k*9;spark(o.position,col,2,2,{life:.4,size:.16})},true)}}
  spikes(L.filter(([x,z])=>Math.abs(x)<AX&&Math.abs(z)<AZ),col);if(!(tA-bossHit.t<.12)){bossHit.t=tA;boom()}}
/* Kurzer Rat je Angriff: steht während des Angriffs in der Zielzeile und nach einem Tod bei der Archivarin */
const BHINT={stampf:'raus aus den Kreisen laufen',spalt:'seitlich aus dem Streifen gehen',nova:'Abstand zum Boss halten',ring:'ganz nah an den Boss, in den grünen Kreis',kreuz:'zwischen die Streifen stellen, sie kommen zweimal',
  wellen:'erst Abstand halten, nach jedem Knall in den grünen Bereich nachrücken',kegel:'seitlich aus dem Fächer laufen',regen:'in Bewegung bleiben',ruf:'die Helfer zuerst besiegen',ansturm:'seitlich aus der Bahn gehen',
  bits:'erst weg von den Feldern mit 1, danach weg von den Feldern mit 0',schleife:'in die Lücken zwischen den Strahlen, die zweite Runde kommt versetzt',wurzel:'seitlich weg von den Ästen, sie verzweigen sich nach außen',erben:'drei Fächer nacheinander: erst der Boss, dann seine Kopien',automat:'den Kreisen ausweichen und dann in den grünen Zustand laufen',
  pakete:'zwischen die Leitungen stellen, erst in der einen Richtung, dann quer dazu',hydra:'dorthin laufen, wo es gerade eingeschlagen ist',tabelle:'erst raus aus den Zeilen, dann raus aus den Spalten',punkte:'immer weiterlaufen, er zielt dorthin, wo du gerade stehst',
  kette:'weg von der Linie zwischen den beiden, danach in die Mitte',stapel:'nach außen und gleich wieder in die Mitte, der große Kreis kommt zum Schluss noch einmal',schluessel:'auf den Streifen laufen, der gerade eingeschlagen ist',
  leiter:'zwischen die Leiterbahnen stellen, sie knicken im rechten Winkel ab',teilung:'erst weg vom Pivot, dann immer auf die Seite ohne Markierung',ueberladen:'raus aus dem Kreis, dann neben das Kreuz, zum Schluss in den grünen Ring',klammern:'in der Mitte warten, dann nach außen, sobald die äußeren Klammern eingeschlagen sind',topologie:'erst innen im Ring bleiben, dann zwischen die Strahlen des Sterns',schichten:'in die Lücken zwischen den Kreisen, auf dem Rückweg sind die Lücken dran'};
/* Angriffe, die auf den Standort der Spielfigur zielen: Sie treffen auch, wer auf Abstand bleibt */
const AIMED=['stampf','spalt','regen','ansturm','kegel'];
const BATKN={stampf:'Stampfer',spalt:'Spaltschlag',nova:'Druckkreis',ring:'Ringwelle',kreuz:'Kreuzfeuer',wellen:'Wellen',kegel:'Fächer',regen:'Meteorregen',ruf:'Verstärkung',ansturm:'Ansturm',bits:'Bitmuster',schleife:'Schleifendurchlauf',wurzel:'Wurzelschlag',erben:'Vererbung',automat:'Zustandswechsel',pakete:'Paketsturm',hydra:'Hash-Biss',tabelle:'Kreuztabelle',punkte:'Auswendiglernen',kette:'Join-Schlag',stapel:'Aufrufstapel',schluessel:'Verschiebung',leiter:'Leiterbahn',teilung:'Pivot-Teilung',ueberladen:'Überladung',klammern:'Klammergriff',topologie:'Ring und Stern',schichten:'Vorwärts und zurück'};
/* In anderen Fächern heißen Angriffe und Gegnerarten nicht nach Informatik */
const BATG={bits:'Blockmuster',schleife:'Kreislauf',erben:'Ableger',automat:'Wechselschritt',pakete:'Geschosshagel',hydra:'Hydra-Biss',tabelle:'Gittermuster',punkte:'Punktregen',kette:'Kettenschlag',stapel:'Stapelschlag',schluessel:'Drehschlag',leiter:'Blitzbahn',teilung:'Teilung',ueberladen:'Dreifachschlag',klammern:'Zangengriff',topologie:'Ring und Stern',schichten:'Vor und zurück'},batN=k=>grund()&&BATG[k]||BATKN[k],BHIG={bits:'raus aus den markierten Feldern, danach sind die anderen Felder dran',automat:'den Kreisen ausweichen und dann in den grünen Kreis laufen',pakete:'zwischen die Bahnen stellen, erst in der einen Richtung, dann quer dazu',leiter:'zwischen die Bahnen stellen, sie knicken im rechten Winkel ab',teilung:'erst weg von der Mitte, dann immer auf die Seite ohne Markierung'},batH=k=>grund()&&BHIG[k]||BHINT[k];
/* Angriffe je Akt-Boss: Phase 1, dazu ab 66 % Leben, dazu ab 33 % Leben */
const BOSSKIT=byPlan([[['stampf','spalt'],['nova','ring','kegel'],['regen','ruf']],
  [['wellen','spalt','stampf'],['kreuz','ruf','kegel'],['regen','ansturm']],
  [['kegel','stampf','ruf'],['ring','nova','spalt'],['regen','kreuz']],
  [['spalt','kreuz','stampf'],['ruf','kegel','wellen'],['ansturm','regen']],
  [['ring','nova','stampf'],['kreuz','ansturm','spalt'],['wellen','regen','ruf']],
  [['spalt','ansturm','kegel'],['wellen','ruf','stampf'],['kreuz','regen']],
  [['kegel','regen','spalt'],['ruf','ring','nova'],['kreuz','wellen','ansturm']],
  [['kreuz','stampf','ring'],['nova','kegel','ruf'],['wellen','ansturm','regen']],
  [['wellen','kegel','spalt'],['ansturm','kreuz','ruf'],['ring','nova','regen','stampf']]]);
const MINIKIT=['kegel','nova','ring','wellen','kegel'];
const bossKit=e=>e.boss==='mini'?['stampf','spalt'].concat(A>0||Z>=2||run.atlas?[MINIKIT[Z%MINIKIT.length]]:[]):BOSSKIT[A].slice(0,e.ph+1).flat();
function bossAct(e,force){/* s streckt die Vorwarnzeiten: die ersten beiden Akte sind gemächlicher */const s=run.atlas?1:A===0?1.35:A===1?1.15:1,kit=bossKit(e);let c=kit.filter(k=>k!==e.lastK);if(!c.length)c=kit;
  /* Wer weit weg steht, wird öfter gezielt angegriffen. Sonst wären Akt-Bosse für Fernkämpfer harmlos. */
  const far=Math.hypot(P.x-e.g.position.x,P.z-e.g.position.z)>9,aim=(raid&&(c=c.filter(k=>k!=='ruf')),c).filter(k=>AIMED.includes(k)),sig=e.boss==='act'&&!shd&&(e.sigN=(e.sigN??2)-1)<0;
  let k=force||(sig?raid&&(raid.sg=!raid.sg)?raid.R.atk:BSIG[A]:shd?pick(['stampf','spalt']):pick(far&&aim.length&&R()<.6?aim:c));if(sig&&!force)e.sigN=3;if(k==='ruf'&&enemies.filter(m=>m.add&&!m.dead).length>=6)k='stampf';
  const n0=hz.length,cs=e.cast={k,t:0,hits:[]};e.lastK=k;curAtk=k;e.hx=null;const ct=BATK[k](e,s);curAtk='';
  cs.hits=e.hx||[...new Set(hz.slice(n0).map(h=>+h.t.toFixed(2)))].sort((a,b)=>a-b);if(!cs.hits.length)cs.hits=[.75];
  /* Beim Ausholen dreht sich der Boss nicht mehr mit: Er schaut dorthin, wo er zuschlägt */if(['spalt','kegel','ansturm','wurzel','erben','leiter','teilung','klammern','schichten'].includes(k))cs.rot=toP(e.g.position);
  e.castT=Math.max(ct,cs.hits[0]+.2);(BSND[k]||BSND.spezial)(cs.hits);const p=e.g.position,col=atkC(k);if(BSIG.includes(k)||raid&&k===raid.R.atk){ring(p.x,p.z,7,col,.5,true);puff(chest(e),col,6,.4)}
  bossHint={k,t:tA+Math.max(e.castT,cs.hits[cs.hits.length-1])+.4};e.bt=e.boss==='mini'?2.8*s:[2.4,1.9,1.4][e.ph]*(s>1?1.1:1)}
/* Angekündigte Flächen verpuffen: bei Schild, Betäubung und Sieg */
function bossStop(e){e.cast=null;for(const h of hz)if(h.tele){h.dmg=0;h.t=Math.min(h.t,.05)}}
/* Splitter, die um den Boss kreisen: je Phase mehr */
function bossAura(e){if(e.au)e.g.remove(e.au);const g=e.au=new T.Group(),n=e.ph*4,c=AREAS[A].cry;for(let i=0;i<n;i++){const a=i/n*TAU,m=new T.Mesh(NST?KRU:BOX,mat(c,1));m.scale.set(.22,.7,.22);m.position.set(Math.sin(a)*2.3,1.6+Math.sin(a*2)*.7,Math.cos(a)*2.3);m.rotation.set(.4,a,.3);g.add(m)}if(e.ph>1){const s=glow(0xff3b2f,7,.35);s.position.y=1.8;g.add(s)}e.g.add(g)}
/* ---------- Schild-Aufgaben der Akt-Bosse ----------
   Bei 66 % und 33 % Leben schützt sich der Boss. Am Boden erscheinen Platten mit Antworten zur Aufgabe, die oben steht. Zwei richtige zerbrechen den Schild.
   Jede Funktion baut eine neue Aufgabe zum Thema des Bosses: q Frage, o Antworten, r richtige Antwort, w Erklärung */
const rint=(a,b)=>a+Math.floor(R()*(b-a+1));
const REL={'erbt von':[['Auto','Fahrzeug'],['Hund','Tier'],['Lehrkraft','Person'],['Kreis','Figur']],'hat ein':[['Auto','Motor'],['Haus','Dach'],['Smartphone','Display'],['Klasse','Klassenraum']],
  'ist Oberklasse von':[['Fahrzeug','Auto'],['Tier','Hund'],['Person','Lehrkraft'],['Figur','Kreis']],'ist Objekt von':[['mein_auto','Auto'],['rex','Hund'],['frau_kurz','Lehrkraft'],['konto_7','Konto']]},
  RELW={'erbt von':(a,b)=>`Jeder Gegenstand der Art ${a} ist auch ein ${b}: Das ist Vererbung.`,'hat ein':(a,b)=>`${b} ist ein Teil von ${a}, keine Unterart: Das ist ein Attribut.`,
  'ist Oberklasse von':(a,b)=>`${b} ist der speziellere Begriff und erbt von ${a}.`,'ist Objekt von':(a,b)=>`${a} ist ein einzelnes Exemplar, die Klasse ${b} ist der Bauplan.`};
const SQLQ=[['WHERE','nur Personen aus Klasse 11 anzeigen','WHERE wählt Zeilen aus.'],['WHERE','nur Noten besser als 3 anzeigen','WHERE wählt Zeilen aus.'],['ORDER BY','Namen alphabetisch sortieren','ORDER BY sortiert das Ergebnis.'],['ORDER BY','die neuesten Einträge zuerst zeigen','ORDER BY … DESC sortiert absteigend.'],
  ['GROUP BY','die Anzahl je Klasse zählen','GROUP BY fasst Zeilen zu Gruppen zusammen.'],['GROUP BY','den Durchschnitt je Fach berechnen','GROUP BY fasst Zeilen zu Gruppen zusammen.'],['JOIN','zwei Tabellen über den Fremdschlüssel verbinden','JOIN … ON verbindet Tabellen.'],['JOIN','Schüler mit ihren Kursen aus einer zweiten Tabelle zeigen','JOIN … ON verbindet Tabellen.']];
const BTASK=byPlan([
  ()=>{const a=rint(0,1),b=rint(0,1),c=rint(0,1),n=a+b+c,f=(u,v)=>'S = '+u+', Ü = '+v;return {q:`Volladdierer: A = ${a}, B = ${b}, Übertrag-Eingang = ${c}. Was kommt heraus? (S Summe, Ü Übertrag)`,o:[f(0,0),f(1,0),f(0,1),f(1,1)],r:f(n%2,n>>1),w:`${a} + ${b} + ${c} = ${n}, binär ${n>>1}${n%2}: Übertrag ${n>>1}, Summe ${n%2}.`}},
  ()=>{const k=rint(5,12),v=rint(0,3);if(v===0)return {q:`i = 1\nwhile i < ${k}:\n    print(i)\n    ???\nWelche Zeile verhindert die Endlosschleife?`,o:['i = i + 1','i = i - 1','i = 1','print(i)'],r:'i = i + 1',w:`i < ${k} wird nur dann falsch, wenn i wächst.`};
    if(v===1)return {q:`n = ${k}\nwhile n > 0:\n    print(n)\n    ???\nWelche Zeile verhindert die Endlosschleife?`,o:['n = n - 1','n = n + 1','n = '+k,'print(n)'],r:'n = n - 1',w:'n > 0 wird nur dann falsch, wenn n kleiner wird.'};
    if(v===2)return {q:'x = 1\nwhile x != 6:\n    ???\nWelche Zeile verhindert die Endlosschleife?',o:['x = x + 1','x = x + 2','x = x - 1','x = 1'],r:'x = x + 1',w:'Nur mit + 1 trifft x genau die 6. Mit + 2 geht es 1, 3, 5, 7 an der 6 vorbei.'};
    const a=rint(2,4),b=a+rint(3,6);return {q:`for i in range(${a}, ${b}):\n    print(i)\nWie oft läuft die Schleife?`,o:[b-a-1,b-a,b-a+1,b].map(x=>x+'-mal'),r:b-a+'-mal',w:`range(${a}, ${b}) zählt von ${a} bis ${b-1}, das sind ${b-a} Durchläufe.`}},
  ()=>{const m=rint(45,55),l=rint(20,30),g=rint(70,80);let x;do x=rint(5,95);while([m,l,g].includes(x));const p=x<m?l:g;return {q:`Suchbaum: Wurzel ${m}, links darunter ${l}, rechts darunter ${g}. Wohin kommt die ${x}?`,o:['links unter '+l,'rechts unter '+l,'links unter '+g,'rechts unter '+g],r:(x<p?'links':'rechts')+' unter '+p,w:`${x} ${x<m?'<':'>'} ${m}: nach ${x<m?'links':'rechts'}. ${x} ${x<p?'<':'>'} ${p}: ${x<p?'links':'rechts'} unter ${p}.`}},
  ()=>{const k=pick(Object.keys(REL)),[a,b]=pick(REL[k]);return {q:`Was passt in die Lücke?  ${a} … ${b}`,o:Object.keys(REL),r:k,w:RELW[k](a,b)}},
  ()=>{const [a,b]=R()<.5?['a','b']:['b','a'],D={q0:{[a]:'q1',[b]:'q0'},q1:{[a]:'q2',[b]:'q0'},q2:{[a]:'q2',[b]:'q2'}};let w='',z='q0',t='q0';for(let i=rint(3,4);i>0;i--){const c=pick(['a','b']);w+=c;z=D[z][c];t+=` –${c}→ ${z}`}
    return {q:`Start q0.  q0 –${a}→ q1,  q0 –${b}→ q0,  q1 –${a}→ q2,  q1 –${b}→ q0,  q2 ist der Fangzustand.\nWo endet das Wort ${w}?`,o:['q0','q1','q2'],r:z,w:t+(z==='q2'?'. Aus dem Fangzustand führt kein Weg heraus.':'.')}},
  ()=>{const n=rint(1,9),x=rint(20,200),O=['direkt zum Empfänger','ans Standardgateway','an alle im Netz','an mich selbst'],k=pick([0,1,1,0,2,3]),t=[`192.168.${n}.${rint(2,19)}`,pick([`10.0.${n}.7`,`192.168.${n+10}.${x}`,'93.184.215.14']),`192.168.${n}.255`,'127.0.0.1'][k];
    return {q:`Dein Rechner: 192.168.${n}.${x}, Maske /24. Ein Paket geht an ${t}. Wohin wird es geschickt?`,o:O,r:O[k],w:[`${t} beginnt auch mit 192.168.${n}, liegt also im eigenen Netz.`,`${t} liegt in einem anderen Netz, dorthin leitet das Standardgateway weiter.`,'Die letzte Adresse des Netzes (.255) ist die Broadcast-Adresse.','127.0.0.1 ist immer der eigene Rechner (localhost).'][k]}},
  ()=>{const m=pick([5,7]),x=rint(11,59),h=x%m;return {q:`Die Hydra benutzt die Hashfunktion h(x) = x mod ${m}. Welchen Hashwert hat ${x}?`,o:[h,...shuffle([...Array(m).keys()].filter(v=>v!==h)).slice(0,3)].map(String),r:String(h),w:`${x} = ${Math.floor(x/m)} · ${m} + ${h}, der Rest ist ${h}.`}},
  ()=>{const [k,t,w]=pick(SQLQ);return {q:`SQL: Du willst ${t}. Welcher Befehl gehört dazu?`,o:['WHERE','ORDER BY','GROUP BY','JOIN'],r:k,w}},
  ()=>{if(R()<.5){const [a,b,r,w]=pick([[99,61,'Overfitting','Im Training fast perfekt, bei neuen Daten schwach: Das Modell hat auswendig gelernt.'],[97,58,'Overfitting','Der große Abstand zwischen Training und Test verrät das Auswendiglernen.'],[56,54,'Underfitting','Schon im Training schwach: Das Modell ist zu einfach.'],[93,91,'gutes Modell','Beide Werte sind hoch und liegen nah beieinander.']]);
      return {q:`Ein Modell erkennt im Training ${a} % richtig, bei neuen Testdaten ${b} %. Was liegt vor?`,o:['Overfitting','Underfitting','gutes Modell'],r,w}}
    const x1=rint(0,2),x2=rint(1,2),w1=rint(1,4),w2=rint(-2,2)||3,n=x1*w1+x2*w2,O=new Set([n,x1*w1-x2*w2,x1+x2+w1+w2]);let k=1;while(O.size<4)O.add(n+k++);
    return {q:`Neuron: Eingaben ${x1} und ${x2}, Gewichte ${w1} und ${w2}. Wie groß ist die gewichtete Summe?`,o:[...O].map(String),r:String(n),w:`${x1} · ${w1} + ${x2} · ${w2<0?'('+w2+')':w2} = ${n}`}}]);
/* Reihenfolgen fürs Ablaufen: [Aufgabe, Reihenfolge, Merksatz, Begriffe die nicht dazugehören] */
const BORD=byPlan([
  ()=>{if(R()<.6){const L=shuffle([1,2,3,4,5,6,7,8,9,10,12]).slice(0,4).sort((a,b)=>a-b);return ['Laufe die Binärzahlen der Größe nach ab, die kleinste zuerst.',L.map(n=>n.toString(2)),L.map(n=>n.toString(2)+' = '+n).join(', ')+'.']}return ['Laufe die Speichergrößen ab, die kleinste zuerst.',['Bit','Byte','Kilobyte','Megabyte'],'8 Bit sind 1 Byte, 1000 Byte sind 1 Kilobyte, 1000 Kilobyte sind 1 Megabyte.']},
  ()=>{if(R()<.5)return ['Laufe die Laufzeiten ab, die mit dem kleinsten Aufwand zuerst.',['log n','n','n · log n','n²'],'Für große n gilt: log n < n < n · log n < n².'];const a=rint(1,4),L=[...Array(7).keys()].map(i=>a+i*3),t=pick([0,2,4,6]),w=[3,t<3?1:5,t].map(i=>L[i]);return [`Sortierte Liste: ${L.join(', ')}. Laufe die Zahlen ab, die die binäre Suche nach ${L[t]} prüft.`,w.map(String),`Erst die Mitte ${w[0]}, dann die Mitte der passenden Hälfte: ${w[1]}, dann ${w[2]}.`,L.filter(x=>!w.includes(x)).slice(0,2).map(String)]},
  ()=>pick([['A, B und C kommen nacheinander auf einen Stapel. Laufe sie so ab, wie sie wieder heruntergenommen werden.',['C','B','A'],'Stapel: Was zuletzt hinaufkam, kommt zuerst herunter (LIFO).'],['X, Y und Z stellen sich nacheinander in eine Schlange. Laufe sie so ab, wie sie an die Reihe kommen.',['X','Y','Z'],'Schlange: Wer zuerst kommt, ist zuerst dran (FIFO).'],['Suchbaum: Wurzel 50, darunter 30 und 70, unter der 30 stehen 20 und 40. Laufe den Weg zur 40 ab.',['50','30','40'],'40 < 50: nach links zur 30. 40 > 30: nach rechts zur 40.',['70','20']]]),
  ()=>pick([['Laufe vom Allgemeinen zum Speziellen.',['Lebewesen','Tier','Hund','Dackel'],'Oben steht die allgemeinste Oberklasse, jede Unterklasse ist spezieller.'],['Du hast eine Datei geändert. Laufe die Git-Befehle bis zum Hochladen ab.',['git add','git commit','git push'],'add merkt vor, commit speichert, push lädt hoch.',['git clone']]]),
  ()=>pick([['Laufe die Schritte ab, in denen ein Compiler ein Programm übersetzt.',['Quelltext lesen','Token bilden','Syntaxbaum bauen','Code erzeugen'],'Der Scanner bildet Token, der Parser den Syntaxbaum, danach entsteht der Code.'],['Grammatik: S → aS | b. Laufe die Ableitung von aab ab.',['S','aS','aaS','aab'],'S ⇒ aS ⇒ aaS ⇒ aab.',['aSb']]]),
  ()=>pick([['Laufe die Schichten des TCP/IP-Modells von unten nach oben ab.',['Netzzugang','Internet','Transport','Anwendung'],'Unten das Netz, dann IP, dann TCP oder UDP, oben Dienste wie HTTP.'],['Du öffnest eine Webseite. Laufe ab, was nacheinander passiert.',['DNS-Anfrage','TCP-Verbindung','HTTP-Anfrage','HTTP-Antwort'],'Erst die IP-Adresse finden, dann verbinden, dann fragen, dann kommt die Seite.']]),
  ()=>{if(R()<.35)return ['Eine Nachricht wird signiert. Laufe die Schritte ab.',['Hashwert bilden','Hashwert signieren','Nachricht senden','Signatur prüfen'],'Signiert wird der Hashwert mit dem privaten Schlüssel, geprüft wird mit dem öffentlichen.'];const w=pick(['HUT','RAD','TOR','ZUG','BUS']),k=rint(1,5),z=c=>String.fromCharCode((c.charCodeAt(0)-65+k)%26+65),r=[...w].map(z),x=shuffle([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>!r.includes(c))).slice(0,2);return [`Verschlüssele ${w} mit Caesar, Verschiebung ${k}. Laufe die Buchstaben des Geheimtexts ab.`,r,`${w} wird zu ${r.join('')}: Jeder Buchstabe rückt ${k===1?'eine Stelle':k+' Stellen'} weiter.`,x]},
  ()=>pick([['Laufe die Teile einer SQL-Abfrage in der richtigen Reihenfolge ab.',['SELECT','FROM','WHERE','ORDER BY'],'SELECT Spalten FROM Tabelle WHERE Bedingung ORDER BY Spalte.'],['So entsteht eine Datenbank. Laufe die Schritte ab.',['ER-Modell zeichnen','Tabellen anlegen','Daten eintragen','Daten abfragen'],'Erst modellieren, dann Tabellen anlegen und füllen, dann abfragen.']]),
  ()=>pick([['So entsteht ein KI-Modell. Laufe die Schritte ab.',['Daten sammeln','Modell trainieren','Modell testen','Modell einsetzen'],'Getestet wird vor dem Einsatz, und zwar mit Daten, die das Modell noch nicht kennt.'],['Wasserfallmodell: Laufe die Phasen ab.',['Analyse','Entwurf','Umsetzung','Test'],'Im Wasserfallmodell beginnt eine Phase erst, wenn die vorige fertig ist.']])]);
/* Nach zwei Niederlagen gegen denselben Boss reicht eine richtige Antwort je Schild (beim Einsammeln drei statt vier Begriffe).
   Drei Arten wechseln sich ab: plat zwei Fragen mit Antwort-Platten, sam passende Begriffe einsammeln, ord Platten in der richtigen Reihenfolge ablaufen.
   Fehler kosten kein Leben, aber der Boss heilt sich um 5 %, höchstens zweimal je Schild. */
/* eine Frage je Schild: Der Kampf soll die Hauptsache bleiben */
const PLR=2.4,pzN=()=>1,PZM=['plat','sam','ord'],PZT={plat:'Stell dich auf die Platte mit der richtigen Antwort',sam:'Bleib kurz auf allem stehen, was passt',ord:'Lauf die Platten in der richtigen Reihenfolge ab',paar:'Stell dich nacheinander auf zwei Werte, die zusammenpassen'};let shd=null,pzForce='';
function pzBub(r,c=0x3f9fff,w=0x9fe3ff){const b=new T.Group();b.add(new T.Mesh(new T.SphereGeometry(r,20,14),ADD(c,.2)),new T.Mesh(new T.IcosahedronGeometry(r*1.04,1),new T.MeshBasicMaterial({color:w,wireframe:true,transparent:true,opacity:.55,toneMapped:false})));scene.add(b);return b}
const bubFree=b=>{scene.remove(b);b.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})};
function pzStart(e){bossStop(e);const sl=mech().schild,ver=verArt(),m=pzForce||e.ph===1&&ver||(sl?run.atlas?pick(sl):sl[(ver?A:A*2+e.ph-1)%sl.length]:run.atlas?pick(PZM):PZM[(A+e.ph-1)%3]);shd={e,m:pzArt(m),n:0,heal:0,plates:[],why:'',wt:0,wait:0,last:'',need:pzN()};e.immT=1e9;e.castT=4;if(verOn()){shd.sb=pzBub(e.h*.72);if(verStart())return}pzTask();if(!raid&&!kamOn())zeigWie('s_'+shd.m,()=>{},{n:'Schild des Bosses',s:['Solange der Schild steht, kannst du den Boss nicht verletzen.',WIES[shd.m],shd.need>1?`Nach ${shd.need} ${{plat:'richtigen Antworten',sam:klein()?'gefundenen Aufgaben':'gefundenen Begriffen',ord:'richtigen Schritten',paar:'richtigen Paaren'}[shd.m]} zerbricht der Schild.`:'Danach zerbricht der Schild.']},'Bei einem Fehler heilt sich der Boss ein wenig. Danach geht es weiter.');
  shd.sb=shd.sb||pzBub(e.h*.72);
  if(!C.seen.plate){C.seen.plate=1;openPick(e.bn+' schützt sich',kurzT('Solange der Schild steht, kannst du den Boss nicht verletzen.\n\nOben steht eine Aufgabe. Stell dich am Boden auf die richtigen Platten, dann zerbricht der Schild.\n\nLass dir Zeit: Solange greift der Boss seltener an. Kommst du nicht weiter, bekommst du einen Tipp.','Der Boss hat einen Schild. Oben steht eine Aufgabe.\n\nStell dich auf die Platte mit der richtigen Antwort. Dann geht der Schild kaputt.').replace(/Stell dich auf die Platte mit der richtigen Antwort\./,m=>shd.m==='plat'?m:shd.m==='paar'&&PAK().plus?'Stell dich auf eine Zahl und dann auf eine zweite. Zusammen sollen sie das Ziel ergeben.':WIES[shd.m]),[{n:'Verstanden',r:2,f:closePick}])}}
function pzRaid(m,gen,need,x){const e=raid.e;bossStop(e);shd={e,m,gen,need,n:0,heal:raid.heal||0,plates:[],why:'',wt:0,wait:0,last:'',...x};e.immT=1e9;e.castT=2;pzTask();shd.sb=pzBub(e.h*.72)}
function pzClear(){if(shd){shGold(shd);shd.tS=0;shd.tp='';for(const p of shd.plates)pzFree(p);shd.plates=[]}}
function pzFree(p){scene.remove(p.g);p.g.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}
function pzEnd(){pzClear();if(enc&&enc.boss)endEnc();if(shd&&shd.sb)bubFree(shd.sb);if(shd&&shd.ex){exLeer(shd);scene.remove(shd.ex)}shd=null}
/* Eine Platte am Boden mit Schild darüber. arm: zählt erst, wenn man nicht schon beim Erscheinen darauf steht */
function pzPlate(o,q,Rr,c=0x1f6fb0,an){const g=new T.Group(),flat=(geo,m,y)=>{const me=new T.Mesh(geo,m);me.rotation.x=-Math.PI/2;me.position.y=y;me.renderOrder=2;g.add(me);return me};
  const bg=flat(new T.CircleGeometry(Rr,36),TMAT(c,an===undefined?.55:.62),.1),fill=flat(new T.CircleGeometry(Rr,36),TMAT(0x8fe6ff,.75),.12);flat(new T.RingGeometry(Rr-.22,Rr,40),TMAT(0xffffff,.95),.14);if(an!==undefined)antLicht(g,an,Rr);
  const lb=tafel(o,an),ls=lb.scale.clone();lb.position.y=2.5;lb.renderOrder=6;g.add(lb);g.position.set(q.x,ht(q.x,q.z),q.z);scene.add(g);fill.scale.setScalar(.001);
  return {...q,o,g,bg,fill,lb,ls,an,c0:c,r:Rr,t:0,arm:Math.hypot(P.x-q.x,P.z-q.z)>Rr}}
const samL=(q,n)=>shuffle([...shuffle([...q.r]).slice(0,n).map(o=>({o,ok:true})),...shuffle([...q.f]).slice(0,3).map(([o,y])=>({o,ok:false,y}))]);
/* Reihenfolgen, die auf Platten passen. Fehlt dem Paket eine Aufgabenart, kommen Fragen dran. */
const pzOrd=()=>tkAll('ord').filter(t=>!t.c&&t.z.length<=6&&t.z.every(x=>x.length<=26)),paarL=()=>(mech().paar||[]).filter(([i,u])=>tkIn(i,u)),pzArt=m=>VER[m]?m:m==='paar'?mech().schild&&(!mech().paar||paarL().length)?m:'plat':!grund()||m==='plat'||(m==='sam'?tkAll('sam'):pzOrd()).length?m:'plat';
/* Zahlenpaare: zwei Paare ergeben die Zahl s, zwei weitere Zahlen passen zu keiner anderen */
function paarT(){const E=mech().paar?pick(paarL()):null,f=v=>E?phZ(v*E[2])+' '+E[3]:''+v,gr=!E&&tkIn(0,1)&&(A>0||!tkIn(0,0)),N=[1,2,3,4,5,6,7,8,9,10];for(;;){const s=E?rint(9,16):gr?rint(11,17):A?rint(6,10):10,P2=shuffle(N.filter(a=>a<s-a&&s-a<=10)).slice(0,2);if(P2.length<2)continue;const Z=P2.flatMap(a=>[a,s-a]),X=shuffle(N.filter(x=>!Z.includes(x)&&!Z.includes(s-x)));if(X.length<2)continue;const x=[X[0]],y=X.find(v=>v!==x[0]&&v+x[0]!==s);if(!y)continue;
  return {s,f,pic:E?'':plusBild([s,0]),q:E?E[4](f(s)):`Welche zwei Zahlen ergeben zusammen ${s}?`,w:P2.map(a=>`${f(a)} + ${f(s-a)} = ${f(s)}`).join(' und ')+'.'+(E?' '+E[5]:''),Z:[...Z,x[0],y]}}}
/* Eine Zahl gewählt: Die zweite dazu muss das Ziel ergeben. Noch einmal auf dieselbe Platte legt sie zurück. */
function pzPaar(S,p,c){p.t=0;p.arm=0;const f=S.pa,s=S.t.s,F=S.t.f,far=(q,h)=>q.bg.material.color.setHex(h);if(f===p){S.pa=null;far(p,p.c0);S.why='';return}if(!f){S.pa=p;far(p,0xd9a514);sfx('item');S.why=`${p.o} + ? = ${F(s)}`;S.wt=99;return}
  S.pa=null;if(f.v+p.v===s){for(const q of [f,p]){q.done=1;q.lb.visible=false;far(q,0x1f9a5a);q.fill.scale.setScalar(1);q.fill.material.color.setHex(0x5fe08a);ring(q.x,q.z,4,0x5fd0ff,.5,true)}S.n++;sfx('lvl');S.why=`✓ ${f.o} + ${p.o} = ${F(s)}`;S.wt=2.5;if(S.n>=S.need)pzDone(S,'✓ Geschafft! '+S.t.w);return}
  far(f,f.c0);f.t=0;S.err=(S.err||0)+1;const hl=pzHeal(S,c);S.why=`✗ ${f.o} + ${p.o} = ${F(f.v+p.v)}, nicht ${F(s)}.`+hl;S.wt=5}
function pzTask(){const S=shd;let t,L;if(S.m==='paar'){t=paarT();S.pa=null;S.hint=PAK().plus?'Stell dich auf zwei Zahlen, die zusammen '+t.s+' ergeben':S.hint;S.need=bossHelp()>1?1:2;L=shuffle(t.Z.map(v=>({o:t.f(v),v,ok:false})))}else
  if(!S.gen&&grund()){/* anderes Fach: Platten, Sammeln und Reihenfolge aus dem Paket (S.m passt pzArt an) */
    if(S.m==='plat'){const Q=focusQs().filter(q=>!q.zw),K=Q.filter(kurzQ),L0=K.length?K:[...Q].sort((a,b)=>a.q.length-b.q.length).slice(0,Math.max(4,Q.length>>2)),/* nach zwei Fehlern nur noch Grundwissen */L1=(S.err||0)>(klein()?0:1)?L0.filter(q=>q.afb===1):L0,L_=L1.length>1?L1:L0,q=pick(L_.length>1?L_.filter(q=>q.q!==S.last):L_),o=shuffle([q.r,...q.f]);t={q:q.q,r:q.r,w:q.mx?'':q.m,o,pic:qPic(q),Q:q};
      /* lange Antworten: Auf den Platten stehen Buchstaben, der Text dazu oben */if(!kurzQ(q)){t.abc=o.map((x,i)=>['ABCD'[i],x]);t.r='ABCD'[o.indexOf(q.r)]+' ('+q.r+')';L=shuffle(o.map((x,i)=>({o:'ABCD'[i],ok:x===q.r})))}else L=shuffle(o.map(x=>({o:x,ok:x===q.r})))}
    else if(S.m==='sam'){const q=pick(tkAll('sam'));t={q:q.q,w:q.m};S.need=Math.min(q.r.length,bossHelp()>1?3:4);L=samL(q,S.need)}
    else{const q=pick(pzOrd());t={q:q.q,w:q.m,s:q.z};S.need=t.s.length;L=shuffle(t.s.map(o=>({o,ok:o===t.s[0]})))}}
  else if(S.gen){t=S.gen();const o=S.m==='ord';L=t.L?shuffle(t.L):shuffle(o?[...t.s,...(t.x||[])]:t.o).map(v=>({o:v,ok:v===(o?t.s[0]:t.r)}))}
  else if(S.m==='plat'){do t=(kamOn()?pick(BTASK):BTASK[A])();while(t.q===S.last);L=shuffle(t.o).map(o=>({o,ok:o===t.r}))}
  else if(S.m==='sam'){const q=pick(kamOn()?SAM.flat():SAM[A]);t={q:q.q,w:q.m};S.need=bossHelp()>1?3:4;L=samL(q,S.need)}
  else{const [q,s,w,x]=(kamOn()?pick(BORD):BORD[A])();t={q,w,s};S.need=s.length;L=shuffle([...s,...(x||[])]).map(o=>({o,ok:o===s[0]}))}
  S.last=t.q;S.t=t;const cz=zone.wz+4,n=L.length,alt=S.lay=!S.lay;/* abwechselnd zwei Muster, damit neue Platten woanders liegen als die letzten */
  const pos=n===3?alt?[[0,-9],[-9,6],[9,6]]:[[0,9],[-9,-6],[9,-6]]:n===4?alt?[[-9,-7],[9,-7],[-9,8],[9,8]]:[[0,-10],[-12,0],[12,0],[0,10]]:L.map((_,i)=>{const a=i/n*TAU+(alt?.3:0),r=i%2?7:11.5;return [Math.sin(a)*r,Math.cos(a)*r]});
  const Rr=S.m==='sam'?1.7:PLR;
  L.forEach((l,i)=>{const o=l.o,q={x:clamp(pos[i][0],-AX+3,AX-3),z:clamp(cz+pos[i][1],-AZ+3,AZ-3)};{const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz)||1,w=Rr+(n>4?1:2.5);if(d<w){q.x=clamp(P.x+dx/d*w,-AX+3,AX-3);q.z=clamp(P.z+dz/d*w,-AZ+3,AZ-3)}}pushOut(q,1.2);S.plates.push({...l,...pzPlate(o,q,Rr,antC(i),i)})})}
/* Fehler: Der Boss heilt sich um 5 %, höchstens zweimal */
function pzHeal(S,c){const e=S.e;sfx('wrong');addShake(.2);flash(c,0xff3f7a,3,.4);if(S.heal>=2)return '';S.heal++;const v=Math.round(e.max*.05);e.hp=Math.min(e.max,e.hp+v);dmgNum(chest(e).setY(e.g.position.y+e.h+.4),'+'+v,'#7dff8a',22);ring(e.g.position.x,e.g.position.z,5,0x5fe08a,.7,false);spark(chest(e),0x7dff8a,26,3,{up:3,grav:-1,life:.8});return ' Der Boss heilt sich etwas.'}
/* Aufgabe gelöst: Schild weg, Boss betäubt (oder weiter mit S.fin) */
function pzDone(S,w){const e=S.e;spark(chest(e),0x9fe3ff,60,8,{life:.8,size:.2});if(raid)raid.heal=S.heal;pzEnd();if(S.fin){toast(w,'#9ff6ff');S.fin();return}bossStop(e);S.open&&S.open();e.immT=0;e.castT=5;e.stunT=5;banner(S.bt||'Schild zerbrochen!','5 Sekunden lang nimmt der Boss 50 % mehr Schaden');toast(w,'#9ff6ff');flash(chest(e),0x5fd0ff,4,.6);sfx('nova');hiss(3000,700,0,.5,.12,2)}
/* ---- Hilfe nach Zeit ----
   Wer am Schild länger nicht weiterkommt, bekommt nach 30 s (Klasse 1: 25 s) einen Tipp und nach 75 s (60 s) die goldene Lösung am Boden. Der Boss greift dabei fast nicht mehr an.
   Jeder Schritt voran setzt die Zeit zurück. Eine Aufgabe mit goldener Lösung zählt als „noch üben“ und kommt später wieder. */
function shStand(S){if(wegOn())return 'w'+enc.walk.n+enc.walk.path.join();if(liveOn()){const V=enc.live;return 'v'+V.n+'|'+(V.c||0)+(V.zu?[...V.zu].join():'')+(V.bit?V.bit.join(''):'')}return S.t.q+S.n+'|'+S.plates.length+(S.err||0)+(S.pa?S.pa.o:'')}
/* Schalterstellung, die zum Ziel führt, mit möglichst wenig Umlegen */
function kreisLoes(V){const K=[...new Set(V.L.filter(p=>p.n!=='Q').map(p=>p.n))];let b=null;for(let m=0;m<1<<K.length;m++){const Z=new Set(K.filter((_,i)=>m>>i&1)),d=K.filter(k=>Z.has(k)!==V.zu.has(k));if((!b||d.length<b.length)&&V.gl(kreisAn(V.v.N,Z)))b=d}return b||[]}
/* zurück: [Text, Plätze zum Leuchten]. st 1 Tipp, 2 Lösung */
function shRat(S,st){const g=st>1,kl=klein();
  if(wegOn()){const W=enc.walk,{w,path}=W;if(!g)return ['Unsicher? Probier eine Platte aus. Du bekommst dann eine Erklärung.',[]];if(w.seq.slice(0,path.length).join()===path.join())return ['Lauf zur goldenen Platte.',[w.N[w.seq[path.length]]]];return ['Geh zurück zum Anfang. Dort geht es neu los.',[w.N[w.seq[0]]]]}
  if(liveOn()){const V=enc.live;if(V.ma){const f=V.s-V.a-V.c;return f>0?[g?`Es ${f===1?'fehlt':'fehlen'} noch ${f}. Lauf zu ${f===1?'dem goldenen Kristall':'den goldenen Kristallen'}.`:`Zähle von ${V.a+V.c} weiter bis ${V.s}. So viele fehlen noch.`,g?V.L.filter(p=>p.g).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,f):[]]:['Bleib jetzt im gelben Kreis stehen, bis er voll ist.',g?[{x:enc.x,z:enc.z,r:2.4}]:[]]}
    const v=V.v;if(v.a==='kreis'){if(!g)return ['Der Strom braucht einen geschlossenen Weg von der Quelle durch die Lampe und zurück.',[]];const L=kreisLoes(V);return L.length?[`Leg ${L.join(' und ')} um. Stell dich dann auf „Einschalten“.`,V.L.filter(p=>L.includes(p.n))]:['Stell dich auf „Einschalten“.',V.L.filter(p=>p.n==='Q')]}
    if(v.a==='bits'){if(!g)return ['Fang links an: Passt die größte Zahl noch hinein? Dann stell sie auf 1.',[]];const z=v.Z.toString(2).padStart(v.n,'0'),L=V.L.filter(p=>p.wt&&z[p.bi]!==''+V.bit[p.bi]);return L.length?[`${v.Z} ist binär ${z}. Lauf über die goldenen Platten.`,L]:['Stell dich auf „Prüfen“.',V.L.filter(p=>!p.wt)]}
    if(!g)return [v.a==='robo'?'Zeig in Gedanken mit dem Finger mit, Zeile für Zeile. Unsicher? Probier ein Feld aus.':'Unsicher? Probier einen Wert aus und schau, was passiert.',[]];return [`Richtig ist ${v.a==='robo'?'Feld '+v.r:phW(v.r,v.e)}. Stell dich auf die goldene Platte.`,V.L.filter(p=>p.w===v.r)]}
  const L=S.plates.filter(p=>!p.done);
  if(S.m==='paar'){const s=S.t.s,F=S.t.f,zu=p=>L.find(q=>q!==p&&q.v===s-p.v),a=S.pa&&zu(S.pa)?S.pa:L.find(zu);if(!a)return null;const r=F(s);return g?a===S.pa?[`${a.o} + ${zu(a).o} = ${r}. Lauf jetzt zu ${zu(a).o}.`,[zu(a)]]:[`${a.o} + ${zu(a).o} = ${r}. Fang mit ${a.o} an.`,[a]]:S.pa&&!zu(S.pa)?[`Zu ${S.pa.o} passt hier nichts. Stell dich noch einmal darauf, dann ist sie wieder frei.`,[]]:[`Fang mit ${a.o} an. Wie viel fehlt dann noch bis ${r}?`,[]]}
  if(!g)return [S.m==='ord'?'Was kommt als Nächstes? Probier eine Platte aus. Du bekommst dann eine Erklärung.':kl?'Zähle mit den Fingern. Probier dann eine Platte aus.':'Unsicher? Probier eine Platte aus. Du bekommst dann eine Erklärung.',[]];
  const R_=L.filter(p=>p.ok);return R_.length?[S.m==='sam'?'Die goldenen Platten passen.':S.m==='ord'?'Die goldene Platte ist als Nächstes dran.':'Die goldene Platte ist richtig. Lies noch einmal nach, warum.',R_]:null}
function shGold(S,L){if(S.gl){evFree(S.gl.g);S.gl=null}if(!L||!L.length)return;const g=new T.Group(),M=[];scene.add(g);for(const p of L){const r=(p.r||1.3)+.25,y=ht(p.x,p.z);M.push(evFlat(g,new T.RingGeometry(r,r+.35,40),0xffc21f,.95,y+.17,p.x,p.z));const s=new T.Mesh(new T.CylinderGeometry(r*.55,r*.8,7,20,1,true),ADD(0xffc21f,.22));s.position.set(p.x,y+3.5,p.z);g.add(s);M.push(s)}S.gl={g,M}}
function shTip(dt){const S=shd;if(raid||S.m==='feld'||!S.t)return;const k=shStand(S);if(k!==S.tk){S.tk=k;S.tI=S.wt>0&&S.why?-S.wt:0;/* Beim Loslaufen nach der Lösung bleibt die goldene Spur an */if(S.tS<2||S.tq!==S.t.q){S.tS=0;S.tp='';shGold(S)}else S.tz=1}
  S.tI+=dt;const kl=klein(),st=S.tS>1&&S.tq===S.t.q||S.tI>(kl?60:75)||S.m!=='plat'&&!verOn()&&(S.err||0)>2?2:S.tI>(kl?25:30)?1:0;
  if(st&&(st!==S.tS||S.tz)){const r=shRat(S,st),neu=st!==S.tS;S.tz=0;S.tS=st;S.tq=S.t.q;if(r){S.tp=r[0];shGold(S,r[1]);if(neu)sfx('item')}
    if(st>1&&neu){/* gezeigt ist nicht gewusst */if(liveOn()){const V=enc.live;if(!V.n){V.n=1;learn(V.q,false)}}else if(wegOn()){if(!enc.walk.n){enc.walk.n=1;tkBook(enc.walk.t,false)}}else if(S.t.Q&&!S.gz){S.gz=1;learn(S.t.Q,false)}}}
  if(S.gl)S.gl.M.forEach((m,i)=>m.material.opacity=i%2?.16+.1*Math.sin(tA*5):.7+.25*Math.sin(tA*5))}
const shWart=()=>shd&&shd.tS?.08:.35;
/* Läuft jedes Bild. Bei Fragen muss man 1,3 s auf der Platte stehen, sonst kürzer. Wer beim Ausweichen nur darüberläuft, löst nichts aus. Eine Platte zählt erst, wenn man nicht schon beim Erscheinen darauf stand. */
function pzTick(dt){const S=shd,e=S.e,hold=(S.m==='plat'?1.3:1)*(P.chill>0?1.4:1);/* länger als bloßes Darüberlaufen dauert, auch wenn man verlangsamt ist */if(e.dead)return pzEnd();
  {const c=chest(e);S.sb.position.copy(c);S.sb.rotation.y+=dt*.6;S.sb.children[1].material.opacity=.3+.25*Math.sin(tA*3)}if(S.wt>0)S.wt-=dt;
  if(S.m==='feld')return feldTick(dt,S);if(S.wait>0){if((S.wait-=dt)<=0){const f=S.neu;S.neu=0;S.why='';f?f():pzTask()}return}shTip(dt);if(verOn())return;
  tafelLage(S.plates,dt);for(const p of S.plates){if(p.done)continue;const d=Math.hypot(P.x-p.x,P.z-p.z),on=d<p.r&&P.dashT<=0;if(!on)p.arm=1;p.t=on&&p.arm?p.t+dt:Math.max(0,p.t-dt*2);p.fill.scale.setScalar(Math.max(.001,Math.min(1,p.t/hold)));
    if(p.t<hold)continue;const c=new V3(p.x,p.g.position.y+.5,p.z),t=S.t;if(S.m==='paar')return pzPaar(S,p,c);
    if(p.ok){S.n++;sfx('lvl');ring(p.x,p.z,5,0x5fd0ff,.5,true);spark(c,0x9ff6ff,30,4,{life:.6});
      if(S.m==='plat'){S.why='✓ Richtig! '+t.w;if(t.Q&&S.gz)run.asked++;else if(t.Q){learn(t.Q,true);run.asked++;run.correct++}S.gz=0}else{p.done=1;p.ok=false;p.lb.visible=S.m==='ord';p.bg.material.color.setHex(0x1f9a5a);p.fill.scale.setScalar(1);p.fill.material.color.setHex(0x5fe08a);if(S.m==='ord'){(S.way=S.way||[]).push(p.o);for(const q of S.plates)q.ok=q.o===t.s[S.n]}S.why='✓ '+(t.ja?t.ja(p.o,S.n-1):p.o);S.wt=S.n<S.need?1.5:0}}
    else{const hl=pzHeal(S,c);S.err=(S.err||0)+1;if(t.Q){learn(t.Q,false);run.asked++;S.gz=0}
      if(S.m==='plat')S.why='✗ „'+p.o+'“ ist falsch. Richtig: '+t.r+'. '+t.w+(/[.!?]$/.test(t.w)?'':'.')+hl;else if(S.m==='sam'){S.why='✗ '+p.o+': '+p.y+'.'+hl;p.done=1;pzFree(p)}else{S.why='✗ „'+p.o+'“ '+(t.no?t.no(p.o,S.n):'ist noch nicht dran oder gehört nicht dazu.')+hl;p.t=0;p.arm=0}S.wt=6;
      if(S.m!=='plat'){if(S.m==='sam')S.plates=S.plates.filter(q=>q!==p);return}}
    if(S.n>=S.need)return pzDone(S,S.m==='plat'?S.why:'✓ Geschafft! '+t.w);
    if(S.m==='plat'){pzClear();S.wait=p.ok?1.2:clamp(S.why.length*.05,4.5,8);S.wt=S.wait;/* Erklärung in Ruhe lesen: So lange trifft einen nichts */if(!p.ok){P.inv=Math.max(P.inv,S.wait);e.castT=Math.max(e.castT,S.wait+.6)}}return}}
/* ================= Atlas-Bosse: eigene Kampfmechanik, ohne die man nicht gewinnt =================
   raid: {e Boss, R Eintrag aus RAID, rd Runde 0..2, heal Heilungen in dieser Runde, obj eigene 3D-Teile, bb Schutzkugeln [Gegner, Kugel]}
   Jeder Boss hat drei Runden (Beginn, zwei Drittel, ein Drittel Leben). In jeder Runde ist er geschützt, bis seine Aufgabe gelöst ist. */
let raid=null;
const RAID=byPlan([
  {k:'gatter',n:'Gatterion, Herr der Schaltungen',atk:'leiter',hp:.8,sk:1.15,dk:['0','1','&','≥1','=1','1','0','&'],d:'Sein Schild hängt an einer logischen Schaltung. Leg die Schalter um, bis der Ausgang stimmt, und gib den Takt.',
    t:'Gatterions Schild wird von einer logischen Schaltung gesteuert.\n\n1. Oben siehst du die Schaltung und was am Ausgang herauskommen soll.\n2. Lauf über die Schalter am Boden. Jeder springt zwischen 0 und 1 um.\n3. Wenn du sicher bist, stell dich auf „Takt“. Stimmt der Ausgang, bricht der Schild.\n\nNach drei Fehlern leuchtet das nächste richtige Feld golden.'},
  {k:'rek',n:'Rekursia, die Spiegelmagierin',atk:'stapel',hp:.8,sk:1.15,d:'Sie ruft immer kleinere Kopien von sich auf. Finde den Basisfall und löse die Aufrufe rückwärts auf.',
    t:'Rekursia ruft sich selbst auf: Jede Kopie wartet auf das Ergebnis der nächstkleineren. Wer wartet, ist unverwundbar.\n\n1. Such die Kopie, die auf niemanden wartet. Das ist der Basisfall. Besiege sie.\n2. Ihr Ergebnis geht an den Aufruf davor zurück. Rechne es aus und stell dich auf die richtige Platte. Dann ist diese Kopie angreifbar.\n3. So geht es Aufruf für Aufruf zurück, bis Rekursia selbst angreifbar ist.'},
  {k:'sort',n:'Sortar, Hüter der Ordnung',atk:'teilung',hp:.8,sk:1.2,d:'Er hat seine Säulen durcheinandergebracht. Sortier sie durch Tauschen und bau zum Schluss einen Heap.',
    t:'Sortar bezieht seine Kraft aus der Unordnung seiner Säulen.\n\n1. Die Zahl über jeder Säule ist ihr Wert.\n2. Stell dich auf ⇄ zwischen zwei Säulen, um sie zu tauschen. Tausch nur, wenn die beiden falsch stehen.\n3. Ist alles in Ordnung, ist er angreifbar. In der dritten Runde stehen die Säulen als Baum: Dann baust du einen Heap.\n\nNach drei Fehlern leuchtet das nächste richtige Feld golden.'},
  {k:'poly',n:'Polymorphia, die Vielgestaltige',atk:'ueberladen',hp:.8,sk:1.1,d:'Sie umgibt sich mit Objekten verschiedener Klassen. Lies den Quelltext und finde das Objekt, das zur Frage passt.',
    t:'Polymorphia schützt sich mit einem Kreis aus Objekten. Alle verstehen denselben Aufruf, aber jede Klasse antwortet anders.\n\n1. Oben stehen die Klassen als Quelltext und eine Frage dazu.\n2. Überleg, welches Objekt passt. Achte darauf, was geerbt und was überschrieben wird.\n3. Lauf mit der richtigen Figur mit, bis ihr Kreis voll ist.\n\nNach drei Fehlern leuchtet die richtige Figur golden.'},
  {k:'auto',n:'Syntaxia, Stimme der Automaten',atk:'klammern',hp:.8,sk:1.1,dk:['q0','a','q1','b','q2','ε','q3'],d:'Sie versteht nur Wörter ihrer Sprache. Lauf die Zustände ihres Automaten ab und schließ am Ende die Klammern.',
    t:'Syntaxia lässt nur durch, was ihr Automat akzeptiert. Er liegt als große Zeichnung am Boden.\n\n1. Oben steht ein Wort. Der Automat liest es Zeichen für Zeichen.\n2. Fang beim Startzustand q0 an. Folge immer dem Pfeil mit dem nächsten Zeichen und stell dich auf den neuen Zustand.\n3. Ist das Wort gelesen und du stehst im Endzustand q3, bricht der Schild.\n\nNach drei Fehlern leuchtet das nächste richtige Feld golden.'},
  {k:'netz',n:'Routrix, Wächterin der Wege',atk:'topologie',hp:.8,sk:1.15,dk:['IP','TCP','/24','UDP','/16','DNS'],d:'Sie bekommt ihre Energie über ein Netz. Finde den günstigsten Weg, kapp die Leitungen und stell Pakete zu.',
    t:'Routrix bekommt ihre Energie über ein Netz aus Routern. Es liegt leuchtend am Boden.\n\n1. Die Zahlen an den Leitungen sind die Kosten.\n2. Such den Weg vom PC zum Server, der zusammen am wenigsten kostet, und lauf ihn ab.\n3. In der zweiten Runde kappst du die Leitungen auf diesem Weg. In der dritten bringst du Pakete in das richtige Netz.\n\nNach drei Fehlern leuchtet das nächste richtige Feld golden.'},
  {k:'krypt',n:'Kryptarion, Wächter der Truhen',atk:'schluessel',hp:.8,sk:1.15,d:'Er ist verschlüsselt. Sammle die Schlüsselteile, entschlüssle das Wort und lauf seine Buchstaben ab.',
    t:'Kryptarion ist verschlüsselt, sogar sein Name. So kann ihm nichts schaden.\n\n1. Sammle die drei goldenen Schlüsselteile. Jedes verrät dir etwas über das Verfahren.\n2. Entschlüssle damit das Wort oben am Bildschirm.\n3. Lauf die Buchstaben des Klartexts der Reihe nach ab. Dann ist er angreifbar.'},
  {k:'tab',n:'Tabulara, Hüterin der Relationen',atk:'kette',hp:.62,sk:1.1,d:'Sie besteht aus zwei Tabellen, die ein Fremdschlüssel verbindet. Führe ihre SQL-Abfragen aus und lösche die Tabellen in der richtigen Reihenfolge.',
    t:'Tabulara hat sich in zwei Tabellen aufgeteilt: KUNDE und BESTELLUNG. Ein Fremdschlüssel verbindet sie. Solange diese Verbindung leuchtet, sind beide unverwundbar.\n\n1. Oben stehen die Daten und eine SQL-Abfrage. Lauf zu allen Platten, die im Ergebnis der Abfrage stehen. Dann reißt die Verbindung.\n2. Bring beide Tabellen auf zwei Drittel ihres Lebens. Dann kommt die nächste Abfrage.\n3. Am Schluss zählt die Reihenfolge: Eine Tabelle lässt sich nicht löschen, solange ein Fremdschlüssel auf sie verweist.'},
  {k:'neuro',n:'Perzeptra, das lernende Netz',atk:'schichten',hp:.8,sk:1.15,d:'Sie lernt aus Daten. Ordne neue Punkte richtig zu, finde den kleinsten Fehler und stell ihr Neuron ein.',
    t:'Perzeptra ist ein lernendes Netz. Ihr Schild fällt nur, wenn du genauso lernst wie sie.\n\n1. Runde: Ein neuer Punkt „?“ taucht auf. Seine nächsten Nachbarn verraten, zu welcher Klasse er gehört.\n2. Runde: Lauf Feld für Feld dorthin, wo der Fehler am kleinsten ist.\n3. Runde: Stell die Gewichte eines Neurons ein, bis es alle Beispiele richtig erkennt.\n\nNach drei Fehlern leuchtet das nächste richtige Feld golden.'}]);
const esz=v=>clamp(v,-18,18);
function raidLab(e,t,c='#ffffff',bg='#1a1030e6'){if(e.tl){e.g.remove(e.tl);e.tl.material.map.dispose();e.tl.material.dispose()}const l=e.tl=label(t,c,Math.max(90,t.length*18+36),bg);l.scale.multiplyScalar(1.9/(e.sk||1));l.position.y=e.h/(e.sk||1)+.9;l.renderOrder=6;e.g.add(l)}
function raidBig(e,k){e.sk=k;e.g.scale.setScalar(k);e.r*=k;e.h*=k;e.kd*=k>1?1.06:Math.max(.7,k)}
const raidBub=(e,c,w)=>{const b=pzBub(e.h*.72,c,w);raid.bb.push([e,b])};
function bossIn(e){e.cast={k:'auftritt',t:0,hits:[],end:1.7};e.castT=2.2;e.immT=.7;e.q={ax:-2.8,bx:-2.8,az:0,bz:0,l0:0,l1:0,lean:0,tw:0,hop:17,roll:0};e.hop=17;tone('sine',1500,160,0,.6,.07);
  later.push({t:.6,f:()=>{if(e.dead)return;const q=e.g.position;boom();addShake(.45);ring(q.x,q.z,12,AREAS[A].cry,.7,true);flash(new V3(q.x,1.5,q.z),AREAS[A].cry,5,.5);spikes([...Array(16).keys()].map(i=>[q.x+Math.sin(i/16*TAU)*rand(3,5.5),q.z+Math.cos(i/16*TAU)*rand(3,5.5),rand(1.2,2.4)]),AREAS[A].cry)}},{t:1.05,f:()=>!e.dead&&roar()})}
function raidInit(e){const r=RAID[A],c=AREAS[A].cry;raid={e,R:r,rd:-1,heal:0,obj:[],bb:[],msg:'',wt:0,used:[]};e.hp=e.max=e.max*r.hp;raidBig(e,r.sk);
  if(r.k==='tab'){e.g.position.x=-8;const f=raid.f=spawn('brute',2,'act',{x:8,z:zone.wz});f.g.position.set(8,ht(8,zone.wz),zone.wz);f.hp=f.max=e.max;raidBig(f,r.sk);e.bn='KUNDE';f.bn='BESTELLUNG';e.lim=f.lim=1;bossIn(f);f.bt=4.5;raidLab(e,'KUNDE','#ff9a8a');raidLab(f,'BESTELLUNG','#8ac8ff');raidBub(e);raidBub(f);
    for(const [x,q] of [[e,0xff4a3a],[f,0x3a9aff]]){const s=glow(q,8,.45);s.position.y=1.8;x.g.add(s);/* gleiche Figur, rot oder blau eingefärbt */const m=x.mat=EMAT.clone();m.onBeforeCompile=EMAT.onBeforeCompile;m.color.setHex(q).lerp(new T.Color(0xffffff),.35);x.pm.forEach(o=>o.material=m)}
    const ch=raid.ch=new T.Group();for(let i=0;i<14;i++){const m=new T.Mesh(BOX,mat(i%2?0xffd23b:0xff8a2a,1));m.scale.set(i%2?.2:.5,i%2?.5:.2,.75);ch.add(m)}scene.add(ch);raid.obj.push(ch)}
  else{raidBub(e);const w=raid.deco=!['rek','krypt'].includes(r.k)?raidDeko(e,r,c):new T.Group();
    if(r.k==='rek')for(let i=0;i<4;i++){const f=new T.Group(),q=1.9-i*.42;for(const [x,y,a,b] of [[-q,0,.12,q*2+.12],[q,0,.12,q*2+.12],[0,-q,q*2+.12,.12],[0,q,q*2+.12,.12]]){const m=new T.Mesh(BOX,mat(c,1));m.scale.set(a,b,.12);m.position.set(x,y,0);f.add(m)}f.position.set(0,2.2,-.7-i*.3);w.add(f)}
    else if(r.k==='krypt')for(let i=0;i<13;i++){const a=i/13*TAU,l=label(String.fromCharCode(65+i*2),'#ffd8e4',48,'#3a0a2acc');l.material.depthTest=true;l.scale.multiplyScalar(1.2);l.position.set(Math.sin(a)*1.7,e.h/e.sk+.55+Math.sin(a*2)*.12,Math.cos(a)*1.7);w.add(l)}
    e.g.add(w)}
  raidName()}
/* Namen und Lebensbalken: Bei Tabulara stehen beide Tabellen im Balken übereinander */
function raidName(){const {e,f,R}=raid,b=$('bossbar'),b2=$('bossbar2');b2.hidden=!f;b.hidden=false;$('bossname').textContent=raid.nm||e.bn||R.n;if(f)$('bossname2').textContent=f.bn}
function raidEnd(){if(!raid)return;for(const o of raid.obj)scene.remove(o);for(const [,b] of raid.bb)bubFree(b);if(raid.key)raid.key.forEach(k=>scene.remove(k.g));$('bossbar2').hidden=true;for(const x of [raid.e,raid.f])if(x&&x.mat)x.mat.dispose();raid=null}
/* Neue Runde. Bei Tabulara erst, wenn beide Tabellen so weit sind */
function raidPh(x){const {e,f}=raid;if(f){const o=x===e?f:e;x.immT=1e9;if(o.ph<x.ph){x.nt=1;raid.msg='';return}e.nt=f.nt=0}raidRound()}
function raidRound(){const {e,f,R:r}=raid;raid.rd=e.ph;raid.heal=0;bossStop(e);e.immT=1e9;if(f){f.immT=1e9;f.cast=null}
  RAIDF[r.k]();if(!C.seen['r_'+r.k]){C.seen['r_'+r.k]=1;save();openPick(r.n,r.t,[{n:'Verstanden',r:2,f:closePick}])}}
const hdR=t=>t+' · Runde '+(raid.rd+1)+' von 3';
/* Kleine Datenbank für Tabulara, jedes Mal neu gewürfelt. sqlTab setzt Zeilen in gerade Spalten */
const sqlTab=(kopf,Z)=>{const w=kopf.map((k,i)=>Math.max(k.length,...Z.map(z=>String(z[i]).length)));return [kopf,...Z].map(z=>z.map((v,i)=>String(v).padEnd(w[i])).join('  ').trimEnd())};
const neben=(a,b)=>{const w=Math.max(...a.map(x=>x.length));return [...Array(Math.max(a.length,b.length)).keys()].map(i=>(a[i]||'').padEnd(w)+'  |  '+(b[i]||'')).join('\n')};
/* Drei Abfragen: 0 WHERE, 1 JOIN, 2 WHERE mit ORDER BY. L Platten zum Einsammeln oder s Reihenfolge, w Merksatz */
function sqlFrage(rd,kurz){const N=shuffle(['Ada','Ben','Cem','Eva','Ida','Jan','Lea','Max','Nia','Tom']),AR=shuffle(['Maus','Kabel','Monitor','Tastatur','Drucker','Headset']),nr=rint(1,4);
  if(rd===0){const O=shuffle(['Leipzig','Dresden','Chemnitz','Zwickau']),n=6,k=kurz?2:3,al=shuffle([14,15,16,17,18,19,20,21]),art=rint(0,2),o=shuffle([...Array(n).keys()].map(i=>i<k?O[0]:i<k+1?O[1]:pick(O.slice(1)))),Z=o.map((x,i)=>[nr+i,N[i],x,al[i]]),gr=[...al.slice(0,n)].sort((a,b)=>b-a)[k-1],ok=z=>art?z[3]>=gr:z[2]===O[0];
    return {m:'sam',n:k,q:sqlTab(['nr','name','ort','alter'],Z).join('\n')+`\n\nSELECT name FROM kunde\nWHERE ${art?'alter >= '+gr:`ort = '${O[0]}'`}`,L:Z.map(z=>({o:z[1],ok:ok(z),y:art?`Alter ${z[3]} ist kleiner als ${gr}`:`der Ort ist ${z[2]}, nicht ${O[0]}`})),w:'WHERE wählt Zeilen aus: Im Ergebnis stehen nur Datensätze, die die Bedingung erfüllen.'}}
  if(rd===1){const n=5,k=kurz?2:3,K=[...Array(n).keys()].map(i=>[nr+i,N[i]]),T=AR[0],wer=shuffle(K),B=shuffle(wer.map((x,i)=>[x[0],i<k?T:AR[1+i%3]])).map((b,i)=>[i+1,...b]),hat=x=>B.find(b=>b[1]===x[0])[2];
    return {m:'sam',n:k,q:neben(sqlTab(['nr','name'],K),sqlTab(['bnr','knr','artikel'],B))+`\n\nSELECT k.name FROM kunde k\nJOIN bestellung b ON b.knr = k.nr\nWHERE b.artikel = '${T}'`,L:K.map(x=>({o:x[1],ok:hat(x)===T,y:`${x[1]} hat nr ${x[0]}. Bei knr ${x[0]} steht ${hat(x)}, nicht ${T}`})),w:'JOIN … ON verbindet den Fremdschlüssel knr mit dem Primärschlüssel nr.'}}
  const n=5,k=kurz?3:4,pr=shuffle([5,8,12,15,20,25,30,45,60,80]).slice(0,n),ab=R()<.5,gr=[...pr].sort((a,b)=>b-a)[k],Z=pr.map((x,i)=>[i+1,AR[i],x]),s=Z.filter(z=>z[2]>gr).sort((a,b)=>ab?b[2]-a[2]:a[2]-b[2]).map(z=>z[1]),pv=o=>Z.find(z=>z[1]===o)[2];
  return {m:'ord',n:k,q:sqlTab(['bnr','artikel','preis'],Z).join('\n')+`\n\nSELECT artikel FROM bestellung\nWHERE preis > ${gr}\nORDER BY preis${ab?' DESC':''}`,s,x:Z.map(z=>z[1]).filter(o=>!s.includes(o)),no:o=>pv(o)>gr?`ist noch nicht dran. ${ab?'Mit DESC kommt der höchste':'Ohne DESC kommt der niedrigste'} Preis zuerst.`:`steht nicht im Ergebnis: ${pv(o)} ist nicht größer als ${gr}.`,w:`ORDER BY preis${ab?' DESC sortiert absteigend':' sortiert aufsteigend'}, WHERE filtert vorher.`}}
const RWORT=['BYTE','CODE','SALZ','WURM','NETZ','DATEN','TOKEN','VIRUS','BLOCK','MODUL','LOGIN'],ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ',abc=(c,k)=>ABC[(ABC.indexOf(c)+k+52)%26];
/* Rekursive Funktionen: c Aufrufe von außen nach innen, s ihre Rechenvorschrift, v ihre Ergebnisse, w Rechnung mit eingesetztem Ergebnis, d falsche Antworten */
const REKF=[
  d=>{const b=rint(0,1),n=[...Array(d+1).keys()].map(i=>b+d-i),v=[];for(let i=d;i>=0;i--)v[i]=i===d?b:n[i]+v[i+1];return {r:`f(n) = n + f(n - 1)\nf(${b}) = ${b}`,c:n.map(x=>`f(${x})`),s:n.map(x=>`${x} + f(${x-1})`),w:i=>`${n[i]} + ${v[i+1]} = ${v[i]}`,v}},
  d=>{const n=[...Array(d+1).keys()].map(i=>1+d-i),v=[];for(let i=d;i>=0;i--)v[i]=i===d?1:n[i]*v[i+1];return {r:'f(n) = n * f(n - 1)\nf(1) = 1',c:n.map(x=>`f(${x})`),s:n.map(x=>`${x} * f(${x-1})`),w:i=>`${n[i]} * ${v[i+1]} = ${v[i]}`,v}},
  d=>{const k=rint(2,3),b=rint(1,3),n=[...Array(d+1).keys()].map(i=>d-i),v=[];for(let i=d;i>=0;i--)v[i]=i===d?b:k*v[i+1];return {r:`f(n) = ${k} * f(n - 1)\nf(0) = ${b}`,c:n.map(x=>`f(${x})`),s:n.map(x=>`${k} * f(${x-1})`),w:i=>`${k} * ${v[i+1]} = ${v[i]}`,v}},
  d=>{const z=[...Array(d+1)].map(()=>rint(1,8)),t=z.map((_,i)=>z.slice(0,d+1-i).join('')),v=[];for(let i=d;i>=0;i--)v[i]=i===d?z[0]:z[d-i]+v[i+1];return {r:'q(n) = letzte Ziffer + q(Rest davor)\nq(n) = n, wenn n nur eine Ziffer hat',c:t.map(x=>`q(${x})`),s:t.map((x,i)=>`${x.slice(-1)} + q(${t[i+1]})`),w:i=>`${z[d-i]} + ${v[i+1]} = ${v[i]}`,v}},
  d=>{const W=pick(d<3?['HUT','RAD','TOR','BUS','ZUG']:['BYTE','CODE','WURM']).slice(0,d+1),t=[...Array(d+1).keys()].map(i=>W.slice(i)),v=t.map(x=>[...x].reverse().join(''));return {r:'r(w) = r(w ohne ersten Buchstaben) + erster Buchstabe\nr(w) = w, wenn w nur einen Buchstaben hat',c:t.map(x=>`r(${x})`),s:t.map((x,i)=>`r(${t[i+1]}) + ${x[0]}`),w:i=>`${v[i+1]} + ${t[i][0]} = ${v[i]}`,v,txt:1}}];
function rekOpt(F,i){const r=String(F.v[i]),S=new Set([r]);let n=0;if(F.txt){S.add(F.c[i].slice(2,-1));while(S.size<4&&n++<40)S.add(shuffle([...r]).join(''));if(S.size<3)S.add(r+r[0])}
  else{const v=F.v[i],u=F.v[i+1];for(const x of shuffle([u,v+1,v-1,v+2,v+u,u+2,v+3]))if(S.size<4&&x>=0)S.add(String(x))}return [...S]}
const RAIDF={
  /* Tabulara: das Ergebnis einer SQL-Abfrage ablaufen */
  tab(){const {f,rd}=raid,F=sqlFrage(rd,bossHelp()>1);raid.lk=1;
    pzRaid(F.m,()=>F,F.n,{hd:hdR('🗄 SQL-Abfrage'),hint:F.m==='ord'?'Lauf das Ergebnis in der richtigen Reihenfolge ab':'Bleib kurz auf jedem Namen stehen, den die Abfrage liefert',bt:'Die Verbindung reißt!',
      open:()=>{raid.lk=0;f.immT=0;f.stunT=f.castT=5;f.cast=null;raid.ch.children.forEach(m=>spark(m.position.clone(),0xffd23b,6,5,{life:.6}))}})},
  /* Rekursia: Aufrufkette aus Kopien, die innerste ist der Basisfall */
  rek(){const {e,rd}=raid,d=rd<2||bossHelp()>1?2:3,F=raid.F=REKF[rd===1?rint(3,4):rd?rint(1,3):rint(0,2)](d),p=e.g.position,a0=R()*TAU,L=shuffle([...Array(d).keys()]);raid.cp=[e];raidLab(e,F.c[0]);e.nt=1;roar();
    for(let i=1;i<=d;i++){const a=a0+L[i-1]/d*TAU,x=esz(p.x+Math.sin(a)*9),z=esz(p.z+Math.cos(a)*9),c=spawn('brute',2,'act',{x,z});c.g.position.set(x,ht(x,z),z);c.boss='mini';c.bn=F.c[i];c.add=1;c.rc=i;c.dmg*=.55;c.hp=c.max=e.max*.045;raidBig(c,.95-.14*i);c.wart=c.nt=1;c.immT=1e9;c.castT=0;c.bt=2;/* Runde 1 zeigt an, wer wartet. Danach muss man den Basisfall selbst erkennen */if(!rd)raidBub(c,0x8a6aff,0xd8c8ff);raid.cp.push(c);puff(chest(c),AREAS[A].cry,6,.4);beam(chest(e),chest(c),AREAS[A].cry);raidLab(c,F.c[i]+(i<d&&!rd?' wartet':''))}
    raidFree(d);if(rd)raidLab(raid.cp[d],F.c[d]);raidName()},
  /* Kryptarion: Schlüsselteile, dann entschlüsseln. Runde 1 und 2 Caesar, Runde 3 Vigenère */
  krypt(){const {e,rd}=raid,W=pick(RWORT.filter(w=>!raid.used.includes(w)&&w.length===(rd===1&&bossHelp()<2?5:4))),v=rd===2,k=v?shuffle([1,2,3,4]).slice(0,3):[rd?rint(3,6):rint(2,5)],c=[...W].map((x,i)=>abc(x,k[i%k.length])).join(''),K=k.map(x=>ABC[x]).join('');raid.used.push(W);
    raid.kw={W,c,k,K,v};raid.info=[];raid.nm=[...'KRYPTARION'].map((x,i)=>abc(x,k[i%k.length])).join('');raidName();
    raid.txt=v?k.map((x,i)=>`${i+1}. Schlüsselbuchstabe: ${ABC[x]} (${x} weiter)`):rd?['Verfahren: Caesar. Alle Buchstaben sind gleich weit verschoben.',`In seinen langen Briefen kommt ${abc('E',k[0])} am häufigsten vor.`,'In deutschen Texten ist E der häufigste Buchstabe.']:['Verfahren: Caesar. Alle Buchstaben sind gleich weit verschoben.',`Aus A wird ${abc('A',k[0])}.`,'Entschlüsseln heißt: im Alphabet zurückgehen.'];
    const a0=R()*TAU;raid.key=[0,1,2].map(i=>{const g=new T.Group(),m=new T.Mesh(BOX,mat(0xffd23b,1)),l=label('Schlüsselteil','#ffe58a',260,'#3a2a00dd');m.scale.set(.3,1.1,.3);m.position.y=1.3;const m2=new T.Mesh(BOX,mat(0xffd23b,1));m2.scale.set(.8,.3,.3);m2.position.y=1.7;l.position.y=3;l.scale.multiplyScalar(1.5);g.add(m,m2,glow(0xffd23b,4,.7),l);g.children[2].position.y=1.4;scene.add(g);return {g,a:a0+i/3*TAU,x:0,z:0}})}};
/* ================= Sechs Zitadellen mit Aufgaben zum Anfassen =================
   pzFeld baut Felder auf den Boden, die man betritt, um etwas zu tun: Schalter umlegen, Säulen tauschen, Leitungen kappen.
   S.tap(p) entscheidet, was ein Feld bewirkt: {ok:0|1 richtig oder falsch, y Erklärung, n Schritt geschafft, end fertig}. S.sol() nennt das nächste richtige Feld (Tipp nach drei Fehlern, Prüfungen). */
const leicht=()=>bossHelp()>1;
function pzFeld(x){const e=raid.e;bossStop(e);e.rush={x:0,z:-20,t:.35};shd={e,m:'feld',n:0,need:1,heal:0,f:0,plates:[],why:'',wt:0,wait:0,last:'',ex:new T.Group(),...x};scene.add(shd.ex);e.immT=1e9;e.castT=2;shd.bau(shd);shd.sb=pzBub(e.h*.72);feldOk()}
const feldP=(o,x,z,r=1.9,c)=>{const p=pzPlate(o,{x,z},r,c);p.c=c||0x1f6fb0;shd.plates.push(p);return p};
function feldWeg(p){pzFree(p);shd.plates=shd.plates.filter(q=>q!==p)}
function exLeer(S){for(const o of [...S.ex.children]){S.ex.remove(o);o.traverse(m=>{if(m.isSprite&&m.material.map&&m.renderOrder===6){m.material.map.dispose();m.material.dispose()}if(m.userData.own){m.material.dispose();m.geometry.dispose()}})}}
/* Welches Feld ist als Nächstes richtig? Wer oft danebenliegt, sieht es golden leuchten */
function feldOk(){const S=shd;if(!S||S.m!=='feld')return;const s=S.sol&&S.sol();for(const p of S.plates){p.ok=p===s;if(!p.done)p.bg.material.color.setHex(p.ok&&S.f>=3?0xffc21f:p.c)}}
function feldTick(dt,S){S.tick&&S.tick(dt,S);
  for(const p of [...S.plates]){if(p.done||!S.plates.includes(p))continue;const d=Math.hypot(P.x-p.x,P.z-p.z),on=d<p.r&&P.dashT<=0&&!p.aus;p.lb.scale.copy(p.ls).multiplyScalar(clamp(d/7,1.2,3.4));p.lb.position.y=(p.ly||2)+d*clamp((d-8)/16*.12,-.03,.16);if(!on)p.arm=1;p.t=on&&p.arm?p.t+dt:Math.max(0,p.t-dt*2);p.fill.scale.setScalar(Math.max(.001,Math.min(1,p.t/.7)));
    if(p.t<.7)continue;p.t=0;p.arm=0;const c=new V3(p.x,p.g.position.y+.5,p.z),r=S.tap(p,S);if(!r)continue;
    if(r.ok===0){S.f++;S.why='✗ '+r.y+pzHeal(S,c);S.wt=6}
    else{if(r.n||r.end)S.n++;sfx(r.ok?'lvl':'pick');if(r.ok){ring(p.x,p.z,5,0x5fd0ff,.5,true);spark(c,0x9ff6ff,26,4,{life:.6})}else ring(p.x,p.z,3,0xffd23b,.3,true);if(r.y){S.why=(r.ok?'✓ ':'')+r.y;S.wt=4}else S.wt=0}
    if(r.end)return pzDone(S,'✓ Geschafft! '+S.t.w);feldOk()}}
/* ---- Zeichnen: Bänder am Boden, Säulen, Bilder für die Aufgabentafel ---- */
const exA=o=>(shd.ex.add(o),o);
function band(x0,z0,x1,z1,c,w=.45,pf=0,op=.85){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),g=new T.Group(),mt=TMAT(c,op),a=new T.Mesh(new T.PlaneGeometry(w,L),mt);a.userData.own=1;a.rotation.x=-Math.PI/2;g.add(a);
  if(pf){const s=new T.Mesh(new T.CircleGeometry(w*2.2,3,Math.PI/6*1),mt);s.userData.own=1;s.rotation.x=-Math.PI/2;s.rotation.z=Math.PI/3;s.position.z=L*(pf-.5);g.add(s)}
  g.position.set((x0+x1)/2,ht(0,0)+.07,(z0+z1)/2);g.rotation.y=Math.atan2(dx,dz);g.children.forEach(m=>m.renderOrder=1);g.mt=mt;return exA(g)}
function schild(t,x,y,z,c='#ffffff',bg='#0b2740e6',k=1.5){const l=label(t,c,Math.max(64,t.length*18+36),bg);l.scale.multiplyScalar(k);l.position.set(x,ht(x,z)+y,z);l.renderOrder=6;return exA(l)}
function neuLab(p,t){const y=p.lb.position.y;p.g.remove(p.lb);p.lb.material.map.dispose();p.lb.material.dispose();p.lb=tafel(t,p.an);p.ls=p.lb.scale.clone();p.lb.position.y=y;p.lb.renderOrder=6;p.g.add(p.lb);p.o=t}
const saeule=(x,z,h,c,w=1.6,li)=>{const g=new T.Group(),a=new T.Mesh(BOX,mat(c,li)),b=new T.Mesh(BOX,mat(AREAS[A].rock[0]));a.scale.set(w,h,w);a.position.y=h/2;b.scale.set(w+.6,.3,w+.6);b.position.y=.15;g.add(a,b);if(!li){const k=new T.Mesh(BOX,mat(c,1));k.scale.set(w+.12,.16,w+.12);k.position.y=h;g.add(k)}g.position.set(x,ht(x,z),z);return exA(g)};
/* Tafelbild: N {x,y,t Text,f Füllung,q eckig,e Doppelkreis}, K {a,b,t Text,p Pfeil,w weg,c Farbe} */
function bildG(w,h,N,K,x=''){let s='';for(const k of K){if(k.w)continue;const a=N[k.a],b=N[k.b],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,o=k.p?5:0,nx=-dy/l*o,ny=dx/l*o,R_=k.p?13:0,x1=a.x+nx+dx/l*R_,y1=a.y+ny+dy/l*R_,x2=b.x+nx-dx/l*R_,y2=b.y+ny-dy/l*R_,tp=k.p?.27:.5;
    s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${k.c||'#7fb4e8'}" stroke-width="2.5"/>`;if(k.p){const r=Math.atan2(y2-y1,x2-x1);s+=`<path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${(x2-8*Math.cos(r-.45)).toFixed(1)} ${(y2-8*Math.sin(r-.45)).toFixed(1)}L${(x2-8*Math.cos(r+.45)).toFixed(1)} ${(y2-8*Math.sin(r+.45)).toFixed(1)}Z" fill="${k.c||'#7fb4e8'}"/>`}
    if(k.t!==undefined)s+=`<text class="k" x="${(x1+(x2-x1)*tp+nx*1.6).toFixed(1)}" y="${(y1+(y2-y1)*tp+ny*1.6+5).toFixed(1)}">${esc(k.t)}</text>`}
  for(const n of N){const r=n.r||13,f=n.f||'#1f4a72';s+=n.q?`<rect x="${n.x-r}" y="${n.y-r}" width="${2*r}" height="${2*r}" rx="3" fill="${f}" stroke="#fff" stroke-width="1.5"/>`:`<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${f}" stroke="#fff" stroke-width="1.5"/>`;if(n.e)s+=`<circle cx="${n.x}" cy="${n.y}" r="${r-3.5}" fill="none" stroke="#fff" stroke-width="1.5"/>`;if(n.t!==undefined)s+=`<text x="${n.x}" y="${n.y+4.5}">${esc(n.t)}</text>`}
  return `<svg class="pzb" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}${x}</svg>`}
/* ---- Gatterion: logische Schaltungen. Ein Baum aus Gattern: ['&',links,rechts], ['!',x] oder ein Buchstabe ---- */
const GNAM={'&':'UND','|':'ODER','^':'XOR',n:'NAND'},GSYM={'&':'&','|':'≥1','^':'=1',n:'&','!':'1'};
const gW=(t,v)=>typeof t==='string'?v[t]:t[0]==='!'?1-gW(t[1],v):((a,b)=>t[0]==='&'?a&b:t[0]==='|'?a|b:t[0]==='^'?a^b:1-(a&b))(gW(t[1],v),gW(t[2],v));
const gT=(t,o)=>typeof t==='string'?t:t[0]==='!'?'NICHT '+gT(t[1]):(s=>o?s:'('+s+')')(gT(t[1])+' '+GNAM[t[0]]+' '+gT(t[2]));
const gTeile=(t,v,L=[])=>{if(typeof t==='string')return L;gTeile(t[1],v,L);if(t[2])gTeile(t[2],v,L);const s=gT(t,1)+' = '+gW(t,v);if(!L.includes(s))L.push(s);return L};
function gBild(t){let y=0,s='';const D=q=>typeof q==='string'?0:1+Math.max(D(q[1]),q[2]?D(q[2]):0),d=D(t),go=(q,k)=>{const x=20+(d-k)*46;if(typeof q==='string'){const h=16+y++*26;s+=`<text x="12" y="${h+5}">${q}</text>`;return [20,h]}const a=go(q[1],k+1),b=q[2]&&go(q[2],k+1),h=b?(a[1]+b[1])/2:a[1],w=(p,o)=>s+=`<path d="M${p[0]} ${p[1]}H${x-12}V${h+o}H${x-4}" fill="none" stroke="#7fb4e8" stroke-width="2"/>`;b?(w(a,-6),w(b,6)):w(a,0);
    s+=`<rect x="${x-4}" y="${h-13}" width="26" height="26" fill="#1f4a72" stroke="#fff" stroke-width="1.5"/><text x="${x+9}" y="${h+5}">${GSYM[q[0]]}</text>`;if(q[0]==='!'||q[0]==='n'){s+=`<circle cx="${x+26}" cy="${h}" r="3.5" fill="#0d0916" stroke="#fff" stroke-width="1.5"/>`;return [x+30,h]}return [x+22,h]};
  const o=go(t,0);s+=`<path d="M${o[0]} ${o[1]}h16" stroke="#7fb4e8" stroke-width="2"/><text x="${o[0]+25}" y="${o[1]+5}">Y</text>`;const W=o[0]+36,H=y*26+8;return `<svg class="pzb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${s}</svg>`}
const GAT=[[['&',['&','A',['!','B']],'C'],['&',['|','A','B'],['!','A']],['&',['!','A'],['&','B','C']],['&',['|','A','B'],['&',['!','B'],'C']]],
  [['&',['^','A','B'],['&','C',['!','A']]],['&',['n','A','B'],['&','A','C']],['&',['^','A','B'],['&',['n','C','D'],'D']],['&',['!',['|','A','B']],['^','B','C']]]];
function gatFrage(rd){const va=rd===2;if(va){const X=['&','B','D'],Q=['^','A','C'],z=rint(3,6),bi=[z>>2,z>>1&1,z&1];return {N:['A','B','C','D'],add:1,T_:[[['|',['&','A','C'],['&',Q,X]],bi[0]],[['^',Q,X],bi[1]],[['^','B','D'],bi[2]]],q:`Addierwerk: Es rechnet die Binärzahl AB plus die Binärzahl CD.\nStell die Schalter so ein, dass ${bi.join('')} herauskommt`,
      svg:bildG(170,112,[{x:88,y:56,r:26,q:1,t:'+'},...['A','B','C','D'].map((t,i)=>({x:16,y:14+i*28,t,r:11})),...bi.map((t,i)=>({x:150,y:24+i*32,t,r:11,f:'#1f8a4a'}))],[1,2,3,4].map(i=>({a:i,b:0})).concat([5,6,7].map(i=>({a:0,b:i})))),w:`${bi.join('')} ist die Dualzahl für ${z}. Ein Addierwerk besteht aus Volladdierern, die den Übertrag weitergeben.`}}
  const b=pick(GAT[rd]),V=[...new Set(JSON.stringify(b).match(/[A-D]/g))].sort(),M_=Object.fromEntries(shuffle(V).map((x,i)=>[V[i],x])),um=t=>typeof t==='string'?M_[t]:t.map((x,i)=>i?um(x):x),t=um(b);return {N:V,T_:[[t,1,'Y']],q:`Y = ${gT(t,1)}\nStell die Schalter so ein, dass Y = 1 ist`,svg:gBild(t),w:`Y = ${gT(t,1)} ist jetzt 1.`}}
/* ---- Sortar: Nachbarn tauschen, zum Schluss einen Heap ordnen ---- */
const invN=(L,ab)=>{let n=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(ab?L[i]<L[j]:L[i]>L[j])n++;return n};
function sortFrage(rd){const ab=rd===1&&R()<.6,n=rd?5:4;let L;do L=shuffle([...Array(19).keys()].map(i=>i+2)).slice(0,n);while(invN(L,ab)!==(rd&&!leicht()?rint(4,5):3)||!L.some((x,i)=>i&&(ab?L[i-1]>x:L[i-1]<x)));return {L,ab}}
const EL=i=>(i-1)>>1;
function heapFrage(){const n=6;let L,k,z;do{L=shuffle([...Array(28).keys()].map(i=>i+3)).slice(0,n).sort((a,b)=>b-a);k=leicht()?2:3;for(let j=0;j<k;j++){const i=rint(1,n-1),p=EL(i);if(L[p]>L[i])[L[p],L[i]]=[L[i],L[p]]}/* so viele Tauschschritte braucht es */const q=[...L];z=0;for(let i;(i=q.findIndex((x,i)=>i&&q[EL(i)]<x))>0;z++)[q[EL(i)],q[i]]=[q[i],q[EL(i)]]}while(z<2||z>4||!L.some((x,i)=>i&&L[EL(i)]>x));return L}
/* ---- Polymorphia: Klassen, Vererbung, Referenzen ---- */
function polyFrage(rd){const K=shuffle(['Geist','Riese','Golem','Drache','Kobold']),V=['a','b','c','d'];
  if(rd===0||rd===1&&leicht()){const f=R()<.5,O=shuffle([0,1,2]),z=O.map(i=>f?i===0:i!==0?false:true),D=[`class ${K[0]}(Wesen):\n    ${f?'pass':'def schild(self): return False'}`,...[1,2].map(i=>`class ${K[i]}(Wesen):\n    ${!f&&i===1?'pass':'def schild(self): return True'}`)];
    return {q:`class Wesen:\n    def schild(self): return ${f?'False':'True'}\n${shuffle(D).join('\n')}\n\nBei welchem Objekt liefert schild() den Wert False?`,F:O.map((k,i)=>({t:V[i]+' : '+K[k],ok:k===0,y:!f&&k===1?`${K[k]} hat keine eigene Methode und erbt True von Wesen.`:`${K[k]} überschreibt schild() und liefert True.`})),w:f?`${K[0]} überschreibt nichts und erbt schild() von Wesen: False.`:`${K[0]} überschreibt die geerbte Methode und liefert False.`}}
  if(rd===1){let b,x,W;do{b=rint(2,5);x=rint(2,4);W=[b,b+x,(b+x)*2,b*3]}while(new Set(W).size<4);const k=rint(0,3);return {q:`class Wesen:\n    def panzer(self): return ${b}\nclass ${K[0]}(Wesen):\n    pass\nclass ${K[1]}(Wesen):\n    def panzer(self): return super().panzer() + ${x}\nclass ${K[2]}(${K[1]}):\n    def panzer(self): return super().panzer() * 2\nclass ${K[3]}(${K[0]}):\n    def panzer(self): return super().panzer() * 3\n\nBei welchem Objekt liefert panzer() den Wert ${W[k]}?`,
      F:shuffle([0,1,2,3]).map((j,i)=>({t:V[i]+' : '+K[j],ok:W[j]===W[k],y:`Bei ${K[j]} liefert panzer() ${W[j]}.`})),w:[`${K[0]} erbt panzer() von Wesen: ${b}.`,`super().panzer() ist ${b}, plus ${x} ergibt ${b+x}.`,`${K[1]} liefert ${b+x}, mal 2 ergibt ${(b+x)*2}.`,`${K[0]} erbt ${b}, mal 3 ergibt ${b*3}.`][k]}}
  const n=rint(7,9),i=rint(1,3),j=i===1?2:1,r=6-i-j,al=R()<.5?0:j,g=x=>x===i?0:x===r?al:x,S_=[0,1,2,3].map(g),k1=rint(2,4);let k2;do k2=rint(1,4);while(k2===k1);const W=[0,1,2,3].map(x=>n-(g(x)===0?k1:k2)),zeile=x=>g(x)===x?`${V[x]} = Wesen(${n})`:`${V[x]} = ${V[g(x)]}`,L=[zeile(0),...[j,i,r].sort((a,b)=>g(a)!==a&&g(a)>0&&a<g(a)?1:a-b).map(zeile)],von=shuffle([0,1,2,3]),e0=von.find(x=>g(x)===0),e1=von.find(x=>g(x)===j),ziel=W[R()<.5||S_.filter(x=>x===j).length<2?0:j];
  /* Zeilen so ordnen, dass jede Variable vor ihrer Verwendung angelegt wird */const O=[];let rest=[...new Set(L)];while(rest.length){const q=rest.find(z=>!/= [a-d]$/.test(z)||O.some(o=>o.startsWith(z.slice(-1)+' =')));O.push(q);rest=rest.filter(z=>z!==q)}
  return {q:`${O.join('\n')}\n${V[e0]}.leben -= ${k1}\n${V[e1]}.leben -= ${k2}\n\nWelche Variablen zeigen auf ein Objekt mit leben == ${ziel}? Finde alle`,F:V.map((v,x)=>({t:v,ok:W[x]===ziel,y:`${v} zeigt auf ein Objekt mit leben == ${W[x]}.`})),w:'Eine Zuweisung wie b = a kopiert nichts: Beide Namen zeigen auf dasselbe Objekt.'}}
/* ---- Syntaxia: endlicher Automat, zum Schluss ein Keller für Klammern ---- */
function autoFrage(n){let D,W;do{D=[0,1,2].map(q=>{const [a,b]=shuffle([0,1,2,3].filter(x=>x!==q));return {a,b}});W=[];const go=(q,w)=>{if(w.length===n){if(q===3)W.push(w);return}if(q===3)return;go(D[q].a,w+'a');go(D[q].b,w+'b')};go(0,'')}while(!W.length||W.length>5||!D.slice(1).some(d=>d.a===3||d.b===3));
  /* kann[k] Zustände, von denen aus genau k Zeichen ans Ziel führen */const kann=[new Set([3])];for(let k=1;k<=n;k++)kann[k]=new Set([0,1,2].filter(q=>kann[k-1].has(D[q].a)||kann[k-1].has(D[q].b)));return {D,W,kann,w:pick(W)}}
const KLA={'(':')','[':']','{':'}'};
function klaFrage(){let s='',st=[],n=leicht()?3:4,k=0;while(st.length<n||k<1){if(st.length>1&&k<2&&R()<.35){s+=KLA[st.pop()];k++}else{const c=pick(['(','[','{']);s+=c;st.push(c)}if(st.length>=n&&!k){s='';st=[]}}return {s,st}}
/* ---- Routrix: Netz mit Kosten ---- */
const NP=[[-13,3],[-5,-7],[-5,11],[5,-7],[5,11],[13,3]],NN=['PC','R1','R2','R3','R4','Server'];
function dij(K,a=0){const d=Array(6).fill(1e9),v=Array(6).fill(-1),o=new Set([0,1,2,3,4,5]);d[a]=0;while(o.size){const u=[...o].reduce((x,y)=>d[y]<d[x]?y:x);o.delete(u);for(const k of K){if(k.w)continue;const z=k.a===u?k.b:k.b===u?k.a:-1;if(z>=0&&d[u]+k.t<d[z]){d[z]=d[u]+k.t;v[z]=u}}}return {d,v}}
const nWeg=K=>{const {d,v}=dij(K);if(d[5]>1e8)return null;const p=[5];while(p[0])p.unshift(v[p[0]]);return {p,d:d[5]}};
const aufWeg=(K,k)=>{const a=dij(K).d,b=dij(K,5).d;return !k.w&&(a[k.a]+k.t+b[k.b]===a[5]||a[k.b]+k.t+b[k.a]===a[5])};
function netzFrage(){const q=R()<.5?[1,4]:[2,3];let K,w,z;do{K=[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5],q].map(([a,b])=>({a,b,t:rint(1,9)}));w=nWeg(K);z=K.filter(k=>aufWeg(K,k)).length}while(z!==w.p.length-1||w.p.length<4);return {K,w}}
const nBild=(K,on)=>bildG(230,118,NP.map(([x,z],i)=>({x:115+x*7.4,y:52+z*4.3,t:i===0?'PC':i===5?'S':'R'+i,r:12,f:on&&on.includes(i)?'#1f9a5a':undefined})),K);
function ipFrage(){const a=rint(2,9),c=rint(2,9);let b;do b=rint(11,30);while(b===c);const N=[[`192.168.${a}.0/24`,`192.168.${a}.${rint(2,250)}`],['192.168.0.0/16',`192.168.${a+rint(10,80)}.${rint(2,250)}`],[`10.${c}.0.0/16`,`10.${c}.${rint(0,99)}.${rint(2,250)}`],['0.0.0.0/0',pick([`10.${b}.4.${rint(2,99)}`,'93.184.215.14','8.8.8.8'])]];
  return {N:N.map(x=>x[0]),Pk:shuffle([0,1,...shuffle([2,3]).slice(0,1)]).map(i=>({ip:N[i][1],i}))}}
const ipY=(ip,n,r)=>{const [a,m]=n.split('/'),k=+m/8,ok=k===0||a.split('.').slice(0,k).join('.')===ip.split('.').slice(0,k).join('.');return ok?`${n} passt zwar, aber es gibt ein genaueres Netz mit längerem Präfix.`:`${ip} gehört nicht zu ${n}: Die ersten ${k} Zahlen müssen gleich sein.`};
/* ---- Perzeptra: nächste Nachbarn, Gradientenabstieg, Neuron ---- */
function knnFrage(k){let L,q,S_;do{q={x:rand(-3,3),z:rand(-1,4)};L=[];let n=0;while(L.length<9&&n++<200){const x=rand(-13,13),z=rand(-10,10);if(L.every(p=>Math.hypot(p.x-x,p.z-z)>3.4)&&Math.hypot(q.x-x,q.z-z)>2.8)L.push({x,z,c:R()<.5?0:1})}S_=L.map(p=>({...p,d:Math.hypot(p.x-q.x,p.z-q.z)})).sort((a,b)=>a.d-b.d)}while(L.length<9||S_[k].d-S_[k-1].d<1.6||!S_.slice(0,k).some(p=>p.c!==S_[0].c)&&k>1&&R()<.7);const m=S_.slice(0,k).filter(p=>p.c).length;return {q,L,k,m,r:m*2>k?1:0,R_:(S_[k].d+S_[k-1].d)/2}}
function gradFrage(){const N4=[[1,0],[-1,0],[0,1],[0,-1]];for(;;){const ci=rint(0,4),cj=rint(0,4),u=rand(1.6,3.4),v=rand(1.6,3.4),F=[...Array(25).keys()].map(k=>{const i=k%5,j=k/5|0;return Math.round(2+u*(i-ci)**2+v*(j-cj)**2+(i===ci&&j===cj?0:rand(0,4)))}),nb=k=>N4.map(([a,b])=>[k%5+a,(k/5|0)+b]).filter(([i,j])=>i>=0&&j>=0&&i<5&&j<5).map(([i,j])=>j*5+i),z=cj*5+ci;let k=rint(0,24);const s=k,W=[k];let ok=1;while(k!==z&&ok&&W.length<9){const n=nb(k).sort((a,b)=>F[a]-F[b]);if(F[n[0]]===F[n[1]]||F[n[0]]>=F[k])ok=0;else W.push(k=n[0])}if(ok&&k===z&&W.length>=(leicht()?4:5)&&W.length<8&&F.every((x,i)=>i===z||x>F[z]))return {F,nb,s,z,W}}}
function neuFrage(){for(;;){const w=[rint(-3,3),rint(-3,3)],B=[[rint(1,3),rint(1,3)],[rint(1,3),rint(1,3)],[rint(1,3),rint(1,3)]],s=(b,v)=>b[0]*v[0]+b[1]*v[1],Z=[1,0,rint(0,1)],ok=v=>B.every((b,i)=>(s(b,v)>=5?1:0)===Z[i]);if(new Set(B.map(String)).size<3||!w[0]||!w[1])continue;const L=[];for(let a=-3;a<4;a++)for(let b=-3;b<4;b++)if(ok([a,b]))L.push([a,b]);if(L.length&&L.length<9&&!ok([1,1])&&Math.min(...L.map(v=>Math.abs(v[0]-1)+Math.abs(v[1]-1)))<=4)return {B,Z,L,ok,s}}}
Object.assign(RAIDF,{
  gatter(){const F=gatFrage(leicht()?0:raid.rd),V=F.N,v={},gut=()=>F.T_.every(([t,z])=>gW(t,v)===z);do V.forEach(n=>v[n]=rint(0,1));while(gut());
    /* nächstliegende richtige Einstellung */const ziel=()=>{let b=null,bd=9;for(let m=0;m<1<<V.length;m++){const w=Object.fromEntries(V.map((n,i)=>[n,m>>i&1]));if(!F.T_.every(([t,z])=>gW(t,w)===z))continue;const d=V.filter(n=>w[n]!==v[n]).length;if(d<bd){bd=d;b=w}}return b};
    pzFeld({t:F,hd:hdR('⚡ Schaltung'),hint:'Lauf über einen Schalter, um ihn umzulegen. Wenn alles stimmt, stell dich auf „Takt“',bt:'Die Schaltung schlägt durch!',
      bau(S){V.forEach((n,i)=>{const x=(i-(V.length-1)/2)*8,p=feldP(n+' = '+v[n],x,0,2);p.n=n;p.ly=3.4;p.dr=[band(x,-1.8,x,-9,0x35506e,.5),band(x,-9,0,-13,0x35506e,.5)];p.la=saeule(x,-2.6,2.2,0x35506e,.8,1)});band(0,-13,0,-18,0x35506e,.9);S.tk=feldP('Takt',0,9,2.4,0x9a6a10);S.lic()},
      lic(){for(const p of this.plates)if(p.n){const c=v[p.n]?0xffe23b:0x35506e;p.dr.forEach(b=>b.mt.color.setHex(c));p.la.children[0].material=mat(c,1)}},
      tap(p,S){if(p.n){v[p.n]^=1;neuLab(p,p.n+' = '+v[p.n]);S.lic();return {}}
        if(gut())return {ok:1,end:1};return {ok:0,y:F.add?`${v.A}${v.B} + ${v.C}${v.D} = ${F.T_.map(([t])=>gW(t,v)).join('')}, das sind ${2*v.A+v.B} + ${2*v.C+v.D} = ${2*v.A+v.B+2*v.C+v.D}.`:gTeile(F.T_[0][0],v).slice(0,-1).concat('Y = '+gW(F.T_[0][0],v)).join(', ')+'.'}},
      sol(){const z=ziel();return this.plates.find(p=>p.n&&v[p.n]!==z[p.n])||this.tk},bad(){return gut()?null:this.tk}})},
  sort(){const rd=raid.rd,hp=rd===2,F=hp?{L:heapFrage()}:sortFrage(rd),L=[...F.L],n=L.length,mx=Math.max(...L),HX=[0,-8,8,-12,-4,4],HZ=[-10,-2,-2,7,7,7],pos=i=>hp?[HX[i],HZ[i]]:[(i-(n-1)/2)*6.4,-6],paar=hp?[1,2,3,4,5].map(i=>[EL(i),i]):L.slice(1).map((_,i)=>[i,i+1]),
      falsch=([a,b])=>hp?L[a]<L[b]:F.ab?L[a]<L[b]:L[a]>L[b],bild=()=>hp?bildG(200,112,L.map((v,i)=>({x:[100,52,148,24,78,124][i],y:[15,55,55,96,96,96][i],t:v,r:13})),paar.map(([a,b])=>({a,b}))):'';let nt=0;
    pzFeld({t:{q:hp?'Max-Heap: Jeder Knoten muss größer sein als seine Kinder.\nTausch Knoten mit ihren Kindern, bis das überall stimmt.':`Bubblesort: Sortier die Säulen ${F.ab?'absteigend, die größte':'aufsteigend, die kleinste'} zuerst (links).\nDu darfst nur Nachbarn tauschen.`,svg:bild(),w:''},hd:hdR(hp?'🌳 Heap':'📊 Sortieren'),hint:'Stell dich auf ⇄ zwischen zwei Säulen, um sie zu tauschen',bt:'Alles in Ordnung!',
      bau(S){S.sl=L.map((v,i)=>{const [x,z]=pos(i),h=1.2+v/mx*4.2,g=saeule(x,z,h,AREAS[A].cry),l=label(String(v),'#fff',76,'#1a1030e6');l.scale.multiplyScalar(2.1);l.position.y=h+.8;l.renderOrder=6;g.add(l);g.i=i;return g});if(hp)for(const [a,b] of paar)band(...pos(a),...pos(b),0x9f8aff,.5);
        for(const q of paar){const [a,b]=[pos(q[0]),pos(q[1])],p=feldP('⇄',(a[0]+b[0])/2,(a[1]+b[1])/2+(hp?0:4),1.7);p.q=q}},
      tick(dt,S){for(const g of S.sl){const [x,z]=pos(g.i),k=Math.min(1,dt*6),d=Math.hypot(x-g.position.x,z-g.position.z);g.position.x+=(x-g.position.x)*k;g.position.z+=(z-g.position.z)*k;g.position.y=ht(0,0)+Math.min(1,d*.25)}},
      tap(p,S){const [a,b]=p.q;if(!falsch(p.q))return {ok:0,y:hp?`${L[a]} ist schon größer als sein Kind ${L[b]}.`:`${L[a]} steht schon richtig vor ${L[b]}.`};const y=hp?`${L[b]} ist größer als ${L[a]} und steigt auf.`:`${L[a]} und ${L[b]} getauscht.`;[L[a],L[b]]=[L[b],L[a]];const ga=S.sl.find(g=>g.i===a),gb=S.sl.find(g=>g.i===b);ga.i=b;gb.i=a;nt++;debris(new V3(p.x,.4,p.z),0x6a5a4a,6,4);S.t.svg=bild();
        S.t.w=hp?'Im Max-Heap steht das größte Element immer an der Wurzel.':`Du hast ${nt}-mal getauscht. Im schlechtesten Fall braucht Bubblesort n · (n − 1) / 2 Vertauschungen.`;return {ok:1,y,end:!paar.some(falsch)}},
      sol(){return this.plates.find(p=>falsch(p.q))},bad(){return this.plates.find(p=>!falsch(p.q))}})},
  poly(){const F=polyFrage(raid.rd),n=F.F.length,C_=shuffle([0xff5a4a,0x4a9aff,0xffc83a,0x5fe08a]),a0=R()*TAU,need=F.F.filter(f=>f.ok).length,e=raid.e;
    pzFeld({t:{q:F.q,w:F.w},need,hd:hdR('🎭 Objekte'),hint:'Lauf mit der richtigen Figur mit, bis der Kreis voll ist',bt:'Das richtige Objekt!',
      bau(S){S.a=a0;F.F.forEach((f,i)=>{const p=feldP(f.t,0,0,2.3);p.f=f;p.i=i;p.ly=3.6;const g=p.fg=new T.Group(),m=EMAT.clone();m.onBeforeCompile=EMAT.onBeforeCompile;m.color.setHex(C_[i]).lerp(new T.Color(0xffffff),.25);e.pm.forEach((q,j)=>{const k=new T.Mesh(q.geometry,m);k.position.copy(q.position);k.scale.copy(q.scale);if(j>2)k.rotation.x=-1.2;g.add(k)});g.scale.setScalar(.52+.05*i);const s=glow(C_[i],6,.4);s.position.y=1.8;g.add(s);p.g.add(g)});S.tick(0,S)},
      tick(dt,S){const da=Math.min(...S.plates.map(p=>p.done?9:Math.hypot(P.x-p.x,P.z-p.z)));/* bleibt fast stehen, wenn man daneben ist */S.a+=dt*(da<3?.05:.16);for(const p of S.plates){const a=S.a+p.i/n*TAU;p.x=Math.sin(a)*10;p.z=1+Math.cos(a)*10;p.g.position.set(p.x,ht(p.x,p.z),p.z);p.fg.rotation.y=a+Math.PI/2;p.fg.position.y=Math.abs(Math.sin(tA*3+p.i))*.15}},
      tap(p,S){if(!p.f.ok)return {ok:0,y:p.f.y};p.done=1;p.fg.visible=p.lb.visible=false;p.bg.material.color.setHex(0x1f9a5a);const m=p.fg.children[0].material;puff(new V3(p.x,2,p.z),m.color.getHex(),5,.5);beam(new V3(p.x,2,p.z),chest(e),0x8dffc4);return {ok:1,y:p.f.t+' gefunden.',n:1,end:S.n+1>=need}},
      sol(){return this.plates.find(p=>p.f.ok&&!p.done)},bad(){return this.plates.find(p=>!p.f.ok)}})},
  auto(){const rd=raid.rd;if(rd===2){const F=klaFrage(),st=[...F.st],W=st.length;return pzFeld({t:{q:`Kellerautomat: Öffnende Klammern kommen auf den Stapel, die passende schließende nimmt sie herunter.\n\n${F.s} …\n\nSchließ alle offenen Klammern`,w:`${F.s}${[...st].reverse().map(c=>KLA[c]).join('')} ist richtig geklammert: Zuletzt geöffnet, zuerst geschlossen.`},need:W,hd:hdR('📚 Kellerautomat'),hint:'Stell dich auf die Klammer, die als Nächstes schließt',bt:'Der Keller ist leer!',
        bau(S){[')',']','}'].forEach((c,i)=>{feldP(c,(i-1)*9,3,2.2).c_=c});S.tu=st.map((c,i)=>{const g=saeule(9,-12,1.5,i%2?0x5f8aff:0x8ab0ff,2.6);g.position.y=ht(9,-12)+i*1.6;return g})},
        tap(p,S){const c=st[st.length-1];if(KLA[c]!==p.c_)return {ok:0,y:`Oben auf dem Stapel liegt ${c}, dazu passt ${p.c_} nicht.`};st.pop();const g=S.tu.pop();debris(g.position.clone().setY(g.position.y+1),0x8ab0ff,10,5);S.ex.remove(g);S.way=(S.way||[]).concat(p.c_);return {ok:1,y:`${c} ${p.c_} gehört zusammen.`,n:1,end:!st.length}},
        sol(){return this.plates.find(p=>p.c_===KLA[st[st.length-1]])},bad(){return this.plates.find(p=>p.c_!==KLA[st[st.length-1]])}})}
    const frei=rd===1&&!leicht(),n=frei?5:4,F=autoFrage(n),ZP=[[-11,2],[0,-8],[0,12],[11,2]],K=[];F.D.forEach((d,q)=>{for(const c of ['a','b'])K.push({a:q,b:d[c],t:c,p:1})});let q=0,w='',los=0;
    const bild=()=>bildG(190,118,ZP.map(([x,z],i)=>({x:95+x*7,y:50+z*4.3,t:'q'+i,e:i===3,r:13,f:los&&i===q?'#1f9a5a':undefined})),K),frage=()=>frei?`Finde ein Wort mit genau ${n} Zeichen, das der Automat akzeptiert.\nq0 ist der Start, q3 der Endzustand.\nGelesen: ${w||'–'} (noch ${n-w.length})`:`Der Automat liest das Wort ${F.w}.\nLauf seine Zustände ab. q0 ist der Start.\nGelesen: ${w||'–'} · Rest: ${F.w.slice(w.length)}`;
    pzFeld({t:{q:frage(),svg:bild(),w:''},hd:hdR('🔀 Automat'),hint:'Fang bei q0 an und folge den Pfeilen',bt:'Wort akzeptiert!',
      bau(S){ZP.forEach(([x,z],i)=>{const p=feldP('q'+i,x,z,2.3,i===3?0x8a6a10:undefined);p.z_=i});for(const k of K){const [x0,z0]=ZP[k.a],[x1,z1]=ZP[k.b],l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,o=.75;const A_=[x0+ux*2.5-uz*o,z0+uz*2.5+ux*o],B_=[x1-ux*2.7-uz*o,z1-uz*2.7+ux*o];band(...A_,...B_,k.t==='a'?0x5fd0ff:0xffb35a,.34,1);schild(k.t,A_[0]+(B_[0]-A_[0])*.33,1.1,A_[1]+(B_[1]-A_[1])*.33,k.t==='a'?'#9fe6ff':'#ffd09a','#0d0916e6',1.7)}},
      tap(p,S){const i=p.z_,ja=y=>{q=i;S.t.q=frage();S.t.svg=bild();for(const o of S.plates)o.c=o===p?0x1f9a5a:o.z_===3?0x8a6a10:0x1f6fb0;return {ok:1,y,n:1,end:w.length===n}};
        if(!los){if(i)return {ok:0,y:'Jeder Automat beginnt im Startzustand q0.'};los=1;return ja('Start in q0.')}
        if(frei){const c=['a','b'].find(c=>F.D[q][c]===i);if(!c)return {ok:0,y:`Von q${q} führt kein Pfeil nach q${i}.`};if(!F.kann[n-w.length-1].has(i))return {ok:0,y:i===3?`Zu früh: Dein Wort hätte erst ${w.length+1} Zeichen.`:`Von q${i} aus kommst du mit den restlichen Zeichen nicht genau nach q3.`};w+=c;S.t.w=`Der Automat akzeptiert ${w}: Nach dem letzten Zeichen steht er im Endzustand.`;return ja(`Zeichen ${c}: weiter nach q${i}.`)}
        const c=F.w[w.length],z=F.D[q][c];if(i!==z)return {ok:0,y:`In q${q} führt das Zeichen ${c} nicht nach q${i}.`};w+=c;S.t.w=`Nach ${F.w} steht der Automat im Endzustand q3. Das Wort gehört zur Sprache.`;return ja(`q${q} liest ${c} und geht nach q${i}.`)},
      sol(){const z=!los?0:w.length===n?-1:frei?F.D[q][['a','b'].find(c=>F.kann[n-w.length-1].has(F.D[q][c]))]:F.D[q][F.w[w.length]];return this.plates.find(p=>p.z_===z)},bad(){const s=this.sol();return this.plates.find(p=>p!==s&&p.z_!==q&&!(frei&&los))}})},
  netz(){const rd=raid.rd;if(rd===2&&!leicht()){const F=ipFrage(),n=F.Pk.length,GP=[[-14,-9],[14,-9],[-14,12],[14,12]],O=shuffle([0,1,2,3]);let tr=null;const frage=()=>`Ein Router wählt das genaueste passende Netz (längstes Präfix).\nBring jedes Paket in sein Netz.\n${tr?'Du trägst: '+tr.ip:'Hol dir ein Paket aus der Mitte'}`;
      return pzFeld({t:{q:frage(),w:'Passen mehrere Einträge der Routingtabelle, gewinnt das längste Präfix. 0.0.0.0/0 passt immer: die Standardroute.'},need:n,hd:hdR('📦 Pakete zustellen'),hint:'Paket holen, dann zum passenden Netz laufen',bt:'Alle Pakete sind da!',
        bau(S){O.forEach((k,i)=>{const p=feldP(F.N[k],...GP[i],2.5,0x5a3a9a);p.g_=k;p.ly=3.6;saeule(GP[i][0]*1.17,GP[i][1]*1.1,3,0x8a6aff,1.4)});F.Pk.forEach((q,i)=>{const p=feldP(q.ip,(i-1)*6.5,2+(i%2)*3,1.8);p.pk=q;p.wu=new T.Mesh(BOX,mat(0xffb35a,1));p.wu.scale.setScalar(.9);p.wu.position.y=.9;p.g.add(p.wu)});S.wu=new T.Group();const m=new T.Mesh(BOX,mat(0xffb35a,1));m.scale.setScalar(.55);S.wu.add(m,glow(0xffb35a,2.4,.6));S.wu.visible=false;exA(S.wu)},
        tick(dt,S){for(const p of S.plates)if(p.wu)p.wu.rotation.y+=dt;S.wu.visible=!!tr;if(tr){const f=fwd2();S.wu.position.set(P.x+f.x*1.9-f.z*.9,P.gy+P.y+.85+Math.sin(tA*4)*.05,P.z+f.z*1.9+f.x*.9);S.wu.rotation.y+=dt*1.5}},
        tap(p,S){if(p.pk){if(tr)return {y:'Bring erst das Paket weg, das du trägst.'};tr=p.pk;p.done=1;feldWeg(p);S.t.q=frage();return {y:'Paket an '+tr.ip+' aufgenommen.'}}
          if(!tr)return {y:'Hol dir zuerst ein Paket aus der Mitte.'};if(p.g_!==tr.i)return {ok:0,y:ipY(tr.ip,F.N[p.g_])};const y=tr.ip+' ist zugestellt.';tr=null;S.t.q=frage();return {ok:1,y,n:1,end:S.n+1>=n}},
        sol(){return tr?this.plates.find(p=>p.g_===tr.i):this.plates.find(p=>p.pk)},bad(){return tr?this.plates.find(p=>p.g_!==undefined&&p.g_!==tr.i):null}})}
    const F=netzFrage(),K=F.K,kap=rd===1||rd===2,need=kap?leicht()?2:3:1;let i=-1;const linie=(S,k)=>{const [a,b]=[NP[k.a],NP[k.b]];k.b_=band(...a,...b,0x5f9ad0,.5)},knoten=(j)=>saeule(NP[j][0],NP[j][1],j===0||j===5?2.6:1.8,j===5?0xff6a5a:j?0x6ab0ff:0x5fe08a,1.3);
    pzFeld({t:{q:kap?'Routrix bekommt Energie vom PC bis zum Server, immer auf dem günstigsten Weg.\nKapp eine Leitung, die auf diesem Weg liegt. Danach nimmt sie den nächstbesten.':'Die Zahlen sind die Kosten der Leitungen.\nLauf den günstigsten Weg vom PC zum Server ab.',svg:nBild(K),w:''},need,hd:hdR(kap?'✂ Leitungen kappen':'🌐 Kürzester Weg'),hint:kap?'Stell dich auf die Zahl einer Leitung, um sie zu kappen':'Fang beim PC an und lauf von Router zu Router',bt:kap?'Die Verbindung ist gekappt!':'Das Paket ist angekommen!',
      bau(S){for(const k of K)linie(S,k);if(kap){NP.forEach((p,j)=>{knoten(j);schild(NN[j],p[0],j===0||j===5?3.5:2.7,p[1],'#fff','#0b2740e6',1.6)});for(const k of K){const p=feldP(String(k.t),(NP[k.a][0]+NP[k.b][0])/2,(NP[k.a][1]+NP[k.b][1])/2,1.7);p.k=k}}
        else{for(const k of K)schild(String(k.t),(NP[k.a][0]+NP[k.b][0])/2,1.2,(NP[k.a][1]+NP[k.b][1])/2,'#ffe58a','#0d0916e6',1.9);NP.forEach((p,j)=>{feldP(NN[j],p[0],p[1],2.3,j===5?0x9a2a2a:j?undefined:0x1f8a4a).j=j})}},
      tap(p,S){if(kap){const w=nWeg(K),t=w.p.map(x=>NN[x]).join(' – ');if(!aufWeg(K,p.k))return {ok:0,y:`${NN[p.k.a]} – ${NN[p.k.b]} liegt nicht auf dem günstigsten Weg.`};p.k.w=1;S.ex.remove(p.k.b_);debris(new V3(p.x,.5,p.z),0x5fd0ff,12,6);p.done=1;feldWeg(p);S.t.svg=nBild(K);const z=nWeg(K);S.t.w='Dijkstra findet immer den günstigsten Weg. Fällt eine Leitung aus, rechnet der Router neu.';return {ok:1,y:`Richtig: ${t} kostete ${w.d}.`+(z&&S.n+1<need?' Jetzt nimmt sie einen neuen Weg.':''),n:1,end:!z||S.n+1>=need}}
        const W=F.w.p;if(p.j!==W[i+1]){const v=i<0?0:W[i],k=K.find(k=>k.a===v&&k.b===p.j||k.b===v&&k.a===p.j);return {ok:0,y:i<0?'Der Weg beginnt beim PC.':!k?`Von ${NN[v]} gibt es keine Leitung nach ${NN[p.j]}.`:`Über ${NN[p.j]} wird es teurer. Rechne die Kosten bis zum Server zusammen.`}}
        const v=W[i];i++;S.t.svg=nBild(K,W.slice(0,i+1));if(i){const k=K.find(k=>k.a===v&&k.b===p.j||k.b===v&&k.a===p.j);k.b_.mt.color.setHex(0x5fe08a)}p.c=0x1f9a5a;S.t.w=`${W.map(x=>NN[x]).join(' – ')} kostet ${F.w.d}. Das ist der günstigste Weg.`;return {ok:1,y:NN[p.j]+' erreicht.',n:1,end:i===W.length-1}},
      sol(){return kap?this.plates.find(p=>aufWeg(K,p.k)):this.plates.find(p=>p.j===F.w.p[i+1])},bad(){return kap?this.plates.find(p=>!aufWeg(K,p.k)):this.plates.find(p=>p.j!==F.w.p[i+1]&&p.j!==F.w.p[i])}})},
  neuro(){const rd=leicht()?0:raid.rd,KN=['Würfel','Kugel'];
    if(rd===0){const ks=[3,pick([1,5])],need=leicht()?1:2;let F;const neu=S=>{exLeer(S);F=knnFrage(ks[S.n]||3);S.t.q=`k nächste Nachbarn mit k = ${F.k}.\nZu welcher Klasse gehört der neue Punkt „?“`;S.t.svg=bildG(156,120,[...F.L.map(p=>({x:78+p.x*5.2,y:60+p.z*5.2,r:6.5,q:!p.c,f:p.c?'#ff9a3a':'#3a9aff'})),{x:78+F.q.x*5.2,y:60+F.q.z*5.2,r:9,t:'?',f:'#1a1030'}],[]);
        for(const p of F.L){const g=new T.Group(),m=p.c?new T.Mesh(SPHG,mat(0xff9a3a,1)):new T.Mesh(BOX,mat(0x3a9aff,1));m.scale.setScalar(p.c?.75:1.25);m.position.y=1.2;g.add(m,glow(p.c?0xff9a3a:0x3a9aff,3,.4));g.children[1].position.y=1.2;g.position.set(p.x,ht(p.x,p.z),p.z);exA(g)}const s=saeule(F.q.x,F.q.z,1.6,0xe8e0ff,.7);schild('?',F.q.x,3,F.q.z,'#fff','#5a2a9ae6',2.4);S.neu=s};
      return pzFeld({t:{q:'',w:'Beim k-nächste-Nachbarn-Verfahren entscheidet die Mehrheit der k nächsten Trainingsdaten.'},need,hd:hdR('🔎 Nächste Nachbarn'),hint:'Such die nächsten Nachbarn von „?“ und stell dich auf die Klasse, die dort überwiegt',bt:'Richtig erkannt!',
        bau(S){neu(S);KN.forEach((n,i)=>{feldP(n,i?5.5:-5.5,14.5,2.2,i?0xb05a10:0x1f5fb0).k_=i})},
        tap(p,S){const t=`Von den ${F.k===1?'nächsten Punkten zählt nur einer: ':F.k+' nächsten sind '+(F.k-F.m)+' Würfel und '+F.m+(F.m===1?' Kugel: ':' Kugeln: ')}${KN[F.r]}.`;if(p.k_!==F.r)return {ok:0,y:t};const end=S.n+1>=need;ring(F.q.x,F.q.z,F.R_,0x8dffc4,.9,true);if(!end){S.n++;neu(S);S.n--}return {ok:1,y:t,n:1,end}},
        sol(){return this.plates[F.r]},bad(){return this.plates[1-F.r]}})}
    if(rd===1){const F=gradFrage(),kx=k=>(k%5-2)*5.2,kz=k=>((k/5|0)-2)*5+2;let k=F.s,los=0,n=0;const st=S=>{for(const p of [...S.plates])feldWeg(p);if(!los)feldP('Start',kx(k),kz(k),2,0x1f8a4a).k_=k;else for(const j of F.nb(k))feldP('Fehler '+F.F[j],kx(j),kz(j),1.9).k_=j;S.t.q=`Gradientenabstieg: Geh immer zum Nachbarfeld mit dem kleinsten Fehler.\n${los?'Dein Fehler: '+F.F[k]:'Fang auf dem grünen Feld an'}`;S.t.svg=bildG(130,122,[...Array(25).keys()].map(j=>({x:17+j%5*24,y:13+(j/5|0)*24,q:1,r:11,t:los&&(j===k||F.nb(k).includes(j))?F.F[j]:'',f:j===k?'#1f9a5a':los&&F.nb(k).includes(j)?'#1f6fb0':'#241a3a'})),[])};
      return pzFeld({t:{q:'',w:`Alle Nachbarfelder haben einen größeren Fehler: Das Minimum ist erreicht. So lernt ein neuronales Netz seine Gewichte.`},hd:hdR('📉 Lernen'),hint:'Nur die Nachbarfelder sind sichtbar. Lauf zum kleinsten Fehler',bt:'Minimum gefunden!',
        bau(S){for(let j=0;j<25;j++){const m=new T.Mesh(new T.PlaneGeometry(4.6,4.4),TMAT(0x6a4ac0,.28));m.userData.own=1;m.rotation.x=-Math.PI/2;m.position.set(kx(j),ht(0,0)+.05,kz(j));m.renderOrder=1;exA(m)}st(S)},
        tap(p,S){if(!los){los=1;st(S);return {ok:1,y:'Los geht es.',n:1}}const b=Math.min(...F.nb(k).map(j=>F.F[j]));if(F.F[p.k_]!==b)return {ok:0,y:`Fehler ${F.F[p.k_]} ist nicht der kleinste in der Nachbarschaft.`};k=p.k_;const end=k===F.z,y=`Der Fehler sinkt auf ${F.F[k]}.`;if(!end)st(S);return {ok:1,y,n:1,end}},
        sol(){return los?this.plates.reduce((a,b)=>!a||F.F[b.k_]<F.F[a.k_]?b:a,null):this.plates[0]},bad(){return los?this.plates.reduce((a,b)=>!a||F.F[b.k_]>F.F[a.k_]?b:a,null):null}})}
    const F=neuFrage(),w=[1,1],vz=x=>x<0?'('+x+')':x,NA=i=>F.Z[i]?'Freund':'Feind',st=S=>{S.t.q=`Neuron: Summe = x1 · w1 + x2 · w2\nAb 5 meldet es „Freund“, darunter „Feind“.\n${F.B.map((b,i)=>`${NA(i).padEnd(6)}  x1 = ${b[0]}, x2 = ${b[1]}`).join('\n')}`;S.t.svg=bildG(170,92,[{x:18,y:22,t:'x1'},{x:18,y:70,t:'x2'},{x:104,y:46,r:18,t:'Σ'},{x:154,y:46,r:13,t:'≥5',q:1}],[{a:0,b:2,t:'w1 = '+w[0]},{a:1,b:2,t:'w2 = '+w[1]},{a:2,b:3}])};
    pzFeld({t:{q:'',w:'Lernen heißt: die Gewichte so lange ändern, bis das Neuron alle Beispiele richtig erkennt.'},hd:hdR('🧠 Neuron'),hint:'Stell die Gewichte ein und geh dann auf „Testen“',bt:'Das Neuron erkennt alle!',
      bau(S){[[0,1,-11,-1],[0,-1,-11,7],[1,1,11,-1],[1,-1,11,7]].forEach(([i,d,x,z])=>{const p=feldP(`w${i+1} ${d>0?'+ 1':'− 1'}`,x,z,2);p.i=i;p.d=d});S.te=feldP('Testen',0,12,2.4,0x9a6a10);S.ku=[0,1].map(i=>{const x=i?5:-5;band(x,-6,0,-12,0xb08aff,.6);return saeule(x,-6,1,0x8a68d8,1.8,1)});st(S)},
      tick(dt,S){S.ku.forEach((g,i)=>{const m=g.children[0],h=Math.max(.3,1+(w[i]+3)*.6);m.scale.y+=(h-m.scale.y)*Math.min(1,dt*8);m.position.y=m.scale.y/2})},
      tap(p,S){if(p.d){const v=w[p.i]+p.d;if(Math.abs(v)>3)return {y:'Die Gewichte gehen von −3 bis 3.'};w[p.i]=v;st(S);return {y:`w${p.i+1} ist jetzt ${v}.`}}if(F.ok(w))return {ok:1,end:1};const i=F.B.findIndex((b,j)=>(F.s(b,w)>=5?1:0)!==F.Z[j]),b=F.B[i];return {ok:0,y:`${b[0]} · ${vz(w[0])} + ${b[1]} · ${vz(w[1])} = ${F.s(b,w)}, gemeldet wird „${F.Z[i]?'Feind':'Freund'}“. Es ist aber ein ${NA(i)}.`}},
      sol(){const z=F.L.reduce((a,b)=>Math.abs(b[0]-w[0])+Math.abs(b[1]-w[1])<Math.abs(a[0]-w[0])+Math.abs(a[1]-w[1])?b:a);return this.plates.find(p=>p.d&&(z[p.i]-w[p.i])*p.d>0)||this.te},bad(){return F.ok(w)?null:this.te}})}});
/* Schmuck am Boss, passend zum Thema */
function raidDeko(e,r,c){const w=new T.Group(),h=e.h/e.sk,L=r.dk||[];if(r.k==='neuro'){[3,4,2].forEach((n,k)=>{for(let i=0;i<n;i++){const m=new T.Mesh(SPHG,mat(k%2?0xff9ad8:c,1));m.scale.setScalar(.2);m.position.set((k-1)*1.5,h*.75+(i-(n-1)/2)*.8,-1.1);w.add(m)}});return w}
  if(r.k==='sort'){for(let i=0;i<10;i++){const a=i/10*TAU,m=new T.Mesh(BOX,mat(i%2?c:0xffffff,1)),q=.3+i*.14;m.scale.set(.26,q,.26);m.position.set(Math.sin(a)*1.8,h*.45+q/2,Math.cos(a)*1.8);w.add(m)}return w}
  if(r.k==='poly'){[0xff5a4a,0x4a9aff,0xffc83a,0x5fe08a,0xb07bff].forEach((q,i)=>{const a=i/5*TAU,m=new T.Mesh(i%2?SPHG:BOX,mat(q,1));m.scale.setScalar(i%2?.3:.5);m.rotation.set(.6,.4,0);m.position.set(Math.sin(a)*1.8,h*.65,Math.cos(a)*1.8);w.add(m)});return w}
  L.forEach((t,i)=>{const a=i/L.length*TAU,l=label(t,'#ffffff',Math.max(48,t.length*20+24),'#0b2740cc');l.material.depthTest=true;l.scale.multiplyScalar(1.2);l.position.set(Math.sin(a)*1.8,h+.45+Math.sin(a*2)*.12,Math.cos(a)*1.8);w.add(l)});return w}
function raidFree(i){const c=raid.cp[i],F=raid.F;raid.i=i;c.wart=c.nt=0;c.immT=0;c.stunT=1.2;c.castT=1.2;raidLab(c,F.c[i]+' = '+F.v[i],'#8dffc4','#063a24e6');ring(c.g.position.x,c.g.position.z,4,0x5fe08a,.6,true)}
/* Eine Kopie ist besiegt: Ihr Ergebnis geht an den Aufruf davor */
function raidCopy(c){if(!raid||!raid.F)return;const F=raid.F,i=c.rc-1,o=rekOpt(F,i);beam(chest(c),chest(raid.cp[i]),0x8dffc4);sfx('lvl');raid.bb=raid.bb.filter(([x,b])=>x!==c||(bubFree(b),false));
  pzRaid('plat',()=>({q:`${F.c[c.rc]} liefert ${F.v[c.rc]} zurück.\n${F.c[i]} = ${F.s[i]}\nWas liefert ${F.c[i]}?`,o,r:String(F.v[i]),w:`${F.c[i]} = ${F.w(i)}`}),1,{hd:hdR('🪞 Rekursion'),bt:'Alle Aufrufe sind aufgelöst!',fin:i?()=>raidFree(i):undefined,open:()=>{raid.cp=null;raid.F=null;const e=raid.e;e.nt=0;raidLab(e,F.c[0]+' = '+F.v[0],'#8dffc4','#063a24e6')}})}
function raidKey(){const {rd,kw}=raid,{W,c,k,K,v}=kw,x=[];for(const q of shuffle([...[...W].map((_,i)=>abc(c[i],k[i%k.length])),...'AEINRSTDHU'].filter(q=>!W.includes(q))))if(x.length<3&&!x.includes(q))x.push(q);const al='Alphabet:   '+ABC;
  const q=`Geheimtext: ${c}\n`+(v?`Schlüssel:  ${[...W].map((_,i)=>K[i%3]).join('')}  (A = 0, B = 1, C = 2 …)\n${al}`:rd?`${abc('E',k[0])} steht für E.\n${al}`:`Geheim:     ${[...ABC].map(q=>abc(q,k[0])).join('')}\nKlar:       ${ABC}`);
  pzRaid('ord',()=>({q,s:[...W],x,w:`${c} heißt ${W}.`,ja:(o,i)=>`${c[i]} wird zu ${o}`,no:(o,i)=>`stimmt nicht. ${c[i]} musst du um ${k[i%k.length]} zurückschieben.`}),W.length,{hd:hdR('🔑 Entschlüsseln'),hint:'Lauf den Klartext Buchstabe für Buchstabe ab',bt:'Entschlüsselt!',open:()=>{raid.nm='';raid.kw=null;raidName()}})}
function raidTick(dt){const r=raid,{e,f,R:D}=r,c=AREAS[A].cry;r.wt-=dt;
  $('bossbar').firstElementChild.style.transform=`scaleX(${Math.max(0,e.hp/e.max)})`;if(f)$('bossbar2').firstElementChild.style.transform=`scaleX(${Math.max(0,f.hp/f.max)})`;
  if(r.rd<0){if(e.castT<=.3)raidRound();return}
  for(const [x,b] of r.bb){b.visible=!x.dead&&x.immT>1e6&&!(shd&&shd.e===x);b.position.copy(chest(x));b.rotation.y+=dt*.5;b.children[1].material.opacity=.3+.2*Math.sin(tA*3)}
  if(r.deco){if(D.k==='neuro')r.deco.children.forEach((q,i)=>q.scale.setScalar(.2+.09*Math.sin(tA*5-(i<3?0:i<7?1.6:3.2))));else if(D.k!=='rek')r.deco.rotation.y+=dt*(e.immT>1e6?1.6:.3);else r.deco.children.forEach((q,i)=>q.rotation.z+=dt*(i%2?-1:1)*(e.immT>1e6?.9:.2))}
  if(r.ch){r.ch.visible=!!r.lk;if(r.lk){const a=chest(e),b=chest(f),n=r.ch.children.length;r.ch.children.forEach((m,i)=>{const k=(i+.5)/n;m.position.lerpVectors(a,b,k);m.position.y-=Math.sin(k*Math.PI)*1.2-Math.sin(tA*5+i)*.08;m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)})}}
  if(r.key){for(const k of r.key){k.a+=dt*.11*r.rd;k.x=Math.sin(k.a)*13;k.z=Math.cos(k.a)*13;k.g.position.set(k.x,ht(k.x,k.z)+Math.sin(tA*2.5+k.a)*.15,k.z);k.g.rotation.y+=dt*2;if(Math.hypot(P.x-k.x,P.z-k.z)<1.9){k.got=1;r.info.push(r.txt[r.info.length]);sfx('lvl');spark(k.g.position.clone().setY(1.5),0xffd23b,26,5,{life:.6});scene.remove(k.g)}}
    r.key=r.key.filter(k=>!k.got);if(!r.key.length){r.key=null;raidKey();return}}
  /* Schluss bei Tabulara: Auf KUNDE verweist der Fremdschlüssel in BESTELLUNG. Also muss BESTELLUNG zuerst weg */
  if(f&&r.rd===2&&!shd){
    if(!f.dead&&f.hp<=1.5){f.lim=undefined;f.add=1;f.hp=0;kill(f);bossStop(e);r.lk=0;e.nt=0;e.immT=0;e.stunT=e.castT=4;r.msg='';sfx('lvl');banner('BESTELLUNG ist gelöscht','Jetzt verweist nichts mehr auf KUNDE')}
    if(e.hp<=1.5){if(f.dead){e.lim=undefined;e.hp=0;kill(e);return}
      e.hp=e.max*.12;e.nt=1;e.immT=1e9;r.lk=1;bossStop(e);roar();sfx('wrong');r.msg='BESTELLUNG verweist mit knr noch auf KUNDE.';banner('KUNDE lässt sich nicht löschen','In BESTELLUNG verweist noch ein Fremdschlüssel darauf')}}}
function raidPan(){const r=raid,{e,f,R:D}=r,H=(a,b,c='')=>`<b>${a}</b><p>${esc(b)}</p>${c?`<p class="lh">${esc(c)}</p>`:''}`;if(r.rd<0)return '';
  if(f){const hd=hdR('🗄 Tabulara');if(r.rd<2){const w=e.nt?[e,f]:f.nt?[f,e]:0,z=['zwei Drittel','ein Drittel'][r.rd];return w?H(hd,`${w[0].bn} ist so weit.`,`Bring jetzt ${w[1].bn} auf ${z} ihres Lebens`):H(hd,'Die Verbindung ist gerissen.',`Bring beide Tabellen auf ${z} ihres Lebens`)}
    return f.dead?H(hd,'DELETE FROM kunde','Nichts verweist mehr auf KUNDE. Besiege sie'):H(hd,'kunde(nr, name, ort)\nbestellung(bnr, knr, artikel, preis)',r.msg?r.msg+' Lösche zuerst BESTELLUNG':'Welche Tabelle musst du zuerst löschen? knr ist ein Fremdschlüssel')}
  if(r.F)return H(hdR('🪞 Rekursion'),r.F.r,r.i===r.F.v.length-1?'Such den Basisfall: die Kopie, die auf niemanden wartet. Besiege sie':`${r.F.c[r.i]} hat sein Ergebnis. Besiege diese Kopie`);
  if(r.key)return H(hdR('🔑 Schlüsselteile: '+(3-r.key.length)+' von 3'),'Geheimtext: '+r.kw.c+(r.info.length?'\n'+r.info.join('\n'):''),'Sammle die goldenen Schlüsselteile, sie verraten das Verfahren');return ''}
/* Akt-Bosse zeigen jede Phase: Ein Treffer kann ihr Leben nicht unter die nächste Schwelle (66 %, 33 %) drücken. */
const gate=(e,a)=>{a=gate1(e,a);return e.lim===undefined?a:Math.min(a,Math.max(0,Math.ceil(e.hp-e.lim)))},gate1=(e,a)=>e.thief?a&&clamp(a,Math.ceil(e.max*.04),Math.ceil(e.max*.08)):e.boss&&e.boss!=='mini'&&e.ph<2?Math.min(a,Math.max(0,Math.ceil(e.hp-e.max*[.66,.33][e.ph]))):a;
function poolType(s=0){const d=TIER()*40+(run.atlas?40:Z*8)+s*6,p=['zombie','zombie','skel'];if(d>25)p.push('skel','imp');if(d>50)p.push('imp','imp');if(d>80)p.push('hexer');if(d>110)p.push('brute');return pick(p)}

/* ---------- Beute ---------- */
const SLOTS={weapon:['Waffe',[['dmg',8,14]]],off:['Nebenhand',[]],helm:['Helm',[['arm',6,12],['life',5,15]]],chest:['Brustpanzer',[['arm',14,26]]],legs:['Hose',[['arm',8,16],['life',5,12]]],gloves:['Handschuhe',[['arm',3,7],['as',2,4]]],boots:['Stiefel',[['arm',4,9],['spd',3,6]]],amulet:['Amulett',[['regen',.8,1.6]]],ring:['Ring',[['dmg',4,8]]]};
/* Zusatzwerte: [Name, von, bis, Einheit, fest]. fest = wächst nicht mit dem Akt (Prozentwerte, die sonst zu stark würden) */
const AFF={arm:['Rüstung',6,16,''],life:['Leben',10,25,''],dmg:['Schaden',5,12,' %'],spd:['Tempo',4,8,' %',1],regen:['Regeneration',.5,1.5,'/s'],crit:['Krit-Chance',2,5,' %',1],
  as:['Angriffstempo',3,7,' %',1],cdr:['Tempo der Tasten-Fähigkeiten',3,7,' %',1],critd:['Krit-Schaden',8,18,' %',1],aoe:['Wirkungsbereich',4,9,' %',1],lpk:['Leben pro Sieg',1,2.5,''],
  dfire:['Feuerschaden',6,13,' %'],dcold:['Kälteschaden',6,13,' %'],dchain:['Blitz- und Kettenschaden',6,13,' %'],dmelee:['Nahkampfschaden',6,13,' %'],dproj:['Geschossschaden',6,13,' %'],darea:['Flächenschaden',6,13,' %'],ddot:['Schaden über Zeit',6,13,' %'],dur:['Wirkdauer',8,15,' %',1]};
const AFFW={arm:1,life:1,dmg:3,spd:3,regen:10,crit:4,as:4,cdr:4,critd:1.2,aoe:2.5,lpk:6,dfire:1.6,dcold:1.6,dchain:1.6,dmelee:1.6,dproj:1.6,darea:1.6,ddot:1.6,dur:1};
const INAMES={helm:['Eisenhaube','Aschenhelm','Rabenmaske'],chest:['Kettenhemd','Schuppenpanzer','Lederwams'],boots:['Wanderstiefel','Schattentreter','Glutsohlen'],legs:['Reiterhose','Kettenhose','Lederhose'],gloves:['Lederhandschuhe','Panzerfäustlinge','Fingerlinge']};
/* Ringe und Amulette haben verschiedene Grundwerte */
const RINGB=[['Kupferring','dmg',4,8],['Mondring','life',8,16],['Funkenreif','crit',2,4],['Taktring','as',3,5],['Uhrwerkring','cdr',3,5],['Glutring','dfire',6,10],['Frostring','dcold',6,10],['Sturmring','dchain',6,10],['Virenring','ddot',6,10],['Schlagring','dmelee',6,10],['Zielring','dproj',6,10]],
  AMUB=[['Bernsteinamulett','regen',.8,1.6],['Herzsteinamulett','lpk',1.5,3],['Falkenauge','critd',12,20],['Uhrenanhänger','cdr',3,5],['Sternenamulett','aoe',5,9],['Kompassanhänger','spd',3,6],['Sanduhranhänger','dur',9,15]];
/* Beinamen seltener Gegenstände stehen hinter dem Namen: „Kurzbogen der Chiffre“ */
const PREG=['des Wächters','der Morgenröte','des Nordwinds','der Glut','des Wanderers','der Sterne'],PRE=['des Bitfürsten','der Schleife','des Compilers','des Routers','der Chiffre','des Schlüssels'];
const fixName=it=>{if(it&&!it.uid&&typeof it.name==='string'){const m=/^(Des|Der) (.+?): (.+)$/.exec(it.name);if(m){it.name=m[3]+' d'+m[1].slice(1)+' '+m[2];it.pre=1}}};
const rnd=(k,v)=>k==='regen'?Math.round(v*10)/10:Math.round(v),affSc=(k,sc)=>AFF[k][4]?1:sc;
function rollAff(sc,not=[]){const k=pick(Object.keys(AFF).filter(k=>!not.includes(k))),f=AFF[k];return [k,rnd(k,rand(f[1],f[2])*affSc(k,sc))]}
/* Legendäre Gegenstände: Pioniere der Informatik. lb = Gebiet, in dem sie bevorzugt fallen */
const UNIQ={
  zuse:{n:'Zuses Relaispanzer',slot:'chest',lb:0,base:{arm:30,life:20},fx:{proj:1},u:1,e:'+1 Geschoss. Im Kampf schaltet das Relais alle 10 Sekunden für 4 Sekunden auf Ein: Dann greifst du doppelt so schnell an.',lore:'Konrad Zuse stellte 1941 in Berlin die Z3 vor, den ersten funktionsfähigen, frei programmierbaren Rechner.'},
  shannon:{n:'Shannons Bit',slot:'ring',lb:0,base:{dmg:8},fx:{crit:.08},u:1,e:'+8 % kritische Trefferchance. Jeder kritische Treffer zerspringt in zwei Funken, die auf Gegner daneben fliegen.',lore:'Claude Shannon begründete 1948 die Informationstheorie und machte das Bit zur Einheit der Information.'},
  lovelace:{n:'Lovelaces Notenring',slot:'ring',lb:1,base:{dmg:10},u:1,e:'Angriffe lösen mit 25 % Chance ein zweites Mal aus',lore:'Ada Lovelace schrieb 1843 das erste veröffentlichte Programm, für eine Rechenmaschine, die nie fertig gebaut wurde.'},
  turing:{n:'Turings Band',slot:'ring',lb:1,base:{dmg:6,crit:3},u:1,e:'Treffer halten Gegner mit 8 % Chance 1,5 s lang an',lore:'Alan Turing bewies 1936: Kein Programm kann für jedes andere Programm entscheiden, ob es jemals anhält.'},
  dijkstra:{n:'Dijkstras Wegfinder',slot:'boots',lb:2,base:{arm:10,spd:6},fx:{spd:.08},u:1,e:'Kürzester Weg: Beim Ausweichen verbindet ein Lichtstrahl bis zu 5 Gegner und trifft sie alle. Ausweichen lädt 40 % schneller.',lore:'Edsger Dijkstra fand 1956 einen Algorithmus für kürzeste Wege in Graphen, nach eigener Aussage in zwanzig Minuten.'},
  hopper:{n:'Hoppers Motte',slot:'helm',lb:3,base:{arm:12,life:15},u:1,e:'Treffer verbuggen Gegner: 3 s lang 20 % mehr Schaden',lore:'Grace Hoppers Team fand 1947 eine Motte im Relais des Mark II und klebte sie als „ersten echten Bug“ ins Logbuch.'},
  hamilton:{n:'Hamiltons Prioritätshelm',slot:'helm',lb:3,base:{arm:16,life:20},u:1,e:'Unter 35 % Leben erleidest du halb so viel Schaden, und deine Fähigkeiten laden doppelt so schnell.',lore:'Margaret Hamilton prägte den Begriff Software Engineering. Ihre Software rettete 1969 die Mondlandung, weil sie Wichtiges zuerst erledigte.'},
  liskov:{n:'Liskovs Ersetzungsharnisch',slot:'chest',lb:3,base:{arm:36},fx:{lifeMul:.12},u:1,e:'+12 % mehr Leben. Trinkst du einen Heiltrank, springt ein Spiegelbild für dich ein und lenkt die Gegner ab.',lore:'Barbara Liskov formulierte 1987 das Ersetzungsprinzip: Ein Objekt einer Unterklasse muss sich überall wie eines der Oberklasse verwenden lassen.'},
  chomsky:{n:'Chomskys Grammatikkrone',slot:'helm',lb:4,base:{arm:10,life:10},fx:{area:.1},u:1,e:'+10 % Wirkungsbereich. Jede dritte aktive Fähigkeit wird riesig: doppelter Schaden und 50 % größer.',lore:'Noam Chomsky ordnete 1956 formale Grammatiken in eine Hierarchie, die heute seinen Namen trägt.'},
  bernerslee:{n:'Berners-Lees Netzgewand',slot:'chest',lb:5,base:{arm:22,life:15},fx:{chain:1},u:1,e:'Alle 8 Sekunden wirfst du ein Netz über bis zu 6 Gegner. Es hält sie 2,5 Sekunden fest. Bosse werden langsamer.',lore:'Tim Berners-Lee erfand 1989 am CERN das World Wide Web mit HTML, HTTP und URLs.'},
  diffie:{n:'Diffie-Hellmans Schlüsselreif',slot:'ring',lb:6,base:{dmg:6,life:10},u:1,e:'Jeder besiegte Gegner heilt dich um 2 % deines Lebens. Jeder achte gibt dir dazu einen Schild.',lore:'Whitfield Diffie und Martin Hellman zeigten 1976, wie zwei Fremde über eine abgehörte Leitung einen gemeinsamen Schlüssel vereinbaren.'},
  codd:{n:'Codds Relationsstiefel',slot:'boots',lb:7,base:{arm:8,spd:5},u:1,e:'Gegner lassen 40 % mehr Gold und Beute fallen. Hebst du Gold auf, fliegt eine Münze auf den nächsten Gegner.',lore:'Edgar F. Codd beschrieb 1970 das relationale Datenbankmodell: Daten in Tabellen, verknüpft über Schlüssel.'},
  weizenbaum:{n:'Weizenbaums Spiegel',slot:'ring',lb:8,base:{dmg:8,regen:1},u:1,e:'3 % des Schadens heilen dich. Jedes zweite Geschoss, das dich treffen würde, fliegt zu den Gegnern zurück.',lore:'Joseph Weizenbaum schrieb 1966 das Chatprogramm ELIZA und warnte danach davor, Computern menschliches Urteilen zu überlassen.'},
  neumann:{n:'Von Neumanns Speicherhelm',slot:'helm',lb:0,base:{arm:14,life:15},fx:{cdr:.06},u:1,e:'Jeder zwölfte Treffer macht sofort eine aktive Fähigkeit wieder bereit (höchstens alle 3 Sekunden).',lore:'John von Neumann beschrieb 1945 einen Rechner, der Programm und Daten im selben Speicher ablegt. So sind die meisten Computer bis heute gebaut.'},
  knuth:{n:'Knuths Kunstreif',slot:'ring',lb:1,base:{dmg:8},u:1,e:'Jeder 40. Treffer schlägt ein neues Kapitel auf: 5 Sekunden lang machst du doppelten Schaden.',lore:'Donald Knuth schreibt seit 1968 an „The Art of Computer Programming“, dem Standardwerk über Algorithmen.'},
  hoare:{n:'Hoares Sortierstiefel',slot:'boots',lb:2,base:{arm:8,spd:5},fx:{spd:.08},u:1,e:'Teile und herrsche: Beim Ausweichen fegst du alle Gegner neben dir nach links und rechts zur Seite.',lore:'Tony Hoare erfand 1959 Quicksort: Ein Pivotelement teilt die Liste, dann sortiert man beide Teile rekursiv.'},
  goldberg:{n:'Goldbergs Objektmantel',slot:'chest',lb:3,base:{arm:26,life:20},fx:{regen:2},u:1,e:'Ein kleiner Roboter begleitet dich und kämpft mit. +2 Leben pro Sekunde.',lore:'Adele Goldberg entwickelte in den 1970ern mit Alan Kay die objektorientierte Sprache Smalltalk.'},
  backus:{n:'Backus’ Notationsreif',slot:'ring',lb:4,base:{dmg:6,life:8},u:1,e:'Jeder besiegte Gegner löst mit 35 % Chance einen Kettenblitz aus. Besiegt der noch jemanden, geht es weiter.',lore:'John Backus leitete 1957 die Entwicklung von Fortran und beschrieb 1959 Grammatiken in der heutigen Backus-Naur-Form.'},
  lamarr:{n:'Lamarrs Frequenzring',slot:'ring',lb:5,base:{dmg:6,spd:3},fx:{as:.05},u:1,e:'Frequenzsprung: Deine Treffer wechseln alle 4 Sekunden. Feuer lässt brennen, Kälte bremst, Blitz springt über.',lore:'Hedy Lamarr ließ sich 1942 mit George Antheil das Frequenzsprungverfahren patentieren, eine Grundlage späterer Funktechnik.'},
  rsa:{n:'RSA-Siegel',slot:'helm',lb:6,base:{arm:12,life:12},fx:{crit:.03},u:1,e:'Jeder Treffer setzt ein Siegel auf den Gegner. Beim fünften Siegel gibt es eine Explosion.',lore:'Ron Rivest, Adi Shamir und Leonard Adleman veröffentlichten 1977 das RSA-Verfahren mit öffentlichem und privatem Schlüssel.'},
  chen:{n:'Chens Beziehungsharnisch',slot:'chest',lb:7,base:{arm:30,life:15},fx:{arm:30},u:1,e:'+30 Rüstung. Jeder Gegner in deiner Nähe senkt erlittenen Schaden um 4 % und macht dich 6 % stärker (bis zu 5 Gegner).',lore:'Peter Chen stellte 1976 das Entity-Relationship-Modell vor, mit dem man Datenbanken grafisch plant.'},
  sparck:{n:'Spärck Jones’ Suchstiefel',slot:'boots',lb:8,base:{arm:8,spd:6},fx:{spd:.06},u:1,e:'Alle 6 Sekunden markiert die Suche den stärksten Gegner in deiner Nähe: Er erleidet 40 % mehr Schaden.',lore:'Karen Spärck Jones zeigte 1972, dass seltene Wörter bei der Suche mehr zählen sollten. Die Idee steckt bis heute in Suchmaschinen.'},
  /* Hose, Handschuhe, Amulett. x = Nachteil: Solche Teile legt das Spiel nie von selbst an. */
  babbage:{n:'Babbages Zahnradhose',slot:'legs',lb:0,base:{arm:14,life:12},u:1,e:'Schwungrad: Solange du läufst, greifst du immer schneller an, nach 3 Sekunden um 60 %.',x:'Stehst du still, greifst du 25 % langsamer an.',lore:'Charles Babbage entwarf ab 1834 die Analytical Engine, eine programmierbare Rechenmaschine aus Zahnrädern. Fertig gebaut wurde sie nie.'},
  wirth:{n:'Wirths Schwerlasthose',slot:'legs',lb:1,base:{arm:30,life:30},fx:{lifeMul:.35,taken:-.1,spd:-.15},u:1,e:'+35 % mehr Leben, 10 % weniger erlittener Schaden. Beim Laufen bebt unter dir der Boden und trifft alle Gegner neben dir.',x:'Du läufst 15 % langsamer.',lore:'Niklaus Wirth veröffentlichte 1970 die Sprache Pascal. Er spottete, Software werde schneller langsam, als Hardware schnell wird.'},
  cerf:{n:'Cerf-Kahns Pakethose',slot:'legs',lb:5,base:{arm:18,life:20},u:1,e:'Schaden kommt in Paketen: Er verteilt sich über 5 Sekunden, und jeder besiegte Gegner löscht ein Fünftel vom Rest.',x:'Dein Leben füllt sich nicht mehr von selbst auf.',lore:'Vint Cerf und Bob Kahn beschrieben 1974 TCP: Daten reisen in Paketen, und was verloren geht, wird noch einmal geschickt.'},
  hollerith:{n:'Holleriths Lochkartenhose',slot:'legs',lb:7,base:{arm:16,life:14},u:1,e:'Zählwerk: Jeder 12. besiegte Gegner löst eine große Explosion um dich aus.',lore:'Herman Hollerith wertete die US-Volkszählung von 1890 mit Lochkarten aus. Aus seiner Firma ging später IBM hervor.'},
  bartik:{n:'Bartiks Steckhandschuhe',slot:'gloves',lb:0,base:{arm:6,as:4},u:1,e:'Jeder 8. Treffer schickt einen Kettenblitz los, der auf bis zu 5 Gegner überspringt.',lore:'Jean Bartik und fünf weitere Frauen programmierten 1945 den ENIAC, indem sie Kabel umsteckten und Schalter stellten.'},
  karazuba:{n:'Karazubas Rechenhandschuhe',slot:'gloves',lb:1,base:{arm:6,crit:5},u:1,e:'Kritische Treffer machen doppelt so viel Schaden wie sonst.',x:'Treffer ohne Krit machen 30 % weniger Schaden.',lore:'Anatoli Karazuba fand 1960 einen Weg, große Zahlen mit weniger Rechenschritten malzunehmen: Er zerlegt sie in Hälften.'},
  huffman:{n:'Huffmans Packhandschuhe',slot:'gloves',lb:2,base:{arm:6,dproj:12},u:1,e:'Alle zusätzlichen Geschosse werden in eines gepackt. Es macht je gepacktem Geschoss 70 % mehr Schaden.',x:'Jeder Schuss besteht nur noch aus einem Geschoss.',lore:'David Huffman fand 1952 als Student ein Verfahren, das häufige Zeichen kurz und seltene lang codiert. Es steckt in ZIP und JPEG.'},
  engelbart:{n:'Engelbarts Zeigehandschuhe',slot:'gloves',lb:3,base:{arm:7,as:4},u:1,e:'Der Gegner in deinem Fadenkreuz erleidet 60 % mehr Schaden.',x:'Alle anderen Gegner erleiden 15 % weniger.',lore:'Douglas Engelbart führte 1968 die Computermaus öffentlich vor, dazu Hypertext und Videokonferenz, alles in einem Vortrag.'},
  johnson:{n:'Johnsons Bahnhandschuhe',slot:'gloves',lb:8,base:{arm:7,dmg:8},fx:{as:.4,cdr:-.3},e:'+40 % Angriffstempo',x:'Aktive Fähigkeiten laden 30 % langsamer.',lore:'Katherine Johnson berechnete bei der NASA Flugbahnen von Hand. John Glenn startete 1962 erst, als sie die Zahlen des Computers geprüft hatte.'},
  thompson:{n:'Thompson-Ritchies Einzweck-Amulett',slot:'amulet',lb:3,base:{cdr:5,life:10},u:1,e:'Eine Sache, aber richtig: Deine erste aktive Fähigkeit macht 150 % mehr Schaden und lädt doppelt so schnell.',x:'Alle anderen aktiven Fähigkeiten sind gesperrt. Auren wirken weiter.',lore:'Ken Thompson und Dennis Ritchie entwickelten ab 1969 Unix. Ein Leitsatz daraus: Jedes Programm soll eine Sache tun, die aber gut.'},
  rabin:{n:'Rabins Würfelamulett',slot:'amulet',lb:4,base:{crit:4},u:1,e:'Jeder Treffer würfelt seinen Schaden: irgendwo zwischen 40 % und 260 %.',x:'Verlassen kannst du dich auf keinen Treffer.',lore:'Michael Rabin machte 1980 den Zufall zum Werkzeug: Sein Primzahltest irrt sich fast nie und ist dafür sehr schnell.'},
  goedel:{n:'Gödels Unvollständigkeit',slot:'amulet',lb:4,base:{dmg:10},fx:{more:.6,lifeMul:-.35},e:'+60 % Schaden für alles',x:'Dein Leben bleibt unvollständig: 35 % weniger Leben.',lore:'Kurt Gödel bewies 1931: In jedem widerspruchsfreien System, das rechnen kann, gibt es wahre Sätze, die sich darin nicht beweisen lassen.'},
  perlman:{n:'Perlmans Spannbaum',slot:'amulet',lb:5,base:{aoe:6,regen:1},u:1,e:'Jeder Treffer gibt 30 % seines Schadens an den nächsten Gegner daneben weiter.',lore:'Radia Perlman entwickelte 1985 das Spanning Tree Protocol. Es verhindert, dass Daten in einem Netz endlos im Kreis laufen.'},
  merkle:{n:'Merkles Hashkette',slot:'amulet',lb:6,base:{dmg:6,lpk:2},u:1,e:'Kette: Jeder besiegte Gegner macht dich 3 % stärker, bis zu 90 %.',x:'Wirst du getroffen, reißt die Kette, und du fängst wieder bei null an.',lore:'Ralph Merkle beschrieb 1979 Bäume aus Hashwerten. Ändert sich irgendwo ein Zeichen, passt der oberste Hash nicht mehr. Blockchains nutzen das.'},
  gray:{n:'Grays Transaktionsring',slot:'ring',lb:7,base:{dmg:7,life:10},u:1,e:'Alles oder nichts: Mit mehr als 80 % Leben machst du 50 % mehr Schaden.',x:'Mit weniger Leben machst du 15 % weniger Schaden.',lore:'Jim Gray arbeitete in den 1970ern die Idee der Transaktion aus: Entweder gelingen alle Schritte, oder es bleibt alles, wie es war.'},
  lamport:{n:'Lamports Uhrenring',slot:'ring',lb:8,base:{cdr:5,dmg:6},u:1,e:'Alle 10 Sekunden läuft die Zeit für alle Gegner in deiner Nähe 4 Sekunden lang langsamer.',lore:'Leslie Lamport zeigte 1978, wie sich Ereignisse auf verteilten Rechnern ordnen lassen, obwohl keine zwei Uhren gleich gehen.'},
  /* Unikate zu den Zaubern mit Viren, Ködern und Wellen */
  cohen:{n:'Cohens Laborhandschuhe',slot:'gloves',lb:6,base:{arm:6,ddot:12},u:1,e:'Jeder fünfte Treffer infiziert den Gegner. Besiegst du ihn, springt der Virus auf zwei weitere über.',lore:'Fred Cohen führte 1983 ein Programm vor, das sich selbst in andere Programme kopiert. Sein Betreuer Leonard Adleman nannte es Virus.'},
  stoll:{n:'Stolls Köderhelm',slot:'helm',lb:6,base:{arm:13,life:14},u:1,e:'Beim Ausweichen lässt du ein Spiegelbild zurück, das Gegner ablenkt (alle 8 Sekunden).',lore:'Clifford Stoll lockte 1987 einen Hacker mit erfundenen Akten an, bis man seine Leitung zurückverfolgen konnte.'},
  muuss:{n:'Muuss’ Echolot',slot:'amulet',lb:5,base:{aoe:6,cdr:3},u:1,e:'Jede aktive Fähigkeit sendet zusätzlich eine Ping-Welle um dich aus.',lore:'Mike Muuss schrieb 1983 an einem Abend das Programm ping. Er benannte es nach dem Geräusch eines Sonars.'},
  /* Unikate mit eigener Mechanik. wt = Waffen- oder Nebenhandart */
  hamming:{n:'Hammings Prüfschild',slot:'off',wt:'schild',lb:0,base:{arm:20,life:25},u:1,e:'Dornen-Aura: Gegner in deiner Nähe erleiden pro Sekunde Schaden in Höhe von 8 % deines maximalen Lebens.',lore:'Richard Hamming entwickelte 1950 Codes, die Übertragungsfehler nicht nur erkennen, sondern selbst korrigieren.'},
  moore:{n:'Moores Verdopplungsstab',slot:'weapon',wt:'stab',lb:3,min:2,base:{dmg:20},u:1,e:'Feuerball verschießt 2 zusätzliche Feuerbälle im Fächer (je 35 % Schaden).',lore:'Gordon Moore sagte 1965 voraus, dass sich die Zahl der Bauteile auf einem Chip regelmäßig verdoppelt. Das Mooresche Gesetz galt jahrzehntelang.'},
  bresenham:{n:'Bresenhams Linienläufer',slot:'boots',lb:1,base:{arm:9,spd:6},u:1,e:'Flammenspur: Beim Laufen hinterlässt du eine Feuerspur, die Gegnern 2,5 s lang schadet.',lore:'Jack Bresenham fand 1962 ein Verfahren, das gerade Linien nur mit ganzen Zahlen Pixel für Pixel aufs Raster zeichnet.'},
  boole:{n:'Booles Dreiklang',slot:'weapon',wt:'zweihand',lb:0,base:{dmg:30},u:1,e:'Jeder 3. Schwerthieb löst eine starke Schockwelle rund um dich aus (doppelter Schaden eines Hiebs).',lore:'George Boole zeigte 1854, dass sich logisches Schließen mit UND, ODER und NICHT wie Rechnen betreiben lässt.'},
  mandelbrot:{n:'Mandelbrots Splitterbogen',slot:'weapon',wt:'bogen',lb:1,base:{dmg:22},u:1,e:'Splitterpfeile: Pfeile zerspringen beim ersten Treffer in 3 Splitter (je 40 % Schaden).',lore:'Benoît Mandelbrot prägte 1975 das Wort Fraktal für Formen, die im Kleinen so aussehen wie im Großen. Am Computer wurden sie sichtbar.'},
  erlang:{n:'Erlangs Warteschlangenköcher',slot:'off',wt:'koecher',lb:2,base:{dmg:12,crit:4},fx:{as:.1},u:1,e:'+10 % Angriffstempo. Jeder besiegte Gegner löst mit 35 % Chance sofort eine Extra-Salve deiner Waffe aus.',lore:'Agner Krarup Erlang berechnete ab 1909, wie viele Leitungen eine Telefonvermittlung braucht. Daraus entstand die Warteschlangentheorie.'},
  coffman:{n:'Coffmans Verklemmungshelm',slot:'helm',lb:3,base:{arm:14,life:18},u:1,e:'Fällt dein Leben unter 35 %, erstarren alle Gegner in der Nähe für 3 s (alle 30 s).',lore:'Edward Coffman nannte 1971 vier Bedingungen, unter denen sich Prozesse gegenseitig blockieren. Fehlt eine, gibt es keine Verklemmung.'},
  sutherland:{n:'Sutherlands Lichtklinge',slot:'weapon',wt:'schwert',lb:3,base:{dmg:17},u:1,e:'Jeder Schwerthieb, der trifft, schickt eine Lichtklinge los. Sie durchschlägt alle Gegner (50 % Schaden).',lore:'Ivan Sutherland schrieb 1963 Sketchpad. Mit einem Lichtgriffel zeichnete man direkt auf den Bildschirm, der Anfang der Computergrafik.'},
  mccarthy:{n:'McCarthys Rekursionsarmbrust',slot:'weapon',wt:'armbrust',lb:4,base:{dmg:24},u:1,e:'Bolzen kehren am Ende ihrer Bahn zu dir zurück und treffen noch einmal.',lore:'John McCarthy entwarf 1958 die Sprache Lisp, in der Funktionen sich selbst aufrufen. 1955 prägte er den Begriff „künstliche Intelligenz“.'},
  metcalfe:{n:'Metcalfes Äthergewand',slot:'chest',lb:5,base:{arm:24,life:18},u:1,e:'Wirst du getroffen, springt ein Kettenblitz auf bis zu 5 Gegner über (einmal pro Sekunde).',lore:'Robert Metcalfe entwickelte 1973 bei Xerox PARC das Ethernet. Der Name erinnert an den Äther, den man einst als Träger aller Wellen vermutete.'},
  abramson:{n:'Abramsons ALOHA-Rute',slot:'weapon',wt:'zauberstab',lb:5,base:{dmg:17},u:1,e:'Jeder 5. Schuss sendet zusätzlich 8 Geschosse ringsum in alle Richtungen.',lore:'Norman Abramson nahm 1971 auf Hawaii das ALOHAnet in Betrieb, das erste Funknetz für Datenpakete. Seine Ideen stecken in Ethernet und WLAN.'},
  /* Pioniere der Mathematik und Physik */
  newton:{n:'Newtons Apfel',slot:'amulet',lb:1,base:{aoe:5,dmg:6},u:1,e:'Alle 6 Sekunden fällt ein riesiger Apfel auf den stärksten Gegner in deiner Nähe.',lore:'Isaac Newton erklärte 1687, dass dieselbe Kraft den Apfel fallen lässt und den Mond auf seiner Bahn hält: die Schwerkraft.'},
  noether:{n:'Noethers Kraftgriff',slot:'gloves',lb:2,base:{arm:9,life:12},u:1,e:'Keine Energie geht verloren: Wirst du getroffen, macht dein nächster Angriff dreifachen Schaden.',lore:'Emmy Noether bewies 1918, woher Erhaltungssätze kommen. Einer davon: Energie geht nie verloren, sie wandelt sich nur um.'},
  faraday:{n:'Faradays Feldhose',slot:'legs',lb:4,base:{arm:16,life:16},u:1,e:'Eine Lichtkugel kreist um dich und trifft Gegner. Für jede eingesetzte Aura kommt eine dazu.',lore:'Michael Faraday entdeckte 1831, wie aus Bewegung und Magneten Strom entsteht. So arbeiten Generatoren bis heute.'},
  archimedes:{n:'Archimedes’ Spiegelschild',slot:'off',wt:'schild',lb:5,base:{arm:18,life:20},u:1,e:'Alle 5 Sekunden bündelt der Schild das Sonnenlicht: Ein heller Strahl trifft alle Gegner vor dir.',lore:'Archimedes soll im alten Syrakus Schiffe mit Spiegeln in Brand gesetzt haben. Sicher ist: Er erklärte Hebel und Auftrieb.'},
  euklid:{n:'Euklids Beweismantel',slot:'chest',lb:7,base:{arm:22,life:18,cdr:4},u:1,e:'Schritt für Schritt: Jede andere aktive Fähigkeit macht die nächste 25 % stärker, bis zu 100 %. Nach 8 Sekunden Pause beginnt es von vorn.',lore:'Euklid baute vor über 2000 Jahren die Geometrie Schritt für Schritt aus wenigen Grundsätzen auf. So führt man bis heute Beweise.'},
  wilkes:{n:'Wilkes’ Zwischenspeicher',slot:'ring',lb:0,base:{cdr:6,dmg:8},u:1,e:'Aktive Fähigkeiten sind mit 30 % Chance sofort wieder bereit.',lore:'Maurice Wilkes baute 1949 den EDSAC und beschrieb 1965 einen kleinen, schnellen Zwischenspeicher vor dem Hauptspeicher: den Cache.'}};
for(const u of Object.values(UNIQ))for(const k of ['e','x'])if(u[k])u[k]=u[k].replace(/ %/g,'\u00a0%');/* kein Umbruch vor dem Prozentzeichen */
for(const t of [...TBIG.flatMap(Object.values),...ASCT.flatMap(w=>w.t.flat())])for(const k of ['p','x'])if(t[k])t[k]=t[k].replace(/ %/g,'\u00a0%');
const uE=it=>it.uid&&UNIQ[it.uid]?UNIQ[it.uid].e:it.ue||'',uX=it=>it&&it.uid&&UNIQ[it.uid]&&UNIQ[it.uid].x||'';
/* Nebenhand-Unikate fallen nur, wenn sie zur getragenen Waffe passen (Schild: Einhand, Köcher: Bogen/Armbrust) */
/* Legendäres soll nützen: Waffe derselben Art, Nebenhand passend, und Teile für aktive Fähigkeiten nur, wenn man welche einsetzt */
const UAKT=['chomsky','neumann','muuss','wilkes','thompson','euklid'];
function uPasst(k){const U=UNIQ[k],w=C.gear.weapon;if(U.slot==='off')return offOk(U.wt,w);if(U.slot==='weapon')return !!w&&U.wt===w.wt;
  if(UAKT.includes(k))return (C.act||[]).filter(g=>g&&!SKILLS[g.id].aura).length>(k==='euklid'?1:0);if(k==='huffman')return [...C.auto,...C.act].some(g=>g&&SKILLS[g.id].tags.includes('proj'));return true}
function genUnique(lbA,id){const own=[...Object.values(C.gear),...(C.bag||[])].filter(g=>g&&g.uid).map(g=>g.uid),ks=Object.keys(UNIQ).filter(uPasst);
  let pool=ks.filter(k=>UNIQ[k].lb===LA(lbA)&&!own.includes(k));/* min: fällt frühestens in diesem Akt */const early=k=>(UNIQ[k].min||0)>A&&!(run&&run.atlas);if(!pool.length||R()<.35)pool=ks.filter(k=>!own.includes(k)&&!early(k));if(!pool.length)pool=ks.filter(k=>!early(k));
  const k=id||pick(pool),U=UNIQ[k],it={slot:U.slot,rar:3,aff:[],q:0,name:U.n,uid:k,lore:U.lore,ue:U.e};if(U.wt)it.wt=U.wt;return uScale(it,uSc(TIER()))}
/* Unikate tragen die Stärke des Akts, in dem sie fallen (uSc). An der Werkbank lassen sie sich auf den aktuellen Akt aufwerten. */
const uSc=t=>(1+t*.5)*1.25,uTarget=()=>uSc(C.maxArea+.5),uCan=it=>!!(it&&it.uid&&UNIQ[it.uid]&&(it.sc||1)<uTarget()*.97);
function uScale(it,sc){const U=UNIQ[it.uid];it.base={};for(const [a,v] of Object.entries(U.base))it.base[a]=rnd(a,v*affSc(a,sc));it.sc=sc;it.ue=U.e;return it}
/* Rund zwei Drittel der Waffen und Nebenhände passen zur getragenen Waffe (gleiche Art oder gleiche Familie). Wer keine Nebenhand führen kann, findet selten eine. */
const WFAM=[['schwert','zweihand'],['stab','zauberstab'],['bogen','armbrust']],CLSW={ritter:0,magier:1,golem:1,pfad:2};
function likeW(){const w=C&&C.gear&&C.gear.weapon,fam=w?WFAM.find(f=>f.includes(w.wt)):C?WFAM[CLSW[C.cls]]:null;if(!fam||R()>=.5)return pick(Object.keys(WPN));return w&&R()<.6?w.wt:pick(fam)}
function likeO(){const w=C&&C.gear&&C.gear.weapon,ok=w?Object.keys(OFF).filter(o=>offOk(o,w)):[];return ok.length&&R()<.45?pick(ok):pick(Object.keys(OFF))}
function genItem(rar,lvlA,slot_,wt_){let slot=slot_||pick([...Object.keys(SLOTS),'ring']);if(!slot_&&slot==='off'&&C&&C.gear&&C.gear.weapon&&!Object.keys(OFF).some(o=>offOk(o,C.gear.weapon))&&R()<.7)slot=pick(['helm','chest','legs','gloves','boots','amulet','ring']);
  const wt=slot==='weapon'?wt_||likeW():slot==='off'?wt_||likeO():null,sc=(1+(lvlA??TIER())*.5)*(1+rar*.25),base={},aff=[];
  const k2=slot==='weapon'&&WPN[wt].h===2?1.5:1;const rb=slot==='ring'?pick(RINGB):slot==='amulet'?pick(AMUB):null;
  for(const [k,a,b] of rb?[rb.slice(1)]:slot==='off'?OFF[wt].base:SLOTS[slot][1])base[k]=rnd(k,(base[k]||0)+rand(a,b)*affSc(k,sc)*k2);
  for(let i=0;i<rar;i++)aff.push(rollAff(sc,aff.map(a=>a[0])));
  const it={slot,rar,base,aff,q:0,sc,name:wt?pick((WPN[wt]||OFF[wt]).nm):rb?rb[0]:pick(INAMES[slot])};if(wt)it.wt=wt;setRar(it);return it}
function setRar(it){if(it.uid)return;it.rar=Math.min(2,it.aff.length);if(it.rar===2&&!it.pre){it.pre=1;it.name+=' '+pick(PAK().inf||/^Informatik/.test(PAK().f)?PRE:PREG)}}
function istats(it){if(!it.base){it.base=it.stats||{};it.aff=[];it.q=0;it.sc=1;delete it.stats}
  const st={};for(const [k,v] of [...Object.entries(it.base),...it.aff])st[k]=(st[k]||0)+v;for(const k in st)st[k]=rnd(k,st[k]*(1+.1*(it.q||0)));return st}
/* Wert eines Gegenstands für die eigene Spielweise: Schaden einer Art zählt so viel, wie die benutzten Fähigkeiten davon haben.
   Der Waffenangriff zählt dreifach, andere automatische doppelt, aktive einfach. Wer keinen Nahkampf nutzt, für den ist Nahkampfschaden wertlos. */
function affW(){const L=[];(C.auto||[]).forEach((g,i)=>{if(g&&SKILLS[g.id])L.push([SKILLS[g.id].tags,i?2:3])});(C.act||[]).forEach(g=>{const K=g&&SKILLS[g.id];if(K&&!K.pw&&!K.nd)L.push([K.tags,K.aura?2:1])});
  const sum=L.reduce((n,x)=>n+x[1],0)||1,W={...AFFW};/* Nur Auren auf den Tasten: Abklingzeit bringt kaum etwas */if((C.act||[]).some(Boolean)&&!C.act.some(g=>g&&SKILLS[g.id]&&!SKILLS[g.id].aura))W.cdr=(W.cdr||0)*.2;W.dur=[...(C.auto||[]),...(C.act||[])].filter(g=>g&&FELD.includes(g.id)).length*1.2;for(const k in W)if(k[0]==='d'&&AFF[k]&&k!=='dmg'&&k!=='dur')W[k]=L.reduce((n,[t,w])=>n+(t.includes(k.slice(1))?w:0),0)/sum*3;return W}
const score=(it,W=C?affW():AFFW)=>it?Object.entries(istats(it)).reduce((s,[k,v])=>s+v*(W[k]||0),0)+(it.uid?60:0):0;
const affTxt=(k,v)=>'+'+String(v).replace('.',',')+AFF[k][3]+' '+AFF[k][0];
const idesc=it=>Object.entries(istats(it)).map(([k,v])=>affTxt(k,v)).join(', ')+(uE(it)?' · '+uE(it):'')+(uX(it)?' Nachteil: '+uX(it):'')+(it.q?' · geläutert '+it.q+'/3':'');
const G0=()=>Object.fromEntries(Object.keys(AFF).map(k=>[k,0]));
function calcG(){const G=G0();for(const s in C.gear)if(C.gear[s])for(const [k,v] of Object.entries(istats(C.gear[s])))G[k]+=v*ringK(s);P.G=G;P.hp=Math.min(P.hp,MX());
}
/* Talent „Ein Ring“: Der zweite Ringplatz fällt weg, dafür zählen die Werte des einen Rings dreifach und sein legendärer Effekt doppelt. */
const ringK=s=>s==='ring'&&hasT('einring')?3:1;
/* Platz, den ein Gegenstand bekommt. Ein Ring geht auf den freien oder schwächeren Ringplatz. */
const slotOf=it=>it.slot==='ring'&&!hasT('einring')&&C.gear.ring&&(!C.gear.ring2||score(C.gear.ring2)<score(C.gear.ring))?'ring2':it.slot,curOf=it=>C.gear[slotOf(it)],slotN=s=>s==='ring2'?'Zweiter Ring':SLOTS[s][0];
function cmpTxt(it){const a=istats(it),cur=curOf(it),b=cur?istats(cur):{},out=[];
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const d=rnd(k,((a[k]||0)-(b[k]||0))*ringK(it.slot));if(d)out.push((d>0?'▲ ':'▼ ')+affTxt(k,d).replace('+-','−'))}
  return out.length?out.join('  '):'gleichwertig'}
/* Werte als kleine Tabelle: jetzt → neu und der Unterschied. Zuerst, was sich ändert. */
function wTab(it,cur=curOf(it)){const a=istats(it),b=cur&&cur!==it?istats(cur):{},rk=ringK(it.slot),zl=v=>String(v).replace('.',',').replace('-','−'),K=[...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,rnd(k,(b[k]||0)*rk),rnd(k,(a[k]||0)*rk)]).map(x=>[...x,rnd(x[0],x[2]-x[1])]).sort((x,y)=>!x[3]-!y[3]);
  return `<div class="wtab">${K.map(([k,o,n,d])=>`<div><span>${esc(AFF[k][0])}</span><i>${cur?zl(o)+' →':''}</i><b>${zl(n)}${AFF[k][3]}</b><em class="${d>0?'up':d<0?'down':''}">${!cur&&d>0?'▲ neu':d?(d>0?'▲ +':'▼ −')+zl(Math.abs(d)):'gleich'}</em></div>`).join('')}</div>`}
const fitsGear=it=>!!equipErr(it)?false:it.slot==='weapon'?!C.gear.weapon&&!hasT('hand')||!!C.gear.weapon&&C.gear.weapon.wt===it.wt:it.slot==='off'?offOk(it.wt,C.gear.weapon)&&(!C.gear.off||C.gear.off.wt===it.wt):true;
/* Passt nicht zur getragenen Waffe: andere Waffenart oder eine Nebenhand, die sich damit nicht führen lässt */
const misfit=it=>it.slot==='weapon'?!!C.gear.weapon&&C.gear.weapon.wt!==it.wt:it.slot==='off'&&!offOk(it.wt,C.gear.weapon);
/* Beute-Karten: Was du aufhebst, erscheint rechts kurz als Karte. Die Zeit läuft nur im Spiel, nicht in Pausen. */
let loots=[];
function clearLoot(){for(const l of loots)l.el.remove();loots=[]}
function lootCard(o){const el=document.createElement('div');el.className='lc';el.style.borderColor=o.col;
  el.innerHTML=`<span class="li">${o.ic}</span><div><b style="color:${o.col}">${esc(o.n)}</b><i>${esc(o.sub)}</i>${o.html||''}${o.tag?`<u class="${o.ok?'ok':''}">${esc(o.tag)}</u>`:''}</div>`;
  $('loots').appendChild(el);loots.push({el,t:o.t||5});while(loots.filter(l=>!l.gold).length>3){const i=loots.findIndex(l=>!l.gold);loots[i].el.remove();loots.splice(i,1)}}
/* Gold sammelt sich in einer Zeile, statt für jede Münze eine Karte zu zeigen */
function lootGold(n){let l=loots.find(x=>x.gold);if(!l){const el=document.createElement('div');el.className='lc gold';$('lootgold').appendChild(el);loots.push(l={el,gold:0})}l.gold+=n;l.t=2.5;l.el.textContent='+'+l.gold+' Gold'}
function lootTick(dt){/* am Schild wartet die Beute-Anzeige, bis die Aufgabe gelöst ist */if(shd)return;let rm=false;for(const l of loots){l.t-=dt;if(l.t<.4)l.el.style.opacity=Math.max(0,l.t/.4);else l.el.style.opacity=1;if(l.t<=0){l.el.remove();rm=true}}if(rm)loots=loots.filter(l=>l.t>0)}
const cmpHtml=t=>esc(t).replace(/[▲▼][^▼▲]*/g,m=>`<span class="${m[0]==='▲'?'up':'down'}">${m}</span>`);
function lootItem(it,tag,ok,cmp){lootCard({ic:teilIco(it),n:it.name,col:RC[it.rar],sub:RARN[it.rar]+' · '+itype(it),t:it.uid?10:it.rar>1?6.5:5,tag,ok,
  html:`${cmp?'':`<p>${Object.entries(istats(it)).map(([k,v])=>esc(affTxt(k,v))).join('<br>')}</p>`}${uE(it)?`<p class="ue">★ ${esc(uE(it))}</p>`:''}${uX(it)?`<p class="ux">⚠ ${esc(uX(it))}</p>`:''}${cmp?cmp:''}`})}
function gainItem(it){const cur=curOf(it),ct=wTab(it),bes=cur&&fitsGear(it)&&score(it)>score(cur);sfx('item');
  if(C.autoScrap&&!it.uid&&misfit(it)){const g=Math.round(sellP(it)/2);C.gold+=g;if(run)run.gold+=g;return lootItem(it,'Passt nicht zu deiner Waffe: +'+g+' Gold')}
  /* Ein leerer Platz nimmt alles. Teile mit Nachteil legst du selbst an, und angelegte Unikate werden nie von selbst ersetzt. */
  if(fitsGear(it)&&(cur||!klein()||autoAn()||!rastAn())&&/* Klasse 1 wird auch bei leerem Platz gefragt (rastKl) */(!cur||score(it)>score(cur))&&!uX(it)&&!(cur&&(cur.uid||!autoAn()||gainOf(it).d<0))){C.gear[slotOf(it)]=it;if(it.uid)refreshP();else calcG();lootItem(it,'✔ Gleich angelegt',1,cur?ct:'');if(it.uid)banner(it.name,it.lore)}
  /* Gewöhnliche Funde für den Rucksack bekommen nur eine kurze Zeile, damit wichtige Beute auffällt */
  else if(it.rar<2&&!it.uid){lootCard({ic:teilIco(it),n:it.name,col:RC[it.rar],sub:itype(it)+' → Rucksack',t:2.5});toBag(it)}
  else{lootItem(it,'→ Rucksack ('+kn('inv')+')'+(misfit(it)?' · passt nicht zu deiner Waffe':uX(it)?' · hat einen Nachteil, du entscheidest':bes&&rastAn()?' · Nach dem Gebiet kannst du es anziehen':''),0,misfit(it)||!cur?'':ct);toBag(it)}
  if(cur&&!Object.values(C.gear).includes(cur)&&!C.bag.includes(cur))toBag(cur)}
function equip(it){const s=slotOf(it),cur=C.gear[s];C.gear[s]=it;it.nw=0;if(cur){toBag(cur);cur.nw=0/* das alte Teil kennt man schon */}
  if(it.slot==='weapon'){const o=C.gear.off;if(o&&!offOk(o.wt,it)){delete C.gear.off;toBag(o)}syncWeapon()}buildVM()}
/* Gegenstand i aus dem Rucksack anlegen. Gibt die Meldung für das jeweilige Fenster zurück. */
function bagEquip(i){const x=C.bag[i],er=x?equipErr(x):'';if(!x||er)return er;C.bag.splice(i,1);delete x.nw;equip(x);if(P&&state!=='char'||P&&!$('inv').hidden)refreshP();return 'Angelegt: '+x.name+(x.slot==='weapon'?' · Angriff: '+SKILLS[WPN[x.wt].sk].n:'')}
const equipErr=it=>it.slot==='chest'&&hasT('leicht')?'Dein Talent „Leichtes Gepäck“ erlaubt keinen Brustpanzer.':it.wt==='schild'&&hasT('doppel')?'Dein Talent „Doppelschwung“ erlaubt keinen Schild.':it.slot==='off'&&!offOk(it.wt,C.gear.weapon)?(it.wt==='schild'?'Ein Schild passt nur zu Einhandwaffen.':'Ein Köcher passt nur zu Bogen oder Armbrust.'):'';
function syncWeapon(){const w=C.gear.weapon;if(!w)return;const sk=WPN[w.wt].sk,a=C.auto[0];if(a&&a.wpn&&a.id===sk)return;
  let sup=[null];if(a&&a.wpn){sup=a.sup.map(s=>{if(s&&!fits(s,sk)){C.inv.push({s});return null}return s})}else if(a)C.inv.push(a);
  C.auto[0]={id:sk,sup,wpn:1};if(P&&state!=='char'&&state!=='menu')applyGems()}
/* Voller Rucksack: Das schwächste Teil wird zu Gold. Markierte (★) und legendäre Gegenstände bleiben immer, notfalls läuft der Rucksack kurz über. */
function toBag(it){C.bag=C.bag||[];it.nw=1;C.bag.push(it);if(C.bag.length>bagMax()){let w=-1;C.bag.forEach((b,i)=>{if(!b.mk&&!b.uid&&(w<0||score(b)<score(C.bag[w])))w=i});
    if(w<0){toast('Rucksack übervoll ('+C.bag.length+' / '+bagMax()+'): Markiertes und Legendäres wird nie eingeschmolzen. Räum im Inventar ('+kn('inv')+') auf.','#ffb35a');return}
    const [m]=C.bag.splice(w,1),fd=petHungry()&&petFeed(foodOf(m));if(fd){toast('Rucksack voll: '+m.name+' verfüttert. '+fd,RC[m.rar]);return}const g=Math.round(sellP(m)/2);C.gold+=g;if(run)run.gold+=g;toast('Rucksack voll: '+m.name+' eingeschmolzen, +'+g+' Gold',RC[m.rar])}}
/* Verkauf bringt rund 30 % des Kaufpreises. Fähigkeiten werden mit jedem Akt teurer. */
const sellP=it=>Math.round(buyP(it)*.3),gemBuy=g=>Math.round((g.s?12:30)*(1+.3*C.maxArea))*10,gemP=g=>Math.round(gemBuy(g)*.3);
/* ================= Inventar & Charakter =================
   Ein Fenster für alles Tragbare: links Figur mit Ausrüstungsplätzen und Werten (oder im Lager der Händler), rechts der Rucksack als Raster. */
const ICO={schwert:['5,0,2,8 5,9,2,2','3,8,6,1 5,11,2,1'],zweihand:['4,0,4,8 5,9,2,3','2,8,8,1'],zauberstab:['5,3,2,9','4,0,4,3 3,1,6,1'],stab:['5,1,2,11','3,0,3,2 7,2,2,2 4,2,1,1'],
  bogen:['3,0,4,1 7,1,1,2 8,3,1,6 7,9,1,2 3,11,4,1','3,1,1,10'],armbrust:['5,2,2,9 1,3,10,2','1,5,10,1 5,0,2,2'],schild:['2,1,8,6 3,7,6,2 4,9,4,1 5,10,2,1','5,2,2,6 3,4,6,1'],koecher:['3,3,5,8 2,4,1,2','4,0,1,3 6,1,1,2 7,0,1,3'],
  helm:['3,1,6,2 2,3,8,4 2,7,2,3 8,7,2,3','4,5,4,1 5,6,2,4'],chest:['2,1,3,2 7,1,3,2 1,3,10,3 3,6,6,5','5,3,2,8'],boots:['2,1,3,7 2,8,6,3 7,2,3,6 7,8,4,3','2,10,6,1 7,10,4,1'],ring:['4,4,4,1 3,5,1,5 8,5,1,5 4,10,4,1','5,1,2,3 4,2,4,1'],
  legs:['2,2,8,3 2,5,3,6 7,5,3,6','2,1,8,1 3,7,1,2 8,7,1,2'],gloves:['3,4,6,5 3,1,1,3 5,0,1,4 7,1,1,3 9,5,1,3 10,4,1,2','3,10,6,2 5,6,2,1'],amulet:['2,0,1,3 9,0,1,3 3,3,1,2 8,3,1,2 4,5,1,1 7,5,1,1','4,6,4,4 5,10,2,1 5,5,2,1']};
const icoKey=it=>it.wt||it.slot;
/* Aussehen eines Teils: Die drei Namen je Art haben je eine eigene Form (ruest.js), bei Ringen und Amuletten zählt der Wert. Legendäre Teile würfeln fest nach ihrem Namen. */
function teilForm(it){const L=it.wt?(WPN[it.wt]||OFF[it.wt]).nm:INAMES[it.slot]||[],i=L.findIndex(n=>(it.name||'').includes(n));if(i>=0)return i;let h=7;for(const c of it.name||'')h=(h*31+c.charCodeAt(0))%9973;return h%3}
const teilStat=it=>it.slot==='ring'||it.slot==='amulet'?((it.slot==='ring'?RINGB:AMUB).find(b=>(it.name||'').includes(b[0]))||[0,Object.keys(it.base||{})[0]])[1]:'';
/* Bild fürs Inventar: das 3D-Modell, einmal fotografiert und gemerkt. Je Seltenheit ein eigener Schein dahinter. */
const TBILD={};let tbS=null;
function teilBild(it){const k=[icoKey(it),teilForm(it),it.rar,teilStat(it)].join('_');if(TBILD[k])return TBILD[k];const sc=tbS||(tbS=(()=>{const s=new T.Scene(),l=new T.DirectionalLight(0xffffff,.8),b=new T.DirectionalLight(0x9fb8ff,.35);l.position.set(-3,5,6);b.position.set(5,-1,-3);s.add(new T.HemisphereLight(0xffffff,0x8a7a9a,.5),l,b);return s})()),
    a=icoKey(it),g=formG(RUEST.modell(a,teilForm(it),it.rar,teilStat(it),1)),r=new T.Group(),[dx,dy,dz,di]={schwert:[.1,-.2,-.78,1.55],zweihand:[.1,-.2,-.78,1.35],stab:[.1,-.2,-.78,1.9],zauberstab:[.1,-.2,-.78,1.3],bogen:[0,1.45,-.6,1.5],armbrust:[1.05,0,-.7,1.35],koecher:[.1,-.3,-.45,1.15],schild:[.05,.3,0,1]}[a]||[.12,-.4,0,1];
  /* dünne Waffen im Bild etwas dicker, sonst sieht man klein nichts */g.scale.set(di,1,a==='armbrust'?1:di);if(a==='bogen')g.scale.z=1.15;g.rotation.set(dx,dy,0);r.add(g);r.rotation.z=dz;sc.add(r);r.updateMatrixWorld(true);const b=new T.Box3(),v=new V3();g.traverse(q=>{const o=q.geometry&&q.geometry.attributes.position;if(o)for(let i=0;i<o.count;i++)b.expandByPoint(v.fromBufferAttribute(o,i).applyMatrix4(q.matrixWorld))});
  const c=b.getCenter(new V3()),d=b.getSize(new V3()),m=Math.max(d.x,d.y)*.52,cm=new T.OrthographicCamera(-m,m,m,-m,.1,20);cm.position.set(c.x,c.y,c.z+8);cm.lookAt(c);const u=foto(sc,cm,144);sc.remove(r);g.traverse(q=>q.geometry&&q.geometry.dispose());return TBILD[k]=u}
const teilIco=it=>STIL.AUS?ico(icoKey(it),RC[it.rar]):`<img class="tb tb${it.rar}" alt="" draggable="false" src="${teilBild(it)}">`;
function ico(key,col='#f3ecff',base='#b9aecb'){if(!STIL.AUS)return `<svg viewBox="0 0 48 48" aria-hidden="true">${(STIL.SYM[key]||STIL.SYM.ring)(base,col)}</svg>`;const [a,b]=ICO[key]||ICO.ring,r=(s,c)=>s.split(' ').map(q=>{const [x,y,w,h]=q.split(',');return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`}).join('');
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${r(a,base)}${r(b,col)}</svg>`}
const RARN=['Gewöhnlich','Magisch','Selten','Legendär'],SLOTORD=['weapon','off','helm','amulet','chest','gloves','legs','boots','ring','ring2'];
/* Beschreibung eines Gegenstands für Tooltip und Detailfeld. cmp: mit dem angelegten Gegenstand vergleichen */
function itemHtml(it,cmp){const q=1+.1*(it.q||0),ln=(k,v)=>esc(affTxt(k,rnd(k,v*q))),cur=curOf(it);
  return `<b class="tn" style="color:${RC[it.rar]}">${esc(it.name)}</b><i>${RARN[it.rar]} · ${esc(itype(it))}${it.slot==='weapon'?' · '+esc(SKILLS[WPN[it.wt].sk].n):''}</i>`+
    /* Im Vergleich stehen alle Werte schon in der Tabelle */(cmp&&cur&&cur!==it?'':Object.entries(it.base||{}).map(([k,v])=>`<div>${ln(k,v)}</div>`).join('')+(it.aff||[]).map(([k,v])=>`<div class="af">${ln(k,v)}</div>`).join(''))+
    (uE(it)?`<div class="ue">★ ${esc(uE(it))}</div>`:'')+(uX(it)?`<div class="ux">⚠ Nachteil: ${esc(uX(it))}</div>`:'')+(it.slot==='ring'&&hasT('einring')?'<div class="ql">Talent „Ein Ring“: Werte zählen dreifach'+(it.uid?', der Effekt wirkt doppelt':'')+'</div>':'')+(it.q?`<div class="ql">geläutert ${it.q}/3</div>`:'')+(it.lore?`<div class="lo">${esc(it.lore)}</div>`:'')+
    (cmp&&cur&&cur!==it?`<div class="cp">Vergleich mit „${esc(cur.name)}“, das du trägst:${wTab(it)}</div>`:cmp&&!cur?'<div class="cp"><span class="up">Dieser Platz ist noch frei.</span></div>':'')+
    (cmp&&wHint(it)?wHint(it).replace('<br>',''):'')+`<div class="vl">Verkaufswert ${sellP(it)} Gold</div>`}
let invFrom='play',invSel=null,invFilter='',invTab='char',invMsg='';
function openInv(from,tab){if(from==='play'&&state!=='play'&&state!=='pause')return;invFrom=from;invTab=tab||'char';invSel=null;invFilter='';invMsg='';C.bag=C.bag||[];
  if(from==='char')buildP();else{state='inv';document.exitPointerLock?.()}
  ['char','pause','tree','craft'].forEach(i=>$(i).hidden=true);$('inv').hidden=false;invGo(invTab)}
function closeInv(){for(const x of [...(C.bag||[]),...C.inv])delete x.nw;$('inv').hidden=true;$('itip').hidden=true;save();if(invFrom==='char'){renderChar();$('char').hidden=false}else{refreshP();state='play';tryLock()}}
function statRows(){const G=P.G,pc=v=>(v<0?'−':'+')+Math.abs(Math.round(v*100))+' %',rt=RT.auto[0],n1=v=>String(Math.round(v*10)/10).replace('.',','),typ={fire:'Feuerschaden',cold:'Kälteschaden',chain:'Blitz- und Kettenschaden',melee:'Nahkampfschaden',proj:'Geschossschaden',area:'Flächenschaden',dot:'Schaden über Zeit'};
  const at=[['Schaden für alles',pc(DM()*(1+P.inc.all)-1)],...Object.entries(typ).map(([t,n])=>[n,(P.inc[t]||0)+(G['d'+t]||0)/100]).filter(x=>x[1]).map(([n,v])=>[n,pc(v)]),
    ['Angriffstempo',pc(AS()-1)],...(rt?[[rt.sk.n,n1(1/(waf()&&waf().l?cd0(rt)*(waf().l+waf().r):cd0(rt)*(waf()?waf().k.reduce((a,k)=>a+k[0],0)/waf().k.length:1)))+' pro Sekunde']]:[]),['Krit-Chance',Math.round(critP()*100)+' %'],['Krit-Schaden','×'+n1(2+G.critd/100+critX())],['Abklingzeit',pc(CDR()-1)],['Wirkungsbereich',pc(AR()-1)],...(durK()>1?[['Wirkdauer',pc(durK()-1)]]:[])];
  if(P.proj)at.push(['Zusätzliche Geschosse',(P.proj>0?'+':'')+P.proj]);if(P.chain)at.push(['Zusätzliche Kettensprünge','+'+P.chain]);
  const df=[['Leben',Math.ceil(Math.min(P.hp,MX()))+' / '+MX()],['Rüstung',ARM()],['Schutz ('+armWhere()+')','−'+Math.round(armRed()*100)+' % Schaden'],['Regeneration',n1(REG())+' pro Sekunde'],['Heiltränke',P.flaskMax+' Ladungen']];
  if(P.onKill+G.lpk)df.push(['Leben pro Sieg','+'+n1(P.onKill+G.lpk)]);if(petOn('kroete'))df.push(['Schutz durch Schildkröte','−'+n1(PETV.kroete(petOn('kroete')))+' %']);if(Math.abs(P.taken-1)>.001)df.push(['Erlittener Schaden',pc(P.taken-1)]);if(C.easy)df.push(['Entspannter Modus',pc(easyK()-1)+' Schaden']);
  const so=[['Lauftempo',pc(P.spd*(1+G.spd/100)/6.5-1)],['Gold',C.gold],['Besiegte Gegner',C.kills||0],['Beste Siegesserie',C.serB||0],['Niederlagen',C.deaths],['Fortschritt','Akt '+(C.maxArea+1)+' · '+(C.zone>=ZONES_PER_ACT?'Boss-Arena':'Gebiet '+(C.zone+1))]];
  return {Angriff:at,Verteidigung:df,Sonstiges:so}}
/* Bessere Teile im Rucksack, je Platz das beste. Teile mit Nachteil und Ersatz für Legendäres legst du selbst an. */
function bestTeile(){const B={};for(const x of C.bag||[]){if(!canWear(x)||misfit(x)||uX(x))continue;const c=curOf(x);if(c&&c.uid)continue;const g=score(x)-(c?score(c):0),s=slotOf(x);if(g>0&&(!B[s]||g>B[s].g))B[s]={x,g}}return Object.values(B).map(b=>b.x)}
/* Beim Öffnen liegt schon das erste bessere Teil mit Vergleich bereit (am Rechner, dort ist Platz) */
const invVor=()=>{if(invTab!=='char'||TOU.on||invSel)return;const b=bestTeile()[0];if(b)invSel={bag:C.bag.indexOf(b)}};
function bestAn(){const L=[];for(let i=0,T;i<4&&(T=bestTeile()).length;i++)for(const x of T){const k=C.bag.indexOf(x);if(k>=0&&bagEquip(k).startsWith('Angelegt'))L.push(x.name)}sfx('item');invSel=null;invMsg=L.length?'✔ Angezogen: '+L.join(', '):'';save()}
/* Was du nicht brauchst: schwächer als das Getragene oder unpassend. ★ und Legendäres wird nie vorgeschlagen. */
const schwach=x=>!x.mk&&!x.uid&&(misfit(x)||!!equipErr(x)||!!curOf(x)&&score(x)<=score(curOf(x)));
let vkS=new Set(),vkT=null,vkU=null,invWerte=false;
const vkP=x=>x.slot?sellP(x):gemP(x),vkVor=()=>{vkS=new Set((C.bag||[]).filter(schwach));vkT=null};
function renderSell(){const bag=C.bag,ge=unl('gems')?C.inv.filter(Boolean):[],all=[...bag,...ge];for(const x of vkS)if(!all.includes(x))vkS.delete(x);const X=[...vkS],sum=X.reduce((s,x)=>s+vkP(x),0),sw=bag.filter(schwach),
    ti=(x,k,ic,c,col)=>`<button class="it vk ${c}${vkS.has(x)?' on':''}${x.mk?' fest':''}" data-sell="${k}" ${col?`style="border-color:${col}"`:''} aria-pressed="${vkS.has(x)}" aria-label="${esc(x.name||gemName(x))}, ${vkP(x)} Gold">${ic}${x.mk?'<em class="mk">★</em>':x.slot&&fitsGear(x)&&score(x)>score(curOf(x))?'<em class="upg">▲</em>':''}<small>${vkP(x)}</small></button>`;
  $('isell').innerHTML=`<div class="vkl"><p class="wtip">${bag.length+ge.length?'Tippe an, was weg soll. '+(sw.length?'<b>Schwächeres ist schon ausgewählt.</b> ':'')+'<span class="up">▲</span> ist besser als das, was du trägst.':'Du hast gerade nichts zum Verkaufen.'}</p>`+
      (bag.length?`<h4>Ausrüstung</h4><div class="vkg">${bag.map((x,i)=>ti(x,'b'+i,teilIco(x),'r'+x.rar)).join('')}</div>`:'')+(ge.length?`<h4>Fähigkeiten und Verstärker im Vorrat</h4><div class="vkg">${ge.map(g=>ti(g,'g'+C.inv.indexOf(g),`<span>${gemIco(g)}</span>`,g.s?'sup':'skl',g.s?'':SKILLS[g.id].col)).join('')}</div>`:'')+
    `</div><div class="vkr"><div class="vks"><span>${X.length===1?'1 Teil':X.length+' Teile'} ausgewählt</span><b>+${sum} 🪙</b><button data-vk="go" ${X.length?'':'disabled'}>Verkaufen</button>${vkU?`<button class="mini ghost" data-vk="back">↩ Rückgängig (${vkU.n===1?'1 Teil':vkU.n+' Teile'})</button>`:''}<p id="vkm" aria-live="polite">${esc(invMsg)}</p></div>`+
      `<div class="row"><button class="mini ghost" data-vk="weak" ${sw.length?'':'disabled'}>Schwächeres auswählen (${sw.length})</button><button class="mini ghost" data-vk="none" ${X.length?'':'disabled'}>Nichts auswählen</button></div>`+
      (vkT&&all.includes(vkT)?`<div class="tt vkt">${vkT.slot?itemHtml(vkT,true):gemHtml(vkT)}</div>`:'')+'</div>'}
function vkAct(a){if(a==='weak'){const k=C.bag.filter(schwach);vkS=new Set([...vkS,...k])}else if(a==='none')vkS.clear();
  else if(a==='go'&&vkS.size&&invFrom==='char'){const X=[...vkS],g=X.reduce((s,x)=>s+vkP(x),0);vkU={bag:C.bag.slice(),inv:C.inv.slice(),g,n:X.length};C.bag=C.bag.filter(x=>!vkS.has(x));C.inv=C.inv.filter(x=>!vkS.has(x));C.gold+=g;vkS.clear();vkT=null;invMsg='Verkauft: +'+g+' Gold';sfx('gold');save()}
  /* Zurück geht es nur, solange das Gold noch da ist */
  else if(a==='back'&&vkU){if(C.gold<vkU.g)invMsg='Du hast das Gold schon ausgegeben.';else{C.gold-=vkU.g;C.bag=vkU.bag;C.inv=vkU.inv;vkU=null;invMsg='Alles ist wieder da.';save()}}
  renderInv()}
const invTabs=()=>[['char','Inventar'],['gem','Fähigkeiten'],...(petAny()?[['pet','Begleiter']]:[])];
function invGo(t){invTab=t;invSel=null;invFilter=invMsg='';vkU=null;$('itip').hidden=true;if(t==='shop'){renderTrader();$('shopm').textContent=''}if(t==='sell')vkVor();invVor();renderInv();$('ileft').scrollTop=0}
function renderInv(){const lager=invFrom==='char',bag=C.bag,need=nextXp(C.lvl),tp=treePts()+ascPts(),T=invTab,ruck=T==='char'||T==='pet';
  $('itabs').innerHTML=[...invTabs(),...(lager?[['shop','Kaufen'],['sell','Verkaufen']]:[])].map(([k,n])=>`<button class="mini tab${T===k?' on':''}" data-itab="${k}">${n}</button>`).join('')+(unl('tree')?`<button class="mini ghost" data-itab="tree">Talente${tp?` <em>${tp}</em>`:''}</button>`:'')+(unl('craft')&&!klein()?'<button class="mini ghost" data-itab="craft">Werkbank</button>':'');
  $('igold').innerHTML=`<b>${C.gold}</b> Gold`;$('inv').dataset.tab=T;$('ichar').hidden=T!=='char';$('igemp').hidden=T!=='gem';$('ishop').hidden=T!=='shop';$('isell').hidden=T!=='sell';$('ipet').hidden=T!=='pet';$('iright').hidden=T==='shop'||T==='sell';
  for(const e of $('iright').querySelectorAll('[data-nur]'))e.hidden=e.dataset.nur==='gem'?T!=='gem':!ruck;$('ifeedall').hidden=true;if(!lager)renderNav();if(T==='pet')renderPets();else feedArm=false;if(T==='sell')return renderSell();if(T==='shop')return;
  if(T==='char'){$('ihead').innerHTML=`<b>${esc(C.name)}</b> · ${esc(CLS[C.cls]?CLS[C.cls].n:'')} · Stufe ${C.lvl}${lager?'':' · <b class="gt">'+C.gold+' Gold</b>'}<div class="xpb" title="Erfahrung: ${Math.floor(C.xp)} von ${need}"><i style="width:${clamp(C.xp/need*100,0,100)}%"></i><span>EP ${Math.floor(C.xp)} / ${need}</span></div>`;
    $('idoll').innerHTML='<div class="fig" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>'+SLOTORD.filter(s=>s!=='ring2'||!hasT('einring')).map(s=>{const it=C.gear[s],on=invSel&&invSel.gear===s,bs=invSel&&invSel.bag!==undefined&&bag[invSel.bag];
      return `<button class="it ds-${s} ${it?'r'+it.rar:'empty'}${on?' sel':''}${invFilter===s?' flt':''}${bs&&bs.slot===s.replace('ring2','ring')&&!equipErr(bs)?' tgt':''}" data-gear="${s}" aria-label="${slotN(s)}: ${it?esc(it.name):'leer'}">${it?teilIco(it):ico(s==='weapon'?'schwert':s==='off'?'schild':s,'#5a5068','#4a4058')}<small>${s==='ring2'?'2. Ring':s==='ring'&&hasT('einring')?'Ring ×3':SLOTS[s][0]}</small></button>`}).join('');
    /* Drei Werte groß, der Rest auf Wunsch */
    const R=statRows(),w=(ic,n,k,v)=>`<div class="wgr"><i>${ic}</i><span>${n}<small>${k}</small></span><b>${v}</b></div>`;$('istats').innerHTML=w('⚔','Schaden','mehr durch Ausrüstung und Talente',R.Angriff[0][1])+w('❤','Leben','so viel hältst du aus',MX())+w('🛡','Schutz','so viel fängt deine Rüstung ab',Math.round(armRed()*100)+' %')+
      `<details id="iwerte" ${invWerte?'open':''}><summary>Alle Werte</summary>`+Object.entries(R).map(([g,rows])=>`<div class="sg"><h4>${g}</h4>${rows.map(([n,v])=>`<div><span>${esc(n)}</span><b>${esc(String(v))}</b></div>`).join('')}</div>`).join('')+'</details>'}
  if(T==='gem')renderGems();
  $('ibagn').textContent=bag.length+' / '+bagMax()+(invFilter?' · '+slotN(invFilter):'');
  const bes=ruck?bestTeile():[];$('ibest').hidden=!bes.length;$('ibest').textContent=bes.length===1?'▲ Besseres Teil anziehen':'▲ '+bes.length+' bessere Teile anziehen';$('itosell').hidden=!lager||!bag.length;
  if(ruck){$('ibag').innerHTML=/* höchstens eine Reihe freie Plätze, damit der Vergleich darunter Platz hat */[...Array(Math.max(Math.min(bagMax(),Math.max(1,Math.ceil(bag.length/7))*7),bag.length)).keys()].map(i=>{const it=bag[i];if(!it)return '<div class="it empty"></div>';
    return `<button class="it r${it.rar}${invSel&&invSel.bag===i?' sel':''}${invFilter&&it.slot!==invFilter.replace('ring2','ring')?' dim':''}" data-bag="${i}" aria-label="${esc(it.name)}">${teilIco(it)}${it.nw?'<em class="nw">Neu</em>':''}${it.mk?'<em class="mk">★</em>':''}${fitsGear(it)&&score(it)>score(curOf(it))?'<em class="upg">▲</em>':''}</button>`}).join('');
  $('icur').innerHTML=Object.entries(ORBS).map(([k,o])=>`<button class="it cur" data-orb="${k}" aria-label="${esc(o.n)}: ${C.orbs[k]}"><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="${o.col}"/><circle cx="4.6" cy="4.6" r="1.3" fill="#fff" opacity=".6"/></svg><em class="st">${C.orbs[k]}</em></button>`).join('')+
    `<button class="it cur" data-orb="stones" aria-label="Wissenssteine: ${C.stones.length}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1 10 6 6 11 2 6Z" fill="#3fe0b0"/></svg><em class="st">${C.stones.length}</em></button>`}
  const sel=ruck&&invSel&&(invSel.bag!==undefined?bag[invSel.bag]:C.gear[invSel.gear]);
  const gd=T==='gem'&&gemDet();if(gd)$('idet').innerHTML=gd;
  else if(sel){const inBag=invSel.bag!==undefined,er=inBag?equipErr(sel):'';
    $('idet').innerHTML=`<div class="dkopf"><span class="li r${sel.rar}">${teilIco(sel)}</span><div class="row">`+(inBag?`<button class="mini gross" data-ia="eq" ${er?'disabled title="'+esc(er)+'"':''}>Anziehen</button>`+(lager?`<button class="mini ghost" data-ia="sell">Verkaufen: ${sellP(sel)} Gold</button>`:`<button class="mini ghost" data-ia="scrap" title="Geht überall, bringt aber nur die Hälfte des Verkaufswerts">Zerlegen: ${Math.round(sellP(sel)/2)} Gold</button>`)+`${petHungry()&&!sel.uid?`<button class="mini${T==='pet'?'':' ghost'}" data-ia="feed">${esc(PETS[petCur()].n)} füttern: +${foodOf(sel)}</button>`:''}<button class="mini ghost" data-ia="mark" title="Mit ★ wird es nie verkauft oder eingeschmolzen">${sel.mk?'★ Schutz entfernen':'★ Behalten'}</button>`
      :sel.slot!=='weapon'||hasT('hand')?'<button class="mini ghost" data-ia="off">Ausziehen</button>':'<span style="opacity:.7;font-size:14px">Eine Waffe brauchst du immer. Tausche sie gegen eine andere aus dem Rucksack.</span>')+'</div></div><div class="tt">'+itemHtml(sel,inBag)+'</div>'}
  else $('idet').innerHTML=T==='gem'?'<p class="hintp">Fähigkeiten sind deine Angriffe und Zauber. Verstärker machen eine Fähigkeit stärker und stecken in ihren runden Plätzen.</p>':invSel&&invSel.gear?`<p class="hintp">${slotN(invSel.gear)}: noch leer. Im Rucksack ist hervorgehoben, was passt.</p>`:`<p class="hintp">Tippe ein Teil an, um es zu vergleichen. <b class="up">▲</b> heißt: besser als das, was du trägst. Doppelt tippen zieht es an.</p>`;
  $('iauto').checked=!!C.autoScrap;$('iwear').checked=autoAn();$('imsg').textContent=invMsg}
function invAct(a){if(a==='gput'){gemAuto(invSel.gem);return renderInv()}if(a==='goff'){gemTake(invSel.w);return renderInv()}
  if(a==='gsell'){if(invFrom==='char'){const g=C.inv.splice(invSel.gem,1)[0],p=gemP(g);C.gold+=p;invSel=null;invMsg=gemName(g)+' verkauft: +'+p+' Gold';save()}return renderInv()}
  const i=invSel&&invSel.bag,x=i!==undefined?C.bag[i]:null;invMsg='';
  if(a==='eq'&&x){const m=bagEquip(i);invMsg=m;if(m.startsWith('Angelegt'))invSel={gear:Object.keys(C.gear).find(s=>C.gear[s]===x)||x.slot}}
  else if((a==='sell'&&invFrom==='char'||a==='scrap')&&x){const g=a==='sell'?sellP(x):Math.round(sellP(x)/2);C.bag.splice(i,1);C.gold+=g;if(run&&state!=='char')run.gold+=g;invSel=null;invMsg=x.name+(a==='sell'?' verkauft':' zerlegt')+': +'+g+' Gold'}
  else if(a==='feed'&&x&&!x.uid&&petHungry()){C.bag.splice(i,1);invSel=null;invMsg=petFeed(foodOf(x))}
  else if(a==='mark'&&x)x.mk=x.mk?0:1;
  else if(a==='off'&&invSel&&invSel.gear&&(invSel.gear!=='weapon'||hasT('hand'))){const s=invSel.gear,it=C.gear[s];if(it){if(C.bag.length>=bagMax())invMsg='Der Rucksack ist voll.';else{delete C.gear[s];C.bag.push(it);refreshP();invMsg='Abgelegt: '+it.name}}}
  save();renderInv()}
$('inv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(b.id!=='ifeedall')feedArm=false;
  if(d.pet){petSet(petCur()===d.pet?null:d.pet);if(invFrom!=='char')petSpawn();invMsg=petCur()?PETS[petCur()].n+' begleitet dich jetzt.':'Du bist allein unterwegs.';return renderInv()}
  if(d.petlab){const f=invFrom;closeInv();ltab='buddy';return openLabor(f)}
  if(b.id==='ifeedall'){if(!feedArm){feedArm=true;invMsg='';return renderInv()}feedArm=false;const xs=C.bag.filter(x=>!x.mk&&!x.uid);C.bag=C.bag.filter(x=>x.mk||x.uid);invSel=null;invMsg=petFeed(xs.reduce((s,x)=>s+foodOf(x),0));save();return renderInv()}
  if(d.itab){if(d.itab==='craft'||d.itab==='tree'){const f=invFrom;closeInv();return d.itab==='craft'?openCraft(f):openTree(f)}return invGo(d.itab)}
  if(d.vk)return vkAct(d.vk);
  if(d.sell){const x=d.sell[0]==='b'?C.bag[+d.sell.slice(1)]:C.inv[+d.sell.slice(1)];if(!x)return;invMsg='';vkT=x;if(x.mk)invMsg='Mit ★ geschützt. Den Schutz nimmst du im Inventar weg.';else if(vkS.has(x))vkS.delete(x);else vkS.add(x);sfx('pick');return renderInv()}
  if(b.id==='ibest'){bestAn();return renderInv()}if(b.id==='itosell')return invGo('sell');
  if(d.bag!==undefined){const i=+d.bag,now=performance.now();/* Doppelklick/Doppeltipp: der Rucksack wird beim ersten Klick neu gezeichnet, deshalb hier selbst erkennen */if(invLast.i===i&&now-invLast.t<450){invLast.i=-1;invSel={bag:i};return invAct('eq')}invLast={i,t:now};invSel=invSel&&invSel.bag===i?null:{bag:i};delete C.bag[i].nw;invMsg='';return renderInv()}
  if(d.gem!==undefined){const i=+d.gem,now=performance.now(),k='g'+i;delete C.inv[i].nw;if(invLast.i===k&&now-invLast.t<450){invLast.i=-1;gemAuto(i);return renderInv()}invLast={i:k,t:now};/* Ist schon ein Platz gewählt, kommt es gleich dorthin */if(invSel&&invSel.w&&!gemErr(C.inv[i],invSel.w)){invLast.i=-1;gemPut(i,invSel.w);sfx('item');return renderInv()}invSel=invSel&&invSel.gem===i?null:{gem:i};invFilter=invMsg='';return renderInv()}
  if(d.w){if(invSel&&invSel.gem!==undefined)gemPut(invSel.gem,d.w);else{invSel=invSel&&invSel.w===d.w?null:{w:d.w};invFilter=invMsg=''}return renderInv()}
  if(d.gear){invSel={gear:d.gear};invFilter=invFilter===d.gear?'':d.gear;invMsg='';return renderInv()}
  if(d.ia)return invAct(d.ia);
  if(b.id==='isort'){const sel=invSel&&invSel.bag!==undefined?C.bag[invSel.bag]:null;C.bag.sort((a,b)=>SLOTORD.indexOf(a.slot)-SLOTORD.indexOf(b.slot)||b.rar-a.rar||score(b)-score(a));if(sel)invSel={bag:C.bag.indexOf(sel)};return renderInv()}
  if(b.id==='iclose')closeInv()});
/* Rechtsklick legt an */
let invLast={i:-1,t:0};$('inv').addEventListener('toggle',e=>{if(e.target.id==='iwerte')invWerte=e.target.open},true);$('iauto').addEventListener('change',()=>{C.autoScrap=$('iauto').checked;save()});$('inv').addEventListener('change',e=>{if(e.target.id==='ipauto'){C.pet.auto=e.target.checked;save()}});$('iwear').addEventListener('change',()=>{C.sofort=$('iwear').checked;C.noAuto=!C.sofort;save()});
$('inv').addEventListener('contextmenu',e=>{const b=e.target.closest('[data-bag],[data-gem],[data-w]');if(!b)return;e.preventDefault();const d=b.dataset;if(d.bag!==undefined){invSel={bag:+d.bag};return invAct('eq')}if(d.w)gemTake(d.w);else gemAuto(+d.gem);renderInv()});
/* Ziehen mit der Maus: Ausrüstung auf die Figur, Fähigkeiten und Verstärker auf ihre Plätze und alles auch wieder zurück */
let pull=null,pulled=false;
$('inv').addEventListener('pointerdown',e=>{pull=null;if(e.button||e.pointerType==='touch')return;const b=e.target.closest('[data-bag],[data-gear],[data-gem],[data-w]');if(!b)return;const d={...b.dataset};
  if(d.gear&&!C.gear[d.gear]||d.w&&!gemAt(d.w))return;pull={b,d,x:e.clientX,y:e.clientY,g:null}});
addEventListener('pointermove',e=>{if(!pull)return;if($('inv').hidden||!(e.buttons&1))return pullEnd();
  if(!pull.g){if(Math.hypot(e.clientX-pull.x,e.clientY-pull.y)<7)return;const d=pull.d,g=pull.g=pull.b.cloneNode(true);g.className+=' ghost_';g.removeAttribute('data-w');document.body.append(g);
    invSel=d.bag!==undefined?{bag:+d.bag}:d.gem!==undefined?{gem:+d.gem}:d.w?{w:d.w}:{gear:d.gear};invFilter=invMsg='';renderInv();
    if(d.w){const x=gemAt(d.w);for(const b of $('igems').querySelectorAll('[data-w]'))if(b.dataset.w!==d.w&&!x.wpn&&!gemErr(x,b.dataset.w))b.classList.add('tgt')}}
  $('itip').hidden=true;pull.g.style.left=e.clientX-26+'px';pull.g.style.top=e.clientY-26+'px'});
function pullEnd(){if(pull&&pull.g)pull.g.remove();pull=null}
addEventListener('pointercancel',pullEnd);
addEventListener('pointerup',e=>{const p=pull;pullEnd();if(!p||!p.g||$('inv').hidden)return;/* der Klick nach dem Loslassen zählt nicht */pulled=true;setTimeout(()=>pulled=false,0);
  const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('#inv [data-w],#inv [data-gear],#ibag,#istash,#inv .pcard.on'),d=p.d;if(!t)return;if(t.dataset.pcard)return d.bag!==undefined?invAct('feed'):renderInv();const w=t.dataset.w,gs=t.dataset.gear;
  if(d.bag!==undefined){if(gs){const x=C.bag[+d.bag];if(x.slot===gs.replace('ring2','ring'))return invAct('eq');invMsg=x.name+' gehört auf den Platz „'+slotN(x.slot)+'“.'}}
  else if(d.gear){if(t.id==='ibag')return invAct('off')}
  else if(d.gem!==undefined){if(w)gemPut(+d.gem,w)}
  else if(w)gemMove(d.w,w);else if(t.id==='istash')gemTake(d.w);
  renderInv()});
addEventListener('click',e=>{if(pulled){pulled=false;e.preventDefault();e.stopImmediatePropagation()}},true);
/* Tooltip beim Überfahren (Maus) oder Fokussieren */
function invTip(e){const b=e.target.closest&&e.target.closest('#inv .it,#inv .so'),tip=$('itip');if(!b||pull&&pull.g||b.classList.contains('empty')&&!b.dataset.gear&&!b.dataset.w){tip.hidden=true;return}const d=b.dataset;let h='';
  if(d.sell){const x=d.sell[0]==='b'?C.bag[+d.sell.slice(1)]:C.inv[+d.sell.slice(1)];h=x?x.slot?itemHtml(x,true):gemHtml(x):''}
  else if(d.bag!==undefined&&C.bag[+d.bag])h=itemHtml(C.bag[+d.bag],true);else if(d.gear)h=C.gear[d.gear]?itemHtml(C.gear[d.gear])+'<div class="vl">Angelegt</div>':`<b class="tn">${slotN(d.gear)}</b><i>Leerer Platz</i>`;
  /* Karten im Vorrat zeigen schon alles, Einzelheiten kommen beim Antippen */else if(d.gem!==undefined)h='';
  else if(d.w){const g=gemAt(d.w);h=g?gemHtml(g):`<b class="tn">${d.w.split(':').length>2?'Fassung':esc(gKey(d.w))}</b><i>${d.w.split(':').length>2?'Hier passt ein Verstärker hinein.':d.w[1]==='u'?'Freier Platz für einen Angriff':'Freier Platz für eine aktive Fähigkeit'}</i>`}
  else if(d.orb==='stones')h='<b class="tn" style="color:#3fe0b0">Wissenssteine</b><i>'+C.stones.length+' im Vorrat</i><div>Sie kommen in die Sockel des Talentbaums (einer je fertigem Kapitel) und geben dort feste Boni. Es gibt sie von Akt-Bossen und Code-Schreinen.</div>'+C.stones.slice(0,4).map(s=>'<div class="af">'+esc(s.t)+'</div>').join('');
  else if(d.orb){const o=ORBS[d.orb];h=`<b class="tn" style="color:${o.col}">${esc(o.n)}</b><i>Kugel · ${C.orbs[d.orb]} im Vorrat</i><div>${esc(o.d)}</div><div class="vl">Anwenden in der Werkbank${unl('craft')?' ('+esc(kn('craft'))+')':' · '+esc(lockTxt('craft'))}. Vorher kommt eine Frage: Bei einer falschen Antwort ist die Kugel verbraucht.</div>`}
  if(!h){tip.hidden=true;return}tip.innerHTML=h;tip.hidden=false;const r=b.getBoundingClientRect(),w=tip.offsetWidth,hh=tip.offsetHeight;
  tip.style.left=Math.max(6,r.left-w-8>6?r.left-w-8:Math.min(innerWidth-w-6,r.right+8))+'px';tip.style.top=clamp(r.top,6,Math.max(6,innerHeight-hh-6))+'px';
  /* über den Fähigkeiten-Plätzen, damit die Nachbarplätze sichtbar bleiben */if(d.w){tip.style.left=clamp(r.left,6,Math.max(6,innerWidth-w-6))+'px';tip.style.top=Math.max(6,r.top-hh-8)+'px'}}
$('inv').addEventListener('mouseover',invTip);$('inv').addEventListener('focusin',invTip);$('inv').addEventListener('mouseleave',()=>$('itip').hidden=true);
function randOrb(){let r=R()*Object.values(ORBS).reduce((a,o)=>a+o.w,0);for(const [k,o] of Object.entries(ORBS)){if((r-=o.w)<=0)return k}return 'aug'}
function gainOrb(k){C.orbs[k]++;sfx('item');if(klein())return;
  /* Beim ersten Fund jeder Kugelart kurz erklären, was sie tut */
  if(!C.seen['orb_'+k]){C.seen['orb_'+k]=1;banner(ORBS[k].n,ORBS[k].d+' Kugeln findest du im Inventar ('+kn('inv')+').')}
  lootCard({ic:`<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" fill="${ORBS[k].col}"/></svg>`,n:ORBS[k].n,col:ORBS[k].col,sub:'Kugel · jetzt '+C.orbs[k],html:`<p>${esc(ORBS[k].d)}</p>`,tag:unl('craft')?'Für die Werkbank ('+kn('craft')+')':'Nutzbar '+lockTxt('craft')})}
function gainScr(id){sfx('item');if(hasS(id)){C.gold+=100;toast('Schriftrolle schon bekannt: +100 Gold','#f0e0b0');return}const first=!unl('labor');C.scr.push(id);save();
  lootCard({ic:'📜',n:SCRI[id].n,col:'#f0e0b0',sub:'Schriftrolle',tag:'Im Python-Labor ('+kn('labor')+') nachlesen',t:7});if(first)soon('labor')}
const newGem=g=>{g.nw=1;C.inv.push(g)};
/* Neue Fähigkeit: Ist ein passender Platz frei, liegt sie gleich dort. Rückgabe: der Platz oder '' */
function skNeu(id){const g={id,sup:[null]};newGem(g);const w=unl('gems')&&GSL.find(w=>!gemAt(w)&&!gemErr(g,w));if(!w)return '';gemPut(C.inv.indexOf(g),w);invSel=null;invMsg='';return ' liegt bereit auf '+gKey(w)}
function gainGem(g){newGem(g);sfx('item');lootCard({ic:g.s?'⬡':SKIC[g.id]||'✦',n:g.s?SUPS[g.s].n:SKILLS[g.id].n,col:g.s?'#8ab0e8':'#3fe0b0',sub:g.s?'Neuer Verstärker':'Neue Fähigkeit',html:`<p>${esc(g.s?SUPS[g.s].p+' · Nachteil: '+SUPS[g.s].m:SKILLS[g.id].d)}</p>`,tag:unl('gems')?kn('inv')+' zum Einsetzen':'Einsetzbar '+lockTxt('gems'),t:7});save()}
const ORBG=new T.OctahedronGeometry(.22),HERZG=(()=>{const h=new T.Shape();h.moveTo(0,-.3);h.bezierCurveTo(-.5,.05,-.35,.45,0,.18);h.bezierCurveTo(.35,.45,.5,.05,0,-.3);const g=new T.ExtrudeGeometry(h,{depth:.14,bevelEnabled:false,curveSegments:5});g.translate(0,0,-.07);return g})();
/* Lichtstrahl über Beute: unten hell, läuft nach oben aus */
const STRAHLG=shadeG(new T.CylinderGeometry(.32,.5,1,12,8,true),(x,y)=>Math.pow(.5-y,1.7));
function drop(kind,x,z,v){let m;
  if(kind==='xp')m=new T.Mesh(ORBG,mat(v>=3?0xb07bff:0x5ff2e6,1));
  else if(kind==='herz'){m=new T.Mesh(HERZG,mat(0xff4f7a,1));m.add(glow(0xff7a94,1.5,.5))}
  else if(kind==='gold'){m=new T.Mesh(STIL.AUS?BOX:MUENZG,mat(0xffd23b,1));STIL.AUS?m.scale.set(.3,.08,.3):m.scale.setScalar(1)}
  else{m=new T.Group();const c=kind==='scr'?0xf0e0b0:kind==='orb'?parseInt(ORBS[v].col.slice(1),16):kind==='gem'?(v.s?0x8aa0c8:0x3fe0b0):[0xf3ecff,0x7aa2ff,0xf2c14e,0xff8a2a][v.rar];
    if(kind==='orb'){const o=new T.Mesh(new T.SphereGeometry(.25,8,6),mat(c,1));m.add(o)}else if(kind==='gem'){const o=new T.Mesh(ORBG,mat(c,1));o.scale.setScalar(1.8);m.add(o)}else if(kind==='item'&&!STIL.AUS){const q=formG(RUEST.modell(icoKey(v),teilForm(v),v.rar,teilStat(v),1),TEILM);q.scale.setScalar({zweihand:.85,stab:1,schwert:1.15,bogen:1.1}[icoKey(v)]||1.7);q.position.y=.15;if(v.slot==='weapon')q.rotation.z=-.5;m.add(q)}else box(.45,.45,.45,c,0,0,0,m,1);
    const hi=kind==='item'&&v.rar>=2||kind==='gem'&&!v.s||kind==='scr',bh=kind==='item'&&v.rar===3?14:hi?9:4;
    const nb=!STIL.AUS,b=nb?new T.Mesh(STRAHLG,ADDV(c,hi?.6:.35)):new T.Mesh(BOX,ADD(c,hi?.55:.35));b.material.fog=false;m.add(glow(c,hi?2.4:1.4,.55));if(nb){const i=new T.Mesh(STRAHLG,ADDV(c,.7));i.material.fog=false;i.scale.set(.32,.9,.32);b.add(i)}b.scale.set(nb?hi?.42:.24:hi?.14:.07,bh,nb?hi?.42:.24:hi?.14:.07);b.position.y=bh/2;m.add(b);
    if(kind==='item'&&v.rar){const g=new T.Mesh(new T.RingGeometry(.5,.75,20),ADD(c,.6));g.material.depthTest=false;g.renderOrder=2;g.rotation.x=-Math.PI/2;g.position.y=-.42;m.add(g)}
    if(kind==='item'&&v.rar===3)legFund(x,z,v)}
  m.position.set(x,ht(x,z)+.5,z);scene.add(m);const o={m,kind,v};drops.push(o);if(kind==='item'&&filterOn())queueFilter(o)}

/* ---------- Kampf-Helfer ---------- */
function fwd(){return new V3(0,0,-1).applyQuaternion(cam.quaternion)}
function fwd2(){return {x:-Math.sin(P.yaw),z:-Math.cos(P.yaw)}}
function muzzle(){return gem.getWorldPosition(new V3())}
function chest(e){const p=e.g.position;return new V3(p.x,p.y+e.h*.6,p.z)}
const fewLeft=()=>!!(enc&&enc.active&&!enc.wa&&enc.mobs.filter(m=>!m.dead).length<=3);
function targets(n,range){if(P.T.pilot)range*=1.5;if(ZI)return zielen(n,range);const f=fwd(),list=[],few=fewLeft();
  for(const e of enemies){if(e.dead||e.nt)continue;const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz);if(d>range)continue;list.push([d*((dx*f.x+dz*f.z)/(d||1)>.35?1:1.8)*(e.boss?.45:few&&e.st?.3:1),e])}
  return list.sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1])}
function aimPoint(){const f=fwd(),c=cam.position;let d=20;if(f.y<-.04)d=Math.min(25/Math.max(.2,Math.hypot(f.x,f.z)),(c.y-P.gy)/-f.y);
  const x=clamp(c.x+f.x*d,-AX,AX),z=clamp(c.z+f.z*d,-AZ,AZ);return new V3(x,ht(x,z),z)}
const dns=[];
function dmgNum(p,txt,col,sz){if(dns.length>45)dns.shift().el.remove();const el=document.createElement('div');el.className='dn';el.textContent=txt;el.style.color=col;if(sz)el.style.fontSize=sz+'px';$('dn').appendChild(el);
  dns.push({el,p:p.clone().add(new V3(rand(-.3,.3),0,rand(-.3,.3))),life:.8})}
const MAGT=['fire','cold','chain','dot'];
/* Große Talente, die nur aktive Fähigkeiten oder nur Schüsse verstärken */
const talK=g=>g.sk.aura?1:(g.sk.t==='u'?hilfK():1)*(g.act?(g.one?2.5:1)*(P.U.euklid&&P.Q.u_eT>0?1+.25*(P.Q.u_eN||0):1)*(P.T.hand&&!C.gear.weapon?4:1)*(P.T.erz?1+.3*RT.act.filter(r=>r&&!r.sk.aura).length:1):P.T.scharf&&g.g&&g.sk.tags.includes('proj')?2.5:1);
const dmgOf=(g,base)=>{let inc=1+P.inc.all;for(const t of g.sk.tags)inc+=(P.inc[t]||0)+(P.G['d'+t]||0)/100;return base*DM()*g.m.dmg*allK(g.m)*(P.tuT>0?1+P.tuK:1)*LV()*Math.max(.1,inc)*talK(g)};
function applyFx(fx){for(const [k,v] of Object.entries(fx)){if(k.startsWith('inc.'))P.inc[k.slice(4)]+=v;
  else({life:()=>P.max+=v,lifeMul:()=>P.lifeMul+=v,arm:()=>P.arm+=v,as:()=>P.as*=1+v,cdr:()=>P.cdr*=1-v,spd:()=>P.spd*=1+v,crit:()=>P.crit+=v,regen:()=>P.regen+=v,
    proj:()=>P.proj+=v,pierce:()=>P.pierce+=v,chain:()=>P.chain+=v,area:()=>P.area*=1+v,more:()=>P.dmg*=1+v,taken:()=>P.taken*=1+v,halfHeal:()=>P.healK=.5,kill:()=>P.onKill+=v,
    flask:()=>P.flaskMax+=v,mleech:()=>P.mleech+=v}[k]||(()=>{if(k in P.X)P.X[k]+=v}))()}}
function damage(e,a,col='#fff'){if(e.dead)return 0;if(e.immT>0){if(R()<.12)dmgNum(chest(e).setY(e.g.position.y+e.h+.2),'immun','#c9c9d6',14);return 0}if(mothNear(e))a*=1+PETV.motte(petOn('motte'))/100;const crit=!!(P.X.acht&&(P.Q.acN=(P.Q.acN||0)+1)>=Math.max(3,9-P.X.acht)&&((P.Q.acN=0),1))||R()<critP();if(crit)a*=(2+P.G.critd/100+P.X.cA+critX())*(P.U.karazuba?2:1);else if(P.U.karazuba)a*=.7;if(e.armored)a*=.5;if(e.art||e.lnk>tA)a*=artK(e);if(e.bugT>0)a*=1.2;if(e.kuT>tA)a*=1+.12*auP('kuehl');if(e.mkT>tA)a*=1+e.mkK;if(e.stunT>0)a*=1.5;a=gate(e,Math.max(1,Math.round(a)));if(!a)return 0;if(e.t1===undefined)e.t1=tA;e.hp-=a;if(e.cnt)e.cnt.sum+=a;e.hitT=.1;if(crit)spark(chest(e),0xffd23b,5,5,{life:.25,size:.12});
  /* Schnelle Treffer auf denselben Gegner zählen in einer Zahl hoch, statt sich zu überdecken */
  {const D=e.dnL;if(!crit&&D&&D.life>.5&&D.n<6&&dns.includes(D)){D.n++;D.v+=a;D.life=.8;D.el.textContent=D.v}else{dmgNum(chest(e).setY(e.g.position.y+e.h+.2),a+(crit?'!':''),crit?'#ffd23b':col);if(!crit){e.dnL=dns[dns.length-1];e.dnL.v=a;e.dnL.n=1}}}
  sfx('hit');if(crit)onCrit(e,a);if(e.hp<=0&&!e.dead)kill(e);return a}
function hit(e,a,col,g){if(e.dead)return;if(P.U.engelbart)a*=e===P.aimE?1.6:.85;if(P.U.rabin)a*=rand(.4,2.6);if(P.U.hopper)e.bugT=3;if(P.U.sparck&&e.elite)a*=1.2;if(P.U.turing&&!e.boss&&R()<.08*P.U.turing)e.stopT=1.5;if(g){if(P.X.auN&&g.sk&&g.sk.aura&&R()<P.X.auN){halt(e,1);spark(chest(e),0xff9ad8,6,2,{life:.4,size:.11})}if(g.m.luck)e.luck=1;if(g.m.shatter&&e.slowT>0)a*=1+g.m.shatter;if(g.m.boss)a*=e.boss||e.elite?1+g.m.boss:.9;if(g.m.chill||g.sk&&g.sk.tags.includes('cold'))e.slowT=Math.max(e.slowT,2)}if(g&&P.U.noether&&(P.Q.u_no>0||P.Q.u_nE>tA)){if(P.Q.u_no>0){P.Q.u_no=0;P.Q.u_nE=tA+.15;addShake(.12);sfx('zap')}a*=3;puff(chest(e),0xffd23b,1.8,.25)}if(g&&g.id==='ice'&&e.elI2>tA)a*=1.4;if(g&&g.id==='ice')e.elI2=tA+2;a=ascHit(e,a,g);if(e.dead)return;
  if(P.T.fern)a*=Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)>8?1.7:.75;if(P.T.zehn&&(P.zeN=(P.zeN||0)+1)%10===0){a*=5;burst(chest(e),0xf2c14e,12,4)}
  const pj=!!g&&g.sk&&g.sk.tags.includes('proj'),ml=!!g&&g.sk&&g.sk.tags.includes('melee');e.pj=pj;if(pj&&P.X.gslow)e.slowT=Math.max(e.slowT,P.X.gslow);if(ml&&P.X.hheal)heal(P.X.hheal);
  const d=damage(e,a,col);if(d){talHit(e,d,g,ml,pj);weHit(e,d)}if(ml&&P.T.henker&&!e.dead&&!e.boss&&!(e.immT>0)&&e.hp<e.max*.25){e.hp=0;burst(chest(e),0xffffff,10,4);kill(e)}if(g&&g.m.burn&&!e.dead)e.dots.push({dps:d*g.m.burn/3,t:3});
  if(g&&g.m.streu&&d>1){let o=null,bd=7;for(const n of nearList(e.g.position.x,e.g.position.z,7))if(n!==e&&!n.dead&&!n.nt){const q=Math.hypot(n.g.position.x-e.g.position.x,n.g.position.z-e.g.position.z);if(q<bd){bd=q;o=n}}if(o){beam(chest(e),chest(o),0xffe0a0);damage(o,d*g.m.streu,'#ffe0a0')}}
  if(P.U.perlman&&d>1){let o=null,bd=6;for(const n of nearList(e.g.position.x,e.g.position.z,6))if(n!==e&&!n.dead){const q=Math.hypot(n.g.position.x-e.g.position.x,n.g.position.z-e.g.position.z);if(q<bd){bd=q;o=n}}if(o){spark(chest(o),0x9dff8a,2,2,{grav:0,life:.25,size:.1});damage(o,d*.3,'#9dff8a')}}
  if(P.U.bartik&&!P.baB&&(P.baN=(P.baN||0)+1)>=8){P.baN=0;P.baB=1;chainFrom(e,4+P.chain,new V3(P.x,P.gy+1.2,P.z),UG.chain,28);P.baB=0}
  if(d){if(g)elem(e,g);uHit(e,d,g)}
  const lch=(P.U.weizenbaum?.03*P.U.weizenbaum:0)+(P.T.vampir?.04:0)+(g?g.m.leech:0)+(g&&g.sk.tags.includes('melee')?P.mleech:0);if(lch)P.hp=Math.min(MX(),P.hp+d*lch)}
/* ---------- Talente im Kampf: Was passiert bei Krit, Sieg, Ausweichen, Treffer und mit der Zeit ---------- */
const heal=n=>{const h=P.hp+n*P.healK,o=h-MX();P.hp=Math.min(MX(),h);/* Überheilung: Der Rest wird zum Schild */if(o>0&&P.T.ueber){if(!(P.abT>0))P.abs=0;if(P.abs<MX()*.35)P.abs=Math.min(MX()*.35,P.abs+o);P.abT=Math.max(P.abT||0,8)}},cool=s=>{for(const rt of RT.act)if(rt&&rt.t>0)rt.t-=s},
  TB={get mag(){return {m:DEFG.m,sk:{tags:['fire']}}},get cold(){return {m:DEFG.m,sk:{tags:['cold','area']}}},get proj(){return {m:DEFG.m,sk:{tags:['proj','bolt']}}},get all(){return {m:DEFG.m,sk:{tags:[]}}}};
function onCrit(e,a){const X=P.X,p=chest(e);if(P.U.shannon&&!(P.Q.u_sh>tA)){P.Q.u_sh=tA+.25;const L=nearList(p.x,p.z,10).filter(o=>o!==e&&!o.dead&&!o.nt).slice(0,2*P.U.shannon);later.push({t:.03,f:()=>{for(const o of L)if(!o.dead){const b=bolt(TB.proj,o,20,'arcane',p.clone());b.chain=0;b.ret=0}}});spark(p,0xffe9a0,8,4,{life:.3,size:.12})}if(P.K.zuf2){P.Q.gs=0;P.Q.gsC=1}if(X.cL&&!(P.Q.clT>tA)){P.Q.clT=tA+.4;ladung(X.cL)}if(P.K.storm8&&!(P.Q.cz>0)){P.Q.cz=.33;later.push({t:.04,f:()=>{const t=e.dead?closest(14):e;if(t)chainFrom(t,2+P.chain,p,UG.chain,20)}})}if(X.cN&&!e.dead)e.dots.push({dps:a*X.cN/3,t:3});if(X.cM&&!(P.cmT>0)){P.cmT=.5;cool(X.cM)}
  if(X.cV&&!(P.cvT>0)){P.cvT=.5;heal(MX()*X.cV)}if(X.cG&&!(P.cgT>0)&&R()<X.cG){P.cgT=.15;const t=targets(1,24)[0];if(t)bolt(TB.proj,t,14,'arcane')}}
/* Ladungen: jede macht Auren und Unterstützung 3 % stärker. Bei 10 und „Entladung“ gibt es einen großen Knall. */
function ladung(n){const Q=P.Q;Q.lad=Math.min(10,(Q.lad||0)+n);Q.ladT=6*(1+P.X.uD);if(Q.lad<10||!P.T.entlad||Q.entl)return;Q.entl=1;
  later.push({t:.06,f:()=>{Q.lad=0;const r=7*(1+P.X.auA);ring(P.x,P.z,r,0xff9ad8,.6,true);ring(P.x,P.z,r*.6,0xffffff,.4,true);flash(new V3(P.x,P.gy+1,P.z),0xff9ad8,4,.4);for(let i=0;i<14;i++){const a=i/14*TAU,x=P.x+Math.cos(a)*4,z=P.z+Math.sin(a)*4;spark(new V3(x,ht(x,z)+.3,z),0xffc0ea,3,2.5,{up:3,life:.55,size:.12})}addShake(.3);sfx('nova');inR(r,e=>{hit(e,dmgOf(TB.all,150),'#ff9ad8',null);if(!e.dead)halt(e,1)});heal(MX()*.1);Q.entl=0}})}
/* Welle der Auren-Talente. w: wegschieben, st: so lange festhalten */
const halt=(e,s)=>{if(e.boss)e.slowT=Math.max(e.slowT,s);else e.stopT=Math.max(e.stopT||0,s)};
function auWelle(base,r,w,col=0xff9ad8,st=0){r*=1+P.X.auA;ring(P.x,P.z,r,col,.55,true);sfx('nova');inR(r,e=>{hit(e,dmgOf(TB.all,base)*hilfK(),'#ff9ad8',null);if(e.dead)return;if(w)push(e,w);if(st)halt(e,st)})}
function auTal(dt){const X=P.X,T_=P.T,Q=P.Q,n=nAu();Q.ruh=(Q.ruh||0)+dt;if(Q.vorT>0)Q.vorT-=dt;if(Q.lad>0&&(Q.ladT-=dt)<=0)Q.lad=0;
  if(X.puls&&(Q.plT=(Q.plT??2)-dt)<=0){if(closest(9)){Q.plT=3;auWelle((9+5*n)*X.puls,6,0)}else Q.plT=.4}
  if(T_.pulsar&&n&&(Q.prT=(Q.prT??2)-dt)<=0){if(closest(10)){Q.prT=4;auWelle(22*n*auBig(),8,0,0xffffff,1);ring(P.x,P.z,8*(1+X.auA)*.7,0xc9a8ff,.45,true);flash(new V3(P.x,P.gy+1,P.z),0xff9ad8,2.6,.3);addShake(.12)}else Q.prT=.4}
  minS.forEach((m,i)=>{m.visible=!!T_.schwarm;if(!T_.schwarm)return;const a=P.yaw+(i?.62:-.62)+Math.sin(tA*.6+i*2)*.12,q=1-Math.exp(-dt*6),x=P.x-Math.sin(a)*3.9,y=P.gy+2.5+Math.sin(tA*2+i*3)*.12,z=P.z-Math.cos(a)*3.9,o=m.position;if(Math.hypot(o.x-x,o.z-z)>12)o.set(x,y,z);else{o.x+=(x-o.x)*q;o.y+=(y-o.y)*q;o.z+=(z-o.z)*q}m.rotation.y=tA*(i?-.9:.9)});
  if(T_.schwarm&&(Q.swT=(Q.swT??.5)-dt)<=0){const ts=targets(2,16);Q.swT=ts.length?.55/(1+.25*n):.2;if(ts.length){const i=Q.swN=(Q.swN||0)^1,o=minS[i].position,D=e=>Math.hypot(e.g.position.x-o.x,e.g.position.z-o.z),e=ts.sort((a,b)=>D(a)-D(b))[0];beam(minS[i].position.clone(),chest(e),0xffc0ea);spark(chest(e),0xffc0ea,4,3,{life:.25,size:.1});hit(e,dmgOf(TB.all,7)*hilfK(),'#ffc0ea',null)}}
  if(T_.sonne){if(Q.soT>0){Q.soT-=dt;const k=Math.min(1,Q.soT*2,(4-Q.soT)*3),r=10*(1+X.auA);sunM.visible=sunR.visible=true;sunM.position.set(P.x-Math.sin(P.yaw)*11,P.gy+5.5,P.z-Math.cos(P.yaw)*11);sunM.scale.setScalar(Math.max(.01,1.1*k*(1+.06*Math.sin(tA*9))));sunR.position.set(P.x,P.gy+.13,P.z);sunR.scale.setScalar(r*Math.max(.05,k));heal(MX()*.025*dt);
      if((Q.soK=(Q.soK||0)-dt)<=0){Q.soK=.5;inR(r,e=>{hit(e,dmgOf(TB.mag,24)*hilfK(),'#ffc04a',null);const c=chest(e);if(R()<.6)zap([sunM.position.clone(),c],0xffd87a,.05,.2);spark(c,0xffb03a,5,2,{up:2,life:.4,size:.13})})}if(Q.soT<=0)sunM.visible=sunR.visible=false}
    else if((Q.soW=(Q.soW??3)-dt)<=0){if(closest(10)){Q.soW=8;Q.soT=4;Q.soK=.3;flash(new V3(P.x,P.gy+4,P.z),0xffc04a,4,.6,26);sfx('fire')}else Q.soW=.4}}else if(sunM.visible)sunM.visible=sunR.visible=false}
function onKill(e){P.swgT=5;uKill(e);if(P.X.kL)ladung(P.X.kL);if(P.T.entlad)ladung(1);talKill(e);const X=P.X,T=P.T,p=chest(e),nx=()=>{let b=null,bd=12;for(const o of enemies){if(o.dead)continue;const d=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(d<bd){bd=d;b=o}}return b};
  if(X.kS)P.swT=3;if(X.kV)heal(MX()*X.kV);if(T.rausch){P.rauN=Math.min(10,(P.rauN||0)+1);P.rauT=5}if(T.ernte)cool(.5);
  if(X.kG&&R()<X.kG)later.push({t:.05,f:()=>{const t=nx();if(t)bolt(TB.proj,t,16,'arcane',p)}});
  if(X.kM&&R()<X.kM)later.push({t:.1,f:()=>explodeAt(p,3,dmgOf(TB.mag,24),null,true,true)});
  if(T.split&&e.pj)later.push({t:.03,f:()=>{for(let i=0;i<4;i++){const b=bolt(TB.proj,null,12,'arcane',p.clone(),dirAt(i/4*TAU+.4));b.life=.5}}})}
function onDash(){const X=P.X,T=P.T;if(X.dP)auWelle(16*X.dP,6,2.5);ascDash();if(T.rettung){P.inv=1;heal(MX()*.08);ring(P.x,P.z,2,0x9dff8a,.4,true)}if(X.dV)heal(MX()*X.dV);
  if(X.dN){for(const e of nearList(P.x,P.z,5))if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<3+e.r)hit(e,dmgOf(UG.melee,25*X.dN),'#fff',null);ring(P.x,P.z,3,0xffb0a0,.3,true)}
  if(X.dM){const r=4+X.dM*.5;for(const e of nearList(P.x,P.z,r+2))if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<r+e.r){hit(e,dmgOf(TB.cold,22*X.dM),'#9fe3ff',null);e.slowT=Math.max(e.slowT,3)}ring(P.x,P.z,r,0x9fe3ff,.45,true)}
  for(let i=0;i<X.dG;i++)bolt(TB.proj,null,14,'arcane',null,dirAt(i/X.dG*TAU))}
const push=(e,k,o=P)=>{if(e.boss)return;const dx=e.g.position.x-o.x,dz=e.g.position.z-o.z,d=Math.hypot(dx,dz)||1;e.g.position.x+=dx/d*k;e.g.position.z+=dz/d*k};
function onHurt(e){const X=P.X;P.Q.hrT=tA;if(X.tV)P.Q.flT=3;if(P.U.noether&&!(P.Q.u_no>0)){P.Q.u_no=8;ring(P.x,P.z,2,0xffd23b,.4,true)}if(X.tL)ladung(X.tL);if(X.tN)P.wutT=4;if(X.tA&&R()<X.tA)DASH.t=0;
  if(X.tG){for(const o of nearList(P.x,P.z,5+X.tG))push(o,2+X.tG);ring(P.x,P.z,4+X.tG,0x9dff8a,.35,true)}
  if(X.tM&&!(P.tmT>0)){P.tmT=4;for(const o of nearList(P.x,P.z,6)){if(o.boss)o.slowT=Math.max(o.slowT,X.tM);else o.stopT=Math.max(o.stopT||0,X.tM)}ring(P.x,P.z,6,0x9fe3ff,.45,true)}
  if(P.T.dornen&&e&&!e.dead){spark(chest(e),0xffb35a,10,4,{life:.3});push(e,3);hit(e,dmgOf(TB.all,60),'#ffb35a',null)}}
/* Nach jeder aktiven Fähigkeit. An/Aus-Fähigkeiten zählen nicht, sonst ließe sich das durch ständiges Umschalten ausnutzen. */
function onCast(rt){const X=P.X,T=P.T;if(rt.sk.toggle)return;if(!P.Q.sl)P.Q.ruh=0;weCast(rt);if(P.T.vorber&&rt.sk.t==='u'){P.Q.vorT=8;ring(P.x,P.z,2.6,0xff9ad8,.4,true)}talCast(rt);if(T.ladung)P.ladT=Math.max(P.ladT||0,4);if(X.aheal)heal(X.aheal);if(T.blut)P.hp=Math.max(1,P.hp-MX()*.06);
  if(T.zeit){for(const e of nearList(P.x,P.z,9)){if(e.boss)e.slowT=Math.max(e.slowT,1.5);else e.stopT=Math.max(e.stopT||0,1.5)}ring(P.x,P.z,9,0x9fe3ff,.5,true)}
  if(X.funk){const ts=targets(X.funk,22);for(let i=0;i<X.funk&&ts.length;i++)later.push({t:.1+i*.06,f:()=>{const e=ts[i%ts.length];if(!e.dead)bolt(TB.mag,e,9,'arcane')}})}}
function talTick(dt){const X=P.X,T=P.T;talTick2(dt);for(const k of ['wutT','ladT','swT','cvT','cgT','cmT','tmT','blT'])if(P[k]>0)P[k]-=dt;if(P.rauT>0&&(P.rauT-=dt)<=0)P.rauN=0;
  if(X.blitz&&(P.blzT=(P.blzT??2)-dt)<=0){const t=closest(16);if(t){P.blzT=4;chainFrom(t,X.blitz-1,new V3(P.x,P.gy+2.2,P.z),UG.chain,38)}else P.blzT=.5}
  if(X.stern&&(P.stT=(P.stT??3)-dt)<=0){const ts=targets(X.stern,20);P.stT=ts.length?6:.5;ts.forEach((e,i)=>later.push({t:.05+i*.25,f:()=>meteorAt(new V3(e.g.position.x,ht(e.g.position.x,e.g.position.z),e.g.position.z),2.8,TB.all,55,.7)}))}}
function meteorAt(p,r,g,base,t=1.5){ring(p.x,p.z,r,0xff5a3a,t,false);
  const ball=new T.Mesh(BOLTG.fire,BVM);ball.scale.setScalar(r>4?4:2);ball.add(gsp(GF,r>4?2.4:2.2));ball.position.set(p.x+6,p.y+24,p.z);ball.lookAt(p.x,p.y+.5,p.z);addFx(ball,t,(o,k)=>{o.position.y=p.y+.5+k*24;o.position.x=p.x+k*6;spark(o.position,pick([0xff8a2a,0xffc04a,0xff4a1a]),r>4?3:1,1.5,{grav:-3,life:.6,size:.3})},true);
  later.push({t,f:()=>{const q=p.clone().setY(p.y+.5);explodeAt(q,r,dmgOf(g,base),g,true,r<=4);if(r>4){addShake(.35);debris(q,0x3a2a22,14,8,1.8);scorch(q.x,q.z,r*2,4)}spark(q,0xffd08a,r>4?30:12,r*4,{grav:4,life:.6,size:.2})}})}
/* Siegesserie: Wer schnell hintereinander Gegner besiegt, läuft schneller. Auf jeder neuen Stufe stößt eine Welle die Gegner ringsum an */
const SER={n:0,t:0,st:0},SERT=3,SERS=[5,10,20],SERV=[1,1.08,1.15,1.22],SERC=['#dfe6f2','#7fe0ff','#ffd23b','#ff9a4a'];
function serAus(){if(SER.n>=5&&C&&SER.n>(C.serB||0)){const neu=C.serB;C.serB=SER.n;if(neu)toast('Neuer Rekord: Serie von '+SER.n,'#ffd23b')}SER.n=SER.t=SER.st=0;$('serie').hidden=true}
function serie(e){SER.n++;SER.t=SERT;const st=SERS.filter(x=>SER.n>=x).length,el=$('serie');if(SER.n>=3){el.hidden=false;el.children[0].textContent=SER.n;el.style.setProperty('--c',SERC[st]);el.children[3].textContent=st?'+'+Math.round(SERV[st]*100-100)+' % Tempo':'';el.classList.remove('puls');void el.offsetWidth;el.classList.add('puls')}
  if(st>SER.st||SER.n>20&&SER.n%10===0){SER.st=st;const c=parseInt(SERC[st].slice(1),16);ring(P.x,P.z,4+st,c,.5,true);spark(new V3(P.x,P.gy+.6,P.z),c,14+6*st,5,{life:.5,size:.13});[0,4,7,12].slice(0,st+1).forEach((h,i)=>tone('triangle',523*2**(h/12),523*2**(h/12),i*.07,.16,.05));
    later.push({t:.05,f:()=>explodeAt(new V3(P.x,P.gy+.8,P.z),4+st,dmgOf(TB.all,20+15*st),null,false,true)});
    if(!C.seen.serie){C.seen.serie=1;toast('Siegesserie! Besiege schnell den nächsten Gegner, dann bleibst du schneller.','#7fe0ff')}}}
function serTick(dt){if(SER.t<=0)return;if((SER.t-=dt)<=0)return serAus();const u=$('serie').children[2].firstChild;u.style.transform='scaleX('+(SER.t/SERT).toFixed(2)+')'}
function kill(e){
  e.dead=true;scene.remove(e.g);wormJump(e);for(const f of fields)if(f.k==='wolke'&&f.grow<2&&Math.hypot(e.g.position.x-f.x,e.g.position.z-f.z)<f.r)f.grow+=.35;run.kills++;C.kills=(C.kills||0)+1;if(e.zn){zone.dead++;if(!e.elite&&zone.st){zone.st.n++;zone.st.tt+=tA-(e.t1??tA)}}sfx('kill');if(e.lbl){e.lbl.material.map.dispose();e.lbl.material.dispose()}
  {const cp=chest(e);{const y0=e.g.position.y,q=cp.clone();for(const [k,c,n] of [[.85,e.D.skin,3],[.6,e.D.body,4],[.5,e.D.skin,2],[.2,e.D.leg,3]]){q.y=y0+e.h*k;debris(q,c,e.boss?n*4:n,e.boss?5:3.5,e.boss?2.2:1.5)}}spark(cp,e.D.eye,e.boss?30:6,3,{life:.4});spark(cp,0xffffff,1,0,{up:2.5,grav:-1,life:.9,size:.18});
   if(e.elite||e.boss){flash(cp,e.boss?0xff6a5e:0xffd23b,3,.4);addShake(e.boss?.5:.15);puff(cp,0xffe0a0,e.boss?9:4,.4);hstop=e.boss?.12:.05}}
  const x=e.g.position.x,z=e.g.position.z;
  if(P.U.diffie)P.hp=Math.min(MX(),P.hp+MX()*.02*P.U.diffie);if(P.U.merkle)P.mkN=Math.min(30,(P.mkN||0)+1);if(P.dmgQ)for(const q of P.dmgQ)q.d*=.8;
  if(P.U.hollerith&&(P.hoN=(P.hoN||0)+1)>=12){P.hoN=0;later.push({t:.12,f:()=>explodeAt(new V3(P.x,P.gy+.8,P.z),8,dmgOf(TB.all,90),null,true)})}if(P.onKill||P.G.lpk)P.hp=Math.min(MX(),P.hp+P.onKill+P.G.lpk);
  if(P.U.erlang&&RT.auto[0]&&!(P.erT>0)&&R()<.35){P.erT=.3;const rt=RT.auto[0];later.push({t:.08,f:()=>{SKF[rt.id](rt);spark(muzzle(),0x9dff8a,8,2,{life:.3,size:.1})}})}
  if(P.K.reaper&&run.kills%10===0){P.hp=Math.min(MX(),P.hp+MX()*.1);P.reapK=Math.min(1.4,(P.reapK||1)+.02)}
  onKill(e);if(e.thief&&evt&&evt.e===e)evWin();
  if(++P.flaskKills>=12||e.elite||e.boss){P.flaskKills=0;if(P.flask<P.flaskMax)P.flask++}
  ascKill(e);if(P.K.pyro3&&e.dots.length)explodeAt(chest(e),2.5,dmgOf({m:DEFG.m,sk:{tags:['fire','area']}},30),null,true,true);
  if(e.rc)raidCopy(e);
  if(e.art){e.art.tod&&e.art.tod(e);if(e.weg)e.weg.forEach(m=>m.dispose())}
  if(e.add)return;serie(e);// herbeigerufene Helfer geben weder Erfahrung noch Beute
  const xv=e.xp*xpPen()*(P.K.reaper6?1.2:1),n=Math.min(Math.ceil(xv),8);for(let i=0;i<n;i++)drop('xp',x+rand(-.7,.7),z+rand(-.7,.7),xv/n);
  const lk=(segOn('glueck')?1.5:1)*(e.luck?2:1)*(1+.6*run.map)*(P.U.codd?1.4:1)*(run.lootK||1)*hLk(zone.heat);C.bossK=C.bossK||{};
  if(R()<.22*lk*(1+P.X.kA)||e.elite)drop('gold',x+rand(-.5,.5),z+rand(-.5,.5),Math.ceil(rand(1,3)*(1+P.X.kA)*GK()*(e.elite===2?5:e.elite?2.5:1)*lk));
  if(e.elite===2&&R()<.3*lk||e.elite===1&&R()<.08*lk||e.st&&R()<.02*e.st||R()<.003*lk||petOn('fuchs')>=4&&R()<(e.elite===2?.3:e.elite?.08:.003)*lk)drop('orb',x+rand(-.6,.6),z+rand(-.6,.6),randOrb());
  if(e.boss)bossDown(e,x,z,lk);
  else if(e.elite===2){if(R()<.03*lk)drop('item',x,z,genUnique(A));else if(R()<.3*lk)drop('item',x,z,genItem(2));if(R()<.15*lk)drop('gem',x+1,z,randGem(.25))}
  else if(e.elite){if(R()<.1*lk)drop('item',x,z,genItem(hRar(R()<.75?1:2)));if(R()<.04*lk)drop('gem',x+1,z,randGem(.25))}
  else if(R()<.004*lk)drop('item',x,z,genItem(hRar(1))); // Zufallsfunde sind selten: Ausrüstung kommt vor allem aus der Beute-Wahl
}
/* Wächter besiegt: kleine Wächter geben normale Beute und öffnen das Portal, der Akt-Boss gibt die große Beute */
function bossDown(e,x,z,lk){$('bossbar').hidden=true;raidEnd();adEval();
  /* Ein Gebiet geschafft: Verpasste Aufstiegsprüfungen sind wieder offen */
  {const w=Object.keys(C.exam).filter(a=>C.exam[a]===-1);if(w.length){w.forEach(a=>C.exam[a]=0);later.push({t:3,f:()=>toast('Du darfst wieder zur Aufstiegsprüfung: '+w.map(a=>'Akt '+(+a+1)).join(', ')+' · Talentbaum '+kn('tree')+', „Aufstieg“','#f2c14e')})}}
  {const w=C.kam.s.map((s,i)=>s===2?i:-1).filter(i=>i>=0);if(w.length){w.forEach(i=>C.kam.s[i]=3);later.push({t:3.4,f:()=>toast('Du darfst wieder zur Meisterprüfung: '+w.map(i=>KAMMER[i].n).join(', ')+' (im Atlas)','#f2c14e')})}}
  for(const m of enemies)if(m.add&&!m.dead){m.dead=true;scene.remove(m.g);puff(chest(m),0x8a8aa0,2,.3)}for(const h of hz)if(h.tele){h.dmg=0;h.t=Math.min(h.t,.05)}
  if(keepP())delete C.prog;
  if(e.boss==='mini'){C.xp+=Math.ceil(nextXp(C.lvl)*.08);/* Ab Akt 2 lassen nur der zweite und vierte Wächter Ausrüstung zur Wahl da, dafür bessere. Gefahr ab HEAT2 lohnt sich überall. */
    if(!A||Z%2||zone.heat>=HEAT2)queueLoot({t:'Beute des Wächters',L:lootTrio(()=>hRar(R()<(A?.4:.7)?1:2)),n:zone.heat>=HEAT2?2:1});else drop('orb',x+rand(-2,2),z+rand(-2,2),randOrb());
    /* Gefahr zahlt sich beim Wächter sicher aus: ab Stufe HEAT2 darf man zwei Dinge nehmen, dazu gibt es eine Kugel */if(zone.heat>=HEAT2)drop('orb',x+rand(-2,2),z+rand(-2,2),randOrb());for(let i=0;i<3+zone.heat;i++)drop('gold',x+rand(-2,2),z+rand(-2,2),Math.ceil(4*GK()));
    if(R()<.2*lk)drop('orb',x+rand(-2,2),z+rand(-2,2),randOrb());banner('Der Wächter weicht','Das Portal ist offen');if(petDue())later.push({t:1.6,f:petOffer});return openPortal()}
  C.xp+=Math.ceil(nextXp(C.lvl)*.5);C.bossK[A]=(C.bossK[A]||0)+1;later.push({t:1.5,f:()=>{run.stone=gainStone(A)}});
  /* Kampagne: Die Fähigkeitswahl kommt gebündelt im Ergebnisbildschirm nach der Aufstiegsprüfung (actDone) */
  const first=!unl('gems');C.unl=C.unl||{};C.unl.gems=1;delete C.bossD;if(keepP())run.gemFirst=first;else later.push({t:2,f:()=>offerGem(first)});
  {const ev=run.atlas&&run.atlas.ev;queueLoot({t:'Beute des Bosses',L:lootTrio(()=>2,ev==='zitadelle'||ev==='kammer'||ATEV[ev]&&ATEV[ev].uniq?3:1),n:ev==='zitadelle'||ev==='kammer'?2:1})}
  {const q=R(),ex=x+rand(-2,2),ez=z+rand(-2,2),ns=nextScr();/* Wer den Code-Schrein ausgelassen hat, bekommt die erste Schriftrolle spätestens vom ersten Akt-Boss */if(!hasS('f1')&&!grund())drop('scr',ex,ez,'f1');else if(q<.6||!ns)drop('orb',ex,ez,randOrb());else drop('scr',ex,ez,ns)}
  for(let i=0;i<6;i++)drop('gold',x+rand(-2,2),z+rand(-2,2),Math.ceil(8*GK()));
  if(kamOn()){const i=run.atlas.kam;for(let k=0;k<2;k++)drop('orb',x+rand(-2,2),z+rand(-2,2),randOrb());
    if(C.kam.s[i]===4){save();banner(e.bn+' ist besiegt','Die Meisterprüfung hast du hier schon geschafft');later.push({t:4,f:()=>{if(state==='play')end('atlas')}})}
    else{C.kam.s[i]=3;save();spawnShrine('asc',x,z);phase='asc';banner(e.bn+' ist besiegt','Geh zum goldenen Schrein: Dort wartet die Meisterprüfung')}}
  else if(run.atlas){const nd=run.atlas,ev=ATEV[nd.ev];C.atlas.done[nd.id]=1;run.note=kamDrop(nd.r);
    if(nd.ev==='zitadelle'){for(let i=0;i<3;i++)drop('orb',x+rand(-2,2),z+rand(-2,2),randOrb())}
    save();banner(nd.name+' gemeistert',run.note?'Der Boss hat einen Zettel verloren: Lies ihn im Atlas':'Neue Wege auf dem Atlas sind offen');later.push({t:4,f:()=>{if(state==='play')end('atlas')}})}
  else if(run.short){banner('Kurzrunde geschafft!','Gleich kommt die Auswertung');later.push({t:3,f:()=>{if(state==='play')end('short')}})}
  else{if(C.exam[A]===undefined)C.exam[A]=0;spawnShrine('asc',x,z);phase='asc';banner(e.bn+' ist besiegt','Geh zum goldenen Schrein: Dort wartet die Aufstiegsprüfung')}
}
/* Puffer: Schild, das Schaden schluckt */
function absorb(d){if(!(P.abT>0&&P.abs>0))return d;const a=Math.min(d,P.abs);P.abs-=a;if(P.abs<=0){P.abT=0;ring(P.x,P.z,2.4,0x8ac8ff,.4,true)}return d-a}
function hurt(d,by,src){if(P.inv>0||state!=='play'||klein()&&liveOn())return;/* Die Jüngsten rechnen in Ruhe: Während einer Aufgabe am Boss trifft sie nichts */vmBlock=.35;if(d>0&&(petBlock()||ascBlock()||weMiss()))return;
  if(d>0&&auP('viren')&&!(P.viT>0)){P.viT=12;P.inv=.4;sfx('pick');spark(new V3(P.x,P.gy+1.2,P.z),0x7ab8ff,18,4,{life:.4,size:.13});ring(P.x,P.z,1.8,0x7ab8ff,.4,true);return}
  if(P.T.schild&&!(P.blT>0)){P.blT=8;P.inv=.5;sfx('pick');spark(new V3(P.x,P.gy+1.2,P.z),0x7ab8ff,24,4,{life:.4,size:.14});ring(P.x,P.z,2,0x7ab8ff,.4,true);return}
  d*=(segOn('schutz')?.75:1)*petDef()*(1-armRed())*P.taken*easyK()*(P.pauseT>0?.5:1)*supDef()*(1-.12*Math.min(3,auP('viren')));if(P.K.iron&&P.hp<MX()*.35)d*=.6;if(P.K.iron5&&P.Q.still>.4)d*=.7;if(P.Q.teeT>0)d*=Math.max(.3,1-P.X.trank);if(P.X.rA&&low())d*=Math.max(.3,1-P.X.rA);if(P.X.kessel){let n=0;inR(6,()=>n++);d*=Math.max(.3,1-P.X.kessel*Math.min(5,n))}if(P.K.frost6&&by&&by.slowT>0)d*=.5;if(P.U.hamilton&&P.hp<MX()*.35)d*=.5;
  d=weHurt(d);if(P.U.chen)d*=1-.04*(P.Q.u_ch||0);
  if(P.T.zaeh)d=Math.min(d,MX()*.15);if(P.abT>0&&P.abs>0){d=absorb(d);if(d<=0){P.inv=.4;sfx('pick');spark(new V3(P.x,P.gy+1.2,P.z),0x8ac8ff,14,4,{life:.35,size:.12});return}}if(zone.st)zone.st.d+=d/MX();treffer(by?'nah':src?src[0]:'feld',d,by||src&&src[1]);if(P.U.cerf)(P.dmgQ=P.dmgQ||[]).push({d,t:5});else P.hp-=d;if(zone.st)zone.st.lo=Math.min(zone.st.lo,Math.max(0,P.hp/MX()));P.inv=.4;weLost(d);onHurt(by);if(P.K.iron4)ascPay(d);if(P.mkN>=5)toast('Kette gerissen bei '+P.mkN+' Siegen','#ff8a7a');P.mkN=0;
  if(P.U.metcalfe&&!(P.metT>0)){P.metT=1;const t=closest(12);if(t)chainFrom(t,4+P.chain,new V3(P.x,P.gy+1.2,P.z),UG.chain,35)}
  if(P.U.coffman&&P.hp>0&&P.hp<MX()*.35&&!(P.cofT>0)){P.cofT=30;for(const e of nearList(P.x,P.z,11)){if(e.boss)e.slowT=Math.max(e.slowT,3);else e.stopT=3;spark(chest(e),0x9fe3ff,6,2,{life:.5,size:.12})}ring(P.x,P.z,11,0x9fe3ff,.6,true);sfx('nova');toast('Verklemmung! Die Gegner erstarren.','#9fe3ff')}sfx('hurt');addShake(.22);$('vig').style.opacity=1;setTimeout(()=>$('vig').style.opacity=0,180);fallen()}
/* Wovon kam der Schaden? Nach einer Niederlage zeigt das Spiel, was am meisten weh getan hat und wie man ausweicht.
   k: nah (Schlag), schuss, feld (Boden, der weh tut), k_… Boss-Angriff, a_… Angriff einer Gegnerart */
function treffer(k,d,by){const L=P.trf||(P.trf=[]),l=L[L.length-1];if(l&&l.k===k&&k==='feld'&&tA-l.t<.6){l.d+=d;l.t=tA;return}L.push({k,d,t:tA,id:by?by.id:0,n:by&&(by.bn||by.type&&artN(by.type)&&artN(by.type).n)||''});if(L.length>40)L.shift()}
const TRBILD={kreis:'<circle cx="34" cy="44" r="24" class="r"/><circle cx="34" cy="48" r="5" class="d"/><path d="M42 45 78 30" class="w"/>',ring:'<circle cx="50" cy="38" r="34" class="r"/><circle cx="50" cy="38" r="13" class="g"/><circle cx="79" cy="38" r="5" class="d"/><path d="M72 38 58 38" class="w"/>',
  bahn:'<path d="M34 2h26v72H34z" class="r"/><circle cx="47" cy="44" r="5" class="d"/><path d="M55 44 88 44" class="w"/>',faecher:'<path d="M12 38 72 4a70 70 0 0 1 0 68z" class="r"/><circle cx="12" cy="38" r="8" class="e"/><circle cx="58" cy="44" r="5" class="d"/><path d="M62 50 72 72" class="w"/>',
  nah:'<circle cx="22" cy="24" r="8" class="e"/><circle cx="18" cy="50" r="8" class="e"/><circle cx="42" cy="60" r="8" class="e"/><circle cx="40" cy="38" r="5" class="d"/><path d="M48 34 84 18" class="w"/>',schuss:'<circle cx="14" cy="38" r="8" class="e"/><path d="M26 38h34" class="s"/><circle cx="72" cy="38" r="5" class="d"/><path d="M72 46 72 70" class="w"/>',
  lauf:'<circle cx="24" cy="24" r="13" class="r"/><circle cx="50" cy="52" r="13" class="r"/><circle cx="30" cy="58" r="5" class="d"/><path d="M38 64C58 74 70 52 88 26" class="w"/>'};
const TFORM={stampf:'kreis',nova:'kreis',ring:'ring',wellen:'ring',automat:'ring',topologie:'ring',kegel:'faecher',erben:'faecher',hydra:'faecher',regen:'lauf',punkte:'lauf',stapel:'lauf',schichten:'lauf',ruf:'nah'};
function erwischt(){const L=(P.trf||[]).filter(x=>tA-x.t<9);if(!L.length)return null;const S={};for(const x of L){const s=S[x.k]||(S[x.k]={k:x.k,d:0,id:new Set(),n:''});s.d+=x.d;s.id.add(x.id);s.n=x.n||s.n}
  const b=Object.values(S).sort((a,b)=>b.d-a.d)[0],q=b.k.slice(2),gr=s=>s[0].toUpperCase()+s.slice(1),fern=/bogen|armbrust|stab/.test(C.gear&&C.gear.weapon?C.gear.weapon.wt:'');
  if(b.k==='nah')return b.id.size>2?['nah','Zu viele Gegner waren direkt bei dir','Lauf im Bogen um sie herum, halte dabei den Angriff gedrückt. Wird es eng, weiche mit '+kn('dash')+' aus.']:
    ['nah',(b.n?'„'+b.n+'“':'Ein Gegner')+' stand direkt vor dir',fern?'Halte Abstand. Deine Waffe trifft auch von weitem.':'Schlag zu und geh dann wieder ein paar Schritte weg.'];
  if(b.k==='schuss')return ['schuss','Geschosse von weitem haben dich getroffen','Geh zur Seite, sobald ein Geschoss auf dich zufliegt. Besiege die Schützen zuerst.'];
  if(b.k==='feld')return ['kreis','Du standest auf einem Boden, der weh tut','Geh gleich von der leuchtenden Fläche herunter.'];
  if(b.k.startsWith('k_')&&BHINT[q])return [TFORM[q]||'bahn','Der Angriff „'+batN(q)+'“',gr(batH(q))+'.'];
  return ['kreis','Eine rosa Fläche'+(b.n?' von „'+b.n+'“':''),'Lauf heraus, bevor sie sich ganz gefüllt hat.']}
/* Leben aufgebraucht: erst die Rettungen, dann das Ende */
function fallen(){if(P.hp>0)return;P.dmgQ=null;
  if(P.T.phoenix&&run.phx!==A+':'+Z){run.phx=A+':'+Z;P.hp=MX();P.inv=2;explodeAt(new V3(P.x,P.gy+1,P.z),9,dmgOf(TB.all,200),null,true);banner('Phönix','Du stehst mit vollem Leben wieder auf');return}
  if(P.K.zeit6&&!(P.Q.rgT>0)&&weUndo())return;
  if(P.K.iron7&&!(P.Q.uns>0)){P.Q.uns=60;P.Q.dbl=4;P.hp=MX()*.5;P.inv=4;ring(P.x,P.z,6,0x9dff8a,.8,true);flash(new V3(P.x,P.gy+1,P.z),0x9dff8a,4,.5);sfx('lvl');banner('Stehaufmännchen','4 Sekunden unverwundbar und doppelt so stark');return}
  if(P.K.iron3&&!P.lastStand){P.lastStand=1;P.hp=MX()*.3;P.inv=1.5;toast('Notfallplan!','#9dff8a');return}
  end(false)}
function addFx(obj,life,upd,shared){scene.add(obj);fx.push({obj,life,max:life,upd,shared})}
/* Formen für Angriffe: einmal gebaut, von allen Angriffen gemeinsam benutzt */
const SPHG=new T.SphereGeometry(1,20,14);
/* Farbverlauf in den Eckpunkten: f(x,y,z) liefert die Helligkeit 0–1. Bei additiver Mischung wird Schwarz unsichtbar, Ränder laufen also weich aus. */
function shadeG(geo,f){const p=geo.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i));if(Array.isArray(k))c.set(k,i*3);else c[i*3]=c[i*3+1]=c[i*3+2]=k}geo.setAttribute('color',new T.BufferAttribute(c,3));return geo}
function joinG(gs){const P_=[],C_=[],I=[];let o=0;for(const g of gs){const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count*3;i++){P_.push(p.array[i]);if(c)C_.push(c.array[i])}if(g.index)for(const i of g.index.array)I.push(i+o);else for(let i=0;i<p.count;i++)I.push(i+o);o+=p.count;g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));if(C_.length)g.setAttribute('color',new T.Float32BufferAttribute(C_,3));g.setIndex(I);return g}
const ADDV=(col,op=1)=>{const m=ADD(col,op);m.vertexColors=true;return m};
/* Ringe: außen hell, nach innen weich auslaufend */
const RINGG=shadeG(new T.RingGeometry(.55,1,56,3),(x,y)=>{const d=Math.hypot(x,y);return d>.99?.55:Math.pow(Math.max(0,(d-.55)/.45),2.2)*1.15});
/* Klingenschwung: Sichel, die nach hinten ausläuft. arc = halber Winkel */
const crescent=(a0,a1,r0,n=22)=>{const p=[],c=[],I=[];for(let i=0;i<=n;i++){const k=i/n,a=a0+(a1-a0)*k,th=(1-r0)*Math.sin(Math.min(1,k*1.15)*Math.PI*.55+.12),b=Math.pow(k,1.3);for(const [q,h] of [[1-th,0],[1-th*.35,.45],[1-.02,1],[1,.5]]){p.push(Math.cos(a)*q,0,-Math.sin(a)*q);c.push(h*b,h*b,h*b)}if(i<n)for(let j=0;j<3;j++){const o=i*4+j;I.push(o,o+1,o+4,o+1,o+5,o+4)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);return g};
{const w=new T.Mesh(joinG([0,1,2].map(i=>{const g=crescent(-.2,1.7,.45,12);g.rotateY(-i/3*TAU);g.scale(2.8,1,2.8);g.translate(0,i*.16,0);return g})),ADDV(0xc8dcff,.9));whirlM.add(w)}
const SLASHG=crescent(Math.PI/2-1.25,Math.PI/2+1.25,.5),BLADEG=joinG([crescent(Math.PI/2-1.15,Math.PI/2,.55,10),crescent(Math.PI/2+1.15,Math.PI/2,.55,10)]);
/* Sichel mit Deckkraft statt Helligkeit: legt im neuen Stil kräftige Farbe unter den hellen Hieb */
const SLASHU=(()=>{const g=SLASHG.clone(),c=g.attributes.color,a=new Float32Array(c.count*4);for(let i=0;i<c.count;i++){a[i*4]=a[i*4+1]=a[i*4+2]=1;a[i*4+3]=Math.min(1,c.getX(i)*1.3)}g.setAttribute('color',new T.BufferAttribute(a,4));return g})(),HUM={};
function hiebU(m,col){if(!NST)return m;const q=new T.Mesh(SLASHU,HUM[col]||(HUM[col]=new T.MeshBasicMaterial({color:col,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,toneMapped:false})));q.position.y=-.03;q.renderOrder=3;q.onBeforeRender=()=>{q.material.opacity=Math.min(1,m.material.opacity)*.85};m.add(q);return m}
/* Hülle, die nur am Rand leuchtet: für Explosionen und Druckwellen */
const FRES=(col,op=1)=>{const m=new T.ShaderMaterial({uniforms:{c:{value:new T.Color(col)},o:{value:op},ldk:LDK},transparent:true,depthWrite:false,...LMIX,
  vertexShader:'varying float r;void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);r=1.-abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform vec3 c;uniform float o,ldk;varying float r;void main(){float k=pow(r,2.2);vec3 q=mix(c,vec3(1.),k*.45)*(k*1.5+.12);gl_FragColor=vec4(q*o,min(1.,max(q.r,max(q.g,q.b))*o)*ldk);}'});return m};
/* Große Nahkampf-Talente: Schwerthieb und Ping rufen sie selbst auf, Angriffe auf Tastendruck über fire() */
function mlBig(g){
    if(P.T.wurf&&(P.wuN=(P.wuN||0)+1)%3===0){const b=bolt(g,null,26,'arcane',new V3(P.x,P.gy+1.1,P.z),dirAt(0));b.pierce=99;b.chain=0;b.ret=0;b.own=0;mkBlade(b,1.3)}
    if(P.T.beben&&(P.beN=(P.beN||0)+1)%4===0){const rr=6.5*AR();for(const e of nearList(P.x,P.z,rr+2))if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<reach(e,rr)){hit(e,dmgOf(g,45),'#ffd08a',g);if(!e.boss)e.stopT=Math.max(e.stopT||0,.8)}ring(P.x,P.z,rr,0xc8a070,.5,true);debris(new V3(P.x,P.gy+.2,P.z),0x6a5a4a,14,6);addShake(.25);sfx('nova')}
}
/* Eiszacken der Frostnova: ein Kranz in einem Modell */
const ICEG=(()=>{const gs=[];for(let i=0;i<26;i++){const a=i/26*TAU+(i%3)*.06,h=.1+(i*7%5)*.035,q=i%2?.9:.74,c=new T.ConeGeometry(.035+(i%3)*.012,h,4,1);c.translate(0,h*.42,0);shadeG(c,(x,y)=>[.2+y*2.4,.5+y*2.2,.85+y]);c.rotateX(.45);c.rotateY(a);c.translate(Math.sin(a)*q,0,Math.cos(a)*q);gs.push(c)}return joinG(gs)})();
/* Blitze und Strahlen: ein einziges Band je Blitz, zur Kamera gedreht, Kern weiß, Rand farbig */
function zap(pts,col,w=.045,life=.22){const p=[],c=[],I=[],q=new T.Color(col),a=new V3(),s=new V3(),v=new V3();
  const strip=(ps,wo,k)=>{const o0=p.length/3;ps.forEach((b,i)=>{a.copy(ps[Math.min(ps.length-1,i+1)]).sub(ps[Math.max(0,i-1)]);v.copy(cam.position).sub(b);s.crossVectors(a,v).normalize();
      for(const [f,wh,h] of [[-1,0,0],[-.3,0,.38],[0,.75,1],[.3,0,.38],[1,0,0]]){p.push(b.x+s.x*f*wo,b.y+s.y*f*wo,b.z+s.z*f*wo);c.push((q.r+(1-q.r)*wh)*h*k,(q.g+(1-q.g)*wh)*h*k,(q.b+(1-q.b)*wh)*h*k)}
      if(i<ps.length-1)for(let j=0;j<4;j++){const o=o0+i*5+j;I.push(o,o+1,o+5,o+1,o+6,o+5)}})};
  strip(pts,w*3.6,1);
  for(let i=2;i<pts.length-1;i+=3){const b=[pts[i].clone()];for(let j=0;j<3;j++)b.push(b[j].clone().add(new V3(rand(-.45,.45),rand(-.5,.35),rand(-.45,.45))));strip(b,w*1.8,.4)} // kleine Verästelungen
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);
  const m=new T.Mesh(g,ADDV(0xffffff,1));m.frustumCulled=false;addFx(m,life,(o,k)=>{o.material.opacity=k>.6?1:k*1.3*(R()<.25?.5:1)});puff(pts[pts.length-1],col,1.8,life,.8)}
function beam(a,b,col){const pts=[a];for(let j=1;j<4;j++){const q=a.clone().lerp(b,j/4);q.x+=rand(-.12,.12);q.y+=rand(-.12,.12);q.z+=rand(-.12,.12);pts.push(q)}pts.push(b);zap(pts,col,.035)}

/* ================= Skills ================= */
const ARRM=mat(0x9dff8a,1),ORBM=mat(0xd8f4ff,1);
const GA=glow(0xb07bff,1).material,GF=glow(0xff7a2a,1).material,GE=glow(0x7dff7a,1).material,GO=glow(0x7ad8ff,1).material,GW=glow(0xb8f020,1).material;
/* Geschoss-Modelle (Flugrichtung +z): Kern und Schweif in einem Stück */
const comet=(rad,len,hot,col,seg=6)=>{const A_=new T.Color(hot),B_=new T.Color(col),c=new T.OctahedronGeometry(rad,1);c.scale(1,1,1.5);shadeG(c,()=>[A_.r,A_.g,A_.b]);const t=new T.CylinderGeometry(rad*.95,rad*.1,len,seg,3,true);t.rotateX(Math.PI/2);t.translate(0,0,-len/2);
  shadeG(t,(x,y,z)=>{const k=Math.pow(1+z/len,1.8);return [(A_.r*k+B_.r*(1-k))*k,(A_.g*k+B_.g*(1-k))*k,(A_.b*k+B_.b*(1-k))*k]});return joinG([c.index?c.toNonIndexed():c,t])};
const dart=(hot,col,l,w)=>{const A_=new T.Color(hot),B_=new T.Color(col),bx=(x,y,z,o,k,c=A_)=>{const b=new T.BoxGeometry(x,y,z);b.translate(0,0,o);return shadeG(b,()=>[c.r*k,c.g*k,c.b*k])},tip=new T.ConeGeometry(w*1.5,w*5,4);tip.rotateX(Math.PI/2);tip.translate(0,0,l/2+w*2);shadeG(tip,()=>[1,1,1]);
  const f1=bx(w*4.5,w*.4,.16,-l/2+.05,.8,B_),f2=bx(w*.4,w*4.5,.16,-l/2+.05,.8,B_),t=new T.CylinderGeometry(w*1.1,.004,l*1.6,5,2,true);t.rotateX(Math.PI/2);t.translate(0,0,-l*1.2);shadeG(t,(x,y,z)=>{const k=Math.max(0,1+(z+l*.4)/(l*1.6))*.55;return [B_.r*k,B_.g*k,B_.b*k]});return joinG([bx(w,w,l,0,.75),tip,f1,f2,t])};
const BOLTG={arcane:comet(.11,1.3,0xffffff,0xa066ff),ice:comet(.12,1.2,0xffffff,0x6fd0ff,4),fire:comet(.27,1.9,0xfff0c0,0xff5a14,7),arrow:dart(0xe8ffd8,0x7dff6a,.7,.045),xbow:dart(0xffe8c0,0xff8a2a,.85,.055),foe:comet(.17,1.1,0xf0ffe8,0x5aff5a),wurm:comet(.13,1.5,0xffffe0,0xb8f020,5)},
  BVM=ADDV(0xffffff);
/* Geschoss in Flugrichtung drehen; fliegende Klingen liegen flach */
const aimB=b=>{const p=b.m.position;b.m.lookAt(p.x+b.v.x,p.y+b.v.y,p.z+b.v.z);if(b.blade)b.m.rotateY(Math.PI)};
const mkBlade=(b,w)=>{b.blade=1;b.m.children.length=0;b.m.geometry=BLADEG;b.m.material=BLADEM;b.m.scale.set(w,1,w*.8);aimB(b)};
const BLADEM=ADDV(0xdfe8ff);
const gsp=(m,size)=>{const q=new T.Sprite(m);q.scale.setScalar(size);return q};
/* Hilfen für Unikate: Richtung relativ zur Blickrichtung, nächster Gegner, Schadensarten ohne Verstärker */
const dirAt=a=>new V3(-Math.sin(P.yaw+a),0,-Math.cos(P.yaw+a)),UG={fire:{m:DEFG.m,sk:{tags:['fire','area']}},chain:{m:DEFG.m,sk:{tags:['chain']}},melee:{m:DEFG.m,sk:{tags:['melee','area']}}};
/* Nahkampf erreicht jeden Gegner, der so nah steht, wie er überhaupt kommen kann. Große Gegner halten mehr Abstand (kd), sonst gingen Hiebe mit kleinem Radius ins Leere. */
const reach=(e,r)=>Math.max(r+e.r,e.kd+.6);
function closest(r){let b=null,bd=r;for(const e of enemies){if(e.dead||e.nt)continue;const d=Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z);if(d<bd){bd=d;b=e}}return b}
/* Geschoss auf einen Gegner e oder in eine feste Richtung dir. Gibt das Geschoss zurück. */
function bolt(g,e,base,kind,from,dir){const o=from||muzzle(),ar=kind==='arrow'||kind==='xbow',sp=kind==='fire'?24:ar?44:30,v=(dir?dir.clone():chest(e).sub(o)).normalize().multiplyScalar(sp);
  if(ar){const m=new T.Mesh(BOLTG[kind],BVM);m.position.copy(o);m.lookAt(o.clone().add(v));scene.add(m);
    bolts.push({m,v,sp,life:1.2,dmg:dmgOf(g,base),pierce:g.m.pierce+P.pierce+(kind==='xbow'?2:1)+(P.T.scharf?99:0),chain:g.m.chain+(P.T.prall?2:0),ret:P.T.bumerang?1:0,own:1+g.m.pierce+g.m.chain+(kind==='xbow'?2:1),hit:new Set(),k:kind,g,ar:1});return bolts[bolts.length-1]}
  const m=new T.Mesh(BOLTG[g.sk&&g.sk.tags&&g.sk.tags.includes('cold')&&kind==='arcane'?'ice':kind]||BOLTG.arcane,BVM);m.add(kind==='fire'?gsp(GF,2.8):gsp(kind==='wurm'?GW:GA,1.1));m.position.copy(o);m.lookAt(o.clone().add(v));scene.add(m);
  bolts.push({m,v,sp,life:P.T.pilot?1.7:1.3,dmg:dmgOf(g,base),pierce:g.m.pierce+P.pierce+(P.T.scharf?99:0),chain:kind==='fire'?0:g.m.chain+(P.T.prall?2:0),ret:P.T.bumerang&&kind!=='fire'?1:0,own:1+g.m.pierce+g.m.chain,hit:new Set(),k:kind,g});return bolts[bolts.length-1]}
/* Brandflecken: dunkle Flecken im selben Modell wie die Gegnerschatten, kosten also keinen eigenen Zeichenbefehl */
let scars=[];const scorch=(x,z,s,t)=>{scars.push({x,z,s,t,max:t});if(scars.length>24)scars.shift()};
function explodeAt(p,r,dmg,g,fire,second){if(!second)sfx('fire');const big=fire&&P.K.pyro6;if(big){r*=1.35;dmg*=1.35}
  for(const e of nearList(p.x,p.z,r+2.5))if(Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<r+e.r){hit(e,dmg,'#ffb35a',g);if(big&&!e.dead)push(e,1.6,p)}
  const col=fire?0xff6a1a:0x9fe3ff,hot=fire?0xffd08a:0xdff6ff,q=p.clone();q.y=Math.max(q.y,ht(q.x,q.z)+.3);
  const m=new T.Mesh(SPHG,FRES(col));m.position.copy(q);addFx(m,.4,(o,k)=>{o.scale.setScalar(.3+(1-k*k*k)*r);o.material.uniforms.o.value=Math.min(1,k*1.6)},'mat');scorch(q.x,q.z,r*1.5,second?1:2.2);
  puff(q,hot,r*2.4,.3,1);ring(q.x,q.z,r,col,.4,true);
  spark(q,fire?0xffa040:0xbfefff,second?8:24,r*3,{grav:6,life:.45,size:.15});spark(q,hot,second?3:8,r*1.4,{grav:-2,life:.7,size:.22});
  debris(q,fire?0x3a2a22:0x8aa0c8,second?2:6,5);
  if(!second){flash(q,col,3,.3,r*4);addShake(.12)}
  if(fire&&!second&&P.K.pyro)for(let i=0;i<3;i++){const a=i/3*TAU+R(),q=new V3(p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r);later.push({t:.15+i*.12,f:()=>explodeAt(q,r*.55,dmg*.5,g,true,true)})}}
function chainFrom(first,jumps,from,g,base){sfx('zap');const seen=new Set(),pts=[from];let cur=first;
  for(let i=0;i<=jumps&&cur;i++){seen.add(cur);const c=chest(cur),p0=pts[pts.length-1];
    for(let j=1;j<=4;j++){const q=p0.clone().lerp(c,j/5);q.x+=rand(-.4,.4);q.y+=rand(-.4,.4);q.z+=rand(-.4,.4);pts.push(q)}pts.push(c);
    hit(cur,dmgOf(g,base),'#bfe6ff',g);if(P.K.storm4&&!cur.boss)cur.stopT=Math.max(cur.stopT||0,.5);spark(c,0xbfe6ff,5,3,{grav:0,life:.22,size:.1});let nx=null,nd=9;
    for(const e of enemies){if(e.dead||seen.has(e))continue;const d=Math.hypot(e.g.position.x-cur.g.position.x,e.g.position.z-cur.g.position.z);if(d<nd){nd=d;nx=e}}cur=nx}
  zap(pts,0x8fd0ff,.05,.25);flash(pts[pts.length-1],0x9fd8ff,2,.2)}
function ring(x,z,r,col,life,grow){const m=new T.Mesh(RINGG,ADDV(col));m.material.depthTest=false;m.renderOrder=2;m.rotation.x=-Math.PI/2;m.position.set(x,ht(x,z)+.15,z);
  addFx(m,life,(o,k)=>{o.scale.setScalar(grow?1+(1-k)*(r-1):r);o.material.opacity=grow?k:.4+.4*Math.sin(k*30)},'mat')}
/* Zusätzliche Geschosse und Durchschläge aus Talenten treffen schwächer (XTRA), sonst vervielfachen sie sich gegenseitig */
const XTRA=.5,weak=(b,on)=>{if(on)b.dmg*=XTRA;return b};
const SKF={
  arcane(g){const ts=targets(Math.max(1,1+g.m.proj+P.proj),24);if(!ts.length)return false;ts.forEach((e,i)=>{weak(bolt(g,e,12,'arcane'),i>g.m.proj).chain++});sfx('shot');kick=Math.max(kick,.6);
    if(P.U.abramson&&g===RT.auto[0]&&(P.abN=(P.abN||0)+1)%5===0){for(let i=0;i<8;i++)bolt(g,null,12,'arcane',null,dirAt(i/8*TAU+.2));ring(P.x,P.z,2,0xb07bff,.3,true)}},
  arrow(g){const ts=targets(Math.max(1,1+g.m.proj+P.proj),26);if(!ts.length)return false;ts.forEach((e,i)=>{const b=weak(bolt(g,e,14,'arrow'),i>g.m.proj);if(P.U.mandelbrot)b.split=1});sfx('shot');kick=Math.max(kick,.5)},
  xbow(g){const ts=targets(Math.max(1,1+Math.floor((g.m.proj+P.proj)/2)),28);if(!ts.length)return false;ts.forEach((e,i)=>{const b=weak(bolt(g,e,36,'xbow'),i>Math.floor(g.m.proj/2));if(P.U.mccarthy)b.ret=1});sfx('shot');kick=1},
  fireball(g){const ts=targets(Math.max(1,1+Math.floor((g.m.proj+P.proj)/2)),22);if(!ts.length)return false;ts.forEach((e,i)=>weak(bolt(g,e,30,'fire'),i>Math.floor(g.m.proj/2)));sfx('fire');kick=1;
    if(P.U.moore)for(const a of [-.3,.3]){const d=chest(ts[0]).sub(muzzle()).setY(0).normalize(),c=Math.cos(a),s=Math.sin(a);bolt(g,null,10.5,'fire',null,new V3(d.x*c-d.z*s,.02,d.x*s+d.z*c))}},
  chainl(g){const t=targets(1,22)[0];if(!t)return false;chainFrom(t,3+P.chain+g.m.chain,muzzle(),g,26);kick=1},
  slash(g){const f=fwd2(),r=(3.4*g.m.area*AR()+P.X.rng)*(P.T.riese?2:1)*(P.T.pilot?1.5:1),rd=!!P.T.rund;let any=false;
    for(const e of enemies){const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz)||1;if(d<reach(e,r)+(ZI&&zStark()?.5:0)&&(rd||(dx*f.x+dz*f.z)/d>(ZI&&zStark()?-.1:.2))){hit(e,dmgOf(g,30),'#fff',g);spark(chest(e),0xffffff,4,4,{life:.2,size:.1});any=true}}
    if(!any&&!ZI&&!(P.K.blade4&&shotNear()))return false;sfx('slash');
    mlBig(g);
    if(rd)ring(P.x,P.z,r,0xe8eeff,.22,true);
    if(P.U.sutherland&&g===RT.auto[0]){const b=bolt(g,null,15,'arcane',new V3(P.x,P.gy+1.1,P.z),dirAt(0));b.pierce=99;b.chain=0;mkBlade(b,1.1)}
    if(P.U.boole&&g===RT.auto[0]&&(P.boN=(P.boN||0)+1)%3===0){const rr=6.5*AR();for(const e of nearList(P.x,P.z,rr+2))if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<reach(e,rr))hit(e,dmgOf(g,60),'#ffe9a0',g);ring(P.x,P.z,rr,0xffe9a0,.45,true);ring(P.x,P.z,rr*.6,0xffffff,.3,true);addShake(.15);sfx('nova')}
    /* Sichel in Waffenfarbe, abwechselnd von rechts und links, leicht gekippt */
    const big=vmKey.startsWith('zweihand')||ATK.fin,sd=P.slD=-(P.slD||-1),m=hiebU(new T.Mesh(SLASHG,ADDV(big?0xffd9a0:0xcfe0ff,1)),big?0xff7a1a:0x2f6bff);m.position.set(P.x,P.gy+1.05,P.z);m.rotation.order='YXZ';m.scale.set(r*sd,1,r);
    addFx(m,big?.3:.22,(o,k)=>{const q=1-k;o.position.set(P.x,P.gy+1.05,P.z);o.rotation.set(.1,P.yaw+(.75-q*1.35)*sd,.16*sd);o.material.opacity=Math.min(1,k*1.7)},'mat');
    {const y0=P.yaw;for(let i=0;i<7;i++){const a=y0+(i/6-.5)*2;spark(new V3(P.x-Math.sin(a)*r*.92,P.gy+1,P.z-Math.cos(a)*r*.92),big?0xffd08a:0xbfd4ff,1,1.6,{grav:2,life:.25,size:.07})}}if(!any)return 'luft'},
  nova(g){sfx('nova');const r=6*g.m.area*AR();
    for(const e of enemies){const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz);if(d<r+e.r){e.slowT=3.5;hit(e,dmgOf(g,58),'#9fe3ff',g);if(d>.01&&!e.boss){e.g.position.x+=dx/d*2;e.g.position.z+=dz/d*2}}}
    ring(P.x,P.z,r,0x9fe3ff,.5,true);{const m=new T.Mesh(ICEG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9}));m.position.set(P.x,P.gy-.05,P.z);addFx(m,.75,(o,k)=>{const q=Math.min(1,(1-k)*5);o.scale.set(r*(.55+.45*q),r*q*1.6,r*(.55+.45*q));o.material.opacity=Math.min(.9,k*2)},'mat')}const c0=new V3(P.x,P.gy+.3,P.z);for(let i=0;i<36;i++){const a=i/36*TAU,q=new V3(P.x+Math.cos(a)*1.6,P.gy+.3,P.z+Math.sin(a)*1.6);SPK.a.length<SPK.n*pmax()&&SPK.a.push({x:q.x,y:q.y,z:q.z,vx:Math.cos(a)*r*2.4,vy:.5,vz:Math.sin(a)*r*2.4,life:.4,max:0,s:.14,g:0,c:0xbfefff})}puff(c0,0x9fe3ff,r*1.4,.35,.5);flash(c0,0x9fe3ff,2.5,.3);addShake(.06)},
  whirl(g){P.whirlT=3*(g.m.echo?2:1);P.whirlG=g;P.whirlTick=0;sfx('dash')},
  meteor(g){meteorAt(aimPoint(),5*g.m.area*AR(),g,130)},
  drain(g){const ts=targets(Math.max(1,3+g.m.proj+P.proj),22);if(!ts.length)return false;sfx('zap');
    ts.forEach(e=>{e.dots.push({dps:dmgOf(g,85)/4,t:4,heal:.5});if(g.m.luck)e.luck=1;if(g.m.chill)e.slowT=2;beam(muzzle(),chest(e),0xb07bff)})},
  rain(g){rains.push({p:aimPoint(),t:2,acc:0,g});ring(rains[rains.length-1].p.x,rains[rains.length-1].p.z,5*g.m.area*AR(),0x9dff8a,2,false)},
  ice(g){const ts=targets(Math.max(1,1+g.m.proj+P.proj),24);if(!ts.length)return false;ts.forEach((e,i)=>weak(bolt(g,e,13,'arcane'),i>g.m.proj));sfx('shot');kick=Math.max(kick,.5)},
  wave(g){const f=fwd2(),r=7*g.m.area*AR();sfx('nova');for(const e of enemies){const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz)||1;
      if(d<r+e.r&&(dx*f.x+dz*f.z)/d>.45){hit(e,dmgOf(g,64),'#fff',g);if(!e.boss){e.g.position.x+=dx/d*4;e.g.position.z+=dz/d*4}}}
    for(let i=0;i<24;i++){const a=P.yaw+(i/23-.5)*1.9,q=new V3(P.x-Math.sin(a)*r*.7,P.gy+.6,P.z-Math.cos(a)*r*.7);spark(q,0xe8eeff,1,3,{grav:0,life:.3,size:.14})}},
  pause(g){P.hp=Math.min(MX(),P.hp+MX()*.25*stk(g));P.pauseT=3;sfx('heal');spark(new V3(P.x,P.gy+.3,P.z),0x9dff8a,24,1.5,{up:4,grav:0,life:.7,size:.12});toast('Kurze Pause: halber Schaden für 3 s','#9dff8a')},
  tower(g){const f=fwd2(),x=P.x-f.z*2.6-f.x*1.2,z=P.z+f.x*2.6-f.z*1.2,grp=new T.Group();box(.8,2.2,.8,0x4a5a6a,0,1.1,0,grp);box(.55,.35,.55,0x3fe0b0,0,2.4,0,grp,1);grp.position.set(x,ht(x,z),z);scene.add(grp);
    towers.push({g:grp,life:8*durK(),tick:0,gg:g});sfx('pick')},
  /* --- Zauber mit Ort und Dauer liegen in fields, siehe updFields --- */
  ping(g){const r=(4.4*g.m.area*AR()+P.X.rng)*(P.T.riese?1.6:1)*(P.T.pilot?1.5:1);let any=false;for(const e of enemies)if(!e.dead&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<reach(e,r)){any=true;hit(e,dmgOf(g,22),'#ffd27a',g)}
    if(!any)return false;sfx('slash');ring(P.x,P.z,r,0xffd27a,.38,true);ring(P.x,P.z,r*.55,0xfff0c8,.26,true);mlBig(g)},
  wurm(g){const n=Math.max(1,1+g.m.proj+P.proj),al=targets(40,22),ts=[...al.filter(e=>!sick(e)),...al.filter(sick)].slice(0,n);if(!ts.length)return false;ts.forEach((e,i)=>weak(bolt(g,e,10,'wurm'),i>g.m.proj));sfx('shot');kick=Math.max(kick,.5)},
  wolke(g){const p=aimPoint();addField('wolke',p.x,p.z,4.2*g.m.area*AR(),6,g);sfx('nova')},
  falle(g){const p=aimPoint();trapAt(p.x,p.z,g)},
  kreis(g){addField('kreis',P.x,P.z,4*g.m.area*AR(),7,g);sfx('heal')},
  klon(g){for(const f of fields)if(f.k==='klon')f.t=0;addField('klon',P.x,P.z,4*g.m.area*AR(),5,g);sfx('dash')},
  wand(g){const p=aimPoint(),dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz)||1,k=clamp(d,3,12)/d;addField('wand',P.x+dx*k,P.z+dz*k,4.5*g.m.area*AR(),5,g,P.yaw);sfx('fire')},
  sprung(g){if(P.leap)return false;const p=aimPoint(),dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz)||1,k=Math.min(1,11/d),q={x:P.x+dx*k,z:P.z+dz*k};for(let i=0;i<8;i++)pushOut(q,.45);P.dashT=0;
    P.leap={x0:P.x,z0:P.z,x1:q.x,z1:q.z,t:0,d:.3+.022*Math.min(d,11),g};sfx('dash');spark(new V3(P.x,P.gy+.2,P.z),0xffb35a,14,3,{grav:0,life:.35,size:.1})},
  funk(g){const n=12+4*Math.max(0,g.m.proj+P.proj),o=new V3(P.x,P.gy+1,P.z);for(let i=0;i<n;i++){const b=bolt(g,null,58,'arcane',o,dirAt(i/n*TAU));b.ret=1;b.life=.55}ring(P.x,P.z,3,0xc58bff,.35,true);flash(o,0xb07bff,2.5,.25);sfx('nova')},
  /* Nahkampf */
  hieb(g){const f=fwd2(),r=4.4*AR()+P.X.rng;let b=null,bd=9;for(const e of nearList(P.x,P.z,r+3)){if(e.dead||e.nt)continue;const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz)||1,w=(dx*f.x+dz*f.z)/d;if(d<reach(e,r)&&w>.25&&d-w*2-(e.boss?2:0)<bd){bd=d-w*2-(e.boss?2:0);b=e}}if(!b)return false;
    const voll=b.hp>b.max*.5,c=chest(b),q=b.g.position;hit(b,dmgOf(g,voll?230:115),voll?'#ffd23b':'#ffd08a',g);hiebFx(c,voll?0xffd86a:0xffb07a,voll?1.9:1.45);spark(c,0xffe9b0,voll?30:14,7,{life:.4,size:.15});ring(q.x,q.z,voll?3.4:2.2,0xffd08a,.4,true);flash(c,0xffd08a,voll?3.5:2,.25);addShake(voll?.24:.12);if(voll)hstop=.05;sfx('slash');sfx('fire')},
  stapel(g){const f=fwd2(),x=P.x,z=P.z,k=g.m.area*AR();vmAnim('atk',.45);for(let i=0;i<3;i++)later.push({t:.02+i*.24,f:()=>{const s=3+i*3.4,r=(2.4+i*.8)*k,X=x+f.x*s,Z=z+f.z*s,h=ht(X,Z);for(const e of nearList(X,Z,r+3))if(!e.dead&&Math.hypot(e.g.position.x-X,e.g.position.z-Z)<r+e.r){hit(e,dmgOf(g,62),'#ffb07a',g);if(!e.boss)e.stopT=Math.max(e.stopT||0,.7)}
    ring(X,Z,r,0xff9a5a,.5,true);ring(X,Z,r*.55,0xffe0b0,.35,true);for(let j=0;j<7+i*2;j++){const a=j/(7+i*2)*TAU,m=box(.35,1,.35,j%2?0xff9a5a:0x8a5a3a,X+Math.cos(a)*r*.7,h,Z+Math.sin(a)*r*.7,null,j%2);scene.remove(m);m.rotation.set(Math.sin(a)*.4,a,-Math.cos(a)*.4);const H=1.1+i*.5;addFx(m,.5,(o,q)=>{o.scale.y=Math.max(.02,H*Math.sin(Math.min(1,q*1.2)*Math.PI*.6));o.position.y=h+o.scale.y*.4},true)}
    debris(new V3(X,h+.2,Z),0x7a5a40,8+i*3,5);addShake(.14+i*.05);sfx('nova')}})},
  serie(g){if(!closest(7))return false;vmAnim('atk',.8);for(let i=0;i<5;i++)later.push({t:.02+i*.15,f:()=>{const f=fwd2(),r=(4*g.m.area*AR()+P.X.rng),z=i===4;if(P.T.rund)ring(P.x,P.z,r,z?0xffd86a:0xcfe0ff,.2,true);for(const e of nearList(P.x,P.z,r+3)){if(e.dead)continue;const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,d=Math.hypot(dx,dz)||1;if(d<reach(e,r)&&(P.T.rund||(dx*f.x+dz*f.z)/d>.1)){hit(e,dmgOf(g,z?51:17),z?'#ffd23b':'#cfe0ff',g);spark(chest(e),0xffffff,z?10:4,5,{life:.22,size:.1})}}sliceAt(r,z?0xffd86a:0xcfe0ff,(i%2?-1:1)*(z?0:.5),i%2?1:-1);if(z){addShake(.15);ring(P.x,P.z,r,0xffd86a,.3,true)}sfx('slash')}})},
  /* Fernangriffe */
  unicast(g){const e=zielE(1,38)[0],n=Math.max(0,g.m.proj+P.proj),o=muzzle(),v=e?chest(e).sub(o).normalize():fwd();for(let i=0;i<=n;i++){const a=i?Math.ceil(i/2)*.07*(i%2?1:-1):0,u=v.clone().applyAxisAngle(new V3(0,1,0),a),b=weak(bolt(g,null,i?55:112,'arrow',o,u),i>g.m.proj);b.fern=1;b.m.scale.setScalar(i?1.5:2.6);b.v.multiplyScalar(1.4)}{const z=e?chest(e):o.clone().addScaledVector(v,34);zap([o.clone().addScaledVector(v,1.6),z],0xd9ffc8,.035,.3);zap([o.clone().addScaledVector(v,1.6),z],0x7dff7a,.08,.18)}flash(o,0xd9ffc8,3,.18);kick=Math.max(kick,1.1);addShake(.1);sfx('shot')},
  multicast(g){const n=9+2*Math.max(0,g.m.proj+P.proj),t=closest(20),o=new V3(P.x,P.gy+1.2,P.z),y=t?clamp((chest(t).y-o.y)/Math.max(3,Math.hypot(t.g.position.x-P.x,t.g.position.z-P.z)),-.5,.5):0;for(let i=0;i<n;i++){const v=dirAt((i/(n-1)-.5)*1.15);v.y=y;const b=bolt(g,null,38,'arrow',o,v);b.pierce=99;b.own=99;b.m.scale.setScalar(1.35)}flash(o,0xa8e87a,2.4,.2);kick=Math.max(kick,.8);sfx('shot')},
  strom(g){if(!zielE(1,30).length)return false;P.dsT=3;P.dsG=g;P.dsTick=0},
  /* Unterstützung */
  puffer(g){P.abs=Math.max(P.abT>0?P.abs:0,MX()*.3*stk(g));P.abT=8*hdK();sfx('heal');ring(P.x,P.z,2.6,0x8ac8ff,.6,true);spark(new V3(P.x,P.gy+1,P.z),0x8ac8ff,30,4,{life:.5,size:.14})},
  turbo(g){P.tuT=6*hdK();P.tuK=.35*stk(g);sfx('lvl');ring(P.x,P.z,3.4,0xffb0e0,.5,true);flash(new V3(P.x,P.gy+1,P.z),0xffb0e0,2.6,.35);spark(new V3(P.x,P.gy+.2,P.z),0xffb0e0,26,2,{up:6,grav:0,life:.6,size:.13})},
  marke(g){const a=aimEnemy(),p=a?a.g.position:aimPoint(),r=8*g.m.area*AR();let n=0;for(const e of nearList(p.x,p.z,r+3))if(!e.dead&&!e.nt&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<r+e.r){e.mkT=tA+6*hdK();e.mkK=.25*stk(g);n++;spark(chest(e),0xff8a8a,8,3,{life:.4,size:.12})}if(!n)return false;ring(p.x,p.z,r,0xff8a8a,.6,true);sfx('pick')},
  flut(g){const f=fwd2();flutAt(P.x+f.x*1.5,P.z+f.z*1.5,f,g);sfx('nova');addShake(.12)},
  spannung(g){P.spT=4;P.spG=g;P.spTick=0;sfx('zap')},
  speer(g){const ts=zielE(Math.max(1,1+g.m.proj+P.proj),28);if(!ts.length)return false;ts.forEach((e,i)=>later.push({t:.02+i*.12,f:()=>speerAt(e,g,i>g.m.proj?XTRA:1)}));sfx('shot')},
  strahl(g){if(!zielE(1,24).length)return false;P.strT=3*durK();P.strG=g;P.strN=0;P.strE=null;P.strTick=0;sfx('zap')},
  zaehler(g){const e=zielE(1,26).find(e=>!e.cnt);if(!e)return false;countAt(e,g,4.99,0);sfx('pick')},
  brute(g){const ts=targets(Math.max(1,1+g.m.proj+P.proj),24);if(!ts.length)return false;const e=ts[0];P.bfN=P.bfE===e?Math.min(15,(P.bfN||0)+1):0;P.bfE=e;ts.forEach((t,i)=>{const b=weak(bolt(g,t,5.2*(t===e?1+.1*P.bfN:1),'arcane'),i>g.m.proj);b.m.scale.setScalar(.6+.04*P.bfN);b.v.multiplyScalar(1.35)});sfx('shot');kick=Math.max(kick,.25)},
  korb(g){const p=aimPoint();addField('korb',p.x,p.z,7*g.m.area*AR(),2.1,g);sfx('nova')},
  orb(g){const f=fwd2(),m=new T.Mesh(new T.SphereGeometry(.3,10,8),ORBM);m.add(gsp(GO,3.2));m.position.set(P.x+f.x*1.5,P.gy+1.3,P.z+f.z*1.5);scene.add(m);
    orbs.push({m,v:new V3(f.x*4,0,f.z*4),life:4,g,tick:0})}
};
/* ---------- Zauber mit klarer Rolle und Auren ---------- */
/* Ziele für Einzelziel-Zauber: Wer im Fadenkreuz steht, kommt zuerst */
function zielE(n,r){const a=aimEnemy(),L=targets(n+1,r);return (a&&!a.nt?[a,...L.filter(e=>e!==a)]:L).slice(0,n)}
let fluten=[],cnts=[];
/* Klingenbogen für aktive Nahkampf-Angriffe. roll kippt ihn: 0 waagerecht, π/2 von oben nach unten */
function sliceAt(r,col,roll,sd){const m=hiebU(new T.Mesh(SLASHG,ADDV(col,1)),col);m.rotation.order='YXZ';m.material.depthTest=false;m.renderOrder=4;m.scale.set(r*sd,1,r);addFx(m,.26,(o,k)=>{const q=1-k,v=Math.abs(roll)>.9;o.position.set(P.x,P.gy+(v?1.5:1.1),P.z);o.rotation.set(v?(.9-q*1.7):.08,P.yaw+(v?0:(.7-q*1.3)*sd),roll);o.material.opacity=Math.min(1,k*1.8)},'mat')}
/* Wuchtiger Hieb: Bogen vor dem Gegner, dem Blick zugewandt, saust von rechts oben nach links unten */
function hiebFx(c,col,r){for(const [q,w,o] of [[1,col,1],[.82,0xffffff,.8]]){const m=new T.Mesh(SLASHG,ADDV(w,o)),yaw=P.yaw,a=new T.Quaternion(),b=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,yaw,0,'YXZ')),Y=new V3(0,1,0);m.material.depthTest=false;m.renderOrder=4;m.scale.set(r*q,1,r*q*1.25);addFx(m,.3,(x,k)=>{const s=1-k;x.position.set(c.x+Math.sin(yaw)*.8,c.y,c.z+Math.cos(yaw)*.8);x.quaternion.copy(b).multiply(a.setFromAxisAngle(Y,-1.5+s*s*2.2));x.material.opacity=o*Math.min(1,k*1.8)},'mat')}}
/* Schutzwand und Turbo: leuchtender Ring um die Figur, solange die Wirkung hält */
const HULG=new T.CylinderGeometry(1,1,1,8,1,true),hulM=[0x8ac8ff,0xff9ad8].map(c=>{const m=new T.Mesh(shadeG(HULG.clone(),(x,y)=>y>0?.12:1),ADDV(c,.5));m.visible=false;scene.add(m);return m});
function hulTick(){const L=[P.abT>0&&P.abs>0,P.tuT>0];hulM.forEach((m,i)=>{m.visible=!!L[i];if(!L[i])return;const h=i?.35:.75;m.position.set(P.x,P.gy+h/2+.03,P.z);m.scale.set(i?3.9:3.3,h,i?3.9:3.3);m.rotation.y=tA*(i?3:.5);m.material.opacity=(i?P.tuT:P.abT)<1.5?.25+.25*Math.sin(tA*16):.55})}
const markM=[];/* Rahmen um markierte Gegner */
function markTick(){let n=0;for(const e of enemies){if(e.dead||!(e.mkT>tA)||n>=24)continue;let m=markM[n];if(!m){m=markM[n]=new T.Mesh(new T.RingGeometry(.8,1,4),ADD(0xff6a6a,.9));m.material.depthTest=false;m.renderOrder=4;scene.add(m)}n++;m.visible=true;m.position.copy(chest(e));m.lookAt(cam.position);m.rotateZ(tA*1.6);m.scale.setScalar(e.r+.55)}for(;n<markM.length;n++)markM[n].visible=false}
const SPEERG=dart(0xffffff,0xffc83a,4.6,.13),STRG=new T.CylinderGeometry(1,.16,1,8,1,true).rotateX(Math.PI/2),STRL=[0,1,2,3].map(()=>{const m=new T.Group(),a=new T.Mesh(STRG,ADD(0xffffff,.95)),b=new T.Mesh(STRG,ADD(0x5affd8,.45));m.add(a,b);m.a=a;m.b=b;m.visible=false;scene.add(m);return m});
const FLUTC=[0x5ad8ff,0x2f9ad8,0xbff0ff];
/* Lichtspeer: folgt dem Gegner, während er fällt */
function speerAt(e,g,k){if(e.dead||!enemies.includes(e))return;const m=new T.Mesh(SPEERG,BVM),q=()=>e.g.position;m.rotation.x=Math.PI/2;ring(q().x,q().z,2.4,0xffd23b,.3,false);
  addFx(m,.3,(o,k)=>{o.position.set(q().x,q().y+3.2+k*20,q().z)},true);
  later.push({t:.3,f:()=>{if(state!=='play')return;const p=q().clone(),c=chest(e);if(!e.dead)hit(e,dmgOf(g,175)*k,'#ffd23b',g);const s=new T.Mesh(BOX,ADD(0xffc84a,.7));s.material.depthTest=false;s.renderOrder=4;s.position.set(p.x,p.y+9,p.z);addFx(s,.5,(o,k)=>{o.scale.set(1.3*k,18,1.3*k);o.material.opacity=.7*k},'mat');ring(p.x,p.z,3.4,0xffd23b,.45,true);spark(c,0xffe9a0,26,7,{life:.45,size:.15});flash(c,0xffd23b,3.5,.3);addShake(.16);sfx('fire')}})}
/* Paketflut: Reihe aus Datenpaketen, die nach vorn rollt und breiter wird */
function flutAt(x,z,f,g){const m=new T.Group(),n=15;for(let i=0;i<n;i++){const o=box(.8,.8,.8,FLUTC[i%3],0,0,0,m,1);o.userData.i=i/(n-1)*2-1}scene.add(m);fluten.push({x,z,f,g,m,s:0,hit:new Set()})}
/* Countdown über dem Gegner. sum zählt mit, was er erleidet */
function countAt(e,g,t,sum){const c={e,g,t,sum,n:-1,l:null};e.cnt=c;cnts.push(c);return c}
const cntLab=(c,n)=>{if(c.l){c.e.g.remove(c.l);c.l.material.map.dispose();c.l.material.dispose()}c.l=null;c.n=n;if(n===null)return;const l=c.l=label(String(n),'#ffffff',64,'#a01a70e6');l.scale.multiplyScalar(2.6);l.position.y=c.e.h*.62;c.e.g.add(l)};
function zauberFree(){for(const f of fluten)scene.remove(f.m);for(const c of cnts){cntLab(c,null);c.e.cnt=null}fluten=[];cnts=[];uNetz=null;for(const m of uKug)scene.remove(m);uKug=[];STRL.forEach(m=>m.visible=false);satM.visible=false;auraM.visible=false;kuhM.visible=false;for(const m of [...markM,...hulM,...minS,sunM,sunR])m.visible=false;weFree();if(P)P.strT=P.spT=P.dsT=P.tuT=P.abT=0}
function updZauber(dt){markTick();hulTick();for(const k of ['tuT','abT','swgT'])if(P[k]>0)P[k]-=dt;if(P.SG&&P.SG.reg&&P.hp>0)heal(MX()*P.SG.reg*dt);
  if(P.tuT>0&&R()<dt*30)spark(new V3(P.x+rand(-2.4,2.4),P.gy+.1,P.z+rand(-2.4,2.4)),0xff8ad0,1,.3,{up:3,grav:0,life:.4,size:.07});
  if(P.dsT>0){P.dsT-=dt;if((P.dsTick-=dt)<=0){P.dsTick=.1/P.dsG.m.rate;const g=P.dsG,L=zielE(Math.max(1,1+g.m.proj+P.proj),30);L.forEach((e,i)=>{const o=muzzle(),v=chest(e).sub(o).normalize();v.x+=rand(-.02,.02);v.y+=rand(-.02,.02);const b=weak(bolt(g,null,9.2*(i&&i<=g.m.proj?.6:1),'arcane',o,v),i>g.m.proj);b.v.multiplyScalar(1.5);b.m.scale.setScalar(.7)});if(L.length){kick=Math.max(kick,.22);if((P.dsN=(P.dsN||0)+1)%2)sfx('shot')}}}
  for(const f of fluten){const v=13*dt;f.s+=v;const g=f.g,k=g.m.area*AR(),w=(2.6+f.s*.26)*k,x=f.x+f.f.x*f.s,z=f.z+f.f.z*f.s,rx=-f.f.z,rz=f.f.x,ap=Math.min(1,f.s/2,(18-f.s)/2);
    for(const o of f.m.children){const u=o.userData.i,b=(1-u*u)*1.3,X=x+rx*u*w+f.f.x*b,Z=z+rz*u*w+f.f.z*b,h=(1.15+.4*Math.sin(tA*11+u*7))*Math.max(.05,ap);o.position.set(X,ht(X,Z)+h*.9,Z);o.scale.set(w*.115,h*1.7,.8);o.rotation.y=Math.atan2(f.f.x,f.f.z);if(R()<dt*7)spark(o.position,0xbff0ff,1,2,{up:2,life:.4,size:.12})}
    for(const e of nearList(x,z,w+3)){if(e.dead)continue;const dx=e.g.position.x-x,dz=e.g.position.z-z,vo=dx*f.f.x+dz*f.f.z,q=Math.abs(dx*rx+dz*rz);if(vo<-1.2-e.r||vo>1.6+e.r||q>w+e.r)continue;
      if(!f.hit.has(e)){f.hit.add(e);hit(e,dmgOf(g,105),'#5ad8ff',g);spark(chest(e),0xbff0ff,6,4,{life:.3,size:.12})}if(!e.boss&&!e.thief&&!e.wart&&vo>-.5){e.g.position.x+=f.f.x*v*.55;e.g.position.z+=f.f.z*v*.55}}}
  fluten=fluten.filter(f=>f.s<18||(scene.remove(f.m),false));
  if(P.spT>0){P.spT-=dt;if((P.spTick-=dt)<=0){P.spTick=.2/P.spG.m.rate;const g=P.spG,r=10*AR(),L=nearList(P.x,P.z,r).filter(e=>!e.dead&&!e.nt&&!(e.spW>tA)&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<r+e.r);if(L.length){const e=pick(L),c=chest(e),t=c.clone();e.spW=tA+.65;t.x+=rand(-2,2);t.z+=rand(-2,2);t.y+=10;const pts=[t];for(let i=1;i<5;i++){const q=t.clone().lerp(c,i/5);q.x+=rand(-.6,.6);q.z+=rand(-.6,.6);pts.push(q)}pts.push(c);zap(pts,0xbfe6ff,.08,.25);sfx('zap');
      const rr=2.3*g.m.area*AR();ring(e.g.position.x,e.g.position.z,rr,0xbfe6ff,.25,true);flash(c,0xbfe6ff,2.4,.15);for(const o of nearList(e.g.position.x,e.g.position.z,rr+2))if(!o.dead&&Math.hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z)<rr+o.r)hit(o,dmgOf(g,20),'#bfe6ff',g)}}}
  /* Glasfaser: bleibt am selben Gegner, solange er lebt und in Reichweite ist */
  {let n=0;if(P.strT>0){P.strT-=dt;const g=P.strG,al=e=>e&&!e.dead&&!e.nt&&enemies.includes(e)&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<26,a=aimEnemy();if(!al(P.strE)||a&&a!==P.strE&&a.boss){P.strE=zielE(1,24)[0]||null;P.strN=0}
      if(P.strE){const T_=[P.strE,...targets(6,24).filter(e=>e!==P.strE)].slice(0,Math.min(4,Math.max(1,1+g.m.proj+P.proj))),k=Math.min(1,P.strN/12),o=muzzle();T_.forEach((e,i)=>{const m=STRL[n++],c=chest(e),w=(i?.05:.07+.1*k)*(1+.2*Math.sin(tA*40));m.visible=true;m.position.copy(o).lerp(c,.5);m.lookAt(c);m.scale.set(1,1,o.distanceTo(c));m.a.scale.set(w,w,1);m.b.scale.set(w*3.2,w*3.2,1);m.b.material.color.setHex(k>.9?0xffe07a:0x5affd8);if(R()<.7)spark(c,k>.9?0xffe9a0:0x9fffe8,1+k*2,3,{life:.25,size:.1})});
        if((P.strTick-=dt)<=0){P.strTick=.2/g.m.rate;P.strN++;T_.forEach((e,i)=>hit(e,dmgOf(g,10.5)*(i?i>g.m.proj?XTRA*.8:.8:1+1.6*k),k>.9?'#ffe07a':'#8fffe0',g))}}}
    for(;n<4;n++)STRL[n].visible=false}
  for(const c of cnts){c.t-=dt;if(c.e.dead||!enemies.includes(c.e)){cntLab(c,null);c.e.cnt=null;const p=c.e.g.position;let b=null,bd=12;for(const e of enemies){if(e.dead||e.cnt||e.nt)continue;const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z);if(d<bd){bd=d;b=e}}/* Ziel schon besiegt: Der Zähler springt weiter */if(b&&c.t>0){c.e=b;b.cnt=c;c.n=-1}else{c.t=-9;continue}}
    if(c.t<=0){const e=c.e,p=chest(e),s=c.sum;cntLab(c,null);e.cnt=null;c.t=-9;{const w=dmgOf(c.g,110)+Math.min(s*.6,dmgOf(c.g,700));hit(e,w,'#ff8ae0',c.g);for(const o of nearList(e.g.position.x,e.g.position.z,6))if(o!==e&&!o.dead&&Math.hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z)<4+o.r)hit(o,w*.5,'#ff8ae0',c.g)}ring(e.g.position.x,e.g.position.z,4,0xff6ad0,.5,true);spark(p,0xffb0e8,34,8,{life:.5,size:.16});puff(p,0xff6ad0,4,.35);flash(p,0xff6ad0,3.5,.3);addShake(.2);sfx('fire');continue}
    const n=Math.floor(c.t);if(n!==c.n){cntLab(c,n);sfx('pick')}}
  cnts=cnts.filter(c=>c.t>0)}
/* ---------- Auren: Wirkung und Aussehen ---------- */
const satM=new T.Group();box(.34,.34,.5,0xd8dce8,0,0,0,satM);box(.95,.04,.34,0x3a6ad8,.72,0,0,satM);box(.95,.04,.34,0x3a6ad8,-.72,0,0,satM);box(.12,.12,.12,0xffd23b,0,-.2,.16,satM,1);satM.visible=false;scene.add(satM);
const kuhM=new T.Mesh(new T.RingGeometry(.975,1,72),ADD(0x9fe3ff,.55));kuhM.rotation.x=-Math.PI/2;kuhM.renderOrder=2;kuhM.material.depthTest=false;kuhM.visible=false;scene.add(kuhM);
/* Talente: Satellitenschwarm und Kleine Sonne */
const minS=[0,1].map(()=>{const m=satM.clone();m.scale.setScalar(.62);m.visible=false;scene.add(m);return m}),sunM=new T.Mesh(SPHG,ADD(0xffc04a,.9)),sunR=new T.Mesh(new T.RingGeometry(.96,1,72),ADD(0xffb03a,.7));sunM.visible=sunR.visible=false;sunR.rotation.x=-Math.PI/2;sunR.material.depthTest=false;sunR.renderOrder=2;sunM.add(gsp(GF,3.4));scene.add(sunM);scene.add(sunR);
const AUC={takt:0xff8a5a,cache:0xc58bff,backup:0x7dffb0,viren:0x7ab8ff};
function auraTick(dt){const A_=P.AUr||{},gl=A_.aura,sa=A_.satellit,ku=A_.kuehl;P.viT-=dt;if(P.auC)P.hp=Math.max(1,P.hp-MX()*P.auC*dt);if(auP('backup'))heal(MX()*.015*auP('backup')*dt);
  auraM.visible=!!gl;if(gl){const rr=4.5*gl.m.area*AR()*(1+P.X.auA);auraM.position.set(P.x,P.gy+.12,P.z);auraM.scale.setScalar(rr*(1+Math.sin(tA*8)*.03));
    if((P.auraTick-=dt)<=0){P.auraTick=.25/gl.m.rate;for(const e of nearList(P.x,P.z,rr+3))if(!e.dead&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<rr+e.r)hit(e,dmgOf(gl,2.8*auP('aura')),'#ffb35a',gl);
      for(let k=0;k<3;k++){const x=P.x+rand(-rr,rr),z=P.z+rand(-rr,rr);spark(new V3(x,ht(x,z)+.2,z),pick([0xff8a2a,0xffc04a,0xff4a1a]),1,.8,{up:2.5,grav:-1,life:.8,size:.12})}}}
  satM.visible=!!sa;if(sa){const a=P.yaw+Math.sin(tA*.45)*.55,q=1-Math.exp(-dt*5),X=P.x-Math.sin(a)*4.2,Y=P.gy+3.1+Math.sin(tA*1.7)*.15,Z=P.z-Math.cos(a)*4.2,o=satM.position;if(Math.hypot(o.x-X,o.z-Z)>12)o.set(X,Y,Z);else{o.x+=(X-o.x)*q;o.y+=(Y-o.y)*q;o.z+=(Z-o.z)*q}satM.rotation.y=tA*.6;satM.rotation.z=.25;
    if((P.saT=(P.saT||0)-dt)<=0){let b=null,v=-1;for(const e of nearList(P.x,P.z,16*(1+P.X.auA))){if(e.dead||e.nt||e.immT>0||e.sleep)continue;const q=(e.boss?1e12:0)+e.hp;if(q>v){v=q;b=e}}P.saT=b?.9/sa.m.rate:.15;if(b){const c=chest(b),o=satM.position.clone();beam(o,c,0xffd23b);spark(c,0xffe9a0,7,4,{life:.3,size:.12});hit(b,dmgOf(sa,17*auP('satellit')),'#ffd23b',sa);sfx('zap')}}}
  kuhM.visible=!!ku;if(ku){const rr=7*ku.m.area*AR()*(1+P.X.auA);kuhM.position.set(P.x,P.gy+.12,P.z);kuhM.scale.setScalar(rr);if((P.kuT=(P.kuT||0)-dt)<=0){P.kuT=.25;for(const e of nearList(P.x,P.z,rr+3))if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<rr+e.r)e.kuT=tA+.4;for(let i=0;i<2;i++){const a=R()*TAU,q=rr*Math.sqrt(R()),x=P.x+Math.cos(a)*q,z=P.z+Math.sin(a)*q;spark(new V3(x,ht(x,z)+rand(.5,2),z),0xdff6ff,1,.4,{grav:.6,life:1.1,size:.09})}}}
  /* Übrige Auren: farbige Funken steigen an den Füßen auf */
  if((P.auF=(P.auF||0)-dt)<=0){P.auF=.16;for(const k in AUC)if(A_[k]&&R()<.6){const a=R()*TAU,q=rand(.8,1.5);spark(new V3(P.x+Math.cos(a)*q,P.gy+.15,P.z+Math.sin(a)*q),AUC[k],1,.2,{up:1.8,grav:-.4,life:.9,size:.1})}}}
/* ---------- Zauber mit Ort und Dauer: Wolke, Falle, Kreis, Abbild, Feuerwand, Papierkorb ----------
   Ein Feld: k Art, x/z Ort, r Radius, t Restzeit, g Fähigkeit, m Modell, a bewegte Teile. */
const FCOL={wolke:0xb8f020,falle:0x8fd0ff,kreis:0x5affa0,klon:0xa8c8ff,wand:0xff7a2a,korb:0xa060ff},
  RINGT=shadeG(new T.RingGeometry(.965,1,64,1),()=>1),FLAMEG=shadeG(new T.PlaneGeometry(1,1,4,6).translate(0,.5,0),(x,y)=>{const k=Math.pow(1-y,1.05)*(1-Math.pow(Math.abs(x)*2,3)*.5);return [k*1.1,k*k*.62,k*k*k*.25]});
function trapAt(x,z,g){const L=fields.filter(f=>f.k==='falle'&&f.t>0);if(L.length>=(P.T.bauherr?6:3))L[0].t=0;addField('falle',x,z,3.2*g.m.area*AR(),25,g);sfx('pick')}
function addField(k,x,z,r,t,g,yaw=0){if(k!=='korb'){t*=durK()+(SKILLS[k]&&SKILLS[k].t==='u'?P.X.uD:0);r*=groK()}const c=FCOL[k],y=ht(x,z),m=new T.Group(),a={},f={k,x,z,y,r,t,max:t,g,m,a,yaw,tick:.3,grow:0};m.position.set(x,y,z);
  const own=(o,rot)=>{if(rot)o.rotation.x=-Math.PI/2;o.material.depthTest=false;o.renderOrder=2;m.add(o);return o};
  if(k!=='wand'&&k!=='klon'){a.rim=own(new T.Mesh(k==='korb'||k==='falle'?RINGT:RINGG,ADDV(c,.75)),1);a.rim.position.y=.13;a.fill=own(new T.Mesh(new T.CircleGeometry(1,40),ADD(c,k==='falle'?.035:k==='korb'?.05:.13)),1);a.fill.position.y=.1}
  if(k==='wolke'){a.p=[];for(let i=0;i<(gfxHi()?11:6);i++){const s=glow(c,1,.26);s.userData={a:R()*TAU,d:Math.sqrt(R())*.8,h:rand(.4,1.5),s:rand(.6,1)};m.add(s);a.p.push(s)}}
  if(k==='falle'){a.d=new T.Group();box(1.1,.16,1.1,0x3a4252,0,.08,0,a.d);box(.5,.1,.5,0xff4a4a,0,.2,0,a.d,1);for(const [u,v] of [[1,1],[1,-1],[-1,1],[-1,-1]])box(.14,.3,.14,0x8fd0ff,u*.48,.2,v*.48,a.d,1);m.add(a.d)}
  if(k==='kreis'){const q=new T.Group();box(.7,1.05,.7,0x33483f,0,.62,0,q);box(.3,.18,.3,0xb8d8c8,0,1.24,0,q);a.b=[0,1,2].map(i=>box(.74,.2,.74,0x5affa0,0,.32+i*.3,0,q,1));q.position.set(0,0,0);m.add(q)}
  if(k==='klon'){const M=new T.MeshBasicMaterial({color:0x5f8fff,transparent:true,opacity:.85,toneMapped:false}),b=(w,h,d,x,y,z)=>{const o=new T.Mesh(BOX,M);o.scale.set(w,h,d);o.position.set(x,y,z);m.add(o);return o};
    b(.62,.75,.34,0,1.1,0);b(.4,.4,.4,0,1.72,0);b(.22,.72,.26,-.17,.36,0);b(.22,.72,.26,.17,.36,0);a.l=b(.18,.7,.2,-.42,1.1,0);a.r=b(.18,.7,.2,.42,1.1,-.1);b(.07,1.5,.07,.42,1.2,-.35);m.add(glow(0x8fb4ff,4,.7).translateY(1.1));{const o=new T.Mesh(BOX,ADD(0x8fb4ff,.3));o.scale.set(.5,7,.5);o.position.y=3.5;o.material.fog=false;m.add(o)}{const o=own(new T.Mesh(RINGT,ADDV(0x8fb4ff,.9)),1);o.scale.setScalar(1.5);o.position.y=.13}m.rotation.y=yaw||P.yaw;a.M=M}
  if(k==='wand'){a.p=[];const n=Math.max(5,Math.round(r*1.4));for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,X=u*r,wx=x+Math.cos(yaw)*X,wz=z-Math.sin(yaw)*X,w=2*r/n,gy=ht(wx,wz)-y;for(let j=0;j<2;j++){const o=new T.Mesh(FLAMEG,ADDV(0xffffff,.95));o.position.set(Math.cos(yaw)*X,gy,-Math.sin(yaw)*X);o.rotation.y=yaw+(j?.5:-.3);o.userData={w:w*1.5,h:rand(2.8,3.6),a:R()*TAU};m.add(o);a.p.push(o)}
      const s=new T.Group();box(w*.94,.3,.36,i%2?0x8a3a2a:0x74301f,0,.15,0,s);box(w*.94,.24,.32,i%2?0x74301f:0x8a3a2a,w*.2,.42,0,s);s.position.set(Math.cos(yaw)*X,gy,-Math.sin(yaw)*X);s.rotation.y=yaw;m.add(s)}}
  if(k==='korb'){a.s=new T.Mesh(SPHG,new T.MeshBasicMaterial({color:0x07030f}));a.h=new T.Mesh(SPHG,FRES(c));a.w=new T.Mesh(joinG([0,1,2].map(i=>{const q=crescent(-.1,2,.35,14);q.rotateY(i/3*TAU);return q})),ADDV(0xc8a0ff,.8));a.s.position.y=a.h.position.y=2.9;a.w.position.y=.35;m.add(a.s,a.h,a.w)}
  scene.add(m);fields.push(f);if(k==='klon')lure=f;return f}
/* Geteilte Formen und Materialien (box) bleiben erhalten, nur eigene werden freigegeben */
function fieldFree(f){scene.remove(f.m);const sh=new Set(Object.values(MC)),G=new Set([RINGG,RINGT,FLAMEG,BOX,SPHG]);f.m.traverse(o=>{if(o.material&&!sh.has(o.material))o.material.dispose();if(o.isMesh&&!G.has(o.geometry))o.geometry.dispose()})}
/* Wurm: Schaden über 4 Sekunden. Ist der Gegner besiegt, springt er auf weitere Gegner, höchstens 4 Sprünge weit. */
const sick=e=>e.dots.some(d=>d.w);
function infect(e,g,n,dmg){if(e.dead)return;e.dots.push({dps:dmg*(1+g.m.burn)/4,t:4,heal:g.m.leech,w:1});e.wrm={g,n,dmg}}
function wormJump(e){const w=e.wrm;if(!w||w.n>=4||!sick(e))return;const p=e.g.position,c=chest(e);nearList(p.x,p.z,8).filter(o=>!o.dead&&!sick(o)).map(o=>[Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z),o]).filter(a=>a[0]<7).sort((a,b)=>a[0]-b[0]).slice(0,2+w.g.m.chain+P.chain)
  .forEach(([,o])=>{infect(o,w.g,w.n+1,w.dmg);if(w.g.m.luck)o.luck=1;if(w.g.m.chill)o.slowT=Math.max(o.slowT,2);beam(c.clone(),chest(o),0xb8f020);spark(chest(o),0xc6ff4a,5,2,{life:.4,size:.1})})}
function updFields(dt){for(const f of fields){f.t-=dt;const {k,g,a,m,x,z}=f,r=f.r+f.grow*f.r*.25,ap=Math.min(1,(f.max-f.t)*5),k1=Math.min(1,f.t*3),tk=(f.tick-=dt)<=0,near_=(q,fn)=>{for(const e of nearList(x,z,q+2.5))if(!e.dead&&Math.hypot(e.g.position.x-x,e.g.position.z-z)<q+e.r)fn(e)};
    if(a.rim){a.rim.scale.setScalar(r*ap);a.fill.scale.setScalar(r*ap);a.rim.material.opacity=(k==='falle'?.28:.6+.15*Math.sin(tA*5))*k1}
    if(k==='wolke'){for(const s of a.p){const u=s.userData;u.a+=dt*.35;s.position.set(Math.cos(u.a)*u.d*r,u.h+Math.sin(tA*1.4+u.a*3)*.2,Math.sin(u.a)*u.d*r);s.scale.setScalar(r*u.s*ap);s.material.opacity=.26*k1}
      if(R()<.5){const q=R()*TAU,d=Math.sqrt(R())*r;spark(new V3(x+Math.cos(q)*d,f.y+.3,z+Math.sin(q)*d),0xd0ff60,1,.4,{up:1.2,grav:-.6,life:.9,size:.12})}
      if(tk){f.tick=.5;near_(r,e=>hit(e,dmgOf(g,9),'#c6ff4a',g))}}
    else if(k==='kreis'){const on=Math.hypot(P.x-x,P.z-z)<r&&P.hp>0;if(on)heal(MX()*.04*stk(f.g)*dt);a.b.forEach((b,i)=>b.visible=f.t/f.max>i/3);
      if(R()<(on?.7:.25)){const q=R()*TAU,d=Math.sqrt(R())*r;spark(new V3(x+Math.cos(q)*d,f.y+.2,z+Math.sin(q)*d),0x7dffb0,1,.2,{up:2.4,grav:-.5,life:.8,size:.13})}
      if(tk){f.tick=.5;near_(r,e=>hit(e,dmgOf(g,7),'#7dffb0',g))}}
    else if(k==='wand'){const cx=Math.cos(f.yaw),sx=-Math.sin(f.yaw),loc=(px,pz)=>[(px-x)*cx+(pz-z)*sx,-(px-x)*sx+(pz-z)*cx];
      for(const o of a.p){const u=o.userData;o.scale.set(u.w,u.h*ap*k1*(.8+.2*Math.sin(tA*9+u.a)),1)}
      if(R()<.8){const u=rand(-r,r);spark(new V3(x+cx*u,f.y+rand(.4,1.6),z+sx*u),pick([0xff8a2a,0xffc04a]),1,.6,{up:2.4,grav:-1,life:.6,size:.14})}
      for(const b of eproj){const p=b.m.position,[u,v]=loc(p.x,p.z);if(b.life>0&&Math.abs(u)<r+.2&&Math.abs(v)<.7&&p.y<f.y+3.2){b.life=0;spark(p,0xffc04a,8,2.5,{life:.35,size:.12})}}
      if(tk){f.tick=.4;for(const e of nearList(x,z,r+3)){if(e.dead)continue;const [u,v]=loc(e.g.position.x,e.g.position.z);if(Math.abs(u)<r+e.r&&Math.abs(v)<1.1+e.r)hit(e,dmgOf(g,11),'#ffb35a',g)}}}
    else if(k==='falle'){a.d.rotation.y+=dt*.6;if(f.max-f.t>.4&&f.t>0){let e=null;for(const o of nearList(x,z,4))if(!o.dead&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<1+o.r){e=o;break}
        if(e){f.t=0;f.hot=1;const c=new V3(x,f.y+.4,z);near_(r,o=>{if(o.boss)o.slowT=Math.max(o.slowT,2);else o.stopT=Math.max(o.stopT||0,2)});ring(x,z,r,0x8fd0ff,.5,true);spark(c,0xbfe6ff,22,5,{life:.4,size:.12});flash(c,0x8fd0ff,3,.3);chainFrom(e,3+P.chain+g.m.chain,c,g,38)}}}
    else if(k==='klon'){a.M.opacity=(.78+.14*Math.sin(tA*7))*ap;a.r.rotation.x=Math.sin(tA*8)*.7;a.l.rotation.x=-Math.sin(tA*8)*.4;if(R()<.3)spark(new V3(x+rand(-.4,.4),f.y+rand(.2,1.8),z+rand(-.4,.4)),0xbfd4ff,1,.3,{grav:-.6,life:.6,size:.09});
      if(f.t<=0){explodeAt(new V3(x,f.y+1,z),r,dmgOf(g,65),g,false)}}
    else if(k==='korb'){const q=Math.min(1,f.t*4),s=(.75+.12*Math.sin(tA*12))*ap*q;a.s.scale.setScalar(s);a.h.scale.setScalar(s*1.35);a.w.rotation.y-=dt*7;a.w.scale.setScalar(r*(.35+.65*((f.t*1.4)%1))*ap);a.w.material.opacity=.7*(1-((f.t*1.4)%1))+.1;
      for(let i=0;i<2;i++){const an=R()*TAU,d=r*rand(.5,1);SPK.a.length<SPK.n*pmax()&&SPK.a.push({x:x+Math.cos(an)*d,y:f.y+rand(.3,1.8),z:z+Math.sin(an)*d,vx:-Math.cos(an)*d*2,vy:.3,vz:-Math.sin(an)*d*2,life:.5,max:0,s:.12,g:0,c:0xc8a0ff})}
      near_(r,e=>{if(e.boss||e.thief)return;const p=e.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>.6){const v=Math.min(d,(4+d*1.6)*dt);p.x+=dx/d*v;p.z+=dz/d*v}});
      if(f.t<=0){const c=new V3(x,f.y+1,z);ring(x,z,r*.6,0xc8a0ff,.45,true);puff(c,0xc8a0ff,r,.35);spark(c,0xd8b8ff,34,7,{life:.5,size:.16});flash(c,0xa060ff,3.5,.35);addShake(.2);sfx('fire');near_(r*.55,e=>hit(e,dmgOf(g,85),'#d8b8ff',g))}}}
  if(fields.some(f=>f.t<=0)){fields=fields.filter(f=>{if(f.t>0)return true;if(lure===f)lure=null;fieldFree(f);return false})}}
/* Sprungbefehl: im Bogen über Hindernisse hinweg, unterwegs unverwundbar */
function leapTick(dt){const L=P.leap;L.t+=dt;const k=Math.min(1,L.t/L.d);P.x=L.x0+(L.x1-L.x0)*k;P.z=L.z0+(L.z1-L.z0)*k;P.y=L.kom?L.y0*(1-k*k)+Math.sin(k*Math.PI)*.8:Math.sin(k*Math.PI)*2.6;P.vy=0;P.inv=Math.max(P.inv,.25);if(k<1)return;
  P.leap=null;P.y=0;if(L.kom)return kometEnd();const g=L.g,r=3.8*g.m.area*AR(),q=new V3(P.x,ht(P.x,P.z)+.2,P.z);for(const e of nearList(P.x,P.z,r+2.5))if(!e.dead&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<reach(e,r)){hit(e,dmgOf(g,65),'#ffb35a',g);if(!e.boss)e.stopT=Math.max(e.stopT||0,.8)}
  ring(P.x,P.z,r,0xffb35a,.45,true);debris(q,0x6a5a4a,16,7);spark(q,0xffd08a,20,6,{grav:6,life:.4,size:.14});flash(q,0xffb35a,2.5,.25);addShake(.25);sfx('fire')}
const VMD={schwert:.24,zweihand:.5,stab:.3,zauberstab:.22,bogen:.3,armbrust:.35};
function fire(rt,isAct){const ml=rt.sk.tags.includes('melee')&&!rt.sk.noEcho;if(ml&&P.K.blade5&&P.Q.aus>0)P.Q.ausM=1;const r=SKF[rt.id](rt);if(P.Q.ausM){P.Q.ausM=0;if(r!==false&&r!=='luft')P.Q.aus=0}if(r===false)return false;if(ml&&P.K.blade4)ascParry(rt);if(isAct&&rt.sk.tags.includes('melee'))mlBig(rt);
  const mm=rt.m,noch=()=>{const a=rt.m;rt.m=mm;SKF[rt.id](rt);rt.m=a};
  if(isAct)vmAnim('cast',.35);else if(rt===RT.auto[0]){const wt=vmKey.split('|')[0];vmAnim('atk',VMD[wt]||.25)}
  if(!isAct){const T=P.T,pj=rt.sk.tags.includes('proj');rt.n=(rt.n||0)+1;talShot(rt);if(P.X.sf5&&pj&&rt===RT.auto[0]&&rt.n%5===0)for(let i=0;i<P.X.sf5;i++)later.push({t:.1+i*.09,f:noch});if(T.doppel&&rt.sk.tags.includes('melee')||T.dreimal&&rt.n%3===0)later.push({t:.16,f:noch});
    if(T.rundum&&pj&&rt.n%5===0){const k={arrow:'arrow',xbow:'xbow',fireball:'fire'}[rt.id]||'arcane';for(let i=0;i<10;i++)bolt(rt,null,k==='fire'?20:14,k,null,dirAt(i/10*TAU+.3));sfx('fire')}}
  if((rt.m.echo||isAct&&P.T.echo)&&!rt.sk.noEcho||!isAct&&P.U.lovelace&&R()<.25*P.U.lovelace)later.push({t:isAct?.35:.25,f:noch});return true}
function castAct(i){const rt=RT.act[i];if(!rt||state!=='play'||rt.t>0)return;if(P.T.pilot&&!rt.sk.aura){toast('Mit „Dauerfeuer“ kannst du keine aktiven Fähigkeiten benutzen.','#ffb35a');return}
  if(rt.sk.aura){toast(rt.sk.n+' ist eine Aura und wirkt von selbst.',rt.sk.col);return}
  if(P.U.thompson&&!rt.one){toast('Dein Einzweck-Amulett erlaubt nur '+RT.act.find(r=>r&&r.one).sk.n+'.','#ffb35a');return}
  let R1=rt;if(P.U.chomsky&&(P.Q.u_cN=(P.Q.u_cN||0)+1)%3===0){R1={...rt,m:{...rt.m,area:rt.m.area*1.5,dmg:rt.m.dmg*2}};ring(P.x,P.z,3.4,0xc58bff,.5,true);uSag('Riesig!','#d8b0ff')}
  if(!fire(R1,true)){if(R1!==rt)P.Q.u_cN--}else{rt.cdMax=rt.sk.cd*CDR()/rt.m.rate*(P.T.echo?1.3:1)*(P.T.blut?.5:1)*(rt.one?.5:1);rt.t=rt.cdMax;onCast(rt);if(R()<.3*(P.U.wilkes||0)+P.X.frisch){rt.t=.3;uSag('Gleich noch mal!','#7ad8ff')}}}
/* ---------- Selbst angreifen ----------
   Nichts feuert allein: Angriffe laufen nur, solange die Angriffstaste gehalten wird. Jede Waffe fühlt sich anders an.
   k: Folge beim Halten, je [Pause, Schaden, Größe]. l: Aufladen beim Halten, Loslassen löst aus; r = Pause danach (beides mal Grundtempo),
   lo/hi = Schaden angetippt/voll, a = Größe und p = Durchschläge bei voller Ladung, rund = trifft dann rundherum. */
const ATK={lad:0,tip:0,st:0,stT:0,fin:0,los:0,z:''};let ZI=0;
const WAF={schwert:{k:[[.62,.8,1],[.62,.8,1],[.9,1.5,1.25]]},zauberstab:{k:[[.85,1.2,1]]},armbrust:{k:[[1,1.4,1]]},
  bogen:{l:1.3,r:.4,lo:.4,hi:2.2,a:1,p:1},stab:{l:.75,r:.3,lo:.4,hi:1.5,a:1.35,p:0},zweihand:{l:.7,r:.6,lo:.8,hi:1.8,a:1.2,p:0,rund:1}};
const waf=()=>RT.auto[0]&&C.auto[0]&&C.auto[0].wpn&&C.gear.weapon?WAF[C.gear.weapon.wt]:null;
const cd0=rt=>rt.sk.cd/(rt.m.rate*AS())*(P.T.scharf&&rt.sk.tags.includes('proj')?2:1);
/* Ladung der Waffe von 0 bis 1 */
const ladK=()=>{const w=waf();return w&&w.l?Math.min(1,ATK.lad/(cd0(RT.auto[0])*w.l)):0};
/* Zielhilfe: Wer ungefähr in Blickrichtung steht, wird getroffen, sonst fliegt der Schuss geradeaus. Weitere Geschosse suchen sich Gegner daneben.
   „stark“ (Standard) hat einen breiten Fangbereich, dreht beim Angreifen den Blick mit und lässt Schüsse nachlenken. „leicht“ verzeiht nur knappes Danebenzielen. */
const zStark=()=>M.ziel!=='leicht',zBreit=()=>!zStark()?.17:TOU.on||PAD.on||klein()?.85:.6;let ZL=[];
const winkel=(e,a0)=>{const x=e.g.position.x-P.x,z=e.g.position.z-P.z,d=Math.hypot(x,z);let w=Math.atan2(x,z)-a0;w=Math.atan2(Math.sin(w),Math.cos(w));return [Math.max(0,Math.abs(w)-Math.atan2(e.r+.2,d)),d,w]};
function zielListe(range){const f=fwd(),a0=Math.atan2(f.x,f.z),L=[];for(const e of enemies){if(e.dead||e.nt)continue;const [w,d]=winkel(e,a0);if(d<=range&&w<1.1)/* Das bisherige Ziel behält einen kleinen Vorsprung, damit es nicht hin und her springt */L.push([w*3+d/14-(e===ATK.e?.35:0)-(e.boss?.3:0),w,e])}return L.sort((a,b)=>a[0]-b[0])}
function zielen(n,range){const L=zielListe(range),lim=zBreit(),i=L.findIndex(q=>q[1]<lim),o=i<0?[]:[L.splice(i,1)[0][2]],f=fwd(),c=cam.position,luft=w=>{const x=f.x*Math.cos(w)-f.z*Math.sin(w),z=f.x*Math.sin(w)+f.z*Math.cos(w);return {luft:1,g:{position:new V3(c.x+x*22,c.y+f.y*22,c.z+z*22)},h:0,r:0}};
  if(!o.length)o.push(luft(0));for(let j=1;j<n;j++)o.push(L.length&&!o[0].luft?L.shift()[2]:luft((j%2?1:-1)*.11*Math.ceil(j/2)));return ZL=o}
/* Ziel dieses Bildes merken, markieren und beim Angreifen den Blick sanft hindrehen (nicht gegen die eigene Maus) */
const zielM=new T.Mesh(new T.RingGeometry(.8,1,40),ADD(0xffd23b,.85));zielM.rotation.x=-Math.PI/2;zielM.visible=false;zielM.renderOrder=2;zielM.material.depthTest=false;scene.add(zielM);
/* Dazu ein goldener Pfeil über dem Kopf, den man auch von vorn gut sieht */
const zielP=new T.Mesh(new T.ConeGeometry(.24,.42,4),new T.MeshBasicMaterial({color:0xffb400,fog:false,toneMapped:false}));zielP.rotation.x=Math.PI;zielP.visible=false;scene.add(zielP);
function zielTick(dt){const L=zielListe(P.T.pilot?36:24),q=L.find(x=>x[1]<zBreit()),e=ATK.e=q?q[2]:null;zielM.visible=zielP.visible=!!e&&zStark();if(!e)return;
  const p=e.g.position,k=P.anT>0;zielP.position.set(p.x,p.y+e.h+(e.hop||0)+.75+Math.sin(tA*5)*.07,p.z);zielP.rotation.y=tA*2;zielP.scale.setScalar(e.boss?2:1);zielM.position.set(p.x,p.y+.13,p.z);zielM.scale.setScalar((e.r+.45)*(k?1+.06*Math.sin(tA*14):1));zielM.material.opacity=k?.9:.45;
  if(!k||!zStark()||e.sleep&&winkel(e,0)[1]>18||tA-(ATK.maus||-9)<.1||PAD.lx||PAD.ly)return;const f=fwd(),[,d,w]=winkel(e,Math.atan2(f.x,f.z)),z=(v,m)=>Math.abs(v)<.02?0:clamp(v*5,-m,m)*dt;P.yaw+=z(w,2.6);P.pitch=clamp(P.pitch+z(Math.atan2(p.y+e.h*.55+(e.hop||0)*.5-cam.position.y,Math.max(1.5,d))-P.pitch,1.2),-1.45,1.45)}
function schlag(rt,f,a,p,rund){const m=rt.m,T0=P.T.rund;let n=bolts.length,ok;rt.m={...m,dmg:m.dmg*f,area:m.area*a,pierce:m.pierce+p};ZI=1;ZL=[];if(rund)P.T.rund=1;
  try{ok=fire(rt,false)}finally{rt.m=m;ZI=0;if(rund&&!T0)delete P.T.rund}
  for(let i=0;n<bolts.length;n++,i++){const b=bolts[n];b.fl=a;if(ZL[i]&&!ZL[i].luft&&zStark())b.zi=ZL[i];b.life=Math.min(b.life,32/b.sp);if(a>1||p)b.m.scale.setScalar(a>1?a*1.25:1.4)}return ok}
function atkTick(dt){/* nur für Tests */if(ATK.fn)return ATK.fn(dt);P.anT=Math.max(0,(P.anT||0)-dt);zielTick(dt);ATK.tip-=dt;if((ATK.stT-=dt)<=0)ATK.st=0;
  /* Handy: Der rechte Daumen schaut auch um. Ist kein Gegner da, bleibt die Waffe still. */const rt=RT.auto[0]&&!RT.auto[0].sk.aura?RT.auto[0]:null,w=rt&&waf(),ruhig=TOU.on&&!PAD.on&&!closest(24),h=!ruhig&&held('atk');if(ruhig)ATK.tip=0;
  if(h||ATK.tip>0)P.anT=.5;
  if(rt){const vor=rt.t;rt.t-=dt;if(vor>0&&rt.t<=0&&C.gear.weapon&&C.gear.weapon.wt==='armbrust')sfx('laden')}
  if(rt&&rt.t<=0){
    if(w&&w.l){const T=cd0(rt)*w.l,vor=ATK.lad;
      if(h){ATK.tip=0;ATK.lad+=dt;if(vor<T&&ATK.lad>=T){sfx('voll');ring(P.x,P.z,1.2,0xffd98a,.2,true)}}
      else if(vor>0||ATK.tip>0){const k=Math.min(1,vor/T),v=k>=1,gut=v&&vor<T+.28;schlag(rt,(v?w.hi:w.lo+(w.hi*.72-w.lo)*k)*(gut?1.25:1),v?w.a:1,v?w.p:0,v&&w.rund);
        if(v){C.seen.los=(C.seen.los||0)+1;kick=1;addShake(.05)}if(gut){sfx('genau');spark(muzzle(),0xffe9a0,12,3,{grav:0,life:.3,size:.1});ATK.gut=tA+.35}rt.t=cd0(rt)*w.r;ATK.lad=ATK.tip=0;angr()}}
    else if(h||ATK.tip>0){const K=w?w.k:[[1,1,1]],i=ATK.st%K.length,q=K[i];ATK.fin=K.length>1&&i===K.length-1;schlag(rt,q[1],q[2],0,0);if(ATK.fin)addShake(.06);ATK.fin=0;rt.t=cd0(rt)*q[0];ATK.st++;ATK.stT=rt.t+.6;ATK.tip=0;angr()}}
  /* Weitere Angriffe feuern mit, solange man selbst angreift */
  RT.auto.forEach((r,i)=>{if(!i||!r||r.sk.aura)return;if((r.t-=dt)<=0&&P.anT>0&&fire(r,false))r.t=cd0(r)})}
const angr=()=>{if((C.seen.atk||0)<99)C.seen.atk=(C.seen.atk||0)+1};
/* Rund ums Fadenkreuz: Ladung oder Nachladen, Ziel in Gold und am Anfang ein kurzer Hinweis */
function atkAnz(){const rt=RT.auto[0],w=waf(),arm=w&&C.gear.weapon.wt==='armbrust',k=!w?0:w.l?ladK():arm&&rt.t>0?1-rt.t/cd0(rt):0,v=w&&w.l&&k>=1,l=$('lad'),s=Math.round(k*50);
  if(l.dataset.s!==s+(v?'v':'')){l.dataset.s=s+(v?'v':'');l.hidden=!s;l.style.setProperty('--k',k);l.classList.toggle('voll',!!v);l.classList.toggle('nach',!!arm)}l.classList.toggle('gut',ATK.gut>tA);
  const t=ATK.e?1:0;if(ATK.zi!==t){ATK.zi=t;$('cross').classList.toggle('z',!!t)}
  const T=TOU.on&&!PAD.on,n=kn('atk')==='Linksklick'?'Linke Maustaste':T?'Rechter Daumen':kn('atk'),z=!rt||!w||shd?'':v&&(C.seen.los||0)<4?'Jetzt loslassen!':(C.seen.atk||0)<4&&!(P.anT>0)&&closest(14)?n+(w.l?' halten, dann loslassen':' gedrückt halten: angreifen'):'';
  if(ATK.z!==z){ATK.z=z;const h=$('atkh');h.textContent=z;h.hidden=!z}}
function dash(){if(P.K.grav8&&P.y>.25&&!P.leap&&!(P.Q.komT>0))return komet();if(P.T.fels){toast('Ein Fels weicht nicht aus.','#ffb35a');return}if(DASH.t>0&&!(P.T.dash2&&DASH.x))return;vmBlock=.45;DASH.x=DASH.t>0?0:1;DASH.t=DASH.m=3*CDR()*(P.U.dijkstra?.6:1)*(P.T.leicht?.5:1)*Math.pow(1-.12,P.X.dA/.12);const f=laufF(),r=laufR();let mx=-Math.sin(P.yaw),mz=-Math.cos(P.yaw);
  if(f||r){mx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r;mz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r}
  const l=Math.hypot(mx,mz);P.dx=mx/l*42;P.dz=mz/l*42;P.dashT=.17;P.inv=.35;onDash();{const r=RT.auto[0];if(r&&r.t>0&&C.gear.weapon&&C.gear.weapon.wt==='armbrust')r.t*=.4}sfx('dash');spark(new V3(P.x,P.gy+.25,P.z),0xc58bff,16,3,{grav:0,life:.35,size:.1});
  if(P.K.blade3){for(const e of enemies)if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<3.5+e.r)hit(e,dmgOf({m:DEFG.m,sk:{tags:['melee','area']}},40),'#fff',null);ring(P.x,P.z,3.5,0xe8e8ff,.3,true)}}
function flask(){if(P.flask>0&&P.hp<MX())C.seen.flk=(C.seen.flk||0)+1;if(P.T.vampir){toast('Mit „Energiezapfer“ wirken Heiltränke nicht.','#ffb35a');return}if(FL.t>0||P.flask<=0||P.hp>=MX())return;FL.t=1;P.flask--;if(P.X.trank)P.Q.teeT=6;P.hp=Math.min(MX(),P.hp+MX()*(P.K.reaper3?.65:.45)*P.healK);if(P.U.liskov)SKF.klon({m:DEFG.m,sk:SKILLS.klon});sfx('heal');spark(new V3(P.x,P.gy+.3,P.z),0x9dff8a,24,1.5,{up:4,grav:0,life:.7,size:.12})}
/* ---------- Aufstiegswege im Kampf ---------- */
const ascG=(...t)=>({m:DEFG.m,sk:{tags:t}});
/* Kleine und große Talente zu den neuen Zaubern */
const low=()=>P.hp<MX()*.5,durK=()=>(1+P.X.dauer+P.G.dur/100)*(P.T.bauherr?2:1),groK=()=>P.T.bauherr?1.25:1,hdK=()=>durK()+P.X.uD;
/* Nach jedem Treffer mit Schaden d: ml Nahkampf, pj Geschoss */
function talHit(e,d,g,ml,pj){const X=P.X,Q=P.Q;if(Q.tb)return;if(ml&&X.warm){Q.waN=Math.min(10,(Q.waN||0)+1);Q.waT=3}if(X.visier&&(Q.viN=(Q.viN||0)+1)>=10&&!e.dead){Q.viN=0;if(!(e.mkT>tA&&e.mkK>X.visier)){e.mkT=tA+3*(1+X.dauer);e.mkK=X.visier}}
  if(!e.dead){if(ml&&X.nach)e.dots.push({dps:d*X.nach/3,t:3});if(pj&&X.virus)e.dots.push({dps:d*X.virus/3,t:3,w:0});
    if(pj&&P.T.schleuder&&!sick(e))infect(e,{m:g&&g.m||DEFG.m},0,d*.7);
    if(ml&&R()<X.wucht||pj&&R()<X.nagel){if(e.boss)e.slowT=Math.max(e.slowT,1.5);else e.stopT=Math.max(e.stopT||0,1);spark(chest(e),0xffe27a,6,2,{life:.35,size:.12})}}
  if(P.U.cohen&&!e.dead&&(P.coN=(P.coN||0)+1)>=5&&!sick(e)){P.coN=0;infect(e,{m:DEFG.m},0,dmgOf({m:DEFG.m,sk:{tags:['dot']}},40))}
  if(ml&&X.durch&&d>1){Q.tb=1;const p=e.g.position;inR(3,o=>{if(o!==e)damage(o,d*X.durch,'#ffe9c0')},p.x,p.z);Q.tb=0}}
function talKill(e){const X=P.X,p=chest(e);if(X.herz&&R()<X.herz)drop('herz',p.x,p.z,1);if(X.domino&&R()<X.domino)later.push({t:.12,f:()=>{let b=null,bd=5;for(const o of nearList(p.x,p.z,6)){if(o.dead)continue;const q=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(q<bd){bd=q;b=o}}if(b){puff(chest(b),0xffe9c0,1.6,.3);hit(b,dmgOf(TB.all,45),'#ffe9c0',null);if(!b.boss)b.stopT=Math.max(b.stopT||0,1)}}})}
function talCast(rt){const X=P.X,Q=P.Q;if(P.U.euklid){if(Q.u_eL!==rt.id)Q.u_eN=Q.u_eT>0?Math.min(4,(Q.u_eN||0)+1):1;Q.u_eL=rt.id;Q.u_eT=8}if(X.kalt){inR(8,e=>{e.slowT=Math.max(e.slowT,X.kalt)});ring(P.x,P.z,8,0x9fe3ff,.4,true)}
  if(P.U.muuss)later.push({t:.1,f:()=>SKF.ping({m:DEFG.m,sk:SKILLS.ping})});
  if(P.T.bunt){Q.bu=(Q.bu||[]).filter(b=>b[1]>tA&&b[0]!==rt.id);Q.bu.push([rt.id,tA+8]);if(Q.bu.length>=3){Q.bu=[];Q.buT=8;toast('Bunte Mischung: 80 % mehr Schaden','#f2c14e');ring(P.x,P.z,3,0xf2c14e,.6,true)}}}
function talShot(rt){if(P.X.streu&&R()<P.X.streu){const a=rand(-.1,.1);for(const o of [-.25,0,.25])bolt(TB.proj,null,14,'arcane',null,dirAt(a+o))}}
/* Dampfwalze: alles auf dem Weg beim Ausweichen und Springen */
function talRoll(){const Q=P.Q;if(!(P.dashT>0||P.leap)){Q.wz=null;return}Q.wz=Q.wz||new Set();inR(4,e=>{if(Q.wz.has(e)||Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)>reach(e,1.6))return;Q.wz.add(e);hit(e,dmgOf(UG.melee,70),'#ffd08a',null);if(!e.boss)e.stopT=Math.max(e.stopT||0,1);puff(chest(e),0xffd08a,1.4,.25)})}
function talTick2(dt){const X=P.X,Q=P.Q;auTal(dt);if(Q.waT>0&&(Q.waT-=dt)<=0)Q.waN=0;if(Q.flT>0)Q.flT-=dt;if(X.ruhH&&P.hp<MX()&&tA-(Q.hrT||0)>4)heal(MX()*X.ruhH*dt);for(const k of ['buT','teeT','zuT','stoT'])if(Q[k]>0)Q[k]-=dt;if(P.T.walze)talRoll();
  if(X.rV&&low())heal(MX()*X.rV*dt);if(X.rM&&low())cool(dt*X.rM);
  if(X.zaehb)inR(X.zaehb,e=>{e.slowT=Math.max(e.slowT,.3)});
  if(X.legt&&(Q.leg=(Q.leg??3)-dt)<=0){if(closest(18)){Q.leg=12/X.legt;const f=fwd2();trapAt(P.x+f.x*3,P.z+f.z*3,{m:DEFG.m,sk:SKILLS.falle})}else Q.leg=.5}
  if(P.T.zuflucht&&low()&&!(Q.zuT>0)){Q.zuT=15;SKF.kreis({m:DEFG.m,sk:SKILLS.kreis});toast('Zuflucht: Bleib im grünen Kreis','#7dffb0')}}
const ascDM=()=>(P.Q.u_kT>0?2:1)*(P.U.chen?1+.06*(P.Q.u_ch||0):1)*(P.Q.buT>0?1.8:1)*(P.Q.vorT>0?1.5:1)*(P.X.rN&&low()?1+P.X.rN:1)*(P.K.reaper4&&zone&&zone.wis?1+.1*Math.min(5,zone.wis):1)*(P.K.iron6&&P.Q.um?1+.06*Math.min(10,P.Q.um):1)*(P.Q.dbl>0?2:1)*(P.Q.rad===1?2:1)*(P.Q.halt>0?2:1);
const inR=(r,fn,x=P.x,z=P.z)=>{for(const e of nearList(x,z,r+2.5))if(!e.dead&&Math.hypot(e.g.position.x-x,e.g.position.z-z)<r+e.r)fn(e)};
/* Vor jedem Treffer: Schaden anpassen und Zähler führen */
function ascHit(e,a,g){const K=P.K,Q=P.Q,tg=g&&g.sk?g.sk.tags:[];
  if(K.frost2&&e.slowT>0)a*=1.35;if(Q.fla>0&&tg.includes('fire'))a*=2;
  if(tg.includes('melee')){if(Q.ausM)a*=3;if(K.blade8){a*=1+.04*(Q.mei||0);Q.mei=Math.min(20,(Q.mei||0)+1);Q.meiT=4}}
  if(K.frost4&&!(e.frzT>tA)&&R()<.15){e.frzT=tA+3;if(e.boss)e.slowT=Math.max(e.slowT,2.5);else e.stopT=Math.max(e.stopT||0,1);spark(chest(e),0x9fe3ff,8,2,{life:.5,size:.13})}
  if(K.frost8&&e.slowT>0&&!Q.nul&&(e.frN=(e.frN||0)+1)>=5&&!(Q.nulT>tA)){e.frN=0;Q.nul=1;Q.nulT=tA+2;const c=chest(e);explodeAt(c,3.2,dmgOf(TB.cold,55),null,false,true);debris(c,0xbfefff,10,6,1.2);sfx('nova');Q.nul=0}
  return weDmg(e,a,tg)}
function ascKill(e){const K=P.K,Q=P.Q,p=chest(e);weKill(e);if(Q.flaW>0)Q.flaW-=1;if(Q.genW>0)Q.genW-=1;
  if(K.frost5&&e.slowT>0)later.push({t:.03,f:()=>{for(let i=0;i<6;i++){const b=bolt(ascG('proj','bolt','cold'),null,16,'arcane',p.clone(),dirAt(i/6*TAU+.3));b.life=.45;b.pierce=1;b.chain=0;b.ret=0}}})}
function ascDash(){const K=P.K,Q=P.Q;uDash();if(K.zeit2)Q.vsp=3;if(K.ziel4)later.push({t:.1,f:()=>{for(let i=0;i<9;i++){const b=bolt(ascG('proj','bolt'),null,18,'arcane',null,dirAt((i-4)*.12));b.pierce+=1}sfx('shot')}});if(P.U.stoll&&!(Q.stoT>0)){Q.stoT=8;SKF.klon({m:DEFG.m,sk:SKILLS.klon})}if(K.pyro4)Q.spur=1.1;if(K.blade5)Q.aus=4;
  if(K.storm6){const c=new V3(P.x,P.gy+.2,P.z);zap([c.clone().setY(P.gy+14),c.clone().add(new V3(rand(-.8,.8),9,rand(-.8,.8))),c.clone().add(new V3(rand(-.8,.8),4,rand(-.8,.8))),c],0xffe27a,.09,.35);flash(c,0xffe27a,3,.3);ring(P.x,P.z,4.2,0xffe27a,.4,true);sfx('zap');
    inR(4.2,e=>{hit(e,dmgOf(UG.chain,75),'#ffe27a',null);if(!e.boss)e.stopT=Math.max(e.stopT||0,1)})}}
/* Vergeltung: erlittenen Schaden sammeln */
function ascPay(d){const Q=P.Q;Q.pay=(Q.pay||0)+d;if(Q.pay<MX()*.3)return;Q.pay=0;ring(P.x,P.z,7,0x9dff8a,.5,true);ring(P.x,P.z,4,0xffffff,.35,true);addShake(.3);sfx('nova');inR(7,e=>{hit(e,dmgOf(TB.all,120),'#9dff8a',null);if(!e.dead)push(e,4)})}
/* Schildwall: drei kreisende Schilde */
const shieldM=[0,1,2].map(()=>{const q=new T.Group();box(.62,.78,.1,0x5a7a9a,0,0,0,q);box(.4,.52,.14,0x9dff8a,0,0,0,q,1);q.visible=false;scene.add(q);return q});
function ascBlock(){const Q=P.Q;if(!P.K.iron8)return false;Q.sh=Q.sh||[0,0,0];const i=Q.sh.findIndex(t=>t<=0);if(i<0)return false;Q.sh[i]=10;P.inv=.4;sfx('pick');const p=shieldM[i].position.clone();spark(p,0x9dff8a,22,4,{life:.4,size:.14});debris(p,0x7a9aba,6,4);return true}
/* Parade: Geschosse in Reichweite fliegen zurück */
const shotNear=()=>eproj.some(b=>b.life>0&&Math.hypot(b.m.position.x-P.x,b.m.position.z-P.z)<4.5);
function ascParry(rt){const r=5;let n=0;for(const b of eproj){const p=b.m.position;if(b.life>0&&Math.hypot(p.x-P.x,p.z-P.z)<r){b.life=0;n++;const v=b.v.clone().negate(),q=bolt(rt,null,34,'arcane',p.clone(),v);q.life=1.2;spark(p,0xffffff,10,3,{life:.3,size:.12})}}if(n)sfx('slash')}
/* Nach jeder richtigen Antwort */
function ascRight(){if(!P)return;if(zone)zone.lrn=(zone.lrn||0)+1;if(P.K.reaper4&&zone){zone.wis=Math.min(5,(zone.wis||0)+1);toast('Wissen ist Macht: +'+10*zone.wis+' % Schaden in diesem Gebiet','#c58bff')}
  if(P.K.reaper5){P.hp=MX();P.flask=P.flaskMax;P.ladT=Math.max(P.ladT||0,15);toast('Aha-Moment: volles Leben, volle Tränke, doppeltes Tempo','#c58bff')}}
function ascTick(dt,moving){const K=P.K,Q=P.Q;for(const k of ['cz','spur','aus','dbl','uns','fla','gen','autoT'])if(Q[k]>0)Q[k]-=dt;if(Q.meiT>0&&(Q.meiT-=dt)<=0)Q.mei=0;
  Q.still=moving?0:(Q.still||0)+dt;if(K.iron5&&Q.still>.4)heal(MX()*.02*dt);
  if(K.iron6&&(Q.umT=(Q.umT||0)-dt)<=0){Q.umT=.25;let n=0;inR(6,()=>n++);Q.um=n}
  if(K.pyro5&&(Q.lfT=(Q.lfT||1)-dt)<=0){Q.lfT=1;const src=enemies.filter(e=>!e.dead&&e.dots.length);for(const e of src){let b=null,bd=4.5;for(const o of nearList(e.g.position.x,e.g.position.z,5))if(!o.dead&&!o.dots.length){const d=Math.hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z);if(d<bd){bd=d;b=o}}
    if(b){const s=e.dots.reduce((m,o)=>o.dps>m.dps?o:m);b.dots.push({dps:s.dps*.85,t:3,heal:s.heal});beam(chest(e),chest(b),0xff8a2a)}}}
  if(K.pyro7&&(Q.met=(Q.met??3)-dt)<=0){const ts=targets(5,20);Q.met=ts.length?8:.5;for(let i=0;i<(ts.length?5:0);i++){const e=ts[i%ts.length];later.push({t:.05+i*.18,f:()=>{const p=e.g.position,x=p.x+(i<ts.length?0:rand(-2,2)),z=p.z+(i<ts.length?0:rand(-2,2));meteorAt(new V3(x,ht(x,z),z),3.2,ascG('fire','area'),42,.7)}})}}
  if(K.pyro8&&!(Q.fla>0)&&(Q.flaW=(Q.flaW??4)-dt)<=0&&closest(16)){Q.fla=8;Q.flaW=20;sfx('fire');toast('Flammengestalt!','#ff8a2a');flash(new V3(P.x,P.gy+1,P.z),0xff8a2a,4,.4)}
  if(Q.fla>0){const r=4.6*AR();auraM.visible=true;auraM.position.set(P.x,P.gy+.13,P.z);auraM.scale.setScalar(r*(1+Math.sin(tA*9)*.03));for(let i=0;i<2;i++){const a=R()*TAU,d=r*Math.sqrt(R());spark(new V3(P.x+Math.cos(a)*d,P.gy+.2,P.z+Math.sin(a)*d),pick([0xff8a2a,0xffc04a,0xff4a1a]),1,.8,{up:3,grav:-1.5,life:.8,size:.16})}
    if((Q.flaT=(Q.flaT||0)-dt)<=0){Q.flaT=.4;inR(r,e=>hit(e,dmgOf(ascG('fire','area'),12),'#ffb35a',ascG('fire','area')))}}
  if(K.storm5&&moving){Q.dyn=(Q.dyn||0)+Math.hypot(P.x-(Q.lx??P.x),P.z-(Q.lz??P.z));if(Q.dyn>=15){const t=closest(16);if(t){Q.dyn=0;chainFrom(t,3+P.chain,new V3(P.x,P.gy+1.2,P.z),UG.chain,32)}else Q.dyn=15}}Q.lx=P.x;Q.lz=P.z;
  if(K.storm7&&(Q.gew=(Q.gew??1)-dt)<=0){const L=nearList(P.x,P.z,15).filter(e=>!e.dead&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<14);if(L.length){Q.gew=1;const e=pick(L),p=e.g.position;chainFrom(e,1+P.chain,new V3(p.x+rand(-2,2),p.y+15,p.z+rand(-2,2)),UG.chain,28)}else Q.gew=.3}
  if(K.frost7){inR(9,e=>{e.slowT=Math.max(e.slowT,.4)});if((Q.eis=(Q.eis??5)-dt)<=0){let n=0;inR(9,e=>{n++;if(!e.boss)e.stopT=Math.max(e.stopT||0,1.5);spark(chest(e),0x9fe3ff,6,2,{life:.5,size:.13})});if(n){Q.eis=5;ring(P.x,P.z,9,0x9fe3ff,.6,true);sfx('nova')}else Q.eis=.5}}
  if(K.blade7&&(Q.kst=(Q.kst??3)-dt)<=0){const ts=targets(8,18);Q.kst=ts.length?6:.5;if(ts.length){sfx('slash');for(let i=0;i<8;i++)later.push({t:.02+i*.05,f:()=>{const e=ts[i%ts.length],o=e.dead?closest(18):e;if(!o)return;const b=bolt(ascG('melee'),o,46,'arcane',new V3(P.x+rand(-1.2,1.2),P.gy+rand(1.2,2.2),P.z+rand(-1.2,1.2)));b.chain=0;b.ret=0;mkBlade(b,.8)}})}}
  if(K.reaper7&&P.anT>0&&!P.T.pilot&&!(Q.autoT>0)){Q.autoT=.3;const rt=RT.act.find(r=>r&&!r.sk.aura);if(rt&&!rt.sk.toggle&&rt.t<=0&&!(P.U.thompson&&!rt.one)&&(rt.id==='pause'||rt.id==='kreis'?P.hp<MX()*.6:closest(rt.id==='nova'||rt.id==='whirl'?5:14)))castAct(RT.act.indexOf(rt))}
  if(K.reaper8&&!(Q.gen>0)&&(Q.genW=(Q.genW??5)-dt)<=0&&closest(20)){Q.gen=6;Q.genW=20;for(const rt of RT.act)if(rt)rt.t=0;sfx('lvl');toast('Geniestreich: Alle Fähigkeiten sind bereit','#c58bff');ring(P.x,P.z,3,0xc58bff,.6,true)}
  if(K.iron8)Q.sh=(Q.sh||[0,0,0]).map(t=>Math.max(0,t-dt));shieldM.forEach((m,i)=>{m.visible=!!K.iron8&&Q.sh[i]<=0;if(m.visible){const a=tA*1.4+i/3*TAU;m.position.set(P.x+Math.cos(a)*1.9,P.gy+1.05+Math.sin(tA*2+i)*.08,P.z+Math.sin(a)*1.9);m.rotation.y=-a+Math.PI/2}});weTick(dt,moving)}
/* ---------- Die Wege Fernzugriff, Netzwerk, Roboterwerkstatt, Schwerkraft, Zeitreise und Zufallsgenerator ----------
   Zähler und Wartezeiten stehen in P.Q wie bei den anderen Wegen. weTick läuft in jedem Bild nach ascTick. */
const weTempo=()=>(P.Q.vsp>0?1.4:1)*(P.Q.rad===2?2:1);
/* Körper aus Klötzen in einem Stück: ein Zeichenbefehl je Figur. L: [Breite,Höhe,Tiefe,Farbe,x,y,z] */
const klotzG=L=>{const g=joinG(L.map(([w,h,d,col,x,y,z])=>{const q=new T.Color(col).convertSRGBToLinear();return shadeG(new T.BoxGeometry(w,h,d).translate(x,y,z),()=>[q.r,q.g,q.b])}));g.computeVertexNormals();return g};
const ROBG=klotzG([[.7,.55,.5,0x6f8cc4,0,.72,0],[.62,.42,.5,0x9db4dc,0,1.24,0],[.12,.12,.06,0x7dffe8,-.15,1.27,.26],[.12,.12,.06,0x7dffe8,.15,1.27,.26],[.06,.22,.06,0x55657f,0,1.55,0],[.13,.1,.13,0xffb35a,0,1.7,0],[.18,.5,.2,0x66789a,-.46,.72,.06],[.18,.5,.2,0x66789a,.46,.72,.06],[.2,.34,.24,0x55657f,-.19,.22,0],[.2,.34,.24,0x55657f,.19,.22,0],[.3,.12,.05,0xffd23b,0,.78,.26],[.46,.4,.16,0x3d4a66,0,.76,-.32],[.34,.08,.03,0xffa030,0,.86,-.41],[.1,.1,.03,0x7dffe8,-.11,.7,-.41],[.1,.1,.03,0xff6a5a,.11,.7,-.41],[.66,.08,.54,0xffa030,0,1.02,0],[.24,.16,.28,0x3d4a66,-.46,.98,.04],[.24,.16,.28,0x3d4a66,.46,.98,.04],[.4,.08,.03,0x55657f,0,1.3,-.26]]),
  FIGG=klotzG([[.6,.75,.35,0xffffff,0,1.05,0],[.42,.42,.42,0xffffff,0,1.68,0],[.17,.65,.2,0xffffff,-.42,1.08,0],[.17,.65,.2,0xffffff,.42,1.08,0],[.22,.68,.24,0xffffff,-.16,.34,0],[.22,.68,.24,0xffffff,.16,.34,0]]);
const figur=(col,op)=>{const m=new T.Mesh(FIGG,FRES(col,op));m.visible=false;scene.add(m);return m},spgM=[figur(0x5fe6c8,.9),figur(0x5fe6c8,.9)],zkM=figur(0xd8ff6a,.95);
const lasM=new T.Group(),lasR=new T.Mesh(RINGG,ADDV(0x5fe6c8));{const Z=(r,col,o)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,46,18,1,true),ADD(col,o));m.position.y=23;lasM.add(m)};Z(.35,0xffffff,.9);Z(.8,0x5fe6c8,.5);Z(1.5,0x2a9a88,.28)}
lasR.rotation.x=-Math.PI/2;lasR.material.depthTest=false;lasR.renderOrder=2;lasR.position.y=.14;lasR.scale.setScalar(2.4);lasM.add(lasR);lasM.visible=false;scene.add(lasM);
/* ---- Roboter: laufen zum nächsten Gegner und schlagen zu ---- */
let bots=[],lochs=[];
function botNeu(o={}){if(bots.length>=16)return null;const g=new T.Mesh(ROBG,new T.MeshLambertMaterial({vertexColors:true,transparent:true,emissive:0x0c1220})),s=o.s||.62,a=R()*TAU,f=fwd2(),x=o.x??P.x+f.x*3+Math.cos(a)*2.2,z=o.z??P.z+f.z*3+Math.sin(a)*2.2;
  g.position.set(x,ht(x,z),z);g.scale.setScalar(.01);scene.add(g);const b={g,ms:[g.material],op:1,s,sz:0,k:o.k||'z',t:o.t||0,an:R()*9,hit:.3+R()*.4,st:1+R()*2,i:o.i||0};bots.push(b);spark(new V3(x,ht(x,z)+.6,z),0xa8c8ff,12,3,{up:2,life:.45,size:.12});return b}
const botWeg=b=>{const p=b.g.position;puff(new V3(p.x,p.y+.7*b.s,p.z),0xa8c8ff,1.6*b.s+.6,.3);scene.remove(b.g);b.g.material.dispose()};
function botTick(b,dt){const K=P.K,p=b.g.position,v=K.robo5?1.6:1,big=b.k==='g';if(b.k!=='h'&&(b.t-=dt)<=0)return;b.sz=Math.min(1,b.sz+dt*3);
  if(b.e&&(b.e.dead||b.e.nt||Math.hypot(b.e.g.position.x-P.x,b.e.g.position.z-P.z)>19))b.e=null;
  if((b.su=(b.su||0)-dt)<=0){b.su=.4;let n=null,bd=15;for(const e of nearList(p.x,p.z,15)){if(e.dead||e.nt||e.sleep||e.immT>0)continue;const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)+(e.boW===b||!(e.boT>tA)?0:4);if(d<bd){bd=d;n=e}}b.e=n;if(n){n.boW=b;n.boT=tA+.5}}
  const f=fwd2(),sd=b.i%2?-1:1,row=Math.floor(b.i/2);let tx=P.x-f.z*(2.6+row)*sd+f.x*4,tz=P.z+f.x*(2.6+row)*sd+f.z*4,stop=.4;if(b.e){tx=b.e.g.position.x;tz=b.e.g.position.z;stop=b.e.r+(big?1.6:.75)}
  const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz)||1,lauf=d>stop+.1;if(lauf){const s=Math.min(d-stop,(big?5.5:8.5)*v*dt);p.x+=dx/d*s;p.z+=dz/d*s}if(Math.hypot(P.x-p.x,P.z-p.z)>24){p.x=P.x+f.x*3;p.z=P.z+f.z*3}
  if(b.e||lauf)b.g.rotation.y=Math.atan2(dx,dz);b.an+=dt*(lauf?11*v:3);
  b.hit-=dt*v;const au=b.hit>.45;p.y=ht(p.x,p.z)+(lauf?Math.abs(Math.sin(b.an))*.16*b.s:0);b.g.rotation.x=au?.45*Math.sin((b.hit-.45)/(big?.45:.25)*Math.PI):0;b.g.scale.setScalar(Math.max(.01,b.s*b.sz*(b.k!=='h'&&b.t<.4?b.t/.4:1)));if(!big||!b.e)fadeNear(b,dt);
  if(b.e&&d<stop+.5&&b.hit<=0){b.hit=big?.9:.7;const q=golK();if(big){ring(p.x,p.z,4.2,0xa8c8ff,.4,true);debris(p.clone(),0x6a5a4a,8,5);addShake(.1);sfx('fire');inR(4.2,e=>{hit(e,dmgOf(TB.all,50)*q,'#a8c8ff',null);if(!e.dead)halt(e,.5)},p.x,p.z)}
    else{spark(chest(b.e),0xa8c8ff,4,4,{life:.25,size:.1});hit(b.e,dmgOf(TB.all,7)*q,'#a8c8ff',null)}}
  if(K.robo3&&P.hp>0&&P.hp<MX())heal(MX()*.005*dt);
  if(K.robo4&&(b.st-=dt)<=0){b.st=b.e&&d<5?3:.4;if(b.st>1){const r=(big?5:2.8)*Math.sqrt(AR());ring(p.x,p.z,r,0xffd23b,.35,true);inR(r,e=>{hit(e,dmgOf(TB.all,big?40:11)*golK(),'#ffd23b',null);if(!e.dead)halt(e,.5)},p.x,p.z)}}}
/* ---- Springen, landen, Komet ---- */
function weJump(){const Q=P.Q,j=held('jump');if(j&&P.y<=0)P.vy=7.5;else if(j&&!Q.jh&&P.K.grav3&&P.y>0&&!Q.dj&&!P.leap){Q.dj=1;P.vy=8.6;ring(P.x,P.z,1.6,0x8f9cff,.3,true);spark(new V3(P.x,P.gy+P.y,P.z),0x8f9cff,12,3,{life:.35,size:.1});sfx('dash')}Q.jh=j;Q.hoch=Math.max(Q.hoch||0,P.y)}
function weLand(){const Q=P.Q,h=Q.hoch||0;Q.dj=0;Q.hoch=0;if(!P.K.grav1||Q.laT>tA||h<.5)return;Q.laT=tA+1;const k=h>2.2?1.6:1,r=4.6*AR()*Math.sqrt(k);ring(P.x,P.z,r,0x8f9cff,.45,true);ring(P.x,P.z,r*.6,0xffffff,.3,true);debris(new V3(P.x,P.gy+.2,P.z),0x6a5a4a,12,6);addShake(.16);sfx('fire');
  inR(r,e=>{hit(e,dmgOf(ascG('area'),46*k),'#b8c2ff',null);if(!e.dead)halt(e,.4)})}
function komet(){const Q=P.Q,q=aimPoint();let dx=q.x-P.x,dz=q.z-P.z;const d=Math.hypot(dx,dz)||1,k=Math.min(1,14/d);Q.komT=4;P.dashT=0;P.leap={kom:1,y0:P.y,x0:P.x,z0:P.z,x1:P.x+dx*k,z1:P.z+dz*k,t:0,d:.24+Math.min(14,d)*.016};P.inv=Math.max(P.inv,.6);sfx('dash');flash(new V3(P.x,P.gy+P.y,P.z),0xffa040,3,.3)}
function kometEnd(){const Q=P.Q,r=6.5*AR(),q=new V3(P.x,ht(P.x,P.z)+.3,P.z);P.vy=0;Q.hoch=0;Q.dj=0;inR(r,e=>{hit(e,dmgOf(ascG('area'),185),'#ffb35a',null);if(!e.dead){push(e,1.5);halt(e,1)}});
  ring(q.x,q.z,r,0xff8a2a,.6,true);scorch(q.x,q.z,r*1.4,2.5);for(let i=0;i<12;i++){const a=i/12*TAU,x=q.x+Math.cos(a)*r*.75,z=q.z+Math.sin(a)*r*.75;spark(new V3(x,ht(x,z)+.3,z),pick([0xffa040,0xffd08a,0xff5a2a]),4,4,{up:4,life:.6,size:.14})}debris(q,0x2a1e18,12,9,.6);flash(q,0xff8a2a,4,.4,24);addShake(.4);sfx('fire')}
/* ---- Schwarzes Loch ---- */
function lochAuf(x,z){const g=new T.Group(),y=ht(x,z),s=new T.Mesh(SPHG,new T.MeshBasicMaterial({color:0x05030c})),h=new T.Mesh(SPHG,FRES(0x8f9cff)),d1=new T.Mesh(RINGG,ADDV(0xffc890,.95)),d2=new T.Mesh(RINGG,ADDV(0x8f9cff,.8)),bo=new T.Mesh(RINGG,ADDV(0x6a5aff,.7));
  d1.rotation.x=-1.25;d2.rotation.x=-1.25;d1.scale.setScalar(3);d2.scale.setScalar(3.9);for(const o of [s,h,d1,d2])o.position.y=2.7;s.scale.setScalar(1.25);h.scale.setScalar(1.55);bo.rotation.x=-Math.PI/2;bo.position.y=.14;bo.material.depthTest=false;bo.renderOrder=2;g.add(s,h,d1,d2,bo);g.position.set(x,y,z);g.scale.setScalar(.01);scene.add(g);lochs.push({g,x,z,y,t:3,tick:0,d1,d2,bo});sfx('nova')}
const lochWeg=l=>{scene.remove(l.g);l.g.traverse(o=>{if(o.material)o.material.dispose()})};
function lochTick(l,dt){l.t-=dt;const r=9*Math.sqrt(AR()),k=Math.min(1,(3-l.t)*4,Math.max(.02,l.t*5));l.g.scale.setScalar(k);l.d1.rotation.z+=dt*5;l.d2.rotation.z-=dt*3;l.bo.scale.setScalar(r*(1-((3-l.t)*1.3%1)*.8));
  for(let i=0;i<2;i++){if(i&&R()<.6)break;const a=R()*TAU,d=rand(2,r),x=l.x+Math.cos(a)*d,z=l.z+Math.sin(a)*d;beam(new V3(x,ht(x,z)+.4,z),new V3(l.x+Math.cos(a)*1.3,l.y+2.7,l.z+Math.sin(a)*1.3),0x5a5acc)}
  for(const e of nearList(l.x,l.z,r+2)){if(e.dead||e.boss||e.thief||e.wart||e.nt)continue;const p=e.g.position,dx=l.x-p.x,dz=l.z-p.z,d=Math.hypot(dx,dz);if(d>r||d<.3)continue;const s=Math.min(d,(3+9*(1-d/r))*dt);p.x+=dx/d*s;p.z+=dz/d*s;e.stopT=Math.max(e.stopT||0,.15);e.hop=Math.min(1.2,(e.hop||0)+dt*2);e.fltT=Math.max(e.fltT||0,tA+.1)}
  if((l.tick-=dt)<=0){l.tick=.5;inR(3.6,e=>hit(e,dmgOf(ascG('area'),16),'#b8c2ff',null),l.x,l.z)}
  if(l.t<=0){const q=new V3(l.x,l.y+1.4,l.z);inR(6.5,e=>{hit(e,dmgOf(ascG('area'),130),'#b8c2ff',null);if(!e.dead)halt(e,.6)},l.x,l.z);ring(l.x,l.z,7,0x8f9cff,.6,true);ring(l.x,l.z,4.5,0xffffff,.35,true);puff(q,0xc8ceff,6,.35);spark(q,0xb8c2ff,34,12,{life:.6,size:.16});flash(q,0x8f9cff,4,.4,24);addShake(.3);sfx('fire')}}
/* ---- Treffer ---- */
function weDmg(e,a,tg){const K=P.K,Q=P.Q;if(K.ziel2&&tg.includes('proj')){a*=1+.06*Math.min(10,e.egn||0);e.egn=(e.egn||0)+1}
  if(e.fltT>tA&&K.grav4)a*=1.3;else if(K.grav4&&!(e.flC>tA)&&R()<.1){e.flC=tA+4;if(e.boss)e.slowT=Math.max(e.slowT,2);else{e.fltT=tA+2;e.stopT=Math.max(e.stopT||0,2)}spark(chest(e),0x8f9cff,8,2,{up:2,grav:-1,life:.6,size:.12})}
  if(K.grav6){if(!(e.gdT>tA)){e.gdT=tA+.3;let n=0;for(const o of nearList(e.g.position.x,e.g.position.z,4))if(o!==e&&!o.dead&&Math.hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z)<3)n++;e.gd=Math.min(6,n)}a*=1+.08*e.gd}
  if(K.zuf1)a*=rand(.5,2.1);if(K.zuf6&&(Q.pasch=(Q.pasch||0)+1)%6===0){a*=4;const c=chest(e);spark(c,0xff7a94,14,5,{life:.4,size:.14});puff(c,0xff7a94,1.6,.25)}return a}
function weHit(e,d){const K=P.K,Q=P.Q;if(K.zeit3&&!e.dead){const L=e.nh=e.nh||[],l=L[L.length-1];if(l&&l.t>1.7)l.a+=d*.3;else L.push({t:2,a:d*.3})}
  if(K.zeit8&&Q.zsT<=8)Q.zs=(Q.zs||0)+d;
  if(K.zuf2){if(Q.gsC)Q.gsC=0;else Q.gs=Math.min(1,(Q.gs||0)+.08)}
  if(K.netz5&&!Q.nz&&d>1){Q.nz=1;const p=e.g.position,L=nearList(p.x,p.z,8).filter(o=>o!==e&&!o.dead&&!o.nt&&!o.sleep).map(o=>[Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z),o]).filter(o=>o[0]<8).sort((a,b)=>a[0]-b[0]).slice(0,3),vis=!(Q.nzT>tA);if(vis&&L.length)Q.nzT=tA+.12;const c=chest(e);for(const [,o] of L){if(vis)beam(c,chest(o),0xff9ad8);damage(o,d*.18,'#ff9ad8')}Q.nz=0}}
/* Besiegt: Umschulung und Wundertüte */
function weKill(e){const K=P.K,p=e.g.position;if(K.robo2&&R()<.3)later.push({t:.25,f:()=>{if(bots.filter(b=>b.k==='u').length<5)botNeu({k:'u',t:12,x:p.x,z:p.z,i:bots.length})}});
  if(K.zuf3&&R()<.15){const c=chest(e),w=Math.floor(R()*5);spark(c,0xff7a94,16,5,{life:.5,size:.14});later.push({t:.08,f:()=>{if(w===0){const t=closest(16);if(t)chainFrom(t,5+P.chain,c,UG.chain,45)}else if(w===1)explodeAt(c,3.6,dmgOf(UG.fire,65),null,true,true);
    else if(w===2){ring(c.x,c.z,6,0x9fe3ff,.5,true);inR(6,o=>{hit(o,dmgOf(TB.cold,35),'#9fe3ff',null);if(!o.dead)halt(o,1.5)},c.x,c.z)}else if(w===3){heal(MX()*.12);toast('Wundertüte: Heilung','#7dffb0')}else{P.Q.vsp=Math.max(P.Q.vsp||0,5);toast('Wundertüte: alles 40 % schneller','#ffb0e0')}}})}}
/* ---- Einstecken ---- */
function weMiss(){if(!P.K.zuf4||R()>=.25)return false;P.inv=.4;dmgNum(new V3(P.x-Math.sin(P.yaw)*2,P.gy+1.7,P.z-Math.cos(P.yaw)*2),'daneben','#ff7a94',18);sfx('dash');return true}
function weHurt(d){if(P.K.grav3&&P.y>.2)d*=.5;if(P.K.netz4&&d>0){d*=.7;if(P.Q.lvT>tA)return d;P.Q.lvT=tA+1;const L=nearList(P.x,P.z,9).filter(e=>!e.dead&&!e.nt).slice(0,5),o=new V3(P.x,P.gy+1.1,P.z);for(const e of L){beam(o.clone(),chest(e),0xff9ad8);hit(e,dmgOf(UG.chain,40)*hilfK(),'#ff9ad8',null)}if(L.length)sfx('zap')}return d}
function weLost(d){const K=P.K,Q=P.Q;if(K.zeit4)(Q.rb=Q.rb||[]).push({t:3,a:d*.6});
  if(K.zeit1&&!(Q.srT>tA)){Q.srT=tA+5;inR(26,e=>{e.slowT=Math.max(e.slowT,2.5)});ring(P.x,P.z,12,0xd8ff6a,.7,true);sfx('nova')}}
/* Rückgängig: zurück an den Ort von vor vier Sekunden */
function weUndo(){const Q=P.Q,h=(Q.sp||[])[0]||{x:P.x,z:P.z,hp:0};Q.rgT=45;zap([new V3(P.x,P.gy+1,P.z),new V3((P.x+h.x)/2,P.gy+2.4,(P.z+h.z)/2),new V3(h.x,ht(h.x,h.z)+1,h.z)],0xd8ff6a,.08,.5);P.x=h.x;P.z=h.z;P.gy=ht(P.x,P.z);P.y=0;P.leap=null;P.dashT=0;P.hp=Math.min(MX(),Math.max(MX()*.5,h.hp));P.inv=Math.max(P.inv,2);Q.sp=[];Q.rb=[];ring(P.x,P.z,5,0xd8ff6a,.7,true);flash(new V3(P.x,P.gy+1,P.z),0xd8ff6a,4,.5);sfx('lvl');banner('Rückgängig','Vier Sekunden zurückgespult');return true}
/* ---- Eigene Fähigkeiten ---- */
function weCast(rt){const K=P.K;if(K.netz2&&rt.sk.t==='u'){auWelle(65,8,0,0xff9ad8,.6);heal(MX()*.08)}
  if(K.zuf5&&R()<.35){later.push({t:.01,f:()=>{rt.t=Math.min(rt.t,.3)}});toast('Gratisversuch: '+rt.sk.n+' ist sofort wieder bereit','#ff7a94')}}
const RADN=['','Doppelter Schaden','Doppeltes Tempo','Nur Volltreffer','Unverwundbar','Meteorregen'],ZUFS=['nova','meteor','rain','wave','orb','drain','wolke','wand','funk','flut','spannung','speer','zaehler','multicast','unicast','stapel','hieb'];
function weTick(dt,moving){const K=P.K,Q=P.Q;for(const k of ['vsp','komT','rgT'])if(Q[k]>0)Q[k]-=dt;
  /* Fernzugriff */
  if(K.ziel1||K.ziel7)for(const b of bolts){if(b.blade||b.life<=0)continue;const p=b.m.position;
    if(K.ziel7&&!b.sg){b.sg=1;if(Math.hypot(p.x-P.x,p.z-P.z)<4&&bolts.length<140)for(const m of spgM){const q=m.position,c=bolt(b.g,null,1,b.k,new V3(q.x,q.y+1.2,q.z),b.v);Object.assign(c,{sg:1,dmg:b.dmg*.5,pierce:b.pierce,chain:b.chain,ret:b.ret,own:b.own,life:b.life});/* beide Abbilder zielen auf denselben Punkt wie das eigene Geschoss */const t=targets(1,24)[0],D=t?Math.hypot(t.g.position.x-p.x,t.g.position.z-p.z):14;c.v=p.clone().addScaledVector(b.v,D/(Math.hypot(b.v.x,b.v.z)||1)).sub(c.m.position).normalize().multiplyScalar(c.sp);aimB(c)}}
    if(K.ziel1){let n=null,bd=9;const vl=Math.hypot(b.v.x,b.v.z)||1;for(const e of nearList(p.x,p.z,9)){if(e.dead||e.nt||b.hit.has(e))continue;const dx=e.g.position.x-p.x,dz=e.g.position.z-p.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*b.v.x+dz*b.v.z)/(d*vl||1)>-.2){bd=d;n=e}}if(n){const w=chest(n).sub(p).normalize().multiplyScalar(b.sp);b.v.lerp(w,Math.min(1,dt*6.5)).normalize().multiplyScalar(b.sp);aimB(b)}}}
  spgM.forEach((m,i)=>{m.visible=!!K.ziel7;if(!K.ziel7)return;const a=P.yaw+(i?-.72:.72),x=P.x-Math.sin(a)*3.4,z=P.z-Math.cos(a)*3.4;m.position.set(x,ht(x,z)+.25+Math.sin(tA*2+i*3)*.1,z);m.rotation.y=P.yaw+Math.PI});
  if(K.ziel3&&(Q.phT=(Q.phT??2)-dt)<=0){const t=targets(1,22)[0]||closest(16);if(t){Q.phT=6;const p=t.g.position,g={m:Object.assign({},DEFG.m,{proj:3}),id:'rain',sk:SKILLS.rain};rains.push({p:new V3(p.x,p.y,p.z),t:2,acc:0,g});ring(p.x,p.z,5*AR(),0x5fe6c8,2,false)}else Q.phT=.4}
  if(K.ziel8){if(Q.laZ>0){Q.laZ-=dt;const o=lasM.position;let n=null,bd=26;for(const e of nearList(o.x,o.z,20)){if(e.dead||e.nt||e.sleep||e.immT>0)continue;const d=Math.hypot(e.g.position.x-o.x,e.g.position.z-o.z);if(d<bd){bd=d;n=e}}if(n&&bd>.2){const s=Math.min(bd,11*dt);o.x+=(n.g.position.x-o.x)/bd*s;o.z+=(n.g.position.z-o.z)/bd*s}
      o.y=ht(o.x,o.z);const k=Math.min(1,Q.laZ*4,(4-Q.laZ)*5);lasM.visible=true;lasM.scale.set(Math.max(.02,k*(1+.12*Math.sin(tA*40))),1,Math.max(.02,k*(1+.12*Math.sin(tA*40))));lasR.rotation.z+=dt*5;spark(new V3(o.x,o.y+.3,o.z),pick([0xffffff,0x5fe6c8,0xaffff0]),2,5,{up:3,life:.4,size:.13});
      if((Q.laK=(Q.laK||0)-dt)<=0){Q.laK=.2;scorch(o.x,o.z,2.2,1.5);inR(2.4,e=>hit(e,dmgOf(ascG('proj','area'),32),'#8ffff0',null),o.x,o.z)}if(Q.laZ<=0)lasM.visible=false}
    else if((Q.laW=(Q.laW??3)-dt)<=0){const t=targets(1,24)[0]||closest(18);if(t){Q.laW=8;Q.laZ=4;Q.laK=.25;lasM.position.copy(t.g.position);flash(chest(t),0x5fe6c8,4,.5,26);addShake(.2);sfx('zap')}else Q.laW=.4}}else lasM.visible=false;
  /* Netzwerk */
  if(K.netz3&&(Q.pfN=Math.min(2,(Q.pfN??2)+dt*2))>=1)for(const b of eproj){const p=b.m.position;if(b.life>0&&Math.hypot(p.x-P.x,p.z-P.z)<5){b.life=0;Q.pfN--;spark(p,0xff9ad8,14,4,{life:.35,size:.13});beam(new V3(P.x,P.gy+1.2,P.z),p.clone(),0xff9ad8);sfx('zap');break}}
  if(K.netz6&&!P.T.pilot&&(Q.slT=(Q.slT||0)-dt)<=0){Q.slT=.4;const i=RT.act.findIndex(r=>r&&r.sk.t==='u'&&r.t<=0&&!(P.U.thompson&&!r.one)&&(r.sk.r==='s'&&r.id!=='drain'?P.hp<MX()*.75&&(r.id!=='puffer'||closest(12)):closest(13)));if(i>=0){Q.sl=1;castAct(i);Q.sl=0}}
  if(K.netz7){if(Q.voll>0){if((Q.voll-=dt)<=0){Q.voll=0;auraSet()}}else if((Q.voW=(Q.voW??5)-dt)<=0){if(closest(16)){Q.voW=12;Q.voll=8;auraSet();toast('Vollausbau: Alle sieben Auren wirken','#ff9ad8');ring(P.x,P.z,8,0xff9ad8,.7,true);ring(P.x,P.z,5,0xffffff,.5,true);sfx('lvl')}else Q.voW=.4}}
  /* Roboter */
  const hN=(K.robo1?2:0)+(P.U.goldberg?1:0);if(hN)while(bots.filter(b=>b.k==='h').length<hN){const i=[0,1,2].find(n=>!bots.some(b=>b.k==='h'&&b.i===n));if(!botNeu({k:'h',i}))break}else if(bots.length&&bots.some(b=>b.k==='h')){bots=bots.filter(b=>b.k!=='h'||(botWeg(b),false))}
  if(K.robo6&&(Q.fbT=(Q.fbT??2)-dt)<=0){if(closest(18)){Q.fbT=6;botNeu({k:'f',t:15,i:bots.length});sfx('pick')}else Q.fbT=.4}
  if(K.robo7&&(Q.koT=(Q.koT??3)-dt)<=0){if(closest(18)){Q.koT=25;botNeu({k:'g',t:12,s:2.1});toast('Der Koloss ist da','#a8c8ff');addShake(.3);sfx('nova')}else Q.koT=.4}
  if(K.robo8&&(Q.arT=(Q.arT??3)-dt)<=0){if(closest(18)){Q.arT=22;for(let i=0;i<10;i++)later.push({t:.05+i*.07,f:()=>botNeu({k:'a',t:10,i})});toast('Roboterarmee!','#a8c8ff');sfx('lvl')}else Q.arT=.4}
  if(bots.length){for(const b of bots)botTick(b,dt);bots=bots.filter(b=>b.k==='h'||b.t>0||(botWeg(b),false))}
  /* Schwerkraft */
  if(K.grav2&&(Q.anT=(Q.anT??2)-dt)<=0){let n=0;inR(12,e=>{if(e.sleep||e.thief||e.wart)return;n++;e.slowT=Math.max(e.slowT,2);if(!e.boss){const d=Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z);if(d>3){e.zgV=(d-2.6)/.35;e.zgT=.35}}});if(n){Q.anT=5;ring(P.x,P.z,12,0x8f9cff,.5,false);sfx('nova')}else Q.anT=.4}
  for(const e of enemies){if(e.dead)continue;if(e.zgT>0){e.zgT-=dt;const p=e.g.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz)||1;if(d>2.4){p.x+=dx/d*e.zgV*dt;p.z+=dz/d*e.zgV*dt}}
    if(e.fltT){if(e.fltT>tA)e.hop=Math.min(1.7+Math.sin(tA*4+e.id)*.15,(e.hop||0)+dt*5);else if((e.hop=(e.hop||0)-dt*8)<=0){e.hop=0;e.fltT=0}}
    if(e.nh&&e.nh.length){for(const l of e.nh)l.t-=dt;if(e.nh[0].t<=0){const l=e.nh.shift();spark(chest(e),0xd8ff6a,3,3,{life:.3,size:.1});damage(e,l.a,'#d8ff6a')}}}
  if(K.grav5)for(const b of eproj){const p=b.m.position;if(Math.hypot(p.x-P.x,p.z-P.z)<8){p.addScaledVector(b.v,-dt*.67);b.life+=dt*.67;if(R()<.3)spark(p,0x8f9cff,1,.6,{grav:0,life:.4,size:.1})}}
  if(K.grav7&&(Q.lcT=(Q.lcT??3)-dt)<=0){const t=targets(1,18)[0]||closest(14);if(t){Q.lcT=10;lochAuf(t.g.position.x,t.g.position.z)}else Q.lcT=.4}
  if(lochs.length){for(const l of lochs)lochTick(l,dt);lochs=lochs.filter(l=>l.t>0||(lochWeg(l),false))}
  if(P.leap&&P.leap.kom)spark(new V3(P.x+rand(-.6,.6),P.gy+P.y+rand(-.2,.4),P.z+rand(-.6,.6)),pick([0xff8a2a,0xffc04a]),3,2,{life:.5,size:.16});
  /* Zeitreise */
  if(K.zeit5||K.zeit6){const S_=Q.sp=Q.sp||[];Q.spT=(Q.spT||0)-dt;if(Q.spT<=.001){Q.spT=Math.max(0,Q.spT+.1);S_.push({x:P.x,z:P.z,hp:P.hp,yaw:P.yaw});if(S_.length>40)S_.shift()}
    zkM.visible=!!K.zeit5&&S_.length>20;if(zkM.visible){const s=S_[S_.length-20],d=Math.hypot(s.x-P.x,s.z-P.z);zkM.position.set(s.x,ht(s.x,s.z),s.z);zkM.rotation.y=s.yaw+Math.PI;zkM.visible=d>1.3;if(R()<.3&&d>1.3)spark(new V3(s.x+rand(-.4,.4),ht(s.x,s.z)+rand(.2,1.8),s.z+rand(-.4,.4)),0xd8ff6a,1,.4,{grav:-.6,life:.5,size:.09});
      if((Q.zkT=(Q.zkT||0)-dt)<=0){Q.zkT=.5;let n=0;inR(2.8,e=>{n++;hit(e,dmgOf(TB.all,15),'#d8ff6a',null)},s.x,s.z);if(n)ring(s.x,s.z,2.8,0xd8ff6a,.3,true)}}}else zkM.visible=false;
  if(K.zeit4&&Q.rb&&Q.rb.length){for(const l of Q.rb)l.t-=dt;if(Q.rb[0].t<=0){const l=Q.rb.shift();heal(l.a);spark(new V3(P.x,P.gy+.4,P.z),0xd8ff6a,8,1.5,{up:3,grav:0,life:.5,size:.1})}}
  if(K.zeit7){if(Q.halt>0){Q.halt-=dt;for(const e of enemies)if(!e.dead){if(e.boss)e.slowT=Math.max(e.slowT,.2);else e.stopT=Math.max(e.stopT||0,.12)}for(const b of eproj){b.m.position.addScaledVector(b.v,-dt);b.life+=dt}if(Q.halt<=0){Q.halt=0;document.body.classList.remove('zeit');sfx('dash')}}
    else if((Q.haW=(Q.haW??4)-dt)<=0){if(closest(18)){Q.haW=14;Q.halt=4;document.body.classList.add('zeit');ring(P.x,P.z,16,0xd8ff6a,.6,true);toast('Breakpoint: Die Zeit steht still','#d8ff6a');sfx('nova')}else Q.haW=.4}}
  if(K.zeit8&&(Q.zsT=(Q.zsT??10)-dt)<=0){const L=[];inR(11,e=>{if(!e.nt&&!(e.immT>0))L.push(e)});if(L.length&&Q.zs>0){const s=Q.zs/L.length;Q.zsT=10;Q.zs=0;for(const e of L){const c=chest(e);beam(new V3(c.x,c.y+7,c.z),c,0xb8e03a);spark(chest(e),0xd8ff6a,10,5,{life:.45,size:.13});damage(e,s,'#d8ff6a')}ring(P.x,P.z,11,0x9ab83a,.6,false);addShake(.25);sfx('nova')}else Q.zsT=.3}
  /* Zufallsgenerator */
  if(K.zuf7){if(Q.radT>0){Q.radT-=dt;if(Q.rad===4)P.inv=Math.max(P.inv,.2);if(Q.rad===5&&(Q.raM=(Q.raM||0)-dt)<=0){const t=targets(1,20)[0]||closest(16);Q.raM=t?.7:.2;if(t)meteorAt(t.g.position.clone(),3.2,ascG('fire','area'),48,.6)}if(R()<.4)spark(new V3(P.x+rand(-1.6,1.6),P.gy+.2,P.z+rand(-1.6,1.6)),0xff7a94,1,.3,{up:2,grav:-.4,life:.6,size:.1});if(Q.radT<=0)Q.rad=0}
    else if((Q.raW=(Q.raW??3)-dt)<=0){if(closest(18)){Q.raW=6;Q.radT=8;let n;do n=1+Math.floor(R()*5);while(n===Q.raL);Q.rad=Q.raL=n;Q.raM=0;toast('Glücksrad: '+RADN[n]+'!','#ff7a94');ring(P.x,P.z,3.5,0xff7a94,.5,true);sfx('lvl')}else Q.raW=.4}}
  if(K.zuf8&&(Q.zzT=(Q.zzT??1.5)-dt)<=0){if(closest(13)){Q.zzT=3;let id;do id=pick(ZUFS);while(id===Q.zzL||(id==='hieb'||id==='stapel')&&!closest(4.5)||(id==='nova'||id==='funk')&&!closest(7));Q.zzL=id;SKF[id]({m:DEFG.m,id,sk:SKILLS[id]});Q.zzN=2}else Q.zzT=.3}if(Q.zzN>0)Q.zzN-=dt}
/* Zeile über der Lebensleiste */
function weBuf(o){const K=P.K,Q=P.Q,s=v=>Math.ceil(v)+' s';if(Q.rad)o.push('Glücksrad: '+RADN[Q.rad]+' · '+s(Q.radT));if(K.zuf8&&Q.zzN>0)o.push('Zufallszauber: '+SKILLS[Q.zzL].n);if(K.zuf2&&Q.gs>0)o.push('Glückssträhne +'+Math.round(Q.gs*100)+' %');if(Q.voll>0)o.push('Vollausbau '+s(Q.voll));if(Q.halt>0)o.push('Zeit steht still '+s(Q.halt));if(Q.vsp>0)o.push('Vorspulen '+s(Q.vsp));if(K.zeit6&&Q.rgT>0)o.push('Rückgängig wieder in '+s(Q.rgT));if(K.grav8)o.push(Q.komT>0?'Komet in '+s(Q.komT):'Komet bereit: springen, dann ausweichen');if(K.ziel5&&Q.still>.4)o.push('Feuerstellung')}
function weFree(){for(const b of bots){scene.remove(b.g);b.g.material.dispose()}for(const l of lochs)lochWeg(l);bots=[];lochs=[];lasM.visible=zkM.visible=false;for(const m of spgM)m.visible=false;document.body.classList.remove('zeit');if(P){P.Q.sp=[];P.Q.rb=[];P.Q.halt=0}}
function addBlade(){blades.push(box(.9,.12,.25,0xd8d8e8,0,-5,0,scene,1))}

/* ================= Auswahl: Stufenaufstieg, Fragen, Aufstieg ================= */
let offer=[];
/* Fragen mit Programm: erste Zeile ist die Frage, alles danach Python-Code */
const qH=s=>{const i=s.indexOf('\n');return i<0?esc(s):esc(s.slice(0,i))+'<code class="qc">'+esc(s.slice(i+1))+'</code>'},q1=s=>s.split('\n')[0];
function openPick(title,text,opts){$('loottip').hidden=true;state='pick';offer=opts;offer.t0=0;$('pt').textContent=title;$('pt').className='';$('pq').textContent=text;
  $('rastb').hidden=$('pgw').hidden=true;$('cards').className='cards'+(opts.length===1?' one':'');$('cards').innerHTML=opts.map((o,i)=>`<button class="card ${o.cls||RN[o.r||0]}" data-i="${i}"><kbd>${i+1}</kbd><h3>${esc(o.n)}</h3>${o.t||''}${o.d?`<p>${esc(o.d)}</p>`:''}${o.h||''}</button>`).join('');
  $('pick').hidden=false;$('hint').hidden=true;document.exitPointerLock?.()}
function closePick(){$('pick').hidden=true;state='play';save();tryLock()}
function choose(i){if(state==='pick'&&offer[i]&&!(performance.now()-offer.t0<450))offer[i].f()}
$('cards').addEventListener('click',e=>{const b=e.target.closest('.card');if(b)choose(+b.dataset.i)});
function levelUp(){C.xp-=nextXp(C.lvl);C.lvl++;sfx('lvl');{const q=new V3(P.x,P.gy+.2,P.z);spark(q,0xf2c14e,40,1.2,{up:7,grav:2,life:1,size:.14});flash(q,0xf2c14e,3,.5)}save();
  if(C.lvl===10)syncMins();
  if(AUTO_UNLOCK.includes(C.lvl)){applyGems();toast('Stufe '+C.lvl+'! '+(klein()?'':'+1 Talentpunkt ('+kn('tree')+') und ')+(unl('gems')?'neuer Angriffsplatz frei ('+kn('inv')+')':'ein zweiter Angriffsplatz, nutzbar '+lockTxt('gems')),'#3fe0b0')}
  else if(!klein())toast('Stufe '+C.lvl+'! Neue Talent-Wahl: '+tWahl(C.tal.length)[0]+' · '+kn('tree'),'#f2c14e');
  /* Klasse 1: nach dem Gebiet aussuchen (rastKl), sonst wählt das Spiel das empfohlene Talent */if(klein()&&rastAn())toast('Stufe '+C.lvl+'! Nach dem Gebiet darfst du dir etwas aussuchen.','#f2c14e');else if(klein()){const o=[];while(treePts()>0){const i=C.tal.length,k=tRec(i);C.tal.push(k);o.push(talOf(i,k).n)}gearFix();save();if(!AUTO_UNLOCK.includes(C.lvl))toast('Stufe '+C.lvl+'! Du kannst jetzt mehr'+(o.length?': '+o.join(', '):''),'#f2c14e')}
  else if(!C.seen.tree)soon('tree')}
/* Fähigkeiten zur Wahl: jede mit einer anderen Rolle, damit für jeden Spielstil etwas dabei ist */
function pickSk(n){const own=owned(),L=shuffle(GEMSK().filter(k=>!own.includes(k))),out=[],G_=shuffle(n>2?['f','e',R()<.6?'a':pick(['s','b'])]:R()<.4?[pick(['f','e']),pick(['a','s','b'])]:shuffle(['f','e','s','k','b','a']).slice(0,2)),
  /* bei der ersten Wahl passt eine Karte sicher zur eigenen Waffe */W=L.some(k=>SKILLS[k].t==='n')&&RT.auto[0]&&RT.auto[0].sk.tags.includes('melee')?'n':'g',at=()=>out.map(k=>SKILLS[k].t);
  for(const r of G_){const ok=k=>SKILLS[k].r===r,q=n>2&&'fe'.includes(r)&&!at().includes(W)?L.findIndex(k=>ok(k)&&SKILLS[k].t===W):-1;let i=q>=0?q:L.findIndex(k=>ok(k)&&!at().includes(SKILLS[k].t));if(i<0)i=L.findIndex(ok);if(i>=0)out.push(L.splice(i,1)[0])}while(out.length<n&&L.length)out.push(L.shift());
  /* Solange noch keine zwei Elemente miteinander reagieren, ist sicher eine Karte dabei, die mit einer eigenen Fähigkeit reagiert */
  if(!klein()&&out.length){const E=new Set(own.map(elK).filter(Boolean)),re=k=>elK(k)&&!E.has(elK(k));if(E.size===1&&!out.some(re)){/* gleiche Rolle tauschen, damit die Auswahl bunt bleibt */const T_=[];out.forEach((o,i)=>{for(const k of L)if(re(k)){const A_=out.filter((_,j)=>j!==i),K=SKILLS[k];T_.push([(K.r===SKILLS[o].r?0:2)+(A_.some(x=>SKILLS[x].t===K.t)?4:0)+(A_.some(x=>SKILLS[x].r===K.r)?4:0)+(SKILLS[o].t===W?1:0),i,k])}});T_.sort((a,b)=>a[0]-b[0]);if(T_.length)out[T_[0][1]]=T_[0][2]}}
  return out}
const pillH=(o,x='')=>`<span class="rolle" style="--rc:${o.col||'#d8cfe6'}">${o.ic} ${o.n}${x}</span>`,rolH=K=>K.aura?pillH(ROLLE.a,' · '+K.z):pillH(ART[K.t])+' '+pillH(ROLLE[K.r]);
/* Klasse 1: nur der erste Satz und keine Prozente */
const kinD=d=>d.split(/(?<=[.!]) /)[0].replace(/,? (um|bis zu) \d+(,\d+)?[ \u00a0]%.*/,'.').replace(/\d+(,\d+)?[ \u00a0]% deines Lebens/,'etwas Leben').replace(/\d+[ \u00a0]% /g,'');
const skOpt=(id,f,r)=>{const K=SKILLS[id];return {n:K.n,cls:'skc '+RN[r||0],t:(klein()?'':rolH(K))+`<small class="wie">${K.auto?'Greift mit an':K.aura?'Wirkt von selbst':TOU.on?'Per Knopf':'Per Taste'}</small>`,d:klein()?kinD(K.d):K.d,h:(K.minus&&!klein()?`<p class="minus">⚠ ${esc(K.minus)}</p>`:'')+elPaar(id),r,f}};
function offerGem(first){if(state!=='play'||enc){later.push({t:1,f:()=>offerGem(first)});return}const ids=pickSk(first?3:2),sup=first?[]:[pickSup()];
  if(!ids.length&&!sup.length)return;
  openPick(first?'Wähle eine neue Fähigkeit':'Beute des Akt-Bosses: wähle eins','Du darfst eins behalten und setzt es gleich mit '+kn('inv')+' ein. Die anderen findest du später oder kaufst sie beim Händler.',
    ids.map(id=>skOpt(id,()=>{const w=skNeu(id);save();closePick();toast('Neue Fähigkeit: '+SKILLS[id].n+w,'#3fe0b0');soon('gems',.8)}))
    .concat(sup.map(s=>({n:SUPS[s].n+' · Verstärker',d:SUPS[s].p+'. Nachteil: '+SUPS[s].m+'.',f:()=>{newGem({s});save();closePick();toast('Neuer Verstärker: '+SUPS[s].n,'#8aa0c8')}}))))}
function soon(k,t=1.2){later.push({t,f:()=>{/* Erklärungen kommen erst, wenn es ruhig ist: kein Schrein, kein Ereignis, kein Gegner in der Nähe */if(state==='play'&&!enc&&!(evt&&evt.on)&&!enemies.some(e=>!e.dead&&!e.sleep&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<14))intro(k);else if(!C.seen[k])soon(k,1)}})}
/* Zeichenerklärung unter Logikfragen: nur die Zeichen, die gerade vorkommen */
const SIGN=[['¬','nicht'],['∧','und'],['∨','oder (auch beide)'],['⊕','entweder oder'],['→','wenn …, dann …'],['↔','genau dann, wenn']];
function signs(q){if(grund())return qPic(q);if(q.ai!==0||q.u!==1)return '';const s=q.q+q.r+q.f.join('')+q.m,L=SIGN.filter(([z,n])=>s.includes(z)&&!(z==='↔'&&/Äquivalenz/.test(q.q)));return L.length?'<span class="signs">'+L.map(([z,n])=>`<b>${z}</b> ${n}`).join('<i>·</i>')+'</span>':''}
/* Formeln brechen nicht mitten im Term um */
const frm=s=>s.replace(/ ([∧∨⊕=]) /g,'\u00a0$1\u00a0');
/* Bild zur Frage: Punktebild (Klasse 1) oder Bild aus dem Paket */
const qPic=q=>q.svg?q.svg:q.z?plusBild(q.z):q.b?`<img class="qbild" src="${esc(q.b)}" alt="" referrerpolicy="no-referrer">`:'';
const qBig=q=>q.z?'<span class="gross">'+esc(q.q)+'</span>':qH(q.q);
function openQuiz(kind){const wa=kind==='wacht',S=enc&&zone.shr[enc.si],st_=enc&&!wa?enc.stage:0,afb=kind==='asc'?2:S&&S.fails>=2&&!st_?1:stAfb(st_),/* mitten im Kampf nur Fragen mit einem Schritt */q=drawQ(afb,A,st_>0,wa?q=>!q.zw:undefined);run.asked++;
  const st=kind==='asc'?'Aufstiegsprüfung':wa?`Frage ${enc.wa.q} von 2`:(st_?'Schrein':'Wissensschrein')+(zone.shr.length>1?' '+Math.min(done+1,zone.shr.length)+' von '+zone.shr.length:'')+(st_?' · Wagnis '+st_:'');
  const ans=q.v&&q.v.a==='robo'?[q.r,...q.f].sort():shuffle([q.r,...q.f]);openPick(st+(q.afb?' · '+afbT(q.afb):''),q.q,ans.map(a=>({n:frm(a),cls:'ans',f:()=>answer(a,q,kind,ans)})));
  $('pq').innerHTML=(q.rep?'<span class="rep">↻ Zweiter Versuch: '+(q.fuer?'So eine Aufgabe hattest du schon einmal falsch. Jetzt mit neuen Zahlen.':'Diese Frage hattest du schon einmal falsch.')+'</span>':'')+qBig(q)+(q.zw?'<span class="zwh">'+ZWT+'</span>':'')+signs(q);if(kind==='quiz'||wa)gewinn()}
/* Rückmeldung direkt im Fragefenster: Lösung und eigene Antwort sind markiert, darunter steht der Merksatz. go: was danach passiert */
/* Was an der eigenen Antwort nicht stimmt, wenn sich das sicher sagen lässt: die falsche Rechenart, ein abgeschriebener Wert oder ein Begriff, der zu einer anderen Frage gehört. */
const zahlen=s=>(s.replace(/\b[A-Za-z]+\d+/g,' ').match(/\d+(?:,\d+)?/g)||[]).map(x=>+x.replace(',','.')),zText=x=>(''+Math.round(x*1000)/1000).replace('.',',');
function warum(q,mine){if(mine===q.r)return '';mine=''+mine;if(q.zw){/* Zwischenergebnis gewählt: erstes Ergebnis im Merksatz */const e=/= (\d[\d ]*(?:,\d+)?)/.exec(q.m),z=s=>+((/\d[\d ]*(?:,\d+)?/.exec(s)||[''])[0].replace(/ /g,'').replace(',','.')||NaN);return e&&z(e[1])===z(mine)?mine+' ist erst das Zwischenergebnis. Der zweite Schritt fehlt noch.':''}if(q.v&&q.v.a!=='kreis')return phWarum(q.v,phNr(mine));const m1=zahlen(mine),r1=zahlen(q.r),nr=s=>/^\d+(,\d+)?( [^\d\s]{1,7})?$/.test(s);
  if(nr(mine)&&nr(''+q.r)&&grund()){const [a,b,...x]=q.z||zahlen(q.q),m=m1[0],t=r1[0],OP=[['+','plus','zusammengezählt',(a,b)=>a+b],['−','minus','abgezogen',(a,b)=>a-b],['·','mal','malgenommen',(a,b)=>a*b],[':','geteilt','geteilt',(a,b)=>a/b]],gl=(u,v)=>Math.abs(u-v)<1e-6;
    if(b!==undefined&&!x.length){const L=v=>OP.flatMap(o=>[[a,b],[b,a]].filter(([p,s],i)=>gl(o[3](p,s),v)&&(!i||a!==b&&(o[0]==='−'||o[0]===':'))).map(([p,s])=>[o,p,s])),R_=L(t),M_=L(m),ops=new Set(R_.map(x=>x[0][0]));
      if(ops.size===1&&M_.length===1&&!ops.has(M_[0][0][0])){const [o,p,s]=M_[0];return `${mine} kommt heraus, wenn man ${o[1]} rechnet: ${zText(p)} ${o[0]} ${zText(s)}. Hier wird aber ${R_[0][0][2]}.`}
      if(ops.size===1&&M_.length===1&&ops.has(':')&&M_[0][0][0]===':')return `${mine} kommt heraus, wenn man ${zText(M_[0][1])} : ${zText(M_[0][2])} rechnet. Hier ist es andersherum.`}
    if(q.z&&Math.abs(m-t)===1)return `Fast! Es ist 1 zu ${m<t?'wenig':'viel'}.`;
    if(!q.svg&&(' '+q.q.split(/[^\wäöüÄÖÜß,]+/).join(' ')+' ').includes(' '+mine+' '))return `${mine} steht schon in der Aufgabe. Gesucht ist ein anderer Wert.`;return ''}
  /* Begriffe: Zu welcher Frage aus demselben Unterthema oder Lernbereich hätte diese Antwort gepasst? */
  if(!/[a-zäöüß]{4}/i.test(mine)||/^(ja|nein|kein|gar|gleich|nur|beide|immer|nie|alle|etwa|überall|doppelt|halb|größer|kleiner|es|sie|er)\b/i.test(mine)||mine.length>38)return '';
  const W_=PAK().LB.flatMap(l=>l.Q).filter(p=>p!==q&&p.r===mine&&p.ai===q.ai&&!p.svg&&!p.b&&!p.f.includes(q.r)&&p.q.length<110&&!/\n/.test(p.q)&&/^(Wie heißt|Wie nennt|Was ist|Was misst|Womit|In welcher Einheit|Welche[rs]? )/.test(p.q)),p=W_.find(p=>p.u===q.u)||W_[0];return p?`„${mine}“ passt zu einer anderen Frage: ${p.q}`:''}
/* Denkanstoß nach dem ersten Fehler: der Merksatz, aber nur, wenn er die Lösung nicht verrät */
const denk=q=>{const m=q.m||'',r=(''+q.r).toLowerCase();if(!m||q.mx||m.toLowerCase().includes(r)||zahlen(r).some(z=>zahlen(m).includes(z)))return '';const W=r.match(/[a-zäöüß]{5,}/g)||[];return W.some(w=>m.toLowerCase().includes(w.slice(0,5)))?'':m};
function showResult(ok,q,ans,mine,note,btn,go,wa=ok?'':warum(q,mine)){state='pick';$('pgw').hidden=true;$('pt').textContent=ok?'✓ Richtig!':'✗ Leider falsch';$('pt').className=ok?'rok':'rno';
  $('pq').innerHTML='<span class="rq">'+qH(q.q)+'</span>'+(grund()?q.sl||qPic(q):'');const t0=performance.now();offer=[{f:()=>{if(performance.now()-t0<350)return;$('pt').className='';go()}}];
  $('cards').className='cards res';$('cards').innerHTML=`<ul class="rans${ans.every(a=>frm(a).length<17)?' kurz':''}">`+ans.map(a=>`<li class="${a===q.r?'ok':a===mine?'no':''}">${a===q.r?'✓ ':a===mine?'✗ ':''}${esc(frm(a))}${a===mine&&!ok?' <small>deine Antwort</small>':''}</li>`).join('')+'</ul>'
    +(wa?`<div class="merke warum"><b>Deine Antwort</b> ${esc(wa)}</div>`:'')+(q.m&&!q.mx?`<div class="merke"><b>${ok?'Merke':'So geht es'}</b> ${esc(q.m)}</div>`:'')+(note?`<p class="rnote">${esc(note)}</p>`:'')+`<button class="card rare go" data-i="0"><kbd>1</kbd><h3>${esc(btn)}</h3></button>`}
function answer(mine,q,kind,ans){const ok=mine===q.r,rep=q.rep,chg=learn(q,ok),nt=(...a)=>a.filter(Boolean).join('\n'),res=(note,btn,go)=>showResult(ok,q,ans,mine,note,btn,go);save();
  if(kind==='asc'){
    if(ok){run.correct++;ascRight();sfx('lvl');C.xp+=Math.ceil(nextXp(C.lvl)*.15)}else sfx('wrong');return res(chg,'Weiter zur Belohnung',()=>actDone(ok))}
  if(kind==='wacht'){if(ok){run.correct++;ascRight();C.xp+=Math.ceil(nextXp(C.lvl)*.05);save();closePick();return wachtGut(q,chg)}sfx('wrong');return res(nt('Der Schrein lädt normal weiter. Halte durch!','Die Frage kommt später noch einmal.',chg),'Weiter verteidigen',()=>{closePick();P.inv=Math.max(P.inv,1.5)})}
  if(ok){run.correct++;ascRight();sfx('lvl');C.xp+=Math.ceil(nextXp(C.lvl)*.05);const up=enc.stage>0?heatUp():'';return res(nt(rep&&'Beim zweiten Versuch gewusst: Die Frage ist aus „Noch üben“ gestrichen.',up,chg),'Weiter: '+(enc.stage?'stärkere Wächter':'Wächter')+' besiegen',()=>{closePick();startWave()})}
  sfx('wrong');const later_='Die Frage kommt später noch einmal. Bis dahin steht sie im Kodex unter „Noch üben“.';
  const S=zone.shr[enc.si];if(!enc.stage){S.fails++;S.phq=S.plq=0}
  if(enc.stage===0&&!enc.retry){enc.retry=1;return res(nt('Der Schrein gibt dir eine zweite Chance mit einer anderen Frage'+(S.fails>=2?' (★ Grundwissen)':'')+'.',later_,chg),'Zweite Frage',()=>openQuiz('quiz'))}
  if(enc.stage===0)return res(nt('Der Schrein erlischt kurz und leuchtet gleich wieder auf, dann mit Fragen zum Grundwissen (★). Die Beute wartet dort weiter auf dich. Ein paar Gegner kriechen heraus.',later_),'Kämpfen',shrFail());
  const lost=enc.gold,li=enc.gems.length+enc.orbs.length;shrineDone(enc.si);endEnc();
  res(nt('Der Schatz ist verloren (drei Karten, '+lost+' Gold'+(li?' und '+li+(li===1?' weiterer Schatz':' weitere Schätze'):'')+'). Der Schrein bleibt gereinigt.',later_,chg),'Weiter',closePick)}
/* Schrein verpasst: Er erlischt, ein paar Gegner kommen, nach 5 Sekunden steht er wieder da */
function shrFail(){const {x,z,si}=enc;endEnc();return ()=>{closePick();for(let i=0;i<2+Math.min(A,2);i++){const m=spawn(poolType(),0,false,{x:P.x+rand(-10,10),z:P.z+rand(-10,10)});m.add=1}later.push({t:5,f:()=>spawnShrine('quiz',x,z,si)})}}
/* Ergebnis nach dem Akt-Boss in einem einzigen Fenster: Aufstiegsprüfung, Beute und die Wahl einer Fähigkeit. Danach öffnet sich das Portal ins Lager. */
function actDone(ok){const L=[],first=!!run.gemFirst;
  if(ok&&C.exam[A]===1){C.gold+=150;L.push('✔ Aufstiegsprüfung bestanden: +150 Gold. Den Punkt für Akt '+(A+1)+' hattest du schon.')}
  else if(ok){C.exam[A]=1;L.push(kurzT('✔ Prüfung bestanden: Du darfst dir ein besonders starkes Talent aussuchen ('+kn('tree')+', „Aufstieg“).','Super! Du hast einen Extra-Punkt für deine Talente.'))}
  else if(C.exam[A]===1)L.push(klein()?'Das üben wir noch.':'✘ Diesmal nicht bestanden. Deinen Aufstiegspunkt für Akt '+(A+1)+' behältst du natürlich.');
  else{C.exam[A]=-1;L.push(kurzT('Aufstiegsprüfung noch nicht bestanden. Nach dem nächsten Gebiet darfst du sie wiederholen ('+kn('tree')+', „Aufstieg“).','Die Aufgabe üben wir noch.'))}
  if(run.stone&&!klein())L.push('Dazu ein Wissensstein: '+run.stone.t.split('.')[0]+'.');
  const ids=pickSk(first?3:2),sup=first?[]:[pickSup()],fin=()=>{closePick();openPortal();save()};
  if(ids.length)L.push(klein()?'Such dir eine neue Kraft aus.':first?'Wähle deine erste neue Fähigkeit.':'Wähle eins davon. Ein Verstärker verändert eine Fähigkeit, die du schon hast.');C.seen.gems=1;run.gemFirst=0;save();
  const opts=ids.map(id=>skOpt(id,()=>{const w=skNeu(id);fin();toast('Neue Fähigkeit: '+SKILLS[id].n+(w||' · '+kn('inv')+' zum Einsetzen'),'#3fe0b0')},1))
    .concat(ids.length?sup.map(s=>({n:SUPS[s].n+' · Verstärker',d:SUPS[s].p+(klein()?'.':'. Nachteil: '+SUPS[s].m+'.'),f:()=>{newGem({s});fin();toast('Neuer Verstärker: '+SUPS[s].n+' · '+kn('inv')+' zum Einsetzen','#8aa0c8')}})):[]);
  openPick('Akt '+(A+1)+' geschafft!',L.join('\n\n'),opts.length?opts:[{n:'Weiter zum Portal',r:2,f:fin}])}

/* ---------- Schreine zum Anfassen: Zeilen ordnen, Fehler suchen, einen Weg ablaufen ----------
   Sie ersetzen etwa jede zweite erste Frage. Wagnisse bleiben Fragen. Inhalte: TASKS in data.js, die Wege werden hier jedes Mal neu ausgewürfelt.
   Wie bei den Fragen gibt es einen zweiten Versuch. Wer auch den verpasst, bekommt danach eine Frage zum Grundwissen. */
const TKN={ord:'Reihenfolge',err:'Fehlersuche',weg:'Weg ablaufen',wacht:'Schrein verteidigen',hol:'Zehnerfeld',versuch:'Versuch'},
  /* Schreine bleiben einfach: '' eine Frage, wacht den Schrein verteidigen, ord und err kurze Aufgaben im Fenster. Aufgaben zum Herumlaufen gibt es nur bei den Bossen. */
  TKSEQ=['wacht','','ord','wacht','','err'];
let tk=null,tkForce=null;/* tkForce: nur für Tests, '' = immer Fragen */
/* Klasse 1: Aufgaben über 10 kommen erst, wenn acht verschiedene bis 10 geschafft sind und die letzte Antwort stimmte. Wer nur „11 bis 20“ gewählt hat, bekommt sie sofort. */
const themaAn=(i,u)=>focusOn()?(C.focus.lb||[]).includes(i)||(C.focus.sub||[]).includes(i+'.'+u):lbAkt(A).includes(i),
  plus10=()=>!!PAK().plus&&themaAn(0,0)&&((C.hist||[]).slice(-1)[0]===0||PAK().LB[0].Q.filter(q=>!q.u&&C.box[q.id]>0).length<8),
  tkIn=(i,u)=>themaAn(i,u)&&!(u===1&&plus10()),
  /* mech: eigene Aufgaben des Fachs im Gelände. Der Eintrag sagt, welche Fragen des Pakets dafür taugen. */mech=()=>PAK().mech||{},
  tkAll=k=>mech()[k]?focusQs().filter(mech()[k]).slice(0,1):k==='hol'||k==='versuch'?[]:k==='sam'?PAK().LB.flatMap((l,i)=>l.S.filter(t=>tkIn(i,t.u))):k==='weg'?grund()?/* mech.wege: [Weg, Lernbereich, Unterthema, Stufe] */(mech().wege||[]).filter(([,i,u])=>tkIn(i,u)).map(([w,,u,afb])=>({...WEGE.find(x=>x.id===w),u,afb})):WEGE.filter(w=>tkIn(AKT[w.lb],w.u)):PAK().LB.flatMap((l,i)=>l.T.filter(t=>t.k===k&&tkIn(i,t.u)));
/* Welche Art ist dran? Der allererste Schrein stellt immer eine Frage. Gibt es zum Thema nichts zum Ordnen oder Suchen, kommt auch eine Frage. */
const phArten=()=>new Set(focusQs().filter(mech().versuch).map(q=>q.v.a));
function tkKind(S){if(S.fails>=2)return '';if(tkForce!==null)return tkForce;if(S.tk!==undefined)return S.tk;if(!C.qN)return '';C.tkN=C.tkN||0;let k=TKSEQ[C.tkN++%TKSEQ.length];
  if((k==='ord'||k==='err')&&!tkAll(k).length)k=tkAll(k==='ord'?'err':'ord').length?k==='ord'?'err':'ord':'';return S.tk=k}
/* C.tk[id]=[gewusst, zuletzt]: erst Verpatztes, dann Neues der passenden Stufe, dann das, was am längsten nicht dran war */
function tkDraw(k,afb,not){const all=tkAll(k),M=C.tk=C.tk||{},le=all.filter(t=>t.afb<=afb&&t.id!==not),L=le.length?le:all.filter(t=>t.id!==not).length?all.filter(t=>t.id!==not):all,
  sc=t=>M[t.id]?(M[t.id][0]?100+M[t.id][1]:0):20-t.afb*3+R();const t=[...L].sort((a,b)=>sc(a)-sc(b))[0];M[t.id]=[M[t.id]?M[t.id][0]:0,C.tkC=(C.tkC||0)+1];return t}
/* ---------- So geht das ----------
   Kommt eine Mechanik zum ersten Mal, hält das Spiel an und erklärt sie in zwei bis drei Schritten. Nach einer nicht geschafften Aufgabe kommt die Erklärung beim nächsten Mal noch einmal.
   Pakete ergänzen eigene Texte in mech.wie: {n Name, s [Schritte], m Regel, b Beispiel} */
const WIE={wacht:{n:'Schrein verteidigen',s:['Gegner greifen den Schrein an. Besiege sie, bevor sie ihn erreichen.','Zwischendurch stellt der Schrein zwei Fragen. Dafür hält das Spiel an.','Richtig: Eine Druckwelle trifft alle Gegner, und der Schrein ist schneller fertig.']},
  weg:{n:'Weg ablaufen',s:['Stell dich kurz auf eine Platte, dann zählt sie als Schritt.','Oben links stehen die Aufgabe und eine kleine Karte.']},
  ord:{n:'Reihenfolge',s:['Tippe die Teile in der richtigen Reihenfolge an.','Tippst du ein Teil rechts an, kommt es zurück.','Ist etwas falsch, bleibt der richtige Anfang stehen.']},
  err:{n:'Fehlersuche',s:['In einer Zeile steckt ein Fehler. Wähle sie aus.','Wähle danach, wie die Zeile richtig heißt.']},
  hol:{n:'Zehnerfeld',s:['Blaue Felder sind schon da.','Hol so viele gelbe Kristalle, wie dazukommen.','Bleib dann im gelben Kreis stehen, bis er voll ist.']}},
  WIES={plat:'Stell dich auf die Platte mit der richtigen Antwort.',sam:'Bleib kurz auf allem stehen, was passt.',ord:'Lauf die Platten in der richtigen Reihenfolge ab.',paar:'Stell dich nacheinander auf zwei Werte, die zusammen das Ziel ergeben.'};
let wieAn=true;
function zeigWie(k,go,w=(mech().wie||{})[k]||WIE[k],ende=klein()?'Klappt es nicht gleich, darfst du es noch einmal versuchen.':'Nach dem ersten Fehler hast du noch einen Versuch.'){if(!wieAn||!w||C.seen['w_'+k])return go();C.seen['w_'+k]=1;save();
  openPick('So geht das: '+w.n,'',[{n:'Los geht’s',r:2,f:()=>{closePick();go()}}]);$('pq').innerHTML=`<ol class="wie">${w.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`+(w.m?`<div class="merke"><b>Das brauchst du</b> ${esc(w.m)}${w.b?`<small>Beispiel: ${esc(w.b)}</small>`:''}</div>`:'')+`<p class="wiee">${esc(ende)}</p>`}
const wieNeu=k=>{delete C.seen['w_'+k]};
function openShrine(){const S=zone.shr[enc.si],k=tkKind(S);if(!k)return openQuiz('quiz');if(k==='wacht')return zeigWie(k,wachtStart,undefined,'Eine falsche Antwort ist nicht schlimm: Der Schrein braucht dann nur etwas länger.');const t=tkDraw(k,stAfb(0));zeigWie(t.k,()=>openTask(t))}
const tkTitle=t=>'Wissensschrein'+(zone.shr.length>1?' '+Math.min(done+1,zone.shr.length)+' von '+zone.shr.length:'')+' · '+TKN[t.k]+' · '+AFBN[t.afb].split(' ')[0];
function openTask(t){run.asked++;const id=t.z.map((_,i)=>i);let pool=id;if(t.k==='ord')do pool=shuffle([...id]);while(pool.every((x,i)=>x===i));
  tk={t,n:0,pool,sol:[],lock:0,step:1,out:[],msg:''};openPick(tkTitle(t),t.q,[]);gewinn();tkShow()}
/* Klasse 1: kleines Punktebild zu „3 + 4“ */const plusKl=x=>{const m=PAK().plus&&/^(\d+) \+ (\d+)$/.exec(x);return m?plusBild([+m[1],+m[2]]):''};
/* Beide Fenster neu zeichnen. Alles ist ein Knopf mit data-i, damit Maus, Finger und Zifferntasten gleich funktionieren. */
function tkShow(){const {t}=tk,c=t.c?' code':'',O=[],btn=(x,cls,f,kb)=>{O.push({f});return `<button class="card tkl${cls}" data-i="${O.length-1}">${kb?`<kbd>${O.length}</kbd>`:''}<span>${esc(x)}</span>${plusKl(x)}</button>`};let h='';
  if(t.k==='ord'){const full=!tk.pool.length;
    const P_=tk.pool.map(i=>btn(t.z[i],c,()=>{tk.pool.splice(tk.pool.indexOf(i),1);tk.sol.push(i);tk.msg='';sfx('pick');tkShow()},1)).join('');
    const S_=t.z.map((_,j)=>{const i=tk.sol[j];return i===undefined?`<div class="tkl leer">${j+1}</div>`:j<tk.lock?`<div class="tkl ok${c}"><b>✓</b><span>${esc(t.z[i])}</span></div>`:btn(t.z[i],c+' set',()=>{tk.sol.splice(j,1);tk.pool.push(i);sfx('pick');tkShow()})}).join('');
    h=`<div class="tkw"><div><h4>${full?'Alles einsortiert':'Tippe an, was als Nächstes kommt'}</h4>${P_||'<p class="tkh">Zum Ändern rechts eine Zeile antippen, dann kommt sie zurück.</p>'}${full?btn('Prüfen',' go rare',tkCheck):''}</div><div><h4>Deine Reihenfolge</h4>${S_}</div></div>`;if(full)O.enter=O.length-1}
  else if(tk.step===1)h=`<div class="tke">${t.z.map((z,i)=>tk.out.includes(i)?`<div class="tkl ok${c}"><b>✓</b><span>${esc(z)}</span></div>`:btn(z,c,()=>i===t.x?(sfx('item'),t.f?(tk.step=2,tk.opt=shuffle([t.r,...t.f]),tk.out=[],tk.msg='✓ Gefunden! Wie muss die Zeile richtig heißen?',tkShow()):tkEnd(true)):tkMiss(i),1)).join('')}</div>`;
  else h=`<div class="tke">${t.z.map((z,i)=>`<div class="tkl${c}${i===t.x?' no':''}"><span>${esc(z)}</span></div>`).join('')}</div><div class="tke fix">${tk.opt.map((z,i)=>tk.out.includes(i)?`<div class="tkl no${c}"><b>✗</b><span>${esc(z)}</span></div>`:btn(z,c,()=>z===t.r?tkEnd(true):tkMiss(i),1)).join('')}</div>`;
  offer=O;$('cards').className='cards task'+(t.k==='err'&&tk.step===2?' zwei':'');$('cards').innerHTML=(tk.msg?`<p class="tkm${tk.msg[0]==='✓'?' ok':''}">${esc(tk.msg)}</p>`:'')+h}
/* falsche Zeile angeklickt: beim ersten Mal ausschließen und weiter, beim zweiten Mal Lösung zeigen */
function tkMiss(i){sfx('wrong');if(tk.n++)return tkEnd(false);tk.out.push(i);tk.msg=tk.step===1?'Diese Zeile stimmt. Prüfe die anderen Zeilen einzeln. Du hast noch einen Versuch.':'So wird es nicht richtig. Du hast noch einen Versuch.';tkShow()}
function tkCheck(){const {t,sol}=tk,ways=[t.z.map((_,i)=>i),...(t.alt||[])],pre=Math.max(...ways.map(w=>{let n=0;while(n<w.length&&w[n]===sol[n])n++;return n}));if(pre===t.z.length)return tkEnd(true);
  sfx('wrong');if(tk.n++)return tkEnd(false);tk.lock=pre;tk.pool=shuffle(sol.slice(pre));tk.sol=sol.slice(0,pre);
  tk.msg=pre?(pre===1?'Die erste Zeile stimmt':'Die ersten '+pre+' Zeilen stimmen')+' schon. Du hast noch einen Versuch.':'Schon die erste Zeile passt noch nicht. Du hast noch einen Versuch.';if(PAK().plus){const w=t.z[sol[pre]],n=w.split('+').reduce((a,b)=>a+ +b,0);tk.msg+=` ${w} = ${n}. Findest du ein kleineres Ergebnis?`}else if(klein()&&tk.t.m)tk.msg+=' '+tk.t.m;tkShow()}
function tkEnd(ok){const {t}=tk,c=t.c?' code':'';let h;
  if(t.k==='ord')h=t.z.map((z,i)=>`<div class="tkl ok${c}"><b>${i+1}</b><span>${esc(z)}</span></div>`).join('');
  else h=t.z.map((z,i)=>i===t.x?`<div class="tkl no${c}"><b>✗</b><span>${esc(z)}</span></div><div class="tkl ok${c}"><b>✓</b><span>${esc(t.r)}</span></div>`:`<div class="tkl${c}"><b> </b><span>${esc(z)}</span></div>`).join('');
  tk=null;tkDone(t,ok,'<div class="tke">'+h+'</div>',t.k==='err'?{q:t.q,r:t.r.trim(),m:t.m}:null)}
/* gemeinsamer Abschluss: Ergebnis mit Lösung und Merksatz, danach Wächter oder erloschener Schrein */
function tkBook(t,ok){const a=adj();C.hist=(C.hist||[]).concat(ok?1:0).slice(-8);{const M=C.tk=C.tk||{};M[t.id]=[ok?1:0,M[t.id]?M[t.id][1]:C.tkC||0]}const b=adj(),chg=b===a?'':b>a?'Es läuft gut: Die nächsten Aufgaben werden etwas schwerer.':'Die nächsten Aufgaben werden etwas leichter.';return chg}
function tkDone(t,ok,h,wrong){const S=zone.shr[enc.si],chg=tkBook(t,ok);
  let go,note,btn;if(ok){run.correct++;ascRight();sfx('lvl');C.xp+=Math.ceil(nextXp(C.lvl)*.05);note=chg;btn='Weiter: Wächter besiegen';go=()=>{closePick();startWave()}}
  else{wieNeu(t.k);sfx('wrong');if(wrong)run.wrong.push(wrong);S.fails=Math.max(2,S.fails+1);go=shrFail();btn='Kämpfen';note='Der Schrein erlischt kurz und leuchtet gleich wieder auf, dann mit einer Frage zum Grundwissen (★). Ein paar Gegner kriechen heraus.'}
  save();state='pick';const t0=performance.now();offer=[{f:()=>{if(performance.now()-t0<350)return;$('pt').className='';go()}}];$('pick').hidden=false;document.exitPointerLock?.();
  $('pgw').hidden=true;$('pt').textContent=ok?'✓ Geschafft!':'✗ Leider nicht geschafft';$('pt').className=ok?'rok':'rno';$('pq').innerHTML='<span class="rq">'+(ok?'So ist es richtig:':'So wäre es richtig gewesen:')+'</span>';
  $('cards').className='cards res task';$('cards').innerHTML=h+`<div class="merke"><b>Merke</b> ${esc(t.m)}</div>`+(note?`<p class="rnote">${esc(note)}</p>`:'')+`<button class="card rare go" data-i="0"><kbd>1</kbd><h3>${btn}</h3></button>`}

/* ---- Wege: Knoten sind Bodenplatten, eine halbe Sekunde darauf stehen zählt als Schritt ----
   N Knoten {u,v (Meter nach rechts und nach vorn), l Beschriftung, h verdeckt}, E Kanten {a,b,l,d gerichtet},
   seq = verlangte Folge von Knoten, free = Weg frei wählbar, die Summe der Kanten muss am kleinsten sein. */
const WTREE=[[0,0],[-4.6,5],[4.6,5],[-7,10],[-2.4,10],[2.4,10],[7,10]],WGR=[[0,0],[-5.2,4.6],[5.2,4.6],[0,7.4],[-5.2,10.8],[5.2,10.8],[0,15]],WGE=[[0,1],[0,2],[1,3],[2,3],[1,4],[2,5],[3,4],[3,5],[4,6],[5,6]],
  wTree=(l,el)=>({N:WTREE.map(([u,v],i)=>({u,v,l:l[i]})),E:[1,2,3,4,5,6].map(b=>({a:(b-1)>>1,b,l:el[(b-1)%2]}))}),wLeaf=i=>[0,(i-1)>>1,i];
/* alle Wege von 0 zum letzten Knoten, der billigste zuerst */
function wPaths(n,E){const out=[],go=(p,c)=>{const k=p[p.length-1];if(k===n-1)return out.push({p,c});for(const e of E){const j=e.a===k?e.b:e.b===k?e.a:-1;if(j>=0&&!p.includes(j))go([...p,j],c+e.w)}};go([0],0);return out.sort((a,b)=>a.c-b.c)}
function wGraph(names,unit){for(;;){const E=WGE.map(([a,b])=>{const w=rint(1,9);return {a,b,w,l:w+unit}}),L=wPaths(7,E),[x,y]=L;if(x.c===y.c||y.c-x.c>3)continue;
    /* Der gierige Weg (immer die billigste Leitung) darf nicht schon die Lösung sein */
    const g=[0];while(g[g.length-1]!==6){const k=g[g.length-1],c=E.map(e=>({j:e.a===k?e.b:e.b===k?e.a:-1,w:e.w})).filter(o=>o.j>=0&&!g.includes(o.j)).sort((p,q)=>p.w-q.w)[0];if(!c)break;g.push(c.j)}
    if(g.join()===x.p.join())continue;return {free:1,N:WGR.map(([u,v],i)=>({u,v,l:names[i]})),E,seq:x.p,best:x.c,unit}}}
const WEGE=[
  {id:'w00',lb:0,u:0,afb:1,m:'Ein Codebaum wird von der Wurzel bis zum Blatt gelesen. Kein Code ist der Anfang eines anderen, deshalb braucht man keine Trennzeichen.',
   g(){const L=shuffle([...'ADEINRST']).slice(0,4),a=rint(3,6);let b=rint(3,6);while(b===a)b=rint(3,6);const bit=i=>(i>4?'1':'0')+(i%2?'0':'1');
    return {...wTree(['•','','',...L],['0','1']),q:`Ein Codebaum: links steht 0, rechts steht 1. Lauf die Bits ${bit(a)}${bit(b)} ab und lies so zwei Buchstaben.`,hint:`Bits ${bit(a)} ${bit(b)} · nach jedem Buchstaben zurück zur Wurzel`,seq:[...wLeaf(a),...wLeaf(b)],back:1,sol:`${bit(a)} = ${L[a-3]}, ${bit(b)} = ${L[b-3]}`,why:(c,n)=>c<3?`Hier war nicht die ${n%2?0:1} an der Reihe.`:'Nach einem Buchstaben geht es an der Wurzel weiter.'}}},
  {id:'w11',lb:1,u:1,afb:2,m:'Die binäre Suche prüft immer die Mitte des Bereichs, in dem der Wert noch liegen kann: m = (l + r) // 2.',
   g(){const S=new Set();while(S.size<7)S.add(rint(3,95));const V=[...S].sort((a,b)=>a-b),i=pick([0,2,4,6]),seq=[];let l=0,r=6;for(;;){const m=l+r>>1;seq.push(m);if(m===i)break;m<i?l=m+1:r=m-1}
    return {any:1,N:V.map((v,k)=>{const w=(k-3)*.47;return {u:Math.sin(w)*10,v:Math.cos(w)*10-1,l:k+': '+v}}),E:[],seq,start:-1,q:`Binäre Suche nach ${V[i]}. Auf den Platten stehen Stelle und Wert, zum Beispiel „3: ${V[3]}“. Lauf die Platten ab, die die binäre Suche der Reihe nach prüft, bis sie ${V[i]} findet.`,hint:`Gesucht: ${V[i]} · m = (l + r) // 2`,sol:'Geprüfte Stellen: '+seq.map(k=>k+' ('+V[k]+')').join(' → '),
      why:(c,n,st)=>st?`Der Suchbereich geht noch über mehrere Stellen. Die Mitte davon ist dran, nicht Stelle ${n}.`:'Die binäre Suche beginnt in der Mitte der ganzen Liste.'}}},
  {id:'w21',lb:2,u:1,afb:1,m:'Im binären Suchbaum geht es für kleinere Werte nach links und für größere nach rechts. So braucht man höchstens so viele Schritte, wie der Baum Ebenen hat.',
   g(){const S=new Set();while(S.size<7)S.add(rint(3,95));const V=[...S].sort((a,b)=>a-b),W=[3,1,5,0,2,4,6].map(k=>V[k]),i=rint(3,6),o=wTree(W.map(String),['','']);o.N.forEach((n,k)=>n.h=k>0);
    return {...o,seq:wLeaf(i),q:`Finde die ${W[i]} in diesem binären Suchbaum. Die Werte sind verdeckt: Eine Platte zeigt ihren Wert erst, wenn du auf ihr stehst.`,hint:'Gesucht: '+W[i],sol:wLeaf(i).map(k=>W[k]).join(' → '),why:c=>`${W[i]} ist ${W[i]<W[c]?'kleiner':'größer'} als ${W[c]}, also geht es ${W[i]<W[c]?'links':'rechts'} weiter.`}}},
  {id:'w22',lb:2,u:2,afb:2,m:'Der kürzeste Weg hat die kleinste Summe der Kantengewichte. Immer nur die nächste kurze Kante zu nehmen, reicht nicht aus.',
   g(){return {...wGraph(['S','A','B','C','D','E','Z'],''),q:'Finde den kürzesten Weg von S nach Z. Die Zahlen an den Kanten sind ihre Längen. Entscheidend ist die Summe, nicht die Zahl der Kanten.',hint:'Von S nach Z, kleinste Summe'}}},
  {id:'w41',lb:4,u:1,afb:2,m:'Ein DEA liest ein Zeichen nach dem anderen. Zu jedem Zustand und Zeichen gibt es genau einen Übergang.',
   g(){const N=[0,1,2,3,4].map(i=>({u:-Math.sin(i/5*TAU)*6.8,v:6.8-Math.cos(i/5*TAU)*6.8,l:'q'+i})),sw=N.map(()=>R()<.5),to=(i,c)=>(i+((c==='a')!==sw[i]?1:2))%5,E=N.flatMap((_,i)=>['a','b'].map(c=>({a:i,b:to(i,c),l:c,d:1})));let w,seq;
    do{w=[...Array(5)].map(()=>pick(['a','b'])).join('');seq=[0];for(const c of w)seq.push(to(seq[seq.length-1],c))}while(!/a/.test(w)||!/b/.test(w));const F=shuffle([0,1,2,3,4]).slice(0,2);F.forEach(i=>N[i].f=1);const e=seq[5];
    return {N,E,seq,q:`Ein endlicher Automat startet in q0. Lies das Wort ${w}: Folge für jedes Zeichen dem passenden Pfeil.`,hint:s=>`Wort: ${[...w].map((c,i)=>i===s?`<u>${c}</u>`:c).join(' ')}`,sol:seq.map(i=>'q'+i).join(' → ')+`. q${e} ist ${F.includes(e)?'ein':'kein'} Endzustand (doppelter Rand), das Wort wird ${F.includes(e)?'':'nicht '}akzeptiert`,why:(c,n,s)=>`In q${c} führt das Zeichen ${w[s-1]} nicht nach q${n}.`}}},
  {id:'w50',lb:5,u:0,afb:2,m:'Router wählen den Weg mit den geringsten Gesamtkosten. Das ist nicht immer der mit den wenigsten Stationen.',
   g(){return {...wGraph(['PC','R1','R2','R3','R4','R5','Server'],' ms'),q:'Bring das Paket vom PC zum Server. An jeder Leitung steht ihre Laufzeit in Millisekunden. Nimm den Weg mit der kürzesten Gesamtzeit.',hint:'Vom PC zum Server, kleinste Gesamtzeit'}}},
  {id:'w81',lb:8,u:1,afb:1,m:'Ein Entscheidungsbaum prüft an jedem Knoten ein Merkmal. Das Blatt am Ende ist die Vorhersage.',
   g(){const [k,rows]=pick([
      [['Link?','Bekannt?','!-Zeichen > 3?','okay','Spam','Spam','okay'],()=>{const l=R()<.5,b=R()<.5,n=rint(0,7);return [`Link ${l?'ja':'nein'}, Absender ${b?'bekannt':'unbekannt'}, ${n} Ausrufezeichen`,l,l?b:n>3]}],
      [['Regen?','Wind > 30?','Weg > 5 km?','Bus','Schirm','Rad','zu Fuß'],()=>{const r=R()<.5,w=pick([10,20,30,45,60]),k=pick([1,3,5,8,12]);return [`Regen ${r?'ja':'nein'}, Wind ${w} km/h, Weg ${k} km`,r,r?w>30:k>5]}],
      [['> 100 g?','Rund?','Rot?','Apfel','Birne','Kirsche','Traube'],()=>{const g=pick([5,8,100,140,180]),r=R()<.5,t=R()<.5;return [`${g} g, ${r?'rund':'länglich'}, ${t?'rot':'grün'}`,g>100,g>100?r:t]}]]),leaf=x=>3+(x[1]?0:2)+(x[2]?0:1);let a=rows(),b=rows();while(leaf(b)===leaf(a))b=rows();const la=leaf(a),lb_=leaf(b);
    return {...wTree(k,['ja','nein']),seq:[...wLeaf(la),...wLeaf(lb_)],back:1,q:`Ein Entscheidungsbaum: links geht es bei ja weiter, rechts bei nein. Ordne nacheinander zwei Datensätze ein:\n1. ${a[0]}\n2. ${b[0]}`,hint:s=>s<4?'1. '+a[0]:'2. '+b[0]+(s===3?' (zurück zur Wurzel)':''),sol:`1. ${k[la]}, 2. ${k[lb_]}`,why:(c,n)=>c<3?`„${k[c]}“ ist hier mit ${n%2?'nein':'ja'} zu beantworten.`:'Der nächste Datensatz beginnt wieder an der Wurzel.'}}}];
const wegOn=()=>!!(enc&&enc.walk);
/* Platz suchen: Der Weg beginnt bei dir und zeigt in die Richtung, in der am wenigsten im Weg steht */
function wegStart(t,w,n=0){let best=null;const f0=Math.atan2(-Math.sin(P.yaw),-Math.cos(P.yaw)),V=Math.max(...w.N.map(q=>q.v));
  for(let i=0;i<24;i++)for(const back of [0,V*.35,V*.7]){const a=f0+i*TAU/24,s=Math.sin(a),c=Math.cos(a),pos=w.N.map(q=>({x:P.x+(q.v-back)*s-q.u*c,z:P.z+(q.v-back)*c+q.u*s}));let k=Math.min(i,24-i)*.12+back*.08;
    for(const p of pos){k+=9*Math.max(0,Math.abs(p.x)-(AX-2.5))+9*Math.max(0,Math.abs(p.z)-(AZ-2.5))+3*evObs(p.x,p.z,1.2);}
    for(const e of w.E)for(const f of [.35,.65])k+=.7*evObs(pos[e.a].x+(pos[e.b].x-pos[e.a].x)*f,pos[e.a].z+(pos[e.b].z-pos[e.a].z)*f,.7);
    if(!best||k<best.k)best={k,pos}}
  const g=new T.Group();scene.add(g);const W=enc.walk={t,w,n,g,path:w.start===-1?[]:[0],cost:0,hold:-1,holdT:0,msg:'',msgT:0,cx:best.pos.reduce((s,p)=>s+p.x,0)/best.pos.length,cz:best.pos.reduce((s,p)=>s+p.z,0)/best.pos.length};
  const y=(x,z,h=.12)=>ht(x,z)+h;
  for(const e of w.E){const p=best.pos[e.a],q=best.pos[e.b],dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz),r=Math.atan2(dx,dz);e.ms=[];
    for(let i=0;i<6;i++){const f=(1.3+(L-2.6)*(i+.5)/6)/L,x=p.x+dx*f,z=p.z+dz*f,m=new T.Mesh(BOX,TMAT(0x9fe3ff,.75));m.scale.set(.2,.04,(L-2.6)/6+.02);m.position.set(x,y(x,z,.1),z);m.rotation.y=r;m.renderOrder=2;g.add(m);e.ms.push(m)}
    if(e.d){const f=(L-1.75)/L,x=p.x+dx*f,z=p.z+dz*f,m=new T.Mesh(new T.CircleGeometry(.62,3),TMAT(0x9fe3ff,.95));m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,r-Math.PI/2,0);m.position.set(x,y(x,z,.13),z);m.renderOrder=2;g.add(m)}
    if(e.l){const f=e.d?.36:.5,x=p.x+dx*f,z=p.z+dz*f;wegLab(g,e.l,x,y(x,z,.7),z,.85,'#ffe58a','#0b1622d0')}}
  w.N.forEach((q,i)=>{const {x,z}=best.pos[i];q.x=x;q.z=z;evClean(x,z,.7);const h=y(x,z);q.r=evFlat(g,new T.RingGeometry(1.2,1.4,36),q.f?0xf2c14e:0xffffff,.95,h+.03,x,z);if(q.f)evFlat(g,new T.RingGeometry(1.55,1.7,36),0xf2c14e,.95,h+.03,x,z);q.p=evFlat(g,new T.CircleGeometry(1.2,36),0x16324a,.8,h,x,z);q.fl=evFlat(g,new T.CircleGeometry(1.15,36),0xffffff,.55,h+.02,x,z);q.fl.scale.setScalar(.001);wegSign(q,h)});
  wegPaint()}
function wegLab(g,t,x,y,z,k,c,bg){const l=label(t,c,Math.max(56,t.length*19+30),bg);l.scale.multiplyScalar(k);l.position.set(x,y,z);l.renderOrder=6;g.add(l);return l}
function wegSign(q,h){if(q.s){q.s.parent.remove(q.s);q.s.material.map.dispose();q.s.material.dispose()}q.sy=h===undefined?q.sy:h+1.5;q.s=q.h||q.l?wegLab(enc.walk.g,q.h?'?':q.l,q.x,q.sy,q.z,1.2,'#ffffff','#1b4a70e6'):null}
function wegClear(){if(enc&&enc.walk){evFree(enc.walk.g);enc.walk=null}}
const wegEdge=(w,a,b)=>w.E.find(e=>e.a===a&&e.b===b||!e.d&&e.b===a&&e.a===b);
function wegPaint(){const W=enc.walk,{w,path}=W,c=path[path.length-1];w.N.forEach((q,i)=>{q.p.material.color.setHex(i===c?0x3fe0b0:path.includes(i)?0x7a5cff:0x16324a);q.p.material.opacity=i===c||path.includes(i)?.95:.8});
  for(const e of w.E){const on=path.some((n,i)=>i&&(path[i-1]===e.a&&n===e.b||!e.d&&path[i-1]===e.b&&n===e.a));e.on=on;for(const m of e.ms){m.material.color.setHex(on?0xb79bff:0x9fe3ff);m.scale.x=on?.42:.2}}}
function wegSay(t){enc.walk.msg=t;enc.walk.msgT=tA+5}
function wegStep(n){const W=enc.walk,{w,path}=W,c=path.length?path[path.length-1]:-1,q=w.N[n];if(n===c)return;
  if(w.free){if(n===path[path.length-2]){path.pop();W.cost-=wegEdge(w,c,n).w;sfx('pick');return wegPaint()}if(n===0){W.path=[0];W.cost=0;sfx('pick');return wegPaint()}
    const e=wegEdge(w,c,n);if(!e)return wegSay(`Von ${w.N[c].l} nach ${q.l} gibt es keine Verbindung.`);path.push(n);W.cost+=e.w;sfx('zap');wegPaint();ring(q.x,q.z,2.4,0x9fe3ff,.35,true);if(n===w.N.length-1)wegEnd(W.cost===w.best);return}
  if(!w.any&&!(w.back&&c>=3&&n===0)&&!wegEdge(w,c,n))return wegSay(q.h||w.N[c]&&w.N[c].h?'Dorthin führt von hier keine Kante.':`Von ${w.back&&c===0?'der Wurzel':w.N[c].l} führt hier kein ${w.E.some(e=>e.d)?'Pfeil':'Weg'} hin.`);
  if(n!==w.seq[path.length])return wegEnd(false,w.why(c,n,path.length));
  path.push(n);sfx('zap');ring(q.x,q.z,2.4,0x9fe3ff,.35,true);if(q.h){q.h=0;wegSign(q)}wegPaint();if(path.length===w.seq.length)wegEnd(true)}
/* Ende eines Versuchs. Danach wird neu gewürfelt, sonst müsste man nur die andere Platte nehmen. */
function wegEnd(ok,why){const W=enc.walk,{t,w}=W,nm=p=>p.map(i=>w.N[i].l).join(' → '),S=w.free?`Kürzester Weg: ${nm(w.seq)} mit ${w.best}${w.unit}.`:w.sol+'.';w.N.forEach(q=>q.h=0);
  wegClear();if(ok){const c=new V3(P.x,P.gy+1,P.z);spark(c,0x9fe3ff,36,5,{life:.6});tkBook(t,true);return verGut(S+' '+t.m)}
  if(!W.n)tkBook(t,false);shd.vn=W.n;verFehl(W,(why||`Dein Weg kostet ${W.cost}${w.unit}, es geht noch kürzer.`)+' '+S,()=>{if(shd&&shd.m==='weg'&&enc){wegStart(t,t.g(),W.n);verWeich()}})}
/* kleine Karte als SVG, vorn ist oben */
function wegMap(w,path,sol){const us=w.N.map(q=>q.u),vs=w.N.map(q=>q.v),K=15,x0=Math.min(...us),y1=Math.max(...vs),px=u=>((u-x0)*K+34).toFixed(1),py=v=>((y1-v)*K+20).toFixed(1),WW=(Math.max(...us)-x0)*K+68,HH=(y1-Math.min(...vs))*K+42,c=sol?-1:path[path.length-1];let h=`<svg class="wmap" viewBox="0 0 ${WW.toFixed(0)} ${HH.toFixed(0)}" style="aspect-ratio:${(WW/HH).toFixed(3)}">`;
  const on=e=>path.some((n,i)=>i&&(path[i-1]===e.a&&n===e.b||!e.d&&path[i-1]===e.b&&n===e.a));
  for(const e of w.E){const a=w.N[e.a],b=w.N[e.b],dx=b.u-a.u,dy=-(b.v-a.v),L=Math.hypot(dx,dy),ox=dx/L,oy=dy/L,x1=+px(a.u),y1_=+py(a.v),x2=+px(b.u)-ox*(e.d?17:0),y2=+py(b.v)-oy*(e.d?17:0);h+=`<line x1="${x1}" y1="${y1_}" x2="${x2}" y2="${y2}" class="${on(e)?'on':''}"/>`;if(e.d)h+=`<path class="${on(e)?'on':''}" d="M${x2+ox*3} ${y2+oy*3}L${x2-ox*8-oy*5} ${y2-oy*8+ox*5}L${x2-ox*8+oy*5} ${y2-oy*8-ox*5}Z"/>`}
  for(const e of w.E)if(e.l){const a=w.N[e.a],b=w.N[e.b],f=e.d?.36:.5,x=+px(a.u+(b.u-a.u)*f),y=+py(a.v+(b.v-a.v)*f),W_=e.l.length*7+7;h+=`<rect x="${x-W_/2}" y="${y-8}" width="${W_}" height="16" rx="3"/><text x="${x}" y="${y+4.5}" class="e">${esc(e.l)}</text>`}
  w.N.forEach((q,i)=>{const t=q.h?'?':q.l,l=Math.max(28,t.length*7.4+12);h+=`<rect class="n${i===c?' cur':path.includes(i)?' on':''}${q.f?' f':''}" x="${px(q.u)-l/2}" y="${py(q.v)-13}" width="${l}" height="26" rx="13"/>${q.f?`<rect class="f2" x="${px(q.u)-l/2+3}" y="${py(q.v)-10}" width="${l-6}" height="20" rx="10"/>`:''}<text x="${px(q.u)}" y="${+py(q.v)+4.5}">${esc(t)}</text>`});
  if(!sol&&w.N[0].x!==undefined){/* Spielfigur: Weltpunkt zurück in Kartenmeter, aus drei Platten gerechnet */const [a,b,d]=[w.N[0],w.N[1],w.N[2]],m=[b.u-a.u,b.v-a.v],q=[b.x-a.x,b.z-a.z],l=m[0]**2+m[1]**2;/* Drehung mit Spiegelung: x = v·s − u·c, z = v·c + u·s */const s=(m[1]*q[0]+m[0]*q[1])/l,co=(m[1]*q[1]-m[0]*q[0])/l,dx=P.x-a.x,dz=P.z-a.z,u=a.u-dx*co+dz*s,v=a.v+dx*s+dz*co,yw=Math.atan2(-Math.sin(P.yaw)*-co+-Math.cos(P.yaw)*s,-Math.sin(P.yaw)*s+-Math.cos(P.yaw)*co)*180/Math.PI;
    if(u>x0-3&&u<x0+WW/K&&v<y1+2&&v>y1-HH/K-1)h+=`<path class="me" transform="translate(${px(u)} ${py(v)}) rotate(${yw.toFixed(0)})" d="M0 -9L6 7L0 3L-6 7Z"/>`}
  return h+'</svg>'}
function wegPan(){if(!wegOn())return '';const W=enc.walk,{w,path}=W,s=path.length;return `<b>${TKN.weg}${w.free?` · bisher ${W.cost}${w.unit}`:` · Schritt ${Math.max(0,s-(w.start===-1?0:1))} von ${w.seq.length-(w.start===-1?0:1)}`}</b>${path.length<=(w.start===-1?0:1)?`<p class="tx wq">${esc(w.q)}</p>`:''}<p class="tx">${typeof w.hint==='function'?w.hint(s-1):esc(w.hint)}</p>${wegMap(w,path)}${W.msgT>tA?`<p class="no">${esc(W.msg)}</p>`:''}`}
function wegTick(dt){const W=enc.walk;
  let on=-1;W.w.N.forEach((q,i)=>{if(Math.hypot(P.x-q.x,P.z-q.z)<1.35&&P.y<.4&&!(P.dashT>0))on=i});
  if(on!==W.hold){if(W.hold>=0)W.w.N[W.hold].fl.scale.setScalar(.001);W.hold=on;W.holdT=0;W.did=0}
  if(on>=0&&!W.did&&on!==W.path[W.path.length-1]){W.holdT+=dt;W.w.N[on].fl.scale.setScalar(clamp(W.holdT/.45,.001,1));if(W.holdT>=.45){W.did=1;W.w.N[on].fl.scale.setScalar(.001);wegStep(on)}}}

/* ---------- Aufgaben am Boss-Schild, die zum Fach gehören ----------
   versuch (Physik, Informatik 7 bis 10), hol (Zehnerfeld) und weg (Wege ablaufen). Sie benutzen dasselbe Feld enc wie die Schreine, mit enc.boss.
   Der erste Schild eines Akt-Bosses ist so eine Aufgabe, der zweite bleibt bei Platten, Sammeln und Reihenfolge. */
const VER={versuch:1,hol:1,weg:1},verOn=()=>!!(shd&&VER[shd.m]),verArt=()=>run.atlas||kamOn()||bossHelp()>1?'':['versuch','hol','weg'].find(k=>tkAll(k).length)||'';
/* möglichst ein anderer Versuch als beim letzten Mal. Beim ersten Mal steht ein Beispiel davor: nicht dieselben Zahlen */
function verFrage(){const AR=phArten(),bsp=q=>{const w=wieAn&&!C.seen['w_'+q.v.a]&&((mech().wie||{})[q.v.a]||WIE[q.v.a]),z=w&&zahlen(w.b||'');return w&&zahlen(''+q.r).length&&zahlen(''+q.r).every(x=>z.includes(x))},vq=q=>q.v&&mech().versuch(q)&&!bsp(q),q=drawQ(stAfb(0),A,false,AR.size>1?q=>vq(q)&&q.v.a!==C.phL:vq);if(q.v)C.phL=q.v.a;return q}
function verStart(){const S=shd,r=new T.Group();S.t={q:''};scene.add(r);const f=fwd2(),v=S.m==='hol'?6:0;/* Aufbau dort, wo du stehst */enc={x:clamp(P.x+f.x*v,-AX+10,AX-10),z:clamp(P.z+f.z*v,-AZ+10,AZ-10),si:-1,boss:1,h0:0,stage:0,gold:0,L:[],gems:[],orbs:[],mobs:[],ring:r,active:false};
  const t=S.m==='weg'?tkDraw('weg',2):null,q=S.m==='versuch'?verFrage():null;/* doch kein Versuch zum Thema da: Platten */if(q&&!q.v){endEnc();S.m='plat';return 0}const k=S.wk=q?q.v.a:S.m,w=(mech().wie||{})[k]||WIE[k],go=()=>{if(shd!==S)return;q?phStart(q):t?(run.asked++,wegStart(t,t.g())):maStart('hol');verWeich()};
  zeigWie(k,go,{...w,s:[...w.s,'Dann zerbricht der Schild des Bosses, und er ist kurz betäubt.']},'Klappt es nicht gleich, heilt sich der Boss ein wenig, und du versuchst es noch einmal.');return 1}
/* Der Boss springt zur Seite, damit er nichts verdeckt: weit weg von allen Platten, möglichst im Blick */
function verWeich(){const e=shd.e,V=enc.live,L=V?V.L:enc.walk.w.N,K=[...L.map(p=>[p.x,p.z]),[enc.x,enc.z]];if(V&&V.B)for(const x of [-4,0,4]){const p=V.at(x,6.8);K.push([p.x,p.z])}const f=V&&V.yaw!==undefined?{x:-Math.sin(V.yaw),z:-Math.cos(V.yaw)}:fwd2();let b=null;
  for(let i=0;i<72;i++){const a=i/24*TAU,d=[12,17,22][i%3],x=clamp(enc.x+Math.sin(a)*d,-AX+3,AX-3),z=clamp(enc.z+Math.cos(a)*d,-AZ+3,AZ-3),m=Math.min(...K.map(k=>Math.hypot(k[0]-x,k[1]-z))),l=Math.hypot(x-enc.x,z-enc.z)||1,s=Math.min(m,10)+2.5*((x-enc.x)*f.x+(z-enc.z)*f.z)/l;if(!b||s>b.s)b={s,x,z}}
  bossStop(e);e.rush={x:b.x,z:b.z,t:.45};e.hop=8;e.castT=Math.max(e.castT,4)}
function verGut(txt){const S=shd;run.correct++;ascRight();sfx('lvl');C.xp+=Math.ceil(nextXp(C.lvl)*.05);save();endEnc();pzDone(S,'✓ '+txt)}
/* Fehler: kurz erklären, Boss heilt sich, noch ein Versuch. Nach drei Fehlern kommt eine einfache Frage mit Antwort-Platten. */
function verFehl(V,txt,neu){const S=shd,h=pzHeal(S,new V3(P.x,P.gy+1,P.z));if(!V.n)wieNeu(S.wk);V.n++;P.inv=Math.max(P.inv,2.5);S.e.castT=Math.max(S.e.castT,3.5);txt+=(/[.!?]$/.test(txt)?'':'.')+h;
  if(V.n>2){endEnc();S.m='plat';S.need=1;S.hint='';S.why='✗ '+txt+' Jetzt kommt eine einfachere Frage.';S.wait=S.wt=clamp(S.why.length*.05,5,9);return}
  if(neu){S.why='✗ '+txt+' Gleich kommt eine neue Aufgabe.';S.wt=S.wait=clamp(S.why.length*.05,4.5,9);S.neu=neu}else{V.msg='✗ '+txt+' Versuch es noch einmal.';V.mt=tA+10}}
/* Roboter-Aufgaben haben ihr eigenes Spielfeld */const kurzQ=q=>!q.zw&&!(q.v&&q.v.a==='robo')&&q.q.length<=170&&(q.q.match(/\n/g)||[]).length<3&&[q.r,...q.f].every(a=>a.length<=26);
const liveOn=()=>!!(enc&&enc.live);
function liveClear(){if(liveOn()){if(enc.live.x)evFree(enc.live.x);for(const p of enc.live.L)if(p.g)evFree(p.g);enc.live=null}}
function liveTick(dt){const V=enc.live;return V.ma?maTick(dt,V):phTick(dt,V)}
function liveRight(){const V=enc.live,q=V.q;if(!V.n)learn(q,true);verGut((q.m||'').startsWith(q.r)||q.z?q.m:q.r+'. '+(q.mx?'':q.m||''))}
/* ---------- Rechnen im Gelände (Mathematik) ----------
   hol: Zehnerfeld in der Mitte. Es fehlen Kristalle bis zum Ergebnis, die holt man rundherum und bringt sie zurück.
   Benutzt die Fragen des Pakets (q.z=[a,b]). Fehlversuche, Merksatz und „Noch üben“ laufen wie bei den Antwort-Platten.
   Ab Akt 3 fehlen die Zählhilfen, nach dem ersten Fehler kommen sie wieder. */
const maHilf=V=>A<2&&!run.atlas||V.n>0;
function maStart(k){run.asked++;const q=drawQ(stAfb(0),A,false,mech()[k]),[a,b]=q.z,V=enc.live={ma:1,k,q,a,b,s:a+b,L:[],n:0,c:0,msg:'',t:0,t0:tA,x:new T.Group()};scene.add(V.x);
  {/* Tafel mit Feldern, dreht sich zur Figur */const x=enc.x,z=enc.z,y=ht(x,z),B=V.bd=new T.Group(),two=V.s>10,C_=.62;B.position.set(x,y,z);V.x.add(B);box(5*C_+.5,(two?4.3:2.2)*C_+.3,.16,0x241a33,0,two?2.5:2.2,-.12,B);V.cel=[...Array(two?20:10).keys()].map(i=>{const row=Math.floor(i/5);return box(.46,.46,.2,i<a?0x4aa3ff:0x3f3654,(i%5-2)*C_,(two?2.5:2.2)+((two?1.5:.5)-row)*C_+(two?row>1?-.1:.1:0),.04,B,i<a?1:0)});
    V.r=2.3;evFlat(V.x,new T.RingGeometry(V.r-.18,V.r,44),0xffd23b,.95,y+.14,x,z);V.fill=evFlat(V.x,new T.CircleGeometry(V.r-.2,40),0xffd23b,.35,y+.11,x,z);V.fill.scale.setScalar(.001);
    const N=b+3,a0=R()*TAU;for(let i=0;i<N;i++){let bst=null;for(let j=0;j<14;j++){const w=a0+(i+(R()-.5)*.35)/N*TAU,d=6+R()*4.5,px=clamp(x+Math.sin(w)*d,-AX+2.5,AX-2.5),pz=clamp(z+Math.cos(w)*d,-AZ+2.5,AZ-2.5),s=evObs(px,pz,1.2)*3+V.L.reduce((n,q)=>n+(Math.hypot(q.x-px,q.z-pz)<3?2:0),0)+(Math.hypot(px-x,pz-z)<4.2?6:0)+j*.01;if(!bst||s<bst.s)bst={s,x:px,z:pz}}
      evClean(bst.x,bst.z,1.1);V.L.push({x:bst.x,z:bst.z,y:ht(bst.x,bst.z),r:1.25})}maKrist(V);maFeld(V)}
  sfx('nova')}
/* Kristalle (wieder) hinlegen */
function maKrist(V){V.c=0;for(const p of V.L){if(p.g)continue;const g=p.g=new T.Group();scene.add(g);p.arm=Math.hypot(P.x-p.x,P.z-p.z)>p.r;p.orb=box(.55,.8,.55,0xffd23b,p.x,p.y+.85,p.z,g,1);const l=glow(0xffd23b,2.2,.55);l.position.set(p.x,p.y+.9,p.z);g.add(l);evFlat(g,new T.RingGeometry(.75,.9,28),0xffffff,.7,p.y+.1,p.x,p.z)}}
/* Felder färben: blau ist schon da, gelb getragen, hell umrandet fehlt noch (nur mit Hilfe) */
function maFeld(V){V.cel.forEach((m,i)=>{const w=i<V.a?0:i<V.a+V.c?1:i<V.s&&maHilf(V)?2:3;m.material=mat([0x4aa3ff,0xffd23b,0xa79cc4,0x3f3654][w],w<2?1:0);m.position.z=w<2?.1:.04})}
function maFehl(V,mine,txt){addShake(.15);if(!V.n)learn(V.q,false);verFehl(V,txt)}
function maTick(dt,V){const frei=P.y<.6&&!(P.dashT>0)&&!P.leap;
  V.bd.rotation.y=Math.atan2(P.x-enc.x,P.z-enc.z);const d=Math.hypot(P.x-enc.x,P.z-enc.z);
  for(const p of V.L){if(!p.g)continue;p.orb.rotation.y+=dt*2;p.orb.position.y=p.y+.85+Math.sin(tA*2.5+p.x)*.12;const on=Math.hypot(P.x-p.x,P.z-p.z)<p.r&&frei;if(!on){p.arm=1;continue}if(!p.arm)continue;
    evFree(p.g);p.g=null;V.c++;V.weg=1;sfx('item');ring(p.x,p.z,2.2,0xffd23b,.35,true);dmgNum(new V3(p.x,p.y+1.7,p.z),''+V.c,'#ffd23b',30);maFeld(V)}
  if(d>V.r+.4)V.arm=1;V.t=d<V.r&&V.arm&&V.c&&frei?V.t+dt:Math.max(0,V.t-dt*2);V.fill.scale.setScalar(clamp(V.t/1.8,.001,1));if(V.t<1.8)return;V.t=0;V.arm=0;const n=V.a+V.c;
  if(n===V.s){livePopR({x:enc.x,z:enc.z,y:ht(enc.x,enc.z)});return liveRight()}
  const t=`${V.a} + ${V.c} = ${n}. Es sollen ${V.s} sein, das ${n<V.s?'reicht noch nicht':'ist zu viel'}.${V.n>1?'':' Die Kristalle liegen wieder da.'}`;maFehl(V,n,t);if(enc&&enc.live===V){maKrist(V);maFeld(V)}}
const livePopR=p=>{flash(new V3(p.x,p.y+1,p.z),0x7dffb0,3,.35);ring(p.x,p.z,4,0x7dffb0,.45,true)};
const maTxt=V=>`${V.a===1?'Hier ist 1 Kristall':'Hier sind '+V.a+' Kristalle'}. Es sollen ${V.s} sein. Hol, was fehlt, und bleib dann im gelben Kreis stehen.`;
const maPan=V=>`<b>${TKN[V.k]} · geholt: ${V.c}</b><p class="tx lq"><span class="gross">${V.a+' + ? = '+V.s}</span></p>${maHilf(V)?plusBild([V.a,Math.min(V.c,20-V.a)],V.s>10?20:10):''}`+(V.msg&&V.mt>tA?`<p class="${V.msg[0]==='✗'?'no':'tx lh'}">${esc(V.msg)}</p>`:/* auf kleinen Bildschirmen nur kurz erklären, sonst verdeckt das Feld die Zahlen */innerHeight<560&&tA>V.t0+8?'':`<p class="tx lh">${esc(maTxt(V))}</p>`);
/* ---------- Versuche am Boss (Physik, Informatik) ----------
   Eine Frage mit q.v wird als Versuch aufgebaut. hebel, feder, hub, bahn: sechs Platten mit Werten, dahinter das Modell. Wer auf einer Platte stehen bleibt, probiert den Wert aus:
   Der Hebel kippt oder steht waagerecht, die Feder erreicht die Marke, der Block steigt, die Kugel rollt. kreis: Stromkreis am Boden, Schalter stellen, dann einschalten.
   v={a Art, W Werte, e Einheit, r richtiger Wert, …} oder {a:'kreis', N Schaltung, ziel Lampen}. Fehlversuche laufen wie bei den Antwort-Platten.
   Physik 6: spiegel, waage, zyl (Messzylinder), fahrt, stoff. Informatik: robo {G Raster, P Programm, N Felder A bis D, S Weg, F Gründe}: vier Felder im Raster, danach fährt der Roboter.
   bits {n Stellen, Z Zahl}: Platten schalten Bits um, dann „Prüfen“. */
const PHN={hebel:'Hebel',feder:'Feder',hub:'Block heben',bahn:'Kugelbahn',kreis:'Stromkreis',spiegel:'Spiegel',waage:'Waage',zyl:'Messzylinder',fahrt:'Modellauto',stoff:'Aggregatzustand',robo:'Programm-Roboter',bits:'Binär-Schalter',
    tauch:'Tauchen',boot:'Tauchboot',heiz:'Wasser erwärmen',ohm:'Widerstand',trafo:'Transformator',beschl:'Beschleunigung',fall:'freier Fall',kraft:'Kraft',brems:'Bremsweg',pendel:'Pendel',welle:'Welle',grav:'Gravitation',brech:'Brechung',total:'Totalreflexion'},
  /* Zahl einer Antwort, auch mit Minus. Buchstaben (Roboter) bleiben, Binärzahlen bleiben Text */phW=(w,e)=>phZ(w).replace('-','−')+(e==='°'||!e?'':' ')+e,phNr=s=>{s=(''+s).replace('−','-').replace(',','.');return /^-?\d/.test(s)&&!/^[01]{4,}$/.test(s)?parseFloat(s):s};
function phStart(q){run.asked++;const v=q.v,kr=v.a==='kreis',ro=v.a==='robo',bi=v.a==='bits',V=enc.live={ph:1,k:'versuch',q,v,L:[],n:0,msg:'',t0:tA,x:new T.Group()};scene.add(V.x);
  /* Platz suchen: vor der Figur, nichts am Rand, wenig Felsen */
  const R_=kr?v.N.b.length:0,Pk=ro?[0,1,2].flatMap(z=>[-1,0,1].map(x=>[x*RZ*1.7+RZ*1.1,z*RZ*2,RZ])):bi?[...[...Array(v.n).keys()].map(i=>[(i-(v.n-1)/2)*3.2,0,1.4]),[0,-3.8,1.4],[-4,5.5,1],[0,5.5,2],[4,5.5,1]]:kr?[...Array(R_+1).keys()].flatMap(z=>[-8,-4,0,4,8].map(x=>[x,z*4.2,1.4])):[...[...Array(6).keys()].map(i=>[(i-2.5)*3.1,0,1.4]),[-4.4,6.8,.8],[0,6.8,3.4],[4.4,6.8,.8]];let best=null;
  for(let i=0;i<96;i++){const y=P.yaw+(i%2?1:-1)*((i%48)>>1)*TAU/48,d0=i<48?bi||ro?7:5:ro?-4:kr?-4:1.5,f=[-Math.sin(y),-Math.cos(y)],rr=[Math.cos(y),-Math.sin(y)],at=(x,d)=>({x:enc.x+f[0]*(d0+d)+rr[0]*x,z:enc.z+f[1]*(d0+d)+rr[1]*x});let s=((i%48)>>1)*.1+(i<48?0:1.5);
    for(const [x,d,w] of Pk){const p=at(x,d);s+=8*(Math.max(0,Math.abs(p.x)-(AX-1.8))+Math.max(0,Math.abs(p.z)-(AZ-1.8)))+1.5*evObs(p.x,p.z,w)}if(!best||s<best.s)best={s,y,at}}
  V.yaw=best.y;V.at=(x,d)=>{const p=best.at(x,d);return {x:clamp(p.x,-AX+1.6,AX-1.6),z:clamp(p.z,-AZ+1.6,AZ-1.6)}};for(const [x,d,w] of kr||ro||bi?Pk:[...Pk,[0,3.4,3],[-4,3.4,2],[4,3.4,2],[0,-3,2.4],[0,6.8,4.5]]){const p=V.at(x,d);evClean(p.x,p.z,w+.6)}
  if(kr)phKreis(V);else if(ro)phRobo(V);else if(bi)phBits(V);else{v.W.forEach((w,i)=>phPlatte(V,V.at((i-2.5)*3.1,0),phW(w,v.e),{w,an:i}));const m=V.at(0,6.8),B=V.B=new T.Group();B.position.set(m.x,ht(m.x,m.z),m.z);B.rotation.y=V.yaw;V.x.add(B);V.mod=PHM[v.a](V,B,v);V.mod(null,0,0)}
  sfx('nova')}
function phLab(p,t,c='#ffffff',bg='#0b2740e6'){if(p.txt===t+c)return;if(p.s){p.g.remove(p.s);p.s.material.map.dispose();p.s.material.dispose()}p.txt=t+c;p.lt=t;p.s=tafel(t,p.an,c,bg);p.s0=p.s.scale.clone();p.s.position.set(p.x,p.y+1.7,p.z);p.s.renderOrder=6;p.g.add(p.s)}
function phPlatte(V,o,t,x){const {x:px,z:pz}=o,y=ht(px,pz),g=new T.Group(),r=x.r||1.3;scene.add(g);const p={...x,x:px,z:pz,y,g,r,t:0,arm:Math.hypot(P.x-px,P.z-pz)>r};
  evFlat(g,new T.RingGeometry(r-.14,r,32),x.n==='Q'?0xffd23b:0xffffff,.95,y+.16,px,pz);p.bg=evFlat(g,new T.CircleGeometry(r-.14,32),x.n==='Q'?0xb98a10:x.an!==undefined?antC(x.an):0x1f6fb0,.6,y+.12,px,pz);p.fill=evFlat(g,new T.CircleGeometry(r-.14,32),0x8fe6ff,.8,y+.14,px,pz);p.fill.scale.setScalar(.001);phLab(p,t);V.L.push(p);return p}
/* Schild am Modell */
const phSchild=(B,t,x,y,z=0,c='#ffffff',k=1.25)=>{const l=label(t,c,Math.max(70,t.length*18+30),'#0b1622d0');l.scale.multiplyScalar(k);l.position.set(x,y,z);l.renderOrder=6;B.add(l);return l};
/* Die Modelle: Aufbau, zurück kommt eine Funktion (Wert, Fortschritt 0 bis 1, dt), die das Modell stellt */
const phE=k=>k*k*(3-2*k),
  /* Schild, dessen Text sich ändert */phWert=B=>{let s=null;return (t,x,y,z=0,c,k)=>{if(s&&s.t===t+c){s.position.set(x,y,z);return}if(s){B.remove(s);s=null}if(t){s=phSchild(B,t,x,y,z,c,k);s.t=t+c}}},
  /* Messsäule mit grüner Zielmarke: Verhältnis zum Ziel, Text */phMess=(B,x,ziel)=>{box(.8,4.6,.2,0x241a33,x,2.5,-.05,B);const f=box(.6,1,.24,0xffd23b,x,.3,.05,B,1),t=phWert(B),H=2.5;box(1.3,.12,.3,0x5fe08a,x,.25+H,.08,B,1);phSchild(B,'Ziel '+ziel,x+.3,5.4,0,'#8dffc4',1.1);return (r_,s)=>{const h=Math.max(.01,Math.min(r_,1.75)*H);f.scale.y=h;f.position.y=.25+h/2;t(s,x+.2,Math.min(4.6,.25+h+.45),.4,'#ffe58a',1.05)}},
  /* Lichtstrahl von Punkt zu Punkt, wächst mit k */phStrahl=(B,x0,y0,x1,y1,L)=>{const m=box(1,.13,.13,0xffd23b,0,0,0,B,1),d=Math.hypot(x1-x0,y1-y0);m.rotation.z=Math.atan2(y1-y0,x1-x0);if(L)L.push(m);return k=>{m.visible=k>0;m.scale.x=Math.max(.01,d*k);m.position.set(x0+(x1-x0)*k/2,y0+(y1-y0)*k/2,0)}},
  phWasser=(B,x,b,Y)=>{const W=new T.Mesh(new T.BoxGeometry(b,Y-.25,2),TMAT(0x2f8fff,.4));W.position.set(x,.25+(Y-.25)/2,0);B.add(W);box(b+.2,.25,2.2,0x575070,x,.12,0,B);box(b,.05,2,0xbfe6ff,x,Y,0,B,1);for(const s of [-1,1])box(.14,Y+.4,2.1,0x8a93b0,x+s*(b/2+.05),(Y+.4)/2,0,B)},
  phWagen=(B,c)=>{const g=new T.Group();B.add(g);box(1.3,.42,.8,c,0,.35,0,g);box(.7,.36,.7,0xffd0b8,-.05,.72,0,g);for(const x of [-.42,.42])box(.3,.3,.9,0x20182c,x,.15,0,g);return g},
  /* Fahrbahn mit Messsäule: f liefert [Verhältnis zum Ziel, Text, Uhr] */phAuto=(B,ziel,last,f,n)=>{box(8.4,.2,1.8,0x4a4660,-1.6,.1,0,B);for(let i=0;i<=8;i++)box(.07,.04,1.8,0xffffff,-5.6+i,.22,0,B,1);const c=phWagen(B,last?0x4aa3ff:0xe0553a),m=phMess(B,4,ziel),t=phWert(B),u=phWert(B);if(last)phSchild(c,last,0,1.5,0,'#8fd0ff',1);const p=box(1,.14,.14,0xff8a5a,1.2,.4,0,c,1);p.visible=false;
    return (w,k)=>{const e=clamp(k/.9,0,1),[r_,s,z]=w===null?[0,'','']:f(w,e);c.position.set(-5+clamp(r_,.1,1.25)*5.2*e*e,.2,0);p.visible=!!last&&w!==null;m(r_*e,w!==null&&k>.9?s:'');t(w===null?'':n(w),-2,last?3:2.6,0,'#ffd08a',1.15);u(z,-2,3.9,0,'#ffe58a',1.25)}},PHM={
  hebel(V,B,v){const K=.07,H=3.3;box(.45,H,.45,0x6b6480,0,H/2,0,B);box(1.6,.25,1.1,0x575070,0,.12,0,B);const b=new T.Group();b.position.y=H;B.add(b);box(9,.2,.35,0xc9a46a,0,0,0,b);box(.4,.4,.5,0xffd23b,0,0,0,b,1);for(let i=-6;i<=6;i++)if(i)box(.06,.32,.38,0x5a4020,i*10*K,0,0,b);
    const last=(x,F,c)=>{const g=new T.Group();g.position.x=x;b.add(g);box(.05,.6,.05,0xffffff,0,-.35,0,g,1);box(.85,.8,.7,c,0,-1,0,g);phSchild(g,phZ(F)+' N',0,-1,.5);return g},l=last(-v.l1*K,v.F1,0x4aa3ff);phSchild(b,v.l1+' cm',-v.l1*K/2-.2,.62,0,'#8fd0ff',1.1);const rr=last(10*K,v.F2,0xe08a2a);let rs=null;
    return (w,k)=>{rr.visible=w!==null;if(w!==null){rr.position.x=w*K;if(!rs||rs.w!==w){if(rs)b.remove(rs);rs=phSchild(b,w+' cm',w*K/2+.2,.62,0,'#ffd08a',1.1);rs.w=w}rs.visible=true}else if(rs)rs.visible=false;const z=w===null?.3:.3+(clamp((v.F1*v.l1-v.F2*w)/(v.F1*v.l1)*.6,-.3,.3)-.3)*phE(k);b.rotation.z=z;l.rotation.z=rr.rotation.z=-z}},
  feder(V,B,v){const c=v.s0/v.F0,K=3.1/(6*c),Y=5.2,x=.3;box(2.6,.25,1.3,0x575070,-.5,.12,0,B);box(.25,Y+.2,.25,0x6b6480,-1.6,Y/2,0,B);box(2.3,.25,.25,0x6b6480,-.6,Y+.1,0,B);const S=[...Array(12).keys()].map(i=>{const m=box(.75,.09,.09,0xdfe6ff,x,0,0,B,1);m.rotation.z=i%2?.32:-.32;return m}),
      g=new T.Group();B.add(g);box(.8,.7,.7,0xe08a2a,0,-.35,0,g);let s=null;const m=y=>Y-1.1-y*K;box(.9,.07,.12,0xffffff,x+1.2,m(0),0,B,1);phSchild(B,'0 cm',x+2.5,m(0),0,'#ffffff',1.05);box(1.5,.12,.14,0x5fe08a,x+1.3,m(v.s),0,B,1);phSchild(B,v.s+' cm',x+2.9,m(v.s),0,'#8dffc4',1.3);
    return (w,k)=>{const d=w===null?0:w*c*K*phE(Math.min(1,k*1.15)),L=1.1+d;S.forEach((o,i)=>o.position.y=Y-(i+.5)*L/12);g.position.set(x,Y-L,0);g.visible=w!==null;if(w!==null&&(!s||s.w!==w)){if(s)g.remove(s);s=phSchild(g,w+' N',0,-.35,.5);s.w=w}}},
  hub(V,B,v){const K=.78,H=6*K;box(3,.25,1.5,0x575070,0,.12,0,B);box(.22,H+1.4,.22,0x6b6480,-1.1,H/2+.7,0,B);for(let i=0;i<=6;i++){box(.5,.07,.24,0xffffff,-1.1,.25+i*K,0,B,1);if(i%2===0)phSchild(B,i+' m',-2.2,.25+i*K,0,'#ffffff',.95)}
    const b=new T.Group();B.add(b);box(1.1,1,1,0xe08a2a,0,.5,0,b);phSchild(b,v.F+' N',0,.5,.65);box(.8,H+.1,.2,0x241a33,2.4,.25+H/2,0,B);const f=box(.62,.01,.24,0xffd23b,2.4,.25,.03,B,1);box(1.3,.1,.3,0x5fe08a,2.4,.25+v.r*K,.05,B,1);phSchild(B,v.E+' J',3.9,.25+v.r*K,0,'#8dffc4',1.25);let s=null,sw=null;
    return (w,k)=>{const y=w===null?0:w*phE(k);b.position.y=.25+y*K;f.scale.y=Math.max(.01,y*K);f.position.y=.25+y*K/2;const j=w!==null&&k>=.98?w:null;if(j!==sw){if(s)B.remove(s);s=j===null?null:phSchild(B,v.F*w+' J',2.4,.25+w*K+.75,.3,'#ffe58a',1.25);sw=j}}},
  bahn(V,B,v){const Hh=4.3,X=4.1,c=Hh/(X*X),Yk=Hh/6,y=x=>c*x*x+.35,xs=h=>Math.sqrt(h*Yk/c);const N=22;for(let i=0;i<N;i++){const a=-X-.25+(2*X+.5)*i/N,b=-X-.25+(2*X+.5)*(i+1)/N,m=box(Math.hypot(b-a,y(b)-y(a))+.05,.14,.9,0x8a93b0,(a+b)/2,(y(a)+y(b))/2-.32,0,B);m.rotation.z=Math.atan2(y(b)-y(a),b-a)}
    for(const x of [-X,X])box(.2,y(x)-.4,.2,0x575070,x,(y(x)-.4)/2,-.3,B);for(let h=1;h<=6;h++)phSchild(B,h+' m',-xs(h)-1,y(xs(h)),0,'#ffffff',.85);
    box(.08,1.3,.08,0xffffff,xs(v.H),y(xs(v.H))+.4,-.55,B,1);box(.7,.42,.08,0x5fe08a,xs(v.H)+.38,y(xs(v.H))+.85,-.55,B,1);phSchild(B,'Ziel '+v.H+' m',xs(v.H)+1.5,y(xs(v.H))+.1,0,'#8dffc4',1.05);const b=new T.Mesh(SPHG,mat(0xffd23b,1));b.scale.setScalar(.36);B.add(b);
    return (w,k)=>{b.visible=w!==null;if(w===null)return;const a=-xs(w),e=xs(Math.max(0,w-v.Q/v.F)),t=clamp((k-.12)/.8,0,1),x=a+(e-a)*(1-Math.cos(t*Math.PI))/2;b.position.set(x,y(x)+.12,0);b.rotation.z=-x*3}},
  spiegel(V,B,v){const L=4.4,Y=.5,pos=w=>[Math.sin(w*Math.PI/180)*L,Y+Math.cos(w*Math.PI/180)*L],a=pos(v.r);box(6.4,.16,1.2,0x9fd8ff,0,Y-.12,0,B,1);box(6.6,.3,1.3,0x575070,0,Y-.36,0,B);for(let i=0;i<7;i++)box(.07,.34,.07,0xffffff,0,Y+.4+i*.7,0,B,1);phSchild(B,'Lot',0,Y+5.4,0,'#ffffff',.95);
    /* Winkelbogen mit Marken alle 10 Grad */for(let i=1;i<9;i++)for(const s of [-1,1]){const [x,y]=pos(i*10);box(.12,.12,.12,0xffffff,x*s*.62,Y+(y-Y)*.62,0,B,1)}
    const l=new T.Group();l.position.set(-a[0],a[1],0);l.rotation.z=v.r*Math.PI/180;B.add(l);box(.7,1,.7,0xe08a2a,0,.3,0,l);box(.5,.2,.5,0xfff0a0,0,-.25,0,l,1);{const m=(v.s?90+v.r:v.r)/2*Math.PI/180;phSchild(B,(v.s||v.r)+'°',-Math.sin(m)*2.2,Y+Math.cos(m)*2.2+.1,.3,'#ffe58a',1.05)}
    const st=(x0,y0,x1,y1)=>{const m=box(1,.14,.14,0xffd23b,0,0,0,B,1),d=Math.hypot(x1-x0,y1-y0);m.rotation.z=Math.atan2(y1-y0,x1-x0);return k=>{m.visible=k>0;m.scale.x=Math.max(.01,d*k);m.position.set(x0+(x1-x0)*k/2,y0+(y1-y0)*k/2,0)}},A_=st(-a[0]*.9,Y+(a[1]-Y)*.9,0,Y),B_=st(0,Y,a[0]*1.12,Y+(a[1]-Y)*1.12),K=new T.Group();B.add(K);const kr=box(.75,.75,.75,0xb06bff,0,0,0,K,1);kr.rotation.set(.7,.7,0);const gl=glow(0x7dffb0,3.4,0);K.add(gl);
    return (w,k)=>{K.visible=w!==null;if(w!==null){const [x,y]=pos(w);K.position.set(x,y,0)}A_(w===null?0:clamp(k/.35,0,1));B_(w===null?0:clamp((k-.35)/.35,0,1));const ok=w===v.r&&k>.68;kr.material=mat(ok?0x7dffb0:0xb06bff,1);gl.material.opacity=ok?.9:0}},
  waage(V,B,v){const H=3.4;box(.4,H,.4,0x6b6480,0,H/2,0,B);box(2.4,.25,1.3,0x575070,0,.12,0,B);const b=new T.Group();b.position.y=H;B.add(b);box(6.6,.18,.3,0xc9a46a,0,0,0,b);box(.35,.35,.5,0xffd23b,0,0,0,b,1);const S=s=>{const g=new T.Group();g.position.x=s*3.1;b.add(g);for(const x of [-.7,.7])box(.05,1.5,.05,0xffffff,x,-.75,0,g,1);box(2,.12,1.3,0x8a93b0,0,-1.5,0,g);return g},l=S(-1),r_=S(1);
    box(1.25,1,.9,0x4aa3ff,0,-.94,0,l);phSchild(l,v.n,0,.35,.3,'#8fd0ff',1.05);phSchild(l,v.V+' cm³',0,-.92,.6,'#ffffff',.95);const m=box(.8,.8,.8,0xe08a2a,0,-1.04,0,r_);let s=null;
    return (w,k)=>{m.visible=w!==null;if(w!==null&&(!s||s.w!==w)){if(s)r_.remove(s);s=phSchild(r_,w+' g',0,-1.02,.6,'#ffd08a',1.1);s.w=w}if(s)s.visible=w!==null;const z=w===null?.26:.26+(clamp((v.r-w)/v.r*.6,-.26,.26)-.26)*phE(k);b.rotation.z=z;l.rotation.z=r_.rotation.z=-z}},
  zyl(V,B,v){const M=v.v0+Math.max(...v.W),K=4.6/M,G=new T.Mesh(new T.CylinderGeometry(1.05,1.05,5,24,1,true),TMAT(0xbfe6ff,.28));G.position.y=2.75;B.add(G);box(2.7,.25,2.7,0x575070,0,.12,0,B);const W=new T.Mesh(new T.CylinderGeometry(.98,.98,1,24),TMAT(0x2f8fff,.72));B.add(W);
    for(let i=0;i<=M;i+=10)if(i%20===0||M<80){box(.4,.05,.1,0xffffff,-1.25,.25+i*K,.2,B,1);if(i%20===0)phSchild(B,i+'',-1.95,.25+i*K,0,'#ffffff',.78)}box(1.1,.12,.16,0x5fe08a,1.5,.25+(v.v0+v.r)*K,.2,B,1);phSchild(B,'Ziel '+(v.v0+v.r)+' ml',3.3,.25+(v.v0+v.r)*K,0,'#8dffc4',1.1);
    const st=new T.Group();B.add(st);const o=box(1,1,1,0x9a8f86,0,0,0,st);o.rotation.set(.3,.5,.2);let s=null;
    return (w,k)=>{st.visible=w!==null;const t=phE(clamp((k-.3)/.4,0,1)),h=(v.v0+(w||0)*t)*K;W.scale.y=h;W.position.y=.25+h/2;if(w===null)return;const g=.45+w/M*1.5;o.scale.setScalar(g);st.position.y=6.4-(6.4-.3-g*.7)*phE(clamp(k/.6,0,1));if(!s||s.w!==w){if(s)B.remove(s);s=phSchild(B,'Stein '+w+' cm³',-3.4,3.4,0,'#ffd08a',1.05);s.w=w}}},
  fahrt(V,B,v){const M=6*v.t,K=9.4/M,X=m=>-4.7+m*K;box(10.4,.2,1.8,0x4a4660,.1,.1,0,B);for(let i=0;i<=6;i++)box(.07,.04,1.8,0xffffff,X(i*v.t),.22,0,B,1);phSchild(B,'0 m',X(0),.9,1,'#ffffff',.9);box(.1,2.4,.1,0xffffff,X(v.s),1.2,-.8,B,1);box(.95,.6,.1,0x5fe08a,X(v.s)+.5,2.1,-.8,B,1);phSchild(B,v.s+' m',X(v.s)+.3,3,-.8,'#8dffc4',1.25);
    const c=new T.Group();B.add(c);box(1.3,.42,.8,0xe0553a,0,.35,0,c);box(.7,.36,.7,0xffd0b8,-.05,.72,0,c);for(const x of [-.42,.42])box(.3,.3,.9,0x20182c,x,.15,0,c);let u=null;
    return (w,k)=>{const q=w===null?0:clamp(k/.85,0,1);c.position.set(X((w||0)*v.t*q)-.65,.2,0);const t=phZ(Math.floor(v.t*q*2+1e-6)/2)+' s';if(!u||u.t!==t){if(u)B.remove(u);u=phSchild(B,t,0,4.3,0,'#ffe58a',1.25);u.t=t}}},
  stoff(V,B,v){const zt=w=>w<v.S?'fest':w>v.D?'gasförmig':'flüssig',lo=Math.min(...v.W,v.S),hi=Math.max(...v.W,v.D),Y=t=>.7+(t-lo)/(hi-lo)*4;const G=new T.Mesh(new T.BoxGeometry(4,4.2,1.8),TMAT(0xbfe6ff,.16));G.position.set(-1.6,2.4,0);B.add(G);box(4.3,.25,2,0x575070,-1.6,.15,0,B);
    box(.55,4.7,.3,0xffffff,2.4,2.7,-.1,B);const q=box(.24,1,.34,0xff5a3a,2.4,1,0,B,1);const b0=new T.Mesh(SPHG,mat(0xff5a3a,1));b0.scale.setScalar(.42);b0.position.set(2.4,.45,0);B.add(b0);for(const [t,n] of [[v.S,'schmilzt'],[v.D,'siedet']]){box(.8,.08,.36,0x5fd0ff,2.5,Y(t),0,B,1);phSchild(B,phZ(t).replace('-','−')+' °C '+n,4.5,Y(t),0,'#9fe3ff',.92)}
    const N=[...Array(16).keys()].map(i=>{const m=new T.Mesh(SPHG,mat(0x5fd0ff,1));m.scale.setScalar(.3);B.add(m);return m}),f=i=>(Math.sin(i*12.9898)*43758.5453%1+1)%1;let s=null;const Fl=new T.Mesh(new T.BoxGeometry(3.9,1.75,1.7),TMAT(0x3f9fff,.42));Fl.position.set(-1.6,1.15,0);B.add(Fl);
    return (w,k)=>{const z=w===null?null:zt(w),t=tA;Fl.visible=z==='flüssig';N.forEach((m,i)=>{m.visible=w!==null;const a=i%4,b=i>>2;if(z==='fest')m.position.set(-2.6+a*.66+Math.sin(t*9+i)*.03,.62+b*.66,0);else if(z==='flüssig')m.position.set(-3.2+((i*.46+t*.12*(b%2?1:-1)+9)%3.3),.6+b*.36+Math.sin(t*3+i)*.09,(f(i)-.5)*.9);else m.position.set(-1.6+Math.sin(t*(1.1+f(i))+i*2)*1.7,2.4+Math.cos(t*(1.3+f(i+7))+i)*1.7,(f(i+3)-.5)*1.1)});
      const y=w===null?Y(lo):Y(lo)+(Y(w)-Y(lo))*phE(clamp(k*1.6,0,1));q.scale.y=Math.max(.02,y-.45);q.position.y=.45+(y-.45)/2;const n=w!==null&&k>.45?z:null;if((s&&s.n)!==n){if(s)B.remove(s);s=n?phSchild(B,n,-1.6,5.1,0,n===v.z?'#8dffc4':'#ffb0a0',1.35):null;if(s)s.n=n}}},
  /* ---------- Klasse 8 bis 10 ---------- */
  tauch(V,B,v){const M=v.r*1.55,K=4.3/M,Y=5;phWasser(B,-1.2,4.4,Y);phSchild(B,'0 m',-4,Y,0,'#ffffff',.95);const g=new T.Group();B.add(g);box(.9,.36,.5,0xe08a2a,0,0,0,g,1);box(.34,.34,.36,0xffd0b8,.6,.05,0,g,1);box(.4,.26,.3,0x9fe3ff,.66,.07,.08,g,1);box(.6,.1,.5,0x20182c,-.7,0,0,g);const m=phMess(B,3,v.r*10+' kPa'),t=phWert(B);
    return (w,k)=>{const d=(w||0)*phE(k),y=Math.min(d,M)*K;g.position.set(-1.2,Y-y,0);m(d/v.r,w!==null&&k>.97?w*10+' kPa':'');t(w!==null?phZ(w)+' m':'',-1.2,Math.max(1,Y-y)+.75,.5,'#ffd08a',1.1)}},
  boot(V,B,v){const Y=5;phWasser(B,0,5.6,Y);const g=new T.Group();B.add(g);const c=new T.Mesh(SPHG,mat(0xffd23b));c.scale.set(1.35,.6,.6);g.add(c);box(.5,.5,.4,0xffd23b,0,.7,0,g);for(const x of [-.6,0,.6])box(.26,.26,.1,0x9fe3ff,x,.05,.58,g,1);
    const pf=(d,c)=>{const p=new T.Group();g.add(p);const s=box(.16,1,.16,c,0,0,0,p,1),h=new T.Mesh(new T.ConeGeometry(.26,.45,4),mat(c,1));if(d<0)h.rotation.z=Math.PI;p.add(h);return l=>{s.scale.y=l;s.position.y=d*(.5+l/2);h.position.y=d*(.6+l)}},u=pf(1,0x7dffb0),n=pf(-1,0xff8a5a);u(1);phSchild(B,v.V+' l verdrängt',-4.6,3.4,0,'#8dffc4',1);const t=phWert(g);
    return (w,k)=>{const q=w===null?0:clamp((v.r-w)/v.r,-1,1);g.position.y=2.7+q*1.75*phE(k)+(q?0:Math.sin(tA*2)*.06);n(w===null?.01:clamp(w/v.r,.15,1.6));t(w===null?'':w+' N',1.7,-1,0,'#ffb08a',1.05)}},
  heiz(V,B,v){const G=new T.Mesh(new T.CylinderGeometry(1.5,1.5,2.4,24,1,true),TMAT(0xbfe6ff,.3));G.position.set(-1.6,1.9,0);B.add(G);const W=new T.Mesh(new T.CylinderGeometry(1.44,1.44,1.8,24),TMAT(0x2f8fff,.72));W.position.set(-1.6,1.6,0);B.add(W);box(3.4,.35,2.4,0x575070,-1.6,.18,0,B);const h=box(2.6,.12,2,0x4a4660,-1.6,.42,0,B,1),gl=glow(0xff6a2a,4.4,0);gl.position.set(-1.6,.5,.6);B.add(gl);phSchild(B,phZ(v.m)+' kg Wasser',-1.6,3.7,0,'#8fd0ff',1.05);const m=phMess(B,2.6,'+'+v.T+' K'),t=phWert(B);
    return (w,k)=>{const on=w!==null&&k<1,d=w===null?0:w/(4.2*v.m)*phE(k);h.material=mat(on?0xff6a2a:0x4a4660,on?1:0);gl.material.opacity=on?.8:0;m(d/v.T,w!==null&&k>.97?'+'+phZ(Math.round(d*10)/10)+' K':'');t(w===null?'':phZ(w)+' kJ',-1.6,1.2,1.7,'#ffd08a',1.15)}},
  ohm(V,B,v){const w_=(a,b,x,y)=>box(a,b,.14,0x8a93b0,x,y,0,B,1);w_(6,.14,-.9,4.2);w_(6,.14,-.9,1);w_(.14,3.2,-3.9,2.6);w_(.14,3.2,2.1,2.6);box(1,1.6,.8,0x3f8a5a,-3.9,2.6,0,B);box(.5,.24,.4,0xffd23b,-3.9,3.5,0,B,1);phSchild(B,phZ(v.U)+' V',-3.9,2.6,.6,'#ffffff',1.1);const R_=box(1.9,.8,.7,0xc9a46a,-.9,4.2,0,B);for(const [i,c] of [0x7a3a1a,0x20182c,0xe0553a].entries())box(.16,.84,.74,c,-1.4+i*.45,4.2,0,B);const m=phMess(B,3.4,phZ(v.I)+' A'),t=phWert(B),P_=[...Array(12).keys()].map(()=>{const o=new T.Mesh(SPHG,mat(0xffe58a,1));o.scale.setScalar(.14);B.add(o);return o}),L=18.4,at=s=>{s=(s%L+L)%L;return s<6?[-3.9+s,4.2]:s<9.2?[2.1,4.2-(s-6)]:s<15.2?[2.1-(s-9.2),1]:[-3.9,1+(s-15.2)]};let o_=0;
    return (w,k,dt)=>{const I=w===null?0:v.U/w;R_.visible=w!==null;o_+=(dt||0)*clamp(I/v.I,.12,3)*3*(w===null?0:1);P_.forEach((p,i)=>{p.visible=w!==null;const [x,y]=at(o_+i*L/12);p.position.set(x,y,.12)});m(I/v.I*phE(clamp(k*1.6,0,1)),w!==null&&k>.62?phZ(Math.round(I*100)/100)+' A':'');t(w===null?'? Ω':phZ(w)+' Ω',-.9,5.1,.3,'#ffd08a',1.2)}},
  trafo(V,B,v){for(const [a,b,x,y] of [[4.6,.7,-1.2,1],[4.6,.7,-1.2,4.4],[.7,4.1,-3.15,2.7],[.7,4.1,.75,2.7]])box(a,b,.9,0x6b6480,x,y,0,B);const N=new T.Group();B.add(N);const sp=(P_,x,n,c)=>{for(let i=0;i<n;i++)box(1.15,.12,1.3,c,x,2.7+(i-(n-1)/2)*Math.min(.3,2.5/n),0,P_,1)},an=n=>Math.max(1,Math.min(14,Math.round(n/v.N1*5)));sp(B,-3.15,5,0xe08a2a);phSchild(B,v.U1+' V',-4.9,3.3,0,'#ffd08a',1.1);phSchild(B,v.N1+'',-4.9,2.2,0,'#ffffff',1);const m=phMess(B,3.5,v.U2+' V'),t=phWert(B);let n_=0;
    return (w,k)=>{const n=w===null?0:an(w);if(n!==n_){n_=n;N.clear();sp(N,.75,n,0x5fd0ff)}m(w===null?0:w/v.r*phE(clamp(k*1.3,0,1)),w!==null&&k>.8?phZ(Math.round(v.U1*w/v.N1*10)/10)+' V':'');t(w===null?'?':w+'',2.1,2.7,.7,'#9fe3ff',1.05)}},
  beschl(V,B,v){return phAuto(B,v.v+' m/s','',(w,k)=>[w*v.t/v.v,phZ(w*v.t)+' m/s',phZ(Math.round(v.t*k*2)/2)+' s'],w=>phZ(w)+' m/s²')},
  kraft(V,B,v){return phAuto(B,v.z+' m/s²',v.m+' kg',(w,k)=>[w/v.r,phZ(Math.round(w/v.m*100)/100)+' m/s²',''],w=>phZ(w)+' N')},
  fall(V,B,v){const M=Math.max(...v.W),K=4.7/M;box(1.3,5.2,1.3,0x6b6480,-1.8,2.6,0,B);box(5,.2,2,0x4a4660,.2,.1,0,B);for(let i=1;i<6;i++)box(1.36,.08,1.36,0x575070,-1.8,i*.9,0,B);const a=new T.Group();B.add(a);box(2.2,.12,.9,0xc9a46a,.2,0,0,a);const o=box(.6,.6,.6,0x9a8f86,.9,0,0,B),t=phWert(B),u=phWert(B);
    return (w,k)=>{const T_=v.t*clamp(k/.9,0,1),h=w===null?0:Math.max(0,w-5*T_*T_);a.visible=o.visible=w!==null;a.position.y=.3+(w||0)*K;o.position.y=.55+h*K;o.rotation.z=k*3;t(w===null?'':w+' m',2.6,.4+(w||0)*K,0,'#ffd08a',1.1);u(phZ(Math.round(T_*10)/10)+' s',0,6.1,0,T_>=v.t&&h<.01&&w===v.r?'#8dffc4':'#ffe58a',1.3)}},
  brems(V,B,v){const M=Math.min(Math.max(...v.W),v.r*2.4),K=6.6/M,Z=2.8;box(11.4,.2,1.8,0x4a4660,.3,.1,0,B);box(.16,.06,1.8,0x5fe08a,Z,.23,0,B,1);box(.1,2,.1,0xffffff,Z,1.1,-.9,B,1);phSchild(B,'Linie',Z,2.6,-.9,'#8dffc4',1.2);phSchild(B,v.v+' km/h',-4.6,3,-.5,'#ffffff',1.1);
    const s=box(.12,.06,1.8,0xff8a5a,0,.23,0,B,1),t=phWert(B),c=phWagen(B,0xe0553a),r=box(.12,.2,.6,0xff3a2a,-.68,.4,0,c,1),X0=-5.2;
    return (w,k)=>{const a=Z-Math.min(w||0,M)*K,d1=Math.max(0,a-X0),d2=v.r*K,T1=d1,T2=2*d2,q=w===null?0:clamp(k/.94,0,1)*(T1+T2);s.visible=w!==null;s.position.x=a;r.visible=w!==null&&q>T1;let x=q<T1?X0+q:X0+d1+(1-(1-(q-T1)/T2)**2)*d2;c.position.set(Math.min(5.6,x)-.65,.2,0);t(w===null?'':'Bremse '+w+' m',a,1.7,.6,'#ffb08a',1)}},
  pendel(V,B,v){const M=Math.max(...v.W),Y=5.5,L=l=>.9+3.4*l/M;box(3.4,.3,.6,0x6b6480,0,Y+.15,0,B);for(const x of [-1.6,1.6])box(.25,Y,.3,0x575070,x,Y/2,-.7,B);const g=new T.Group();g.position.y=Y;B.add(g);const f=box(.07,1,.07,0xffffff,0,-.5,0,g,1),b=new T.Mesh(SPHG,mat(0xffd23b,1));b.scale.setScalar(.38);g.add(b);phSchild(B,'Ziel: '+v.T+' s',4,4.6,0,'#8dffc4',1.1);const t=phWert(B),u=phWert(B),A_=.62;
    return (w,k)=>{g.visible=w!==null;const T_=v.T*clamp(k/.92,0,1),l=L(w||1),y=-A_*Math.cos(TAU*T_/(2*Math.sqrt(w||1)));g.rotation.z=y;f.scale.y=l;f.position.y=-l/2;b.position.y=-l;t(w===null?'':phZ(w)+' m',4,3.5,0,'#ffd08a',1.1);u(phZ(Math.round(T_*10)/10)+' s',0,Y+1,0,'#ffe58a',1.3)}},
  welle(V,B,v){const K=9.4/(3*v.r),x0=-v.r*K/2,N=34,S=[...Array(N).keys()].map(i=>box(.22,.22,.6,0x5fd0ff,-4.7+i*9.4/(N-1),2.4,0,B,1));for(const s of [-1,1])box(.1,3.6,.1,0x5fe08a,s*v.r*K/2,2.4,.5,B,1);phSchild(B,'eine Welle',0,4.6,.4,'#8dffc4',1.05);phSchild(B,v.v+' m/s, '+v.f+' Hz',0,.5,.6,'#ffffff',1.05);const t=phWert(B);
    return (w,k)=>{const q=clamp(k/.7,0,1);S.forEach((m,i)=>{const x=-4.7+i*9.4/(N-1);m.position.y=2.4+(w===null?0:1.15*phE(Math.min(1,k*3))*Math.cos(TAU*((x-x0)/(w*K)+(1-phE(q))*2)))});t(w===null?'':phZ(w)+' m',0,5.4,0,'#ffd08a',1.15)}},
  grav(V,B,v){const K=1.2,X=-4.4,Y=2.4;const p=new T.Mesh(SPHG,mat(0x3f8ae0));p.scale.setScalar(1.2);p.position.set(X,Y,0);B.add(p);for(const [x,y,s] of [[-.3,.5,.55],[.4,-.2,.5],[-.5,-.5,.4]]){const m=new T.Mesh(SPHG,mat(0x5fc07a));m.scale.setScalar(s);m.position.set(X+x,Y+y,.75);B.add(m)}for(let i=1;i<=6;i++)box(.07,.4,.07,0xffffff,X+i*K,Y-1.5,0,B,1);box(6.2*K,.06,.06,0xffffff,X+3*K,Y-1.5,0,B,1);phSchild(B,'1 R',X+K,Y-2.05,0,'#ffffff',.85);phSchild(B,'6 R',X+6*K,Y-2.05,0,'#ffffff',.85);phSchild(B,'1 R: '+v.F+' N',X+1,Y+2.3,0,'#ffffff',1.05);
    const g=new T.Group();B.add(g);box(.5,.4,.4,0xdfe6ff,0,0,0,g);for(const s of [-1,1])box(.2,.06,.9,0x5fd0ff,0,.05,s*.7,g,1);const a=box(1,.12,.12,0xff8a5a,0,0,0,B,1),m=phMess(B,4.6,phZ(v.F/v.r/v.r)+' N'),t=phWert(B);
    return (w,k)=>{g.visible=a.visible=w!==null;if(w!==null){const x=X+K+(w-1)*K*phE(clamp(k*1.4,0,1));g.position.set(x+.1,Y,0);const l=clamp(.9/w,.12,.7);a.scale.x=l;a.position.set(x-.3-l/2,Y,0)}m(w===null?0:v.r*v.r/w/w*phE(clamp(k*1.3,0,1)),w!==null&&k>.8?phZ(Math.round(v.F/w/w*10)/10)+' N':'');t(w===null?'':w+' R',X+(w||1)*K,Y+1,0,'#ffd08a',1.1)}},
  brech(V,B,v){const Y=2.9,rd=x=>x*Math.PI/180;box(7.4,.06,1.8,0xffffff,0,Y,0,B,1);const D=new T.Mesh(new T.BoxGeometry(7.4,2.7,1.8),TMAT(v.u==='Luft'?0xffffff:0x5fb4ff,v.u==='Luft'?.05:.35));D.position.y=Y-1.38;B.add(D);if(v.o!=='Luft'){const O=new T.Mesh(new T.BoxGeometry(7.4,2.7,1.8),TMAT(0x5fb4ff,.35));O.position.y=Y+1.38;B.add(O)}for(let i=0;i<9;i++)box(.07,.3,.07,0xffffff,0,.4+i*.66,0,B,1);phSchild(B,v.o,3.9,Y+1.3,.4,'#ffffff',1.05);phSchild(B,v.u,3.9,Y-.8,.4,'#9fe3ff',1.05);
    const a=[-Math.sin(rd(v.a1))*2.9,Y+Math.cos(rd(v.a1))*2.9],l=new T.Group();l.position.set(a[0],a[1],0);l.rotation.z=rd(v.a1);B.add(l);box(.6,.8,.6,0xe08a2a,0,.3,0,l);phSchild(B,v.a1+'°',-Math.sin(rd(v.a1/2))*1.7,Y+Math.cos(rd(v.a1/2))*1.7+.2,.5,'#ffe58a',1.05);const P_=w=>[Math.sin(rd(w))*2.5,Y-Math.cos(rd(w))*2.5],b=P_(v.r),A_=phStrahl(B,...a,0,Y),C_=phStrahl(B,0,Y,b[0]*1.04,Y+(b[1]-Y)*1.04),g=new T.Group();B.add(g);const kr=box(.55,.55,.55,0xb06bff,0,0,0,g,1);kr.rotation.set(.7,.7,0);const gl=glow(0x7dffb0,3,0);g.add(gl);const t=phWert(B);
    return (w,k)=>{g.visible=w!==null;if(w!==null){const [x,y]=P_(w);g.position.set(x,y,.1);t(w+'°',x+.9,y-.1,.4,'#ffd08a',1)}else t('');A_(w===null?0:clamp(k/.35,0,1));C_(w===null?0:clamp((k-.35)/.35,0,1));const ok=w===v.r&&k>.68;kr.material=mat(ok?0x7dffb0:0xb06bff,1);gl.material.opacity=ok?.9:0}},
  total(V,B,v){const Y=3.4,rd=x=>x*Math.PI/180,D=new T.Mesh(new T.BoxGeometry(8,3.2,1.8),TMAT(0x5fb4ff,.35));D.position.y=Y-1.6;B.add(D);box(8,.06,1.8,0xffffff,0,Y,0,B,1);for(let i=0;i<9;i++)box(.07,.3,.07,0xffffff,0,.4+i*.68,0,B,1);phSchild(B,'Luft',4.2,Y+1,.4,'#ffffff',1.05);phSchild(B,v.o,4.2,Y-1.2,.4,'#9fe3ff',1.05);
    const l=new T.Group();B.add(l);box(.55,.75,.55,0xe08a2a,0,-.25,0,l);const t=phWert(B),u=phWert(B);let S=null;
    return (w,k)=>{l.visible=w!==null;if(w===null){if(S){S.x.forEach(m=>B.remove(m));S=null}t('');u('');return}const a=rd(w),x=-Math.sin(a)*3,y=Y-Math.cos(a)*3,ok=w>v.G;l.position.set(x,y,0);l.rotation.z=-a;if(!S||S.w!==w){if(S)S.x.forEach(m=>B.remove(m));const x_=[],b=ok?a:Math.asin(clamp(Math.sin(a)/Math.sin(rd(v.G)),0,.999)),A_=phStrahl(B,x,y,0,Y,x_),C_=ok?phStrahl(B,0,Y,-x,y,x_):phStrahl(B,0,Y,Math.sin(b)*2.6,Y+Math.cos(b)*2.6,x_);S={w,x:x_,A_,C_}}S.A_(clamp(k/.4,0,1));S.C_(clamp((k-.4)/.4,0,1));t(w+'°',x-.8,y+.4,.4,'#ffd08a',1.05);u(k<.75?'':ok?'bleibt drin':'geht hinaus',0,Y+(ok?1.1:3),.4,ok?'#8dffc4':'#ffb0a0',1.2)}}};
/* Programm-Roboter: Raster am Boden, vier Felder sind Platten. V.r0 bis V.r1: Stück des Weges, das er gerade fährt */
const RZ=2.4;
function phRobo(V){const {G,N,S}=V.v,at=(x,y)=>V.at((x-(G.n-1)/2+1.1)*RZ,y*RZ),F=Object.entries(N);V.r0=0;V.r1=S.length-1;
  for(let y=0;y<G.n;y++)for(let x=0;x<G.n;x++){const o=at(x,y),w=(G.w||[]).includes(x+','+y),m=box(RZ-.12,w?1.3:.1,RZ-.12,w?0x8a5a4a:(x+y)%2?0x3f3a66:0x4b4578,o.x,ht(o.x,o.z)+(w?.6:.06),o.z,V.x);m.rotation.y=V.yaw}
  for(const [k,[x,y]] of F)phPlatte(V,at(x,y),k,{w:k,r:1.05});
  const B=V.bot=new T.Group();V.x.add(B);box(1,.75,.9,0xdfe6ff,0,.65,0,B);box(.75,.5,.7,0x4aa3ff,0,1.3,0,B);for(const x of [-.18,.18])box(.14,.14,.08,0x7dffb0,x,1.34,-.37,B,1);for(const x of [-.5,.5])box(.2,.45,1,0x2a2340,x,.25,0,B);box(.06,.4,.06,0xffffff,0,1.7,0,B,1);box(.16,.16,.16,0xffd23b,0,1.95,0,B,1);{const p=box(.22,.06,.9,0xffd23b,0,.12,-1,B,1),q=box(.6,.06,.22,0xffd23b,0,.12,-1.35,B,1);p.renderOrder=q.renderOrder=3}
  V.mod=(w,k)=>{const i=w===null?V.r0:V.r0+(V.r1-V.r0)*k,a=Math.floor(i),b=Math.min(a+1,S.length-1),t=phE(i-a),p=at(S[a][0],S[a][1]),q=at(S[b][0],S[b][1]),x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;let dd=(S[b][2]-S[a][2]+4)%4;if(dd===3)dd=-1;B.position.set(x,ht(x,z)+.1,z);B.rotation.y=V.yaw-(S[a][2]+dd*t)*Math.PI/2};V.mod(null,0)}
/* Binär-Schalter: je Stelle eine Platte mit ihrem Wert, dahinter die Lampen */
function phBits(V){const n=V.v.n;V.bit=Array(n).fill(0);V.lam=[];for(let i=0;i<n;i++){const X=(i-(n-1)/2)*3.2;phPlatte(V,V.at(X,0),'',{bi:i,wt:2**(n-1-i)});const o=V.at(X*.62,5.5),g=new T.Group();g.position.set(o.x,ht(o.x,o.z),o.z);g.rotation.y=V.yaw;V.x.add(g);box(1.5,.3,1,0x575070,0,.15,0,g);box(.3,1.6,.3,0x6b6480,0,1,0,g);const b=new T.Mesh(SPHG,mat(0x4a4660));b.scale.setScalar(.62);b.position.y=2.3;g.add(b);const l=glow(0xffe07a,4.4,0);l.position.y=2.3;g.add(l);V.lam.push({b,l,g})}
  phPlatte(V,V.at(0,-3.8),'Prüfen',{n:'Q'});V.mod=()=>{};phBit(V)}
const phSum=V=>V.bit.reduce((s,b,i)=>s+b*2**(V.v.n-1-i),0);
function phBit(V){for(const p of V.L)if(p.wt){const o=V.bit[p.bi];phLab(p,p.wt+(o?': 1':': 0'),o?'#8dffc4':'#ffffff');p.bg.material.color.setHex(o?0x1f9a5a:0x1f6fb0)}V.lam.forEach((l,i)=>{const o=V.bit[i];l.b.material=mat(o?0xfff0a0:0x4a4660,o?1:0);l.l.material.opacity=o?.85:0;if(l.s)l.g.remove(l.s);l.s=phSchild(l.g,''+o,0,3.3,0,o?'#8dffc4':'#ffffff',1.5)})}
/* Stromkreis am Boden: hintere Reihe Quelle und Hauptkreis, davor die Zweige */
function phKreis(V){const N=V.v.N,n=N.b.length,D=z=>(n-z)*4.2,W=(a,b,z)=>{const p=V.at(...a),q=V.at(...b),L=Math.hypot(q.x-p.x,q.z-p.z),k=Math.max(1,Math.round(L/1.6));for(let i=0;i<k;i++){const u=i/k,w=(i+1)/k,x0=p.x+(q.x-p.x)*u,z0=p.z+(q.z-p.z)*u,x1=p.x+(q.x-p.x)*w,z1=p.z+(q.z-p.z)*w,m=box(L/k+.04,.09,.24,0x8a93b0,(x0+x1)/2,(ht(x0,z0)+ht(x1,z1))/2+.1,(z0+z1)/2,V.x,1);m.rotation.y=-Math.atan2(z1-z0,x1-x0);V.dr.push([m,z])}};V.dr=[];V.la=[];V.zu=new Set();
  for(let z=0;z<=n;z++)W([-8,D(z)],[8,D(z)],z);for(let z=0;z<n;z++)for(const s of [-8,8])W([s,D(z)],[s,D(z+1)],'r');
  for(const p of kreisPos(N)){const o=V.at((p.x-.5)*16,D(p.z)),y=ht(o.x,o.z);if(p.n==='Q'){phPlatte(V,o,'Einschalten',{n:'Q'});continue}
    if(p.n[0]==='S'){const q=phPlatte(V,o,p.n+' offen',{n:p.n});q.h=new T.Group();q.h.position.set(o.x,y+.2,o.z);q.h.rotation.y=V.yaw;V.x.add(q.h);const a=new T.Group();a.position.x=-1.1;q.h.add(a);box(2.2,.14,.2,0xffe9b0,1.1,0,0,a,1);q.a=a;a.rotation.z=.6;continue}
    const g=new T.Group();g.position.set(o.x,y,o.z);V.x.add(g);if(p.n[0]==='D'){g.rotation.y=V.yaw;const s=p.n[1]==='v'?1:-1,c=new T.Mesh(new T.ConeGeometry(.75,1.3,3),mat(0xb06bff,.6));c.rotation.z=-s*Math.PI/2;c.position.y=.85;g.add(c);box(.18,1.5,.9,0xffffff,s*.75,.85,0,g,1);phSchild(g,s>0?'Diode →':'← Diode',0,.05,1.2,'#dcc4ff',.75);continue}box(.8,.5,.8,0x575070,0,.25,0,g);const b=new T.Mesh(SPHG,mat(0x4a4660));b.scale.setScalar(.55);b.position.y=1;g.add(b);const l=glow(0xffe07a,4.6,0);l.position.y=1;g.add(l);const s=phSchild(g,p.n,0,2.2,0,'#ffffff',1.3);V.la.push({n:p.n,b,l,s})}
  const K=[...new Set(V.L.filter(p=>p.n!=='Q').map(p=>p.n))],Z=V.ziel=new Set(V.v.ziel),gl=a=>a.size===Z.size&&[...a].every(x=>Z.has(x));V.gl=gl;
  /* ab Akt 2 stehen manche Schalter schon auf zu */if(A)do{V.zu=new Set(K.filter(()=>R()<.4))}while(gl(kreisAn(N,V.zu)));phStell(V)}
function phStell(V){for(const p of V.L)if(p.a){const z=V.zu.has(p.n);phLab(p,p.n+(z?' zu':' offen'),z?'#8dffc4':'#ffffff');p.bg.material.color.setHex(z?0x1f9a5a:0x1f6fb0);p.zz=z?0:.6}}
function phLicht(V,an){const N=V.v.N,on=an.size>0,ok=Z=>Z.every(n=>n[0]==='S'?V.zu.has(n):n!=='Dr');for(const [m,z] of V.dr)m.material=mat(on&&(z==='r'||z===0||ok(N.b[z-1]))?0xffd23b:0x8a93b0,1);for(const l of V.la){const a=an.has(l.n);l.b.material=mat(a?0xfff0a0:0x4a4660,a?1:0);l.l.material.opacity=a?.85:0}}
const phLa=(V,an)=>V.la.length===1?an.size?'L1 leuchtet':'L1 bleibt dunkel':kreisLa(V.v.N,an);
function phFehl(V,mine,txt){addShake(.15);if(!V.n)learn(V.q,false);verFehl(V,txt)}
/* Was beim Versuch herauskam, in einem Satz */
/* = wenn die Zahl genau stimmt, sonst ≈ gerundet auf n Stellen */const phGl=(x,n)=>{const r=Math.round(x*10**n)/10**n;return (Math.abs(r-x)<1e-9?'= ':'≈ ')+phZ(r)};
const PHW={tauch:(v,w)=>`In ${phZ(w)} m Tiefe sind es ${phZ(w)} · 10 = ${phZ(w*10)} kPa. Gesucht sind ${v.r*10} kPa.`,
  boot:(v,w)=>`Der Auftrieb ist ${v.V} · 10 N = ${v.r} N. Mit ${w} N ist das Boot ${w<v.r?'leichter, also steigt es':'schwerer, also sinkt es'}.`,
  heiz:(v,w)=>`${phZ(w)} kJ erwärmen ${phZ(v.m)} kg Wasser nur um ${phZ(w)} : (4,2 · ${phZ(v.m)}) ${phGl(w/4.2/v.m,1)} K. Es sollen ${v.T} K sein.`.replace('nur ',w<v.r?'nur ':'schon '),
  ohm:(v,w)=>`Mit ${phZ(w)} Ω fließen ${phZ(v.U)} : ${phZ(w)} ${phGl(v.U/w,2)} A. Es sollen ${phZ(v.I)} A sein, der Widerstand muss also ${w<v.r?'größer':'kleiner'} sein.`,
  trafo:(v,w)=>`Mit ${w} Windungen entstehen ${phZ(Math.round(v.U1*w/v.N1*10)/10)} V. Es sollen ${v.U2} V sein, also ${v.U2>v.U1?phZ(v.U2/v.U1)+'-mal so viele Windungen wie links':'nur ein '+({2:'Halb',4:'Viertel',5:'Fünf',10:'Zehn'}[v.U1/v.U2]||'Teil')+({2:'es',4:'',5:'tel',10:'tel'}[v.U1/v.U2]||'')+' der Windungen von links'}.`.replace('nur ein Halbes der','nur halb so viele').replace('halb so viele Windungen von links','halb so viele Windungen wie links'),
  beschl:(v,w)=>`Mit ${phZ(w)} m/s² sind es nach ${v.t} s ${phZ(w)} · ${v.t} = ${phZ(w*v.t)} m/s. Es sollen ${v.v} m/s sein.`,
  fall:(v,w)=>`In ${v.t} s fällt der Stein 5 · ${v.t}² = ${v.r} m. Aus ${w} m Höhe ${w<v.r?'ist er zu früh unten':'ist er dann noch in der Luft'}.`,
  kraft:(v,w)=>`${phZ(w)} N : ${v.m} kg ${phGl(w/v.m,2)} m/s². Es sollen ${v.z} m/s² sein.`,
  brems:(v,w)=>`Der Bremsweg ist (${v.v} : 10)² = ${v.v/10}² = ${v.r} m. Mit ${w} m ${w<v.r?'bremst es zu spät und fährt über die Linie':'bremst es zu früh und bleibt vor der Linie stehen'}.`,
  pendel:(v,w)=>`Mit ${phZ(w)} m dauert eine Schwingung 2 · √${phZ(w)} ${phGl(2*Math.sqrt(w),1)} s. Es sollen ${v.T} s sein, das Pendel muss ${w<v.r?'länger':'kürzer'} sein.`,
  welle:(v,w)=>`λ = v : f = ${v.v} : ${v.f}. Eine Welle mit ${phZ(w)} m ist zu ${w<v.r?'kurz':'lang'} für die Marken.`,
  grav:(v,w)=>`Bei ${w} R ${w===1?`sind es ${v.F} N`:`ist die Kraft ${w}² = ${w*w}-mal kleiner: ${v.F} : ${w*w} ${phGl(v.F/w/w,1)} N`}. Es sollen ${phZ(v.F/v.r/v.r)} N sein, also ${v.r*v.r}-mal kleiner als bei 1 R.`,
  brech:(v,w)=>w===v.a1?`Mit ${w}° würde der Strahl gerade weitergehen. Er wird aber ${v.r<v.a1?'zum Lot hin':'vom Lot weg'} gebrochen.`:`Der Strahl geht an ${w}° vorbei. Lies in der Tabelle die Zeile mit ${v.a1}° ${v.o==='Luft'?`in Luft ab`:`im ${v.o} rückwärts ab`}.`,
  total:(v,w)=>`${w}° ist kleiner als der Grenzwinkel ${v.G}°. Das Licht geht hinaus in die Luft.`},
 PHH={tauch:v=>`${v.r*10} kPa : 10 kPa je Meter = ?`,boot:v=>`Auftrieb: ${v.V} · 10 N = ? Schweben: beide Kräfte gleich`,heiz:v=>`Q = ${phZ(v.m)} · 4,2 · ${v.T}`,ohm:v=>`R = ${phZ(v.U)} V : ${phZ(v.I)} A`,trafo:v=>`${v.U1} V → ${v.N1}     ${v.U2} V → ?`,beschl:v=>`a = ${v.v} m/s : ${v.t} s`,fall:v=>`s = 5 · ${v.t}²`,kraft:v=>`F = ${v.m} · ${v.z}`,brems:v=>`${v.v} : 10 = ${v.v/10}, dann ${v.v/10}² = ?`,pendel:v=>`√l = ${v.T} : 2, dann quadrieren`,welle:v=>`λ = ${v.v} : ${v.f}`,grav:v=>`${v.F} : ? = ${phZ(v.F/v.r/v.r)}. Welche Zahl mal sich selbst ist das?`,brech:v=>`In der Tabelle die Zeile mit ${v.a1}° suchen`,total:v=>`Der Winkel muss größer sein als ${v.G}°`};
/* Vor dem ersten Fehler nur die Formel, erst danach mit den Zahlen der Aufgabe (phHilf) */
const PHF={spiegel:v=>v.s?'Winkel zum Lot + Winkel zum Spiegel = 90°':'Einfallswinkel = Reflexionswinkel',waage:'Masse = Dichte · Volumen',zyl:'Volumen = Stand mit Stein − Stand ohne Stein',fahrt:'Geschwindigkeit = Weg : Zeit',hebel:'links Kraft · Weg = rechts Kraft · Weg',feder:'Doppelte Kraft, doppelte Verlängerung',hub:'Energie = Gewichtskraft · Höhe',
  tauch:'Je Meter Tiefe kommen 10 kPa dazu',boot:'Schweben: Auftrieb = Gewichtskraft',heiz:'Q = m · c · ΔT',ohm:'R = U : I',trafo:'Spannungen und Windungen stehen im gleichen Verhältnis',beschl:'a = v : t',fall:'s = g/2 · t²',kraft:'F = m · a',brems:'Erst v : 10, dann mit sich selbst malnehmen',pendel:'T = 2 · √l',welle:'λ = v : f',grav:'Doppelter Abstand: Kraft durch 4'};
function phWarum(v,w){if(PHW[v.a])return PHW[v.a](v,w);if(v.a==='robo')return v.F[w]||'';if(v.a==='bits'){const T_=[...''+w].map((b,i,a)=>+b?2**(a.length-1-i):0).filter(Boolean),s=T_.reduce((a,b)=>a+b,0);return `${w} = ${T_.length>1?T_.join(' + ')+' = ':''}${s}. Gesucht ist ${v.Z}, das ist ${s<v.Z?v.Z-s+' mehr':s-v.Z+' weniger'}.`}
  if(v.a==='spiegel')return w===90-v.r&&v.r!==45?`${w}° ist der Winkel zum Spiegel. Gemessen wird aber zum Lot, der gestrichelten Linie.`:`Der Strahl geht an ${w}° vorbei. Er kommt im gleichen Winkel zum Lot zurück, in dem er auftrifft.`;
  if(v.a==='waage')return `Links: ${phZ(v.d)} g/cm³ · ${v.V} cm³. Das ist ${w<v.r?'mehr':'weniger'} als ${phZ(w)} g, also sinkt die ${w<v.r?'linke':'rechte'} Seite.`;if(v.a==='zyl')return `${v.v0} ml + ${phZ(w)} ml = ${phZ(v.v0+w)} ml. Das Wasser soll aber bei ${v.v0+v.r} ml stehen.`;
  if(v.a==='fahrt')return `Mit ${phZ(w)} m/s fährt es in ${v.t} s ${phZ(w)} · ${v.t} = ${phZ(w*v.t)} m weit. Die Fahne steht bei ${v.s} m.`;
  if(v.a==='stoff'){const m=x=>phZ(x).replace('-','−')+' °C';return `Bei ${m(w)} ist ${v.n} ${w<v.S?'fest, denn das liegt unter der Schmelztemperatur '+m(v.S):w>v.D?'gasförmig, denn das liegt über der Siedetemperatur '+m(v.D):'flüssig, denn das liegt zwischen '+m(v.S)+' und '+m(v.D)}.`}
  if(v.a==='hebel'){const a=v.F1*v.l1,b=v.F2*w;return `Links ${v.F1} · ${v.l1} = ${a}, rechts ${v.F2} · ${w} = ${b}. Die ${b>a?'rechte':'linke'} Seite sinkt.`}
  if(v.a==='feder'){const s=w*v.s0/v.F0;return `Bei ${w} N wird die Feder ${s<v.s?'nur':'schon'} ${phZ(s)} cm länger. Es sollen ${v.s} cm sein.`}if(v.a==='hub')return `${v.F} N · ${w} m = ${v.F*w} J. Es sollen ${v.E} J sein.`;
  const E=v.F*w,b=Math.max(0,E-v.Q);return v.Q?`Am Start ${v.F} N · ${w} m = ${E} J. Nach der Reibung bleiben ${b} J, das reicht für ${phZ(b/v.F)} m.`:`Ohne Reibung kommt die Kugel wieder ${w} m hoch. Es sollen ${v.H} m sein.`}
function phTick(dt,V){const frei=P.y<.6&&!(P.dashT>0)&&!P.leap,kr=V.v.a==='kreis',ro=V.v.a==='robo',bi=V.v.a==='bits',D=ro?.5+(V.r1-V.r0)*.3:1.6;
  for(const p of V.L){const d=Math.hypot(P.x-p.x,P.z-p.z);p.s.scale.copy(p.s0).multiplyScalar(clamp(d/6.5,.42,2.1));p.s.position.y=p.y+(kr?innerHeight<560?1.1:1.6:V.v.a==='robo'?1.35:.75)+clamp(d-5,0,12)*.06;if(p.a)p.a.rotation.z+=(p.zz-p.a.rotation.z)*Math.min(1,dt*12)}
  if(V.res){const r=V.res;r.t+=dt;if(!kr)V.mod(r.w,Math.min(1,r.t/D),dt);/* Stimmt der Wert, bleibt das Ergebnis etwas länger stehen, damit man es ansehen kann */if(r.ok&&r.t>(kr?.6:bi?.4:D)&&!r.m){r.m=1;V.msg='✓ Passt! Schau dir das Ergebnis an.';V.mt=tA+9;sfx('item')}if(r.t<(kr?1.3:bi?.9:D+.5)+(r.ok?1.6:0))return;V.res=null;
    if(r.ok){livePopR(r.p);return liveRight()}if(kr){const an=r.an,z=V.ziel,x=[...z].find(n=>!an.has(n)),y=[...an].find(n=>!z.has(n)),off=x&&[...V.v.N.m,...(V.v.N.b.find(b=>b.includes(x))||[])].filter(n=>n[0]==='S'&&!V.zu.has(n));phLicht(V,new Set());
      return phFehl(V,phLa(V,an),x?`${x} bleibt dunkel. ${off&&off.length?off.join(' und ')+(off.length>1?' sind':' ist')+' auf dem Weg noch offen.':'Es gibt keinen geschlossenen Weg zurück zur Quelle.'}`:`${y} leuchtet auch, denn der Weg durch ${y} ist geschlossen.`,r.p)}
    if(ro){/* nach dem ersten Fehler steht der Roboter schon auf halbem Weg: von dort geht es weiter */V.r0=V.r1;V.r1=V.v.S.length-1;return phFehl(V,r.w,V.v.F[r.w]+(V.n?'':' Der Roboter ist jetzt schon bis zur Hälfte gefahren.'),r.p)}
    /* Der falsche Zustand bleibt stehen, bis man einen neuen Wert probiert: So passt das Bild zum Fehlertext */phFehl(V,bi?r.w:phW(r.w,V.v.e),phWarum(V.v,r.w),r.p);return}
  for(const p of V.L){const on=Math.hypot(P.x-p.x,P.z-p.z)<p.r&&frei,hold=p.a||p.wt?.3:1;if(!on)p.arm=1;p.t=on&&p.arm?p.t+dt:Math.max(0,p.t-dt*3);p.fill.scale.setScalar(clamp(p.t/hold,.001,1));if(p.t<hold)continue;p.t=0;p.arm=0;V.mt=0;
    if(p.a){V.zu.has(p.n)?V.zu.delete(p.n):V.zu.add(p.n);phStell(V);sfx('hit');return}
    if(p.wt){V.bit[p.bi]^=1;phBit(V);sfx('hit');return}
    if(bi){const w=V.bit.join('');sfx('item');V.res={t:0,w,p,ok:phSum(V)===V.v.Z};return}
    if(kr){const an=kreisAn(V.v.N,V.zu);phLicht(V,an);sfx(an.size?'item':'hit');V.res={t:0,an,p,ok:V.gl(an)};return}
    sfx('item');const ok=p.w===V.v.r;if(ro)V.r1=ok||V.n?V.v.S.length-1:V.v.S.length>>1;V.res={t:0,w:p.w,p,ok};return}}
const phFrage=V=>{if(V.v.a==='bits')return `Stelle die Zahl ${V.v.Z} binär ein.`;if(V.v.a!=='kreis')return V.q.q;const t=kreisLa(V.v.N,V.ziel);return V.la.length===1?'Schalte so, dass L1 leuchtet.':t==='beide'?'Schalte so, dass beide Lampen leuchten.':/^nur/.test(t)?`Schalte so, dass ${t} leuchtet.`:`Schalte so, dass nur ${t} leuchten.`},
  phTxt=V=>V.v.a==='robo'?'Lies das Programm. Stell dich auf das Feld, auf dem der Roboter am Ende steht.':V.v.a==='bits'?'Lauf über eine Platte, um ihr Bit zu wechseln. Stell dich dann auf „Prüfen“.':V.v.a==='kreis'?'Lauf über die Schalter, um sie umzulegen. Stell dich dann auf „Einschalten“.':'Stell dich auf den passenden Wert und schau dir den Versuch an.',
  phHilf=v=>PHH[v.a]?PHH[v.a](v):v.a==='spiegel'?(v.s?`Winkel zum Lot: 90° − ${v.s}° = ?`:'Einfallswinkel = Reflexionswinkel'):v.a==='waage'?`m = ${phZ(v.d)} · ${v.V}`:v.a==='zyl'?`${v.v0+v.r} ml − ${v.v0} ml = ?`:v.a==='fahrt'?`v = ${v.s} m : ${v.t} s`:v.a==='stoff'?`unter ${phW(v.S,'°C')} fest, über ${phW(v.D,'°C')} gasförmig, dazwischen flüssig`:v.a==='hebel'?`${v.F1} · ${v.l1} = ${v.F2} · ?`:v.a==='feder'?`${v.F0} N → ${v.s0} cm     ? N → ${v.s} cm`:v.a==='hub'?`${v.F} N · ? = ${v.E} J`:v.a==='bahn'?`Am Ziel: ${v.F} N · ${v.H} m = ${v.F*v.H} J${v.Q?`, dazu ${v.Q} J Reibung`:''}`:'';
const phPan=V=>`<b>${/robo|bits/.test(V.v.a)?'':TKN.versuch+': '}${PHN[V.v.a]}</b><p class="tx lq">${esc(phFrage(V))}</p>`+(V.v.a==='kreis'?kreisSvg(V.v.N,V.zu,V.res?V.res.an:new Set()):V.v.a==='robo'?V.r0?roboSvg(V.v.G,V.v.P,V.v.N,V.v.py,V.v.S.slice(0,V.r0+1),1):V.q.svg:V.v.a==='bits'?`<p class="phb">${V.bit.join(' ')}${maHilf(V)?` <small>= ${phSum(V)}</small>`:''}</p>`:maHilf(V)?`<p class="phh">${esc(V.n?phHilf(V.v):PHF[V.v.a]?typeof PHF[V.v.a]==='string'?PHF[V.v.a]:PHF[V.v.a](V.v):phHilf(V.v))}</p>`:'')+(V.msg&&V.mt>tA?`<p class="${V.msg[0]==='✗'?'no':'tx lh'}">${esc(V.msg)}</p>`:innerHeight<560&&tA>V.t0+8?'':`<p class="tx lh">${esc(phTxt(V))}</p>`);
function livePan(){if(liveOn()&&enc.live.ma)return maPan(enc.live);if(liveOn()&&enc.live.ph)return phPan(enc.live);return ''}

/* ---------- Beute-Wahl: Schreine, Wächter und Bosse zeigen drei passende Gegenstände, einen nimmt man und trägt ihn sofort ----------
   Die drei Karten haben verschiedene Rollen: eine für Schaden, eine zum Überleben, eine zum Ausprobieren. */
const DEFK=['arm','life','regen','lpk'];
/* Gewinn gegenüber dem getragenen Teil, getrennt nach Schaden (o), Überleben (d) und Tempo (t) */
function gainOf(it){const W=affW(),a=istats(it),cur=curOf(it),b=cur?istats(cur):{},g={o:0,d:0,t:0};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))g[k==='spd'?'t':DEFK.includes(k)?'d':'o']+=((a[k]||0)-(b[k]||0))*ringK(it.slot)*(W[k]||0);return g}
const canWear=it=>!equipErr(it)&&!(it.slot==='weapon'&&hasT('hand'));
function lootTrio(rar,uq=0){const L=[],used=()=>L.map(c=>c.it.slot);
  const roll=(n,key)=>{let b=null,bs=-1e9;for(let i=0,k=0,miss=0;i<80&&k<n;i++){const it=genItem(rar());if(!canWear(it)||misfit(it)||used().includes(it.slot))continue;const G=gainOf(it);if(i<50&&score(it)<=0||G.o+G.d+G.t<=0&&miss++<1)continue;/* nie etwas anbieten, das zu keiner Fähigkeit passt. Schwächeres nur einmal neu würfeln: Wären alle Karten besser, würde die Ausrüstung viel zu schnell stark */k++;const s=key(G);if(s>bs){bs=s;b=it}}if(b)L.push({it:b})};
  for(let i=0,t=0;i<uq&&t<40;t++){const it=genUnique(A);if(canWear(it)&&!L.some(c=>c.it.uid===it.uid)){L.push({it});i++}}
  if(L.length<3)roll(2,g=>g.o);if(L.length<3)roll(2,g=>g.d-Math.max(0,g.o)*.6);
  /* dritte Karte: manchmal eine andere Waffe, sonst irgendein weiterer Platz */
  if(L.length<3&&C.gear.weapon&&!hasT('hand')&&R()<.35&&!used().includes('weapon')){const it=genItem(rar(),undefined,'weapon',pick(Object.keys(WPN).filter(w=>w!==C.gear.weapon.wt)));if(canWear(it))L.push({it})}
  while(L.length<3){const n=L.length;roll(1,g=>g.o+g.d+g.t);if(L.length===n)break}
  /* mindestens eine Karte soll sich lohnen */const gut=it=>{const G=gainOf(it);return it.uid||G.o+G.d+G.t>0};if(L.length&&!L.some(c=>gut(c.it)))for(let i=0;i<60;i++){const it=genItem(rar());if(canWear(it)&&!misfit(it)&&gut(it)&&!L.slice(1).some(c=>c.it.slot===it.slot)){L[0]={it};break}}
  return shuffle(L)}
/* ---------- Gewinn vorher zeigen ----------
   Vor jeder Schrein-Frage steht fest, aus welchen drei Teilen man danach wählt: meist eins für Schaden, eins zum Überleben, eins zum Ausprobieren.
   Sie bleiben am Schrein, bis man ihn schafft (zone.shr[i].pr). Beim Wagnis genauso: enc.pv.L sind die drei Teile, enc.pv.ex ist, was dazukommt. */
const rarS=s=>hRar([R()<.3?1:0,R()<.6?1:2,R()<.35?1:2,2,2][s-1]);
function preisWag(s){const n=s+1,ex={gems:[],orbs:[]};if(n===3)ex.gems.push(randGem(.5));else if(n===4){ex.orbs.push(randOrb());if(R()<.5)ex.orbs.push(randOrb())}else if(n===5){ex.gems.push(randGem(.6));ex.orbs.push('map')}
  return {L:lootTrio(()=>rarS(n),n===5&&R()<.5?1:0),ex}}
/* die zwei wichtigsten Verbesserungen eines Teils in Worten */
function plusTxt(it){const W=affW(),a=istats(it),cur=curOf(it),b=cur?istats(cur):{},rk=ringK(it.slot);return Object.keys(a).map(k=>[k,rnd(k,(a[k]-(b[k]||0))*rk)]).filter(x=>x[1]>0).sort((x,y)=>y[1]*(W[y[0]]||0)-x[1]*(W[x[0]]||0)).slice(0,2).map(([k,v])=>affTxt(k,v)).join(', ')}
const gwHtml=L=>`<span class="gws">${L.map(({it})=>`<span class="gw"><span class="li">${teilIco(it)}</span><span><b style="color:${RC[it.rar]}">${esc(klein()&&!it.uid?cap1(itype(it)):it.name)}</b>${klein()?'':`<small>${esc(it.uid?'★ Legendär':plusTxt(it)||RARN[it.rar]+' · '+itype(it))}</small>`}</span></span>`).join('')}</span>`,
  shrPreis=()=>{const S=enc&&zone.shr[enc.si];return S?enc.stage>0&&!enc.wa&&enc.pv?enc.pv.L:S.pr||(S.pr=lootTrio(()=>rarS(1))):null};
function gewinn(){const L=shrPreis(),e=$('pgw');e.hidden=!L;if(L)e.innerHTML='<i>🎁 Richtig: Nimm eins davon mit</i>'+gwHtml(L)}
/* Eine Karte: Rolle, Werte gegenüber jetzt und was dafür abgelegt wird */
const cap1=s=>s[0].toUpperCase()+s.slice(1);
function lootOpt(c,f){const it=c.it,cur=curOf(it),g=gainOf(it),off=it.slot==='weapon'&&C.gear.off&&!offOk(C.gear.off.wt,it)?C.gear.off:null,wp=it.slot==='weapon'&&misfit(it);
  const [k,t]=it.uid?['uq','★ Besondere Kraft']:wp?['ot','↺ Andere Waffe'+(WPN[it.wt].sk!==WPN[C.gear.weapon.wt].sk?': '+SKILLS[WPN[it.wt].sk].n:'')]:g.o+g.d+g.t<=0?['no',cur?'Schwächer als dein jetziges Teil':'Passt nicht zu deinen Fähigkeiten']:g.t>g.o&&g.t>g.d?['sp','➤ Schneller unterwegs']:g.o>=g.d?['of',(istats(it).dmg||0)<(cur&&istats(cur).dmg||0)?'⚔ Anderer Angriff':'⚔ Mehr Schaden']:['df','🛡 Hält mehr aus'];
  /* Klasse 1: Bild, einfacher Name und ein Wort, was es bringt */if(klein())return {it,n:it.uid?it.name:cap1(itype(it)),cls:'loot '+RN[it.rar],f:()=>f(c),h:`<span class="li">${teilIco(it)}</span><u class="${k}">${esc(k==='no'?'Schwächer als deins':t.split(':')[0])}</u>`};
  return {it,n:it.name,cls:'loot '+RN[it.rar],f:()=>f(c),h:`<span class="li">${teilIco(it)}</span><i class="ty">${esc(RARN[it.rar]+' · '+itype(it))}</i><u class="${k}">${esc(t)}</u>${uE(it)?`<p class="ue">★ ${esc(uE(it))}</p>`:''}${uX(it)?`<p class="ux">⚠ ${esc(uX(it))}</p>`:''}${wTab(it)}${off?`<p class="ux">⚠ Dazu passt kein ${esc(itype(off))}, du legst also auch „${esc(off.name)}“ ab.</p>`:''}<small>${cur?'statt '+esc(cur.name):'Der Platz ist noch frei'}</small>${c.sw?'<small class="py">🐍 von deinem Beutefilter getauscht</small>':''}`}}
/* Gewählt heißt getragen. Das alte Teil kommt in den Rucksack. */
function wear(it){const cur=curOf(it);equip(it);refreshP();sfx('item');let t=cur?' · '+cur.name+' liegt im Rucksack':'';if(cur&&C.pet.auto&&!cur.uid&&!cur.mk&&petHungry()&&score(cur)<=score(it)){const i=C.bag.indexOf(cur);if(i>=0){C.bag.splice(i,1);t=' · '+cur.name+': '+petFeed(foodOf(cur))}}lootItem(it,'✔ Angelegt'+t,1);if(it.uid)banner(it.name,it.lore)}
const noGold=L=>Math.max(5,...L.filter(c=>!c.it.uid).map(c=>sellP(c.it)));
/* Der selbst geschriebene Beutefilter prüft auch die Karten: Was er ablehnt, wird einmal gegen etwas anderes getauscht. */
function filterCards(L,rar,draw){if(!filterOn())return;const me=offer;L.forEach(c=>{if(c.it.uid||c.chk)return;c.chk=1;fq.push({v:c.it,cb:ok=>{if(ok!==false||state!=='pick'||offer.src!==me.src)return;const o=L.filter(x=>x!==c).map(x=>x.it.slot);
  for(let i=0;i<40;i++){const it=genItem(rar());if(canWear(it)&&!misfit(it)&&!o.includes(it.slot)&&(i>30||score(it)>0)){c.it=it;c.sw=1;break}}draw()}})});if(!fBusy)flushFilter()}
let lootQ=null;
/* Nach Wächter und Boss kurz warten, damit man den Sieg sieht. Wer vorher ins Portal läuft, bekommt die Wahl dort. */
function queueLoot(q){lootQ=q;const go=()=>{if(!lootQ)return;if(state!=='play'||enc){later.push({t:.5,f:go});return}const q=lootQ;lootQ=null;offerLoot(q)};later.push({t:1.3,f:go})}
function offerLoot(q){const src={};let n=q.n||1,t0=performance.now();const rar=q.rar||(()=>Math.max(1,...q.L.map(c=>c.it.uid?2:c.it.rar))),
  draw=()=>{const G=noGold(q.L),opts=q.L.map(c=>lootOpt(c,()=>{q.L.splice(q.L.indexOf(c),1);wear(c.it);if(--n>0&&q.L.length){t0=performance.now();draw()}else closePick()}));
    opts.push({n:'Nichts davon',d:'Dafür +'+G+' Gold',cls:'no',f:()=>{C.gold+=G;run.gold+=G;sfx('gold');lootGold(G);closePick()}});
    openPick(q.t,(n>1?'Die Gefahr zahlt sich aus: Du darfst zwei Dinge nehmen.':q.n>1?'Nimm noch eins.':'Nimm eins davon mit.')+' Es wird sofort angelegt, dein altes Teil kommt in den Rucksack.',opts);$('cards').className='cards lootc';offer.src=src;offer.t0=t0};
  draw();filterCards(q.L,rar,draw)}
/* ---------- Gefahr: Jede bestandene Zusatzfrage macht das ganze Gebiet schwerer und seine Beute besser ----------
   Je Stufe: alle Gegner und der Wächter bekommen mehr Leben und Schaden, eine Elite-Gruppe kommt dazu, die Beute wächst. Gilt nur für dieses Gebiet und endet beim Tod. */

/* ---------- Ereignisse: eins je Gebiet, freiwillig, violetter Lichtstrahl ----------
   dieb fangen · kern verteidigen · bit Zahl mit Bodenplatten einstellen · sort Steine der Reihe nach berühren · paket über drei Router zustellen.
   In jedem Akt kommt jede Art einmal vor. Zur Belohnung wählt man zwischen einem Segen (gilt bis zum Ende des Gebiets), Kugeln und Gold. */
const EVS=['sort','dieb','kern','bit','paket'],EVC=0xc58bff,KERN_R=6,KERN_T=20,DIEB_T=30,
  EVN={dieb:'Datendieb',kern:'Datensicherung',bit:'Bit-Schloss',sort:'Sortiersteine',paket:'Eilpaket'},
  SEG={wut:['Segen der Wut','+25 % Schaden'],schutz:['Segen des Schutzes','25 % weniger Schaden durch Gegner'],eile:['Segen der Eile','+20 % Tempo'],glueck:['Segen des Glücks','50 % mehr Gold und Funde von Gegnern']};
let evt=null;
const EVG={dieb:'Golddieb',kern:'Kristall bewachen',bit:'Plus-Schloss',sort:'Zahlensteine',paket:'Eilpost'},evN=k=>(PAK().EVN||{})[k]||(grund()?EVG:EVN)[k];
/* Das Zahlenschloss braucht Plusaufgaben oder das Thema Binärzahlen (mech.bit): Sonst stehen dort Sortiersteine */
const evArt=k=>k==='bit'&&grund()&&!PAK().plus&&!(mech().bit||[]).some(([i,u])=>tkIn(i,u))?'sort':k;
const segOn=k=>!!(zone&&zone.seg===k);
const evFar=(x,z)=>Math.min(...zone.shr.map(s=>Math.hypot(s.x-x,s.z-z)),Math.hypot(zone.wx-x,zone.wz-z)+4,Math.hypot(P.x-x,P.z-z));
function evBeam(g,c=EVC){const bm=new T.Mesh(BOX,ADD(c,.32));bm.material.fog=false;bm.scale.set(.35,30,.35);bm.position.y=15;g.add(bm);evt.bm.push({m:bm,g,o:bm.material.opacity});return bm}
/* Felsen und Bäume rund um den Platz: je weniger, desto besser. Was trotzdem auf Platten oder Steinen steht, hält dort niemanden auf, sonst wäre das Rätsel unlösbar. */
const EVR={dieb:1,kern:7,bit:10,sort:8.5,paket:3},evObs=(x,z,r)=>obs.reduce((n,b)=>n+(Math.hypot(b.x-x,b.z-z)<r+b.r?1:0),0);
function evClean(x,z,r){for(let i=obs.length-1;i>=0;i--)if(Math.hypot(obs[i].x-x,obs[i].z-z)<obs[i].r+r){const w=obs[i].w;if(w)for(const j of [0,1]){const m=WMS[j];if(!m||w[j*2]===w[j*2+1])continue;const a=m.geometry.attributes.position,O=m.geometry.userData.off,u0=O?O[w[j*2]]*3:w[j*2]*72,u1=O?O[w[j*2+1]]*3:w[j*2+1]*72;a.array.fill(0,u0,u1);for(let o=u0;o<u1;o+=3)a.array[o+1]=-99;a.needsUpdate=true}obs.splice(i,1)}}
function evFlat(g,geo,col,op,y,x=0,z=0){const m=new T.Mesh(geo,TMAT(col,op));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=2;g.add(m);return m}
function evSign(g,t,x,y,z,k=1){const l=tafel(t,undefined,'#ffffff','#2a1840f0');k*=.85;l.scale.multiplyScalar(k);l.position.set(x,y,z);l.renderOrder=6;g.add(l);return l}
function evFree(g){scene.remove(g);g.traverse(o=>{if(o.geometry&&o.geometry!==BOX&&o.geometry!==RBX&&o.geometry!==KRU&&o.geometry!==STRAHLG&&!o.isSprite)o.geometry.dispose();const m=o.material;if(m&&m.transparent){if(m.map&&m.map!==GLOWT)m.map.dispose();m.dispose()}})}
function evClear(){if(evt){for(const g of evt.gs)evFree(g);evt=null}}
const evGrp=(x,z)=>{const g=new T.Group();g.position.set(x,ht(x,z),z);scene.add(g);evt.gs.push(g);return g};
function evSpawn(k){let b=null,bs=-1;for(let i=0;i<200;i++){const o={x:rand(-(AX-10),AX-10),z:rand(-AZ+15,AZ-18)};pushOut(o,2);const f=evFar(o.x,o.z),s=Math.min(17,f)-(f<11?20:0)-3*evObs(o.x,o.z,EVR[k])-PO.reduce((n,p)=>n+3*Math.max(0,EVR[k]+p.R-1-Math.hypot(o.x-p.x,o.z-p.z)),0);if(s>bs){bs=s;b=o}}
  evClear();evt={k,x:b.x,z:b.z,gs:[],bm:[],on:0,t:0};const g=evt.g=evGrp(b.x,b.z);
  if(k==='dieb'){const e=evt.e=spawn('imp',0,false,{x:b.x,z:b.z});e.g.position.set(b.x,ht(b.x,b.z),b.z);e.thief=e.sleep=e.add=1;e.pk=-7;e.dir=0;e.hp=e.max=e.max*12;e.goldAt=.88;
    const sk=box(.75,.8,.6,0xb08a4a,0,1.25,-.5,e.g);sk.rotation.x=.25;box(.3,.2,.3,0x7a5a2a,0,1.72,-.6,e.g);const l=glow(0xf2c14e,2.4,.6);l.position.y=1.3;e.g.add(l);evBeam(e.g);return}
  evBeam(g);/* Der Schein blendet sich aus, wenn man darin steht (wie der Lichtstrahl) */{const l=glow(EVC,4,.7);l.position.y=1.7;g.add(l);evt.bm.push({m:l,g,o:.7})}
  if(k==='kern'){box(1.7,.4,1.7,0x3a3550,0,.1,0,g);box(1,1.9,1,0x575070,0,1.1,0,g);evt.top=box(.75,.75,.75,EVC,0,2.6,0,g,1);for(const y of [.7,1.1,1.5])box(1.06,.08,1.06,0x9fe3ff,0,y,0,g,1);
    evFlat(g,new T.RingGeometry(KERN_R-.25,KERN_R,64),0xffffff,.8,.1);evt.fill=evFlat(g,new T.CircleGeometry(KERN_R-.3,48),EVC,.22,.08);evt.fill.scale.setScalar(.001)}
  if(k==='bit'){const n=evt.n=A<3?4:5,GR=!!PAK().plus;let W=[...Array(n).keys()].map(i=>2**(n-1-i));
    if(GR){/* Plus-Schloss: Zahlen bis 10, zwei davon ergeben zusammen das Ziel */const gr=tkIn(0,1)&&(A>0||!tkIn(0,0));do{W=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,n);evt.r=W[0]+W[1]}while(gr?evt.r<11:evt.r>10||W.includes(evt.r));W.sort((a,b)=>a-b)}
    else do evt.r=rint(2**(n-1)-(n===4?5:0),2**n-2);while(!(evt.r&evt.r-1));evt.txt=A>=5&&!grund()?'0x'+evt.r.toString(16).toUpperCase():''+evt.r;
    box(1.9,1,1.2,0x5a4030,0,.4,-1.5,g);evt.lid=box(2,.4,1.3,0x7a5a3a,0,1.05,-1.5,g);box(.4,.45,.1,EVC,0,.85,-.86,g,1);
    evt.pl=[...Array(n).keys()].map(i=>{const v=W[i],x=(i-(n-1)/2)*3.5,r=1.25,y=ht(evt.x+x,evt.z+2.6)-g.position.y;evClean(evt.x+x,evt.z+2.6,.6);evFlat(g,new T.RingGeometry(r-.15,r,32),0xffffff,.9,y+.13,x,2.6);const f=evFlat(g,new T.CircleGeometry(r-.15,32),0x3a2f5a,.7,y+.11,x,2.6);const s=evSign(g,''+v,x,y+1.7,2.6,1.35);return {v,x:evt.x+x,z:evt.z+2.6,f,s,on:0,in:1}})}
  if(k==='sort'){evt.up=A<3||R()<.5;const hex=A>=5&&!grund(),S=new Set();const MW=(mech().stein||[]).filter(([i,u])=>tkIn(i,u)),M_=MW.length?new Map(shuffle([...pick(MW)[3]]).slice(0,5)):null;while(!M_&&S.size<5)S.add(hex?rint(10,250):klein()?rint(1,A?20:10):rint(10,99));const L=M_?[...M_.keys()]:[...S],o0=R()*TAU;box(1.2,.5,1.2,0x575070,0,.1,0,g);evt.top=box(.6,.6,.6,EVC,0,1.7,0,g,1);
    evt.st=L.map((v,i)=>{const a=o0+i/5*TAU,x=Math.sin(a)*6.5,z=Math.cos(a)*6.5,y=ht(evt.x+x,evt.z+z)-g.position.y,m=(evClean(evt.x+x,evt.z+z,1.3),box(1,1.5,.7,0x6b6480,x,y+.65,z,g)),t=M_?M_.get(v):hex?v.toString(16).toUpperCase().padStart(2,'0'):''+v;evSign(g,t,x,y+2.3,z,1.5);return {v,t,y,x:evt.x+x,z:evt.z+z,m,dx:x,dz:z,in:1}});evt.todo=[...L].sort((a,b)=>evt.up?a-b:b-a)}
  if(k==='paket'){evt.top=box(.8,.55,.6,0xb08a4a,0,1.3,0,g);box(.82,.1,.62,EVC,0,0,0,evt.top,1);box(1.4,.5,1.4,0x575070,0,.1,0,g);
    let p={x:evt.x,z:evt.z},len=0;evt.ro=[];for(let i=0;i<3;i++){let q=null,qs=-1;for(let j=0;j<40;j++){const o={x:rand(-AX+4,AX-4),z:rand(-AZ+5,AZ-5)};pushOut(o,2);const d=Math.hypot(o.x-p.x,o.z-p.z),s=Math.min(16,d)-Math.max(0,d-24)-(evt.ro.some(r=>Math.hypot(r.x-o.x,r.z-o.z)<10)?12:0);if(s>qs||!q){qs=s;q=o}}len+=Math.hypot(q.x-p.x,q.z-p.z);evt.ro.push(q);p=q}
    evt.ttl=Math.round(len/6.5*1.5+8)}}
const evBits=()=>evt.pl.reduce((s,p)=>s+p.on*p.v,0);
function evMob(n,r){if(enemies.length>140)return;for(let i=0;i<n;i++){const a=R()*TAU,e=spawn(poolType(),0,false,{x:evt.x+Math.cos(a)*r,z:evt.z+Math.sin(a)*r});e.add=e.evm=1;burst(chest(e),EVC,8,3)}}
/* Text oben am Bildschirm, solange man am Ereignis dran ist */
function evPan(){if(!evt||evt.fin)return '';const k=evt.k,d=Math.hypot(P.x-evt.x,P.z-evt.z);if(!evt.on&&d>14||k!=='dieb'&&k!=='paket'&&d>(k==='kern'?28:16))return '';
  const w=evt.why&&evt.whyT>tA?`<p class="no">${esc(evt.why)}</p>`:'',h=t=>`<b>◆ ${evN(k)}${t?' · '+t:''}</b>`;
  if(k==='dieb')return h(evt.on?'noch '+Math.ceil(DIEB_T-evt.t)+' s':'')+'<p class="tx">Fang ihn, bevor er entkommt! Bei Treffern verliert er Gold.</p>';
  if(k==='kern'){const q=Math.floor(evt.t/KERN_T*100);return h(q+' %')+`<i class="bar"><i style="width:${q}%"></i></i><p class="tx">${d<KERN_R?'Bleib im Kreis und halte die Angreifer auf.':evt.on?'Angehalten! Geh zurück in den Kreis.':'Stell dich in den Kreis'+(grund()?' und bewache den Kristall.':', um die Sicherung zu starten.')}</p>`}
  if(k==='bit'&&PAK().plus){const on=evt.pl.filter(p=>p.on).map(p=>p.v);return h('Ziel '+evt.txt)+`<p>${on.length>1?on.join(' + ')+' = '+evBits()+(evBits()>evt.r?' ist zu viel.':''):on.length?on[0]>=evt.r?on[0]+' ist schon zu viel.':on[0]+' + ? = '+evt.txt:'Zusammen sollen es '+evt.txt+' sein.'}</p><p class="tx">Lauf über die Zahlen, die zusammen ${evt.txt} ergeben. Noch einmal darüber schaltet sie aus.</p>`}
  if(k==='bit')return h()+`<p>Stelle ${evt.txt} ein: ${evt.pl.map(p=>p.on).join(' ')}${A<2?' = '+evBits():''}</p><p class="tx">Lauf über eine Platte, um ihr Bit umzuschalten.</p>`;
  if(k==='sort')return h(5-evt.todo.length+' von 5')+`<p class="tx">Berühre die Steine ${evt.up?'vom kleinsten zum größten':'vom größten zum kleinsten'} Wert${A>=5&&!grund()?' (Hexadezimalzahlen)':''}.</p>${w}`;
  return h(evt.on?`${grund()?'Zeit':'TTL'} ${Math.ceil(evt.ttl-evt.t)} · ${grund()?'Station':'Router'} ${evt.i+1} von 3`:'')+`<p class="tx">${evt.on?'Lauf zum violetten Lichtstrahl, bevor die '+(grund()?'Zeit':'Lebenszeit des Pakets')+' abläuft.':'Nimm das Paket und bring es über drei '+(grund()?'Stationen':'Router')+' ans Ziel.'}</p>${w}`}
function evSay(t){evt.why=t;evt.whyT=tA+4}
function evWin(){const n=evN(evt.k),q={x:evt.x,z:evt.z};if(evt.k==='dieb')q.x=evt.e.g.position.x,q.z=evt.e.g.position.z;for(const e of enemies)if(e.evm&&!e.dead)kill(e);evClear();zone.evd=1;saveProg();save();
  const c=new V3(q.x,ht(q.x,q.z)+1,q.z);sfx('lvl');ring(q.x,q.z,7,EVC,.6,true);spark(c,EVC,40,5,{life:.7});flash(c,EVC,4,.5);banner('Ereignis geschafft!',n);
  const go=()=>{if(state!=='play'||enc&&enc.active||lootQ){later.push({t:.5,f:go});return}evReward(n)};later.push({t:1.3,f:go})}
function evLose(t){evClear();zone.evd=1;saveProg();toast(t,'#d9b3ff')}
/* Drei Karten: ein Segen, zwei Kugeln (vor der Werkbank stattdessen ein zweiter Segen) und Gold */
function evReward(n){const S=shuffle(Object.keys(SEG)),G=Math.round(45*GK()*hLk(zone.heat)),seg=s=>({n:SEG[s][0],r:2,d:SEG[s][1]+', bis du dieses Gebiet verlässt. Gilt auch gegen den Wächter.',f:()=>{zone.seg=s;closePick();sfx('heal');toast(SEG[s][0]+': '+SEG[s][1],'#d9b3ff')}}),L=[seg(S[0])];
  if(unl('craft')){const k=randOrb();L.push({n:'2× '+ORBS[k].n,r:1,d:ORBS[k].d,f:()=>{C.orbs[k]++;closePick();gainOrb(k)}})}else L.push(seg(S[1]));
  L.push({n:G+' Gold',r:0,d:'Für den Händler im Lager und die Talente.',f:()=>{C.gold+=G;run.gold+=G;sfx('gold');lootGold(G);closePick()}});openPick(n+' geschafft','Such dir eine Belohnung aus.',L);offer.t0=performance.now()}
/* Gegen den Dieb zählen Treffer mehr als Schaden (jeder nimmt 4 bis 8 %, siehe gate), und er ist immer etwas langsamer als du: So ist er für jede Klasse in jedem Akt fangbar.
   Er läuft zu dem Punkt, der am weitesten von dir weg liegt, und muss ab und zu verschnaufen: Dann holst du ihn ein. */
function evThief(e,dt,d,es){const p=e.g.position;if(!evt||evt.e!==e)return;evt.x=p.x;evt.z=p.z;if(!evt.on){evt.on=1;toast('Ein '+evN('dieb')+'! Fang ihn!','#f2c14e')}
  evt.t+=dt;if((e.runT=(e.runT||2.6)-dt)<-1.3)e.runT=rand(2,3);
  if(!e.goal||Math.hypot(e.goal.x-p.x,e.goal.z-p.z)<1.5||d<5&&(e.reT=(e.reT||0)-dt)<=0){e.reT=.8;let b=-1e9;const ux=(p.x-P.x)/d,uz=(p.z-P.z)/d;for(let i=0;i<14;i++){const x=rand(-AX+3,AX-3),z=rand(-AZ+3,AZ-3),gx=x-p.x,gz=z-p.z,l=Math.hypot(gx,gz)||1,s=(gx*ux+gz*uz)/l*20+Math.min(l,18);if(s>b){b=s;e.goal={x,z}}}}
  const dx=e.goal.x-p.x,dz=e.goal.z-p.z,l=Math.hypot(dx,dz)||1,v=P.spd*.74*es/e.spd*(e.runT<0?.1:1)*dt;p.x+=dx/l*v;p.z+=dz/l*v;e.dir=Math.atan2(dx,dz);
  if(R()<.25)spark(chest(e),0xf2c14e,1,1,{life:.5,size:.1});
  while(e.hp>0&&e.hp/e.max<e.goldAt){e.goldAt-=.12;drop('gold',p.x+rand(-.6,.6),p.z+rand(-.6,.6),Math.ceil(2*GK()))}
  if(evt.t>=DIEB_T){puff(chest(e),EVC,5,.5);e.dead=true;scene.remove(e.g);evLose('Der '+evN('dieb')+' ist entkommen.')}}
function evTick(dt){const E=evt,k=E.k,d=Math.hypot(P.x-E.x,P.z-E.z);if(E.top)E.top.rotation.y+=dt*1.6;
  for(const b of E.bm){const h=k==='dieb'?Math.hypot(P.x-E.x,P.z-E.z):Math.hypot(P.x-b.g.position.x,P.z-b.g.position.z);b.m.visible=!(k==='paket'&&E.on&&b.g===E.g);b.m.material.opacity=b.o*clamp((h-1.5)/9,.12,1)}
  if(d<15&&!C.seen.evt&&!enc&&phase!=='boss'){C.seen.evt=1;return openPick('Ein Ereignis am Weg!',kurzT('Violette Lichtstrahlen zeigen Ereignisse. In fast jedem Gebiet gibt es eins, und jedes läuft anders ab. Was zu tun ist, steht oben am Bildschirm.\n\nDu musst nicht mitmachen. Wer es schafft, sucht sich eine Belohnung aus, zum Beispiel einen Segen für das ganze Gebiet.','Bei einem lila Licht gibt es eine Extra-Aufgabe. Oben steht, was du tun sollst.\n\nDu musst nicht mitmachen. Wenn du es schaffst, bekommst du eine Belohnung.'),[{n:'Verstanden',r:2,f:closePick}])}
  if(k==='kern'){const inn=d<KERN_R&&P.hp>0;if(inn&&!(enc&&enc.active)){if(!E.on){E.on=1;E.w=.4;sfx('nova')}E.t+=dt;if((E.w-=dt)<=0&&E.t<KERN_T-2){E.w=4.5;evMob(3+Math.floor(A/3),12)}if(R()<.3)spark(new V3(E.x,E.g.position.y+2.6,E.z),0x9fe3ff,1,1.5,{life:.5,grav:-1})}
    E.fill.scale.setScalar(Math.max(.001,Math.min(1,E.t/KERN_T)));if(E.t>=KERN_T)evWin()}
  else if(k==='bit'){for(const p of E.pl){const inn=Math.hypot(P.x-p.x,P.z-p.z)<1.25&&P.y<.4&&!(P.dashT>0);if(inn&&!p.in){p.on^=1;p.f.material.color.setHex(p.on?EVC:0x3a2f5a);p.f.material.opacity=p.on?.95:.7;sfx('pick')}p.in=inn}
    if(evBits()===E.r){if((E.t+=dt)>.5)evWin()}else E.t=0}
  else if(k==='sort'){for(const s of E.st){if(s.ok)continue;const inn=Math.hypot(P.x-s.x,P.z-s.z)<1.7;if(inn&&!s.in){if(s.v===E.todo[0]){E.todo.shift();E.why='';/* Zum Schluss die ganze Reihe zeigen, damit man die Einheiten vergleichen kann */if(!E.todo.length)toast('✓ '+[...E.st].sort((a,b)=>E.up?a.v-b.v:b.v-a.v).map(x=>x.t).join(E.up?' < ':' > '),'#9ff6ff');s.ok=1;s.m.visible=false;box(1.04,1.54,.74,EVC,s.dx,s.y+.65,s.dz,E.g,1);spark(new V3(s.x,E.g.position.y+1.2,s.z),EVC,16,3,{life:.5});sfx('item')}else{E.fe=(E.fe||0)+1;evSay(`${s.t} ist noch nicht dran, es gibt noch ${E.up?'kleinere':'größere'} Werte.`+(E.fe>1?` ${E.st.find(x=>x.v===E.todo[0]).t} ist ${E.up?'kleiner':'größer'}.`:''));sfx('wrong');evMob(2,9)}}s.in=inn}
    if(!E.todo.length)evWin()}
  else if(k==='paket'){if(!E.on){if(d<1.9){E.on=1;E.t=0;E.i=0;E.top.scale.setScalar(.55);sfx('item');evHop()}}
    else{E.t+=dt;const f=fwd2(),r=E.ro[E.i];E.top.position.set(P.x+f.x*1.3+f.z*.8-E.x,P.gy+P.y+1-E.g.position.y,P.z+f.z*1.3-f.x*.8-E.z);
      if(Math.hypot(P.x-r.x,P.z-r.z)<2.3){sfx('zap');ring(r.x,r.z,4,EVC,.5,true);evFree(E.rg);E.gs.splice(E.gs.indexOf(E.rg),1);if(++E.i>=3){E.x=r.x;E.z=r.z;return evWin()}evHop();toast(E.i===2?'Weitergeleitet. Der nächste Router ist das Ziel!':'Weitergeleitet!','#d9b3ff')}
      else if(E.t>=E.ttl){evFree(E.rg);E.gs.splice(E.gs.indexOf(E.rg),1);E.on=0;E.top.position.set(0,1.3,0);E.top.scale.set(.8,.55,.6);sfx('wrong');toast(grund()?'Die Zeit ist um. Am Startpunkt wartet ein neues Paket.':'TTL abgelaufen: Der Router verwirft das Paket. Am Startpunkt wartet eine neue Kopie.','#ff8a7a')}}}}
/* der nächste Router leuchtet auf */
function evHop(){const r=evt.ro[evt.i],g=evt.rg=evGrp(r.x,r.z);box(1.6,.5,1.6,0x3a3550,0,.1,0,g);box(1.1,.7,1.1,0x575070,0,.7,0,g);for(const x of [-.35,0,.35])box(.14,.14,.05,0x7dff7a,x,.75,.58,g,1);box(.08,1,.08,0x8a8278,-.4,1.5,0,g);box(.08,1,.08,0x8a8278,.4,1.5,0,g);evBeam(g,EVC);const l=glow(EVC,5,.8);l.position.y=1.6;g.add(l);evFlat(g,new T.RingGeometry(2,2.3,40),0xffffff,.85,.1)}

const HEATM=8,hHp=h=>1+.15*h,hDm=h=>1+.08*h,hLk=h=>1+.25*h,pct=x=>Math.round(x*100-100)+' %';
const heatTxt=h=>'Gegner und Wächter +'+pct(hHp(h))+' Leben, +'+pct(hDm(h))+' Schaden · Beute +'+pct(hLk(h));
function heatUp(){const h=zone.heat;if(h>=HEATM)return '';zone.heat=h+1;if(keepP())C.hA={a:A,m:Math.max(h+1,C.hA&&C.hA.a===A?C.hA.m:0)};const a=hHp(h+1)/hHp(h),b=hDm(h+1)/hDm(h);
  for(const e of enemies)if(!e.dead&&!e.add&&!e.st){e.hp*=a;e.max*=a;e.dmg*=b}
  /* neue Gruppe auf dem Weg zum Wächter, nicht direkt neben der Spielfigur */
  const z0=Math.min(P.z-16,zone.wz+30),z=z0+(zone.wz+8-z0)*R(),x=rand(-(AX-6),AX-6),ty=poolType(),pk=1000+zone.heat;
  for(let i=0;i<3;i++){const e=spawn(ty,i?0:1,false,{x,z:clamp(z,-AZ+6,AZ-6)});e.sleep=1;e.pk=pk;e.zn=1;zone.total++}
  return '🔥 Gefahr im Gebiet steigt auf '+zone.heat+': '+heatTxt(zone.heat)+'.'}
/* Flammenanzeige: gefüllte und leere Stufen */
const flames=h=>'<span class="fl">'+'🔥'.repeat(h)+'</span>';
/* Beute wird mit der Gefahr nicht nur mehr, sondern auch besser */
const HEAT2=3,hRar=r=>R()<.12*zone.heat?Math.min(2,r+1):r;
/* ---------- Schrein-Prüfung: Frage richtig → Welle → sichern oder höher pokern ---------- */
const MAXST=5;
function startEnc(x,z,si){if(si===undefined){si=zone.shr.length;zone.shr.push({kind:'quiz',x,z,done:0,fails:0})}const r=new T.Mesh(new T.RingGeometry(9.6,10,64),ADD(0x5fd0ff,.6));r.material.depthTest=false;r.renderOrder=2;
  r.rotation.x=-Math.PI/2;r.position.set(x,ht(x,z)+.1,z);scene.add(r);enc={x,z,si,h0:zone.heat,stage:0,gold:0,L:[],gems:[],orbs:[],mobs:[],ring:r,active:false};openShrine()}
function endEnc(){if(enc){wegClear();liveClear();if(enc.wa)scene.remove(enc.wa.g);scene.remove(enc.ring)}enc=null}
function startWave(){const s=++enc.stage,n=(A||run.atlas?4:3)+2*s+Math.floor(TIER()/2);enc.mobs=[];enc.active=true;
  enc.ring.material.color.setHex([0x5fd0ff,0x7aa2ff,0xc58bff,0xff8a2a,0xff3b2f][s-1]);
  for(let i=0;i<n;i++){const a=i/n*TAU,d=rand(6,10);enc.mobs.push(spawn(poolType(s),R()<.08+.1*s?(R()<.04*s?2:1):0,false,{x:enc.x+Math.cos(a)*d,z:enc.z+Math.sin(a)*d},s))}
  if(s>=4)enc.mobs.push(spawn('brute',s===5?2:1,false,{x:enc.x,z:enc.z},s));
  banner(s>1?'Wagnis '+(s-1):'Schrein-Prüfung',n+' Wächter erheben sich')}
/* ---------- Schrein verteidigen ----------
   enc.wa={t geladen in Sekunden, T nötig, hp Kraft des Schreins in %, q gestellte Fragen, ok richtige}. Gegner mit wz laufen zum Schrein.
   Bei 30 % und 65 % kommt eine Frage, das Spiel hält dafür an. Richtig: Druckwelle, mehr Kraft und ein Stück schneller fertig. */
const WAQ=[.3,.65],waT=()=>klein()?24:30;
function wachtStart(){const m=shrBau(enc.x,enc.z,0x5fd0ff);scene.add(m.g);enc.stage=1;enc.active=true;enc.mobs=[];enc.wa={t:0,T:waT(),hp:100,q:0,ok:0,w:.5,fin:0,msg:'',mt:0,g:m.g,top:m.top,lt:m.lt};sfx('nova');banner('Verteidige den Schrein!','Lass keine Gegner heran')}
function wachtWelle(){const W=enc.wa,L=enc.mobs.filter(m=>!m.dead).length,n=Math.min(12-L,(klein()?2:3)+Math.floor(TIER()/3)+(W.t>W.T*.5?1:0)),a0=R()*TAU;
  for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.35,d=13+R()*3,m=spawn(poolType(),R()<.08?1:0,false,{x:clamp(enc.x+Math.sin(a)*d,-AX+2,AX-2),z:clamp(enc.z+Math.cos(a)*d,-AZ+2,AZ-2)},1);m.wz=1;enc.mobs.push(m)}}
function wachtHit(e){const W=enc.wa;if(W.fin)return;W.hp-=klein()?1.2:1.8;W.hit=.25;spark(new V3(enc.x,ht(enc.x,enc.z)+1.7,enc.z),0xff8a7a,4,2.5,{life:.3,size:.1})}
/* Druckwelle: trifft alle Gegner rund um den Schrein und hält sie kurz fest */
function wachtWucht(k){const E=enc,c=new V3(E.x,ht(E.x,E.z)+1.5,E.z);ring(E.x,E.z,16,0x9ff6ff,.7,true);flash(c,0x9ff6ff,7,.5);addShake(.3);sfx('nova');for(const m of E.mobs)if(!m.dead){m.stopT=Math.max(m.stopT||0,1.8);damage(m,m.max*k*(m.armored?2:1),'#9ff6ff')}}
function wachtGut(q,chg){const W=enc.wa,m=(q.m||'').startsWith(q.r)||q.z?q.m:frm(q.r)+'. '+(q.mx?'':q.m||'');W.ok++;W.t+=W.T*.12;W.hp=Math.min(100,W.hp+30);W.msg='✓ Richtig! '+m+(chg?' '+chg:'');W.mt=tA+9;P.inv=Math.max(P.inv,1.2);sfx('lvl');wachtWucht(.6);banner('Volltreffer!','Dein Wissen trifft alle Gegner')}
function wachtTick(dt){const W=enc.wa,{x,z,si}=enc,weg=()=>{for(const m of enc.mobs)m.wz=0;endEnc()};W.top.rotation.y+=dt*2;W.hit=Math.max(0,(W.hit||0)-dt);W.top.material=mat(W.hit>0?0xff6a5e:0x5fd0ff,1);W.lt.material.opacity=.3+.6*W.t/W.T;
  if(Math.hypot(P.x-x,P.z-z)>30){weg();spawnShrine('quiz',x,z,si);return toast('Du bist weggelaufen. Der Schrein wartet an seinem Platz auf dich.','#9fe3ff')}
  if(W.fin){if((W.fin-=dt)<=0){if(W.ok===2)enc.gold+=Math.round(12*GK());scene.remove(W.g);enc.wa=null;waveCleared()}return}
  if(W.hp<=0){zone.shr[si].fails=2;weg();for(let i=0;i<3;i++)burst(new V3(x,ht(x,z)+1.5,z),0x5fd0ff,10,4);sfx('wrong');banner('Der Schrein ist erschöpft','Nicht schlimm: Gleich leuchtet er wieder, dann reicht eine Frage');return later.push({t:5,f:()=>spawnShrine('quiz',x,z,si)})}
  W.t+=dt;if(W.t>=W.T){W.t=W.T;W.fin=1.3;W.msg='';wachtWucht(9);for(const m of enc.mobs)if(!m.dead)kill(m);return banner('Schrein geschützt!',W.ok===2?'Beide Fragen gewusst: extra Gold':'Gut verteidigt')}
  if((W.w-=dt)<=0&&W.t<W.T-3){W.w=klein()?6:5;wachtWelle()}
  if(W.q<2&&W.t>=W.T*WAQ[W.q]){W.q++;W.mt=0;openQuiz('wacht');offer.t0=performance.now()+350}}
function wachtPan(){const W=enc&&enc.wa;if(!W||W.fin)return '';const n=W.q<2?Math.ceil(W.T*WAQ[W.q]-W.t):0,bar=(t,v,c)=>`<p class="tx wab"><span>${t}</span><i class="bar"><i style="width:${Math.round(v)}%${c?';background:'+c:''}"></i></i></p>`;
  return '<b>Schrein verteidigen</b>'+bar('Geladen',W.t/W.T*100)+bar('Kraft',W.hp,W.hp<35?'#ff7a5a':'#5fe08a')+(W.msg&&W.mt>tA?`<p class="ok tx">${esc(W.msg)}</p>`:`<p class="tx${n&&n<4?' wq':''}">${n&&n<4?'Gleich kommt eine Frage: '+n:'Besiege die Gegner, bevor sie den Schrein erreichen.'}</p>`)+(shrPreis()?`<p class="tx gwp">🎁 Zur Wahl: ${gwHtml(shrPreis())}</p>`:'')}
function waveCleared(){const s=enc.stage;enc.active=false;sfx('item');if(s===1&&keepP()){saveProg(enc.si);save()}/* gereinigt bleibt gereinigt, auch wenn das Wagnis danach tödlich endet */
  enc.gold+=Math.round((8+4*s*s)*GK());
  /* Beute-Treppe: Jede Stufe legt drei neue, bessere Gegenstände zur Wahl hin. Fähigkeiten und Kugeln sammeln sich im Schatz. */
  const rar=()=>rarS(s),S_=zone.shr[enc.si],pv=enc.pv;/* genau die drei Teile, die vorher zu sehen waren */enc.L=(s===1?S_&&S_.pr:pv&&pv.L)||lootTrio(rar);if(s<MAXST&&!klein())enc.pv=preisWag(s);
  if(s>1&&pv){enc.gems.push(...pv.ex.gems);enc.orbs.push(...pv.ex.orbs)}
  const src={},t0=performance.now(),first=s<MAXST&&!C.seen.heat&&!klein(),h=zone.heat;if(first)C.seen.heat=1;
  const take=c=>{C.gold+=enc.gold;run.gold+=enc.gold;lootGold(enc.gold);enc.gems.forEach(newGem);enc.orbs.forEach(k=>C.orbs[k]++);
    shrineDone(enc.si);if(enc.gems.length)toast('Neu im Vorrat: '+enc.gems.map(gemName).join(', ')+(unl('gems')?' · '+kn('inv')+' zum Einsetzen':''),'#3fe0b0');
    if(c)wear(c.it);else{const G=noGold(enc.L);C.gold+=G;run.gold+=G;lootGold(G);sfx('gold')}endEnc();closePick()};
  const rl=Math.round((A?LEXP[A-1]:1)+Z*.6+1.5*(s-1)),risk=C.lvl<rl?`<em>⚠ Für deine Stufe ${C.lvl} gefährlich (empfohlen ab Stufe ${rl})</em>`:'';
  const exN_=(g,o)=>[...g.map(gemName),...[...new Set(o)].map(k=>{const n=o.filter(x=>x===k).length;return (n>1?n+'× ':'')+ORBS[k].n})].join(', '),exT=enc.pv?exN_(enc.pv.ex.gems,enc.pv.ex.orbs):'';
  const draw=()=>{const opts=enc.L.map(c=>lootOpt(c,take));opts.push({n:'Nichts davon',d:'Dafür +'+noGold(enc.L)+' Gold extra',cls:'no',f:()=>take(null)});
    if(s<MAXST&&!klein())opts.push({n:'🔥 Weitermachen: erst Frage, dann Kampf',cls:'rare wag',f:()=>openQuiz('quiz'),h:`<p><b>Beides geschafft:</b> Du wählst daraus${exT?` und bekommst dazu <b>${esc(exT)}</b>`:''}.</p>${gwHtml(enc.pv.L)}${h<HEATM?`<p><b>Gefahr ${h+1} ${flames(h+1)}</b>: ${esc(heatTxt(h+1))}</p>`:''}<p><b>Nicht geschafft:</b> Die Beute ist weg. <small>Frage: ${stAfb(s)>1?'bis ':''}${AFBN[stAfb(s)]}</small></p>${risk}`});
    openPick(s===1?'Schrein gereinigt!':'Wagnis '+(s-1)+' bestanden','',opts);$('cards').className='cards lootc';offer.src=src;offer.t0=t0;
    const ex=[enc.gold+' Gold',exN_(enc.gems,enc.orbs)].filter(Boolean).join(', ');
    $('pq').innerHTML='Nimm eins davon mit, dazu bekommst du '+esc(ex)+'.'+(h?` <span class="hn">Gefahr im Gebiet: ${h} ${flames(h)}</span>`:'')+(first?`<span class="hexp"><b>Eine Frage reicht.</b> Nimm deine Beute, oder mach mit Risiko weiter: Du siehst vorher, was du gewinnen kannst. Dafür müssen Frage und Kampf klappen, und die Gegner werden stärker (<b>Gefahr 🔥</b>).</span>`:'')};
  draw();filterCards(enc.L,rar,draw)}

/* ---------- Code-Schrein: echte Python-Aufgabe, ausgeführt mit Natter ---------- */
const NATTER='https://cdn.jsdelivr.net/npm/@natterjs/web@0.2.0/dist/natter-web.js';
let NAT=null,natP=null,kc=null;
function loadNatter(){if(NAT)return Promise.resolve(NAT);if(!natP)natP=import(NATTER).then(m=>NAT=m,e=>{natP=null;throw e});return natP}
function openCode(x,z,si){C.codeDone=C.codeDone||[];
  const tasks=codeTasks(),open=tasks.filter(t=>!C.codeDone.includes(t.f)),CO=PAK().LB.map(l=>l.code),lv=x=>CO.find(a=>a.includes(x)).indexOf(x),pool=open.length?open:tasks,lo=Math.min(...pool.map(lv)),ls=[...new Set(pool.map(lv))].sort((a,b)=>a-b),want=adj()>0?ls[Math.floor(ls.length/2)]:lo,t=pick(open.length?pool.filter(x=>lv(x)===want):pool); // leichteste offene Aufgabe zuerst, nach fünf richtigen Antworten in Folge eine mittlere
  kc={t,x,z,si,hints:0,shown:0,runner:null,busy:false,tok:'§'+Math.random().toString(36).slice(2,8)};const tlb=CO.findIndex(a=>a.includes(t));
  state='code';document.exitPointerLock?.();$('hint').hidden=true;
  $('khint').disabled=false;$('kt').textContent='Code-Schrein · '+lbName(Math.max(0,tlb));$('ka').textContent=t.a;$('khint').hidden=!(t.h&&t.h.length);$('khint').textContent='Tipp 1 (−25 % Beute)';$('khints').innerHTML='';
  if(A===0&&!run.atlas&&t.h&&t.h.length){kc.shown=1;$('khints').innerHTML='<p>💡 '+esc(t.h[0])+' <small style="display:inline">(im ersten Akt gratis)</small></p>';$('khint').textContent=t.h.length>1?'Tipp 2 (−25 % Beute)':'Keine weiteren Tipps';$('khint').disabled=t.h.length<2}
  const key='aschenhain-code-'+t.f;{const old=localStorage.getItem(key);$('ked').value=old&&old.trim()!==t.s.trim()?old:t.s+(t.b?'\n# Beispiel zum Ausprobieren\n'+t.b:'')}
  $('kex').innerHTML='<b>Beispiele</b>'+t.t.slice(0,3).map(([c,e])=>`<span>${esc(c)} <i>→ ${esc(e)}</i></span>`).join('');
  $('kout').textContent='';$('ktests').innerHTML='';$('kstat').textContent=NAT?'':'Python wird geladen …';
  $('code').hidden=false;edTop();
  loadNatter().then(()=>{if(kc&&!kc.busy)$('kstat').textContent=''},()=>{if(!kc)return;
    $('code').hidden=true;kc=null;state='play';toast('Python konnte nicht geladen werden (kein Internet?). Hier steht stattdessen ein Wissensschrein.','#ff8a7a');if(zone.shr[si])zone.shr[si].kind='quiz';startEnc(x,z,si)})}
/* Editoren mit Zeilennummern: Die Leiste links scrollt mit. gut() nach jeder Änderung von außen aufrufen. */
const gut=ta=>{const g=ta.previousElementSibling,n=ta.value.split('\n').length;if(g.childElementCount!==n)g.innerHTML=Array.from({length:n},(_,i)=>`<i>${i+1}</i>`).join('');g.scrollTop=ta.scrollTop};
for(const id of ['ked','led']){const ta=$(id),w=document.createElement('div'),g=document.createElement('div');w.className='edw';g.className='gut';g.setAttribute('aria-hidden','true');ta.replaceWith(w);w.append(g,ta);ta.setAttribute('wrap','off');for(const ev of ['input','scroll','keyup'])ta.addEventListener(ev,()=>gut(ta))}
/* Der Editor beginnt oben, der Cursor steht an der ersten Stelle, die zu ergänzen ist */
function edTop(){const ta=$('ked'),i=ta.value.indexOf('# dein Code');gut(ta);setTimeout(()=>{ta.focus({preventScroll:true});ta.setSelectionRange(Math.max(0,i),i<0?0:i+11);ta.scrollTop=0;$('code').firstElementChild.scrollTop=0;gut(ta)},50)}
/* Typische Fehler gezielt erklären: fehlendes self, print statt return, kein return */
const selfMiss=(n,src)=>!!n&&/^\s*class /m.test(src)&&new RegExp('\\bself\\.'+n+'\\b|__init__\\(self[^)]*\\b'+n+'\\b').test(src);
const selfTip=n=>`Der Wert gehört zum Objekt: Schreibe in den Methoden self.${n} statt ${n}.`;
function noneTip(src){const c=src.split('# Beispiel zum Ausprobieren')[0].replace(/#.*$/gm,'');
  return /\bprint\s*\(/.test(c)?'„bekommen None“ heißt: Deine Funktion gibt nichts zurück. print() zeigt einen Wert nur auf dem Bildschirm an. Schreibe stattdessen return und dahinter den Wert, zum Beispiel return True statt print(True).'
    :!/return\s+(?!None\b)\S/.test(c)?'„bekommen None“ heißt: Deine Funktion gibt noch nichts zurück. Schreibe return und dahinter das Ergebnis.'
    :'„bekommen None“ heißt: In diesem Fall kommt dein Programm an keinem return mit Wert vorbei. Prüfe die Einrückung und ob ein Fall fehlt (else).'}
function kOut(t,cls){const el=$('kout'),sp=document.createElement('span');if(cls)sp.className=cls;sp.textContent=t;el.appendChild(sp);el.scrollTop=el.scrollHeight}
function pyStr(s){return JSON.stringify(s)}
const DEERR={NameError:[[/name '(.+)' is not defined/,"Der Name '$1' ist nicht bekannt. Tippfehler, oder wurde die Variable noch nicht angelegt?"]],
  TypeError:[[/(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/,"$1() erwartet $2 Parameter, bekommt beim Aufruf aber $3. Prüfe die Klammern hinter def $1."],
    [/(\w+)\(\) missing (\d+) required positional arguments?: (.*)/,"$1() fehlen $2 Werte beim Aufruf: $3."],
    [/unsupported operand type\(s\) for (\S+): '(\w+)' and '(\w+)'/,"Mit $1 kann man '$2' und '$3' nicht verrechnen. Wandle vorher um, z. B. mit int() oder str()."],
    [/can only concatenate str \(not "(\w+)"\) to str/,"An einen Text kann man nur Text anhängen, nicht '$1'. Nutze str()."],
    [/'(\w+)' object is not (subscriptable|iterable|callable)/,"Ein Wert vom Typ '$1' ist hier nicht $2."],
    [/.*/,'Falscher Datentyp: Hier passen Werte nicht zusammen (z. B. Text und Zahl, oder None).']],
  IndexError:[[/.*/,'Der Index liegt außerhalb der Liste bzw. des Textes.']],
  KeyError:[[/(.*)/,'Den Schlüssel $1 gibt es im Dictionary nicht.']],ZeroDivisionError:[[/.*/,'Durch null kann man nicht teilen.']],ValueError:[[/.*/,'Der Wert passt nicht, z. B. int() mit einem Text, der keine Zahl ist.']],
  AttributeError:[[/'(\w+)' object has no attribute '(\w+)'/,"Ein Objekt vom Typ '$1' hat kein Attribut bzw. keine Methode '$2'."]],RecursionError:[[/.*/,'Zu viele Selbstaufrufe: Fehlt bei der Rekursion der Abbruchfall?']],
  UnboundLocalError:[[/(?:local variable|cannot access local variable) '(\w+)'.*/,"Die Variable '$1' wird benutzt, bevor sie in der Funktion einen Wert bekommt."],[/.*/,'Eine Variable wird benutzt, bevor sie in der Funktion einen Wert bekommt.']]};
function deErr(s,src=''){const nm=/^NameError: name '(\w+)'/.exec(s),at=/has no attribute '(\w+)'/.exec(s);if(nm&&selfMiss(nm[1],src))return 'NameError: „'+nm[1]+'“ ist hier nicht bekannt. '+selfTip(nm[1]);
  if(at&&/^\s*class /m.test(src)&&/__init__\(self,/.test(src)&&String(s).startsWith('AttributeError')&&new RegExp('__init__\\(self[^)]*\\b'+at[1]+'\\b').test(src))return 'AttributeError: Das Objekt kennt „'+at[1]+'“ noch nicht. Speichere den Wert im Konstruktor: self.'+at[1]+' = '+at[1];
  const m=String(s).match(/^(\w+): ?(.*)$/);if(!m||!DEERR[m[1]])return s;const p=DEERR[m[1]].find(([re])=>re.test(m[2]));if(!p)return s;
  const de=m[2].match(p[0])[0]===m[2]?m[2].replace(p[0],p[1]):p[1];return m[1]+': '+de.trim()+(m[2]&&de!==m[2]?' (Original: '+m[2]+')':'')}
async function runCode(check){if(!kc||kc.busy)return;let N;try{N=await loadNatter()}catch(e){return}
  const t=kc.t,src=$('ked').value;try{localStorage.setItem('aschenhain-code-'+t.f,src)}catch(e){}
  kc.busy=true;$('kout').textContent='';$('ktests').innerHTML='';$('kstat').textContent='läuft …';
  let out='',why='';const tok=kc.tok;
  const harness=check?'\n\n__T = ['+t.t.map(([c,e])=>'('+pyStr(c)+', lambda: '+c+', '+e+')').join(', ')+']\n'+
    'for __i, (__l, __f, __e) in enumerate(__T):\n    try:\n        __g = __f()\n        print("'+tok+'", __i, "1" if __g == __e else "0", repr(__g), sep="|")\n'+
    '    except Exception as __x:\n        print("'+tok+'", __i, "E", type(__x).__name__ + ": " + str(__x), sep="|")\n':'';
  const r=N.createRunner({
    onOutput:(txt,kind)=>{out+=txt;if(!check||!txt.includes(tok))kOut(txt,kind==='err'?'err':'')},
    onError:(err,{source})=>{try{const d=N.describeError(err,{lang:'de',source});why=d.title+(d.line&&!/Zeile/.test(d.title)?' (Zeile '+d.line+')':'')+': '+d.text;const n=/„(\w+)“ hat noch keinen Wert/.exec(why);if(n&&selfMiss(n[1],src))why=why.replace(/\s*Meintest du[^?]*\?/,'')+' '+selfTip(n[1])}catch(e){why=String(err&&err.message||err)}kOut('\n'+why+'\n','err')},
    onInput:()=>{why='input() wird hier nicht gebraucht: Die Funktion bekommt ihre Werte als Parameter.';kOut('\n'+why+'\n','err');r.stop()}});
  kc.runner=r;const to=setTimeout(()=>{why='Abgebrochen nach 3 Sekunden. Läuft eine Schleife endlos?';kOut('\n'+why+'\n','err');r.stop()},3000);
  let res;try{res=await r.run(src+harness,{seed:7})}catch(e){res='error';kOut('\n'+e.message+'\n','err')}
  clearTimeout(to);if(!kc)return;kc.busy=false;kc.runner=null;
  // Ausgaben ohne Testzeilen zeigen
  if(check){$('kout').textContent='';const lines=out.split('\n'),own=lines.filter(l=>!l.startsWith(tok)).join('\n').trim();if(own)kOut(own+'\n');if(why)kOut(why+'\n','err')}
  if(!check){$('kstat').textContent=res==='done'?'fertig':'';return}
  const got={};for(const l of out.split('\n'))if(l.startsWith(tok+'|')){const [,i,st,...rest]=l.split('|');got[i]=[st,rest.join('|')]}
  const bad=(t.v||[]).filter(([re])=>new RegExp(re).test(src.replace(/#.*$/gm,''))).map(v=>v[1]);
  let ok=0,lastE='';const e1=Object.values(got).find(x=>x[0]==='E');if(e1)kOut(deErr(e1[1],src)+'\n','err');
  const none=t.t.some(([,e],i)=>got[i]&&got[i][0]==='0'&&got[i][1]==='None'&&e!=='None');
  /* Fehlgeschlagene Tests stehen oben, damit man sie ohne Scrollen sieht */
  const li=t.t.map(([c,e],i)=>{const g=got[i];if(g&&g[0]==='1')ok++;const same=g&&g[0]==='E'&&g[1]===lastE;if(g&&g[0]==='E')lastE=g[1];
    return `<li class="${g&&g[0]==='1'?'ok':'no'}">${g&&g[0]==='1'?'✔':'✘'} ${esc(c)}<br>${g?(g[0]==='E'?(same?'derselbe Fehler wie oben':'Fehler: '+esc(deErr(g[1],src))):(g[0]==='1'?'= '+esc(e):'erwartet '+esc(e)+', bekommen '+esc(g[1]))):'nicht erreicht, das Programm bricht vorher ab (siehe Meldung)'}</li>`});$('ktests').innerHTML=(none?'<li class="tip">💡 '+esc(noneTip(src))+'</li>':'')+li.filter(x=>x.includes('class="no"')).concat(li.filter(x=>!x.includes('class="no"'))).join('');$('ktests').scrollTop=0;
  $('kstat').textContent=ok+' von '+t.t.length+' Tests bestanden';
  if(bad.length){$('ktests').insertAdjacentHTML('beforeend','<li class="no">✘ Die Aufgabe verlangt einen eigenen Lösungsweg. Nicht erlaubt: '+esc(bad.join(', '))+'</li>');$('kstat').textContent+=', aber mit verbotenem Hilfsmittel';sfx('wrong');return}
  if(ok===t.t.length&&res==='done'){sfx('lvl');setTimeout(()=>codeWon(),700)}else sfx('wrong')}
function closeCode(){if(kc&&kc.runner)kc.runner.stop();$('code').hidden=true;const k=kc;kc=null;return k}
function codeWon(){const k=closeCode();if(!k)return;ascRight();C.codeDone=C.codeDone||[];if(!C.codeDone.includes(k.t.f))C.codeDone.push(k.t.f);run.correct++;run.asked++;
  const hk=1-.25*k.hints,g=Math.round(60*GK()*hk),L=lootTrio(()=>k.hints>1&&R()<.5?1:2),gm=randGem(.6),ob=[randOrb(),randOrb(),'sock'].slice(0,3-k.hints);
  C.xp+=Math.ceil(nextXp(C.lvl)*.25);C.gold+=g;run.gold+=g;sfx('gold');newGem(gm);ob.forEach(o=>C.orbs[o]++);gainStone(A);shrineDone(k.si);/* Jeder Code-Schrein bringt eine Schriftrolle, die ersten beiden sind Beutefilter und Golem */const sr=grund()?null:!hasS('f1')?'f1':!hasS('b1')?'b1':nextScr();if(sr)gainScr(sr);
  burst(new V3(k.x,ht(k.x,k.z)+1,k.z),0x3fe0b0,40,6);
  openPick('Code-Schrein gemeistert!','Alle Tests bestanden'+(k.hints?' (mit '+k.hints+' Tipp'+(k.hints>1?'s':'')+')':'')+'. Belohnung: '+g+' Gold, '+gemName(gm)+', '+ob.map(o=>ORBS[o].n).join(', ')+', einen Wissensstein und viel Erfahrung.'+(sr?'\n\n📜 Neue Schriftrolle für das Python-Labor ('+kn('labor')+'): '+SCRI[sr].n:''),[{n:'Weiter: Gegenstand aussuchen',r:2,f:()=>offerLoot({t:'Beute des Code-Schreins',L})}])}
function giveCode(){const k=closeCode();if(!k)return;sfx('wrong');const S=zone.shr[k.si],back=()=>{if(S)S.kind='quiz';later.push({t:4,f:()=>spawnShrine('quiz',k.x,k.z,k.si)})};
  if(A===0&&!run.atlas){openPick('Code-Schrein übersprungen','Kein Problem: Im ersten Akt gibt es dafür keine Strafe. Gleich leuchtet hier ein normaler Wissensschrein auf. Dein Code bleibt gespeichert, du kannst es später noch einmal versuchen.',[{n:'Weiter',f:()=>{closePick();back()}}]);return}
  openPick('Code-Schrein aufgegeben','Der Schrein verdirbt: Zwei Elite-Gegner brechen hervor. Gleich leuchtet hier ein normaler Wissensschrein auf. Dein Code bleibt gespeichert, du kannst die Aufgabe im nächsten Durchlauf erneut versuchen.',
    [{n:'Kämpfen',f:()=>{closePick();for(let i=0;i<2;i++){const m=spawn(poolType(),1,false,{x:P.x+rand(-10,10),z:P.z+rand(-10,10)});m.add=1}back()}}])}
$('khint').onclick=()=>{if(!kc||!kc.t.h)return;const h=kc.t.h[kc.shown];if(!h)return;kc.hints++;kc.shown++;$('khints').insertAdjacentHTML('beforeend','<p>💡 '+esc(h)+'</p>');
  $('khint').textContent=kc.shown<kc.t.h.length?'Tipp '+(kc.shown+1)+' (−25 % Beute)':'Keine weiteren Tipps';$('khint').disabled=kc.shown>=kc.t.h.length};
$('krun').onclick=()=>runCode(false);$('kchk').onclick=()=>runCode(true);$('kgive').onclick=giveCode;
$('ked').addEventListener('keydown',e=>{const ta=e.target;
  if(e.key==='Tab'){e.preventDefault();const a=ta.selectionStart,b=ta.selectionEnd,v=ta.value;
    if(a===b&&!e.shiftKey){ta.setRangeText('    ',a,b,'end')}
    else{const ls=v.lastIndexOf('\n',a-1)+1,blk=v.slice(ls,b),nb=e.shiftKey?blk.replace(/^ {1,4}/gm,''):blk.replace(/^/gm,'    ');ta.setRangeText(nb,ls,b,a===b?'end':'select')}}
  else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();runCode(false)}
  else if(e.key==='Enter'){e.preventDefault();const a=ta.selectionStart,v=ta.value,ls=v.lastIndexOf('\n',a-1)+1,line=v.slice(ls,a),ind=line.match(/^ */)[0]+(/:\s*$/.test(line)?'    ':'');ta.setRangeText('\n'+ind,a,ta.selectionEnd,'end')}});

/* ---------- Schreine & Portal ---------- */
function spawnShrine(kind,x,z,si){
  if(x===undefined){const a=R()*TAU,d=rand(15,25);x=P.x+Math.cos(a)*d;z=P.z+Math.sin(a)*d}
  const o={x:clamp(x,-AX+4,AX-4),z:clamp(z,-AZ+4,AZ-4)};pushOut(o,1.8);
  if(si===undefined&&kind!=='asc'){si=zone.shr.length;zone.shr.push({kind,x:o.x,z:o.z,done:0,fails:0})}
  const c=kind==='asc'?0xf2c14e:kind==='code'?0x3fe0b0:0x5fd0ff,{g,top}=shrBau(o.x,o.z,c);
  const bm=new T.Mesh(BOX,ADD(c,.3));bm.material.fog=false;bm.scale.set(.35,30,.35);bm.position.y=15;g.add(bm);
  scene.add(g);shrines.push({g,top,kind,x:o.x,z:o.z,si})}
/* Kristall mit hellen Schliffkanten */
const KRG=new T.OctahedronGeometry(.5).scale(.85,1.35,.85),KRK=(()=>{const g=new T.TorusGeometry(.5,.018,3,4),h=g.clone().rotateY(Math.PI/2);return joinG([shadeG(g,()=>1),shadeG(h,()=>1)]).scale(.85,1.35,.85)})(),MUENZG=new T.CylinderGeometry(.18,.18,.06,12).rotateX(Math.PI/2);
const moos=()=>STIL.PAL[LA(A)]||STIL.PAL[0];
function shrBau(x,z,c){const g=new T.Group();g.position.set(x,ht(x,z),z);
  if(NST){const s=0xb4b0a6,d=0x8f8c88,L=[[3,1,3,d,0,-.4,0,{f:'e'}],[2.4,.34,2.4,s,0,.2,0,{f:'e',t:.92}],[1.5,.34,1.5,0xcac6ba,0,.5,0,{f:'e',t:.85}],[.9,.3,.9,0xe8b84a,0,.76,0,{f:'e',t:.7}]];for(let i=0;i<4;i++){const a=i*1.571+.785,x=Math.cos(a)*1.25,z=Math.sin(a)*1.25;L.push([.34,1.9,.34,s,x,.9,z,{f:'e',t:.55,rz:x*.12,rx:-z*.12}],[.24,.5,.24,c,x*.9,2.05,z*.9,{f:'o',g:1}],[.42,.12,.42,0xe8b84a,x*.96,1.5,z*.96,{f:'e'}])}for(let i=0;i<5;i++){const a=i*1.257;L.push([.7,.22,.6,moos().mo2,Math.cos(a)*1.3,.06,Math.sin(a)*1.3,{f:'k'}])}
    const q=formG(L,WMAT);q.children[0].castShadow=q.children[0].receiveShadow=true;g.add(q);const top=new T.Mesh(KRG,mat(c,1));top.position.y=1.7;g.add(top);const kr=new T.Mesh(KRK,ADD(0xffffff,.5));kr.scale.setScalar(1.02);top.add(kr);const lt=glow(c,4.5,.6);lt.position.y=1.7;g.add(lt);return {g,top,lt}}
  box(2.2,1,2.2,0x575360,0,-.4,0,g);box(1.8,.5,1.8,0x6b6670,0,.25,0,g);box(1.2,.3,1.2,0x8a8278,0,.65,0,g);for(const [a,b] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])box(.25,1.6,.25,0x8a8278,a,.8,b,g);
  const top=box(.7,.7,.7,c,0,1.7,0,g,1);
  const lt=glow(c,4.5,.75);lt.position.y=1.7;g.add(lt);return {g,top,lt}}
function openPortal(){phase='portal';const f=fwd2(),x=clamp(P.x+f.x*6,-AX+3,AX-3),z=clamp(P.z+f.z*6,-AZ+3,AZ-3),g=new T.Group(),nx=nextStop();
  g.position.set(x,ht(x,z),z);g.rotation.y=P.yaw;const c=!nx?0xf2c14e:AREAS[nx.a].cry;
  const rg=new T.Mesh(new T.TorusGeometry(1.5,.22,6,24),mat(c,1));rg.position.y=1.9;g.add(rg);
  const disc=new T.Mesh(new T.CircleGeometry(1.35,24),ADD(c,.5));disc.position.y=1.9;g.add(disc);const pg=glow(c,6,.6);pg.position.y=1.9;g.add(pg);
  if(NST){/* Steinbogen mit Moos und Kristallen */const L=[[3.9,.4,1.5,0x8a8f98,0,.05,0,{f:'i',s:2,mo:moos().mo}],[2.6,.3,2.3,0x9aa0a8,0,.02,.1,{f:'i',s:4}]];for(let i=0;i<9;i++){const a=-.52+i/8*(Math.PI+1.04),k=i%2;L.push([1.05+k*.14,1.12,.95,k?0xa3a39c:0x868c98,Math.cos(a)*2.1,1.95+Math.sin(a)*2.1,-.02,{b:.5,t:.92,rz:a,}])}for(let i=0;i<4;i++)L.push([.8,.26,.8,i%2?moos().mo:moos().mo2,(i-1.5)*.62,4.45-Math.abs(i-1.5)*.26,0,{f:'k'}]);for(const s of [-1,1])L.push([.34,1.1,.34,c,s*2.15,.7,.45,{f:'o',rz:-s*.25,g:.8}],[.22,.7,.22,c,s*2.5,.45,.3,{f:'o',rz:-s*.5,g:.8}]);L.push([.46,.9,.46,c,0,4.85,0,{f:'o',g:.9}]);g.add(formG(L));rg.scale.setScalar(.95)}else box(3.6,.5,1,0x6b6670,0,-.1,0,g);
  scene.add(g);portal={g,ring:rg,x,z};
  if(nx&&keepP()){if(nx.a>C.maxArea){C.maxArea=nx.a;C.zone=0}if(nx.a===C.maxArea&&nx.z>C.zone)C.zone=nx.z;save()}
  later.push({t:3.3,f:()=>banner('Portal geöffnet',!nx?'Der Weg aus dem Aschenhain':stopName(nx))})}
const stopName=nx=>nx.a!==A?'Weiter in Akt '+(nx.a+1)+': '+AREAS[nx.a].n:nx.z>=ZONES_PER_ACT?'Weiter zur Boss-Arena: '+AREAS[A].boss:'Weiter in '+zName(nx.z);
/* Beute einsammeln (Aufheben und Portal nutzen dieselbe Logik) */
function grab(o,quiet){o.got=1;if(o.kind==='xp'){C.xp+=o.v;if(!quiet)sfx('pick')}else if(o.kind==='gold'){{const l=petOn('fuchs');if(l)o.v=Math.round(o.v*(1+PETV.fuchs(l)/100)+.3)}C.gold+=o.v;run.gold+=o.v;lootGold(o.v);if(P&&P.U.codd)uGold(o);if(!quiet)sfx('gold')}else if(o.kind==='herz'){heal(MX()*.1);sfx('heal');spark(new V3(P.x,P.gy+.5,P.z),0xff7a94,12,2,{up:3,grav:0,life:.5,size:.12})}else if(o.kind==='gem')gainGem(o.v);else if(o.kind==='orb')gainOrb(o.v);else if(o.kind==='scr')gainScr(o.v);else gainItem(o.v)}
/* ---------- Halt nach jedem Gebiet ----------
   Vor dem Portal fragt das Spiel, ob du Neues anziehen oder Talentpunkte verteilen willst. Gibt es nichts zu tun, geht es gleich weiter.
   C.halt: 'frag' (vorgewählt) fragt, 'auto' lässt das Spiel Ausrüstung und Talente wählen, 'nie' fragt nicht und legt nur Besseres an.
   Klasse 1 sieht je Frage nur ein Bild und zwei, drei Antworten (rastKl). */
const haltG=()=>C.halt||(C.noRast?'nie':'frag'),haltS=h=>{C.halt=h;C.noRast=h!=='frag';save()},HALTN={frag:'Ich wähle selbst',auto:'Das Spiel macht das',nie:'Nicht fragen'},rastAn=()=>haltG()==='frag',autoAn=()=>!!C.sofort||!C.noAuto&&!rastAn();
/* Neues aus dem Rucksack, das besser ist als das Getragene: je Platz das beste Teil, höchstens drei. x.rs: schon einmal abgelehnt */
function rastTeile(){const B={};for(const x of C.bag||[]){if(!x.nw||x.rs||!canWear(x)||misfit(x))continue;const c=curOf(x),g=score(x)-(c?score(c):0),s=slotOf(x);if(g>0&&(!B[s]||g>B[s].g))B[s]={x,g}}return Object.values(B).sort((a,b)=>b.g-a.g).slice(0,3).map(b=>b.x)}
/* eine Fähigkeit im Vorrat, für die ein Platz frei ist */
function rastSk(){if(!unl('gems'))return null;for(const g of C.inv)if(g&&!g.s&&!g.nein){const w=GSL.find(w=>!gemAt(w)&&!gemErr(g,w));if(w)return {g,w}}return null}
let rastF=null;
function rast(go){if(go)rastF=go;const los=()=>{const f=rastF;rastF=null;if(state==='pick')closePick();refreshP();f&&f()};if(haltG()==='auto')haltAuto();if(!rastAn())return los();if(klein())return rastKl(los);
  const T=rastTeile(),S=rastSk(),tp=unl('tree')?treePts():0,ap=ascOpen()?ascPts():0;if(!T.length&&!S&&!tp&&!ap)return los();
  const O=T.map(x=>{const o=lootOpt({it:x},()=>{bagEquip(C.bag.indexOf(x));sfx('item');rast()});o.h+='<span class="anz">Anziehen</span>';return o});
  if(tp)O.push({n:'✦ '+tp+(tp===1?' Talentpunkt':' Talentpunkte')+' verteilen',d:'Talente machen dich dauerhaft stärker.',cls:'no hot',f:()=>rastTal(1,tp)});
  if(ap)O.push({n:'▲ '+ap+(ap===1?' Aufstiegspunkt':' Aufstiegspunkte')+' verteilen',d:'Öffnet deinen Aufstieg.',cls:'no hot',f:()=>openTree('rast','asc')});
  if(S)O.push({n:'✚ '+SKILLS[S.g.id].n+' einsetzen',d:'Für diese Fähigkeit ist noch ein Platz frei.',cls:'no hot',f:()=>{gemPut(C.inv.indexOf(S.g),S.w);sfx('item');rast()}});
  O.push({n:'🤖 Das Spiel macht das für mich',d:'Es zieht Besseres an und verteilt Punkte, bis du es änderst.',cls:'no',f:()=>autoAb(los)});
  O.push({n:'Weiter ins nächste Gebiet',d:T.length?'Neues bleibt im Rucksack.':tp||ap?'Punkte bleiben dir erhalten.':'',cls:'no go',f:()=>{T.forEach(x=>x.rs=1);los()}});
  if(isArena())O[O.length-1].n='Weiter ins Lager';
  openPick('Gebiet geschafft!',T.length?'Du hast bessere Ausrüstung gefunden. Was willst du anziehen?':'Zeit für eine kurze Pause.',O);$('cards').className='cards lootc rast';offer.t0=performance.now();
  C.seen.rast=(C.seen.rast||0)+(go?1:0);$('rastb').hidden=false;$('rasth').hidden=C.seen.rast>3;$('rasth').innerHTML=`🎒 <b>Rucksack:</b> Hier liegt alles, was du findest. Es wirkt erst angezogen. Öffnen mit ${esc(kn("inv"))}.${unl('tree')?` ✦ <b>Talente:</b> Jede Stufe bringt einen Punkt.`:''}`}
/* Talentpunkte gleich hier verteilen: sechs Karten je Punkt, wie eine Reihe im Talentbaum */
function rastTal(k,n){const i=C.tal.length,[w,q]=tWahl(i),rec=tRec(i),nimm=x=>{C.tal.push(x);C.talNew=0;gearFix();if(talOf(i,x).id==='hand')toast('Leg jetzt im Inventar deine Waffe ab, dann wirkt „Bloße Hände“.','#c58bff')},fertig=()=>{sfx('lvl');save();treePts()>0?rastTal(k+1,n):rast()};
  const O=LANES.map(l=>{const t=talOf(i,l.k);return {n:t.n,cls:'tw',f:()=>{nimm(l.k);fertig()},h:`<i style="color:${l.col}">${icoS(tIcon(t),l.col)}${esc(l.n)}</i><p>${talHtml(t)}</p>${l.k===rec?'<u>💡 passt gut zu dir</u>':''}`}});
  O.push(n-k>1?{n:'Alle nach Empfehlung',d:'Das Spiel wählt für dich.',cls:'no',f:()=>{while(treePts()>0){const j=C.tal.length;C.tal.push(tRec(j))}C.talNew=0;gearFix();fertig()}}:{n:'Ganzer Talentbaum',cls:'no',f:()=>openTree('rast')},{n:'Zurück',cls:'no',f:()=>{save();rast()}});
  openPick(`Talentpunkt ${k} von ${n}: ${w}`,q,O);$('cards').className='cards lootc rast tal';offer.t0=performance.now()}
/* Das Spiel wählt selbst: beste Ausrüstung, empfohlene Talente, neue Fähigkeit auf den freien Platz */
function haltAuto(){const L=[];for(let i=0,T;i<4&&(T=rastTeile()).length;i++)for(const x of T){const k=C.bag.indexOf(x);if(k>=0){bagEquip(k);L.push(klein()?cap1(itype(x)):x.name)}}
  if(unl('tree')||klein())while(treePts()>0){const i=C.tal.length,k=tRec(i);C.tal.push(k);L.push(talOf(i,k).n)}C.talNew=0;const S=rastSk();if(S){gemPut(C.inv.indexOf(S.g),S.w);L.push(SKILLS[S.g.id].n)}
  gearFix();save();if(L.length)toast('🤖 Neu für dich: '+L.slice(0,4).join(', ')+(L.length>4?' und mehr':''),'#9fe3ff');return L.length}
function autoAb(los){haltS('auto');haltAuto();sfx('lvl');toast('In Ordnung, das Spiel macht das jetzt für dich. Ändern: '+kn('pause')+' und dann „Nach dem Gebiet“.','#9fe3ff');los()}
/* Klasse 1: eine Sache nach der anderen, mit großem Bild. Vorgelesen wird von selbst. */
function rastKl(los){const auto={n:'Das Spiel macht das',cls:'no',f:()=>autoAb(los),h:'<span class="gb">🤖</span>'},x=rastTeile()[0],S=x?null:rastSk(),zeig=(t,q,O)=>{O.push(auto);openPick(t,q,O);$('cards').className='cards kl1';offer.t0=performance.now()};
  if(x){const c=curOf(x),g=gainOf(x),w=g.t>g.o&&g.t>g.d?'Damit läufst du schneller.':g.o>=g.d?'Damit bist du stärker.':'Damit hältst du mehr aus.';
    return zeig('Neu: '+cap1(itype(x)),w+' Willst du das anziehen?',[{n:'Ja, anziehen',cls:'go '+RN[x.rar],f:()=>{bagEquip(C.bag.indexOf(x));sfx('item');rast()},h:`<span class="gb">${c?`<span class="alt">${teilIco(c)}</span><b>➜</b>`:''}${teilIco(x)}</span>`},{n:'Nein',cls:'no',f:()=>{x.rs=1;rast()},h:'<span class="gb">✋</span>'}])}
  if(S)return zeig('Neu: '+SKILLS[S.g.id].n,'Willst du das benutzen?',[{n:'Ja, benutzen',cls:'go',f:()=>{gemPut(C.inv.indexOf(S.g),S.w);sfx('item');rast()},h:'<span class="gb">✨</span>'},{n:'Nein',cls:'no',f:()=>{S.g.nein=1;rast()},h:'<span class="gb">✋</span>'}]);
  if(treePts()>0){const i=C.tal.length,m=tRec(i),K=[m,...['v','a','m','g','z'].filter(k=>k!==m&&LK.includes(k))].filter(k=>talOf(i,k)&&!talOf(i,k).x).slice(0,2);
    return zeig('Du bist jetzt stärker!','Such dir etwas aus.',K.map(k=>{const t=talOf(i,k),l=LANE[k];return {n:t.n.replace(/ [IVX]+$/,''),cls:'go',f:()=>{C.tal.push(k);C.talNew=0;gearFix();sfx('lvl');save();rast()},h:`<span class="gb">${icoS(tIcon(t),l.col)}</span><p>${talHtml(t)}</p>`}}))}
  los()}
/* Durch das Portal: weiter ins nächste Gebiet oder ins Lager (Charakterbildschirm mit Händler) */
function usePortal(){if(lootQ){const q=lootQ;lootQ=null;return offerLoot(q)}for(const o of drops)if(!o.got)grab(o,1);rast(portalGo)}
function portalGo(){const nx=nextStop();scene.remove(portal.g);portal=null;
  if(!nx){C.atlas.open=true;save();return end(true)}if(run.short)return enterArea(nx.a,nx.z);save();
  if(isArena()){campMsg='🏆 Akt '+(A+1)+' geschafft! In diesem Akt: '+run.kills+' Gegner besiegt, '+run.correct+' von '+run.asked+' Aufgaben geschafft, '+run.gold+' Gold. Hier im Lager warten Händler und Talentbaum. Mit „Weiterspielen“ geht es in Akt '+(nx.a+1)+'.';document.exitPointerLock?.();clearArea();return openChar(C.id)}
  /* Nach dem Halt (rast) geht es direkt weiter, eine Einblendung reicht. Ins Lager kommt man über das Pause-Menü. */
  const n=zone.dead,all=zone.total;enterArea(nx.a,nx.z);C.seen.weiter=(C.seen.weiter||0)+1;toast('✔ Gebiet geschafft · '+n+' von '+all+' Gegnern besiegt · Leben und Tränke sind voll'+(C.seen.weiter<=4?' · Ins Lager: '+kn('pause')+' und „Ins Lager“':''),'#9dff8a')}


/* ================= Talentbaum ================= */
/* Jeder Punkt ist eine Wahl aus sechs Talenten (data.js: LANES, TROWS, TBIG). C.tal merkt sich je Wahl die Spalte, z. B. ['m','v','m'].
   Nach den neun Kapiteln geht es mit kleinen Wahlen ohne Ende weiter. */
const TCH=TCHAP.length,TSTAGES=TCH*5,ROM=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X'][n]||String(n),LK=LANES.map(l=>l.k),LANE=Object.fromEntries(LANES.map(l=>[l.k,l]));
const tCh=i=>i<TSTAGES?Math.floor(i/5):TCH,isBig=i=>i<TSTAGES&&i%5===4,tRowN=i=>i<TSTAGES?tCh(i)%3*4+i%5:(i-TSTAGES)%12,
  tWahl=i=>isBig(i)?['Große Wahl','Dieses Talent ändert, wie du spielst. Was passt zu dir?']:[TROWS[tRowN(i)].w,TROWS[tRowN(i)].q];
/* Ein Talent: Wahl i, Spalte k. Kleine Talente kommen wieder und werden dann stärker (I, II, III …) */
function talOf(i,k){if(isBig(i))return {fx:{},big:1,...TBIG[tCh(i)][k]};
  const no=i<TSTAGES?Math.floor(tCh(i)/3)+1:TCH/3+1+Math.floor((i-TSTAGES)/12),[n,fx]=TROWS[tRowN(i)][k];return {n:n+' '+ROM(no),fx}}
/* Große Talente: hasT('ring2') fragt die Auswahl ab, im Lauf ist P.T dieselbe Liste als schneller Zugriff */
const bigs=()=>C?C.tal.map((k,i)=>isBig(i)?talOf(i,k):null).filter(Boolean):[],hasT=id=>bigs().some(t=>t.id===id),RESC=()=>10+C.lvl*2;
const treePts=()=>C?Math.max(0,C.lvl-1-C.tal.length):0,ascPts=()=>C?exN(C)+C.ascX-Object.keys(C.asc).length:0;
const talFx=f=>C.tal.forEach((k,i)=>f(talOf(i,k).fx,i));
/* Wissenssteine: Jedes fertige Kapitel öffnet einen Sockel (C.sock[Kapitel]) */
const sockOpen=c=>C.tal.length>=(c+1)*5;
const SFX=[['inc.all',.04,.08,'% Schaden für alles',100],['life',10,22,' maximales Leben',1],['crit',.02,.04,'% Krit-Chance',100],['as',.03,.06,'% Angriffstempo',100],['cdr',.03,.05,'% kürzere Abklingzeit',100],['spd',.03,.05,'% Laufgeschwindigkeit',100],['arm',10,25,' Rüstung',1],['regen',.8,1.6,' Leben pro Sekunde',1]];
const AMPT='Dazu +8 % Schaden für alles.';
function genStone(lb){const q=1+(C.maxArea||0)*.12,ks=shuffle(SFX.slice()).slice(0,2),fx={},t=[];
  for(const [k,lo,hi,txt,m] of ks){const v=Math.round(rand(lo,hi)*q*m)/m;fx[k]=v;t.push('+'+(m===100?Math.round(v*100):Math.round(v*10)/10)+txt)}
  const amp=R()<.35;return {uid:'w'+Date.now().toString(36)+Math.floor(R()*1e4),lb,n:'Wissensstein'+(grund()?'':' · '+AREAS[lb].topic),fx,t:t.join(', ')+(amp?'. '+AMPT:''),amp}}
function gainStone(lb){C.stones=C.stones||[];const s=genStone(lb);C.stones.push(s);lootCard({ic:'<svg viewBox="0 0 12 12"><path d="M6 1 10 6 6 11 2 6Z" fill="#3fe0b0"/></svg>',n:s.n,col:'#3fe0b0',sub:'Für einen Sockel im Talentbaum',html:`<p>${esc(s.t)}</p>`,t:8});return s}
function stoneFx(){for(const [c,s] of Object.entries(C.sock)){if(!s||!sockOpen(+c))continue;applyFx(s.fx);
  if(s.amp)applyFx({'inc.all':.08})}}
/* Symbole (9×9 Pixel): zeigen auf einen Blick, was ein Talent verbessert */
const TICO={robo:'....x....|..xxxxx..|.xxxxxxx.|.x..x..x.|.xxxxxxx.|.xx...xx.|..xxxxx..|x.xxxxx.x|x.x...x.x',loch:'..xxxxx..|.x.....x.|x..xxx..x|x.x...x.x|x.x.x.x.x|x.x.xxx.x|x..x...x.|.x..xxx..|..x......',wuerfel:'xxxxxxxxx|x.......x|x.x...x.x|x.......x|x...x...x|x.......x|x.x...x.x|x.......x|xxxxxxxxx',netz:'xxx...xxx|xxx...xxx|xxxx.xxxx|...x.x...|....x....|...x.x...|xxxx.xxxx|xxx...xxx|xxx...xxx',ziel:'...xxx...|.xx.x.xx.|.x..x..x.|x.......x|xxx.x.xxx|x.......x|.x..x..x.|.xx.x.xx.|...xxx...',aura:'...xxx...|.xx...xx.|.x..x..x.|x..xxx..x|x.xxxxx.x|x..xxx..x|.x..x..x.|.xx...xx.|...xxx...',fire:'....x....|...xx....|...xxx...|..xxxx.x.|.xxx.xxx.|.xx...xx.|.xx...xx.|..xx.xx..|...xxx...',bolt:'.....xx..|....xx...|...xx....|..xxxxx..|.....xx..|....xx...|...xx....|..xx.....|..x......',cold:'....x....|.x..x..x.|..x.x.x..|...xxx...|xxxxxxxxx|...xxx...|..x.x.x..|.x..x..x.|....x....',
  area:'..xxxxx..|.x.....x.|x.......x|x...x...x|x..xxx..x|x...x...x|x.......x|.x.....x.|..xxxxx..',proj:'.....xxxx|......xxx|.....xxxx|....xxx.x|...xxx...|..xxx....|xxxx.....|.xxx.....|.x.x.....',melee:'.......xx|......xxx|.....xxx.|....xxx..|x..xxx...|xxxxx....|.xxx.....|xxxx.....|xx.x.....',
  life:'.xx...xx.|xxxx.xxxx|xxxxxxxxx|xxxxxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....',arm:'xxxxxxxxx|x...x...x|x...x...x|x...x...x|xxxxxxxxx|x...x...x|.x..x..x.|..x.x.x..|...xxx...',regen:'...xxx...|...xxx...|...xxx...|xxxxxxxxx|xxxxxxxxx|xxxxxxxxx|...xxx...|...xxx...|...xxx...',
  as:'x...x....|xx..xx...|.xx..xx..|..xx..xx.|...xx..xx|..xx..xx.|.xx..xx..|xx..xx...|x...x....',cdr:'..xxxxx..|.x..x..x.|x...x...x|x...x...x|x...xxx.x|x.......x|x.......x|.x.....x.|..xxxxx..',spd:'.xxxx....|.xxxx....|.xxxx....|.xxxx....|.xxxxxx..|.xxxxxxx.|.xxxxxxxx|.........|.xxxxxxxx',
  crit:'....x....|..xxxxx..|.x..x..x.|.x.....x.|xxx.x.xxx|.x.....x.|.x..x..x.|..xxxxx..|....x....',dmg:'....x....|....x....|...xxx...|xxxxxxxxx|.xxxxxxx.|..xxxxx..|..xxxxx..|.xxx.xxx.|.x.....x.',flask:'...xxx...|....x....|...xxx...|..x...x..|.x.....x.|.xxxxxxx.|.xxxxxxx.|.xxxxxxx.|..xxxxx..',
  dot:'....x....|....x....|...xxx...|..xxxxx..|.xxxxxxx.|.xxxxxxx.|.xxxxxxx.|..xxxxx..|...xxx...',stone:'....x....|...xxx...|..xx.xx..|.xx...xx.|xx.....xx|.xx...xx.|..xx.xx..|...xxx...|....x....'};
const TIP=Object.fromEntries(Object.entries(TICO).map(([k,v])=>[k,v.split('|').map((r,y)=>[...r].map((c,x)=>c==='x'?`M${x} ${y}h1v1h-1z`:'').join('')).join('')])),
  FXI={taken:'arm',chain:'bolt',area:'area','inc.proj':'proj',proj:'proj',pierce:'proj','inc.melee':'melee',mleech:'melee',life:'life',lifeMul:'life',arm:'arm',regen:'regen',kill:'regen',flask:'flask',as:'as',cdr:'cdr',spd:'spd',crit:'crit','inc.all':'dmg','inc.dot':'dot',more:'dmg'},
  XI={warm:'as',sf5:'proj',frisch:'cdr',tV:'spd',acht:'crit',herz:'life',ruhH:'regen',visier:'ziel',puls:'aura',kL:'bolt',auS:'arm',dP:'area',auK:'aura',cL:'bolt',auT:'as',tL:'bolt',uD:'cdr',auN:'cold',auA:'area',rU:'aura',klinge:'melee',funk:'fire',stern:'stone',kS:'as',kG:'proj',kM:'area',kV:'regen',kA:'stone',hheal:'life',gslow:'cold',aheal:'regen',dN:'melee',dG:'proj',dM:'cold',dV:'regen',dA:'spd',rng:'melee',blitz:'bolt',cN:'dot',cG:'proj',cM:'cdr',cV:'regen',cA:'dmg',tN:'dmg',tG:'area',tM:'cold',tA:'spd',nach:'dot',virus:'dot',dauer:'cdr',trank:'flask',wucht:'melee',nagel:'proj',kalt:'cold',zaehb:'arm',legt:'bolt',durch:'area',streu:'proj',kessel:'arm',domino:'area',rN:'dmg',rG:'spd',rM:'cdr',rV:'regen',rA:'arm'},
  tIcon=t=>t.ic||XI[Object.keys(t.fx)[0]]||FXI[Object.keys(t.fx)[0]]||'dmg',icoS=(k,col)=>`<svg viewBox="0 0 9 9" aria-hidden="true"><path d="${TIP[k]}" fill="${col}"/></svg>`;
/* Texte aus den Werten: dieselben Namen in den Karten und in der Summe */
const FXN={'inc.all':'Schaden für alles','inc.melee':'Nahkampfschaden','inc.proj':'Geschossschaden','inc.dot':'Schaden über Zeit',more:'Gesamtschaden',as:'Angriffstempo',cdr:'Abklingzeit',crit:'Krit-Chance',area:'Radius',proj:'Geschosse oder Ziele',pierce:'durchbohrte Gegner',chain:'Kettensprünge',
  life:'maximales Leben',lifeMul:'maximales Leben',arm:'Rüstung',regen:'Leben pro Sekunde',kill:'Leben pro Sieg',mleech:'Nahkampf-Heilung',flask:'Heiltrank-Ladungen',spd:'Laufgeschwindigkeit',taken:'erlittener Schaden'},FXABS=['proj','pierce','chain','life','arm','regen','kill','flask'],FXMUL=['as','spd','area','more','taken'],
  FX1={proj:'Geschoss oder Ziel',chain:'Kettensprung',pierce:'durchbohrter Gegner',flask:'Heiltrank-Ladung'};
/* Eigene Wirkungen der kleinen Talente (P.X): [Name in der Summe, Text für den Wert v, Anzeige des Werts, worauf es wirkt] */
const pz=v=>Math.round(v*100)+'\u00a0%',kz=v=>String(Math.round(v*10)/10).replace('.',','),pl=(v,a,b)=>v===1?a:v+' '+b,XF={
  warm:['Warmgekämpft',v=>`Jeder Nahkampftreffer macht dich 3 Sekunden lang ${pz(v)} schneller, bis zu 10-mal übereinander.`,pz,['melee']],
  sf5:['Schnellfeuer',v=>`Jeder fünfte Schuss kommt sofort noch ${v===1?'einmal':v+'-mal'}.`,v=>kz(v)+'-mal',['pauto']],
  frisch:['Gleich noch mal',v=>`${pz(v)} Chance: Eine aktive Fähigkeit ist sofort wieder bereit.`,pz,['act']],
  tV:['Rückzug',v=>`Wirst du getroffen, läufst du 3 Sekunden lang ${pz(v)} schneller.`,v=>'+'+pz(v)],
  acht:['Glückszahl',v=>`Jeder ${Math.max(3,9-v)}. Treffer ist sicher ein kritischer Treffer.`,v=>'jeder '+Math.max(3,9-v)+'.'],
  herz:['Herzen',v=>`${pz(v)} Chance: Ein besiegter Gegner lässt ein Herz fallen. Es heilt dich um 10 %.`,pz],
  ruhH:['Gute Besserung',v=>`Wirst du 4 Sekunden lang nicht getroffen, heilst du ${kz(v*100)} % deines Lebens pro Sekunde.`,v=>kz(v*100)+' % pro s'],
  visier:['Im Visier',v=>`Jeder 10. Treffer markiert den Gegner: 3 Sekunden lang erleidet er ${pz(v)} mehr Schaden.`,v=>'+'+pz(v)],
  klinge:['Kreisende Klingen',v=>pl(v,'Eine Klinge kreist','Klingen kreisen')+' um dich und trifft Gegner.',kz],
  /* Auren und Hilfe: Ladungen siehe ladung() */
  puls:['Ausstrahlung',v=>'Alle 3 Sekunden trifft eine Welle alle Gegner im Umkreis von 6 Metern. Jede eingesetzte Aura macht sie stärker.',v=>'Stärke '+kz(v)],
  kL:['Ladungen je Sieg',v=>`Er gibt dir ${pl(v,'eine Ladung','Ladungen')}. Jede stärkt Auren und Unterstützung um 3 % (höchstens 10, kurz haltbar).`,kz,['aura','hilfe']],
  auS:['Schutz je Aura',v=>`Jede eingesetzte Aura senkt deinen erlittenen Schaden um ${pz(v)}.`,pz,['aura']],
  dP:['Druckwelle',()=>'Eine Welle trifft alle Gegner im Umkreis von 6 Metern und schiebt sie weg.',v=>'Stärke '+kz(v)],
  auK:['Stärke der Auren',v=>`Auren und Unterstützung wirken ${pz(v)} stärker.`,v=>'+'+pz(v),['aura','hilfe']],
  cL:['Ladungen je Volltreffer',v=>`Er gibt dir ${pl(v,'eine Ladung','Ladungen')}. Jede stärkt Auren und Unterstützung um 3 % (höchstens 10, kurz haltbar).`,kz,['aura','hilfe']],
  auT:['Tempo je Aura',v=>`Je eingesetzter Aura greifst du ${pz(v)} schneller an und läufst ${pz(v/2)} schneller.`,pz,['aura']],
  tL:['Ladungen nach Treffer',v=>`Danach bekommst du ${v} Ladungen. Jede stärkt Auren und Unterstützung um 3 %.`,kz,['aura','hilfe']],
  uD:['Dauer der Hilfe',v=>`Unterstützung und Ladungen halten ${pz(v)} länger.`,v=>'+'+pz(v),['hilfe','aura']],
  auN:['Störfeld',v=>`${pz(v)} Chance: Ein Treffer deiner Auren hält den Gegner eine Sekunde lang fest.`,pz,['aura']],
  auA:['Reichweite der Auren',v=>`Deine Auren und Wellen reichen ${pz(v)} weiter.`,v=>'+'+pz(v),['aura']],
  rU:['Notprogramm',v=>`Unter halbem Leben wirken Auren und Unterstützung ${pz(v)} stärker.`,v=>'+'+pz(v),['aura','hilfe']],
  funk:['Zauberfunken',v=>`Nach jeder aktiven Fähigkeit fliegen ${v} Funken auf Gegner.`,kz,['act']],
  stern:['Sternschnuppen',v=>'Alle 6 Sekunden fällt '+pl(v,'ein Stern','Sterne')+' auf einen Gegner.',kz],
  kS:['Schwung nach Sieg',v=>`Danach läufst und schlägst du 3 Sekunden lang ${pz(v)} schneller.`,pz],
  kG:['Querschläger',v=>`${pz(v)} Chance: Aus ihm schießt ein Geschoss auf den nächsten Gegner.`,pz],
  kM:['Knalleffekt',v=>`${pz(v)} Chance: Er explodiert und trifft alle daneben.`,pz],
  kV:['Heilung je Sieg',v=>`Das heilt dich um ${pz(v)} deines Lebens.`,pz],
  kA:['Mehr Gold',v=>`Er lässt ${pz(v)} öfter und mehr Gold fallen.`,pz],
  hheal:['Leben je Nahkampftreffer',v=>`Jeder Nahkampftreffer heilt ${kz(v)} Leben.`,kz,['melee']],
  gslow:['Klebepfeile',v=>`Deine Geschosse verlangsamen Gegner ${pl(v,'eine Sekunde','Sekunden')} lang.`,v=>kz(v)+' s',['proj']],
  aheal:['Leben je Fähigkeit',v=>`Jede aktive Fähigkeit heilt ${kz(v)} Leben.`,kz,['act']],
  dN:['Rempler',()=>'Du rammst alle Gegner in deiner Nähe.',v=>'Stärke '+kz(v)],
  dG:['Abschiedsgruß',v=>`Du feuerst ${v} Geschosse in alle Richtungen.`,kz],
  dM:['Frostspur',()=>'Ein Frostring trifft und verlangsamt Gegner.',v=>'Stärke '+kz(v)],
  dV:['Heilung beim Ausweichen',v=>`Das heilt dich um ${pz(v)} deines Lebens.`,pz],
  dA:['Schneller ausweichen',v=>`Ausweichen ist ${pz(v)} schneller wieder bereit.`,pz],
  rng:['Reichweite im Nahkampf',v=>`Deine Hiebe reichen ${kz(v)} Meter weiter.`,v=>'+'+kz(v)+' m',['melee']],
  blitz:['Gewitter',v=>`Alle 4 Sekunden springt ein Blitz über ${v} Gegner.`,v=>kz(v)+' Gegner'],
  cN:['Nachhall',v=>`Der Treffer wirkt nach: ${pz(v)} des Schadens extra in 3 Sekunden.`,pz],
  cG:['Doppelschuss',v=>`${pz(v)} Chance: Ein Extra-Geschoss fliegt hinterher.`,pz],
  cM:['Geistesblitz',v=>`Alle Abklingzeiten werden ${kz(v)} Sekunden kürzer (höchstens 2-mal pro Sekunde).`,v=>kz(v)+' s',['act']],
  cV:['Aufatmen',v=>`Das heilt dich um ${pz(v)} deines Lebens (höchstens 2-mal pro Sekunde).`,pz],
  cA:['Krit-Schaden',v=>`Kritische Treffer machen ${pz(v)} mehr Schaden.`,v=>'+'+pz(v)],
  tN:['Wut nach Treffer',v=>`Danach machst du 4 Sekunden lang ${pz(v)} mehr Schaden.`,v=>'+'+pz(v)],
  tG:['Rückstoß',()=>'Alle Gegner in der Nähe fliegen zurück.',v=>'Stärke '+kz(v)],
  tM:['Frostschock',v=>`Gegner in der Nähe erstarren ${pl(v,'eine Sekunde','Sekunden')} lang.`,v=>kz(v)+' s'],
  tA:['Reflexe',v=>`${pz(v)} Chance: Ausweichen ist sofort wieder bereit.`,pz],
  nach:['Nachschlag',v=>`Nahkampftreffer wirken nach: ${pz(v)} des Schadens extra in 3 Sekunden.`,pz,['melee']],
  virus:['Virenpfeile',v=>`Deine Geschosse infizieren: ${pz(v)} des Schadens extra in 3 Sekunden.`,pz,['proj']],
  dauer:['Wirkdauer',v=>`Wolken, Wände, Fallen, Kreise, Spiegelbilder und Türme bleiben ${pz(v)} länger.`,v=>'+'+pz(v),['feld']],
  trank:['Kräutertee',v=>`Nach einem Heiltrank erleidest du 6 Sekunden lang ${pz(v)} weniger Schaden.`,pz],
  wucht:['Wuchtiger Hieb',v=>`${pz(v)} Chance: Ein Nahkampftreffer lähmt den Gegner eine Sekunde lang.`,pz,['melee']],
  nagel:['Festgenagelt',v=>`${pz(v)} Chance: Ein Geschoss hält den Gegner eine Sekunde lang fest.`,pz,['proj']],
  kalt:['Kälteschauer',v=>`Jede aktive Fähigkeit verlangsamt alle Gegner in deiner Nähe ${kz(v)} Sekunden lang.`,v=>kz(v)+' s',['act']],
  zaehb:['Zäher Boden',v=>`Gegner im Umkreis von ${kz(v)} Metern laufen langsamer.`,v=>kz(v)+' m'],
  legt:['Fallensteller',v=>`Alle ${kz(12/v)} Sekunden legst du von selbst einen Haltepunkt: Wer drauftritt, löst einen Kettenblitz aus.`,v=>'Stärke '+kz(v)],
  durch:['Durchzug',v=>`Nahkampftreffer geben ${pz(v)} ihres Schadens an alle Gegner daneben weiter.`,pz,['melee']],
  streu:['Streuschuss',v=>`${pz(v)} Chance: Dein Angriff feuert drei Geschosse extra im Fächer.`,pz,['auto']],
  kessel:['Eingekesselt',v=>`Jeder Gegner in deiner Nähe senkt deinen erlittenen Schaden um ${pz(v)} (höchstens 5 Gegner).`,pz],
  domino:['Dominoeffekt',v=>`${pz(v)} Chance: Ein besiegter Gegner reißt den nächsten mit. Der erleidet Schaden und taumelt.`,pz],
  rN:['Zähne zusammen',v=>`Unter halbem Leben machst du ${pz(v)} mehr Schaden.`,v=>'+'+pz(v)],
  rG:['Abstand gewinnen',v=>`Unter halbem Leben läufst du ${pz(v)} schneller.`,v=>'+'+pz(v)],
  rM:['Notstrom',v=>`Unter halbem Leben laden aktive Fähigkeiten ${pz(v)} schneller.`,v=>'+'+pz(v),['act']],
  rV:['Zweite Luft',v=>`Unter halbem Leben heilst du ${pz(v)} deines Lebens pro Sekunde.`,pz],
  rA:['Ruhig bleiben',v=>`Unter halbem Leben erleidest du ${pz(v)} weniger Schaden.`,pz]};
const fxV=(k,v)=>(v<0?'−':'+')+String(FXABS.includes(k)?Math.round(Math.abs(v)*10)/10:Math.round(Math.abs(v)*100)).replace('.',',')+(FXABS.includes(k)?'':' %'),
  fxBad=(k,v)=>k==='taken'?v>0:v<0,
  fxTxt=(k,v)=>k==='proj'?'Du schießt auf ein Ziel mehr (halber Schaden).':k==='pierce'?'Deine Geschosse durchbohren einen Gegner mehr (halber Schaden).':XF[k]?XF[k][1](v):fxV(k,k==='cdr'?-v:v)+' '+(v===1&&FX1[k]||FXN[k]),
  talHtml=t=>t.big?`<span>${esc(t.p)}</span>${t.x?`<span class="bad">⚠ ${esc(t.x)}</span>`:''}`:Object.entries(t.fx).map(([k,v])=>`<span>${esc(fxTxt(k,v))}</span>`).join(''),
  talTxt=t=>t.big?t.p+(t.x?' Nachteil: '+t.x:''):Object.entries(t.fx).map(([k,v])=>fxTxt(k,v)).join(' ');
/* Summe einer Auswahl; tSum() als lesbare Liste */
function fxSum(tal){const S={};tal.forEach((c,i)=>{for(const [k,v] of Object.entries(talOf(i,c).fx)){if(!FXN[k]&&!XF[k])continue;if(FXMUL.includes(k))S[k]=(1+(S[k]||0))*(1+v)-1;else if(k==='cdr')S[k]=1-(1-(S[k]||0))*(1-v);else S[k]=(S[k]||0)+v}});return S}
const FXA=[...Object.keys(XF),...Object.keys(FXN)],fxN=k=>XF[k]?XF[k][0]:FXN[k],sumV=(k,v)=>Math.abs(v||0)<1e-6?(XF[k]?'–':FXABS.includes(k)?'0':'0 %'):XF[k]?XF[k][2](v):fxV(k,k==='cdr'?-v:v);
const tSum=()=>{const S=fxSum(C.tal);return FXA.filter(k=>Math.abs(S[k]||0)>1e-6).map(k=>[fxN(k),sumV(k,S[k])])};
/* Welche eingesetzten Fähigkeiten haben etwas davon? null = hilft immer (Leben, Tempo …) */
const FELD=['wolke','falle','kreis','klon','wand','tower'];
const FXT={'inc.melee':['melee'],'inc.dot':['dot'],proj:['proj'],pierce:['bolt'],cdr:['act'],as:['auto']},skHas=(s,x)=>x==='hilfe'?s.t==='u':x==='act'?!s.auto&&!s.aura:x==='auto'?!!s.auto:x==='mauto'?!!s.auto&&s.tags.includes('melee'):x==='pauto'?!!s.auto&&s.tags.includes('proj'):x==='echo'?!s.auto&&!s.noEcho:x==='feld'?FELD.some(k=>SKILLS[k]===s):x[0]==='#'?SKILLS[x.slice(1)]===s:s.tags.includes(x);
const mySk=()=>[...C.auto,...C.act].filter(g=>g&&SKILLS[g.id]).map(g=>SKILLS[g.id]);
function fitOf(t){let L=t.fit;if(t.big&&!L)return null;if(!L){L=[];for(const k in t.fx){const f=XF[k]?XF[k][3]:FXT[k];if(!f)return null;L.push(...f)}}return mySk().filter(s=>L.some(x=>skHas(s,x))).map(s=>s.n)}
/* Hauptspalte: ab zwei eingesetzten Auren „Auren und Hilfe“, sonst nach der ersten Auto-Attacke: Nahkampf, Magie oder Geschosse */
function myLane(){const s=mySk()[0];if(mySk().filter(x=>x.aura).length>1)return 'u';return !s?'a':s.tags.includes('melee')?'n':s.tags.some(x=>MAGT.includes(x))?'m':s.tags.includes('proj')?'g':'a'}
/* Empfehlung: die eigene Spalte, bei Schutz und Treffern Verteidigung. Große Talente mit Nachteil werden nie von selbst empfohlen. */
function tRec(i){const m=myLane();if(!isBig(i))return [2,7,11].includes(tRowN(i))?'v':m;return [m,'a','v'].find(k=>!talOf(i,k).x&&(fitOf(talOf(i,k))||[1]).length)||'v'}
/* Nach jeder Änderung: Ausrüstung, die das neue Talent verbietet, wandert in den Rucksack. Ohne „Bloße Hände“ gehört immer eine Waffe in die Hand. */
function gearFix(){const off=s=>{const x=C.gear[s];if(x){delete C.gear[s];toBag(x);toast(x.name+' liegt jetzt im Rucksack','#ffb35a')}};
  /* Ohne „Freie Plätze“ gehören Auren auf die Tasten */if(!hasT('frei'))C.auto.forEach((q,i)=>{if(!q||!SKILLS[q.id].aura)return;const f=C.act.indexOf(null);if(f>=0)C.act[f]=q;else C.inv.push(q);C.auto[i]=null;toast(SKILLS[q.id].n+(f>=0?' liegt jetzt auf '+kn('act'+f):' liegt jetzt im Vorrat'),'#ff9ad8')});
  if(hasT('leicht'))off('chest');if(hasT('doppel')&&C.gear.off&&C.gear.off.wt==='schild')off('off');if(hasT('einring')&&C.gear.ring2){if(!C.gear.ring||score(C.gear.ring2)>score(C.gear.ring))[C.gear.ring,C.gear.ring2]=[C.gear.ring2,C.gear.ring];if(C.gear.ring2)off('ring2');else delete C.gear.ring2}
  if(!C.gear.weapon&&!hasT('hand')){const w=C.bag.filter(x=>x.slot==='weapon').sort((a,b)=>score(b)-score(a))[0];if(w)C.bag.splice(C.bag.indexOf(w),1);equip(w||genItem(0,0,'weapon',CLS[C.cls]?CLS[C.cls].w:'schwert'))}}
let tsel=null,treeFrom='play',ttab='tree',tjust=-1;
/* Aufstieg gibt es erst nach dem ersten Akt-Boss. Vorher bleibt er im Fenster verborgen. */
const ascOpen=()=>!!(C&&(Object.keys(C.exam).length||C.ascX||Object.values(C.bossK||{}).some(Boolean)));
function openTree(from,tab){if(from==='play'&&state!=='play'&&state!=='pick'&&state!=='pause')return;if(locked_('tree'))return;treeFrom=from;if(from!=='char'){state='tree';document.exitPointerLock?.()}
  ttab=tab==='asc'&&ascOpen()?'asc':'tree';tsel=null;['char','pause','pick','craft','inv'].forEach(i=>$(i).hidden=true);$('tree').hidden=false;renderTree();tGo(C.tal.length)}
function closeTree(){$('tree').hidden=true;/* Ohne Antwort geschlossen: Die Prüfung bleibt offen, mit derselben Frage */if(aq&&aq.mine===undefined)C.exam[aq.a]=0;aq=null;apk=null;aarm=false;save();if(treeFrom==='char'){renderChar();$('char').hidden=false}else if(treeFrom==='rast'){refreshP();syncMins();rast()}else{refreshP();syncMins();state='play';tryLock()}}
$('tclose').onclick=closeTree;
function refreshP(){const keep={x:P.x,z:P.z,y:P.y,gy:P.gy||0,yaw:P.yaw,pitch:P.pitch,hp:P.hp/MX(),flask:P.flask,blT:P.blT||0,mkN:P.mkN||0,dmgQ:P.dmgQ||null,hoN:P.hoN||0,Q:P.Q};buildP();Object.assign(P,keep);P.hp=keep.hp*MX();P.flask=Math.min(keep.flask,P.flaskMax)}
/* Wahl i in die Mitte des Fensters rollen */
function tGo(i,smooth){const b=$('tscroll'),r=b.querySelector(`[data-row="${i}"]`);if(r)b.scrollTo({top:r.offsetTop-Math.max(60,(b.clientHeight-r.offsetHeight)/2),behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'auto'})}
/* Was ein Klick gerade tun kann: 'lock' einrasten, 'swap' wechseln, 'have' gewählt, 'wait' noch nicht dran */
const tCan=(i,k)=>i<C.tal.length?C.tal[i]===k?'have':'swap':i===C.tal.length&&treePts()>0?'lock':'wait';
function tDo(i,k){const c=tCan(i,k);if(c==='lock'){C.tal.push(k);C.talNew=0;tjust=i;tsel=null;sfx('lvl')}
  else if(c==='swap'){if(C.gold<RESC())return;C.gold-=RESC();C.tal[i]=k;tjust=i;tsel={i,k};sfx('gold')}else return;
  gearFix();if(talOf(i,k).id==='hand')toast('Leg jetzt im Inventar deine Waffe ab, dann wirkt „Bloße Hände“.','#c58bff');save();renderTree();tjust=-1;if(c==='lock')tGo(C.tal.length,true)}
/* Kasten rechts oben: das angeklickte Talent mit Vorher/Nachher und Knopf, sonst die nächste Wahl */
function tInfoHtml(){const n=C.tal.length,tp=treePts();
  if(!tsel){const [w,q]=tWahl(n);return tp>0?`<h4>Wahl ${n+1}: ${esc(w)}</h4><p>${esc(q)} Tippe eine Karte an. Hier siehst du dann, was sich ändert. Mit <b>Nehmen</b> gehört sie dir.</p><button class="mini" data-tact="rec">💡 Empfehlung ansehen</button>${tp>2?` <button class="mini ghost" data-tact="fill">Alle ${tp} Punkte nach Empfehlung verteilen</button>`:''}`
    :`<h4>Kein Punkt frei</h4><p>Mit jeder neuen Stufe darfst du das nächste Talent wählen. Als Nächstes: <b>${esc(w)}</b>.</p><p>Eingerastete Talente kannst du gegen Gold wechseln: Wähle in einer fertigen Reihe ein anderes.</p>`}
  const {i,k}=tsel,t=talOf(i,k),c=tCan(i,k),fit=fitOf(t),after=C.tal.slice();after[i]=k;const S0=fxSum(C.tal),S1=c==='wait'?S0:fxSum(after),ks=FXA.filter(x=>Math.abs((S0[x]||0)-(S1[x]||0))>1e-6);
  return `<h4 style="color:${LANE[k].col}">${esc(t.n)}</h4><p class="tl2">${esc(LANE[k].n)} · Wahl ${i+1}: ${esc(tWahl(i)[0])}</p><div class="tfx">${talHtml(t)}</div>`+
    (fit?`<p class="${fit.length?'fit':'nofit'}">${fit.length?'Verstärkt: '+esc(fit.join(', ')):'Verstärkt gerade keine deiner Fähigkeiten.'}</p>`:'')+(C.cls==='golem'&&(t.fx['inc.all']||['wut','gold','panzer','glas'].includes(t.id))?'<p class="fit">Macht auch deine Golems stärker.</p>':'')+
    (ks.length?`<div class="tcmp">${ks.map(x=>`<div><span>${esc(fxN(x))}</span><b>${sumV(x,S0[x])} → <i class="${fxBad(x,(S1[x]||0)-(S0[x]||0))?'down':'up'}">${sumV(x,S1[x])}</i></b></div>`).join('')}</div>`:'')+
    (c==='lock'?'<button class="mini gross" data-tact="do">✔ Nehmen (1 Punkt)</button>':c==='have'?'<p class="fit">✔ Eingerastet. Zum Wechseln klick auf ein anderes Talent dieser Reihe.</p>'
    :c==='swap'?`<p>Ersetzt „${esc(talOf(i,C.tal[i]).n)}“.</p><button class="mini" data-tact="do" ${C.gold>=RESC()?'':'disabled'}>Wechseln für ${RESC()} Gold</button>${C.gold>=RESC()?'':`<p class="nofit">Dir fehlen ${RESC()-C.gold} Gold.</p>`}`
    :`<p class="tl2">${i===n?'Lernbar, sobald du die nächste Stufe erreichst.':'Diese Wahl kommt noch: ab Stufe '+(i+2)+'.'}</p>`)}
function renderTree(){const tp=treePts(),ap=ascPts(),n=C.tal.length;
  const aO=ascOpen();if(!aO)ttab='tree';
  $('ttabs').innerHTML=(treeFrom==='char'?'<button class="mini ghost" data-tinv="1">◀ Inventar</button>':'')+`<button class="mini tab${ttab==='tree'?' on':''}" data-ttab="tree">Talente</button>`+(aO?`<button class="mini tab${ttab==='asc'?' on':''}${ap?' hot':''}" data-ttab="asc">Aufstieg${ap?' · '+ap+' frei':''}</button>`:'<span class="lockl">🔒 Aufstieg: nach dem ersten Akt-Boss</span>');
  $('tpts').innerHTML=ttab==='asc'?`<b class="${ap?'hot':''}">${ap}</b> ${ap===1?'Aufstiegspunkt':'Aufstiegspunkte'} frei`:`<b class="${tp?'hot':''}">${tp}</b> ${tp===1?'Punkt':'Punkte'} frei`;
  $('tres').textContent=ttab==='asc'?`Umlernen: ${RESC()} Gold · du hast ${C.gold}`:`Wechseln: ${RESC()} Gold · du hast ${C.gold}`;
  $('tpane').hidden=ttab!=='tree';$('apane').hidden=ttab!=='asc';
  if(ttab==='asc'){
    return renderAsc()}
  const mine=myLane(),rec=tp>0?tRec(n):'',end=Math.max(TSTAGES,n+4,C.lvl+3),box=$('tscroll'),top=box.scrollTop,fk=document.activeElement?.dataset?.opt;
  $('tlanes').innerHTML='<span></span>'+LANES.map(l=>`<span style="color:${l.col}">${icoS(l.ic,l.col)}${esc(l.n)}${l.k===mine?'<em>dein Stil</em>':''}</span>`).join('');
  let h='<svg id="tlin" aria-hidden="true"></svg>';
  for(let i=0;i<end;i++){
    if(i===TSTAGES||i<TSTAGES&&i%5===0){const c=tCh(i),dn=Math.min(5,Math.max(0,n-c*5));h+=`<h3 class="tchap" data-chap="${c}">${c<TCH?`Kapitel ${c+1} · ${esc(TCHAP[c])}<small>${dn} von 5</small>`:'Ohne Ende<small>kleine Talente für jede weitere Stufe</small>'}</h3>`}
    const st=i<n?'done':i===n&&tp>0?'now':'wait',[w,q]=tWahl(i);
    h+=`<div class="trow ${st}${isBig(i)?' big':''}" data-row="${i}">${st==='now'?`<p class="tqs"><small>Wahl ${i+1}</small>${esc(q)}</p>`:''}<div class="tnr"><b>${i+1}</b><span>${esc(w)}</span></div>`+LK.map(k=>{const t=talOf(i,k),on=C.tal[i]===k,sel=tsel&&tsel.i===i&&tsel.k===k,c=tCan(i,k);
      return `<button class="to${on?' on':''}${sel?' sel':''}${st==='now'&&rec===k?' rec':''}${tjust===i&&on?' just':''}" data-opt="${i}${k}" style="--c:${LANE[k].col}" aria-label="${esc(t.n+': '+talTxt(t)+(on?', eingerastet':''))}"><i class="tm">${icoS(tIcon(t),on?'#17121f':LANE[k].col)}</i><b>${on?'✔ ':''}${esc(t.n)}</b><span class="tfx">${talHtml(t)}</span>${st==='now'?`<em class="ln">${esc(LANE[k].n)}</em>`:''}${sel&&c==='lock'?'<u class="nim">✔ Nehmen</u>':sel&&c==='swap'?`<u>${C.gold>=RESC()?'Klick: '+RESC()+' Gold':'Zu wenig Gold'}</u>`:st==='now'&&rec===k?'<u class="r">💡 Empfehlung</u>':''}</button>`}).join('')+'</div>';
    if(i<TSTAGES&&i%5===4){const c=tCh(i),s=C.sock[c];h+=`<div class="tsock${sockOpen(c)?' open':''}">${icoS('stone','#3fe0b0')}${sockOpen(c)?s?`<span><b>${esc(s.n)}</b> ${esc(s.t)}</span><button class="mini ghost" data-out="${c}">Herausnehmen</button>`:C.stones.length?`<span>Sockel frei. Wissensstein einsetzen:</span>${C.stones.map((x,j)=>`<button class="mini" data-put="${c}.${j}">${esc(x.t)}</button>`).join('')}`:'<span>Sockel frei. Wissenssteine bekommst du von Akt-Bossen und Code-Schreinen.</span>':`<span>Sockel für einen Wissensstein: öffnet sich, wenn Kapitel ${c+1} fertig ist</span>`}</div>`}}
  box.innerHTML=h;box.scrollTop=top;tLines();if(fk)box.querySelector(`[data-opt="${fk}"]`)?.focus({preventScroll:true});
  $('tinfo').innerHTML=(C.talNew&&tp>0?`<p class="warn">Der Talentbaum ist neu. Du hast ${tp} ${tp===1?'Punkt':'Punkte'} zurückbekommen und kannst sie frei verteilen.</p>`:'')+tInfoHtml();
  const cur=tCh(n);$('tsec').hidden=n<5;$('tsec').innerHTML=TCHAP.map((c,j)=>{const dn=Math.min(5,Math.max(0,n-j*5));return `<button data-chap="${j}" class="${j===cur?'on':''}${dn===5?' full':''}"><span><b>${j+1} · ${esc(c)}</b></span><i>${[0,1,2,3,4].map(x=>{const k=C.tal[j*5+x];return `<s style="${k?'background:'+LANE[k].col:''}"></s>`}).join('')}</i></button>`}).join('');
  const sum=tSum(),bg=bigs();$('tmore').innerHTML=(bg.length?`<details class="tdet" open><summary>Deine großen Talente</summary>${bg.map(t=>`<p><b class="gt">${esc(t.n)}</b><br>${talHtml(t)}</p>`).join('')}</details>`:'')+(sum.length?`<details class="tdet" open><summary>Deine kleinen Talente zusammen</summary><div class="tsum">${sum.map(([a,v])=>`<div><span>${esc(a)}</span><b>${v}</b></div>`).join('')}</div></details>`:'')+
    `<details class="tdet"><summary>So geht’s</summary><p>Jede Stufe bringt einen Punkt, und jeder Punkt ist eine Wahl aus sechs Talenten. In jeder Reihe steht in derselben Spalte derselbe Spielstil. Du darfst die Spalten frei mischen.</p><p>Jede fünfte Wahl ist eine große: Sie ändert, wie du spielst. ⚠ heißt, dass sie auch einen Nachteil hat. Kleine Talente kommen wieder und werden dann stärker. Ein fertiges Kapitel öffnet einen Sockel für einen Wissensstein.</p></details>`+
    (C.stones.length?`<details class="tdet"><summary>Wissenssteine (${C.stones.length} im Vorrat)</summary>${C.stones.map(s=>`<p><b style="color:#3fe0b0">${esc(s.n)}</b><br>${esc(s.t)}</p>`).join('')}</details>`:'')}
/* Verbindungslinien: goldener Weg durch die eingerasteten Talente */
function tLines(){const box=$('tscroll'),sv=$('tlin');if(!sv||!box.clientWidth)return;const at=(i,k)=>{const m=box.querySelector(`[data-opt="${i}${k}"] .tm`),b=m.parentNode,r=b.parentNode;return {x:r.offsetLeft+b.offsetLeft+m.offsetLeft+m.offsetWidth/2,y:r.offsetTop+b.offsetTop+m.offsetTop+m.offsetHeight/2}},
    ln=(a,b,c)=>{const y=b.y-46;return `<path class="${c}" d="M${a.x} ${a.y}V${y}H${b.x}V${b.y}"/>`};sv.style.height='0';sv.style.height=box.scrollHeight+'px';let h='';const n=C.tal.length;
  for(let i=1;i<n;i++)h+=ln(at(i-1,C.tal[i-1]),at(i,C.tal[i]),'on');
  sv.innerHTML=h}
addEventListener('resize',()=>{if(!$('tree').hidden&&ttab==='tree')tLines()});
$('tscroll').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.opt){const k=d.opt.slice(-1),i=+d.opt.slice(0,-1);if(tsel&&tsel.i===i&&tsel.k===k&&/lock|swap/.test(tCan(i,k)))return tDo(i,k);tsel={i,k};sfx('pick');return renderTree()}
  if(d.put){const [c,j]=d.put.split('.').map(Number);C.sock[c]=C.stones.splice(j,1)[0]}else if(d.out){C.stones.push(C.sock[d.out]);delete C.sock[d.out]}else return;sfx('pick');save();renderTree()});
$('tinfo').addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.tact;if(!a)return;
  if(a==='do'&&tsel)return tDo(tsel.i,tsel.k);
  if(a==='rec'){tsel={i:C.tal.length,k:tRec(C.tal.length)};renderTree();tGo(tsel.i,true)}
  else if(a==='fill'){while(treePts()>0)C.tal.push(tRec(C.tal.length));gearFix();C.talNew=0;tsel=null;sfx('lvl');save();renderTree();tGo(C.tal.length,true)}});
$('tsec').addEventListener('click',e=>{const b=e.target.closest('[data-chap]');if(b){const h=$('tscroll').querySelector(`h3[data-chap="${b.dataset.chap}"]`);$('tscroll').scrollTo({top:h.offsetTop-6,behavior:'smooth'})}});
$('ttabs').addEventListener('click',e=>{if(e.target.closest('[data-tinv]')){closeTree();return openInv('char')}const b=e.target.closest('[data-ttab]');if(b){ttab=b.dataset.ttab;renderTree()}});
/* ---------- Aufstieg: links die Wege, in der Mitte die vier Stufen, rechts die Prüfungen ---------- */
let aw=null,apk=null,aq=null,aarm=false;
const AWEGE=()=>ASCT.filter(w=>!w.cls||w.cls===C.cls),aHas=w=>w.t.filter(t=>t.some(n=>C.asc[n.id])).length,aBeg=()=>AWEGE().filter(aHas).length,ASTN=['Einstieg','Ausbau','Können','Meisterstück'];
/* Was geht mit diesem Talent? have: gelernt, swap: tauschen, learn: lernen, sonst der Grund, warum nicht */
function aCan(w,i,n){if(C.asc[n.id])return 'have';if(w.t[i].some(o=>C.asc[o.id]))return 'swap';if(!aHas(w)&&aBeg()>=ASCMAX)return 'max';if(i>aHas(w))return 'wait';return ascPts()>0?'learn':'none'}
/* Passt zu dir: mindestens zwei eingesetzte Fähigkeiten gehören zu diesem Weg */
const wFit=w=>mySk().filter(s=>w.fit.some(x=>skHas(s,x))).length>1;
const exOpen=()=>Object.keys(C.exam).filter(a=>C.exam[a]===0).map(Number);
function renderAsc(){const ap=ascPts(),W=AWEGE();if(!W.some(w=>w.id===aw))aw=(W.find(w=>aHas(w)&&aHas(w)<4)||W.find(aHas)||W[0]).id;const w=W.find(x=>x.id===aw),nW=aBeg(),full=!aHas(w)&&nW>=ASCMAX,op=exOpen();
  $('apts').innerHTML=C.ascNew?`<b class="warn">Der Aufstieg ist neu.</b> Jeder Weg hat jetzt vier Stufen. Du hast ${ap} ${ap===1?'Punkt':'Punkte'} zurückbekommen und kannst sie frei verteilen.`:ap?`<b class="warn">${ap===1?'Ein Punkt ist':ap+' Punkte sind'} frei.</b> Such dir links einen der zwölf Wege aus und klick auf ein Talent mit goldenem Rand.`:op.length?'<b class="warn">Eine Aufstiegsprüfung ist offen.</b> Rechts kannst du sie ablegen und einen Punkt bekommen.':exN(C)?'Alle Punkte sind verteilt. '+(exN(C)<AREAS.length?'Der nächste Punkt wartet beim nächsten Akt-Boss.':C.ascX<KAMMER.length?'Weitere Punkte liegen in den geheimen Kammern im Atlas.':'Mehr gibt es nicht: Du hast alle zwölf geholt.'):'<b>Du hast noch keinen Punkt.</b> Besiege einen Akt-Boss und beantworte die Frage am goldenen Schrein.';
  $('awege').innerHTML=`<p class="awn">Wege begonnen: <b>${nW} von ${ASCMAX}</b></p>`+W.map(x=>{const k=aHas(x);return `<button class="aw${x.id===aw?' sel':''}${k?' on':''}${!k&&nW>=ASCMAX?' zu':''}" data-aw="${x.id}" style="--c:${x.col}"><i class="tm">${icoS(x.ic,k?'#17121f':x.col)}</i><span><b>${esc(x.n)}</b><small>${esc(x.k)}${wFit(x)?' <em>passt zu dir</em>':''}</small></span><u aria-label="${k} von 4 Stufen">${[0,1,2,3].map(i=>`<s${i<k?' class="on"':''}></s>`).join('')}</u></button>`}).join('');
  $('asc').style.setProperty('--c',w.col);
  $('asc').innerHTML=`<div class="ahd"><h4 style="color:${w.col}">${esc(w.n)}</h4><p><span class="awd">${esc(w.d)}</span> ${full?`<b class="warn">Du hast schon ${ASCMAX} Wege begonnen.</b> Setz einen davon zurück, wenn du diesen gehen willst.`:'Auf jeder Stufe nimmst du eins von zwei Talenten.'}</p>${aHas(w)?`<button class="mini ghost" data-aback="1" ${C.gold>=RESC()*aHas(w)?'':'disabled'}>${aarm?'Wirklich zurücksetzen?':`Weg zurücksetzen · ${RESC()*aHas(w)} Gold`}</button>`:''}</div>`+
    w.t.map((t,i)=>{const dn=t.some(n=>C.asc[n.id]),now=!dn&&i===aHas(w)&&!full;return `<div class="ast${dn?' done':now&&ap?' now':''}${i===3?' big':''}"><div class="anr"><b>${i+1}</b><span>${ASTN[i]}</span></div>`+t.map(n=>{const c=aCan(w,i,n),sel=apk===n.id,go=c==='learn'||c==='swap';
      return `<button class="an ${c}${sel?' sel':''}" data-an="${n.id}"><i class="tm">${icoS(n.ic,c==='have'?'#17121f':w.col)}</i><span class="at"><b>${c==='have'?'✔ ':''}${esc(n.n)}</b>${esc(n.p)}</span>${sel&&c==='learn'?'<u>Noch ein Klick: lernen</u>':sel&&c==='swap'?`<u>${C.gold>=RESC()?`Noch ein Klick: tauschen für ${RESC()} Gold`:`Tauschen kostet ${RESC()} Gold, du hast ${C.gold}`}</u>`:sel&&!go&&c!=='have'?`<u class="no">${c==='wait'?'Zuerst Stufe '+(aHas(w)+1)+' lernen':c==='max'?'Höchstens '+ASCMAX+' Wege':'Kein Punkt frei'}</u>`:''}</button>`}).join('')+'</div>'}).join('');
  /* Prüfungen: eine je Akt, dazu die Frage selbst */
  if(aq){const {q,ans,mine,a}=aq,ok=mine===q.r;$('aex').innerHTML=`<div class="quiz aqz"><h4>Aufstiegsprüfung · Akt ${a+1}</h4><p>${qH(q.q)}</p>`+(mine===undefined?ans.map((x,i)=>`<button class="tg" data-aans="${i}"><kbd>${i+1}</kbd> ${esc(frm(x))}</button>`).join(''):
      `<ul class="rans">${ans.map(x=>`<li class="${x===q.r?'ok':x===mine?'no':''}">${x===q.r?'✓ ':x===mine?'✗ ':''}${esc(frm(x))}</li>`).join('')}</ul>${q.m?`<div class="merke"><b>Merke</b> ${esc(q.m)}</div>`:''}<p class="aqr">${ok?'<b class="ok">✓ Bestanden: +1 Aufstiegspunkt</b>':'<b class="warn">✗ Noch nicht.</b> Schaff ein weiteres Gebiet, dann darfst du es wieder versuchen.'}</p><button class="mini" data-aqz="1">Weiter</button>`)+'</div>'}
  else $('aex').innerHTML=`<h4>Aufstiegsprüfungen</h4><p>Jeder Akt hat eine. Bestanden bringt sie einen Punkt.</p><div class="exl">${AREAS.map((x,a)=>{const v=C.exam[a];return v===1?`<div class="ok"><b>Akt ${a+1}</b><span>✔ bestanden</span></div>`:v===0?`<div class="op"><b>Akt ${a+1}</b><button class="mini" data-aex="${a}">Prüfung ablegen</button></div>`:v===-1?`<div><b>Akt ${a+1}</b><span class="warn">nach 1 Gebiet</span></div>`:`<div class="lo"><b>Akt ${a+1}</b><span>nach dem Boss</span></div>`}).join('')}${C.atlas.open?`<div class="${C.ascX>=KAMMER.length?'ok':'lo'}"><b>Atlas</b><span>${C.ascX} von ${KAMMER.length} Kammern</span></div>`:''}</div>${op.length?'<p class="tl2">Eine Frage, eine Antwort. War sie falsch, darfst du es nach dem nächsten Gebiet wieder versuchen, so oft du willst.</p>':''}`}
$('awege').addEventListener('click',e=>{const b=e.target.closest('[data-aw]');if(!b)return;aw=b.dataset.aw;apk=null;aarm=false;sfx('pick');renderTree();$('asc').scrollTop=0});
$('asc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const w=ASCT.find(x=>x.id===aw);
  if(b.dataset.aback){const k=aHas(w);if(!aarm){aarm=true;return renderTree()}aarm=false;if(C.gold<RESC()*k)return;C.gold-=RESC()*k;for(const n of w.t.flat())delete C.asc[n.id];sfx('gold');save();return renderTree()}
  const id=b.dataset.an;if(!id)return;aarm=false;const i=w.t.findIndex(t=>t.some(n=>n.id===id)),n=w.t[i].find(n=>n.id===id),c=aCan(w,i,n);
  if(apk===id&&c==='learn'){C.asc[id]=1;C.ascNew=0;apk=null;sfx('lvl');save()}
  else if(apk===id&&c==='swap'){if(C.gold<RESC())return;C.gold-=RESC();for(const o of w.t[i])delete C.asc[o.id];C.asc[id]=1;apk=null;sfx('gold');save()}
  else{apk=c==='have'?null:id;sfx('pick')}renderTree();$('asc').querySelector(`[data-an="${id}"]`)?.focus({preventScroll:true})});
/* Prüfung nachholen. Sie zählt schon beim Öffnen als verpasst, damit man sich keine leichtere Frage durch Schließen holt. */
function exStart(a){if(C.exam[a]!==0||aq)return;const q=stQs().find(q=>C.exQ&&C.exQ.a===a&&q.id===C.exQ.id)||drawQ(2,a);C.exQ={a,id:q.id};C.exam[a]=-1;aq={a,q,ans:shuffle([q.r,...q.f])};save();renderTree();$('aex').scrollIntoView?.({block:'nearest'})}
$('aex').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.aex!==undefined)return exStart(+d.aex);if(d.aqz){aq=null;return renderTree()}
  if(d.aans!==undefined&&aq&&aq.mine===undefined){aq.mine=aq.ans[+d.aans];C.exQ=null;const ok=aq.mine===aq.q.r;learn(aq.q,ok);if(run){run.asked++;if(ok)run.correct++}if(ok){C.exam[aq.a]=1;sfx('lvl')}else sfx('wrong');save();renderTree()}});
addEventListener('keydown',e=>{if(!aq||aq.mine!==undefined||$('tree').hidden)return;const m=/^Digit([1-6])$/.exec(e.code);if(m)$('aex').querySelector(`[data-aans="${m[1]-1}"]`)?.click()});

/* ---------- Build-Code: Talente, Aufstieg und Gems zum Teilen ---------- */
const b64e=t=>btoa(String.fromCharCode(...new TextEncoder().encode(t))),b64d=t=>new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)));
function buildCode(){const g=x=>x?[x.id,...x.sup.map(s=>s||'')]:0;
  return 'AH1-'+b64e(JSON.stringify({n:C.name,l:C.lvl,p:C.tal.join(''),a:Object.keys(C.asc),au:C.auto.map(g),ac:C.act.map(g),u:Object.values(C.gear).filter(x=>x&&x.uid).map(x=>x.uid)}))}
function viewBuild(code){let d;try{d=JSON.parse(b64d(code.trim().replace(/^AH1-/,'')))}catch(e){return '<p class="minus">Das ist kein gültiger Build-Code.</p>'}
  const tal=[...String(d.p||'')].filter(k=>LANE[k]).slice(0,200),big=tal.map((k,i)=>[k,i]).filter(([,i])=>isBig(i)).map(([k,i])=>talOf(i,k).n),secs=LANES.map(l=>[l,tal.filter(k=>k===l.k).length]).filter(x=>x[1]);
  const gl=a=>(a||[]).filter(Boolean).map(([id,...sp])=>SKILLS[id]?`<li><b style="color:${SKILLS[id].col}">${esc(SKILLS[id].n)}</b>${sp.filter(Boolean).length?' + '+sp.filter(Boolean).map(x=>esc(SUPS[x]?SUPS[x].n:x)).join(', '):''}</li>`:'').join('');
  const asc=ASCT.map(w=>[w,w.t.flat().filter(n=>(d.a||[]).includes(n.id))]).filter(x=>x[1].length).map(([w,L])=>`<li><b style="color:${w.col}">Aufstieg ${esc(w.n)}:</b> ${esc(L.map(n=>n.n).join(', '))}</li>`).join('');
  return `<h4>${esc(d.n||'Build')} · Stufe ${d.l||'?'}</h4><p>${d.t&&!d.p?'Dieser Code stammt aus dem alten Talentbaum. Seine Talente gibt es nicht mehr.':tal.length+' Talente'+(tal.length?': ':'')}${secs.map(([S,n])=>`<span style="color:${S.col}">${esc(S.n)} ${n}</span>`).join(', ')}</p>`+
    (big.length?`<p>Große Talente: ${big.map(esc).join(', ')}</p>`:'')+(asc?`<ul>${asc}</ul>`:'')+`<p>Angriffe:</p><ul>${gl(d.au)}</ul><p>Aktive Fähigkeiten:</p><ul>${gl(d.ac)}</ul>`+
    ((d.u||[]).length?`<p>Legendär: ${d.u.map(k=>UNIQ[k]?esc(UNIQ[k].n):'').join(', ')}</p>`:'')}
$('bcopy').onclick=async()=>{const c=buildCode();$('bcode').value=c;try{await navigator.clipboard.writeText(c);$('bview').innerHTML='<p>Build-Code kopiert. Andere können ihn hier einfügen und ansehen.</p>'}catch(e){$('bcode').select();$('bview').innerHTML='<p>Kopieren blockiert: Der Code steht im Feld und ist markiert (Strg+C).</p>'}};
$('bshow').onclick=()=>{$('bview').innerHTML=viewBuild($('bcode').value)};

/* ================= Werkbank: Kugeln mit Fragen ================= */
let csel=null,cquiz=null,craftFrom='play';
function openCraft(from){if(from==='play'&&state!=='play'&&state!=='pause')return;if(locked_('craft'))return;craftFrom=from;cquiz=null;$('cmsg').textContent='';if(from!=='char'){state='craft';document.exitPointerLock?.()}
  ['char','pause','pick','tree'].forEach(i=>$(i).hidden=true);$('craft').hidden=false;renderCraft()}
function closeCraft(){if(cquiz){const k=orbKey(cquiz.orb);C.orbs[k]=Math.max(0,C.orbs[k]-1);cquiz=null;toast('Frage abgebrochen: Die Kugel ist verbraucht.','#ff8a7a')}$('craft').hidden=true;save();if(craftFrom==='char'){renderChar();$('char').hidden=false}else{calcG();state='play';tryLock()}}
$('cclose').onclick=closeCraft;
function craftQ(){return drawQ(R()<.5?1:2,Math.floor(R()*(Math.min(C.maxArea,AREAS.length-1)+1)))}
const orbKey=k=>k==='uniq'?'qual':k;
function targetsFor(k){if(k==='uniq')return [...SLOTORD.filter(s=>C.gear[s]&&C.gear[s].uid).map(s=>['u:g:'+s,C.gear[s],'angelegt']),...(C.bag||[]).map((x,i)=>['u:b:'+i,x,'im Rucksack']).filter(a=>a[1].uid)]
    .map(([id,x,wo])=>({id,n:x.name,col:RC[3],d:wo+' · '+idesc(x),ok:uCan(x)&&C.gold>=UPC(),why:!uCan(x)?'Hat schon die Stärke von Akt '+(C.maxArea+1)+'.':'Dir fehlen '+(UPC()-C.gold)+' Gold.'}));
  const t=ORBS[k].t;
  if(t==='item')return SLOTORD.filter(s=>C.gear[s]).map(s=>({id:'i:'+s,n:C.gear[s].name,col:RC[C.gear[s].rar],d:slotN(s)+' · '+idesc(C.gear[s])+' · '+C.gear[s].aff.length+'/4 Zusatzwerte',
    ok:C.gear[s].uid?k==='qual'&&(C.gear[s].q||0)<3:k==='aug'?C.gear[s].aff.length<4:k==='reroll'?C.gear[s].aff.length>0:(C.gear[s].q||0)<3,why:C.gear[s].uid&&k!=='qual'?'Legendäre Gegenstände lassen sich nur läutern.':k==='aug'?'Schon 4 Zusatzwerte.':k==='reroll'?'Hat noch keine Zusatzwerte.':'Schon 3-mal geläutert.'}));
  if(t==='gem')return [...C.auto.map((g,i)=>g&&{id:'g:auto:'+i,g}),...C.act.map((g,i)=>g&&{id:'g:act:'+i,g})].filter(Boolean).map(o=>({id:o.id,n:SKILLS[o.g.id].n,col:SKILLS[o.g.id].col,d:o.g.sup.length+' von 5 Fassungen',ok:o.g.sup.length<5,why:'Hat schon 5 Fassungen.'}));
  return AREAS.map((a,i)=>({id:'m:'+i,n:(i+1)+' · '+a.n,col:'#'+a.cry.toString(16).padStart(6,'0'),d:(aktThema(i,60)?aktThema(i,60)+' · ':'')+'Kartenstufe '+(C.mapLvl[i]||0)+' von 3',ok:i<=C.maxArea&&(C.mapLvl[i]||0)<3,why:i>C.maxArea?'Gebiet noch gesperrt.':'Schon Kartenstufe 3.'}))}
function renderCraft(){
  $('corbs').innerHTML=Object.entries(ORBS).map(([k,o])=>`<button class="inv${csel===k?' sel':''}" data-orb="${k}" ${C.orbs[k]?'':'disabled'}><div class="orb"><i style="background:${o.col};color:${o.col}"></i><div><h4 style="color:${o.col}">${esc(o.n)} · ${C.orbs[k]}</h4>${esc(o.d)}</div></div></button>`).join('')
    +`<button class="inv${csel==='uniq'?' sel':''}" data-orb="uniq" ${C.orbs.qual?'':'disabled'}><div class="orb"><i style="background:${RC[3]};color:${RC[3]}"></i><div><h4 style="color:${RC[3]}">Unikat aufwerten · ${UPC()} Gold + 1 Kugel der Läuterung</h4>Hebt die Grundwerte eines legendären Gegenstands auf die Stärke von Akt ${C.maxArea+1}. So bleibt ein früher Fund brauchbar.</div></div></button>`
    +'<p style="font-size:14px;opacity:.75">Kugeln findest du bei Elite-Gegnern, Bossen, in Schrein-Schätzen und beim Händler.</p>';
  if(cquiz){$('ctt').textContent='Frage';
    $('ctgt').innerHTML=`<div class="quiz"><p>${qH(cquiz.q.q)}</p>${cquiz.ans.map((a,i)=>`<button class="tg" data-ans="${i}"><b>${i+1}</b> · ${esc(a)}</button>`).join('')}</div>`;return}
  if(!csel){$('ctt').textContent='Ziel';$('ctgt').innerHTML='<p style="opacity:.75">Wähle links eine Kugel.</p>';return}
  const ts=targetsFor(csel);$('ctt').textContent=csel==='uniq'?'Welches Unikat?':'Ziel für '+ORBS[csel].n;
  $('ctgt').innerHTML=ts.length?ts.map(t=>`<button class="tg" data-tgt="${t.id}" ${t.ok?'':'disabled'}><h4 style="color:${t.col}">${esc(t.n)}</h4>${esc(t.d)}${t.ok?'':' · <span class="minus">'+esc(t.why)+'</span>'}</button>`).join(''):csel==='uniq'?'<p style="opacity:.75">Du hast noch keinen legendären Gegenstand. Sie fallen selten bei Bossen, goldenen Elite-Gegnern und im fünften Wagnis.</p>':'<p style="opacity:.75">Kein passendes Ziel. Lege zuerst einen Gegenstand an oder setze eine Fähigkeit ein.</p>'}
function applyOrb(k,tid){const [t,a,b]=tid.split(':');
  if(t==='u'){const it=a==='g'?C.gear[b]:C.bag[+b];if(!it||C.gold<UPC())return 'Dafür reicht das Gold nicht mehr.';C.gold-=UPC();uScale(it,uTarget());if(P&&state!=='char')refreshP();return 'Aufgewertet auf Akt '+(C.maxArea+1)+': '+idesc(it)}
  if(t==='i'){const it=C.gear[a],sc=it.sc||1+C.maxArea*.5;
    if(k==='aug'){it.aff.push(rollAff(sc));setRar(it);return 'Neuer Zusatzwert: '+idesc(it)}
    if(k==='reroll'){it.aff=it.aff.map(()=>rollAff(sc));return 'Neu gewürfelt: '+idesc(it)}
    if(k==='qual'){it.q=(it.q||0)+1;return 'Geläutert: '+idesc(it)}}
  if(t==='g'){const g=C[a][b];g.sup.push(null);if(state!=='char')applyGems();return SKILLS[g.id].n+' hat jetzt '+g.sup.length+' Fassungen. Verstärker setzt du im Inventar ein.'}
  if(t==='m'){C.mapLvl[a]=(C.mapLvl[a]||0)+1;return AREAS[a].n+' ist jetzt Kartenstufe '+C.mapLvl[a]+'. Wirkt beim nächsten Start dieses Gebiets.'}}
$('craft').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.orb){if(cquiz)return;csel=csel===b.dataset.orb?null:b.dataset.orb;$('cmsg').textContent=''}
  else if(b.dataset.tgt){const q=craftQ();cquiz={q,ans:shuffle([q.r,...q.f]),orb:csel,tgt:b.dataset.tgt};$('cmsg').textContent='Beantworte die Frage, damit die Kugel wirkt.'}
  else if(b.dataset.ans!==undefined){const ok=cquiz.ans[+b.dataset.ans]===cquiz.q.r;C.orbs[orbKey(cquiz.orb)]--;learn(cquiz.q,ok);
    if(ok){sfx('lvl');$('cmsg').textContent='Richtig! '+applyOrb(cquiz.orb,cquiz.tgt)}else{sfx('wrong');$('cmsg').textContent='Leider falsch. Richtig wäre: „'+cquiz.q.r+'“. Die Kugel ist verbraucht.'+merke(cquiz.q).replace(/\n\n/,' ')}
    cquiz=null;if(!C.orbs[orbKey(csel)])csel=null;save()}
  renderCraft()});
addEventListener('keydown',e=>{if(state!=='craft'&&!(craftFrom==='char'&&!$('craft').hidden))return;if(cquiz&&/^Digit[1-6]$/.test(e.code)){const b=$('ctgt').querySelector(`[data-ans="${+e.code.slice(5)-1}"]`);if(b)b.click()}});

/* ================= Eingabe ================= */
const keys={};let locked=false,lockOk=false,drag=false;const sens=.0022;
const held=a=>!!PAD.held[a]||kb(a).some(c=>c&&keys[c]);
/* Laufrichtung −1 … 1 von Tasten oder linkem Stick */
const laufF=()=>(held('fwd')?1:0)-(held('back')?1:0)-PAD.my,laufR=()=>(held('right')?1:0)-(held('left')?1:0)+PAD.mx;
/* Fenster mit eigener Taste: dieselbe Taste oder Esc schließt sie wieder */
const WIN={inv:[()=>openInv('play'),()=>closeInv()],tree:[()=>openTree('play'),()=>closeTree()],craft:[()=>openCraft('play'),()=>closeCraft()],kodex:[()=>openKodex('play'),()=>closeKodex()],labor:[()=>openLabor('play'),()=>closeLabor()],map:[()=>openMap(),()=>closeMap()]};
/* Leiste über jedem Fenster im laufenden Spiel: zeigt „Pausiert“ und wechselt direkt zwischen den Fenstern */
const NAVW=[['inv','Inventar'],['gem','Fähigkeiten'],['pet','Begleiter'],['map','Karte'],['tree','Talente'],['craft','Werkbank'],['labor','Python-Labor'],['kodex','Kodex']],navOk=k=>k==='gem'?true:k==='pet'?petAny():k==='map'||UNL[k]===undefined||unl(k);
let noLock=false;
function switchWin(k){if(!WIN[state]||!WIN[k]||k===state||!navOk(k)||state==='craft'&&cquiz)return false;noLock=true;try{WIN[state][1]();WIN[k][0]()}finally{noLock=false}return true}
function renderNav(){document.body.classList.toggle('nospr',!sprOk());const on=!!WIN[state];$('wnav').hidden=!on;document.body.classList.toggle('nav',on);if(!on)return;
  const nun=state==='inv'&&invTab!=='char'?invTab:state,zahl={inv:()=>bestTeile().length,gem:()=>C.inv.filter(g=>g&&g.nw).length,tree:()=>treePts()+ascPts()};
  $('wtabs').innerHTML=NAVW.filter(([k])=>navOk(k)).map(([k,n])=>{const z=zahl[k]?zahl[k]():0;return `<button class="wt${k===nun?' on':''}" data-win="${k}">${k==='gem'||k==='pet'?'':`<kbd>${esc(ks(k))}</kbd> `}${n}${z>0?' <em>'+z+'</em>':''}</button>`}).join('')}
$('wtabs').addEventListener('click',e=>{const b=e.target.closest('[data-win]');if(!b)return;const k=b.dataset.win,t={inv:'char',gem:'gem',pet:'pet'}[k];if(!t)return switchWin(k);if(state==='inv'||switchWin('inv'))invGo(t)});
$('wback').onclick=()=>{if(WIN[state])WIN[state][1]()};
/* Eine Taste, Maustaste oder das Mausrad wurde gedrückt. Gibt true zurück, wenn das Spiel etwas damit gemacht hat. */
function aktion(a){if(a==='atk')ATK.tip=.25;else if(a.startsWith('act'))castAct(+a[3]);else if(a==='dash')dash();else if(a==='flask')flask();else if(a==='pause')pause();else if(a==='vor')sprKnopf();else if(WIN[a])WIN[a][0]();else return false;return true}
function press(c){const a=actOf(c);
  if(state==='play')return aktion(c==='Escape'&&!locked?'pause':a)||!!a;
  /* nicht beim Tippen und nicht beim Belegen der Tasten */if(a==='vor'&&state!=='keys'&&!(document.activeElement&&document.activeElement.matches('textarea,input[type=text]'))){sprKnopf();return true}
  if(state==='pause'&&a==='pause'){$('resume').click();return true}
  if(state==='keys'&&c==='Escape'){closeKeys();return true}
  if(WIN[state]&&(a===state||c==='Escape')&&!(state==='labor'&&a===state)){WIN[state][1]();return true}
  if(WIN[state]&&WIN[a]&&switchWin(a))return true;
  if(state==='code'&&c==='Escape'){$('ked').focus();return true}
  return false}
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('textarea,input,select')&&e.code!=='Escape')return;const c=e.code;
  if(c==='Space'||c==='Tab'||state==='play'&&actOf(c)&&!e.ctrlKey&&!e.metaKey)e.preventDefault();keys[c]=true;
  if(!press(c)&&state==='pick'&&/^(Digit|Numpad)[1-8]$/.test(c))choose(+c.slice(-1)-1);else if(state==='pick'&&offer.enter>=0&&/^(Numpad)?Enter$/.test(c)&&!e.repeat){e.preventDefault();choose(offer.enter)}else if(state==='pick'&&offer.length===1&&/^(Numpad)?Enter$/.test(c)&&!e.repeat){e.preventDefault();choose(0)}});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;/* Die Maus darf nur im laufenden Spiel gefangen sein: Kommt die Erlaubnis verspätet (z. B. erst im Tod-Bildschirm), sofort wieder freigeben */if(locked&&state!=='play'){document.exitPointerLock();return}if(locked)lockOk=true;else if(state==='play'&&lockOk)pause();$('hint').hidden=locked||state!=='play'});
addEventListener('mousemove',e=>{if(state!=='play'||!(locked||drag)||Math.abs(e.movementX)>250||Math.abs(e.movementY)>250)return;if(Math.abs(e.movementX)+Math.abs(e.movementY)>1)ATK.maus=tA;P.yaw-=e.movementX*sens;P.pitch=clamp(P.pitch-e.movementY*sens,-1.45,1.45)});
/* Maustasten und Mausrad zählen nur im Spiel mit gefangener Maus als Aktionen. Ohne gefangene Maus dient die linke Taste zum Umsehen. */
const wheelT={};
canvas.addEventListener('mousedown',e=>{if(state!=='play')return;if(!locked){if(e.button===0){drag=true;tryLock();/* Lässt sich die Maus nicht fangen, greift der Klick trotzdem an */if(!lockOk&&actOf('Mouse0')==='atk'){keys.Mouse0=true;press('Mouse0')}}return}const c='Mouse'+e.button;keys[c]=true;if(press(c))e.preventDefault()});
addEventListener('mouseup',e=>{drag=false;keys['Mouse'+e.button]=false;if(e.button>2&&state==='play')e.preventDefault()});
canvas.addEventListener('wheel',e=>{if(state!=='play')return;e.preventDefault();const c=e.deltaY<0?'WheelUp':'WheelDown';keys[c]=true;clearTimeout(wheelT[c]);wheelT[c]=setTimeout(()=>keys[c]=false,160);press(c)},{passive:false});
addEventListener('contextmenu',e=>{if(state==='play'||rebind||e.target===canvas)e.preventDefault()});
/* ---------- Fenster „Tastenbelegung“ (Pause-Menü und Startbildschirm) ---------- */
let rebind=null,kconf=null,keysFrom='menu',eatClick=0;
const KWARN=c=>/^(Control|Alt|Meta|OS)/.test(c)?'Achtung: Strg, Alt und die Windows-Taste lösen zusammen mit anderen Tasten Browser-Kürzel aus (Strg+W schließt zum Beispiel den Tab). Das kann das Spiel nicht verhindern.':/^F([1-9]|1[0-2])$/.test(c)?'Achtung: Funktionstasten nutzt oft auch der Browser (F5 lädt neu, F11 Vollbild). Manche lassen sich nicht abfangen.':'';
function openKeys(from){keysFrom=from;rebind=kconf=null;if(from==='play'){state='keys';document.exitPointerLock?.()}['pause','menu'].forEach(i=>$(i).hidden=true);$('keysov').hidden=false;renderKeys();renderPad()}
function closeKeys(){$('kbpad').innerHTML='';rebind=kconf=null;$('keysov').hidden=true;save();if(keysFrom==='play'){renderBar();pause()}else{renderMenu();$('menu').hidden=false}}
function renderKeys(msg){$('kbmsg').innerHTML=rebind?`<b>Drücke eine Taste, eine Maustaste oder dreh das Mausrad</b> für „${esc(ACTN[rebind.a])}“. Esc bricht ab, Entf leert das Feld.`
    :kconf?`<b>${esc(keyName(kconf.c))}</b> gehört schon zu „${esc(ACTN[kconf.o])}“. <button class="mini" id="kbswap">Tauschen</button> <button class="mini ghost" id="kbno">Abbrechen</button>`
    :esc(msg||'Klick auf ein Feld und drück dann die neue Taste. Jede Aktion kann zwei Tasten haben. Gespeichert wird für alle Charaktere in diesem Browser.');
  $('kblist').innerHTML=ACTS.map(([a,n])=>{const b=kb(a);return `<div class="kbrow"><span>${esc(n)}</span>`+[0,1].map(i=>`<button class="kbk${rebind&&rebind.a===a&&rebind.i===i?' on':''}${b[i]?'':' none'}" data-ka="${a}" data-ki="${i}" aria-label="${esc(n)}, Taste ${i+1}: ${esc(keyName(b[i]))}">${rebind&&rebind.a===a&&rebind.i===i?'…':esc(keyName(b[i]))}</button>`).join('')+'</div>'}).join('')}
function setKey(a,i,c){M.keys=M.keys||{};const cur=[kb(a)[0]||null,kb(a)[1]||null];cur[i]=c;if(c&&cur[1-i]===c)cur[1-i]=null;M.keys[a]=cur;if(String(cur)===String([KDEF[a][0]||null,KDEF[a][1]||null]))delete M.keys[a]}
function bindKey(c,lab){const {a,i}=rebind;rebind=null;if(lab){M.klab=M.klab||{};M.klab[c]=lab}
  const o=ACTS.find(x=>x[0]!==a&&kb(x[0]).includes(c));if(o){kconf={a,i,c,o:o[0]};return renderKeys()}
  setKey(a,i,c);save();renderKeys(KWARN(c)||'Gespeichert: '+ACTN[a]+' = '+keyName(c))}
$('kblist').addEventListener('click',e=>{const b=e.target.closest('[data-ka]');if(!b)return;kconf=null;rebind={a:b.dataset.ka,i:+b.dataset.ki};renderKeys()});
$('kbmsg').addEventListener('click',e=>{if(!kconf)return;if(e.target.id==='kbswap'){const {a,i,c,o}=kconf,old=kb(a)[i]||null,j=kb(o).indexOf(c);setKey(o,j,old);setKey(a,i,c);kconf=null;save();renderKeys(KWARN(c)||'Getauscht: '+ACTN[a]+' = '+keyName(c)+', '+ACTN[o]+' = '+keyName(old))}
  else if(e.target.id==='kbno'){kconf=null;renderKeys()}});
$('kbreset').onclick=()=>{delete M.keys;delete M.klab;rebind=kconf=null;save();renderKeys('Die Standardbelegung ist wiederhergestellt.')};
$('kbclose').onclick=closeKeys;
/* Während der Abfrage fängt das Fenster jede Eingabe ab, bevor das Spiel sie sieht */
addEventListener('keydown',e=>{if(!rebind)return;e.preventDefault();e.stopImmediatePropagation();const c=e.code;if(!c)return;
  if(c==='Escape'){rebind=null;return renderKeys('Abgebrochen.')}
  if(c==='Delete'||c==='Backspace'){const {a,i}=rebind;rebind=null;setKey(a,i,null);save();return renderKeys('Feld geleert.')}
  bindKey(c,e.key&&e.key.length===1&&e.key!==' '&&!/^(Digit|Numpad)/.test(c)?e.key.toUpperCase():'')},true);
addEventListener('mousedown',e=>{if(!rebind)return;e.preventDefault();e.stopImmediatePropagation();eatClick=performance.now();bindKey('Mouse'+e.button)},true);
addEventListener('click',e=>{if(performance.now()-eatClick<400){eatClick=0;e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('auxclick',e=>{if(performance.now()-eatClick<400||state==='play'){e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('wheel',e=>{if(!rebind)return;e.preventDefault();e.stopImmediatePropagation();bindKey(e.deltaY<0?'WheelUp':'WheelDown')},{capture:true,passive:false});
/* ---------- Controller (pad.js) ---------- */
PAD.api={topt:()=>M.touch,blick,ziel:zielhilfe,state:()=>state,win:()=>!!WIN[state],opt:()=>M.pad,act:aktion,aim:()=>aimEnemy(),say:s=>toast(s,'#8affc8'),pan:(x,y)=>{const b=acT||acam;acT=null;acam={...b,x:b.x+x/b.k,y:b.y+y/b.k};aClamp();aDraw()},node:id=>{const n=ATLAS.N[id];if(n)aGo(n.mx,n.my)},
  back:()=>{if(state==='atlas')$('aclose').click();else if(state==='char')$('back').click();else if(state==='pause')$('resume').click();else press('Escape')},
  /* Schultertasten: im laufenden Spiel zwischen den Fenstern, im Lager zwischen den Reitern eines Fensters */
  tab:d=>{const L=[...document.querySelectorAll('#wtabs .wt')].filter(b=>b.offsetWidth);if(!WIN[state]||!L.length)return;const i=L.findIndex(b=>b.classList.contains('on'));L[(i+d+L.length)%L.length].click()},
  lost:()=>{if(state==='play')pause();toast('Der Controller ist nicht mehr verbunden.','#ffb35a')},
  sw:on=>{$('wback').querySelector('small').textContent=on?padN(1):'Esc';renderKeyHelp();if(C&&!$('hud').hidden){renderBar();hud()}renderNav();if(state==='keys')renderKeys()}};
/* Finger: Blick um einen Winkel drehen */
function blick(a,b){P.yaw-=a;P.pitch=clamp(P.pitch-b,-1.45,1.45)}
/* Zielhilfe fürs Handy: sanft zum nächsten Gegner im Blickfeld drehen */
function zielhilfe(dt){let b=null,bd=17;for(const e of enemies){if(e.dead||e.sleep||e.tarn||e.nt)continue;const x=e.g.position.x-P.x,z=e.g.position.z-P.z,d=Math.hypot(x,z);if(d>bd||d<.6)continue;let w=Math.atan2(-x,-z)-P.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));if(Math.abs(w)>.85)continue;bd=d;b=[w,Math.atan2(e.g.position.y+e.h*.55+(e.hop||0)*.5-cam.position.y,d)-P.pitch]}
  if(b){const q=(v,m)=>Math.abs(v)<.03?0:clamp(v*3.2,-m,m)*dt;P.yaw+=q(b[0],1.7);P.pitch=clamp(P.pitch+q(b[1],.9),-1.45,1.45)}}
function padHelp(){const n=i=>`<kbd>${esc(padN(i))}</kbd>`,k=s=>`<kbd>${s}</kbd>`;return [['Laufen',k('linker Stick')],['Umsehen',k('rechter Stick')],['Angreifen (halten)',n(7)],['Fähigkeiten einsetzen',[6,4,5,3].map(n).join(' ')],['Springen',n(0)],['Ausweichen',n(1)],['Heiltrank',n(2)],['Inventar',n(12)],['Karte',n(8)],['Talente',n(15)],['Werkbank',n(13)],['Kodex',n(14)],['Pause',n(9)]].map(([a,b])=>`<div class="w"><span>${a}</span><span>${b}</span></div>`).join('')}
function renderTou(){const o=touOpt();document.body.classList.toggle('tgr',o.gr>1);$('kbtou').hidden=!TOU.on;$('keysov').querySelector('h2').textContent=TOU.on?'Steuerung':'Tastenbelegung';$('kbtou').innerHTML=`<div class="keys">${touHelp()}</div>
  <label class="opt">Umsehen: <select id="tspd" aria-label="Tempo beim Umsehen"><option value="0.65">langsam</option><option value="1">normal</option><option value="1.45">schnell</option></select></label>
  <label class="opt"><input type="checkbox" id="thilf"${o.hilf?' checked':''}> Zielhilfe: Der Blick dreht sich sanft zum nächsten Gegner</label><label class="opt"><input type="checkbox" id="tgr"${o.gr>1?' checked':''}> Größere Knöpfe</label>`;$('tspd').value=String(o.s)}
$('kbtou').addEventListener('change',()=>{M.touch={s:+$('tspd').value,hilf:$('thilf').checked?1:0,gr:$('tgr').checked?1.16:1};save();document.body.classList.toggle('tgr',M.touch.gr>1)});
/* Einstellungen im Fenster „Tastenbelegung“ */
function renderPad(){renderTou();const o=padOpt();$('kbpad').innerHTML=`<h3>Controller</h3><p>${PAD.gp?'Erkannt. ':'Schließ einen Controller an und drück eine Taste, dann übernimmt er. '}In Fenstern wählst du mit dem linken Stick oder dem Steuerkreuz aus.</p><div class="keys">${padHelp()}</div>
  <label class="opt">Umsehen: <select id="pspd" aria-label="Tempo beim Umsehen"><option value="0.65">langsam</option><option value="1">normal</option><option value="1.45">schnell</option></select></label>
  <label class="opt"><input type="checkbox" id="pinvy"${o.inv?' checked':''}> Hoch und runter beim Umsehen vertauschen</label><label class="opt"><input type="checkbox" id="pbuzz"${o.buzz?' checked':''}> Vibration</label>`;$('pspd').value=String(o.s)}
$('kbpad').addEventListener('change',()=>{M.pad={s:+$('pspd').value,inv:$('pinvy').checked?1:0,buzz:$('pbuzz').checked?1:0};save()});
/* Tastenhilfe auf dem Startbildschirm, immer mit der aktuellen Belegung */
function renderKeyHelp(){$('mkeys').textContent=TOU.on?'⚙ Steuerung einstellen':'⌨ Tastenbelegung ändern';$('pkeys').textContent=TOU.on?'Steuerung':'Tasten';if(TOU.on&&!PAD.on){$('keyhelp').innerHTML=touHelp();return}if(PAD.on){$('keyhelp').innerHTML=padHelp();return}const k=a=>'<kbd>'+esc(kn(a))+'</kbd>';const row=(n,...a)=>`<div${a.length>1?' class="w"':''}><span>${n}</span><span>${a.join(' ')}</span></div>`;
  $('keyhelp').innerHTML=row('Laufen',k('fwd'),k('left'),k('back'),k('right'))+row('Angreifen (halten)',k('atk'))+row('Umsehen','<kbd>Maus</kbd>')+row('Ausweichen',k('dash'))+row('Springen',k('jump'))+row('Heiltrank',k('flask'))+row('Fähigkeiten einsetzen',k('act0'),k('act1'),k('act2'),k('act3'))+
    `<details class="mehrk w"><summary>Alle Tasten</summary>${row('Inventar und Fähigkeiten',k('inv'))+row('Weltkarte',k('map'))+row('Talentbaum',k('tree'))+row('Werkbank',k('craft'))+row('Kodex',k('kodex'))+row('Python-Labor',k('labor'))+row('Pause','<kbd>Esc</kbd>',k('pause'))}</details>`}
function tryLock(){if(noLock||TOU.on)return;try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function pause(){state='pause';document.exitPointerLock?.();for(const [b,k,n] of [['ptree','tree','Talente'],['pcraft','craft','Werkbank'],['plabor','labor','Labor']]){const ok=unl(k);$(b).disabled=!ok;$(b).textContent=(ok?'':'🔒 ')+n;$(b).title=ok?'':UNLN[k]+' gibt es '+lockTxt(k)+'.'}$('plabor').hidden=grund();$('pmus').textContent='Musik: '+(musAn()?'an':'aus');zielTxt();$('phalt').textContent='Nach dem Gebiet: '+HALTN[haltG()];$('pvor').hidden=!sprOk();$('pvor').textContent='Vorlesen: '+(vorAn()?'an':'aus');$('pause').hidden=false}
const zielTxt=()=>$('pziel').textContent='Zielhilfe: '+(zStark()?'stark':'leicht');$('pziel').onclick=()=>{M.ziel=zStark()?'leicht':'stark';save();zielTxt()};$('pmus').onclick=()=>{const an=!musAn();M.mus=an;if(an)M.snd=true;save();$('pmus').textContent='Musik: '+(an?'an':'aus')};$('pmap').onclick=()=>openMap();$('pinv').onclick=()=>{$('pause').hidden=true;state='play';openInv('play')};$('pkeys').onclick=()=>openKeys('play');$('mkeys').onclick=()=>openKeys('menu');
function toMenu(){state='menu';clearArea();['dead','pause','pick','char','tree','craft','code','kodex','atlas','labor','mapov'].forEach(i=>$(i).hidden=true);$('hud').hidden=true;C=null;renderMenu();$('menu').hidden=false;document.exitPointerLock?.()}
$('again').onclick=()=>{if(run&&run.atlas){$('dead').hidden=true;clearArea();openAtlas()}else startArea(A,run&&run.short,undefined,Z)};
$('tochar').onclick=()=>{clearArea();openChar(C.id)};
$('resume').onclick=()=>{$('pause').hidden=true;state='play';tryLock()};
$('ptree').onclick=()=>{$('pause').hidden=true;state='play';openTree('play')};
$('pcraft').onclick=()=>{$('pause').hidden=true;state='play';openCraft('play')};
$('plabor').onclick=()=>{$('pause').hidden=true;state='play';openLabor('play')};
$('pkodex').onclick=()=>{$('pause').hidden=true;state='play';openKodex('play')};
$('quit').onclick=()=>{save();clearArea();if(run&&run.atlas){$('pause').hidden=true;openAtlas()}else openChar(C.id)};
function end(won){state='dead';serAus();document.exitPointerLock?.();$('banner').style.opacity=0;$('hud').hidden=true;$('pause').hidden=true;$('code').hidden=true;$('pick').hidden=true;if(kc)closeCode();
  const atBoss=!won&&phase==='boss'&&enemies.some(e=>e.boss&&!e.dead);
  if(!won){C.adL=A+':'+Z;if(!run.short)C.ad=Math.max(-3,Math.min((C.ad||0)-1,Math.ceil((C.ad||0)/2)));C.deaths++;if(atBoss)C.bossD={a:A,z:bZ(),n:C.bossD&&C.bossD.a===A&&C.bossD.z===bZ()?C.bossD.n+1:1}}save();
  /* Wer mehrmals am selben Boss scheitert, bekommt den entspannten Modus direkt angeboten */
  $('easyOn').hidden=!!won||C.easy||!(atBoss&&C.bossD.n>=2||C.deaths>=2);$('easyOn').disabled=false;$('easyOn').textContent='Entspannten Modus einschalten (Gegner tun dir 30 % weniger weh)';
  $('again').textContent=won==='atlas'||run.atlas?'Zum Atlas':'Gebiet neu starten';
  $('dt').textContent=won==='atlas'?(kamOn()?'Geheime Kammer: ':'Atlas-Ort gemeistert: ')+run.atlas.name:won==='short'?'Kurzrunde geschafft: '+AREAS[A].n:won?'Der Aschenhain ist befreit':'Diesmal nicht geschafft: '+AREAS[A].n;
  const tr=won?null:erwischt();$('trf').hidden=!tr;if(tr)$('trf').innerHTML=`<svg viewBox="0 0 100 76" aria-hidden="true"><defs><marker id="tpf" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10z"/></marker></defs>${TRBILD[tr[0]]}</svg><div><h4>Das hat dich erwischt</h4><b>${esc(tr[1])}.</b><p>${esc('So geht es besser: '+tr[2])}</p></div>`;$('mentor').hidden=!!won;if(!won)$('mtext').innerHTML=mentorLines().map(l=>'<p>'+esc(l)+'</p>').join('');
  /* Nach einer Niederlage nur, was du trotzdem geschafft hast */$('final').innerHTML=(won?x=>x:x=>x.filter(q=>q[1]&&!/^(Akt|Stufe|Niederlagen gesamt|Besiegte Gegner gesamt)$/.test(q[0])&&!/^0 von/.test(q[1])))([['Akt',(A+1)+' / '+AREAS.length],['Stufe',C.lvl],['Besiegte Gegner in diesem '+statN(),run.kills],['Aufgaben geschafft ('+statN()+')',run.correct+' von '+run.asked],['Gold in diesem '+statN(),run.gold],['Besiegte Gegner gesamt',C.kills||0],['Niederlagen gesamt',C.deaths]]).map(([a,b])=>`<div>${a}<b>${b}</b></div>`).join('');
  $('best2').textContent=won==='atlas'?(kamOn()?C.kam.s[run.atlas.kam]===4?'Diese Kammer ist geschafft. Du kannst jederzeit zurückkommen, um Beute zu holen.':'Schaff ein weiteres Gebiet oder besiege den Boss noch einmal, dann darfst du die Meisterprüfung wiederholen.':run.note?'📜 Du hast einen Zettel gefunden. Er führt zu einer geheimen Kammer. Im Atlas kannst du ihn lesen.':'Beute, Fähigkeiten und Stufen bleiben erhalten.'):won==='short'?'Beute, Erfahrung und Merksätze bleiben erhalten.':won?'Alle Akte geschafft. Der Atlas ist jetzt offen: Im Charakterbildschirm wartet eine große Karte mit Events und Endbossen.':'Du verlierst nichts: Beute, Erfahrung und Fähigkeiten bleiben erhalten'+(keepP()&&done?', ebenso '+(done>1?'deine '+done+' gereinigten Schreine':'dein gereinigter Schrein'):'')+'. Du startest am Anfang dieses Gebiets.'+((C.ad||0)<0||atBoss?' Die Gegner sind dann etwas schwächer.':'')+'';$('dead').hidden=false}

/* Nach einer Niederlage: Gespräch mit der Archivarin (wie in Hades) */
$('easyOn').onclick=()=>{C.easy=true;save();$('easyOn').disabled=true;$('easyOn').textContent='✔ Entspannter Modus ist an'};
function mentorLines(){const L=[],d=C.deaths,w=run.wrong.filter(q=>q.m),bd=C.bossD&&C.bossD.a===A&&C.bossD.z===bZ()&&phase==='boss'?C.bossD.n:0;
  if(bd>=2)L.push('Tipp zum Boss: Die pinken Flächen mit weißem Rand tun erst weh, wenn sie sich ganz gefüllt haben. Lauf vorher heraus oder weiche mit '+kn('dash')+' aus (dabei bist du unverwundbar). Grüne Flächen sind sicher: Stell dich dort hinein.');
  if(d===1)L.push('Dein erster Sturz. Keine Sorge, hier im Archiv fängt jeder so an.');
  else if(d%5===0)L.push('Schon '+d+'-mal hier gelandet. Hartnäckigkeit ist die halbe '+(grund()?'Miete.':'Informatik.'));
  else L.push(pick(['Zurück im Archiv? Die Asche wartet geduldig auf dich.','Hinfallen ist erlaubt. Liegenbleiben nicht.',grund()?'Aus jedem Fehler lernst du etwas.':'Jeder Fehler ist ein Testfall, den du jetzt kennst.']));
  const tr=P.flask>0?`Du hattest noch ${P.flask===1?'einen Heiltrank':P.flask+' Heiltränke'}. Trink beim nächsten Mal früher einen, mit ${kn('flask')}.`:'';
  /* die zuletzt falsch beantwortete Frage */if(w.length){const q=w[w.length-1];L.push('Vorhin bei „'+q1(q.q)+'“ lagst du daneben. Richtig ist: '+q.r+'. '+(q.mx?'':q.m))}
  else if(tr)L.push(tr);
  else if(typeof HUETER!=='undefined'&&HUETER[A]&&!grund())L.push(HUETER[A].name+' lässt ausrichten: „'+pick(HUETER[A].zeilen)+'“');
  /* kurz halten: höchstens zwei Sätze, der wichtigste Hinweis steht schon darüber */return bd>=2?[L[0],L[2]||L[1]]:L.slice(0,2)}

/* ================= Atlas: große Karte mit neun Zonen (Endgame) ================= */
const AMOD={horde:{n:'Horde',d:'50 % mehr Gegner',l:.3},elite:{n:'Elitetruppen',d:'doppelt so viele Elite-Gegner',l:.35},zaeh:{n:'Zäh',d:'Gegner haben 40 % mehr Leben',l:.3},
  schnell:{n:'Eilig',d:'Gegner sind 20 % schneller',l:.25},feuer:{n:'Glutboden',d:'alle Elite-Gegner brennen',l:.25}};
const ATEV={schreine:{n:'Schrein-Kathedrale',d:'Fünf Wissensschreine statt drei.',shr:5,col:'#5fd0ff'},code:{n:'Code-Turm',d:'Zwei Code-Schreine mit echten Python-Aufgaben.',code:[0,1],col:'#3fe0b0'},
  pionier:{n:'Pionier-Archiv',d:'Der Wächter hinterlässt sicher einen legendären Gegenstand eines Pioniers.',uniq:1,col:'#ff8a2a'},
  zitadelle:{n:'Zitadelle',d:'Der Wächter der Zone in voller Stärke: doppeltes Leben, große Beute.',col:'#ff3b2f'}};
const ATLAS=(()=>{let sd=4242;const rr=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
  const N={home:{id:'home',x:0,y:0,r:0,z:-1,name:'Archiv',mods:[],ev:''}},E=[],Z=AREAS.length,ring={};
  for(let z=0;z<Z;z++){const a0=z/Z*TAU;let prev=['home'];
    for(let r=1;r<=6;r++){const cnt=r===6?1:r%2?2:1+(rr()<.5?1:0),cur=[];
      for(let k=0;k<cnt;k++){const a=a0+(cnt===1?0:(k-.5)*TAU/Z*.42)+(rr()-.5)*.12,rad=30+r*46+(rr()-.5)*12,id='z'+z+'r'+r+'n'+k;
        const ev=r===6?'zitadelle':r>=2&&rr()<.33?pick_(rr,['schreine','code','pionier']):'';
        const mods=[];const nm=r>=4?2:r>=2?1:0;const mk=Object.keys(AMOD);while(mods.length<nm){const m=mk[Math.floor(rr()*mk.length)];if(!mods.includes(m))mods.push(m)}
        N[id]={id,x:Math.sin(a)*rad,y:-Math.cos(a)*rad,r,z,ev,mods,name:(ev?ATEV[ev].n:AREAS[z].n)+(ev==='zitadelle'?' von '+AREAS[z].n:' · Stufe '+r)};cur.push(id)}
      const zus=[];for(const id of cur){const near=prev.slice().sort((p,q)=>Math.hypot(N[p].x-N[id].x,N[p].y-N[id].y)-Math.hypot(N[q].x-N[id].x,N[q].y-N[id].y));E.push([near[0],id]);if(near[1]&&rr()<.4)zus.push([near[1],id])}
      /* Zusätzliche Wege nur, wenn sie keinen anderen kreuzen */
      for(const [p,c] of zus)if(!E.some(([q,d])=>cur.includes(d)&&prev.includes(q)&&(prev.indexOf(p)-prev.indexOf(q))*(cur.indexOf(c)-cur.indexOf(d))<0))E.push([p,c]);
      ring[z+':'+r]=cur;prev=cur}}
  for(let z=0;z<Z;z++)E.push([ring[z+':3'][0],ring[(z+1)%Z+':3'][ring[(z+1)%Z+':3'].length-1]]);
  const NB={};for(const [a,b] of E){(NB[a]=NB[a]||[]).push(b);(NB[b]=NB[b]||[]).push(a)}return {N,E,NB}})();
/* In der Arena eines Atlas-Bosses gibt es keine Gegnergruppen: Dort zählen nur Modifikatoren, die auch den Boss betreffen */
const modOk=n=>Object.keys(AMOD).filter(m=>!(n.ev==='zitadelle'&&RAID[n.z])||m==='zaeh'||m==='schnell');
for(const n of Object.values(ATLAS.N))if(n.ev==='zitadelle'&&RAID[n.z])n.mods=['schnell'];
function pick_(rr,a){return a[Math.floor(rr()*a.length)]}
/* ---- Geheime Kammern: Ein Atlas-Boss verliert einen Zettel mit einem Rätsel. Es nennt einen Akt (Sektor) und eine Stufe (Ring). Wer dort auf einem gemeisterten Knoten sucht, findet die Kammer. ---- */
ATEV.kammer={n:'Geheime Kammer',d:'Ein starker Boss mit Aufgaben aus allen Themenbereichen, danach die Meisterprüfung.',col:'#f2c14e'};
/* Zufall, der je Figur gleich bleibt: So hat jede Figur eigene Verstecke. */
const kamRnd=i=>{let h=2166136261^(i*7919);for(const ch of String(C.id||C.name))h=Math.imul(h^ch.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}};
/* Drei verschiedene Akte, je Kammer einer */
function kamZ(){const r=kamRnd(9),L=[...Array(AREAS.length).keys()];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}
const kamNode=i=>({id:'k'+i,kam:i,z:kamZ()[i],r:[2,3,4][i],ev:'kammer',mods:[],name:KAMMER[i].n,boss:KAMMER[i].boss});
const kamDrop=r=>{if(grund())return 0;const i=KAMMER.findIndex((k,i)=>!C.kam.n[i]&&r>=k.ab);if(i<0)return 0;C.kam.n[i]=1;return 1};
const caesar=(t,k)=>t.toUpperCase().replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-65+k+26)%26+65));
/* Der Zettel: h Rätsel, t1 Tipp nach der ersten vergeblichen Suche, t2 Lösung nach der dritten */
function kamNote(i){const z=kamZ()[i],a=AREAS[z],r=KAMMER[i].r,rn=kamRnd(20+i),bin=n=>n.toString(2).padStart(4,'0'),t2=`Akt ${z+1} (${a.n}), Stufe ${r}.`;
  if(i===0)return {h:`<p>„Meine Kammer liegt hinter</p><pre>Akt    ${bin(z+1)}\nStufe  ${bin(r)}</pre><p>Zähl wie ein Rechner!“</p>`,t1:'Das sind Binärzahlen. Die Stellen zählen von rechts 1, 2, 4 und 8.',t2};
  if(i===1){const k=3+Math.floor(rn()*7);return {h:`<p>„Nur Eingeweihte lesen das:</p><pre>${caesar(a.n+' Stufe vier',k)}</pre><p>Verschlüsselt habe ich mit Caesar, der Schlüssel ist ${k}.“</p>`,t1:`Caesar mit Schlüssel ${k}: Jeder Buchstabe wurde um ${k} Stellen weitergeschoben. Geh also ${k} zurück: Aus ${caesar('A',k)} wird A, aus ${caesar('E',k)} wird E.`,t2}}
  const B=['Eule','Fuchs','Motte','Falke'],b=Math.floor(rn()*4),o=n=>AREAS[(z+n)%AREAS.length].n,x=n=>(b+n)%4,rows=[[a.n,6,b],[o(2),3,b],[o(4),6,x(1)],[o(5),5,x(2)],[o(7),2,b],[o(3),4,x(3)]];for(let j=rows.length-1;j>0;j--){const q=Math.floor(rn()*(j+1));[rows[j],rows[q]]=[rows[q],rows[j]]}
  const tb=(n,H,R)=>`<table><caption>${n}</caption><tr>${H.map(v=>`<th>${v}</th>`).join('')}</tr>${R.map(q=>`<tr>${q.map(v=>`<td>${esc(String(v))}</td>`).join('')}</tr>`).join('')}</table>`;
  return {h:`<p>„Diese Abfrage liefert genau eine Zeile:</p><pre>SELECT gebiet, stufe\nFROM kammern JOIN boten\n  ON kammern.bote = boten.nr\nWHERE boten.name = '${B[b]}'\n  AND stufe > 4;</pre><div class="ktb">${tb('kammern',['gebiet','stufe','bote'],rows.map(q=>[q[0],q[1],q[2]+1]))}${tb('boten',['nr','name'],B.map((n,j)=>[j+1,n]))}</div><p>Dort findest du mich.“</p>`,
    t1:`Such zuerst in „boten“ die Nummer von ${B[b]}. Dann nimm in „kammern“ nur Zeilen mit dieser Nummer und mit einer Stufe über 4.`,t2}}
/* Übersicht im Atlas rechts unten */
let kopen=-1;
function kamHtml(){const K=C.kam,n=K.s.filter(s=>s===4).length;
  return `<div class="kam"><h4>Geheime Kammern: ${n} von ${KAMMER.length}</h4>`+(K.n.some(Boolean)?'':'<p>Drei Kammern stehen nicht auf der Karte. Die Bosse im Atlas tragen Zettel bei sich, die den Weg verraten. Jede Kammer bringt einen Aufstiegspunkt.</p>')+
    KAMMER.map((k,i)=>{const s=K.s[i],op=kopen===i;if(!K.n[i])return `<div class="kr zu"><b>?</b><span>Zettel bei einem Boss ab Stufe ${k.ab}</span></div>`;
      if(!s){const N=kamNote(i);return `<div class="kr"><b>📜</b><span>Zettel ${i+1}: ${esc(k.art)}</span><button class="mini${op?' ghost':''}" data-kn="${i}">${op?'Zuklappen':'Lesen'}</button></div>`+(op?`<div class="kz">${N.h}${K.m[i]>=1?`<p class="ktip"><b>Tipp:</b> ${esc(N.t1)}</p>`:''}${K.m[i]>=3?`<p class="ktip"><b>Lösung:</b> ${esc(N.t2)}</p>`:''}<p class="kw">Wähle einen Ort in diesem Akt und auf dieser Stufe. Ist er gemeistert, kannst du dort suchen.</p></div>`:'')}
      return `<div class="kr on"><b style="color:${k.col}">◆</b><span>${esc(k.n)}<small>${s===4?'✔ geschafft':s===3?'Meisterprüfung offen':s===2?'Prüfung wieder nach einem Gebiet':'gefunden'}</small></span><button class="mini" data-kg="${i}">Ansehen</button></div>`}).join('')+'</div>'}
function kamPanel(i){const k=KAMMER[i],s=C.kam.s[i],n=kamNode(i),T=k.L.length?k.L.map(a=>AREAS[a].topic):['alle neun Themenbereiche'];
  return `<h3 style="color:${k.col}">◆ ${esc(k.n)}</h3><p>Versteckt in Akt ${n.z+1} · ${esc(AREAS[n.z].n)}, Stufe ${k.r}</p><p><b>${esc(k.boss)}</b> ist stärker als die Bosse ringsum. Seine Schild-Aufgaben kommen aus allen Themenbereichen.</p><p><b>Meisterprüfung:</b> fünf Fragen, vier müssen stimmen. ${focusOn()?'Sie kommen aus deiner Themenauswahl.':'Themen: '+esc(T.join(', '))+'.'}</p>`+
    (s===4?'<p style="color:#7dff7a">✔ Geschafft: +1 Aufstiegspunkt. Du kannst die Kammer weiter besuchen, um Beute zu holen.</p>':s===2?'<p class="warn">Schaff ein beliebiges Gebiet, dann darfst du die Prüfung wiederholen. Oder besiege den Boss noch einmal.</p>':'<p>Belohnung: ein Aufstiegspunkt und zwei Gegenstände deiner Wahl.</p>')+
    `<div class="row" style="justify-content:flex-start">${s===3?`<button class="mini" data-kex="${i}">Meisterprüfung ablegen</button>`:''}<button class="mini${s===3?' ghost':''}" data-kgo="${i}">Kammer betreten</button></div>`}
/* Suchen auf einem gemeisterten Knoten */
function kamSearch(n){const Z_=kamZ(),K=C.kam,op=KAMMER.map((k,i)=>i).filter(i=>K.n[i]&&!K.s[i]),i=op.find(i=>Z_[i]===n.z&&KAMMER[i].r===n.r);
  if(i!==undefined){K.s[i]=1;K.at[i]=n.id;asel='k'+i;kopen=-1;sfx('lvl');save();renderAtlas();$('amsg').innerHTML='<b style="color:#7dff7a">Gefunden!</b> Hinter einer losen Wand liegt die '+esc(KAMMER[i].n)+'.';return}
  /* Tipps zählen für den aufgeschlagenen Zettel, sonst für den ältesten offenen */const j=op.includes(kopen)?kopen:op[0];K.m[j]++;kopen=j;sfx('wrong');save();renderAtlas();$('amsg').textContent='Hier ist nichts. '+(K.m[j]>=3?'Auf dem Zettel steht jetzt die Lösung.':'Auf dem Zettel steht jetzt ein Tipp.')}
/* Meisterprüfung: fünf Fragen aus mehreren Themenbereichen, vier müssen stimmen. Sie zählt schon beim Öffnen als verpasst. */
function masterStart(i,atl){const k=KAMMER[i],K=C.kam;K.s[i]=2;save();if(!run)run={seenQ:new Set(),wrong:[],asked:0,correct:0};
  const L=(k.L.length?k.L.slice():shuffle([...Array(AREAS.length).keys()]).slice(0,5)),R_=[];let n=0;const af=shuffle(k.afb);
  const fin=()=>{$('pick').hidden=true;$('atlas').hidden=!atl;if(atl){state='atlas';asel='k'+i;save();renderAtlas()}else{state='play';save();end('atlas')}};
  const next=()=>{if(n>=5){const r=R_.filter(Boolean).length,ok=r>=4;if(ok){K.s[i]=4;C.ascX=K.s.filter(x=>x===4).length;sfx('lvl')}save();
      return openPick(ok?'Meisterprüfung bestanden!':'Noch nicht bestanden',(ok?`${r} von 5 richtig. Du bekommst einen Aufstiegspunkt (Talentbaum, „Aufstieg“).`:`${r} von 5 richtig, vier brauchst du. Schaff ein beliebiges Gebiet oder besiege den Boss noch einmal, dann darfst du es mit neuen Fragen wieder versuchen.`)+'\n\nGeheime Kammern: '+K.s.filter(x=>x===4).length+' von '+KAMMER.length,[{n:'Weiter',r:ok?2:0,f:fin}])}
    C.qRep=1;/* keine Wiederholungsfragen in der Prüfung */const q=drawQ(af[n],L[n]);n++;run.asked++;const ans=shuffle([q.r,...q.f]);
    openPick(`Meisterprüfung · Frage ${n} von 5`,q.q,ans.map(a=>({n:frm(a),cls:'ans',f:()=>{const ok=a===q.r;R_.push(ok);learn(q,ok);if(ok){run.correct++;ascRight();sfx('lvl')}else sfx('wrong');save();showResult(ok,q,ans,a,`Bisher ${R_.filter(Boolean).length} von ${n} richtig.`,n<5?'Nächste Frage':'Zum Ergebnis',next)}})));
    $('pq').innerHTML=`<span class="mdots">${[0,1,2,3,4].map(j=>`<i class="${j<R_.length?R_[j]?'ok':'no':j===n-1?'now':''}"></i>`).join('')}<small>${esc(AREAS[q.ai].topic)}</small></span>`+qBig(q)+signs(q)};
  if(atl)$('atlas').hidden=true;next()}
const aDone=id=>id==='home'||!!C.atlas.done[id],aOpen=id=>!aDone(id)&&ATLAS.NB[id].some(aDone),aSeen=id=>aDone(id)||ATLAS.NB[id].some(aDone);
let asel=null,aquiz=null;
/* Kamera der Karte: Mitte x/y in Karteneinheiten, k Vergrößerung. acT ist das Ziel, dem sie sanft folgt */
let acam={x:0,y:0,k:1},acT=null,aFog=null,aFogOld=null,aFogT=0,aMask=null,aLast=0,aKey='';
const NICO=byPlan(['kristall','baum','pilz','burg','hoehle','berg','grab','saeule','pilz']),acol=n=>{const ev=ATEV[n.ev];return ev?ev.col:n.z<0?'#ffe3a0':'#'+AREAS[n.z].cry.toString(16).padStart(6,'0')};
AtlasBild.layout(ATLAS.N,ATLAS.E);
function openAtlas(){if(!C.atlas.open&&!C.atlas.free)return;state='atlas';['char','dead'].forEach(i=>$(i).hidden=true);$('atlas').hidden=false;aquiz=null;renderAtlas();aStart();cancelAnimationFrame(aLoop.id);aLoop.id=requestAnimationFrame(aLoop)}
/* Freie Fläche neben dem Textfeld */
function aView(){const m=$('amap'),w=m.clientWidth||1,h=m.clientHeight||1,s=$('aside').getBoundingClientRect(),q=w<=760;return {w,h,r:q?0:Math.max(0,w-s.left+8),b:q?Math.max(0,h-s.top+8):58,t:q?110:50}}
const aMin=()=>{const v=aView();return clamp(Math.min((v.w-v.r)/2720,(v.h-v.b-v.t)/1900),.26,.8)};
function aGo(x,y,k,now){const v=aView();k=clamp(k||acam.k,aMin(),2.2);acT={x:clamp(x,-1380,1380)+v.r/2/k,y:clamp(y,-940,940)+(v.b-v.t)/2/k,k};if(now){acam=acT;acT=null}aDraw()}
/* Beim Öffnen: zum gewählten Ort, sonst alles Erforschte im Bild */
function aStart(){const n=asel&&(ATLAS.N[asel]||ATLAS.N[C.kam.at[+asel[1]]]);if(n)return aGo(n.mx,n.my,1.05,1);
  const L=Object.values(ATLAS.N).filter(n=>aSeen(n.id)),x=L.map(n=>n.mx),y=L.map(n=>n.my),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y),v=aView();aGo((x0+x1)/2,(y0+y1)/2,clamp(Math.min((v.w-v.r)/(x1-x0+260),(v.h-v.b-v.t)/(y1-y0+260)),.62,1.25),1)}
const aAll=()=>aGo(0,0,aMin());
function aZoom(f,px,py){const v=aView(),b=acT||acam,k=clamp(b.k*f,aMin(),2.2);if(px===undefined){px=(v.w-v.r)/2;py=(v.h-v.b+v.t)/2}const wx=acam.x+(px-v.w/2)/acam.k,wy=acam.y+(py-v.h/2)/acam.k;acam={x:wx-(px-v.w/2)/k,y:wy-(py-v.h/2)/k,k};acT=null;aClamp();aDraw()}
function aClamp(){acam.x=clamp(acam.x,-1500,1800);acam.y=clamp(acam.y,-1050,1200)}
/* Gelände und Nebel auf die Leinwand, Orte und Wege liegen als SVG darüber */
function aDraw(){const cv=$('acv'),w=$('amap').clientWidth,h=$('amap').clientHeight;if(!w||!aFog)return;const q=Math.min(devicePixelRatio||1,gfxHi()?1.5:1),W=Math.round(w*q),H=Math.round(h*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const g=cv.getContext('2d'),B=AtlasBild,{x,y,k}=acam;$('acam').setAttribute('transform',`translate(${w/2-x*k} ${h/2-y*k}) scale(${k})`);$('asvg').style.setProperty('--as',Math.max(1,.62/k).toFixed(3));$('amap').classList.toggle('fern',k<.72);
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#2b2440';g.fillRect(0,0,W,H);g.setTransform(q*k,0,0,q*k,q*(w/2-x*k),q*(h/2-y*k));g.imageSmoothingEnabled=false;
  g.drawImage(B.terrain(ATLAS.N,ATLAS.E,AREAS,MSPR,MDEC).cv,B.BX,B.BY,B.BW,B.BH);
  const d=aDraw.d||(aDraw.d=Object.assign(document.createElement('canvas'),{width:B.FW,height:B.FH})),c=d.getContext('2d'),t=gfxHi()?performance.now()/1000:0,sx=40+38*Math.sin(t/23),sy=10+9*Math.sin(t/31);
  c.globalCompositeOperation='copy';c.drawImage(B.wolken(),-sx,-sy);c.globalCompositeOperation='destination-in';c.drawImage(aMask,0,0);g.drawImage(d,B.FX,B.FY,B.FW*B.FC,B.FH*B.FC)}
/* Nebel neu berechnen, wenn Orte dazugekommen sind. Der alte blendet langsam in den neuen über */
function aNebel(){const key=C.id+Object.keys(C.atlas.done).join();if(aKey===key)return;const same=aKey.startsWith(C.id)&&C.id;aFogOld=same?aFog:null;aKey=key;aFog=AtlasBild.nebel(ATLAS.N,aDone,aOpen);aMask=aMask||AtlasBild.maske();aFogT=aFogOld&&gfxHi()?0:1;aMask.setz(aFog,aFogOld,aFogT)}
function aLoop(t){if(state!=='atlas'||$('atlas').hidden)return;aLoop.id=requestAnimationFrame(aLoop);const dt=Math.min(.1,(t-aLast)/1000);let q=0;
  if(acT){const f=1-Math.exp(-dt*9);acam={x:acam.x+(acT.x-acam.x)*f,y:acam.y+(acT.y-acam.y)*f,k:acam.k+(acT.k-acam.k)*f};if(Math.hypot(acam.x-acT.x,acam.y-acT.y)*acam.k<.6&&Math.abs(acam.k-acT.k)<.003){acam=acT;acT=null}q=1}
  if(aFogT<1){aFogT=Math.min(1,aFogT+dt/1.8);aMask.setz(aFog,aFogOld,aFogT);q=1}
  /* Ohne Bewegung reichen zehn Bilder je Sekunde für die ziehenden Wolken */
  if(q||gfxHi()&&t-aLoop.w>100){aLoop.w=t;aDraw()}aLast=t}
aLoop.w=0;
function closeAtlas(){if(aquiz)aquiz=null;$('atlas').hidden=true;save();openChar(C.id)}
$('aclose').onclick=closeAtlas;$('atlasBtn').onclick=openAtlas;
function renderAtlas(){const {N,E}=ATLAS,Z=AREAS.length;
  aNebel();const B=AtlasBild,T_=B.terrain(N,E,AREAS,MSPR,MDEC);
  const ort=(id,x,y,n,o)=>{const s=B.symbol(o.i,n.z<0?null:AREAS[n.z],MSPR,o.zu),f=o.f||3.4,w=s.w*f,h=s.h*f,b=o.b||24,nm=o.n;
    return `<g class="an ${o.c}${asel===id?' sel':''}" transform="translate(${x|0} ${y|0})" data-n="${id}" ${o.t?'tabindex="0"':''} role="button" aria-label="${esc(o.a||nm)}"><g>${o.beam?`<path class="beam" d="M-11 0L-20 -330H20L11 0Z"/>`:''}<ellipse class="ar" rx="${b+6}" ry="${(b+6)*.62}" cy="2"/><ellipse class="ab" rx="${b}" ry="${b*.62}" cy="2" fill="${o.zu?'#3a2038':n.z<0?'#6b5f50':AREAS[n.z].g[1]}" stroke="${o.k}"/><image href="${s.u}" x="${-w/2}" y="${-h+b*.36}" width="${w}" height="${h}"/>${o.ok?`<g class="ah" transform="translate(${b*.86} ${b*.34})"><circle r="8.5"/><path d="M-4 0l3 3 5-6"/></g>`:''}<text y="${b*.62+19}">${esc(nm)}</text></g></g>`};
  const L=E.filter(([a,b])=>aSeen(a)&&aSeen(b)).map(([a,b])=>{const d=B.weg(N[a],N[b]),on=aDone(a)&&aDone(b);return `<path class="aw0" d="${d}"/><path class="aw${on?' on':aDone(a)||aDone(b)?' of':''}" d="${d}"/>`}).join('');
  const KD=KAMMER.map((k,i)=>{if(!C.kam.s[i])return '';const n=N[C.kam.at[i]];if(!n)return '';const s=n.mx>0?-1:1,x=n.mx+58*s,y=n.my+44;return `<path class="aw on" d="M${n.mx|0} ${n.my|0}L${x|0} ${y|0}"/>`+ort('k'+i,x,y,{z:-1},{i:'kammer',f:3,b:19,k:k.col,n:k.n,c:'kd open'+(C.kam.s[i]===4?' done':''),ok:C.kam.s[i]===4,t:1})}).join('');
  const O_=Object.values(N).filter(n=>aSeen(n.id)||n.ev==='zitadelle').sort((a,b)=>a.my-b.my).map(n=>{const zi=n.ev==='zitadelle',d=aDone(n.id),o=aOpen(n.id),zu=!d&&!o;
    return ort(n.id,n.mx,n.my,n,{i:n.z<0?'home':n.ev||NICO[n.z],f:zi?4.6:n.z<0?4.2:n.ev?3.8:NICO[n.z]==='berg'||NICO[n.z]==='burg'?4.4:5.6,b:zi?38:n.z<0?34:29,k:acol(n),n:zi?AREAS[n.z].n+': Zitadelle':n.ev?ATEV[n.ev].n:n.z<0?'Archiv':AREAS[n.z].n+' '+n.r,a:n.name+(d?', gemeistert':o?', erreichbar':', noch nicht erreichbar'),c:(zi?'zi ':'')+(d?'done':o?'open':'zu'),ok:d&&n.z>=0,zu,beam:zi&&!d,t:1})}).join('');
  const Q_=AREAS.map((a,z)=>`<g class="al" transform="translate(${T_.lab[z].x} ${T_.lab[z].y})"><g><text style="fill:${hexc(a.cry)}">${esc(a.n)}</text><text class="as" y="19">Akt ${z+1} · ${esc(a.topic)}</text></g></g>`).join('');
  $('asvg').innerHTML=`<defs><linearGradient id="abeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a36" stop-opacity="0"/><stop offset="1" stop-color="#ff6a4a" stop-opacity=".75"/></linearGradient></defs><g id="acam">${L}${KD}${O_}${Q_}</g>`;if(!$('aleg').innerHTML)$('aleg').innerHTML=['schreine','code','pionier','zitadelle'].map(k=>`<span title="${esc(ATEV[k].d)}"><img src="${B.symbol(k,AREAS[0],MSPR).u}" alt="">${ATEV[k].n}</span>`).join('');aDraw();
  const nd=Object.keys(C.atlas.done).length,tot=Object.keys(N).length-1;$('ainfo').textContent=nd+' von '+tot+' Orten gemeistert · Zitadellen: '+Object.keys(C.atlas.done).filter(id=>N[id]&&N[id].ev==='zitadelle').length+' / '+Z;
  if(asel&&asel[0]==='k'){$('aside').innerHTML=kamPanel(+asel[1])+'<p id="amsg"></p>'+kamHtml();return}
  const n=asel&&N[asel];if(!n){$('aside').innerHTML='<p>Wähle einen Ort, der hell umrandet ist. Schaffst du ihn, lichtet sich der Nebel und neue Wege tauchen auf. Je weiter draußen, desto stärker die Gegner und desto besser die Beute.</p><p>Neun Zitadellen leuchten rot durch den Nebel. Klick sie an, um zu sehen, wer dort wartet.</p><p class="ahint">Karte ziehen: Maus oder Finger. Zoomen: Mausrad oder + und −.</p>'+kamHtml();return}
  const ev=ATEV[n.ev],mods=n.mods.concat(n.extra||[]),rb=n.ev==='zitadelle'&&!grund()&&RAID[n.z];
  let h=`<h3 style="color:${ev?ev.col:'#'+AREAS[n.z].cry.toString(16).padStart(6,'0')}">${esc(n.name)}</h3><p>${aktThema(n.z,80)?esc(aktThema(n.z,80))+' · ':''}Stufe ${n.r} von 6</p>`+(rb?`<p><b>Atlas-Boss: ${esc(rb.n)}</b><br>${esc(rb.d)}</p><p>Du startest direkt in seiner Arena. Große Beute.</p>`:ev?`<p><b>${esc(ev.n)}:</b> ${esc(ev.d)}</p>`:'')+
    `<p><b>Modifikatoren</b>${mods.length?'':': keine'}</p><ul>${mods.map(m=>`<li>${esc(AMOD[m].n)}: ${esc(AMOD[m].d)} <span style="color:var(--gold)">(+${Math.round(AMOD[m].l*100)} % Beute)</span></li>`).join('')}</ul>`;
  if(aDone(n.id))h+='<p style="color:#7dff7a">Gemeistert. Du kannst den Ort erneut spielen.</p>';
  if(aquiz)h+=`<div class="quiz"><p>${qH(aquiz.q.q)}</p>${aquiz.ans.map((a,i)=>`<button class="tg" data-aans="${i}"><kbd>${i+1}</kbd> ${esc(a)}</button>`).join('')}</div>`;
  else if(aOpen(n.id)||aDone(n.id)){const ex=(n.extra||[]).length;
    h+=`<div class="row" style="justify-content:flex-start"><button class="mini" data-aact="go">Betreten</button><button class="mini ghost" data-aact="mod" ${ex>=Math.min(3,modOk(n).length-n.mods.length)?'disabled':''}>Modifikator per Frage (${ex}/${Math.min(3,modOk(n).length-n.mods.length)})</button></div><p style="font-size:13px;opacity:.75">Jeder zusätzliche Modifikator kostet eine richtige Antwort und macht den Ort schwerer und lohnender.</p>`}
  else h+='<p style="opacity:.75">Noch nicht erreichbar: Meistere zuerst einen Ort, von dem ein Weg hierher führt.</p>';
  if(!aquiz&&aDone(n.id)&&KAMMER.some((k,i)=>C.kam.n[i]&&!C.kam.s[i]))h+='<div class="row" style="justify-content:flex-start"><button class="mini ghost" data-aact="such">🔍 Hier nach einer Kammer suchen</button></div>';
  $('aside').innerHTML=h+'<p id="amsg"></p>'+kamHtml()}
function aPick(id){if(aquiz||id[0]!=='k'&&!aSeen(id)&&ATLAS.N[id].ev!=='zitadelle')return;asel=id==='home'?null:id;sfx('pick');renderAtlas();
  /* Liegt der Ort unter dem Textfeld oder am Rand, rückt die Karte nach */
  const n=ATLAS.N[id]||ATLAS.N[C.kam.at[+id[1]]],v=aView(),b=acT||acam,x=(n.mx-b.x)*b.k+v.w/2,y=(n.my-b.y)*b.k+v.h/2;if(x<50||y<v.t+40||x>v.w-v.r-50||y>v.h-v.b-60)aGo(n.mx,n.my)}
{const m=$('amap'),P_=new Map();let mv=0,pd=0;
  m.addEventListener('pointerdown',e=>{if(e.button)return;if(!P_.size)mv=0;P_.set(e.pointerId,[e.clientX,e.clientY]);pd=0});
  addEventListener('pointermove',e=>{const o=P_.get(e.pointerId);if(!o)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){P_.delete(e.pointerId);return m.classList.remove('zieh')}const dx=e.clientX-o[0],dy=e.clientY-o[1];
    if(P_.size===1){mv+=Math.abs(dx)+Math.abs(dy);if(mv>6){m.classList.add('zieh');acT=null;acam={...acam,x:acam.x-(mv-Math.abs(dx)-Math.abs(dy)>6?dx:0)/acam.k,y:acam.y-(mv-Math.abs(dx)-Math.abs(dy)>6?dy:0)/acam.k};aClamp();aDraw()}P_.set(e.pointerId,[e.clientX,e.clientY])}
    else{P_.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...P_.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=m.getBoundingClientRect();if(pd)aZoom(d/pd,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);pd=d;mv=99}});
  for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{P_.delete(e.pointerId);pd=0;if(!P_.size)m.classList.remove('zieh')});
  m.addEventListener('wheel',e=>{e.preventDefault();const r=m.getBoundingClientRect();aZoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0016),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  $('asvg').addEventListener('click',e=>{const c=e.target.closest('[data-n]');if(c&&mv<=6)aPick(c.dataset.n);mv=0});
  $('asvg').addEventListener('focusin',e=>{const c=e.target.closest('[data-n]');if(c&&c.matches(':focus-visible')){const n=ATLAS.N[c.dataset.n];if(n)aGo(n.mx,n.my)}});
  $('asvg').addEventListener('keydown',e=>{const c=e.target.closest('[data-n]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const id=c.dataset.n;aPick(id);const q=$('asvg').querySelector(`[data-n="${id}"]`);if(q)q.focus()}});
  addEventListener('keydown',e=>{if(state!=='atlas'||$('atlas').hidden||e.ctrlKey||e.metaKey)return;const D={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(D){e.preventDefault();const b=acT||acam;acT={x:clamp(b.x+D[0]*150/b.k,-1500,1800),y:clamp(b.y+D[1]*150/b.k,-1050,1200),k:b.k}}else if(e.key==='+')aZoom(1.25);else if(e.key==='-')aZoom(.8)});
  /* Der Browser darf die Ebene beim Fokussieren nicht selbst verschieben */for(const e of [m,$('atlas')])e.addEventListener('scroll',()=>{e.scrollTop=e.scrollLeft=0});
  addEventListener('resize',()=>{if(state==='atlas')aDraw()});
  $('azp').onclick=()=>aZoom(1.3);$('azm').onclick=()=>aZoom(1/1.3);$('aza').onclick=aAll}
$('aside').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const n=ATLAS.N[asel],D=b.dataset;
  if(D.kn!==undefined){kopen=kopen===+D.kn?-1:+D.kn;sfx('pick');return renderAtlas()}if(D.kg!==undefined){if(aquiz)return;asel='k'+D.kg;sfx('pick');return renderAtlas()}
  if(D.kgo!==undefined){const k=kamNode(+D.kgo);$('atlas').hidden=true;return startArea(k.z,false,k)}if(D.kex!==undefined){if(C.kam.s[+D.kex]===3)masterStart(+D.kex,true);return}
  if(D.aact==='such')return kamSearch(n);
  if(b.dataset.aact==='go'){$('atlas').hidden=true;startArea(n.z,false,n)}
  else if(b.dataset.aact==='mod'){const q=drawQ(Math.min(3,1+(n.extra||[]).length),n.z);aquiz={q,ans:shuffle([q.r,...q.f])};renderAtlas()}
  else if(b.dataset.aans!==undefined){const ok=aquiz.ans[+b.dataset.aans]===aquiz.q.r,q=aquiz.q;learn(q,ok);aquiz=null;let msg;
    if(ok){const free=modOk(n).filter(m=>!n.mods.concat(n.extra||[]).includes(m));if(free.length){n.extra=(n.extra||[]).concat(pick(free));C.atlas.extra=C.atlas.extra||{};C.atlas.extra[n.id]=n.extra}sfx('lvl');msg='Richtig! Neuer Modifikator: '+AMOD[n.extra[n.extra.length-1]].n+'.'}
    else{sfx('wrong');msg='Leider falsch. Richtig wäre: „'+q.r+'“.'+(q.m?' Merke: '+q.m:'')}
    save();renderAtlas();$('amsg').textContent=msg}});

/* ================= Python-Labor: Beutefilter und Begleiter ================= */
const PYDOC={filter:'Schreibe behalten(g). Für jeden Gegenstand, der fällt, entscheidet deine Funktion: True bleibt liegen, False frisst dein Begleiter (ohne Begleiter: Gold). Auch wenn du dir bei Schreinen und Wächtern etwas aussuchst, hilft dein Filter: Karten, die er ablehnt, werden einmal ausgetauscht.',
buddy:'Schreibe ziel(gegner). gegner ist eine Liste der Gegner in Reichweite, nach Abstand sortiert. Deine Funktion gibt einen davon zurück, und der Golem schießt auf ihn.'};
const PYSLOT={weapon:'waffe',off:'nebenhand',helm:'helm',amulet:'amulett',chest:'brust',gloves:'handschuhe',legs:'hose',boots:'stiefel',ring:'ring'},PYRAR=['normal','magisch','selten','legendär'],PYAFF={arm:'ruestung',life:'leben',dmg:'schaden',spd:'tempo',regen:'regeneration',crit:'krit',as:'angriffstempo',cdr:'abklingzeit',critd:'kritschaden',aoe:'wirkungsbereich',lpk:'leben_pro_sieg',ddot:'dauer',dur:'wirkdauer',dfire:'feuer',dcold:'kaelte',dchain:'blitz',dmelee:'nahkampf',dproj:'geschoss',darea:'flaeche'};
const PYTYP={zombie:'schlurfer',skel:'klapper'};
const pyS=t=>JSON.stringify(String(t)),pyB=b=>b?'True':'False';
function pyItem(it){const st=istats(it),w='{'+Object.entries(st).map(([k,v])=>pyS(PYAFF[k])+': '+v).join(', ')+'}';
  return `Gegenstand(${pyS(it.name)}, ${pyS(PYSLOT[it.slot])}, ${pyS(PYRAR[it.rar])}, ${w}, ${pyB(score(it)>score(curOf(it)))})`}
function pyCls(tr){const fl=tr==='filter',args=fl?['name','platz','seltenheit','werte','besser']:['nr','abstand','leben','max_leben','elite','boss','typ'],on=new Set(['nr']);
  for(const s of SCR)if(s.tr===tr&&hasS(s.id))s.a.forEach(a=>on.add(a));
  const sp=args.filter(a=>!on.has(a)).map(a=>{const s=SCR.find(s=>s.a.includes(a));return pyS(a)+': '+pyS((fl?'g.':'')+a+' ist noch nicht freigeschaltet. Dafür brauchst du die Schriftrolle „'+s.n+'“.')});
  return 'class NochGesperrt(Exception):\n    pass\n\n_SPERRE = {'+sp.join(', ')+'}\n\nclass '+(fl?'Gegenstand':'Gegner')+':\n    def __init__(self, '+args.join(', ')+'):\n'+
    args.map(a=>'        '+(on.has(a)?'self.'+a+' = '+a:'pass')).join('\n')+'\n\n    def __getattr__(self, a):\n        if a in _SPERRE:\n            raise NochGesperrt(_SPERRE[a])\n        raise AttributeError(a)\n\n'}
const defCode=tr=>{const own=SCR.filter(s=>s.tr===tr&&hasS(s.id));return own.length?own[own.length-1].ex:''};
/* führt Python aus und liefert die Zeilen mit Kennung tok */
async function pyRun(src,ms=2000,off=0){const N=await loadNatter();let out='',err='';
  const r=N.createRunner({onOutput:t=>{out+=t},onError:(e,{source})=>{try{const d=N.describeError(e,{lang:'de',source});err=d.title+(d.line&&!/Zeile/.test(d.title)?' (Zeile '+d.line+')':'')+': '+d.text}catch(x){err=String(e&&e.message||e)}},onInput:()=>{err='input() geht hier nicht.';r.stop()}});
  const to=setTimeout(()=>{err=err||'Abgebrochen nach '+ms/1000+' s. Läuft eine Schleife endlos?';r.stop()},ms);
  try{await r.run(src,{seed:3})}catch(e){err=err||e.message}clearTimeout(to);
  if(err){err=err.replace(/Zeile (\d+)/g,(m,n)=>n-off>0?'Zeile '+(n-off):'deinem Code').replace(/NochGesperrt/g,'Noch gesperrt').replace('Noch gesperrt in deinem Code','Noch gesperrt')}return {out,err}}
const filterOn=()=>!!(C&&C.py.filterOn&&hasS('f1')&&NAT);
let fq=[],fBusy=false;
function queueFilter(o){o.pending=1;o.m.children.forEach(c=>{if(c.scale.y>3)c.visible=false});fq.push(o);if(!fBusy)setTimeout(flushFilter,250)}
async function flushFilter(){if(fBusy||!fq.length)return;fBusy=true;const batch=fq.splice(0,20),tok='§F'+Math.random().toString(36).slice(2,7);
  const src=pyCls('filter')+(C.py.filter||defCode('filter'))+'\n\n__L = ['+batch.map(o=>pyItem(o.v)).join(', ')+']\nfor __i in range(len(__L)):\n    print("'+tok+'", __i, behalten(__L[__i]) == True, sep="|")\n';
  const {out,err}=await pyRun(src,2000,pyCls('filter').split('\n').length-1);fBusy=false;
  if(err){C.py.filterOn=false;save();toast('Beutefilter ausgeschaltet: '+err,'#ff8a7a');batch.forEach(o=>{if(o.cb)return;o.pending=0;o.m.children.forEach(c=>c.visible=true)});return}
  const res={};for(const l of out.split('\n'))if(l.startsWith(tok+'|')){const [,i,v]=l.split('|');res[i]=v==='True'}
  let n=0,g=0,fo=0;const hg=petHungry();batch.forEach((o,i)=>{if(o.cb)return o.cb(res[i]);o.pending=0;if(o.got||!drops.includes(o))return;if(res[i]===false){o.got=1;n++;if(hg)fo+=foodOf(o.v);else{const gg=3+o.v.rar*6+A*3;g+=gg;C.gold+=gg;run.gold+=gg}burst(o.m.position.clone(),0x8a8278,6,2)}else o.m.children.forEach(c=>c.visible=true)});
  if(n)toast(hg?'Beutefilter: '+n+' verfüttert. '+petFeed(fo):'Beutefilter: '+n+' verschrottet (+'+g+' Gold)','#c9b89a');if(fq.length)setTimeout(flushFilter,250)}
/* ---------- Begleiter ----------
   Einer kommt mit. Der Golem gehört zum Python-Labor (Schriftrolle b1) und greift das Ziel aus ziel(gegner) an. Die vier Tiere schließen sich in Akt 1 bis 4 nach dem Wächter
   von Gebiet 4 an, man sucht sich jeweils eins aus. Alle fressen aussortierte Beute und wachsen: ab Stufe 4 und 8 kommt je eine Fähigkeit dazu, und sie werden größer.
   C.pet={id:aktiver, own:{id:{l:Stufe,f:Futter}}, auto:abgelegte Teile gleich verfüttern} */
let buddy=null,mins=[];const golK=()=>C.cls==='golem'?1.3:1;
const PMAX=10,p1=v=>String(Math.round(v*10)/10).replace('.',','),
  PETV={eule:l=>4+.6*(l-1),kroete:l=>6+.8*(l-1),fuchs:l=>10+3*(l-1),motte:l=>6+.8*(l-1),golem:l=>8*(l-1)},
  PETS={
    golem:{n:'Golem',col:0x7dff7a,k:'Kämpft',get:'Kommt mit der Schriftrolle „Der Begleiter-Golem“ (Code-Schrein, Bosse oder Händler).',ab:[l=>'Schießt auf das Ziel, das dein Python-Code auswählt'+(l>1?', mit '+PETV.golem(l)+' % mehr Schaden':''),()=>'Seine Schüsse treffen auch Gegner direkt daneben',()=>'Stampft alle 8 Sekunden auf: Schaden und Verlangsamung um ihn herum']},
    eule:{n:'Eule',col:0xffd23b,k:'Aura: mehr Krit',ab:[l=>'+'+p1(PETV.eule(l))+' % Krit-Chance',()=>'+20 % Krit-Schaden',()=>'Sturzflug: greift alle 6 Sekunden einen Gegner an']},
    kroete:{n:'Schildkröte',col:0x6fe08a,k:'Aura: mehr Schutz',ab:[l=>p1(PETV.kroete(l))+' % weniger Schaden',()=>'Heilt dich um 0,5 % deines Lebens pro Sekunde',()=>'Panzer: fängt alle 20 Sekunden einen Treffer ganz ab']},
    fuchs:{n:'Fuchs',col:0xff9a4a,k:'Sammelt und findet',ab:[l=>'Holt Gold, Erfahrung und Kugeln. +'+PETV.fuchs(l)+' % Gold vom Boden',()=>'Gegner lassen doppelt so oft Kugeln fallen',()=>'Gräbt in jedem Gebiet eine Kugel aus']},
    motte:{n:'Motte',col:0xc9a8ff,k:'Aura: schwächt Gegner',ab:[l=>'Gegner bis 7 m um dich nehmen '+p1(PETV.motte(l))+' % mehr Schaden',()=>'Gegner in der Aura sind 20 % langsamer',()=>'Flimmern: hält alle 10 Sekunden drei nahe Gegner kurz an']}},
  PANI=['eule','kroete','fuchs','motte'];
const petHas=id=>id==='golem'?hasS('b1'):!!C.pet.own[id],petRec=id=>C.pet.own[id]||(C.pet.own[id]={l:1,f:0}),petSt=l=>l>=8?3:l>=4?2:1,petCost=l=>15+10*(l-1),
  petCur=()=>C&&C.pet&&C.pet.id&&petHas(C.pet.id)?C.pet.id:null;
/* Stufe des Begleiters, wenn er gerade dabei ist, sonst 0 */
const petOn=id=>buddy&&buddy.id===id?petRec(id).l:0;
const critP=()=>{const l=petOn('eule');return P.crit+P.G.crit/100+(l?PETV.eule(l)/100:0)+(P.Q.rad===3?1:0)+(P.Q.gs||0)},critX=()=>petOn('eule')>=4?.2:0,petDef=()=>{const l=petOn('kroete');return l?1-PETV.kroete(l)/100:1},
  mothNear=e=>petOn('motte')>0&&Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<7;
function petBlock(){if(petOn('kroete')<8||buddy.cd>0)return false;buddy.cd=20;P.inv=.5;sfx('pick');ring(P.x,P.z,2.2,0x6fe08a,.5,true);spark(new V3(P.x,P.gy+1.2,P.z),0x6fe08a,24,4,{life:.4,size:.14});toast('Die Schildkröte fängt den Treffer ab','#8dffb0');return true}
function petSet(id){C.pet.id=id;C.py.buddyOn=id==='golem';save()}
function petSpawn(){if(buddy){rmMate(buddy);buddy=null}const id=petCur();if(!id)return;const g=petModel(id,petSt(petRec(id).l)),a=g.userData;g.position.set(P.x+1.5,P.gy,P.z+1.5);scene.add(g);
  buddy=Object.assign(ownMats({g,t:1,dt:0,tgt:null,busy:false,err:0}),{id,a,an:0,cd:id==='kroete'?0:4,dug:0});if(id==='golem')loadNatter().catch(()=>{})}
/* ---- Fressen und Wachsen ---- */
const foodOf=it=>it.uid?20:[2,4,8][it.rar]||2,petHungry=()=>{const id=petCur();return id&&petRec(id).l<PMAX?id:null};
function petFeed(n){const id=petHungry();if(!id)return '';const r=petRec(id),l0=r.l;r.f+=n;while(r.l<PMAX&&r.f>=petCost(r.l)){r.f-=petCost(r.l);r.l++}if(r.l>=PMAX)r.f=0;
  if(buddy&&buddy.id===id){const p=buddy.g.position.clone();p.y+=1;spark(p,PETS[id].col,14,2.5,{life:.5})}
  if(r.l>l0){sfx('lvl');const s=petSt(r.l)>petSt(l0),nw=s?PETS[id].ab[petSt(r.l)-1](r.l):PETS[id].ab[0](r.l),t=PETS[id].n+' ist jetzt Stufe '+r.l;if(run&&P&&zone&&state!=='char'){if(s&&buddy)petSpawn();s?banner(t,'Neu: '+nw):toast(t+': '+nw,'#ffe08a')}return t+(s?'. Neu: ':'. ')+nw+'.'}
  return PETS[id].n+' satt: +'+n+' Futter ('+r.f+' / '+petCost(r.l)+')'}
/* ---- Neue Tiere: spätestens nach Gebiet 4 in Akt 1 bis 4, für ältere Spielstände beim nächsten Wächter ---- */
const petDue=()=>keepP()&&PANI.filter(petHas).length<Math.min(4,A+(Z>=3?1:0));
function petOffer(){if(state!=='play'||enc||lootQ){later.push({t:.4,f:petOffer});return}if(!petDue())return;const L=PANI.filter(id=>!petHas(id)),first=L.length===4,best=Math.max(1,...Object.values(C.pet.own).map(r=>r.l-2));
  openPick(first?'Ein Begleiter für dich!':'Noch ein Begleiter schließt sich an',(first?'Hinter dem Wächter warten Tiere, die dir helfen wollen. Eins kommt sofort mit.'+(klein()||innerHeight<560?'':'\n\nEs frisst aussortierte Beute und wächst davon. Füttern und wechseln kannst du im Inventar ('+kn('inv')+') unter „Begleiter“.'):'Such dir eins aus. Es kommt gleich mit, wechseln kannst du jederzeit im Inventar ('+kn('inv')+').'),
    L.map(id=>({n:PETS[id].n,r:2,h:`<img class="pimg" alt="" src="${petPic(id,1)}">`+(klein()?`<p>${{eule:'Du triffst öfter besonders stark.',kroete:'Sie schützt dich.',fuchs:'Er holt Gold für dich.',motte:'Sie macht Gegner schwächer.'}[id]}</p>`:`<p><b>${esc(PETS[id].k)}</b></p><p>${esc(PETS[id].ab[0](best))}</p>`),f:()=>{C.pet.own[id]={l:best,f:0};petSet(id);petSpawn();sfx('lvl');closePick();toast(PETS[id].n+' begleitet dich','#ffe08a')}})));$('cards').className='cards pets'+(L.length===1?' one':'')}
/* ---- Aussehen: Klötzchen wie alles andere, Blick nach +z. Mit Stufe 4 kommt Schmuck dazu, mit Stufe 8 Leuchten. ---- */
function petModel(id,st){const o=new T.Group(),g=new T.Group(),a={w:[],l:[],h:null};o.add(g);o.userData=a;const c=PETS[id].col,B=(w,h,d,col,x,y,z,e,par=g)=>box(w,h,d,col,x,y,z,par,e),
    part=(x,y,z,L)=>{const q=new T.Group();q.position.set(x,y,z);g.add(q);for(const b of L)B(b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7],q);return q};
  if(id==='golem'){B(.7,.8,.5,0x6a7a8a,0,.9,0);B(.5,.45,.45,0x8a9aaa,0,1.55,0);B(.32,.1,.05,c,0,1.6,.24,1);for(const s of [-1,1]){a.w.push(part(.48*s,1.1,0,[[.2,.6,.2,0x5a6a7a,0,-.25,0]]));a.l.push(part(.2*s,.5,0,[[.24,.5,.26,0x4a5a6a,0,-.25,0]]))}
    if(st>1){B(.34,.2,.62,0x8a9aaa,-.42,1.3,0);B(.34,.2,.62,0x8a9aaa,.42,1.3,0);B(.24,.24,.06,c,0,1,.26,1)}if(st>2){B(.1,.4,.1,c,-.18,1.95,0,1);B(.1,.4,.1,c,.18,1.95,0,1)}}
  if(id==='eule'){a.fly=1.75;const f=0x8a6a48,f2=0xc9a878;B(.56,.66,.48,f,0,0,0);B(.4,.44,.08,f2,0,-.05,.24);B(.6,.44,.5,f,0,.5,.03);B(.52,.3,.06,f2,0,.5,.28);for(const s of [-1,1]){B(.18,.18,.05,0xfff3c0,.13*s,.54,.32,1);B(.08,.08,.05,0x1a1010,.13*s,.54,.35);B(.12,.2,.1,f,.22*s,.8,.05);B(.1,.08,.16,0xe0a030,.13*s,-.38,.08);a.w.push(part(.28*s,.2,0,[[.62,.1,.4,0x6a4e34,.32*s,0,0],[.3,.08,.3,0x4e3826,.7*s,0,-.02]]))}B(.1,.12,.1,0xe0a030,0,.42,.34);B(.34,.08,.3,0x6a4e34,0,-.25,-.32);
    if(st>1)B(.6,.08,.54,c,0,.26,.01);if(st>2){B(.2,.2,.06,c,0,.1,.3,1);B(.44,.1,.1,c,0,.78,.2,1)}}
  if(id==='kroete'){B(1.05,.34,1.15,0x3f7a4a,0,.5,0);B(.8,.26,.88,0x4f9a5c,0,.78,0);B(.46,.16,.5,0x63b56e,0,.98,0);B(1.1,.12,1.2,0xc9b478,0,.3,0);a.h=part(0,.5,.62,[[.4,.38,.42,0x9ac47a,0,.08,.16],[.09,.1,.05,0x14140f,-.12,.14,.38],[.09,.1,.05,0x14140f,.12,.14,.38]]);for(const [x,z] of [[-.42,.4],[.42,-.4],[.42,.4],[-.42,-.4]])a.l.push(part(x,.28,z,[[.26,.3,.28,0x8ab56c,0,-.12,0]]));B(.14,.12,.24,0x8ab56c,0,.36,-.68);
    if(st>1)for(const [x,z] of [[-.28,-.3],[.28,-.3],[-.28,.3],[.28,.3]])B(.2,.14,.2,0xf2c14e,x,.94,z);if(st>2){B(.24,.12,.24,c,0,1.1,0,1);B(1.08,.06,1.18,c,0,.4,0,1)}}
  if(id==='fuchs'){const f=0xe0702a,w=0xf6ead8;B(.46,.44,.92,f,0,.62,0);B(.34,.14,.8,w,0,.43,.02);a.h=part(0,.86,.52,[[.48,.42,.4,f,0,.06,.1],[.24,.18,.24,w,0,-.04,.38],[.09,.08,.05,0x1a1010,0,.02,.5],[.08,.1,.04,0x1a1010,-.13,.14,.31],[.08,.1,.04,0x1a1010,.13,.14,.31],[.14,.22,.1,f,-.17,.36,.04],[.14,.22,.1,f,.17,.36,.04],[.07,.12,.05,0x3a1f14,-.17,.36,.1],[.07,.12,.05,0x3a1f14,.17,.36,.1]]);for(const [x,z] of [[-.15,.34],[.15,-.34],[.15,.34],[-.15,-.34]])a.l.push(part(x,.42,z,[[.13,.42,.14,0x3a1f14,0,-.2,0]]));a.t=part(0,.72,-.46,[[.24,.24,.5,f,0,.06,-.2],[.2,.2,.22,w,0,.1,-.52]]);
    if(st>1){B(.52,.12,.16,0x2f7ad0,0,.74,.36);B(.12,.14,.08,0xf2c14e,0,.62,.5)}if(st>2){B(.2,.16,.12,c,0,.12,-.68,1,a.t);B(.48,.06,.5,c,0,.86,-.1,1)}}
  if(id==='motte'){a.fly=1.6;const f=0xb8a8d0;B(.26,.28,.7,0x7a6a98,0,0,0);B(.32,.32,.24,0xe8def5,0,.05,.32);B(.1,.12,.05,0x1a1010,-.09,.08,.45);B(.1,.12,.05,0x1a1010,.09,.08,.45);for(const s of [-1,1]){B(.05,.3,.05,0x5a4a78,.09*s,.33,.4);B(.12,.07,.07,0xe8def5,.12*s,.48,.43);a.w.push(part(.12*s,.1,0,[[.66,.06,.52,f,.36*s,0,.14],[.48,.06,.36,0x9486b4,.28*s,0,-.26],[.18,.07,.18,c,.42*s,.01,.16,1]]))}
    if(st>1){B(.3,.1,.1,0xf2c14e,0,.0,.1);B(.3,.1,.1,0xf2c14e,0,0,-.18)}if(st>2){B(.2,.2,.3,c,0,0,-.45,1);for(const [i,s] of [[0,-1],[1,1]])B(.6,.08,.08,c,.36*s,.02,-.42,1,a.w[i])}}
  if(st>2){const l=glow(c,2.6,.35);l.position.y=a.fly?0:.7;g.add(l)}const k=[0,.85,1.05,1.3][st];o.scale.setScalar(k);a.k=k;a.g=g;return o}
/* Bild für Karten und Inventar: einmal in eine eigene kleine Szene gezeichnet und gemerkt */
const PPIC={};
/* Szene einmal in ein durchsichtiges Bild zeichnen */
function foto(sc,cm,n){const a0=renderer.getClearAlpha(),c0=renderer.getClearColor(new T.Color()).clone(),sh=renderer.shadowMap.enabled,rt=new T.WebGLRenderTarget(n,n);renderer.shadowMap.enabled=false;renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cm);const px=new Uint8Array(n*n*4);renderer.readRenderTargetPixels(rt,0,0,n,n,px);renderer.setRenderTarget(null);renderer.shadowMap.enabled=sh;renderer.setClearColor(c0,a0);rt.dispose();
  const cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),im=x.createImageData(n,n);for(let r=0;r<n;r++)im.data.set(px.subarray((n-1-r)*n*4,(n-r)*n*4),r*n*4);for(let i=0;i<im.data.length;i+=4)for(let j=0;j<3;j++)im.data[i+j]=Math.min(255,im.data[i+j]*1.12);x.putImageData(im,0,0);return cv.toDataURL()}
function petPic(id,st){const k=id+st;if(PPIC[k])return PPIC[k];const n=220,sc=new T.Scene(),o=petModel(id,st),cm=new T.PerspectiveCamera(30,1,.1,50),lt=new T.DirectionalLight(0xffffff,.62),fl=o.userData.fly;
  sc.add(new T.HemisphereLight(0xffffff,0x6a5a7a,.42));lt.position.set(3,5,6);sc.add(lt);o.rotation.y=-.55;o.scale.setScalar([0,.98,1.1,1.22][st]*(id==='golem'?.8:id==='fuchs'?1.15:1));sc.add(o);cm.position.set(0,fl?1:1.9,4.3);cm.lookAt(0,fl?.12:id==='golem'?.86:.58,0);
  for(const [i,w] of o.userData.w.entries())if(fl)w.rotation.z=(i?1:-1)*.35;return PPIC[k]=foto(sc,cm,n)}
/* ---- Fenster im Inventar ---- */
function renderPets(){const cur=petCur(),hg=petHungry();$('ipet').innerHTML='<p class="hintp">Einer begleitet dich. Er frisst aussortierte Beute: Klick rechts ein Teil an und dann auf „Füttern“, oder zieh es auf sein Bild.</p>'+Object.entries(PETS).sort((a,b)=>(cur===b[0])-(cur===a[0])||petHas(b[0])-petHas(a[0])).map(([id,D])=>{const has=petHas(id),r=has?petRec(id):{l:1,f:0},on=cur===id,st=petSt(r.l);
    return `<div class="pcard${on?' on':''}${has?'':' lock'}" data-pcard="${id}"><img class="pimg" alt="" src="${petPic(id,st)}"><div><h4>${esc(D.n)} <small>${has?'Stufe '+r.l+(r.l>=PMAX?' (ausgewachsen)':''):'🔒'}</small></h4><p class="pk">${esc(D.k)}</p>`+
      (has?(r.l<PMAX?`<div class="xpb" title="Futter bis zur nächsten Stufe"><i style="width:${r.f/petCost(r.l)*100}%"></i><span>Futter ${r.f} / ${petCost(r.l)}</span></div>`:'')+'<ul>'+D.ab.map((f,i)=>`<li class="${st>i?'':'no'}">${st>i?'':'🔒 Stufe '+[0,4,8][i]+': '}${esc(f(r.l))}</li>`).join('')+'</ul>':`<p>${esc(D.get||'Schließt sich dir nach dem Wächter von Gebiet 4 an, in Akt 1 bis 4 je ein Tier deiner Wahl.')}</p>`)+
      `</div>${has?`<div class="pb"><button class="mini${on?' ghost':''}" data-pet="${id}">${on?'Zu Hause lassen':'Mitnehmen'}</button>${id==='golem'?'<button class="mini ghost" data-petlab="1">Python-Code</button>':''}</div>`:''}</div>`}).join('')+
    `<label class="opt"><input type="checkbox" id="ipauto"${C.pet.auto?' checked':''}> Schwächere Teile, die ich bei der Beute-Wahl ablege, gleich verfüttern</label>`;
  const xs=C.bag.filter(x=>!x.mk&&!x.uid),b=$('ifeedall');b.hidden=!hg||!xs.length;if(b.hidden)feedArm=false;b.classList.toggle('arm',feedArm);b.textContent=feedArm?'Wirklich '+xs.length+(xs.length===1?' Teil':' Teile')+' für '+xs.reduce((s,x)=>s+foodOf(x),0)+' Futter verfüttern?':'Alles ohne ★ verfüttern';b.title='★ markierte und legendäre Gegenstände bleiben im Rucksack.'}
let feedArm=false;const petAny=()=>Object.keys(PETS).some(petHas);
/* ---- Im Spiel ---- */
function updBuddy(dt){const b=buddy,p=b.g.position,a=b.a,id=b.id,L=petRec(id).l,f=fwd2();b.an+=dt;b.cd-=dt;
  /* Platz links vorn, wo man ihn sieht. Fuchs und Eule verlassen ihn für Beute und Sturzflug. */
  let hx=P.x+f.z*2.8+f.x*5,hz_=P.z-f.x*2.8+f.z*5,sp=P.spd*1.5,go=null;
  if(id==='fuchs'){if(!(b.sn>0)||!b.fd||b.fd.got){b.sn=.25;b.fd=null;let bd=1e9;for(const o of drops){if(o.got||o.kind==='item'||o.pending)continue;const q=o.m.position;if(Math.hypot(q.x-P.x,q.z-P.z)>15)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b.fd=o}}}b.sn-=dt;if(b.fd)go=b.fd.m.position}
  if(id==='eule'&&b.dive){if(b.dive.dead||(b.diveT-=dt)<=0)b.dive=null;else go=b.dive.g.position}
  if(go){hx=go.x;hz_=go.z;sp=Math.max(13,P.spd*2)}
  const d=Math.hypot(hx-p.x,hz_-p.z),mv=d>.3;if(mv){const s=Math.min(d*(go?9:4),sp)*dt;p.x+=(hx-p.x)/d*s;p.z+=(hz_-p.z)/d*s}if(Math.hypot(P.x-p.x,P.z-p.z)>19){p.x=P.x+f.z*2.8;p.z=P.z-f.x*2.8}
  p.y=ht(p.x,p.z)+(a.fly?(b.dive?.9:a.fly)+Math.sin(b.an*2.4)*.13:0);fadeNear(b,dt);
  const w=mv&&d>.6;for(const [i,q] of a.w.entries())q.rotation[a.fly?'z':'x']=a.fly?(i?1:-1)*(Math.sin(b.an*(id==='motte'?16:b.dive?14:7))*.6+.1):w?Math.sin(b.an*9)*(i?.6:-.6):0;for(const [i,q] of a.l.entries())q.rotation.x=w?Math.sin(b.an*(id==='kroete'?9:13)+(i%4<2?0:Math.PI))*.6:0;
  if(a.t)a.t.rotation.y=Math.sin(b.an*5)*.35;if(a.h)a.h.rotation.x=Math.sin(b.an*1.7)*.08;
  let look=go||(w?{x:hx,z:hz_}:null);
  if(id==='golem')look=petGolem(b,dt,L)||look;
  else if(id==='eule'){if(b.dive&&d<1.2){const e=b.dive;b.dive=null;sfx('slash');spark(chest(e),0xffd23b,14,5,{life:.3});damage(e,45*DM()*LV()*(1+P.inc.all),'#ffd23b')}else if(L>=8&&b.cd<=0){const e=targets(1,15)[0];if(e){b.cd=6;b.dive=e;b.diveT=2}else b.cd=.5}}
  else if(id==='fuchs'){if(b.fd&&d<.9){grab(b.fd,1);sfx(b.fd.kind==='gold'?'gold':'pick');b.fd=null}if(L>=8&&!zone.dug&&!zone.arena&&zone.dead>=8&&!b.fd){zone.dug=1;for(let i=0;i<3;i++)debris(p.clone(),0x6a4a30,6,3);drop('orb',p.x,p.z,randOrb());toast('Der Fuchs hat eine Kugel ausgegraben!','#ffb35a')}}
  else if(id==='motte'){if(R()<.25){const q=R()*TAU;spark(new V3(P.x+Math.cos(q)*7,ht(P.x+Math.cos(q)*7,P.z+Math.sin(q)*7)+.4,P.z+Math.sin(q)*7),0xc9a8ff,1,.4,{grav:-.6,life:.7,size:.1})}
    if(L>=8&&b.cd<=0){const N=nearList(P.x,P.z,7).filter(e=>!e.dead&&!e.boss&&!e.sleep).slice(0,3);if(N.length){b.cd=10;for(const e of N){e.stopT=Math.max(e.stopT||0,1.6);beam(p.clone(),chest(e),0xc9a8ff);burst(chest(e),0xc9a8ff,8,2)}}else b.cd=.5}}
  else if(id==='kroete'&&L>=4&&P.hp>0&&P.hp<MX()&&!P.U.cerf)P.hp=Math.min(MX(),P.hp+MX()*.005*P.healK*dt);
  if(look&&(Math.abs(look.x-p.x)+Math.abs(look.z-p.z)>.2)){const y=Math.atan2(look.x-p.x,look.z-p.z);b.g.rotation.y+=Math.atan2(Math.sin(y-b.g.rotation.y),Math.cos(y-b.g.rotation.y))*Math.min(1,dt*10)}}
/* Der Golem fragt jede Sekunde den Python-Code nach einem Ziel. Ohne Python (kein Netz, Fehler im Code) nimmt er den nächsten Gegner. */
function petGolem(b,dt,L){const p=b.g.position;if(b.tgt&&(b.tgt.dead||Math.hypot(b.tgt.g.position.x-p.x,b.tgt.g.position.z-p.z)>22))b.tgt=null;
  if((b.dt-=dt)<=0&&!b.busy&&NAT){b.dt=1;buddyThink()}
  const t=b.tgt||(b.err||!NAT?targets(1,18)[0]:null),D=DM()*LV()*(1+P.inc.all)*golK()*(1+PETV.golem(L)/100);
  if((b.t-=dt)<=0&&t){b.t=.75;const c=chest(t);beam(new V3(p.x,p.y+1.6*b.a.k,p.z),c,0x7dff7a);burst(c,0x7dff7a,3,2);if(L>=4)for(const e of nearList(t.g.position.x,t.g.position.z,3))if(e!==t&&!e.dead&&Math.hypot(e.g.position.x-t.g.position.x,e.g.position.z-t.g.position.z)<3){spark(chest(e),0x7dff7a,2,2,{life:.25,size:.1});damage(e,4*D,'#9dff8a')}damage(t,10*D,'#9dff8a')}
  if(L>=8&&b.cd<=0){const N=nearList(p.x,p.z,5).filter(e=>!e.dead&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<5);if(N.length){b.cd=8;ring(p.x,p.z,5,0x7dff7a,.5,true);debris(p.clone(),0x5a6a7a,10,5);sfx('nova');for(const e of N){e.slowT=Math.max(e.slowT,2);damage(e,25*D,'#9dff8a')}}else b.cd=.5}
  return t?t.g.position:null}
/* Begleiter bekommen eigenes, durchscheinendes Material: Stehen sie nah vor der Kamera, werden sie fast unsichtbar und verdecken das Ziel nicht. */
function ownMats(b){const ms={};b.g.traverse(o=>{if(!o.isMesh)return;const k=o.material.color.getHex()+(o.material.isMeshBasicMaterial?'e':'');o.material=ms[k]||(ms[k]=o.material.isMeshBasicMaterial?new T.MeshBasicMaterial({color:o.material.color,toneMapped:false,transparent:true}):new T.MeshLambertMaterial({color:o.material.color,transparent:true}))});b.ms=Object.values(ms);b.op=1;return b}
function fadeNear(b,dt){const p=b.g.position,dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz)||1,f=fwd2(),front=(dx*f.x+dz*f.z)/d>.25,to=front&&d<5?clamp((d-1.3)/3.7,.1,1):1;
  if(Math.abs(to-b.op)<.005)return;b.op+=(to-b.op)*Math.min(1,dt*9);for(const m of b.ms){m.opacity=b.op;m.depthWrite=b.op>.95}}
const rmMate=b=>{scene.remove(b.g);for(const m of b.ms||[])m.dispose()};
function syncMins(){const want=(C.cls==='golem'?(C.lvl>=10?2:1):0)+(hasT('golem')?1:0);while(mins.length<want){const g=new T.Group();box(.8,.9,.6,0x5a4f44,0,1,0,g);box(.55,.5,.5,0x6b5f52,0,1.7,0,g);box(.34,.1,.05,0xffb35a,0,1.75,.26,g,1);box(.25,.7,.25,0x463e36,-.55,.9,0,g);box(.25,.7,.25,0x463e36,.55,.9,0,g);
  g.position.set(P.x,P.gy,P.z+2);scene.add(g);mins.push(ownMats({g,t:1}))}while(mins.length>want)rmMate(mins.pop())}
/* Platz der Golems: schräg vor der Spielfigur am Bildrand, damit man sie kämpfen sieht, aber nie in der Blickachse */
function updMin(b,k,dt){const p=b.g.position,f=fwd2(),s=k%2?-1:1,hx=P.x-f.z*3.6*s+f.x*(4.2-k*.4),hz_=P.z+f.x*3.6*s+f.z*(4.2-k*.4),d=Math.hypot(hx-p.x,hz_-p.z);
  if(d>.3){const sp=Math.min(d*4,P.spd*1.7)*dt;p.x+=(hx-p.x)/d*sp;p.z+=(hz_-p.z)/d*sp}if(d>11){p.x=hx;p.z=hz_}p.y=ht(p.x,p.z);fadeNear(b,dt);
  let t=null,bd=16;for(const e of nearList(p.x,p.z,16)){if(e.dead)continue;const dd=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z);if(dd<bd){bd=dd;t=e}}
  if(t)b.g.rotation.y=Math.atan2(t.g.position.x-p.x,t.g.position.z-p.z);
  if((b.t-=dt)<=0&&t){b.t=.9;beam(new V3(p.x,p.y+1.7,p.z),chest(t),0xffb35a);damage(t,9*DM()*LV()*(1+P.inc.all)*golK(),'#ffcf8a')}}
async function buddyThink(){const b=buddy,p=b.g.position;const list=enemies.filter(e=>!e.dead).map(e=>[Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z),e]).filter(a=>a[0]<20).sort((a,c)=>a[0]-c[0]).slice(0,12);
  if(!list.length){b.tgt=null;return}b.busy=true;const tok='§B'+Math.random().toString(36).slice(2,7);
  const src=pyCls('buddy')+(C.py.buddy||defCode('buddy'))+'\n\n__L = ['+list.map(([d,e],i)=>`Gegner(${i}, ${Math.round(d*10)/10}, ${Math.ceil(e.hp)}, ${Math.ceil(e.max)}, ${pyB(e.elite)}, ${pyB(e.boss)}, ${pyS(PYTYP[e.type]||e.type)})`).join(', ')+']\n__z = ziel(__L)\nprint("'+tok+'", __z.nr if isinstance(__z, Gegner) else -1, sep="|")\n';
  const {out,err}=await pyRun(src,1500,pyCls('buddy').split('\n').length-1);if(buddy!==b)return;b.busy=false;
  if(err){if(!b.err)toast('Begleiter verwirrt: '+err+' · Er nimmt jetzt einfach den nächsten Gegner.','#ff8a7a');b.err=1;b.dt=6;return}
  b.err=0;const m=out.split('\n').find(l=>l.startsWith(tok+'|')),i=m?+m.split('|')[1]:-1;b.tgt=list[i]?list[i][1]:null}
let laborFrom='play',ltab='filter';
function openLabor(from){if(from==='play'&&state!=='play'&&state!=='pause')return;if(locked_('labor'))return;laborFrom=from;if(ltab!=='scr'&&!hasS(ltab==='filter'?'f1':'b1'))ltab=hasS('f1')?'filter':hasS('b1')?'buddy':'scr';if(from!=='char'){state='labor';document.exitPointerLock?.()}
  ['char','pause'].forEach(i=>$(i).hidden=true);$('labor').hidden=false;loadNatter().catch(()=>{});renderLabor()}
const keepLed=()=>{if(ltab!=='scr'&&!$('led').hidden)C.py[ltab]=$('led').value};
function closeLabor(){keepLed();$('labor').hidden=true;save();if(laborFrom==='char'){renderChar();$('char').hidden=false}else{if(petCur()!==(buddy&&buddy.id))petSpawn();state='play';tryLock()}}
function scrHtml(){const p=s=>s.split('\n\n').map(x=>'<p>'+esc(x)+'</p>').join('');
  return '<p>Jede Schriftrolle schaltet ein Python-Werkzeug frei und erklärt es. Du findest sie als Beute bei Wächtern oder kaufst sie beim Händler.</p>'+
    [['filter','Beutefilter'],['buddy','Begleiter-Golem']].map(([tr,h])=>'<h3>'+h+'</h3>'+SCR.filter(s=>s.tr===tr).map(s=>hasS(s.id)?
      `<details class="scr"><summary>📜 <b>${esc(s.n)}</b></summary>${p(s.x)}<pre>${esc(s.ex)}</pre><button class="mini" data-ex="${s.id}">Beispiel in den Editor</button></details>`:
      `<p class="scr lockd">🔒 ${esc(s.n)} · noch nicht freigeschaltet</p>`).join('')).join('')}
function attrInfo(tr){const all=SCR.filter(s=>s.tr===tr),on=all.filter(s=>hasS(s.id)).flatMap(s=>s.a),off=all.filter(s=>!hasS(s.id)).flatMap(s=>s.a),pre=tr==='filter'?'g.':'';
  return 'Freigeschaltet: '+on.map(a=>pre+a).join(', ')+(off.length?' · noch gesperrt: '+off.map(a=>pre+a).join(', ')+' (Schriftrollen)':'')}
function renderLabor(){$('ltabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===ltab));$('lout').innerHTML='';
  const ed=ltab!=='scr'&&hasS(ltab==='filter'?'f1':'b1');$('led').hidden=!ed;$('led').parentElement.hidden=!ed;$('lrow').hidden=!ed;
  if(ltab==='scr'){$('ldoc').innerHTML=scrHtml();return}
  if(!ed){$('ldoc').innerHTML='<p>🔒 <b>Noch nicht freigeschaltet.</b> Dafür brauchst du die Schriftrolle „'+esc(SCRI[ltab==='filter'?'f1':'b1'].n)+'“. Du findest sie als Beute oder kaufst sie beim Händler.</p>';return}
  $('ldoc').innerHTML=esc(PYDOC[ltab])+'<br><small>'+esc(attrInfo(ltab))+' · Erklärungen unter „Schriftrollen“.</small>';$('led').value=C.py[ltab]||defCode(ltab);gut($('led'));
  const on=ltab==='filter'?C.py.filterOn:C.py.buddyOn;$('lon').textContent=on?'Eingeschaltet · ausschalten':'Ausgeschaltet · einschalten';$('lon').classList.toggle('active',!!on)}
$('ldoc').addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(!b)return;const s=SCRI[b.dataset.ex];ltab=s.tr;C.py[s.tr]=s.ex;save();renderLabor()});
$('ltabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;keepLed();ltab=b.dataset.t;renderLabor()});
$('lclose').onclick=closeLabor;$('laborBtn').onclick=()=>openLabor('char');
$('lreset').onclick=()=>{$('led').value=defCode(ltab);gut($('led'))};
$('lon').onclick=async()=>{C.py[ltab]=$('led').value;const k=ltab==='filter'?'filterOn':'buddyOn';if(C.py[k]){C.py[k]=false;if(k==='buddyOn'&&C.pet.id==='golem')C.pet.id=null;save();renderLabor();return}
  const ok=await labTest();if(ok){C.py[k]=true;const old=k==='buddyOn'?petCur():null;if(k==='buddyOn')petSet('golem');save();renderLabor();$('lout').insertAdjacentHTML('afterbegin','<p style="color:#7dff7a">Eingeschaltet.'+(old&&old!=='golem'?' Der Golem begleitet dich jetzt statt '+PETS[old].n+'. Wechseln kannst du im Inventar.':'')+'</p>')}};
$('ltest').onclick=()=>{C.py[ltab]=$('led').value;labTest()};
async function labTest(){const lo=$('lout');lo.innerHTML='<p>Python läuft …</p>';let N;try{N=await loadNatter()}catch(e){lo.innerHTML='<p class="minus">Python konnte nicht geladen werden (kein Internet?).</p>';return false}
  const code=$('led').value,tok='§L'+Math.random().toString(36).slice(2,7);
  if(ltab==='filter'){const its=[genItem(0,A),genItem(1,A),genItem(2,A),genItem(2,A),genUnique(A)];
    const {out,err}=await pyRun(pyCls('filter')+code+'\n\n__L = ['+its.map(pyItem).join(', ')+']\nfor __i in range(len(__L)):\n    print("'+tok+'", __i, behalten(__L[__i]), sep="|")\n',2000,pyCls('filter').split('\n').length-1);
    const own=out.split('\n').filter(l=>l&&!l.startsWith(tok)).join('\n');
    if(err){lo.innerHTML=(own?'<p style="opacity:.75">Deine Ausgabe mit print:</p><pre>'+esc(own)+'</pre>':'')+'<p class="minus">'+esc(err)+'</p>';return false}
    const res={};for(const l of out.split('\n'))if(l.startsWith(tok+'|')){const [,i,v]=l.split('|');res[i]=v}
    const bad=its.findIndex((_,i)=>res[i]!=='True'&&res[i]!=='False');
    lo.innerHTML=(own?'<p style="opacity:.75">Deine Ausgabe mit print:</p><pre>'+esc(own)+'</pre>':'')+'<p>Probelauf mit fünf Gegenständen:</p><ul>'+its.map((it,i)=>`<li>${res[i]==='True'?'✔ behalten':res[i]==='False'?'✘ verschrotten':'⚠ '+esc(res[i]||'keine Antwort')} · <b style="color:${RC[it.rar]}">${esc(it.name)}</b> (${PYRAR[it.rar]}, ${esc(PYSLOT[it.slot])}, ${esc(idesc(it))})</li>`).join('')+'</ul>'+
      (bad>=0?'<p class="minus">behalten muss True oder False zurückgeben.</p>':'');return bad<0}
  const foes=[[0,3.2,16,16,false,false,'imp'],[1,6.5,30,30,false,false,'zombie'],[2,9,90,120,true,false,'skel'],[3,12,8,45,false,false,'hexer']];
  const {out,err}=await pyRun(pyCls('buddy')+code+'\n\n__L = ['+foes.map(f=>`Gegner(${f[0]}, ${f[1]}, ${f[2]}, ${f[3]}, ${pyB(f[4])}, ${pyB(f[5])}, ${pyS(f[6])})`).join(', ')+']\n__z = ziel(__L)\nprint("'+tok+'", __z.nr if isinstance(__z, Gegner) else -1, sep="|")\n',2000,pyCls('buddy').split('\n').length-1);
  const own=out.split('\n').filter(l=>l&&!l.startsWith(tok)).join('\n');
  if(err){lo.innerHTML=(own?'<p style="opacity:.75">Deine Ausgabe mit print:</p><pre>'+esc(own)+'</pre>':'')+'<p class="minus">'+esc(err)+'</p>';return false}
  const m=out.split('\n').find(l=>l.startsWith(tok+'|')),i=m?+m.split('|')[1]:-1;
  lo.innerHTML=(own?'<p style="opacity:.75">Deine Ausgabe mit print:</p><pre>'+esc(own)+'</pre>':'')+'<p>Probelauf mit vier Gegnern:</p><ul>'+foes.map(f=>`<li>${f[0]===i?'🎯 ':''}${esc(f[6])}: ${f[1]} m entfernt, Leben ${f[2]} / ${f[3]}${f[4]?', Elite':''}</li>`).join('')+'</ul>'+
    (i<0?'<p class="minus">ziel muss einen Gegner aus der Liste zurückgeben.</p>':'<p>Dein Golem würde auf den markierten Gegner schießen.</p>');return i>=0}
$('led').addEventListener('keydown',e=>{const ta=e.target;if(e.key==='Tab'){e.preventDefault();ta.setRangeText('    ',ta.selectionStart,ta.selectionEnd,'end')}
  else if(e.key==='Enter'&&!e.ctrlKey){e.preventDefault();const a=ta.selectionStart,v=ta.value,ls=v.lastIndexOf('\n',a-1)+1,line=v.slice(ls,a),ind=line.match(/^ */)[0]+(/:\s*$/.test(line)?'    ':'');ta.setRangeText('\n'+ind,a,ta.selectionEnd,'end')}});

/* ================= Kodex: freigeschaltete Merksätze ================= */
let kodexFrom='play';
function openKodex(from){if(from==='play'&&state!=='play'&&state!=='pause')return;kodexFrom=from;if(from!=='char'){state='kodex';document.exitPointerLock?.()}
  ['char','pause'].forEach(i=>$(i).hidden=true);$('kodex').hidden=false;renderKodex()}
function closeKodex(){$('kodex').hidden=true;if(kodexFrom==='char'){renderChar();$('char').hidden=false}else{state='play';tryLock()}}
$('kclose').onclick=closeKodex;
function renderKodex(){const all=stQs().filter(q=>q.m),n=all.filter(q=>C.kodex[q.id]).length,weak=weakQs().filter(q=>q.m);
  $('kinfo').textContent=n+' von '+all.length+' Merksätzen freigeschaltet. Jede richtig beantwortete Frage schaltet ihren Merksatz frei.';
  const row=(q,w)=>`<div class="kx${w?' weak':''}"><b>${esc(q.m)}</b><span>${qH(q.q)} → ${esc(q.r)}</span></div>`;
  $('klist').innerHTML=(weak.length?`<details open class="kweak"><summary><b>↻ Noch üben</b> · ${weak.length===1?'1 Frage':weak.length+' Fragen'}</summary><p>Diese Fragen hattest du zuletzt falsch. Sie kommen an den Schreinen wieder, als „Zweiter Versuch“. Beantwortest du sie richtig, verschwinden sie von hier.</p>${weak.map(q=>row(q,1)).join('')}</details>`:'')+
    PAK().LB.map((l,i)=>{const GR=grund(),a=GR?{n:l.n,cry:0xffd23b}:AREAS[i],qs=l.Q.filter(q=>q.m),got=qs.filter(q=>C.kodex[q.id]&&C.box[q.id]!==0);if(!qs.length)return '';
    return `<details${(GR?lbAkt(A).includes(i):i===A)&&!weak.length?' open':''}><summary><b style="color:#${a.cry.toString(16).padStart(6,'0')}">${esc(a.n)}</b>${GR?'':' · '+esc(l.n)} · ${qs.filter(q=>C.kodex[q.id]).length} / ${qs.length}</summary>`+
      (GR?'':artKx(i))+(got.length?got.map(q=>row(q)).join(''):'<p style="opacity:.7">Noch nichts freigeschaltet.</p>')+'</details>'}).join('')+(grund()&&GART.some(k=>C.seen['a_'+k])?'<details><summary><b>Gegnerarten</b></summary>'+GART.map((k,i)=>artKx(i)).join('')+'</details>':'')}
const artKx=i=>C.seen['a_'+GART[i]]?`<div class="kx"><b>Gegnerart: ${artN(GART[i]).n}</b><span>${artN(GART[i]).d}</span></div>`:'';

/* ================= HUD ================= */
/* Zeitgeber, die mit dem Spiel pausieren: after(Name, Sekunden, Funktion). Ein neuer Aufruf mit gleichem Namen ersetzt den alten. */
const TMR={};function after(k,s,f){TMR[k]={t:s,f}}
/* Pause: Solange ein Fenster oder Dialog über dem laufenden Spiel offen ist, steht alles still. Einzige Stelle, die das entscheidet. */
const paused=()=>!['play','menu','char','dead','atlas'].includes(state);
let toastS='';
function toast(s,col){const el=$('toast');toastS=''+s;el.textContent=s;el.style.color=col||'#fff';el.style.opacity=1;after('toast',2.8,()=>{el.style.opacity=0;toastS=''})}
function banner(a,b){$('bt').textContent=a;$('bs').textContent=b||'';$('banner').style.opacity=1;bannerOn=1;after('banner',3.2,()=>{$('banner').style.opacity=0;bannerOn=0})}
let bannerOn=0,bossHint=null,campMsg='';
const rc=$('radar').getContext('2d');rc.scale(2,2);/* doppelt fein, sonst sind Antworten auf der Karte unscharf */
function radar(){rc.clearRect(0,0,130,130);const c=65,AW=antwL(),k=65/(AW.length?21:32),cs=Math.cos(P.yaw),sn=Math.sin(P.yaw);
  rc.lineWidth=1;rc.strokeStyle='#ffffff25';rc.beginPath();rc.arc(c,c,32,0,TAU);rc.stroke();
  const dot=(x0,z0,col,s)=>{const dx=x0-P.x,dz=z0-P.z;let x=(dx*cs-dz*sn)*k,y=(dx*sn+dz*cs)*k;const l=Math.hypot(x,y);if(l>58){x*=58/l;y*=58/l}rc.fillStyle=col;rc.fillRect(c+x-s/2,c+y-s/2,s,s)};
  const few=fewLeft();for(const e of enemies)if(!e.dead&&!e.tarn)dot(e.g.position.x,e.g.position.z,few&&e.st?'#5fd0ff':e.boss?'#ff3b2f':e.elite===2?'#ffd23b':e.elite?'#7aa2ff':e.art?'#ff9af0':e.D.ranged?'#7dff7a':'#ff8a7a',e.boss?8:few&&e.st?8:e.elite||e.art?5:3);
  for(const d of drops)if(d.kind==='item'||d.kind==='gem'||d.kind==='orb'||d.kind==='scr')dot(d.m.position.x,d.m.position.z,d.kind==='scr'?'#f0e0b0':d.kind==='gem'?'#3fe0b0':d.kind==='orb'?ORBS[d.v].col:RC[d.v.rar],4);
  if(evt){const q=evt.k==='paket'&&evt.on?evt.ro[evt.i]:evt;dot(q.x,q.z,'#c58bff',9)}
  if(enc&&enc.wa)dot(enc.x,enc.z,'#5fd0ff',10);if(liveOn())for(const p of enc.live.L)if(p.g)dot(p.x,p.z,'#9fe3ff',6);
  for(const s of shrines)dot(s.x,s.z,s.kind==='asc'?'#f2c14e':s.kind==='code'?'#3fe0b0':'#5fd0ff',10);
  if(shd)for(const p of shd.plates)if(!p.done&&p.an===undefined)dot(p.x,p.z,'#5fd0ff',9);if(raid&&raid.key)for(const k of raid.key)dot(k.x,k.z,'#ffd23b',9);
  if(portal)dot(portal.x,portal.z,'#c58bff',10);
  /* Antworten: kurze als Text, längere mit ihrem Zeichen */
  const eng=liveOn();for(const a of AW){const dx=a.x-P.x,dz=a.z-P.z,s=a.s&&!eng;let x=(dx*cs-dz*sn)*k,y=(dx*sn+dz*cs)*k;const l=Math.hypot(x,y);if(l>51){x*=51/l;y*=51/l}x+=c;y+=c;rc.beginPath();rc.arc(x,y,eng?6:s?12:11,0,TAU);rc.fillStyle='#0a1526';rc.fill();rc.lineWidth=2.5;rc.strokeStyle=ANTF[antI(a.n)];rc.stroke();
    if(s){rc.font='700 '+(a.t.length>2?11:14)+'px Fredoka,sans-serif';rc.textAlign='center';rc.textBaseline='middle';rc.fillStyle='#fff';rc.fillText(a.t,x,y+1)}else antZ(rc,a.n,x,y,eng?3.4:6.5)}
  rc.fillStyle='#fff';rc.beginPath();rc.moveTo(c,c-7);rc.lineTo(c-5,c+5);rc.lineTo(c+5,c+5);rc.fill()}
function setCd(id,k){const el=$(id);if(el)el.children[1].style.height=Math.max(0,Math.min(1,k))*100+'%'}
function hud(){antRand();document.body.classList.toggle('antw',!!antwL().length);
  $('hp').firstElementChild.style.transform=`scaleX(${Math.max(0,P.hp/MX())})`;$('hp').lastElementChild.textContent=Math.ceil(Math.max(0,P.hp))+' / '+MX()+(P.abT>0&&P.abs>=1?'  🧱 '+Math.ceil(P.abs):'');$('hp').classList.toggle('sch',P.abT>0&&P.abs>=1);{const u=uBuf(),b=$('ubuf');if(b.textContent!==u){b.textContent=u;b.hidden=!u}}
  $('xp').firstElementChild.style.transform=`scaleX(${Math.min(1,C.xp/nextXp(C.lvl))})`;
  $('area').innerHTML=(run.atlas?`Atlas · <b>${esc(run.atlas.name)}</b>`:`Akt <b>${A+1}</b> ${esc(AREAS[A].n)} · ${isArena()?'Boss-Arena':'Gebiet <b>'+(Z+1)+'</b>/'+ZONES_PER_ACT}`)+(run.mods&&run.mods.length?` <b style="color:#ff6a5e">${run.mods.map(m=>AMOD[m].n).join(', ')}</b>`:'')+(run.map?` <b style="color:#ff6a5e">Karte +${run.map}</b>`:'')+(zone.heat?` <b class="hh">🔥 Gefahr ${zone.heat} · Beute +${pct(hLk(zone.heat))}</b>`:'')+(adV()>0?` <b class="ad">💪 ${TOU.on||klein()?'':'Gegner +'}${adV()}</b>`:'')+(zone.seg?` <b class="sg">✦ ${SEG[zone.seg][1]}</b>`:'');$('lv').textContent=C.lvl;{const n=unl('tree')?treePts()+ascPts():0,h=$('ptsh');h.hidden=!n;if(n)h.textContent='✦ '+n+(n===1?' Punkt':' Punkte')+' frei · '+kn('tree')}$('kl').textContent=run.kills;$('kln').textContent='Besiegt ('+statN()+')';$('gd').textContent=C.gold;
  if(fewLeft())for(const m of enc.mobs)if(!m.dead&&!m.mark){m.mark=glow(0x5fd0ff,1.4,.95);m.mark.position.y=m.h+1.3;m.g.add(m.mark)}
  $('goal').textContent=enc&&enc.wa?`Schrein ${done+1}: Halte die Gegner vom Schrein fern`:enc&&enc.active?`Schrein ${done+1}${enc.stage>1?' · Wagnis '+(enc.stage-1):''}: ${enc.mobs.filter(m=>!m.dead).length} Wächter übrig · Schatz ${enc.gold} Gold`
    :phase==='zone'?(zone.arena?'Der Boss erwacht …':'Folge dem '+(shrines[0]&&shrines[0].kind==='code'?'grünen Lichtstrahl zum Code-Schrein':'blauen Lichtstrahl zum Wissensschrein')+` · Gegner ${zone.dead}/${zone.total}`):phase==='boss'&&bossHint&&tA<bossHint.t?'⚠ '+batN(bossHint.k)+': '+batH(bossHint.k):phase==='boss'?(zone.arena?shd?'🛡 Der Boss ist geschützt. Löse die Aufgabe, dann zerbricht der Schild':raid?raid.R.n+(raid.f?raid.lk?raid.rd===2&&!shd?': lösche zuerst BESTELLUNG':': geschützt. Löse zuerst die Aufgabe':raid.rd===2?': lösche beide Tabellen in der richtigen Reihenfolge':': jetzt angreifbar!':raid.e.immT>1e6?': geschützt. Löse zuerst die Aufgabe':': jetzt angreifbar!'):'Boss: '+bossNm()+' · weiche den Markierungen am Boden aus':`Besiege den Wächter am Ende des Gebiets (roter Punkt) · Gegner ${zone.dead}/${zone.total}`):phase==='asc'?'Lege am goldenen Schrein die '+(kamOn()?'Meisterprüfung':'Aufstiegsprüfung')+' ab':'Betritt das Portal';
  {const h=verOn()&&!(shd.wait>0)?(wegPan()||livePan()).replace('<b>','<b>🛡 Schild des Bosses · ')+(shd.tp&&!(liveOn()&&enc.live.msg&&enc.live.mt>tA)?`<p class="tipp">💡 ${esc(shd.tp)}</p>`:''):shd?`<b>${verOn()?'🛡 Schild des Bosses':shd.hd?shd.hd+(shd.need>1?` · ${shd.n} von ${shd.need}`:''):`🛡 Phase ${shd.e.ph+1} · Schild: ${shd.m==='plat'&&shd.need<2?'Löse die Aufgabe':shd.n+' von '+shd.need+' '+(shd.m==='plat'?'Aufgaben gelöst':shd.m==='sam'?'gesammelt':shd.m==='paar'?'Paaren':'Schritten')}`}</b>${shd.why&&shd.wait>0?'':(shd.t.abc||shd.t.pic?`<div class="pzr"><p>${esc(shd.t.q)}</p>${shd.t.pic||''}</div>${shd.t.abc?'<p class="abc">'+shd.t.abc.map(([b,x])=>{const p=shd.plates.find(p=>p.o===b);return `<span>${p&&p.an!==undefined?antS(p.an):''}<b>${b}</b> ${esc(x)}</span>`}).join('')+'</p>':''}`:shd.t.svg?`<div class="pzr"><p>${esc(shd.t.q)}</p>${shd.t.svg}</div>`:/^class /.test(shd.t.q)?`<div class="pzc">${shd.t.q.split('\n\n')[0].split(/\n(?=class )/).map(c=>`<p>${esc(c)}</p>`).join('')}</div><p>${esc(shd.t.q.split('\n\n')[1])}</p>`:`<p>${esc(shd.t.q)}</p>`)}${(shd.m==='plat'||shd.plates[0]&&shd.plates[0].an!==undefined)&&!shd.t.abc&&!(shd.why&&shd.wait>0)&&shd.plates.every(p=>p.o!==undefined&&(p.o+'').length<40)?'<p class="la">'+shd.plates.map(p=>`<span${p.done?' class="x"':''}${p.an===undefined?'':` style="border-color:${ANTF[antI(p.an)]}"`}>${p.an===undefined?'':antS(p.an)}${esc(p.o)}</span>`).join('')+'</p>':''}${shd.why&&shd.wt>0?`<p class="${shd.why[0]==='✓'?'ok':shd.why[0]==='✗'?'no':'lh'}">${esc(shd.why)}</p>`:shd.wait>0?'':`<p class="lh">${shd.hint||PZT[shd.m]}${shd.way?' · bisher: '+esc(shd.way.join(' → ')):''}</p>`}${shd.tp&&!(shd.why&&(shd.wt>0||shd.wait>0))?`<p class="tipp">💡 ${esc(shd.tp)}</p>`:''}`:raid&&raidPan()||wachtPan()||evPan();if(h!==hud.p){$('ptask').innerHTML=hud.p=h;$('ptask').hidden=!h;$('vorp').hidden=!h;$('vorp').innerHTML='🔊'+(ks('vor')&&!TOU.on?' <kbd>'+esc(ks('vor'))+'</kbd>':'');$('ptask').classList.toggle('evp',!shd&&!raid&&!(enc&&enc.wa));document.body.classList.toggle('weg',wegOn());document.body.classList.toggle('shd',!!h&&!wegOn())}}
  $('goal').classList.toggle('warn',phase==='boss'&&!!bossHint&&tA<bossHint.t);
  /* Die drei Schritte eines Gebiets, damit immer klar ist, was als Nächstes kommt */
  {const st=zone.arena||enc&&enc.active?-1:phase==='zone'?0:phase==='boss'?1:phase==='portal'?2:-1,h=st<0?'':[`Schreine ${done}/${zone.shr.length}`,'Wächter','Portal'].map((t,i)=>`<span class="${i<st?'fe':i===st?'on':''}">${i<st?'✓':i+1} ${t}</span>`).join('')+(st>=0&&evt?`<span class="ev${evt.on?' on':''}">◆ ${evN(evt.k)}</span>`:'');if(h!==hud.s)$('steps').innerHTML=hud.s=h}
  atkAnz();
  RT.auto.forEach((rt,i)=>{if(rt)$('ska'+i).classList.toggle('au',!!rt.sk.aura);if(rt&&rt.sk.aura)return setCd('ska'+i,rt.id==='viren'?(P.viT||0)/12:0);if(rt)setCd('ska'+i,rt.t/cd0(rt))});
  RT.act.forEach((rt,i)=>{if(!rt)return;setCd('skq'+i,rt.t/rt.cdMax);if(rt.id==='viren')setCd('skq'+i,(P.viT||0)/12);$('skq'+i).classList.toggle('au',!!rt.sk.aura);$('skq'+i).classList.toggle('on',rt.id==='whirl'&&P.whirlT>0||rt.id==='strahl'&&P.strT>0||rt.id==='strom'&&P.dsT>0||rt.id==='turbo'&&P.tuT>0||rt.id==='puffer'&&P.abT>0||rt.id==='spannung'&&P.spT>0)});
  /* Fenster-Tasten links unten, mit Zähler für Neues. Nur neu schreiben, wenn sich etwas ändert. */
  {/* Nur melden, was sich lohnt: bessere Teile und neue Fähigkeiten, nicht jedes Stück im Rucksack */if(!(hud.bt>tA&&hud.bt<tA+1)){hud.bt=tA+.8;hud.bz=bestTeile().length}const nw=C.inv.filter(x=>x&&x.nw).length,pt=treePts()+ascPts(),h=NAVW.filter(([k])=>WIN[k]&&navOk(k)).map(([k,n])=>{const c=k==='inv'&&(hud.bz||nw)?(hud.bz?hud.bz+' besser':nw+' neu'):k==='tree'&&pt>0?pt+' frei':'';return `<div${c?' class="hot"':''}><kbd>${esc(ks(k))}</kbd> ${n}${c?` <em>${c}</em>`:''}</div>`}).join('');if(h!==hud.k)$('tabh').innerHTML=hud.k=h}
  setCd('skd',DASH.t/(DASH.m||3));setCd('skf',P.flask?FL.t:1);{const nt=P.hp>0&&P.hp<MX()*.32&&P.flask>0&&FL.t<=0&&!P.T.vampir&&state==='play',h=$('flh');$('skf').classList.toggle('not',nt);h.hidden=!nt||(C.seen.flk||0)>=8;if(!h.hidden)h.textContent=kurzT('❤ Wenig Leben! Heiltrank trinken','❤ Trink etwas!')+(TOU.on&&!PAD.on?'':': '+kn('flask'))}$('skf').querySelector('em').textContent=P.flask}

/* ================= Spiel-Update ================= */
function pushOut(o,r){for(const b of obs){const dx=o.x-b.x,dz=o.z-b.z,m=r+b.r;if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz);if(d<m&&d>1e-4){o.x=b.x+dx/d*m;o.z=b.z+dz/d*m}}
  o.x=clamp(o.x,-AX,AX);o.z=clamp(o.z,-AZ,AZ)}
let saveT=0,hudT=0;
/* Unikate mit Dauerwirkung: Dornen-Aura (Hamming) und Flammenspur (Bresenham) */
const thornM=new T.Mesh(new T.RingGeometry(.93,1,48),ADD(0x9dff8a,.5));thornM.rotation.x=-Math.PI/2;thornM.visible=false;thornM.renderOrder=2;thornM.material.depthTest=false;scene.add(thornM);
const TRG=new T.CircleGeometry(1.15,14);let trails=[];
const aimM=new T.Mesh(new T.RingGeometry(.8,1,4,1),ADD(0xffd23b,.8));aimM.rotation.x=-Math.PI/2;aimM.visible=false;aimM.renderOrder=2;aimM.material.depthTest=false;scene.add(aimM);
/* Gegner im Fadenkreuz: der nächste, an dem der Blick höchstens knapp vorbeigeht */
function aimEnemy(){const f=fwd(),c=cam.position;let b=null,bd=34;for(const e of enemies){if(e.dead)continue;const p=e.g.position,x=p.x-c.x,y=p.y+e.h*.55-c.y,z=p.z-c.z,d=x*f.x+y*f.y+z*f.z;if(d<.5||d>bd)continue;
  if(Math.hypot(x-f.x*d,(y-f.y*d)*.5,z-f.z*d)<e.r+.5+d*.03){bd=d;b=e}}return b}
/* ---------- Elemente ----------
   Feuer, Kälte und Blitz bleiben drei Sekunden an einem Gegner. Kommt ein anderes Element dazu, gibt es eine Reaktion.
   Das Element kommt aus der Fähigkeit oder aus ihren Verstärkern (Entzünden, Unterkühlen). Je Gegner höchstens alle 2,5 Sekunden. */
const ELR={fk:{n:'Dampfstoß',c:'#ffffff',p:'Feuer trifft auf Kälte. Der Dampf trifft alle daneben.'},bf:{n:'Knall',c:'#ffd23b',p:'Blitz trifft auf Feuer. Die Explosion wirft Gegner zurück.'},bk:{n:'Eisbruch',c:'#9fe3ff',p:'Blitz trifft auf Kälte. Das Eis springt: viel Schaden, und der Gegner taumelt.'}},
  ELT={cold:'k',fire:'f',chain:'b'},ELB={k:'❄️',f:'🔥',b:'⚡'},elK=id=>{const t=SKILLS[id].tags.find(t=>ELT[t]);return t?ELT[t]:''},elRe=(a,b)=>ELR[[a,b].sort().join('')];
function elem(e,g){const t=g.sk&&g.sk.tags||[],m=g.m||{},L=[];if(t.includes('cold')||m.chill)L.push('k');if(t.includes('fire')||m.burn)L.push('f');if(t.includes('chain'))L.push('b');if(L.length)elAn(e,L)}
function elAn(e,L){const E=e.el||(e.el={});for(const a of L){if(!(e.elI>tA))for(const b of ['k','f','b'])if(b!==a&&E[b]>tA){elLos(e,a,b);e.el={};e.elI=tA+2.5;return}E[a]=tA+3}}
function elLos(e,a,b){const Q=P.Q;if(Q.u_eB>tA&&(Q.u_eZ||0)>=6)return;if(!(Q.u_eB>tA)){Q.u_eB=tA+1;Q.u_eZ=0}Q.u_eZ++;const k=[a,b].sort().join(''),E=ELR[k],p=chest(e);
  dmgNum(p.clone().setY(p.y+1.7),E.n+'!',E.c,27);if(!C.seen['el_'+k]){C.seen['el_'+k]=1;toast(E.n+'! '+E.p,E.c)}
  later.push({t:.05,f:()=>{if(k==='bk'){spark(p,0xdff6ff,16,6,{grav:9,life:.5,size:.16});ring(p.x,p.z,1.8,0x9fe3ff,.35,true);sfx('nova');if(!e.dead){hit(e,dmgOf(uG('area'),50),'#9fe3ff',null);if(!e.dead)halt(e,1)}return}
    const r=k==='fk'?3:3.5;sfx('fire');puff(p,k==='fk'?0xeef6ff:0xffd23b,r*1.6,.45);ring(p.x,p.z,r,k==='fk'?0xeef6ff:0xffd23b,.4,true);spark(p,k==='fk'?0xffffff:0xffb03a,16,k==='fk'?2.5:7,{up:k==='fk'?3:1,grav:k==='fk'?-1:6,life:.6,size:.18});
    inR(r,o=>{hit(o,dmgOf(uG('area'),k==='fk'?32:27),E.c,null);if(k==='bf'&&!o.dead)push(o,2.2,p)},p.x,p.z)}})}
/* Hinweis auf Fähigkeitskarten: Womit aus der eigenen Auswahl gibt es eine Reaktion? */
function elPaar(id){const a=elK(id);if(!a||klein())return '';const o=[...C.auto,...C.act].filter(Boolean).map(g=>g.id).find(k=>k!==id&&elK(k)&&elK(k)!==a);if(!o)return '';const E=elRe(a,elK(o));return `<p class="elp">${ELB[a]}${ELB[elK(o)]} Mit ${esc(SKILLS[o].n)}: <b>${E.n}!</b></p>`}
/* ---------- Legendäre Teile: was bei Treffer, Sieg, Ausweichen und mit der Zeit passiert. Eigene Zähler liegen in P.Q.u_… ---------- */
const uG=(...t)=>({m:DEFG.m,sk:{tags:t}}),uSag=(t,c)=>dmgNum(new V3(P.x,P.gy+2.5,P.z).addScaledVector(new V3(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),2.5),t,c,20),uFreq=()=>Math.floor(tA/4)%3;
let uKug=[],uNetz=null;
/* Fund: Fanfare, Lichtkranz und ein Hinweis, damit Legendäres auffällt */
function legFund(x,z,v){const p=new V3(x,ht(x,z)+.4,z);[0,4,7,12,16].forEach((h,i)=>tone('triangle',392*2**(h/12),392*2**(h/12),i*.09,.32,.07));flash(p,0xff8a2a,5,.6);addShake(.12);for(let i=0;i<3;i++)later.push({t:.05+i*.22,f:()=>{ring(x,z,3+i*1.6,0xffb35a,.7,true);spark(p,pick([0xff8a2a,0xffd23b,0xffe9a0]),16,5,{up:7,grav:7,life:1,size:.17})}});toast('★ Legendär: '+v.name,RC[3])}
function uHit(e,d,g){const U=P.U,Q=P.Q;if(Q.uB)return;Q.uB=1;const p=chest(e);
  if(U.neumann&&(Q.u_nN=(Q.u_nN||0)+1)>=12&&!(Q.u_nT>tA)){const r=RT.act.filter(r=>r&&!r.sk.aura&&r.t>.5).sort((a,b)=>b.t-a.t)[0];if(r){Q.u_nN=0;Q.u_nT=tA+3;r.t=0;uSag(r.sk.n+' bereit!','#7ad8ff');sfx('pick')}}
  if(U.knuth&&!(Q.u_kT>0)&&(Q.u_kN=(Q.u_kN||0)+1)>=40){Q.u_kN=0;Q.u_kT=5*U.knuth;uSag('Neues Kapitel!','#ffd23b');ring(P.x,P.z,3.5,0xffd23b,.6,true);sfx('lvl')}
  if(U.rsa&&!(e.u_rT>tA)&&!e.dead){e.u_rT=tA+.1;e.u_r=(e.u_r||0)+1;if(e.u_r>=5){e.u_r=0;later.push({t:.04,f:()=>{explodeAt(p,3.2,dmgOf(uG('area'),40*U.rsa),null,false,true);spark(p,0xffd23b,14,6,{life:.4,size:.15})}})}else spark(p.clone().setY(p.y+.8),0xffd23b,2,1,{grav:0,life:.4,size:.11})}
  if(U.lamarr&&g){const f=uFreq();if(f===0){if(!(e.u_lT>tA)){e.u_lT=tA+1;if(!e.dead)e.dots.push({dps:dmgOf(uG('fire'),9*U.lamarr),t:2})}elAn(e,['f'])}else if(f===1){e.slowT=Math.max(e.slowT,2);elAn(e,['k'])}else{if(!(Q.u_lT>tA)){Q.u_lT=tA+.7;chainFrom(e,1+P.chain,new V3(P.x,P.gy+1.2,P.z),uG(),13*U.lamarr)}elAn(e,['b'])}
    if(R()<.5)spark(p,[0xff8a2a,0x9fe3ff,0xffe27a][f],3,2,{life:.3,size:.12})}
  Q.uB=0}
function uKill(e){const U=P.U,Q=P.Q,p=chest(e);
  if(U.backus&&R()<.35*U.backus)later.push({t:.08,f:()=>{let b=null,bd=11;for(const o of nearList(p.x,p.z,11)){if(o.dead||o.nt)continue;const q=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(q<bd){bd=q;b=o}}if(b)chainFrom(b,2+P.chain,p,UG.chain,24)}});
  if(U.diffie&&(Q.u_dN=(Q.u_dN||0)+1)>=8){Q.u_dN=0;if(!(P.abT>0))P.abs=0;P.abs=Math.max(P.abs,MX()*.15*U.diffie);P.abT=8;ring(P.x,P.z,2.2,0x8ac8ff,.45,true);uSag('Schild!','#8ac8ff')}}
function uGold(o){const Q=P.Q;if(Q.u_gT>tA||state!=='play')return;const t=closest(16);if(!t)return;Q.u_gT=tA+.12;const b=bolt(TB.proj,t,18,'arcane',new V3(P.x,P.gy+1.2,P.z));b.chain=0;b.ret=0;spark(b.m.position,0xffd23b,6,2,{life:.3,size:.12})}
function uDash(){const U=P.U,f0=fwd2(),o0=new V3(P.x+f0.x*2.4,P.gy+.4,P.z+f0.z*2.4);
  if(U.dijkstra){const L=[];let c=o0;const frei=nearList(P.x,P.z,13).filter(e=>!e.dead&&!e.nt&&!e.sleep);while(L.length<5){let b=null,bd=12;for(const e of frei){if(L.includes(e))continue;const d=chest(e).distanceTo(c);if(d<bd){bd=d;b=e}}if(!b)break;L.push(b);c=chest(b)}
    if(L.length){zap([o0,...L.map(e=>chest(e))],0x5fe6c8,.09,.45);sfx('zap');for(const e of L){spark(chest(e),0x9dffe6,8,3,{life:.35,size:.13});hit(e,dmgOf(uG('area'),34),'#5fe6c8',null)}}}
  if(U.hoare){const f=fwd2();let n=0;inR(5,e=>{const p=e.g.position,s=(p.x-P.x)*-f.z+(p.z-P.z)*f.x>=0?1:-1;n++;hit(e,dmgOf(uG('area'),28),'#ffd08a',null);if(!e.dead&&!e.boss){p.x+=-f.z*s*3.4;p.z+=f.x*s*3.4;halt(e,.8)}spark(p.clone().setY(p.y+.6),0xffd08a,6,4,{life:.3,size:.13})});if(n){for(const s of [-1,1])for(let i=0;i<9;i++)spark(new V3(P.x+f.x*2-f.z*s*i*.4,P.gy+.5,P.z+f.z*2+f.x*s*i*.4),0xffd08a,2,1.5,{up:1,life:.45,size:.16});sfx('slash');addShake(.12)}}}
/* Strahl vor dir: Breite w, Länge l */
function uStrahl(l,w,dmg,col){const f=fwd2(),v0=2.2,m=new T.Mesh(BOX,ADD(col,.42)),i=new T.Mesh(BOX,ADD(0xfff3c0,.6)),y=P.gy+.75,L=l-v0;/* beginnt erst vor den Füßen, damit nichts blendet */for(const [o,b] of [[m,w*.4],[i,w*.13]]){o.position.set(P.x+f.x*(v0+L/2),y,P.z+f.z*(v0+L/2));o.rotation.y=Math.atan2(f.x,f.z);addFx(o,.5,(q,k)=>q.scale.set(b*k,b*k*.7,L),'mat');o.scale.set(b,b*.7,L)}for(let s=v0;s<l;s+=1.4)spark(new V3(P.x+f.x*s,y,P.z+f.z*s),0xffe07a,2,1.6,{up:1.5,life:.5,size:.13});ring(P.x+f.x*v0,P.z+f.z*v0,1.1,col,.35,true);
  sfx('zap');for(const e of nearList(P.x+f.x*l/2,P.z+f.z*l/2,l/2+3)){const dx=e.g.position.x-P.x,dz=e.g.position.z-P.z,v=dx*f.x+dz*f.z,q=Math.abs(dx*-f.z+dz*f.x);if(!e.dead&&v>0&&v<l+e.r&&q<w/2+e.r+.3){hit(e,dmg,'#ffe27a',uG('fire'));spark(chest(e),0xffe9a0,10,4,{life:.4,size:.14})}}}
function uTick(dt,moving){const U=P.U,Q=P.Q,nah=()=>closest(20);for(const k of ['u_kT','u_eT','u_zE','u_no'])if(Q[k]>0)Q[k]-=dt;
  if(U.zuse&&!(Q.u_zE>0)&&(Q.u_zT=(Q.u_zT??3)-dt)<=0){if(nah()){Q.u_zT=10;Q.u_zE=4;uSag('Relais Ein!','#9dff8a');ring(P.x,P.z,2.8,0x9dff8a,.5,true);sfx('lvl')}else Q.u_zT=.5}
  if(Q.u_zE>0&&R()<dt*20)spark(new V3(P.x+rand(-1.5,1.5),P.gy+.2,P.z+rand(-1.5,1.5)),0x9dff8a,1,.4,{up:3,grav:0,life:.4,size:.08});
  if(U.hamilton&&P.hp<MX()*.35)cool(dt);
  if(U.chen&&(Q.u_cT=(Q.u_cT||0)-dt)<=0){Q.u_cT=.25;let n=0;inR(6,()=>n++);Q.u_ch=Math.min(5,n)}
  if(U.weizenbaum)for(const b of eproj){const p=b.m.position;if(b.life>0&&!b.u_w&&Math.hypot(p.x-P.x,p.z-P.z)<1.9){b.u_w=1;if((Q.u_wN=(Q.u_wN||0)+1)%2)continue;b.life=0;const t=closest(20),q=bolt(TB.proj,t,34,'arcane',p.clone(),t?null:b.v.clone().negate());q.ret=0;q.chain=0;ring(P.x,P.z,1.6,0xdfe9ff,.3,true);spark(p,0xffffff,12,3,{life:.3,size:.12});sfx('zap')}}
  if(U.bernerslee&&(Q.u_bT=(Q.u_bT??2)-dt)<=0){const L=nearList(P.x,P.z,13).filter(e=>!e.dead&&!e.nt&&!e.sleep).sort((a,b)=>Math.hypot(a.g.position.x-P.x,a.g.position.z-P.z)-Math.hypot(b.g.position.x-P.x,b.g.position.z-P.z)).slice(0,6);if(L.length){Q.u_bT=8;uNetz={L,t:2.5,n:0};for(const e of L){halt(e,2.5);const q=e.g.position;ring(q.x,q.z,e.r+1.1,0x5fe08a,2.4,false)}sfx('nova')}else Q.u_bT=.5}
  if(uNetz){uNetz.t-=dt;const L=uNetz.L.filter(e=>!e.dead);if(uNetz.t<=0||!L.length)uNetz=null;else if((uNetz.n-=dt)<=0){uNetz.n=.16;const c=L.map(e=>chest(e));for(let i=0;i<c.length;i++){if(c.length>1)zap([c[i],c[i].clone().lerp(c[(i+1)%c.length],.5).setY(c[i].y-.25),c[(i+1)%c.length]],0x9dff8a,.09,.24);const q=c[i].clone();q.y=ht(q.x,q.z)+.1;zap([c[i],q.setX(q.x+rand(-.8,.8))],0x9dff8a,.04,.2)}}}
  if(U.sparck&&(Q.u_sT=(Q.u_sT??1)-dt)<=0){const L=nearList(P.x,P.z,20).filter(e=>!e.dead&&!e.nt&&!e.sleep).sort((a,b)=>b.hp-a.hp);if(L.length){Q.u_sT=6;const e=L[0];if(!(e.mkT>tA&&e.mkK>.4)){e.mkT=tA+6;e.mkK=.4}zap([new V3(P.x,P.gy+1,P.z),chest(e)],0xff8a8a,.05,.35);sfx('pick')}else Q.u_sT=.5}
  if(U.wirth&&moving&&P.y<=0&&(Q.u_iT=(Q.u_iT||0)-dt)<=0){let n=0;inR(3.6,e=>{n++;hit(e,dmgOf(uG('area'),20),'#ffd08a',null)});Q.u_iT=n?1:.6;if(n){ring(P.x,P.z,3.6,0xd8b070,.35,true);debris(new V3(P.x,P.gy+.1,P.z),0x8a7a5a,7,4);addShake(.07);sfx('fire')}}
  if(U.newton&&(Q.u_aT=(Q.u_aT??2)-dt)<=0){const e=nearList(P.x,P.z,18).filter(e=>!e.dead&&!e.nt&&!e.sleep).sort((a,b)=>b.hp-a.hp)[0];if(e){Q.u_aT=6;uApfel(e)}else Q.u_aT=.5}
  if(U.archimedes&&(Q.u_rT=(Q.u_rT??2)-dt)<=0){const f=fwd2(),e=nearList(P.x,P.z,15).find(e=>{const x=e.g.position.x-P.x,z=e.g.position.z-P.z,v=x*f.x+z*f.z;return !e.dead&&!e.nt&&!e.sleep&&v>0&&v<15&&Math.abs(x*-f.z+z*f.x)<1.6+e.r});if(e){Q.u_rT=5;uStrahl(16,2.4,dmgOf(uG('fire'),70),0xffd23b)}else Q.u_rT=.25}
  /* Faraday: Lichtkugeln */const n=U.faraday?1+nAu():0;while(uKug.length>n){const m=uKug.pop();scene.remove(m)}while(uKug.length<n){const m=new T.Group();m.add(glow(0x9fd8ff,1.7,.85),new T.Mesh(ORBG,mat(0xe8f6ff,1)));scene.add(m);uKug.push(m)}
  uKug.forEach((m,i)=>{const a=tA*2.6+i/n*TAU,x=P.x+Math.cos(a)*2.9,z=P.z+Math.sin(a)*2.9;m.position.set(x,ht(x,z)+1.1+.15*Math.sin(tA*5+i),z);for(const e of nearList(x,z,2.4))if(!e.dead&&!e.nt&&!(e.u_fT>tA)&&Math.hypot(e.g.position.x-x,e.g.position.z-z)<.7+e.r){e.u_fT=tA+.45;hit(e,dmgOf(uG('area'),16),'#9fd8ff',uG('chain'));zap([m.position.clone(),chest(e)],0xbfe6ff,.04,.15)}})}
const APFG=new T.SphereGeometry(.9,14,10),APFB=new T.SphereGeometry(.34,8,5);
function uApfel(e){const g=new T.Group(),k=new T.Mesh(APFG,mat(0xe23a2e)),s=new T.Mesh(BOX,mat(0x6a4326)),b=new T.Mesh(APFB,mat(0x5fc04a));k.scale.set(1,.92,1);s.scale.set(.12,.5,.12);s.position.y=1;b.scale.set(1.3,.35,.7);b.position.set(.4,1.12,0);b.rotation.z=.4;g.add(k,s,b);const p=e.g.position,t=.85;ring(p.x,p.z,2.4,0xff6a5a,t,false);
  addFx(g,t,(o,k)=>{if(!e.dead)o.userData.p={x:p.x,z:p.z};const q=o.userData.p||{x:p.x,z:p.z};o.position.set(q.x,ht(q.x,q.z)+.8+k*k*0+k*14*(.35+.65*k),q.z);o.rotation.set(k*3,k*5,0)},true);
  later.push({t,f:()=>{const q=g.userData.p||p,v=new V3(q.x,ht(q.x,q.z)+.4,q.z);ring(q.x,q.z,2.6,0xffb0a0,.4,true);debris(v,0xe23a2e,12,6);spark(v,0xfff0c0,12,5,{life:.4,size:.14});addShake(.16);sfx('fire');inR(2.4,o=>{hit(o,dmgOf(uG('area'),85),'#ff9a8a',null);if(!o.dead)halt(o,1)},q.x,q.z)}})}
/* Zustand legendärer Teile in einer Zeile über der Lebensleiste */
function uBuf(){const o=[],sum=P.dmgQ?P.dmgQ.reduce((s,q)=>s+q.d*q.t/5,0):0;if(P.U.merkle)o.push('Kette '+(P.mkN||0)+(P.mkN?': +'+3*P.mkN+' %':''));if(P.U.babbage)o.push('Schwungrad '+(P.babV>0?'+'+Math.round(60*P.babV):'−25')+' %');
  if(P.U.cerf&&sum>=1)o.push('Noch unterwegs: '+Math.round(sum)+' Schaden');if(P.U.hollerith)o.push('Zählwerk '+(P.hoN||0)+' / 12');if(P.Q.u_zE>0)o.push('Relais Ein: doppeltes Tempo · '+Math.ceil(P.Q.u_zE)+' s');if(P.U.knuth)o.push(P.Q.u_kT>0?'Neues Kapitel: doppelter Schaden · '+Math.ceil(P.Q.u_kT)+' s':'Lehrbuch '+(P.Q.u_kN||0)+' / 40');if(P.U.lamarr)o.push('Frequenz: '+['Feuer','Kälte','Blitz'][uFreq()]);if(P.Q.u_no>0)o.push('Energie gespeichert: nächster Angriff ×3');if(P.U.euklid&&P.Q.u_eT>0)o.push('Schritt '+P.Q.u_eN+': +'+25*P.Q.u_eN+' %');if(P.U.gray)o.push(P.hp>MX()*.8?'Transaktion +'+50*P.U.gray+' %':'Transaktion −15 %');if(P.Q.lad>0)o.push('Ladung '+P.Q.lad+' / 10');if(P.T.zen&&nAu())o.push(P.Q.ruh>4?'Ruhe: Auren doppelt':'Ruhe in '+Math.ceil(4-P.Q.ruh)+' s');if(P.Q.vorT>0)o.push('Vorbereitet +50 % · '+Math.ceil(P.Q.vorT)+' s');if(P.Q.fla>0)o.push('Flammengestalt '+Math.ceil(P.Q.fla)+' s');if(P.Q.gen>0)o.push('Geniestreich '+Math.ceil(P.Q.gen)+' s');if(P.K.iron7&&P.Q.uns>0)o.push('Stehaufmännchen wieder in '+Math.ceil(P.Q.uns)+' s');if(P.K.blade8&&P.Q.mei)o.push('Schwertmeister +'+4*P.Q.mei+' %');if(P.K.reaper4&&zone.wis)o.push('Wissen +'+10*Math.min(5,zone.wis)+' %');weBuf(o);return o.join('   ')}
function uniqTick(dt,moving){P.metT-=dt;aimM.visible=false;uTick(dt,moving);
  if(P.U.babbage)P.babV=moving?Math.min(1,(P.babV||0)+dt/3):Math.max(0,(P.babV||0)-dt*2);
  if(P.U.engelbart){const e=P.aimE=aimEnemy();if(e){aimM.visible=true;aimM.position.set(e.g.position.x,e.g.position.y+.12,e.g.position.z);aimM.scale.setScalar(e.r+.6);aimM.rotation.z=tA*1.5}}
  if(P.U.lamport&&(P.laT=(P.laT===undefined?3:P.laT)-dt)<=0){const L=nearList(P.x,P.z,14);if(L.length){P.laT=10/P.U.lamport;for(const e of L)e.slowT=Math.max(e.slowT,4);ring(P.x,P.z,14,0x9fc8ff,.7,true)}else P.laT=1}
  if(P.dmgQ&&P.dmgQ.length){for(const q of P.dmgQ){P.hp-=q.d/5*Math.min(dt,q.t);q.t-=dt}P.dmgQ=P.dmgQ.filter(q=>q.t>0);if(P.hp<=0){fallen();if(state!=='play')return}}
  P.cofT-=dt;P.erT-=dt;thornM.visible=!!P.U.hamming;
  if(P.U.hamming){const rr=4.5;thornM.position.set(P.x,P.gy+.14,P.z);thornM.scale.setScalar(rr*(1+Math.sin(tA*5)*.04));
    if((P.thT=(P.thT||0)-dt)<=0){P.thT=.5;for(const e of nearList(P.x,P.z,rr+2))if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<rr+e.r){damage(e,MX()*.04*LV(),'#9dff8a');spark(chest(e),0x9dff8a,2,2,{life:.25,size:.09})}}}
  if((P.U.bresenham||P.Q.spur>0)&&moving&&P.y<=0){const l=trails[trails.length-1];if(!l||Math.hypot(l.x-P.x,l.z-P.z)>1.3){const m=new T.Mesh(TRG,ADD(0xff6a1a,.5));m.material.depthTest=false;m.renderOrder=2;m.rotation.x=-Math.PI/2;m.position.set(P.x,P.gy+.09,P.z);scene.add(m);trails.push({x:P.x,z:P.z,t:P.Q.spur>0?4:2.5,d:P.Q.spur>0?26:9,tick:.1,m})}}
  for(const t of trails){t.t-=dt;t.m.material.opacity=Math.min(.5,t.t*.5);if(R()<dt*6)spark(new V3(t.x+rand(-.8,.8),t.m.position.y+.1,t.z+rand(-.8,.8)),pick([0xff8a2a,0xffc04a,0xff4a1a]),1,.6,{up:2.5,grav:-1,life:.6,size:.12});
    if((t.tick-=dt)<=0){t.tick=.5;for(const e of nearList(t.x,t.z,3))if(!e.dead&&!(e.trT>tA)&&Math.hypot(e.g.position.x-t.x,e.g.position.z-t.z)<1.15+e.r){e.trT=tA+.45;hit(e,dmgOf(UG.fire,t.d),'#ffb35a',null)}}}
  if(trails.length&&trails[0].t<=0){scene.remove(trails[0].m);trails[0].m.material.dispose();trails.shift()}
}
function update(dt){
  tA+=dt;if((saveT+=dt)>10){saveT=0;save()}
  if(held('lookL'))P.yaw+=2.4*dt;if(held('lookR'))P.yaw-=2.4*dt;if(held('lookU'))P.pitch=Math.min(1.45,P.pitch+1.5*dt);if(held('lookD'))P.pitch=Math.max(-1.45,P.pitch-1.5*dt);
  if(PAD.lx||PAD.ly){P.yaw-=PAD.lx*dt;P.pitch=clamp(P.pitch-PAD.ly*dt,-1.45,1.45)}
  const f=laufF(),r=laufR();
  const mx=-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r,mz=-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r,ml=Math.hypot(mx,mz),sp=P.spd*(segOn('eile')?1.2:1)*(1+P.G.spd/100)*(P.swT>0?1+P.X.kS:1)*(P.X.rG&&low()?1+P.X.rG:1)*(P.whirlT>0?.7:1)*(P.tuT>0?1.25:1)*(1+P.X.auT*nAu()/2)*(1+(P.SG?P.SG.lauf:0))*(P.Q.vsp>0?1.4:1)*(P.Q.flT>0?1+P.X.tV:1)*(P.chill>0?.6:1)*SERV[SER.st];P.chill-=dt;serTick(dt);
  if(P.leap)leapTick(dt);else if(P.dashT>0){P.dashT-=dt;P.x+=P.dx*dt;P.z+=P.dz*dt}else if(ml>0){const v=sp*Math.min(1,ml)/ml*dt;P.x+=mx*v;P.z+=mz*v;P.bob+=dt*11*Math.min(1,ml)}
  weJump();if(!P.leap){const y0=P.y;P.vy-=22*dt;P.y=Math.max(0,P.y+P.vy*dt);if(y0>0&&P.y<=0)weLand();pushOut(P,.45)}P.gy=ht(P.x,P.z);const sk=shake*shake;shake=Math.max(0,shake-dt*2.2);
  cam.position.set(P.x+(R()-.5)*sk,P.gy+1.6+P.y+Math.sin(P.bob)*.05+(R()-.5)*sk*.8,P.z+(R()-.5)*sk);cam.rotation.set(P.pitch+(R()-.5)*sk*.05,P.yaw,0);cam.updateMatrixWorld();updView();
  P.hp=Math.min(MX(),P.hp+REG()*dt);P.inv-=dt;DASH.t-=dt;FL.t-=dt;
  // Skills
  atkTick(dt);talTick(dt);ascTick(dt,ml>0||P.dashT>0);
  for(const rt of RT.act)if(rt)rt.t-=dt*(P.Q.gen>0?3:1)*weTempo()*(1+.3*auP('cache'));
  if(P.K.frost&&(P.frostT-=dt)<=0){P.frostT=4;SKF.nova(DEFG)}
  if(P.whirlT>0){P.whirlT-=dt;whirlM.visible=true;whirlM.position.set(P.x,P.gy+.45,P.z);whirlM.rotation.y+=dt*18;{const a=whirlM.rotation.y;for(const sg of [1,-1])spark(new V3(P.x+Math.cos(a)*1.4*sg,P.gy+.45,P.z-Math.sin(a)*1.4*sg),0xdfe6ff,1,.5,{grav:0,life:.22,size:.07})}
    if((P.whirlTick-=dt)<=0){P.whirlTick=.25;const g=P.whirlG,rr=2.8*g.m.area*AR();for(const e of enemies)if(Math.hypot(e.g.position.x-P.x,e.g.position.z-P.z)<reach(e,rr))hit(e,dmgOf(g,15),'#fff',g);sfx('slash')}}
  else whirlM.visible=false;
  uniqTick(dt,ml>0||P.dashT>0);
  auraTick(dt);
  for(const rn of rains){rn.t-=dt;rn.acc+=dt;const g=rn.g,rr=5*g.m.area*AR();
    while(rn.acc>.08){rn.acc-=.08;for(let k=0;k<1+g.m.proj*.5;k++){const a=R()*TAU,d=Math.sqrt(R())*rr,x=rn.p.x+Math.cos(a)*d,z=rn.p.z+Math.sin(a)*d;
      const m=new T.Mesh(BOX,ARRM);m.scale.set(.06,.9,.06);const gy=ht(x,z);addFx(m,.15,(o,kk)=>o.position.set(x,gy+.45+kk*8,z),true);
      later.push({t:.15,f:()=>{spark(new V3(x,gy+.15,z),0x9dff8a,3,2,{life:.25,size:.09});for(const e of enemies)if(Math.hypot(e.g.position.x-x,e.g.position.z-z)<1.1+e.r)hit(e,dmgOf(g,16),'#9dff8a',g)}})}}}
  rains=rains.filter(r=>r.t>0);
  for(const o of orbs){o.m.position.addScaledVector(o.v,dt);o.m.position.y=ht(o.m.position.x,o.m.position.z)+1.3+Math.sin(tA*4)*.1;o.life-=dt;o.m.rotation.y+=dt*4;if(R()<.5)spark(o.m.position,0xbfe6ff,1,1.5,{grav:0,life:.3,size:.08});
    if((o.tick-=dt)<=0){o.tick=.3;const g=o.g,rr=5*g.m.area*AR(),p=o.m.position;
      enemies.filter(e=>!e.dead&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<rr).sort((a,b)=>Math.hypot(a.g.position.x-p.x,a.g.position.z-p.z)-Math.hypot(b.g.position.x-p.x,b.g.position.z-p.z))
        .slice(0,4+g.m.chain+P.chain).forEach(e=>{beam(p.clone(),chest(e),0xbfe6ff);hit(e,dmgOf(g,16),'#bfe6ff',g)});sfx('zap')}}
  if(P.pauseT>0)P.pauseT-=dt;if(fields.length)updFields(dt);updZauber(dt);
  for(const t of towers){t.life-=dt;if((t.tick-=dt)<=0){t.tick=.55/t.gg.m.rate;const p=t.g.position;const ts=[];for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z);if(d<18)ts.push([d,e])}
    ts.sort((a,b)=>a[0]-b[0]);for(const [,e] of ts.slice(0,1+Math.max(0,t.gg.m.proj)))bolt(t.gg,e,17,'arcane',new V3(p.x,p.y+2.4,p.z))}}
  towers=towers.filter(t=>{if(t.life>0)return true;scene.remove(t.g);puff(t.g.position.clone().setY(t.g.position.y+1),0x3fe0b0,2,.3);return false});
  orbs=orbs.filter(o=>{if(o.life>0)return true;scene.remove(o.m);return false});
  for(const l of later)if((l.t-=dt)<=0)l.f();later=later.filter(l=>l.t>0);
  updVM(dt);
  if(buddy)updBuddy(dt);for(let k=0;k<mins.length;k++)updMin(mins[k],k,dt);
  // Kampagne
  if(phase==='zone'&&!enc&&done>=zone.shr.length&&tA>2.5){phase='boss';const big=zone.arena||!!run.atlas,e=spawn('brute',2,big?'act':'mini',{x:zone.wx,z:zone.wz});e.g.position.set(zone.wx,ht(zone.wx,zone.wz),zone.wz);
    /* Auftritt: Der Boss kracht von oben in die Arena und brüllt */if(big){bossIn(e);if(raidOn())raidInit(e)}
    banner(big?e.bn:e.bn+' erscheint',big?'Achte auf die Markierungen am Boden und weiche aus':'Der Wächter wartet am Ende des Gebiets (roter Punkt auf dem Radar)')}
  if(enc&&enc.wa){wachtTick(dt);if(state!=='play')return hud()}
  else if(enc&&enc.active&&enc.mobs.every(m=>m.dead)){waveCleared();return hud()}
  if(enc)enc.ring.rotation.z+=dt*.3;if(wegOn()){wegTick(dt);if(state!=='play')return hud()}if(liveOn()){liveTick(dt);if(state!=='play')return hud()}
  if(raid){raidTick(dt);if(state!=='play')return hud()}
  if(shd){pzTick(dt);if(state!=='play')return hud()}
  if(evt){evTick(dt);if(state!=='play')return hud()}
  // Gegner
  for(const e of enemies){if(e.dead)continue;const p=e.g.position,/* Spiegelbild in der Nähe: Gegner laufen dorthin statt zu dir */lu=!!lure&&!e.boss&&!e.thief&&Math.hypot(lure.x-p.x,lure.z-p.z)<13,/* Schrein verteidigen: Sie wollen zum Schrein, außer du stehst dicht bei ihnen */sz=!lu&&e.wz&&!!enc&&!!enc.wa&&Math.hypot(P.x-p.x,P.z-p.z)>4,tx=lu?lure.x:sz?enc.x:P.x,ty=lu?lure.y:sz?ht(enc.x,enc.z):P.gy,tz=lu?lure.z:sz?enc.z:P.z,dx=tx-p.x,dz=tz-p.z,d=Math.max(.1,Math.hypot(dx,dz)-(sz?1:0))||1,es=e.spd*(e.slowT>0?.4:e.kuT>tA?.75:1)*(d<7&&petOn('motte')>=4?.8:1);let move=true;
    if(e.sleep){if(d<13||e.hp<e.max){for(const m of enemies)if(m.pk===e.pk)m.sleep=0}else{e.slowT-=dt;continue}}
    /* wartende Kopien stehen still */if(e.wart){e.g.rotation.y=Math.atan2(dx,dz);bossPose(e,dt,0,false);e.slowT-=dt;continue}
    if(e.aff){if(e.fireT!==undefined&&(e.fireT-=dt)<=0){e.fireT=1.1;hazard(p.x,p.z,1.5,4,e.dmg*.9,0xff5a1a)}
      if(e.aff.includes('frostig')&&d<4&&!lu)P.chill=.3;
      if(e.sumT!==undefined&&(e.sumT-=dt)<=0){e.sumT=7;if(enemies.length<160)for(let i=0;i<2;i++)spawn('imp',0,false,{x:p.x,z:p.z});burst(chest(e),0xc58bff,10,3)}}
    if(e.art){artNeu(e,d);if(e.schw&&e.schw<=tA){e.schw=0;artFarbe(e)}if(!(e.stopT>0)||e.tarn||e.zu===1&&e.nt){if(e.art.tick(e,dt,d,dx,dz,es))move=false}}
    if(e.lbl&&!e.boss)e.lbl.visible=d>6;if(e.stopT>0){e.stopT-=dt;move=false;e.atk=Math.max(e.atk,.3)}if(e.bugT>0)e.bugT-=dt;
    if(e.boss){const hp=e.hp/e.max,ph=e.boss==='mini'?0:hp>.66?0:hp>.33?1:2;if(!raid)$('bossbar').firstElementChild.style.transform=`scaleX(${Math.max(0,hp)})`;
      if(e.immT>0)e.immT-=dt;
      if(ph>e.ph){e.ph=ph;bossStop(e);e.castT=1.3;e.bt=.3;e.immT=1.3;e.forceK=pick(BOSSKIT[A][ph]);e.cast={k:'phase',t:0,hits:[],end:.9};bossAura(e);roar();spikes([...Array(12).keys()].map(i=>[p.x+Math.sin(i/12*TAU)*4,p.z+Math.cos(i/12*TAU)*4,2]),AREAS[A].cry);ring(p.x,p.z,10,0xff6a5e,.6,true);flash(chest(e),0xff6a5e,3,.5);addShake(.25);sfx('nova');if(raid)raidPh(e);else pzStart(e)}if(e.stunT>0)e.stunT-=dt;
      if(e.rush){const k=Math.min(1,dt/Math.max(dt,e.rush.t));p.x+=(e.rush.x-p.x)*k;p.z+=(e.rush.z-p.z)*k;if((e.rush.t-=dt)<=0)e.rush=null;move=false}
      if(e.castT>0){e.castT-=dt;move=false}else if((e.bt-=dt*(shd?shWart():raid&&raid.e===e&&e.immT>1e6?.5:1))<=0){bossAct(e,shd?null:e.forceK);if(!shd)e.forceK=null}if(shd&&shd.e===e)move=false}
    if(e.thief){evThief(e,dt,d,es);if(e.dead)continue;move=false;e.atk=1}
    if(e.D.ranged&&d<13){move=d>9;if((e.atk-=dt)<=0){e.atk=2.4;if(sz)wachtHit(e);const m=new T.Mesh(BOLTG.foe,BVM);m.add(gsp(GE,1.9));m.position.copy(chest(e));m.lookAt(tx,ty+1.2,tz);scene.add(m);e.atkA=.35;
      eproj.push({m,v:new V3(tx,ty+1.2,tz).sub(m.position).normalize().multiplyScalar(10),life:3,dmg:e.dmg})}}
    if(move&&d>e.kd){p.x+=dx/d*es*dt;p.z+=dz/d*es*dt;
      /* Bosse und Schrein-Wächter bleiben nicht an Felsen hängen: Wer eine Sekunde lang nicht vorankommt, geht kurz hindurch */if((e.boss||e.st)&&d>e.kd+1&&(e.sT=(e.sT||0)+dt)>1){if(e.sP&&Math.hypot(p.x-e.sP[0],p.z-e.sP[1])<es*.3)e.thru=1.6;e.sP=[p.x,p.z];e.sT=0}}
    if(e.thru>0)e.thru-=dt;
    /* Akt-Bosse schlagen im Nahkampf seltener und schwächer zu: gefährlich sind ihre angekündigten Angriffe */
    if(!e.D.ranged&&(e.atk-=dt)<=0&&d<e.kd+.35&&(lu||sz||P.y<1.2)&&!(e.boss&&e.boss!=='mini'&&(e.castT>0||shd))){const ab=e.boss&&e.boss!=='mini';e.atk=ab?1.6:1;if(sz)wachtHit(e);else if(lu)spark(new V3(tx,ty+1.2,tz),0xbfd4ff,5,2.5,{life:.3,size:.1});else hurt(e.dmg*(ab?.6:1),e)}
    e.g.rotation.y=e.thief?e.dir:e.cast&&e.cast.rot!==undefined?e.cast.rot:Math.atan2(dx,dz);if(e.boss)bossPose(e,dt,move?es:0,d<e.kd+.6);
    const far=!e.boss&&!e.art&&d>(e.lodOn?26:30);if(far!==!!e.lodOn){e.lodOn=far;for(const c of e.g.children)if(c!==e.lbl)c.visible=c===e.lo?far:!far}
    if(e.art){if(e.type==='klammerling'){e.anim+=dt*es*2.8;const sw=move?Math.sin(e.anim)*.7:0;e.legs[0].rotation.x=sw;e.legs[1].rotation.x=-sw;e.arms[0].rotation.x=e.D.arms-sw*.5;e.arms[1].rotation.x=e.D.arms+sw*.5;e.body.position.y=Math.abs(sw)*.08}else e.art.an(e,dt,d,move?es:0)}
    else if(!far&&!e.boss&&(d<6||inView(p,e.h))){e.anim+=dt*es*2.8;const sw=Math.sin(e.anim)*.7,hi=e.atkA>0?-(e.atkA-=dt)*2.6:e.castT>0?Math.min(1,e.castT*3)*(-2.5-e.D.arms):!e.D.ranged&&d<e.kd+.6&&e.atk>.55?-Math.sin((1-Math.min(1,e.atk))/.45*Math.PI)*1.5:0;e.legs[0].rotation.x=sw;e.legs[1].rotation.x=-sw;e.arms[0].rotation.x=e.D.arms+sw*.4+hi;e.arms[1].rotation.x=e.D.arms-sw*.4+hi;
      e.body.position.y=Math.abs(sw)*.07*e.sv;e.body.rotation.z=sw*.07;e.body.rotation.x=hi<0?-hi*.06:0}
    if(e.hitT>0||e.fl){e.hitT-=dt;e.g.scale.setScalar((e.sk||1)*(1+Math.max(0,e.hitT)*1.3));const on=e.hitT>0;if(on!==e.fl){e.fl=on;e.pm.forEach(m=>{if(on){m.material=EHIT}else m.material=e.mat||EMAT})}}
    if(e.dots.length){let s=0,h=0;for(const o of e.dots){const x=Math.min(dt,o.t);o.t-=dt;s+=o.dps*x;if(o.heal)h+=o.dps*x*o.heal}e.dots=e.dots.filter(o=>o.t>0);
      if(e.art||e.lnk>tA)s*=artK(e);s=e.immT>0?0:e.thief?Math.min(s,e.max*.06*dt):gate(e,s);e.hp-=s;e.dotN+=s;P.hp=Math.min(MX(),P.hp+h);if((e.dotT-=dt)<=0){e.dotT=.5;if(e.dotN>=1)dmgNum(chest(e).setY(e.g.position.y+e.h),Math.round(e.dotN),'#ff9a5a',14);e.dotN=0;if(R()<.5)burst(chest(e),0xff8a2a,1,1)}
      if(e.hp<=0)kill(e)}
    e.slowT-=dt;e.bladeT-=dt}
  gridBuild();
  for(const e of enemies){if(e.dead)continue;const a=e.g.position,ra=e.r;near(a.x,a.z,3.4,o=>{if(o.id<=e.id)return;const b=o.g.position,dx=b.x-a.x,dz=b.z-a.z,m=ra+o.r;
    if(Math.abs(dx)>m||Math.abs(dz)>m)return;const d=Math.hypot(dx,dz);if(d<m&&d>1e-4){const pu=(m-d)/2/d;a.x-=dx*pu;a.z-=dz*pu;b.x+=dx*pu;b.z+=dz*pu}})}
  /* im Sprung fliegt man über Gegner hinweg, statt sie vor sich herzuschieben */if(!P.leap)for(const e of enemies){if(e.dead)continue;const p=e.g.position,dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz);if(d<e.kd){if(d<1e-3){p.x+=e.kd;continue}const k=e.kd/d;p.x=P.x+dx*k;p.z=P.z+dz*k}}
  {let bn=0;const BM=blobs.instanceMatrix.array;const put=(x,y,z,sz)=>{const o=bn*16;BM.fill(0,o,o+16);BM[o]=sz;BM[o+5]=1;BM[o+10]=sz;BM[o+12]=x;BM[o+13]=y+.06;BM[o+14]=z;BM[o+15]=1;bn++};
    for(const e of enemies){const p=e.g.position;if(e.thru>0){p.x=clamp(p.x,-AX,AX);p.z=clamp(p.z,-AZ,AZ)}else pushOut(p,e.r);if(e.boss&&FLAT){/* in der Arena nie zwischen die Randfelsen */p.x=clamp(p.x,4.6-AX,AX-4.6);p.z=clamp(p.z,4.6-AZ,AZ-4.6)}p.y=ht(p.x,p.z)+(e.hop||0);if(!e.dead&&bn<SHN-1&&Math.abs(p.x-P.x)<40&&Math.abs(p.z-P.z)<40)put(p.x,p.y-(e.hop||0),p.z,e.r*3.2)}
    for(const s of scars){s.t-=dt;if(bn<SHN-1&&s.t>0)put(s.x,ht(s.x,s.z)+.01,s.z,s.s*Math.min(1,s.t/s.max*3))}scars=scars.filter(s=>s.t>0);
    if(buddy)put(buddy.g.position.x,buddy.g.position.y,buddy.g.position.z,1.6);blobs.count=bn;blobs.instanceMatrix.needsUpdate=true}
  blades.forEach((b,i)=>{const a=tA*3.2+i/blades.length*TAU;const gr=P.K.blade6?2:1,br=gr>1?3:2.4;b.scale.set(.9*gr,.12*gr,.25*gr);b.position.set(P.x+Math.cos(a)*br,P.gy+1,P.z+Math.sin(a)*br);b.rotation.y=-a;
    for(const e of enemies)if(!e.dead&&e.bladeT<=0&&Math.hypot(e.g.position.x-b.position.x,e.g.position.z-b.position.z)<e.r+.6*gr){e.bladeT=.35;damage(e,dmgOf({m:DEFG.m,sk:{tags:['melee']}},14)*1.5*gr,'#e8e8ff')}});
  // Geschosse
  for(const b of bolts){let bt=dt;/* Zielhilfe: selbst geschossene Pfeile und Zauber lenken zum anvisierten Gegner nach und fliegen nicht über ihn hinweg */if(b.zi){const w=chest(b.zi).sub(b.m.position);bt=Math.min(dt,w.length()/b.sp);if(b.zi.dead||b.hit.has(b.zi)||w.dot(b.v)<=0)b.zi=null;else{const nh=8+70/Math.max(1,w.length());b.v.lerp(w.normalize().multiplyScalar(b.sp),Math.min(1,dt*nh)).normalize().multiplyScalar(b.sp);aimB(b)}}b.m.position.addScaledVector(b.v,bt);b.life-=dt;if(!b.blade)b.m.rotateZ(dt*9);const p=b.m.position;if(R()<(b.ar?.35:.75))spark(p,b.k==='fire'?pick([0xff8a2a,0xffc04a]):b.ar?0xd9ffc8:b.k==='wurm'?0xc6ff4a:0xb07bff,1,.5,{grav:b.k==='fire'?-2:0,life:.3,size:b.k==='fire'?.17:.1});
    if(b.k==='fire'){let boom=p.y<ht(p.x,p.z)+.15||b.life<=0;if(!boom)for(const e of nearList(p.x,p.z,3))if(!e.dead&&p.y-e.g.position.y<e.h+.3&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<e.r+.4){boom=true;break}
      if(boom){explodeAt(p.clone(),2.6*b.g.m.area*(b.fl||1)*AR(),b.dmg,b.g,true);b.life=0}continue}
    for(const e of nearList(p.x,p.z,3)){if(e.dead||b.hit.has(e))continue;if(p.y-e.g.position.y<e.h+.2&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<e.r+.3){b.hit.add(e);if(b.fern){b.dmg*=1+Math.min(1,Math.hypot(p.x-P.x,p.z-P.z)/16);b.fern=0}/* erst anstecken, dann treffen: So springt der Wurm auch weiter, wenn schon der Treffer tötet */if(b.k==='wurm')infect(e,b.g,0,b.dmg*2.75);hit(e,b.dmg*(b.own&&b.hit.size>b.own&&!P.K.ziel6?XTRA:1),b.k==='wurm'?'#c6ff4a':'#e0c8ff',b.g);burst(p,b.k==='wurm'?0xc6ff4a:0xc58bff,3,2);
      if(b.split){b.split=0;const y=Math.atan2(-b.v.x,-b.v.z);for(const a of [-.5,0,.5]){const s=bolt(b.g,null,1,'arrow',p.clone(),new V3(-Math.sin(y+a),0,-Math.cos(y+a)));s.dmg=b.dmg*.4;s.hit.add(e);s.life=.45;s.m.scale.multiplyScalar(.7)}}
      if(P.K.storm&&R()<.12)chainFrom(e,3,p.clone(),DEFG,20);
      if(b.chain>0){let nx=null,nd=10;for(const o of enemies){if(o.dead||b.hit.has(o))continue;const dd=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(dd<nd){nd=dd;nx=o}}
        if(nx){b.chain--;b.v=chest(nx).sub(p).normalize().multiplyScalar(b.sp);aimB(b);b.life=1;break}}
      if(b.pierce--<=0){b.life=0;break}}}}
  bolts=bolts.filter(b=>{if(b.life>0)return true;
    if(b.ret){b.ret=0;if(P.T.bumerang&&!P.U.mccarthy){b.dmg*=XTRA;b.own=0}const p=b.m.position,t=new V3(P.x,P.gy+1.1,P.z).sub(p),d=t.length();if(d>2){b.v=t.normalize().multiplyScalar(b.sp);b.life=d/b.sp;b.hit=new Set();b.pierce=99;b.chain=0;aimB(b);return true}}
    scene.remove(b.m);return false});
  for(const b of eproj){b.m.position.addScaledVector(b.v,dt);b.life-=dt;b.m.rotateZ(dt*7);const p=b.m.position;if(R()<.4)spark(p,0x7dff7a,1,.5,{grav:0,life:.3,size:.09});if(Math.hypot(p.x-P.x,p.z-P.z)<.6&&p.y<P.gy+1.9+P.y&&p.y>P.gy+P.y-.3){hurt(b.dmg,null,['schuss']);b.life=0}}
  eproj=eproj.filter(b=>{if(b.life>0)return true;scene.remove(b.m);return false});
  enemies=enemies.filter(e=>!e.dead);
  for(const h of hz){if(h.own&&h.own.dead){h.own=null;h.dmg=0;h.t=Math.min(h.t,.05)}h.t-=dt;const k=Math.max(0,h.t/h.max);
    if(h.tele){/* Streifen füllen sich vom Boss aus nach vorn, Ringe werden kräftiger. Kurz vor dem Einschlag blitzt die Fläche hell auf. */
      if(h.shape==='o')h.fill.material.opacity=.08+.65*(1-k);else{if(h.shape!=='r')h.fill.scale.setScalar(1-k);else if(h.mid===2)h.fill.scale.setScalar(1-k);else if(h.mid)h.fill.scale.set(1-k,1,1);else{h.fill.scale.set(1,1-k,1);h.fill.position.z=-h.b/2*k}h.fill.material.opacity=h.t<.35?.8:.5}
      h.em.opacity=h.t<.35?1:.6+.4*Math.sin(tA*13);if(h.t<.16&&!h.wh){h.wh=1;h.fill.material.color.setHex(0xffc8dc)}
      if(h.fall){h.fall.visible=h.t<.8;h.fall.position.y=.5+h.t*24;h.fall.rotation.y+=dt*6}
      if(h.safeM)h.safeM.visible=!hz.some(o=>o!==h&&o.tele&&o.t>0&&o.t<h.t&&Math.hypot(o.x-h.x,o.z-h.z)<1&&(o.shape==='c'||o.shape==='o'&&o.b<h.b));
      if(h.t<=0){if(h.dmg&&inTele(h)){P.lastHit=h.k;hurt(h.dmg,null,[h.sm||!h.k?'a_':'k_'+h.k,h.own])}if(h.dmg&&!h.sm)bossHit(h);const q=new V3(h.x,ht(h.x,h.z)+.3,h.z);spark(q,0xff4f8a,h.sm?10:h.shape==='c'?16:26,h.sm?4:6,{life:.4});debris(q,0x4a3a30,8,h.sm?4:6);if(h.sm){if(h.dmg&&h.shape==='c')ring(h.x,h.z,h.a*1.2,0xff7aa8,.3,true)}else{flash(q,0xff3f7a,2.5,.3);addShake(.1)}}}
    else{h.m.material.opacity=.45*Math.min(1,k*3);if(R()<.2){const a=R()*TAU,d=R()*h.r*.8;spark(new V3(h.x+Math.cos(a)*d,h.m.position.y,h.z+Math.sin(a)*d),h.col||0xff7a2a,1,.6,{up:2,grav:-1,life:.6,size:.1})}if(P.y<.4&&Math.hypot(P.x-h.x,P.z-h.z)<h.r)hurtDot(h.dps*dt)}}
  hz=hz.filter(h=>{if(h.t>0)return true;scene.remove(h.m);h.m.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});return false});
  // Beute
  for(const o of drops){const p=o.m.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz)||1;o.m.rotation.y+=dt*3;p.y=ht(p.x,p.z)+.5+Math.sin(tA*4+p.x)*.12;
    const big=o.kind==='item'||o.kind==='gem'||o.kind==='orb'||o.kind==='scr';
    if(!big&&d<P.magnet){const s=(14+(P.magnet-d)*4)*dt;p.x+=dx/d*s;p.z+=dz/d*s}
    if(d<(big?1.3:.8))grab(o)}
  drops=drops.filter(o=>{if(!o.got)return true;scene.remove(o.m);return false});
  {let best=null,bd=7;for(const o of drops)if(o.kind==='item'){const d=Math.hypot(P.x-o.m.position.x,P.z-o.m.position.z);if(d<bd){bd=d;best=o}}
    const lt=$('loottip');if(best){const it=best.v;lt.hidden=false;lt.innerHTML=`<b style="color:${RC[it.rar]}">${esc(it.name)}</b> · ${esc(SLOTS[it.slot][0])}<br>`+(uE(it)?`<span class="ue">★ ${esc(klein()?kinD(uE(it)):uE(it))}</span><br>`:'')+cmpHtml(cmpTxt(it))}else lt.hidden=true}
  let touch=null;for(const s of shrines){s.top.rotation.y+=dt*2;s.top.position.y=1.7+Math.sin(tA*3)*.15;if(Math.hypot(P.x-s.x,P.z-s.z)<1.7)touch=s}
  if(portal){portal.ring.rotation.z+=dt*2;if(R()<.6){const a=R()*TAU;spark(new V3(portal.x+Math.cos(a)*1.5,portal.g.position.y+1.9+Math.sin(a)*1.5,portal.z),0xffffff,1,.6,{grav:0,life:.5,size:.1})}portal.age=(portal.age||0)+dt;if(Math.hypot(P.x-portal.x,P.z-portal.z)<1.8&&portal.age>2.5&&!later.length)return usePortal()}
  if(touch&&!enc){scene.remove(touch.g);shrines.splice(shrines.indexOf(touch),1);hud();return touch.kind==='asc'?kamOn()?masterStart(run.atlas.kam):openQuiz('asc'):touch.kind==='code'?openCode(touch.x,touch.z,touch.si):startEnc(touch.x,touch.z,touch.si)}
  if(C.xp>=nextXp(C.lvl))levelUp();
  if((hudT-=dt)<=0){hudT=.08;hud();radar()}
}
function common(dt,clock){
  updPool(SPK,dt);updPool(DEB,dt);
  for(const f of FLASH){if(f.t>0){f.t-=dt;f.l.intensity=f.i*Math.max(0,f.t/f.max)}else f.l.intensity=0}
  for(const f of fx){f.life-=dt;f.upd(f.obj,Math.max(0,f.life/f.max))}
  fx=fx.filter(f=>{if(f.life>0)return true;scene.remove(f.obj);if(f.shared!==true)f.obj.traverse(o=>{if(o.geometry&&!f.shared&&o.geometry!==BOX&&o.geometry!==RBX&&o.geometry!==KRU&&!o.isSprite)o.geometry.dispose();if(o.material)o.material.dispose()});return false});
  const w=innerWidth,h=innerHeight;
  for(const n of dns){n.life-=dt;n.p.y+=dt*1.4;const v=n.p.clone().project(cam);
    const sx=(v.x*.5+.5)*w,sy=(-v.y*.5+.5)*h;if(v.z>1||n.life<=0||sy<96||bannerOn&&$('banner').style.opacity!=='0'&&Math.abs(sx-w/2)<Math.min(360,w*.46)&&Math.abs(sy-h*.34)<64)n.el.style.opacity=0;else{n.el.style.opacity=Math.min(1,n.life*2.5);n.el.style.transform=`translate(${(v.x*.5+.5)*w}px,${(-v.y*.5+.5)*h}px) translate(-50%,-50%)`}}
  for(let i=dns.length-1;i>=0;i--)if(dns[i].life<=0){dns[i].el.remove();dns.splice(i,1)}
  WIND.value=clock;
  if(embP){const a=embP.geometry.attributes.position,q=a.array;emb.forEach((e,i)=>{q[i*3+1]+=e.s*dt;q[i*3]+=Math.sin(clock*.5+e.o)*dt*.3;if(q[i*3+1]>9)q[i*3+1]=.3});a.needsUpdate=true}
  if(crystal){crystal.rotation.y+=dt;crystal.position.y=1.2+Math.sin(clock*2)*.15;cl.intensity=1.3+Math.sin(clock*5)*.2;cryGlow.position.y=crystal.position.y;cryGlow.scale.setScalar(5+Math.sin(clock*3)*.6)}
  if(gemGlow)gemGlow.scale.setScalar(gemGlow.userData.s0*(1+Math.sin(clock*6)*.1+kick*.7))
}

/* ================= Schleife ================= */
function resize(){const w=innerWidth,h=innerHeight;document.documentElement.style.setProperty('--vh',h+'px');renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
buildWorld(0);
/* ================= Vorlesen (sprache.js) =================
   [Kennung, Text] zu dem, was gerade zu lesen ist: Fenster mit Karten, Aufgabe oben am Bildschirm oder die Erklärung im offenen Fenster */
const vorAn=()=>!!C&&(C.vor===undefined?klein():!!C.vor),txtOf=e=>e?(e.innerText||e.textContent||'').trim():'';
/* Antworten: kurze in einem Satz, lange einzeln */
const vorAnt=L=>L.every(x=>x.length<=22)?'Ist es '+L.slice(0,-1).join(', ')+' oder '+L[L.length-1]+'?':L.map((x,i)=>'Antwort '+(i+1)+': '+x+'.').join('\n');
/* Bild als Text: Tabellen zeilenweise, sonst die Beschreibung */
function vorBild(v){if(!v||v.getAttribute('aria-hidden')==='true')return '';const n=v.getAttribute('aria-label')||'';if(!v.classList.contains('tab'))return n&&'Im Bild: '+n+'.';
  const Z={};for(const t of v.querySelectorAll('text'))(Z[t.getAttribute('y')]=Z[t.getAttribute('y')]||[]).push(t.textContent);return n+'.\n'+Object.keys(Z).sort((a,b)=>a-b).map((y,i)=>(i?'Zeile '+i:'Spalten')+': '+Z[y].join(', ')+'.').join('\n')}
/* HTML-Text der Aufgabenfelder, ohne dass er im Bild stehen muss */
function vorHtml(h){const d=document.createElement('div');d.innerHTML=h||'';for(const v of d.querySelectorAll('svg'))v.replaceWith('\n'+vorBild(v)+'\n');for(const e of d.querySelectorAll('p,b,div,li,small'))e.append('\n');return d.textContent}
/* Alles, was in einem Fenster gerade zu sehen ist, von oben nach unten. Tastenkürzel, Eingabefelder und Schmuck bleiben weg. */
function vorLies(el){let s='';(function go(n){if(n.nodeType===3){s+=/^pre/.test(getComputedStyle(n.parentNode).whiteSpace)?n.data:n.data.replace(/\s+/g,' ');return}
    if(n.nodeType!==1||n.matches('kbd,script,style,textarea,input,.vor,[aria-hidden="true"]')||!(n.checkVisibility?n.checkVisibility({checkVisibilityCSS:true}):n.getClientRects().length))return;
    if(n.matches('svg')&&!n.querySelector('[role=button]')){s+='\n'+vorBild(n)+'\n';return}if(n.matches('select')){s+=' '+(n.selectedOptions[0]?n.selectedOptions[0].textContent:'')+'\n';return}
    if(n.matches('.wtab>div')){const [a,b,c]=[...n.children].map(x=>x.textContent);s+=`\n${a}: jetzt ${b.replace(' →','')}, neu ${c}.\n`;return}
    if(n.matches('button,[role=button]')&&n.getAttribute('aria-label')){s+='\n'+n.getAttribute('aria-label')+'\n';return}
    const b=n.matches('button,label,text')||!/^inline|^contents/.test(getComputedStyle(n).display);if(b)s+='\n';for(const k of n.childNodes)go(k);s+=b?'\n':n.nextSibling&&n.nextSibling.nodeType===1?' ':''})(el);return s.split('\n').map(x=>x.trim()).filter(Boolean).join('\n')}
/* Fenster im Ganzen, für den Knopf 🔊 */
const VORW={menu:'menu',char:'char',pick:'pick',pause:'pause',keys:'keysov',code:'code',dead:'dead',atlas:'atlas',inv:'inv',tree:'tree',craft:'craft',kodex:'kodex',labor:'labor',map:'mapov'},vorFen=()=>VORW[state]?['w'+state,()=>vorLies($(VORW[state]))]:null;
/* wie: 0 von selbst (nur das Wichtige), 1 Taste, 2 Knopf im Fenster (alles). Der Text ist eine Funktion, weil die Kennung achtmal je Sekunde gebraucht wird. */
function vorText(wie=0){if(state==='menu'){if(wie===2)return vorFen();const p=$('np'+NEU.s);return ['n'+NEU.s+NEU.pk,()=>NEU.s===3?'Such dir eine Figur aus und drück dann auf Erstellen. '+[...p.querySelectorAll('.clsb b')].map(txtOf).join(', ')+'.':NEU.s===2?'Was hattet ihr schon? Schalte ab, was noch nicht dran war. Drück dann auf Weiter.':'In welcher Klasse bist du? '+[...p.querySelectorAll('.clsb')].map(b=>txtOf(b.querySelector('b'))+', '+txtOf(b.querySelector('em'))).join('. ')+'.']}
  if(state==='pick'&&!$('pick').hidden){const c=$('cards'),t=$('pt').textContent,p=$('pq');
    return ['p'+t+'|'+p.textContent+'|'+(c.classList.contains('task')&&tk?'':c.textContent.length),()=>{const K=[...c.querySelectorAll('.card')],gr=p.querySelector('.gross'),w=c.querySelector('.rans .ok');
      if(w){const no=c.querySelector('.rans .no');return t.replace(/[✓✗]/g,'')+'.\n'+(grund()||!p.querySelector('code')?txtOf(p.querySelector('.rq')).replace(/\?$/,'')+' ':'Richtige Antwort: ')+w.textContent.replace('✓','')+'.\n'+(p.querySelector('.plus')&&!no?'':[...c.querySelectorAll('.merke')].map(m=>txtOf(m).replace(/^(Merke|Deine Antwort|So geht es):?\s*/,'$1: ')).join('\n'))+(wie?'\n'+txtOf(c.querySelector('.rnote')):'')}
      if(K.length&&K.every(k=>k.classList.contains('ans')))return (gr?gr.textContent:vorLies(p))+'\n'+vorAnt(K.map(k=>txtOf(k.querySelector('h3'))));
      if(c.classList.contains('task'))return t+'.\n'+vorLies(p)+'\n'+[...c.querySelectorAll('.tkl span')].map(txtOf).join('.\n')+'\n'+txtOf(c.querySelector('.merke'));
      if(wie)return vorLies($('pick'));
      return t+'.\n'+vorLies(p)+'\n'+K.map(k=>txtOf(k.querySelector('h3'))+(k.classList.contains('loot')?', '+txtOf(k.querySelector('u')):K.length>1&&k.querySelector('p')?': '+txtOf(k.querySelector('p')):'')+'.').join('\n')}]}
  if(state==='play'){/* Kennung hy: Rückmeldung zu einer Aufgabe. Danach wird die Aufgabe nicht noch einmal gelesen. */const hy=m=>['hy'+m,vorHtml(esc(m))];
    if(shd&&shd.tp&&!(shd.wait>0)&&!(shd.why&&shd.wt>0)&&!(liveOn()&&enc.live.msg&&enc.live.mt>tA)&&wie<1)return hy(shd.tp);
    if(shd&&shd.t&&!(verOn()&&!(shd.wait>0))){const t=shd.t;if(shd.why&&(shd.wait>0||shd.wt>0))return hy(shd.why);
      if(!(shd.wait>0))return ['hs'+t.q+(t.abc?t.abc.join():'')+shd.m,()=>t.q+'\n'+vorHtml(t.svg||t.pic&&!PAK().plus&&t.pic||'')+'\n'+(shd.m==='plat'?vorAnt(t.abc?t.abc.map(x=>x.join(', ')):shd.plates.map(p=>p.o)):shd.plates.some(p=>p.o)?'Auf den Platten steht: '+shd.plates.filter(p=>p.o&&!p.done).map(p=>p.o).join(', ')+'.':'')+'\n'+(shd.hint||PZT[shd.m])+'.']}
    if(raid){const h=raidPan();if(h)return ['hr'+h.replace(/<[^>]+>|\d/g,''),()=>vorHtml(h)]}
    if(wegOn()){const W=enc.walk;return W.msgT>tA&&W.msg?hy(W.msg):['hw'+W.w.q,()=>{const h=vorHtml(wegPan());return h.includes(W.w.q)?h:W.w.q+'\n'+h}]}
    if(liveOn()){const V=enc.live;if(V.msg&&V.mt>tA)return hy(V.msg);return ['hl'+V.q.id+V.k,()=>V.ma?`${V.a} + wie viel = ${V.s}?\n`+maTxt(V):V.ph?phFrage(V)+'\n'+phTxt(V):'']}
    if(enc&&enc.wa){const W=enc.wa;return W.msg&&W.mt>tA?hy(W.msg):['hv'+W.q,()=>vorHtml(wachtPan())]}
    if(evt){const h=evPan();if(h)return evt.why&&evt.whyT>tA?hy(evt.why):['he'+evt.k+(evt.on?1:0),()=>evt.k==='bit'&&PAK().plus?'Plus-Schloss. '+vorHtml(evPan().replace(/<b>.*?<\/b>/,'')):vorHtml(evPan())]}
    if(bannerOn)return ['hb'+$('bt').textContent,$('bt').textContent+'. '+$('bs').textContent+(wie?'.\n'+$('goal').textContent:'')];
    if(toastS.split(' ').length>2)return ['ht'+toastS,toastS];
    /* sonst liest die Taste, was als Nächstes zu tun ist */return wie?['hz',$('goal').textContent]:null}
  if(wie===2)return vorFen();
  if(state==='dead')return ['d'+$('mtext').textContent,()=>wie?vorLies($('dead')):$('dt').textContent+'.\n'+($('trf').hidden?'':txtOf($('trf'))+'\n')+txtOf($('mtext'))];
  if(state==='atlas')return ['a'+asel,()=>txtOf($('adet')||$('apanel'))];
  const e={inv:'idet',tree:'tdet',map:'mdet',craft:'cmsg'}[state],n=e&&$(e);return n&&n.offsetParent&&n.textContent.trim()?['w'+state+n.textContent,()=>vorLies(n)]:wie?vorFen():null}
SPR.api={an:vorAn,klein,text:vorText,st:()=>state};
/* jedes Fenster ohne eigenen Knopf bekommt einen neben der Überschrift */
for(const [id,vor] of [['menu','h1'],['char','h2'],['pause','h2'],['dead','h2'],['keysov','#kbclose'],['code','h2'],['atlas','#aclose']]){const b=document.createElement('button'),h=$(id).querySelector(vor);b.className='vor'+(vor[0]==='h'?' vorr':'');b.textContent='🔊';b.setAttribute('aria-label','Vorlesen');b.title='Alles in diesem Fenster vorlesen';b.onclick=()=>sprKnopf(2);h.before(b)}
$('vorAn').addEventListener('change',()=>{C.vor=$('vorAn').checked;save();if(C.vor)sprSag('Ich lese dir jetzt vor.');else sprStop()});
for(const [b,w] of [['vorb',1],['vorn',2],['vorm',1],['vorp',1]])$(b).onclick=e=>{e.stopPropagation();sprKnopf(w)};
$('phalt').onclick=()=>{const L=Object.keys(HALTN);haltS(L[(L.indexOf(haltG())+1)%3]);$('phalt').textContent='Nach dem Gebiet: '+HALTN[haltG()]};
$('pvor').onclick=()=>{C.vor=!vorAn();save();$('pvor').textContent='Vorlesen: '+(C.vor?'an':'aus');C.vor?sprSag('Ich lese dir jetzt vor.'):sprStop()};

/* ================= Fachpakete laden (Startmenü) ================= */
const pakUrl=a=>location.origin+location.pathname+'?paket='+encodeURIComponent(a);
function pakZeig(){const L=Object.values(EIGEN);$('pakl').innerHTML=L.length?L.map(p=>`<div><span><b>${esc(p.n)}</b> · ${p.LB.length} ${p.LB.length===1?'Lernbereich':'Lernbereiche'} · ${pakZahl(p)} Fragen${pakAufg(p)?' · '+pakAufg(p)+' Aufgaben':''}</span><span class="row">${p.src?`<button class="mini ghost" data-plink="${esc(p.id)}">Link kopieren</button>`:''}<button class="mini ghost" data-pweg="${esc(p.id)}">${pakZeig.arm===p.id?'Wirklich entfernen?':'Entfernen'}</button></span></div>`).join(''):'';
  $('pakx').innerHTML=PAKETE.map(p=>`<option value="${esc(p.id)}">${esc(p.n)}</option>`).join('')}
function pakNimm(R,src,still){const {p,err,n,a}=paketAus(R),E=err.length?`<details ${p?'':'open'}><summary>${err.length===1?'1 Hinweis':err.length+' Hinweise'} zur Tabelle</summary><ul>${err.slice(0,60).map(x=>`<li>${esc(x)}</li>`).join('')}${err.length>60?'<li>… und '+(err.length-60)+' weitere</li>':''}</ul></details>`:'';
  if(!p){$('pakm').innerHTML='<p class="warn">Die Tabelle konnte nicht geladen werden.</p>'+E;$('pakbox').open=true;return null}
  const neu=!EIGEN[p.id];if(src)p.src=src;paket(p);const ok=pakMerk(p);pakArm=null;neuPk(p.id);NEU.s=2;renderMenu();
  $('pakm').innerHTML=`<p class="pok">✓ „${esc(p.n)}“ ist ${neu?'geladen':'aktualisiert'}: ${p.LB.length} ${p.LB.length===1?'Lernbereich':'Lernbereiche'}, ${n} Fragen${a?', '+a+' Aufgaben':''}. Oben kannst du damit eine Figur anlegen.</p>${ok?'':'<p class="warn">Der Browser konnte das Paket nicht dauerhaft speichern. Nach dem Schließen musst du es neu laden.</p>'}`+E;if(!still||err.length)$('pakbox').open=true;return p}
const pakFehl=e=>{$('pakm').innerHTML='<p class="warn">'+esc(e.message||'Das hat nicht geklappt.')+'</p>';$('pakbox').open=true};
const pakVonUrl=async(a,still)=>{try{$('pakm').textContent='Lädt …';return pakNimm(await pakHolen(a),a.trim(),still)}catch(e){pakFehl(e);return null}};
$('pakf').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>8e6)throw new Error('Die Datei ist zu groß (höchstens 8 MB).');pakNimm(await tabDatei(await f.arrayBuffer()))}catch(e){pakFehl(e)}});
$('pakg').onclick=()=>{const t=$('pakt').value;if(!t.trim())return pakFehl(new Error('Füge zuerst eine Tabelle oder eine Adresse in das Feld ein.'));if(/^\s*https:\/\/\S+\s*$/.test(t))return pakVonUrl(t);if(pakNimm(tabText(t)))$('pakt').value=''};
$('pakb').onclick=()=>pakVonUrl('beispiel');
const pakKop=async(t,ok)=>{try{await navigator.clipboard.writeText(t);$('pakm').innerHTML='<p class="pok">'+ok+'</p>'}catch(e){$('pakt').value=t;$('pakt').select();$('pakm').textContent='Kopieren wurde blockiert. Der Text steht im Feld und ist markiert: mit Strg+C kopieren.'}};
$('pakl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.plink)return pakKop(pakUrl(EIGEN[d.plink].src),'Der Link ist kopiert. Wer ihn öffnet, hat das Paket sofort in der Auswahl.');
  if(pakZeig.arm!==d.pweg){pakZeig.arm=d.pweg;return pakZeig()}pakZeig.arm=null;pakWeg(d.pweg);renderMenu();$('pakm').textContent='Das Paket ist entfernt. Figuren dazu bleiben erhalten.'});
$('pake').onclick=()=>{const p=PAKID[$('pakx').value],a=document.createElement('a');a.href=URL.createObjectURL(new Blob([paketCsv(p)],{type:'text/csv;charset=utf-8'}));a.download=p.n.replace(/[^\wäöüÄÖÜß]+/g,'-').replace(/^-|-$/g,'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('pakki').onclick=()=>pakKop(PAKKI,'Die Anweisung ist kopiert. Füge sie bei einer KI ein, ergänze oben Klasse, Fach und Thema und prüfe die Fragen, bevor du sie benutzt.');
const PAKKI=`Erstelle Fragen für ein Lernspiel. Klasse: [Klasse 5]. Fach: [Biologie]. Thema: [Wirbeltiere].
Antworte nur mit einer Tabelle im CSV-Format, Trennzeichen Semikolon, ohne weitere Erklärung.
Zeile 1: Klasse;[Klasse 5]
Zeile 2: Fach;[Biologie]
Zeile 3: Beschreibung;[ein kurzer Satz]
Zeile 4: Lernbereich;Thema;Art;Stufe;Frage;Richtig;Falsch 1;Falsch 2;Falsch 3;Merksatz
Danach je Zeile eine Frage oder Aufgabe:
- Art „Frage“: Richtig enthält die eine richtige Antwort, Falsch 1 bis 3 je eine falsche. Alle vier sind ähnlich lang und möglichst höchstens 26 Zeichen lang. Nur eine Antwort darf richtig sein.
- Art „Sammeln“: Die Frage beginnt mit „Sammle alle …“. Richtig enthält 4 bis 6 passende Begriffe, getrennt mit |. Falsch 1 bis 3 enthalten je einen unpassenden Begriff und nach einem | den Grund.
- Art „Ordnen“: Richtig enthält 3 bis 6 kurze Teile in der richtigen Reihenfolge, getrennt mit |. Die Falsch-Spalten bleiben leer.
Stufe: 1 Grundwissen, 2 Anwenden, 3 Beurteilen. Merksatz: ein kurzer Satz, der die Lösung erklärt.
Teile den Stoff in 2 bis 9 Lernbereiche. Erstelle je Lernbereich mindestens 12 Fragen (6 mit Stufe 1, 4 mit Stufe 2, 2 mit Stufe 3), 2 Aufgaben zum Sammeln und 1 zum Ordnen.
Steht in einer Zelle ein Semikolon, setze die Zelle in Anführungszeichen. Schreibe kurz, verständlich und fachlich richtig.`;
const boot=d=>{if(d&&d.chars)Object.assign(M,d);delete M.custom;delete M.only;applyGfx();pakLaden();renderMenu();
  /* ?paket=name oder ?paket=https://… lädt ein Paket gleich beim Start */const a=new URLSearchParams(location.search).get('paket');if(a)pakVonUrl(a,true)};
hot?.ready?hot.ready(boot):boot(hot?.data);
let prev=performance.now(),clock=0,fpsA=60,adT=0;const SUND=sun.position.clone().normalize();
function frame(now){let dt=Math.min(.05,(now-prev)/1000);prev=now;clock+=dt;padTick(dt);touchTick(dt);
  /* Auflösung passt sich an: unter ~45 Bildern pro Sekunde wird sie gesenkt, sonst langsam wieder erhöht */
  fpsA+=(1/Math.max(dt,.001)-fpsA)*.05;if((adT+=dt)>1.5){adT=0;const top=prTop();
    if(fpsA<44&&PR>top*.6){PR=Math.max(top*.6,PR-.15);renderer.setPixelRatio(PR);resize()}else if(fpsA>57&&PR<top){PR=Math.min(top,PR+.1);renderer.setPixelRatio(PR);resize()}}
  const ps=paused();if(ps+state!==frame.ps){frame.ps=ps+state;document.body.classList.toggle('ovl',ps);$('pausetag').hidden=!ps||state==='pause'||!!WIN[state];renderNav()}
  if(!ps)for(const k in TMR)if((TMR[k].t-=dt)<=0){const f=TMR[k].f;delete TMR[k];f()}
  if(!ps&&loots.length)lootTick(dt);
  if(hstop>0){hstop-=dt;dt*=.15}
  if(state!=='play')ATK.lad=ATK.tip=0;
  if(state==='play')update(dt);
  else if(state==='menu'||state==='char'){cam.position.set(Math.sin(clock*.05)*16,2.6,Math.cos(clock*.05)*16);cam.lookAt(0,1.5,0)}
  common(state==='play'||state==='menu'||state==='char'?dt:0,clock);
  sky.position.copy(cam.position);stars.position.copy(cam.position);sunDisc.position.copy(cam.position).addScaledVector(SUND,200);
  renderer.render(scene,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.__aschenhain={hitE:(e,a,g)=>hit(e,a,"#fff",g),ATK,WAF,fire,cd0,ladK,zielen,SER,PO,teilBild,teilIco,teilForm,warum,skNeu,denk,muster,learn,againQ,weakQs,pzStart,pzEnd,get AX(){return AX},get AZ(){return AZ},NEU,neuGo,neuPk,thSet,thFoc,thAlle,thTxt,PAK,phLa,phFrage,warum,zeigWie,get wie(){return wieAn},set wie(v){wieAn=v},get tA(){return tA},batN,artN,paarL,paarT,maHilf,ortN,PAKETE,PAKID,pakNimm,pakVonUrl,vorText,vorAn,lbAkt,aktThema,pzArt,evArt,grund,stQs,evN,focusQs,spawnArt,GART,ARTN,ARTF,artK,artPlatz,get obs(){return obs},PAD,padTick,bolt,get bots(){return bots},get lochs(){return lochs},weLand,komet,weUndo,ladung,nAu,hilfK,auP,heal,onKill,talOf,fitOf,tRec,myLane,gemErr,gearFix,fits,fitWhy,stk,allK,pickSup,pickSk,offerGem,get raid(){return raid},openAtlas,aGo,aAll,get acam(){return acam},sqlFrage,RAID,REKF,rekOpt,gatFrage,gW,GAT,gT,sortFrage,heapFrage,EL,polyFrage,autoFrage,klaFrage,netzFrage,ipFrage,nWeg,dij,aufWeg,knnFrage,gradFrage,neuFrage,raidOn,ATLAS,boom,roar,set AC(v){AC=v},BSIG,BATKN,BHINT,BORD,POSE,BSND,ATKC,inTele,tone,set pzForce(v){pzForce=v},SAM,kurzQ,liveOn,adV,adEval,bossHelp,AREAS,kamZ,kamNode,kamNote,kamDrop,kamOn,masterStart,exN,gl:renderer,sc:scene,cam,cm:common,get P(){return P},ASCT,ascRight,explodeAt,chainFrom,get blades(){return blades},get C(){return C},get enc(){return enc},get shrines(){return shrines},get state(){return state},get enemies(){return enemies},QS,TASKS,WEGE,TKN,openTask,wegStep,wegOn,obs,tkKind,tkAll,get tk(){return tk},set tkForce(v){tkForce=v},SKF,RT,startArea,openCode,loadNatter,runCode,CODE,qH,openQuiz,startEnc,get kc(){return kc},get shd(){return shd},get zone(){return zone},BTASK,heatUp,drawQ,learn,adj,weakQs,score,affW,deErr,noneTip,spawnShrine,spawn,poolType,get done(){return done},ATLAS,openAtlas,openLabor,labTest,get buddy(){return buddy},PETS,petSpawn,petSet,petFeed,petCur,petOffer,petDue,petPic,critP,petRec,foodOf,drop,grab_:grab,flushFilter,get drops(){return drops},get run(){return run},UNIQ,genUnique,gainItem,openKodex,buildCode,viewBuild,end,get fps(){return fpsA},choose,startEnc,deErr,kill,renderChar,newChar,equip,get mins(){return mins},get offer(){return offer},wave:startWave,cleared:waveCleared,lootTrio,offerLoot,gainOf,lootOpt,evSpawn,evBits,EVS,get evt(){return evt},get later(){return later},get lootQ(){return lootQ},get phase(){return phase},get tA(){return tA},get portal(){return portal},castAct,get towers(){return towers},get fields(){return fields},get lure(){return lure},get eproj(){return eproj},applyGems,get later(){return later},get A(){return A},get Z(){return Z},get zone(){return zone},get hz(){return hz},unl,keys,BATK,BOSSKIT,bossAct,ZONES_PER_ACT,fixChar,usePortal,openPortal,shrPreis,rast,wTab,nextStop,grab,
  openMap,closeMap,renderMap,switchWin,get loots(){return loots},get msel(){return msel},startZone:(a,z,short)=>startArea(a,short,undefined,z),openInv,closeInv,renderInv,openKeys,closeKeys,press,kb,kn,ks,TMR,toast,openPick,closePick,pause,openCraft,openTree,paused,bagEquip,SLOTORD,slotOf,uBuf,castFree:()=>{for(const r of RT.act)if(r)r.t=0},toBag,get M(){return M},get locked(){return locked},set locked(v){locked=v},
  /* Für Tests: das offene Fenster schließen */
  closeAll:()=>{({inv:closeInv,tree:closeTree,craft:closeCraft,kodex:closeKodex,labor:closeLabor,map:closeMap,pick:closePick,pause:()=>$('resume').click(),keys:()=>{closeKeys();$('resume').click()},code:()=>{closeCode();state='play'}}[state]||(()=>0))()},
get bolts(){return bolts},get trails(){return trails},AS,CDR,AR,dmgOf,genItem,istats,talOf,tRec,fitOf,talTxt,isBig,hasT,gearFix,hurt,dash,flask,hit,DM,MX,get mates(){return mins},treePts,LANES,idesc,score,AFF,refreshP,
  /* Unikat erzeugen und anlegen (bei Nebenhand notfalls mit passender Waffe) */
  giveUnique:id=>{const U=UNIQ[id];if(U.slot==='off'&&!offOk(U.wt,C.gear.weapon))equip(genItem(1,undefined,'weapon',U.wt==='schild'?'schwert':'bogen'));const it=genUnique(A,id);equip(it);if(P)refreshP();return it},step:(n,dt=.05)=>{for(let i=0;i<n&&state==='play';i++)update(dt)},get PR(){return PR},SPK,DEB,ht};
}
