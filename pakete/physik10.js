/* Fachpaket Physik, Klasse 10 (Gymnasium Sachsen, Lehrplan Stand 2025): Newtonsche Gesetze, Schwingungen und Wellen, Kosmos, Licht.
   Nur Standardaufgaben. Lernbereich 5 (Physikalisches Praktikum) und Wahlbereiche sind nicht dabei.
   v: Versuch im Gelände: kraft (F = m · a), brems (Bremsweg), pendel, welle, grav (Gravitation), brech (Brechung), total (Totalreflexion) */
/* Lichtstrahl von einem Stoff (oben) in einen anderen (unten): a Einfallswinkel, b Winkel unten, t Beschriftung unten */
const brechSvg=(a,b,o,u,t='?')=>{const p=(w,r)=>[Math.sin(w*Math.PI/180)*r,Math.cos(w*Math.PI/180)*r],A=p(a,70),B=p(b,64),m=p(a/2,46),n=p(b/2,50);return phSvg(300,150,`Lichtstrahl geht von ${o} in ${u}`,`<rect x="20" y="${o==='Luft'?78:6}" width="260" height="${o==='Luft'?68:72}" style="fill:#5fb4ff2e;stroke:none"/><path class="d" d="M20 78H280"/><path class="r" style="stroke:#ffffff88;stroke-dasharray:5 6" d="M150 8V146"/><path class="g2" d="M${(150-A[0]).toFixed(1)} ${(78-A[1]).toFixed(1)}L150 78L${(150+B[0]).toFixed(1)} ${(78+B[1]).toFixed(1)}"/><text x="${(150-m[0]).toFixed(0)}" y="${(78-m[1]+3).toFixed(0)}">${a}°</text><text x="${(150+n[0]+4).toFixed(0)}" y="${(78+n[1]+6).toFixed(0)}">${t}</text><text x="246" y="68">${o}</text><text x="246" y="96">${u}</text><text x="166" y="16">Lot</text>`)};
{const {q,sam,ord,err,at,fz,Z,lb}=pakBau('ph10',4);
  /* ===== 1 Newtonsche Gesetze ===== */
  at(0,0);
  q(1,'Was besagt das Trägheitsgesetz?','Ohne Kraft bleibt die Bewegung gleich',['Ohne Kraft bleibt jeder Körper sofort stehen','Jeder Körper wird von allein langsamer','Schwere Körper bewegen sich niemals'],'Ruhende Körper bleiben in Ruhe, bewegte fahren gleichförmig geradeaus weiter.');
  q(1,'Was besagt das Wechselwirkungsgesetz?','Kraft und Gegenkraft sind gleich groß',['Die größere Masse übt mehr Kraft aus','Kräfte heben sich immer auf','Nur bewegte Körper üben Kräfte aus'],'Beide Kräfte wirken in entgegengesetzte Richtungen und auf verschiedene Körper.');
  q(1,'Welche Gleichung ist das Newtonsche Grundgesetz?','F = m · a',['F = m : a','F = a : m','F = m + a'],'Kraft = Masse mal Beschleunigung.');
  q(1,'Der Bus bremst plötzlich. Warum fällst du nach vorn?','wegen der Trägheit',['wegen der Reibung','wegen des Luftdrucks','wegen des Magnetismus'],'Dein Körper bewegt sich noch mit der alten Geschwindigkeit weiter.');
  q(1,'Welcher Körper ist träger?','ein Lkw',['ein Fahrrad','ein Fußball','ein Pkw'],'Je größer die Masse, desto träger der Körper.');
  q(1,'Du stößt dich im Schwimmbad vom Beckenrand ab. Was treibt dich an?','die Gegenkraft der Wand',['die Gewichtskraft','der Auftrieb','die Reibung im Wasser'],'Du drückst gegen die Wand, die Wand drückt dich zurück.');
  q(1,'Wie funktioniert ein Raketenantrieb?','Gas wird nach hinten ausgestoßen',['Die Rakete stößt sich an der Luft ab','Die Rakete wird von oben gezogen','Magnete heben die Rakete'],'Kraft auf das Gas, Gegenkraft auf die Rakete. Das klappt auch im leeren Weltall.');
  q(1,'Wann ist ein Körper im Kräftegleichgewicht?','Alle Kräfte heben sich auf',['Es wirkt nur eine Kraft','Die Masse ist null','Er wird immer schneller'],'Dann bleibt er in Ruhe oder bewegt sich gleichförmig geradeaus.');
  q(2,'Ein Skater (60 kg) und ein Kind (30 kg) stoßen sich voneinander ab. Wer wird stärker beschleunigt?','das Kind',['der Skater','beide gleich','keiner'],'Die Kräfte sind gleich groß. Die kleinere Masse wird stärker beschleunigt.');
  q(2,'Ein Auto fährt mit konstant 100 km/h geradeaus. Wie groß ist die Gesamtkraft?','0 N',['1000 N','100 N','das hängt von der Masse ab'],'Antrieb und Reibung sind gleich groß. Ohne Gesamtkraft keine Beschleunigung.');
  q(2,'Eine Astronautin schwebt in der Raumstation. Warum?','Sie und die Station fallen gemeinsam',['Dort gibt es gar keine Gravitation','Sie hat dort keine Masse mehr','Die Luft in der Station trägt sie'],'Beide fallen ständig um die Erde herum. Das nennt man Schwerelosigkeit.');
  sam('traeg',1,'Hier zeigt sich die Trägheit. Sammle.',['Du fällst beim Bremsen nach vorn','Tischdecke schnell wegziehen','Curlingstein gleitet weiter','Tasche rutscht in der Kurve'],[['Magnet zieht Eisen an','Das ist Magnetismus'],['Eis schmilzt','Das ist eine Zustandsänderung'],['Lampe leuchtet','Hier fließt Strom']],'Körper behalten ihre Bewegung bei, solange keine Kraft wirkt.');
  sam('wechsel',2,'Hier nutzt man Kraft und Gegenkraft zur Fortbewegung. Sammle.',['Rakete','Rudern','Schwimmen','Abstoßen vom Startblock'],[['Kompass','Er dreht sich im Magnetfeld'],['Thermometer','Es misst die Temperatur'],['Buch im Regal','Es bewegt sich nicht']],'Man stößt etwas nach hinten und wird selbst nach vorn geschoben.');
  ord('gurt',2,'Ein Auto fährt gegen ein Hindernis. Wie schützt der Gurt? Ordne.',['Das Auto wird plötzlich langsamer','Der Körper bewegt sich träge weiter','Der Gurt übt eine Kraft aus','Der Körper wird mit abgebremst'],'Ohne Gurt würde der Körper bis zum Lenkrad weiterfliegen.');
  err('newton',1,'Welche Zeile ist falsch?',['Ohne Kraft: v bleibt gleich','Kraft und Gegenkraft: gleich groß','F = m : a','Große Masse: große Trägheit'],2,'F = m · a',['F = a : m','F = m − a'],'Kraft = Masse mal Beschleunigung.');

  at(0,1);
  for(const [m,a,W] of [[2,3,[1.5,5,6,8,9,12]],[4,2,[2,4,6,8,12,16]],[5,4,[1,9,16,20,25,40]],[1,5,[1,4,5,6,10,15]],[10,3,[3,13,20,30,33,60]],[6,2,[3,4,8,12,18,24]]])q(m===2||m===4?1:2,`Ein Wagen hat ${m} kg und soll mit ${a} m/s² beschleunigen. Welche Kraft ist nötig?`,m*a+' N',fz(m*a,'N',m+a,Math.round(m/a*10)/10,m*a*2),`F = m · a = ${m} kg · ${a} m/s² = ${m*a} N.`,{v:{a:'kraft',W,e:'N',r:m*a,m,z:a}});
  for(const [F,m] of [[20,4],[600,200],[3000,1000]])q(F===20?1:2,`Auf einen Körper mit ${m} kg wirkt eine Kraft von ${F} N. Wie groß ist die Beschleunigung?`,F/m+' m/s²',fz(F/m,'m/s²',F*m,F-m,F/m*10),`a = F : m = ${F} N : ${m} kg = ${F/m} m/s².`);
  q(2,'Eine Kraft von 50 N beschleunigt einen Körper mit 5 m/s². Welche Masse hat er?','10 kg',['250 kg','45 kg','55 kg'],'m = F : a = 50 : 5 = 10.');
  q(1,'Gleiche Kraft, doppelte Masse: Was passiert mit der Beschleunigung?','Sie halbiert sich',['Sie verdoppelt sich','Sie bleibt gleich','Sie wird null'],'a = F : m.');
  q(1,'Gleiche Masse, doppelte Kraft: Was passiert mit der Beschleunigung?','Sie verdoppelt sich',['Sie halbiert sich','Sie bleibt gleich','Sie vervierfacht sich'],'a ist proportional zu F.');
  q(1,'1 N ist die Kraft, die …','1 kg mit 1 m/s² beschleunigt',['1 kg mit 10 m/s² beschleunigt','1 g mit 1 m/s² beschleunigt','10 kg mit 1 m/s² beschleunigt'],'1 N = 1 kg · m/s².');
  q(2,'An einem Wagen ziehen 30 N nach vorn, die Reibung beträgt 10 N. Der Wagen hat 5 kg. Wie groß ist a?','4 m/s²',['6 m/s²','8 m/s²','2 m/s²'],'Gesamtkraft: 30 N − 10 N = 20 N. a = 20 : 5 = 4 m/s².',{svg:pfeilSvg([['10 N',150,104],['30 N',150,262]])});
  q(2,'Warum beschleunigt ein leerer Lkw besser als ein voller?','Er hat weniger Masse',['Sein Motor ist stärker','Er hat mehr Trägheit','Er hat mehr Reibung'],'Bei gleicher Kraft ist die Beschleunigung bei kleinerer Masse größer.');
  ord('grund',2,'Ein Auto (1000 kg) erreicht in 10 s 20 m/s. Ordne die Rechnung zur Kraft.',['a = 20 m/s : 10 s = 2 m/s²','F = m · a','F = 1000 kg · 2 m/s²','F = 2000 N'],'Erst die Beschleunigung, dann die Kraft.');
  sam('grund',2,'Welche Paare gehören zu einer Kraft von 12 N? Sammle.',['3 kg und 4 m/s²','6 kg und 2 m/s²','12 kg und 1 m/s²','2 kg und 6 m/s²'],[['12 kg und 12 m/s²','Das sind 144 N'],['6 kg und 6 m/s²','Das sind 36 N'],['3 kg und 9 m/s²','Das sind 27 N']],'F = m · a.');
  err('grund',2,'m = 8 kg, F = 40 N: Welche Zeile ist falsch?',['F = m · a','a = m : F','40 : 8 = 5','a = 5 m/s²'],1,'a = F : m',['a = F · m','a = F − m'],'Kraft geteilt durch Masse.');

  at(0,2);
  q(1,'Was ist der Bremsweg?','Weg vom Bremsbeginn bis zum Stehen',['Weg vom Erkennen bis zum Bremsen','Abstand zum nächsten Auto','Länge der Bremsspur in Sekunden'],'Er beginnt, wenn die Bremse wirkt.');
  q(1,'Was ist der Reaktionsweg?','Weg, bevor die Bremse wirkt',['Weg während des Bremsens','Weg nach dem Anhalten','Abstand zum Vordermann'],'In der Reaktionszeit fährt das Auto ungebremst weiter.');
  q(1,'Wie setzt sich der Anhalteweg zusammen?','Reaktionsweg + Bremsweg',['Reaktionsweg − Bremsweg','Reaktionsweg · Bremsweg','nur Bremsweg'],'Beide Wege addiert man.');
  q(1,'Doppelte Geschwindigkeit: Was passiert mit dem Bremsweg?','Er vervierfacht sich',['Er verdoppelt sich','Er bleibt gleich','Er halbiert sich'],'Der Bremsweg wächst mit dem Quadrat der Geschwindigkeit: 2² = 4.');
  q(1,'Was verlängert den Bremsweg?','nasse Straße',['neue Reifen','trockene Straße','kleinere Geschwindigkeit'],'Weniger Reibung bedeutet kleinere Bremskraft.');
  q(1,'Wozu dient die Knautschzone am Auto?','Sie verlängert die Bremszeit',['Sie macht das Auto schneller','Sie macht das Auto leichter','Sie verkürzt den Reaktionsweg'],'Beim Aufprall wird langsamer gebremst. Dadurch wirken kleinere Kräfte auf die Insassen.');
  for(const [v,W] of [[50,[5,10,20,25,50,100]],[30,[3,6,9,15,30,60]],[60,[6,12,24,36,48,72]],[100,[10,30,50,75,100,150]],[80,[8,16,40,64,80,128]]])q(v===50||v===30?1:2,`Faustregel: Bremsweg in m = (v : 10)², v in km/h. Ein Auto fährt ${v} km/h. Wie viele Meter vor der Linie muss es bremsen?`,(v/10)**2+' m',fz((v/10)**2,'m',v/10,v/5,v===100?200:v),`${v} : 10 = ${v/10} und ${v/10}² = ${(v/10)**2}.`,{v:{a:'brems',W,e:'m',r:(v/10)**2,v}});
  for(const v of [50,100])q(v===50?1:2,`Faustregel: Reaktionsweg in m = (v : 10) · 3, v in km/h. Wie lang ist er bei ${v} km/h?`,v/10*3+' m',fz(v/10*3,'m',(v/10)**2,v/10,v/10+3),`${v} : 10 = ${v/10}, mal 3 ergibt ${v/10*3}.`);
  q(2,'Reaktionsweg 15 m, Bremsweg 25 m. Wie lang ist der Anhalteweg?','40 m',['10 m','25 m','375 m'],'15 m + 25 m = 40 m.');
  q(2,'Ein Auto bremst in 4 s von 20 m/s bis zum Stehen. Wie groß ist die Bremsverzögerung?','5 m/s²',['80 m/s²','16 m/s²','24 m/s²'],'a = Δv : Δt = 20 : 4 = 5.');
  q(2,'Ein Auto (1000 kg) bremst mit 6 m/s². Wie groß ist die Bremskraft?','6000 N',['600 N','1006 N','167 N'],'F = m · a = 1000 · 6 = 6000.');
  sam('brems',1,'Was verlängert den Anhalteweg? Sammle.',['Glatteis','Handy am Steuer','abgefahrene Reifen','Müdigkeit','hohe Geschwindigkeit'],[['trockene Straße','Hier greifen die Reifen gut'],['neue Bremsen','Sie verkürzen den Bremsweg'],['Tempo 30','Weniger Tempo, kürzerer Weg']],'Ablenkung verlängert den Reaktionsweg, Glätte den Bremsweg.');
  sam('schutz',1,'Was schützt bei einem Unfall? Sammle.',['Sicherheitsgurt','Airbag','Knautschzone','Fahrradhelm','Kopfstütze'],[['Navi','Es zeigt nur den Weg'],['Hupe','Sie warnt, schützt aber nicht'],['Radio','Es lenkt eher ab']],'Sie verlängern die Bremszeit oder verteilen die Kraft auf eine größere Fläche.');
  ord('anhalt',1,'Ein Ball rollt auf die Straße. Ordne, was passiert.',['Fahrer sieht den Ball','Fuß geht auf die Bremse','Bremsen greifen','Auto wird langsamer','Auto steht'],'Bis die Bremsen greifen, fährt das Auto ungebremst weiter.');
  err('brems',2,'Anhalteweg bei 40 km/h: Welche Zeile ist falsch?',['Reaktionsweg = 4 · 3 = 12 m','Bremsweg = 4² = 16 m','Anhalteweg = 16 − 12','v : 10 = 4'],2,'Anhalteweg = 12 + 16',['Anhalteweg = 12 · 16','Anhalteweg = 16'],'Reaktionsweg und Bremsweg addiert man: 28 m.');

  /* ===== 2 Schwingungen und Wellen ===== */
  at(1,0);
  q(1,'Was ist die Amplitude?','größte Auslenkung',['Dauer einer Schwingung','Zahl der Schwingungen','Länge des Pendels'],'Der größte Abstand von der Ruhelage.');
  q(1,'Was ist die Periodendauer?','Zeit für eine volle Schwingung',['Zeit bis zum Stillstand','Schwingungen je Sekunde','größte Auslenkung'],'Das Formelzeichen ist T, die Einheit Sekunde.');
  q(1,'Was ist die Frequenz?','Schwingungen je Sekunde',['Sekunden je Schwingung','größte Auslenkung','Weg je Sekunde'],'Die Einheit ist Hertz (Hz).');
  q(1,'Wie hängen Frequenz und Periodendauer zusammen?','f = 1 : T',['f = T','f = 2 · T','f = T : 2'],'Kurze Periodendauer, große Frequenz.');
  q(1,'Was ist eine gedämpfte Schwingung?','Die Amplitude wird kleiner',['Die Amplitude wird größer','Die Amplitude bleibt gleich','Das Pendel dreht sich im Kreis'],'Durch Reibung wird Schwingungsenergie zu Wärme.');
  q(1,'Wo ist ein Pendel am schnellsten?','in der Ruhelage',['am linken Umkehrpunkt','am rechten Umkehrpunkt','überall gleich schnell'],'Ganz unten ist die Lageenergie vollständig in Bewegungsenergie umgewandelt.');
  q(1,'Welche Energie hat ein Pendel am Umkehrpunkt?','nur Lageenergie',['nur Bewegungsenergie','keine Energie','elektrische Energie'],'Dort steht es kurz still und ist am höchsten.');
  const S1=diaSvg('t in s','y in cm',4,4,1,2,[['',[...Array(81).keys()].map(i=>[i/20,3*Math.sin(i/20*Math.PI)])]],-4),S2=diaSvg('t in s','y in cm',4,4,1,2,[['',[...Array(121).keys()].map(i=>[i/30,2*Math.sin(i/30*Math.PI*2)])]],-4),S3=diaSvg('t in s','y in cm',4,4,1,2,[['',[...Array(121).keys()].map(i=>[i/30,4*Math.exp(-i/60)*Math.sin(i/30*Math.PI*2)])]],-4);
  q(1,'Lies die Amplitude ab.','3 cm',['6 cm','2 cm','4 cm'],'Die größte Auslenkung von der Mitte aus beträgt 3 cm.',{svg:S1});
  q(1,'Lies die Periodendauer ab.','2 s',['1 s','4 s','3 s'],'Nach 2 s ist eine volle Schwingung fertig: hoch, runter und zurück zur Mitte.',{svg:S1});
  q(2,'Wie groß ist die Frequenz dieser Schwingung?','1 Hz',['2 Hz','4 Hz','0,5 Hz'],'Eine Schwingung dauert 1 s, also f = 1 : 1 s = 1 Hz.',{svg:S2});
  q(2,'Welche Schwingung zeigt das Diagramm?','gedämpft',['ungedämpft','gar keine','verstärkt'],'Die Ausschläge werden immer kleiner.',{svg:S3});
  for(const [n,t] of [[20,10],[30,60],[50,10]])q(n===30?2:1,`Ein Körper schwingt in ${t} s genau ${n}-mal. Wie groß ist die Frequenz?`,Z(n/t)+' Hz',fz(n/t,'Hz',t/n===n/t?1:t/n,n*t,n+t),`f = Schwingungen : Zeit = ${n} : ${t} s = ${Z(n/t)} Hz.`);
  for(const f of [5,50,.5])q(2,`Eine Schwingung hat die Frequenz ${Z(f)} Hz. Wie groß ist die Periodendauer?`,Z(1/f)+' s',fz(1/f,'s',f,10/f,60/f),`T = 1 : f = 1 : ${Z(f)} = ${Z(1/f)} s.`);
  sam('schw',1,'Sammle alle Schwingungen.',['Schaukel','Gitarrensaite','Pendeluhr','Stimmgabel','Trampolinspringer'],[['Rolltreppe','Sie bewegt sich gleichförmig'],['fallender Stein','Er kommt nicht zurück'],['Zug','Er schwingt nicht hin und her']],'Eine Schwingung geht immer wieder hin und her.');
  ord('pend',2,'Ein Pendel startet links oben. Ordne die Energie.',['nur Lageenergie','Lageenergie wird zu Bewegungsenergie','unten: größte Bewegungsenergie','Bewegungsenergie wird zu Lageenergie'],'Die Energieformen wechseln sich ab.');
  err('schw',1,'10 Schwingungen in 5 s: Welche Zeile ist falsch?',['f = 10 : 5 s','f = 2 Hz','T = 1 : f','T = 2 s'],3,'T = 0,5 s',['T = 5 s','T = 10 s'],'T = 1 : 2 = 0,5 s.');

  at(1,1);
  q(1,'Wovon hängt die Periodendauer eines Fadenpendels ab?','von der Pendellänge',['von der Masse','von der Farbe','vom Material der Kugel'],'Dazu kommt der Ortsfaktor g. Die Masse spielt keine Rolle.');
  q(1,'Ein Fadenpendel wird länger. Was passiert mit der Periodendauer?','Sie wird größer',['Sie wird kleiner','Sie bleibt gleich','Sie wird null'],'Lange Pendel schwingen langsamer.');
  q(1,'Du hängst eine schwerere Kugel an ein Fadenpendel. Was passiert mit der Periodendauer?','Sie bleibt gleich',['Sie wird größer','Sie wird kleiner','Sie verdoppelt sich'],'Die Masse kommt in der Gleichung nicht vor.');
  q(1,'Welche Gleichung gilt für das Fadenpendel?','T = 2π · √(l : g)',['T = 2π · √(m : D)','T = 2π · l · g','T = l : g'],'l ist die Pendellänge, g der Ortsfaktor.');
  q(1,'Welche Gleichung gilt für den Federschwinger?','T = 2π · √(m : D)',['T = 2π · √(l : g)','T = m · D','T = 2π · m · D'],'m ist die Masse, D die Federkonstante.');
  q(1,'An eine Feder wird eine größere Masse gehängt. Was passiert mit der Periodendauer?','Sie wird größer',['Sie wird kleiner','Sie bleibt gleich','Sie wird null'],'Die Feder muss mehr Masse in Bewegung setzen.');
  q(1,'Eine härtere Feder schwingt mit derselben Masse …','schneller',['langsamer','gleich schnell','gar nicht'],'Größere Federkonstante, kleinere Periodendauer.');
  q(2,'Eine Pendeluhr geht nach. Was musst du tun?','Pendel kürzer machen',['Pendel länger machen','schwereres Pendel nehmen','Pendel stärker anstoßen'],'Ein kürzeres Pendel schwingt schneller.');
  for(const [T_,l,W] of [[2,1,[.25,.5,1,2,2.25,4]],[1,.25,[.25,.5,1,1.5,2,4]],[4,4,[1,2,2.25,3,4,8]],[3,2.25,[1,1.5,2.25,3,4,6]]])q(T_===2?1:2,`Ein Fadenpendel soll für eine Schwingung ${T_} s brauchen. Faustformel: T = 2 · √l, l in m, T in s. Wie lang muss es sein?`,Z(l)+' m',fz(l,'m',T_===2?2:T_,T_===2?4:T_/2,T_*T_===l?1:T_*T_),`${T_} = 2 · √l, also √l = ${Z(T_/2)} und l = ${Z(T_/2)}² = ${Z(l)} m.`,{v:{a:'pendel',W,e:'m',r:l,T:T_}});
  q(2,'Ein Pendel ist 1 m lang und schwingt mit T = 2 s. Wie groß ist T bei 4 m Länge?','4 s',['8 s','2 s','1 s'],'Vierfache Länge, doppelte Periodendauer, denn √4 = 2.');
  q(2,'10 Schwingungen dauern 15 s. Wie groß ist die Periodendauer?','1,5 s',['0,67 s','150 s','25 s'],'15 s : 10 = 1,5 s. Man misst mehrere Schwingungen, um genauer zu sein.');
  sam('pend',1,'Was gilt für das Fadenpendel? Sammle.',['länger: schwingt langsamer','Masse spielt keine Rolle','T misst man in Sekunden','kürzer: schwingt schneller'],[['schwerer: schwingt schneller','Die Masse hat keinen Einfluss'],['T misst man in Hertz','Das ist die Einheit der Frequenz'],['länger: schwingt schneller','Lange Pendel sind langsamer']],'T = 2π · √(l : g).');
  ord('pmess',2,'So bestimmst du die Periodendauer genau. Ordne.',['Pendel leicht auslenken und loslassen','Zeit für 10 Schwingungen stoppen','Zeit durch 10 teilen','Ergebnis mit Einheit notieren'],'Bei 10 Schwingungen fällt der Fehler beim Stoppen weniger ins Gewicht.');
  ord('plang',1,'Ordne die Fadenpendel nach der Periodendauer. Die kleinste kommt zuerst.',['10 cm lang','50 cm lang','1 m lang','4 m lang'],'Je länger, desto langsamer.');
  err('pend',1,'Fadenpendel: Welche Aussage ist falsch?',['Länger: größeres T','Schwerer: größeres T','Auf dem Mond: größeres T','T misst man in Sekunden'],1,'Schwerer: gleiches T',['Schwerer: kleineres T','Schwerer: T wird null'],'Die Masse hat beim Fadenpendel keinen Einfluss.');

  at(1,2);
  q(1,'Was ist die Eigenfrequenz?','Frequenz beim freien Schwingen',['Frequenz des Erregers','größte messbare Frequenz','Frequenz im Vakuum'],'Mit ihr schwingt ein Körper, wenn man ihn einmal anstößt und loslässt.');
  q(1,'Was ist eine erzwungene Schwingung?','Ein Erreger treibt sie an',['Sie läuft ganz von allein','Sie hört sofort auf','Sie hat keine Frequenz'],'Der Körper schwingt mit der Frequenz des Erregers.');
  q(1,'Wann tritt Resonanz auf?','Erregerfrequenz = Eigenfrequenz',['Erregerfrequenz = 0','Erregerfrequenz ist sehr klein','Erregerfrequenz ist sehr groß'],'Dann wird die Amplitude besonders groß.');
  q(1,'Was passiert bei Resonanz mit der Amplitude?','Sie wird sehr groß',['Sie wird null','Sie bleibt gleich','Sie wird sehr klein'],'Jeder Anstoß kommt genau im richtigen Moment.');
  q(1,'Wann schubst du eine Schaukel am besten an?','im Takt der Schaukel',['doppelt so oft','so schnell wie möglich','ganz unregelmäßig'],'Dann passt deine Frequenz zur Eigenfrequenz.');
  q(1,'Warum geht eine Gruppe nicht im Gleichschritt über eine Hängebrücke?','Gefahr durch Resonanz',['Gefahr durch Trägheit','Die Brücke wird zu warm','Man kommt zu langsam voran'],'Der Takt der Schritte könnte zur Eigenfrequenz der Brücke passen.');
  const RK=diaSvg('f in Hz','Amplitude in cm',6,10,1,2,[['',[...Array(121).keys()].map(i=>{const f=i/20;return [f,Math.min(9.4,9/Math.sqrt((9-f*f)**2/9+.95*f*f/9))]})]]);
  q(2,'Bei welcher Frequenz liegt laut Diagramm die Resonanz?','3 Hz',['1 Hz','5 Hz','6 Hz'],'Dort ist die Amplitude am größten.',{svg:RK});
  q(2,'Wie verhindert man gefährliche Resonanz an Hochhäusern?','Schwingungsdämpfer einbauen',['Fenster öffnen','mehr Stockwerke bauen','helle Farbe verwenden'],'Ein schweres Pendel im Gebäude nimmt die Schwingungsenergie auf.');
  sam('res',2,'Hier spielt Resonanz eine Rolle. Sammle.',['Schaukel im Takt anschubsen','Klangkörper der Gitarre','Hängebrücke bei Wind','Gläser klirren bei lauter Musik'],[['Stein fällt','Hier schwingt nichts'],['Eis schmilzt','Hier schwingt nichts'],['Auto parkt','Hier schwingt nichts']],'Resonanz: Der Erreger trifft die Eigenfrequenz.');
  ord('res',2,'Ordne, wie Resonanz entsteht.',['Ein Körper hat eine Eigenfrequenz','Ein Erreger trifft genau diese Frequenz','Bei jedem Anstoß kommt Energie dazu','Die Amplitude wird immer größer'],'Ohne Dämpfung kann der Körper beschädigt werden.');
  err('res',1,'Welche Aussage ist falsch?',['Resonanz: große Amplitude','Resonanz tritt bei jeder Frequenz auf','Dämpfung verkleinert die Amplitude','Ein Erreger führt Energie zu'],1,'Resonanz tritt bei der Eigenfrequenz auf',['Resonanz tritt bei 0 Hz auf','Resonanz tritt nie auf'],'Nur wenn der Takt passt, wird die Amplitude groß.');

  at(1,3);
  q(1,'Was überträgt eine Welle?','Energie, aber keinen Stoff',['Stoff, aber keine Energie','Energie und viel Stoff','weder Energie noch Stoff'],'Eine Boje bewegt sich nur auf und ab. Die Welle läuft unter ihr weiter.');
  q(1,'Was ist die Wellenlänge?','Abstand zweier Wellenberge',['Höhe eines Wellenbergs','Zeit für eine Schwingung','Zahl der Wellen je Sekunde'],'Das Formelzeichen ist λ (Lambda).');
  q(1,'Welche Gleichung gilt für Wellen?','v = λ · f',['v = λ : f','v = f : λ','v = λ + f'],'Ausbreitungsgeschwindigkeit = Wellenlänge mal Frequenz.');
  q(1,'Was passiert, wenn Wellenberg auf Wellenberg trifft?','Sie verstärken sich',['Sie löschen sich aus','Sie bleiben stehen','Sie kehren um'],'Das heißt konstruktive Interferenz.');
  q(1,'Was passiert, wenn ein Wellenberg auf ein gleich großes Wellental trifft?','Sie löschen sich aus',['Sie verstärken sich','Sie werden schneller','Sie ändern die Farbe'],'Das heißt destruktive Interferenz.');
  q(1,'Was ist Beugung?','Wellen laufen um Hindernisse',['Wellen werden zurückgeworfen','Wellen bleiben stehen','Wellen werden schneller'],'Deshalb hörst du jemanden auch um die Ecke.');
  q(1,'Was ist Reflexion einer Welle?','Sie wird zurückgeworfen',['Sie läuft um die Ecke','Sie wird verschluckt','Sie wird schneller'],'Beim Schall hören wir das als Echo.');
  q(1,'Was ist nötig, damit eine mechanische Welle entsteht?','gekoppelte Schwinger',['ein Vakuum','ein Magnetfeld','elektrischer Strom'],'Ein Teilchen muss das nächste mitnehmen können.');
  for(const [v,f,W] of [[6,3,[1,2,3,6,9,18]],[8,2,[2,4,6,8,10,16]],[12,2,[2,6,10,12,14,24]],[3,1,[1,2,3,4,6,9]],[340,170,[.5,1,2,5,17,170]],[1500,500,[.3,1,3,10,20,50]]])q(f===3||f===2&&v===8?1:2,`Eine Welle breitet sich mit ${v} m/s aus und hat die Frequenz ${f} Hz. Wie groß ist ihre Wellenlänge?`,v/f+' m',fz(v/f,'m',v*f,v-f,v+f),`λ = v : f = ${v} : ${f} = ${v/f} m.`,{v:{a:'welle',W,e:'m',r:v/f,v,f}});
  for(const [l,f] of [[2,5],[.5,8]])q(2,`Wellenlänge ${Z(l)} m, Frequenz ${f} Hz. Wie schnell breitet sich die Welle aus?`,l*f+' m/s',fz(l*f,'m/s',l+f,f/l,l*f*10),`v = λ · f = ${Z(l)} · ${f} = ${l*f} m/s.`);
  const YS=diaSvg('s in m','y in cm',8,2,2,1,[['',[...Array(121).keys()].map(i=>[i/15,1.5*Math.sin(i/15*Math.PI/2)])]],-2);
  q(2,'Lies die Wellenlänge ab.','4 m',['2 m','8 m','1 m'],'Von einem Wellenberg bis zum nächsten sind es 4 m.',{svg:YS});
  sam('welle',1,'Sammle alle Größen, die eine Welle beschreiben.',['Wellenlänge','Frequenz','Amplitude','Ausbreitungsgeschwindigkeit'],[['Masse','Eine Welle hat keine Masse'],['Dichte','Sie beschreibt einen Stoff'],['Widerstand','Er gehört zum Stromkreis']],'v = λ · f, dazu die Amplitude.');
  ord('welle',2,'λ = 4 m, f = 3 Hz: Ordne die Rechnung.',['λ = 4 m und f = 3 Hz','v = λ · f','v = 4 m · 3 Hz','v = 12 m/s'],'Gegeben, Gleichung, Einsetzen, Ergebnis.');
  err('welle',2,'v = 20 m/s, f = 5 Hz: Welche Zeile ist falsch?',['v = λ · f','λ = f : v','λ = 20 : 5','λ = 4 m'],1,'λ = v : f',['λ = v · f','λ = v + f'],'Geschwindigkeit geteilt durch Frequenz.');

  at(1,4);
  q(1,'Wovon hängt die Tonhöhe ab?','von der Frequenz',['von der Amplitude','von der Entfernung','von der Temperatur'],'Große Frequenz: hoher Ton. Kleine Frequenz: tiefer Ton.');
  q(1,'Wovon hängt die Lautstärke ab?','von der Amplitude',['von der Wellenlänge','von der Tonhöhe','von der Farbe'],'Je größer die Amplitude, desto lauter der Ton.');
  q(1,'Welche Frequenzen kann der Mensch ungefähr hören?','16 Hz bis 20 000 Hz',['1 Hz bis 100 Hz','20 000 Hz bis 100 000 Hz','alle Frequenzen'],'Mit dem Alter hört man die hohen Töne schlechter.');
  q(1,'Was ist Ultraschall?','Schall über 20 000 Hz',['Schall unter 16 Hz','besonders lauter Schall','Schall im Weltall'],'Fledermäuse und Ärzte nutzen ihn.');
  q(1,'Was ist Infraschall?','Schall unter 16 Hz',['Schall über 20 000 Hz','besonders leiser Schall','Schall von Fledermäusen'],'Elefanten verständigen sich damit über weite Strecken.');
  q(1,'Wie schnell ist Schall in Luft ungefähr?','340 m/s',['34 m/s','3400 m/s','300 000 km/s'],'Das sind rund 1200 km/h.');
  q(1,'Worin breitet sich Schall nicht aus?','im Vakuum',['im Wasser','in Stahl','in Luft'],'Schall braucht Teilchen. Im Weltall ist es still.');
  q(1,'In welchem Stoff ist Schall am schnellsten?','Stahl',['Luft','Wasser','überall gleich'],'Luft etwa 340 m/s, Wasser etwa 1500 m/s, Stahl über 5000 m/s.');
  for(const [t,v,n] of [[2,340,'Du rufst gegen eine Felswand und hörst das Echo nach'],[4,340,'Ein Knall kommt als Echo von einem Berg zurück nach']])q(2,`${n} ${t} s. Schall: ${v} m/s. Wie weit ist es bis dorthin?`,v*t/2+' m',fz(v*t/2,'m',v*t,v*t/4,v/t),`Der Schall läuft hin und zurück: ${v} · ${t} : 2 = ${v*t/2} m.`);
  q(2,'Ein Echolot sendet ein Signal zum Meeresgrund. Es kommt nach 2 s zurück. Schall im Wasser: 1500 m/s. Wie tief ist es?','1500 m',['3000 m','750 m','6000 m'],'Hin und zurück sind 3000 m, also ist es 1500 m tief.');
  q(2,'Was hilft gegen Lärm im Zimmer?','Vorhänge und Teppich',['kahle Wände','Fliesen am Boden','leere Regale'],'Weiche Stoffe nehmen Schall auf, glatte Flächen werfen ihn zurück.');
  sam('ultra',1,'Hier nutzt man Ultraschall. Sammle.',['Ultraschallbild beim Arzt','Fledermaus','Einparkhilfe','Echolot'],[['Trommel','Sie erzeugt tiefe, hörbare Töne'],['Gitarre','Ihre Töne sind hörbar'],['Mikrowelle','Sie nutzt elektromagnetische Wellen']],'Ultraschall wird an Grenzen zurückgeworfen.');
  ord('freq',1,'Ordne nach der Tonhöhe. Der tiefste Ton kommt zuerst.',['50 Hz','440 Hz','2000 Hz','15 000 Hz'],'Kleine Frequenz: tiefer Ton.');
  ord('echo',2,'So funktioniert das Echolot. Ordne.',['Schiff sendet Ultraschall aus','Schall trifft auf den Grund','Schall wird zurückgeworfen','Schiff empfängt das Echo','Tiefe wird aus der Zeit berechnet'],'Tiefe = Geschwindigkeit · Zeit : 2.');
  err('schall',1,'Welche Aussage ist falsch?',['Hohe Frequenz: hoher Ton','Große Amplitude: lauter Ton','Schall breitet sich im Vakuum aus','Schall in Luft: etwa 340 m/s'],2,'Schall braucht einen Stoff',['Schall ist im Vakuum am schnellsten','Schall braucht Licht'],'Ohne Teilchen kein Schall.');

  /* ===== 3 Kosmos, Erde und Mensch ===== */
  at(2,0);
  q(1,'Was ist die Sonne?','ein Stern',['ein Planet','ein Mond','ein Komet'],'Sterne leuchten selbst. Die Sonne ist der nächste.');
  q(1,'Woher kommt die Energie der Sonne?','Kernfusion',['Kernspaltung','Verbrennung von Kohle','Reibung'],'Im Kern verschmelzen Wasserstoffkerne zu Helium.');
  q(1,'Was entsteht bei der Kernfusion in der Sonne aus Wasserstoff?','Helium',['Sauerstoff','Uran','Kohle'],'Dabei wird ein kleiner Teil der Masse zu Energie.');
  q(1,'Wie heißt die sichtbare Oberfläche der Sonne?','Photosphäre',['Atmosphäre','Biosphäre','Kruste'],'Sie ist rund 5500 °C heiß.');
  q(1,'Welcher Planet ist der Sonne am nächsten?','Merkur',['Venus','Erde','Mars'],'Die Reihenfolge: Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun.');
  q(1,'Welcher Planet ist der größte im Sonnensystem?','Jupiter',['Saturn','Erde','Neptun'],'Sein Durchmesser ist rund 11-mal so groß wie der der Erde.');
  q(1,'Wie viele Planeten hat unser Sonnensystem?','8',['7','9','12'],'Pluto zählt seit 2006 zu den Zwergplaneten.');
  q(1,'Welche Planeten sind Gesteinsplaneten?','Merkur, Venus, Erde, Mars',['Jupiter, Saturn, Uranus, Neptun','Erde, Mars, Jupiter, Saturn','Venus, Mars, Uranus, Neptun'],'Die vier inneren haben eine feste Oberfläche. Die vier äußeren sind Gasplaneten.');
  q(1,'Was ist der Erdmond?','ein natürlicher Satellit',['ein kleiner Stern','ein Planet','ein Komet'],'Er kreist um die Erde und wird von der Sonne beleuchtet.');
  q(2,'Warum sieht man auf dem Mond so viele Krater?','Er hat keine Atmosphäre',['Er hat viele Vulkane','Er ist viel jünger','Er dreht sich nicht'],'Ohne Luft und Wetter verglühen Meteoriten nicht, und alte Krater bleiben erhalten.');
  q(2,'Warum ist die Venus heißer als Merkur, obwohl sie weiter von der Sonne entfernt ist?','starker Treibhauseffekt',['Sie ist größer als die Sonne','Sie dreht sich schneller','Sie hat viele Monde'],'Ihre dichte Atmosphäre aus CO₂ hält die Wärme zurück.');
  q(2,'Licht braucht von der Sonne zur Erde rund 500 s. Es legt 300 000 km je Sekunde zurück. Wie weit ist die Sonne weg?','150 Mio. km',['15 Mio. km','600 km','1500 Mio. km'],'300 000 · 500 = 150 000 000 km. Diese Strecke heißt 1 Astronomische Einheit.');
  ord('plan',1,'Ordne die Planeten von der Sonne aus.',['Merkur','Venus','Erde','Mars','Jupiter','Saturn'],'Merksatz: Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel.');
  ord('gross',1,'Ordne nach der Größe. Das kleinste Objekt kommt zuerst.',['Erdmond','Erde','Jupiter','Sonne','Milchstraße'],'Die Milchstraße enthält über 100 Milliarden Sterne.');
  sam('gas',1,'Sammle alle Gasplaneten.',['Jupiter','Saturn','Uranus','Neptun'],[['Mars','Er ist ein Gesteinsplanet'],['Venus','Sie ist ein Gesteinsplanet'],['Mond','Er ist kein Planet']],'Die vier äußeren Planeten sind Gasplaneten.');
  err('sonne',1,'Welche Aussage ist falsch?',['Die Sonne ist ein Stern','In ihr läuft Kernfusion ab','Die Sonne kreist um die Erde','Sie besteht vor allem aus Wasserstoff'],2,'Die Erde kreist um die Sonne',['Die Sonne kreist um den Mond','Die Sonne kreist um den Mars'],'Alle Planeten umkreisen die Sonne.');

  at(2,1);
  q(1,'Welcher Stern zeigt dir nachts die Nordrichtung?','Polarstern',['Sirius','Sonne','Abendstern'],'Er steht fast genau über dem Nordpol der Erde.');
  q(1,'Warum scheinen Sterne über den Himmel zu wandern?','Die Erde dreht sich',['Die Sterne kreisen um uns','Der Mond zieht sie mit','Der Wind bewegt sie'],'Durch die Drehung der Erde sehen wir scheinbare Bahnen.');
  q(1,'Was ist der Zenit?','Punkt genau über dir',['Linie zwischen Himmel und Erde','Punkt im Norden','tiefster Punkt der Sonne'],'Er liegt senkrecht über dem Beobachter.');
  q(1,'Was ist der Horizont?','Grenze zwischen Himmel und Erde',['Punkt genau über dir','Bahn der Sonne','Mitte der Milchstraße'],'Dort gehen Gestirne auf und unter.');
  q(1,'In welcher Himmelsrichtung geht die Sonne auf?','Osten',['Westen','Norden','Süden'],'Im Osten geht sie auf, im Süden steht sie am höchsten, im Westen geht sie unter.');
  q(1,'Wo steht die Sonne in Sachsen mittags?','im Süden',['im Norden','im Osten','im Westen'],'Auf der Nordhalbkugel erreicht sie im Süden ihren höchsten Stand.');
  q(1,'Was ist ein Sternbild?','gedachte Figur aus Sternen',['Foto von einem Stern','Gruppe von Planeten','Sterne, die gleich weit weg sind'],'Die Sterne eines Sternbilds können sehr verschieden weit entfernt sein.');
  q(1,'Mit welchem Sternbild findest du den Polarstern?','Großer Wagen',['Orion','Löwe','Schwan'],'Verlängere die hintere Kante des Wagens fünfmal.');
  q(1,'Wie lange braucht die Erde für eine Drehung um sich selbst?','etwa 1 Tag',['etwa 1 Monat','etwa 1 Jahr','etwa 1 Stunde'],'So entstehen Tag und Nacht.');
  q(2,'Du siehst den Polarstern und schaust genau zu ihm hin. Welche Richtung ist hinter dir?','Süden',['Norden','Osten','Westen'],'Vor dir ist Norden, hinter dir Süden, rechts Osten, links Westen.');
  q(2,'Warum sieht man im Sommer andere Sternbilder als im Winter?','Die Erde umkreist die Sonne',['Die Sterne wandern weg','Im Sommer ist die Luft zu warm','Der Mond verdeckt sie'],'Nachts blicken wir im Lauf des Jahres in verschiedene Richtungen des Weltalls.');
  ord('sonne',1,'Ordne den Tageslauf der Sonne in Sachsen.',['Aufgang im Osten','höchster Stand im Süden','Untergang im Westen'],'Nachts steht sie unter dem Horizont.');
  ord('polar',2,'So findest du nachts die Himmelsrichtungen. Ordne.',['Großen Wagen suchen','hintere Kante fünfmal verlängern','Polarstern finden','Unter ihm ist Norden'],'Gegenüber liegt Süden.');
  sam('orient',1,'Womit kannst du dich orientieren? Sammle.',['Kompass','Polarstern','Sonnenstand','Karten-App mit GPS'],[['Thermometer','Es misst die Temperatur'],['Waage','Sie misst die Masse'],['Wolken','Sie ziehen mal hierhin, mal dorthin']],'Mehrere Hilfen zusammen sind am sichersten.');
  err('himmel',1,'Welche Aussage ist falsch?',['Die Sonne geht im Westen auf','Der Polarstern steht im Norden','Der Zenit liegt über dir','Die Erde dreht sich an einem Tag'],0,'Die Sonne geht im Osten auf',['Die Sonne geht im Norden auf','Die Sonne geht im Süden auf'],'Im Osten auf, im Westen unter.');

  at(2,2);
  q(1,'Was steht im geozentrischen Weltbild in der Mitte?','die Erde',['die Sonne','der Mond','die Milchstraße'],'Geo bedeutet Erde.');
  q(1,'Was steht im heliozentrischen Weltbild in der Mitte?','die Sonne',['die Erde','der Mond','der Polarstern'],'Helios bedeutet Sonne.');
  q(1,'Wer vertrat das heliozentrische Weltbild?','Nikolaus Kopernikus',['Ptolemäus','Georg Ohm','Otto Hahn'],'Sein Buch erschien 1543. Galilei unterstützte es später mit Beobachtungen am Fernrohr.');
  q(1,'Was entdeckte Galilei mit dem Fernrohr?','vier Monde des Jupiter',['den Neptun','die Milchstraße von außen','die Rückseite des Monds'],'Sie kreisen um Jupiter, also nicht alles kreist um die Erde.');
  q(1,'Welche Form haben die Planetenbahnen nach Kepler?','Ellipsen',['Quadrate','Geraden','Spiralen'],'Die Sonne steht in einem Brennpunkt der Ellipse. Das ist das 1. Keplersche Gesetz.');
  q(1,'Wann bewegt sich ein Planet auf seiner Bahn am schnellsten?','nahe an der Sonne',['weit weg von der Sonne','immer gleich schnell','nur im Sommer'],'Das folgt aus dem 2. Keplerschen Gesetz.');
  q(1,'Welche Kraft hält die Planeten auf ihrer Bahn?','Gravitation',['Magnetkraft','Reibung','Auftrieb'],'Massen ziehen sich gegenseitig an.');
  q(1,'Wovon hängt die Gravitationskraft ab?','Massen und Abstand',['Farbe und Form','Temperatur und Licht','Zeit und Ort'],'Größere Massen: stärker. Größerer Abstand: schwächer.');
  q(1,'Wie ist das Weltall nach heutiger Vorstellung entstanden?','mit dem Urknall',['aus der Erde','aus der Sonne','es war immer gleich'],'Vor rund 13,8 Milliarden Jahren. Seitdem dehnt es sich aus.');
  q(1,'Wie heißt unsere Galaxie?','Milchstraße',['Andromeda','Großer Bär','Sonnensystem'],'Sie enthält über 100 Milliarden Sterne. Einer davon ist die Sonne.');
  q(2,'Neptun ist viel weiter von der Sonne entfernt als die Erde. Was gilt für seine Umlaufzeit?','Sie ist länger',['Sie ist kürzer','Sie ist gleich','Er kreist nicht'],'Er hat den längeren Weg und ist langsamer. Er braucht rund 165 Jahre.');
  for(const [F,k] of [[900,3],[100,2],[3600,4],[2500,5],[3600,6]])q(k<4?1:2,`Gravitation: Doppelter Abstand, ein Viertel der Kraft. Dreifacher Abstand, ein Neuntel. Bei 1 R wirken ${F} N. Bei welchem Abstand sind es ${F/k/k} N?`,k+' R',fz(k,'R',k*k,k===2?3:k-1,k+1),`${F} N : ${F/k/k} N = ${k*k} = ${k}². Also ist der Abstand ${k}-mal so groß.`,{v:{a:'grav',W:[1,2,3,4,5,6],e:'R',r:k,F}});
  q(2,'Der Abstand zwischen zwei Körpern verdoppelt sich. Was passiert mit der Gravitationskraft?','Sie sinkt auf ein Viertel',['Sie sinkt auf die Hälfte','Sie bleibt gleich','Sie verdoppelt sich'],'F ist proportional zu 1 : r². Aus 2 wird 2² = 4.');
  ord('welt',1,'Ordne die Entwicklung unseres Weltbilds.',['Ptolemäus: Erde in der Mitte','Kopernikus: Sonne in der Mitte','Kepler: Bahnen sind Ellipsen','Newton: Gravitation erklärt alles','Heute: Weltall dehnt sich aus'],'Neue Beobachtungen führten zu neuen Weltbildern.');
  ord('strukt',1,'Ordne vom Kleinen zum Großen.',['Erde','Sonnensystem','Milchstraße','Galaxienhaufen','Weltall'],'Die Erde ist nur ein winziger Teil des Ganzen.');
  sam('helio',2,'Was gehört zum heliozentrischen Weltbild? Sammle.',['Sonne in der Mitte','Kopernikus','Erde ist ein Planet','Erde dreht sich um sich selbst'],[['Erde in der Mitte','Das ist geozentrisch'],['Ptolemäus','Er stellte die Erde in die Mitte'],['Sonne kreist um die Erde','Das ist geozentrisch']],'Helios bedeutet Sonne.');
  err('kepler',2,'Welche Zeile ist falsch?',['Planetenbahnen sind Ellipsen','Nahe der Sonne sind Planeten schneller','Ferne Planeten haben kurze Umlaufzeiten','Die Sonne steht im Brennpunkt'],2,'Ferne Planeten haben lange Umlaufzeiten',['Alle Umlaufzeiten sind gleich','Ferne Planeten stehen still'],'Je weiter weg, desto länger die Umlaufzeit.');

  at(2,3);
  q(1,'Was ist ein Lichtjahr?','eine Entfernung',['eine Zeit','eine Helligkeit','eine Temperatur'],'So weit kommt Licht in einem Jahr: rund 9,5 Billionen Kilometer.');
  q(1,'Welche Farbe haben besonders heiße Sterne?','blau',['rot','gelb','orange'],'Blaue Sterne sind heiß, rote eher kühl. Die gelbliche Sonne liegt dazwischen.');
  q(1,'Was verrät das Spektrum eines Sterns?','Stoffe und Temperatur',['Name und Alter','Zahl seiner Planeten','sein Gewicht auf der Erde'],'Jedes Element hinterlässt eigene dunkle Linien im Spektrum.');
  q(1,'Was wird im Hertzsprung-Russell-Diagramm dargestellt?','Leuchtkraft und Temperatur',['Alter und Farbe des Monds','Entfernung und Name','Masse und Volumen'],'Die meisten Sterne liegen auf der Hauptreihe.');
  q(1,'Wo liegt die Sonne im Hertzsprung-Russell-Diagramm?','auf der Hauptreihe',['bei den roten Riesen','bei den weißen Zwergen','gar nicht darin'],'Sterne auf der Hauptreihe wandeln Wasserstoff in Helium um.');
  q(1,'Was ist ein roter Riese?','großer, eher kühler Stern',['kleiner, sehr heißer Stern','ein großer roter Planet','ein Stern kurz nach seiner Geburt'],'Auch die Sonne bläht sich in einigen Milliarden Jahren so auf.');
  q(1,'Was ist ein weißer Zwerg?','kleiner, heißer Rest eines Sterns',['großer, kühler Stern','ein Planet aus Eis','ein ganz junger Stern'],'So endet ein Stern wie die Sonne.');
  q(1,'Warum baut man Teleskope ins Weltall?','Die Lufthülle stört dort nicht',['Dort sind die Sterne ganz nah','Dort ist es immer hell','Dort sind sie billiger'],'Luft flimmert und verschluckt einen Teil der Strahlung.');
  q(1,'Wie bestimmt man die Entfernung naher Sterne?','über die Parallaxe',['mit dem Maßband','über den Schall','mit dem Thermometer'],'Von zwei Punkten der Erdbahn aus sieht man den Stern unter etwas anderem Winkel.');
  q(2,'Halte den Daumen vor dich und schließe abwechselnd ein Auge. Er springt hin und her. Wie heißt das?','Parallaxe',['Beugung','Resonanz','Totalreflexion'],'Je weiter weg der Daumen, desto kleiner der Sprung. So misst man auch Sternentfernungen.');
  q(2,'Ein Stern ist 100 Lichtjahre entfernt. Wann wurde das Licht ausgesandt, das wir heute sehen?','vor 100 Jahren',['heute','vor 1 Jahr','vor 8 Minuten'],'Wir blicken in die Vergangenheit.');
  q(2,'Zwei Sterne sind gleich heiß, einer leuchtet viel stärker. Woran liegt das?','Er ist größer',['Er ist kleiner','Er ist kälter','Er ist älter als das Weltall'],'Eine größere Oberfläche strahlt mehr Licht ab.');
  ord('leben',2,'Ordne das Leben eines Sterns wie der Sonne.',['Gaswolke zieht sich zusammen','Stern auf der Hauptreihe','roter Riese','weißer Zwerg'],'Die Sonne ist etwa in der Mitte der Hauptreihenzeit.');
  ord('heiss',1,'Ordne die Sterne nach der Temperatur. Der kühlste kommt zuerst.',['roter Stern','gelber Stern','weißer Stern','blauer Stern'],'Rot rund 3000 K, gelb 6000 K, weiß 10 000 K, blau über 20 000 K.');
  sam('info',1,'Womit erforscht man das Weltall? Sammle.',['Teleskop','Raumsonde','Spektrum des Lichts','Weltraumteleskop'],[['Echolot','Schall braucht einen Stoff'],['Mikroskop','Es zeigt sehr kleine Dinge'],['Barometer','Es misst den Luftdruck']],'Unsere wichtigste Informationsquelle ist das Licht.');
  err('stern',1,'Welche Aussage ist falsch?',['Blaue Sterne sind sehr heiß','Ein Lichtjahr ist eine Zeit','Die Sonne ist ein Hauptreihenstern','Spektren verraten die Stoffe'],1,'Ein Lichtjahr ist eine Entfernung',['Ein Lichtjahr ist eine Helligkeit','Ein Lichtjahr ist eine Temperatur'],'Es ist der Weg, den Licht in einem Jahr zurücklegt.');

  /* ===== 4 Licht als Strahl und Welle ===== */
  at(3,0);
  const TAB={Glas:{30:19,45:28,60:35},Wasser:{30:22,45:32,60:41}};
  q(1,'Licht geht schräg von Luft in Glas. Wohin wird es gebrochen?','zum Lot hin',['vom Lot weg','gar nicht','parallel zur Glasfläche'],'Im Glas ist das Licht langsamer.');
  q(1,'Licht geht schräg von Wasser in Luft. Wohin wird es gebrochen?','vom Lot weg',['zum Lot hin','gar nicht','genau zurück'],'In Luft ist das Licht schneller.');
  q(1,'Warum wird Licht beim Übergang in Glas gebrochen?','Es wird dort langsamer',['Es wird dort schneller','Glas zieht Licht an','Es verliert seine Farbe'],'Die Geschwindigkeit ändert sich, deshalb knickt der Strahl ab.');
  q(1,'Welche Größen vergleicht das Brechungsgesetz?','sin α : sin β und c₁ : c₂',['Masse und Volumen','Farbe und Helligkeit','Zeit und Entfernung'],'sin α : sin β = c₁ : c₂.');
  q(1,'Wann tritt Totalreflexion auf?','Winkel größer als der Grenzwinkel',['Winkel kleiner als der Grenzwinkel','immer bei senkrechtem Licht','nur in völliger Dunkelheit'],'Und das Licht muss aus dem dichteren Stoff kommen, zum Beispiel aus Glas in Luft.');
  q(1,'Was nutzt ein Glasfaserkabel?','Totalreflexion',['Beugung','Resonanz','Kernfusion'],'Das Licht wird innen immer wieder vollständig zurückgeworfen.');
  q(1,'Kann es beim Übergang von Luft in Glas Totalreflexion geben?','nein',['ja, immer','ja, bei 45°','ja, bei blauem Licht'],'Nur beim Übergang in einen Stoff, in dem Licht schneller ist.');
  for(const [s,a,W] of [['Glas',30,[10,19,30,45,60,75]],['Glas',45,[15,28,35,45,60,70]],['Glas',60,[20,28,35,50,60,80]],['Wasser',30,[10,22,32,45,60,75]],['Wasser',45,[15,22,32,45,58,70]]]){const T_=TAB[s],b=T_[a];q(a===30||s==='Glas'&&a===45?1:2,`Tabelle Luft → ${s}: 30° → ${T_[30]}°, 45° → ${T_[45]}°, 60° → ${T_[60]}°. Der Einfallswinkel in Luft ist ${a}°. Wie groß ist der Winkel im ${s}?`,b+'°',[a+'°',90-a===a?(90-b)+'°':(90-a===T_[60]?a+15:90-a)+'°',(a===60?T_[45]:T_[60])+'°'],`Zeile ${a}° ablesen: ${b}°. Der Strahl wird zum Lot hin gebrochen, der Winkel ist kleiner.`,{svg:brechSvg(a,b,'Luft',s),v:{a:'brech',W,e:'°',r:b,a1:a,o:'Luft',u:s}})}
  for(const [s,a,W] of [['Glas',30,[12,19,30,45,55,70]],['Wasser',60,[20,30,41,60,70,80]]]){const T_=TAB[s],b=T_[a];q(2,`Tabelle Luft → ${s}: 30° → ${T_[30]}°, 45° → ${T_[45]}°, 60° → ${T_[60]}°. Licht kommt mit ${b}° aus ${s} in Luft. Wie groß ist der Winkel in Luft?`,a+'°',[b+'°','45°',(a===30?60:30)+'°'],`Der Lichtweg ist umkehrbar. Die Tabelle rückwärts gelesen: ${b}° → ${a}°.`,{svg:brechSvg(b,a,s,'Luft'),v:{a:'brech',W,e:'°',r:a,a1:b,o:s,u:'Luft'}})}
  q(2,'Licht: 300 000 km/s in Luft, 200 000 km/s in Glas. sin α : sin β = c₁ : c₂. In Luft ist sin α = 0,6. Wie groß ist sin β im Glas?','0,4',['0,9','0,6','0,2'],'c₁ : c₂ = 1,5, also sin β = 0,6 : 1,5 = 0,4.');
  for(const [s,G,r,W] of [['Glas',42,55,[10,15,20,30,38,55]],['Wasser',49,60,[10,20,30,38,45,60]],['Diamant',24,40,[5,8,12,16,20,40]]])q(s==='Glas'?1:2,`Licht will aus ${s} in Luft. Der Grenzwinkel ist ${G}°. Bei welchem Einfallswinkel wird es vollständig zurückgeworfen?`,r+'°',W.slice(2,5).map(x=>x+'°'),`Totalreflexion gibt es nur, wenn der Winkel größer als ${G}° ist.`,{v:{a:'total',W,e:'°',r,G,o:s}});
  ord('faser',2,'So kommt Licht durch ein Glasfaserkabel. Ordne.',['Licht tritt vorn in die Faser ein','Es trifft flach auf die Wand','Es wird vollständig reflektiert','Das wiederholt sich viele Male','Es tritt am Ende wieder aus'],'So laufen auch deine Internetdaten durch das Kabel.');
  sam('total',2,'Was ist für Totalreflexion nötig oder nutzt sie? Sammle.',['Winkel über dem Grenzwinkel','Übergang Glas → Luft','Glasfaserkabel','Übergang Wasser → Luft'],[['Übergang Luft → Glas','Hier geht immer Licht hinein'],['senkrechter Einfall','Das Licht geht gerade hindurch'],['Schatten','Hier fehlt das Licht']],'Dichter Stoff → Luft und ein großer Winkel.');
  err('brech',1,'Licht geht von Luft in Wasser. Welche Zeile ist falsch?',['Einfallswinkel 45°','Winkel im Wasser 60°','Licht wird langsamer','Brechung zum Lot hin'],1,'Winkel im Wasser 32°',['Winkel im Wasser 45°','Winkel im Wasser 90°'],'Zum Lot hin heißt: Der Winkel wird kleiner.');

  at(3,1);
  q(1,'Was passiert mit weißem Licht im Prisma?','Es wird in Farben zerlegt',['Es wird schwarz','Es wird vollständig verschluckt','Es bleibt weiß'],'Jede Farbe wird etwas anders stark gebrochen. Das heißt Dispersion.');
  q(1,'Was ist Dispersion?','Farben werden verschieden gebrochen',['Farben werden alle gleich gebrochen','Licht läuft um eine Ecke herum','Licht wird im Spiegel umgelenkt'],'Dadurch entsteht das Farbband hinter dem Prisma.');
  q(1,'Welche Farbe wird im Prisma am stärksten gebrochen?','Violett',['Rot','Gelb','Grün'],'Rot wird am wenigsten, Violett am stärksten abgelenkt.');
  q(1,'Woraus besteht weißes Sonnenlicht?','aus allen Farben zusammen',['nur aus weißem Licht','nur aus Gelb','aus Schwarz und Weiß'],'Das Prisma trennt sie, eine Sammellinse kann sie wieder vereinen.');
  q(1,'Wie entsteht ein Regenbogen?','Brechung und Reflexion in Tropfen',['Farbstoff in den Wolken','Beugung an der Sonne','Spiegelung am Boden'],'In jedem Regentropfen wird das Sonnenlicht zerlegt und zurückgeworfen.');
  q(2,'Wo musst du stehen, um einen Regenbogen zu sehen?','Sonne im Rücken, Regen vorn',['Regen im Rücken, Sonne vorn','genau unter der Wolke','im Schatten eines Hauses'],'Das Licht wird in den Tropfen zu dir zurückgeworfen.');
  q(2,'Warum kann das Modell Lichtstrahl keine Farben erklären?','Es kennt keine Wellenlänge',['Es gilt nur nachts','Es gilt nur für Spiegel','Es ist viel zu alt'],'Für Farben braucht man das Wellenmodell.');
  ord('farb',1,'Ordne die Farben des Spektrums, beginnend bei Rot.',['Rot','Orange','Gelb','Grün','Blau','Violett'],'So liegen sie auch im Regenbogen.');
  sam('disp',1,'Hier wird Licht in Farben zerlegt. Sammle.',['Prisma','Regenbogen','Rückseite einer CD','geschliffener Diamant'],[['Badspiegel','Er wirft alle Farben gleich zurück'],['Fensterscheibe','Hier siehst du kaum Farben'],['Schatten','Hier fehlt das Licht']],'Prisma und Tropfen durch Brechung, die CD durch Interferenz.');
  err('farb',1,'Welche Aussage ist falsch?',['Weißes Licht enthält alle Farben','Rot wird am stärksten gebrochen','Das Prisma zerlegt Licht','Der Regenbogen zeigt ein Spektrum'],1,'Violett wird am stärksten gebrochen',['Grün wird am stärksten gebrochen','Alle Farben werden gleich gebrochen'],'Die Ablenkung nimmt von Rot nach Violett zu.');

  at(3,2);
  q(1,'Was zeigt, dass Licht eine Welle ist?','Interferenz am Doppelspalt',['Schatten hinter einem Haus','Licht im Spiegel','die Farbe einer Lampe'],'Nur Wellen können sich verstärken und auslöschen.');
  q(1,'Wie schnell ist Licht im Vakuum?','300 000 km/s',['340 m/s','300 000 m/s','1500 m/s'],'Nichts ist schneller.');
  q(1,'Welche Gleichung verbindet Wellenlänge und Frequenz des Lichts?','c = λ · f',['c = λ : f','c = f : λ','c = λ + f'],'Es ist dieselbe Gleichung wie bei anderen Wellen.');
  q(1,'Was siehst du hinter einem Doppelspalt mit Laserlicht?','helle und dunkle Streifen',['genau zwei helle Punkte','eine gleichmäßig helle Fläche','gar kein Licht'],'Hell: Die Wellen verstärken sich. Dunkel: Sie löschen sich aus.');
  q(1,'Wo entsteht hinter dem Doppelspalt ein heller Streifen?','Berg trifft auf Berg',['Berg trifft auf Tal','wo kein Licht ankommt','nur ganz am Rand'],'Der Wegunterschied beträgt 0, 1, 2, … Wellenlängen.');
  q(1,'Was ist ein optisches Gitter?','sehr viele Spalte nebeneinander',['ein feiner Drahtzaun aus Metall','eine besonders dicke Linse','ein gebogener Spiegel'],'Die Streifen werden damit heller und schärfer als beim Doppelspalt.');
  q(1,'Welches Licht hat die größere Wellenlänge?','rotes',['blaues','violettes','grünes'],'Rot etwa 700 nm, Violett etwa 400 nm.');
  q(2,'Der Wegunterschied zweier Lichtwellen beträgt genau eine halbe Wellenlänge. Was siehst du?','dunkel',['hell','bunt','weiß'],'Berg trifft auf Tal, die Wellen löschen sich aus.');
  q(2,'Du ersetzt rotes Laserlicht durch grünes. Was passiert mit den Streifen am Gitter?','Sie rücken zusammen',['Sie rücken auseinander','Sie bleiben gleich','Sie verschwinden'],'Grün hat eine kleinere Wellenlänge. Dadurch wird der Abstand kleiner.');
  q(2,'Weißes Licht fällt auf ein Gitter. Was siehst du neben der hellen Mitte?','farbige Spektren',['nur weiße Streifen','nur schwarze Streifen','ein Schattenbild'],'Jede Farbe hat ihre eigene Wellenlänge und landet an einer anderen Stelle.');
  sam('welle2',2,'Was lässt sich nur mit dem Wellenmodell erklären? Sammle.',['Interferenz','Beugung am Spalt','Streifen am Gitter','Farben einer Seifenblase'],[['Schatten eines Baums','Dafür reicht das Strahlenmodell'],['Bild im Spiegel','Dafür reicht das Strahlenmodell'],['geradlinige Ausbreitung','Dafür reicht das Strahlenmodell']],'Verstärken und Auslöschen gibt es nur bei Wellen.');
  ord('spalt',2,'Wie entstehen die Streifen am Doppelspalt? Ordne.',['Laserlicht trifft auf zwei Spalte','An jedem Spalt entsteht eine neue Welle','Die beiden Wellen überlagern sich','Auf dem Schirm sind Streifen zu sehen'],'Wie bei zwei Kreiswellen im Wasser.');
  err('licht',1,'Welche Aussage ist falsch?',['Licht zeigt Interferenz','Berg auf Berg ergibt hell','Rotes Licht hat die kleinste Wellenlänge','c = λ · f'],2,'Violettes Licht hat die kleinste Wellenlänge',['Grünes Licht hat die kleinste Wellenlänge','Alle Farben haben dieselbe Wellenlänge'],'Von Rot nach Violett wird die Wellenlänge kleiner.');

  at(3,3);
  q(1,'Was gehört zum elektromagnetischen Spektrum?','Radiowellen',['Schallwellen','Wasserwellen','Erdbebenwellen'],'Auch Mikrowellen, Licht und Röntgenstrahlung gehören dazu.');
  q(1,'Welche Strahlung liegt neben Rot und wärmt?','Infrarot',['Ultraviolett','Röntgenstrahlung','Gammastrahlung'],'Infrarot nennt man auch Wärmestrahlung.');
  q(1,'Welche Strahlung verursacht Sonnenbrand?','Ultraviolett',['Infrarot','Radiowellen','Mikrowellen'],'UV-Strahlung hat mehr Energie als sichtbares Licht.');
  q(1,'Womit macht man Knochen sichtbar?','Röntgenstrahlung',['Infrarot','Radiowellen','sichtbares Licht'],'Sie durchdringt weiches Gewebe besser als Knochen.');
  q(1,'Womit überträgt dein Handy Daten?','Funkwellen',['Schallwellen','Röntgenstrahlung','Gammastrahlung'],'Das sind elektromagnetische Wellen mit großer Wellenlänge.');
  q(1,'Welche Strahlung kann unser Auge sehen?','etwa 400 bis 750 nm',['alle Wellenlängen','nur unter 100 nm','nur über 1000 nm'],'Das ist nur ein winziger Teil des Spektrums.');
  q(1,'Was haben alle elektromagnetischen Wellen gemeinsam?','dieselbe Geschwindigkeit im Vakuum',['dieselbe Wellenlänge und Farbe','dieselbe Energie und Frequenz','sie brauchen Luft zur Ausbreitung'],'Alle bewegen sich im Vakuum mit 300 000 km/s.');
  q(2,'Wie erkennt eine Wärmebildkamera Menschen im Dunkeln?','an ihrer Infrarotstrahlung',['an ihrem Schall','an ihrem Schatten','an ihrer UV-Strahlung'],'Jeder warme Körper sendet Infrarotstrahlung aus.');
  q(2,'Eine Welle hat eine größere Frequenz als eine andere. Was gilt im Vakuum für ihre Wellenlänge?','Sie ist kleiner',['Sie ist größer','Sie ist gleich','Sie ist null'],'c = λ · f ist fest. Wird f größer, muss λ kleiner werden.');
  ord('spek',1,'Ordne nach der Wellenlänge. Die größte kommt zuerst.',['Radiowellen','Mikrowellen','Infrarot','sichtbares Licht','Ultraviolett','Röntgenstrahlung'],'Je kleiner die Wellenlänge, desto energiereicher die Strahlung.');
  sam('gefahr',2,'Vor welcher Strahlung muss man sich schützen? Sammle.',['Ultraviolett','Röntgenstrahlung','Gammastrahlung'],[['Radiowellen','Sie haben wenig Energie'],['sichtbares Licht der Lampe','Normales Licht ist ungefährlich'],['Infrarot der Fernbedienung','Es ist sehr schwach']],'Kurze Wellenlänge bedeutet viel Energie.');
  sam('spek',1,'Sammle alle elektromagnetischen Wellen.',['Licht','Mikrowellen','Röntgenstrahlung','WLAN','Infrarot'],[['Schall','Er braucht einen Stoff'],['Wasserwelle','Hier schwingt Wasser'],['Seilwelle','Hier schwingt ein Seil']],'Sie breiten sich auch im Vakuum aus.');
  err('spek',1,'Welche Zeile ist falsch?',['Infrarot: Wärmestrahlung','Ultraviolett: Sonnenbrand','Röntgen: Bilder von Knochen','Radiowellen: kleinste Wellenlänge'],3,'Radiowellen: größte Wellenlänge',['Radiowellen: keine Wellenlänge','Radiowellen: sichtbar'],'Radiowellen können viele Meter lang sein.');

  const STEIN=[[0,1,'Kräfte',[[1,'1 N'],[25,'25 N'],[200,'200 N'],[1000,'1 kN'],[1500,'1500 N'],[3000,'3 kN'],[12000,'12 000 N']]],[1,0,'Frequenzen',[[.5,'0,5 Hz'],[16,'16 Hz'],[440,'440 Hz'],[1000,'1 kHz'],[5000,'5000 Hz'],[20000,'20 kHz'],[1e6,'1 MHz']]],[2,3,'Entfernungen',[[384000,'Mond'],[1.5e8,'Sonne'],[7.8e8,'Jupiter'],[4.5e9,'Neptun'],[4e13,'nächster Stern'],[2.4e19,'Andromeda-Galaxie']]],[3,3,'Wellenlängen',[[.1,'0,1 nm'],[300,'300 nm'],[400,'400 nm'],[550,'550 nm'],[700,'700 nm'],[1000,'1 µm'],[1e6,'1 mm']]]],
    PAAR=[[0,2,3,'m',s=>`Reaktionsweg und Bremsweg sollen zusammen ${s} ergeben.`,'Anhalteweg = Reaktionsweg + Bremsweg.'],[1,3,1,'cm',s=>`Zwei Wellenberge treffen sich. Zusammen sollen sie ${s} hoch sein.`,'Berg auf Berg: Die Auslenkungen addieren sich.']];
  /* ===== Aufgaben mit zwei Schritten (zw): kommen, wenn es gerade gut läuft. Der Merksatz nennt erst den Zwischenschritt, dann das Ergebnis ===== */
  at(0,1);q(2,'Ein Wagen mit 2 kg wird aus dem Stand in 4 s auf 12 m/s beschleunigt. Welche Kraft wirkt?','6 N',['24 N','3 N','1,5 N'],'Erst die Beschleunigung: 12 : 4 = 3 m/s². Dann die Kraft: 2 · 3 = 6 N.',{zw:1});
  at(0,1);q(2,'Auf einen Wagen mit 5 kg wirken 20 N. Er startet aus dem Stand. Wie schnell ist er nach 3 s?','12 m/s',['4 m/s','60 m/s','7 m/s'],'Erst die Beschleunigung: 20 : 5 = 4 m/s². Dann die Geschwindigkeit: 4 · 3 = 12 m/s.',{zw:1});
  at(0,2);q(2,'Ein Auto mit 1200 kg bremst in 5 s von 25 m/s bis zum Stehen. Wie groß ist die Bremskraft?','6000 N',['30 000 N','240 N','1205 N'],'Erst die Verzögerung: 25 : 5 = 5 m/s². Dann die Kraft: 1200 · 5 = 6000 N.',{zw:1});
  at(0,2);q(2,'Faustregel: Bei 50 km/h ist der Reaktionsweg 15 m, der Bremsweg ist 5 · 5 m. Wie lang ist der Anhalteweg?','40 m',['25 m','75 m','10 m'],'Erst der Bremsweg: 5 · 5 = 25 m. Dann der Reaktionsweg dazu: 15 + 25 = 40 m.',{zw:1});
  at(1,0);q(2,'5 Schwingungen dauern 2 s. Wie viele Schwingungen sind es in einer Minute?','150',['60','24','300'],'Erst die Frequenz: 5 : 2 = 2,5 Hz. Dann für 60 s: 2,5 · 60 = 150.',{zw:1});
  at(1,3);q(2,'Eine Welle ist 3 m lang. Die Periodendauer ist 0,5 s. Wie schnell breitet sie sich aus?','6 m/s',['1,5 m/s','2 m/s','3,5 m/s'],'Erst die Frequenz: 1 : 0,5 = 2 Hz. Dann die Geschwindigkeit: 3 · 2 = 6 m/s.',{zw:1});
  at(2,0);q(2,'Der Mars ist gerade 90 Mio. km entfernt. Ein Funksignal schafft 0,3 Mio. km je Sekunde. Wie viele Minuten braucht es?','5 min',['300 min','27 min','3 min'],'Erst die Zeit in Sekunden: 90 : 0,3 = 300 s. Dann in Minuten: 300 : 60 = 5 min.',{zw:1});
  at(2,2);q(2,'Ein Körper wiegt auf der Erde 600 N (g ≈ 10 N/kg). Wie groß ist seine Gewichtskraft auf dem Mars (g ≈ 4 N/kg)?','240 N',['60 N','150 N','2400 N'],'Erst die Masse: 600 : 10 = 60 kg. Dann die Gewichtskraft: 60 · 4 = 240 N.',{zw:1});
  paket({id:'physik10',k:'Klasse 10',f:'Physik',d:'Newtonsche Gesetze, Schwingungen und Wellen, Kosmos, Licht',
    mech:{versuch:q=>!!q.v,wie:{
      kraft:{n:'Versuch Kraft',s:['Ein Wagen mit bekannter Masse wird gezogen.','Der Messer soll genau bis zur grünen Beschleunigung steigen.','Stell dich auf die passende Kraft.'],m:'Kraft = Masse · Beschleunigung',b:'3 kg · 3 m/s² = 9 N'},
      brems:{n:'Versuch Bremsweg',s:['Das Auto fährt mit fester Geschwindigkeit auf die Linie zu.','Es soll genau an der Linie stehen bleiben.','Stell dich auf die Strecke, die es vorher bremsen muss.'],m:'Bremsweg in Meter = (Geschwindigkeit in km/h : 10)²',b:'40 km/h: 40 : 10 = 4 und 4² = 16 m'},
      pendel:{n:'Versuch Pendel',s:['Das Pendel startet links.','Nach der angegebenen Zeit soll es genau wieder links ankommen.','Stell dich auf die passende Pendellänge.'],m:'Periodendauer = 2 · √Länge  (Länge in m, Zeit in s)',b:'5 s: √l = 2,5 und l = 2,5² = 6,25 m'},
      welle:{n:'Versuch Welle',s:['Geschwindigkeit und Frequenz der Welle sind bekannt.','Zwischen die grünen Marken soll genau eine Welle passen.','Stell dich auf die passende Wellenlänge.'],m:'Wellenlänge = Geschwindigkeit : Frequenz',b:'20 m/s : 4 Hz = 5 m'},
      grav:{n:'Versuch Gravitation',s:['Der Planet zieht eine Sonde an. 1 R ist der Abstand Mitte bis Oberfläche.','Der Kraftmesser soll genau die grüne Marke zeigen.','Stell dich auf den passenden Abstand zur Mitte.'],m:'Doppelter Abstand: ein Viertel der Kraft. Dreifacher Abstand: ein Neuntel.',b:'400 N bei 1 R: Bei 2 R sind es noch 400 : 4 = 100 N.'},
      brech:{n:'Versuch Brechung',s:['Ein Lichtstrahl geht schräg in einen anderen Stoff.','Unten soll ein Kristall den gebrochenen Strahl auffangen.','Lies die Tabelle und stell dich auf den passenden Winkel.'],m:'Luft → Glas oder Wasser: zum Lot hin. Umgekehrt: vom Lot weg. Gemessen wird immer zum Lot.',b:'In der Tabelle steht 45° → 28°: In Luft 45°, im Glas 28°.'},
      total:{n:'Versuch Totalreflexion',s:['Eine Lampe leuchtet im Glas oder Wasser schräg nach oben.','Das Licht soll nicht in die Luft entkommen.','Stell dich auf den passenden Einfallswinkel.'],m:'Ist der Winkel größer als der Grenzwinkel, wird das ganze Licht zurückgeworfen.',b:'Grenzwinkel 35°: Bei 50° bleibt das Licht drin, bei 20° geht es hinaus.'}},
      folge:['versuch','plat','sam','versuch','','ord','versuch','plat','err'],schild:['plat','sam','paar','ord','plat','sam'],paar:PAAR,stein:STEIN},
    orte:['Trägheitswiesen','Pendelwald','Planetennebel','Prismagrotten','Bremspass','Wellenburg','Sternenfeste','Lichttiefen','Schubwerk'],
    bosse:['Der Trägheitsriese','Der Pendelmeister','Der Rote Riese','Der Prismakönig','Der Bremsmeister','Die Wellenhydra','Die Sternenkönigin','Der Lichtriese','Der Schubwächter'],
    EVN:{sort:'Messwert-Steine'},LB:lb([
    ['Newtonsche Gesetze',['Trägheit und Wechselwirkung','Kraft und Beschleunigung','Bremsen im Straßenverkehr']],
    ['Mechanische Schwingungen und Wellen',['Schwingungen','Pendel und Federschwinger','Resonanz','Wellen','Schall']],
    ['Kosmos, Erde und Mensch',['Sonne und Planeten','Orientierung am Himmel','Weltbilder und Gravitation','Sterne und Forschung']],
    ['Licht als Strahl und Welle',['Brechung und Totalreflexion','Farben und Spektrum','Licht als Welle','Elektromagnetisches Spektrum']]])})}
