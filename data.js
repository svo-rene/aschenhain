/* Aschenhain – Spieldaten: Gebiete, Fragen, Skill- und Support-Gems */
const AREAS=[
  {n:'Bitwiesen',topic:'Daten & Rechner',fog:0x3a2c4a,g:['#45512f','#4f5d35','#3a4429','#5e5040'],leaf:[0x2f4a2a,0x3b5530,0x5a3a4a],rock:[0x6b6670,0x575360],cry:0x5ff2e6},
  {n:'Schleifenwald',topic:'Algorithmen & Logik',fog:0x4a2e22,g:['#5a4a2a','#6b5430','#4a3a22','#7a5a2a'],leaf:[0xb5542a,0xd08a2a,0x8a3a22],rock:[0x6b5a4a,0x5a4a3e],cry:0xffb35a},
  {n:'Syntaxsümpfe',topic:'Programmieren',fog:0x1f3a3a,g:['#2f4a3e','#36554a','#27403a','#3e5a3a'],leaf:[0x2a5a4a,0x3a6a3a,0x4a4a2a],rock:[0x4a5a5a,0x3e4a4a],cry:0x7dff7a},
  {n:'Paketpass',topic:'Netze & Internet',fog:0x55607a,g:['#c8ccd8','#b8bdcc','#d8dce6','#a8aebe'],leaf:[0x2a4a4a,0x3a5a5a,0xe6ecf2],rock:[0x7a8090,0x6a7080],cry:0x7aa2ff},
  {n:'Kryptakrypta',topic:'Sicherheit & Datenschutz',fog:0x2a1022,g:['#3a2232','#46283a','#2e1a28','#52303e'],leaf:[0x5a1a2a,0x3a1a3a,0x7a2a3a],rock:[0x4a3a4a,0x3a2e3a],cry:0xff3b6a},
  {n:'Tabellentiefen',topic:'Datenbanken & Tabellen',fog:0x5a4a2e,g:['#b8985a','#c8a868','#a88a4e','#d0b478'],leaf:[0x6a7a3a,0x8a6a2a,0x5a6a2a],rock:[0x9a8a6a,0x8a7a5a],cry:0xf2c14e}
];
// [Frage, richtige Antwort, falsche Antworten...]
const QS=[
 [['Wie viele Bit hat ein Byte?','8','4','16','10'],
  ['Was ist die Binärzahl 1011 im Dezimalsystem?','11','13','9','10'],
  ['Wie schreibt man die Dezimalzahl 12 im Binärsystem?','1100','1010','1110','0110'],
  ['Wie viele verschiedene Werte lassen sich mit 4 Bit darstellen?','16','8','4','32'],
  ['Was ist 1 + 1 im Binärsystem?','10','2','11','01'],
  ['Was ist die Hexadezimalzahl FF im Dezimalsystem?','255','256','128','15'],
  ['Welche Einheit ist am größten?','Terabyte','Gigabyte','Megabyte','Kilobyte'],
  ['Wie viele Zeichen kodiert der ursprüngliche ASCII-Code?','128','256','64','1024'],
  ['Welche Farbe ist RGB(255, 0, 0)?','Rot','Grün','Blau','Weiß'],
  ['Wofür steht CPU?','Central Processing Unit','Computer Personal Unit','Central Program Utility','Control Power Unit'],
  ['Welcher Speicher verliert seinen Inhalt beim Ausschalten?','Arbeitsspeicher (RAM)','SSD','Festplatte','USB-Stick']],
 [['Was ist ein Algorithmus?','Eine eindeutige, endliche Folge von Anweisungen','Ein Computervirus','Ein Bauteil im Rechner','Eine Programmiersprache'],
  ['Welche Voraussetzung braucht die binäre Suche?','Die Liste muss sortiert sein','Die Liste darf nur Zahlen enthalten','Die Liste muss kurz sein','Es darf keine doppelten Werte geben'],
  ['Welches Sortierverfahren vertauscht immer benachbarte Elemente?','Bubblesort','Mergesort','Quicksort','Binäre Suche'],
  ['Wann ist „A UND B“ wahr?','Wenn beide wahr sind','Wenn mindestens eins wahr ist','Wenn keins wahr ist','Wenn genau eins wahr ist'],
  ['Wann liefert XOR „wahr“?','Wenn genau ein Eingang wahr ist','Wenn beide Eingänge wahr sind','Wenn kein Eingang wahr ist','Immer'],
  ['Was ist eine Schleife?','Eine Wiederholung von Anweisungen','Eine Verzweigung','Ein Datentyp','Ein Speichermedium'],
  ['Was macht eine Verzweigung (wenn … dann … sonst)?','Sie wählt abhängig von einer Bedingung einen Weg','Sie wiederholt Anweisungen','Sie speichert einen Wert','Sie beendet das Programm'],
  ['Lineare Suche in einer Liste mit n Elementen: Wie viele Vergleiche braucht sie im schlechtesten Fall?','n','1','n / 2','n²'],
  ['Was ist NICHT wahr?','falsch','wahr','unbestimmt','Fehler']],
 [['Python: Was gibt print(7 // 2) aus?','3','3.5','4','1'],
  ['Python: Was gibt print(7 % 3) aus?','1','2','2.33','0'],
  ['Python: Was ergibt len("Hallo")?','5','4','6','"Hallo"'],
  ['Welcher Datentyp speichert Wahr oder Falsch?','Boolean','Integer','String','Float'],
  ['Wie oft läuft die Schleife for i in range(5)?','5-mal','4-mal','6-mal','Unendlich oft'],
  ['Was ist eine Variable?','Ein benannter Speicherplatz für einen Wert','Ein Fehler im Programm','Eine Schleife','Ein Kommentar'],
  ['Wie nennt man einen Fehler im Programm?','Bug','Patch','Cookie','Pixel'],
  ['Python: Was ergibt 2 ** 3?','8','6','9','23'],
  ['Python: Was ist der Unterschied zwischen = und ==?','= weist zu, == vergleicht','Es gibt keinen','= vergleicht, == weist zu','== gilt nur für Texte'],
  ['Was macht ein Compiler?','Er übersetzt Quelltext vor dem Start in Maschinencode','Er sucht nach Viren','Er komprimiert Dateien','Er zeichnet die Benutzeroberfläche']],
 [['Wofür steht IP in IP-Adresse?','Internet Protocol','Internal Port','Internet Provider','Information Packet'],
  ['Welche Aufgabe hat DNS?','Es übersetzt Domainnamen in IP-Adressen','Es verschlüsselt E-Mails','Es vergibt WLAN-Passwörter','Es speichert Webseiten'],
  ['Wofür steht das S in HTTPS?','Secure','Simple','Server','Speed'],
  ['Was macht ein Router?','Er leitet Datenpakete zwischen Netzen weiter','Er druckt Dokumente','Er sucht Viren','Er speichert Passwörter'],
  ['Wofür steht HTML?','HyperText Markup Language','High Tech Modern Language','Hyperlink Transfer Mode Line','Home Tool Markup Language'],
  ['Wie viele Bit hat eine IPv4-Adresse?','32','64','128','16'],
  ['Was ist ein Protokoll im Netzwerk?','Feste Regeln, wie Geräte miteinander kommunizieren','Ein Kabeltyp','Eine Liste aller Nutzer','Ein Virenscanner'],
  ['Wie werden große Dateien im Internet übertragen?','In vielen kleinen Paketen','Immer am Stück','Nur per E-Mail','Über den Drucker']],
 [['Welches Passwort ist am sichersten?','t7#Kq!9vLm2$','passwort123','Max2010','qwertz'],
  ['Was ist Phishing?','Gefälschte Nachrichten, die an Zugangsdaten kommen wollen','Ein Sortierverfahren','Datenkompression','Ein Netzwerkkabel'],
  ['Was regelt die DSGVO?','Den Schutz personenbezogener Daten','Altersfreigaben für Spiele','WLAN-Standards','Dateiformate'],
  ['Was bewirkt Verschlüsselung?','Nur Berechtigte können die Daten lesen','Die Daten werden gelöscht','Die Datei wird kleiner','Die Daten werden schneller übertragen'],
  ['Caesar-Verschlüsselung mit Verschiebung 3: Was wird aus A?','D','C','B','Z'],
  ['Was ist ein Trojaner?','Schadsoftware, die sich als nützliches Programm tarnt','Ein sicheres Passwort','Ein Teil der Grafikkarte','Ein Backup'],
  ['Was bedeutet Zwei-Faktor-Authentifizierung?','Anmeldung mit zwei unabhängigen Nachweisen','Zwei Passwörter hintereinander','Zwei Personen teilen ein Konto','Ein Passwort mit zwei Zahlen']],
 [['SQL: Welcher Befehl liest Daten aus einer Tabelle?','SELECT','INSERT','DELETE','UPDATE'],
  ['Was berechnet =SUMME(A1:A3)?','Die Summe von A1, A2 und A3','Nur A1 plus A3','Den Durchschnitt','Die Anzahl der Zellen'],
  ['Was ist ein Primärschlüssel?','Ein Attribut, das jeden Datensatz eindeutig kennzeichnet','Das Passwort der Datenbank','Die erste Spalte jeder Tabelle','Ein besonders großer Wert'],
  ['Wie heißt eine Zeile in einer Datenbanktabelle?','Datensatz','Attribut','Schlüssel','Abfrage'],
  ['Wie heißt eine Spalte in einer Datenbanktabelle?','Attribut','Datensatz','Zeile','Index'],
  ['SQL: Wozu dient WHERE?','Es filtert Datensätze nach einer Bedingung','Es sortiert die Tabelle','Es löscht die Tabelle','Es benennt eine Spalte um'],
  ['Was berechnet =MITTELWERT(B1:B4)?','Den Durchschnitt von B1 bis B4','Die Summe von B1 bis B4','Den größten Wert','Die Anzahl der Zellen']]
];


/* Skill-Gems. auto: feuert von selbst, sonst aktiv auf Q/E/R/Rechtsklick.
   tags bestimmen, welche Support-Gems passen. minus = Nachteil des Skills. */
const SKILLS={
  arcane:{n:'Arkane Pfeile',ab:'AP',auto:1,col:'#c58bff',cd:.6,tags:['proj','bolt'],d:'Zielsuchende Geschosse auf die nächsten Gegner.'},
  fireball:{n:'Feuerball',ab:'FB',auto:1,col:'#ff8a2a',cd:1.4,tags:['proj','area','fire'],d:'Explodierende Kugel auf den nächsten Gegner.',minus:'Langsamer als Arkane Pfeile.'},
  chainl:{n:'Kettenblitz',ab:'KB',auto:1,col:'#bfe6ff',cd:1.6,tags:['chain'],d:'Blitz, der von Gegner zu Gegner springt.'},
  slash:{n:'Schwerthieb',ab:'SH',auto:1,col:'#e8e8ff',cd:.8,tags:['melee','area'],d:'Breiter Hieb vor dir, hoher Schaden.',minus:'Trifft nur, was direkt vor dir steht.'},
  nova:{n:'Frostnova',ab:'FN',col:'#9fe3ff',cd:7,tags:['area','cold'],d:'Eisring um dich: Schaden, verlangsamt, stößt zurück.'},
  whirl:{n:'Wirbelklinge',ab:'WK',col:'#e8e8ff',cd:8,tags:['melee','area'],noEcho:1,d:'3 Sekunden lang wirbelst du und triffst alles um dich.',minus:'Du bist dabei 30 % langsamer.'},
  meteor:{n:'Meteor',ab:'ME',col:'#ff5a3a',cd:9,tags:['area','fire'],d:'Ein Meteor schlägt dort ein, wo du hinsiehst. Riesiger Schaden.',minus:'Schlägt erst nach 1,5 Sekunden ein.'},
  aura:{n:'Glutmantel',ab:'GM',col:'#ff8a2a',cd:1,tags:['area','fire','dot'],toggle:1,noEcho:1,d:'An/aus: Feueraura verbrennt alle Gegner um dich.',minus:'Kostet 2 % deines Lebens pro Sekunde.'},
  drain:{n:'Seelensog',ab:'SS',col:'#b07bff',cd:5,tags:['dot','proj'],d:'Verflucht 3 Gegner: Schaden über 4 Sekunden, heilt dich um die Hälfte.',minus:'Wirkt nur langsam.'},
  rain:{n:'Pfeilregen',ab:'PR',col:'#9dff8a',cd:7,tags:['area','proj'],d:'2 Sekunden lang regnen Pfeile dorthin, wo du hinsiehst.',minus:'Wenig Schaden pro Pfeil.'},
  orb:{n:'Kugelblitz',ab:'KU',col:'#7ad8ff',cd:6,tags:['chain','area'],d:'Eine Kugel schwebt vorwärts und schockt Gegner in der Nähe.',minus:'Sehr langsam.'}
};
const TAGN={proj:'Geschoss',bolt:'Pfeil-Geschoss',area:'Fläche',fire:'Feuer',cold:'Kälte',chain:'Kette',melee:'Nahkampf',dot:'Schaden über Zeit'};
/* Support-Gems: mod wird auf den Skill angewendet (dmg/rate/area multiplizieren, Rest addieren). tag: passt nur zu Skills mit einem dieser Tags. */
const SUPS={
  multi:{n:'Mehr Geschosse',tag:'proj',p:'+2 Geschosse oder Ziele',m:'−25 % Schaden',mod:{proj:2,dmg:.75}},
  brut:{n:'Brutalität',p:'+40 % Schaden',m:'−20 % Tempo',mod:{dmg:1.4,rate:.8}},
  haste:{n:'Schnelligkeit',p:'+30 % Tempo, kürzere Abklingzeit',m:'−20 % Schaden',mod:{rate:1.3,dmg:.8}},
  area:{n:'Flächenvergrößerung',tag:'area',p:'+40 % Radius',m:'−10 % Schaden',mod:{area:1.4,dmg:.9}},
  pierce:{n:'Durchschlag',tag:'bolt',p:'Durchbohrt 3 weitere Gegner',m:'−10 % Schaden',mod:{pierce:3,dmg:.9}},
  fork:{n:'Verkettung',tag:'bolt|chain',p:'Springt 2-mal weiter',m:'−20 % Schaden',mod:{chain:2,dmg:.8}},
  burn:{n:'Entzünden',p:'Treffer setzen in Brand: 60 % extra über 3 s',m:'−10 % Trefferschaden',mod:{burn:.6,dmg:.9}},
  chill:{n:'Unterkühlen',p:'Treffer verlangsamen 2 s',m:'−15 % Schaden',mod:{chill:1,dmg:.85}},
  leech:{n:'Lebensraub',p:'5 % des Schadens heilt dich',m:'−15 % Schaden',mod:{leech:.05,dmg:.85}},
  echo:{n:'Echo',p:'Wird ein zweites Mal ausgelöst',m:'−30 % Tempo',mod:{echo:1,rate:.7}},
  luck:{n:'Glücksbringer',p:'Getötete Gegner lassen mehr Beute fallen',m:'−25 % Schaden',mod:{luck:1,dmg:.75}}
};

/* Talentbaum ohne Klassen: 6 Bereiche um den Startpunkt. Jeder Bereich hat eine Hauptlinie
   (klein, klein, groß, klein, klein, Schlüsselstein) und einen Seitenast. fx-Schlüssel siehe applyFx in game.js. */
const SECTORS=[
  {n:'Feuer',col:'#ff8a2a',small:['+10 % Feuerschaden',{'inc.fire':.10}],notable:['Glutkern','+25 % Feuerschaden, +10 % Radius',{'inc.fire':.25,area:.10}],
   spur:['+5 % Tempo der Auto-Attacken',{as:.05}],spurN:['Lodernde Hast','+12 % Tempo der Auto-Attacken',{as:.12}],
   key:['Inferno','+50 % Feuerschaden. Du erleidest 10 % mehr Schaden.',{'inc.fire':.5,taken:.1}]},
  {n:'Blitz',col:'#bfe6ff',small:['+10 % Kettenschaden',{'inc.chain':.10}],notable:['Leitfähig','Ketten springen 1-mal öfter, +15 % Kettenschaden',{chain:1,'inc.chain':.15}],
   spur:['+2 % Krit-Chance',{crit:.02}],spurN:['Funkenblick','+6 % Krit-Chance',{crit:.06}],
   key:['Gewittersturm','Ketten springen 3-mal öfter. −15 % Schaden für alles.',{chain:3,more:-.15}]},
  {n:'Kälte & Fläche',col:'#9fe3ff',small:['+8 % Radius',{area:.08}],notable:['Eiskalt','+20 % Flächenschaden, +10 % Radius',{'inc.area':.2,area:.1}],
   spur:['−4 % Abklingzeit',{cdr:.04}],spurN:['Zeitkristall','−10 % Abklingzeit',{cdr:.10}],
   key:['Weltenbrecher','+40 % Radius. Auto-Attacken 20 % langsamer.',{area:.4,as:-.2}]},
  {n:'Geschosse',col:'#c58bff',small:['+10 % Geschossschaden',{'inc.proj':.10}],notable:['Salve','+1 Geschoss oder Ziel',{proj:1}],
   spur:['+5 % Tempo der Auto-Attacken',{as:.05}],spurN:['Schnellfeuer','+12 % Tempo der Auto-Attacken',{as:.12}],
   key:['Scharfschütze','+60 % Geschossschaden. 1 Geschoss weniger.',{'inc.proj':.6,proj:-1}]},
  {n:'Nahkampf',col:'#e8e8ff',small:['+12 % Nahkampfschaden',{'inc.melee':.12}],notable:['Blutklinge','+20 % Nahkampfschaden, Nahkampf heilt 3 % des Schadens',{'inc.melee':.2,mleech:.03}],
   spur:['+4 % Laufgeschwindigkeit',{spd:.04}],spurN:['Jäger','+8 % Laufgeschwindigkeit, +3 Leben pro Kill',{spd:.08,kill:3}],
   key:['Berserker','+40 % Schaden für alles. Keine Lebensregeneration.',{more:.4,noRegen:1}]},
  {n:'Verteidigung',col:'#9dff8a',small:['+12 maximales Leben',{life:12}],notable:['Bollwerk','+30 Leben, +40 Rüstung',{life:30,arm:40}],
   spur:['+0,8 Leben pro Sekunde',{regen:.8}],spurN:['Feldflasche','+1 Heiltrank-Ladung, +2 Leben pro Sekunde',{flask:1,regen:2}],
   key:['Unsterblich','+100 % maximales Leben. −30 % Schaden für alles.',{lifeMul:1,more:-.3}]}
];
const RINGN=['+6 % Schaden für alles',{'inc.all':.06}];

/* Aufstieg: frei mischbar. Jede Klasse hat 3 Knoten, die nacheinander gelernt werden. 2 Punkte pro bestandener Aufstiegsprüfung. */
const ASCT=[
  {n:'Pyromant',col:'#ff8a2a',nodes:[['pyro','Nachbeben','Jede Feuerexplosion löst 3 kleine Nachexplosionen aus.'],['pyro2','Feuerseele','+30 % Feuerschaden.',{'inc.fire':.3}],['pyro3','Scheiterhaufen','Brennende oder verfluchte Gegner explodieren beim Tod.']]},
  {n:'Sturmrufer',col:'#bfe6ff',nodes:[['storm','Funkenflug','Treffer von Pfeil-Geschossen lösen mit 12 % Chance einen Kettenblitz aus.'],['storm2','Hochspannung','Ketten springen 2-mal öfter.',{chain:2}],['storm3','Sturmtempo','+20 % Tempo der Auto-Attacken.',{as:.2}]]},
  {n:'Frostwächter',col:'#9fe3ff',nodes:[['frost','Winterhauch','Alle 4 Sekunden eine kostenlose Frostnova.'],['frost2','Sprödes Eis','Verlangsamte Gegner erleiden 25 % mehr Schaden.'],['frost3','Ewiger Winter','+25 % Radius.',{area:.25}]]},
  {n:'Klingentänzer',col:'#e8e8ff',nodes:[['blade','Klingenkranz','Zwei Klingen umkreisen dich.'],['blade2','Tanzschritt','+30 % Nahkampfschaden, +10 % Laufgeschwindigkeit.',{'inc.melee':.3,spd:.1}],['blade3','Klingensturm','Dein Dash trifft alle Gegner um dich hart.']]},
  {n:'Unbeugsam',col:'#9dff8a',nodes:[['iron','Eiserner Wille','+30 Leben. Unter 35 % Leben −40 % erlittener Schaden.',{life:30}],['iron2','Plattenhaut','+50 Rüstung.',{arm:50}],['iron3','Letztes Gefecht','Einmal pro Gebiet überlebst du einen tödlichen Treffer mit 30 % Leben.']]},
  {n:'Seelenernter',col:'#b07bff',nodes:[['reaper','Seelenhunger','Jeder 10. Kill heilt 10 % und gibt für das Gebiet +2 % Schaden.'],['reaper2','Blutzoll','+3 Leben pro Kill.',{kill:3}],['reaper3','Seelenkrug','+1 Heiltrank-Ladung. Tränke heilen 65 % statt 45 %.',{flask:1}]]}
];

/* Kugeln zum Craften. Vor jeder Anwendung kommt eine Frage: richtig = Kugel wirkt, falsch = Kugel ist weg. */
const ORBS={
  aug:{n:'Kugel der Erweiterung',col:'#7aa2ff',t:'item',w:30,d:'Fügt einem Gegenstand einen zufälligen Zusatzwert hinzu (höchstens 4). Ab 2 Zusatzwerten ist er selten.'},
  reroll:{n:'Kugel des Wandels',col:'#c58bff',t:'item',w:30,d:'Würfelt alle Zusatzwerte eines Gegenstands neu.'},
  qual:{n:'Kugel der Läuterung',col:'#f2c14e',t:'item',w:15,d:'Verstärkt alle Werte eines Gegenstands um 10 % (höchstens 3-mal).'},
  sock:{n:'Fassungskugel',col:'#3fe0b0',t:'gem',w:12,d:'Gibt einem eingesetzten Skill-Gem eine weitere Fassung (höchstens 5).'},
  map:{n:'Kartenkugel',col:'#ff6a5e',t:'map',w:13,d:'Wertet ein Gebiet für den nächsten Besuch auf: mehr Gegner, mehr Elite, bessere Beute (höchstens Stufe 3).'}
};

/* Code-Schreine: Python-Aufgaben je Gebiet, geprüft mit Natter (https://github.com/wi-wissen/natter, MIT).
   t: [Aufruf als Python, erwartetes Ergebnis als Python]. */
const CODE=[
 [{f:'bits_fuer',a:'Schreibe die Funktion bits_fuer(n). Sie gibt zurück, wie viele verschiedene Werte man mit n Bit darstellen kann.',
   s:'def bits_fuer(n):\n    # dein Code\n    pass\n\nprint(bits_fuer(4))  # zum Ausprobieren',t:[['bits_fuer(1)','2'],['bits_fuer(4)','16'],['bits_fuer(8)','256'],['bits_fuer(0)','1']]},
  {f:'binaer_zu_dezimal',a:'Schreibe binaer_zu_dezimal(s). s ist ein Text aus 0 und 1, zum Beispiel "1011". Gib die Dezimalzahl zurück. Versuche es ohne int(s, 2).',
   s:'def binaer_zu_dezimal(s):\n    wert = 0\n    # dein Code\n    return wert\n\nprint(binaer_zu_dezimal("1011"))',t:[['binaer_zu_dezimal("1011")','11'],['binaer_zu_dezimal("0")','0'],['binaer_zu_dezimal("11111111")','255'],['binaer_zu_dezimal("100")','4']]},
  {f:'byte_zu_bit',a:'Schreibe byte_zu_bit(b). Sie rechnet eine Anzahl Byte in Bit um.',
   s:'def byte_zu_bit(b):\n    # dein Code\n    pass\n\nprint(byte_zu_bit(2))',t:[['byte_zu_bit(1)','8'],['byte_zu_bit(3)','24'],['byte_zu_bit(0)','0']]}],
 [{f:'maximum',a:'Schreibe maximum(liste). Gib die größte Zahl der Liste zurück, ohne max() zu benutzen. Die Liste ist nie leer.',
   s:'def maximum(liste):\n    groesste = liste[0]\n    # dein Code\n    return groesste\n\nprint(maximum([3, 9, 2]))',t:[['maximum([3, 9, 2])','9'],['maximum([-5, -2, -9])','-2'],['maximum([7])','7'],['maximum([1, 2, 3, 4])','4']]},
  {f:'lineare_suche',a:'Schreibe lineare_suche(liste, wert). Gib die Stelle (den Index) zurück, an der wert zum ersten Mal steht, sonst -1.',
   s:'def lineare_suche(liste, wert):\n    # dein Code\n    return -1\n\nprint(lineare_suche([4, 8, 15], 8))',t:[['lineare_suche([4, 8, 15], 8)','1'],['lineare_suche([4, 8, 15], 16)','-1'],['lineare_suche([], 1)','-1'],['lineare_suche([5, 5], 5)','0']]},
  {f:'ist_sortiert',a:'Schreibe ist_sortiert(liste). Gib True zurück, wenn die Zahlen aufsteigend sortiert sind (gleiche Zahlen dürfen nebeneinander stehen), sonst False.',
   s:'def ist_sortiert(liste):\n    # dein Code\n    return True\n\nprint(ist_sortiert([1, 3, 2]))',t:[['ist_sortiert([1, 2, 3])','True'],['ist_sortiert([1, 3, 2])','False'],['ist_sortiert([])','True'],['ist_sortiert([2, 2, 5])','True'],['ist_sortiert([5, 1])','False']]}],
 [{f:'quadrate',a:'Schreibe quadrate(n). Gib eine Liste mit den Quadratzahlen von 1 bis n zurück, also für 3: [1, 4, 9].',
   s:'def quadrate(n):\n    ergebnis = []\n    # dein Code\n    return ergebnis\n\nprint(quadrate(3))',t:[['quadrate(3)','[1, 4, 9]'],['quadrate(0)','[]'],['quadrate(1)','[1]'],['quadrate(5)','[1, 4, 9, 16, 25]']]},
  {f:'zaehle_vokale',a:'Schreibe zaehle_vokale(text). Zähle a, e, i, o und u, egal ob groß oder klein geschrieben.',
   s:'def zaehle_vokale(text):\n    anzahl = 0\n    # dein Code\n    return anzahl\n\nprint(zaehle_vokale("Hallo"))',t:[['zaehle_vokale("Hallo")','2'],['zaehle_vokale("Informatik")','4'],['zaehle_vokale("xyz")','0'],['zaehle_vokale("AEIOU")','5']]},
  {f:'fakultaet',a:'Schreibe fakultaet(n). Die Fakultät ist das Produkt 1 · 2 · … · n. Die Fakultät von 0 ist 1.',
   s:'def fakultaet(n):\n    # dein Code\n    pass\n\nprint(fakultaet(5))',t:[['fakultaet(0)','1'],['fakultaet(1)','1'],['fakultaet(5)','120'],['fakultaet(10)','3628800']]}],
 [{f:'ist_gueltige_ip',a:'Schreibe ist_gueltige_ip(text). Eine IPv4-Adresse hat genau vier Teile, getrennt durch Punkte. Jeder Teil ist eine Zahl von 0 bis 255. Gib True oder False zurück.',
   s:'def ist_gueltige_ip(text):\n    teile = text.split(".")\n    # dein Code\n    return False\n\nprint(ist_gueltige_ip("192.168.0.1"))',t:[['ist_gueltige_ip("192.168.0.1")','True'],['ist_gueltige_ip("256.1.1.1")','False'],['ist_gueltige_ip("1.2.3")','False'],['ist_gueltige_ip("10.0.0.255")','True'],['ist_gueltige_ip("a.b.c.d")','False']]},
  {f:'pakete',a:'Schreibe pakete(groesse, paketgroesse). Eine Datei wird in Pakete zerlegt. Gib zurück, wie viele Pakete nötig sind. Ein angefangenes Paket zählt mit.',
   s:'def pakete(groesse, paketgroesse):\n    # dein Code\n    pass\n\nprint(pakete(1000, 300))',t:[['pakete(1000, 300)','4'],['pakete(900, 300)','3'],['pakete(0, 300)','0'],['pakete(1, 300)','1']]},
  {f:'endung',a:'Schreibe endung(adresse). Gib den Teil nach dem letzten Punkt zurück, für "www.schule.de" also "de".',
   s:'def endung(adresse):\n    # dein Code\n    pass\n\nprint(endung("www.schule.de"))',t:[['endung("www.schule.de")','"de"'],['endung("beispiel.com")','"com"'],['endung("a.b.c.org")','"org"']]}],
 [{f:'caesar',a:'Schreibe caesar(text, k). Verschiebe jeden Großbuchstaben A bis Z um k Stellen im Alphabet, nach Z geht es mit A weiter. Alle anderen Zeichen bleiben gleich. Tipp: ord() und chr().',
   s:'def caesar(text, k):\n    ergebnis = ""\n    for zeichen in text:\n        # dein Code\n        ergebnis = ergebnis + zeichen\n    return ergebnis\n\nprint(caesar("ABC", 3))',t:[['caesar("ABC", 3)','"DEF"'],['caesar("XYZ", 3)','"ABC"'],['caesar("HALLO WELT", 1)','"IBMMP XFMU"'],['caesar("A", 26)','"A"']]},
  {f:'ist_sicher',a:'Schreibe ist_sicher(passwort). Ein Passwort ist sicher, wenn es mindestens 10 Zeichen hat und mindestens eine Ziffer, einen Großbuchstaben und einen Kleinbuchstaben enthält.',
   s:'def ist_sicher(passwort):\n    # dein Code\n    return False\n\nprint(ist_sicher("Hallo12345"))',t:[['ist_sicher("Hallo12345")','True'],['ist_sicher("hallo12345")','False'],['ist_sicher("Kurz1")','False'],['ist_sicher("LangesPasswort")','False'],['ist_sicher("ABCDEFGH1x")','True']]},
  {f:'maskiere',a:'Schreibe maskiere(email). Behalte den ersten Buchstaben, ersetze den Rest vor dem @ durch *** und behalte alles ab dem @.',
   s:'def maskiere(email):\n    # dein Code\n    pass\n\nprint(maskiere("anna@schule.de"))',t:[['maskiere("anna@schule.de")','"a***@schule.de"'],['maskiere("max.muster@web.de")','"m***@web.de"']]}],
 [{f:'filtere',a:'Schreibe filtere(daten, mindestalter). daten ist eine Liste von Datensätzen wie {"name": "Ada", "alter": 17}. Gib eine Liste mit den Namen aller Datensätze zurück, deren Alter mindestens mindestalter ist.',
   s:'def filtere(daten, mindestalter):\n    namen = []\n    # dein Code\n    return namen\n\nschueler = [{"name": "Ada", "alter": 17}, {"name": "Ben", "alter": 15}]\nprint(filtere(schueler, 16))',
   t:[['filtere([{"name": "Ada", "alter": 17}, {"name": "Ben", "alter": 15}], 16)','["Ada"]'],['filtere([], 10)','[]'],['filtere([{"name": "Cem", "alter": 12}, {"name": "Dana", "alter": 12}], 12)','["Cem", "Dana"]']]},
  {f:'mittelwert',a:'Schreibe mittelwert(liste). Gib den Durchschnitt der Zahlen zurück, wie =MITTELWERT() in der Tabellenkalkulation. Die Liste ist nie leer.',
   s:'def mittelwert(liste):\n    # dein Code\n    pass\n\nprint(mittelwert([2, 4]))',t:[['mittelwert([2, 4])','3'],['mittelwert([5])','5'],['mittelwert([1, 2])','1.5'],['mittelwert([1, 2, 3, 4])','2.5']]},
  {f:'zaehle',a:'Schreibe zaehle(daten, feld, wert). Zähle die Datensätze, bei denen daten[i][feld] gleich wert ist, wie COUNT mit WHERE in SQL.',
   s:'def zaehle(daten, feld, wert):\n    # dein Code\n    return 0\n\nklasse = [{"name": "Ada", "kurs": "Info"}, {"name": "Ben", "kurs": "Mathe"}]\nprint(zaehle(klasse, "kurs", "Info"))',
   t:[['zaehle([{"name": "Ada", "kurs": "Info"}, {"name": "Ben", "kurs": "Mathe"}], "kurs", "Info")','1'],['zaehle([], "kurs", "Info")','0'],['zaehle([{"k": 1}, {"k": 1}, {"k": 2}], "k", 1)','2']]}]
];
