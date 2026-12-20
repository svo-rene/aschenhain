# Aschenhain

> **Work in Progress** – das Spiel ist noch mitten in der Entwicklung. Rückmeldungen sind willkommen.

Ein Informatik-Lernspiel im Browser: ein Action-Rollenspiel aus der Ich-Perspektive mit einfacher Würfelgrafik.
Die Angriffe feuern von selbst, du läufst, weichst aus und setzt Fähigkeiten mit Abklingzeit ein.

**Spielen:** https://svo-rene.github.io/Aschenhain/

## Worum es geht

- **Sechs Gebiete**, je ein Lernbereich: Daten & Rechner, Algorithmen & Logik, Programmieren, Netze & Internet, Sicherheit & Datenschutz, Datenbanken & Tabellen.
- **Wissensschreine:** Eine richtige Antwort ruft Wächter mit Beute herbei. Danach entscheidest du: Schatz sichern oder noch eine Frage wagen (stärkere Gegner, bessere Beute). Eine falsche Antwort kostet den ganzen Schatz.
- **Code-Schreine:** einmal pro Gebiet eine echte Python-Aufgabe. Der Code läuft mit [Natter](https://github.com/wi-wissen/natter) direkt im Browser und wird mit Testfällen geprüft.
- **Gems:** vier Auto-Attacken, aktive Fähigkeiten mit Vor- und Nachteilen, Unterstützungs-Gems.
- **Talentbaum ohne Klassen**, Aufstiegsklassen frei kombinierbar.
- **Werkbank:** Kugeln verändern Gegenstände, Gems und Karten, wirken aber nur nach einer richtig beantworteten Frage.
- **Eigene Fragen** der Lehrkraft (im Hauptmenü), Spielstand als JSON sichern und laden.

## Steuerung

WASD laufen · Maus zielen · Q/E/R/rechte Maustaste Fähigkeiten · Shift Ausweichen · F Trank · Tab Gems · T Talente · K Werkbank · Esc Pause

## Technik

Reines HTML/JavaScript ohne Build-Schritt: `index.html`, `style.css`, `data.js` (Gebiete, Fragen, Skills, Code-Aufgaben), `game.js`.
Three.js r128 und Natter werden von CDNs geladen. Spielstände liegen im `localStorage` des Browsers.
