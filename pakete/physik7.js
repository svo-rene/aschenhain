/* Fachpaket Physik, Klasse 7 (Gymnasium Sachsen, Lehrplan Stand 2025): Kräfte, Stromkreise, Energiewandler.
   Nur Standardaufgaben: ★ Wissen und einfache Zusammenhänge, ★★ Anwenden mit glatten Zahlen.
   svg: Zeichnung zur Frage. v: Daten für einen Versuch im Gelände (hebel, feder, hub, bahn, kreis), siehe „Versuche im Gelände“ in game.js */
const phZ=x=>String(Math.round(x*1000)/1000).replace('.',',');
/* ---------- Zeichnungen ---------- */
const phSvg=(w,h,t,x)=>`<svg class="qsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t}">${x}</svg>`;
/* Schaltplan: N={m:[Teile im Hauptkreis], b:[[Teile je Zweig]]}, zu: geschlossene Schalter, an: leuchtende Lampen, t: Beschriftung statt der Namen.
   kreisPos liefert dieselben Plätze (x von 0 bis 1, Zeile) auch für die Landschaft. */
const kreisPos=N=>[['Q',...N.m],...N.b].flatMap((Z,z)=>Z.map((n,i)=>({n,z,x:(i+1)/(Z.length+1)})));
function kreisAn(N,zu){const /* Dioden: Dv lässt durch (Spitze von Plus nach Minus), Dr sperrt */ok=Z=>Z.every(n=>n[0]==='S'?zu.has(n):n!=='Dr'),b=N.b.filter(ok),an=new Set();if(ok(N.m)&&b.length)for(const n of [...N.m,...b.flat()])if(n[0]==='L')an.add(n);return an}
const kreisLa=(N,an)=>{const L=kreisPos(N).filter(p=>p.n[0]==='L').map(p=>p.n).sort(),a=[...an].sort();return !a.length?'keine':a.length===L.length&&a.length>1?(a.length===2?'beide':'alle drei'):a.length===1?'nur '+a[0]:a.join(' und ')};
function kreisSvg(N,zu=new Set(),an=new Set(),t={}){const X=x=>20+x*260,Y=z=>24+z*52,H=Y(N.b.length)+20;let h=`<path d="M20 24V${Y(N.b.length)}M280 24V${Y(N.b.length)}"/>`;for(let z=0;z<=N.b.length;z++)h+=`<path d="M20 ${Y(z)}H280"/>`;
  for(const p of kreisPos(N)){const x=X(p.x),y=Y(p.z),k=p.n[0],T=t[p.n]===undefined?(k==='Q'?'':p.n):t[p.n];
    if(k==='Q')h+=`<rect class="w" x="${x-4}" y="${y-3}" width="8" height="6"/><path d="M${x-4} ${y-11}V${y+11}"/><path class="d" d="M${x+4} ${y-6}V${y+6}"/>`;
    else if(k==='L')h+=`<circle class="l${an.has(p.n)?' an':''}" cx="${x}" cy="${y}" r="10"/><path d="M${x-7} ${y-7}L${x+7} ${y+7}M${x-7} ${y+7}L${x+7} ${y-7}"/>`;
    else if(k==='D'){const s=p.n[1]==='v'?1:-1;h+=`<rect class="w" x="${x-10}" y="${y-3}" width="20" height="6"/><path style="fill:#b06bff" d="M${x-s*9} ${y-9}V${y+9}L${x+s*9} ${y}Z"/><path class="d" d="M${x+s*9} ${y-10}V${y+10}"/>`;continue}
    else h+=`<rect class="w" x="${x-13}" y="${y-9}" width="26" height="14"/><path class="s${zu.has(p.n)?' zu':''}" d="M${x-13} ${y}L${zu.has(p.n)?`${x+13} ${y}`:`${x+10} ${y-12}`}"/><circle class="p" cx="${x-13}" cy="${y}" r="2.5"/><circle class="p" cx="${x+13}" cy="${y}" r="2.5"/>`;
    if(T)h+=`<text x="${x+(k==='Q'?12:0)}" y="${k==='Q'?y-8:y+(k==='L'?-13:17)}"${k==='Q'?' style="text-anchor:start"':''}>${T}</text>`}
  if(kreisPos(N).some(p=>p.n[0]==='D'))h+=`<text x="136" y="12">+</text><text x="164" y="12">−</text>`;return phSvg(300,H,'Schaltplan',h)}
/* Hebel mit Lasten: [Kraft, Abstand in cm] links, rechts */
const hebelSvg=([F1,a],[F2,b])=>{const X=s=>150+s*2,l=X(-a),r=b?X(b):null;return phSvg(300,92,'Hebel',`<path class="d" d="M26 40H274"/><path class="f" d="M150 42L138 72H162Z"/><path d="M${l} 40V52${r?`M${r} 40V52`:''}"/><rect class="g" x="${l-17}" y="52" width="34" height="22"/><text x="${l}" y="68">${F1} N</text>${r?`<rect class="g" x="${r-17}" y="52" width="34" height="22"/><text x="${r}" y="68">${F2} N</text>`:''}<text x="${(l+150)/2}" y="30">${a} cm</text><text x="${r?(r+150)/2:210}" y="30">${r?b+' cm':'? cm'}</text>`)};
const pfeilSvg=L=>phSvg(300,24+L.length*26,'Kraftpfeile',L.map(([t,a,b],i)=>{const y=28+i*26,s=b>a?-1:1;return `<path class="d" d="M${a} ${y}H${b}M${b+s*9} ${y-6}L${b} ${y}L${b+s*9} ${y+6}"/><circle class="p" cx="${a}" cy="${y}" r="3"/><text x="${(a+b)/2}" y="${y-7}">${t}</text>`}).join(''));
/* Kraft-Verlängerungs-Diagramm: k cm je Newton */
const graphSvg=k=>{const X=n=>40+n*38,Y=c=>126-c*9;let h='';for(let n=0;n<=6;n++)h+=`<path class="r" d="M${X(n)} 18V126"/><text x="${X(n)}" y="142">${n}</text>`;for(let c=0;c<=12;c+=2)h+=`<path class="r" d="M40 ${Y(c)}H268"/><text x="26" y="${Y(c)+4}">${c}</text>`;return phSvg(300,150,'Diagramm: Verlängerung in Zentimeter über der Kraft in Newton',h+`<path d="M40 12V126H280"/><path class="g2" d="M40 126L${X(Math.min(6,12/k))} ${Y(Math.min(12,6*k))}"/><text x="58" y="12">s in cm</text><text x="282" y="118">F in N</text>`)};
/* Zeigerinstrument von 0 bis max */
const messSvg=(v,max,e)=>{const P=(f,r)=>{const w=Math.PI*(1-f);return [150+Math.cos(w)*r,112-Math.sin(w)*r].map(x=>x.toFixed(1))};let h='';for(let i=0;i<=10;i++){const a=P(i/10,82),b=P(i/10,i%2?76:70),c=P(i/10,57);h+=`<path d="M${a}L${b}"/>`+(i%2?'':`<text x="${c[0]}" y="${+c[1]+4}">${phZ(max*i/10)}</text>`)}return phSvg(300,122,'Messgerät mit Zeiger',h+`<path class="z" d="M150 112L${P(v/max,78)}"/><circle class="p" cx="150" cy="112" r="5"/><text x="150" y="88">${e}</text>`)};

{const L=[[],[],[]],S=[[],[],[]],T=[[],[],[]];let lb=0,u=0;
  const q=(afb,q,r,f,m,x)=>L[lb].push({afb,u,q,r,f,m,...x}),sam=(id,afb,q,r,f,m)=>S[lb].push({id:'ph7s'+id,u,afb,q,r,f,m}),ord=(id,afb,q,z,m)=>T[lb].push({k:'ord',id:'ph7o'+id,u,afb,q,z,m});
  /* drei falsche Zahlen zu einem Ergebnis, möglichst typische Fehler zuerst */const fz=(r,e,...L)=>[...new Set([...L,r*2,r/2,r+1,r+2].map(x=>phZ(x)+' '+e))].filter(t=>t!==phZ(r)+' '+e&&!/^[0-]/.test(t)||t!==phZ(r)+' '+e&&/^0,/.test(t)).slice(0,3);

  /* ===== Lernbereich 1: Kräfte ===== */
  lb=0;u=0;/* Kraft und Kraftpfeile */
  q(1,'In welcher Einheit gibt man eine Kraft an?','Newton',['Kilogramm','Meter','Ampere'],'Die Einheit der Kraft ist Newton (N). Das Formelzeichen ist F.');
  q(1,'Welches Formelzeichen hat die Kraft?','F',['N','m','K'],'F ist das Formelzeichen der Kraft, N (Newton) ist ihre Einheit.');
  q(1,'Womit misst man eine Kraft?','Federkraftmesser',['Thermometer','Stoppuhr','Messzylinder'],'Im Federkraftmesser dehnt die Kraft eine Feder. An der Skala liest man die Kraft in Newton ab.');
  q(1,'Woran erkennt man, dass eine Kraft wirkt?','an ihrer Wirkung',['an ihrer Farbe','an ihrem Geruch','an ihrem Geräusch'],'Kräfte sieht man nicht. Man erkennt sie daran, dass ein Körper seine Bewegung oder seine Form ändert.');
  q(1,'Du drückst einen Schwamm zusammen. Was bewirkt die Kraft?','eine Formänderung',['eine Farbänderung','eine Temperaturmessung','gar nichts'],'Kräfte können die Form eines Körpers ändern.');
  q(1,'Ein Auto bremst. Was bewirkt die Kraft?','eine Bewegungsänderung',['eine Massenänderung','eine Farbänderung','gar nichts'],'Schneller werden, langsamer werden und die Richtung ändern: Das alles sind Bewegungsänderungen. Dafür ist immer eine Kraft nötig.');
  q(1,'Was gibt die Länge eines Kraftpfeils an?','den Betrag der Kraft',['die Richtung der Kraft','den Angriffspunkt','die Dauer der Kraft'],'Je länger der Pfeil, desto größer die Kraft.');
  q(1,'Was zeigt die Spitze eines Kraftpfeils?','die Richtung der Kraft',['den Betrag der Kraft','den Angriffspunkt','die Masse des Körpers'],'Die Spitze zeigt die Richtung, die Länge den Betrag, der Anfang den Angriffspunkt.');
  q(1,'Wo beginnt ein Kraftpfeil?','am Angriffspunkt',['am Boden','immer am Schwerpunkt','am Kraftmesser'],'Der Pfeil beginnt dort, wo die Kraft angreift.');
  q(2,'Zwei Kinder ziehen einen Schlitten in dieselbe Richtung, mit 30 N und mit 50 N. Wie groß ist die gesamte Kraft?','80 N',['20 N','50 N','40 N'],'Wirken Kräfte in dieselbe Richtung, addiert man sie: 30 N + 50 N = 80 N.',{svg:pfeilSvg([['30 N',60,132],['50 N',60,180]])});
  q(2,'Beim Tauziehen zieht Team A mit 400 N nach links und Team B mit 450 N nach rechts. Welche Kraft bleibt übrig?','50 N nach rechts',['50 N nach links','850 N nach rechts','850 N nach links'],'Wirken Kräfte in entgegengesetzte Richtungen, zieht man ab: 450 N − 400 N = 50 N, zur stärkeren Seite.',{svg:pfeilSvg([['400 N',150,50],['450 N',150,262]])});
  q(2,'Zwei Kräfte von je 20 N wirken genau entgegengesetzt auf eine Kiste. Wie groß ist die Gesamtkraft?','0 N',['20 N','40 N','10 N'],'Gleich große, entgegengesetzte Kräfte heben sich auf: Es herrscht Kräftegleichgewicht.',{svg:pfeilSvg([['20 N',150,70],['20 N',150,230]])});
  q(2,'1 cm Pfeillänge bedeutet 5 N. Wie lang zeichnest du den Pfeil für 20 N?','4 cm',['5 cm','20 cm','100 cm'],'20 N : 5 N = 4, also 4 cm.');
  q(2,'1 cm Pfeillänge bedeutet 10 N. Ein Kraftpfeil ist 3 cm lang. Wie groß ist die Kraft?','30 N',['3 N','13 N','10 N'],'3 · 10 N = 30 N.');
  sam('kraft',1,'Sammle alle Beispiele, bei denen eine Kraft die Form ändert.',['Knete drücken','Gummiband dehnen','Dose zerdrücken','Papier falten','Luftballon eindellen'],[['Thermometer ablesen','Hier wird nur gemessen'],['Lampe einschalten','Hier wirkt keine verformende Kraft'],['Buch lesen','Hier ändert sich keine Form']],'Eine Kraft kann die Form oder die Bewegung eines Körpers ändern.');
  sam('pfeil',2,'Was kannst du an einem Kraftpfeil ablesen?',['Betrag','Richtung','Angriffspunkt'],[['Temperatur','Hat nichts mit Kräften zu tun'],['Farbe des Körpers','Das zeigt kein Kraftpfeil'],['Masse','Die Masse ist keine Kraft']],'Kraftpfeil: Länge = Betrag, Spitze = Richtung, Anfang = Angriffspunkt.');
  ord('kraft',1,'Ordne die Kräfte. Die kleinste kommt zuerst.',['einen Apfel halten','Schultasche tragen','ein Kind hochheben','ein Auto anheben'],'Etwa 2 N, 50 N, 300 N und 10 000 N.');

  u=1;/* Gewichtskraft */
  q(1,'Wie groß ist die Gewichtskraft auf einen Körper mit 1 kg auf der Erde ungefähr?','10 N',['1 N','100 N','1000 N'],'Auf der Erde wirken auf jedes Kilogramm rund 10 N: g ≈ 10 N/kg.');
  q(1,'In welche Richtung wirkt die Gewichtskraft?','zum Erdmittelpunkt',['nach oben','nach Norden','in Fahrtrichtung'],'Die Erde zieht alle Körper an, immer in Richtung Erdmittelpunkt, also nach unten.');
  q(1,'Wie berechnet man die Gewichtskraft?','F = m · g',['F = m : g','F = m + g','F = g : m'],'Gewichtskraft = Masse mal Ortsfaktor. Auf der Erde ist g ≈ 10 N/kg.');
  q(1,'In welcher Einheit gibt man die Masse an?','Kilogramm',['Newton','Joule','Meter'],'Masse in Kilogramm, Gewichtskraft in Newton. Das sind zwei verschiedene Größen.');
  q(1,'Wie groß ist die Gewichtskraft auf dem Mond verglichen mit der Erde?','etwa 6-mal kleiner',['gleich groß','etwa 6-mal größer','genau null'],'Der Mond zieht Körper nur etwa ein Sechstel so stark an wie die Erde.');
  q(1,'Eine Astronautin fliegt zum Mond. Was bleibt dort gleich?','ihre Masse',['ihre Gewichtskraft','der Ortsfaktor','die Anziehung'],'Die Masse ist überall gleich. Die Gewichtskraft hängt vom Ort ab.');
  for(const [n,m,g] of [['Eine Tasche hat die Masse 3 kg.',3,'3 kg'],['Ein Stein hat die Masse 7 kg.',7,'7 kg'],['Ein Hund hat die Masse 25 kg.',25,'25 kg'],['Eine Schülerin hat die Masse 45 kg.',45,'45 kg'],['Ein Buch hat die Masse 0,5 kg.',.5,'0,5 kg']])
    q(m<10&&m>=1?1:2,n+' Wie groß ist die Gewichtskraft auf der Erde ungefähr?',phZ(m*10)+' N',fz(m*10,'N',m,m*100,m+10),`${g} · 10 N/kg = ${phZ(m*10)} N.`);
  q(2,'Eine Tafel Schokolade hat 100 g. Wie groß ist ihre Gewichtskraft ungefähr?','1 N',['10 N','100 N','0,1 N'],'100 g = 0,1 kg. 0,1 kg · 10 N/kg = 1 N.');
  q(2,'Auf einen Eimer wirkt auf der Erde eine Gewichtskraft von 80 N. Welche Masse hat er ungefähr?','8 kg',['80 kg','800 kg','0,8 kg'],'80 N : 10 N/kg = 8 kg.');
  q(2,'Auf einen Rucksack wirken auf der Erde 60 N. Wie groß ist die Gewichtskraft auf dem Mond ungefähr?','10 N',['60 N','360 N','0 N'],'Auf dem Mond ist sie etwa 6-mal kleiner: 60 N : 6 = 10 N.');
  sam('masse',1,'Sammle alles, was zur Gewichtskraft gehört.',['Einheit Newton','hängt vom Ort ab','wirkt nach unten','F = m · g'],[['Einheit Kilogramm','Das ist die Einheit der Masse'],['überall gleich groß','Das gilt für die Masse'],['mit der Balkenwaage','Damit bestimmt man die Masse']],'Gewichtskraft: Einheit Newton, abhängig vom Ort. Masse: Einheit Kilogramm, überall gleich.');
  ord('gewicht',2,'Ordne nach der Gewichtskraft auf der Erde. Die kleinste kommt zuerst.',['100 g','500 g','2 kg','30 kg'],'Rund 1 N, 5 N, 20 N und 300 N.');
  ord('gewrech',2,'So berechnest du die Gewichtskraft einer Tüte mit 500 g. Ordne die Schritte.',['500 g = 0,5 kg umrechnen','F = m · g aufschreiben','0,5 kg · 10 N/kg rechnen','F = 5 N als Ergebnis'],'Erst in Kilogramm umrechnen, dann Gleichung, Werte einsetzen, Ergebnis mit Einheit.');

  u=2;/* Feder */
  q(1,'An einer Feder zieht die doppelte Kraft. Was passiert mit ihrer Verlängerung?','Sie verdoppelt sich',['Sie halbiert sich','Sie bleibt gleich','Sie wird null'],'Hooke’sches Gesetz: Kraft und Verlängerung sind proportional. Doppelte Kraft, doppelte Verlängerung.');
  q(1,'Was besagt das Hooke’sche Gesetz?','Die Verlängerung ist proportional zur Kraft',['Die Verlängerung ist bei jeder Kraft gleich groß','Je größer die Kraft, desto kürzer wird die Feder','Die Verlängerung hängt nur von der Zeit ab'],'Doppelte Kraft, doppelte Verlängerung. Dreifache Kraft, dreifache Verlängerung.');
  q(1,'Wie sieht das Kraft-Verlängerungs-Diagramm einer Feder aus?','Gerade durch den Ursprung',['ein Kreis','eine waagerechte Gerade','eine Zickzacklinie'],'Proportionale Größen ergeben eine Gerade durch den Ursprung.');
  q(1,'Was gibt die Federkonstante an?','wie hart die Feder ist',['wie schwer die Feder ist','wie lang die Feder ist','wie dick der Draht ist'],'Je größer die Federkonstante, desto mehr Kraft braucht man für jeden Zentimeter.');
  q(1,'Eine Feder bleibt nach dem Ziehen länger als vorher. Was ist passiert?','Sie wurde überdehnt',['Sie wurde leichter','Sie wurde härter','gar nichts'],'Das Hooke’sche Gesetz gilt nur, solange die Feder nicht überdehnt wird.');
  q(2,'Eine Feder wird bei 10 N um 5 cm länger. Wie groß ist ihre Federkonstante?','2 N/cm',['0,5 N/cm','15 N/cm','50 N/cm'],'D = F : s = 10 N : 5 cm = 2 N/cm.');
  q(2,'Eine Feder wird bei 12 N um 4 cm länger. Wie groß ist ihre Federkonstante?','3 N/cm',['8 N/cm','16 N/cm','48 N/cm'],'D = F : s = 12 N : 4 cm = 3 N/cm.');
  q(2,'Feder A hat 2 N/cm, Feder B hat 5 N/cm. Welche Feder ist härter?','Feder B',['Feder A','beide gleich','keine von beiden'],'Für Feder B braucht man 5 N je Zentimeter, für Feder A nur 2 N.');
  for(const [k,n] of [[2,3],[2,5],[1,4],[3,2]])q(k===1?1:2,`Lies im Diagramm ab: Um wie viel wird die Feder bei ${n} N länger?`,k*n+' cm',fz(k*n,'cm',n===k*n?n+2:n,k*n+k,k*n-k||k*n+2),`Bei ${n} N zeigt die Gerade ${k*n} cm.`,{svg:graphSvg(k)});
  for(const [F0,s0,s] of [[1,2,8],[1,3,15],[1,2,12],[2,4,8],[2,4,10],[2,6,12],[3,6,10],[2,2,3],[1,4,12]]){const F=F0*s/s0;q(F0===1||s===2*s0?1:2,`Eine Feder wird bei ${F0} N um ${s0} cm länger. Welche Kraft dehnt sie um ${s} cm?`,F+' N',fz(F,'N',F>1?F-1:F+3,F+1,s-s0),F0===1?`Für ${s0} cm braucht man 1 N, für ${s} cm also ${s} : ${s0} = ${F} N.`:`${s} cm sind ${phZ(s/s0)}-mal so viel wie ${s0} cm. Die Kraft ist auch ${phZ(s/s0)}-mal so groß: ${F} N.`,{v:{a:'feder',W:[1,2,3,4,5,6],e:'N',r:F,F0,s0,s}})}
  ord('feder',2,'So untersuchst du das Hooke’sche Gesetz. Ordne die Schritte.',['Feder ohne Last messen','Massestück anhängen','Verlängerung messen','Werte in Tabelle eintragen','Diagramm zeichnen'],'Erst ohne Last messen, dann belasten, messen, eintragen und zum Schluss auswerten.');
  sam('feder',2,'Eine Feder wird je Newton um 2 cm länger. Sammle alle passenden Messwerte.',['1 N und 2 cm','2 N und 4 cm','3 N und 6 cm','5 N und 10 cm'],[['4 N und 6 cm','4 N gehören zu 8 cm'],['2 N und 2 cm','2 N gehören zu 4 cm'],['6 N und 8 cm','6 N gehören zu 12 cm']],'Proportional heißt: Verlängerung geteilt durch Kraft ist immer gleich, hier 2 cm je Newton.');

  u=3;/* Hebel */
  q(1,'Wann ist ein Hebel im Gleichgewicht?','F₁ · l₁ = F₂ · l₂',['F₁ + l₁ = F₂ + l₂','F₁ : l₁ = F₂ : l₂','l₁ = 2 · l₂'],'Hebelgesetz: Kraft mal Hebelarm ist auf beiden Seiten gleich groß.');
  q(1,'Wie heißt der Abstand zwischen Drehachse und Kraft?','Hebelarm',['Kraftpfeil','Federkonstante','Ortsfaktor'],'Je länger der Hebelarm, desto weniger Kraft braucht man.');
  q(1,'Welcher Gegenstand ist ein Hebel?','Schere',['Thermometer','Glühlampe','Spiegel'],'Scheren, Zangen, Türklinken und Flaschenöffner sind Hebel: Sie drehen sich um eine Achse.');
  q(1,'Eine Schraube sitzt fest. Wo fasst du den Schraubenschlüssel an?','ganz am Ende',['in der Mitte','nah an der Schraube','das ist egal'],'Am Ende ist der Hebelarm am längsten. Dann reicht die kleinste Kraft.');
  q(1,'Du verdoppelst den Hebelarm. Welche Kraft brauchst du noch?','die halbe Kraft',['die doppelte Kraft','die gleiche Kraft','gar keine Kraft'],'Kraft mal Hebelarm bleibt gleich: doppelter Arm, halbe Kraft.');
  q(1,'Auf einer Wippe sitzen Tim (500 N) und Lea (400 N) gleich weit von der Mitte. Was passiert?','Tims Seite sinkt',['Leas Seite sinkt','Die Wippe steht waagerecht','Beide Seiten steigen'],'Bei gleichen Hebelarmen sinkt die Seite mit der größeren Kraft.');
  q(2,'Mia (300 N) sitzt 2 m von der Mitte einer Wippe entfernt. Ben (400 N) sitzt gegenüber. Bei welchem Abstand ist Gleichgewicht?','1,5 m',['2 m','1 m','3 m'],'300 N · 2 m = 600. 400 N · 1,5 m = 600.');
  for(const [F1,a,F2] of [[4,10,2],[1,40,2],[6,10,3],[2,20,4],[2,30,1],[2,30,3],[3,20,2],[5,20,2],[4,30,3],[6,20,3]]){const b=F1*a/F2;q(F1===2*F2||F2===2*F1?1:2,`Am Hebel wirken links ${F1} N im Abstand ${a} cm, rechts ${F2} N. Bei welchem Abstand rechts ist Gleichgewicht?`,b+' cm',fz(b,'cm',a===b?a+10:a,b+10,b-10||b+20),`${F1} · ${a} = ${F1*a} und ${F2} · ${b} = ${F2*b}. Beide Seiten sind gleich.`,{svg:hebelSvg([F1,a],[F2,0]),v:{a:'hebel',W:[10,20,30,40,50,60],e:'cm',r:b,F1,l1:a,F2}})}
  sam('hebel',1,'Sammle alle Gegenstände, die als Hebel wirken.',['Schere','Zange','Türklinke','Wippe','Flaschenöffner','Brechstange'],[['Thermometer','Es misst nur die Temperatur'],['Batterie','Sie liefert Spannung'],['Kompass','Er zeigt die Nordrichtung']],'Ein Hebel ist ein starrer Körper, der sich um eine Achse dreht.');
  sam('hebelgl',2,'Links am Hebel gilt: 2 N · 30 cm. Sammle alles, was rechts das Gleichgewicht hält.',['6 N · 10 cm','3 N · 20 cm','1 N · 60 cm','4 N · 15 cm'],[['2 N · 20 cm','Ergibt 40, nicht 60'],['5 N · 10 cm','Ergibt 50, nicht 60'],['3 N · 30 cm','Ergibt 90, nicht 60']],'Kraft mal Hebelarm muss auf beiden Seiten gleich sein, hier 60.');

  u=4;/* Reibung */
  q(1,'Wo ist Reibung erwünscht?','an den Bremsen',['in der Fahrradkette','im Kugellager','unter den Skiern'],'Beim Bremsen, Gehen und Festhalten brauchen wir Reibung.');
  q(1,'Wo ist Reibung unerwünscht?','im Radlager',['an der Schuhsohle','an der Bremse','am Kletterseil'],'In Lagern und Ketten kostet Reibung Energie und nutzt die Teile ab. Deshalb werden sie geschmiert.');
  q(1,'Wie verringerst du die Reibung an der Fahrradkette?','Öl auftragen',['Sand streuen','die Kette aufrauen','fester treten'],'Schmiermittel wie Öl verringern die Reibung.');
  q(1,'Wovon hängt die Reibungskraft ab?','Gewichtskraft, Oberfläche',['Farbe und Form','Länge und Breite','Zeit und Temperatur'],'Je größer die Gewichtskraft und je rauer die Flächen, desto größer die Reibung.');
  q(1,'Welche Reibung ist bei gleichen Körpern am größten?','Haftreibung',['Gleitreibung','Rollreibung','alle sind gleich'],'Haftreibung ist größer als Gleitreibung, Gleitreibung ist größer als Rollreibung.');
  q(1,'Eine Kiste rutscht über den Boden. Welche Reibung wirkt?','Gleitreibung',['Haftreibung','Rollreibung','keine'],'Gleitet ein Körper über einen anderen, wirkt Gleitreibung.');
  q(1,'In welche Richtung wirkt die Reibungskraft?','gegen die Bewegung',['in Bewegungsrichtung','nach oben','nach Norden'],'Reibung bremst: Sie wirkt der Bewegung entgegen.');
  q(1,'Warum beugen sich Radrennfahrer nach vorn?','weniger Luftwiderstand',['mehr Gewichtskraft','mehr Rollreibung','bessere Aussicht'],'Die kleinere Fläche verringert den Luftwiderstand.');
  q(2,'Du ziehst eine Kiste gleichmäßig mit 20 N über den Boden. Wie groß ist die Reibungskraft?','20 N',['0 N','10 N','40 N'],'Bei gleichmäßiger Bewegung sind Zugkraft und Reibungskraft gleich groß.');
  q(2,'Du belädst einen Schlitten schwerer. Was passiert mit der Reibungskraft?','Sie wird größer',['Sie wird kleiner','Sie bleibt gleich','Sie verschwindet'],'Eine größere Gewichtskraft drückt die Flächen stärker aufeinander.');
  q(2,'Ein Schrank lässt sich schwer anschieben. Sobald er rutscht, geht es leichter. Warum?','Haftreibung ist größer als Gleitreibung',['Der Schrank wird beim Schieben leichter','Gleitreibung ist größer als Haftreibung','Beim Rutschen gibt es keine Reibung'],'Zum Anschieben muss man die größere Haftreibung überwinden.');
  q(2,'Warum haben Winterreifen ein tiefes Profil?','für mehr Haftung',['für weniger Haftung','damit sie leichter sind','damit sie leiser sind'],'Das Profil verzahnt sich mit dem Schnee. Mehr Haftreibung bedeutet kürzere Bremswege.');
  sam('reibgut',1,'Sammle alles, wo Reibung erwünscht ist.',['Bremse','Schuhsohle','Kletterseil','Autoreifen','Radiergummi'],[['Radlager','Hier bremst Reibung nur'],['Fahrradkette','Sie soll leicht laufen'],['Schlittenkufe','Sie soll gut gleiten']],'Ohne Reibung könnten wir weder gehen noch bremsen.');
  ord('reib',1,'Ordne nach der Reibungskraft beim gleichen Körper. Die kleinste kommt zuerst.',['Rollreibung','Gleitreibung','Haftreibung'],'Rollen geht am leichtesten. Am meisten Kraft braucht man, um einen haftenden Körper loszureißen.');

  u=5;/* Magnete */
  q(1,'Wie heißen die beiden Pole eines Magneten?','Nordpol und Südpol',['Pluspol und Minuspol','Ostpol und Westpol','Kaltpol und Warmpol'],'Jeder Magnet hat einen Nordpol und einen Südpol.');
  q(1,'Zwei Nordpole kommen sich nahe. Was passiert?','Sie stoßen sich ab',['Sie ziehen sich an','Es passiert nichts','Sie werden warm'],'Gleiche Pole stoßen sich ab, verschiedene Pole ziehen sich an.');
  q(1,'Ein Nordpol und ein Südpol kommen sich nahe. Was passiert?','Sie ziehen sich an',['Sie stoßen sich ab','Es passiert nichts','Sie werden kalt'],'Verschiedene Pole ziehen sich an.');
  q(1,'Was zieht ein Magnet an?','einen Eisennagel',['einen Kupferdraht','einen Holzstab','eine Glasmurmel'],'Magnete ziehen Körper aus Eisen, Nickel und Cobalt an.');
  q(1,'Welche Stoffe werden von einem Magneten angezogen?','Eisen, Nickel, Cobalt',['Kupfer, Gold, Silber','Holz, Glas, Papier','Blei, Zink, Aluminium'],'Nicht alle Metalle sind magnetisch, sondern vor allem Eisen, Nickel und Cobalt.');
  q(1,'Wo ist die Kraft eines Stabmagneten am größten?','an den Polen',['in der Mitte','überall gleich','nur am Nordpol'],'An den beiden Polen ist die Kraft am größten, in der Mitte am kleinsten.');
  q(1,'Womit kannst du das Feld eines Magneten sichtbar machen?','mit Eisenspänen',['mit Sand','mit Zucker','mit Wasser'],'Eisenspäne ordnen sich entlang der Feldlinien an.');
  q(1,'Welchen Vorteil hat ein Elektromagnet?','Er ist abschaltbar',['Er braucht keinen Strom','Er zieht Kupfer an','Er hat nur einen Pol'],'Ohne Strom verliert der Elektromagnet seine Wirkung. So kann ein Kran Schrott heben und wieder ablegen.');
  q(1,'Warum zeigt eine Kompassnadel nach Norden?','Die Erde ist ein Magnet',['Im Norden ist es kalt','Der Wind dreht sie','Die Sonne zieht sie an'],'Die Erde hat ein Magnetfeld. Die Nadel ist selbst ein kleiner Magnet und richtet sich danach aus.');
  q(1,'Was übertragen die Kräfte zwischen zwei Magneten?','das magnetische Feld',['die Luft','das Licht','die Wärme'],'Magnete wirken auch ohne Berührung. Das Magnetfeld vermittelt die Kraft.');
  q(2,'Du brichst einen Stabmagneten in der Mitte durch. Was erhältst du?','zwei Magnete mit je zwei Polen',['einen Nordpol und einen Südpol einzeln','zwei Stücke ohne magnetische Wirkung','einen Magneten und ein Stück Eisen'],'Einzelne Pole gibt es nicht. Jedes Stück ist wieder ein vollständiger Magnet.');
  q(2,'Im Feldlinienbild liegen die Linien an einer Stelle sehr dicht. Was bedeutet das?','Dort ist die Kraft groß',['Dort ist die Kraft klein','Dort ist keine Kraft','Dort ist es warm'],'Je dichter die Feldlinien, desto stärker das Feld.');
  q(2,'Welcher Magnet gehört an den Kran auf dem Schrottplatz?','Elektromagnet',['Stabmagnet','Hufeisenmagnet','Kompassnadel'],'Nur ein Elektromagnet lässt sich abschalten, um den Schrott wieder abzulegen.');
  sam('eisen',1,'Sammle alles, was ein Magnet anzieht.',['Eisennagel','Büroklammer aus Stahl','Nickelplättchen','Schraube aus Stahl'],[['Kupferdraht','Kupfer ist nicht magnetisch'],['Alufolie','Aluminium ist nicht magnetisch'],['Glasmurmel','Glas ist nicht magnetisch']],'Magnetisch sind vor allem Eisen (auch in Stahl), Nickel und Cobalt.');
  sam('elma',2,'Sammle alle Geräte mit einem Elektromagneten.',['elektrische Klingel','Kran am Schrottplatz','Relais','Türöffner'],[['Kompass','Hat eine Nadel, die immer magnetisch ist'],['Kerze','Wandelt chemische Energie um'],['Spiegel','Reflektiert Licht']],'Elektromagnete nutzt man, wenn die magnetische Kraft ein- und ausschaltbar sein soll.');

  u=6;/* Elektrische Ladung */
  q(1,'Welche Arten elektrischer Ladung gibt es?','positive und negative',['Nord und Süd','warme und kalte','starke und leichte'],'Es gibt positive (+) und negative (−) Ladungen.');
  q(1,'Zwei Körper sind beide negativ geladen. Was passiert?','Sie stoßen sich ab',['Sie ziehen sich an','Es passiert nichts','Sie werden schwerer'],'Gleichartige Ladungen stoßen sich ab.');
  q(1,'Ein Körper ist positiv geladen, der andere negativ. Was passiert?','Sie ziehen sich an',['Sie stoßen sich ab','Es passiert nichts','Sie werden leichter'],'Verschiedenartige Ladungen ziehen sich an.');
  q(1,'Welche Ladung haben Elektronen?','negativ',['positiv','keine','mal so, mal so'],'Elektronen sind negativ geladen. Sie bilden die Hülle des Atoms.');
  q(1,'Welche Ladung hat der Atomkern?','positiv',['negativ','keine','mal so, mal so'],'Kern-Hülle-Modell: Der Kern ist positiv, die Hülle aus Elektronen negativ.');
  q(1,'Mit welchem Gerät weist man elektrische Ladung nach?','Elektroskop',['Kompass','Thermometer','Federkraftmesser'],'Im Elektroskop stoßen sich gleich geladene Teile ab. Der Zeiger schlägt aus.');
  q(1,'Wann ist ein Körper elektrisch neutral?','gleich viel + und −',['nur positive Ladung','nur negative Ladung','wenn er leicht ist'],'Gleichen sich positive und negative Ladungen aus, wirkt der Körper nach außen ungeladen.');
  q(2,'Ein Körper hat mehr Elektronen als im neutralen Zustand. Wie ist er geladen?','negativ',['positiv','gar nicht','magnetisch'],'Elektronen sind negativ. Zu viele davon machen den Körper negativ.');
  q(2,'Beim Reiben gibt ein Stab Elektronen ab. Wie ist er danach geladen?','positiv',['negativ','gar nicht','magnetisch'],'Es fehlen negative Elektronen. Die positive Ladung überwiegt.');
  q(2,'Du reibst einen Luftballon am Pullover und hältst ihn über Papierschnipsel. Warum fliegen sie hoch?','Der Ballon ist geladen',['Der Ballon ist magnetisch','Der Ballon ist warm','Der Ballon ist leicht'],'Beim Reiben gehen Elektronen über. Der geladene Ballon zieht die Schnipsel an.');
  q(2,'Welche Teilchen gehen beim Reiben von einem Körper auf den anderen über?','Elektronen',['Atomkerne','ganze Atome','Magnetpole'],'Nur die Elektronen der Hülle sind beweglich. Die Kerne bleiben an ihrem Platz.');
  ord('ladung',2,'Du lädst ein Elektroskop auf. Ordne die Schritte.',['Kunststoffstab reiben','Elektroskop berühren','Ladung verteilt sich','Zeiger schlägt aus'],'Beim Berühren geht Ladung über. Stab und Zeiger sind gleich geladen und stoßen sich ab.');
  sam('ladung',1,'Sammle alle richtigen Aussagen.',['+ und + stoßen sich ab','− und − stoßen sich ab','+ und − ziehen sich an','Elektronen sind negativ'],[['+ und − stoßen sich ab','Verschiedene Ladungen ziehen sich an'],['Der Atomkern ist negativ','Der Kern ist positiv'],['Elektronen sind positiv','Elektronen sind negativ']],'Gleiche Ladungen stoßen sich ab, verschiedene ziehen sich an.');

  /* ===== Lernbereich 2: Stromstärke und Spannung in Stromkreisen ===== */
  lb=1;u=0;/* Stromkreise und Leiter */
  q(1,'Was ist elektrischer Strom?','bewegte Ladungen',['ruhende Ladungen','bewegte Luft','warme Drähte'],'Strom ist die gerichtete Bewegung elektrischer Ladungen.');
  q(1,'Welche Teilchen bewegen sich in einem Metalldraht, wenn Strom fließt?','Elektronen',['Atomkerne','Luftteilchen','Wassertropfen'],'In Metallen gibt es frei bewegliche Elektronen.');
  q(1,'Welcher Stoff leitet den Strom gut?','Kupfer',['Glas','Gummi','Holz'],'Metalle wie Kupfer, Silber und Aluminium sind gute Leiter.');
  q(1,'Welcher Stoff ist ein Isolator?','Kunststoff',['Eisen','Silber','Kupfer'],'Isolatoren leiten den Strom nicht. Deshalb sind Kabel mit Kunststoff umhüllt.');
  q(1,'Wann leuchtet die Lampe in einem einfachen Stromkreis?','Der Kreis ist geschlossen',['Der Schalter ist offen','Ein Kabel fehlt','Die Batterie ist leer'],'Nur in einem geschlossenen Stromkreis fließt Strom.');
  q(1,'Zwei Lampen hängen hintereinander in einem Stromkreis. Wie heißt diese Schaltung?','Reihenschaltung',['Parallelschaltung','Kurzschluss','Wechselschaltung'],'Reihenschaltung = unverzweigter Stromkreis, Parallelschaltung = verzweigter Stromkreis.',{svg:kreisSvg({m:[],b:[['L1','L2']]})});
  q(1,'Zwei Lampen liegen in zwei Zweigen eines Stromkreises. Wie heißt diese Schaltung?','Parallelschaltung',['Reihenschaltung','Kurzschluss','Wechselschaltung'],'Jede Lampe hat ihren eigenen Zweig: Das ist eine Parallelschaltung.',{svg:kreisSvg({m:[],b:[['L1'],['L2']]})});
  q(1,'Wodurch kann in einem Gas Strom fließen?','zum Beispiel beim Blitz',['nur im Kupferkabel','nur im Eisennagel','nur im Bleistift'],'Auch Gase und Flüssigkeiten können Strom leiten, wenn bewegliche Ladungen vorhanden sind.');
  q(2,'Zwei Lampen sind in Reihe geschaltet. Eine wird herausgedreht. Was passiert mit der anderen?','Sie geht aus',['Sie leuchtet weiter','Sie leuchtet heller','Sie blinkt'],'Der einzige Weg für den Strom ist unterbrochen.',{svg:kreisSvg({m:[],b:[['L1','L2']]})});
  q(2,'Zwei Lampen sind parallel geschaltet. Eine wird herausgedreht. Was passiert mit der anderen?','Sie leuchtet weiter',['Sie geht aus','Sie blinkt','Sie leuchtet nur kurz'],'Der andere Zweig ist weiter geschlossen.',{svg:kreisSvg({m:[],b:[['L1'],['L2']]})});
  q(2,'Warum leiten Metalle den Strom gut?','Elektronen sind frei',['Metalle glänzen','Metalle sind schwer','Metalle sind kalt'],'In Metallen können sich viele Elektronen frei bewegen.');
  {/* Schaltpläne: Welche Lampen leuchten? Im Gelände stellt man die Schalter selbst. */const K=[['a',1,{m:[],b:[['S1','L1'],['S2','L2']]},['S1'],'S1 liegt vor L1, S2 vor L2.'],['b',1,{m:[],b:[['S1','L1'],['S2','L2']]},['S1','S2'],'S1 liegt vor L1, S2 vor L2.'],['c',1,{m:['S1'],b:[['S2','L1'],['S3','L2']]},['S1','S2'],'S1 liegt im Hauptkreis, S2 vor L1, S3 vor L2.'],['d',1,{m:['S1'],b:[['S2','L1'],['S3','L2']]},['S1','S3'],'S1 liegt im Hauptkreis, S2 vor L1, S3 vor L2.'],['e',2,{m:['S1','L1'],b:[['S2','L2'],['S3','L3']]},['S1','S2'],'S1 und L1 liegen im Hauptkreis, S2 vor L2, S3 vor L3.'],
      ['f',2,{m:['S1','L1'],b:[['S2','L2'],['S3','L3']]},['S1','S3'],'S1 und L1 liegen im Hauptkreis, S2 vor L2, S3 vor L3.'],['g',2,{m:[],b:[['S1','S2','L1'],['S3','L2']]},['S1','S2'],'S1 und S2 liegen vor L1, S3 vor L2.'],['h',2,{m:[],b:[['S1','S2','L1'],['S3','L2']]},['S1','S3'],'S1 und S2 liegen vor L1, S3 vor L2.'],['i',1,{m:[],b:[['S1','L1'],['S2','L2'],['S3','L3']]},['S1','S3'],'S1 liegt vor L1, S2 vor L2, S3 vor L3.'],['j',2,{m:['S3','L1'],b:[['S1'],['S2']]},['S1','S3'],'S3 liegt vor L1, S1 und S2 sind parallel.']];
    for(const [id,a,N,zu,tx] of K){const z=new Set(zu),an=kreisAn(N,z),r=kreisLa(N,an),La=kreisPos(N).filter(p=>p.n[0]==='L').map(p=>p.n),alle=[...Array(1<<La.length).keys()].map(i=>kreisLa(N,new Set(La.filter((_,j)=>i>>j&1)))),f=alle.filter(x=>x!==r),off=kreisPos(N).filter(p=>p.n[0]==='S'&&!z.has(p.n)).map(p=>p.n);if(f.length<3)f.push('erst L1, dann L2');if(f.length<3)f.push('das wechselt');
      q(a,`${tx} ${zu.join(' und ')} ${zu.length>1?'sind':'ist'} geschlossen${off.length?', '+off.join(' und ')+(off.length>1?' sind':' ist')+' offen':''}. Welche Lampen leuchten?`,La.length===1&&r!=='keine'?'L1 leuchtet':r,La.length===1?['L1 bleibt dunkel','L1 blinkt','L1 leuchtet nur kurz']:f.sort((x,y)=>(x==='keine'?1:0)-(y==='keine'?1:0)).slice(0,3),`Eine Lampe leuchtet, wenn der Strom von einem Pol der Quelle durch sie zum anderen Pol fließen kann. Alle Schalter auf diesem Weg müssen geschlossen sein.`,{id:'ph7k'+id,svg:kreisSvg(N,z),v:{a:'kreis',N,zu,ziel:[...an]}})}}
  sam('leiter',1,'Sammle alle Stoffe, die den Strom gut leiten.',['Kupfer','Eisen','Aluminium','Silber','Gold'],[['Glas','Isolator'],['Gummi','Isolator'],['trockenes Holz','Isolator']],'Metalle leiten gut, weil sie frei bewegliche Elektronen haben.');
  sam('kreis',1,'Was gehört in einen einfachen Stromkreis?',['Spannungsquelle','Kabel','Lampe','Schalter'],[['Thermometer','Es misst nur die Temperatur'],['Gummiband','Gummi leitet nicht'],['Lupe','Sie gehört zur Optik']],'Quelle, Leitungen, Gerät und Schalter bilden einen Stromkreis.');

  u=1;/* Stromstärke */
  q(1,'In welcher Einheit gibt man die Stromstärke an?','Ampere',['Volt','Watt','Newton'],'Stromstärke I in Ampere (A).');
  q(1,'Welches Formelzeichen hat die Stromstärke?','I',['U','A','P'],'I ist das Formelzeichen, A (Ampere) die Einheit.');
  q(1,'Was gibt die Stromstärke an?','wie viel Ladung fließt',['wie warm der Draht ist','wie lang der Draht ist','wie groß die Quelle ist'],'Je mehr Elektronen in jeder Sekunde durch den Draht fließen, desto größer die Stromstärke. Das ist wie beim Verkehr: Man zählt die Autos in einer bestimmten Zeit.');
  q(1,'Wie ist die Stromstärke in einem unverzweigten Stromkreis?','überall gleich groß',['nach der Lampe kleiner','nach der Lampe null','am Pluspol am größten'],'Unverzweigter Stromkreis: I = I₁ = I₂. Lampen verbrauchen keinen Strom.');
  q(1,'Welche Gleichung gilt im verzweigten Stromkreis?','I = I₁ + I₂',['I = I₁ = I₂','I = I₁ − I₂','I = I₁ · I₂'],'Der gesamte Strom teilt sich auf die Zweige auf.');
  q(2,'Vor der Lampe fließen 0,4 A. Wie groß ist die Stromstärke hinter der Lampe?','0,4 A',['0,2 A','0 A','0,8 A'],'Im unverzweigten Stromkreis ist die Stromstärke überall gleich.');
  q(1,'Wie viel Milliampere sind 1 Ampere?','1000 mA',['10 mA','100 mA','1 mA'],'Milli bedeutet Tausendstel: 1 A = 1000 mA.');
  q(2,'Wie viel Ampere sind 500 mA?','0,5 A',['5 A','50 A','0,05 A'],'500 : 1000 = 0,5.');
  q(2,'Wie viel Milliampere sind 0,2 A?','200 mA',['20 mA','2 mA','2000 mA'],'0,2 · 1000 = 200.');
  for(const [g,a] of [[8,3],[6,2],[9,5],[10,4]]){const b=g-a;q(2,`Insgesamt fließen ${phZ(g/10)} A. Durch Lampe 1 fließen ${phZ(a/10)} A. Welche Stromstärke hat Lampe 2?`,phZ(b/10)+' A',fz(b/10,'A',(g+a)/10,g/10,a/10),`I₂ = I − I₁ = ${phZ(g/10)} A − ${phZ(a/10)} A = ${phZ(b/10)} A.`,{svg:kreisSvg({m:[],b:[['L1'],['L2']]},new Set(),new Set(),{Q:phZ(g/10)+' A',L1:phZ(a/10)+' A',L2:'?'})})}
  for(const [a,b] of [[2,5],[3,3]])q(1,`Durch Lampe 1 fließen ${phZ(a/10)} A, durch Lampe 2 fließen ${phZ(b/10)} A. Sie sind parallel geschaltet. Wie groß ist die gesamte Stromstärke?`,phZ((a+b)/10)+' A',fz((a+b)/10,'A',b/10,.1,1),`I = I₁ + I₂ = ${phZ(a/10)} A + ${phZ(b/10)} A = ${phZ((a+b)/10)} A.`,{svg:kreisSvg({m:[],b:[['L1'],['L2']]},new Set(),new Set(),{Q:'?',L1:phZ(a/10)+' A',L2:phZ(b/10)+' A'})});
  q(1,'Wie sind die Geräte in einer Wohnung geschaltet?','parallel',['in Reihe','gar nicht','im Kreis hintereinander'],'So liegt an jedem Gerät die volle Spannung und jedes lässt sich einzeln ausschalten.');
  q(2,'An einer Steckdosenleiste laufen zu viele Geräte. Was macht die Sicherung?','Sie schaltet ab',['Sie macht das Licht heller','Sie lädt sich auf','Sie tut nichts'],'Mit jedem Gerät steigt die gesamte Stromstärke. Wird sie zu groß, unterbricht die Sicherung den Stromkreis.');
  sam('strom',1,'Sammle alles, was zur Stromstärke gehört.',['Formelzeichen I','Einheit Ampere','Strommesser','in Reihe messen'],[['Einheit Volt','Das ist die Einheit der Spannung'],['Formelzeichen U','Das ist die Spannung'],['Einheit Joule','Das ist die Einheit der Energie']],'Stromstärke: I in Ampere, gemessen mit dem Strommesser in Reihe.');
  ord('strom',2,'Ordne die Stromstärken. Die kleinste kommt zuerst.',['20 mA','200 mA','0,5 A','2 A'],'In Milliampere: 20, 200, 500 und 2000.');

  u=2;/* Spannung */
  q(1,'In welcher Einheit gibt man die Spannung an?','Volt',['Ampere','Watt','Joule'],'Spannung U in Volt (V).');
  q(1,'Welches Formelzeichen hat die Spannung?','U',['I','V','S'],'U ist das Formelzeichen, V (Volt) die Einheit.');
  q(1,'Was ist die Spannung im Stromkreis?','der Antrieb des Stroms',['die Menge der Kabel','die Helligkeit der Lampe','die Länge des Drahts'],'Ohne Spannung fließt kein Strom.');
  q(1,'Welche Spannung hat eine Steckdose bei uns?','230 V',['12 V','23 V','1,5 V'],'230 V sind lebensgefährlich. Experimentiere nie an der Steckdose!');
  q(1,'Welche Spannung hat eine einfache AA-Batterie?','1,5 V',['15 V','230 V','0,1 V'],'Eine AA-Batterie (Mignon) liefert 1,5 V.');
  q(1,'Was ist eine Spannungsquelle?','eine Batterie',['eine Lampe','ein Schalter','ein Kupferdraht'],'Batterien, Akkus, Solarzellen und Generatoren liefern Spannung.');
  q(1,'Welche Gleichung gilt für die Spannung in der Reihenschaltung?','U = U₁ + U₂',['U = U₁ = U₂','U = U₁ − U₂','U = U₁ · U₂'],'In der Reihenschaltung teilt sich die Spannung auf.');
  q(1,'Welche Gleichung gilt für die Spannung in der Parallelschaltung?','U = U₁ = U₂',['U = U₁ + U₂','U = U₁ − U₂','U = U₁ · U₂'],'In der Parallelschaltung liegt an jedem Zweig dieselbe Spannung.');
  for(const [g,a] of [[9,4],[12,7],[6,2]])q(2,`Zwei Lampen sind in Reihe an ${g} V angeschlossen. An Lampe 1 liegen ${a} V. Welche Spannung liegt an Lampe 2?`,g-a+' V',fz(g-a,'V',g,g+a,a),`U₂ = U − U₁ = ${g} V − ${a} V = ${g-a} V.`,{svg:kreisSvg({m:[],b:[['L1','L2']]},new Set(),new Set(),{Q:g+' V',L1:a+' V',L2:'?'})});
  for(const g of [6,12])q(g===6?1:2,`Zwei Lampen sind parallel an ${g} V angeschlossen. Welche Spannung liegt an jeder Lampe?`,g+' V',[g/2+' V',g*2+' V','0 V'],`Parallelschaltung: U = U₁ = U₂ = ${g} V.`,{svg:kreisSvg({m:[],b:[['L1'],['L2']]},new Set(),new Set(),{Q:g+' V',L1:'?',L2:'?'})});
  q(2,'Du legst drei Batterien mit je 1,5 V hintereinander ein. Welche Spannung erhältst du?','4,5 V',['1,5 V','3 V','0,5 V'],'In Reihe addieren sich die Spannungen: 1,5 V + 1,5 V + 1,5 V = 4,5 V.');
  sam('quelle',1,'Sammle alle Spannungsquellen.',['Batterie','Akku','Solarzelle','Generator','Fahrraddynamo'],[['Lampe','Sie braucht Spannung'],['Schalter','Er öffnet und schließt nur den Kreis'],['Kabel','Es leitet nur']],'Spannungsquellen treiben den Strom an.');
  ord('spannung',1,'Ordne die Spannungen. Die kleinste kommt zuerst.',['AA-Batterie','Autobatterie','Steckdose','Hochspannungsleitung'],'1,5 V, 12 V, 230 V und mehr als 100 000 V.');

  u=3;/* Messen */
  q(1,'Wie wird ein Strommesser angeschlossen?','in Reihe',['parallel','gar nicht','an der Steckdose'],'Der Strom muss durch das Messgerät fließen, deshalb in Reihe.');
  q(1,'Wie wird ein Spannungsmesser angeschlossen?','parallel zum Gerät',['in Reihe zum Gerät','nur am Schalter','nur am Kabel'],'Der Spannungsmesser vergleicht zwei Punkte im Stromkreis, deshalb parallel.');
  q(1,'Du weißt nicht, wie groß die Stromstärke ist. Welchen Messbereich stellst du zuerst ein?','den größten',['den kleinsten','den mittleren','gar keinen'],'Erst der größte Messbereich, dann kleiner stellen. So geht das Gerät nicht kaputt.');
  q(1,'Du willst eine Schaltung umbauen. Was machst du zuerst?','Quelle ausschalten',['Quelle hochdrehen','Kabel durchschneiden','Messgerät entfernen'],'Immer erst die Spannungsquelle ausschalten, dann umbauen.');
  q(1,'Du misst dreimal und bekommst leicht verschiedene Werte. Woran liegt das?','Messunsicherheit',['falsche Einheit','leere Batterie','offener Schalter'],'Kein Messgerät und kein Ablesen ist vollkommen genau. Kleine Abweichungen sind normal.');
  q(2,'Du misst 0,19 A, 0,20 A und 0,21 A. Wie groß ist der Mittelwert?','0,20 A',['0,19 A','0,21 A','0,60 A'],'(0,19 + 0,20 + 0,21) : 3 = 0,60 : 3 = 0,20.');
  for(const [v,max,e] of [[6,10,'V'],[3,10,'V'],[.4,1,'A'],[1,5,'A'],[12,20,'V']])q(max===10?1:2,`Die Skala geht bis ${max} ${e} und hat 10 Teile. Der Zeiger steht auf dem ${Math.round(v/max*10)}. Teilstrich. Was zeigt das Messgerät an?`,phZ(v)+' '+e,fz(v,e,v+max/10,v-max/10,v+max/5),`Erst schauen, was ein Teilstrich bedeutet: ${phZ(max/10)} ${e}. Der Zeiger steht bei ${phZ(v)} ${e}.`,{svg:messSvg(v,max,e)});
  ord('messen',2,'Du misst die Stromstärke durch eine Lampe. Ordne die Schritte.',['Strommesser in Reihe bauen','größten Messbereich wählen','Spannungsquelle einschalten','Wert ablesen','Quelle ausschalten'],'Aufbauen, Messbereich einstellen, einschalten, ablesen, ausschalten.');
  sam('messen',1,'Sammle alles, was beim Messen der Spannung richtig ist.',['Spannungsmesser nehmen','parallel anschließen','Einheit Volt notieren','großer Messbereich zuerst'],[['Einheit Ampere notieren','Das ist die Einheit der Stromstärke'],['in Reihe anschließen','So misst man die Stromstärke'],['an der Steckdose üben','Das ist lebensgefährlich']],'Spannung: parallel messen, Einheit Volt.');

  /* ===== Lernbereich 3: Energiewandler ===== */
  lb=2;u=0;/* Energieformen */
  q(1,'In welcher Einheit gibt man Energie an?','Joule',['Newton','Watt','Volt'],'Energie E in Joule (J). 1000 J = 1 kJ.');
  q(1,'Welche Energie hat ein fahrendes Auto?','kinetische Energie',['Strahlungsenergie','potentielle Energie','keine Energie'],'Kinetische Energie ist Bewegungsenergie.');
  q(1,'Welche Energie hat ein Stein, den du hochgehoben hast?','potentielle Energie',['Strahlungsenergie','elektrische Energie','keine Energie'],'Potentielle Energie ist Lageenergie: Je höher, desto mehr.');
  q(1,'Welche Energie steckt in Benzin und in Nahrung?','chemische Energie',['kinetische Energie','Strahlungsenergie','potentielle Energie'],'Beim Verbrennen und in unserem Körper wird chemische Energie umgewandelt.');
  q(1,'Welche Energie gehört zu heißem Tee?','thermische Energie',['kinetische Energie','elektrische Energie','potentielle Energie'],'Thermische Energie hängt mit der Temperatur zusammen.');
  q(1,'Welche Energie kommt von der Sonne zur Erde?','Strahlungsenergie',['chemische Energie','elektrische Energie','potentielle Energie'],'Licht und Wärmestrahlung übertragen Strahlungsenergie.');
  {const U=[['ein Toaster','elektrisch → thermisch'],['ein Elektromotor','elektrisch → kinetisch'],['eine Solarzelle','Strahlung → elektrisch'],['ein Windrad','kinetisch → elektrisch'],['eine LED-Lampe','elektrisch → Strahlung'],['dein Körper beim Laufen','chemisch → kinetisch']];
    U.forEach(([n,r],i)=>q(i<2?1:2,`Welche gewünschte Energieumwandlung macht ${n}?`,r,[1,2,3].map(j=>U[(i+j)%U.length][1]),`${n[0].toUpperCase()+n.slice(1)}: ${r}.`))}
  sam('formen',1,'Sammle alle Energieformen.',['kinetische Energie','potentielle Energie','thermische Energie','chemische Energie','elektrische Energie','Strahlungsenergie'],[['Newton','Das ist die Einheit der Kraft'],['Stromstärke','Das ist eine andere Größe'],['Masse','Das ist eine andere Größe']],'Energie tritt in verschiedenen Formen auf und kann umgewandelt werden.');
  sam('ausel',2,'Sammle alle Geräte, die elektrische Energie umwandeln.',['Toaster','Elektromotor','LED-Lampe','Wasserkocher','Föhn'],[['Kerze','Sie wandelt chemische Energie um'],['Dampflok','Sie nutzt chemische Energie'],['Segelboot','Es nutzt kinetische Energie des Windes']],'Diese Geräte bekommen elektrische Energie und machen daraus Bewegung, Licht oder Wärme.');
  ord('wasser',2,'Ein Wasserkraftwerk liefert Strom. Ordne die Energieformen.',['potentielle Energie im See','kinetische Energie im Rohr','Drehung der Turbine','elektrische Energie'],'Das Wasser fällt, wird schnell, dreht die Turbine und der Generator liefert elektrische Energie.');

  u=1;/* Potentielle Energie */
  q(1,'Wie berechnet man die potentielle Energie?','Gewichtskraft · Höhe',['Gewichtskraft : Höhe','Höhe : Gewichtskraft','Gewichtskraft + Höhe'],'Epot = FG · h. Newton mal Meter ergibt Joule.');
  q(1,'Du hebst einen Körper doppelt so hoch. Was passiert mit seiner potentiellen Energie?','Sie verdoppelt sich',['Sie halbiert sich','Sie bleibt gleich','Sie wird null'],'Epot = FG · h: doppelte Höhe, doppelte Energie.');
  q(1,'1 N · 1 m ist dasselbe wie …','1 J',['1 W','1 V','1 kg'],'Newton mal Meter ergibt Joule.');
  for(const [F,h] of [[20,3],[10,4],[50,2],[30,5]])q(1,`Ein Körper mit der Gewichtskraft ${F} N wird ${h} m hochgehoben. Wie groß ist seine potentielle Energie?`,F*h+' J',fz(F*h,'J',F+h,F,F*h+10),`Epot = FG · h = ${F} N · ${h} m = ${F*h} J.`);
  for(const [m,h] of [[5,2],[2,3]])q(2,`Ein Eimer hat die Masse ${m} kg. Du hebst ihn ${h} m hoch. Wie groß ist seine potentielle Energie? (g ≈ 10 N/kg)`,m*h*10+' J',fz(m*h*10,'J',m*h,m*10,m*10+h),`FG = ${m} kg · 10 N/kg = ${m*10} N. Epot = ${m*10} N · ${h} m = ${m*h*10} J.`);
  for(const [F,h] of [[10,3],[10,5],[20,3],[5,4],[50,2],[20,5],[30,6],[40,4],[20,4]])q(F===10?1:2,`Ein Block hat die Gewichtskraft ${F} N. Er soll ${F*h} J potentielle Energie bekommen. Wie hoch muss er?`,h+' m',fz(h,'m',h+1,h-1||h+3,h+2),`${F*h} J : ${F} N = ${h} m. Probe: ${F} N · ${h} m = ${F*h} J.`,{v:{a:'hub',W:[1,2,3,4,5,6],e:'m',r:h,F,E:F*h}});
  ord('pot',2,'Ordne nach der potentiellen Energie. Die kleinste kommt zuerst.',['10 N in 2 m Höhe','10 N in 5 m Höhe','30 N in 2 m Höhe','50 N in 3 m Höhe'],'20 J, 50 J, 60 J und 150 J.');

  u=2;/* Energieerhaltung */
  q(1,'Was besagt das Gesetz von der Erhaltung der Energie?','Energie bleibt erhalten',['Energie verschwindet','Energie wird immer mehr','Energie entsteht neu'],'Energie kann nicht verloren gehen und nicht entstehen. Sie wird nur umgewandelt oder übertragen.');
  q(1,'Wo ist ein Pendel am schnellsten?','am tiefsten Punkt',['am höchsten Punkt','überall gleich','am Umkehrpunkt'],'Unten ist die potentielle Energie am kleinsten und die kinetische am größten.');
  q(1,'Welche Energie hat ein Pendel am höchsten Punkt?','potentielle Energie',['kinetische Energie','elektrische Energie','keine Energie'],'Am Umkehrpunkt steht es kurz still. Alle Energie ist potentielle Energie.');
  q(1,'Gibt es eine Maschine, die ohne Energiezufuhr ewig arbeitet?','nein',['ja, jedes Windrad','ja, jede Uhr','ja, jedes Pendel'],'Ein Perpetuum mobile widerspricht der Energieerhaltung.');
  q(1,'Eine Achterbahn fährt vom Berg ins Tal. Welche Umwandlung passiert?','potentiell → kinetisch',['kinetisch → potentiell','chemisch → elektrisch','Strahlung → chemisch'],'Bergab wird Lageenergie zu Bewegungsenergie.');
  q(2,'Ein Ball springt nach dem Aufprall nicht mehr so hoch. Wo ist die fehlende Energie?','in thermischer Energie',['sie ist verschwunden','in chemischer Energie','in der Gewichtskraft'],'Ball und Boden erwärmen sich ein wenig. Insgesamt bleibt die Energie erhalten.');
  q(2,'Ein Stein hat oben 40 J potentielle Energie. Er fällt ohne Luftwiderstand. Welche kinetische Energie hat er kurz vor dem Boden?','40 J',['0 J','20 J','80 J'],'Die potentielle Energie wird vollständig in kinetische umgewandelt.');
  q(2,'Ein Stein hat oben 40 J potentielle Energie. Er fällt ohne Luftwiderstand. Welche kinetische Energie hat er auf halber Höhe?','20 J',['0 J','40 J','10 J'],'Auf halber Höhe sind noch 20 J potentielle Energie übrig. Die anderen 20 J sind kinetische Energie.');
  for(const [F,H,W] of [[10,2,0],[10,3,0],[5,4,0],[10,5,0],[10,2,10],[10,3,20],[10,4,20],[20,3,20],[20,2,40],[10,1,30]]){const h=H+W/F;q(W?2:1,`Eine Kugel (${F} N) rollt durch eine Mulde und soll drüben genau ${H} m hoch kommen. ${W?`Durch Reibung werden ${W} J in thermische Energie umgewandelt.`:'Reibung gibt es nicht.'} Aus welcher Höhe startet sie?`,h+' m',fz(h,'m',W?H:h+1,h-1||h+3,h+2),W?`Drüben braucht sie ${F} N · ${H} m = ${F*H} J. Dazu ${W} J für die Reibung: ${F*H+W} J. ${F*H+W} J : ${F} N = ${h} m.`:`Ohne Reibung bleibt die mechanische Energie gleich. Die Kugel kommt genauso hoch, wie sie gestartet ist: ${H} m.`,{v:{a:'bahn',W:[1,2,3,4,5,6],e:'m',r:h,F,H,Q:W}})}
  ord('pendel',1,'Ein Pendel schwingt von links nach rechts. Ordne, was nacheinander passiert.',['links oben: es steht kurz still','es wird schneller','ganz unten: am schnellsten','es wird langsamer','rechts oben: es steht kurz still'],'Potentielle Energie wird zu kinetischer und wieder zurück.');

  u=3;/* Wirkungsgrad */
  q(1,'Was gibt der Wirkungsgrad an?','Anteil nutzbarer Energie',['Dauer der Umwandlung','Größe des Geräts','Preis des Geräts'],'Wirkungsgrad = nutzbare Energie geteilt durch zugeführte Energie.');
  q(1,'Kann ein Wirkungsgrad größer als 100 % sein?','nein, nie',['ja, bei Motoren','ja, bei Lampen','ja, bei Solarzellen'],'Es kann nicht mehr Energie herauskommen, als hineingeht.');
  q(1,'Was entsteht bei den meisten Geräten als ungenutzte Energie?','thermische Energie',['chemische Energie','potentielle Energie','keine Energie'],'Motoren, Lampen und Ladegeräte werden warm.');
  q(1,'Wie verbesserst du den Wirkungsgrad einer Maschine?','Reibung verringern',['Reibung vergrößern','länger laufen lassen','schwerer bauen'],'Weniger Reibung bedeutet weniger ungenutzte thermische Energie.');
  for(const [z,n] of [[100,40],[200,100],[200,50],[50,40],[1000,300]])q(z===100?1:2,`Ein Gerät bekommt ${z} J. Davon sind ${n} J nutzbar. Wie groß ist der Wirkungsgrad?`,n/z*100+' %',fz(n/z*100,'%',100-n/z*100===n/z*100?25:100-n/z*100,n===n/z*100?n+20:n<100?n:90,n/z*100+5),`${n} J : ${z} J = ${phZ(n/z)} = ${n/z*100} %.`);
  for(const [z,p] of [[100,30],[200,40]])q(2,`Ein Motor hat einen Wirkungsgrad von ${p} %. Er bekommt ${z} J. Wie viel Energie ist nutzbar?`,z*p/100+' J',fz(z*p/100,'J',z-z*p/100,z===100?z:p,z*p/100+10),`${p} % von ${z} J sind ${z*p/100} J.`);
  q(2,'Ein Elektromotor hat 90 %, ein Benzinmotor 35 % Wirkungsgrad. Welcher nutzt die Energie besser?','der Elektromotor',['der Benzinmotor','beide gleich gut','keiner von beiden'],'Je größer der Wirkungsgrad, desto weniger Energie bleibt ungenutzt.');
  ord('wirk',2,'Ordne nach dem Wirkungsgrad. Der kleinste kommt zuerst.',['100 J rein, 10 J nutzbar','100 J rein, 35 J nutzbar','100 J rein, 50 J nutzbar','100 J rein, 90 J nutzbar'],'10 %, 35 %, 50 % und 90 %.');

  u=4;/* Leistung */
  q(1,'In welcher Einheit gibt man die Leistung an?','Watt',['Joule','Newton','Ampere'],'Leistung P in Watt (W). 1 W = 1 J je Sekunde.');
  q(1,'Welches Formelzeichen hat die Leistung?','P',['E','W','L'],'P ist das Formelzeichen, W (Watt) die Einheit.');
  q(1,'Wie berechnet man die Leistung?','P = E : t',['P = E · t','P = t : E','P = E + t'],'Leistung = umgewandelte Energie geteilt durch Zeit.');
  q(1,'Was gibt die Leistung an?','Energie je Zeit',['Kraft je Länge','Masse je Raum','Weg je Zeit'],'Leistung sagt, wie schnell Energie umgewandelt wird.');
  q(1,'Zwei Kräne heben dieselbe Last gleich hoch. Kran A ist schneller. Wer hat die größere Leistung?','Kran A',['Kran B','beide gleich','keiner'],'Gleiche Energie in kürzerer Zeit bedeutet größere Leistung.');
  q(1,'Wie viel Watt sind 1 Kilowatt?','1000 W',['10 W','100 W','1 W'],'Kilo bedeutet tausend.');
  for(const [E,t] of [[600,10],[200,5],[1000,20],[300,60]])q(E===600||E===200?1:2,`Ein Motor wandelt ${E} J in ${t} s um. Wie groß ist seine Leistung?`,E/t+' W',fz(E/t,'W',E*t,E-t,E/t+10),`P = E : t = ${E} J : ${t} s = ${E/t} W.`);
  for(const [F,h,t] of [[500,6,10],[400,5,10],[600,3,6]])q(2,`Deine Gewichtskraft ist ${F} N. Du läufst in ${t} s eine ${h} m hohe Treppe hinauf. Wie groß ist deine Leistung?`,F*h/t+' W',fz(F*h/t,'W',F*h,F/t,F),`E = ${F} N · ${h} m = ${F*h} J. P = ${F*h} J : ${t} s = ${F*h/t} W.`);
  q(2,'Eine Lampe hat 10 W. Wie viel Energie wandelt sie in 5 s um?','50 J',['2 J','15 J','10 J'],'10 W bedeutet 10 J je Sekunde. 10 · 5 = 50.');
  ord('leist',1,'Ordne nach der Leistung. Die kleinste kommt zuerst.',['LED-Lampe','Laptop','Wasserkocher','Lokomotive'],'Etwa 8 W, 50 W, 2000 W und mehrere Millionen Watt.');
  sam('leist',1,'Sammle alles, was zur Leistung gehört.',['Einheit Watt','Formelzeichen P','Energie je Zeit','P = E : t'],[['Einheit Newton','Das ist die Einheit der Kraft'],['Formelzeichen F','Das ist die Kraft'],['Einheit Joule','Das ist die Einheit der Energie']],'Leistung: P = E : t, gemessen in Watt.');

  /* ---------- Boss-Schild: zwei Teile finden, die zusammen das Ziel ergeben ----------
     [Lernbereich, Unterthema, Faktor, Einheit, Aufgabe, Merksatz] */
  const PAAR=[[0,0,5,'N',s=>`Zwei Kräfte ziehen in dieselbe Richtung. Zusammen sollen es ${s} sein.`,'Kräfte in gleicher Richtung addiert man.'],[1,1,.1,'A',s=>`Parallelschaltung: Insgesamt fließen ${s}. Welche zwei Teilströme passen?`,'Verzweigter Stromkreis: I = I₁ + I₂.'],[1,2,1.5,'V',s=>`Reihenschaltung an ${s}. Welche zwei Teilspannungen passen?`,'Reihenschaltung: U = U₁ + U₂.'],[2,3,10,'J',s=>`Ein Motor bekommt ${s}. Welche zwei Energien kommen heraus: Bewegung und Wärme?`,'Energieerhaltung: Es kommt genauso viel heraus, wie hineingeht.']];
  /* Messwert-Steine: fünf Werte einer Größe in gemischten Einheiten, [Wert, Schild] */
  const STEIN=[[0,1,'Massen',[[.05,'50 g'],[.2,'200 g'],[.5,'500 g'],[1,'1 kg'],[1.5,'1500 g'],[3,'3 kg'],[20,'20 kg']]],[0,0,'Kräfte',[[1,'1 N'],[8,'8 N'],[25,'25 N'],[200,'200 N'],[1000,'1 kN'],[1500,'1500 N'],[3000,'3 kN']]],[1,1,'Stromstärken',[[20,'20 mA'],[100,'0,1 A'],[250,'250 mA'],[500,'0,5 A'],[800,'800 mA'],[1000,'1 A'],[2000,'2 A']]],[1,2,'Spannungen',[[1.5,'1,5 V'],[4.5,'4,5 V'],[9,'9 V'],[12,'12 V'],[24,'24 V'],[230,'230 V'],[1000,'1 kV']]],[2,1,'Energien',[[5,'5 J'],[40,'40 J'],[300,'300 J'],[1000,'1 kJ'],[1500,'1500 J'],[2000,'2 kJ'],[5000,'5 kJ']]],[2,4,'Leistungen',[[8,'8 W'],[60,'60 W'],[500,'500 W'],[1000,'1 kW'],[1200,'1200 W'],[2000,'2 kW'],[7000,'7 kW']]]];
  paket({id:'physik7',k:'Klasse 7',f:'Physik',d:'Kräfte, Stromkreise und Energie',
    mech:{versuch:q=>!!q.v,
    /* Einführung, wenn ein Versuch zum ersten Mal kommt */
    wie:{hebel:{n:'Versuch Hebel',s:['Links hängt ein Gewicht am Hebel.','Vor dir liegen Platten mit Abständen für das rechte Gewicht.','Stell dich auf den Abstand, bei dem der Hebel waagerecht steht.'],m:'Kraft · Hebelarm muss links und rechts gleich sein.',b:'4 N · 10 cm = 2 N · 20 cm'},
      feder:{n:'Versuch Feder',s:['An der Feder zieht gleich eine Kraft.','Die grüne Marke zeigt, wie lang sie werden soll.','Stell dich auf die passende Kraft.'],m:'Doppelte Kraft heißt doppelte Verlängerung.',b:'Bei 1 N wird die Feder 2 cm länger, bei 3 N also 6 cm.'},
      hub:{n:'Versuch Block heben',s:['Der Block bekommt Energie, wenn er gehoben wird.','Die grüne Marke zeigt, wie viel Joule es werden sollen.','Stell dich auf die passende Höhe.'],m:'Potentielle Energie = Gewichtskraft · Höhe',b:'10 N · 2 m = 20 J'},
      bahn:{n:'Versuch Kugelbahn',s:['Die Kugel rollt links los und rechts wieder hoch.','Sie soll genau bis zur Fahne kommen.','Stell dich auf die passende Starthöhe.'],m:'Energie geht nicht verloren. Durch Reibung wird aber ein Teil zu Wärme. Diesen Teil braucht die Kugel am Start zusätzlich.',b:'Ziel 20 J und Reibung 10 J: Am Start sind 30 J nötig.'},
      kreis:{n:'Versuch Stromkreis',s:['Oben links steht, welche Lampen leuchten sollen.','Lauf über einen Schalter, um ihn zu öffnen oder zu schließen.','Stell dich dann auf „Einschalten“.'],m:'Strom fließt nur, wenn der Weg von einem Pol der Quelle durch die Lampe bis zum anderen Pol geschlossen ist.'}},
   folge:['versuch','plat','sam','versuch','','ord','versuch','plat'],schild:['paar','plat','sam','plat','paar','ord'],paar:PAAR,stein:STEIN},
    orte:['Kraftwiesen','Stromwald','Energienebel','Hebelgrotten','Spannungspass','Turbinenburg','Magnetfeste','Lampentiefen','Pendelwerk'],
    bosse:['Der Kraftprotz','Der Kurzschließer','Der Energiefresser','Der Hebelriese','Der Spannungswächter','Die Turbinenhydra','Die Magnetkönigin','Der Kabelriese','Der Pendelriese'],
    EVN:{sort:'Messwert-Steine'},LB:[
    {n:'Kräfte',subs:['Kraft und Kraftpfeile','Gewichtskraft','Feder und Hooke’sches Gesetz','Hebel','Reibung','Magnete','Elektrische Ladung'],Q:L[0],S:S[0],T:T[0]},
    {n:'Stromstärke und Spannung',subs:['Stromkreise und Leiter','Stromstärke','Spannung','Messen im Stromkreis'],Q:L[1],S:S[1],T:T[1]},
    {n:'Energiewandler',subs:['Energieformen','Potentielle Energie','Energieerhaltung','Wirkungsgrad','Leistung'],Q:L[2],S:S[2],T:T[2]}]})}
