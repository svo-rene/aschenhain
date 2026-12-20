# Aschenhain

> **Work in Progress** – das Spiel ist noch mitten in der Entwicklung. Rückmeldungen sind willkommen.

Ein Informatik-Lernspiel im Browser: ein Action-Rollenspiel aus der Ich-Perspektive mit einfacher Würfelgrafik.
Die Angriffe feuern von selbst, du läufst, weichst aus und setzt Fähigkeiten mit Abklingzeit ein.

**Spielen:** https://svo-rene.github.io/aschenhain/

## Worum es geht

- **Neun Gebiete**, gekoppelt an die Lernbereiche des Kurses. Jedes Gebiet hat fünf Schreine und am Ende einen Wächter. Er lässt sicher einen gelben Gegenstand und eine Fähigkeit fallen, dazu eine zufällige Extra-Beute und mit 25 % Chance einen legendären Gegenstand. Nach dem ersten Wächter sind die Fähigkeiten freigeschaltet. Gebiet 1 ist zum Reinkommen gedacht.
- **Wissensschreine:** Eine richtige Antwort ruft Wächter mit Beute herbei, und der Merksatz zur Frage wird kurz eingeblendet. Die Fragen werden von Schrein zu Schrein anspruchsvoller (★ Grundwissen, ★★ Anwenden, ★★★ Beurteilen). Danach entscheidest du: Schatz sichern oder noch eine Frage wagen (stärkere Gegner, bessere Beute). Wer dabei falsch antwortet, verliert nur den Schatz. Bei der ersten Frage gibt es eine zweite Chance.
- **Fortschritt bleibt:** Nach einem Tod bleiben gereinigte Schreine gereinigt.
- **Code-Schreine:** einmal pro Gebiet eine echte Python-Aufgabe. Der Code läuft mit [Natter](https://github.com/wi-wissen/natter) direkt im Browser und wird mit Testfällen geprüft. Verlangt die Aufgabe einen eigenen Lösungsweg, sind Abkürzungen wie `int(bits, 2)` gesperrt.
- **Vier Klassen:** Ritter (Schwert und Schild, mehr Leben, größerer Rucksack), Magier (Stab, kürzere Abklingzeiten), Golemancer (Zauberstab, kämpfende Golems) und Pfadfinderin (Bogen und Köcher, schneller). Die Klasse legt nur Startwaffe und Bonus fest, alles andere steht allen offen.
- **Waffen:** Die Hauptwaffe bringt die erste Auto-Attacke mit (Schwert, Zweihandschwert, Zauberstab, Stab, Bogen, Armbrust). Wer die Waffe wechselt, wechselt die Auto-Attacke. Schild und Köcher kommen in die Nebenhand.
- **Fähigkeiten:** vier Auto-Attacken, aktive Fähigkeiten mit Vor- und Nachteilen, Verstärker, die eine Fähigkeit verändern.
- **Talentbaum ohne Klassen** von Anfang an: Jede Stufe bringt einen Punkt. Aufstiegsklassen frei kombinierbar.
- **Python-Labor mit Schriftrollen:** Jede Schriftrolle schaltet ein Python-Werkzeug frei und erklärt es (Funktionen, Wahrheitswerte, Texte, Dictionaries, Listen, Schleifen). Damit programmiert man Schritt für Schritt einen Beutefilter und einen Begleiter-Golem. Schriftrollen gibt es als Beute und beim Händler.
- **Atlas** als Endgame, **Kurzrunde** (ca. 15 Minuten) und **entspannter Modus**.
- **Händler und Rucksack:** feste Angebote, die nach jedem Wächter wechseln, gezielt Gegenstände und Fähigkeiten verkaufen, schwächere Beute im Rucksack aufheben. Beim ersten Wächter wählt man seine erste neue Fähigkeit selbst.
- **Werkbank:** Kugeln verändern Gegenstände, Fähigkeiten und Karten, wirken aber nur nach einer richtig beantworteten Frage.
- **Eigene Fragen** der Lehrkraft (im Hauptmenü), Spielstand als JSON sichern und laden.

## Steuerung

WASD laufen · Maus zielen · Q/E/R/rechte Maustaste Fähigkeiten · Shift Ausweichen · F Trank · Tab Fähigkeiten · T Talente · K Werkbank · L Labor · J Kodex · Esc Pause

## Technik

Reines HTML/JavaScript ohne Build-Schritt: `index.html`, `style.css`, `data.js` (Gebiete, Fragen, Skills, Code-Aufgaben), `game.js`.
Three.js r128 und Natter werden von CDNs geladen. Spielstände liegen im `localStorage` des Browsers.
