/* Aschenhain – Fachpakete: Fragen und Aufgaben getrennt vom Spiel.
   Ein Paket gehört zu einem Fach und einer Klassenstufe. Es kommt aus einer Datei in pakete/ (fest dabei) oder aus einer Tabelle
   (Excel, CSV oder aus einer Tabelle kopierter Text), die man im Startmenü lädt. Wie eine Tabelle aussieht, steht in pakete/LIESMICH.md.
   paket({id, k Klasse, f Fach, d Beschreibung, LB:[{n Name, subs Unterthemen, Q Fragen, S Sammeln, T Ordnen und Fehlersuche, code}]})
   Schalter: inf Informatik-Extras (Python, Bits, Atlas-Aufgaben), klein kurze Texte und Vorlesen für Jüngere, leicht entspannter Modus von Anfang an,
   plus Zahlenschloss mit Plusaufgaben. eigen: vom Nutzer geladen */
const PAKETE=[],PAKID={};
function qid(t){let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return 'q'+(h>>>0).toString(36)}
function paket(p){p.n=p.k+' · '+p.f;p.o=p.o===undefined?+((/\d+/.exec(p.k)||[99])[0]):p.o;
  p.LB.forEach((l,i)=>{l.S=l.S||[];l.T=l.T||[];l.code=l.code||[];l.Q.forEach(q=>{q.id=q.id||qid((p.inf?'':p.id+'|')+q.q);q.ai=i})});
  const alt=PAKETE.findIndex(x=>x.id===p.id);if(alt>=0)PAKETE.splice(alt,1);PAKETE.push(p);PAKETE.sort((a,b)=>a.o-b.o||a.n.localeCompare(b.n,'de'));return PAKID[p.id]=p}
const pakZahl=p=>p.LB.reduce((s,l)=>s+l.Q.length,0),pakAufg=p=>p.LB.reduce((s,l)=>s+l.S.length+l.T.length,0);

/* ---------- Tabelle lesen: Text oder Datei → Zeilen aus Zellen ---------- */
function tabText(t){t=t.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  /* Trennzeichen: das häufigste in der Kopfzeile, sonst in der ersten Zeile */const kopf=t.split('\n').find(z=>/frage/i.test(z)&&/richtig/i.test(z))||t.split('\n')[0]||'',tr=['\t',';',','].map(c=>[kopf.split(c).length,c]).sort((a,b)=>b[0]-a[0])[0][1];
  const R=[];let z=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
    else if(x==='"'&&c==='')q=true;else if(x===tr){z.push(c);c=''}else if(x==='\n'){z.push(c);R.push(z);z=[];c=''}else c+=x}
  if(c!==''||z.length){z.push(c);R.push(z)}return R}
/* xlsx ist ein Zip mit XML: nur die erste Tabelle wird gelesen */
async function tabXlsx(buf){const d=new DataView(buf),u=new Uint8Array(buf),F={};let e=buf.byteLength-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('Die Datei ist keine lesbare Excel-Datei.');
  let o=d.getUint32(e+16,true);for(let n=d.getUint16(e+10,true);n>0;n--){const m=d.getUint16(o+10,true),cs=d.getUint32(o+20,true),nl=d.getUint16(o+28,true),xl=d.getUint16(o+30,true),kl=d.getUint16(o+32,true),lo=d.getUint32(o+42,true);F[new TextDecoder().decode(u.subarray(o+46,o+46+nl))]={m,cs,lo};o+=46+nl+xl+kl}
  const lies=async n=>{const f=F[n];if(!f)return '';const s=f.lo+30+d.getUint16(f.lo+26,true)+d.getUint16(f.lo+28,true),b=u.subarray(s,s+f.cs);if(!f.m)return new TextDecoder().decode(b);
    if(typeof DecompressionStream==='undefined')throw new Error('Dieser Browser kann keine Excel-Dateien öffnen. Speichere die Tabelle als CSV oder kopiere sie in das Feld.');
    return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
  const xml=t=>new DOMParser().parseFromString(t,'application/xml'),alle=(n,t)=>[...n.getElementsByTagNameNS('*',t)],/* Lautschrift (rPh) gehört nicht zum Text */txt=n=>alle(n,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('');
  const sh=alle(xml(await lies('xl/sharedStrings.xml')||'<x/>'),'si').map(txt);
  /* erste Tabelle in der Reihenfolge der Reiter */let blatt='xl/worksheets/sheet1.xml';{const s=alle(xml(await lies('xl/workbook.xml')),'sheet')[0],id=s&&[...s.attributes].find(a=>a.localName==='id'),r=id&&alle(xml(await lies('xl/_rels/workbook.xml.rels')),'Relationship').find(r=>r.getAttribute('Id')===id.value);
    if(r){const z=r.getAttribute('Target');blatt=z[0]==='/'?z.slice(1):'xl/'+z}}
  const R=[];for(const row of alle(xml(await lies(blatt)),'row')){const z=[];for(const c of alle(row,'c')){const ref=/^[A-Z]+/.exec(c.getAttribute('r')||'');let i=z.length;if(ref){i=0;for(const b of ref[0])i=i*26+b.charCodeAt(0)-64;i--}
      const t=c.getAttribute('t'),v=alle(c,'v')[0];z[i]=t==='inlineStr'?txt(c):!v?'':t==='s'?sh[+v.textContent]||'':t==='b'?(v.textContent==='1'?'wahr':'falsch'):v.textContent}
    R[(+row.getAttribute('r')||R.length+1)-1]=[...z].map(x=>x===undefined?'':x)}
  return [...R].map(z=>z||[])}
/* Text einer Datei: UTF-8, sonst UTF-16 oder das alte Windows-Format von Excel */
function tabBytes(buf){const u=new Uint8Array(buf);if(u[0]===0xff&&u[1]===0xfe)return new TextDecoder('utf-16le').decode(buf);try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('windows-1252').decode(buf)}}
const tabDatei=async buf=>{const u=new Uint8Array(buf);if(u[0]===0x50&&u[1]===0x4b)return tabXlsx(buf);if(u[0]===0xd0&&u[1]===0xcf)throw new Error('Das ist das alte Excel-Format .xls. Speichere die Tabelle als .xlsx oder CSV.');return tabText(tabBytes(buf))};

/* ---------- Zeilen → Paket ----------
   Oben stehen Angaben wie „Klasse | Klasse 5“, dann die Kopfzeile, darunter je Zeile eine Frage oder Aufgabe.
   Fehlerhafte Zeilen werden übersprungen und gemeldet. Ergebnis: {p Paket oder null, err Meldungen, n Fragen, a Aufgaben} */
const PSP={lernbereich:'lb',thema:'th',unterthema:'th',art:'art',stufe:'st',schwierigkeit:'st',frage:'q',aufgabe:'q',richtig:'r',falsch1:'f1',falsch2:'f2',falsch3:'f3',merksatz:'m',erklarung:'m',bild:'b'},
  pNorm=s=>String(s||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[^a-z0-9]/g,''),
  bildOk=s=>/^(https:\/\/|data:image\/(png|jpeg|gif|webp|svg\+xml);|pakete\/)[^"'<>\s]+$/i.test(s);
function paketAus(R,o={}){const err=[],K={},add=(i,t)=>err.push('Zeile '+(i+1)+': '+t);let h=-1,sp={};
  for(let i=0;i<R.length;i++){const z=R[i].map(pNorm);if(z.includes('richtig')&&(z.includes('frage')||z.includes('aufgabe'))){h=i;z.forEach((n,j)=>{if(PSP[n]&&sp[PSP[n]]===undefined)sp[PSP[n]]=j});break}if(z[0]&&R[i][1]!==undefined)K[z[0]]=String(R[i][1]).trim()}
  if(h<0)return {p:null,err:['Ich finde keine Kopfzeile. Eine Zeile muss die Spalten „Lernbereich“, „Frage“, „Richtig“ und „Falsch 1“ enthalten.'],n:0,a:0};
  if(sp.f1===undefined)return {p:null,err:['In der Kopfzeile fehlt die Spalte „Falsch 1“.'],n:0,a:0};
  if(!K.klasse)err.push('Oben fehlt die Angabe „Klasse“.');if(!K.fach)err.push('Oben fehlt die Angabe „Fach“.');
  const ja=x=>/^(ja|j|x|1|wahr|true)$/i.test(x||''),k=(/^\d/.test(K.klasse||'')?'Klasse ':'')+(K.klasse||'Ohne Klasse'),f=K.fach||'Eigene Fragen',
    p={id:o.id||'e'+qid(k+'|'+f+'|'+(K.titel||'')),k:k.slice(0,30),f:(f+(K.titel?': '+K.titel:'')).slice(0,60),d:(K.beschreibung||'').slice(0,160),klein:ja(K.vorlesen)||undefined,leicht:ja(K.entspannt)||undefined,eigen:1,LB:[]};
  let lb='',th='',n=0,a=0;const seen=new Set();
  for(let i=h+1;i<R.length;i++){const roh=s=>sp[s]===undefined?'':String(R[i][sp[s]]===undefined?'':R[i][sp[s]]).replace(/\r/g,''),g=s=>roh(s).trim();if(!R[i].some(x=>String(x||'').trim())||/^#/.test(String(R[i][0]||'')))continue;
    if(g('lb')&&g('lb')!==lb){lb=g('lb');th=''}if(g('th'))th=g('th');
    if(!g('q')){add(i,'Es fehlt die Frage.');continue}if(!g('r')){add(i,'Es fehlt die richtige Antwort.');continue}
    if(g('q').length>700){add(i,'Die Frage ist zu lang (höchstens 700 Zeichen).');continue}
    const ln=(lb||f).slice(0,60),tn=(th||'Allgemein').slice(0,60),art=pNorm(g('art')),st=g('st'),afb=/★/.test(st)?st.replace(/[^★]/g,'').length:+(/[1-3]/.exec(st)||[1])[0],W=['f1','f2','f3'].map(g).filter(Boolean),m=g('m'),b=g('b');
    if(b&&!bildOk(b)){add(i,'Das Bild muss mit https:// oder pakete/ beginnen. Die Zeile kommt ohne Bild ins Spiel.')}
    const ort=()=>{let l=p.LB.find(l=>l.n===ln);if(!l)p.LB.push(l={n:ln,subs:[],Q:[],S:[],T:[]});let u=l.subs.indexOf(tn);if(u<0)u=l.subs.push(tn)-1;return [l,u]};
    if(!art||art==='frage'){if(seen.has(g('q'))){add(i,'Diese Frage gibt es schon.');continue}if(!W.length){add(i,'Es fehlt mindestens eine falsche Antwort.');continue}
      if(new Set([g('r'),...W]).size!==W.length+1){add(i,'Zwei Antworten sind gleich.');continue}if([g('r'),...W].some(x=>x.length>220)){add(i,'Eine Antwort ist zu lang (höchstens 220 Zeichen).');continue}
      seen.add(g('q'));const [l,u]=ort();l.Q.push({q:g('q'),r:g('r'),f:W,afb,u,m:m||'Richtig ist: '+g('r'),...(m?{}:{mx:1}),...(b&&bildOk(b)?{b}:{})});n++}
    else if(art==='sammeln'){const r=g('r').split('|').map(x=>x.trim()).filter(Boolean),f=W.map(x=>{const [t,...y]=x.split('|').map(x=>x.trim());return [t,y.join(' ')||'gehört nicht dazu']});
      if(r.length<3){add(i,'Zum Sammeln braucht es mindestens drei richtige Begriffe, getrennt mit |.');continue}if(!f.length){add(i,'Zum Sammeln braucht es mindestens einen falschen Begriff.');continue}
      if(new Set([...r,...f.map(x=>x[0])]).size!==r.length+f.length){add(i,'Ein Begriff kommt doppelt vor.');continue}if([...r,...f.map(x=>x[0])].some(x=>x.length>32)){add(i,'Begriffe zum Sammeln dürfen höchstens 32 Zeichen haben.');continue}
      const [l,u]=ort();l.S.push({id:'s'+qid(p.id+g('q')+g('r')),q:g('q'),r,f,afb,u,m:m||'Dazu gehören: '+r.join(', ')+'.'});a++}
    else if(art==='ordnen'||art==='ordnencode'){const c=art==='ordnencode',z=roh('r').split('|').map(x=>c?x.replace(/^ | $/g,''):x.trim()).filter(x=>x.trim());
      if(z.length<3||z.length>9){add(i,'Zum Ordnen braucht es drei bis neun Teile in der richtigen Reihenfolge, getrennt mit |.');continue}if(new Set(z).size!==z.length){add(i,'Ein Teil kommt doppelt vor.');continue}
      const [l,u]=ort();l.T.push({k:'ord',id:'o'+qid(p.id+g('q')+z.join('|')),q:g('q'),z,afb,u,...(c?{c:1}:{}),m:m||'Richtige Reihenfolge: '+z.join(', ')+'.'});a++}
    else add(i,'Die Art „'+g('art')+'“ kenne ich nicht. Möglich sind Frage, Sammeln und Ordnen.')}
  /* ein Lernbereich nur mit Aufgaben hätte keine Fragen für die Schreine */for(const l of p.LB.filter(l=>!l.Q.length))err.push('Im Lernbereich „'+l.n+'“ gibt es keine normale Frage. Er fehlt deshalb.');p.LB=p.LB.filter(l=>l.Q.length);
  if(p.LB.length>30){err.push('Es gibt mehr als 30 Lernbereiche. Prüfe die Spalte „Lernbereich“.');return {p:null,err,n,a}}
  if(n<4){err.push('Es braucht mindestens vier richtige Fragezeilen, gefunden: '+n+'.');return {p:null,err,n,a}}
  return {p,err,n:pakZahl(p),a:pakAufg(p)}}
/* ---------- Paket → Tabelle (CSV für Excel). Fehlersuche und Programmieraufgaben passen nicht in die Tabelle und fehlen. ---------- */
function paketCsv(p){const z=s=>{s=String(s===undefined?'':s);return /[";\n]/.test(s)||/^\s|\s$/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},L=[['Klasse',p.k],['Fach',p.f],['Beschreibung',p.d||''],['Vorlesen',p.klein?'ja':'nein'],['Entspannt',p.leicht?'ja':'nein'],[],['Lernbereich','Thema','Art','Stufe','Frage','Richtig','Falsch 1','Falsch 2','Falsch 3','Merksatz','Bild']];
  for(const l of p.LB){/* Roboterfragen brauchen ihre Zeichnung, die passt in keine Tabelle */for(const q of l.Q)if(!q.v||q.v.a!=='robo')L.push([l.n,l.subs[q.u],'Frage',q.afb,q.q,q.r,q.f[0],q.f[1],q.f[2],q.mx?'':q.m,q.b]);for(const s of l.S)L.push([l.n,l.subs[s.u],'Sammeln',s.afb,s.q,s.r.join(' | '),...[0,1,2].map(i=>s.f[i]?s.f[i].join(' | '):''),s.m]);
    for(const t of l.T)if(t.k==='ord'&&!t.alt)L.push([l.n,l.subs[t.u],t.c?'Ordnen (Code)':'Ordnen',t.afb,t.q,t.z.join(' | '),'','','',t.m])}
  return '\uFEFF'+L.map(r=>r.map(z).join(';')).join('\r\n')+'\r\n'}

/* ---------- Eigene Pakete im Browser merken ---------- */
const PSTO='aschenhain-pakete';let EIGEN={};
function pakMerk(p){EIGEN[p.id]=p;try{localStorage.setItem(PSTO,JSON.stringify(EIGEN));return true}catch(e){return false}}
function pakWeg(id){delete EIGEN[id];delete PAKID[id];const i=PAKETE.findIndex(p=>p.id===id);if(i>=0)PAKETE.splice(i,1);try{localStorage.setItem(PSTO,JSON.stringify(EIGEN))}catch(e){}}
function pakLaden(){try{EIGEN=JSON.parse(localStorage.getItem(PSTO)||'{}')||{}}catch(e){EIGEN={}}for(const id in EIGEN)try{if(!PAKID[id])paket(EIGEN[id])}catch(e){delete EIGEN[id]}}
/* Tabelle von einer Adresse. Ein einfacher Name wie „beispiel“ meint die Datei in pakete/ */
async function pakHolen(a){a=a.trim();const u=/^[\w-]+$/.test(a)?'pakete/'+a+'.csv':/^[\w-]+\.(csv|xlsx)$/i.test(a)?'pakete/'+a:a;if(!/^(https:\/\/|pakete\/[\w.-]+$)/i.test(u))throw new Error('Die Adresse muss mit https:// beginnen.');
  let r;try{r=await fetch(u,{cache:'no-cache'})}catch(e){throw new Error('Die Adresse ist nicht erreichbar oder erlaubt das Laden nicht.')}if(!r.ok)throw new Error('Unter dieser Adresse liegt keine Tabelle ('+r.status+').');return tabDatei(await r.arrayBuffer())}
if(typeof module!=='undefined')module.exports={PAKETE,PAKID,paket,paketAus,paketCsv,tabText,tabBytes,pakZahl,pakAufg};
/* Bauhelfer für feste Pakete: at(Lernbereich, Unterthema) stellt den Platz ein, danach sammeln q, sam, ord und err die Aufgaben ein.
   fz: drei falsche Zahlen zu einem Ergebnis, typische Fehler zuerst */
function pakBau(pre,n){const leer=()=>[...Array(n)].map(()=>[]),L=leer(),S=leer(),T=leer(),Z=x=>String(Math.round(x*1000)/1000).replace('.',',');let i=0,u=0;
  return {L,S,T,Z,at:(a,b)=>{i=a;u=b},q:(afb,q,r,f,m,x)=>L[i].push({afb,u,q,r,f,m,...x}),sam:(id,afb,q,r,f,m)=>S[i].push({id:pre+'s'+id,u,afb,q,r,f,m}),
    ord:(id,afb,q,z,m,x)=>T[i].push({k:'ord',id:pre+'o'+id,u,afb,q,z,m,...x}),err:(id,afb,q,z,x,r,f,m,o)=>T[i].push({k:'err',id:pre+'e'+id,u,afb,q,z,x,r,f,m,...o}),
    fz:(r,e,...W)=>[...new Set([...W,r*2,r/2,r+1,r+2,r+10].filter(x=>x>0).map(x=>Z(x)+(e?' '+e:'')))].filter(t=>t!==Z(r)+(e?' '+e:'')).slice(0,3),
    lb:N=>N.map(([n,subs,code],k)=>({n,subs,Q:L[k],S:S[k],T:T[k],code}))}}
