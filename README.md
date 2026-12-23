# Aschenhain

> **Work in Progress** – das Spiel ist noch mitten in der Entwicklung. Rückmeldungen sind willkommen.

Ein Informatik-Lernspiel im Browser: ein Action-Rollenspiel aus der Ich-Perspektive mit einfacher Würfelgrafik.
Die Angriffe feuern von selbst, du läufst, weichst aus und setzt Fähigkeiten mit Abklingzeit ein.

**Spielen:** https://svo-rene.github.io/aschenhain/

## Worum es geht

- **Neun Akte**, jeder mit **fünf kleinen Gebieten** und einer **Boss-Arena**. In jedem Gebiet stehen feste Gegnergruppen, es kommen keine neuen nach. Sind die ein bis zwei Wissensschreine gereinigt, erscheint ein kleiner Wächter und danach das Portal ins nächste Gebiet. Der Akt-Boss hat drei Phasen. Bei zwei Dritteln und einem Drittel seines Lebens schützt er sich mit einem Schild: Oben steht eine Aufgabe zu seinem Thema (beim Volladdierer Summe und Übertrag, beim Standardgateway der Weg eines Pakets), am Boden liegen Platten mit Antworten. Zwei richtige Platten zerbrechen den Schild. Dazu kommen viele Angriffe, die sich am Boden ankündigen: pinke Flächen mit weißem Rand füllen sich, grüne Flächen sind sicher. Wer mehrmals am selben Boss scheitert, bekommt einen Tipp zum Angriff und den entspannten Modus angeboten. Nach dem Akt-Boss führt das Portal direkt ins Lager. Nach einem Tod startet nur das aktuelle Gebiet neu.
- **Wissensschreine:** Nach jeder Antwort steht sofort da, ob sie richtig war, dazu die richtige Lösung und der Merksatz. Eine richtige Antwort ruft Wächter mit Beute herbei. Bei der ersten Frage gibt es eine zweite Chance. Akt 1 beginnt mit leichten Fragen und bleibt bei ★. Danach richtet sich die Schwierigkeit auch nach den letzten Antworten.
- **Gefahr im Gebiet:** Eine Frage reinigt den Schrein. Wer weitere Fragen wagt (★ Grundwissen, ★★ Anwenden, ★★★ Beurteilen), macht mit jeder richtigen Antwort das ganze Gebiet schwerer: Gegner und Wächter bekommen 15 % mehr Leben und 8 % mehr Schaden, dafür gibt es 25 % mehr Gold, Kugeln und Funde und bessere Karten zur Wahl. Ab Gefahr 3 darf man beim Wächter zwei Dinge nehmen. So bestimmt jeder selbst, wie schwer das Spiel ist. Im nächsten Gebiet beginnt die Gefahr wieder bei 0.
- **Ereignisse:** In jedem Gebiet außer dem allerersten steht ein violetter Lichtstrahl für ein freiwilliges Ereignis: einen Datendieb fangen, eine Datensicherung verteidigen, am Bit-Schloss eine Zahl mit Bodenplatten einstellen, Steine der Größe nach berühren oder ein Paket über drei Router bringen, bevor seine TTL abläuft. In späteren Akten kommen Hexadezimalzahlen dazu. Zur Belohnung wählt man einen Segen für das ganze Gebiet, zwei Kugeln oder Gold.
- **Begleiter:** Einer kommt mit. In den Akten 1 bis 4 schließt sich nach dem Wächter von Gebiet 4 je ein Tier nach Wahl an: Eule (Krit), Schildkröte (Schutz), Fuchs (holt Beute, mehr Gold) oder Motte (schwächt Gegner). Der Golem aus dem Python-Labor greift an, wen der eigene Code auswählt. Alle fressen aussortierte Beute und wachsen bis Stufe 10, ab Stufe 4 und 8 bekommen sie eine weitere Fähigkeit. Füttern und Wechseln geht im Inventar unter „Begleiter“.
- **Schreine zum Anfassen:** Viele Schreine stellen statt einer Frage eine Aufgabe zum Themenbereich. *Reihenfolge:* Codezeilen oder Arbeitsschritte ordnen. *Fehlersuche:* die falsche Zeile finden und richtigstellen. *Weg ablaufen:* über Bodenplatten den kürzesten Weg, die binäre Suche, einen Suchbaum, einen Automaten, einen Codebaum oder einen Entscheidungsbaum ablaufen, jedes Mal neu ausgewürfelt. Man hat zwei Versuche. Die Inhalte stehen in `TASKS` in `data.js`. `node tools/taskcheck.js` führt alle Programme samt falschen Reihenfolgen und Reparaturen wirklich aus (braucht Python 3).
- **Beute-Wahl:** Nach jedem Schrein, Wächter und Boss liegen drei passende Gegenstände als Karten bereit, meist einer für Schaden, einer zum Überleben und einer zum Ausprobieren. Man nimmt einen und trägt ihn sofort, oder man nimmt Gold. Am Schrein kann man die Karten auch aufs Spiel setzen und mit einer weiteren Frage bessere erspielen. Bosse haben immer etwas Einzigartiges dabei. Am Boden liegen nur noch selten Gegenstände.
- **Noch üben:** Falsch beantwortete Fragen kommen an den Schreinen wieder und stehen bis dahin im Kodex unter „Noch üben“.
- **Themenbereiche:** Ohne Auswahl spielt man alle neun, je Akt einen. Im Lager wählst du Klassenstufe, Lernbereiche oder einzelne Unterthemen. Die Auswahl gilt in allen Akten, auch an den Code-Schreinen. Ohne Auswahl folgt jeder Akt seinem Lernbereich.
- **Code-Schreine:** einmal pro Akt eine echte Python-Aufgabe, meist eine Standardaufgabe wie Summe, Minimum, Zählen oder eine kleine Klasse. Die leichteste offene Aufgabe kommt zuerst. Über dem Editor stehen Beispiele mit Ergebnis, und ein Beispielaufruf ist im Startcode vorgegeben. Der Code läuft mit [Natter](https://github.com/wi-wissen/natter) direkt im Browser und wird mit Testfällen geprüft. Typische Fehler wie `print` statt `return` oder ein vergessenes `self` erklärt das Spiel gezielt.
- **Vier Klassen:** Ritter, Magier, Golemancer und Pfadfinderin. Die Klasse legt nur Startwaffe und Bonus fest, alles andere steht allen offen.
- **Weltkarte:** Alle neun Akte liegen als Länder auf einer gemalten Karte, verbunden durch einen Weg mit den Orten (fünf Gebiete und ★ Boss). Grün heißt geschafft, Gold heißt „hier geht es weiter“, grau mit Schloss heißt gesperrt. Ein Klick auf einen Ort zeigt darunter, was dort wartet, der Knopf daneben startet. Im Spiel öffnet M dieselbe Karte, auch zum Reisen.
- **Beute-Karten:** Was du aufhebst oder auswählst, erscheint rechts kurz mit Werten, Vergleich und dem Hinweis, ob es angelegt wurde oder im Rucksack liegt.
- **Gegenstände:** zehn Plätze (Waffe, Nebenhand, Helm, Amulett, Brust, Handschuhe, Hose, Stiefel und zwei Ringe) mit vielen Zusatzwerten (Angriffstempo, Abklingzeit, Krit, Elementarschaden, Leben pro Kill …). Legendäre Gegenstände tragen die Namen von Informatik-Pionierinnen und -Pionieren und haben eine eigene Mechanik, zum Beispiel eine Flammenspur, zusätzliche Feuerbälle oder eine Dornen-Aura.
- **Inventar und Charakter** in einem Fenster: Figur mit Ausrüstungsplätzen, Rucksack als Raster, Vergleich im Tooltip, Doppelklick oder Rechtsklick legt an. Beim Händler steht links das Angebot, rechts der eigene Rucksack. Beute und Händlerware passen meist zur eigenen Waffe, das Angebot lässt sich gegen Gold neu würfeln, und der Rucksack (16 Plätze) lässt sich dreimal vergrößern. Einzigartiges wird nie automatisch eingeschmolzen.
- **27 Fähigkeiten und 18 Verstärker**, die man im Inventar wie Ausrüstung auf ihre Plätze zieht (viele heißen nach einem Fachbegriff, den die Beschreibung kurz erklärt, zum Beispiel Haltepunkt, Firewall oder Broadcast), ein **Talentbaum ohne Klassen** und **Aufstiegswege** (besonders starke Talente, die es für bestandene Aufstiegsprüfungen nach einem Akt-Boss gibt). Im Talentbaum ist jeder Talentpunkt eine Wahl aus fünf Talenten, je eines für Nahkampf, Geschosse, Magie, Verteidigung und „Für alle“. Das gewählte Talent rastet ein, danach kommt die nächste Wahl. Jede fünfte Wahl ist eine große: Sie ändert, wie man spielt (zum Beispiel „Bloße Hände“, „Autopilot“ oder „Zweiter Ring“). Für Gold lässt sich jedes Talent gegen ein anderes derselben Wahl tauschen. Eine Empfehlung zeigt, was zur eigenen Spielweise passt.
- **Python-Labor mit Schriftrollen** (ab dem ersten Code-Schrein in Akt 1): Schritt für Schritt einen Beutefilter und einen Begleiter-Golem programmieren. Der eigene Filter tauscht auch bei der Beute-Wahl unpassende Karten einmal aus. Was er am Boden aussortiert, frisst der Begleiter, ohne Begleiter wird es zu Gold.
- **Atlas** als Endgame, **Kurzrunde** und **entspannter Modus**.
- **Werkbank (ab Akt 2):** Kugeln verändern Gegenstände, Fähigkeiten und Karten, wirken aber nur nach einer richtig beantworteten Frage. Einzigartige Gegenstände wachsen mit dem Akt, in dem sie gefunden wurden, und lassen sich an der Werkbank für Gold und eine Kugel auf den aktuellen Akt aufwerten.
- **Spielstand** als JSON sichern und laden.
- **Pause:** Solange ein Fenster offen ist (Inventar, Talente, Händler, Fragen …), steht das Spiel vollständig still. Oben erscheint dann eine Leiste, mit der man direkt zwischen Inventar, Karte, Talenten und den anderen Fenstern wechselt.

## Steuerung

Standard: WASD laufen · Maus zielen · Q/E/R/rechte Maustaste Fähigkeiten · Shift Ausweichen · F Trank · I oder Tab Inventar und Fähigkeiten · M Karte · T Talente · K Werkbank · L Labor · J Kodex · P oder Esc Pause

Alle Tasten sind frei belegbar (Startbildschirm oder Pause-Menü → „Tastenbelegung“), auch auf Maustasten und das Mausrad. Die Belegung wird im Browser gespeichert und wandert mit dem JSON-Export mit.

## Technik

Reines HTML/JavaScript ohne Build-Schritt: `index.html`, `style.css`, `data.js` (Gebiete, Fragen, Skills, Code-Aufgaben), `look.js` (Baupläne für Gegner und Landschaft aus Blöcken), `game.js`.
Alle Blöcke eines Körperteils werden zu einem Modell verschmolzen und von gleichen Gegnern geteilt. Mehr Blöcke in `look.js` kosten deshalb kaum Leistung.
Three.js r128 und Natter werden von CDNs geladen. Spielstände liegen im `localStorage` des Browsers.

## Fragen prüfen

`node tools/qcheck.js` prüft `data.js`: Anzahl je Lernbereich, doppelte Fragen, Unterthemen und ob die richtige Antwort zu oft die längste ist.

`data.js` ist die einzige Quelle der Fragen. Der Ordner `content/` enthält dieselben Fragen je Lernbereich als gut lesbare JSON-Dateien, zum Nachschlagen und Weiterverwenden. Das Spiel liest ihn nicht. Nach jeder Änderung an den Fragen schreibt `node tools/export-content.js` die Dateien neu, `node tools/export-content.js --check` meldet, ob sie noch zum Stand von `data.js` passen.
