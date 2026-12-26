/* Fachpakete Informatik, Klassen 7 bis 10 (Gymnasium Sachsen, Lehrplan 2022, je Klassenstufe ein Paket).
   Nur Standardaufgaben, ohne Wahlbereiche und ohne Komplexaufgaben (das sind Projekte).
   v {a:'robo'}: Programm lesen und zeigen, wo der Roboter am Ende steht. v {a:'bits'}: Zahl mit Schaltern binär einstellen. */
/* ---------- Roboter auf dem Raster ----------
   G={n Kantenlänge, x, y Start (y nach oben), d Richtung 0 oben 1 rechts 2 unten 3 links, w ['x,y' Mauern]}
   Befehle: ['v',n] gehen, ['r'] ['l'] drehen, ['w',n,[…]] wiederholen, ['s',[…]] solange vorne frei, ['f',[…],[…]] falls vorne frei, sonst */
const ROD=[[0,1],[1,0],[0,-1],[-1,0]];
function roboLauf(G,P){let {x,y,d}=G,stoss=0;const S=[[x,y,d]],vor=()=>{const a=x+ROD[d][0],b=y+ROD[d][1];return a<0||b<0||a>=G.n||b>=G.n||(G.w||[]).includes(a+','+b)?null:[a,b]},put=()=>S.push([x,y,d]);
  const los=B=>{for(const [k,a,b] of B){if(S.length>60)return;if(k==='v')for(let i=0;i<a;i++){const n=vor();if(n)[x,y]=n;else stoss=1;put()}else if(k==='r'||k==='l'){d=(d+(k==='r'?1:3))%4;put()}else if(k==='w')for(let i=0;i<a;i++)los(b);else if(k==='s'){let i=0;while(vor()&&i++<20)los(a)}else if(k==='f')los(vor()?a:b||[])}};los(P);return {S,x,y,d,stoss}}
/* Programm als Zeilen [Einrückung, Text, Art], py: in Python */
function roboText(P,py,e=0){return P.flatMap(([k,a,b])=>k==='v'?[[e,py?`vor(${a})`:`gehe ${a} ${a===1?'Schritt':'Schritte'}`,'b']]:k==='r'?[[e,py?'rechts()':'drehe nach rechts','d']]:k==='l'?[[e,py?'links()':'drehe nach links','d']]:k==='w'?[[e,py?`for i in range(${a}):`:`wiederhole ${a}-mal:`,'w'],...roboText(b,py,e+1)]:k==='s'?[[e,py?'while frei():':'solange vorne frei:','w'],...roboText(a,py,e+1)]:[[e,py?'if frei():':'falls vorne frei:','f'],...roboText(a,py,e+1),...(b?[[e,py?'else:':'sonst:','f'],...roboText(b,py,e+1)]:[])])}
/* links das Programm, rechts das Raster. F={A:[x,y],…} Felder, S: gelaufener Weg, hier: Roboter ans Ende dieses Wegs zeichnen */
function roboSvg(G,P,F,py,S,hier){const [rx,ry,rd]=hier?S[S.length-1]:[G.x,G.y,G.d];const Z=roboText(P,py),C=26,X=x=>186+x*C,Y=y=>8+(G.n-1-y)*C,H=Math.max(G.n*C+16,Z.length*21+14);let h='';
  Z.forEach(([e,t,a],i)=>{const w=Math.min(168-e*14,t.length*7.3+14);h+=`<rect class="k${a}" x="${6+e*14}" y="${8+i*21}" width="${w}" height="18" rx="4"/><text class="kt" x="${13+e*14}" y="${21+i*21}">${t}</text>`});
  for(let y=0;y<G.n;y++)for(let x=0;x<G.n;x++)h+=`<rect class="${(G.w||[]).includes(x+','+y)?'m':'fe'}" x="${X(x)}" y="${Y(y)}" width="${C}" height="${C}"/>`;
  const ps=k=>[X(F[k][0]),Y(F[k][1])];for(const k in F)h+=`<rect class="g" x="${ps(k)[0]+2}" y="${ps(k)[1]+2}" width="${C-4}" height="${C-4}"/>`;
  if(S)h+=`<path class="g2" d="M${S.map(([x,y])=>(X(x)+C/2)+' '+(Y(y)+C/2)).join('L')}"/>`;
  /* Buchstaben über der Weglinie */for(const k in F)h+=`<text class="kl" x="${ps(k)[0]+C/2}" y="${ps(k)[1]+C/2+5}">${k}</text>`;
  h+=`<path class="ro" transform="translate(${X(rx)+C/2} ${Y(ry)+C/2}) rotate(${rd*90})" d="M0 -10L8 8L0 4L-8 8Z"/>`;
  return `<svg class="qsvg robo" viewBox="0 0 ${186+G.n*C+8} ${H}" role="img" aria-label="Programm und Spielfeld">${h}</svg>`}
/* Aufgabe aus Startfeld und Programm: vier Felder, die falschen passen zu typischen Lesefehlern */
function roboFrage(id,G,P,py){G={n:5,...G};const {S,x,y}=roboLauf(G,P),Z=[x,y].join(),F=[],nimm=(p,t)=>{const k=p[0]+','+p[1];if(k!==Z&&k!==G.x+','+G.y&&!(G.w||[]).includes(k)&&!F.some(f=>f[0]===k))F.push([k,t])},
    um=(P,f)=>P.map(c=>f([c[0],...c.slice(1).map(a=>Array.isArray(a)?um(a,f):a)])),end=Q=>{const e=roboLauf(G,Q);return [e.x,e.y]};
  nimm(end(um(P,c=>c[0]==='r'?['l']:c[0]==='l'?['r']:c)),'Dort landet man, wenn man links und rechts vertauscht. Links und rechts gelten aus Sicht des Roboters.');
  if(JSON.stringify(P).includes('"w"')){nimm(end(um(P,c=>c[0]==='w'?['w',c[1]-1,c[2]]:c)),'Dort landet man, wenn man eine Wiederholung zu wenig zählt.');nimm(end(um(P,c=>c[0]==='w'?['w',1,c[2]]:c)),'Dort landet man, wenn man die Wiederholung nur einmal ausführt.')}
  if(/"[sf]"/.test(JSON.stringify(P)))nimm(end(um(P,c=>c[0]==='s'?['v',1]:c[0]==='f'?c[2]&&c[2][0]||['v',1]:c)),'Prüfe an jeder Stelle, ob das Feld vor dem Roboter frei ist.');
  nimm(end(P.slice(0,-1)),'Der letzte Befehl fehlt noch.');nimm(S[S.length>>1],'Dort ist der Roboter nur unterwegs. Das Programm geht noch weiter.');for(const s of [...S].reverse())nimm(s,'Dort ist der Roboter nur unterwegs. Das Programm geht noch weiter.');
  for(let k=0;k<25&&F.length<3;k++)nimm([(x+k*2+1)%5,(y+k*3+1)%5],'Dorthin kommt der Roboter nicht. Geh das Programm Zeile für Zeile durch.');
  const A=[[Z,''],...F.slice(0,3)].sort((a,b)=>a[0]<b[0]?-1:1),N={},W={};let r='';A.forEach(([k,t],i)=>{const l='ABCD'[i];N[l]=k.split(',').map(Number);if(t)W[l]=t;else r=l});
  return {id,r,f:Object.keys(W),svg:roboSvg(G,P,N,py),sl:roboSvg(G,P,N,py,S),v:{a:'robo',G,P,N,F:W,S,r,py}}}
/* kleine Tabelle, z: Zeilen aus Zellen, erste Zeile ist der Kopf */
const tabSvg=(Z,name='Tabelle')=>{const B=Z[0].map((_,i)=>Math.max(...Z.map(z=>String(z[i]).length))*8+16),X=B.map((_,i)=>6+B.slice(0,i).reduce((a,b)=>a+b,0)),W=B.reduce((a,b)=>a+b,12);let h='';Z.forEach((z,j)=>z.forEach((t,i)=>{h+=`<rect class="${j?'fe':'g'}" x="${X[i]}" y="${6+j*22}" width="${B[i]}" height="22"/><text x="${X[i]+B[i]/2}" y="${21+j*22}">${t}</text>`}));return `<svg class="qsvg tab" viewBox="0 0 ${W} ${Z.length*22+12}" role="img" aria-label="${name}">${h}</svg>`};
const INFWIE={robo:{n:'Programm-Roboter',s:['Oben links steht ein Programm. Der Roboter führt es Zeile für Zeile aus.','Geh es in Gedanken durch: Wo steht er am Ende?','Stell dich auf dieses Feld. Danach läuft der Roboter los.'],m:'Links und rechts gelten immer aus Sicht des Roboters. Eingerückte Zeilen gehören zur Wiederholung.',b:'„wiederhole 3-mal: gehe 1 Schritt“ sind drei Schritte.'},
  bits:{n:'Binär-Schalter',s:['Oben links steht eine Dezimalzahl.','Lauf über eine Platte, um ihr Bit zwischen 0 und 1 zu wechseln.','Stell dich dann auf „Prüfen“.'],m:'Addiere die Stellenwerte aller Bits, die auf 1 stehen.',b:'0100 = 4, denn nur die 4 ist an'}},
  INFEV={dieb:'Datendieb',kern:'Datensicherung',bit:'Bit-Schloss',sort:'Sortiersteine',paket:'Eilpaket'},
  INFGR=[[8,'1 Byte'],[1000,'1000 Bit'],[8000,'1 KB'],[4e6,'500 KB'],[8e6,'1 MB'],[4e7,'5 MB'],[1.6e9,'200 MB'],[8e9,'1 GB'],[8e12,'1 TB']];

/* ==================== Klasse 7 ==================== */
{const {q,sam,ord,err,at,fz,lb}=pakBau('i7',3),robo=(n,afb,G,P)=>q(afb,`Programm lesen: Auf welchem Feld steht der Roboter am Ende?`,0,0,'Geh Zeile für Zeile vor. Links und rechts gelten aus Sicht des Roboters.',roboFrage('i7r'+n,G,P));
  at(0,0);/* Information und Daten */
  q(1,'Was sind Daten?','Zeichen, die etwas darstellen',['immer nur Zahlen','die Bedeutung einer Nachricht','nur Dateien im Internet'],'Daten stellen Informationen dar, zum Beispiel als Text, Zahl, Bild oder Ton. Computer verarbeiten Daten.');
  q(1,'Wie wird aus Daten eine Information?','Jemand deutet sie',['Man speichert sie zweimal','Man löscht sie','Man druckt sie aus'],'Erst die Bedeutung macht Daten zur Information: „37“ allein sagt wenig, „37 °C Körpertemperatur“ schon.');
  q(1,'Womit beschäftigt sich die Informatik?','automatische Verarbeitung von Informationen',['Reparieren von Kabeln und Bildschirmen','möglichst schnelles Schreiben auf Tastaturen','Geschichte des Telefons und Fernsehens'],'Informatik ist die Wissenschaft von der automatischen Verarbeitung von Informationen.');
  q(1,'Auf einem Zettel steht „14 7 22“. Was sind das ohne weitere Erklärung?','Daten',['eine Information','ein Programm','ein Algorithmus'],'Ohne Bedeutung sind es nur Daten. Erst „Lottozahlen“ oder „Temperaturen“ macht daraus eine Information.');
  q(1,'Welche Darstellung zeigt den Weg zur Schule am besten?','Kartenausschnitt',['Tabelle','Säulendiagramm','Zahlenliste'],'Zu jeder Information gibt es besser und schlechter passende Darstellungen.');
  q(1,'Welche Darstellung passt am besten für einen Stundenplan?','Tabelle',['Säulendiagramm','Fließtext','Foto'],'In Zeilen und Spalten findet man Tag und Stunde sofort.');
  q(2,'Du willst zeigen, wie sich die Temperatur an einem Tag ändert. Was passt am besten?','Liniendiagramm',['Kreisdiagramm','Fließtext','Foto vom Thermometer'],'Ein Liniendiagramm zeigt Veränderungen über die Zeit.');
  q(2,'Eine Ampel zeigt Rot. Was ist hier die Information?','Du musst anhalten',['die Farbe Rot','die Lampe','der Strom'],'Rot ist das Zeichen, „Anhalten“ seine Bedeutung.');
  q(2,'Ein Messgerät speichert „12, 14, 13“. Wann ist das eine Information?','wenn klar ist, was gemessen wurde',['wenn die Zahlen gerundet sind','wenn man sie ausdruckt','wenn es mehr als drei Zahlen sind'],'Mit „Temperaturen in °C am Montag“ bekommen die Zahlen eine Bedeutung.');
  sam('daten',1,'In welcher Form können Daten vorliegen?',['Text','Tabelle','Bild','Ton','Video'],[['Gefühl','Gefühle sind keine Daten'],['Bildschirm','Das ist ein Gerät'],['Tastatur','Das ist ein Gerät']],'Daten gibt es als Text, Zahl, Tabelle, Bild, Ton und Video.');
  ord('info',1,'Eine Nachricht verschicken: Ordne die Schritte.',['Mia hat eine Idee','Mia schreibt sie als Text auf','Der Text wird übertragen','Ben liest den Text','Ben versteht die Idee'],'Information → Daten → Übertragung → Daten → Information.');
  err('info',1,'Welche Aussage ist falsch?',['Computer verarbeiten Daten','Daten stellen Informationen dar','Daten und Informationen sind dasselbe','Ein Bild kann Daten enthalten'],2,'Informationen sind gedeutete Daten',['Informationen sind gelöschte Daten','Daten sind immer Zahlen'],'Daten sind die Zeichen, Information ist ihre Bedeutung.');

  at(0,1);/* Binärzahlen */
  q(1,'Welche Ziffern hat das Binärsystem?','0 und 1',['1 und 2','0 bis 9','0 bis 7'],'Computer arbeiten mit zwei Zuständen: Strom aus (0) oder Strom an (1).');
  q(1,'Wie heißt die kleinste Dateneinheit?','Bit',['Byte','Pixel','Meter'],'Ein Bit ist entweder 0 oder 1.');
  q(1,'Welche Stellenwerte hat eine vierstellige Binärzahl von links nach rechts?','8, 4, 2, 1',['4, 3, 2, 1','1000, 100, 10, 1','1, 2, 3, 4'],'Jede Stelle ist doppelt so viel wert wie die rechts daneben.');
  const bin=(n,l=0)=>n.toString(2).padStart(l,'0'),teile=n=>[16,8,4,2,1].filter(w=>n&w).join(' + ');
  for(const n of [5,6,9,10,11,13])q(n<8?1:n===13||n===11?2:1,`Welchen Wert hat die Binärzahl ${bin(n,4)}?`,''+n,fz(n,'',parseInt([...bin(n,4)].reverse().join(''),2)===n?n+3:parseInt([...bin(n,4)].reverse().join(''),2),[...bin(n)].filter(c=>c==='1').length,n+1),`${bin(n,4)}: Stellenwerte 8, 4, 2, 1. ${teile(n)} = ${n}.`);
  for(const n of [3,5,6,9,10,12,7,14,11,13,8])q(n>8?2:1,`Wie lautet die Dezimalzahl ${n} als vierstellige Binärzahl?`,bin(n,4),[n^1,n^3,n^2,n^6,15-n].filter((x,i,a)=>x>0&&x!==n&&a.indexOf(x)===i).slice(0,3).map(x=>bin(x,4)),`Stellenwerte 8, 4, 2, 1. ${n&(n-1)?n+' = '+teile(n)+': Diese Stellen':'Nur die '+n} ${n&(n-1)?'bekommen':'bekommt'} eine 1, alle anderen eine 0. Das ergibt ${bin(n,4)}.`,{v:{a:'bits',n:4,Z:n}});
  for(const n of [18,21,25])q(2,`Wie lautet die Dezimalzahl ${n} als fünfstellige Binärzahl?`,bin(n,5),[n^3,n^4,n^9].map(x=>bin(x,5)),`Stellenwerte 16, 8, 4, 2, 1. ${n} = ${teile(n)}: Diese Stellen bekommen eine 1, alle anderen eine 0. Das ergibt ${bin(n,5)}.`,{v:{a:'bits',n:5,Z:n}});
  q(1,'Wie viele verschiedene Werte kann man mit 2 Bit darstellen?','4',['2','3','8'],'00, 01, 10 und 11.');
  q(2,'Wie viele verschiedene Werte kann man mit 3 Bit darstellen?','8',['3','6','9'],'Jedes Bit verdoppelt die Anzahl: 2 · 2 · 2 = 8.');
  q(2,'Ein Schwarz-Weiß-Bild hat 8 mal 8 Pixel. Jedes Pixel braucht 1 Bit. Wie viele Bit sind das?','64 Bit',['16 Bit','8 Bit','128 Bit'],'8 · 8 = 64 Pixel, je 1 Bit.');
  q(1,'Wie speichert ein Computer Buchstaben?','als Zahlen in einem Code',['als kleine Fotos der Buchstaben','als Buchstaben, ohne Zahlen','als Farben der Bildpunkte'],'Jedes Zeichen hat eine Nummer, zum Beispiel A = 65 im ASCII-Code.');
  sam('bin',2,'Sammle alle Binärzahlen mit einem geraden Wert.',['0110','1010','1000','0010','1100'],[['0111','Letztes Bit 1: ungerade'],['1001','Letztes Bit 1: ungerade'],['0101','Letztes Bit 1: ungerade']],'Endet eine Binärzahl auf 0, ist sie gerade.');
  ord('bin',1,'Ordne die Binärzahlen. Die kleinste kommt zuerst.',['0010','0101','0110','1000','1011'],'2, 5, 6, 8 und 11.');
  err('bin',2,'Die Binärzahl 1101 wird umgerechnet. Welche Zeile ist falsch?',['Stellenwerte: 8, 4, 2, 1','Einsen bei 8, 4 und 2','8 + 4 + 1 = 13','Ergebnis: 13'],1,'Einsen bei 8, 4 und 1',['Einsen bei 8, 2 und 1','Einsen bei 4, 2 und 1'],'1101: Die dritte Stelle ist 0, dort steht der Wert 2.');

  at(0,2);/* Einheiten */
  q(1,'Wie viele Bit hat ein Byte?','8',['2','10','1000'],'1 Byte = 8 Bit.');
  q(1,'Wie viel Byte sind 1 Kilobyte (KB)?','1000 Byte',['100 Byte','8 Byte','1 000 000 Byte'],'Kilo bedeutet tausend.');
  q(1,'Welche Einheit ist am größten?','Terabyte',['Gigabyte','Megabyte','Kilobyte'],'KB → MB → GB → TB, jeweils mal 1000.');
  q(1,'Wie viel Megabyte sind 1 Gigabyte?','1000 MB',['100 MB','10 MB','8 MB'],'Von Stufe zu Stufe mal 1000.');
  q(1,'Was bedeutet das Präfix „Mega“?','eine Million',['tausend','eine Milliarde','hundert'],'Kilo: tausend, Mega: Million, Giga: Milliarde, Tera: Billion.');
  q(1,'Was gibt „50 Mbit/s“ an?','Übertragungsrate',['Speicherkapazität','Bildgröße','Akkulaufzeit'],'Sie sagt, wie viele Daten in jeder Sekunde übertragen werden.');
  for(const [n,a,b] of [[3,'GB','MB'],[5,'MB','KB'],[2,'TB','GB']])q(n===3?1:2,`Rechne um: ${n} ${a} = ? ${b}`,n*1000+' '+b,fz(n*1000,b,n*100,n*10,n*10000),`${n} · 1000 = ${n*1000} ${b}.`);
  q(2,'Wie viel Byte sind 40 Bit?','5 Byte',['320 Byte','40 Byte','8 Byte'],'40 : 8 = 5.');
  q(2,'Ein Foto hat 4 MB. Wie viele solche Fotos passen auf 1 GB?','250',['4','400','4000'],'1 GB = 1000 MB. 1000 : 4 = 250.');
  q(2,'Eine Datei hat 100 Mbit. Die Leitung schafft 50 Mbit/s. Wie lange dauert der Download?','2 s',['50 s','5 s','150 s'],'100 : 50 = 2.');
  ord('gr',1,'Ordne die Einheiten. Die kleinste kommt zuerst.',['Bit','Byte','Kilobyte','Megabyte','Gigabyte','Terabyte'],'Ab Byte geht es immer mit dem Faktor 1000 weiter.');
  ord('dat',1,'Ordne nach dem Speicherbedarf. Der kleinste kommt zuerst.',['ein Buchstabe','eine Seite Text','ein Handyfoto','ein Spielfilm'],'Etwa 1 Byte, 3 KB, 4 MB und mehrere GB.');
  sam('mb',2,'Sammle alles, was genau so groß ist wie 1 MB.',['1000 KB','1 000 000 Byte','8 000 000 Bit','0,001 GB'],[['100 KB','Das ist nur ein Zehntel'],['1000 Byte','Das ist 1 KB'],['1000 GB','Das ist 1 TB']],'1 MB = 1000 KB = 1 000 000 Byte.');
  err('einh',2,'Speichergrößen umrechnen: Welche Zeile ist falsch?',['1 Byte = 8 Bit','1 KB = 1000 Byte','1 MB = 1000 GB','1 TB = 1000 GB'],2,'1 GB = 1000 MB',['1 MB = 8 GB','1 MB = 100 GB'],'Megabyte ist kleiner als Gigabyte.');

  at(0,3);/* Klasse, Objekt */
  q(1,'Was ist eine Klasse in der Informatik?','ein Bauplan für Objekte',['eine Gruppe von Dateien','ein einzelnes Objekt','eine Liste von Befehlen'],'Die Klasse legt fest, welche Attribute und Methoden ihre Objekte haben.');
  q(1,'Was sind Attribute?','Eigenschaften eines Objekts',['Befehle, die ein Objekt ausführt','Fehler im Text','Namen von Klassen'],'Zum Beispiel Farbe, Größe oder Position.');
  q(1,'Was sind Methoden?','Fähigkeiten eines Objekts',['Eigenschaften eines Objekts','Farben eines Objekts','Dateinamen'],'Methoden sagen, was ein Objekt tun kann, zum Beispiel drehen oder verschieben.');
  q(1,'Ein Kreis in einem Zeichenprogramm ist rot. Was ist „Farbe“?','ein Attribut',['ein Attributwert','eine Methode','eine Klasse'],'Farbe ist das Attribut, „rot“ der Attributwert.');
  q(1,'Ein Kreis in einem Zeichenprogramm ist rot. Was ist „rot“?','ein Attributwert',['ein Attribut','eine Methode','eine Klasse'],'Das Attribut heißt Farbe, sein Wert ist rot.');
  q(1,'„verschieben()“ gehört zu einem Rechteck. Was ist das?','eine Methode',['ein Attribut','ein Attributwert','ein Objekt'],'Methoden erkennt man oft am Verb und an den Klammern.');
  q(2,'Welche Zeile beschreibt ein Objekt der Klasse HUND?','Bello, braun, 4 Jahre',['Name, Farbe, Alter','laufen(), bellen()','Tier, Katze, Vogel'],'Ein Objekt hat zu jedem Attribut einen festen Wert.');
  q(2,'Zwei Rechtecke haben verschiedene Farben. Was haben sie gemeinsam?','dieselbe Klasse',['dieselben Attributwerte','denselben Namen','nichts'],'Beide sind Objekte der Klasse RECHTECK mit denselben Attributen.');
  q(1,'Woraus besteht eine Pixelgrafik?','aus Bildpunkten',['aus Linien und Formeln','aus Buchstaben','aus Tönen'],'Beim Vergrößern werden die einzelnen Bildpunkte sichtbar.');
  q(1,'Welche Grafik bleibt beim Vergrößern scharf?','Vektorgrafik',['Pixelgrafik','Foto','Screenshot'],'Vektorgrafiken beschreiben Objekte wie Linien und Kreise mit Zahlen. Sie werden beim Vergrößern neu gezeichnet.');
  q(2,'Für ein Vereinslogo auf Stift und Plakat: Welche Grafikart passt?','Vektorgrafik',['Pixelgrafik','Foto','Video'],'Sie lässt sich ohne Verlust auf jede Größe bringen.');
  sam('attr',1,'Sammle alle Attribute (Eigenschaften) eines Kreises im Zeichenprogramm.',['Radius','Füllfarbe','Linienstärke','Position'],[['drehen()','Das ist eine Methode'],['rot','Das ist ein Attributwert'],['löschen()','Das ist eine Methode']],'Attribute sind Eigenschaften, Methoden sind Tätigkeiten.');
  sam('meth',1,'Sammle alle Methoden.',['verschieben()','drehen()','löschen()','kopieren()'],[['Farbe','Das ist ein Attribut'],['blau','Das ist ein Attributwert'],['Breite','Das ist ein Attribut']],'Methoden sagen, was man mit dem Objekt tun kann.');
  ord('klasse',2,'Vom Allgemeinen zum Genauen: Ordne.',['Klasse HUND','Objekt bello','Attribut Farbe','Attributwert braun'],'Die Klasse ist der Bauplan. Das Objekt hat Attribute mit Werten.');
  err('klasse',1,'Ein Auto in Klasse, Objekt, Attribut und Methode zerlegt: Welche Zeile ist falsch?',['Klasse: AUTO','Objekt: meinAuto','Attribut: blau','Methode: bremsen()'],2,'Attribut: Farbe',['Attribut: hupen()','Attribut: AUTO'],'„blau“ ist ein Attributwert, das Attribut heißt Farbe.');

  at(0,4);/* Tabellenkalkulation */
  const T1=[['','A','B','C'],['1','Ware','Preis','Anzahl'],['2','Heft','2','5'],['3','Stift','1','10'],['4','Mappe','4','3']];
  q(1,'Wie heißt die Zelle in Spalte B und Zeile 3?','B3',['3B','B:3','C2'],'Erst die Spalte (Buchstabe), dann die Zeile (Zahl).');
  q(1,'Womit beginnt eine Formel in der Tabellenkalkulation?','mit =',['mit #','mit ?','mit „Formel“'],'Ohne Gleichheitszeichen wird der Inhalt nur als Text oder Zahl angezeigt.');
  q(1,'Was steht in Zelle B4?','4',['1','3','Mappe'],'Spalte B, Zeile 4.',{svg:tabSvg(T1)});
  q(1,'Was berechnet =SUMME(B2:B4)?','B2 + B3 + B4',['B2 + B4','B2 · B4','B2 : B4'],'Der Doppelpunkt bedeutet „bis“: alle Zellen von B2 bis B4.');
  q(1,'Was berechnet =MITTELWERT(A1:A5)?','den Durchschnitt',['die größte Zahl','die Summe','die Anzahl'],'Summe geteilt durch Anzahl.');
  q(1,'Welche Funktion liefert die größte Zahl?','MAX',['MIN','SUMME','ANZAHL'],'MAX liefert den größten, MIN den kleinsten Wert.');
  q(2,'Welches Ergebnis hat =SUMME(C2:C4)?','18',['15','13','8'],'5 + 10 + 3 = 18.',{svg:tabSvg(T1)});
  q(2,'Welches Ergebnis hat =B2*C2?','10',['7','3','25'],'2 · 5 = 10.',{svg:tabSvg(T1)});
  q(2,'Welche Formel berechnet den Gesamtpreis der Mappen?','=B4*C4',['=B4+C4','=A4*B4','=SUMME(B4:C4)'],'Preis mal Anzahl: 4 · 3 = 12. SUMME würde Preis und Anzahl zusammenzählen: 4 + 3 = 7.',{svg:tabSvg(T1)});
  q(2,'In D2 steht =B2*C2. Du ziehst die Formel eine Zeile nach unten. Was steht in D3?','=B3*C3',['=B2*C2','=C2*D2','=B2*C3'],'Relative Bezüge wandern mit: Aus Zeile 2 wird Zeile 3.');
  q(2,'In A1 steht 10. In B1 steht =A1*2. Du änderst A1 auf 7. Was zeigt B1?','14',['20','17','7'],'Die Tabelle rechnet automatisch neu.');
  q(2,'Was bedeutet das Dollarzeichen in $B$1?','Der Bezug bleibt beim Kopieren gleich',['Der Wert wird in Dollar umgerechnet','Die Zelle wird vor dem Drucken gelöscht','Die Zelle enthält immer einen Text'],'$ macht aus einem relativen einen absoluten Bezug.');
  q(1,'Welches Diagramm zeigt Anteile an einem Ganzen am besten?','Kreisdiagramm',['Liniendiagramm','Streifen aus Text','Landkarte'],'Zum Beispiel den Anteil jeder Partei an allen Stimmen.');
  sam('funk',1,'Sammle alle Funktionen der Tabellenkalkulation.',['SUMME','MITTELWERT','MAX','MIN','ANZAHL'],[['ZELLE B2','Das ist eine Adresse'],['DIAGRAMM','Das ist eine Darstellung'],['SPALTE A','Das ist ein Teil der Tabelle']],'Funktionen rechnen mit den Werten eines Bereichs.');
  ord('durch',1,'So berechnest du den Notendurchschnitt. Ordne die Schritte.',['Noten in A1 bis A5 eintragen','Zelle A6 anklicken','=MITTELWERT(A1:A5) eingeben','mit Enter bestätigen'],'Erst die Daten, dann die Formel.');
  err('tab',2,'Gesamtpreis berechnen: Welche Zeile ist falsch?',['A2: Heft','B2: 2 (Preis)','C2: 5 (Anzahl)','D2: B2*C2'],3,'D2: =B2*C2',['D2: =B2+C2','D2: =A2*C2'],'Jede Formel beginnt mit einem Gleichheitszeichen.');

  at(0,5);/* Text und Präsentation */
  q(1,'Was bedeutet „Trennung von Inhalt und Design“?','Text und Aussehen getrennt festlegen',['Texte und Bilder in zwei Ordnern speichern','den Text zweimal schreiben','nur in Schwarz-Weiß drucken'],'Der Inhalt bleibt gleich, das Aussehen ändert man an einer Stelle, zum Beispiel über Formatvorlagen.');
  q(1,'Was ist eine Formatvorlage?','gespeichertes Aussehen für Absätze',['ein fertiger Aufsatz zum Abschreiben','ein leeres Blatt Papier','ein Bild für den Hintergrund'],'Ändert man die Vorlage „Überschrift 1“, ändern sich alle Überschriften auf einmal.');
  q(1,'Welches Programm passt für eine Einladung mit viel Text?','Textverarbeitung',['Tabellenkalkulation','Taschenrechner','Musikprogramm'],'Man wählt das Programm passend zur Aufgabe.');
  q(1,'Welches Programm passt für Vorträge mit Folien?','Präsentationsprogramm',['Tabellenkalkulation','E-Mail-Programm','Bildbetrachter'],'Es zeigt Folien nacheinander im Vollbild.');
  q(1,'Was gehört auf eine gute Folie?','wenige Stichpunkte',['der ganze Vortragstext','zehn Schriftarten','möglichst viele Effekte'],'Die Folie unterstützt den Vortrag, sie ersetzt ihn nicht.');
  q(2,'Du hast 20 Überschriften mit einer Formatvorlage erstellt. Alle sollen blau werden. Was tust du?','die Vorlage einmal ändern',['jede Überschrift einzeln ändern','das Dokument neu schreiben','alles blau ausdrucken'],'Alle Absätze mit dieser Vorlage ändern sich mit.');
  q(2,'Du willst die Taschengeld-Ausgaben eines Jahres auswerten. Welches Programm passt?','Tabellenkalkulation',['Präsentationsprogramm','Textverarbeitung','Bildbearbeitung'],'Sie rechnet Summen und zeichnet Diagramme.');
  q(1,'Welche Schrift ist auf einer Folie gut lesbar?','groß und ohne Schnörkel',['klein, damit viel Text darauf passt','gelb auf weißem Grund','jede Zeile anders'],'Wichtig sind Größe und starker Kontrast.');
  sam('folie',1,'Was macht eine gute Präsentation aus?',['wenig Text','große Schrift','starker Kontrast','passende Bilder','Quellen angeben'],[['ganze Sätze ablesen','Stichpunkte reichen'],['gelb auf weiß','Das ist schlecht lesbar'],['Effekt auf jedem Wort','Das lenkt ab']],'Klar, gut lesbar und zum Thema passend.');
  ord('vortrag',1,'Eine Präsentation vorbereiten: Ordne die Schritte.',['Thema festlegen','Informationen sammeln','Gliederung schreiben','Folien erstellen','Vortrag üben'],'Erst der Inhalt, dann das Design, dann üben.');

  at(1,0);/* Hardware */
  q(1,'Was ist Hardware?','alle Teile, die man anfassen kann',['alle Programme auf dem Computer','alle Dateien','das Internet'],'Zur Hardware gehören zum Beispiel Bildschirm, Tastatur und Prozessor.');
  q(1,'Was ist Software?','Programme und Daten',['Bildschirm und Maus','Kabel und Stecker','das Gehäuse'],'Software kann man nicht anfassen. Sie läuft auf der Hardware.');
  q(1,'Welches Bauteil rechnet im Computer?','Prozessor',['Netzteil','Bildschirm','Lautsprecher'],'Der Prozessor (CPU) führt die Befehle der Programme aus.');
  q(1,'Was passiert mit dem Arbeitsspeicher beim Ausschalten?','Sein Inhalt geht verloren',['Sein Inhalt bleibt erhalten','Er wird größer','Er wird ausgedruckt'],'Der Arbeitsspeicher (RAM) ist flüchtig. Dauerhaft speichern SSD und Festplatte.');
  q(1,'Welches Gerät ist ein Eingabegerät?','Tastatur',['Drucker','Lautsprecher','Beamer'],'Eingabegeräte bringen Daten in den Computer.');
  q(1,'Welches Gerät ist ein Ausgabegerät?','Drucker',['Maus','Mikrofon','Scanner'],'Ausgabegeräte zeigen das Ergebnis.');
  q(1,'Welches Gerät ist Ein- und Ausgabegerät zugleich?','Touchscreen',['Maus','Drucker','Mikrofon'],'Er zeigt etwas an und nimmt Berührungen auf.');
  q(1,'Wo bleiben Dateien dauerhaft gespeichert?','auf der SSD',['im Arbeitsspeicher','im Prozessor','im Bildschirm'],'SSD, Festplatte und USB-Stick behalten Daten auch ohne Strom.');
  q(2,'Viele Programme sind gleichzeitig offen und der Computer wird langsam. Was hilft am ehesten?','mehr Arbeitsspeicher',['größerer Bildschirm','schnellerer Drucker','mehr Platz auf der Festplatte'],'Laufende Programme liegen im Arbeitsspeicher. Ist er voll, wird der Computer langsam.');
  sam('ein',1,'Sammle alle Eingabegeräte.',['Tastatur','Maus','Mikrofon','Scanner','Kamera'],[['Drucker','Ausgabegerät'],['Lautsprecher','Ausgabegerät'],['Beamer','Ausgabegerät']],'Eingabegeräte liefern Daten an den Computer.');
  sam('aus',1,'Sammle alle Ausgabegeräte.',['Drucker','Bildschirm','Lautsprecher','Beamer','Kopfhörer'],[['Maus','Eingabegerät'],['Scanner','Eingabegerät'],['Mikrofon','Eingabegerät']],'Ausgabegeräte zeigen oder spielen das Ergebnis ab.');
  err('hard',1,'Bauteile im Computer: Welche Zeile ist falsch?',['Prozessor: führt Befehle aus','SSD: speichert dauerhaft','RAM: speichert dauerhaft','Maus: Eingabegerät'],2,'RAM: speichert nur bei Strom',['RAM: druckt Dateien','RAM: zeigt Bilder an'],'Der Arbeitsspeicher verliert beim Ausschalten seinen Inhalt.');

  at(1,1);/* EVA */
  q(1,'Wofür steht EVA?','Eingabe, Verarbeitung, Ausgabe',['Einschalten, Verbinden, Ausschalten','Erstellen, Verschicken, Ansehen','Eingabe, Verschlüsselung, Ausdruck'],'Jedes Informatiksystem nimmt Daten auf, verarbeitet sie und gibt ein Ergebnis aus.');
  q(1,'Taschenrechner: Du tippst 3 + 4. Welcher Schritt ist das?','Eingabe',['Verarbeitung','Ausgabe','Speicherung'],'Eintippen ist Eingabe, Rechnen Verarbeitung, Anzeigen Ausgabe.');
  q(1,'Taschenrechner: Die 7 erscheint in der Anzeige. Welcher Schritt ist das?','Ausgabe',['Eingabe','Verarbeitung','Speicherung'],'Das Ergebnis wird angezeigt.');
  q(1,'Fahrkartenautomat: Er berechnet den Preis. Welcher Schritt ist das?','Verarbeitung',['Eingabe','Ausgabe','Speicherung'],'Aus Ziel und Alter ermittelt der Automat den Preis.');
  q(1,'Um welchen Schritt wird das EVA-Modell oft erweitert?','Speicherung',['Reparatur','Werbung','Verkauf'],'Viele Systeme speichern Daten, um später weiterzurechnen.');
  q(2,'Eine automatische Tür öffnet sich, wenn jemand kommt. Was ist die Eingabe?','das Signal des Sensors',['das Öffnen der Tür','der Motor','die Glasscheibe'],'Der Sensor meldet die Person. Die Steuerung verarbeitet das, der Motor öffnet.');
  q(2,'Ein Thermostat misst 18 °C, vergleicht mit 21 °C und schaltet die Heizung ein. Was ist die Verarbeitung?','das Vergleichen',['das Messen','das Einschalten','die Heizung'],'Messen ist Eingabe, Vergleichen Verarbeitung, Einschalten Ausgabe.');
  q(1,'Was zeigt ein Zustandsdiagramm?','Zustände und Übergänge',['Preise und Rabatte im Laden','Dateien und Ordner','Bilder und Töne'],'Kreise stehen für Zustände, Pfeile für Übergänge.');
  q(2,'Ein Drehkreuz ist gesperrt. Man wirft eine Münze ein. Welcher Zustand folgt?','offen',['gesperrt','kaputt','ausgeschaltet'],'Münze: gesperrt → offen. Durchgehen: offen → gesperrt.');
  sam('eva',1,'Handyfoto: Sammle alles, was zur Eingabe gehört.',['Licht fällt auf die Kamera','Finger tippt den Auslöser','Zoom mit zwei Fingern'],[['Foto am Bildschirm','Das ist Ausgabe'],['Farben werden berechnet','Das ist Verarbeitung'],['Foto wird gedruckt','Das ist Ausgabe']],'Eingabe ist alles, was Daten ins System bringt.');
  ord('eva',1,'Getränkeautomat: Ordne nach Eingabe, Verarbeitung, Ausgabe.',['Münzen einwerfen','Sorte wählen','Automat prüft den Betrag','Getränk fällt ins Fach'],'Erst zwei Eingaben, dann Verarbeitung, dann Ausgabe.');
  ord('ampel',1,'Ordne die Zustände einer Ampel, beginnend bei Rot.',['Rot','Rot-Gelb','Grün','Gelb'],'Danach beginnt es wieder bei Rot.');
  err('eva',2,'Spracherkennung: Welche Zeile ist falsch?',['Eingabe: ins Mikrofon sprechen','Verarbeitung: Wörter erkennen','Ausgabe: Mikrofon einschalten','Speichern: Text sichern'],2,'Ausgabe: Text anzeigen',['Ausgabe: lauter sprechen','Ausgabe: Mikrofon ausstecken'],'Die Ausgabe ist das Ergebnis, hier der erkannte Text.');

  at(1,2);/* Betriebssystem und Dateien */
  q(1,'Was ist ein Betriebssystem?','Windows',['Word','Google','WhatsApp'],'Windows, macOS, Linux, Android und iOS sind Betriebssysteme.');
  q(1,'Welche Aufgabe hat das Betriebssystem?','Geräte und Programme verwalten',['Rechtschreibung in Texten prüfen','Bilder verschönern','E-Mails beantworten'],'Es verwaltet Speicher, Dateien, Geräte und startet Programme.');
  q(1,'Welches Betriebssystem läuft auf den meisten Smartphones?','Android',['Windows','Linux Mint','macOS'],'Android und iOS sind Betriebssysteme für mobile Geräte.');
  q(1,'Woran erkennt der Computer, mit welchem Programm eine Datei geöffnet wird?','an der Dateiendung',['an der Dateigröße','am Datum','an der Ordnerfarbe'],'Die Endung steht nach dem letzten Punkt, zum Beispiel .pdf oder .mp3.');
  q(1,'Welche Datei ist ein Bild?','urlaub.jpg',['urlaub.mp3','urlaub.docx','urlaub.mp4'],'.jpg und .png sind Bilder, .mp3 Ton, .mp4 Video, .docx Text.');
  q(1,'Welche Datei enthält Musik?','song.mp3',['song.png','song.pdf','song.xlsx'],'.mp3 und .wav sind Tondateien.');
  q(1,'Welche Datei gehört zu einer Tabellenkalkulation?','kosten.xlsx',['kosten.png','kosten.mp4','kosten.txt'],'.xlsx und .ods sind Tabellen.');
  q(2,'Welcher Dateiname ist am besten?','Referat_Vulkane_Kl7.pptx',['neu.pptx','Referat_neu2.pptx','Dokument1.pptx'],'Ein guter Name sagt, was drin ist.');
  q(2,'Eine Datei liegt unter Schule/Kl7/Bio/zelle.pdf. In welchem Ordner liegt sie direkt?','Bio',['Schule','Kl7','zelle'],'Der letzte Ordner vor dem Dateinamen ist Bio.');
  sam('os',1,'Sammle alle Betriebssysteme.',['Windows','macOS','Linux','Android','iOS'],[['Word','Das ist Anwendersoftware'],['Firefox','Das ist ein Browser'],['Scratch','Das ist eine Programmierumgebung']],'Betriebssysteme verwalten das Gerät.');
  sam('bild',1,'Sammle alle Bilddateien.',['foto.jpg','logo.png','karte.gif','zeichnung.svg'],[['lied.mp3','Das ist Ton'],['film.mp4','Das ist Video'],['brief.docx','Das ist Text']],'Die Dateiendung verrät den Dateityp.');
  ord('pfad',2,'eva.docx liegt im Ordner Informatik. Er liegt im Ordner Klasse 7. Ordne von außen nach innen.',['Laufwerk C','Ordner Schule','Ordner Klasse 7','Ordner Informatik','eva.docx'],'C:/Schule/Klasse 7/Informatik/eva.docx');
  err('typ',1,'Welche Zuordnung ist falsch?',['.jpg: Bild','.mp3: Musik','.mp4: Tabelle','.docx: Text'],2,'.mp4: Video',['.mp4: Ordner','.mp4: Bild'],'Tabellen haben die Endung .xlsx oder .ods.');

  at(2,0);/* Algorithmen im Alltag */
  q(1,'Was ist ein Algorithmus?','eine eindeutige Schrittfolge',['ein besonders schneller Computer','eine schwere Rechenaufgabe','ein Fehler im Programm'],'Er beschreibt Schritt für Schritt, wie man ein Problem löst.');
  q(1,'Was ist im Alltag ein Algorithmus?','ein Kochrezept',['ein Urlaubsfoto','ein Einkaufskorb','eine Uhrzeit'],'Ein Rezept beschreibt klare Schritte in fester Reihenfolge.');
  q(1,'Warum ist „Nimm etwas Salz“ für einen Computer ungeeignet?','Es ist nicht eindeutig',['Es ist für ein Programm zu lang','Salz schadet dem Computer','Es ist viel zu genau'],'Jeder Schritt muss eindeutig sein, zum Beispiel „Nimm 5 g Salz“.');
  q(1,'Was ist ein Programm?','ein Algorithmus für den Computer',['ein Ordner mit vielen Bildern darin','ein Teil des Bildschirms','ein Kabel für den Strom'],'Es ist in einer Sprache geschrieben, die der Computer ausführen kann.');
  q(2,'„Gehe zur Tür. Öffne sie. Gehe hindurch.“ Du vertauschst die ersten beiden Schritte. Was passiert?','Es klappt nicht mehr',['Es geht dann viel schneller','Es ändert sich gar nichts','Die Tür wird größer'],'Die Reihenfolge gehört zum Algorithmus.');
  q(2,'Welche Anweisung ist eindeutig?','Gehe 5 Schritte vor',['Gehe ein Stück vor','Geh mal weiter','Gehe ungefähr dorthin'],'Nur hier weiß jeder genau, was zu tun ist.');
  q(1,'Du beschreibst jemandem den Weg zum Bahnhof. Was ist wichtig?','klare Schritte in richtiger Folge',['möglichst viele schöne Adjektive im Satz','dass es sich reimt','dass es kurz vor Mittag ist'],'Eine gute Wegbeschreibung ist ein Algorithmus: eindeutig und in der richtigen Reihenfolge.');
  q(2,'„Rühre um, bis der Teig glatt ist.“ Welcher Baustein steckt darin?','eine Wiederholung',['ein Bild','eine Datei','ein Passwort'],'Rühren wird so lange wiederholt, bis die Bedingung erfüllt ist.');
  q(2,'„Falls es regnet, nimm den Schirm mit.“ Welcher Baustein steckt darin?','eine Entscheidung',['eine Wiederholung','eine Datei','eine Tabelle'],'„Falls“ ist das Signalwort für eine Entscheidung.');
  sam('algo',1,'Sammle alles, was ein Algorithmus ist.',['Kochrezept','Bauanleitung','Wegbeschreibung','Spielregeln beim Aufbau'],[['Sonnenuntergang','Keine Handlungsvorschrift'],['Gedicht','Keine Handlungsvorschrift'],['Landschaftsfoto','Keine Handlungsvorschrift']],'Ein Algorithmus beschreibt Schritte zu einem Ziel.');
  ord('zahn',1,'Zähneputzen als Algorithmus: Ordne die Schritte.',['Zahnpasta auf die Bürste geben','Zähne 2 Minuten putzen','Mund ausspülen','Zahnbürste abwaschen'],'Die Reihenfolge ist wichtig.');
  ord('tee',1,'Tee kochen: Ordne die Schritte.',['Wasser in den Kocher füllen','Wasser zum Kochen bringen','Wasser über den Teebeutel gießen','4 Minuten warten','Teebeutel herausnehmen'],'Schritt für Schritt zum Ziel.');
  ord('str',1,'Straße überqueren: Ordne die Schritte.',['am Straßenrand stehen bleiben','nach links, rechts, links sehen','warten, bis alles frei ist','zügig hinübergehen'],'Erst schauen, dann gehen.');
  err('sand',1,'Sandwich zubereiten: Welche Anweisung ist nicht eindeutig?',['Nimm zwei Scheiben Brot','Lege eine Scheibe Käse darauf','Gib irgendwas dazu','Klappe das Brot zusammen'],2,'Lege zwei Gurkenscheiben darauf',['Mach es lecker','Nimm noch ein bisschen mehr'],'Eindeutig heißt: Jeder würde genau dasselbe tun.');

  at(2,1);/* Programme mit Blöcken */
  q(1,'Was macht ein Programm mit diesen Blöcken?\ngehe 2 Schritte\ndrehe nach rechts\ngehe 1 Schritt','Es läuft eine Ecke',['Es läuft im Kreis','Es bleibt stehen','Es läuft geradeaus'],'Die Befehle werden von oben nach unten ausgeführt.');
  q(1,'In welcher Reihenfolge werden Blöcke ausgeführt?','von oben nach unten',['von unten nach oben','alle gleichzeitig','in zufälliger Folge'],'Das nennt man Sequenz.');
  q(1,'Was macht der Block „wiederhole 4-mal“?','Er führt den Inhalt 4-mal aus',['Er wartet 4 Sekunden','Er geht 4 Schritte zurück','Er startet nach 4 Minuten'],'Alles, was im Block steht, wird wiederholt.');
  q(1,'Eine Figur startet erst, wenn man die grüne Flagge anklickt. Was ist der Klick?','ein Ereignis',['eine Variable','ein Fehler','eine Farbe'],'Ereignisse starten Programmteile.');
  q(2,'„wiederhole 3-mal: gehe 2 Schritte“ Wie viele Schritte sind das?','6',['5','3','2'],'3 · 2 = 6.');
  q(2,'Womit zeichnet die Figur ein Quadrat?','4-mal: gehe 50, drehe 90°',['4-mal: gehe 50, drehe 45°','3-mal: gehe 50, drehe 90°','4-mal: gehe 50, drehe 180°'],'Ein Quadrat hat vier gleiche Seiten und vier rechte Winkel.');
  robo(1,1,{x:1,y:0,d:0},[['v',3],['r'],['v',2]]);robo(2,1,{x:3,y:1,d:0},[['v',2],['l'],['v',3]]);robo(3,1,{x:0,y:2,d:1},[['v',2],['l'],['v',2]]);robo(4,1,{x:0,y:3,d:1},[['v',3],['r'],['v',2]]);
  robo(5,1,{x:2,y:4,d:2},[['v',2],['l'],['v',1]]);robo(6,1,{x:0,y:0,d:0},[['w',3,[['v',1]]],['r'],['v',1]]);robo(7,2,{x:0,y:1,d:1},[['w',2,[['v',2]]],['l'],['v',2]]);robo(8,2,{x:0,y:0,d:0},[['w',2,[['v',1],['r'],['v',1],['l']]]]);
  robo(9,2,{x:4,y:4,d:2},[['v',1],['r'],['v',3],['l'],['v',2]]);robo(10,2,{x:4,y:0,d:3},[['v',2],['r'],['v',3],['r'],['v',1]]);robo(11,2,{x:1,y:1,d:0},[['w',3,[['v',2],['r']]]]);robo(12,2,{x:0,y:4,d:2},[['w',3,[['v',1]]],['l'],['w',2,[['v',2]]]]);
  ord('quad',1,'Die Figur soll 2 Felder vor und dann nach rechts gehen. Ordne die Blöcke.',['Wenn grüne Flagge angeklickt','gehe 2 Schritte','drehe dich nach rechts','gehe 1 Schritt'],'Zuerst das Startereignis, dann die Befehle der Reihe nach.');
  err('block',2,'Die Figur soll ein Quadrat laufen. Welche Zeile ist falsch?',['wenn Flagge angeklickt','wiederhole 3-mal:','  gehe 50 Schritte','  drehe um 90°'],1,'wiederhole 4-mal:',['wiederhole 2-mal:','wiederhole 90-mal:'],'Ein Quadrat hat vier Seiten.');
  /* ===== Aufgaben mit zwei Schritten (zw): kommen, wenn es gerade gut läuft. Der Merksatz nennt erst den Zwischenschritt, dann das Ergebnis ===== */
  at(0,1);q(2,'Rechne die Binärzahlen 0101 und 0011 in Dezimalzahlen um und addiere sie. Was kommt heraus?','8',['5','7','9'],'Erst umrechnen: 0101 ist 4 + 1 = 5 und 0011 ist 2 + 1 = 3. Dann addieren: 5 + 3 = 8.',{zw:1});
  at(0,1);q(2,'Ein Bild hat 10 mal 10 Pixel. Jedes Pixel braucht 2 Bit für seine Farbe. Wie viele Bit sind das?','200 Bit',['100 Bit','40 Bit','400 Bit'],'Erst die Pixel: 10 · 10 = 100. Dann die Bit: 100 · 2 = 200 Bit.',{zw:1});
  at(0,2);q(2,'Ein Stick hat 8 GB, davon sind 3 GB belegt. Ein Video hat 500 MB. Wie viele solche Videos passen noch darauf?','10',['5','16','6'],'Erst der freie Platz: 8 − 3 = 5 GB, das sind 5000 MB. Dann teilen: 5000 : 500 = 10.',{zw:1});
  at(0,2);q(2,'Ein Film hat 2 GB. Das Netz schafft 50 MB je Sekunde. Wie lange dauert das Laden?','40 s',['100 s','25 s','4 s'],'Erst umrechnen: 2 · 1000 = 2000 MB. Dann die Zeit: 2000 : 50 = 40 s.',{zw:1});
  at(0,4);q(2,'Was kosten alle Hefte und alle Mappen zusammen?','22',['32','14','6'],'Erst Preis mal Anzahl: 2 · 5 = 10 und 4 · 3 = 12. Dann addieren: 10 + 12 = 22.',{zw:1,svg:tabSvg(T1)});
  at(0,4);q(2,'In D2 bis D4 steht jeweils Preis mal Anzahl. Welches Ergebnis hat =SUMME(D2:D4)?','32',['18','25','7'],'Erst die Produkte: 2 · 5 = 10, 1 · 10 = 10 und 4 · 3 = 12. Dann die Summe: 10 + 10 + 12 = 32.',{zw:1,svg:tabSvg(T1)});
  at(2,1);q(2,'Eine Figur geht 3-mal je 2 Schritte vor und danach 1 Schritt zurück. Wie weit ist sie vom Start entfernt?','5 Schritte',['6 Schritte','7 Schritte','3 Schritte'],'Erst die Wiederholung: 3 · 2 = 6 Schritte. Dann zurück: 6 − 1 = 5 Schritte.',{zw:1});
  paket({id:'inf7',k:'Klasse 7',f:'Informatik',d:'Daten, Informatiksysteme und erste Algorithmen',
    mech:{versuch:q=>!!q.v,wie:INFWIE,bit:[[0,1]],folge:['versuch','plat','sam','ord','','versuch','err','plat'],schild:['plat','sam','ord','plat','sam','ord'],stein:[[0,2,'Datenmengen',INFGR.map(x=>[...x])]]},EVN:INFEV,
    orte:['Bitwiesen','Hardwarewald','Ablaufnebel','Zeichengrotten','Ordnerpass','Blockburg','Tabellenfeste','Dateitiefen','Roboterwerk'],
    bosse:['Der Nullenwächter','Der Prozessorkönig','Der Schrittzähler','Der Zeichendreher','Der Ordnermeister','Die Blockhydra','Die Tabellenkönigin','Der Dateiriese','Der Robotermeister'],LB:lb([
    ['Informationen und Daten',['Information und Daten','Binärzahlen','Datenmengen und Einheiten','Klasse, Objekt, Attribut','Tabellenkalkulation','Texte und Präsentationen']],['Informatiksysteme',['Hardware','Eingabe, Verarbeitung, Ausgabe','Betriebssystem und Dateien']],['Algorithmen',['Algorithmen im Alltag','Programme aus Blöcken']]])})}

/* ==================== Klasse 8 ==================== */
{const {q,sam,ord,err,at,lb}=pakBau('i8',2),robo=(n,afb,G,P,m)=>q(afb,`Programm lesen: Auf welchem Feld steht der Roboter am Ende?`,0,0,m||'Eingerückte Zeilen gehören zur Schleife oder zur Bedingung. Links und rechts gelten aus Sicht des Roboters.',roboFrage('i8r'+n,G,P));
  at(0,0);/* Eigenschaften */
  q(1,'Was bedeutet „Endlichkeit“ bei Algorithmen?','Er hört nach endlich vielen Schritten auf',['Er läuft immer weiter, bis jemand abschaltet','Er besteht aus genau zehn Schritten','Er liefert jedes Mal ein anderes Ergebnis'],'Ein Algorithmus muss irgendwann fertig sein.');
  q(1,'Was bedeutet „Eindeutigkeit“ bei Algorithmen?','Jeder Schritt ist klar festgelegt',['Es gibt immer nur einen einzigen Schritt','Jeder darf ihn anders verstehen','Er darf nur einmal laufen'],'Es bleibt nie offen, was als Nächstes zu tun ist.');
  q(1,'Was bedeutet „Ausführbarkeit“ bei Algorithmen?','Jeder Schritt ist machbar',['Er ist besonders kurz','Er läuft nur auf Handys','Man darf ihn verkaufen'],'Schritte wie „Teile durch 0“ sind nicht ausführbar.');
  q(1,'Was bedeutet „Allgemeingültigkeit“?','Er löst alle Aufgaben dieser Art',['Er löst nur eine einzige Aufgabe','Er gilt nur in Deutschland','Jeder kennt ihn'],'Ein Sortierverfahren sortiert jede Liste, nicht nur eine bestimmte.');
  q(1,'„Wirf so lange, bis du eine 7 würfelst.“ (normaler Würfel) Welche Eigenschaft fehlt?','Endlichkeit',['Allgemeingültigkeit','Eindeutigkeit','Kürze'],'Eine 7 kommt nie. Der Ablauf endet nicht.');
  q(2,'„Streiche das Zimmer in einer schönen Farbe.“ Welche Eigenschaft fehlt?','Eindeutigkeit',['Endlichkeit','Allgemeingültigkeit','Geschwindigkeit'],'Was schön ist, sieht jeder anders.');
  q(2,'„Springe 100 m hoch.“ Welche Eigenschaft fehlt?','Ausführbarkeit',['Eindeutigkeit','Endlichkeit','Allgemeingültigkeit'],'Das kann niemand ausführen.');
  q(2,'Ein Algorithmus addiert nur 3 und 4. Welche Eigenschaft fehlt?','Allgemeingültigkeit',['Endlichkeit','Eindeutigkeit','Ausführbarkeit'],'Er sollte beliebige Zahlen addieren können.');
  q(1,'„Wiederhole für immer: Gehe einen Schritt.“ Welche Eigenschaft fehlt?','Endlichkeit',['Eindeutigkeit','Allgemeingültigkeit','Ausführbarkeit'],'Der Ablauf hört nie auf.');
  q(2,'Ein Algorithmus soll zwei Zahlen teilen. Welcher Fall macht ihn unausführbar?','Teilen durch 0',['Teilen durch 1','Teilen durch 2','Teilen von 0 durch 5'],'Durch 0 kann man nicht teilen. Diesen Fall muss der Algorithmus vorher abfangen.');
  sam('eig',1,'Sammle alle Eigenschaften von Algorithmen.',['endlich','eindeutig','ausführbar','allgemeingültig'],[['geheim','Das ist keine Bedingung'],['bunt','Das ist keine Bedingung'],['zufällig','Er soll genau festgelegt sein']],'Endlich, eindeutig, ausführbar, allgemeingültig.');
  ord('max',2,'So findest du die größte Zahl auf 10 Karten. Ordne die Schritte.',['Nimm die erste Karte als Merkzahl','Sieh dir die nächste Karte an','Ist sie größer, wird sie die Merkzahl','Wiederhole das bis zur letzten Karte','Die Merkzahl ist das Ergebnis'],'Der Ablauf funktioniert für jede Anzahl von Karten.');
  err('eig',1,'Welche Zuordnung ist falsch?',['endlich: hört irgendwann auf','eindeutig: jeder Schritt ist klar','ausführbar: jeder Schritt geht','allgemeingültig: nur eine Aufgabe'],3,'allgemeingültig: alle solchen Aufgaben',['allgemeingültig: alle finden ihn gut','allgemeingültig: läuft überall schnell'],'Allgemeingültig heißt: für alle Aufgaben derselben Art.');

  at(0,1);/* Sequenz, Wiederholung */
  q(1,'Was ist eine Sequenz?','Schritte der Reihe nach',['eine Entscheidung mit Bedingung','eine Wiederholung','ein Fehler im Programm'],'Die Anweisungen werden nacheinander ausgeführt.');
  q(1,'Was ist eine Zählschleife?','Wiederholung mit fester Anzahl',['Wiederholung, die niemals endet','eine Entscheidung mit zwei Wegen','eine einzelne Anweisung'],'Zum Beispiel „wiederhole 10-mal“.');
  q(1,'Wann nimmt man eine Schleife mit Bedingung?','wenn die Anzahl unbekannt ist',['wenn die Anzahl feststeht','wenn nichts wiederholt wird','wenn es schnell gehen soll'],'Zum Beispiel „solange vorne frei: gehe weiter“.');
  q(1,'Wo prüft die kopfgesteuerte Schleife ihre Bedingung?','vor jedem Durchlauf',['nach jedem Durchlauf','nur ganz am Ende','nur beim ersten Durchlauf'],'Ist die Bedingung gleich am Anfang falsch, läuft die Schleife kein einziges Mal.');
  q(1,'Wie oft läuft eine fußgesteuerte Schleife mindestens?','einmal',['keinmal','zweimal','zehnmal'],'Die Bedingung wird erst nach dem Durchlauf geprüft.');
  q(2,'wiederhole 4-mal:\n  gehe 3 Schritte\nWie viele Schritte sind das zusammen?','12',['7','4','3'],'4 · 3 = 12.');
  q(2,'wiederhole 3-mal:\n  gehe 2 Schritte\ngehe 1 Schritt\nWie viele Schritte sind das zusammen?','7',['9','6','5'],'3 · 2 + 1 = 7. Die letzte Zeile gehört nicht zur Schleife.');
  q(2,'Welchen Wert hat zahl am Ende?\nzahl = 1\nwiederhole 3-mal:\n  zahl = zahl · 2','8',['6','2','7'],'1 → 2 → 4 → 8.');
  q(2,'„Rühre, bis der Zucker gelöst ist.“ Welche Struktur ist das?','Schleife mit Bedingung',['Zählschleife','Verzweigung','Sequenz'],'Man weiß vorher nicht, wie oft man rühren muss.');
  robo(1,1,{x:0,y:0,d:0},[['w',2,[['v',2]]],['r'],['v',3]]);robo(2,1,{x:4,y:0,d:0},[['w',3,[['v',1]]],['l'],['v',2]]);robo(3,2,{x:0,y:4,d:1},[['w',2,[['v',1],['r'],['v',1],['l']]]]);robo(4,2,{x:0,y:0,d:0},[['w',4,[['v',1]]],['r'],['w',2,[['v',1]]]]);
  robo(5,2,{x:1,y:1,d:1},[['w',3,[['v',2],['l']]]]);robo(6,2,{x:0,y:1,d:0},[['s',[['v',1]]],['r'],['v',2]],'Der Roboter geht so lange weiter, bis vor ihm der Rand oder eine Mauer ist.');robo(7,2,{x:0,y:0,d:1,w:['3,0']},[['s',[['v',1]]],['l'],['v',3]],'„solange vorne frei“ endet an der Mauer.');robo(8,2,{x:4,y:4,d:2,w:['4,1']},[['s',[['v',1]]],['r'],['s',[['v',1]]]],'Beide Schleifen laufen, bis vorne nicht mehr frei ist.');
  ord('zaun',2,'10-mal hüpfen und dann „Fertig“ sagen: Ordne die Blöcke.',['zaehler = 0','solange zaehler < 10:','  hüpfe','  zaehler = zaehler + 1','sage „Fertig“'],'Erst den Zähler anlegen. Nach der Schleife kommt „Fertig“.');
  err('endlos',2,'Die Schleife soll 5-mal laufen, endet aber nie. Welche Zeile ist falsch?',['zaehler = 0','solange zaehler < 5:','  gehe 1 Schritt','  zaehler = zaehler + 0'],3,'  zaehler = zaehler + 1',['  zaehler = zaehler − 1','  zaehler = 0'],'Der Zähler muss wachsen, sonst bleibt die Bedingung immer wahr.');
  sam('schl',1,'Sammle alles, was eine Wiederholung ist.',['solange es regnet: warte','wiederhole 5-mal: hüpfe','rühre, bis alles glatt ist','für jedes Kind: verteile Obst'],[['falls es regnet: Schirm','Das ist eine Verzweigung'],['gehe 3 Schritte vor','Das ist eine Anweisung'],['falls Rot: anhalten','Das ist eine Verzweigung']],'Signalwörter: solange, wiederhole, bis, für jedes.');

  at(0,2);/* Verzweigung */
  q(1,'Was ist eine Verzweigung?','eine Entscheidung im Programm',['eine Wiederholung mit Zähler','ein Fehler im Programm','ein Kommentar im Text'],'„Falls … dann … sonst …“: Je nach Bedingung läuft ein anderer Teil.');
  q(1,'Was kann eine Bedingung sein?','wahr oder falsch',['laut oder leise','groß oder klein','schnell oder langsam'],'Zum Beispiel „alter > 12“: Das stimmt oder es stimmt nicht.');
  q(1,'Wann wird der „sonst“-Teil ausgeführt?','wenn die Bedingung falsch ist',['wenn die Bedingung wahr ist','immer nach dem dann-Teil','nur beim ersten Start'],'Ist die Bedingung wahr, läuft der „dann“-Teil.');
  q(2,'Was sagt das Programm?\npunkte = 40\nfalls punkte > 50: sage „Gewonnen“\nsonst: sage „Nochmal“','Nochmal',['Gewonnen','beides','nichts'],'40 > 50 ist falsch, also läuft der sonst-Teil.');
  q(2,'Wie hoch ist der Preis?\nalter = 14\nfalls alter < 14: preis = 5\nsonst: preis = 8','8',['5','14','13'],'14 < 14 ist falsch, also gilt der sonst-Teil.');
  q(2,'Welche Bedingung prüft, ob jemand mindestens 12 Jahre alt ist?','alter ≥ 12',['alter > 12','alter < 12','alter = 12'],'„Mindestens 12“ schließt die 12 mit ein.');
  q(2,'Eintritt: „unter 6 Jahren frei“. Welche Bedingung passt?','alter < 6',['alter ≤ 6','alter > 6','alter = 6'],'Mit genau 6 Jahren muss man schon bezahlen.');
  robo(9,1,{x:1,y:1,d:0,w:['1,2']},[['f',[['v',1]],[['r']]],['v',2]],'Vorne steht eine Mauer, also läuft der sonst-Teil.');robo(10,1,{x:1,y:1,d:0},[['f',[['v',2]],[['r']]],['v',1]],'Vorne ist frei, also läuft der erste Teil.');robo(11,2,{x:0,y:2,d:1,w:['2,2']},[['w',2,[['f',[['v',1]],[['l'],['v',1]]]]],['v',1]],'Bei jedem Durchlauf wird neu geprüft, ob vorne frei ist.');robo(12,2,{x:2,y:0,d:0,w:['2,3']},[['w',3,[['f',[['v',1]],[['r']]]]],['v',2]],'Bei jedem Durchlauf wird neu geprüft, ob vorne frei ist.');robo(13,2,{x:4,y:2,d:3,w:['1,2']},[['s',[['v',1]]],['f',[['v',1]],[['r'],['v',2]]]],'Erst läuft die Schleife bis zur Mauer. Danach ist vorne nicht frei.');
  sam('verz',1,'Sammle alle Bedingungen, die wahr oder falsch sein können.',['alter > 12','es regnet','punkte = 100','Taste gedrückt'],[['gehe 3 Schritte','Das ist eine Anweisung'],['drehe nach links','Das ist eine Anweisung'],['wiederhole 5-mal','Das ist eine Schleife']],'Auf eine Bedingung kann man mit Ja oder Nein antworten.');
  ord('ampel',1,'Fußgängerampel als Programm: Ordne die Blöcke.',['wiederhole fortlaufend:','  falls Ampel grün ist:','    gehe über die Straße','  sonst:','    bleib stehen'],'Zuerst die Schleife, darin die Verzweigung mit beiden Fällen.');
  err('verz',2,'Ab 100 Punkten gewinnt man. Welche Zeile ist falsch?',['frage nach punkte','falls punkte < 100:','  sage „Gewonnen!“','sonst: sage „Weiter üben“'],1,'falls punkte ≥ 100:',['falls punkte = 0:','falls punkte > 1000:'],'„Ab 100“ heißt 100 oder mehr.');

  at(0,3);/* Algorithmen in der Gesellschaft */
  q(1,'Warum zeigen dir soziale Medien vor allem ähnliche Videos?','Algorithmen werten dein Verhalten aus',['Es gibt keine anderen Videos im Netz','Ein Mensch sucht sie für dich aus','Die Reihenfolge ist immer rein zufällig'],'Was du ansiehst, likest und wie lange du bleibst, bestimmt die nächsten Vorschläge.');
  q(1,'Was ist personalisierte Werbung?','Werbung passend zu deinen Daten',['Werbung, die alle gleich sehen','Werbung nur für Erwachsene','Werbung auf Plakaten'],'Suchanfragen, Alter und Standort bestimmen, welche Werbung erscheint.');
  q(1,'Was ist ein Smarthome?','Haus mit vernetzten Geräten',['Haus mit besonders vielen Fenstern','Haus ganz ohne Strom','Haus aus dem 3D-Drucker'],'Heizung, Licht und Rollläden steuern sich nach festgelegten Regeln.');
  q(1,'Was ist eine Filterblase?','Man sieht fast nur, was zur eigenen Meinung passt',['Ein Programm entfernt alle Viren von deinem Computer','Fotos werden automatisch schöner gemacht','Die Verbindung wird langsamer'],'Algorithmen zeigen Ähnliches. Andere Meinungen kommen dann kaum noch vor.');
  q(1,'Was sind In-App-Käufe?','Käufe innerhalb einer App',['Käufe im Laden mit dem Handy','der Kauf eines neuen Handys','kostenlose Updates'],'Viele Gratis-Spiele verdienen so ihr Geld.');
  q(2,'Ein Spiel gibt dir jeden Tag eine Belohnung, aber nur, wenn du dich einloggst. Was ist das Ziel?','Du sollst oft wiederkommen',['Du sollst schneller lernen','Dein Akku soll geschont werden','Du sollst weniger spielen'],'Solche Regeln sollen dich an das Spiel binden.');
  q(2,'Smarthome-Regel: „Falls Fenster offen, Heizung aus.“ Welche Struktur ist das?','Verzweigung',['Zählschleife','Sequenz','Variable'],'„Falls …“ ist eine Bedingung.');
  q(2,'Wie verhinderst du ungewollte In-App-Käufe?','Käufe mit Passwort schützen',['das Handy leiser stellen','den Bildschirm dunkler stellen','mehr Apps installieren'],'In den Einstellungen lassen sich Käufe sperren oder mit Passwort schützen.');
  q(1,'Welche App nutzt einen Algorithmus, um den schnellsten Weg zu finden?','Navigations-App',['Taschenlampen-App','Wecker','Kamera-App'],'Sie vergleicht viele Wege und nutzt dabei auch aktuelle Staudaten.');
  q(2,'Wie verkleinerst du eine Filterblase?','verschiedene Quellen lesen',['nur einer Seite vertrauen','mehr Likes verteilen','länger in der App bleiben'],'Wer gezielt andere Quellen liest, sieht auch andere Meinungen.');
  sam('spur',2,'Welche Daten nutzen Apps, um dir Inhalte vorzuschlagen?',['angesehene Videos','Likes','Suchanfragen','Standort','Verweildauer'],[['deine Schuhgröße','Die kennt die App meist nicht'],['Wetter von gestern','Das sagt nichts über dich'],['Farbe der Handyhülle','Die kennt die App nicht']],'Aus vielen kleinen Spuren entsteht ein Profil.');
  ord('vor',2,'So entsteht ein Videovorschlag. Ordne die Schritte.',['Du siehst dir Videos an','Die App speichert dein Verhalten','Der Algorithmus sucht Ähnliches','Dir werden neue Videos gezeigt'],'Eingabe, Speicherung, Verarbeitung, Ausgabe.');

  at(1,0);/* Suchen */
  q(1,'Wie findest du eine genaue Wortfolge mit der Suchmaschine?','mit Anführungszeichen',['mit einem Ausrufezeichen','mit lauter Großbuchstaben','mit Kommas'],'„Klasse 8 Vulkan Referat“ in Anführungszeichen sucht genau diese Wortfolge.');
  q(1,'Was bewirkt ein Minus vor einem Suchwort?','Das Wort wird ausgeschlossen',['Das Wort wird besonders wichtig','Das Wort wird übersetzt','Die Suche dauert länger'],'„Jaguar -Auto“ findet Seiten über das Tier.');
  q(1,'Was bedeutet der Hinweis „Anzeige“ bei einem Suchergebnis?','Jemand hat dafür bezahlt',['Das Ergebnis ist besonders wahr','Es ist das neueste Ergebnis','Es ist nur ein Bild'],'Bezahlte Ergebnisse stehen oft ganz oben.');
  q(1,'Welche Suchanfrage passt am besten: Wie hoch ist der Fichtelberg?','Fichtelberg Höhe',['Berg','Ich möchte bitte wissen','hoch'],'Wenige genaue Stichwörter liefern die besten Treffer.');
  q(2,'Du suchst das Tier Jaguar, findest aber nur Autos. Was hilft?','Jaguar -Auto Raubkatze',['JAGUAR','Jaguar Jaguar Jaguar','Auto Jaguar Preis'],'Zusätzliche Stichwörter und das Minus schränken die Suche ein.');
  q(1,'Was steht bei der Trefferliste meist nicht fest?','ob der Inhalt stimmt',['die Adresse der Seite','der Titel der Seite','die Reihenfolge'],'Weit oben heißt nicht automatisch richtig.');
  q(1,'Was macht eine Suchmaschine, bevor du suchst?','Sie legt ein Verzeichnis vieler Seiten an',['Sie druckt alle Webseiten als Buch aus','Sie löscht alle Seiten mit falschem Inhalt','Sie wartet, bis jemand etwas eingibt'],'Programme durchsuchen ständig das Netz und tragen Seiten in einen Index ein. Darin wird dann gesucht.');
  q(2,'Welche Suchanfrage findet nur Seiten der TU Dresden?','Mensa site:tu-dresden.de',['Mensa TU','Mensa -tu-dresden.de','die Mensa bitte'],'site: beschränkt die Suche auf eine Domain.');
  q(1,'Welche Suchmaschine gibt es wirklich?','Ecosia',['Android','Outlook','Excel'],'Google, Bing, Ecosia und DuckDuckGo sind Suchmaschinen.');
  q(2,'Du darfst ein fremdes Foto im Referat zeigen. Was gehört dazu?','die Quelle',['dein Passwort','die Uhrzeit','ein Farbfilter'],'Wer fremdes Material nutzt, gibt an, woher es stammt.');
  sam('such',1,'Sammle gute Tipps für die Suche im Internet.',['genaue Stichwörter','Anführungszeichen nutzen','mehrere Quellen vergleichen','Datum der Seite prüfen'],[['nur den ersten Treffer lesen','Das reicht oft nicht'],['ganze Aufsätze eintippen','Wenige Stichwörter reichen'],['Anzeigen immer glauben','Sie sind bezahlt']],'Gezielt suchen und Ergebnisse prüfen.');
  ord('such',1,'Für ein Referat recherchieren: Ordne die Schritte.',['Thema und Fragen festlegen','passende Suchwörter wählen','Treffer auswählen und lesen','Angaben mit anderen Seiten vergleichen','Quellen notieren'],'Erst planen, dann suchen, prüfen und Quellen angeben.');

  at(1,1);/* E-Mail und Zusammenarbeit */
  q(1,'Wofür steht CC in einer E-Mail?','Kopie, für alle sichtbar',['Kopie, für andere unsichtbar','Anhang der E-Mail','Antwort an den Absender'],'Wer in CC steht, bekommt eine Kopie. Alle Empfänger sehen das.');
  q(1,'Wofür nutzt man BCC?','Kopie, für andere unsichtbar',['für besonders große Anhänge','Kopie, für alle sichtbar','für eilige Nachrichten'],'Die Adressen in BCC sehen die anderen Empfänger nicht. Das schützt sie.');
  q(1,'Was gehört in den Betreff?','kurz das Thema',['der ganze Text','deine Adresse','nichts'],'So weiß der Empfänger sofort, worum es geht.');
  q(1,'Was ist die Netiquette?','Regeln für höflichen Umgang im Netz',['ein Programm, das Viren im Netz findet','ein besonders schnelles Kabel','eine Suchmaschine für Kinder'],'Höflich bleiben, nicht beleidigen, sachlich antworten.');
  q(1,'Was bedeutet es, in Nachrichten ALLES GROSS zu schreiben?','Es wirkt wie Schreien',['Es ist besonders höflich','Es geht schneller','Es spart Speicher'],'Deshalb verzichtet man darauf.');
  q(1,'Was ist der Vorteil eines gemeinsamen Online-Dokuments?','Alle arbeiten gleichzeitig daran',['Nur eine Person darf es lesen','Man braucht dafür kein Internet','Niemand sieht die Änderungen'],'Jeder sieht sofort, was die anderen ändern.');
  q(2,'Du schickst eine Mail an 25 Eltern, die sich nicht kennen. Wohin mit den Adressen?','in BCC',['in CC','in den Betreff','in den Anhang'],'So bleiben die Adressen untereinander geheim.');
  q(2,'Welche Mail an eine Lehrkraft ist am besten?','mit Betreff, Anrede und Gruß',['nur mit dem Text „hey kannst du mal“','ohne Betreff und ohne Namen','nur mit Emojis'],'Betreff, Anrede, klares Anliegen, Gruß und Name.');
  q(1,'Was passiert mit einem Anhang, der zu groß ist?','Die Mail kommt oft nicht an',['Die Mail kommt doppelt an','Der Anhang wird schneller','Der Computer geht aus'],'Große Dateien teilt man besser über einen Cloudspeicher.');
  q(2,'Du klickst bei einer Klassenmail auf „Allen antworten“. Wer liest die Antwort?','alle Empfänger der Mail',['nur der Absender','nur die Schulleitung','niemand'],'Oft reicht „Antworten“, dann liest nur der Absender mit.');
  sam('mail',1,'Sammle alles, was zu einer guten E-Mail gehört.',['Betreff','Anrede','klares Anliegen','Gruß und Name'],[['nur Großbuchstaben','Das wirkt wie Schreien'],['Passwort im Text','Passwörter verschickt man nie'],['20 Emojis','Das passt nicht']],'So wird sie gelesen und verstanden.');
  ord('mail',1,'Eine E-Mail mit Foto schreiben: Ordne die Schritte.',['Empfänger eintragen','Betreff schreiben','Text mit Anrede und Gruß schreiben','Foto anhängen','noch einmal prüfen','senden'],'Vor dem Senden prüft man Empfänger und Anhang.');
  err('cc',1,'Adressfelder einer E-Mail: Welche Zeile ist falsch?',['An: Hauptempfänger','CC: Kopie, für alle sichtbar','BCC: Kopie, für alle sichtbar','Betreff: Thema der Mail'],2,'BCC: Kopie, für andere unsichtbar',['BCC: Anhang der Mail','BCC: Name des Absenders'],'Das B steht für „blind“.');

  at(1,2);/* Passwörter und Phishing */
  q(1,'Welches Passwort ist am sichersten?','Tr7!kaBlau#Mond92',['12345678','passwort','Lina2011'],'Lang, mit verschiedenen Zeichen und ohne persönliche Daten.');
  q(1,'Was macht ein Passwort am meisten sicherer?','mehr Zeichen',['der eigene Name','das Geburtsdatum','ein Haustiername'],'Jedes weitere Zeichen vervielfacht die Zahl der Möglichkeiten.');
  q(1,'Warum braucht jedes Konto ein eigenes Passwort?','Sonst sind bei einem Leck alle Konten offen',['Sonst wird der Computer mit der Zeit viel langsamer','Weil es gesetzlich vorgeschrieben ist','Damit man es sich leichter merkt'],'Ein Passwort-Manager hilft, viele Passwörter zu verwalten.');
  q(1,'Was ist Phishing?','Betrug mit gefälschten Nachrichten',['Schutzprogramm gegen Computerviren','Sammeln von schönen Bildern','ein Online-Spiel'],'Betrüger wollen mit gefälschten Mails oder Seiten an deine Zugangsdaten.');
  q(1,'Eine „Bank“ fragt per Mail nach deinem Passwort. Was tust du?','nicht antworten, Mail löschen',['das Passwort schnell zuschicken','auf den Link in der Mail klicken','die Mail an Freunde weiterleiten'],'Echte Banken fragen nie per Mail nach Passwörtern.');
  q(1,'Was sind Metadaten eines Fotos?','Angaben wie Ort und Uhrzeit',['die Personen auf dem Bild','die Farben und der Kontrast','der Rahmen um das Bild'],'Sie werden oft unbemerkt mitgeschickt und können deinen Standort verraten.');
  q(2,'Absender: service@paypa1.com. Woran erkennst du den Betrug?','1 statt l in der Adresse',['am Wort service','am @-Zeichen','an der Endung .com'],'Betrüger nutzen Adressen, die dem Original sehr ähnlich sehen.');
  q(2,'Ein Freund bittet dich per Messenger plötzlich um Geld. Was tust du zuerst?','ihn anrufen und nachfragen',['ihm sofort das Geld schicken','den Link in der Nachricht öffnen','ihm deine PIN senden'],'Vielleicht hat jemand sein Konto übernommen. Prüfe auf einem anderen Weg, ob die Nachricht echt ist.');
  q(1,'Was bedeutet Authentizität einer Nachricht?','Sie stammt wirklich vom Absender',['Sie wurde besonders schnell zugestellt','Sie ist länger als eine Seite','Sie enthält ein Bild'],'Man kann prüfen, dass der Absender echt ist.');
  q(1,'Was ist Zwei-Faktor-Anmeldung?','Passwort und zusätzlicher Code',['zwei Personen melden sich an','das Passwort zweimal tippen','zwei Konten mit einem Passwort'],'Ohne den zweiten Faktor, zum Beispiel einen Code am Handy, hilft ein gestohlenes Passwort nichts.');
  sam('phish',1,'Sammle alle Warnzeichen für Phishing.',['Drohung mit Kontosperrung','großer Zeitdruck','Frage nach dem Passwort','seltsame Absenderadresse','unerwarteter Anhang'],[['persönliche Anrede','Das ist eher ein gutes Zeichen'],['bekannte Adresse','Das ist eher ein gutes Zeichen'],['kein Link enthalten','Das ist unverdächtig']],'Bei Zeitdruck und Drohungen immer misstrauisch sein.');
  sam('pw',1,'Was macht ein Passwort sicher?',['mindestens 12 Zeichen','große und kleine Buchstaben','Ziffern und Sonderzeichen','für jedes Konto ein anderes'],[['der eigene Name','Das errät man leicht'],['das Geburtsdatum','Das errät man leicht'],['Zettel am Bildschirm','Den sieht jeder']],'Lang, gemischt, einmalig und geheim.');
  ord('pwst',2,'Ordne die Passwörter. Das unsicherste kommt zuerst.',['1234','sommer','Sommer2024','k7!Rq9#vLm2$x'],'Kurz und bekannt ist schlecht, lang und zufällig ist gut.');
  err('pw',1,'Welcher Tipp ist falsch?',['Passwort mit vielen Zeichen wählen','Passwort-Manager nutzen','überall dasselbe Passwort nehmen','Passwort niemandem verraten'],2,'für jedes Konto ein eigenes nehmen',['Passwort per Mail verschicken','Passwort laut vorlesen'],'Wird ein Konto geknackt, sind sonst alle offen.');

  at(1,3);/* Adressen */
  q(1,'https://www.schule.de/klasse8/plan.html: Was ist die Domain?','schule.de',['https','plan.html','klasse8'],'Die Domain besteht aus Name und Endung, hier schule und de.');
  q(1,'https://www.schule.de/klasse8/plan.html: Was ist das Protokoll?','https',['www','de','plan.html'],'Es steht ganz vorn vor dem Doppelpunkt.');
  q(1,'https://www.schule.de/klasse8/plan.html: Was ist die Datei?','plan.html',['klasse8','schule.de','www'],'Der Dateiname steht am Ende.');
  q(1,'Was bedeutet das „s“ in https?','verschlüsselte Verbindung',['besonders schnelle Verbindung','Seite ist kostenlos','sehr große Seite'],'Die Daten sind unterwegs vor Mitlesen geschützt. Ob die Seite ehrlich ist, sagt es nicht.');
  q(1,'Welche Endung ist die Top-Level-Domain von www.museum-dresden.de?','.de',['www','museum','dresden'],'Sie steht hinter dem letzten Punkt der Domain.');
  q(1,'Was steht in einer E-Mail-Adresse vor dem @?','der Benutzername',['die Domain','das Land','das Passwort'],'name@anbieter.de: Vorn der Benutzer, hinten der Anbieter.');
  q(1,'mia@web.de: Was ist „web.de“?','die Domain des Anbieters',['der Benutzername','der Betreff','das Protokoll'],'Dort liegt das Postfach.');
  q(2,'Welche Adresse gehört wirklich zu musterbank.de?','https://www.musterbank.de/login',['https://musterbank.login-de.com','https://www.musterbank.de.konto.net','https://mustrbank.de/login'],'Entscheidend ist der Teil direkt vor dem ersten einzelnen Schrägstrich, von hinten gelesen.');
  q(2,'Welche E-Mail-Adresse ist richtig aufgebaut?','ben.kurz@schule.de',['ben.kurz.schule.de','@benkurz.de','ben kurz@schule'],'Benutzername, @, Domain mit Endung. Leerzeichen sind nicht erlaubt.');
  ord('url',1,'Ordne die Teile der Web-Adresse von vorn nach hinten.',['https://','www.','museum.de','/tiere/','loewe.html'],'Protokoll, Rechnername, Domain, Ordner, Datei: https://www.museum.de/tiere/loewe.html');
  ord('madr',1,'Baue eine E-Mail-Adresse. Ordne die Teile.',['lina.berg','@','schule','.de'],'lina.berg@schule.de');
  err('url',2,'https://www.zoo.de/tiere/affe.html: Welche Zeile ist falsch?',['Protokoll: https','Domain: zoo.de','Ordner: affe.html','Top-Level-Domain: de'],2,'Ordner: tiere',['Ordner: www','Ordner: https'],'affe.html ist die Datei. Sie liegt im Ordner tiere.');
  sam('tld',1,'Sammle alle Top-Level-Domains.',['.de','.com','.org','.net','.eu'],[['www','Das ist der Rechnername'],['.pdf','Das ist eine Dateiendung'],['https','Das ist das Protokoll']],'Sie stehen ganz am Ende der Domain.');

  at(1,4);/* Informationen prüfen */
  q(1,'Was sind Fake News?','absichtlich falsche Nachrichten',['besonders neue und wichtige Nachrichten','Werbung für Zeitungen','Nachrichten ohne Bild'],'Sie sollen täuschen oder Meinungen beeinflussen.');
  q(1,'Was findest du im Impressum einer Webseite?','wer verantwortlich ist',['wie viele Leute sie besuchen','die Passwörter der Nutzer','den Wetterbericht'],'Fehlt es, ist das ein Warnzeichen.');
  q(1,'Was ist ein Deepfake?','ein künstlich gefälschtes Video',['ein Foto aus großer Tiefe','ein sehr altes Video ohne Ton','ein Programm gegen Viren'],'Mit KI lassen sich Gesichter und Stimmen täuschend echt nachmachen.');
  q(1,'Wie prüfst du, ob ein Foto wirklich zum Bericht gehört?','mit der Bilder-Rückwärtssuche',['mit einem Farbfilter','durch Ausdrucken','durch Vergrößern'],'Sie zeigt, wo das Bild schon früher aufgetaucht ist.');
  q(1,'Was darf man über Texte aus einem KI-Chatbot sagen?','Sie können Fehler enthalten',['Sie stimmen ohne Ausnahme immer','Sie sind immer frei erfunden','Ein Mensch prüft sie vorher'],'KI-Texte klingen überzeugend, auch wenn der Inhalt falsch ist.');
  q(2,'Eine Nachricht steht nur auf einer einzigen, unbekannten Seite. Was tust du?','weitere Quellen suchen',['sofort an alle weiterleiten','fest daran glauben','die Seite ausdrucken'],'Berichten mehrere bekannte Medien darüber, ist sie glaubwürdiger.');
  q(2,'Welche Quelle ist für ein Referat über Vulkane am verlässlichsten?','Lexikon der Schulbibliothek',['Kommentar von „VulkanFan77“','Werbeanzeige für einen Urlaub','Kettenbrief im Messenger'],'Man weiß, wer es geschrieben und geprüft hat.');
  q(2,'Warum verbreiten sich Falschmeldungen oft so schnell?','Sie lösen starke Gefühle aus',['Sie sind besonders lang','Sie sind immer wahr','Sie kosten Geld'],'Wut, Angst und Staunen führen dazu, dass viele sie ungeprüft teilen.');
  sam('seri',1,'Woran erkennst du eine verlässliche Webseite?',['Impressum vorhanden','Autor genannt','Quellen angegeben','aktuelles Datum'],[['nur Großbuchstaben','Das wirkt unseriös'],['keine Angabe zum Autor','Dann weiß man nicht, wer schreibt'],['reißerische Überschrift','Das ist ein Warnzeichen']],'Wer schreibt, wann und mit welchen Quellen?');
  q(1,'Was ist ein Kettenbrief?','Nachricht zum Weiterschicken',['ein Brief aus Metall','ein sehr alter Brief','eine Rechnung'],'Kettenbriefe machen oft Angst oder versprechen Glück. Man löscht sie einfach.');
  q(2,'Ein Foto zeigt eine Überschwemmung „von heute“. Die Rückwärtssuche findet es schon 2013. Was heißt das?','Das Foto ist alt',['Das Foto ist von heute','Das Foto ist gemalt','Die Suche ist kaputt'],'Echte alte Bilder werden oft in einen falschen Zusammenhang gestellt.');
  ord('fake',1,'Eine Nachricht prüfen: Ordne die Schritte.',['Überschrift und Text ganz lesen','Autor und Impressum prüfen','andere Quellen vergleichen','entscheiden, ob du sie teilst'],'Erst prüfen, dann teilen.');
  err('info',1,'Welcher Tipp ist falsch?',['Quelle und Autor prüfen','Datum beachten','Alles sofort weiterleiten','Mehrere Seiten vergleichen'],2,'Erst prüfen, dann weiterleiten',['Nur die Überschrift lesen','Nur Bilder ansehen'],'Wer ungeprüft teilt, verbreitet vielleicht Falsches.');
  /* ===== Aufgaben mit zwei Schritten (zw): kommen, wenn es gerade gut läuft. Der Merksatz nennt erst den Zwischenschritt, dann das Ergebnis ===== */
  at(0,1);q(2,'Welchen Wert hat zahl am Ende?\nzahl = 2\nwiederhole 3-mal:\n  zahl = zahl + 3\nzahl = zahl · 2','22',['11','10','16'],'Erst die Schleife: 2 + 3 + 3 + 3 = 11. Dann die letzte Zeile, nur einmal: 11 · 2 = 22.',{zw:1});
  at(0,2);q(2,'Wie viel kosten 4 Karten?\npreis = 20\nanzahl = 4\nfalls anzahl ≥ 3: preis = preis − 5\nkosten = preis · anzahl','60',['80','75','15'],'Erst die Bedingung: 4 ≥ 3 ist wahr, der Preis ist 20 − 5 = 15. Dann die Kosten: 15 · 4 = 60.',{zw:1});
  at(0,2);q(2,'Welchen Wert hat punkte am Ende?\npunkte = 0\nwiederhole 4-mal:\n  punkte = punkte + 10\nfalls punkte > 30: punkte = punkte + 5','45',['40','60','35'],'Erst die Schleife: 4 · 10 = 40. Dann die Bedingung: 40 > 30 ist wahr, also 40 + 5 = 45.',{zw:1});
  at(1,2);q(2,'Eine PIN hat 3 Ziffern. Ein Programm probiert 100 PINs je Sekunde. Wie lange braucht es für alle?','10 s',['1000 s','100 s','30 s'],'Erst die Möglichkeiten: 10 · 10 · 10 = 1000. Dann die Zeit: 1000 : 100 = 10 s. Darum sind kurze PINs unsicher.',{zw:1});
  paket({id:'inf8',k:'Klasse 8',f:'Informatik',d:'Algorithmen und vernetzte Systeme',
    mech:{versuch:q=>!!q.v,wie:{robo:INFWIE.robo},folge:['versuch','plat','sam','ord','','versuch','err','plat'],schild:['plat','sam','ord','plat','sam','ord']},EVN:INFEV,
    orte:['Schleifenwiesen','Adresswald','Entscheidungsnebel','Postgrotten','Suchpass','Passwortburg','Zählerfeste','Netztiefen','Programmwerk'],
    bosse:['Der Endlosläufer','Der Adresswächter','Der Zweigmeister','Der Postriese','Der Suchmeister','Die Netzhydra','Die Zählkönigin','Der Fälscher','Der Programmwächter'],LB:lb([
    ['Algorithmen',['Eigenschaften von Algorithmen','Sequenz und Wiederholung','Verzweigung','Algorithmen im Alltag']],['Vernetzte Systeme',['Suchen im Internet','E-Mail und Zusammenarbeit','Passwörter und Phishing','Web- und E-Mail-Adressen','Informationen prüfen']]])})}

/* ==================== Klasse 9 ==================== */
const DB9=[['nr','name','klasse','punkte'],[1,'Mia','9a',12],[2,'Ben','9b',7],[3,'Lea','9a',9],[4,'Tom','9b',15],[5,'Zoe','9a',5]],RAUM9=[['klasse','raum'],['9a','R12'],['9b','R20']];
{const {q,sam,ord,err,at,lb}=pakBau('i9',3),T9=tabSvg(DB9,'Tabelle schueler'),sq=(afb,f,sql,r,F,m)=>q(afb,f+'\n'+sql,r,F,m,{svg:T9,sql});
  at(0,0);/* Datenbanksysteme */
  q(1,'Woraus besteht ein Datenbanksystem?','Datenbasis und Verwaltungssystem',['Bildschirm, Tastatur und Drucker','Browser und Suchmaschine','Texte, Bilder und Videos'],'Die Datenbasis sind die gespeicherten Daten. Das Datenbankmanagementsystem (DBMS) verwaltet sie.');
  q(1,'Welche Aufgabe hat das DBMS?','Es verwaltet die Daten',['Es zeichnet Diagramme','Es liefert den Strom','Es gestaltet Webseiten'],'Alle Zugriffe laufen über das Datenbankmanagementsystem. Es speichert, sucht und schützt die Daten.');
  q(1,'Was ist die Datenbasis?','die gespeicherten Daten',['das Verwaltungsprogramm','der Computerraum','die Benutzer'],'Datenbasis + DBMS = Datenbanksystem.');
  q(1,'Wo steckt im Alltag eine Datenbank dahinter?','Online-Shop',['Taschenlampe','Kugelschreiber','Fahrradschloss'],'Artikel, Preise, Kunden und Bestellungen stehen in Tabellen einer Datenbank.');
  q(1,'Was ist ein Vorteil einer Datenbank gegenüber vielen einzelnen Tabellen-Dateien?','Viele können gleichzeitig damit arbeiten',['Sie braucht nie eine Sicherung und keinen Strom','Man muss keine Daten mehr eingeben','Alle Daten sind für jeden sichtbar'],'Das DBMS regelt gleichzeitige Zugriffe und Rechte.');
  q(1,'Was bedeutet „redundant“ gespeicherte Daten?','mehrfach gespeichert',['verschlüsselt gespeichert','gar nicht gespeichert','sicher gespeichert'],'Dieselbe Angabe steht an mehreren Stellen. Ändert man nur eine, passen sie nicht mehr zusammen.');
  q(2,'Eine Schule speichert die Adresse eines Schülers in drei Listen. Er zieht um, nur eine Liste wird geändert. Was ist das Problem?','Die Daten widersprechen sich',['Die Listen werden langsamer','Die Adresse ist jetzt geheim','Es gibt keines'],'Redundanz führt leicht zu Widersprüchen. Eine Datenbank speichert die Adresse nur einmal.');
  q(2,'Eine Schulbibliothek will ausgeliehene Bücher verwalten. Welche Tabellen braucht sie?','Buch, Leser, Ausleihe',['Regal, Lampe, Tisch','nur eine Tabelle Namen','Montag, Dienstag, Mittwoch'],'Zu jeder Art von Objekt gehört eine Tabelle. Die Ausleihe verbindet Buch und Leser.');
  q(1,'Was kommt beim Entwickeln einer Datenbank zuerst?','das Problem analysieren',['Daten löschen','Abfragen schreiben','Rechte vergeben'],'Erst überlegen, welche Daten man braucht, dann das Modell und die Tabellen.');
  sam('db',1,'Hinter welchen Angeboten steckt eine Datenbank?',['Online-Shop','Bibliothek-Katalog','Fahrplan-Auskunft','Musik-Streaming','Online-Banking'],[['Taschenlampe','Sie speichert nichts'],['Bleistift','Er speichert nichts'],['Türklingel','Sie speichert nichts']],'Überall, wo viele Daten schnell gefunden werden müssen.');
  ord('db',1,'Eine Datenbank entwickeln: Ordne die Schritte.',['Problem analysieren','Datenmodell entwerfen','Tabellen anlegen','Datensätze eingeben','Abfragen schreiben'],'Analyse, Modell, Umsetzung, dann benutzen.');
  err('db',1,'Welche Zeile ist falsch?',['Datenbasis: gespeicherte Daten','DBMS: verwaltet die Daten','Datenbanksystem: nur die Daten','Redundanz: mehrfach gespeichert'],2,'Datenbanksystem: Datenbasis und DBMS',['Datenbanksystem: nur das DBMS','Datenbanksystem: der Bildschirm'],'Beides zusammen ergibt das Datenbanksystem.');

  at(0,1);/* Tabellen und Schlüssel */
  q(1,'Wie heißt eine Zeile in einer Datenbank-Tabelle?','Datensatz',['Attribut','Schlüssel','Abfrage'],'Eine Zeile beschreibt ein Objekt, zum Beispiel eine Schülerin.');
  q(1,'Wie heißt eine Spalte in einer Datenbank-Tabelle?','Attribut',['Datensatz','Abfrage','Datei'],'Jede Spalte steht für eine Eigenschaft, zum Beispiel den Namen.');
  q(1,'Was macht einen Primärschlüssel aus?','Er ist für jeden Datensatz eindeutig',['Er ist bei allen Datensätzen gleich','Er ist besonders lang und schwer zu erraten','Er besteht immer aus einem Text'],'Über den Primärschlüssel findet man genau einen Datensatz.');
  q(1,'Welches Attribut eignet sich als Primärschlüssel für Schüler?','Schülernummer',['Vorname','Klasse','Geburtsort'],'Vornamen, Klassen und Orte kommen mehrfach vor.');
  q(1,'Was ist ein Fremdschlüssel?','Verweis auf eine andere Tabelle',['Passwort für fremde Personen','ein gelöschter Datensatz','die letzte Spalte'],'Er enthält den Primärschlüssel eines Datensatzes aus einer anderen Tabelle.');
  q(1,'Welcher Datentyp passt für einen Namen?','Text',['Zahl','Datum','Wahrheitswert'],'Namen bestehen aus Zeichen.');
  q(1,'Wie viele Datensätze hat die Tabelle?','5',['4','6','20'],'Die Kopfzeile zählt nicht mit. Es sind 5 Zeilen mit Daten.',{svg:T9});
  q(1,'Wie viele Attribute hat die Tabelle?','4',['5','3','20'],'nr, name, klasse und punkte.',{svg:T9});
  q(2,'Welches Attribut der Tabelle ist der Primärschlüssel?','nr',['name','klasse','punkte'],'Nur nr kommt sicher bei jedem Datensatz nur einmal vor.',{svg:T9});
  q(2,'Eine Klasse hat viele Schüler, jeder Schüler gehört zu einer Klasse. Welche Beziehung ist das?','1:n',['1:1','n:m','0:0'],'Eine Klasse (1) hat mehrere Schüler (n).');
  q(2,'Ein Schüler besucht mehrere AGs, jede AG hat mehrere Schüler. Welche Beziehung ist das?','n:m',['1:1','1:n','0:1'],'Auf beiden Seiten sind mehrere möglich. Man braucht dafür eine eigene Tabelle.');
  sam('schl',2,'Was eignet sich als Primärschlüssel?',['Schülernummer','Kundennummer','ISBN eines Buchs','Kfz-Kennzeichen','Artikelnummer'],[['Vorname','Kommt mehrfach vor'],['Klasse','Kommt mehrfach vor'],['Lieblingsfarbe','Kommt mehrfach vor']],'Ein Primärschlüssel kommt nie zweimal vor.');
  ord('tab',1,'Ordne vom Großen zum Kleinen.',['Datenbank','Tabelle','Datensatz','Attributwert'],'Eine Datenbank enthält Tabellen, eine Tabelle Datensätze, ein Datensatz Attributwerte.');
  err('tab',1,'Welche Zeile ist falsch?',['Zeile: Datensatz','Spalte: Attribut','Primärschlüssel: eindeutig','Fremdschlüssel: geheimes Passwort'],3,'Fremdschlüssel: Verweis auf Tabelle',['Fremdschlüssel: letzte Spalte','Fremdschlüssel: leerer Datensatz'],'Der Fremdschlüssel verbindet zwei Tabellen.');

  at(0,2);/* Abfragen mit SQL */
  q(1,'Was steht in SQL hinter SELECT?','die gewünschten Spalten',['der Name der Datenbank','die Bedingung','die Sortierung'],'SELECT Spalten FROM Tabelle WHERE Bedingung');
  q(1,'Was steht in SQL hinter FROM?','der Name der Tabelle',['die Spalten','die Bedingung','die Sortierung'],'SELECT Spalten FROM Tabelle WHERE Bedingung');
  q(1,'Was steht in SQL hinter WHERE?','die Bedingung',['die Spalten','der Name der Tabelle','die Sortierung'],'WHERE filtert: Nur Datensätze, die die Bedingung erfüllen, kommen ins Ergebnis.');
  q(1,'Was bedeutet der Stern in „SELECT * FROM schueler“?','alle Spalten',['alle Tabellen','nur Zahlen','die erste Zeile'],'* steht für alle Attribute der Tabelle.');
  q(1,'Womit sortiert man ein Abfrage-Ergebnis?','ORDER BY',['WHERE','FROM','COUNT'],'ORDER BY punkte sortiert aufsteigend, mit DESC absteigend.');
  sq(1,'Welche Namen liefert die Abfrage?',"SELECT name FROM schueler WHERE klasse = '9b'",'Ben, Tom',['Mia, Lea, Zoe','Ben','alle fünf'],'In Klasse 9b sind Ben und Tom.');
  sq(1,'Welche Namen liefert die Abfrage?','SELECT name FROM schueler WHERE punkte > 9','Mia, Tom',['Mia, Lea, Tom','Lea','Ben, Lea, Zoe'],'Mehr als 9 haben Mia (12) und Tom (15). Lea hat genau 9 und zählt nicht.');
  sq(2,'Welche Namen liefert die Abfrage?',"SELECT name FROM schueler WHERE klasse = '9a' AND punkte > 8",'Mia, Lea',['Mia','Mia, Lea, Zoe','Mia, Lea, Tom'],'AND: Beide Bedingungen müssen gelten. Zoe hat nur 5 Punkte.');
  sq(2,'Welche Namen liefert die Abfrage?',"SELECT name FROM schueler WHERE klasse = '9b' OR punkte < 6",'Ben, Tom, Zoe',['Ben, Tom','Zoe','niemanden'],'OR: Eine der Bedingungen reicht. Zoe hat 5 Punkte.');
  sq(1,'Welche Namen liefert die Abfrage?',"SELECT name FROM schueler WHERE name = 'Lea'",'Lea',['alle außer Lea','Mia, Lea','alle fünf'],'Nur ein Datensatz hat den Namen Lea.');
  sq(2,'Welcher Name steht im Ergebnis ganz oben?','SELECT name FROM schueler ORDER BY punkte DESC','Tom',['Zoe','Mia','Ben'],'DESC sortiert absteigend: Die meisten Punkte stehen oben.');
  sq(2,'Welcher Name steht im Ergebnis ganz oben?','SELECT name FROM schueler ORDER BY punkte','Zoe',['Tom','Mia','Ben'],'Ohne Zusatz wird aufsteigend sortiert: Die wenigsten Punkte stehen oben.');
  q(1,'Welcher Befehl fügt einen neuen Datensatz ein?','INSERT INTO',['UPDATE','DELETE FROM','SELECT'],"INSERT INTO schueler VALUES (6, 'Ali', '9b', 10)");
  q(1,'Welcher Befehl ändert vorhandene Datensätze?','UPDATE',['INSERT INTO','DELETE FROM','ORDER BY'],'UPDATE schueler SET punkte = 8 WHERE nr = 2');
  q(1,'Welcher Befehl löscht Datensätze?','DELETE FROM',['UPDATE','SELECT','INSERT INTO'],'DELETE FROM schueler WHERE nr = 2');
  q(2,'Was passiert bei „DELETE FROM schueler“ ohne WHERE?','Alle Datensätze werden gelöscht',['Nur der erste Datensatz wird gelöscht','Es passiert gar nichts','Die Tabelle wird sortiert'],'Ohne Bedingung gilt der Befehl für jeden Datensatz.');
  sam('abf',2,'Welche Datensätze liefert: SELECT * FROM schueler WHERE punkte >= 10',['Mia, 9a, 12','Tom, 9b, 15','Ali, 9c, 10','Eva, 9c, 11'],[['Ben, 9b, 7','7 ist kleiner als 10'],['Lea, 9a, 9','9 ist kleiner als 10'],['Zoe, 9a, 5','5 ist kleiner als 10']],'>= 10 heißt 10 oder mehr.');
  sam('abf2',2,"Welche Datensätze liefert: SELECT * FROM schueler WHERE klasse = '9a'",['Mia, 9a, 12','Lea, 9a, 9','Zoe, 9a, 5'],[['Ben, 9b, 7','Ben ist in der 9b'],['Tom, 9b, 15','Tom ist in der 9b'],['Ali, 9c, 10','Ali ist in der 9c']],'Nur Datensätze mit klasse = 9a erfüllen die Bedingung.');
  ord('sql',1,'Alle Namen der 9a, nach Namen sortiert: Ordne die Abfrage.',['SELECT name','FROM schueler',"WHERE klasse = '9a'",'ORDER BY name'],'Die Reihenfolge ist immer SELECT, FROM, WHERE, ORDER BY.',{c:1});
  err('sql',2,'Gesucht sind alle Namen mit mindestens 10 Punkten. Welche Zeile ist falsch?',['SELECT name','FROM schueler','WHERE punkte > 10','ORDER BY name'],2,'WHERE punkte >= 10',['WHERE punkte < 10','WHERE punkte = 10'],'„Mindestens 10“ schließt die 10 mit ein, also >=.',{c:1});
  err('sql2',2,'Bens Punkte sollen auf 8 geändert werden. Welche Zeile ist falsch?',['INSERT INTO schueler','SET punkte = 8',"WHERE name = 'Ben'"],0,'UPDATE schueler',['DELETE FROM schueler','SELECT schueler'],'UPDATE ändert vorhandene Datensätze, INSERT INTO fügt neue ein.',{c:1});

  at(0,3);/* Auswerten und verbinden */
  q(1,'Was liefert COUNT(*)?','die Anzahl der Datensätze',['die Summe der Werte','den größten Wert','den Durchschnitt'],'COUNT zählt, SUM addiert, AVG bildet den Durchschnitt.');
  q(1,'Was liefert AVG(punkte)?','den Durchschnitt',['die Anzahl der Werte','die Summe','das Maximum'],'AVG steht für average, auf Deutsch Durchschnitt.');
  q(1,'Welche Funktion liefert den kleinsten Wert?','MIN',['MAX','SUM','COUNT'],'MIN ist das Minimum, MAX das Maximum.');
  sq(1,'Welches Ergebnis liefert die Abfrage?','SELECT MAX(punkte) FROM schueler','15',['12','5','48'],'Der größte Wert in der Spalte punkte ist 15.');
  sq(1,'Welches Ergebnis liefert die Abfrage?',"SELECT COUNT(*) FROM schueler WHERE klasse = '9a'",'3',['2','5','26'],'Mia, Lea und Zoe sind in der 9a.');
  sq(2,'Welches Ergebnis liefert die Abfrage?',"SELECT SUM(punkte) FROM schueler WHERE klasse = '9b'",'22',['2','15','48'],'7 + 15 = 22.');
  sq(2,'Welches Ergebnis liefert die Abfrage?',"SELECT AVG(punkte) FROM schueler WHERE klasse = '9b'",'11',['22','2','15'],'(7 + 15) : 2 = 11.');
  sq(2,'Wie viele Zeilen hat das Ergebnis?','SELECT klasse, COUNT(*) FROM schueler GROUP BY klasse','2',['5','1','3'],'GROUP BY fasst zusammen: eine Zeile je Klasse, hier 9a und 9b.');
  q(1,'Was macht ein JOIN?','Er verbindet zwei Tabellen',['Er löscht doppelte Tabellen','Er sortiert eine Tabelle','Er zählt Datensätze'],'Verbunden wird über Fremdschlüssel und Primärschlüssel.');
  q(2,'In welchem Raum lernt Ben? Er ist in der 9b.','R20',['R12','9b','Ben'],'Über das gemeinsame Attribut klasse findet man in der zweiten Tabelle den Raum.',{svg:tabSvg(RAUM9,'Tabelle klasse')});
  q(2,'schueler hat das Attribut klasse, die Tabelle raumplan auch. Welche Bedingung verbindet sie?','schueler.klasse = raumplan.klasse',['schueler.name = raumplan.raum','schueler.nr = raumplan.klasse','schueler.punkte > raumplan.raum'],'Die Werte des gemeinsamen Attributs müssen übereinstimmen.');
  sam('agg',1,'Sammle alle Aggregatfunktionen.',['COUNT','SUM','AVG','MIN','MAX'],[['SELECT','Das leitet eine Abfrage ein'],['WHERE','Damit filtert man'],['DELETE','Damit löscht man']],'Sie fassen viele Werte zu einem zusammen.');
  ord('grp',2,'Durchschnittspunkte je Klasse: Ordne die Abfrage.',['SELECT klasse, AVG(punkte)','FROM schueler','GROUP BY klasse'],'GROUP BY steht am Ende und bildet je Klasse eine Gruppe.',{c:1});
  err('agg',2,'Gesucht ist die Anzahl der Schüler in der 9a. Welche Zeile ist falsch?',['SELECT SUM(*)','FROM schueler',"WHERE klasse = '9a'"],0,'SELECT COUNT(*)',['SELECT MAX(*)','SELECT AVG(*)'],'COUNT zählt Datensätze, SUM addiert Werte.',{c:1});

  at(0,4);/* Datenschutz und Big Data */
  q(1,'Was sind personenbezogene Daten?','Daten, die zu einer Person gehören',['Daten, die nur aus Zahlen bestehen','alle Daten auf einem Computer','Daten über das Wetter von gestern'],'Zum Beispiel Name, Adresse, Foto oder Standort.');
  q(1,'Was bedeutet informationelle Selbstbestimmung?','Ich entscheide über meine Daten',['Ich darf die Daten aller anderen lesen','Ich wähle mein Betriebssystem','Ich lerne ohne Lehrkraft'],'Jeder darf grundsätzlich selbst bestimmen, wer was über ihn erfährt.');
  q(1,'Was ist Big Data?','Auswertung sehr großer Datenmengen',['ein Computer mit besonders großem Bildschirm','eine sehr lange E-Mail','ein Handy mit viel Speicher'],'Aus vielen Daten werden Muster und Vorhersagen gewonnen.');
  q(1,'Was regelt die DSGVO?','den Schutz persönlicher Daten',['wie schnell das Internet sein muss','die Größe von Dateien','die Preise für Handys'],'Die Datenschutz-Grundverordnung gilt in der ganzen EU.');
  q(1,'Was bedeutet Datensparsamkeit?','nur nötige Daten angeben',['Dateien immer verkleinern','wenig Internet nutzen','alles doppelt speichern'],'Was gar nicht erst gespeichert wird, kann auch nicht missbraucht werden.');
  q(1,'Was kann der elektronische Personalausweis?','sich online sicher ausweisen',['kostenlos ins Ausland telefonieren','Fotos bearbeiten','Musik abspielen'],'Mit PIN und Lesegerät oder Handy weist man sich im Internet aus.');
  q(2,'Eine Firma speichert, was du kaufst, liest und wohin du fährst. Was ist das Risiko?','Es entsteht ein genaues Profil',['Der Akku ist nach kurzer Zeit leer','Die Daten werden immer kürzer','Es gibt kein Risiko'],'Zusammengeführte Daten verraten mehr als jede einzelne Angabe.');
  q(2,'Was ist eine Chance von großen Datenmengen in der Medizin?','Krankheiten früher erkennen',['Ärzte werden nicht mehr gebraucht','Alle Daten bleiben geheim','Medikamente sind kostenlos'],'Muster in vielen Patientendaten helfen bei der Diagnose.');
  q(2,'Du willst wissen, was ein Online-Shop über dich gespeichert hat. Was gilt?','Ich habe ein Recht auf Auskunft',['Das bleibt immer geheim','Nur die Polizei darf fragen','Das kostet immer 100 Euro'],'Die DSGVO gibt dir ein Recht auf Auskunft, Berichtigung und Löschung.');
  sam('pers',1,'Sammle alle personenbezogenen Daten.',['Name','Adresse','Geburtsdatum','Handynummer','Foto von dir'],[['Höhe des Brockens','Gehört zu keiner Person'],['Siedepunkt von Wasser','Gehört zu keiner Person'],['Fahrplan der Bahn','Gehört zu keiner Person']],'Alles, was zu einer bestimmten Person gehört.');
  ord('big',2,'Auswertung großer Datenmengen: Ordne die Schritte.',['Daten sammeln','Daten aufbereiten','nach Mustern suchen','Ergebnisse deuten'],'Erst sammeln und ordnen, dann auswerten und deuten.');
  err('ds',1,'Welche Aussage ist falsch?',['Ich darf Auskunft verlangen','Nur nötige Daten angeben','Fotos anderer darf ich immer posten','Die DSGVO schützt meine Daten'],2,'Fotos anderer nur mit Erlaubnis posten',['Fotos anderer nur nachts posten','Fotos anderer nur in Farbe posten'],'Jeder hat ein Recht am eigenen Bild.');

  at(1,0);/* KI im Alltag */
  q(1,'Was bedeutet KI?','Künstliche Intelligenz',['Kabelloses Internet','Klassische Informatik','Kleine Informationen'],'KI-Systeme lösen Aufgaben, für die man sonst menschliche Intelligenz braucht.');
  q(1,'Welche Anwendung nutzt KI?','Spracherkennung',['Taschenrechner','Stoppuhr','Taschenlampe'],'Sprachassistenten wandeln gesprochene Sprache mit KI in Text um.');
  q(1,'Was macht eine Gesichtserkennung?','Sie vergleicht Gesichtsmerkmale',['Sie macht Fotos heller und schöner','Sie misst das Gewicht','Sie liest Gedanken'],'Sie berechnet Merkmale aus dem Bild und vergleicht sie mit gespeicherten.');
  q(1,'Was ist ein Expertensystem?','Es zieht Schlüsse aus Wissen und Regeln',['Es ist ein Chat mit einem echten Experten','Es sucht freie Parkplätze in der Stadt','Es repariert defekte Computer von allein'],'Wissensbasis + Wenn-dann-Regeln, zum Beispiel zur Fehlersuche an Maschinen.');
  q(1,'Was bedeutet autonomes Fahren?','Das Auto fährt selbstständig',['Das Auto fährt nur mit Fernsteuerung','Das Auto fährt nur auf Schienen','Das Auto fährt elektrisch'],'Kameras und Sensoren liefern Daten, KI wertet sie aus und steuert.');
  q(1,'Was macht ein Chatbot wie ChatGPT beim Antworten?','Er sagt passende nächste Wörter voraus',['Er schlägt jede Antwort in einem Lexikon nach','Er fragt im Hintergrund einen Menschen','Er kopiert immer die erste Suchseite'],'Darum klingen Antworten gut, können aber falsch sein.');
  q(1,'Was ist Data Mining?','Suche nach Mustern in Daten',['Verschlüsseln von Nachrichten','Löschen alter Dateien','Kopieren von Musik'],'Zum Beispiel: Wer Nudeln kauft, kauft oft auch Tomatensoße.');
  q(2,'Ein Schachprogramm besiegt den Weltmeister. Kann es deshalb auch Auto fahren?','Nein, es kann nur diese Aufgabe',['Ja, denn es ist klüger als Menschen','Ja, wenn der Computer schnell genug ist','Nein, weil es keine Hände zum Lenken hat'],'Heutige KI ist auf bestimmte Aufgaben spezialisiert.');
  sam('ki',1,'Sammle alle Anwendungen, in denen meist KI steckt.',['Sprachassistent','Gesichtserkennung','Übersetzungs-App','autonomes Fahren','Chatbot'],[['Lineal','Kein Programm'],['Eieruhr','Sie zählt nur die Zeit'],['Lichtschalter','Er schaltet nur']],'KI erkennt Muster in Sprache, Bildern und Daten.');
  ord('sprach',2,'Sprachassistent: Ordne die Schritte.',['Mikrofon nimmt die Stimme auf','KI wandelt Sprache in Text um','Assistent erkennt die Absicht','Assistent spielt die Antwort ab'],'Eingabe, Verarbeitung in zwei Schritten, Ausgabe.');

  at(1,1);/* Maschinelles Lernen */
  q(1,'Was bedeutet maschinelles Lernen?','Lernen von Mustern aus Daten',['Lernen, wie man Maschinen baut','Lernen mit einem Schulbuch','Abschreiben von Programmen'],'Das System bekommt keine festen Regeln, sondern leitet sie aus Beispielen ab.');
  q(1,'Überwachtes Lernen: Was haben die Trainingsdaten?','die richtige Antwort dabei',['überhaupt keine Beschriftung','eine Kamera zur Kontrolle','nur gerade Zahlen'],'Zum Beispiel Tierbilder, bei denen „Hund“ oder „Katze“ dabeisteht.');
  q(1,'Unüberwachtes Lernen: Was sucht das System?','Gruppen in den Daten',['eine vorgegebene Antwort','eine Belohnung','Tippfehler'],'Die Daten haben keine Beschriftung. Das System findet selbst ähnliche Gruppen.');
  q(1,'Bestärkendes Lernen: Woraus lernt das System?','Belohnung und Strafe',['beschrifteten Bildern','einem Lehrbuch','gar nichts'],'Es probiert aus und bekommt Punkte für gute Aktionen.');
  q(1,'Was ist ein Modell beim maschinellen Lernen?','das Ergebnis des Trainings',['eine Zeichnung vom Computer','das Gehäuse des Computers','die Liste aller Benutzer'],'Mit dem trainierten Modell sagt man neue Fälle voraus.');
  q(1,'Wozu braucht man Testdaten?','um das Modell zu prüfen',['um es schneller zu machen','um Strom zu sparen','um Daten zu löschen'],'Testdaten hat das Modell vorher nie gesehen. So merkt man, ob es wirklich etwas gelernt hat.');
  q(2,'Eine KI lernt ein Computerspiel, indem sie Punkte sammelt. Welche Lernart ist das?','bestärkendes Lernen',['überwachtes Lernen','unüberwachtes Lernen','auswendig lernen'],'Die Punkte sind die Belohnung.');
  q(2,'Eine KI bekommt 1000 E-Mails, jede ist als „Spam“ oder „kein Spam“ markiert. Welche Lernart ist das?','überwachtes Lernen',['bestärkendes Lernen','unüberwachtes Lernen','gar keine'],'Die richtige Antwort ist zu jeder E-Mail dabei.');
  q(2,'Ein Shop teilt Kunden ohne Vorgaben in ähnliche Gruppen ein. Welche Lernart ist das?','unüberwachtes Lernen',['überwachtes Lernen','bestärkendes Lernen','Programmieren'],'Niemand hat vorher festgelegt, welche Gruppen es gibt.');
  sam('ueb',2,'Sammle alle Beispiele für überwachtes Lernen.',['Bilder mit Text „Hund“','Mails mit Text „Spam“','Wohnungen mit bekanntem Preis','Ziffern mit richtiger Zahl'],[['Punkte im Computerspiel','Das ist bestärkendes Lernen'],['Kunden ohne Beschriftung','Das ist unüberwachtes Lernen'],['Roboter mit Belohnung','Das ist bestärkendes Lernen']],'Überwacht: Zu jedem Beispiel kennt man die richtige Antwort.');
  ord('ml',1,'Eine Bilderkennung trainieren: Ordne die Schritte.',['Bilder sammeln und beschriften','in Trainings- und Testdaten teilen','Modell trainieren','mit Testdaten prüfen','Modell einsetzen'],'Geprüft wird immer mit Daten, die das Modell noch nicht kennt.');
  err('ml',1,'Welche Zeile ist falsch?',['überwacht: mit richtiger Antwort','unüberwacht: Gruppen finden','bestärkend: mit Belohnung','Test: mit den Trainingsdaten'],3,'Test: mit neuen Daten',['Test: ganz ohne Daten','Test: mit alten Computern'],'Sonst könnte das Modell alles nur auswendig gelernt haben.');

  at(1,2);/* Ergebnisse bewerten */
  q(1,'Was passiert, wenn die Trainingsdaten einseitig sind?','Das Modell macht einseitige Fehler',['Das Modell wird dadurch besonders fair','Das Training dauert nur länger','Es passiert gar nichts'],'Eine KI kann nur lernen, was in den Daten steckt.');
  q(1,'Was bedeutet Trefferquote 90 %?','9 von 10 Vorhersagen stimmen',['alle Vorhersagen stimmen','90 Bilder wurden gezeigt','1 von 10 stimmt'],'Eine von zehn Vorhersagen ist also falsch.');
  q(2,'Ein Modell erkennt 45 von 50 Testbildern richtig. Wie groß ist die Trefferquote?','90 %',['45 %','50 %','95 %'],'45 : 50 = 0,9 = 90 %.');
  q(2,'Ein Modell erkennt 30 von 40 Testbildern richtig. Wie groß ist die Trefferquote?','75 %',['30 %','40 %','70 %'],'30 : 40 = 0,75 = 75 %.');
  q(1,'Was heißt „auswendig gelernt“ (Overfitting) bei einer KI?','gut im Training, schlecht bei Neuem',['schlecht im Training, gut bei Neuem','bei allen Daten gleich gut','sie kann Gedichte aufsagen'],'Das Modell hat sich die Beispiele gemerkt statt ein Muster zu lernen.');
  q(2,'Eine KI hat nur weiße Schwäne gesehen. Was sagt sie wohl bei einem schwarzen Schwan?','kein Schwan',['sicher ein Schwan','schwarzer Schwan','Fehler im Kabel'],'Schwarze Schwäne fehlen in den Trainingsdaten.');
  q(2,'Eine KI soll Bewerbungen vorsortieren. Sie lernt aus alten Entscheidungen. Was ist das Risiko?','alte Vorurteile werden übernommen',['die Bewerbungen werden immer länger','niemand bewirbt sich mehr','es gibt kein Risiko'],'Waren die alten Entscheidungen unfair, wird es auch die KI.');
  q(1,'Wer sollte bei wichtigen Entscheidungen wie einer Diagnose das letzte Wort haben?','ein Mensch',['die KI','der Zufall','der schnellste Computer'],'KI kann unterstützen. Die Verantwortung trägt ein Mensch.');
  sam('gut',1,'Was macht gute Trainingsdaten aus?',['viele Beispiele','verschiedene Beispiele','richtig beschriftet','aktuell'],[['nur ein Beispiel','Daraus lernt man kein Muster'],['alle gleich','Dann fehlt die Vielfalt'],['falsch beschriftet','Dann lernt sie Falsches']],'Viele, vielfältige und richtige Daten.');
  ord('quote',2,'Ordne die Modelle nach der Trefferquote. Die kleinste kommt zuerst.',['5 von 10 richtig','60 von 100 richtig','15 von 20 richtig','9 von 10 richtig'],'50 %, 60 %, 75 % und 90 %.');
  err('quote',2,'40 von 50 Testbildern sind richtig erkannt. Welche Zeile ist falsch?',['richtig: 40','gesamt: 50','Trefferquote = 50 : 40','Ergebnis: 80 %'],2,'Trefferquote = 40 : 50',['Trefferquote = 40 · 50','Trefferquote = 50 − 40'],'Trefferquote = richtige : alle.');

  at(2,0);/* Geräte und Netze */
  q(1,'Wofür steht LAN?','lokales Netz, zum Beispiel im Haus',['weltweites Netz über Satelliten','Netz am Körper über Bluetooth','Leitung für das Telefon'],'LAN: Local Area Network, zum Beispiel zu Hause oder in der Schule.');
  q(1,'Welches Netz verbindet Städte und Länder?','WAN',['PAN','LAN','USB'],'WAN: Wide Area Network. PAN: ganz nah am Körper, zum Beispiel über Bluetooth.');
  q(1,'Handy und Kopfhörer sind über Bluetooth verbunden. Welches Netz ist das?','PAN',['LAN','WAN','VPN'],'PAN: Personal Area Network, wenige Meter Reichweite.');
  q(1,'Welches Gerät verbindet verschiedene Netze miteinander?','Router',['Switch','Drucker','Tastatur'],'Der Router leitet Pakete zwischen Netzen weiter, zum Beispiel ins Internet.');
  q(1,'Welches Gerät verbindet Computer innerhalb eines LAN per Kabel?','Switch',['Modem','Beamer','Scanner'],'Der Switch leitet Daten an genau das richtige Gerät im Netz weiter.');
  q(1,'Welches Gerät stellt WLAN bereit?','Accesspoint',['Switch','Festplatte','Monitor'],'Der Accesspoint verbindet Geräte per Funk mit dem Netz.');
  q(1,'Was macht ein Modem?','Signale für die Leitung umwandeln',['Dateien dauerhaft für alle speichern','nach Viren suchen','Bilder anzeigen'],'Es passt die Signale an die Telefon-, Kabel- oder Glasfaserleitung an.');
  q(1,'Welches Übertragungsmedium nutzt Licht?','Glasfaser',['Kupferkabel','WLAN','Bluetooth'],'In der Glasfaser laufen Lichtsignale. Das ist sehr schnell.');
  q(1,'Was ist das Client-Server-Prinzip?','Client fragt an, Server liefert',['alle Geräte sind gleichberechtigt','der Server fragt die Clients','jeder Client ist ein Router'],'Dein Browser ist der Client, der Webserver schickt die Seite.');
  q(1,'Was ist das Peer-to-Peer-Prinzip?','alle Geräte sind gleichberechtigt',['ein Server versorgt alle anderen','nur zwei Geräte sind erlaubt','es gibt keine Verbindung'],'Jedes Gerät kann anbieten und anfordern.');
  q(2,'Ein Browser ruft eine Webseite auf. Wer ist hier der Client?','der Browser',['die Webseite','der Webserver','das Kabel'],'Der Client stellt die Anfrage.');
  sam('komp',1,'Sammle alle Netzwerkkomponenten.',['Router','Switch','Accesspoint','Modem','Netzwerkkabel'],[['Drucker-Papier','Gehört nicht zum Netz'],['Tastatur','Das ist ein Eingabegerät'],['Beamer','Das ist ein Ausgabegerät']],'Sie verbinden Geräte und Netze.');
  ord('netz',1,'Ordne die Netze nach der Reichweite. Das kleinste kommt zuerst.',['PAN','LAN','WAN'],'Körpernah, Gebäude, weltweit.');
  ord('weg',2,'Webseite aufrufen mit dem Laptop im WLAN: Welchen Weg nimmt die Anfrage?',['Laptop','Accesspoint','Router','Internet','Webserver'],'Erst per Funk ins eigene Netz, dann über den Router ins Internet.');
  err('komp',1,'Welche Zeile ist falsch?',['Router: verbindet Netze','Switch: verteilt im LAN','Accesspoint: stellt WLAN bereit','Modem: speichert Webseiten'],3,'Modem: wandelt Signale um',['Modem: druckt Webseiten','Modem: sucht nach Viren'],'Webseiten liegen auf Webservern.');

  at(2,1);/* Pakete, Protokolle, Adressen */
  q(1,'Warum werden Daten in Pakete zerlegt?','Fehlende Teile kann man einzeln neu senden',['Damit niemand die Daten jemals mitlesen kann','Damit die Daten weniger werden','Weil Kabel sehr kurz sind'],'Außerdem können die Pakete verschiedene Wege nehmen und viele sich eine Leitung teilen.');
  q(1,'Was steht im Kopf eines Datenpakets?','Absender- und Zieladresse',['das Passwort des Absenders','der Preis der Übertragung','das ganze Bild'],'Wie auf einem Briefumschlag stehen dort die Adressen und die Nummer des Pakets.');
  q(1,'Was ist ein Netzwerkprotokoll?','Regeln für den Datenaustausch',['eine Liste aller Besucher im Netz','ein besonders dickes Kabel','ein Bericht über Fehler'],'Nur wenn sich beide Seiten an dieselben Regeln halten, verstehen sie sich.');
  q(1,'Was macht DNS?','Es findet zum Namen die IP-Adresse',['Es verschlüsselt jede Webseite','Es löscht unerwünschte E-Mails','Es macht das WLAN schneller'],'DNS ist wie ein Telefonbuch: www.schule.de → IP-Adresse.');
  q(1,'Was ist eine IP-Adresse?','die Adresse eines Geräts im Netz',['der Name eines Benutzers','das Passwort für das eigene WLAN','eine E-Mail-Adresse'],'Zum Beispiel 192.168.1.20.');
  q(1,'Welche Zeile ist eine IPv4-Adresse?','192.168.1.20',['www.schule.de','mia@schule.de','300.1.2'],'Vier Zahlen von 0 bis 255, getrennt durch Punkte.');
  q(1,'Welches Protokoll überträgt Webseiten verschlüsselt?','HTTPS',['SMTP','IMAP','DNS'],'Das S steht für secure, also sicher.');
  q(1,'Welches Protokoll verschickt E-Mails?','SMTP',['HTTPS','IMAP','DNS'],'SMTP sendet, mit IMAP liest man das Postfach.');
  q(1,'Mit welchem Protokoll liest du dein E-Mail-Postfach auf mehreren Geräten?','IMAP',['SMTP','HTTPS','DNS'],'Die Mails bleiben dabei auf dem Server.');
  q(1,'Was bedeutet Routing?','den Weg für Pakete finden',['Daten sicher verschlüsseln','alte Dateien löschen','Namen für Geräte vergeben'],'Router leiten jedes Paket Schritt für Schritt zum Ziel weiter.');
  q(2,'Paket 1, 2 und 4 kommen an, Paket 3 fehlt. Was macht TCP?','Es fordert Paket 3 noch einmal an',['Es sendet alle Pakete noch einmal','Es lässt Paket 3 einfach weg','Es bricht die Verbindung für immer ab'],'TCP nummeriert die Pakete und merkt, wenn eines fehlt.');
  q(2,'Welche dieser IPv4-Adressen ist ungültig?','192.168.300.1',['10.0.0.1','192.168.0.255','8.8.8.8'],'Jede der vier Zahlen darf höchstens 255 sein.');
  sam('prot',1,'Sammle alle Netzwerkprotokolle.',['TCP','IP','HTTPS','SMTP','IMAP'],[['USB-Stick','Das ist ein Gerät'],['Windows','Das ist ein Betriebssystem'],['Firefox','Das ist ein Browser']],'Protokolle sind Regeln für die Übertragung.');
  ord('pak',1,'Ein Bild verschicken: Ordne die Schritte.',['Bild in Pakete zerlegen','Pakete nummerieren und adressieren','Router leiten die Pakete weiter','Empfänger setzt sie zusammen'],'Am Ziel ordnet TCP die Pakete nach ihrer Nummer.');
  ord('dns',2,'Du gibst www.zoo.de ein. Ordne, was passiert.',['Browser fragt den DNS-Server','DNS liefert die IP-Adresse','Browser fragt den Webserver an','Webserver schickt die Seite','Browser zeigt die Seite an'],'Erst den Namen auflösen, dann die Seite laden.');
  err('prot',1,'Welche Zeile ist falsch?',['HTTPS: Webseiten sicher laden','SMTP: E-Mails verschicken','IMAP: Postfach lesen','DNS: Dateien verschlüsseln'],3,'DNS: Name in IP-Adresse umwandeln',['DNS: Drucker suchen','DNS: Bilder verkleinern'],'DNS ist das Telefonbuch des Internets.');

  at(2,2);/* Verschlüsselung */
  q(1,'Was ist symmetrische Verschlüsselung?','ein gemeinsamer Schlüssel für beide',['zwei verschiedene Schlüssel für zwei Leute','Verschlüsselung ganz ohne Schlüssel','ein Schlüssel für jeden Buchstaben'],'Mit demselben Schlüssel wird ver- und entschlüsselt.');
  q(1,'Was ist asymmetrische Verschlüsselung?','ein Paar aus öffentlichem und privatem Schlüssel',['ein gemeinsamer geheimer Schlüssel für beide Seiten','eine Verschlüsselung ganz ohne Schlüssel','zwei gleiche Schlüssel an zwei Orten'],'Den öffentlichen Schlüssel darf jeder kennen, den privaten nur der Besitzer.');
  q(1,'Was ist das Problem bei symmetrischer Verschlüsselung?','der sichere Schlüsseltausch',['sie ist immer sehr langsam','sie geht nur bei Bildern','sie braucht zwei Computer'],'Beide brauchen denselben Schlüssel. Wer ihn unterwegs abfängt, kann alles lesen.');
  q(1,'Welchen Schlüssel darfst du jedem geben?','den öffentlichen',['den privaten','beide','keinen'],'Mit deinem öffentlichen Schlüssel kann man dir geheime Nachrichten schicken.');
  q(1,'Wie heißt der verschlüsselte Text?','Geheimtext',['Klartext','Quelltext','Betreff'],'Klartext → verschlüsseln → Geheimtext.');
  q(2,'Ben will Mia eine geheime Nachricht schicken (asymmetrisch). Womit verschlüsselt er?','mit Mias öffentlichem Schlüssel',['mit Mias privatem Schlüssel','mit Bens privatem Schlüssel','mit Bens öffentlichem Schlüssel'],'Nur Mia hat den passenden privaten Schlüssel zum Entschlüsseln.');
  q(2,'Mia bekommt eine asymmetrisch verschlüsselte Nachricht. Womit entschlüsselt sie?','mit ihrem privaten Schlüssel',['mit ihrem öffentlichen Schlüssel','mit Bens privatem Schlüssel','ganz ohne Schlüssel'],'Der private Schlüssel passt zu ihrem öffentlichen.');
  q(1,'Caesar-Verschlüsselung um 3 Stellen: Was wird aus A?','D',['C','X','B'],'A → B → C → D.');
  q(2,'Caesar-Verschlüsselung um 2 Stellen: Was wird aus BUS?','DWU',['CVT','ZSQ','DXV'],'Jeder Buchstabe rückt 2 weiter: B → D, U → W, S → U.');
  q(2,'Warum ist Caesar heute unsicher?','nur 25 Schlüssel zum Probieren',['es gibt viel zu viele Schlüssel','man kann nur Zahlen verschlüsseln','er ist zu langsam'],'Ein Computer probiert alle sofort durch.');
  sam('sym',2,'Was gilt für symmetrische Verschlüsselung?',['ein gemeinsamer Schlüssel','beide müssen ihn geheim halten','Schlüsseltausch ist schwierig','Beispiel: Caesar'],[['öffentlicher Schlüssel','Gehört zu asymmetrisch'],['Schlüsselpaar','Gehört zu asymmetrisch'],['privater Schlüssel','Gehört zu asymmetrisch']],'Symmetrisch: gleicher Schlüssel auf beiden Seiten.');
  ord('asy',2,'Ben schickt Mia asymmetrisch eine Nachricht. Ordne die Schritte.',['Mia veröffentlicht ihren öffentlichen Schlüssel','Ben verschlüsselt damit','Ben sendet den Geheimtext','Mia nutzt ihren privaten Schlüssel','Mia liest den Klartext'],'Der private Schlüssel verlässt Mias Gerät nie.');
  err('asy',1,'Welche Zeile ist falsch?',['symmetrisch: gleicher Schlüssel','asymmetrisch: Schlüsselpaar','öffentlicher Schlüssel: für alle','privater Schlüssel: für alle'],3,'privater Schlüssel: nur für mich',['privater Schlüssel: für Freunde','privater Schlüssel: für den Server'],'Wer den privaten Schlüssel hat, kann alles entschlüsseln.');

  at(2,3);/* Datensicherheit */
  q(1,'Was ist Datensicherheit?','Schutz der Daten vor Verlust und Zugriff',['Schutz der Rechte von Personen an Daten','besonders schnelles Speichern der Daten','Kopieren von Daten für Freunde'],'Datensicherheit schützt die Daten, Datenschutz schützt die Personen dahinter.');
  q(1,'Wen oder was schützt der Datenschutz?','Personen',['Kabel','Computer','Programme'],'Es geht um das Recht jedes Menschen an seinen Daten.');
  q(1,'Was ist ein Backup?','eine Sicherungskopie',['ein neues Passwort','ein Virus','ein Update'],'Geht das Original verloren, hat man noch eine Kopie an einem anderen Ort.');
  q(1,'Was bedeutet Zwei-Faktor-Authentifizierung?','Passwort und zweiter Nachweis',['Anmeldung nur zu zweit möglich','zweimal dasselbe Passwort','Anmeldung alle zwei Tage'],'Zum Beispiel Passwort und Code vom Handy.');
  q(1,'Was regeln Zugriffsrechte?','wer lesen oder ändern darf',['wie schnell eine Datei ist','wie groß eine Datei ist','welche Farbe sie hat'],'Zum Beispiel darfst du im Schulnetz lesen, aber nicht löschen.');
  q(1,'Warum sind Updates wichtig?','Sie schließen Sicherheitslücken',['Sie löschen automatisch alle alten Fotos','Sie machen das Gerät leichter','Sie sparen Papier'],'Bekannte Lücken werden schnell ausgenutzt.');
  q(2,'Was ist ein Beispiel für Datensicherheit?','tägliches Backup',['Recht auf Auskunft','Einwilligung zu Fotos','Impressum'],'Die anderen Beispiele gehören zu Datenschutz und Medienrecht.');
  q(2,'Eine Schadsoftware verschlüsselt alle Dateien und verlangt Geld. Was hilft?','ein getrenntes Backup',['schnell bezahlen','der Papierkorb','ein größerer Bildschirm'],'Ist die Kopie nicht angeschlossen, bleibt sie heil und man kann alles wiederherstellen.');
  q(2,'Bots verbreiten vor einer Wahl massenhaft falsche Meldungen. Was ist das Ziel?','Meinungen beeinflussen',['Strom sparen','Netze schneller machen','Wahlzettel drucken'],'Man prüft deshalb Quellen, bevor man etwas glaubt oder teilt.');
  q(2,'Warum belasten viele alte Dateien in der Cloud die Umwelt?','Rechenzentren brauchen Strom',['Dateien machen Handys schwerer','Alte Dateien nutzen Kabel ab','Sie verbrauchen viel Papier'],'Löschen, was man nicht braucht, spart Energie für Speicher und Kühlung.');
  sam('sich',1,'Sammle alle Maßnahmen der Datensicherheit.',['Backup','Updates','starkes Passwort','Verschlüsselung','Zugriffsrechte'],[['Passwort weitergeben','Das ist unsicher'],['Virenschutz ausschalten','Das ist unsicher'],['alle Anhänge öffnen','Das ist unsicher']],'So schützt man Daten vor Verlust und fremdem Zugriff.');
  ord('zwei',1,'Anmeldung mit zwei Faktoren: Ordne die Schritte.',['Benutzername eingeben','Passwort eingeben','Code auf dem Handy ansehen','Code eingeben','Zugang erhalten'],'Erst Wissen (Passwort), dann Besitz (Handy).');
  err('back',1,'Welcher Tipp ist falsch?',['Backup regelmäßig machen','Backup am selben Gerät lassen','Updates installieren','Zwei-Faktor-Anmeldung nutzen'],1,'Backup getrennt aufbewahren',['Backup sofort löschen','Backup laut vorlesen'],'Geht das Gerät kaputt, ist sonst auch die Kopie weg.');
  /* ===== Aufgaben mit zwei Schritten (zw): kommen, wenn es gerade gut läuft. Der Merksatz nennt erst den Zwischenschritt, dann das Ergebnis ===== */
  at(0,2);q(2,'Wie viele Namen liefert die Abfrage?\nSELECT name FROM schueler WHERE klasse = \'9b\' AND punkte > 10','1',['2','3','0'],'Erst die Klasse: Ben und Tom sind in der 9b. Dann die Punkte: Nur Tom hat mehr als 10.',{zw:1,svg:T9});
  at(0,3);q(2,'Welches Ergebnis liefert die Abfrage?\nSELECT AVG(punkte) FROM schueler WHERE punkte > 10','13,5',['27','12','15'],'Erst filtern: Mia hat 12, Tom hat 15. Dann der Durchschnitt: 27 : 2 = 13,5.',{zw:1,svg:T9});
  at(0,3);q(2,'Ben und Lea haben 7 und 9 Punkte. Ben ist in der 9b, Lea in der 9a. In welchem Raum lernt, wer mehr Punkte hat?','R12',['R20','9a','Lea'],'Erst vergleichen: Lea hat mehr Punkte, sie ist in der 9a. Dann in der Tabelle nachsehen: Die 9a hat R12.',{zw:1,svg:tabSvg(RAUM9,'Tabelle klasse')});
  at(1,2);q(2,'Ein Modell erkennt 45 von 50 Hunden und 35 von 50 Katzen richtig. Wie groß ist die Trefferquote insgesamt?','80 %',['90 %','70 %','40 %'],'Erst alle richtigen: 45 + 35 = 80 von 100 Bildern. Dann die Quote: 80 : 100 = 0,8 = 80 %.',{zw:1});
  at(1,2);q(2,'Ein Modell hat bei 200 Bildern eine Trefferquote von 90 %. Wie viele Bilder erkennt es falsch?','20',['180','10','110'],'Erst die richtigen: 0,9 · 200 = 180. Dann der Rest: 200 − 180 = 20.',{zw:1});
  at(2,1);q(2,'Eine Datei wird in 4 Pakete geteilt. Jedes Paket hat 1000 Byte Daten und 20 Byte Kopf. Wie viele Byte werden gesendet?','4080 Byte',['4000 Byte','4020 Byte','1020 Byte'],'Erst ein Paket: 1000 + 20 = 1020 Byte. Dann alle: 4 · 1020 = 4080 Byte.',{zw:1});
  paket({id:'inf9',k:'Klasse 9',f:'Informatik',d:'Datenbanken, künstliche Intelligenz und Netzwerke',
    mech:{wege:[['w50',2,1,2],['w81',1,1,1]],folge:['plat','sam','weg','ord','','plat','err','weg','sam'],schild:['plat','sam','ord','plat','sam','ord']},EVN:INFEV,
    orte:['Tabellenwiesen','Lernwald','Routernebel','Schlüsselgrotten','Musterpass','Serverburg','Abfragefeste','Trainingstiefen','Paketwerk'],
    bosse:['Der Tabellenwächter','Der Datenriese','Der Paketjäger','Der Schlüsselhüter','Der Mustersucher','Die Netzhydra','Die Abfragekönigin','Der Trainingsriese','Der Verschlüssler'],LB:lb([
    ['Informationen und Daten',['Datenbanksysteme','Tabellen und Schlüssel','Abfragen mit SQL','Auswerten und verbinden','Datenschutz und Big Data']],['Künstliche Intelligenz',['KI im Alltag','Maschinelles Lernen','Ergebnisse bewerten']],['Netzwerke',['Geräte und Netze','Pakete, Protokolle, Adressen','Verschlüsselung','Datensicherheit']]])})}

/* ==================== Klasse 10 ==================== */
{const {q,sam,ord,err,at,lb}=pakBau('i10',2),robo=(n,afb,G,P,m)=>q(afb,`Programm lesen: Auf welchem Feld steht der Roboter am Ende?`,0,0,m||'Eingerückte Zeilen gehören zur Schleife oder zur Bedingung darüber.',roboFrage('i10r'+n,G,P,1)),
   /* Was gibt das Programm aus? Die richtige Antwort wird in tools/pakettest.js nachgerechnet */py=(afb,code,r,f,m)=>q(afb,'Was gibt das Programm aus?\n'+code,r,f,m,{py:1});
  at(0,0);/* Variablen und Datentypen */
  q(1,'Was ist eine Variable?','ein Speicherplatz mit Namen',['eine Zahl, die immer gleich bleibt','ein Fehler im Programm','eine Taste'],'Unter dem Namen kann man einen Wert speichern, lesen und ändern.');
  q(1,'Was bedeutet „x = 5“ in Python?','x bekommt den Wert 5',['Ist x gleich 5?','x wird um 5 größer','x wird gelöscht'],'Das einfache = ist eine Zuweisung. Verglichen wird mit ==.');
  q(1,'Welchen Datentyp hat 3.5?','float',['int','str','bool'],'float sind Kommazahlen, in Python mit Punkt geschrieben.');
  q(1,'Welchen Datentyp hat "42"?','str',['int','float','bool'],'Die Anführungszeichen machen daraus eine Zeichenkette (string).');
  q(1,'Welchen Datentyp hat True?','bool',['str','int','float'],'Wahrheitswerte sind True oder False.');
  q(1,'Welcher Datentyp passt für die Anzahl der Schüler einer Klasse?','int',['float','str','bool'],'Eine Anzahl ist eine ganze Zahl.');
  q(1,'input() liefert immer welchen Datentyp?','str',['int','float','bool'],'Zum Rechnen wandelt man die Eingabe um, zum Beispiel mit int(input()).');
  py(1,'a = 4\nb = 3\nprint(a * b)','12',['7','43','a * b'],'* ist das Malzeichen: 4 · 3 = 12.');
  py(1,'x = 5\nx = x + 2\nprint(x)','7',['5','2','52'],'Erst wird rechts gerechnet (5 + 2), dann der neue Wert gespeichert.');
  py(1,'print("3" + "4")','34',['7','12','Fehler'],'Zeichenketten werden mit + aneinandergehängt.');
  py(2,'print(17 % 5)','2',['3','3.4','12'],'% liefert den Rest: 17 : 5 = 3 Rest 2.');
  py(2,'print(17 // 5)','3',['2','3.4','4'],'// ist die Division ohne Rest: 5 passt 3-mal in die 17.');
  py(2,'a = 2\nb = a\na = 9\nprint(b)','2',['9','a','11'],'b hat den Wert von a bekommen, als a noch 2 war.');
  py(2,'name = "Informatik"\nprint(len(name))','10',['9','11','name'],'len zählt die Zeichen: I-n-f-o-r-m-a-t-i-k.');
  sam('str',1,'Sammle alle Zeichenketten (str).',['"Hallo"','"42"','"3.5"','"True"','""'],[['42','Das ist int'],['3.5','Das ist float'],['True','Das ist bool']],'Zeichenketten stehen in Anführungszeichen.');
  ord('tausch',2,'Tausche die Werte von a und b. Ordne die Zeilen.',['a = 3','b = 8','h = a','a = b','b = h'],'Die Hilfsvariable h merkt sich den alten Wert von a.',{c:1,test:'(a,b)==(8,3)',alt:[[1,0,2,3,4],[0,2,1,3,4]]});
  err('int',2,'Das Programm soll das Doppelte einer Eingabe ausgeben. Welche Zeile ist falsch?',['eingabe = "6"','zahl = str(eingabe)','doppelt = zahl * 2','print(doppelt)'],1,'zahl = int(eingabe)',['zahl = eingabe','zahl = bool(eingabe)'],'Mit einer Zeichenkette ergibt "6" * 2 den Text 66. Erst int() macht eine Zahl daraus.',{c:1,test:'doppelt==12'});

  at(0,1);/* Bedingungen */
  q(1,'Womit prüft man in Python, ob zwei Werte gleich sind?','==',['=','!=','>='],'= weist einen Wert zu, == vergleicht.');
  q(1,'Was bedeutet != in Python?','ungleich',['gleich','größer','wichtig'],'5 != 3 ist True.');
  q(1,'Wann ist „a and b“ wahr?','wenn beide wahr sind',['wenn eines wahr ist','wenn beide falsch sind','immer'],'and heißt und: Beide Teile müssen gelten.');
  q(1,'Wann ist „a or b“ falsch?','wenn beide falsch sind',['wenn eines falsch ist','wenn beide wahr sind','nie'],'Bei or reicht ein wahrer Teil.');
  q(1,'Was ergibt „not True“?','False',['True','0','Fehler'],'not kehrt den Wahrheitswert um.');
  q(1,'Was steht am Ende einer if-Zeile?',':',[';','.',')'],'Nach dem Doppelpunkt folgt der eingerückte Block.');
  q(2,'Welche Bedingung prüft, ob x zwischen 1 und 6 liegt (beide eingeschlossen)?','x >= 1 and x <= 6',['x > 1 and x < 6','x >= 1 or x <= 6','x == 1 and x == 6'],'„Eingeschlossen“ heißt >= und <=. Beide Bedingungen müssen gelten, also and.');
  q(2,'Freier Eintritt für Kinder unter 6 und Personen ab 65. Welche Bedingung passt?','alter < 6 or alter >= 65',['alter < 6 and alter >= 65','alter <= 6 or alter > 65','alter > 6 and alter < 65'],'Eines von beiden reicht, also or.');
  py(1,'punkte = 40\nif punkte >= 50:\n    print("bestanden")\nelse:\n    print("nochmal")','nochmal',['bestanden','40','nichts'],'40 >= 50 ist falsch, also läuft der else-Teil.');
  py(2,'t = 25\nif t > 30:\n    print("heiß")\nelif t > 20:\n    print("warm")\nelse:\n    print("kühl")','warm',['heiß','kühl','warm kühl'],'25 > 30 ist falsch, 25 > 20 ist wahr. Danach wird nichts mehr geprüft.');
  py(2,'x = 8\nprint(x > 5 and x % 2 == 0)','True',['False','8','0'],'8 ist größer als 5 und gerade. Beide Teile sind wahr.');
  py(2,'regen = False\nwind = True\nprint(regen or wind)','True',['False','wind','regen'],'Bei or reicht ein wahrer Wert.');
  robo(1,2,{x:1,y:1,d:0,w:['1,3']},[['v',1],['f',[['v',1]],[['r'],['v',2]]]],'Nach dem ersten Schritt steht der Roboter vor einer Mauer. frei() ist False, es läuft der else-Teil.');
  sam('wahr',2,'x = 7. Sammle alle Bedingungen, die wahr sind.',['x > 5','x != 8','x % 2 == 1','x >= 7','x > 1 and x < 9'],[['x == 6','x ist 7'],['x < 7','7 ist nicht kleiner als 7'],['x > 5 and x < 6','7 ist nicht kleiner als 6']],'Setze 7 für x ein und prüfe.');
  ord('note',2,'Ab 50 Punkten „bestanden“, sonst „nochmal“. Ordne die Zeilen.',['p = 62','if p >= 50:','    text = "bestanden"','else:','    text = "nochmal"'],'if mit eingerücktem Block, dann else mit eingerücktem Block.',{c:1,test:'text=="bestanden"'});
  err('gleich',1,'Es soll geprüft werden, ob x den Wert 10 hat. Welche Zeile ist falsch?',['x = 10','treffer = False','if x = 10:','    treffer = True'],2,'if x == 10:',['if x != 10:','if x > 10:'],'Vergleichen mit ==, das einfache = weist nur zu.',{c:1,test:'treffer'});

  at(0,2);/* Schleifen */
  q(1,'Welche Zahlen durchläuft „for i in range(4)“?','0, 1, 2, 3',['1, 2, 3, 4','0, 1, 2, 3, 4','nur 4'],'range(4) beginnt bei 0 und hört vor der 4 auf.');
  q(1,'Welche Zahlen durchläuft „for i in range(1, 5)“?','1, 2, 3, 4',['1, 2, 3, 4, 5','0, 1, 2, 3, 4','1 und 5'],'Der Startwert zählt mit, der Endwert nicht.');
  q(1,'Wann endet eine while-Schleife?','wenn die Bedingung falsch ist',['wenn die Bedingung wahr ist','immer nach 10 Durchläufen','nach der ersten Zeile'],'Vor jedem Durchlauf wird neu geprüft.');
  q(1,'Was ist eine Endlosschleife?','Ihre Bedingung bleibt immer wahr',['Sie läuft genau hundertmal durch','Sie läuft kein einziges Mal','Sie steht ganz am Ende'],'Oft fehlt eine Zeile, die den Wert in der Bedingung ändert.');
  py(1,'for i in range(3):\n    print(i)','0 1 2',['1 2 3','0 1 2 3','3'],'range(3) liefert 0, 1 und 2. Jede Zahl steht in einer eigenen Zeile.');
  py(2,'s = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)','10',['15','4','5'],'1 + 2 + 3 + 4 = 10. Die 5 gehört nicht mehr dazu.');
  py(2,'x = 1\nwhile x < 20:\n    x = x * 2\nprint(x)','32',['16','20','19'],'1, 2, 4, 8, 16, 32. Erst bei 32 ist x < 20 falsch.');
  py(2,'n = 0\nfor z in "Banane":\n    if z == "a":\n        n = n + 1\nprint(n)','2',['1','3','6'],'Die Schleife geht alle Zeichen durch und zählt jedes a.');
  py(1,'for i in range(2):\n    print("Hi")\nprint("Ende")','Hi Hi Ende',['Hi Ende','Hi Ende Hi Ende','Hi Hi Ende Ende'],'Nur die eingerückte Zeile gehört zur Schleife.');
  robo(2,1,{x:0,y:1,d:1},[['w',3,[['v',1]]],['l'],['v',2]]);robo(3,1,{x:4,y:4,d:2},[['w',2,[['v',1]]],['r'],['v',3]]);robo(4,2,{x:0,y:0,d:1},[['w',2,[['v',2],['l']]],['v',1]]);robo(5,2,{x:0,y:4,d:2},[['w',2,[['v',1],['l'],['v',1],['r']]]]);
  robo(6,2,{x:2,y:0,d:0},[['s',[['v',1]]],['r'],['v',1]],'while frei() läuft, bis vor dem Roboter der Rand ist.');robo(7,2,{x:4,y:1,d:3,w:['1,1']},[['s',[['v',1]]],['r'],['v',2]],'while frei() endet vor der Mauer.');robo(8,2,{x:0,y:0,d:0,w:['0,3']},[['s',[['v',1]]],['r'],['s',[['v',1]]]],'Beide Schleifen laufen, bis vorne nicht mehr frei ist.');
  sam('drei',2,'Welche Schleifen laufen genau 3-mal?',['for i in range(3)','for i in range(1, 4)','for i in range(5, 8)','for z in "abc"'],[['for i in range(1, 3)','Sie läuft nur für 1 und 2'],['for i in range(4)','Sie läuft für 0, 1, 2, 3'],['for z in "drei"','Das Wort hat 4 Zeichen']],'range(a, b) beginnt bei a und endet vor b.');
  ord('summe',1,'Berechne die Summe von 1 bis 10. Ordne die Zeilen.',['summe = 0','for i in range(1, 11):','    summe = summe + i','print(summe)'],'Erst den Startwert, dann die Schleife, zum Schluss die Ausgabe.',{c:1,test:'summe==55 and _aus=="55"'});
  ord('count',2,'Zähle von 5 bis 1 herunter, dann „Start“. Ordne die Zeilen.',['n = 5','while n > 0:','    print(n)','    n = n - 1','print("Start")'],'Erst ausgeben, dann verkleinern. „Start“ steht nach der Schleife.',{c:1,test:'_aus=="5 4 3 2 1 Start"'});
  err('range',2,'Es sollen die Zahlen 1 bis 5 addiert werden. Welche Zeile ist falsch?',['s = 0','for i in range(1, 5):','    s = s + i','print(s)'],1,'for i in range(1, 6):',['for i in range(5):','for i in range(5, 1):'],'Der Endwert bei range gehört nicht mehr dazu.',{c:1,test:'s==15'});

  at(0,3);/* Unterprogramme und Bibliotheken */
  q(1,'Womit beginnt eine Funktion in Python?','def',['if','for','import'],'def name(parameter):');
  q(1,'Was macht return?','Es gibt einen Wert zurück',['Es startet die Funktion neu','Es löscht den Wert','Es druckt auf Papier'],'Nach return ist die Funktion beendet.');
  q(1,'Was ist ein Parameter?','ein Wert, den die Funktion bekommt',['der Name der Programmiersprache','ein Fehler in der Funktion','die letzte Zeile'],'In def quadrat(x): ist x der Parameter.');
  q(1,'Was ist eine Bibliothek beim Programmieren?','Sammlung fertiger Funktionen',['Speicherplatz des Computers','Ordner mit E-Books zum Lesen','eine Liste von Fehlern'],'Zum Beispiel random für Zufallszahlen oder math für Mathematik.');
  q(1,'Womit bindet man eine Bibliothek ein?','import',['def','return','while'],'import random');
  q(1,'Was ist ein Vorteil von Unterprogrammen?','Man kann sie mehrfach benutzen',['Sie laufen auch ohne Computer','Sie brauchen keinen Namen','Sie enthalten nie Fehler'],'Einmal schreiben, oft aufrufen. Das Programm wird kürzer und übersichtlicher.');
  q(2,'random.randint(1, 6): Welche Werte sind möglich?','1 bis 6',['0 bis 6','1 bis 5','nur 1 oder 6'],'Bei randint zählen beide Grenzen mit, wie bei einem Würfel.');
  py(1,'def quadrat(x):\n    return x * x\nprint(quadrat(5))','25',['10','5','x * x'],'x bekommt den Wert 5: 5 · 5 = 25.');
  py(2,'def f(a, b):\n    return a + 2 * b\nprint(f(3, 4))','11',['14','10','20'],'a = 3 und b = 4: 3 + 2 · 4 = 11.');
  py(2,'def f(x):\n    return x + 1\nprint(f(f(3)))','5',['4','6','3'],'Zuerst innen: f(3) = 4, dann f(4) = 5.');
  py(2,'import math\nprint(math.sqrt(49))','7.0',['49.0','24.5','2401.0'],'sqrt ist die Quadratwurzel.');
  sam('bib',1,'Was liefern Bibliotheken fertig mit?',['random.randint()','math.sqrt()','random.choice()','math.pi'],[['if','Das gehört zu Python selbst'],['while','Das gehört zu Python selbst'],['=','Das ist die Zuweisung']],'Vor dem Punkt steht der Name der Bibliothek.');
  ord('fl',1,'Eine Funktion für die Fläche eines Rechtecks: Ordne die Zeilen.',['def flaeche(a, b):','    ergebnis = a * b','    return ergebnis','print(flaeche(3, 4))'],'Kopf der Funktion, Rechnung, Rückgabe. Aufgerufen wird sie danach.',{c:1,test:'_aus=="12" and flaeche(2,5)==10'});
  err('ret',2,'Die Funktion soll das Dreifache zurückgeben. Welche Zeile ist falsch?',['def dreifach(x):','    y = x * 3','    return x'],2,'    return y',['    print(y)','    return 3'],'Zurückgegeben wird der berechnete Wert y.',{c:1,test:'dreifach(4)==12'});

  at(0,4);/* Maschinelle Entscheidungen */
  q(1,'Wie trifft ein Computer Entscheidungen?','nach Regeln oder gelernten Mustern',['durch Nachdenken und Fühlen wie ein Mensch','nach seiner Tageslaune','immer durch Zufall'],'Er wertet Daten mit einem Algorithmus oder einem trainierten Modell aus.');
  q(1,'Welche Sensoren nutzt ein autonomes Auto?','Kameras und Radar',['Lautsprecher und Hupe','Sitzheizung und Radio','Scheibenwischer und Lack'],'Sie liefern Daten über die Umgebung.');
  q(1,'Was ist ein Wahlcomputer?','Gerät zum Abgeben von Stimmen',['Computer, der selbst Politik macht','Computer im Rathaus-Café','Spiel über Wahlen'],'Er speichert und zählt Stimmen elektronisch.');
  q(2,'Welches Risiko haben Wahlcomputer?','Fehler sind schwer zu bemerken',['Sie zählen langsamer als Menschen','Sie brauchen sehr viel Papier','Sie sind für alle zu schwer'],'Papierstimmen kann jeder nachzählen. Bei einem Computer sieht man eine Manipulation nicht.');
  q(2,'Eine Gesichtserkennung erkennt manche Gruppen schlechter. Woran liegt das oft?','zu wenige passende Trainingsdaten',['zu viel Licht bei den Aufnahmen auf der Straße','zu schnelle Computer','zu viele Kameras'],'Was in den Trainingsdaten selten vorkommt, wird schlechter erkannt.');
  q(2,'Ein Programm lehnt einen Kredit ab, keiner weiß warum. Was fehlt?','eine Erklärung der Entscheidung',['ein schnelleres Netz für die Bank','ein größerer Bildschirm','eine schönere Schrift'],'Wichtige Entscheidungen müssen nachvollziehbar sein.');
  q(1,'Wer trägt die Verantwortung, wenn eine KI falsch entscheidet?','Menschen, die sie einsetzen',['die KI selbst','niemand','das Internet'],'Eine Maschine kann keine Verantwortung übernehmen.');
  q(2,'Ampel-Regel im Auto: „if rot or person_im_weg: bremsen()“. Wann wird gebremst?','wenn eines davon zutrifft',['nur wenn beides zutrifft','nur wenn rot ist','nie'],'or: Eine wahre Bedingung reicht.');
  q(1,'Was ist ein Vorteil von Programmen, die Entscheidungen treffen?','Sie prüfen viele Fälle schnell',['Sie machen niemals Fehler','Sie kennen die Gefühle aller','Sie brauchen keine Daten'],'Zum Beispiel sortiert ein Spamfilter Tausende Mails in Sekunden.');
  q(2,'if punkte < 20: ablehnen() Wer hat hier entschieden, dass 20 die Grenze ist?','der Mensch, der das Programm schrieb',['der Computer ganz allein','der Zufall','die Programmiersprache'],'Hinter jeder festen Regel steht eine Entscheidung von Menschen.');
  sam('ent',1,'Wo treffen Programme heute schon Entscheidungen?',['Spamfilter','Navigation','Videovorschläge','Notbremsassistent','Gesichtserkennung'],[['Würfelspiel aus Holz','Kein Programm'],['Papierkalender','Kein Programm'],['Kreidetafel','Kein Programm']],'Programme sortieren, empfehlen und steuern.');
  ord('auto',1,'Notbremsassistent: Ordne die Schritte.',['Radar misst den Abstand','Programm berechnet die Gefahr','Bedingung „zu nah“ ist wahr','Auto bremst'],'Eingabe, Verarbeitung, Entscheidung, Ausgabe.');
  err('brems',2,'Bei einer Person im Weg oder bei Rot soll gebremst werden. Welche Zeile ist falsch?',['rot = False','person = True','bremsen = rot and person','print(bremsen)'],2,'bremsen = rot or person',['bremsen = not person','bremsen = rot'],'Eine der Bedingungen reicht, also or.',{c:1,test:'bremsen'});

  at(1,0);/* Syntax und Semantik */
  q(1,'Was ist die Syntax einer Sprache?','die Regeln für den Aufbau',['die Bedeutung ihrer Sätze','die Lautstärke','die Zahl der Sprecher'],'Syntax: Wie ist etwas richtig geschrieben? Semantik: Was bedeutet es?');
  q(1,'Was ist die Semantik einer Sprache?','die Bedeutung',['die Schreibregeln','die Schriftart','die Satzlänge'],'„Der Stein singt laut.“ ist richtig gebaut, aber ohne Sinn.');
  q(1,'In einer Python-Zeile fehlt der Doppelpunkt nach if. Welcher Fehler ist das?','Syntaxfehler',['Semantikfehler','Rechenfehler','Kabelfehler'],'Die Zeile ist falsch gebaut. Python meldet das vor dem Start.');
  q(2,'Ein Programm läuft, berechnet aber die Fläche mit a + b statt a * b. Welcher Fehler ist das?','Semantikfehler',['Syntaxfehler','Tippfehler im Namen','gar keiner'],'Es ist richtig geschrieben, tut aber nicht, was es soll.');
  q(1,'Was unterscheidet formale Sprachen von natürlichen?','Sie sind eindeutig festgelegt',['Sie haben überhaupt keine Regeln','Man kann sie nur singen','Sie ändern sich täglich'],'Python und HTML sind formale Sprachen, Deutsch ist eine natürliche.');
  q(1,'Welche ist eine natürliche Sprache?','Tschechisch',['Python','HTML','SQL'],'Natürliche Sprachen sind beim Sprechen von Menschen entstanden.');
  q(2,'Welche Zeile ist in Python syntaktisch richtig?','print("Hallo")',['print("Hallo"','print "Hallo)','Print Hallo;'],'Klammern und Anführungszeichen müssen geschlossen sein.');
  q(2,'Eine Uhrzeit hat die Form HH:MM. Welche Eingabe hat die richtige Syntax, ergibt aber keinen Sinn?','25:70',['7 Uhr','12:30','8.15'],'25:70 hat zwei Ziffern, Doppelpunkt, zwei Ziffern. Diese Uhrzeit gibt es aber nicht.');
  q(1,'Welche Fehlermeldung zeigt Python bei „prnt(5)“?','NameError',['SyntaxError','ZeroDivisionError','kein Fehler'],'Der Name prnt ist nicht bekannt. Es ist ein Tippfehler in print.');
  sam('syn',2,'Sammle alle Zeilen mit einem Syntaxfehler.',['if x > 3','print("Hi"','for i in range(3)','x = = 5'],[['x = 5','Diese Zeile ist richtig'],['print("Hi")','Diese Zeile ist richtig'],['y = x + 1','Diese Zeile ist richtig']],'Achte auf Doppelpunkte und geschlossene Klammern.');
  ord('formal',1,'Vom Zeichen zur Bedeutung: Ordne.',['Zeichen','Wort','Satz nach Regeln (Syntax)','Bedeutung (Semantik)'],'Aus Zeichen werden Wörter, daraus Sätze. Erst dann fragt man nach der Bedeutung.');
  err('syn',1,'Welche Zeile hat einen Syntaxfehler?',['alter = 15','if alter >= 14','    print("Film ab")','print("Ende")'],1,'if alter >= 14:',['if alter => 14:','if alter >= 14;'],'Eine if-Zeile endet mit einem Doppelpunkt.',{c:1,test:'_aus=="Film ab Ende"'});

  at(1,1);/* Reguläre Ausdrücke */
  q(1,'Wozu nutzt man reguläre Ausdrücke?','um Textmuster zu beschreiben',['um Bilder genau zu vergrößern','um Dateien zu löschen','um schneller zu tippen'],'Damit sucht, ersetzt und prüft man Texte.');
  q(1,'Was bedeutet [0-9]?','genau eine Ziffer',['genau zehn Ziffern','die Zahl 09','kein Zeichen'],'In eckigen Klammern stehen die erlaubten Zeichen für eine Stelle.');
  q(1,'Was bedeutet [a-z]?','ein kleiner Buchstabe',['die Buchstaben a und z','ein großer Buchstabe','alle 26 hintereinander'],'Eine Stelle, erlaubt sind alle Kleinbuchstaben von a bis z.');
  q(1,'Was bedeutet das + in [0-9]+?','eine oder mehr Ziffern',['Ziffern werden addiert','genau zwei Ziffern','keine Ziffer'],'+ heißt: mindestens einmal.');
  q(1,'Was bedeutet der * in ab*?','b beliebig oft, auch keinmal',['b genau einmal hinter dem a','a wird mit b multipliziert','b mindestens zweimal'],'Passt auf a, ab, abb, abbb und so weiter.');
  q(1,'Was bedeutet {5} in [0-9]{5}?','genau 5 Ziffern',['die Ziffer 5','höchstens 5 Ziffern','5 oder mehr Ziffern'],'So prüft man eine deutsche Postleitzahl.');
  q(1,'Was bedeutet das ? in Farben?','n kommt keinmal oder einmal vor',['n kommt beliebig oft vor','das Wort ist eine Frage','n kommt genau zweimal vor'],'Farben? passt auf „Farbe“ und auf „Farben“.');
  q(1,'Was bedeutet der Strich in ja|nein?','ja oder nein',['ja und nein','ja ohne nein','jnaein'],'| trennt zwei Möglichkeiten.');
  const re=(afb,f,R_,r,F,m)=>q(afb,f+'\n'+R_,r,F,m,{re:R_});
  re(1,'Welcher Text passt ganz auf den Ausdruck?','[0-9]{5}','01067',['1067','010677','O1067'],'Genau fünf Ziffern. In O1067 steht vorn ein Buchstabe.');
  re(1,'Welcher Text passt ganz auf den Ausdruck?','[A-Z][a-z]+','Dresden',['dresden','DRESDEN','D'],'Ein großer Buchstabe, danach mindestens ein kleiner.');
  re(2,'Welcher Text passt ganz auf den Ausdruck?','[A-Z]{1,3}-[A-Z]{1,2} [0-9]{1,4}','DD-AB 123',['DD AB 123','dd-ab 123','DD-ABC 123'],'Ein bis drei große Buchstaben, Bindestrich, ein bis zwei große Buchstaben, Leerzeichen, bis zu vier Ziffern.');
  re(2,'Welcher Text passt ganz auf den Ausdruck?','[0-9]{2}:[0-9]{2}','08:15',['8:15','08-15','08:5'],'Zwei Ziffern, Doppelpunkt, zwei Ziffern.');
  re(2,'Welcher Text passt ganz auf den Ausdruck?','ab*c','ac',['ab','bc','abab'],'a, dann beliebig viele b (auch keines), dann c.');
  re(2,'Welcher Text passt ganz auf den Ausdruck?','(ha)+','hahaha',['h','hah','aha'],'Die Gruppe ha kommt mindestens einmal vor.');
  sam('plz',1,'Welche Texte passen ganz auf [0-9]{5}?',['01067','99999','04109','12345'],[['1234','Nur 4 Ziffern'],['123456','6 Ziffern sind zu viel'],['O4109','Vorn steht ein Buchstabe']],'Genau fünf Ziffern.');
  sam('ab',2,'Welche Texte passen ganz auf ab+?',['ab','abb','abbb','abbbbb'],[['a','Mindestens ein b fehlt'],['aab','Nur ein a ist erlaubt'],['ba','a muss vorn stehen']],'Ein a, danach mindestens ein b.');
  ord('mail',2,'Baue einen Ausdruck für Adressen wie mia@schule.de. Ordne die Teile.',['[a-z]+','@','[a-zäöü]+','\\.de'],'Name, @, Anbieter, Endung. \\. steht für einen echten Punkt.');
  err('re',2,'Ein Datum wie 24.12.2026 soll geprüft werden. Welcher Teil ist falsch?',['Tag: [0-9]{2}','Punkt: \\.','Monat: [0-9]{2}','Jahr: [0-9]{2}'],3,'Jahr: [0-9]{4}',['Jahr: [a-z]{4}','Jahr: [0-9]'],'Das Jahr hat vier Ziffern.');

  at(1,2);/* HTML und Markdown */
  q(1,'Was ist HTML?','eine Auszeichnungssprache',['eine Programmiersprache für Spiele','ein Browser','ein Bildformat'],'HTML beschreibt den Aufbau einer Webseite mit Tags.');
  q(1,'Welcher Tag steht für die wichtigste Überschrift?','<h1>',['<p>','<ul>','<img>'],'<h1> ist die größte, <h6> die kleinste Überschrift.');
  q(1,'Welcher Tag steht für einen Absatz?','<p>',['<h1>','<li>','<a>'],'p steht für paragraph.');
  q(1,'Welcher Tag beginnt eine Aufzählung mit Punkten?','<ul>',['<ol>','<p>','<td>'],'ul: unordered list. Jeder Eintrag steht in <li>.');
  q(1,'Welcher Tag beginnt eine nummerierte Liste?','<ol>',['<ul>','<li>','<nr>'],'ol: ordered list.');
  q(1,'Wie sieht ein schließender Tag aus?','</p>',['<p/','<\\p>','<p>'],'Mit Schrägstrich direkt nach der spitzen Klammer.');
  q(1,'Was bewirkt „# Titel“ in Markdown?','eine Überschrift',['einen Kommentar','fetten Text','einen Link'],'Ein # ist die größte Überschrift, ## die zweitgrößte.');
  q(1,'Was bewirkt „**wichtig**“ in Markdown?','fetter Text',['kursiver Text','Überschrift','Aufzählung'],'Zwei Sterne: fett. Ein Stern: kursiv.');
  q(1,'Womit beginnt in Markdown ein Punkt einer Aufzählung?','mit -',['mit #','mit **','mit !'],'Ein Bindestrich und ein Leerzeichen.');
  q(2,'Welche Zeile ist richtiges HTML?','<b>Hallo</b>',['<b>Hallo<b>','<b>Hallo','b>Hallo</b'],'Zu jedem öffnenden gehört der schließende Tag.');
  q(2,'Welche Verschachtelung ist richtig?','<p><b>Text</b></p>',['<p><b>Text</p></b>','<b><p>Text</b></p>','<p>Text</b></p>'],'Was zuletzt geöffnet wurde, wird zuerst geschlossen.');
  sam('tag',1,'Sammle alle HTML-Tags.',['<h1>','<p>','<ul>','<li>','<a>'],[['# Titel','Das ist Markdown'],['**fett**','Das ist Markdown'],['print()','Das ist Python']],'Tags stehen in spitzen Klammern.');
  ord('html',1,'Ordne die Zeilen zu einer Webseite.',['<html>','<head><title>Zoo</title></head>','<body>','<h1>Unser Zoo</h1>','</body>','</html>'],'html umschließt alles, erst kommt head, dann body.',{c:1});
  ord('liste',2,'Eine Liste mit zwei Tieren, zuerst der Affe: Ordne die Zeilen.',['<ul>','  <li>Affe</li>','  <li>Löwe</li>','</ul>'],'Die Einträge stehen zwischen <ul> und </ul>.',{c:1});
  err('html',2,'Welche Zeile ist falsch?',['<h1>Mein Hund</h1>','<p>Er heißt Bello.<p>','<ul><li>braun</li></ul>'],1,'<p>Er heißt Bello.</p>',['<h1>Er heißt Bello.<p>','p>Er heißt Bello.</p>'],'Der schließende Tag braucht einen Schrägstrich.',{c:1});

  at(1,3);/* Verweise und Ausgabe */
  q(1,'Welcher Tag erstellt einen Link?','<a>',['<link>','<url>','<p>'],'<a href="https://www.zoo.de">Zum Zoo</a>');
  q(1,'Was steht in href="…"?','das Ziel des Links',['die Farbe','der Linktext','die Schriftgröße'],'href: Dorthin führt der Klick.');
  q(1,'Welcher Tag fügt ein Bild ein?','<img>',['<bild>','<a>','<p>'],'<img src="hund.jpg" alt="brauner Hund">');
  q(1,'Wozu dient der alt-Text bei Bildern?','Er beschreibt das Bild in Worten',['Er zeigt, wie alt das Bild schon ist','Er speichert das Bild doppelt','Er ändert die Bildgröße'],'Vorleseprogramme lesen ihn vor. Das macht Seiten barrierefrei.');
  q(1,'Wofür ist CSS da?','für das Aussehen',['für den Inhalt','für Berechnungen','für E-Mails'],'HTML beschreibt die Struktur, CSS Farben, Schrift und Abstände.');
  q(1,'Was bedeutet Barrierefreiheit einer Webseite?','Alle Menschen können sie nutzen',['Sie kostet kein Geld und hat keine Werbung','Sie lädt sehr schnell','Sie ist nicht gesperrt'],'Zum Beispiel durch Alternativtexte, gute Kontraste und klare Struktur.');
  q(1,'Warum gibt man Quellen an?','damit man alles nachprüfen kann',['damit der eigene Text länger wird','weil Papier teuer ist','damit niemand ihn liest'],'Außerdem würdigt man so die Arbeit anderer. Ohne Quelle ist es ein Plagiat.');
  q(1,'Was gehört zur Quellenangabe einer Webseite?','Adresse und Abrufdatum',['Schriftart und Farbe','Name des Browsers','Größe des Bildschirms'],'Webseiten ändern sich. Darum nennt man auch den Tag, an dem man sie gelesen hat.');
  q(2,'Welche HTML-Zeile zeigt einen Link mit dem Text „Zoo“?','<a href="zoo.html">Zoo</a>',['<a href="Zoo">zoo.html</a>','<a>zoo.html</a>','<zoo href="a">Zoo</zoo>'],'Das Ziel steht in href, der sichtbare Text zwischen den Tags.');
  q(2,'[Zoo](https://www.zoo.de) in Markdown: Was sieht man auf der Seite?','den Link „Zoo“',['die ganze Adresse','ein Bild vom Zoo','eckige Klammern'],'Der Text steht in eckigen, das Ziel in runden Klammern.');
  q(2,'h1 { color: blue; } Was bewirkt diese CSS-Regel?','blaue Überschriften',['blauer Hintergrund','blaue Links','blaue Absätze'],'Vor der Klammer steht, für welche Elemente die Regel gilt.');
  sam('barr',1,'Was macht eine Webseite barrierefrei?',['Alternativtexte für Bilder','starker Kontrast','klare Überschriften','Bedienung per Tastatur'],[['hellgrau auf weiß','Das ist schlecht lesbar'],['sehr kleine Schrift','Das ist schlecht lesbar'],['Text nur als Bild','Den kann niemand vorlesen']],'So können alle Menschen die Seite nutzen.');
  ord('quelle',2,'Ordne die Teile einer Quellenangabe.',['Berg, Lina:','Leben im Zoo.','URL: https://www.zoo.de/tiere','(abgerufen am 12.03.2026)'],'Autor, Titel, Adresse, Abrufdatum.');
  err('link',2,'Welche Zeile ist falsch?',['<h1>Ausflug</h1>','<p>Mehr Infos:</p>','<a src="zoo.html">Zoo</a>','<img src="affe.jpg" alt="Affe">'],2,'<a href="zoo.html">Zoo</a>',['<a alt="zoo.html">Zoo</a>','<img href="zoo.html">Zoo</img>'],'Ein Link nutzt href, ein Bild src.',{c:1});

  /* einfache Python-Aufgaben für den Code-Schrein, ohne Listen */
  const code=(u,f,p,a,b,t,h,ret='None')=>({u,f:'k10_'+f,a:a.replace(/§/g,'k10_'+f),s:`def k10_${f}(${p}):\n    # dein Code\n    return ${ret}\n`,b:b.replace(/§/g,'k10_'+f),t:t.map(([x,y])=>[`k10_${f}(${x})`,y]),h}),CODE10=[
    code([0,3],'flaeche','a, b','Schreibe die Funktion §(a, b). Sie gibt den Flächeninhalt eines Rechtecks mit den Seiten a und b zurück.','print(§(3, 4))  # erwartet: 12\n',[['3, 4','12'],['5, 5','25'],['10, 2','20'],['1, 7','7']],['Flächeninhalt eines Rechtecks: Länge mal Breite.','return a * b']),
    code([1,3],'volljaehrig','alter','Schreibe die Funktion §(alter). Sie gibt True zurück, wenn jemand 18 Jahre oder älter ist, sonst False.','print(§(18))  # erwartet: True\n',[['18','True'],['17','False'],['40','True'],['0','False']],['Vergleiche mit >=, denn 18 gehört dazu.','if alter >= 18: return True, sonst return False.']),
    code([1,3],'gerade','zahl','Schreibe die Funktion §(zahl). Sie gibt True zurück, wenn die Zahl gerade ist, sonst False.','print(§(4))  # erwartet: True\n',[['4','True'],['7','False'],['0','True'],['123','False']],['zahl % 2 ist der Rest beim Teilen durch 2.','Bei geraden Zahlen ist zahl % 2 == 0.']),
    code([1,3],'groesser','a, b','Schreibe die Funktion §(a, b). Sie gibt die größere der beiden Zahlen zurück. Benutze if und else.','print(§(3, 8))  # erwartet: 8\n',[['3, 8','8'],['9, 2','9'],['5, 5','5'],['-4, -1','-1']],['Vergleiche a und b mit >.','if a > b: return a, sonst return b.']),
    code([1,3],'preis','alter','Eintritt: Kinder unter 6 zahlen 0 Euro, unter 18 zahlt man 5 Euro, sonst 9 Euro. Schreibe die Funktion §(alter), die den Preis zurückgibt.','print(§(10))  # erwartet: 5\n',[['10','5'],['5','0'],['6','5'],['17','5'],['18','9'],['70','9']],['Prüfe der Reihe nach mit if, elif und else.','if alter < 6: return 0, elif alter < 18: return 5, else: return 9.']),
    code([1,3],'im_bereich','x','Schreibe die Funktion §(x). Sie gibt True zurück, wenn x von 1 bis 6 geht (beide eingeschlossen), sonst False.','print(§(6))  # erwartet: True\n',[['6','True'],['1','True'],['0','False'],['7','False'],['3','True']],['Beide Bedingungen müssen gelten. Verbinde sie mit and.','x >= 1 and x <= 6']),
    code([2,3],'summe_bis','n','Schreibe die Funktion §(n). Sie addiert alle Zahlen von 1 bis n und gibt die Summe zurück. Benutze eine Schleife.','print(§(4))  # erwartet: 10\n',[['4','10'],['1','1'],['10','55'],['100','5050']],['Beginne mit s = 0 und zähle mit for i in range(1, n + 1).','In der Schleife: s = s + i. Nach der Schleife: return s.']),
    code([1,2,3],'zaehle_a','text','Schreibe die Funktion §(text). Sie zählt, wie oft der Buchstabe „a“ im Text vorkommt.','print(§("Banane"))  # erwartet: 2\n',[['"Banane"','2'],['"Anna"','1'],['"Hund"','0'],['""','0']],['Gehe mit for z in text alle Zeichen durch.','Lege vorher n = 0 an. In der Schleife: if z == "a": n = n + 1.'])];
  /* ===== Aufgaben mit zwei Schritten (zw): kommen, wenn es gerade gut läuft. Der Merksatz nennt erst den Zwischenschritt, dann das Ergebnis ===== */
  at(0,0);q(2,'Was gibt das Programm aus?\na = 3\nb = a + 2\na = 10\nprint(a + b)','15',['22','8','13'],'Erst b berechnen: 3 + 2 = 5. Später ändert sich nur a. Dann ausgeben: 10 + 5 = 15.',{zw:1,py:1});
  at(0,1);q(2,'Was gibt das Programm aus?\nx = 7\nif x > 5:\n    x = x - 5\nif x > 5:\n    x = 0\nprint(x)','2',['0','7','5'],'Erst das obere if: 7 − 5 = 2. Dann das untere: 2 > 5 ist falsch, x bleibt 2.',{zw:1,py:1});
  at(0,2);q(2,'Was gibt das Programm aus?\nsumme = 0\nfor i in range(1, 4):\n    summe = summe + i\nprint(summe * 2)','12',['6','20','8'],'Erst die Schleife mit 1, 2 und 3: 1 + 2 + 3 = 6. Dann ausgeben: 6 · 2 = 12.',{zw:1,py:1});
  at(0,2);q(2,'Was gibt das Programm aus?\nx = 20\nn = 0\nwhile x > 5:\n    x = x - 5\n    n = n + 1\nprint(n)','3',['4','5','2'],'Erst x verfolgen: 20, 15, 10, 5. Bei 5 endet die Schleife. Dann die Durchläufe zählen: 1 + 1 + 1 = 3.',{zw:1,py:1});
  at(0,3);q(2,'Was gibt das Programm aus?\ndef doppelt(x):\n    return x * 2\nprint(doppelt(3) + doppelt(4))','14',['7','48','10'],'Erst die Aufrufe: 3 · 2 = 6 und 4 · 2 = 8. Dann addieren: 6 + 8 = 14.',{zw:1,py:1});
  paket({id:'inf10',k:'Klasse 10',f:'Informatik',d:'Programmieren in Python und Sprachen',
    mech:{versuch:q=>!!q.v,wie:{robo:{...INFWIE.robo,s:['Oben links steht ein Python-Programm. Der Roboter führt es Zeile für Zeile aus.',...INFWIE.robo.s.slice(1)],m:'vor(2) sind zwei Schritte. rechts() und links() drehen den Roboter auf der Stelle.',b:'„for i in range(3): vor(1)“ sind drei Schritte.'}},folge:['versuch','plat','sam','ord','','versuch','err','plat','ord'],schild:['plat','sam','ord','plat','sam','ord']},EVN:INFEV,
    orte:['Variablenwiesen','Musterwald','Bedingungsnebel','Syntaxgrotten','Schleifenpass','Regexburg','Funktionsfeste','Tagtiefen','Programmwerk'],
    bosse:['Der Variablendieb','Der Mustersucher','Der Bedingungswächter','Der Syntaxriese','Der Endlosdreher','Die Klammerhydra','Die Funktionskönigin','Der Tagriese','Der Codemeister'],LB:lb([
    ['Algorithmen',['Variablen und Datentypen','Bedingungen und Verzweigungen','Schleifen','Unterprogramme und Bibliotheken','Maschinelle Entscheidungen'],CODE10],['Sprachen',['Syntax und Semantik','Reguläre Ausdrücke','HTML und Markdown','Verweise und Ausgabe']]])})}
