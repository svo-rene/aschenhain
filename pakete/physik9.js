/* Fachpaket Physik, Klasse 9 (Gymnasium Sachsen, Lehrplan in der ab August 2026 gültigen Fassung): Elektronik, Energieversorgung, Bewegungsgesetze.
   Nur Standardaufgaben. Lernbereich 4 (Physikalisches Praktikum) und Wahlbereiche sind nicht dabei.
   v: Versuch im Gelände: kreis (mit Dioden: Dv lässt durch, Dr sperrt), trafo, fahrt, beschl (Beschleunigung), fall (freier Fall) */
{const {q,sam,ord,err,at,fz,Z,lb}=pakBau('ph9',3);
  /* ===== 1 Grundlagen der Elektronik ===== */
  at(0,0);
  q(1,'Was ist ein Halbleiter?','leitet nur unter bestimmten Bedingungen',['leitet immer besser als alle Metalle','leitet den Strom unter keinen Umständen','leitet nur dann, wenn er flüssig ist'],'Bei Wärme oder Licht leiten Halbleiter besser als sonst.');
  q(1,'Welcher Stoff ist der wichtigste Halbleiter?','Silicium',['Kupfer','Glas','Eisen'],'Fast alle Computerchips bestehen aus Silicium.');
  q(1,'Ein Halbleiter wird erwärmt. Was passiert mit seinem Widerstand?','Er sinkt',['Er steigt','Er bleibt gleich','Er verdoppelt sich'],'Durch die Wärme werden mehr Elektronen beweglich.');
  q(1,'Was entsteht bei der Paarbildung im Halbleiter?','Elektron und Loch',['Proton und Neutron','Nordpol und Südpol','Plus- und Minuspol'],'Ein Elektron verlässt seinen Platz und hinterlässt eine Lücke, das Loch.');
  q(1,'Was passiert bei der Rekombination?','Ein Elektron füllt ein Loch',['Ein Elektron wird zerstört','Zwei Löcher verschmelzen','Ein neues Atom entsteht'],'Danach sind beide als bewegliche Ladungsträger verschwunden. Dabei wird Energie frei.');
  q(1,'Was bedeutet Dotieren?','gezielt Fremdatome einbauen',['den Kristall erhitzen','den Kristall polieren','die Spannung erhöhen'],'Schon wenige Fremdatome machen den Halbleiter viel leitfähiger.');
  q(1,'Welche Ladungsträger überwiegen bei n-Leitung?','Elektronen',['Löcher','Protonen','Neutronen'],'n steht für negativ. Hier gibt es viele freie Elektronen.');
  q(1,'Welche Ladungsträger überwiegen bei p-Leitung?','Löcher',['Elektronen','Protonen','Neutronen'],'p steht für positiv. Die Löcher verhalten sich wie positive Ladungen.');
  q(2,'Silicium hat 4 Außenelektronen, Phosphor 5. Was entsteht beim Dotieren mit Phosphor?','ein n-Leiter',['ein p-Leiter','ein Isolator','ein Magnet'],'Ein Elektron je Phosphoratom bleibt übrig und ist beweglich.');
  q(2,'Silicium hat 4 Außenelektronen, Bor 3. Was entsteht beim Dotieren mit Bor?','ein p-Leiter',['ein n-Leiter','ein Isolator','ein Magnet'],'Je Boratom fehlt ein Elektron. Es entsteht ein Loch.');
  q(2,'Warum gehört ein altes Handy nicht in den Hausmüll?','Es enthält wertvolle Rohstoffe',['Es leuchtet im Dunkeln','Es ist zu leicht','Es ist noch geladen'],'Gold, Kupfer und seltene Metalle lassen sich zurückgewinnen. Schadstoffe gelangen nicht in die Umwelt.');
  sam('bau',1,'Sammle alle Bauelemente aus Halbleitern.',['Diode','Transistor','Solarzelle','LED','Mikrochip'],[['Kupferdraht','Kupfer ist ein Metall'],['Glühlampe','Der Glühdraht ist aus Metall'],['Schalter','Er hat Kontakte aus Metall']],'Halbleiter sind meist aus Silicium.');
  sam('nl',2,'Was gehört zu einem n-Leiter? Sammle.',['viele freie Elektronen','dotiert mit Phosphor','5 Außenelektronen im Fremdatom'],[['viele Löcher','Das gehört zum p-Leiter'],['dotiert mit Bor','Das ergibt einen p-Leiter'],['3 Außenelektronen im Fremdatom','Das ergibt einen p-Leiter']],'n-Leiter: ein Elektron zu viel. p-Leiter: ein Elektron zu wenig.');
  ord('paar',2,'Ein reiner Halbleiter wird warm. Ordne, was passiert.',['Der Kristall nimmt Energie auf','Elektronen verlassen ihre Plätze','Es bleiben Löcher zurück','Der Widerstand sinkt'],'Mehr bewegliche Ladungsträger bedeuten einen kleineren Widerstand.');
  err('dot',1,'Welche Zeile ist falsch?',['n-Leiter: viele freie Elektronen','p-Leiter: viele Löcher','Dotieren: Fremdatome einbauen','Silicium ist ein Metall'],3,'Silicium ist ein Halbleiter',['Silicium ist ein Isolator','Silicium ist ein Gas'],'Silicium steht zwischen Leitern und Isolatoren.');

  at(0,1);
  q(1,'Was macht eine Diode?','Strom nur in eine Richtung',['Strom in beide Richtungen','Spannung immer verdoppeln','Energie lange speichern'],'In Durchlassrichtung leitet sie, in Sperrrichtung nicht.');
  q(1,'Woraus besteht eine Diode?','p-Leiter und n-Leiter',['zwei Metallplatten','zwei gleiche n-Leiter','Glas und Kupfer'],'An der Grenze liegt der pn-Übergang.');
  q(1,'Wie ist eine Diode in Durchlassrichtung angeschlossen?','p an Plus, n an Minus',['p an Minus, n an Plus','beide an Plus','beide an Minus'],'So werden die Ladungsträger zur Grenze geschoben und der Strom fließt.');
  q(1,'Wohin zeigt die Dreieckspitze im Schaltzeichen der Diode?','in die Durchlassrichtung',['in die Sperrrichtung','immer zum Pluspol','immer nach oben'],'Der Strom fließt von Plus nach Minus in Richtung der Spitze.',{svg:kreisSvg({m:[],b:[['Dv','L1']]},new Set(),new Set(['L1']))});
  q(1,'Was ist eine LED?','eine leuchtende Diode',['eine kleine Glühlampe','ein kleiner Motor','ein kleiner Magnet'],'LED heißt Leuchtdiode. Bei der Rekombination wird Licht frei.');
  q(1,'Was macht eine Solarzelle?','Licht wird zu elektrischer Energie',['elektrische Energie wird zu Licht','Wärme wird zu Licht','Licht wird zu Lageenergie'],'Das Licht trennt am pn-Übergang Elektronen und Löcher.');
  q(1,'Wofür nutzt man Dioden in Netzteilen?','als Gleichrichter',['als Heizung','als Schalter von Hand','als Speicher'],'Sie machen aus Wechselstrom Gleichstrom.');
  const DK=diaSvg('U in V','I in mA',1,50,.2,10,[['',[[0,0],[.5,.5],[.6,2],[.68,8],[.75,22],[.8,45]]]]);
  q(2,'Ab welcher Spannung beginnt diese Diode deutlich zu leiten?','etwa 0,7 V',['etwa 0,1 V','etwa 5 V','sofort bei 0 V'],'Bis etwa 0,7 V fließt fast kein Strom. Das heißt Schwellenspannung.',{svg:DK});
  q(2,'Lies ab: Welche Stromstärke fließt bei 0,4 V ungefähr?','0 mA',['10 mA','20 mA','40 mA'],'Unter der Schwellenspannung fließt fast kein Strom.',{svg:DK});
  q(2,'Du baust eine LED falsch herum ein. Was passiert?','Sie bleibt dunkel',['Sie leuchtet heller','Sie leuchtet rot','Sie blinkt'],'In Sperrrichtung fließt kein Strom.');
  q(2,'Eine Solarzelle liefert 0,5 V. Wie viele braucht man in Reihe für 6 V?','12',['3','6','24'],'6 V : 0,5 V = 12. In Reihe addieren sich die Spannungen.');
  const K=(i,a,t,N,alle,zu,ziel,m)=>{const an=kreisAn(N,new Set(alle)),r=kreisLa(N,an),e=kreisPos(N).filter(p=>p.n[0]==='L').length===1;q(a,t,e?(an.size?'Sie leuchtet':'Sie bleibt dunkel'):r,e?[an.size?'Sie bleibt dunkel':'Sie leuchtet','Sie blinkt','Sie leuchtet nur kurz']:['nur L1','nur L2','beide','keine'].filter(x=>x!==r),m,{id:'ph9k'+i,svg:kreisSvg(N,new Set(alle)),sl:kreisSvg(N,new Set(alle),an),v:{a:'kreis',N,zu,ziel}})};
  K(0,1,'Beide Schalter sind geschlossen. Welche Lampen leuchten?',{m:[],b:[['S1','Dv','L1'],['S2','Dr','L2']]},['S1','S2'],['S1'],['L1'],'Der Pluspol ist links. Die obere Diode zeigt mit der Spitze nach rechts und lässt durch, die untere sperrt.');
  K(1,1,'S1 und S2 sind geschlossen. Welche Lampen leuchten?',{m:[],b:[['S1','Dr','L1'],['S2','Dv','L2']]},['S1','S2'],['S2'],['L2'],'Nur die untere Diode zeigt in Stromrichtung, von Plus nach Minus.');
  K(2,2,'Nur S1 ist geschlossen. Was macht die Lampe?',{m:['L1'],b:[['S1','Dr'],['S2','Dv']]},['S1'],['S2'],['L1'],'Die Diode im Zweig von S1 sperrt. Der andere Zweig ist offen.');
  K(3,2,'Alle Schalter sind geschlossen. Welche Lampen leuchten?',{m:['S1'],b:[['S2','Dv','L1'],['S3','Dv','L2']]},['S1','S2','S3'],['S1','S2'],['L1'],'Beide Dioden zeigen in Stromrichtung, alle Schalter sind zu.');
  K(4,2,'Nur S1 und S3 sind geschlossen. Welche Lampen leuchten?',{m:['S1'],b:[['S2','Dv','L1'],['S3','Dr','L2']]},['S1','S3'],['S1','S2'],['L1'],'L1 ist abgeschaltet, denn S2 ist offen. Bei L2 sperrt die Diode.');
  sam('diode',1,'Was gehört zur Durchlassrichtung einer Diode? Sammle.',['p am Pluspol','n am Minuspol','Strom fließt','LED leuchtet'],[['p am Minuspol','Das ist die Sperrrichtung'],['kein Strom','Das gilt in Sperrrichtung'],['n am Pluspol','Das ist die Sperrrichtung']],'p an Plus: Durchlass.');
  ord('solar',2,'Was passiert in einer Solarzelle? Ordne.',['Licht fällt auf den Halbleiter','Elektronen und Löcher entstehen','Der pn-Übergang trennt sie','Eine Spannung entsteht','Im Stromkreis fließt Strom'],'Aus der Energie des Lichts wird elektrische Energie.');
  err('diode',1,'Welche Aussage zur Diode ist falsch?',['Sie besteht aus p- und n-Leiter','Sie leitet in beide Richtungen','Sie kann Wechselstrom gleichrichten','Eine LED ist eine Diode'],1,'Sie leitet nur in eine Richtung',['Sie leitet niemals','Sie leitet nur bei Dunkelheit'],'In Sperrrichtung fließt kein Strom.');

  at(0,2);
  q(1,'Wie viele Anschlüsse hat ein Transistor?','3',['1','2','6'],'Sie heißen Basis, Emitter und Kollektor.');
  q(1,'Wie heißen die Anschlüsse eines Transistors?','Basis, Emitter, Kollektor',['Pluspol, Minuspol, Erde','Nordpol, Südpol, Mittelpol','Spule, Eisenkern, Schalter'],'An der Basis wird gesteuert, zwischen Kollektor und Emitter fließt der große Strom.');
  q(1,'Was macht ein kleiner Strom an der Basis?','Er steuert einen großen Strom',['Er lädt den Transistor auf','Er stoppt jeden Strom','Er erzeugt Licht'],'So kann der Transistor schalten und verstärken.');
  q(1,'Wofür nutzt man Transistoren?','Schalten und Verstärken',['Heizen und Kühlen','Messen von Längen','Speichern von Wasser'],'In einem Computerchip arbeiten Milliarden Transistoren als Schalter.');
  q(1,'Fließt kein Basisstrom, dann ist der Transistor …','gesperrt',['leitend','magnetisch','geladen'],'Zwischen Kollektor und Emitter fließt dann kein Strom.');
  q(2,'Eine Straßenlampe schaltet bei Dunkelheit von selbst ein. Was braucht die Schaltung?','Lichtsensor und Transistor',['Spule und Eisenkern','Kompass und Batterie','Lupe und Spiegel'],'Der Sensor steuert die Basis, der Transistor schaltet die Lampe.');
  q(2,'Ein Basisstrom von 1 mA bewirkt 100 mA Kollektorstrom. Wie groß ist die Verstärkung?','100-fach',['10-fach','99-fach','101-fach'],'100 mA : 1 mA = 100.');
  q(2,'Ein Transistor verstärkt 200-fach. Der Basisstrom ist 0,5 mA. Wie groß ist der Kollektorstrom?','100 mA',['400 mA','200 mA','2,5 mA'],'200 · 0,5 mA = 100 mA.');
  q(2,'Eine einzelne Diode liegt im Wechselstromkreis. Was kommt heraus?','Strom nur in eine Richtung',['Strom in beide Richtungen','gar kein Strom','doppelte Spannung'],'Eine Hälfte der Welle wird gesperrt. Das heißt Einweggleichrichtung.');
  sam('trans',1,'Was gehört zum Transistor? Sammle.',['Basis','Emitter','Kollektor','kann verstärken','kann schalten'],[['Nordpol','Das gehört zum Magneten'],['Primärspule','Das gehört zum Transformator'],['Glühdraht','Das gehört zur Glühlampe']],'Drei Anschlüsse, zwei Aufgaben: schalten und verstärken.');
  ord('trans',2,'Ein Bewegungsmelder schaltet Licht ein. Ordne.',['Sensor erkennt eine Bewegung','Basisstrom fließt','Transistor wird leitend','großer Strom fließt durch die Lampe','Lampe leuchtet'],'Ein kleiner Strom steuert den großen.');
  err('trans',2,'Welche Zeile ist falsch?',['Basisstrom 2 mA','Verstärkung 50-fach','Kollektorstrom = 50 + 2 = 52 mA','Der Transistor leitet'],2,'Kollektorstrom = 50 · 2 = 100 mA',['Kollektorstrom = 50 : 2 = 25 mA','Kollektorstrom = 50 − 2 = 48 mA'],'50-fach heißt mal 50.');

  /* ===== 2 Energieversorgung ===== */
  at(1,0);
  q(1,'Was sagt der Energieerhaltungssatz?','Energie wird nur umgewandelt',['Energie wird verbraucht','Energie entsteht aus nichts','Energie bleibt nie gleich'],'Die Gesamtenergie bleibt immer gleich.');
  q(1,'Welcher Energieträger ist erneuerbar?','Wind',['Steinkohle','Erdöl','Erdgas'],'Wind, Sonne und Wasser stehen immer wieder zur Verfügung.');
  q(1,'Welcher Energieträger ist fossil?','Braunkohle',['Wasser','Sonne','Wind'],'Kohle, Erdöl und Erdgas sind vor Millionen Jahren entstanden.');
  q(1,'Was ist Primärenergie?','Energie im natürlichen Rohstoff',['Energie aus der Steckdose','Energie der Zimmerwärme','Energie im vollen Akku'],'Zum Beispiel die Energie in Rohkohle, Wind oder Sonnenlicht.');
  q(1,'Was ist Endenergie?','Energie, die im Haus ankommt',['Energie der Rohkohle','Energie, die verloren geht','Energie der Sonne'],'Zum Beispiel Strom aus der Steckdose oder Benzin im Tank.');
  q(1,'Was treibt im Kohlekraftwerk die Turbine an?','Wasserdampf',['heißer Rauch','flüssige Kohle','kaltes Wasser'],'Die Kohle erhitzt Wasser. Der Dampf drückt gegen die Schaufeln.');
  q(1,'Welches Bauteil erzeugt im Kraftwerk die elektrische Spannung?','Generator',['Turbine','Kessel','Kondensator'],'Er wandelt Bewegungsenergie in elektrische Energie um.');
  q(1,'Welches Kraftwerk kann Energie gut speichern?','Pumpspeicherwerk',['Windpark','Solarpark','Kohlekraftwerk'],'Bei viel Strom pumpt es Wasser nach oben. Bei Bedarf fließt es durch die Turbinen zurück.');
  q(1,'Was ist Abwärme?','ungenutzte Wärme',['Wärme der Sonne','gespeicherte Wärme','Wärme im Erdinneren'],'Man kann sie zum Heizen nutzen. Das nennt man Kraft-Wärme-Kopplung.');
  for(const [a,b,n] of [[1000,400,'Kohlekraftwerk'],[100,20,'Solarmodul'],[500,450,'Wasserkraftwerk']])q(b===450?2:1,`Ein ${n} nimmt ${a} MJ auf und gibt ${b} MJ elektrische Energie ab. Wie groß ist der Wirkungsgrad?`,b/a*100+' %',fz(b/a*100,'%',100-b/a*100,b/10===b/a*100?a/b*10:b/10,b/a*50),`${b} : ${a} = ${Z(b/a)} = ${b/a*100} %.`);
  q(2,'Ein Kraftwerk hat 40 % Wirkungsgrad und nimmt 2000 MJ auf. Wie viel elektrische Energie liefert es?','800 MJ',['1200 MJ','5000 MJ','80 MJ'],'0,4 · 2000 MJ = 800 MJ.');
  q(2,'Was ist ein Nachteil von Windkraft?','Der Wind weht nicht immer',['Sie erzeugt viel CO₂','Der Wind ist teuer','Sie braucht Kohle'],'Deshalb braucht man Speicher oder andere Kraftwerke als Ergänzung.');
  q(2,'Was ist ein Vorteil von Solaranlagen im Betrieb?','kein CO₂-Ausstoß',['Strom in der Nacht','gleich viel Strom im Winter','sie brauchen keine Fläche'],'Sie wandeln Licht direkt um, ohne etwas zu verbrennen.');
  sam('ern',1,'Sammle alle erneuerbaren Energieträger.',['Wind','Sonne','Wasser','Biomasse','Erdwärme'],[['Erdgas','Das ist ein fossiler Energieträger'],['Braunkohle','Das ist ein fossiler Energieträger'],['Uran','Der Vorrat ist begrenzt']],'Erneuerbar heißt: Es kommt in kurzer Zeit nach.');
  sam('spar',2,'Was senkt den Energiebedarf? Sammle.',['Häuser dämmen','Bahn statt Flugzeug','sparsame Geräte','kürzer duschen'],[['Fenster offen heizen','Dabei geht Wärme verloren'],['Geräte im Standby','Sie nehmen weiter Energie auf'],['Allein mit dem Auto fahren','Das braucht mehr Energie je Person']],'Die beste Energie ist die, die man nicht braucht.');
  ord('kw',1,'Kohlekraftwerk: Ordne den Weg der Energie.',['Kohle wird verbrannt','Wasser wird zu Dampf','Dampf dreht die Turbine','Generator erzeugt Spannung','Strom fließt ins Netz'],'Chemische Energie → Wärme → Bewegung → elektrische Energie.');
  ord('form',2,'Ordne die Energieformen im Wasserkraftwerk.',['Lageenergie des Stausees','Bewegungsenergie des Wassers','Bewegungsenergie der Turbine','elektrische Energie'],'Das Wasser fällt nach unten und dreht die Turbine.');
  err('kw',1,'Welche Zeile ist falsch?',['Wind ist erneuerbar','Kohle ist fossil','Energie wird im Kraftwerk erschaffen','Wärme geht in die Umgebung'],2,'Energie wird im Kraftwerk umgewandelt',['Energie wird im Kraftwerk vernichtet','Energie wird im Kraftwerk verdoppelt'],'Energie bleibt erhalten.');

  at(1,1);
  q(1,'Was gibt es bei jedem Magneten?','Nordpol und Südpol',['nur einen Nordpol','nur einen Südpol','Plus- und Minuspol'],'Auch wenn man ihn zerteilt, hat jedes Stück beide Pole.');
  q(1,'Was passiert zwischen zwei Nordpolen?','Sie stoßen sich ab',['Sie ziehen sich an','Sie heben sich auf','Es passiert nichts'],'Gleiche Pole stoßen sich ab, ungleiche ziehen sich an.');
  q(1,'In welche Richtung verlaufen Feldlinien außerhalb eines Magneten?','vom Nordpol zum Südpol',['vom Südpol zum Nordpol','immer nach oben','im Kreis um den Nordpol'],'So ist es festgelegt.');
  q(1,'Was bedeuten dicht liegende Feldlinien?','starkes Magnetfeld',['schwaches Magnetfeld','gar kein Magnetfeld','elektrisches Feld'],'An den Polen liegen die Linien am dichtesten.');
  q(1,'Was ist ein homogenes Magnetfeld?','überall gleich stark und gleich gerichtet',['nur in der Mitte des Magneten vorhanden','an jeder Stelle verschieden stark','ein Feld, das ständig an- und ausgeht'],'Zum Beispiel zwischen den Schenkeln eines Hufeisenmagneten. Die Feldlinien sind parallel.');
  q(1,'Was ist elektromagnetische Induktion?','Spannung durch Magnetfeldänderung',['Magnetismus durch Reibung','Wärme durch Strom','Licht durch Spannung'],'Ändert sich das Magnetfeld in einer Spule, entsteht eine Spannung.');
  q(1,'Wer entdeckte die Induktion?','Michael Faraday',['Isaac Newton','Otto Hahn','Galileo Galilei'],'1831 zeigte er, dass ein bewegter Magnet in einer Spule Spannung erzeugt.');
  q(1,'Ein Magnet liegt still in einer Spule. Wie groß ist die Induktionsspannung?','0 V',['1 V','230 V','immer größer als 0 V'],'Ohne Änderung des Magnetfelds gibt es keine Induktion.');
  q(1,'Ein Magnet wird schneller in die Spule bewegt. Was passiert mit der Induktionsspannung?','Sie wird größer',['Sie wird kleiner','Sie bleibt gleich','Sie wird null'],'Je schneller sich das Magnetfeld ändert, desto größer die Spannung.');
  q(1,'Eine Spule bekommt mehr Windungen. Was passiert mit der Induktionsspannung?','Sie wird größer',['Sie wird kleiner','Sie bleibt gleich','Sie wird null'],'In jeder Windung entsteht eine Spannung. Sie addieren sich.');
  q(2,'Ein Magnet wird in eine Spule hineinbewegt und dann herausgezogen. Was zeigt das Messgerät?','erst in eine, dann in die andere Richtung',['beide Male genau in dieselbe Richtung','beide Male keinen Ausschlag','nur beim Hineinbewegen einen Ausschlag'],'Die Richtung der Änderung kehrt sich um, also auch die Spannung.');
  q(2,'Wie funktioniert ein Fahrraddynamo?','Ein Magnet dreht sich an einer Spule',['Eine Batterie lädt sich auf','Reibung macht das Licht an','Eine Lampe dreht das Rad'],'Das Magnetfeld in der Spule ändert sich ständig. So entsteht Spannung.');
  sam('ind',1,'Was vergrößert die Induktionsspannung? Sammle.',['stärkerer Magnet','mehr Windungen','schnellere Bewegung','Eisenkern in der Spule'],[['Magnet liegt still','Ohne Änderung keine Spannung'],['weniger Windungen','Dann wird sie kleiner'],['langsamere Bewegung','Dann wird sie kleiner']],'Je stärker und schneller sich das Magnetfeld ändert, desto größer die Spannung.');
  ord('ind',2,'Wie entsteht im Dynamo Strom? Ordne.',['Das Rad dreht den Magneten','Das Magnetfeld in der Spule ändert sich','Eine Spannung wird induziert','Im Stromkreis fließt Strom','Die Lampe leuchtet'],'Ohne Bewegung keine Änderung, ohne Änderung keine Spannung.');
  err('ind',2,'Welche Zeile ist falsch?',['Magnet bewegt sich: Spannung','Magnet steht still: keine Spannung','Mehr Windungen: kleinere Spannung','Stärkerer Magnet: größere Spannung'],2,'Mehr Windungen: größere Spannung',['Mehr Windungen: keine Spannung','Mehr Windungen: gleiche Spannung'],'Die Spannungen aller Windungen addieren sich.');

  at(1,2);
  q(1,'Was macht ein Generator?','Bewegung wird zu Strom',['Strom wird zu Bewegung','Licht wird zu Strom','Strom wird zu Licht'],'Er wandelt Bewegungsenergie in elektrische Energie um. Der Motor macht es umgekehrt.');
  q(1,'Was dreht sich in einem Generator?','eine Spule oder ein Magnet',['eine Batterie','eine Lampe','ein Schalter'],'Hauptsache, das Magnetfeld in der Spule ändert sich.');
  q(1,'Was ist Wechselspannung?','Plus und Minus wechseln ständig',['Die Spannung bleibt immer gleich','Die Spannung ist immer null','Man wechselt die Batterie'],'An der Steckdose geschieht das 50-mal hin und zurück in jeder Sekunde.');
  q(1,'Welche Frequenz hat unser Stromnetz?','50 Hz',['5 Hz','230 Hz','1000 Hz'],'50 Hertz bedeutet 50 volle Wechsel je Sekunde.');
  q(1,'Was macht ein Transformator?','Er ändert die Wechselspannung',['Er erzeugt Gleichstrom','Er speichert Energie','Er misst die Leistung'],'Er kann Spannungen vergrößern oder verkleinern.');
  q(1,'Woraus besteht ein Transformator?','zwei Spulen, ein Eisenkern',['zwei Dioden, eine Lampe','eine Spule, ein Schalter','zwei Magnete, ein Draht'],'Primärspule und Sekundärspule sitzen auf demselben Eisenkern.');
  q(1,'Funktioniert ein Transformator mit Gleichspannung?','nein',['ja, immer','ja, aber nur nachts','ja, mit dickem Draht'],'Er braucht ein Magnetfeld, das sich ständig ändert. Dafür ist Wechselspannung nötig.');
  q(1,'Warum überträgt man elektrische Energie mit Hochspannung?','weniger Verluste in der Leitung',['Der Strom fließt dann schneller','Die Leitungen sind dann leichter','Vögel bleiben dann weg'],'Bei hoher Spannung ist die Stromstärke klein. Die Leitung wird weniger warm.');
  q(1,'Welche Gleichung gilt am unbelasteten Transformator?','U₁ : U₂ = N₁ : N₂',['U₁ : U₂ = N₂ : N₁','U₁ · U₂ = N₁ · N₂','U₁ + N₁ = U₂ + N₂'],'Doppelte Windungszahl, doppelte Spannung.');
  for(const [a,b,n,W] of [[12,6,600,[100,200,300,600,900,1200]],[230,23,1000,[10,50,100,200,500,10000]],[10,50,200,[40,100,250,500,1000,2000]],[24,6,800,[100,200,400,600,800,3200]],[20,60,300,[100,300,360,600,900,1800]],[100,20,500,[20,50,100,250,400,2500]]])q(a===12||a===230?1:2,`Aus ${a} V sollen ${b} V werden. Die Primärspule hat ${n} Windungen. Wie viele braucht die Sekundärspule?`,''+n*b/a,fz(n*b/a,'',n*a/b,n===n*b/a?1:n,n*b/a*2),`${b>a?`${b} V ist ${b/a}-mal so viel wie ${a} V: ${n} · ${b/a}`:`${b} V ist ${a/b}-mal weniger als ${a} V: ${n} : ${a/b}`} = ${n*b/a}.`,{v:{a:'trafo',W,e:'',r:n*b/a,U1:a,U2:b,N1:n}});
  for(const [a,n,m] of [[230,1000,100],[12,300,600],[20,400,100]])q(2,`Primärspule: ${a} V und ${n} Windungen. Sekundärspule: ${m} Windungen. Welche Spannung entsteht?`,a*m/n+' V',fz(a*m/n,'V',a*n/m,a,a*m/n*2),`${m} : ${n} = ${Z(m/n)}. ${a} V · ${Z(m/n)} = ${a*m/n} V.`);
  sam('trafo',1,'Hier steckt ein Transformator drin. Sammle.',['Handy-Ladegerät','Umspannwerk','Trafohäuschen','Netzteil vom Laptop'],[['Taschenlampe','Sie läuft mit Gleichspannung der Batterie'],['Kompass','Er ist nur ein Magnet'],['Schere','Sie braucht keinen Strom']],'Transformatoren passen Wechselspannungen an.');
  ord('netz',1,'Ordne den Weg der elektrischen Energie.',['Generator im Kraftwerk','Spannung wird hochtransformiert','Hochspannungsleitung','Spannung wird heruntertransformiert','Steckdose mit 230 V'],'Hohe Spannung für den langen Weg, kleine Spannung im Haus.');
  err('trafo',2,'N₁ = 200, N₂ = 100, U₁ = 10 V. Welche Zeile ist falsch?',['U₁ : U₂ = N₁ : N₂','200 : 100 = 2','U₂ = 10 V · 2','Die Spannung ändert sich'],2,'U₂ = 10 V : 2',['U₂ = 10 V + 2','U₂ = 10 V − 2'],'Halb so viele Windungen, halbe Spannung: 5 V.');

  at(1,3);
  q(1,'Woraus besteht ein Atomkern?','Protonen und Neutronen',['Elektronen und Protonen','Elektronen und Neutronen','nur Elektronen'],'Die Elektronen bilden die Hülle.');
  q(1,'Welche Ladung hat ein Proton?','positiv',['negativ','keine','mal so, mal so'],'Neutronen sind neutral, Elektronen negativ.');
  q(1,'Was hält den Atomkern zusammen?','Kernkräfte',['Magnetkräfte','Reibungskräfte','Gewichtskräfte'],'Sie sind sehr stark, reichen aber nur bis zum nächsten Nachbarn.');
  q(1,'Was sind Isotope?','gleich viele Protonen, andere Neutronenzahl',['gleich viele Neutronen, andere Protonenzahl','Atome ganz ohne Protonen im Kern','Atome ohne Hülle und ohne Elektronen'],'Es ist dasselbe Element, nur die Masse ist verschieden.');
  q(1,'Was ist Radioaktivität?','Kerne wandeln sich um und strahlen',['Atome verbinden sich zu Molekülen','Elektronen fließen durch einen Draht','Stoffe leuchten bei großer Hitze'],'Das geschieht von selbst. Man kann es nicht abschalten.');
  q(1,'Welche drei Strahlungsarten gibt es?','Alpha, Beta, Gamma',['Rot, Grün, Blau','Nord, Süd, Mitte','Plus, Minus, Null'],'α: Heliumkerne, β: Elektronen, γ: energiereiche Strahlung wie Licht.');
  q(1,'Welche Strahlung hält schon ein Blatt Papier auf?','Alphastrahlung',['Betastrahlung','Gammastrahlung','alle drei'],'β-Strahlung braucht einige Millimeter Aluminium, γ-Strahlung dickes Blei.');
  q(1,'Welche Strahlung durchdringt Stoffe am besten?','Gammastrahlung',['Alphastrahlung','Betastrahlung','alle gleich gut'],'Man schwächt sie mit dickem Blei oder Beton.');
  for(const [n,A,z] of [['Kohlenstoff',14,6],['Uran',235,92],['Sauerstoff',16,8],['Natrium',23,11]])q(A===16||A===14?1:2,`Ein ${n}kern hat die Massenzahl ${A} und ${z} Protonen. Wie viele Neutronen hat er?`,''+(A-z),fz(A-z,'',A+z,A===2*z?A:z,A),`Massenzahl − Protonenzahl = ${A} − ${z} = ${A-z}.`);
  q(2,'Ein Urankern (92 Protonen) sendet ein Alphateilchen aus. Wie viele Protonen bleiben?','90',['88','91','94'],'Ein Alphateilchen nimmt 2 Protonen und 2 Neutronen mit.');
  q(2,'Ein Kern mit der Massenzahl 238 sendet ein Alphateilchen aus. Welche Massenzahl hat der neue Kern?','234',['236','237','238'],'Das Alphateilchen besteht aus 4 Kernteilchen: 238 − 4 = 234.');
  sam('kern',1,'Was findest du im Atomkern? Sammle.',['Protonen','Neutronen','fast die ganze Masse','positive Ladung'],[['Elektronen','Sie bilden die Hülle'],['negative Ladung','Sie sitzt in der Hülle'],['viel leerer Raum','Er ist in der Hülle, der Kern ist dicht']],'Kern: Protonen und Neutronen. Hülle: Elektronen.');
  ord('durch',2,'Ordne nach dem Durchdringungsvermögen. Das kleinste kommt zuerst.',['Alphastrahlung','Betastrahlung','Gammastrahlung'],'Papier, Aluminium, dickes Blei.');
  err('kern',2,'Kern mit 17 Protonen und Massenzahl 35: Welche Zeile ist falsch?',['Protonen: 17','Kernteilchen: 35','Neutronen: 35 + 17','Der Kern ist positiv'],2,'Neutronen: 35 − 17',['Neutronen: 35 · 17','Neutronen: 35'],'35 − 17 = 18 Neutronen.');

  at(1,4);
  q(1,'Was passiert bei der Kernspaltung?','Ein schwerer Kern teilt sich',['Zwei leichte Kerne verschmelzen','Ein Atom verliert ein Elektron','Ein Molekül löst sich auf'],'Dabei wird viel Energie frei, und es entstehen neue Neutronen.');
  q(1,'Womit löst man die Spaltung eines Urankerns aus?','mit einem Neutron',['mit einem Elektron','mit einem Lichtblitz','mit einem Magneten'],'Das Neutron ist neutral und wird vom Kern nicht abgestoßen.');
  q(1,'Was ist eine Kettenreaktion?','Neutronen lösen weitere Spaltungen aus',['Atome hängen sich zu Ketten zusammen','Elektronen laufen im Kreis','Kerne geben nur noch Licht ab'],'Bei jeder Spaltung entstehen 2 bis 3 neue Neutronen.');
  q(1,'Wozu dienen Steuerstäbe im Reaktor?','Sie nehmen Neutronen auf',['Sie erzeugen Neutronen','Sie erhitzen das Wasser','Sie messen die Zeit'],'Je tiefer sie stecken, desto weniger Spaltungen laufen ab.');
  q(1,'Was ist die Aufgabe des Moderators?','Neutronen abbremsen',['Neutronen beschleunigen','Uran schmelzen','Strom messen'],'Langsame Neutronen spalten Uran-235 besser. Oft ist Wasser der Moderator.');
  q(1,'Was bedeutet Massendefekt?','Ein Teil der Masse wird zu Energie',['Ein Teil der Masse geht kaputt','Die Waage zeigt falsch an','Die Masse wird immer größer'],'Die Bruchstücke haben zusammen etwas weniger Masse als vorher. Der Rest ist als Energie frei geworden.');
  q(1,'Wer entdeckte 1938 die Kernspaltung?','Otto Hahn und Fritz Straßmann',['Isaac Newton und Galileo Galilei','Michael Faraday und Georg Ohm','Albert Einstein und Niels Bohr'],'Lise Meitner erklärte kurz darauf mit Otto Frisch, was dabei geschieht.');
  q(1,'Was ist ein Problem der Kernenergie?','radioaktiver Abfall',['hoher CO₂-Ausstoß im Betrieb','kein Strom bei Windstille','kein Strom in der Nacht'],'Er muss sehr lange sicher gelagert werden.');
  q(1,'Was ist im Betrieb ein Vorteil der Kernenergie?','kaum CO₂',['kein Abfall','kein Risiko','keine Kosten'],'Es wird nichts verbrannt. Dafür gibt es radioaktiven Abfall und Risiken bei Unfällen.');
  q(2,'Jede Spaltung löst genau 2 weitere aus. Wie viele Spaltungen gibt es in der 4. Stufe, wenn in der 1. Stufe eine war?','8',['4','6','16'],'1, 2, 4, 8: Jede Stufe verdoppelt die Zahl.');
  q(2,'Was haben Kohle- und Kernkraftwerk gemeinsam?','Dampf treibt Turbinen an',['Beide verbrennen Kohle','Beide spalten Urankerne','Beide brauchen viel Wind'],'Nur die Wärmequelle ist verschieden.');
  sam('reak',1,'Was gehört in einen Kernreaktor? Sammle.',['Brennstäbe','Steuerstäbe','Moderator','Kühlmittel','Schutzhülle'],[['Kohlekessel','Er gehört ins Kohlekraftwerk'],['Rotorblätter','Sie gehören zum Windrad'],['Solarzellen','Sie wandeln Licht um']],'Brennstäbe liefern Wärme, Steuerstäbe regeln, das Kühlmittel trägt die Wärme weg.');
  sam('kontra',2,'Welche Punkte sprechen gegen Kernenergie? Sammle.',['Endlager nötig','Folgen bei Unfällen','Uranvorrat ist begrenzt','teurer Bau'],[['kaum CO₂ im Betrieb','Das spricht dafür'],['läuft bei jedem Wetter','Das spricht dafür'],['wenig Brennstoff nötig','Das spricht dafür']],'Wer eine Meinung vertritt, sollte Vor- und Nachteile kennen.');
  ord('reak',2,'Kernkraftwerk: Ordne den Weg der Energie.',['Urankerne werden gespalten','Wasser wird erhitzt','Dampf dreht die Turbine','Generator erzeugt Spannung'],'Ab dem Dampf läuft alles wie im Kohlekraftwerk.');
  ord('kette',2,'Kettenreaktion: Ordne.',['Ein Neutron trifft einen Urankern','Der Kern teilt sich','Neue Neutronen werden frei','Sie treffen weitere Urankerne'],'So setzt sich die Reaktion fort.');
  err('reak',1,'Welche Aussage ist falsch?',['Steuerstäbe nehmen Neutronen auf','Bei der Spaltung wird Energie frei','Kernkraftwerke verbrennen Uran','Der Abfall ist radioaktiv'],2,'Kernkraftwerke spalten Urankerne',['Kernkraftwerke schmelzen Uran zu Strom','Kernkraftwerke verschmelzen Urankerne'],'Verbrennen ist eine chemische Reaktion. Hier werden Kerne gespalten.');

  /* ===== 3 Bewegungsgesetze ===== */
  at(2,0);
  q(1,'Was brauchst du, um eine Bewegung zu beschreiben?','ein Bezugssystem',['ein starkes Magnetfeld','eine genaue Waage','eine volle Batterie'],'Man gibt an, gegenüber welchem Körper sich etwas bewegt.');
  q(1,'Was ist das Modell Massepunkt?','Körper wird als Punkt betrachtet',['Körper verliert seine Masse','Körper wird winzig klein','Körper steht immer still'],'Größe und Form lässt man weg, die ganze Masse denkt man sich in einem Punkt.');
  q(1,'Du sitzt im Zug und siehst einen Bahnhof vorbeiziehen. Gegenüber dem Zug bist du …','in Ruhe',['in Bewegung','schneller als er','langsamer als er'],'Gegenüber dem Bahnhof bewegst du dich. Bewegung ist relativ.');
  q(1,'Was zeigt eine waagerechte Linie im s-t-Diagramm?','Der Körper steht',['Der Körper wird schneller','Der Körper fährt gleichmäßig','Der Körper fährt zurück'],'Die Zeit läuft weiter, aber der Ort ändert sich nicht.');
  q(1,'Was gibt der Tacho im Auto an?','Augenblicksgeschwindigkeit',['Durchschnittsgeschwindigkeit','Beschleunigung','Entfernung zum Ziel'],'Er zeigt die Geschwindigkeit genau in diesem Moment.');
  q(1,'Was bedeutet eine steilere Gerade im s-t-Diagramm?','größere Geschwindigkeit',['kleinere Geschwindigkeit','größere Masse','längere Pause'],'In derselben Zeit wird ein größerer Weg zurückgelegt.');
  const SD=diaSvg('t in s','s in m',10,40,2,10,[['',[[0,0],[4,20],[8,20],[10,40]]]]);
  q(1,'Wann steht der Körper laut Diagramm?','von 4 s bis 8 s',['von 0 s bis 4 s','von 8 s bis 10 s','er steht nie'],'Dort verläuft die Linie waagerecht.',{svg:SD});
  q(2,'In welchem Abschnitt ist der Körper am schnellsten?','von 8 s bis 10 s',['von 0 s bis 4 s','von 4 s bis 8 s','immer gleich schnell'],'20 m in 2 s sind 10 m/s. Am Anfang sind es nur 20 m in 4 s, also 5 m/s.',{svg:SD});
  q(2,'Wie groß ist die Durchschnittsgeschwindigkeit für die ganzen 10 s?','4 m/s',['5 m/s','10 m/s','40 m/s'],'40 m : 10 s = 4 m/s.',{svg:SD});
  q(2,'Du fährst 30 km in 2 h, mit einer Pause. Wie groß ist die Durchschnittsgeschwindigkeit?','15 km/h',['60 km/h','28 km/h','32 km/h'],'Gesamter Weg : gesamte Zeit = 30 : 2. Die Pause zählt mit.');
  sam('bew',1,'Sammle alle geradlinigen Bewegungen.',['fallender Apfel','Aufzug','Zug auf gerader Strecke','Rolltreppe'],[['Riesenrad','Das ist eine Kreisbewegung'],['Schaukel','Das ist eine Schwingung'],['Uhrzeiger','Das ist eine Kreisbewegung']],'Bewegungen unterscheidet man nach ihrer Bahn.');
  ord('avg',2,'So bestimmst du eine Durchschnittsgeschwindigkeit. Ordne.',['gesamten Weg messen','gesamte Zeit stoppen','v = s : t aufschreiben','Werte einsetzen und ausrechnen'],'Auch Pausen gehören zur Gesamtzeit.');
  err('rel',1,'Du sitzt im fahrenden Bus. Welche Aussage ist falsch?',['Gegenüber dem Bus: in Ruhe','Gegenüber der Straße: in Bewegung','Gegenüber dem Sitz: in Bewegung','Bewegung ist relativ'],2,'Gegenüber dem Sitz: in Ruhe',['Gegenüber dem Sitz: sehr schnell','Gegenüber dem Sitz: rückwärts'],'Der Abstand zum Sitz ändert sich nicht.');

  at(2,1);
  q(1,'Was gilt bei einer gleichförmigen Bewegung?','v bleibt gleich',['v wird größer','v wird kleiner','v ist immer null'],'In gleichen Zeiten werden gleiche Wege zurückgelegt.');
  q(1,'Welche Gleichung gilt für die gleichförmige Bewegung?','s = v · t',['s = v : t','s = t : v','s = v + t'],'Weg = Geschwindigkeit mal Zeit.');
  q(1,'Wie sieht das v-t-Diagramm einer gleichförmigen Bewegung aus?','waagerechte Gerade',['steigende Gerade','Halbkreis','fallende Gerade'],'Die Geschwindigkeit ändert sich nicht.');
  q(1,'Wie rechnest du m/s in km/h um?','mal 3,6',['geteilt durch 3,6','mal 60','geteilt durch 60'],'1 m/s = 3,6 km/h.');
  for(const v of [10,20,5])q(v===10?1:2,`Wie viel km/h sind ${v} m/s?${v===10?'':' (10 m/s = 36 km/h)'}`,Z(v*3.6)+' km/h',fz(v*3.6,'km/h',v*60,v*10===v*3.6?1:v*10,Math.round(v/3.6*10)/10),`${v} · 3,6 = ${Z(v*3.6)}.`);
  for(const v of [36,90,54])q(2,`Wie viel m/s sind ${v} km/h?${v===36?'':' (10 m/s = 36 km/h)'}`,v/3.6+' m/s',fz(v/3.6,'m/s',Math.round(v*3.6),v,v/6),`${v} : 3,6 = ${v/3.6}.`);
  const W6=[1,2,3,4,5,6];
  for(const [s,t] of [[30,5],[30,10],[20,10],[16,4],[40,8]])q(s===30?1:2,`Ein Modellauto soll gleichförmig in ${t} s genau ${s} m weit fahren. Welche Geschwindigkeit braucht es?`,s/t+' m/s',fz(s/t,'m/s',s*t,s-t,s+t),`v = s : t = ${s} m : ${t} s = ${s/t} m/s.`,{v:{a:'fahrt',W:W6,e:'m/s',r:s/t,s,t}});
  for(const [v,t] of [[20,30],[15,4],[340,3]])q(2,v===340?'Du siehst einen Blitz und hörst den Donner 3 s später. Schall: 340 m/s. Wie weit ist das Gewitter weg?':`Ein Körper bewegt sich gleichförmig mit ${v} m/s. Welchen Weg legt er in ${t} s zurück?`,v*t+' m',fz(v*t,'m',v+t,v===20?150:Math.round(v/t),v*t*10),`s = v · t = ${v} · ${t} = ${v*t} m.`);
  q(2,'Ein Zug fährt mit 50 m/s. Wie lange braucht er für 1000 m?','20 s',['50 s','200 s','2 s'],'t = s : v = 1000 : 50 = 20.');
  ord('gleich',2,'Ordne nach der Geschwindigkeit. Die kleinste kommt zuerst.',['5 km/h','5 m/s','50 km/h','50 m/s'],'5 m/s = 18 km/h und 50 m/s = 180 km/h.');
  sam('gleich',2,'Sammle alle Messungen mit 4 m/s.',['8 m in 2 s','20 m in 5 s','40 m in 10 s','12 m in 3 s'],[['8 m in 4 s','Das sind 2 m/s'],['4 m in 4 s','Das ist 1 m/s'],['20 m in 4 s','Das sind 5 m/s']],'v = s : t.');
  err('gleich',2,'72 km/h, 5 s lang: Welche Zeile ist falsch?',['v = 72 · 3,6','v = 20 m/s','s = v · t','s = 100 m'],0,'v = 72 : 3,6',['v = 72 : 60','v = 72 + 3,6'],'Von km/h in m/s teilt man durch 3,6.');

  at(2,2);
  q(1,'Was gibt die Beschleunigung an?','wie schnell sich v ändert',['wie weit man kommt','wie schwer ein Körper ist','wie lange man fährt'],'a = Δv : Δt.');
  q(1,'In welcher Einheit gibt man die Beschleunigung an?','m/s²',['m/s','m','km/h'],'Meter je Quadratsekunde: Änderung der Geschwindigkeit je Sekunde.');
  q(1,'Was bedeutet a = 3 m/s²?','v wächst je Sekunde um 3 m/s',['Der Weg ist genau 3 m lang','v ist immer genau 3 m/s','Die Fahrt dauert 3 s'],'Nach 1 s sind es 3 m/s, nach 2 s 6 m/s, nach 3 s 9 m/s.');
  q(1,'Wie berechnet man die Geschwindigkeit nach dem Start aus der Ruhe?','v = a · t',['v = a : t','v = s · t','v = a + t'],'Beschleunigung mal Zeit.');
  q(1,'Wie sieht das v-t-Diagramm einer gleichmäßig beschleunigten Bewegung aus?','steigende Gerade',['waagerechte Gerade','ein Kreis','eine Treppe'],'Die Geschwindigkeit wächst in jeder Sekunde um den gleichen Betrag.');
  q(1,'Wie sieht das s-t-Diagramm beim gleichmäßigen Beschleunigen aus?','Kurve, die steiler wird',['Gerade durch den Ursprung','waagerechte Gerade','Kurve, die flacher wird'],'Es ist ein Teil einer Parabel: s = a/2 · t².');
  for(const [v,t,W] of [[20,4,[2,4,5,8,16,80]],[10,5,[1,2,5,10,15,50]],[30,10,[1,2,3,4,20,40]],[12,3,[2,3,4,6,9,36]],[16,2,[2,4,8,14,18,32]],[15,6,[1.5,2,2.5,3,6,9]]])q(v===20||v===10?1:2,`Ein Auto soll aus dem Stand in ${t} s genau ${v} m/s erreichen. Welche Beschleunigung braucht es?`,Z(v/t)+' m/s²',fz(v/t,'m/s²',v*t,v-t,v+t),`a = Δv : Δt = ${v} m/s : ${t} s = ${Z(v/t)} m/s².`,{v:{a:'beschl',W,e:'m/s²',r:v/t,v,t}});
  for(const [a,t] of [[3,4],[2,8]])q(a===3?1:2,`Ein Fahrzeug startet mit ${a} m/s². Wie schnell ist es nach ${t} s?`,a*t+' m/s',fz(a*t,'m/s',a+t,Math.round(t/a*10)/10,a*t*t/2),`v = a · t = ${a} · ${t} = ${a*t} m/s.`);
  for(const [a,t] of [[2,5],[4,3],[6,2]])q(2,`Ein Fahrzeug startet mit ${a} m/s². Welchen Weg legt es in ${t} s zurück?`,a/2*t*t+' m',fz(a/2*t*t,'m',a*t*t,a*t===a/2*t*t?a+t:a*t,a/2*t),`s = a/2 · t² = ${a/2} · ${t*t} = ${a/2*t*t} m.`);
  const VD=diaSvg('t in s','v in m/s',10,20,2,5,[['',[[0,0],[4,20],[10,20]]]]);
  q(2,'Was macht das Auto von 4 s bis 10 s laut Diagramm?','Es fährt gleichförmig',['Es steht still','Es wird schneller','Es bremst'],'Die Geschwindigkeit bleibt bei 20 m/s. Vorsicht: Das ist ein v-t-Diagramm.',{svg:VD});
  q(2,'Wie groß ist die Beschleunigung in den ersten 4 s?','5 m/s²',['20 m/s²','80 m/s²','4 m/s²'],'a = Δv : Δt = 20 : 4 = 5.',{svg:VD});
  sam('beschl',1,'Sammle alle beschleunigten Bewegungen.',['Anfahren an der Ampel','Bremsen vor der Kurve','freier Fall','Raketenstart'],[['Rolltreppe','Sie fährt gleichförmig'],['Zug mit konstant 100 km/h','v bleibt gleich'],['parkendes Auto','Es steht still']],'Beschleunigt heißt: Die Geschwindigkeit ändert sich. Auch Bremsen gehört dazu.');
  ord('beschl',2,'Start mit 2 m/s²: Ordne die Messwerte nach der Zeit.',['1 s: 2 m/s','2 s: 4 m/s','3 s: 6 m/s','4 s: 8 m/s'],'Jede Sekunde kommen 2 m/s dazu.');
  err('beschl',2,'a = 4 m/s², t = 5 s: Welche Zeile ist falsch?',['v = a · t','v = 20 m/s','s = a/2 · t²','s = 2 · 5 = 10 m'],3,'s = 2 · 25 = 50 m',['s = 4 · 5 = 20 m','s = 2 · 10 = 20 m'],'Die Zeit wird quadriert: 5² = 25.');

  at(2,3);
  q(1,'Wie groß ist die Fallbeschleunigung auf der Erde ungefähr?','10 m/s²',['1 m/s²','100 m/s²','5 m/s²'],'Genauer sind es 9,81 m/s².');
  q(1,'Was ist ein freier Fall?','Fallen ohne Luftwiderstand',['Fallen mit Fallschirm','langsames Sinken im Wasser','Rollen auf einem Berg'],'Es wirkt nur die Gewichtskraft.');
  q(1,'Im Vakuum fallen Feder und Stahlkugel gleichzeitig los. Was kommt zuerst unten an?','beide gleichzeitig',['die Stahlkugel','die Feder','keins von beiden'],'Ohne Luft werden alle Körper gleich stark beschleunigt.');
  q(1,'Welche Bewegung ist der freie Fall?','gleichmäßig beschleunigt',['gleichförmig','eine Schwingung','eine Kreisbewegung'],'Die Geschwindigkeit wächst jede Sekunde um rund 10 m/s.');
  q(1,'Wer untersuchte als einer der Ersten Fallbewegungen mit Experimenten?','Galileo Galilei',['Georg Ohm','Otto Hahn','Michael Faraday'],'Er ließ Kugeln auf schrägen Rinnen rollen und maß die Zeiten.');
  q(1,'Welche Gleichung gilt für den Fallweg?','s = g/2 · t²',['s = g · t','s = g : t','s = g + t²'],'Es ist die Gleichung der beschleunigten Bewegung mit a = g.');
  for(const [t,W] of [[2,[5,10,20,30,40,45]],[1,[1,5,10,15,20,25]],[3,[15,30,45,60,80,90]],[4,[20,40,45,80,125,160]]])q(t<3?1:2,`Ein Stein soll nach genau ${t} s am Boden ankommen (g ≈ 10 m/s²). Aus welcher Höhe muss er fallen?`,5*t*t+' m',fz(5*t*t,'m',10*t*t,t===2?10:10*t,5*t===5*t*t?1:5*t),`s = g/2 · t² = 5 · ${t*t} = ${5*t*t} m.`,{v:{a:'fall',W,e:'m',r:5*t*t,t}});
  for(const t of [3,2])q(t===2?1:2,`Ein Stein fällt ${t} s lang (g ≈ 10 m/s²). Wie schnell ist er dann?`,10*t+' m/s',fz(10*t,'m/s',5*t*t,10+t,5*t),`v = g · t = 10 · ${t} = ${10*t} m/s.`);
  q(2,'Ein Stein fällt aus 20 m Höhe (g ≈ 10 m/s²). Wie lange dauert das?','2 s',['4 s','20 s','1 s'],'20 = 5 · t², also t² = 4 und t = 2.');
  q(2,'Auf dem Mond ist die Fallbeschleunigung nur 1,6 m/s². Was passiert mit einem fallenden Hammer?','Er fällt langsamer als auf der Erde',['Er fällt schneller als auf der Erde','Er bleibt in der Luft stehen','Er steigt langsam nach oben'],'Seine Geschwindigkeit wächst jede Sekunde nur um 1,6 m/s.');
  sam('fall',2,'Was gilt für den freien Fall? Sammle.',['v = g · t','s = g/2 · t²','kein Luftwiderstand','a = g'],[['v bleibt gleich','v wächst ständig'],['schwere Körper fallen schneller','Ohne Luft fallen alle gleich'],['hängt von der Farbe ab','Die Farbe spielt keine Rolle']],'Freier Fall: beschleunigte Bewegung mit g.');
  ord('fall',2,'Freier Fall mit g ≈ 10 m/s²: Ordne die Fallwege nach der Zeit.',['1 s: 5 m','2 s: 20 m','3 s: 45 m','4 s: 80 m'],'s = 5 · t².');
  err('fall',2,'Ein Stein fällt 3 s. Welche Zeile ist falsch?',['g ≈ 10 m/s²','v = 10 · 3 = 30 m/s','s = 5 · 3','s = 45 m'],2,'s = 5 · 3²',['s = 10 · 3²','s = 5 + 3²'],'Die Zeit steht im Quadrat: 5 · 9 = 45.');

  const STEIN=[[1,0,'Energien',[[1000,'1 kJ'],[50000,'50 kJ'],[1e6,'1 MJ'],[3.6e6,'1 kWh'],[1e7,'10 MJ'],[3.6e7,'10 kWh'],[1e8,'100 MJ']]],[1,2,'Spannungen',[[1.5,'1,5 V'],[12,'12 V'],[230,'230 V'],[400,'400 V'],[1000,'1 kV'],[20000,'20 kV'],[380000,'380 kV']]],[2,1,'Geschwindigkeiten',[[1.4,'5 km/h'],[3,'3 m/s'],[5,'18 km/h'],[10,'36 km/h'],[15,'15 m/s'],[20,'72 km/h'],[30,'30 m/s']]]],
    PAAR=[[0,1,.5,'V',s=>`Zwei Reihen von Solarzellen liegen hintereinander. Zusammen sollen es ${s} sein.`,'In Reihe addieren sich die Spannungen.'],[1,0,100,'MW',s=>`Zwei Windparks liefern zusammen ${s}.`,'Die Leistungen aller Kraftwerke addieren sich.'],[2,1,5,'m',s=>`Eine Fahrt hat zwei Abschnitte. Zusammen sollen es ${s} sein.`,'Der gesamte Weg ist die Summe der Teilwege.']];
  /* ===== Aufgaben mit zwei Schritten (zw): kommen, wenn es gerade gut läuft. Der Merksatz nennt erst den Zwischenschritt, dann das Ergebnis ===== */
  at(0,1);q(2,'Eine helle LED braucht 3 V und 0,1 A. Die Batterie hat 9 V. Welcher Vorwiderstand passt?','60 Ω',['90 Ω','30 Ω','120 Ω'],'Erst die Spannung am Widerstand: 9 − 3 = 6 V. Dann der Widerstand: 6 : 0,1 = 60 Ω.',{zw:1});
  at(0,1);q(2,'Ein Solarmodul hat 24 Zellen zu je 0,5 V in Reihe. Es liefert 3 A. Wie groß ist die Leistung?','36 W',['12 W','72 W','4 W'],'Erst die Spannung: 24 · 0,5 = 12 V. Dann die Leistung: 12 · 3 = 36 W.',{zw:1});
  at(1,0);q(2,'Ein Kraftwerk nimmt 5000 MJ auf. Sein Wirkungsgrad ist 40 %. Wie viel Energie wird nicht genutzt?','3000 MJ',['2000 MJ','4960 MJ','1000 MJ'],'Erst die elektrische Energie: 0,4 · 5000 = 2000 MJ. Dann der Rest: 5000 − 2000 = 3000 MJ.',{zw:1});
  at(1,2);q(2,'Primärspule: 200 V und 1000 Windungen. Sekundärspule: 100 Windungen, daran hängt ein Widerstand von 10 Ω. Wie groß ist die Stromstärke dort?','2 A',['20 A','200 A','0,5 A'],'Erst die Sekundärspannung: 200 · 100 : 1000 = 20 V. Dann die Stromstärke: 20 : 10 = 2 A.',{zw:1});
  at(1,3);q(2,'Ein Stoff hat die Halbwertszeit 8 Tage. Wie viel ist von 80 g nach 24 Tagen noch übrig?','10 g',['20 g','40 g','3 g'],'Erst die Anzahl der Halbwertszeiten: 24 : 8 = 3. Dann dreimal halbieren: 80 : 2 : 2 : 2 = 10 g.',{zw:1});
  at(2,0);q(2,'Ein Rennrad fährt 30 km in der ersten Stunde und 10 km in der zweiten. Wie groß ist die Durchschnittsgeschwindigkeit?','20 km/h',['40 km/h','30 km/h','10 km/h'],'Erst der ganze Weg: 30 + 10 = 40 km. Dann durch die ganze Zeit: 40 : 2 = 20 km/h.',{zw:1});
  at(2,1);q(2,'Ein Auto fährt mit 72 km/h. Wie weit kommt es in 5 s? (10 m/s = 36 km/h)','100 m',['360 m','20 m','25 m'],'Erst umrechnen: 72 : 3,6 = 20 m/s. Dann der Weg: 20 · 5 = 100 m.',{zw:1});
  at(2,2);q(2,'Ein Auto wird in 4 s von 10 m/s auf 30 m/s schneller. Wie groß ist die Beschleunigung?','5 m/s²',['7,5 m/s²','20 m/s²','10 m/s²'],'Erst die Änderung: 30 − 10 = 20 m/s. Dann durch die Zeit: 20 : 4 = 5 m/s².',{zw:1});
  at(2,2);q(2,'Ein Auto startet mit 3 m/s². Wie schnell ist es nach 10 s in km/h? (10 m/s = 36 km/h)','108 km/h',['30 km/h','300 km/h','36 km/h'],'Erst die Geschwindigkeit: 3 · 10 = 30 m/s. Dann umrechnen: 30 · 3,6 = 108 km/h.',{zw:1});
  at(2,3);q(2,'Ein Stein fällt 2 s lang (g ≈ 10 m/s²). Wie schnell ist er dann in km/h? (10 m/s = 36 km/h)','72 km/h',['20 km/h','200 km/h','36 km/h'],'Erst die Geschwindigkeit: 10 · 2 = 20 m/s. Dann umrechnen: 20 · 3,6 = 72 km/h.',{zw:1});
  paket({id:'physik9',k:'Klasse 9',f:'Physik',d:'Elektronik, Energieversorgung und Kernphysik, Bewegungsgesetze',
    mech:{versuch:q=>!!q.v,wie:{
      kreis:{n:'Versuch Stromkreis mit Dioden',s:['Oben links steht, welche Lampen leuchten sollen.','Lauf über einen Schalter, um ihn umzulegen. Dioden kannst du nicht ändern.','Stell dich dann auf „Einschalten“.'],m:'Strom fließt von Plus nach Minus. Eine Diode lässt ihn nur in Richtung ihrer Spitze durch.',b:'Spitze zeigt von Plus nach Minus: Die Lampe leuchtet. Andersherum bleibt sie dunkel.'},
      trafo:{n:'Versuch Transformator',s:['Links liegt eine Wechselspannung an der Primärspule.','Rechts soll das Messgerät genau die grüne Marke zeigen.','Stell dich auf die passende Windungszahl der Sekundärspule.'],m:'Die Spannungen verhalten sich wie die Windungszahlen.',b:'100 Windungen an 5 V: Für 10 V braucht man 200 Windungen.'},
      fahrt:PAKID.physik6.mech.wie.fahrt,
      beschl:{n:'Versuch Beschleunigung',s:['Das Auto startet aus dem Stand und beschleunigt.','Nach der angegebenen Zeit soll der Tacho genau an der grünen Marke stehen.','Stell dich auf die passende Beschleunigung.'],m:'Beschleunigung = Geschwindigkeit : Zeit',b:'6 m/s in 2 s: 6 : 2 = 3 m/s²'},
      fall:{n:'Versuch freier Fall',s:['Vom Turm fällt ein Stein.','Er soll genau nach der angegebenen Zeit am Boden ankommen.','Stell dich auf die passende Höhe.'],m:'Fallweg = 5 m/s² · Zeit²  (gerechnet mit g ≈ 10 m/s²)',b:'5 s: 5 · 5² = 5 · 25 = 125 m'}},
      folge:['versuch','plat','sam','versuch','','ord','versuch','plat','err'],schild:['plat','sam','paar','ord','plat','sam'],paar:PAAR,stein:STEIN},
    orte:['Siliciumwiesen','Turbinenwald','Temponebel','Diodengrotten','Spulenpass','Schubburg','Transistorfeste','Kerntiefen','Fallwerk'],
    bosse:['Der Halbleiterriese','Der Turbinenwächter','Der Tempojäger','Der Diodenwächter','Der Spulenmeister','Die Schubhydra','Die Transistorkönigin','Der Kernriese','Der Fallmeister'],
    EVN:{sort:'Messwert-Steine'},LB:lb([
    ['Grundlagen der Elektronik',['Halbleiter und Dotierung','Diode, LED und Solarzelle','Transistor und Schaltungen']],
    ['Energieversorgung',['Energie und Kraftwerke','Magnetfeld und Induktion','Generator und Transformator','Atomkern und Radioaktivität','Kernspaltung und Reaktor']],
    ['Bewegungsgesetze',['Bewegungen beschreiben','Gleichförmige Bewegung','Beschleunigte Bewegung','Freier Fall']]])})}
