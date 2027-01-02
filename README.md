# mod_pinnwand – Moodle-Aktivitätsplugin

Mobiltaugliche Aktivität: Foto aufnehmen (Kamera oder Datei) → Trapez/Perspektive
entzerren → zuschneiden → Farbe nachbearbeiten → optionales Zeichenraster
(quadratisch oder feste Anzahl Unterteilungen, wird mit dem Bild gespeichert) →
Ergebnis auf einer frei anordenbaren Leinwand (Galerie mit Klick-Vergrößerung).
Optionale Einwilligungs-Checkbox pro Foto ("Verwendung auf Schulwebseite"),
konfigurierbares Maximum an Bildern pro Lernender/m.

## Installation

1. Diesen Ordner als `pinnwand` nach `<moodle>/mod/` kopieren
   (Ergebnis: `<moodle>/mod/pinnwand/version.php` etc.).
2. Als Admin einloggen → Website-Administration → Benachrichtigungen,
   Installation bestätigen (legt die Tabellen `pinnwand`, `pinnwand_photos`,
   `pinnwand_threads` und `pinnwand_thread_items` an).
3. Aktivität "Pinnwand" ist danach in jedem Kurs hinzufügbar.

## Technische Hinweise

- **Layout**: `view.php` unterscheidet zwei Fälle - im Kurs-Bearbeiten-Modus
  ein normaler Moodle-View (`incourse`, mit Zugriff auf die
  Aktivitätseinstellungen), sonst direkt die eigenständige Vollbild-App
  (`embedded`, `styles.css` + `js/app.js`), damit die Bedienung auf dem
  Smartphone nicht durch Navigation/Blöcke gestört wird.
- **Kein Build-Schritt**: `js/app.js` ist bewusst als einfaches, direkt
  eingebundenes Skript geschrieben (kein AMD/RequireJS), das über Moodles
  Standard-AJAX-Endpunkt (`lib/ajax/service.php`) mit den in
  `classes/external.php` definierten Web-Services kommuniziert.
- **Einbettung in andere Werkzeuge** (seit 0.169.0, für Collegare): Setzt die
  Gastgeberseite `window.pinnwandConfig.transport = { name, call(methodname,
  args), slidemedia(fields) }`, gehen alle Web-Service-Aufrufe und das
  Hochladen von Folienmedien dorthin statt an Moodle. Methodennamen,
  Argumente und Antworten bleiben dieselben. Ohne `transport` ändert sich in
  Moodle nichts; so bleibt ein Quellstand für beide. Seit 0.170.0 kann der
  Transport zusätzlich `subscribe(callback)` anbieten: Meldet er darüber
  Änderungen anderer, lädt die Pinnwand Objekte, Fäden, Board-Namen und
  Notizen neu, sobald gerade niemand zieht, tippt oder einen Dialog offen hat
  (gemeinsames Bearbeiten in Echtzeit).
- **Einzel-Editor zum Einbetten** (seit 0.173.0): Mit `pinnwandConfig.editorOnly =
  { kind: 'wordart' | 'shape' | 'formula', data?, onDone(result), onCancel() }`
  startet `js/app.js` ohne Pinnwand und ohne Server nur den WordArt-Editor, den
  Formen-Editor (Zettel mit Kartenform) oder den Formel-Editor. `onDone` bekommt
  `{svg, data}` (SVG mit eingebetteten Schriften, `data` = Zettel als JSON zum
  späteren Weiterbearbeiten) bzw. `{tex}`. Collegare nutzt das für „Einfügen“ in
  den Folien.
- **WordArt und Formen** (0.173.0): Neben Bogen, Welle und Kreis gibt es
  Halbbögen, Doppelwelle und Schräg sowie Verformungen der Buchstaben wie in
  LibreOffice Fontwork (Aufblähen, Stauchen, Perspektive nach rechts/links,
  Dreieck, Dreieck umgekehrt, Wellenhöhe); Bögen wirken bei WordArt jetzt auch
  auf den Haupttext und bleiben im Editor sichtbar, bis man hineinklickt. 19
  einstellbare Formen (Eckenrundung, Pfeilspitze und Schaft, Doppelpfeil,
  Winkelpfeil, Ring- und Rahmenstärke, Plus, Kreisausschnitt, Bogenband,
  Trapez, Parallelogramm, Vieleck, Zylinder, Würfel, Plakette, Banner) mit
  Reglern wie bei Stern und Sprechblase. Formel-Dialog: Strg+Eingabe übernimmt,
  Escape bricht ab.
- **Perspektivkorrektur**: projektive Entzerrung (Heckbert-Methode, Abbildung
  Einheitsquadrat → Viereck, pixelweise mit bilinearer Interpolation). Läuft
  vollständig im Browser über `<canvas>`.
- **Speicherung**: Bilder werden serverseitig aus dem vom Client gerenderten
  Canvas (inkl. Zuschnitt, Farbkorrektur und eingebranntem Raster) als JPEG
  über die Moodle File API gespeichert (`mod_pinnwand`/`photo`).
- **Vendor-Bibliothek**: `js/vendor/impress.js` (MIT-lizenziert, unverändert
  von github.com/impress/impress.js übernommen, siehe `thirdpartylibs.xml`)
  für den Präsentationsmodus des Roten Fadens - wird nur bei Bedarf per
  `<script>`-Tag nachgeladen, nicht bei jedem Seitenaufruf.
- **Rechte**: `mod/pinnwand:submit` (Fotos aufnehmen, Faden-Stationen
  hinzufügen), `mod/pinnwand:view`, `mod/pinnwand:viewall` (Lehrkraft-
  Übersicht `manage.php`, Post-Stream, Fotos anderer auf eigenes Board
  übernehmen), `mod/pinnwand:manage`.

## Strukturformeln im Formeleditor (0.183.0)

Der Reiter „Chemie“ hat eine Gruppe „Strukturformel“: **Zeichnen** öffnet einen Zeichen-Editor (Bindungen, Atome,
Ringe, Ladungen, freie Elektronenpaare, Radikale, Keile); ist die Schreibmarke in einer Strukturformel, wird diese
bearbeitet. **SMILES** nimmt die Kurzschreibweise (`\smiles{CCO}` Ethanol, `\smiles{c1ccccc1}` Benzol), die Anordnung
berechnet SmilesDrawer, aromatische Ringe erscheinen als abwechselnde Doppelbindungen. Dazu Vorlagen: Wasser,
Ammoniak und Kohlenstoffdioxid als Lewis-Formeln, Ethanol, Essigsäure, Glycin, Benzol, Cyclohexan, Glucose.

- Gezeichnete Formeln stehen als `\struktur{…}` im Quelltext: Atome mit Lage (`O@0,0.3/p45,135` = Sauerstoff mit
  zwei freien Elektronenpaaren), dann `|` und die Bindungen (`0-1`, `0=1`, `0#1`, Keil `0^1`, gestrichelt `0~1`).
- Gezeichnet werden beide Arten von `js/formeleditor/struktur.js` als SVG in der Textfarbe (Tag und Nacht):
  Skelettformel mit C ohne Buchstaben, C mit Buchstaben, sobald H-Atome daran gezeichnet sind (Valenzstrichformel),
  freie Elektronenpaare als Striche wie in der Schule, Ladungen, Radikale, Doppelbindungen im Ring nach innen.
- Strukturformeln stehen zwischen anderen Formelteilen: `\smiles{C=C} \ce{+ Br2 ->} \smiles{BrCCBr}`. In `\frac`
  oder anderen Klammern erscheinen sie nur als „[Strukturformel]“.
- **Nur bei Bedarf geladen:** `struktur.js` (klein) lädt mit dem Formeleditor für die Knopfbilder bzw. auf der
  Pinnwand, sobald eine Karte eine Strukturformel zeigt; SmilesDrawer (`js/vendor/smiles-drawer`, 190 kB, MIT) erst
  bei `\smiles`; der Zeichen-Editor Kekule.js (`js/vendor/kekule`, nur die nötigen Teile, 2,5 MB, MIT) erst beim
  Klick auf „Zeichnen“. Formeln ohne Strukturformel laden nichts davon.
- Grenzen: Der Zeichen-Editor ist englisch beschriftet. Pfeile und Texte aus dem Zeichen-Editor werden nicht
  übernommen, nur Moleküle; Reaktionsgleichungen setzt man aus Strukturformeln und `\ce{…}` zusammen.

## Freistellen direkt auf der Pinnwand (0.180.0)

Ein Foto auf der Pinnwand hat beim Überfahren oben rechts einen Radierer-Knopf „Direkt hier auf der Pinnwand
freistellen“. Freigestellt wird dann auf dem Bild selbst, vor dem echten Hintergrund und den anderen Objekten der
Pinnwand. Ein verschiebbarer Kontrollrahmen zeigt das Ergebnis vor einer wählbaren Kontrastfarbe (Schachbrett, Weiß,
Schwarz, Grün, Magenta, eigene Farbe), ganz oder als Lupe; „Im Fenster“ wechselt in ein großes Fenster mit einem Abbild
der Umgebung. Werkzeuge: Zauberstab (Ziehen ändert die Toleranz), Farbbereich, Pinsel, Rechteck, Ellipse, Pfad mit
geraden Linien und Bézier (Innen behalten, Innen weg, Innen zurück), Stempel zum Nachmalen verschwundener Stellen,
„Vom Rand“, Entfernen/Zurückholen, Umkehren, Rand hart oder weich, Kante verschieben, Rückgängig. Wurde gestempelt, wird
das Bild mit den nachgemalten Stellen zum neuen Original (Entzerren, Drehen und Farbe sind darin enthalten). Gespeichert wird
wie im Bild-Editor nicht-destruktiv (Original, Bearbeitung und Maske getrennt). Ältere Fotos ohne gespeichertes
Original öffnen weiter den Bild-Editor.

`js/freistellen.js` ist der gemeinsame Freistell-Kern von Collegare, Bento und Pinnwand (MIT, ohne Framework, wird erst
beim ersten Freistellen per `<script>` nachgeladen). Die einzige Quelle liegt in Collegare
(`client/public/freistellen/freistellen.js`); `scripts/freistellen-verteilen.sh` dort kopiert ihn hierher. Hier nicht von
Hand ändern.

## Bildfilter auf der Pinnwand (0.181.0)

Neben dem Freistellen-Knopf eines Fotos öffnet ein zweiter Knopf die Bildfilter aus dem Layout-Editor von Collegare:
Tonwerte, Helligkeitsverlauf, Abwedeln/Nachbelichten, Schärfe und die Filter Graustufen, Tontrennung, Schwellwert,
Dither (Streuung, Atkinson, Muster), Rastern (Punkte, Linien) und Xerox, mit Rastergröße, Winkel und Druckfarbe. Die
Einstellungen stehen rechts in der Seitenleiste, die Vorschau gleich auf der Pinnwand. Der Filter ist ein Schritt der
nicht-destruktiven Bearbeitung (`editdata.fx`, nach Entzerren, Drehen und Farbe, vor der Freistellmaske); das Original
bleibt, der Filter lässt sich ändern oder mit „Ohne“ entfernen. Ein Foto mit Filter hat einen grünen Knopf.

`js/bildfilter.js` ist der gemeinsame Bildfilter-Kern (MIT, gleiche Regeln wie `js/freistellen.js`: einzige Quelle
`client/public/bildfilter/bildfilter.js` in Collegare, `scripts/bildfilter-verteilen.sh` kopiert ihn hierher).

## Chemische Formeln im Formeleditor (0.179.0)

Der Formeleditor hat einen fünften Reiter „Chemie“: Summenformeln, Ionen und Ladungen, Elektronen, Radikale,
Oxidationszahlen, Isotope, Reaktions-, Gleichgewichts- und Mesomeriepfeile (auch mit Bedingung darüber),
Aggregatzustände (s), (l), (g), (aq), Gas ↑ und Niederschlag ↓, Bindungsstriche und Kristallwasser. Geschrieben wird
in der mhchem-Schreibweise: `\ce{2H2 + O2 -> 2H2O}` setzt die Zahlen hinter Elementen von selbst tief, `\ce{SO4^2-}`
die Ladung hoch, `\pu{0,1 mol/L}` eine Größe mit Einheit. Steht die Schreibmarke nicht in einem `\ce{…}`, legen die
Knöpfe eines an und bleiben darin, so dass man eine Gleichung Knopf für Knopf zusammensetzt.

Die Erweiterung (mhchem für KaTeX, `js/vendor/katex/contrib/mhchem.min.js`, 33 kB, Apache 2.0) wird erst geladen,
wenn eine Formel `\ce` oder `\pu` enthält: im Editor beim ersten Chemie-Knopf oder beim Öffnen einer solchen Formel,
auf der Pinnwand, sobald eine Karte eine Chemie-Formel zeigt. Formeln ohne Chemie laden wie bisher nur KaTeX. Die
Beschriftungen des Reiters kommen ohne die Erweiterung aus. Lässt sie sich nicht laden, zeigt der Editor das an und
die übrigen Formeln erscheinen trotzdem.

## WordArt-Rahmen liegt genau um die Schrift (0.178.2)

Der Rahmen einer WordArt saß je nach Vorlage 15 bis 50 Pixel neben der Schrift, oben und unten anders als links und
rechts: gemessen wurden nur die Boxen der Texte (samt Zeilenhöhe), Extrusion, Schatten und Leuchten gar nicht, dafür
kam ein pauschaler Rand rundum dazu. Jetzt wird das Bild, das auch gespeichert wird, unsichtbar gezeichnet und Pixel für
Pixel nach Sichtbarem abgesucht; der Rahmen liegt mit 3 Pixeln Abstand um die Schrift, bei allen Vorlagen, Bögen,
Hüllen, Schatten und Leuchten. Die Messung braucht einen Augenblick, bis dahin gilt die alte, ungefähre Messung. In
Safari (das solche Bilder nicht auslesen lässt) bleibt es bei der alten Messung.

Nebenbei: Nach dem Klick ins Textfeld der Seitenleiste baute der Editor mitten ins Tippen neu auf, das Feld verlor den
Fokus und Buchstaben gingen verloren. Jetzt wartet der Neuaufbau, bis eine Weile nicht mehr getippt wird, und behält
Fokus und Cursor.

## WordArt-Vorlagen behalten ihre Schrift (0.178.1)

Wählt man eine WordArt-Vorlage (z. B. „Gold Metallik“), fiel die vorgeschlagene Schrift (Impact) bisher auf die
Standardschrift zurück; jetzt wird sie übernommen, im Editor und im gespeicherten Bild. Schriften aus der
WordArt-Bibliothek werden mit den Zeichensätzen latin und latin-ext eingebettet; bisher landete oft nur der erste
(z. B. kyrillische) Teil im Bild, und Schriften wie Rubik Puddles fehlten.

## Tag und Nacht auch in Moodle (0.178.0)

- Neue Einstellung der Website-Administration „Darstellung (Tag/Nacht)“ (`mod_pinnwand/theme`: Nacht, Tag, Wie Gerät;
  Standard Nacht wie bisher).
- In den Optionen der Pinnwand (Zahnrad) wählt jede Person unter „Darstellung“ Tag, Nacht oder Wie Gerät für sich; das
  merkt sich der Browser (`localStorage pinnwand-theme`) und geht der Vorgabe vor. Eingebettet (Collegare) fehlt die
  Zeile, dort folgt die Pinnwand der Seite drumherum.

## Tag und Nacht, Formel-Dialog als ein Fenster, nur ein Seitenmenü (0.177.0)

- **Tag/Nacht**: Die Bedienoberfläche hat jetzt auch einen Tagmodus (`html.pw-light`, Werte wie Collegare).
  Eingebettet wählt die Seite ihn mit `cfg.theme` (`light`, `dark` oder `auto` nach Gerät) und schaltet später mit
  `window.PinnwandTheme.set(…)` um. Ohne Angabe bleibt alles wie bisher dunkel (Moodle). Feine Linien, Hover und
  halbdurchsichtige Leisten nutzen dafür `--ui-ink-rgb`, `--ui-shade-rgb`/`--ui-on-shade` und `--ui-accent-rgb`.
- **Standard-Hintergrund**: Wer keinen eigenen Hintergrund gewählt hat (gespeichert ist weiter `#2b2d33`), sieht die
  Fläche passend zum Modus (Tag `#e4e4e0`). Neue WordArt ist im Tagmodus dunkel statt hellgrau.
- **Formel-Dialog**: ein Fenster aus Kopf, Editor und Knopfleiste; nur der Editor-Bereich scrollt. Der Formeleditor
  hat keinen eigenen Rahmen mehr und übernimmt die Farben der Oberfläche. Im eingebetteten Einzel-Editor (Folien in
  Collegare) füllt er das Fenster der Seite ohne zweiten Kasten.
- **KaTeX-Schriften**: `katex.min.css` hatte doppelte `format("woff2")`-Angaben, dadurch luden die Schriften gar
  nicht (z. B. fehlte der Strich in ≠). Behoben. Nachgeladene Schriften bauen einen offenen Formel-Dialog oder den
  Einzel-Editor nicht mehr neu auf.
- **Nur ein Seitenmenü**: Eingebettet melden Post-Stream, Roter Faden, Schichtung und Papierkorb ihr Öffnen an die
  Seite (`{type:'collegare:side-open', edge:'right', id:'pinnwand-…'}`) und schließen sich, wenn die Seite rechts
  ein eigenes Menü öffnet.

## WordArt: Auswählen statt Tippen, Text in der Seitenleiste, gemeinsame Farben (0.176.0)

- **Auswählen ist nicht Tippen** (Wunsch Jo): Ein Klick auf eine WordArt im Editor wählt sie nur aus; Bogen,
  Verformung und Verlauf bleiben dabei zu sehen. Getippt wird im Objekt erst nach einem zweiten Klick auf die
  Buchstaben (oder per Doppelklick); beim Verlassen erscheint die Vorschau wieder. Vorher sprang schon der erste
  Klick in die Kurve in das gerade Eingabefeld.
- **Text oben in der Seitenleiste**: Ein Textfeld ändert den Text der ausgewählten WordArt, die Wirkung ist sofort
  am Objekt zu sehen (auch mehrzeilig). Auf schmalen Bildschirmen steht es über der Arbeitsfläche.
- **Rahmen verbindlich**: Der Rahmen aus dem Editor ist jetzt auch der Auswahlrahmen auf der Pinnwand, der Rahmen
  des gespeicherten Bildes und der Vorschaubilder und das Zoom-Ziel der Präsentation (vorher wurde dort neu
  gemessen, bei Bogentext samt der viel größeren Bogenfläche). Im Editor bleibt der Inhalt beim Anpassen des
  Rahmens an seiner Stelle; eine WordArt mit nur einem Text lässt sich im Rahmen nicht mehr verschieben (verschoben
  wird sie auf der Pinnwand).
- **Bogentext**: Im Editor dieselbe Lage und Breite wie auf der Pinnwand (vorher schrumpfte er nach jedem Anpassen
  des Rahmens weiter). Für WordArt mit angepasstem Rahmen (`waFit`) hat Bogen- und Verformungsschrift die
  eingestellte Größe und der Pfad ist so lang wie der Text (vorher wuchs die Schrift quadratisch mit der Größe, langer
  Text wurde am Pfadende abgeschnitten). Ältere WordArts bleiben unverändert.
- **Gemeinsame Gestaltung mit Collegare, erster Schritt**: Farben, Rahmenlinien, Schrift und Schriftgrößen der
  Bedienoberfläche folgen `collegare/docs/gestaltung.md` (gemeinsame Farbnamen `--ui-*`, Werte des Nachtmodus,
  neutrales Grau statt Blaugrau, Akzent `#8fb0dc` mit dunkler Schrift, Schrift Inter bzw. Systemschrift,
  Schriftgrößen 11/12/13 px). Inhalte (Zettel, WordArt, Paletten, Fadenfarben, Pinnwand-Hintergrund) bleiben
  unverändert. Ein Tagmodus folgt später.

## WordArt-Editor: Seitenleiste und Rahmen = WordArt (0.175.0)

- **Seitenleiste statt schwebender Fenster**: Ab 901 px Breite öffnen sich die Reiter der Texteditoren (Formen,
  Farbe, Schriften, Wordart, Größe …) als Abschnitte einer festen Leiste rechts, untereinander, wie die
  Seitenleiste in LibreOffice. Die Arbeitsfläche wird dafür schmaler, nichts verdeckt mehr das Objekt oder einen
  anderen Abschnitt. Die Vorlagen-Auswahl der WordArt klappt dort direkt unter dem Knopf auf statt als weiteres
  Fenster. Auf schmaleren Bildschirmen ist immer nur ein Reiter offen (vorher lagen mehrere übereinander).
- **Rahmen = WordArt**: Der Rahmen einer WordArt legt sich bei jeder Änderung um das, was zu sehen ist (Text mit
  Effekten, Bögen, Hauptform); die Lage auf der Pinnwand wandert mit, die WordArt bleibt an ihrer Stelle und gleich
  groß. Damit stimmen Auswahlrahmen, Vorschaubild und Präsentationszoom mit der WordArt überein (vorher blieb der
  Rahmen bei 320 × 220, die Präsentation zeigte bei langer Schrift nur einen Ausschnitt). Die blauen Rahmengriffe
  entfallen dafür, der rote Griff ändert weiter die Schriftgröße.
- **Kein automatischer Umbruch in WordArt** (neue Zeile mit Enter, wie in Office): Die Vorlagen mit Verlauf
  zeichnen ohnehin einzeilig; der Editor brach den Text dagegen am Rahmen um, sodass Bearbeitung und Ergebnis
  nicht übereinstimmten. Ältere WordArts behalten ihren Umbruch, bis sie im Editor geöffnet werden (Kennzeichen
  `waFit` im Wortfeld).
- **Schrift wird nicht mehr gekappt**: WordArts ohne Vorlage (nur schlichte Schrift oder nur Bogen) wurden auf der
  Pinnwand am Rahmen abgeschnitten; WordArt ragt jetzt nie abgeschnitten über den Rahmen.
- Handy: Die Reitersymbole im Menüband und der Umwandeln-Knopf (T/W) waren leer, das offene Fenster rutschte nach
  rechts; behoben.

## Bilder zum Untersuchen und WordArt (0.174.0)

- **Bilder zum Untersuchen**: Die Lehrkraft setzt in der Bildansicht eines eigenen Bildes das Häkchen „Zum
  Untersuchen freigeben“ (Lupe links). Vorher prüft die Pinnwand die Größe der vorhandenen Fassung (volle
  Auflösung oder Anzeigegröße): unter 2000 px an der längeren Seite gibt es den Hinweis mit „Größere Vorlage
  hochladen“ (wird als volle Auflösung gespeichert) oder „Trotzdem freigeben“. Lernende finden die Bilder über
  die Lupe in der Board-Leiste, sehen sie groß an (zoomen, blättern) und öffnen dazu „Eigene Pinnwand“: ein
  neues Board mit dem Bildtitel, dessen Hintergrund eine Kopie des Bildes in voller Auflösung ist
  (Tabelle `pinnwand_board_bg`, Dateibereich `boardbg`). Ein zweiter Klick führt zum schon geöffneten Board.
  Freigegebene Bilder dürfen alle mit Leserecht abrufen (pluginfile); die Kopie gehört der Person.
- **WordArt mit Bögen**: Vorlagen (Verlauf, Kontur, Extrusion, Leuchten, 3D-Regler) wirken jetzt auch auf
  Bogen- und Verformungstext.
- **WordArt auf ein Feld anwenden**: Ist ein Zettel ausgewählt, fragt „Hinzufügen › WordArt“ nach „Auf dieses
  Feld anwenden“; im Zettel-Editor macht der Knopf „WordArt“ dasselbe (mit markiertem Text nur für diesen).
  Gespeichert ersetzt das WordArt den Zettel an derselben Stelle. Für eingebettete Editoren nimmt
  `pinnwandConfig.editorOnly.text` den Anfangstext.
- **Rückgängig in der umgebenden Seite**: Bietet der Transport `undo` (`report(stand)`, `listen(fn)`), blendet
  die Pinnwand ihre Pfeile aus und meldet Stand und Verlauf (mit Bezeichnung je Schritt) an die Seite, die
  `undo`, `redo` oder `go` mit Schrittzahl zurückschickt (Collegare 0.7.5).

## Schichten, Sicherung und Bildgrößen (0.172.0)

- **Schichten**: Alles, was einer Person gehört (Objekte mit weiteren
  Platzierungen, Roter Faden, Stift auf dem Board, eigene Board-Titel,
  Hintergrund), ist ihre Schicht (`classes/local/layers.php`). Die Seite
  `layers.php` (Menü „Schichten“, Knopf in der Klassenansicht) exportiert
  ausgewählte Schichten als ZIP (`layers.json` + Dateien) und importiert
  sie wieder, auch in andere Kurse oder Moodle-Seiten. Beim Import wird
  jede Schicht einer Person zugeordnet; hat sie schon Inhalte, wird
  zusammengeführt (Boards außer 0 bekommen neue Nummern hinter den
  vorhandenen, Stationen hängen am vorhandenen Faden, Stift auf demselben
  Board wird ergänzt, ein gesetzter Hintergrund bleibt).
- **Moodle-Sicherung**: mit Nutzerdaten alle Schichten, ohne Nutzerdaten
  die Schichten der Lehrkräfte (`mod/pinnwand:viewall`); sie gehören beim
  Wiederherstellen ohne zugeordnete Person der wiederherstellenden Person.
  Neu mitgesichert: weitere Platzierungen, Hintergrund-Einstellung,
  alle Spalten (auch künftige). Hintergrundbilder werden über die Schicht
  der richtigen Person zugeordnet, Vorlage und Rückseite umgemappt.
- **Bildgrößen**: `photothumb` (400 px, entsteht bei Bedarf auf dem
  Server), `photo` (Anzeige wie bisher), `photofull` (bis 4096 px). Der
  Browser schickt die volle Auflösung nach dem Speichern in eigenen
  Anfragen (`save_photo_hires`), das Original (`photoorig`) ebenfalls in
  voller Auflösung; bearbeitet wird weiter in Arbeitsgröße. Die volle
  Auflösung lädt erst, wenn ein Bild größer angezeigt wird, als die
  Anzeigegröße hergibt. Der Präsentations-Export bettet wahlweise die
  volle Auflösung ein.

## Änderungen in dieser Version

- Fix: verschachtelte Flex-Container hatten kein `min-height:0`, wodurch der
  untere Bildbereich/die Aktionsleiste vom `overflow:hidden` der App
  abgeschnitten werden konnte.
- Raster ist jetzt **kein** fest eingebranntes Merkmal mehr, sondern bleibt
  Metadaten (`gridtype`/`gridvalue`) am Foto. Angezeigt wird es als reines
  CSS-Overlay (in Lightbox und Anordnungs-Leinwand), global ein-/ausschaltbar
  über den "Raster"-Knopf oben rechts. Das gespeicherte Originalbild ist immer
  rasterfrei.
- Neuer Schritt "Angaben" vor dem Speichern: optionale Quellenangaben
  (Autor*in, Jahr, Epoche, Ort, Autor*in der Vorlage) sowie die
  Einwilligungs-Checkbox. Werden in `manage.php` bei der Lehrkraft-Ansicht
  mit angezeigt.
- **DB-Upgrade nötig**: neue Spalten in `pinnwand_photos`. Nach dem
  Einspielen des aktualisierten Plugin-Ordners einmal die
  Admin-Benachrichtigungen (`/admin/index.php`) aufrufen, damit `upgrade.php`
  läuft.

### Weitere Überarbeitung

- Fix: untere Ecken-Greifer bei Entzerren/Zuschneiden wurden vom
  `overflow:hidden` der Bildbühne bzw. dem SVG-Overlay abgeschnitten
  (`overflow: visible` gesetzt, zusätzlicher Rand reserviert).
- Bei Aufnahme und Entzerren gibt es jetzt nur noch eine Leiste oben (die
  App-Kopfzeile) statt zusätzlicher Fortschrittsanzeige; der Hinweistext
  liegt als zentrierte Blase im Bildrahmen statt in einer eigenen Zeile -
  dadurch deutlich mehr Platz fürs Bild.
- Raster ist jetzt **nur noch im Galerie-/Lightbox-Modus** sichtbar (nicht
  mehr auf der Anordnungs-Leinwand).
- Galeriemodus (Lightbox) bietet jetzt mehr Platz sowie Zoom (Mausrad,
  Pinch-Geste, Doppeltipp, +/− Knöpfe) mit Verschieben bei Vergrößerung.
- Neu: eine zusätzliche, exakt auf das Foto gemappte Zeichen-/Schreib-Ebene
  (transparentes PNG, eigene Datei je Foto über die File API). Bearbeitbar
  im Galeriemodus ("Zeichnen"-Knopf, Stift/Radierer/Löschen), zur Anzeige
  aber - anders als das Raster - auch auf der Anordnungs-Leinwand sichtbar.
- Beim Feld "Autor*in" gibt es jetzt eine "ich"-Checkbox, die automatisch
  den eigenen Namen einträgt.

### Dritte Überarbeitung

- Deutlich kompakteres mobiles Layout: keine feste Kopfzeile mehr
  (Überschrift/Zähler/"Raster"-Wort weg) - stattdessen nur ein kleiner
  schwebender ×-Knopf oben links außerhalb der Startseite. Die
  Startseite selbst zeigt nur noch eine schmale Zählzeile.
- Ecken-Greifer bei Entzerren/Zuschneiden haben jetzt eine große
  unsichtbare Trefferfläche (r=26) mit nur einem kleinen sichtbaren Punkt
  (r=5) - leichter zu treffen, verdeckt aber weniger vom Bild.
- Der eigene "Raster"-Schritt in der Aufnahme-Pipeline ist komplett
  entfallen. Das Raster (Typ + Wert) wird jetzt ausschließlich in der
  Galerieansicht (Lightbox) pro Foto festgelegt, über einen Knopf, der ein
  kleines Panel mit Kein/Quadratisch/Fest + Schieberegler öffnet
  (`mod_pinnwand_update_grid`-Endpoint). Dadurch stören Raster-Optionen
  nirgendwo sonst mehr.
- Anordnungs-Leinwand: konfigurierbarer Hintergrund (Farbwähler oder eines
  der eigenen Fotos als Bild), Standard dunkelgrau (#2b2d33), über einen
  Zahnrad-Knopf unten rechts. Pro Nutzer*in/Aktivität gespeichert
  (`mod_pinnwand_save_background`-Endpoint, User-Preference-basiert).

## Zeichenwerkzeug (Ink)

Das Zeichenwerkzeug ist jetzt nach dem Vorbild eures `moodle-mod_bento`-
Ink-Tools (`present.ts`) gebaut: Striche werden **vektoriell** gespeichert
(normalisierte Punkte 0..1, Farbe, Breite relativ zur Canvas-Höhe,
Radierer-Flag) statt als gerastertes PNG. Vorteile wie im Original:

- Verlustfreie Neudarstellung bei jeder Anzeigegröße (Galerie-Zoom,
  Anordnungs-Leinwand, verschiedene Geräte) - keine Auflösungs-Kompromisse.
- Radierer + Doppelklick auf einen Strich löscht ihn komplett (statt nur
  Pixel wegzuradieren), genau wie im Original (`findStrokeAt`/`Co`).
- 6 Farben, 4 Strichstärken, "Löschen" für die ganze Ebene.
- Anders als das Raster auch auf der Anordnungs-Leinwand sichtbar (nicht
  editierbar dort, aber live aus denselben Strichdaten gerendert).

Nicht übernommen (bewusst außen vor gelassen, um den Umfang zu begrenzen):
die verschiebbaren Text-Chips/Labels (`dragTerms`, Hand-Werkzeug,
"Begriffe speichern") sowie der separate Text-Modus - Schreiben per Hand
geht über den Stift. Bei Bedarf portiere ich das noch nach.

### Vierte Überarbeitung

- Neues Feld "Titel" bei den Quellenangaben (`sourcetitle`).
- Anordnungs-Leinwand: Knopf "Daten anzeigen" blendet pro Foto eine
  Bildunterschrift ein (Hochgeladen-Datum, Titel, Jahr, Ort).
- Neue **Klassenansicht** (in der App selbst, nicht nur `manage.php`):
  erreichbar über einen Knopf auf der Startseite für alle mit
  "Alle Einreichungen ansehen"-Recht. Zeigt alle Fotos gruppiert und
  untereinander pro Lernender/m. Löschen fremder Fotos ist dort nur mit
  dem stärkeren `manage`-Recht möglich (typischerweise editierende
  Lehrkraft/Managerin) - alle anderen können weiterhin nur ihre eigenen
  Fotos löschen (`mod_pinnwand_delete_photo` prüft das serverseitig).
- **Getrennte Admin-Obergrenzen** (`settings.php`, Website-Administration →
  Plugins → Aktivitäten → Pinnwand): eine Obergrenze für Lernende
  (wirkt zusätzlich zur Aktivitätseinstellung, kleinerer Wert gewinnt) und
  eine eigenständige Obergrenze für Lehrkräfte (unabhängig von der
  Lernenden-Einstellung; Lehrkräfte haben jetzt ebenfalls `submit`-Recht,
  um selbst Beispielfotos aufnehmen zu können).
- Hintergrund der Anordnungs-Leinwand kann jetzt zusätzlich als **externe
  Bild-URL** gesetzt werden (neben Farbe und eigenem Foto).

### Fünfte Überarbeitung

- Neues DB-Feld `gridcolor`: Rasterfarbe ist jetzt frei wählbar (Farbwähler
  im Rasterpanel der Galerie), Standard `#ff3c3c`.
- Neue Backend-Funktion `update_source`: Quellenangaben (Titel, Autor*in,
  Jahr, Epoche, Ort, Autor*in der Vorlage) lassen sich nachträglich
  bearbeiten - für eigene Fotos immer, für fremde Fotos nur mit
  `manage`-Recht. Direkt editierbar sowohl über den neuen "Daten"-Knopf in
  der Galerie (Lightbox) als auch inline in der Klassenansicht.
- Klassenansicht: **Sortieroptionen** (Lernender/gruppiert, Entstehungsjahr,
  Datum Upload) über Segment-Buttons oben.
- Die "Daten anzeigen"-Bildunterschrift auf der Anordnungs-Leinwand zeigt
  jetzt Titel/Autor*in/Jahr/Epoche/Ort statt eines Upload-Datums.
- Hintergrund der Anordnungs-Leinwand: zusätzlich **Bild-Upload** möglich
  (eigene Datei, nicht nur eines der eigenen Fotos oder eine URL).
- **Zeichenwerkzeuge** jetzt als senkrechte Dock-Leiste am linken Rand,
  ein-/ausgeblendet über einen dedizierten Stylus-Knopf unten links (statt
  eines Textbuttons oben).
- Galerie hat jetzt drei gleichrangige Konfigurations-Knöpfe oben:
  **Raster**, **Daten** - dazu den Stylus-Knopf für **Zeichnen** unten
  links.
- Die "ich"-Kurzwahl beim Autor*in-Feld ist ab 600px Bildschirmbreite
  deutlich auffälliger gestaltet (Pille statt kleiner Checkbox).
- **Anordnungs-Leinwand ausblendbar**: Lehrkräfte können sie über die
  Klassenansicht instanzweit für alle deaktivieren (hat Vorrang); jede
  Person kann sie zusätzlich nur für sich selbst ausblenden
  (`set_canvas_enabled`/`set_own_canvas_hidden`-Endpunkte, neues DB-Feld
  `canvasenabled` auf der Aktivität).

### Sechste Überarbeitung (Korrektur + neue Funktionen)

**Korrektur eines Missverständnisses:** Die instanzweite/persönliche
Ausblende-Funktion aus der letzten Runde (komplette Pinnwand aus-/
einblenden) war falsch verstanden und wurde **komplett entfernt**
(`canvasenabled`-Feld, `set_canvas_enabled`/`set_own_canvas_hidden`-
Endpunkte). Das leere `canvasenabled`-Datenbankfeld bleibt aus einer
frühen Migration ungenutzt zurück (unschädlich, aber ohne Funktion).

Stattdessen jetzt korrekt umgesetzt:

- **Einzelne Fotos** lassen sich von der Pinnwand aus-/einblenden (neues
  Feld `hiddenfromboard` pro Foto, Endpunkt `set_photo_hidden`) - per
  Pin-Symbol auf den Home-Thumbnails (Lernende, eigene Fotos) und in der
  Klassenansicht (Lehrkraft, beliebige Fotos).
- **Neue Aktivitätseinstellungen** (eigener Abschnitt "Pinnwand" in den
  Aktivitätseinstellungen): "Neue Bilder werden auf der Pinnwand gezeigt"
  (Standardsichtbarkeit neuer Fotos), "Lernende können senden/entfernen",
  "Lehrkräfte können senden/entfernen" - steuern, wer den Pin-Schalter
  benutzen darf.
- Raster/Daten/Stylus in der Galerie schließen sich jetzt gegenseitig
  (immer nur ein Konfigurationswerkzeug offen).
- **Text-Werkzeug** im Stylus: dritter Element-Typ neben Stift/Radierer,
  platziert editierbaren Text direkt auf dem Foto (als eigenes
  Vektorelement, kein gerastertes Bild).
- Werkzeug-Icons (Stift/Radierer/Text/Löschen) statt Textlabels, Farbwahl
  hat jetzt durchgehend einen sichtbaren Rand (Schwarz war auf dunklem
  Grund unsichtbar).
- Pinnwand: Textleiste unten durch vier schwebende runde Icon-Buttons vor
  der Leinwand ersetzt (Menü/Zurück oben links, Zahnrad/Optionen oben
  rechts, Label/Daten unten links, +/Neues Foto unten rechts).
- Home-Button "Fertig – zur Anordnung" heißt jetzt "Pinnwand".

### Siebte Überarbeitung

- **Bugfix**: hochgeladene Hintergrundbilder wurden nie angezeigt
  (`applyBackground()` kannte den Typ "upload" nicht). Behoben.
- Hintergrund der Pinnwand hat jetzt eine **eigene Ebene** (`.ic-canvas-bg`),
  getrennt von den Foto-Pins, damit ein CSS-Filter (Helligkeit/Sättigung,
  zwei neue Regler im Hintergrund-Panel) nur den Hintergrund abdunkelt/
  entsättigt, nicht die Fotos selbst - die Pins bleiben so immer klar
  erkennbar.
- Pinnwand: kein separater X-Button mehr (der Menü-Knopf übernimmt das),
  alle vier Icon-Buttons (Menü/Zahnrad/Label/+) jetzt in einer Reihe statt
  vier Ecken.
- Startseite: "Foto aufnehmen"/"Pinnwand"/"Klassenansicht" jetzt in einer
  Zeile statt gestapelt.
- Galerie: Raster- und Daten-Knopf sind jetzt Icons (Raster-Symbol,
  Info-i), übereinander am linken Rand statt Textbuttons oben.
- Klassenansicht: neue Checkbox "Lernende/r ist Autor*in" (füllt das
  Autor*in-Feld automatisch mit dem Namen der/des Lernenden) sowie das
  bisher fehlende Feld "Autor*in der Vorlage".
- Stift-/Text-Werkzeug und die Größen-Punkte im Zeichenwerkzeug übernehmen
  jetzt sichtbar die gerade gewählte Farbe.

### Zurückgestellt (noch nicht umgesetzt)

Aus Aufwandsgründen bewusst noch offen - gerne als nächsten Schritt:

- "Neu"-Button mit Auswahl Aufnehmen/Upload/URL, dabei Bildbearbeitung
  (Entzerren/Zuschneiden/Farbe) standardmäßig nur bei Kamera-Aufnahme,
  bei Upload/URL optional überspringbar.
- Dieselben Werkzeuge (Raster/Zeichnen) wie in der Galerie auch auf der
  Pinnwand nutzbar, plus ein neues "Text mit Hintergrund"-Werkzeug
  (Label-Icon).
- Gruppieren/Verknüpfen von Fotos auf der Pinnwand.

### Achte Überarbeitung

- Klassenansicht: jetzt genau **zwei Zeilen** pro Foto statt drei - Titel
  und Autor*in in einer Zeile mit gleicher Höhe, Jahr und Ort deutlich
  schmaler als Epoche/Autor*in der Vorlage in der zweiten Zeile.
- Thumbnails in der Klassenansicht sind ab 900px Bildschirmbreite größer
  (110×110 statt 64×64px).
- Hauptmenü auf der Startseite: Icons statt Textlabels (Kamera/Pin/Gruppe).
- Beim Hinzufügen eines Fotos gibt es jetzt einen dritten Weg neben
  Aufnehmen/Hochladen: **eine Bild-URL eingeben** - das Bild wird geladen
  und durchläuft dieselbe Bearbeitungs-Pipeline wie ein aufgenommenes
  Foto. Hinweis: Bilder von Servern ohne passende CORS-Freigabe
  (`Access-Control-Allow-Origin`) lassen sich zwar anzeigen, aber beim
  Weiterverarbeiten (Zuschneiden/Speichern) blockiert der Browser den
  Zugriff auf die Pixel-Daten ("tainted canvas") - das betrifft z. B. die
  meisten Google-Bildersuche-Ergebnisse, funktioniert aber z. B. bei
  Wikimedia Commons.

### Neunte Überarbeitung

- Klassenansicht: **zwei zusätzliche 3-Zustands-Filter** ("Eigene":
  eigene/andere/aus, "Pinnwand": auf Pinnwand/nicht auf Pinnwand/aus),
  unabhängig von der Sortierung. Sortier-Buttons kehren bei erneutem Klick
  die Reihenfolge um (↑/↓-Anzeige). Pinnwand-Sichtbarkeit jetzt als
  Checkbox statt Icon-Button. Epoche schmaler, Ort breiter.
- Zuschneide-Schritt: neue Werkzeuge **"Ganzes Bild verwenden"** (überspringt
  den Zuschnitt) und **"90° drehen"**.
- Farbauswahl/Größen-Punkte im Zeichenwerkzeug haben jetzt durchgehend
  einen Rand, damit Schwarz auf dunklem Grund sichtbar bleibt.
- Pinnwand-Hintergrund: die gewählte Farbe scheint jetzt immer als Basis
  durch (auch bei Bild-Hintergrund), falls das Bild transparent ist oder
  den Bereich nicht ganz ausfüllt.
- **Freies Rotieren der Pins** auf der Pinnwand über einen neuen
  Dreh-Griff oberhalb jedes Fotos.
- Neuer Schalter **"Overlay in der Pinnwand anzeigen"** (Pin-Icon) in der
  Zeichenwerkzeugleiste der Galerie - steuert pro Foto, ob die eigene
  Zeichen-/Schreib-Ebene zusätzlich zur Galerie auch auf der Pinnwand
  sichtbar ist (neues Feld `annotationonboard`).

### Zehnte Überarbeitung (Bugfixes + weitere Punkte)

- **Zwei kritische Bugfixes**: Beim Wechsel zum nächsten/vorherigen Foto in
  der Galerie sowie beim Schließen der Galerie (X-Button) wurde eine gerade
  gezeichnete Anmerkung bisher verworfen statt gespeichert
  (`exitDrawing(false)` statt `exitDrawing(true)`, bzw. der Schließen-Button
  rief `exitDrawing()` überhaupt nicht auf). Das erklärt vermutlich
  vollständig, warum Zeichnungen weder gespeichert wurden noch auf der
  Pinnwand erschienen - beides jetzt behoben.
- Lightbox-Bildgröße: robuste JS-Messung der verfügbaren Fläche statt fixer
  vw/vh-Werte, damit das Bild je nach Seitenverhältnis Breite oder Höhe
  wirklich zu 100% ausnutzt, ohne das Raster-Overlay zu verschieben.
- Home-Bildschirm: Zählzeile entfernt, feste Icon-Zeile (Zurück zum Kurs,
  Hinzufügen, Meine Bilder, Pinnwand, ggf. Klassenansicht).
- Neuer Scheren-Knopf in der Galerie: schickt ein bereits gespeichertes Foto
  zurück in die Bearbeitungs-Pipeline (Entzerren/Zuschneiden/Farbe) und
  überschreibt es anschließend, statt ein neues Foto anzulegen
  (`mod_pinnwand_update_photo`-Endpunkt - war teils schon vorbereitet).
- Klassenansicht: Sortierung und beide Filter sowie der Zurück-Knopf sind
  jetzt in einer einzigen, fixen Werkzeugleiste über der Liste
  zusammengefasst - mit den Icons Figur (Lernender), Kalender
  (Entstehungsjahr), Upload-Pfeil (Datum Upload), Pinsel (Eigene) und Pin
  (Pinnwand). Auf schmalen Bildschirmen nur Icons, ab 700px zusätzlich
  Textlabel.

### Weiterhin zurückgestellt

- Galerie-Dateneingabe im gleichen kompakten Stil wie die Klassenansicht.
- Gruppieren/Verknüpfen von Fotos auf der Pinnwand (über den Roten Faden
  hinaus).

### Elfte Überarbeitung — Pinnwand-Redesign (Phasen 0–7)

Umfangreichste Überarbeitung bisher, siehe `IMPLEMENTATION_PLAN.md` für alle
Details und Scoping-Entscheidungen. In Kurzform:

- **Lizenz** ergänzt (nicht frei für kommerzielle Nutzung), Umbenennung
  "Bildaufnahme" → "Pinnwand" abgeschlossen, Backup/Restore-Grundgerüst
  nachgerüstet (fehlte bisher komplett trotz `FEATURE_BACKUP_MOODLE2`).
- **App-Shell**: persistente Kopfzeile (Titel/Ansicht mittig, 4
  Navigations-Buttons rechts, Zurück/Vollbild links), responsive
  Einstiegslogik (Bearbeiten-Modus → Moodle-View, sonst App-Vollbild).
- **Pinnwand-Canvas**: optionales Hand-Werkzeug + Zoom-Slider, Handles nur
  bei Hover/Klick, Pin/Unpin-Icon pro Foto, Zeichnen direkt auf dem Board,
  Mehrfach-Boards pro Person.
- **Roter Faden**: geordnete Foto-/Rahmen-Sequenz pro Person (Lehrkraft
  immer, Lernende optional), Drag-Reorder-Panel, `impress.js`-Präsentation.
- **Post-Stream**: gestapelte Karten mit neuen Einreichungen anderer
  Lernender für die Lehrkraft, per Drag als Kopie aufs eigene Board.
- **Klassenansicht**: Löschen/Pinnwand-Checkbox direkt neben dem Thumbnail
  gruppiert.
- **Editor**: Bild füllt immer eine Richtung zu 100 % (auch kleine Bilder),
  Zuschneide-/Perspektiv-Rahmen bleibt bei Größenänderungen exakt am Bild,
  Pfeil/Haken-Buttons statt Textlabels, neues Wortfeld-Werkzeug
  (Textrahmen mit Presets/Palette/Schriftarten/Auto-Fit), Rückseiten-
  Beschriftung (Doppelklick zum Umblättern).
- **Galerie**: Zeichenebene bleibt bei Fenster-Resize während des Zeichnens
  exakt am Bild (war zuvor nicht der Fall), Farbfelder per Doppelklick neu
  definierbar (nur für das aktuelle Foto).
- Nebenbei gefundene Regressions-Bugfixes: `boardid` fehlte in mehreren
  Speicher-/Aktualisierungs-Aufrufen und wurde dadurch stillschweigend auf
  0 zurückgesetzt.

### Zwölfte Überarbeitung — Feedback aus erstem Test

- **Bugfix**: Neu gespeicherte Fotos erschienen teils erst nach einem
  Reload in "Meine Bilder" - Ursache war lokal unvollständig
  zusammengebautes Foto-Objekt nach dem Speichern (fehlende neuere Felder
  wie `boardid`/`backphotoid`/`showingback`). Alle vier Speicherpfade
  (Kamera-Pipeline, Wortfeld, Post-Stream-Übernahme, Foto-Neubearbeitung)
  laden jetzt nach dem Speichern den vollständigen Datensatz neu
  (`refreshPhotos()`) statt ihn lokal nachzubauen.
- **Bugfix Zuschnitt-Schritt**: Werkzeug-/Aktionsleiste wurden bisher erst
  *nach* der Bildgrößen-Messung ins DOM gehängt, wodurch die Messung von
  zu viel verfügbarem Platz ausging und das Bild im zweiten Schritt
  (Zuschnitt) nicht mehr vollständig ins Bild passte. Jetzt korrekte
  Reihenfolge.
- Home ("Meine Bilder"): deutlich sichtbarer +-Button unten rechts.
- Klassenansicht: "Ich bin Autor"-Checkbox ohne Textlabel.
- Pinnwand: Einstellungen-Zahnrad auf sehr kleinen Smartphones ausgeblendet
  (erst ab Tablet-Breite, 600px, sichtbar); Panel selbst begrenzt auf großen
  Bildschirmen nicht mehr die volle Breite, schließt bei Klick außerhalb,
  neue Einstellung "Weicher Rand" (Vignette), Hintergrundbild jetzt auch
  aus den Uploads der Klasse wählbar (mit Berechtigungsprüfung).
- Hinzufügen-Assistent: Kamera-Berechtigung wird erst beim Klick auf den
  Kamera-Button angefragt (nicht mehr automatisch beim Öffnen des
  Auswahl-Bildschirms); neuer Auswahl-Bildschirm mit breiten, untereinander
  angeordneten Buttons (Kamera/Hochladen/URL/Textrahmen); durchgängig
  kleiner Abbrechen-Button (✕) statt breitem "Zurück"-Text - Speichern
  läuft ausschließlich über den Haken-Button am letzten Schritt.
- Zieh-Handles (Ecken/Zuschnitt): Trefferfläche auf ca. 2 cm Durchmesser
  vergrößert, sichtbarer Punkt bleibt klein, damit der Finger die Ecke
  nicht verdeckt.
- Galerie: Schließen-Button deutlich sichtbarer gestaltet (war zuvor ein
  fast unsichtbarer "Ghost"-Button); neuer Fokus-Modus blendet Nav-Leiste,
  Bildunterschrift und linkes Werkzeug-Dock aus, sobald ein Raster
  angezeigt wird, das Zeichenwerkzeug aktiv ist oder ein Panel (Raster/
  Daten/Rückseite) offen ist - nur der Schließen-Button bleibt immer
  sichtbar, der Bildbereich wird dadurch maximal groß.

### Dreizehnte Überarbeitung — Post-Stream als Warteraum, Roter Faden auf dem Board

- **Architekturänderung**: Fotos landen beim Pinnen nicht mehr direkt auf
  der Leinwand, sondern zunächst im Post-Stream (neues Feld `boardplaced`)
  - von dort per Drag oder PIN-Icon auf das Board übernehmen. Der
  Post-Stream ist jetzt für alle da (vorher nur Lehrkraft): eigener
  Warteraum für noch nicht platzierte Fotos, für die Lehrkraft zusätzlich
  weiterhin fremde Einreichungen.
- **Bugfix**: Pin/Unpin lud den Post-Stream nicht neu, wodurch frisch
  gepinnte Fotos teils erst nach Reload sichtbar wurden.
- **Bugfix**: Kopieren eines fremden Post-Stream-Fotos übernahm
  versehentlich dessen Rückseiten-Verknüpfung (zeigte auf ein fremdes,
  nicht zugängliches Foto).
- **Roter Faden auf dem Board**: rote Umrandung für enthaltene Fotos,
  sichtbare Leerrahmen, Verbindungslinie zwischen aufeinanderfolgenden
  Stationen, Präsentations-Start-Button jetzt oberhalb der Liste.
- Bestandsfotos bleiben nach dem Update unverändert sichtbar
  (Migrationslogik markiert sie als bereits platziert).

### Vierzehnte Überarbeitung — Rahmen verschiebbar, Präsentations-Zoom-Fix, Layer-Panel

- Rote Rahmen jetzt direkt auf dem Board verschieb- und skalierbar.
- **Bugfix Präsentation**: Kamera-Zoom war unabhängig von der Fenstergröße
  berechnet und wirkte dadurch "verkehrt herum" - jetzt korrekt als
  Verhältnis Fenstergröße zu Rahmengröße (Rahmen bleibt vollständig
  sichtbar und füllt den Bildschirm in einer Richtung ganz aus, wie in der
  offiziellen impress.js-Demo).
- Präsentation zeigt jetzt den ganzen Board-Inhalt (Hintergrund + alle
  platzierten Fotos) durchgehend; nur Fotos, die den aktuellen Rahmen vom
  Z-Level her überlappend verdecken würden, werden ausgeblendet.
- Neues Schichtung-Panel (Z-Reihenfolge der Fotos, per Drag umsortierbar).
- Neue Einstellungen `studentpoststream`/`studentlayers` (wer darf was).
- Seitenleisten-Buttons (Faden/Post-Stream/Layer) jetzt unten rechts statt
  in der unteren Fab-Leiste.

### Fünfzehnte Überarbeitung — impress.js-Root-Bugfix, Wortfeld-Texteingabe-Bugfix

- **Kern-Bugfix impress.js**: `#pinnwand-impress` hatte eigenes CSS
  (`inset: 0`), das mit den von impress.js selbst gesetzten Inline-Styles
  (`top:50%;left:50%`) kollidierte und die Präsentations-Wurzel auf ein
  Viertel der Fläche zusammenquetschte - Ursache für "funktioniert nicht",
  "verkehrt herum" und "zu schwach gezoomt" zugleich. Behoben.
- Sidebar-Buttons (Faden/Post-Stream/Layer) jetzt nebeneinander statt
  untereinander, über den Panels statt dahinter.
- Roter Faden rendert jetzt live neu, wenn ein enthaltenes Foto oder ein
  Leerrahmen verschoben/skaliert wird.
- **Kern-Bugfix Wortfeld-Texteingabe**: Anklicken eines Textobjekts löste
  bisher einen vollen Re-Render aus, der den gerade gesetzten Fokus sofort
  wieder zerstörte - Texteingabe war dadurch praktisch unmöglich. Behoben.
- Hauptrahmen des Wortfelds jetzt per Eck-Handle skalierbar, Textobjekte
  zusätzlich per eigenem Handle in der Schriftgröße skalierbar.

### Sechzehnte Überarbeitung — Wortfeld als SVG, impress.js entfernt, Klassenansicht-Bugfix

- **Wortfeld ist jetzt SVG statt PNG**: bleibt editierbarer Text (scharf bei
  jeder Größe, kleinere Datei); Bearbeiten öffnet dadurch wieder den
  Wortfeld-Editor statt des Bild-Editors.
- **Kern-Bugfix Klassenansicht**: `querySelector('span')` traf ungewollt
  das Icon-Span statt das Label-Span - Ursache für "Icons fehlen, Name
  erscheint zweimal". Behoben.
- **Präsentation ohne impress.js neu gebaut** (eigene, direkt nachprüfbare
  CSS-Transform-Kamera) - Hintergrund bleibt jetzt bildschirmfüllend,
  Klick auf ein Foto/Textrahmen direkt in der Präsentation hängt es an den
  Faden an.
- Faden-Panel: neue Liste aller Board-Objekte mit Zuschalt-Checkbox + Filter.
- Große Bildschirme starten jetzt für alle Rollen im Pinnwand-Modus.
- Sidebar-Buttons nebeneinander statt untereinander.

### Siebzehnte Überarbeitung — Faden-Kurve, Hintergrund-Bewegung, Wortfeld-UX, Assistent-Umbau

- **Bugfix Faden-Linie**: fehlendes `viewBox` am SVG führte dazu, dass die
  Linie nur in einem Teilbereich (links, senkrecht) sichtbar war - jetzt
  fest auf die Canvas-Größe fixiert; zusätzlich als sanfte Kurve statt
  gerader Strecke gerendert.
- Leerrahmen jetzt drehbar, in der Präsentation unsichtbar (dienen nur als
  Zoom-Ziel, z. B. um auf Hintergrund-Details hinzuweisen).
- Neue Checkbox "Hintergrund bewegt sich beim Zoom mit" im Faden-Panel.
- **Wortfeld-Editor**: erstes Textobjekt füllt jetzt den ganzen Rahmen,
  bricht automatisch um, passt die Schriftgröße live an und wird beim
  Öffnen sofort fokussiert (Cursor direkt sichtbar).
- **Hinzufügen-Assistent umgebaut**: Zuschnitt-Handles im zweiten Schritt
  entfallen (Eckpunkte im ersten Schritt erledigen Zuschnitt +
  Perspektivkorrektur bereits gemeinsam) - zweiter Schritt zeigt nur noch
  Drehen/Spiegeln-Buttons. "Weiter"/"Speichern" ist jetzt ein schwebender
  Button unten rechts im Bild, außer im Schritt mit den Eckpunkt-Handles.

### Achtzehnte Überarbeitung — Präsentations-Kamera, Faden-Politur, Wortfeld-Formatierung

- Bugfix: "Bild hinzufügen" öffnete durch das `capture`-Attribut ebenfalls
  die Kamera statt der Fotomediathek.
- Lehrkraft-Faden ist jetzt immer echtes Rot statt einer zufälligen
  Palettenfarbe.
- Faden-Objektliste vereinfacht (kein Filter/Titel mehr), Hintergrund-
  Checkbox davor verschoben.
- Faden-Linie als durchgehende, an den Bild-Wegpunkten abgerundete
  Catmull-Rom-Kurve.
- Präsentations-Kamera: Zoom-in-Effekt beim Start, "Sprung"-Übergang
  zwischen weit entfernten Stationen (Höhe/Dauer wachsen mit der
  Entfernung).
- Assistent-Navigation umgebaut: kreisrunde Zurück-/Weiter-Pfeile bei
  30 %/60 % am unteren Bildrand statt Aktionsleiste.
- **Wortfeld-Editor**: Rich-Text-Formatierung (Fett/Kursiv/Unterstrichen/
  Durchgestrichen/Aufzählung), Zeilenabstand- und Laufweite-Regler,
  Schriftarten werden jetzt direkt als Base64-Daten-URI ins SVG
  eingebettet (bleiben dadurch auch beim Anzeigen als Bild erhalten).

### Neunzehnte Überarbeitung — Rahmen-Schichtung, echte Flugbahn-Animation, Faden-Stil

- Bugfix: Rahmen-Resize-Handle hatte keine eigene Geometrie im CSS und war
  dadurch faktisch unsichtbar/unklickbar.
- Rahmen jetzt auch in der Schichtung (Layer-Panel) verschiebbar, gemeinsam
  mit Fotos in einer Liste.
- Rahmenfarbe/-dicke und Verbindungslinie folgen jetzt dem Faden statt
  hartcodierter Werte.
- **Kamera-Animation komplett neu**: eine einzige durchgehende Animation
  statt zweier verketteter Übergänge mit spürbarer Pause - schwungvoller
  Start, sanfte Landung, Bogenhöhe wächst mit der Entfernung (kurze Wege =
  elastisches Gleiten, weite Wege = echter parabelartiger Sprung).
- Kamera dreht sich mit, wenn die aktuelle Station ein gedrehter Rahmen ist.
- Neuer Stationstyp "Überblick einfügen" - Halte-/Pausenpunkt, der zur
  ganzen Board-Übersicht fliegt.
- Farbwähler + Dicke-Regler für den Faden unten im Panel; Start-Button in
  Fadenfarbe.
- Bugfix: `bgmoves`/`linewidth` gingen beim Hinzufügen neuer Faden-
  Stationen versehentlich verloren.

### Zwanzigste Überarbeitung — Hintergrund-Koordinatensystem-Fix, Faden-Linie als Canvas2D, Objekt-Auswahl

- **Kern-Fix**: Hintergrund war viewport-relativ positioniert statt fest
  auf die 1000x1400-Koordinatenfläche - dadurch erschien er in Pinnwand
  und Präsentation in unterschiedlichem Maßstab, Rahmen zeigten dadurch
  nicht mehr auf dieselbe Bildstelle. Jetzt fest 1000x1400, echter Teil
  desselben Koordinatensystems wie Fotos/Rahmen.
- Faden-Linie von SVG auf Canvas2D umgestellt (unmissverständliche
  Pixel-Dimensionen, keine viewBox-Mehrdeutigkeit mehr möglich).
- Leerrahmen jetzt auch im Schichtung-Tab sichtbar/verschiebbar.
- Neue geräteübergreifende Objekt-Auswahl: Klick auf eine Zeile im
  Schichtung- oder Faden-Panel hebt das Objekt auf dem Board und in allen
  offenen Leisten hervor.
- Fadenfarbe/-dicke speichert jetzt zusätzlich bei "input" als Absicherung
  gegen unzuverlässiges "change" bei `input[type=color]`.
- Kürzere Beschriftungen ("Hintergrund relativ", "+ Rahmen", "+ Überblick").

### Einundzwanzigste Überarbeitung — Hintergrund-Regression behoben, Occlusion-Bugfix, Rahmen umbenennbar

- **Regression aus der vorigen Überarbeitung behoben**: das Hintergrundbild
  war auf breiten Bildschirmen links abgeschnitten. Neue Struktur: äußere
  bildschirmfüllende Tapete + inneres, fest 1000x1400 großes Bild-Element -
  beides gleichzeitig.
- **Bugfix Präsentation**: Rahmen blendeten beim Zoomen fälschlich Fotos
  dahinter aus (fehlende Z-Eigenschaft) - Rahmen blenden jetzt nie mehr
  etwas aus.
- Weicher Rand entfernt.
- Bugfix Farbwähler: native Farbfelder füllten ihre Box nicht vollständig
  aus (nur ein schmaler Streifen sichtbar) - behoben.
- Settings-Panel jetzt über der Button-Reihe zentriert.
- Auswahl-Hervorhebung jetzt auch in der Objekt-Liste.
- Rahmen direkt in der Schichtung-/Faden-Liste umbenennbar.

### Zweiundzwanzigste Überarbeitung — Hintergrund-Anpassung, Präsentations-Politur, Stylus

- Neue Abschneiden/Füllen-Wahl für den Hintergrund (ersetzt den "weichen
  Rand" vollständig).
- Größere Farbwähler-Buttons.
- Post-Stream öffnet sich automatisch, wenn es Einreichungen gibt.
- Letzter Slide + "Weiter" fliegt zur Übersicht und verlässt die
  Präsentation danach automatisch.
- Doppelklick im Layer-/Faden-Modus öffnet die Präsentation direkt an der
  jeweiligen Station; einfacher Klick markiert.
- Neue Instanzeinstellung für die Transparenz der Seitenleisten.
- **Neues Stylus-Werkzeug**: Freihand-Anmerkungen direkt auf dem
  Hintergrund, exakt auf dessen Koordinatensystem gemappt, eigener Button
  unten links mit Farbe/Radierer/Dicke.

### Dreiundzwanzigste Überarbeitung — echte Ursache des Hintergrund-Bugs gefunden

- **Kern-Bug endlich gefunden**: die Hintergrund-Tapete lag als Kind der
  gezoomten Board-Ebene und wurde bei jedem Zoom ≠ 1 (Normalfall)
  mitskaliert - dadurch füllte sie nur einen Teil des Fensters. Jetzt eine
  eigenständige, unskalierte Ebene außerhalb der Zoom-Transformation.
- **Bugfix gefunden**: neu aus dem Post-Stream platzierte Fotos landeten
  bei der "Mitte"-Berechnung teils hinter der Post-Stream-Leiste selbst
  (unklickbar, bis sie geschlossen wurde) - behoben.

### Vierundzwanzigste Überarbeitung — Board-Auto-Einpassung, Stylus über Objekten

- **Tatsächliche Ursache endlich gefunden**: der Board-Zoom startete immer
  bei 1 (kein "an den Bildschirm anpassen") - die hochformatige
  1000x1400-Fläche wirkte dadurch auf breiteren Bildschirmen wie eine
  schmale Insel oben links. Board wird jetzt beim ersten Anzeigen
  automatisch eingepasst und zentriert.
- Stylus-Linien können jetzt über Fotos/Objekte hinweg gemalt werden und
  bleiben dabei sichtbar (hohe Z-Ebene).
- Stylus-Anmerkungen werden jetzt auch in der Präsentation angezeigt.

### Fünfundzwanzigste Überarbeitung — Board auf Querformat, Abschneiden/Füllen steuert Einpassung

- **Board-Koordinatenfläche auf Querformat umgestellt** (1400x1000 statt
  1000x1400 hochkant) - passt zu den meisten tatsächlichen
  Präsentationsbildern/Bildschirmen.
- Die Abschneiden/Füllen-Einstellung des Hintergrunds steuert jetzt auch,
  wie das Board selbst eingepasst wird.
- Gestrichelte Randlinie für noch nicht im Faden enthaltene Objekte in der
  Präsentation entfernt.

### Sechsundzwanzigste Überarbeitung — Hinzufügen-Modal, Text-Umbruch-Bugfix, WordArt

- **Kern-Bugfix**: `display:flex` auf dem primären Textobjekt unterdrückte
  durch das CSS-Flexbox-`min-width:auto`-Verhalten sowohl automatischen
  als auch manuellen Zeilenumbruch komplett - behoben.
- **"Hinzufügen" ist jetzt ein Modal** statt eines seitenweiten Bildschirms.
- **Neu: WordArt** - sechs Stil-Presets (Normal/Umriss/3D/Glow/Chrome/
  Feuer) als reines CSS, mit Live-Vorschau direkt am Button.
- Werkzeuge in drei responsive Blöcke reorganisiert (Vorlagen/Schriften/
  Form-Rand-Schatten-Kontur), Anordnung folgt dem Seitenverhältnis des
  Zettels.
- Bewusst noch nicht umgesetzt: Audio/Video als Board-Objekte (siehe
  Scoping-Hinweis zu Phase 22 im IMPLEMENTATION_PLAN).

### Siebenundzwanzigste Überarbeitung — Plus-Button-Bugfix, Zoom + schmale Scrollbalken

- **Kern-Bugfix**: das Hinzufügen-Modal hing außerhalb des Bereichs, in
  dem die App ihre CSS-Variablen definiert - dadurch praktisch unsichtbar/
  unbedienbar. Behoben.
- Zoom-Buttons (+/-) und Mausrad-Zoom für die Pinnwand ergänzt, jetzt
  immer verfügbar (nicht mehr nur bei aktivierter Verschiebbarkeit).
- Schmale Scrollbalken app-weit.

### Achtundzwanzigste Überarbeitung — Galerie-Feinschliff, Pin-Symbolik, Board-Titel, Board-Klonen

- **Kern-Bugfix**: der Raster-Button verschwand nach dem Setzen eines
  Rasters dauerhaft mit - jetzt zusätzlicher, immer erreichbarer
  Raster-Button oben links.
- Pin- und Löschen-Button weiter in die Ecken; gepinnte Fotos werden
  visuell leicht angehoben (Pin-Metapher).
- Einheitliches Thumbtack-Symbol überall (auch als Pinnwand-Icon in der
  Hauptmenüleiste).
- Bugfix: Kamera-Eintrag in der Hauptmenüleiste öffnet jetzt konsistent
  das Hinzufügen-Modal.
- **Board-Titel/-Umschalter in die Kopfzeile verschmolzen**, per Klick
  bearbeitbar; Standardtitel ist jetzt der Aktivitätsname statt "Board 1".
- **Neu: Board klonen** - eigene Kopie der Pinnwand (für Lehrkraft immer,
  für Lernende per neuer Einstellung).

### Neunundzwanzigste Überarbeitung — Backup/Restore vervollständigt, Zoom-Lupe, universelles Verschieben

- **Backup/Restore vervollständigt**: fehlende Instanzeinstellungen und
  die beiden neueren Tabellen (Stylus-Anmerkungen, Board-Titel) sind jetzt
  vollständig eingebunden.
- Zoom-Button-Gruppe durch eine Lupe mit Mini-Popup ersetzt (Regler +
  Plus/Minus, die auch über den Regler-Bereich hinaus wirken).
- Verschieben auf leerer Fläche jetzt immer möglich, nicht mehr an eine
  Einstellung/ein Werkzeug gebunden.
- Pinch-Zoom für Touch-Geräte ergänzt (Pinnwand + Präsentation).
- Zoomen/Verschieben jetzt auch während der Präsentation möglich - der
  nächste Schritt setzt von der angepassten Ansicht aus normal fort.

### Dreißigste Überarbeitung — Mehrfachauswahl per Auswahlbox

- **Neu: Auswahlbox** - langes Drücken auf leerer Fläche spannt eine Box
  auf, alle Objekte darin werden ausgewählt.
- Strg+Klick fügt einzelne Objekte hinzu/entfernt sie.
- Ausgewählte Objekte lassen sich gemeinsam verschieben.
- Plus-Button an der Auswahl-Umrandung aktiviert einen Hinzufügen/
  Entfernen-Modus (danach angetippte Objekte werden hinzugefügt/entfernt).
- Nur auf der Pinnwand/im Layersystem, nicht in der Präsentation.

### Einunddreißigste Überarbeitung — Plus-Button überarbeitet

- Plus-Button startet keine weitere Auswahlbox mehr, sondern einen
  Hinzufügen/Entfernen-Modus: angetippte Objekte werden zur Auswahl
  hinzugefügt bzw. entfernt.
- Zweistufiges Beenden: erster Klick auf leere Fläche verlässt nur den
  Modus, ein weiterer löst die Auswahl auf.

### Zweiunddreißigste Überarbeitung — Gruppen-Verschieben, Layer-/Faden-Mehrfachauswahl, Filterleiste

- Klick in die Auswahlbox (ohne Objekt zu treffen) sowie ein neuer
  Mittelpunkt-Griff verschieben jetzt die ganze Gruppe.
- Box-Icon und Add-to-Selection-Icon im Zoom-Popup ergänzt.
- Mehrfachauswahl jetzt auch im Layer- und Faden-Panel: Hervorhebung,
  Strg+Klick, gemeinsames Verschieben als Block (interne Reihenfolge
  bleibt erhalten).
- **Neu: Filterleiste** - blendet Fotos aus, die in keinem der Felder
  Titel/Jahr/Epoche/Autor der Vorlage/Autor mit dem Muster übereinstimmen.

### Dreiunddreißigste Überarbeitung — Klonen-Bugfix, Zoom-Menü konsolidiert, Pin-Neugestaltung

- **Kern-Bugfix**: "Board klonen" hatte keinen Schutz vor Doppelklick -
  ein zweiter Klick duplizierte alle Fotos ein zweites Mal (Ursache der
  gemeldeten Verdopplung). Bereits entstandene Duplikate müssen manuell
  gelöscht werden.
- Filterleiste jetzt Teil des Zoom-Popups statt eines eigenen Buttons; Box-
  Symbol wählt sofort alle sichtbaren Objekte; Plus wurde zum Kreis;
  neuer Ausschnitt-Button (Auge) springt auf die aktuelle Auswahl.
- Pin-Neugestaltung in "Meine Bilder" und der Klassenansicht: Pin schwebt/
  sitzt neben dem Bild, wenn nicht befestigt, rückt beim Befestigen an die
  Bildmitte/-oberkante, während sich das Bild ihm entgegenhebt. Checkbox
  in der Klassenansicht entfernt, kurze Pin/Unpin-Tooltips ergänzt.
- Nebenbei gefunden: der Pin-Button war ab 900px Bildschirmbreite
  komplett unsichtbar - behoben.

### Vierunddreißigste Überarbeitung — Mehrfach-Board-Platzierung: Server- und Client-Fundament

- **Architekturumbau gegen Objekt-Duplizierung**: Objekte existieren jetzt
  nur noch einmal in der Datenbank, auch wenn sie über mehrere Boards
  (z.B. nach dem Klonen) hinweg erscheinen - "Meine Bilder" zeigt sie
  dadurch strukturell nur noch einmal.
- Geklonte Boards zeigen ihre zusätzlichen Objekte jetzt tatsächlich an
  (verschiebbar, mit blauem Entfernen-Pin).
- **Neu: Papierkorb-Seitenleiste** - gelöschte Objekte landen jetzt
  reversibel dort statt sofort endgültig gelöscht zu werden.
- Seitenleisten-Reihenfolge: Post-Stream, Faden, Layer, Papierkorb.

### Sechsunddreißigste Überarbeitung — Rahmen-Bugfix, Kopfzeilen-Dropdown, Rot/Gelb-Pin

- **Kern-Bugfix**: der prompt()-Dialog beim Rahmen-Erstellen konnte in
  eingebetteten Kontexten die komplette Erstellung verhindern - behoben,
  Rahmen werden jetzt sofort ohne Titelabfrage angelegt.
- Rahmen ohne Titel zeigen jetzt eine reine Zahl statt "leerer Rahmen".
- Kopfzeilen-Titel: Doppelklick zum Umbenennen, Klick öffnet Board-
  Dropdown mit Augen-Symbol zum Ausblenden.
- Rot/Gelb-Kennzeichnung für Objekte auf mehreren Boards beim Löschen.
- Noch offen: echter Wechsel zu fremden Boards im Dropdown.

### Siebenunddreißigste Überarbeitung — Präsentations-Board-Zuordnungs-Bugfix

- **Kern-Bugfix**: die Präsentation bestimmte "welches Board wird gezeigt"
  bisher anhand des Boards der allerersten jemals hinzugefügten Station,
  nicht anhand des gerade angezeigten Boards - neue Stationen (z.B.
  Rahmen) auf einem anderen Board fielen dadurch unsichtbar aus der
  Präsentation heraus, obwohl sie im Faden-Panel normal erschienen.
  Referenz ist jetzt das gerade angezeigte Board.

### Achtunddreißigste Überarbeitung — Präsentations-Kamera-Rotations-Bugfix

- **Kern-Bugfix**: die Kamera-Verschiebung berücksichtigte die eigene
  Rotation nicht - bei gedrehten Rahmen landete der Zielpunkt dadurch
  nicht in der Bildschirmmitte. Betraf auch manuelles Zoomen/Verschieben
  während der Präsentation. Alle drei Stellen jetzt mit korrekter
  Rotationsmatrix behoben.

### Neununddreißigste Überarbeitung — Rahmen-Rotationsrichtung, Präsentations-Sprung, gemeinsame Panel-Breite

- **Zweiter Rotations-Bugfix**: die Kamera muss der Rahmen-Drehung
  entgegengesetzt drehen, damit der eingerahmte Bereich gerade erscheint -
  war vorher durch den Positions-Bug verdeckt.
- Klick auf eine Zeile im eigenen Faden-/Layer-Panel springt jetzt direkt
  zu dieser Station in der Präsentation.
- Post-Stream/Faden/Layer/Trashbin teilen sich jetzt eine gemeinsame,
  verstellbare Breite.
- "Roter Faden"-Überschrift oben im Panel entfernt.
- Umrandung der Mehrfachauswahl folgt jetzt der Fadenfarbe.
- Bugfix: das Masterboard fehlte im Kopfzeilen-Dropdown, wenn es aktuell
  keine Fotos hat.

### Vierzigste Überarbeitung — Faden-Panel-Neuordnung, Stylus-Erweiterungen, Label, Icons

- Faden-Panel neu geordnet (Gewählt zuerst, dann Rahmen+Überblick,
  Hintergrund/Fadenfarbe/-dicke, dann die nicht gewählten Objekte).
- Stylus-Menü: Ausblenden, komplettes Löschen, Palettenbutton ergänzt.
- Label zeigt jetzt die hochladende Person, wenn sie nicht bereits Autor ist.
- Rahmen-/Überblicksicon größer, in Fadenfarbe, optisch unterschieden.
- Augen-Button: Standard-Zoom ohne Auswahl, zweiter Klick zoomt aufs
  Hintergrundbild.

### Einundvierzigste Überarbeitung — Pin-Positions-Bugfixes, Trashbin-Symbol, zweispaltige Klassenansicht

- **Kern-Bugfix**: die Klickzone in der Klassenansicht lag durch eine
  invertierte Bedingung immer an derselben Stelle wie der Pin selbst -
  behoben.
- "Nicht befestigt"-Position liegt jetzt wirklich außerhalb (links neben)
  dem Bild statt auf einer Bildecke, kann dadurch nicht mehr mit dem
  Löschen-Button kollidieren.
- Pin-Position in "Meine Bilder" präzisiert (2mm Abstand/Bildoberkante).
- Löschen-Button in der Klassenansicht zeigt jetzt ein Papierkorb-Symbol.
- Neu: zweispaltige Ansicht in der Klassenübersicht ab 1100px Breite.

### Zweiundvierzigste Überarbeitung — WordArt-Schriftbibliothek (Teil 1)

- **Neu: kuratierte Google-Fonts-Bibliothek** (~220 Schriften, 16
  Kategorien) im WordArt-Modus - Kategorie antippen lädt deren Schriften
  erst dann nach, jede zeigt sich direkt in ihrer eigenen Schrift.

### Dreiundvierzigste Überarbeitung — Akkordeon-Blöcke, echte Zettel-/WordArt-Trennung

- Akkordeon-Verhalten für die drei Werkzeug-Blöcke - auf dem Handy
  starten sie eingeklappt.
- Echte Werkzeugtrennung: Formatierungs-Werkzeuge nur im Zettel-Modus,
  WordArt zeigt stattdessen die WordArt-Stile.

### Vierundvierzigste Überarbeitung — Formeleditor für den Zettel-Modus

- **Neu: Formeleditor** - Hoch-/Tiefstellen, Bruch-Struktur, Symbol-
  Palette (griechische Buchstaben, Rechenzeichen). Bewusst als reines
  HTML/Unicode statt einer externen Formel-Bibliothek umgesetzt, damit es
  im exportierten Bild zuverlässig funktioniert.
- Nebenbei gefundener Bug behoben (tote Variablenreferenz hätte den
  Export mehrteiliger Zettel zum Absturz gebracht).
- Noch offen: Presets-Tabs mit Vorschau, selbst gehostete Fonts als
  Alternative zum Google-Fonts-CDN.

### Fünfundvierzigste Überarbeitung — Pin-Überarbeitung final, Zwei-Spalten-Raster pro Nutzer-Block

- "Meine Bilder": Pin bleibt jetzt auf fester Höhe, nur das Bild bewegt
  sich beim Anheften nach oben.
- Klassenansicht: Pin unbefestigt oben rechts, Mülleimer unten rechts
  und nur sichtbar, wenn nicht befestigt.
- Zwei-Spalten-Raster innerhalb jedes Nutzer-Blocks, Zeilenabstand
  vergrößert, damit herausragende Buttons nicht kollidieren.

### Sechsundvierzigste Überarbeitung — Pin-Größe/Bugfix, neues Post-Stream-Layout

- **Kern-Bugfix**: die Bild-Bewegung beim Anheften in "Meine Bilder"
  nutzte CSS `:has()`, offenbar im Testkontext nicht unterstützt - jetzt
  über eine direkt gesetzte Klasse, robuster.
- Pins deutlich vergrößert (SVG-Icons haben feste Pixel-Maße, `font-size`
  allein skaliert sie nicht - jetzt per CSS überschrieben).
- Post-Stream: neue Einreichungen füllen jetzt die volle Breite der
  Seitenleiste mit Beschriftung darunter, bis sie sich zur kompakten
  Ansicht zusammenschieben.

### Neunundvierzigste Überarbeitung — Pin-Feinschliff, Rahmen ohne Farbe, Hochformat im Post-Stream

- Klassenansicht: Pin doppelt so groß, deutlich mehr Bewegung beim
  Umschalten. Zweiten, bisher übersehenen Löschen-Button (nur breite
  Bildschirme) auf Papierkorb-Symbol umgestellt.
- "Meine Bilder": kein eigener Hintergrund mehr auf dem Rahmen, Pin
  kann durch reservierten Platz statt negativer Positionierung nicht
  mehr abgeschnitten werden.
- Post-Stream: Hochformat-Bilder werden jetzt vollständig statt
  ausschnittsweise dargestellt.

### Fünfzigste Überarbeitung — "Meine Bilder" komplett neu aufgebaut

- Nach Rückmeldung mit Screenshots komplette Neugestaltung nach dem
  Muster der Klassenansicht: eckige Ecken, kein Hintergrund mehr an
  irgendeiner Stelle, Pin und Mülleimer klar außerhalb der Bildfläche
  (Pin oben rechts/oben Mitte, Mülleimer unten rechts statt X).
- Zeilenabstände in beiden Ansichten nachgerechnet, da sich
  gegenüberliegende Buttons benachbarter Zeilen sonst überlappt hätten.

### Einundfünfzigste Überarbeitung — Pixel-genaue Feinjustierung, Farbtausch

- Klassenansicht: Pin-Positionen pixelgenau nachjustiert, eckige Ecken,
  Mülleimer unten ausgerichtet/rot/transparenter Hintergrund,
  Zeilenabstand verringert.
- Farbtausch: Pin in Meine Bilder/Klassenansicht jetzt blau, Entfernen-
  Button für zusätzliche Objekt-Platzierungen auf dem Board jetzt rot.

### Zweiundfünfzigste Überarbeitung — Pin-Farblogik, Mülleimer Meine Bilder, Refresh nach Klassenübersicht

- Befestigter (mittiger) Pin ist jetzt rot, unbefestigter bleibt blau -
  in beiden Ansichten.
- Mülleimer in "Meine Bilder" ebenfalls transparent/rot/unten
  ausgerichtet.
- Beim Verlassen der Klassenübersicht werden eigene Fotos und Post-
  Stream jetzt frisch nachgeladen.

### Dreiundfünfzigste Überarbeitung — Post-Stream: Thumbs bei älteren Einträgen, dreizeilige Beschriftung

- Eingeklappte (ältere) Karten zeigen wieder einen kleinen Thumb links.
- Dreizeilige, unten ausgerichtete Beschriftung: Titel/Autor+Jahr/
  hochladende Person (je nur wenn vorhanden).
- Vollständig dargestellte (neue) Karten zeigen nur die hochladende
  Person - ersetzt den bisherigen "Eigenes Foto"-Platzhalter.

### Vierundfünfzigste Überarbeitung — Undo/Redo-Überlagerung, Annotations-Werkzeug, reine Z-Ebenen-Verdeckung

- **Kern-Bugfix**: Undo/Redo überlagerte das zentrale Menü - jetzt in
  einem gemeinsamen Flex-Container, der sich nie überlagern kann.
- Annotations-Werkzeug: freie Farbwahl, Größen-Regler statt drei
  Buttons, Scheren-/Info-Button jetzt auch im Zeichenmodus sichtbar.
- Präsentation: Objekte auf höheren Z-Ebenen werden jetzt grundsätzlich
  ausgeblendet, nicht mehr nur bei räumlicher Überlappung.
- Kern-Bugfix: die rote Faden-Linie wurde zu Objekten außerhalb der
  nominalen Board-Fläche abgeschnitten - jetzt mit Rand.
- Zahlen in den Rahmen verdoppelt.

### Fünfundfünfzigste Überarbeitung — Z-Ebenen-Verdeckung auch bei Rahmen, Medien-ausblenden-Button

- Kern-Bugfix: die Z-Ebenen-Verdeckung aus dem letzten Durchgang griff
  nicht, wenn ein Rahmen der aktuelle Präsentationsschritt war - Rahmen
  hatten dafür auch keinen eigenen Z-Wert. Jetzt behoben.
- Neuer Button im Lupenmenü blendet alle Medien aus, sodass nur Texte/
  Wortfelder sichtbar bleiben.

### Sechsundfünfzigste Überarbeitung — Layout-Korrektur, Stylus öffnet nach oben, Einblenden vor Kameraschwenk

- Zentrales Menü wieder unabhängig positioniert, Undo/Redo jetzt neben
  dem Stylus-Button statt neben dem zentralen Menü.
- Stylus-Werkzeugleiste auf der Pinnwand öffnet sich jetzt nach oben.
- Präsentation: ein ausgeblendetes Objekt wird beim Fokuswechsel zuerst
  eingeblendet, dann erst schwenkt die Kamera dorthin.

### Siebenundfünfzigste Überarbeitung — Undo/Redo-Kern-Bugfix, saubere Icons, vertikale Annotations-Ausrichtung

- **Kern-Bugfix**: Undo/Redo-Buttons blieben nach einer einfachen
  Verschiebung ohne offenes Faden-Panel fälschlich deaktiviert stehen
  und reagierten nicht auf Klicks - jetzt werden sie direkt bei jeder
  Aktion synchronisiert.
- Undo/Redo-Icons durch sauberere Pfeil-Pfade ersetzt.
- Stylus-Werkzeuge stapeln sich jetzt in echten Zeilen vertikal.

### Achtundfünfzigste Überarbeitung — Icon-Größen/Glow, Senden-Button

- Pinnwand-Navigations-Icon größer und rot, Sidebar-Umschalter-Buttons
  so groß wie im zentralen Menü mit Glow in der Hintergrundfarbe.
- Klassenansicht: Mülleimer bündig mit dem unteren Rand.
- "Meine Bilder": neuer Senden-Button (blaue Papierschwalbe) zwischen
  Pin und Mülleimer - Pin jetzt nur sichtbar mit eigenem Board.
- Nebenbei gefundener CSS-Bug behoben (fehlende Selektor-Zeile).

### Neunundfünfzigste Überarbeitung — Echte Pin-Funktion, Hinzufügen-Modal in Kategorien

- Der Pin in "Meine Bilder" platziert/entfernt ein Objekt jetzt
  tatsächlich auf dem eigenen Board (neuer Endpunkt), statt nur
  visuell zu wirken. Sende-Button übernimmt die bisherige Funktion.
- Hinzufügen-Modal neu strukturiert: Überschrift "Objekt hinzufügen",
  Kategorien (Bild, Text) mit Trennlinien.

### Sechzigste Überarbeitung — Neues, leeres eigenes Board per Plus

- Neue Einstellung "Lernende dürfen ein neues, leeres eigenes Board
  anlegen" - der bisher ungeschützte Plus-Button ist jetzt davon
  abhängig (Lehrkraft immer erlaubt).
- "Eigenes Board finden" robuster gemacht (erkennt jetzt auch frisch
  angelegte, noch leere Boards mit Namen oder Zusatz-Platzierung).

### Einundsechzigste Überarbeitung — Provisorischer Board-Name, Untertitel

- Neu angelegte/geklonte Boards bekommen sofort den eigenen Namen als
  provisorischen Titel - dadurch sofort auffindbar.
- Sobald ein echter Titel vergeben wird, erscheint der eigene Name als
  kleinerer Untertitel, statt einfach zu verschwinden.

### Zweiundsechzigste Überarbeitung — Klassenansicht: Buttons wirklich bündig mit dem gesamten Eintrag

- Mülleimer/Pin waren relativ zum kleinen Thumbnail positioniert statt
  relativ zum gesamten Eintrag - bei mehrzeiligen Feldern lag der
  untere Rand dadurch nicht am tatsächlichen Zeilenende. Jetzt korrekt.

### Dreiundsechzigste Überarbeitung — Mülleimer-Position korrigiert

- Der Stretch-Ansatz aus dem letzten Durchgang führte zu unerwartetem
  Verhalten (Mülleimer am oberen statt unteren Rand) - zurückgebaut.
  Jetzt einfach und robust bündig mit dem unteren Bildrand.

### Vierundsechzigste Überarbeitung — Der eigentliche Grund: zweiter Löschen-Button

- **Gefunden**: es gab die ganze Zeit einen ZWEITEN Löschen-Button in
  der Klassenansicht, der ab 900px Bildschirmbreite den kompakten
  (den ich wiederholt angepasst hatte) per display:none vollständig
  ersetzte - dieser zweite Button wurde nie mit der gewünschten Optik
  versehen. Ersatzlos entfernt, der korrekt gestaltete Button zeigt
  sich jetzt einheitlich auf allen Bildschirmgrößen.

### Fünfundsechzigste Überarbeitung — Pixel-Feinschliff, Format übertragen, schmale Reihe auf dem Smartphone

- Klassenansicht: Mülleimer 25px rechts + 1,2x größer, Pins 15px/5px
  höher.
- Format exakt auf "Meine Bilder" übertragen, neuer Senden-Button
  mittig zwischen Pin und Mülleimer.
- Schmale, senkrechte Reihe auf dem Smartphone in beiden Ansichten.

### Sechsundsechzigste Überarbeitung — "Meine Bilder" von Raster auf Liste mit Datenfeldern umgebaut

- "Meine Bilder" zeigt jetzt editierbare Datenfelder direkt neben dem
  Bild, wie die Klassenansicht - Liste statt Raster.
- Auf schmalen Bildschirmen sind die Felder standardmäßig ausgeblendet
  und lassen sich per Info-Button von rechts einblenden.

### Siebenundsechzigste Überarbeitung — Block-Layout: Seitenleiste bei Hochkant-Zetteln

- Bei Hochkant-Zetteln stehen die Werkzeug-Blöcke jetzt als Seitenleiste
  rechts, der Zettel bekommt dadurch die volle Höhe von oben bis unten.
- Vorschläge zur Differenzierung Zettel-/WordArt-Editor siehe Antwort.

### Achtundsechzigste Überarbeitung — Block-Inhalte neu geordnet

- Zettel: Block 1 zeigt zuerst "Zettel"/"Text ohne Hintergrund", Block 2
  bekommt Formatierung+Farbpalette, Block 3 heißt jetzt "Formeln" und
  enthält nur noch die Formel-Werkzeuge.
- WordArt: Blöcke unverändert.

### Neunundsechzigste Überarbeitung — Block 1 "Farben und Formen", WYSIWYG-Textobjekte

- Kein separater "Text hinzufügen"-Button mehr - Doppelklick auf eine
  leere Stelle im Editorfeld legt WYSIWYG ein neues Textobjekt an.
- Block 1 "Farben und Formen" komplett neu, identisch in beiden
  Editoren: Form für Hintergrund/Vordergrund (Sticker), Fill/Kontur/
  Effekte als Pop-ups mit Verlauf-, Dicke- und Unschärfe-Optionen.
- Ein neuer Zettel startet jetzt standardmäßig hochkant.

### Siebzigste Überarbeitung — Größenänderungs-Bugfix, verschiebbare Modals, Formen-Bibliothek

- **Kern-Bugfix**: der Größenänderungs-Griff des Zettels war durch das
  neue `overflow:hidden` (Formbeschneidung) unsichtbar/unklickbar
  geworden - jetzt über einen inneren Container behoben, Griff bleibt
  sichtbar. Layout passt sich nach dem Loslassen jetzt korrekt an.
- Neue verschiebbare Modal-Komponente statt kleiner, teils abgeschnittener
  Pop-ups.
- Formen-Bibliothek (Grundformen/Symbolformen/Blockpfeile) über ein
  Raster im Modal wählbar statt einzelner Buttons - sowohl für die
  Hintergrund- als auch die Vordergrund-Form.
- Fill/Kontur/Effekte ebenfalls auf verschiebbare Modals umgestellt,
  Fill bleibt eine Palette (keine Tabelle) mit Verlauf-Option.

### Einundsiebzigste Überarbeitung — Senden-Bugfix, Zwei-Spalten, Zeilen-Einfärbung

- **Bugfix**: eigene gesendete Objekte waren zusätzlich hinter der
  Einstellung "studentpoststream" versteckt - jetzt immer sichtbar für
  die eigene Person; die Einstellung steuert nur noch fremde
  Einreichungen.
- "Meine Bilder" auf großen Monitoren jetzt zweispaltig.
- Zeilen-Einfärbung in beiden Ansichten: gesendet = Hauch Blau, gepinnt
  = Hauch Rot, beide etwas heller.
- Pin-Icon in der Kopfzeile nochmal deutlich größer.

### Zweiundsiebzigste Überarbeitung — Layout-Bugfix, vereinheitlichte Formen-Auswahl, Schriften-Block umgebaut

- Seitenleisten-Umschaltung richtet sich jetzt danach, ob der Zettel
  praktisch zu hoch fürs Fenster wird, nicht mehr nach dem reinen
  Seitenverhältnis.
- Formen-Auswahl vereinheitlicht (ein Raster für Hintergrund/Vordergrund,
  nur noch Icons), neues Polygon-Werkzeug für eigene Formen.
- Schriften-Block umgebaut: Fett/Kursiv/Unterstrichen oben, neue
  Ausrichtungs-Icons, Schriftgröße über A−/A+-Buttons, restliche Regler
  über Zahlen-Stepper statt Slider.
- Fill-Popup: zuletzt verwendete Farben, Transparenz-Regler.
- Zurückgestellt: HSV-Farbrad, Umfluss-Modus, Wort-/Zeichen-Ebene für
  Gewicht/Laufweite, KaTeX-Formeleditor.

### Dreiundsiebzigste Überarbeitung — Zeichen-Ebene, Schriften-Block gegliedert

- Schriftart, -größe, -gewicht, Laufweite und Farbe wirken jetzt auf
  einzelne markierte Zeichen statt nur auf den gesamten Text.
- Schriften-Block in "Zeichen" und "Absatz" gegliedert.
- Fill/Kontur/Effekte-Buttons zeigen jetzt Icons statt Text.
- Alte, redundante Minipalette in Schriften entfernt - die Fill-Palette
  in "Farben und Formen" übernimmt das jetzt vollständig.

### Vierundsiebzigste Überarbeitung — Senden-Kern-Bugfix, Wortfeld-Rahmen nur bei Auswahl

- **Endlich der echte Kern-Bugfix fürs Senden**: boardplaced wurde nur
  beim Ausblenden zurückgesetzt, nicht beim Senden - ein bereits einmal
  platziertes Objekt blieb dadurch für immer unsichtbar im Post-Stream.
  Jetzt bei jeder Statusänderung zurückgesetzt.
- Wortfeld-/Text-Objekte auf der Pinnwand/Präsentation bekommen nur noch
  bei Auswahl einen Rahmen mit Schatten.
- Durchgestrichen/Aufzählung nicht mehr isoliert, jetzt in der
  Absatz-Zeile.
- Fill/Kontur/Effekte-Icons farbcodiert (rotes Rechteck/Rand/Schatten).

### Fünfundsiebzigste Überarbeitung — Große Palette dauerhaft sichtbar, Formen vereinheitlicht

- Neue 10x10-Farbpalette dauerhaft sichtbar (kein Pop-up mehr): zuletzt
  verwendet oben, Grauverlauf links, Farbraster im Rest, Transparenz
  darunter.
- Formen vereinheitlicht: ein Button statt Vordergrund/Hintergrund,
  Formen sind jetzt echte, wählbare Objekte auf dem Zettel.
- Noch offen: Formen ziehen/skalieren, Textumfluss-Buttons.

### Sechsundsiebzigste Überarbeitung — Palette verkleinert, Rad-Farbwähler, zweispaltiges Layout

- Palette auf ca. ein Drittel der Größe verkleinert, zusätzlich
  scrollbar begrenzt.
- Neuer Kreis-/Dreieck-Farbwähler (HSV-Rad) als zweiter Tab neben dem
  Raster.
- Fläche/Kontur/Effekte-Buttons oben, Transparenz als Slider dazwischen.
- Formen jetzt links in einem eigenen scrollbaren Feld, zweispaltiges
  Layout im Block.

### Siebenundsiebzigste Überarbeitung — Bugfix: neue Formatierung überschreibt zuverlässig

- Eine bereits gesetzte Zeichen-Formatierung (z.B. Farbe) blieb durch
  CSS-Vererbung sichtbar, wenn ein größerer Bereich darüber neu
  formatiert wurde. Jetzt werden verschachtelte, widersprüchliche
  Formatierungen vor dem Überschreiben entfernt.

### Achtundsiebzigste Überarbeitung — Fokus-Bugfix, Formen ziehen/skalieren

- Schriftgröße/-gewicht/Laufweite konnten nie auf eine Textauswahl
  wirken (Fokus-Verlust beim Klick) - jetzt behoben.
- Fläche/Kontur/Effekte-Buttons passen jetzt in eine Zeile.
- Vorlagen zeigen eine visuelle Vorschau statt Text.
- Formen: jede Wahl erzeugt jetzt eine neue Form, frei verschiebbar und
  über Eck-Griff skalierbar.

### Neunundsiebzigste Überarbeitung — Textumfluss (Vor-/Hinter-Text)

- Drei Buttons für die gerade ausgewählte Form: vor dem Text, hinter
  dem Text (beide vollständig funktionsfähig, live und im Export),
  Umfluss (technische Grundlage gelegt, wirkt mangels normalem
  Textfluss unserer frei positionierten Textobjekte noch nicht
  vollständig - größerer Ausbauschritt).

### Achtzigste Überarbeitung — Pretext.js eingebunden, Text auf der Pinnwand live

- Pretext.js lokal eingebunden (kein CDN), inkl. Geometrie-Hilfsfunktionen
  für Umfluss (auch um freigestellte Fotos per Alphakanal-Silhouette).
- Textobjekte auf der Pinnwand werden jetzt live gerendert statt als
  eingefrorenes Bild - Grundlage für dynamischen Umfluss.
- Noch offen: die eigentliche Umfluss-Berechnung.

### Einundachtzigste Überarbeitung — Interface-Feinschliff im Zettel-/WordArt-Editor

- Formen-/Farben-Spalte gleich breit, Raster/Rad füllen den ganzen Tab.
- Neues, zentrales Undo/Redo-System; neue Kopfzeile (Rückgängig/
  Wiederherstellen oben links, Abbrechen/Speichern oben rechts).
- Schrift-Formatierung neu geordnet, Fläche/Kontur/Effekte jetzt echte
  Tabs mit farblicher Hervorhebung.
- Icons deutlicher (Schatten, Textumfluss).

### Zweiundachtzigste Überarbeitung — Formen bekommen Fläche/Kontur/Effekte

- Formen unterstützen jetzt Verlauf/Kontur mit Dicke/Schatten, genau
  wie Text - über dieselben Palette-Tabs, die sich automatisch auf die
  gerade ausgewählte Form beziehen, falls eine gewählt ist.

### Dreiundachtzigste Überarbeitung — Erste funktionierende Textumfluss-Berechnung

- Text weicht jetzt tatsächlich Formen mit Umfluss-Modus auf der
  Pinnwand aus (per Pretext berechnet, zeilenweise).
- Bewusste Einschränkungen: nur einfacher Text (keine Fett/Kursiv-
  Formatierung innerhalb umflossener Zeilen), nur die erste freie
  Spalte je Zeile, wirkt bisher nur auf der Pinnwand (nicht im Editor
  selbst, nicht im gespeicherten Bild).

### Vierundachtzigste Überarbeitung — Farb-Bereich-Feinschliff

- Explizite Text/Form-Auswahl (T/Rechteck-Buttons) statt impliziter
  Erkennung.
- Farbrad-Bugfix (90°-Verschiebung behoben).
- Schatten mit Richtung/Entfernung, Schatten/Glow nutzen jetzt die
  große Palette.
- Verlauf komplett neu: Checkbox unter Transparenz, Band mit ziehbaren
  Markern und drehbarem Richtungspfeil - wirkt jetzt auch bei Formen.

### Fünfundachtzigste Überarbeitung — Kern-Bugfix: Formen wirklich beweglich

- Formen ließen sich bisher nicht zuverlässig ziehen (Kollision
  zwischen Klick- und Zieh-Handler) - jetzt behoben, dazu Rotation neu
  ergänzt.
- Kopfzeile unter die Menüleiste verschoben.
- T/Rechteck und Fläche/Kontur/Effekt als verbundene Buttongruppen in
  einer Zeile.
- Kontur-Farbe nutzt jetzt ebenfalls die große Palette.

### Sechsundachtzigste Überarbeitung — Detail-Korrekturen im Textfeld-Editor

- Schriftart/-dicke/Laufweite mit Beschriftung in einer Zeile.
- Textmarker (Highlight) und Hoch-/Tiefstellen ergänzt.
- Zettel selbst als Ziel für Fläche/Kontur/Effekte auswählbar (bisher
  nur in der Editor-Vorschau, noch nicht im Export/auf der Pinnwand).

### Siebenundachtzigste Überarbeitung — Mehrere Verlaufsstufen

- Verlauf-Band unterstützt jetzt beliebig viele Farbstufen statt nur
  zwei: Marker ziehen ändert die Position, Doppelklick entfernt/fügt
  hinzu.

### Achtundachtzigste Überarbeitung — WordArt: reichhaltige Vorlagen + echte 3D-Regler

- WordArt-Stile durch über 25 benannte Vorlagen aus einem vom Nutzer
  bereitgestellten Prototyp ersetzt (Chrom, Metallic, Regenbogen,
  Synthwave, diverse Extrusions-Stile).
- Extrusion (3D-Tiefe) über gestapelte text-shadow-Schichten - live und
  im Export identisch.
- Neue Regler: Y-Rotation, Extrusion-Tiefe/-Farbe, Rotation,
  Schrägstellung, vertikale Streckung, Glow.

### Neunundachtzigste Überarbeitung — Font-Kacheln + Bögen

- WordArt-Schriftbrowser zeigt jetzt echte Kacheln mit gerendertem
  Beispielwort statt Text-Liste.
- Bögen (Text folgt einem Pfad) ergänzt: Aufwärts/Abwärts/Welle/Kreis,
  natives SVG - live, auf der Pinnwand und im Export identisch.

### Neunzigste Überarbeitung — Kartenauswahl-Bugfix, direkter Senden-Button

- Kartenauswahl-Bug gefunden und behoben: eigener Button statt
  fragilem Klick-Ziel (wurde vom primären Textobjekt abgefangen).
- Neuer Direkt-Senden-Button im Editor: speichert und schickt sofort
  in den Post-Stream, statt erst über "Meine Bilder" gesendet werden
  zu müssen.

### Einundneunzigste Überarbeitung — Formen-Beschneidungs-Bugfix, robustere Fehlerbehandlung

- Formen wurden am Kartenrand abgeschnitten statt frei über die ganze
  Editorfläche beweglich zu sein - behoben.
- Fehlerbehandlung beim Speichern verstärkt: Fehler erscheinen jetzt
  immer als Meldung statt im schlimmsten Fall unsichtbar zu bleiben.

### Zweiundneunzigste Überarbeitung — Senden-Workflow, Kartenauswahl als Rahmen, Fokus-Rahmen

- Direkt-Senden führt jetzt zur Board-Ansicht mit geöffnetem Post-
  Stream-Panel statt zu "Meine Bilder" - Senden ist dadurch sichtbar
  erfolgreich.
- Kartenauswahl jetzt über einen klickbaren Rahmen um den Zettel statt
  eines Buttons.
- Rahmen um Textobjekte zeigt sich nur noch bei tatsächlichem Fokus.

### Dreiundneunzigste Überarbeitung — Kartenfläche auf der Pinnwand, Verlauf-Interface neu

- Kartenfläche (Farbe/Verlauf) wird jetzt auch auf der Pinnwand und im
  gespeicherten Bild dargestellt, nicht mehr nur in der Editor-Vorschau.
- Verlauf-Interface neu: immer sichtbare Zeile über den Palette-Tabs,
  Balken zeigt Vollfarbe oder Verlauf je nach Checkbox-Status,
  Hinweistext jetzt als Tooltip.

### Vierundneunzigste Überarbeitung — Schatten/Glow-Radiobuttons, WordArt-Rahmen-Bugfix, Cache-Busting

- Schatten/Glow jetzt als Radiobuttons (nur einer aktiv) statt zwei
  unabhängiger Checkboxen.
- WordArt-Rahmen-Kernbugfix: Zentrierung wurde durch den Stil-eigenen
  transform überschrieben ("zu viel Platz links") - behoben an allen
  drei betroffenen Stellen.
- Bild-URLs bekommen jetzt einen Cache-Busting-Parameter - Änderungen
  sollten dadurch ohne Verzögerung sichtbar werden.

### Fünfundneunzigste Überarbeitung — WordArt-Beschneidung behoben, Auto-Fit, Präsentations-Schatten übertragen

- WordArt wurde auf der Pinnwand und im gespeicherten Bild am
  Kartenrand abgeschnitten - behoben.
- Schriftgröße passt sich nach Größenänderung des Rahmens automatisch
  an.
- Kein Rahmen/Schatten mehr während der Präsentation - derselbe
  Schatten-Look wird jetzt für den Fokus-Zustand von Textobjekten im
  Editor verwendet statt der bisherigen gestrichelten Linie.

### Sechsundneunzigste Überarbeitung — Zwei Kernbugfixes, Glow bei Formen

- Text-Sprung-Bug behoben: Formatierungen (Farbe, Schriftart, Größe,
  Gewicht, Laufweite, Textmarker) auf markiertem Text konnten bei
  einem späteren Neu-Rendern verlorengehen.
- Verlauf-Marker-Bug behoben: Farben für weitere Marker wurden nicht
  zuverlässig gespeichert.
- Glow jetzt auch bei Formen verfügbar, Effekt-Buttons schalten sich
  jetzt auch wieder aus.

### Siebenundneunzigste Überarbeitung — Hervorhebung, Export-Rand, Schriftgrößen-Skalierung

- Hervorhebung auf der Pinnwand jetzt per Schatten bei Hover/Auswahl
  statt permanenter gestrichelter Linie.
- Export-Rand berücksichtigt jetzt starke diagonale Verzerrung
  (behebt Abschneiden in der Präsentation).
- Schriftgröße skaliert jetzt mit, wenn die Karte auf der Pinnwand
  verkleinert wird.

### Achtundneunzigste Überarbeitung — WordArt-Vorlagen originalgetreu, Effekt-Skalierung vervollständigt

- Extrusions-Schatten und Glow-Breite skalieren jetzt ebenfalls mit
  der Kartengröße auf der Pinnwand.
- WordArt-Vorlagen originalgetreu neu übernommen (echte mehrstufige
  Verläufe statt vereinfachter 2-Farben-Näherung, korrekte
  Schriftarten je Vorlage, ein Farbfehler behoben).

### Neunundneunzigste Überarbeitung — Echte SVG-Darstellung für Verlauf-WordArt

- Metallische Verläufe (Chrom, Silber, Gold, etc.) nutzen jetzt echtes
  SVG statt CSS - der Glanzstreifen orientiert sich dadurch exakt an
  den sichtbaren Buchstaben, genau wie im Original.
- Vorlagen-Fenster jetzt scrollbar mit drei Spalten, 3D-Regler in
  einer Zeile.

### Einhundertste Überarbeitung — Präsentations-Textfehler behoben, Proportions-Fixierung, Vorlagen-Kacheln als SVG

- Verschwindender Text und abgeschnittene Wörter in der Präsentation
  behoben (zwei getrennte Ursachen im Export gefunden).
- Neuer Schloss-Button oben rechts im Editor zum Fixieren der
  Rahmen-Proportionen.
- Vorlagen-Kacheln zeigen jetzt echtes SVG statt CSS-Näherung, Bugfix
  für den gemeldeten Linksversatz.

### Einhunderterste Überarbeitung — Text-Eingabe-Bugfix, Editor-SVG-Vorschau

- Kritischer Bugfix: Text ließ sich bei bestimmten WordArt-Vorlagen
  nicht eintragen (winzige Klickfläche bei leerem Text) - behoben.
- Editor wechselt jetzt ebenfalls auf echtes SVG für Verlauf-WordArt.
- Vorlagen-Kacheln zeigen jetzt den echten Namen im Verlauf-Stil,
  passen sich dem verfügbaren Raum an.
- WordArt startet standardmäßig ohne Hintergrund.

### Einhundertzweite Überarbeitung — Pinnwand-Hintergrund-Vorschau

- Neuer Umschalt-Button im Editor zeigt den echten Pinnwand-
  Hintergrund hinter dem Zettel, standardmäßig aktiv.
- (Die zunächst geplante Umstellung der Präsentation auf dieselbe
  Live-Darstellung wie die Pinnwand musste wieder zurückgenommen
  werden - siehe nächster Eintrag.)

### Einhundertdritte/-vierte Überarbeitung — Präsentations-Hotfix, echte Nachbarobjekte im Editor

- Dringender Hotfix: die Präsentations-Umstellung hatte die
  Präsentation zum Absturz gebracht - zurück auf das gespeicherte
  Bild, bis die Ursache in Ruhe gefunden ist.
- Pinnwand-Hintergrund-Vorschau im Editor zeigt jetzt auch die
  echten Nachbarobjekte (genau die, die bei Fokus in der Präsentation
  sichtbar bleiben) - nur beim Bearbeiten eines bereits platzierten
  Objekts.

### Einhundertfünfte Überarbeitung — Hintergrundbild-Position korrigiert

- Hintergrundbild in der Editor-Vorschau zeigt jetzt den tatsächlich
  richtigen Ausschnitt an der Kartenposition statt einer beliebigen
  Vollbild-Notlösung.

### Einhundertsechste Überarbeitung — Export-Verschachtelungs-Bug behoben, Fokus-Fix

- "Repeating black Times" im Export (Präsentation, Klassenübersicht)
  behoben - Verlauf-Text wird jetzt direkt als natives SVG statt
  verschachtelt eingebettet.
- Text war nach erneutem Öffnen einer WordArt/Bogen-Vorschau nicht
  direkt markierbar - Fokus-Fix ergänzt.

### Einhundertsiebte Überarbeitung — Ebenen-Stapelkontext-Bugfix

- Nachbar-Objekte in der Editor-Vorschau lagen entgegen der
  Absicht hinter dem simulierten Pinnwand-Hintergrund statt davor -
  behoben (fehlender eigener Stapelkontext auf dem Zettel-Rahmen).

### Einhundertachte Überarbeitung — Drei Bugfixes

- Hintergrundbild-Typ-Bugfix (falscher, nicht existierender Wert
  geprüft).
- Cursor-Bugfix: veraltete DOM-Referenz nach Neu-Rendern behoben.
- Falscher Editor-Modus beim erneuten Öffnen eines WordArt-Objekts
  behoben.

### Einhundertneunte Überarbeitung — WordArt-Vorlagenauswahl als Pop-up

- Vorlagen-Auswahl öffnet jetzt als Pop-up statt eines permanent
  hohen Scroll-Rasters direkt in der Werkzeugleiste.

### Einhundertzehnte Überarbeitung — Griffe-Absicherung, Textrahmen-Begrenzung

- Größenänderungs-/Rotations-Griffe auf der Pinnwand abgesichert.
- Normale Textrahmen bekommen ihre Begrenzung auf die Kartengröße
  zurück (WordArt bleibt bewusst unbeschnitten).

### Einhundertelfte Überarbeitung — Export-Bugfixes

- "2 Spalten"-Bug bei mehrzeiligem Text im Export behoben.
- Skew-Abschneiden im Export behoben (exakte Maße statt Schätzung).

### Einhundertzwölfte Überarbeitung — Standalone-Präsentations-Export (Grundlage)

- Neuer Export-Button in der Klassenübersicht: lädt eine
  eigenständige HTML-Datei mit dem Roten Faden der Lehrkraft herunter
  (eingebettete Bilder, keine Moodle-Abhängigkeit zum Abspielen).
- Datenformat versioniert und für einen möglichen späteren Re-Import
  vorbereitet (noch nicht selbst gebaut).

### Einhundertdreizehnte Überarbeitung — Standalone-Player deutlich näher am Original

- Identische Kamera-Transformation, Bogen-Animation und
  Verdeckungslogik wie in der echten Präsentation.
- Rahmen-/Überblick-Stationen sowie manuelles Verschieben/Zoomen
  ergänzt.
- Weiterhin offen: Textrahmen/WordArt im Export bleiben einfache
  Bilder, Stylus-Anmerkungen fehlen.

### Einhundertvierzehnte Überarbeitung — Manuelle Rand-Korrektur, Layout-Anpassungen

### Einhundertfünfzehnte Überarbeitung — Export-Rahmen-Griffe statt Diagnose-Werkzeug

- Zwei neue Griffe im WordArt-Editor setzen den Export-Rahmen direkt
  und verbindlich, ohne dass sich der Text dabei bewegt.
- Vorlagen-Auswahl (Papier/Dunkel/Hell) steht jetzt vor der
  Formen-Spalte (nicht mehr über beiden Spalten).
- Verlauf-Palette zeigt jetzt zuverlässig eine Farbauswahl, auch
  wenn noch kein Marker angeklickt wurde.
- Farb-Tab lässt sich jetzt zuverlässig durch erneuten Klick
  einklappen.

### Einhundertsechzehnte Überarbeitung — Kernbugfix WordArt-Verlauf, weitere Layout-Fixes

- Kernbugfix: schwarzer Text und Verzögerung beim Setzen neuer
  Verlauf-Marker bei WordArt behoben (falsche Stil-Funktion wurde
  genutzt und CSS unbegrenzt angehängt statt ersetzt).
- Rad/Raster-Umschalter klappt jetzt vollständig ein.
- (Die zunächst als "Export-Rahmen-Griffe" geplanten gelben Griffe
  wurden auf Nutzer-Feedback wieder entfernt - siehe nächster
  Eintrag für die einfachere Lösung.)

### Einhundertsiebzehnte Überarbeitung — Zweiter Größengriff statt separater Export-Griffe

- Die gelben Export-Rahmen-Griffe wurden entfernt, da nicht
  erkennbar war, was sie bewirken.
- Stattdessen: zweiter Griff (oben-links) an der bestehenden Box -
  erweitert den Rahmen, ohne dass sich der Text bewegt.
- Hintergrund/Nachbarobjekte-Vorschau deckt jetzt automatisch den
  gesamten relevanten Bereich ab.

### Einhundertachtzehnte Überarbeitung — Griffe verfeinert, Direkt-Editor-Sprung

- Blaue Griffe skalieren die Schrift nicht mehr mit - neuer roter
  Griff (oben-rechts) ist jetzt der einzige, der die Schrift
  tatsächlich größer/kleiner macht.
- Klick auf ein Wortfeld auf der Pinnwand springt jetzt direkt in
  den Editor statt erst die Galerie zu öffnen.

### Einhundertneunzehnte Überarbeitung — Typographie-Neuaufbau, Font-Fix

- WordArt-Vorlagen respektieren jetzt einheitlich die Schriftwahl.
- Typographie-Block komplett neu aufgebaut (zwei Spalten, Schrift-
  Pop-up mit Vorschau, kompakte Symbole statt Textlabels).
- Griffe robuster (größer, höherer z-index).

### Einhundertzwanzigste Überarbeitung — Präsentation vereinheitlicht (zweiter Versuch), WordArt-Schrift neu sortiert

- Präsentation und Meine Bilder nutzen jetzt dieselbe Live-
  Darstellung wie die Pinnwand (mit Rückfallebene bei Fehlern).
- WordArt-Vorlagen übernehmen jetzt einen vorgeschlagenen Font.
- WordArt-Schriftbereich neu sortiert: Formatierungs-Zeile und
  Schriftbibliothek stehen jetzt oben, das überflüssige 4-Schriften-
  Dropdown ist dort weg.
- (Der Versuch, die Präsentation auf dieselbe Live-Darstellung
  umzustellen, wurde wieder zurückgenommen - siehe nächster Eintrag.)

### Einhundertdreiundzwanzigste Überarbeitung — Font-Kernbugfix für WordArt, Präsentations-Revert

- Kernbugfix: Schriftwahl bei Verlauf-WordArt (SVG-basiert) hatte
  keine Wirkung, da die Schrift dort ein SVG-Attribut ist, kein
  vererbtes CSS - jetzt korrekt behoben.
- Präsentation erneut auf das gespeicherte Bild zurückgesetzt
  (startete trotz Absicherung weiterhin nicht).

### Einhundertvierundzwanzigste Überarbeitung — Kritischer XML-Quoting-Bugfix

- Font-Namen mit Leerzeichen (Times New Roman, viele Google Fonts)
  machten das gespeicherte SVG durch ungültiges XML unsichtbar -
  behoben (einfache statt doppelte Anführungszeichen).

### Einhundertfünfundzwanzigste Überarbeitung — Google-Fonts-Einbettung, Standalone-Export-Bugfix

- Google-Fonts-Einbettung vervollständigt (betraf bisher nur die
  kleine 4-Font-Liste, nicht die WordArt-Schriftbibliothek) - das
  gespeicherte Bild zeigt jetzt zuverlässiger die gewählte Schrift.
- Kritischer Bugfix im Standalone-Präsentations-Export: eingebettete
  Bilddaten konnten den Skript-Block vorzeitig beenden ("nur graue
  Fläche") - behoben.

### Einhundertsechsundzwanzigste Überarbeitung — Direkt-Editor-Sprung, Griffe-Fixes

- Direkt-Editor-Sprung jetzt auch in Meine Bilder.
- Blaue Griffe skalieren die Schrift nicht mehr mit.
- Zentrierungs-Bug behoben, der das Ziehen des Griffs oben-links
  gestört hat.

### Einhundertsiebenundzwanzigste/-achtzigste Überarbeitung — Positionierungs-Konsistenz, Export-Rand positionsbewusst

- Primäres Textobjekt nutzt jetzt dieselbe Positionierung wie die
  Pinnwand, Text hängt an der richtigen Beschneidungs-Grenze.
- Export-Rand-Berechnung grundlegend überarbeitet: positionsbewusst
  statt symmetrisch, berücksichtigt jetzt auch reine
  Streckung (ohne Schrägstellung) korrekt.

### Einhundertneunundzwanzigste Überarbeitung — Rotation vollständig berücksichtigt

- Rotation wurde bisher nur horizontal in die Randberechnung
  einbezogen, nicht vertikal - "am Ende des Wortes fehlt oben noch
  ein Stück" behoben.

### Einhundertdreißigste Überarbeitung — Export-Grauflächen-Bugfix, exakte WordArt-Geometrie, Rahmen-Werkzeug entfernt, Präsentations-Überblick

- Standalone-Export zeigte "nur eine graue Fläche": `boardid=0` (erstes
  Board) wurde durch `!empty()` fälschlich als leer behandelt - behoben.
- Grundlegende Ursache des Abschneidens bei WordArt gefunden: die
  Transformationskette wird von rechts nach links angewendet (rotate
  zuerst, skewY zuletzt) - eine neue gemeinsame Funktion berechnet die
  Ausdehnung jetzt exakt in dieser Reihenfolge, statt in zwei
  separaten Näherungen für Pinnwand/Editor und Export.
- Der bisher unzuverlässige, ziehbare Rahmen im WordArt-Editor wurde
  entfernt - der Rahmen wird dort jetzt automatisch aus der
  tatsächlichen Schrift-Ausdehnung berechnet, statt manuell (und ohne
  verlässliche Wirkung) gesetzt zu werden.
- Die Präsentation (Plugin wie Standalone-Export) beginnt jetzt immer
  mit einem Überblick über die ganze Pinnwand, bevor es zu den
  einzelnen Stationen weitergeht.
- WordArt-Stationen bekommen beim Heranzoomen in der Präsentation
  etwas zusätzlichen Platz am oberen Rand, damit die Schrift nicht am
  Bildschirmrand klebt.

### Einhunderteinunddreißigste Überarbeitung — Export: Hintergrund eingebettet, Board-Auswahl vor dem Export

- Der Standalone-Export ignorierte bisher Hintergrundfarbe/-bild
  komplett - jetzt eingebettet, inklusive Bild-Anpassung (füllen/
  ausschneiden), Helligkeit/Sättigung und ob der Hintergrund mitzoomt.
- Root Cause für vermischte/doppelte Dateien im Export gefunden: es
  wurden Fotos mehrerer Boards auf eine Leinwand gelegt. Der Export
  exportiert jetzt immer genau EIN explizit gewähltes Board.
- Bei mehreren eigenen Boards fragt der Export-Button vorher per
  Dropdown, welches Board exportiert werden soll (wie der bestehende
  Board-Wechsler auf der Pinnwand selbst).

### Einhundertzweiunddreißigste Überarbeitung — Export-Duplikate/Geisterbilder gefixt, WordArt ohne Rahmen/Schatten, neue Fortschrittsanzeige

- Root Cause für weiterhin doppelte bzw. bereits gelöschte Bilder im
  Export gefunden: die Board-Abfrage filterte weder nach Nutzer*in noch
  nach Status - Board 0 der Lehrkraft und Board 0 jeder/jedes Lernenden
  wurden zusammen eingesammelt, gelöschte (Papierkorb-)Objekte blieben
  sichtbar. Beide Filter ergänzt; zusätzliche Board-Platzierungen (z.B.
  nach Board-Klonen) werden jetzt ebenfalls mit eingesammelt.
- WordArt-Rahmen/Schatten waren nur auf den ersten Blick unsichtbar -
  beim Überfahren/Auswählen auf dem Board und in Live-Präsentation/Export
  kamen Rahmen bzw. Schatten wieder zum Vorschein. Jetzt konsequent
  überall weg.
- Neue Fortschrittsanzeige in Präsentation und Export: "X / Y"-Zähler mit
  Zurück-/Vorwärts-Pfeil unten mittig (Klick auf den Zähler springt zur
  Übersicht), darüber ein gestapelter Fortschrittsbalken - kommende
  Stationen als Kartenstapel (letzte Station ganz oben), bereits gezeigte
  verschmelzen zu einer flachen Ablage.

### Einhundertdreiunddreißigste Überarbeitung — Bedienelemente ohne grauen Kasten, Stapel nur bei Hover mit Vorschau

- Schließen-/Zurück-/Vorwärts-Button und Zähler haben keinen grauen
  Kasten/Rand mehr, sondern nur noch einen leichten Weichzeichner
  (Blur) des Hintergrunds dahinter plus kontrastreiche weiße Schrift/
  Symbolfarbe - bleiben so vor jedem Hintergrund lesbar.
- Der Kartenstapel ist jetzt standardmäßig unsichtbar und erscheint erst
  bei Hover über den Bedienbereich - dann mit ALLEN Stationen (nicht nur
  kommenden), damit auch rückwärts gesprungen werden kann. Bereits
  gezeigte Stationen bleiben matt, die aktuelle ist hervorgehoben.
- Neue Vorschau-Kachel: beim Durchhovern des Stapels erscheint an
  fester Bildschirmposition eine Vorschau der jeweiligen Station (Foto
  bzw. Textplatzhalter bei Rahmen/Übersicht) - wie ein Daumenkino.
- Hintergrundfarbe wurde ein drittes Mal mit mehreren unabhängigen
  Methoden geprüft (echter PHP-Interpreter, mehrere Playwright-Tests
  inkl. Bild-Letterbox) - kein Bug im Code gefunden. Rückfrage an Jo
  gestellt, wo genau sie noch fehlt.

### Einhundertvierunddreißigste Überarbeitung — Export-Hintergrundfarbe endlich gefunden, Stapel-Hover eingegrenzt

- **Hintergrundfarbe im Export endlich gefunden**: Jo hatte SOWOHL eine
  Farbe ALS AUCH ein Hintergrundbild gewählt (mit "Füllen"/`cover`) - in
  dieser Kombination war die Farbe im Export architekturbedingt IMMER
  unsichtbar (das Bild füllt bei `cover` lückenlos die komplette Fläche,
  die Farbe liegt nur dahinter). Die Live-Präsentation hatte dafür längst
  ein Sicherheitsnetz (Farbe zusätzlich aufs ganze Overlay gelegt) - das
  fehlte im Export komplett, dort blieb stattdessen die feste dunkelgraue
  Farbe sichtbar. Jetzt ergänzt und mit Playwright bestätigt (vorher/
  nachher-Vergleich: `#2b2d33` vs. korrekt gewählte Farbe).
- Stapel erscheint jetzt nur noch bei Hover über den Zähler selbst, nicht
  mehr bei Hover über die Zurück-/Vorwärts-Pfeile daneben.

### Einhundertfünfunddreißigste Überarbeitung — WordArt-Export-Beschneidung endgültig behoben

- Root Cause für das bekannte "WordArt wird abgeschnitten"-Problem
  gefunden: der großzügige Rand fürs äußere SVG-Canvas schützte den Text
  gar nicht, weil das `<foreignObject>` des Textes selbst weiterhin exakt
  auf die knappe Rahmengröße begrenzt war - ein `foreignObject`
  beschneidet immer an der eigenen Größe, unabhängig vom umschließenden
  SVG. Jetzt vereinheitlicht: Sizing-Box und Clip-Box sind dieselbe Box.
  Mit echtem Headless-Chromium vorher/nachher verifiziert (stark
  extrudierter/schräggestellter WordArt-Text vorher abgeschnitten, jetzt
  vollständig sichtbar; normaler Kartentext pixelidentisch).

### Einhundertsechsunddreißigste Überarbeitung — WordArt-Beschneidung auch in "Meine Dateien" behoben

- Dieselbe Art von Fehler wie eben, nur eine Ebene höher: die separate
  Live-Vorschau in "Meine Dateien" rendert WordArt selbst schon
  unbeschnitten, saß aber in einem äußeren Thumbnail-Wrap, der immer
  beschnitt. Jetzt bekommt dieser Wrap für WordArt-Thumbnails gezielt
  `overflow: visible`, alle anderen Thumbnails bleiben wie gewohnt
  beschnitten.

### Einhundertsiebenunddreißigste Überarbeitung — WordArt-Editor: automatische Rahmengröße zurückgenommen

- Die seit Phase 123 bei jedem Rendern automatisch aus der Schrift-
  Ausdehnung berechnete Rahmengröße im WordArt-Modus schätzte die
  Breite anhand des GESAMTEN Texts als eine ungebrochene Zeile - bei
  mehrzeiligem Text ergab das einen zu schmalen Rahmen, der sich bei
  jedem automatischen Rendern weiter verengte (Text brach in immer
  mehr Zeilen mit wenigen Buchstaben um, unten abgeschnitten, Tippen
  kaum mehr möglich).
- Zustand gezielt auf den Stand direkt nach dem ersten externen
  (Opus-)Tipp zurückgesetzt: der Rahmen ist im WordArt-Modus wieder
  manuell ziehbar (drei Griffe wie zuvor), keine automatische
  Neuberechnung mehr bei jedem Rendern.
- Die zugrundeliegende `wordartAutoExtent()`/`wordartHalfExtent()`-
  Berechnung bleibt unverändert bestehen - sie wird weiterhin für den
  automatischen Export-Beschneidungsrand gebraucht (Basis der WordArt-
  Export-Fixes aus Phase 128/129).

### Einhundertachtunddreißigste Überarbeitung — WordArt-Bearbeitung leichter, Bedienpanels einklappbar

- Buchstaben in der WordArt waren kaum markierbar, der Placeholder
  erschwerte das Schreiben zusätzlich: Ursache war die live auf das
  bearbeitbare Feld angewendete CSS-Transformation (Schrägstellung/
  Streckung/Drehung), die Klicken/Markieren browserübergreifend
  unzuverlässig macht. Während der Bearbeitung wird die Transformation
  jetzt vorübergehend ausgesetzt, beim Verlassen des Felds automatisch
  wiederhergestellt.
- Der WordArt-Rahmen im Editor lag zu nah am linken Rand, Undo/Redo-
  Buttons verdeckten ihn teilweise - mehr Abstand oben in der
  Editor-Bühne geschaffen.
- Neuer Sammel-Schalter in der Kopfzeile klappt alle drei Bedienpanels
  (Vorlagen/Schrift/Form) auf einmal auf ihre Titelzeile zusammen -
  vorher ging das nur auf dem Handy, jetzt unabhängig von der
  Bildschirmgröße, für mehr Platz auf der Arbeitsfläche.

### Einhundertneununddreißigste Überarbeitung — Präsentations-Navigation wie im Export, WordArt überall wie auf der Pinnwand

- Die Präsentation innerhalb von Moodle bedient sich jetzt exakt wie die
  exportierte HTML-Datei: beide nutzen dieselbe Datei
  `js/presentation-player.js` (der Export bettet sie wörtlich ein). Neu in
  Moodle dadurch u.a. die unsichtbaren Klickzonen am linken/rechten
  Bildschirmrand (zurück/weiter) und der Bedienhinweis beim Start; Escape
  und der Schließen-Knopf bleiben Moodle-spezifisch. Der letzte Schritt
  bleibt - wie im Export - stehen, statt die Präsentation automatisch zu
  schließen. Der Stationen-Stapel über dem Zähler bleibt jetzt geöffnet,
  solange die Maus im Bedienbereich ist, damit die Karten auch
  anklickbar sind.
- WordArt/Wortfelder sehen in "Meine Dateien", der Klassenübersicht und
  der Präsentation jetzt genauso aus wie im Editor und auf der Pinnwand:
  überall dieselbe Live-Darstellung, als Ganzes in die Vorschau
  eingepasst statt beschnitten (Klassenübersicht) bzw. über die Vorschau
  hinausquellend mit dunklem Schatten-"Rahmen" (Meine Dateien). Beim
  Heranzoomen in der Präsentation wird der tatsächlich sichtbare Bereich
  der WordArt (inkl. Schrägstellung/Extrusion) angeflogen, statt sie am
  Bildschirmrand abzuschneiden.
- Das beim Speichern erzeugte Bild eines WordArt-Rahmens ist jetzt exakt
  die Pinnwand-Darstellung (gleiche Zeilenumbrüche/Positionen), und der
  Export platziert Wortfelder so, dass die Karte genau auf ihrer
  Pinnwand-Position liegt. Bereits gespeicherte WordArt wird im Export
  erst nach erneutem Speichern im Editor 1:1 dargestellt; in Moodle selbst
  gilt die neue Darstellung sofort.
- Bogentext wird in der Pinnwand-Darstellung jetzt im richtigen
  Größenverhältnis zur Karte gezeigt (vorher feste Pixelbreite).

### Einhundertvierzigste Überarbeitung — Editor kompakter, Sterne und Sprechblasen, Formen hinter/um WordArt

- Fehler behoben: Speichern im Editor brach mit "BASIC_SHAPES is not
  defined" ab, sobald ein Zettel/eine WordArt eine Form enthielt.
- Formen liegen jetzt überall gleich: gleiche Größe in Editor und auf der
  Pinnwand (vorher war die Form auf der Pinnwand bei Querformat größer),
  spätere Formen vor früheren, "hinter dem Text" wirklich hinter dem Text
  (auch auf Papier-Zetteln). Formen lassen sich in Breite und Höhe
  unabhängig ziehen (mit Umschalttaste proportional).
- WordArt: neue Formen legen sich automatisch hinter und um den Text;
  "Um Text" legt eine ausgewählte Form nachträglich passend um den Text.
- Neue, einstellbare Vektorformen: Stern (Zackenzahl, Innenradius),
  Explosion, Sprechblase rund/eckig und Gedankenblase (Richtung und Länge
  der Spitze).
- Formen-Wähler wie der Vorlagen-Wähler: ein Knopf, das Raster öffnet sich
  als Pop-up. Zur ausgewählten Form: Lage zum Text, "Um Text", Parameter,
  Löschen.
- Schriften kompakter: Schrift, Fett/Kursiv/Unterstrichen/Durchgestrichen,
  Ausrichtung und Hoch-/Tiefstellung als Aufklapp-Menüs in einer Zeile;
  Größe, Laufweite, Stärke und Zeilenabstand in einer zweiten Zeile (Werte
  direkt eintippbar). Farbwähler und Überschrift "Zeichen" entfernt.
- 3D-Regler mit kleinem Bild und Kurzbeschriftung (Y-Drehung, Tiefe mit
  Farbe, Drehung, Neigung, Höhe, Leuchten) statt unbeschrifteter Zahlen.
- Zettel: Text im Editor nicht mehr von der Kartenfläche verdeckt und wie
  auf der Pinnwand senkrecht mittig; auf der Pinnwand bricht der Haupttext
  jetzt wie im Editor über die ganze Kartenbreite um.

### Einhunderteinundvierzigste Überarbeitung — Annotationen und Notizen im Export, ein-/ausblendbar

- Der Export öffnet jetzt immer einen kleinen Dialog: Board wählen (falls
  mehrere) und per Checkbox festlegen, ob die Annotationen auf den
  Objekten und die Notizen des Stylus-Werkzeugs auf der Pinnwand mit
  exportiert werden. Übernommen werden jeweils die eigenen, auf der
  Pinnwand sichtbaren Inhalte (Objekt-Annotationen nur, wenn sie dort
  eingeblendet sind).
- In der exportierten Datei - und genauso in der Präsentation im Modul -
  lassen sich beide Ebenen oben links per Augen-Schalter ein- und
  ausblenden. Die Schalter erscheinen nur, wenn es etwas auszublenden gibt.
- Notizen und Annotationen werden überall mit derselben Zeichenfunktion
  dargestellt (Pinnwand, Präsentation, Export) und beim Heranzoomen mit
  doppelter Auflösung gezeichnet. In der Präsentation im Modul erscheinen
  Objekt-Annotationen jetzt ebenfalls (vorher fehlten sie dort).

### Einhundertzweiundvierzigste Überarbeitung — Stift in der Präsentation, Vollbild beim Start

- Statt der Augen-Schalter oben links sitzt in der Präsentation (im Modul
  und in der exportierten Datei) unten links ein Stift - an derselben
  Stelle wie auf der Pinnwand. Im Ruhezustand ist er kaum sichtbar und
  ohne Weichzeichner, bei Hover bzw. wenn aktiv deutlich.
- Der Stift öffnet ein kleines Werkzeugfeld: zeichnen, Text schreiben
  (Klick auf die Stelle, Enter), radieren, sechs Farben, Strichstärke,
  alles Geschriebene löschen. Das Geschriebene zoomt mit der Pinnwand mit,
  wird aber nicht gespeichert (flüchtige Präsentationsebene). Während der
  Stift aktiv ist, sind die Klickzonen am Rand aus; Pfeiltasten und Knöpfe
  navigieren weiter.
- Im selben Feld lassen sich "Notizen" (Stift-Werkzeug der Pinnwand) und
  "Annotationen" (Zeichnungen auf einzelnen Objekten) ein- und ausblenden.
- Der Play-Knopf startet die Präsentation gleichzeitig im Vollbild;
  Schließen verlässt es wieder. Nach einer Größenänderung (Vollbild
  an/aus) wird die aktuelle Station neu eingepasst.

### Einhundertdreiundvierzigste Überarbeitung — Text passt immer auf den Zettel, Hauptform, radialer Verlauf

- Zettel-Text sprengt den Rahmen nicht mehr: ist er zu lang, wird die
  Schrift automatisch so weit verkleinert, dass er vollständig
  draufpasst - auf der Pinnwand, in "Meine Dateien", in der
  Klassenübersicht, in der Präsentation, im Editor und im gespeicherten
  Bild gleich.
- Hauptform: Die erste Form eines Zettels ist jetzt die Form der Karte
  selbst (z.B. Sprechblase, Stern, Kreis) und übernimmt deren Farbe; der
  Text nutzt ihren Innenbereich und passt sich hinein - statt einer Form,
  die hinter dem Text im rechteckigen Rahmen liegt. Bei WordArt ist die
  Hauptform an den Text gebunden: sie liegt immer passend hinter und um
  ihn herum, auch wenn der Text geändert wird; einstellbar ist nur der
  Abstand. Das mühsame Ausrichten entfällt.
- Der Formen-Knopf heißt "Form wählen" und, sobald eine Form da bzw.
  ausgewählt ist, "Form ändern" (Typ wechseln, Farben bleiben; "Keine
  Form" entfernt sie). Der kleine "+"-Knopf daneben fügt bei Bedarf eine
  weitere, frei platzierbare Form hinzu.
- Farben: Ein Klick auf eine Form (oder den Form-Ziel-Knopf) schaltet den
  Farbwähler auf diese Form um - vorher ließ sich die Form dort nicht
  wählen. Formen mit Farbverlauf waren außerdem unsichtbar (Fehler beim
  Zusammensetzen des Bildes) - behoben.
- Neuer kleiner Knopf neben dem Verlauf: radialer Verlauf (von der Mitte
  nach außen) für Text, Karte und Formen.
- Zettel werden jetzt wie WordArt als exakte Pinnwand-Darstellung
  gespeichert (gleiche Zeilenumbrüche im gespeicherten Bild).

### Einhundertvierundvierzigste Überarbeitung — Notizen auch außerhalb der Leinwand, Stiftstärke passt sich dem Zoom an

- Das Stift-Werkzeug der Pinnwand ist nicht mehr auf die 1400x1000-
  Leinwand beschränkt: im Zeichenmodus nimmt der ganze sichtbare Bereich
  Striche an, auch daneben. Die Notizen werden dafür als SVG statt auf
  einem festen Canvas gezeichnet - sie dürfen über die Leinwand
  hinausragen und bleiben beim Heranzoomen scharf.
- Die Stiftstärke richtet sich nach dem Zoom: der Regler stellt die Dicke
  auf dem Bildschirm ein, herangezoomt zeichnet der Stift dadurch feiner
  (für Details), herausgezoomt kräftiger. Der Radierer ist dreimal so
  breit wie der Stift.
- Präsentation (Modul und Export): Notizen außerhalb der Leinwand werden
  angezeigt, der Überblick vergrößert sich so weit, dass sie mit drauf
  sind. Auch das Schreiben mit dem Stift in der Präsentation ist nicht
  mehr auf die Leinwand begrenzt.

### Einhundertfünfundvierzigste Überarbeitung — Kartentext passt, Skalierrahmen am Objekt

- Kartentext ragt auf der Pinnwand nicht mehr oben/unten über die Karte:
  einzeln formatierte Textstellen (andere Schriftgröße) skalieren jetzt
  mit der Karte und mit der automatischen Einpassung.
- Der Rahmen mit Größen- und Drehgriff sitzt bei WordArt jetzt am
  tatsächlich sichtbaren Objekt statt an einer unsichtbaren inneren Box.

### Einhundertsechsundvierzigste Überarbeitung — Stift-Werkzeug: Spalte, Text, Auswählen

- Alle Knöpfe des Stift-Werkzeugs stehen in einer Spalte am linken Rand.
  Die Regler für Stärke und Schriftgröße klappen beim Überfahren von Stift
  bzw. Text nach rechts aus.
- Neu: Text schreiben (auf die Stelle klicken, tippen, Enter).
- Neu: Auswählen - Kasten aufziehen oder eine Notiz anklicken (Umschalt
  fügt hinzu); die Auswahl lässt sich verschieben, per Farbfeld umfärben
  und mit dem Papierkorb oder der Entf-Taste löschen.

### Einhundertsiebenundvierzigste Überarbeitung — Schichtung als Präsentations-Vorschau

- Bei geöffneter Schichtung sind die Rahmen sichtbar, die Fadenlinie nicht.
- Jede Ebene hat einen Augen-Knopf, der alles darüberliegende ausblendet -
  so sieht man, was in der Präsentation bei dieser Ebene sichtbar ist.

### Einhundertachtundvierzigste Überarbeitung — Freistellen und Mischmodi

- **Neues Symbol "Bild bearbeiten"** (Bild mit Stift) ersetzt die Schere in
  der Galerie und im Annotations-Panel.
- **Freistellen** als eigener Schritt im Bildeditor (nach "Farbe"):
  Radierer, Wiederherstellen-Pinsel, Rechteck und Kreis (innen behalten
  oder innen löschen, Umschalt = Quadrat/Kreis), Rückgängig und
  Zurücksetzen. Bilder mit durchsichtigen Stellen werden als PNG
  gespeichert; Perspektive und Farbe erhalten die Transparenz.
- **Mischmodi** für Bilder und Texte: Überdecken, Multiplizieren,
  Invertieren, Farbig nachbelichten - kleiner Knopf unten links am Objekt
  (beim Hover). Wirkt auf der Pinnwand, in der Präsentation und im
  HTML-Export; der feststehende Präsentationshintergrund liegt dazu in der
  gezoomten Ebene (gegenläufig transformiert).

### Einhundertneunundvierzigste Überarbeitung — Folien mit Animationsschritten

- **Dritter Texteditor "Folie"** (neben Textrahmen und WordArt, im
  Hinzufügen-Dialog): ein durchsichtiger 16:9-Rahmen mit beliebig vielen
  Textfeldern und Formen, der die Texte über dem sichtbaren Hintergrund zu
  Folien ordnet. Eine neue Folie wird an der gerade sichtbaren Stelle der
  Pinnwand angelegt. Der Editor zeigt Hintergrundbild und Nachbarobjekte
  exakt an dieser Stelle, auch rund um den Rahmen.
- **Mischmodus der Folie** direkt im Editor wählbar, mit Vorschau über dem
  abgebildeten Hintergrund.
- **Animationsschritte**: Im Block "Folie & Animation" werden Objekte als
  Schritte hinzugefügt, sortiert (früher/später) und bei Bedarf mit dem
  vorherigen Schritt zusammengefasst. Nummern-Marken zeigen die Schritte am
  Objekt. In der Präsentation (Moodle und HTML-Export) bleibt die Kamera
  auf der Folie, und die Objekte erscheinen Schritt für Schritt.
- Auf der Pinnwand ist bei Folien der Rahmen selbst das Objekt: gestrichelte
  Hilfslinie, Griffe an der Rahmenecke, Zoom-Ziel in der Präsentation.

### Einhundertfünfzigste Überarbeitung — Folie = Faden-Rahmen, Menüband

- **Folie ist jetzt ein Rahmen des Roten Fadens** (wie "Rahmen setzen" im
  Faden-Menü) mit eigenem Inhalt:
  - auf der Pinnwand verschieben, skalieren (Seitenverhältnis bleibt) und
    drehen wie jeder Rahmen;
  - Station im Faden; in der Präsentation dreht sich die Kamera mit, sodass
    die Folie gerade steht;
  - der Inhalt ist immer sichtbar, der Rahmen nur im Faden-/Schichtungsmodus.
  - Bearbeiten über den Knopf am Rahmen, im Faden-Panel oder per Doppelklick
    auf die Folie. "Folie" im Hinzufügen-Dialog legt einen solchen Rahmen an
    der sichtbaren Stelle an.
- **Folien-Editor**:
  - zeigt die Pinnwand rund um den Rahmen, bei gedrehtem Rahmen entgegengedreht;
  - Kanten verschieben auch den Rahmen auf der Pinnwand;
  - keine WordArt-Einstellungen mehr, dafür Formeln.
- **Rahmen im Editor**: Alle vier Kanten lassen sich einzeln verschieben,
  auch die linke und obere, ohne dass der Inhalt mitwandert. Der Rahmen
  steht zentriert in der Arbeitsfläche.
- **Textfelder positionierbar**:
  - Verschiebegriff oben links, ohne Springen zur Mausposition;
  - auch das erste Textfeld (WordArt, Folie) lässt sich verschieben;
  - in Folien zusätzlich ein Breitengriff, damit Text umbricht.
- **Menüband für alle Editoren**: Die Werkzeugblöcke stehen als schmale
  Reiter unter der Arbeitsfläche und öffnen sich als Popup. Der
  Einklapp-Schalter sitzt direkt über dem Band.

### Einhunderteinundfünfzigste Überarbeitung — Freier Bildeditor, verschiebbare Popups, PDF-Hintergrund

- **Bildeditor ohne feste Reihenfolge**:
  - Entzerren, Drehen, Farbe, Freistellen und Angaben sind Reiter in einer
    Leiste unten (wie im Texteditor), jeder per Klick erreichbar;
  - in der Leiste auch "Abbrechen", "Zurück" und "Foto speichern";
  - Zwischenergebnisse werden bei Bedarf aus dem Original neu berechnet;
  - das Freistellen ist eine Maske, die spätere Änderungen an Zuschnitt,
    Drehung und Farbe übersteht;
  - Entzerren startet mit den Ecken am Bildrand (kein nach innen versetzter
    Zuschnitt mehr), "Ganzes Bild" setzt zurück.
  - Die Werkzeuge liegen in verschiebbaren Popups, auf dem Handy fest über
    der Leiste.
- **Texteditoren**:
  - Popups lassen sich an der Kopfzeile frei über die Arbeitsfläche ziehen
    und mehrere gleichzeitig öffnen;
  - "Farbe" und "Formen" sind getrennte Popups;
  - alle Editoren zeigen den Pinnwand-Hintergrund mit den darunterliegenden
    Ebenen rund um das Objekt (wie in der Präsentation), bei gedrehten
    Objekten entgegengedreht.
- Der gestrichelte Rahmen hinter WordArt auf der Pinnwand ist entfernt.
  Die Griffe erscheinen weiterhin beim Hover.
- **PDF als Hintergrund**: Im Hintergrund-Panel lässt sich ein PDF
  hochladen.
  - Hochkant-Seiten werden standardmäßig als Doppelseiten nebeneinander
    gezeigt.
  - Bei größeren PDFs wählt man die sichtbaren (Doppel-)Seiten; sie werden
    im besten Raster auf der Fläche angeordnet.
  - Das PDF bleibt gespeichert, die Auswahl lässt sich über "PDF-Seiten
    wählen" ändern.
  - pdf.js liegt lokal im Plugin (`js/vendor/pdfjs`, Apache 2.0).

### Einhundertzweiundfünfzigste Überarbeitung — Zauberstab, nicht-destruktive Bilder, Hintergrund-Panel

- **Freistellen** mit zwei neuen Werkzeugen nach dem Prinzip von
  "Sofort-Alpha" (Vorschau unter macOS):
  - **Zauberstab** wählt die zusammenhängende Fläche ähnlicher Farbe;
  - **Farbbereich** wählt alle ähnlichen Farben im ganzen Bild;
  - Klicken und Ziehen vergrößert (rechts/unten) oder verkleinert (links/
    oben) die Toleranz, die Auswahl ist live markiert;
  - beim Loslassen "Entfernen" oder "Wieder zeigen" (Alt kehrt um), mit
    leicht weicher Kante.
- **Nicht-destruktive Bildbearbeitung**: Original, Freistellmaske und
  Einstellungen (Ecken, Drehung, Farbe) werden mitgespeichert. Erneutes
  Bearbeiten beginnt mit dem Original und den bisherigen Einstellungen.
  Ältere Bilder werden beim ersten Bearbeiten zum Original.
- **Überlagerungsmodus** gut auffindbar:
  - eigenes Symbol (zwei Kreise) am Objekt auf der Pinnwand;
  - als Knopf in der Galerie-Leiste;
  - im Bildeditor unter "Farbe".
- **Hintergrund**:
  - Die Farbwahl behält ein gewähltes Hintergrundbild (vorher wurde es
    gelöscht); "Ohne Bild" entfernt es bewusst.
  - Das Panel ist kompakt und zweispaltig, ohne Scrollen.
- **Roter Faden**: jeder Rahmen mit deutlichem "Bearbeiten"-Knopf, Folien
  mit Vorschaubild.
- **Notizen (Stift-Werkzeug)**:
  - Rückgängig/Wiederholen gilt auch für Notizen;
  - getippter Text erscheint beim Tippen direkt als Notiz.

### Einhundertdreiundfünfzigste Überarbeitung — Stift in der Präsentation, Rahmen-Bedienung, Folien-Hintergrund

- **Stift in der Präsentation und im Export** sieht aus wie auf der
  Pinnwand: Werkzeuge in einer Spalte am linken Rand, Stärke bzw.
  Schriftgröße klappen beim Hover aus, Farben untereinander, eigene Farbe,
  Ebenen-Augen, Löschen. Getippter Text erscheint live.
- **Notizen auswählen**: "Alle auswählen" im Ausklapp-Feld des
  Auswahlwerkzeugs (auch Strg/Cmd+A). Erfasst alle Notizen, auch außerhalb
  des sichtbaren Ausschnitts.
- **Rahmen bearbeiten**:
  - Bearbeiten-Knopf nur als Symbol mit Tooltip, an jedem Rahmen im Roten
    Faden und in der Schichtung (dort mit Folien-Vorschau);
  - ein Klick auf die Zahl bzw. Beschriftung im Rahmen auf der Pinnwand
    öffnet den Folien-Editor.
- **WordArt springt nicht mehr**, wenn man zum Markieren oder Einfärben
  eines Wortes hineinklickt (die Zentrierung blieb beim Bearbeiten nicht
  erhalten).
- **Folien-Hintergrund**: Farbe, Deckkraft und Weichzeichnen (Milchglas)
  dessen, was hinter der Folie liegt - auf der Pinnwand, in der
  Präsentation und im Export.
- **Verknüpfte Objekte**: Objekte, die über einer Folie liegen, lassen
  sich mit ihr verknüpfen. Sie bleiben bei dieser Folie in der Präsentation
  sichtbar, statt ausgeblendet zu werden, und erscheinen im Editor über der
  Folie.

### Einhundertvierundfünfzigste Überarbeitung — Folien-Editor auf fester Pinnwand

- **"+ Rahmen" auf die Pinnwand ziehen**: Der Rahmen entsteht genau an der
  Stelle, wo man loslässt (oberste Ebene). Ein Klick funktioniert wie
  bisher.
- **Folien-Editor mit fester Pinnwand**:
  - der Rahmen liegt an seiner echten Stelle auf der Pinnwand;
  - die linke und obere Kante ändern nur die Rahmengröße wie die rechte,
    die Pinnwand wandert nicht mehr mit - auch bei gedrehten Rahmen;
  - Ziehen auf freier Fläche außerhalb des Rahmens verschiebt die Ansicht.
- **Leere Textfelder** sind in Folien nicht mehr als gestrichelte Kästen
  sichtbar, nur beim Überfahren oder Bearbeiten. Neue Folien starten mit
  einem einzigen Titel.
- **Plus an freien Stellen** im Rahmen öffnet ein Menü (Überschrift,
  Textfeld, Aufzählung, Form). Das Objekt entsteht genau dort und ist
  sofort zum Tippen bereit.
- **Verknüpfte Objekte**: Die Liste zeigt nur noch Objekte, die in den
  Ebenen über der Folie liegen UND den Rahmen überlappen.
- **Popup "Folie & Animation"** auf großen Bildschirmen zweispaltig, rechts
  die Animationsschritte.

### Einhundertfünfundfünfzigste Überarbeitung — Verlaufsmarker, Folien-Abgang, Formen-Werkzeug

- **Farbverlauf**:
  - ein neuer mittlerer Marker bekommt die Mischfarbe seiner Nachbarn (vorher
    die Farbe des linken Nachbarn, dadurch unsichtbar);
  - ist ein Marker aktiv, übernimmt er Palettenfarben sofort - auch Marker
    und Band in der Bedienleiste zeigen die neue Farbe.
- **Folien**:
  - Hintergrundfarbe und Weichzeichnen verschwinden standardmäßig beim
    Wechsel zur nächsten Folie (abschaltbar mit "bleibt beim
    Weiterblättern");
  - je Objekt gibt es neben dem Auftritt (Animationsschritt) einen
    **Abgang**: das Objekt verschwindet beim Wechsel zur nächsten Folie;
  - gilt in der Präsentation und im Export.
- **Formen für Notizen** (Pinnwand und Präsentation/Export): ein
  Formen-Werkzeug, das beim Überfahren nach rechts aufklappt.
  - Rechteck, Kreis/Ellipse und Linie entstehen durch Ziehen (Umschalt:
    Quadrat, Kreis, 45°-Schritte).
  - Linienzug und Kurve (glatt durch alle Punkte) entstehen durch Klicks;
    Doppelklick oder Enter beendet, Esc bricht ab.
  - Formen sind normale Notizen: auswählbar, verschiebbar, umfärbbar,
    löschbar, mit Rückgängig.

### Einhundertsechsundfünfzigste Überarbeitung — Notizen gezielt auswählen, Präsentationsstart, Sprach-Rückfall

- **Notizen auswählen und verschieben**:
  - ein Klick wählt genau den Strich unter dem Zeiger (nicht mehr nur
    irgendeinen, dessen Rechteck getroffen ist);
  - Strg/Cmd- oder Umschalt-Klick fügt hinzu bzw. entfernt, ebenso beim
    Kasten;
  - Klicken und Ziehen verschiebt sofort - einzeln oder alle Ausgewählten.
- **Präsentationsstart** (Überblick oder erste Folie) ist jetzt auch im
  Hintergrund-Modal wählbar, je Person. Ohne eigene Wahl gilt weiterhin die
  Aktivitätseinstellung. Gilt auch für den Export.
- **Folien-Hintergrund**: zusätzlich "vorher unsichtbar" (Standard an) neben
  "bleibt beim Weiterblättern".
- **Abgang** als Symbol mit Tooltip.
- **Sprachtexte**: Ist Moodles Sprach-Cache nach einem Update noch nicht
  erneuert, liest die Pinnwand neue Texte direkt aus der Sprachdatei (keine
  "[[schlüssel]]"-Anzeigen mehr).

## Bekannte Grenzen dieser Version

- Keine Bewertungsfunktion (bewusst weggelassen, da nicht gefordert).
- Die Leinwand hat pro Board eine feste Größe (1400×1000px, Querformat); ein
  Export als Bild/PDF ist nicht enthalten und wäre ein guter nächster
  Ausbauschritt. Die Größe passt sich nicht dynamisch an das jeweils
  gewählte Hintergrundbild an (siehe Scoping-Hinweis zu Phase 21 im
  IMPLEMENTATION_PLAN).
- Kamera-Zugriff per `getUserMedia` benötigt HTTPS; auf `http://`-Testinstanzen
  greift automatisch der Datei-Upload-Fallback.
- Der Stylus liegt in einer hohen Z-Ebene über den Fotos (Striche bleiben
  dadurch auch über Objekten sichtbar) - beim aktiven Zeichnen sind Fotos
  darunter währenddessen nicht per Klick bedienbar.
- Post-Stream ist ein 15-Sekunden-Poll, kein Echtzeit-Push.
- Textobjekte im Wortfeld sind verschiebbar, aber nicht einzeln drehbar.
  "Laufweite" wirkt auf den ganzen Textblock, nicht auf einzeln
  ausgewählte Wörter. Position/Größe weiterer (nicht-primärer)
  Textobjekte im exportierten SVG werden aus dem Textinhalt geschätzt,
  nicht live aus dem Editor-DOM gemessen.
- Die eingebundene Google-Font wird beim Speichern direkt ins SVG
  eingebettet (Netzwerkzugriff auf fonts.googleapis.com/fonts.gstatic.com
  nötig) - schlägt dieser fehl, greift automatisch eine Systemschrift.
- Eine Faden-Präsentation über mehrere Boards hinweg übernimmt deren
  Koordinaten unverändert, was bei stark abweichenden Board-Layouts zu
  großen Sprüngen führen kann.
- Ausführliche manuelle Testmatrix vor Produktiveinsatz: siehe
  `TESTMATRIX.md` (insbesondere Berechtigungen, Backup/Restore,
  Privacy-API-Vollständigkeit wurden noch nicht gegen eine echte
  Moodle-Instanz durchgespielt).

## Kopfzeile der umgebenden Seite (0.182.0)

Läuft die Pinnwand in Collegare, zeigt die Seite drumherum eine für alle Werkzeuge gleiche Kopfzeile. Bringt der
Transport `transport.header` mit (`report(stand)`, `listen(befehl)`), blendet die Pinnwand ihre eigene Kopfzeile aus
(Zurück zum Kurs, Vollbild, Pinnwand-Titel, Ansichten, Hinzufügen). Sie meldet nach jedem Zeichnen ihren Stand:
Ansicht, eigene Boards mit Namen, aktuelles Board und ob neue Boards und Klonen erlaubt sind. Die Seite schickt die
Befehle `view`, `board`, `new`, `clone`, `rename`, `add` und `study` zurück. In Moodle ändert sich nichts.
