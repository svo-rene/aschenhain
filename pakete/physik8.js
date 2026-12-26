/* Fachpaket Physik, Klasse 8 (Gymnasium Sachsen, Lehrplan Stand 2025): Flüssigkeiten und Gase, thermische Energie und Klima, elektrische Bauelemente.
   Nur Standardaufgaben. Lernbereich 4 (Selbstständiges Experimentieren) und Wahlbereiche sind nicht dabei.
   v: Versuch im Gelände: tauch (Schweredruck), boot (Auftrieb), heiz (Wärme), stoff (Aggregatzustand), ohm (Widerstand) */
/* Diagramm: Achsentexte, größter x- und y-Wert, Schrittweiten, L=[[Name, [[x,y],…]]], y0: kleinster y-Wert */
const diaSvg=(xl,yl,xm,ym,dx,dy,L,y0=0)=>{const X=v=>44+v/xm*222,Y=v=>128-(v-y0)/(ym-y0)*106;let h='';for(let v=0;v<=xm+1e-9;v+=dx)h+=`<path class="r" d="M${X(v).toFixed(1)} 20V128"/><text x="${X(v).toFixed(1)}" y="143">${phZ(v)}</text>`;for(let v=y0;v<=ym+1e-9;v+=dy)h+=`<path class="r" d="M44 ${Y(v).toFixed(1)}H270"/><text x="26" y="${(Y(v)+4).toFixed(1)}">${phZ(v).replace('-','−')}</text>`;
  return phSvg(310,152,`Diagramm: ${yl} über ${xl}`,h+`<path d="M44 12V128M44 ${Y(Math.max(0,y0)).toFixed(1)}H280"/>`+L.map(([n,P])=>`<path class="g2" d="M${P.map(([x,y])=>X(x).toFixed(1)+' '+Y(y).toFixed(1)).join('L')}"/>${n?`<text x="${(X(P[P.length-1][0])+9).toFixed(0)}" y="${(Y(P[P.length-1][1])-5).toFixed(0)}">${n}</text>`:''}`).join('')+`<text x="66" y="11">${yl}</text><text x="282" y="${Y(Math.max(0,y0))-7>120?120:(Y(Math.max(0,y0))-7).toFixed(0)}">${xl}</text>`)};
{const {q,sam,ord,err,at,fz,Z,lb}=pakBau('ph8',3);
  /* ===== 1 Mechanik der Flüssigkeiten und Gase ===== */
  at(0,0);
  q(1,'Wie berechnet man den Druck?','p = F : A',['p = F · A','p = A : F','p = F + A'],'Druck = Kraft geteilt durch Fläche.');
  q(1,'In welcher Einheit gibt man den Druck an?','Pascal',['Newton','Joule','Watt'],'1 Pa = 1 N/m². Oft nutzt man auch Kilopascal (kPa) oder Bar.');
  q(1,'Welches Formelzeichen hat der Druck?','p',['F','A','V'],'p ist der Druck, F die Kraft und A die Fläche.');
  q(1,'Wie entsteht der Druck in einem Fahrradreifen?','Luftteilchen stoßen an die Wand',['Luftteilchen kleben aneinander','Luftteilchen werden größer','Luftteilchen stehen ganz still'],'Die Teilchen bewegen sich ständig und prallen gegen die Innenwand.');
  q(1,'Du pumpst mehr Luft in einen Reifen. Was passiert mit dem Druck?','Er steigt',['Er sinkt','Er bleibt gleich','Er wird null'],'Mehr Teilchen stoßen öfter an die Wand.');
  q(1,'In welche Richtung wirkt der Druck in einer Flüssigkeit?','in alle Richtungen',['nur nach unten','nur nach oben','nur zur Seite'],'Druck wirkt allseitig. Aus einem Schlauch mit Löchern spritzt das Wasser nach allen Seiten.');
  q(1,'Gleiche Kraft, aber kleinere Fläche: Was passiert mit dem Druck?','Er wird größer',['Er wird kleiner','Er bleibt gleich','Er wird null'],'p = F : A. Teilt man durch eine kleinere Fläche, wird das Ergebnis größer.');
  q(1,'Warum ist eine Nadel spitz?','kleine Fläche, großer Druck',['große Fläche, großer Druck','kleine Fläche, kleiner Druck','damit sie leichter ist'],'Schon eine kleine Kraft erzeugt an der Spitze einen großen Druck.');
  q(2,'Mit Skiern sinkst du im Schnee weniger ein als mit Schuhen. Warum?','größere Fläche',['kleinere Gewichtskraft','kleinere Fläche','größerer Druck'],'Die Gewichtskraft verteilt sich auf eine größere Fläche. Der Druck ist kleiner.');
  for(const [F,A] of [[100,2],[600,3],[50,5],[2000,4],[90,.5]])q(A===2||A===5?1:2,`Eine Kraft von ${F} N wirkt auf eine Fläche von ${Z(A)} m². Wie groß ist der Druck?`,F/A+' Pa',fz(F/A,'Pa',F*A,F-A,F+A),`p = F : A = ${F} N : ${Z(A)} m² = ${F/A} Pa.`);
  for(const [F,A] of [[20,4],[60,3],[100,10]])q(2,`Auf einen Kolben mit ${A} cm² wirken ${F} N. Wie groß ist der Druck?`,F/A+' N/cm²',fz(F/A,'N/cm²',F*A,F-A,F+A),`p = F : A = ${F} N : ${A} cm² = ${F/A} N/cm².`);
  q(2,'Im Kolben herrscht ein Druck von 5 N/cm². Die Fläche ist 4 cm². Wie groß ist die Kraft?','20 N',['9 N','1,25 N','1 N'],'F = p · A = 5 N/cm² · 4 cm² = 20 N.');
  sam('druck',1,'Sammle alles, was zum Druck gehört.',['Einheit Pascal','Formelzeichen p','p = F : A','wirkt in alle Richtungen','Einheit Bar'],[['Einheit Newton','Das ist die Einheit der Kraft'],['Formelzeichen F','Das ist die Kraft'],['Einheit Liter','Das ist eine Einheit des Volumens']],'Druck: Kraft geteilt durch Fläche.');
  sam('fl',2,'Hier wird der Druck durch eine große Fläche klein gehalten. Sammle.',['Skier','Schneeschuhe','breite Traktorreifen','Raupenketten am Bagger'],[['Nadel','Kleine Fläche, großer Druck'],['Messer','Kleine Fläche, großer Druck'],['Reißzwecke','Die Spitze hat eine kleine Fläche']],'Gleiche Kraft auf größerer Fläche: kleinerer Druck.');
  ord('druck',2,'Eine Kiste (40 kg) steht auf 2 m². Wie groß ist der Druck? Beginne mit der Kraft und ordne.',['F = m · g = 40 · 10 = 400 N','p = F : A aufschreiben','400 N und 2 m² einsetzen','p = 200 Pa als Ergebnis'],'Erst die Kraft, dann Formel, Einsetzen, Ergebnis.');
  err('druck',2,'Druck berechnen: Welche Zeile ist falsch?',['F = 80 N und A = 4 m²','p = F · A','80 : 4 = 20','p = 20 Pa'],1,'p = F : A',['p = A : F','p = F + A'],'Druck = Kraft geteilt durch Fläche.');

  at(0,1);
  q(1,'Wovon hängt der Schweredruck in Wasser ab?','von der Tiefe',['von der Form des Gefäßes','von der Farbe des Wassers','von der Größe des Tauchers'],'Je tiefer, desto mehr Wasser drückt von oben.');
  q(1,'Du tauchst tiefer. Was passiert mit dem Schweredruck?','Er wird größer',['Er wird kleiner','Er bleibt gleich','Er wird null'],'Über dir ist mehr Wasser. Seine Gewichtskraft erzeugt den Druck.');
  q(1,'Wodurch entsteht der Schweredruck?','durch die Gewichtskraft des Wassers',['durch die Bewegung des Tauchers','durch die Wärme des Wassers','durch die Strömung im Wasser'],'Jede Wasserschicht drückt auf die Schichten darunter.');
  q(1,'Welche Gleichung gilt für den Schweredruck?','p = ϱ · g · h',['p = m · g · h','p = F · A','p = ϱ : g'],'ϱ ist die Dichte der Flüssigkeit, g der Ortsfaktor, h die Tiefe.');
  q(1,'Drei Gefäße sind unterschiedlich breit, aber gleich hoch mit Wasser gefüllt. Wo ist der Druck am Boden am größten?','überall gleich',['im breiten Gefäß','im schmalen Gefäß','im mittleren Gefäß'],'Nur Tiefe und Dichte zählen, nicht die Form. Das heißt hydrostatisches Paradoxon.');
  q(1,'Warum ist eine Staumauer unten dicker als oben?','Unten ist der Druck größer',['Unten ist es kälter','Oben ist der Druck größer','Unten ist das Wasser leichter'],'Der Schweredruck nimmt mit der Tiefe zu.');
  q(2,'Salzwasser hat eine größere Dichte als Süßwasser. Wo ist der Druck in 5 m Tiefe größer?','im Salzwasser',['im Süßwasser','überall gleich','das hängt vom See ab'],'p = ϱ · g · h: Eine größere Dichte bedeutet einen größeren Druck.');
  q(1,'In verbundenen Gefäßen steht Wasser. Was gilt für die Wasserstände?','überall gleich hoch',['im breiten Gefäß höher','im schmalen Gefäß höher','immer unterschiedlich'],'Bei gleicher Tiefe ist der Druck gleich. Deshalb gleichen sich die Stände aus.');
  for(const [h,W] of [[2,[1,2,3,4,5,20]],[4,[2,4,5,6,8,40]],[5,[2,3,5,10,15,50]],[8,[4,6,8,10,16,18]],[3,[1,3,6,9,13,30]],[12,[6,10,12,15,20,22]]])q(h===2||h===5?1:2,`Der Schweredruck in Wasser steigt je Meter Tiefe um 10 kPa. In welcher Tiefe sind es ${h*10} kPa?`,h+' m',fz(h,'m',h*10,h+10,h*2),`${h*10} kPa : 10 kPa je Meter = ${h} m.`,{v:{a:'tauch',W,e:'m',r:h}});
  for(const h of [6,20,1.5])q(h===6?1:2,`Der Schweredruck in Wasser steigt je Meter Tiefe um 10 kPa. Wie groß ist er in ${Z(h)} m Tiefe?`,h*10+' kPa',fz(h*10,'kPa',h,h+10,h*100),`${Z(h)} · 10 kPa = ${h*10} kPa.`);
  ord('tiefe',1,'Ordne nach dem Schweredruck. Der kleinste kommt zuerst.',['Badewanne','Schwimmerbecken','Tauchgang in 20 m Tiefe','Meeresboden in 4000 m Tiefe'],'Je tiefer, desto größer der Druck.');
  sam('schwere',2,'Wovon hängt der Schweredruck in einer Flüssigkeit ab? Sammle.',['Tiefe','Dichte der Flüssigkeit','Ortsfaktor'],[['Form des Gefäßes','Bei gleicher Tiefe ist der Druck in jedem Gefäß gleich'],['Breite des Gefäßes','Auch in einem schmalen Rohr zählt nur die Tiefe'],['Farbe der Flüssigkeit','Sie hat keinen Einfluss']],'p = ϱ · g · h.');
  err('schwere',1,'Welche Aussage zum Schweredruck ist falsch?',['Er wächst mit der Tiefe','Er wirkt in alle Richtungen','Er hängt von der Gefäßform ab','Er hängt von der Dichte ab'],2,'Er hängt nicht von der Gefäßform ab',['Er hängt nur von der Gefäßform ab','Er hängt von der Farbe ab'],'Bei gleicher Tiefe ist der Druck in jedem Gefäß gleich.');

  at(0,2);
  q(1,'In welche Richtung wirkt die Auftriebskraft?','nach oben',['nach unten','zur Seite','nach Norden'],'Sie wirkt entgegen der Gewichtskraft.');
  q(1,'Was besagt das Archimedische Gesetz?','Auftriebskraft = Gewichtskraft der verdrängten Flüssigkeit',['Auftriebskraft = Gewichtskraft des eingetauchten Körpers','Auftriebskraft = Masse des Körpers mal Wassertiefe','Auftriebskraft = Druck geteilt durch Tiefe des Wassers'],'Entscheidend ist nur, wie viel Flüssigkeit der Körper verdrängt.');
  q(1,'Warum gibt es überhaupt eine Auftriebskraft?','Unten ist der Druck größer als oben',['Oben ist der Druck größer als unten','Wasser ist immer kälter als der Körper','Der Körper wird im Wasser leichter'],'Der Schweredruck drückt von unten stärker gegen den Körper als von oben.');
  q(1,'Die Auftriebskraft ist kleiner als die Gewichtskraft. Was macht der Körper?','Er sinkt',['Er schwebt','Er steigt','Er schwimmt'],'Die größere Kraft gewinnt. Hier zeigt sie nach unten.');
  q(1,'Auftriebskraft und Gewichtskraft sind unter Wasser gleich groß. Was macht der Körper?','Er schwebt',['Er sinkt','Er steigt','Er löst sich auf'],'Die Kräfte sind im Gleichgewicht.');
  q(1,'Die Auftriebskraft ist größer als die Gewichtskraft. Was macht der Körper unter Wasser?','Er steigt',['Er sinkt','Er schwebt','Er bleibt am Boden'],'Er steigt auf, bis er an der Oberfläche schwimmt.');
  q(1,'Womit taucht ein U-Boot ab?','Es füllt Tanks mit Wasser',['Es füllt Tanks mit Luft','Es dreht den Motor ab','Es wird kleiner'],'Mit Wasser im Ballasttank wird die Gewichtskraft größer als die Auftriebskraft.');
  q(1,'Wie hält ein Fisch seine Höhe im Wasser?','mit der Schwimmblase',['mit den Schuppen','mit den Augen','mit den Kiemen'],'Mit mehr oder weniger Gas verdrängt er mehr oder weniger Wasser.');
  q(2,'Ein Schiff aus Stahl schwimmt. Warum?','Es verdrängt sehr viel Wasser',['Stahl ist leichter als Wasser','Der Motor hält es oben','Salz trägt den Stahl'],'Im Rumpf ist viel Luft. Die mittlere Dichte des Schiffs ist kleiner als die von Wasser.');
  q(2,'Ein Stein wiegt an der Luft 30 N, im Wasser zeigt der Kraftmesser 20 N. Wie groß ist die Auftriebskraft?','10 N',['50 N','20 N','30 N'],'30 N − 20 N = 10 N. So viel trägt das Wasser.');
  q(2,'Ein Körper wiegt an der Luft 8 N, im Wasser zeigt der Kraftmesser 5 N. Wie groß ist die Auftriebskraft?','3 N',['13 N','5 N','8 N'],'8 N − 5 N = 3 N.');
  for(const [V,W] of [[2,[2,10,20,30,40,200]],[5,[5,25,50,75,100,150]],[3,[3,10,30,60,90,300]],[10,[10,50,100,150,200,250]],[40,[40,200,400,600,800,1000]],[25,[25,125,250,500,750,1000]]])q(V===2||V===10?1:2,`Ein Tauchboot verdrängt ${V} l Wasser. 1 l Wasser wiegt rund 10 N. Bei welcher Gewichtskraft schwebt es?`,V*10+' N',fz(V*10,'N',V,V*5,V*100),`Auftriebskraft = Gewichtskraft des verdrängten Wassers = ${V} · 10 N = ${V*10} N. Zum Schweben muss die Gewichtskraft genauso groß sein.`,{v:{a:'boot',W,e:'N',r:V*10,V}});
  ord('auf',2,'So misst du die Auftriebskraft. Ordne die Schritte.',['Körper an den Kraftmesser hängen','Kraft an der Luft ablesen','Körper ganz ins Wasser tauchen','Kraft im Wasser ablesen','beide Werte voneinander abziehen'],'Auftriebskraft = Kraft an der Luft − Kraft im Wasser.');
  sam('auf',1,'Hier spielt der Auftrieb eine Rolle. Sammle.',['Schiff','U-Boot','Schwimmring','Fisch','Eisberg'],[['Fahrrad','Es fährt auf festem Boden'],['Aufzug','Er wird am Seil gezogen'],['Nadel','Hier geht es um Druck']],'Auftrieb wirkt auf Körper in Flüssigkeiten und Gasen.');
  err('auf',2,'Ein Körper verdrängt 4 l Wasser und wiegt 50 N. Welche Zeile ist falsch?',['Auftriebskraft = 40 N','Gewichtskraft = 50 N','Auftriebskraft < Gewichtskraft','Der Körper steigt'],3,'Der Körper sinkt',['Der Körper schwebt','Der Körper schwimmt'],'Die Gewichtskraft ist größer, also sinkt er.');

  at(0,3);
  q(1,'Wodurch entsteht der Luftdruck?','durch die Gewichtskraft der Luft',['durch die Wärme der Sonne','durch die Bewegung der Wolken','durch die Drehung der Erde'],'Über uns liegt eine viele Kilometer hohe Schicht aus Luft.');
  q(1,'Womit misst man den Luftdruck?','Barometer',['Thermometer','Kraftmesser','Tachometer'],'Das Barometer zeigt den Luftdruck meist in Hektopascal (hPa) an.');
  q(1,'Wie groß ist der normale Luftdruck am Meer ungefähr?','1000 hPa',['10 hPa','100 hPa','10 000 hPa'],'Genau sind es 1013 hPa. Das ist rund 1 bar.');
  q(1,'Du steigst auf einen Berg. Was passiert mit dem Luftdruck?','Er sinkt',['Er steigt','Er bleibt gleich','Er verdoppelt sich'],'Weiter oben liegt weniger Luft über dir.');
  q(1,'Was zeigte Otto von Guericke mit den Magdeburger Halbkugeln?','die Kraft des Luftdrucks',['die Kraft der Magnete','die Schwere von Kupfer','die Stärke von Seilen'],'Er pumpte die Luft heraus. Selbst Pferde konnten die Kugeln kaum trennen.');
  q(2,'Ein Saugnapf hält an der Fliese. Wer drückt ihn fest?','der Luftdruck von außen',['die Luft unter dem Napf','ein Magnet im Napf','die Gewichtskraft'],'Unter dem Napf ist kaum Luft. Außen drückt die Luft ihn an die Wand.');
  q(2,'Warum steigt ein Heißluftballon?','Heiße Luft hat eine kleinere Dichte',['Heiße Luft hat eine größere Dichte','Der Korb ist aus leichtem Holz','Der Brenner drückt ihn nach oben'],'Die verdrängte kalte Luft wiegt mehr als die heiße Luft im Ballon samt Korb.');
  q(2,'Womit füllt man Luftballons, die von selbst nach oben steigen?','Helium',['Atemluft','Wasser','Kohlenstoffdioxid'],'Helium hat eine viel kleinere Dichte als Luft.');
  q(2,'Du trinkst mit dem Strohhalm. Was drückt das Getränk nach oben?','der Luftdruck auf das Getränk',['die Wärme des Mundes','der Auftrieb des Strohhalms','die Gewichtskraft des Glases'],'Im Mund sinkt der Druck. Der Luftdruck außen schiebt das Getränk hoch.');
  q(2,'Eine Chipstüte ist im Flugzeug praller als am Boden. Warum?','Der Luftdruck außen ist kleiner',['Der Luftdruck außen ist größer','Es kommt Luft in die Tüte','Die Chips werden größer'],'Der Druck in der Kabine ist kleiner als am Boden. Die Luft in der Tüte dehnt sich aus.');
  ord('hoehe',1,'Ordne nach dem Luftdruck. Der größte kommt zuerst.',['Strand an der Ostsee','Fichtelberg, 1215 m','Zugspitze, 2962 m','Mount Everest, 8849 m'],'Je höher, desto kleiner der Luftdruck.');
  sam('luft',1,'Was funktioniert nur mit Luftdruck? Sammle.',['Saugnapf','Strohhalm','Barometer','Magdeburger Halbkugeln','vakuumverpackter Käse'],[['Kompass','Er nutzt das Magnetfeld der Erde'],['Lupe','Sie bricht Licht'],['Batterie','Sie liefert elektrische Energie']],'Luftdruck presst den Saugnapf an und schiebt das Getränk durch den Halm.');
  err('luft',1,'Welche Aussage zum Luftdruck ist falsch?',['Er wirkt in alle Richtungen','Am Meer sind es rund 1000 hPa','Auf Bergen ist er größer','Man misst ihn mit dem Barometer'],2,'Auf Bergen ist er kleiner',['Auf Bergen ist er immer null','Auf Bergen ist er genauso groß'],'Weiter oben liegt weniger Luft darüber.');

  /* ===== 2 Thermische Energie und Klimaphysik ===== */
  at(1,0);
  q(1,'Was ist die thermische Energie eines Körpers?','Energie aller seiner Teilchen',['Energie seiner Höhe','Energie seines Lichts','Energie seiner Ladung'],'Man addiert die Bewegungs- und Lageenergie aller Teilchen.');
  q(1,'Ein Körper wird wärmer. Was machen seine Teilchen?','Sie bewegen sich schneller',['Sie bewegen sich langsamer','Sie werden größer','Sie werden mehr'],'Höhere Temperatur bedeutet heftigere Teilchenbewegung.');
  q(1,'Welche Temperatur ist der absolute Nullpunkt?','−273 °C',['0 °C','−100 °C','−18 °C'],'Kälter geht es nicht. Das sind 0 Kelvin.');
  q(1,'In welcher Einheit gibt man die absolute Temperatur an?','Kelvin',['Joule','Pascal','Celsius-Meter'],'Die Kelvinskala beginnt beim absoluten Nullpunkt.');
  q(1,'Welches Formelzeichen hat die Wärme?','Q',['T','m','c'],'Q ist die Wärme, T die Temperatur, m die Masse.');
  q(1,'Was ist Wärme in der Physik?','übertragene thermische Energie',['ein anderes Wort für Temperatur','eine Art von Stoff im Körper','die Bewegung der Luft im Raum'],'Wärme gibt an, wie viel thermische Energie von einem Körper zum anderen übergeht.');
  for(const c of [0,27,100,-73])q(c===0||c===100?1:2,`Wie viel Kelvin sind ${Z(c).replace('-','−')} °C?`,c+273+' K',fz(c+273,'K',c>0?c:173,273-c===c+273?100:273-c,c+373),`T = ϑ + 273: ${c<0?`−73 + 273`:`${c} + 273`} = ${c+273} K.`);
  for(const k of [293,373,263])q(k===373?1:2,`Wie viel Grad Celsius sind ${k} K?`,Z(k-273).replace('-','−')+' °C',[k+273+' °C',k+' °C',k-263+(k===273?1:0)+' °C'].map(x=>x.replace(/^0 /,'20 ')),`ϑ = T − 273: ${k} − 273 = ${Z(k-273).replace('-','−')} °C.`);
  q(2,'Welches Wasser hat mehr thermische Energie: 1 Tasse oder 1 Badewanne, beide mit 40 °C?','die Badewanne',['die Tasse','beide gleich viel','das kann man nie sagen'],'Gleiche Temperatur, aber viel mehr Teilchen.');
  q(2,'Die Temperatur steigt von 20 °C auf 50 °C. Wie groß ist die Änderung in Kelvin?','30 K',['303 K','70 K','323 K'],'Unterschiede sind in Kelvin und Grad Celsius gleich groß.');
  ord('kelvin',2,'Ordne nach der Temperatur. Die niedrigste kommt zuerst.',['0 K','−100 °C','0 °C','300 K','100 °C'],'0 K = −273 °C und 300 K = 27 °C.');
  err('kelvin',1,'Welche Zeile ist falsch?',['0 °C = 273 K','0 K = −273 °C','100 °C = 173 K','20 °C = 293 K'],2,'100 °C = 373 K',['100 °C = 100 K','100 °C = 273 K'],'100 + 273 = 373.');
  sam('therm',1,'Sammle alles, was zur thermischen Energie gehört.',['Einheit Joule','Bewegung der Teilchen','ändert sich durch Wärme','steigt mit der Temperatur'],[['Einheit Kelvin','Das ist die Einheit der Temperatur'],['Einheit Pascal','Das ist die Einheit des Drucks'],['hängt von der Farbe ab','Die Farbe spielt keine Rolle']],'Energie misst man in Joule, Temperatur in Kelvin oder Grad Celsius.');

  at(1,1);
  q(1,'Mit welcher Gleichung berechnet man die Wärme beim Erwärmen?','Q = m · c · ΔT',['Q = m : c · ΔT','Q = m + c + ΔT','Q = F : A'],'Masse mal spezifische Wärmekapazität mal Temperaturänderung.');
  q(1,'Was bedeutet ΔT?','Temperaturänderung',['Endtemperatur','Anfangstemperatur','Schmelztemperatur'],'Δ (Delta) steht für eine Änderung: Ende minus Anfang.');
  q(1,'Was gibt die spezifische Wärmekapazität c an?','Energie für 1 kg und 1 K',['Energie für 1 Stunde','höchste Temperatur des Stoffs','Masse von einem Liter'],'Wasser: 4,2 kJ je Kilogramm und Kelvin.');
  q(1,'Doppelt so viel Wasser soll gleich stark erwärmt werden. Wie viel Energie braucht man?','doppelt so viel',['halb so viel','gleich viel','viermal so viel'],'Die Wärme ist proportional zur Masse.');
  q(1,'Warum ist Wasser gut für Heizungen geeignet?','Es speichert viel Energie',['Es wird sehr schnell heiß','Es leitet Strom gut','Es ist sehr leicht'],'Wasser hat eine große spezifische Wärmekapazität.');
  q(2,'Am Strand ist der Sand heiß, das Meer kühl. Warum?','Sand hat ein kleineres c',['Sand hat ein größeres c','Sand liegt höher','Wasser spiegelt die Wärme'],'Sand braucht für 1 K weniger Energie als Wasser und wird deshalb schneller heiß.');
  const wh=(m,T)=>Math.round(4.2*m*T*10)/10;
  for(const [m,T,W] of [[1,10,[10,21,42,63,84,420]],[2,10,[20,42,84,126,168,210]],[1,20,[21,42,63,84,105,126]],[2,20,[40,84,126,168,210,252]],[1,50,[50,105,168,210,252,294]],[.5,20,[10,21,42,63,84,105]]])q(T===10||m===1&&T===20?1:2,`Wasser: 4,2 kJ je Kilogramm und Kelvin. Wie viel Energie erwärmt ${Z(m)} kg Wasser um ${T} K?`,Z(wh(m,T))+' kJ',fz(wh(m,T),'kJ',m*T,wh(m,T)/2,wh(m,T)*2),`Q = m · c · ΔT = ${Z(m)} · 4,2 · ${T} = ${Z(wh(m,T))} kJ.`,{v:{a:'heiz',W,e:'kJ',r:wh(m,T),m,T}});
  q(2,'1 kg Wasser wird von 20 °C auf 30 °C erwärmt. Wie groß ist ΔT?','10 K',['50 K','30 K','20 K'],'ΔT = 30 − 20 = 10.');
  q(2,'Eisen: 0,45 kJ je Kilogramm und Kelvin. Wie viel Energie erwärmt 2 kg Eisen um 10 K?','9 kJ',['90 kJ','4,5 kJ','20 kJ'],'Q = 2 · 0,45 · 10 = 9 kJ.');
  q(2,'Sand hat c = 0,8, Wasser c = 4,2 kJ/(kg · K). Beide bekommen gleich viel Energie, je 1 kg. Was wird wärmer?','der Sand',['das Wasser','beide gleich','keins von beiden'],'Ein kleineres c bedeutet: Dieselbe Energie bewirkt eine größere Temperaturänderung.');
  ord('waerme',2,'2 kg Wasser von 20 °C auf 60 °C: Ordne die Rechenschritte.',['ΔT = 60 − 20 = 40 K','Q = m · c · ΔT','Q = 2 · 4,2 · 40','Q = 336 kJ'],'Erst die Temperaturänderung, dann die Gleichung, dann die Werte.');
  err('waerme',2,'1 kg Wasser von 10 °C auf 30 °C: Welche Zeile ist falsch?',['c = 4,2 kJ/(kg · K)','ΔT = 30 K','Q = m · c · ΔT','Q = 84 kJ'],1,'ΔT = 20 K',['ΔT = 40 K','ΔT = 10 K'],'ΔT = 30 − 10 = 20 K. Q = 1 · 4,2 · 20 = 84 kJ.');
  sam('waerme',1,'Wovon hängt die Wärme beim Erwärmen ab? Sammle.',['Masse','Temperaturänderung','Stoff des Körpers'],[['Farbe des Topfs','Sie steht nicht in der Gleichung'],['Höhe über dem Boden','Sie gehört zur Lageenergie'],['Form des Körpers','Sie steht nicht in der Gleichung']],'Q = m · c · ΔT.');

  at(1,2);
  q(1,'Eis schmilzt. Was passiert dabei mit der Temperatur?','Sie bleibt gleich',['Sie steigt schnell','Sie sinkt schnell','Sie steigt langsam'],'Die Energie löst die Teilchen aus ihren festen Plätzen. Erst danach steigt die Temperatur weiter.');
  q(1,'Wie heißt die Energie, die zum Schmelzen nötig ist?','Schmelzwärme',['Siedewärme','Reibungswärme','Körperwärme'],'Sie gehört zu den Umwandlungswärmen.');
  q(1,'Wie heißt die Energie, die zum Verdampfen nötig ist?','Verdampfungswärme',['Schmelzwärme','Erstarrungswärme','Leuchtwärme'],'Bei Wasser ist sie viel größer als die Schmelzwärme.');
  q(1,'Wasser gefriert zu Eis. Was passiert mit der Energie?','Sie wird abgegeben',['Sie wird aufgenommen','Sie verschwindet','Sie verdoppelt sich'],'Beim Erstarren wird genauso viel Energie frei, wie beim Schmelzen nötig ist.');
  q(1,'Warum ist dir kalt, wenn du nass aus dem Wasser kommst?','Verdunsten entzieht Wärme',['Wasser erzeugt Kälte','Luft ist immer kälter als Wasser','Die Haut leitet Strom'],'Zum Verdunsten braucht das Wasser Energie. Es nimmt sie von deiner Haut.');
  const DU=diaSvg('t in min','ϑ in °C',10,40,2,20,[['',[[0,-20],[2,0],[6,0],[10,40]]]],-20);
  q(1,'Eis wird gleichmäßig erwärmt. Bei welcher Temperatur schmilzt es laut Diagramm?','0 °C',['−20 °C','20 °C','40 °C'],'Dort verläuft die Linie waagerecht: Die Temperatur bleibt beim Schmelzen gleich.',{svg:DU});
  q(2,'Eis wird gleichmäßig erwärmt. Wie lange dauert das Schmelzen laut Diagramm?','4 min',['2 min','6 min','10 min'],'Die Linie ist von 2 min bis 6 min waagerecht. 6 − 2 = 4.',{svg:DU});
  for(const [m,c] of [[2,334],[3,334],[.5,334]])q(2,`Zum Schmelzen von 1 kg Eis bei 0 °C braucht man 334 kJ. Wie viel sind es bei ${Z(m)} kg?`,Z(m*c)+' kJ',fz(m*c,'kJ',c,c+m,Math.round(c/m)),`${Z(m)} · 334 kJ = ${Z(m*c)} kJ.`);
  q(2,'Womit kühlst du ein Getränk besser: 100 g Eis mit 0 °C oder 100 g Wasser mit 0 °C?','mit dem Eis',['mit dem Wasser','beide gleich gut','keins kühlt'],'Das Eis nimmt zum Schmelzen zusätzlich viel Energie auf.');
  const zu=(S,D,w)=>w<S?'fest':w>D?'gasförmig':'flüssig';
  for(const [n,S,D,z,W,r] of [['Blei',327,1749,'flüssig',[20,100,200,300,600,2000],600],['Aluminium',660,2470,'fest',[400,700,900,1500,2000,2600],400],['Alkohol',-114,78,'gasförmig',[-120,-50,0,20,60,90],90],['Zinn',232,2602,'flüssig',[20,100,150,200,900,3000],900]])q(2,`${n} schmilzt bei ${Z(S).replace('-','−')} °C und siedet bei ${D} °C. Bei welcher Temperatur ${n===`Alkohol`?`ist er`:`ist es`} ${z}?`,phZ(r).replace('-','−')+' °C',W.filter(w=>w!==r&&zu(S,D,w)!==z).slice(-3).map(w=>phZ(w).replace('-','−')+' °C'),`Unter ${Z(S).replace('-','−')} °C fest, über ${D} °C gasförmig, dazwischen flüssig.`,{v:{a:'stoff',W,e:'°C',r,n,S,D,z}});
  ord('eis',1,'Eis aus dem Gefrierfach wird erhitzt. Ordne, was passiert.',['Eis erwärmt sich bis 0 °C','Eis schmilzt','Wasser erwärmt sich bis 100 °C','Wasser siedet'],'Beim Schmelzen und beim Sieden bleibt die Temperatur gleich.');
  sam('zuf',2,'Bei welchen Vorgängen muss Energie zugeführt werden? Sammle.',['Schmelzen','Sieden','Verdunsten','Erwärmen'],[['Erstarren','Hier wird Energie frei'],['Kondensieren','Hier wird Energie frei'],['Abkühlen','Hier wird Energie abgegeben']],'Auf dem Weg von fest zu gasförmig braucht man Energie, zurück wird sie frei.');
  err('eis',2,'Welche Aussage ist falsch?',['Schmelzen braucht Energie','Beim Schmelzen steigt die Temperatur','Erstarren gibt Energie ab','Wasser siedet bei 100 °C'],1,'Beim Schmelzen bleibt die Temperatur gleich',['Beim Schmelzen sinkt die Temperatur','Beim Schmelzen steigt sie sprunghaft'],'Die Energie steckt in der Umwandlung, nicht in der Temperatur.');

  at(1,3);
  q(1,'Welche drei Arten der Wärmeübertragung gibt es?','Leitung, Strömung, Strahlung',['Druck, Zug, Reibung','Leitung, Spannung, Strom','Schmelzen, Sieden, Verdunsten'],'Alle drei übertragen thermische Energie.');
  q(1,'Ein Metalllöffel in heißer Suppe wird am Griff warm. Welche Art ist das?','Wärmeleitung',['Wärmeströmung','Wärmestrahlung','Verdunstung'],'Die Teilchen stoßen ihre Nachbarn an. Der Stoff selbst wandert nicht.');
  q(1,'Warme Luft steigt über der Heizung auf. Welche Art ist das?','Wärmeströmung',['Wärmeleitung','Wärmestrahlung','Kondensation'],'Die erwärmte Luft bewegt sich und nimmt ihre Energie mit.');
  q(1,'Wie kommt die Energie der Sonne zur Erde?','Wärmestrahlung',['Wärmeleitung','Wärmeströmung','Reibung'],'Im Weltall gibt es fast keine Teilchen. Strahlung braucht keinen Stoff.');
  q(1,'In welche Richtung geht Wärme von selbst über?','von warm nach kalt',['von kalt nach warm','immer nach oben','immer nach unten'],'Ein heißer Körper kühlt ab, ein kalter wird wärmer.');
  q(1,'Welcher Stoff leitet Wärme gut?','Kupfer',['Holz','Styropor','Luft'],'Metalle sind gute Wärmeleiter.');
  q(1,'Warum hält eine Daunenjacke warm?','Luft leitet Wärme schlecht',['Federn erzeugen Wärme','Luft leitet Wärme gut','Daunen strahlen Licht ab'],'Die eingeschlossene Luft dämmt.');
  q(1,'Warum haben Töpfe oft Griffe aus Kunststoff?','Kunststoff leitet Wärme schlecht',['Kunststoff leitet Wärme gut','Kunststoff ist schwerer','Kunststoff speichert Strom'],'So bleibt der Griff kühl.');
  q(2,'Warum ist zwischen den Wänden einer Thermoskanne ein Vakuum?','keine Leitung, keine Strömung',['damit sie leichter ist','damit sie besser strahlt','damit sie nicht zerbricht'],'Ohne Teilchen gibt es weder Wärmeleitung noch Wärmeströmung.');
  q(2,'Ein schwarzes und ein weißes Auto stehen in der Sonne. Welches wird heißer?','das schwarze',['das weiße','beide gleich','keins von beiden'],'Dunkle Flächen nehmen mehr Strahlung auf.');
  q(2,'Metall fühlt sich kälter an als Holz, obwohl beide 20 °C haben. Warum?','Metall leitet Wärme schneller weg',['Metall hat eine kleinere Temperatur','Holz erzeugt selbst etwas Wärme','Metall strahlt Kälte ab'],'Aus der Hand fließt mehr Wärme ins Metall als ins Holz.');
  sam('leit',1,'Sammle alle schlechten Wärmeleiter.',['Holz','Styropor','Luft','Wolle','Kunststoff'],[['Kupfer','Metalle leiten Wärme gut'],['Aluminium','Metalle leiten Wärme gut'],['Silber','Metalle leiten Wärme gut']],'Schlechte Wärmeleiter nutzt man zum Dämmen.');
  sam('stroem',2,'Sammle alle Beispiele für Wärmeströmung.',['Warmwasserheizung','Golfstrom','Föhn','aufsteigende warme Luft'],[['Löffel in heißer Suppe','Das ist Wärmeleitung'],['Sonne auf der Haut','Das ist Wärmestrahlung'],['heiße Herdplatte berühren','Das ist Wärmeleitung']],'Bei der Strömung bewegt sich ein erwärmter Stoff.');
  ord('heiz',2,'Wie kommt die Energie vom Heizkessel in dein Zimmer? Ordne.',['Kessel erwärmt das Wasser','Pumpe bewegt heißes Wasser','Wärme geht durch das Metall nach außen','Luft am Heizkörper erwärmt sich','Warme Luft steigt auf'],'Strömung im Rohr, Leitung durch das Metall, Strömung im Zimmer.');

  at(1,4);
  q(1,'Was hält den Strahlungshaushalt der Erde im Gleichgewicht?','Einstrahlung = Abstrahlung',['Einstrahlung ohne Abstrahlung','Abstrahlung ohne Einstrahlung','Tag und Nacht gleich lang'],'Nimmt die Erde so viel Energie auf, wie sie abgibt, bleibt die mittlere Temperatur gleich.');
  q(1,'Welches Gas verstärkt den Treibhauseffekt, wenn man Kohle verbrennt?','Kohlenstoffdioxid',['Sauerstoff','Stickstoff','Helium'],'CO₂ nimmt einen Teil der Wärmestrahlung der Erde auf.');
  q(1,'Was machen Treibhausgase mit der Wärmestrahlung der Erde?','Sie nehmen sie teilweise auf',['Sie lassen sie ganz durch','Sie machen daraus Licht','Sie verstärken die Sonne'],'Einen Teil strahlen sie zur Erde zurück. Dadurch wird es wärmer.');
  q(1,'Ohne den natürlichen Treibhauseffekt wäre es auf der Erde …','viel kälter',['viel wärmer','genauso warm','immer dunkel'],'Die mittlere Temperatur läge bei etwa −18 °C statt bei etwa 15 °C.');
  q(1,'Was bedeutet „anthropogener Treibhauseffekt“?','vom Menschen verursacht',['von Vulkanen verursacht','von der Sonne verursacht','nur in Gewächshäusern'],'Zum Beispiel durch das Verbrennen von Kohle, Öl und Gas.');
  q(1,'Welche Fläche wirft am meisten Sonnenlicht zurück?','frischer Schnee',['dunkler Wald','offenes Meer','Asphalt'],'Helle Flächen haben ein großes Rückstrahlvermögen (Albedo).');
  q(2,'Meereis schmilzt, dunkles Wasser wird sichtbar. Was ist die Folge?','Es wird noch wärmer',['Es wird wieder kälter','Es ändert sich nichts','Es entsteht mehr Schnee'],'Wasser nimmt mehr Strahlung auf als Eis. Der Vorgang verstärkt sich selbst.');
  q(2,'Ohne Treibhauseffekt wären es −18 °C, mit ihm sind es etwa 15 °C. Wie groß ist der Unterschied?','33 K',['3 K','18 K','15 K'],'Von −18 bis 0 sind es 18, bis 15 noch einmal 15: zusammen 33.');
  q(2,'Welche Strahlung gibt die Erdoberfläche vor allem ab?','Wärmestrahlung (Infrarot)',['sichtbares Licht','Röntgenstrahlung','Schall'],'Diese Strahlung wird von Treibhausgasen teilweise aufgenommen.');
  q(2,'Was ist ein Kippelement im Klimasystem?','ändert sich ab einer Grenze stark',['ändert sich niemals','schwankt jeden Tag gleich','ist nur eine Wetterkarte'],'Beispiele sind das Grönlandeis oder der Amazonas-Regenwald.');
  sam('gas',1,'Sammle alle Treibhausgase.',['Kohlenstoffdioxid','Methan','Wasserdampf','Lachgas'],[['Sauerstoff','Er nimmt kaum Wärmestrahlung auf'],['Stickstoff','Er nimmt kaum Wärmestrahlung auf'],['Helium','Es nimmt kaum Wärmestrahlung auf']],'Treibhausgase nehmen Wärmestrahlung auf.');
  sam('klima',2,'Was verringert den Ausstoß von CO₂? Sammle.',['Fahrrad statt Auto','Häuser dämmen','Strom aus Windkraft','weniger wegwerfen'],[['mehr Kohle verbrennen','Dabei entsteht CO₂'],['kurze Strecken fliegen','Flugzeuge stoßen viel CO₂ aus'],['Fenster ständig kippen','Dann heizt man mehr']],'Weniger verbrennen heißt weniger CO₂.');
  ord('treib',2,'Wie funktioniert der Treibhauseffekt? Ordne.',['Sonnenlicht trifft auf die Erde','Der Boden erwärmt sich','Der Boden sendet Wärmestrahlung aus','Treibhausgase nehmen sie auf','Ein Teil strahlt zur Erde zurück'],'So bleibt mehr Energie in der Nähe der Erde.');
  err('treib',1,'Welche Aussage ist falsch?',['CO₂ ist ein Treibhausgas','Schnee wirft viel Licht zurück','Sauerstoff ist das wichtigste Treibhausgas','Kohle verbrennen erzeugt CO₂'],2,'Sauerstoff ist kein Treibhausgas',['Sauerstoff ist das einzige Treibhausgas','Sauerstoff kühlt die Erde ab'],'Wichtige Treibhausgase sind Wasserdampf, CO₂ und Methan.');

  /* ===== 3 Eigenschaften elektrischer Bauelemente ===== */
  at(2,0);
  q(1,'Wie berechnet man den elektrischen Widerstand?','R = U : I',['R = U · I','R = I : U','R = U + I'],'Widerstand = Spannung geteilt durch Stromstärke.');
  q(1,'In welcher Einheit gibt man den Widerstand an?','Ohm',['Volt','Ampere','Watt'],'Das Zeichen ist Ω (Omega).');
  q(1,'Welches Formelzeichen hat der Widerstand?','R',['U','I','P'],'U ist die Spannung, I die Stromstärke, P die Leistung.');
  q(1,'Gleiche Spannung, größerer Widerstand: Was passiert mit der Stromstärke?','Sie wird kleiner',['Sie wird größer','Sie bleibt gleich','Sie schwankt'],'Der Widerstand hemmt den Strom.');
  q(1,'Warum hat ein Metalldraht einen Widerstand?','Elektronen stoßen an Teilchen',['Elektronen werden verbraucht','Der Draht ist zu schwer','Im Draht ist Luft'],'Die wandernden Elektronen stoßen mit den schwingenden Metallteilchen zusammen.');
  q(1,'Was brauchst du, um einen Widerstand zu bestimmen?','Spannung und Stromstärke',['Masse und Volumen','Kraft und Weg','Zeit und Temperatur'],'R = U : I.');
  for(const [U,I,W] of [[12,2,[2,6,10,14,24,48]],[6,2,[2,3,4,8,12,24]],[12,.5,[6,12,24,36,48,60]],[24,2,[12,22,24,26,48,96]],[10,.1,[1,10,50,100,200,500]],[9,.3,[3,9,27,30,60,90]]])q(I===2?1:2,`An einer Spannung von ${U} V sollen genau ${Z(I)} A fließen. Welcher Widerstand passt?`,Z(U/I)+' Ω',fz(U/I,'Ω',U*I,U-I,U+I),`R = U : I = ${U} V : ${Z(I)} A = ${Z(U/I)} Ω.`,{v:{a:'ohm',W,e:'Ω',r:Math.round(U/I),U,I}});
  for(const [R_,I] of [[10,2],[50,.2]])q(2,`Durch einen Widerstand von ${R_} Ω fließen ${Z(I)} A. Welche Spannung liegt an?`,R_*I+' V',fz(R_*I,'V',R_/I,R_+I,R_*10),`U = R · I = ${R_} Ω · ${Z(I)} A = ${R_*I} V.`);
  for(const [U,R_] of [[12,6],[230,115],[9,90]])q(2,`Ein Widerstand von ${R_} Ω liegt an ${U} V. Wie groß ist die Stromstärke?`,Z(U/R_)+' A',fz(U/R_,'A',U*R_,Math.abs(U-R_),R_/U===U/R_?1:Math.round(R_/U*10)/10),`I = U : R = ${U} V : ${R_} Ω = ${Z(U/R_)} A.`);
  sam('wid',1,'Sammle alles, was zum Widerstand gehört.',['Einheit Ohm','Formelzeichen R','R = U : I','hemmt den Strom'],[['Einheit Ampere','Das ist die Einheit der Stromstärke'],['Formelzeichen U','Das ist die Spannung'],['R = U · I','Teilen, nicht malnehmen']],'Widerstand: Wie stark ein Bauteil den Strom hemmt.');
  ord('wid',2,'So bestimmst du einen Widerstand. Ordne die Schritte.',['Stromkreis mit Messgeräten aufbauen','Spannung einstellen und ablesen','Stromstärke ablesen','R = U : I berechnen'],'Erst messen, dann teilen.');
  err('wid',2,'Widerstand berechnen: Welche Zeile ist falsch?',['U = 20 V und I = 4 A','R = U · I','20 : 4 = 5','R = 5 Ω'],1,'R = U : I',['R = I : U','R = U − I'],'Spannung geteilt durch Stromstärke.');

  at(2,1);
  q(1,'Ein Draht wird doppelt so lang. Was passiert mit seinem Widerstand?','Er verdoppelt sich',['Er halbiert sich','Er bleibt gleich','Er vervierfacht sich'],'Die Elektronen müssen durch doppelt so viel Metall.');
  q(1,'Ein Draht bekommt die doppelte Querschnittsfläche. Was passiert mit seinem Widerstand?','Er halbiert sich',['Er verdoppelt sich','Er bleibt gleich','Er vervierfacht sich'],'Es ist mehr Platz für die Elektronen.');
  q(1,'Welche Gleichung ist das Widerstandsgesetz?','R = ϱ · l : A',['R = ϱ · A : l','R = l · A','R = ϱ + l + A'],'Länge l oben, Querschnittsfläche A unten. ϱ hängt vom Stoff ab.');
  q(1,'Welcher Draht hat den kleinsten Widerstand?','kurz und dick',['lang und dünn','kurz und dünn','lang und dick'],'Kleine Länge und große Fläche: kleiner Widerstand.');
  q(1,'Welcher Draht hat den größten Widerstand?','lang und dünn',['kurz und dick','kurz und dünn','lang und dick'],'Große Länge und kleine Fläche: großer Widerstand.');
  q(1,'Warum nimmt man für Leitungen meist Kupfer?','Es hat einen kleinen Widerstand',['Es hat einen großen Widerstand','Es ist ein Isolator','Es ist sehr leicht'],'So geht wenig Energie als Wärme verloren.');
  q(1,'Was bedeutet ϱ im Widerstandsgesetz?','spezifischer Widerstand',['Dichte des Drahts','Länge des Drahts','Spannung am Draht'],'Vorsicht: Die Dichte hat dasselbe Zeichen. Hier geht es um eine Stoffeigenschaft für den Strom.');
  for(const [l,A] of [[2,.5],[10,.5],[4,1]])q(2,`Konstantan: ϱ = 0,5 Ω · mm²/m. Der Draht ist ${l} m lang und hat ${Z(A)} mm². Wie groß ist R?`,Z(.5*l/A)+' Ω',fz(.5*l/A,'Ω',.5*l*A,l/A===.5*l/A?1:l/A,l+A),`R = ϱ · l : A = 0,5 · ${l} : ${Z(A)} = ${Z(.5*l/A)} Ω.`);
  q(2,'Ein 1 m langer Draht hat 5 Ω. Welchen Widerstand haben 3 m davon?','15 Ω',['5 Ω','8 Ω','1,7 Ω'],'Dreifache Länge, dreifacher Widerstand.');
  q(2,'Ein Draht mit 1 mm² hat 12 Ω. Welchen Widerstand hat ein gleich langer Draht mit 3 mm²?','4 Ω',['36 Ω','15 Ω','9 Ω'],'Dreifache Fläche, ein Drittel des Widerstands: 12 : 3 = 4.');
  ord('draht',2,'Alle Drähte sind aus Kupfer. Ordne nach dem Widerstand, der kleinste zuerst.',['1 m lang, 2 mm² dick','1 m lang, 1 mm² dick','2 m lang, 1 mm² dick','4 m lang, 1 mm² dick'],'Länger heißt größerer, dicker heißt kleinerer Widerstand.');
  ord('stoff',2,'Ordne nach dem spezifischen Widerstand. Der kleinste kommt zuerst.',['Kupfer 0,017','Aluminium 0,028','Eisen 0,10','Konstantan 0,50'],'Die Werte stehen in Ω · mm²/m in der Formelsammlung.');
  sam('draht',1,'Wovon hängt der Widerstand eines Drahts ab? Sammle.',['Länge','Querschnittsfläche','Material','Temperatur'],[['Farbe der Hülle','Sie hat keinen Einfluss'],['Preis','Er hat keinen Einfluss'],['Hersteller','Er steht in keiner Gleichung']],'R = ϱ · l : A. Bei Metallen steigt er auch mit der Temperatur.');
  err('draht',2,'Welche Zeile ist falsch?',['doppelte Länge: doppelter Widerstand','doppelte Fläche: doppelter Widerstand','R = ϱ · l : A','ϱ hängt vom Stoff ab'],1,'doppelte Fläche: halber Widerstand',['doppelte Fläche: gleicher Widerstand','doppelte Fläche: vierfacher Widerstand'],'Die Fläche steht in der Gleichung unten.');

  at(2,2);
  q(1,'Was besagt das Ohmsche Gesetz?','I ist proportional zu U',['I ist immer gleich groß','I wird kleiner, wenn U steigt','I hängt nur von der Zeit ab'],'Bei gleicher Temperatur: doppelte Spannung, doppelte Stromstärke.');
  q(1,'Wie sieht die I-U-Kennlinie eines Ohmschen Bauelements aus?','Gerade durch den Ursprung',['ein Kreis','eine waagerechte Linie','eine Zickzacklinie'],'Proportionale Größen ergeben eine Gerade durch den Ursprung.');
  q(1,'Unter welcher Bedingung gilt das Ohmsche Gesetz?','Temperatur bleibt gleich',['Spannung bleibt gleich','Draht ist sehr dick','Strom ist ausgeschaltet'],'Wird ein Metalldraht heiß, ändert sich sein Widerstand.');
  q(1,'Ein Metalldraht wird heißer. Was passiert mit seinem Widerstand?','Er steigt',['Er sinkt','Er bleibt gleich','Er wird null'],'Die Teilchen schwingen stärker und behindern die Elektronen mehr.');
  q(1,'Ein Heißleiter wird erwärmt. Was passiert mit seinem Widerstand?','Er sinkt',['Er steigt','Er bleibt gleich','Er verdoppelt sich'],'Heißleiter leiten im heißen Zustand besser. Sie bestehen aus Halbleitern.');
  q(1,'Was ist ein Kaltleiter?','leitet kalt besser als heiß',['leitet heiß besser als kalt','leitet nur bei 0 °C','leitet überhaupt nicht'],'Dazu gehören Metalle: Mit der Temperatur steigt der Widerstand.');
  q(1,'Was ist Supraleitung?','Widerstand wird null',['Widerstand wird riesig','Strom wird sichtbar','Draht wird flüssig'],'Manche Stoffe verlieren bei sehr tiefen Temperaturen ihren Widerstand.');
  const KE=diaSvg('U in V','I in A',12,1.2,2,.4,[['A',[[0,0],[12,1.2]]],['B',[[0,0],[12,.6]]]]),KL=diaSvg('U in V','I in A',12,1.2,2,.4,[['',[[0,0],[1,.25],[2,.42],[4,.62],[6,.77],[9,.92],[12,1.02]]]]);
  q(2,'Welches Bauelement hat den größeren Widerstand?','B',['A','beide gleich','keins von beiden'],'Bei gleicher Spannung fließt durch B weniger Strom.',{svg:KE});
  q(2,'Wie groß ist der Widerstand von A? Lies bei 12 V ab.','10 Ω',['12 Ω','1,2 Ω','20 Ω'],'Bei 12 V fließen 1,2 A: R = 12 : 1,2 = 10 Ω.',{svg:KE});
  q(2,'Zu welchem Bauelement passt diese Kennlinie?','Glühlampe',['Konstantandraht','Isolator','offener Schalter'],'Die Kurve wird flacher: Der Glühdraht wird heiß und sein Widerstand steigt.',{svg:KL});
  q(2,'An 4 V fließen 0,2 A durch einen Konstantandraht. Wie viel sind es bei 8 V?','0,4 A',['0,2 A','0,1 A','0,8 A'],'Doppelte Spannung, doppelte Stromstärke.');
  sam('ohm',2,'Welche Messwerte passen zu einem Widerstand von 10 Ω? Sammle.',['5 V und 0,5 A','10 V und 1 A','20 V und 2 A','2 V und 0,2 A'],[['10 V und 2 A','Das sind 5 Ω'],['5 V und 1 A','Das sind 5 Ω'],['20 V und 1 A','Das sind 20 Ω']],'R = U : I.');
  ord('kenn',2,'So nimmst du eine Kennlinie auf. Ordne die Schritte.',['Schaltung mit Messgeräten aufbauen','Spannung schrittweise erhöhen','jedes Mal die Stromstärke notieren','Wertepaare ins Diagramm eintragen','Punkte zu einer Linie verbinden'],'Messen, notieren, zeichnen.');
  err('ohm',1,'Konstantandraht: Welche Messung passt nicht zu den anderen?',['2 V: 0,1 A','4 V: 0,2 A','6 V: 0,5 A','8 V: 0,4 A'],2,'6 V: 0,3 A',['6 V: 0,2 A','6 V: 0,6 A'],'Je 2 V mehr kommen 0,1 A dazu.');

  at(2,3);
  q(1,'Wie berechnet man die elektrische Leistung?','P = U · I',['P = U : I','P = I : U','P = U + I'],'Leistung = Spannung mal Stromstärke. Einheit: Watt.');
  q(1,'Wie berechnet man die elektrische Energie?','E = U · I · t',['E = U : I','E = U · I : t','E = I : t'],'Leistung mal Zeit: E = P · t.');
  q(1,'Was misst der Stromzähler im Haus?','elektrische Energie in kWh',['Spannung in Volt','Widerstand in Ohm','Stromstärke in Ampere'],'1 kWh ist die Energie, die ein Gerät mit 1000 W in einer Stunde umwandelt.');
  q(1,'Was steht auf dem Typenschild eines Geräts?','Spannung und Leistung',['Länge und Masse','Druck und Kraft','Zeit und Weg'],'Zum Beispiel: 230 V, 2000 W.');
  q(1,'Welche Spannung liegt an einer Steckdose?','230 V',['12 V','24 V','1000 V'],'Diese Spannung ist lebensgefährlich.');
  q(1,'Was macht eine Sicherung bei zu großer Stromstärke?','Sie unterbricht den Stromkreis',['Sie erhöht die Spannung','Sie speichert den Strom','Sie macht das Licht heller'],'So werden Leitungen nicht zu heiß.');
  q(1,'Was bedeutet Entwertung von Energie?','Sie ist schlechter nutzbar',['Sie ist verschwunden','Sie wird mehr','Sie wird billiger'],'Oft wird Energie zu Wärme, die sich in der Umgebung verteilt.');
  q(2,'Warum darfst du ein defektes Elektrogerät nicht selbst öffnen?','Gefahr durch Strom',['Es wird dann lauter','Es verliert Farbe','Es wird zu leicht'],'Netzspannung ist lebensgefährlich. Das ist Arbeit für Fachleute.');
  for(const [U,I] of [[230,2],[12,3],[5,2],[230,10]])q(U<100?1:2,`Ein Gerät läuft mit ${U} V und ${I} A. Wie groß ist die Leistung?`,U*I+' W',fz(U*I,'W',U/I%1?U-I:U/I,U+I,U*I/10),`P = U · I = ${U} V · ${I} A = ${U*I} W.`);
  for(const [P,U] of [[1150,230],[60,12],[2300,230]])q(2,`Auf dem Typenschild stehen ${P} W und ${U} V. Wie groß ist die Stromstärke?`,P/U+' A',fz(P/U,'A',P-U,U/P<.5?P/U*10:1,P/U+2),`I = P : U = ${P} W : ${U} V = ${P/U} A.`);
  for(const [P,t,n] of [[2,3,'Eine Heizung'],[1,5,'Ein Herd'],[.1,10,'Ein Fernseher'],[2,.5,'Ein Backofen']])q(P>=1&&t>=1?1:2,`${n} mit ${Z(P)} kW läuft ${Z(t)} h. Wie viel Energie ist das?`,Z(P*t)+' kWh',fz(P*t,'kWh',P+t,P/t%1&&P/t<.1?10:Math.round(P/t*10)/10,P*t*10),`E = P · t = ${Z(P)} kW · ${Z(t)} h = ${Z(P*t)} kWh.`);
  q(2,'1 kWh kostet 40 ct. Wie teuer sind 5 kWh?','2 €',['8 €','0,45 €','20 €'],'5 · 40 ct = 200 ct = 2 €.');
  q(2,'Ein Gerät nimmt 100 J auf und gibt 80 J als nutzbare Energie ab. Wie groß ist der Wirkungsgrad?','80 %',['20 %','100 %','180 %'],'80 J von 100 J sind nutzbar.');
  sam('spar',1,'Was spart im Haushalt elektrische Energie? Sammle.',['LED statt Glühlampe','Deckel auf den Topf','Standby ausschalten','volle Waschmaschine'],[['Licht brennen lassen','Das kostet Energie'],['Kühlschrank offen lassen','Er muss dann mehr kühlen'],['halbvolle Spülmaschine','Sie braucht fast genauso viel Energie']],'Weniger Leistung oder weniger Zeit bedeutet weniger Energie.');
  sam('schutz',1,'Sammle alles, was vor Gefahren durch Strom schützt.',['Sicherung','FI-Schutzschalter','Isolierung am Kabel','Schutzleiter','Kindersicherung'],[['nasse Hände','Wasser erhöht die Gefahr'],['kaputtes Kabel','Hier kann man Leiter berühren'],['Drachen an der Leitung','Das ist lebensgefährlich']],'Schutzmaßnahmen verhindern, dass Strom durch den Körper fließt.');
  ord('leist',1,'Ordne nach der Leistung. Die kleinste kommt zuerst.',['LED-Lampe','Laptop','Staubsauger','Elektroherd'],'Etwa 8 W, 50 W, 800 W und mehrere Tausend Watt.');
  ord('kwh',2,'Fernseher, 100 W, 10 h: Ordne die Rechenschritte zu den Kosten.',['100 W = 0,1 kW','E = P · t','E = 0,1 kW · 10 h = 1 kWh','1 kWh · 40 ct = 40 ct'],'Erst umrechnen, dann Energie, dann Kosten.');
  err('leist',2,'Ein Föhn: 230 V, 5 A, 2 h. Welche Zeile ist falsch?',['P = U · I','P = 1150 W','P = 1,15 kW','E = P : t'],3,'E = P · t',['E = t : P','E = P + t'],'E = 1,15 kW · 2 h = 2,3 kWh.');

  const STEIN=[[0,0,'Drücke',[[500,'500 Pa'],[1000,'1 kPa'],[3000,'3000 Pa'],[10000,'10 kPa'],[50000,'50 kPa'],[100000,'1 bar'],[250000,'2,5 bar']]],[1,0,'Temperaturen',[[0,'0 K'],[173,'−100 °C'],[273,'0 °C'],[293,'20 °C'],[310,'310 K'],[373,'100 °C'],[500,'500 K']]],[2,0,'Widerstände',[[5,'5 Ω'],[50,'50 Ω'],[300,'300 Ω'],[1000,'1 kΩ'],[1500,'1500 Ω'],[2200,'2,2 kΩ'],[10000,'10 kΩ']]],[2,3,'Leistungen',[[8,'8 W'],[60,'60 W'],[500,'500 W'],[1000,'1 kW'],[1200,'1200 W'],[2000,'2 kW'],[7000,'7 kW']]]],
    PAAR=[[0,2,10,'N',s=>`Zwei Schwimmkörper tragen zusammen. Ihr Auftrieb soll ${s} sein.`,'Auftriebskräfte in gleicher Richtung addiert man.'],[1,1,42,'kJ',s=>`Wasser wird in zwei Schritten erwärmt. Zusammen sollen es ${s} sein.`,'Energien addiert man.'],[2,3,100,'W',s=>`Zwei Geräte laufen gleichzeitig. Zusammen sollen es ${s} sein.`,'Die Leistungen aller Geräte addieren sich.']];
  paket({id:'physik8',k:'Klasse 8',f:'Physik',d:'Druck und Auftrieb, Wärme und Klima, Widerstand und Leistung',
    mech:{versuch:q=>!!q.v,wie:{
      tauch:{n:'Versuch Tauchen',s:['Ein Taucher mit Druckmesser taucht ab.','Er soll genau den angegebenen Druck messen.','Stell dich auf die passende Tiefe.'],m:'Je Meter Wassertiefe kommen 10 kPa dazu.',b:'20 kPa : 10 kPa je Meter = 2 m'},
      boot:{n:'Versuch Tauchboot',s:['Das Tauchboot verdrängt Wasser. Das ergibt seine Auftriebskraft.','Es soll genau in der Mitte schweben.','Stell dich auf die passende Gewichtskraft.'],m:'Schweben: Gewichtskraft = Auftriebskraft. 1 l verdrängtes Wasser trägt 10 N.',b:'6 l verdrängt: 6 · 10 N = 60 N Auftrieb, also 60 N Gewichtskraft'},
      heiz:{n:'Versuch Wasser erwärmen',s:['Im Topf ist Wasser. Du bestimmst, wie viel Energie die Platte liefert.','Das Thermometer soll genau bis zur grünen Marke steigen.','Stell dich auf die passende Energie.'],m:'Wärme = Masse · 4,2 kJ/(kg · K) · Temperaturänderung',b:'1 kg um 5 K: 1 · 4,2 · 5 = 21 kJ'},
      stoff:PAKID.physik6.mech.wie.stoff,
      ohm:{n:'Versuch Widerstand',s:['Die Batterie liefert eine feste Spannung.','Das Messgerät soll genau die grüne Stromstärke zeigen.','Stell dich auf den passenden Widerstand.'],m:'Widerstand = Spannung : Stromstärke',b:'8 V : 2 A = 4 Ω'}},
      folge:['versuch','plat','sam','versuch','','ord','versuch','plat','err'],schild:['plat','sam','paar','ord','plat','sam'],paar:PAAR,stein:STEIN},
    orte:['Druckwiesen','Wärmewald','Ohmnebel','Tauchergrotten','Dampfpass','Leiterburg','Auftriebsfeste','Klimatiefen','Wattwerk'],
    bosse:['Der Druckriese','Der Wärmewächter','Der Ohmkönig','Der Tiefenwächter','Der Dampfmeister','Die Drahthydra','Die Auftriebskönigin','Der Klimariese','Der Kilowattjäger'],
    EVN:{sort:'Messwert-Steine'},LB:lb([
    ['Mechanik der Flüssigkeiten und Gase',['Druck','Schweredruck','Auftrieb und Schwimmen','Luftdruck']],
    ['Thermische Energie und Klimaphysik',['Thermische Energie und Kelvin','Wärme berechnen','Schmelzen und Verdampfen','Wärmeübertragung','Strahlung und Klima']],
    ['Eigenschaften elektrischer Bauelemente',['Elektrischer Widerstand','Widerstandsgesetz','Kennlinien und Temperatur','Elektrische Energie und Leistung']]])})}
