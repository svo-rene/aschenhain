# Fachpakete

Ein Fachpaket enthält Fragen und Aufgaben für ein Fach und eine Klassenstufe. Das Grundspiel (Kampf, Beute, Talente, Karte) bleibt gleich.

## Eigenes Paket ohne Programmieren

1. `vorlage.xlsx` herunterladen (auch im Startmenü unter „Eigene Fragen laden“) und ausfüllen.
2. Im Startmenü laden. Das Spiel überspringt fehlerhafte Zeilen und nennt sie mit Zeilennummer.
3. Weitergeben: die Datei verschicken oder sie an einer Adresse ablegen, die andere Seiten laden dürfen, und den Link aus dem Startmenü teilen.

Geladen werden `.xlsx`, `.csv` und aus einer Tabelle kopierter Text. Ein vollständiges Beispiel steht in `beispiel.csv` (Klasse 5, Biologie).

**Oben:** `Klasse`, `Fach`, wahlweise `Titel`, `Beschreibung`, `Vorlesen` (ja: liest von Anfang an vor und zeigt kurze Texte) und `Entspannt` (ja: leichter Modus von Anfang an).

| Spalte | Inhalt |
|---|---|
| Lernbereich, Thema | leer = wie die Zeile darüber |
| Art | leer oder `Frage`, `Sammeln`, `Ordnen`, `Ordnen (Code)` |
| Stufe | 1 Grundwissen, 2 Anwenden, 3 Beurteilen |
| Frage | **Pflicht** |
| Richtig | **Pflicht.** Beim Sammeln mindestens drei Begriffe, beim Ordnen drei bis neun Teile in richtiger Reihenfolge, getrennt mit `\|` |
| Falsch 1 bis 3 | mindestens eine falsche Antwort. Beim Sammeln je ein falscher Begriff, dahinter nach `\|` der Grund. Beim Ordnen leer |
| Merksatz | erscheint nach der Antwort und im Kodex |
| Bild | Adresse mit `https://` oder Datei in `pakete/` |

Fragen allein reichen, mindestens vier. Fehlen Aufgaben zum Sammeln und Ordnen, stellt das Spiel dort Fragen. Antworten bis 26 Zeichen passen auf die Platten in der Landschaft.

`node tools/paketcheck.js meine.csv` prüft eine Datei.

## Fest eingebautes Paket mit eigenen Mechaniken

Feste Pakete stehen für alle in der Auswahl: Datei in `pakete/` anlegen, `paket({…})` aufrufen und die Datei in `index.html` eintragen. Vorbilder sind `informatik.js`, `informatik7-10.js`, `mathe1.js`, `physik6.js` bis `physik10.js`. Die Schreibhilfe `pakBau` steht in `pakete.js`. Schalter bestimmen, welche Mechaniken ein Fach mitbringt:

- `inf`: Python-Labor, Code-Schreine, Bit-Schloss, Wege ablaufen, Aufgaben der Atlas-Bosse, geheime Kammern
- `plus`: Plus-Schloss
- `mech`: eigene Aufgaben im Gelände, bisher `strahl` (Zahlenstrahl), `hol` (Zehnerfeld ergänzen), `versuch` (Hebel, Feder, Block heben, Kugelbahn, Stromkreis, Spiegel, Waage, Messzylinder, Modellauto, Aggregatzustand, Programm-Roboter, Binär-Schalter) und am Boss-Schild `paar` (Zahlen- oder Wertepaare). `folge` und `schild` legen die Reihenfolge fest, `stein` die Werte für das Ereignis „Steine sortieren“. `wege` gibt Wege zum Ablaufen frei (`[Weg, Lernbereich, Unterthema, Stufe]`), `bit` die Themen, bei denen das Bit-Schloss kommt (`[Lernbereich, Unterthema]`)
- Lernbereiche dürfen `code` enthalten: Funktionen für den Code-Schrein, siehe `inf10`
- `mech.wie`: Einführung, wenn eine Mechanik zum ersten Mal kommt: `{n:'Name', s:['Schritt 1', 'Schritt 2'], m:'Regel', b:'Beispiel'}`
- Fragen dürfen `svg` (Zeichnung), `sl` (Zeichnung zur Lösung) und `v` (Daten für einen Versuch) enthalten, siehe Kopf von `physik6.js` bis `physik10.js`
- `orte`, `bosse`: je neun Namen für Gebiete und Akt-Bosse
- `klein`: kurze Texte und Vorlesen von Anfang an
- `leicht`: entspannter Modus von Anfang an
