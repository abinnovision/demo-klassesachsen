# Gestaltung: die Spielwelt des Demonstrators

Ziel: Der Demonstrator soll auf den ersten Blick wie ein Spiel für Kinder der Klassen 4 bis 8 wirken, warm, freundlich und hochwertig, nicht wie ein Formular. Barrierefreiheit bleibt Pflicht; Gestaltung darf sie nie verschlechtern.

## Welt und Ton

- **Spielwelt:** Burg über der Elbe, Sandstein, rote Dächer, grüne Weinberge, blauer Fluss, Himmel. Keine Fotos, keine fremden Bilder, keine Logos oder Farben der Auftraggeberin.
- **Erzählerfigur:** Doro, die Dohle (`apps/web/src/app/Erzaehler.tsx`, `<Erzaehler text stimmung>`). Stimmungen: `winkt`, `denkt`, `freut-sich`, `staunt`. Doro duzt bzw. spricht das Team mit "ihr" an, kurz, freundlich, mit leichtem Witz (Wortspiele mit Dohle/Burg/Zeit erlaubt). Doro erzählt **keine** historischen Fakten, die nicht in `apps/web/content/` stehen. Jeder Satz in beiden Fassungen (`standard`, `einfach`) in der `strings.ts` des eigenen Ordners. Höchstens eine Doro-Sprechblase pro Bildschirmabschnitt.
- **Sprache:** kurze Sätze, aktiv, Du/Ihr-Form, keine langen Gedankenstriche.

## Farben (CSS-Variablen in `apps/web/src/app/theme.css`, immer die Variablen nutzen)

| Variable                                                   | Wert    | Verwendung                                                             |
| ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `--farbe-hintergrund`                                      | #fff8ec | Seitenhintergrund (warmes Papier)                                      |
| `--farbe-flaeche`                                          | #ffffff | Karten, Kästen                                                         |
| `--farbe-text` / `--farbe-linie`                           | #2a211b | Text, Umrisslinien der Illustrationen                                  |
| `--farbe-text-leise`                                       | #5e5048 | Nebentext                                                              |
| `--farbe-primaer` (+ `-dunkel`, `-hell`)                   | #1b5e8c | Elbe-Blau: Links, Knöpfe, Fluss                                        |
| `--farbe-akzent` (+ `-hell`)                               | #b4401c | Dach-Terrakotta: wichtigster Schritt (`.knopf-akzent`), Hervorhebungen |
| `--farbe-sand` (+ `-hell`)                                 | #f2dfb8 | Sandstein, Flächen in Illustrationen                                   |
| `--farbe-wald` (+ `-hell`)                                 | #3c7a47 | Weinberge, Wiesen                                                      |
| `--farbe-erfolg`, `--farbe-fehler`, `--farbe-hinweis-hell` |         | Rückmeldungen (immer mit Text und Symbol)                              |

Text nur in `--farbe-text`, `--farbe-text-leise`, `--farbe-primaer(-dunkel)`, `--farbe-akzent`, `--farbe-erfolg`, `--farbe-fehler` auf hellen Flächen. Im Modus `data-kontrast="hoch"` werden alle Variablen schwarz/weiß; Illustrationen müssen dann lesbar bleiben oder ausgeblendet werden, wenn sie rein dekorativ sind (dann aber ohne Informationsverlust).

## Schrift

- Fließtext: Nunito (`--schrift`), Überschriften: Fredoka (`--schrift-titel`). Beide mit der App ausgeliefert (`apps/web/src/app/schriften.css`), SIL OFL 1.1.
- Größen nur in rem; Überschriften schon global in Fredoka.

## Illustrationen (eigene SVGs)

- Stil wie die Item-Symbole (`apps/web/src/items/symbole.ts`) und Doro: **flach, kräftige dunkle Umrisslinie** (`var(--farbe-linie)`, 3 px bei 120er viewBox), runde Linienenden (`stroke-linejoin/linecap="round"`), wenige Flächenfarben aus der Palette, keine Verläufe, keine Fotos, kein 3D-Schatten (höchstens ein flacher Schlagschatten in `rgb(42 33 27 / 0.12)`).
- Als React-Komponenten mit `viewBox`, Größe über CSS (`width: 100%`), `aria-hidden="true"` wenn dekorativ; trägt die Grafik Information, dann `role="img"` mit `<title>`/`aria-label` und die Information zusätzlich als Text.
- Leicht und offline: keine Bilddateien von außen, keine Abhängigkeiten für Grafiken.

## Bewegung

- Kleine, freundliche Animationen (Item erscheint, Doro winkt, Stempel auf der Urkunde): 150 bis 600 ms, `ease-out`.
- Alles in `@media (prefers-reduced-motion: reduce)` abschalten (global schon gesetzt; eigene Keyframes trotzdem prüfen). Keine Animation darf Information tragen oder den Fokus verschieben.

## Bausteine

- Knöpfe: `.knopf`, `.knopf-primaer`, `.knopf-akzent` (wichtigster Schritt einer Seite, höchstens einer), `.knopf-gross`. Runde Form, "Drück"-Kante.
- Kästen: `.kasten` (weiß, Rahmen), Ecken `--radius`, große Flächen `--radius-gross`, Schatten `--schatten`.
- Bedienflächen mindestens 44 x 44 px, sichtbarer Fokus, nichts nur über Farbe.

## Prüfen vor dem PR

- Bildschirmfotos bei 390 x 844 ansehen (normal, hoher Kontrast, einfache Sprache), außerdem bei 200 % Schrift: kein waagerechtes Scrollen.
- `yarn check`, `yarn test-unit` und `yarn e2e` (in `apps/web`) grün, axe ohne Verstöße.

## Zwei Altersdarstellungen (LV 4.2: altersgerecht für Klasse 4 bis 8)

Eine App, zwei Darstellungen, Einstellung `altersstufe` (`useAltersstufe()` aus `apps/web/src/app/alter.ts`, am `<html>` als `data-alter`):

|            | `entdecken` (Klasse 4 und 5)                     | `forschen` (Klasse 6 bis 8)                                                                                                    |
| ---------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Rahmen     | Quest, Abenteuer, Schatzkisten, Urkunde          | Forschungsauftrag, Akte, Fundstücke, Forschungsbericht                                                                         |
| Doro       | Begleiterin, verspielt, große Figur, Sprechblase | zurückhaltend: kleine Figur, kurze, trockene, augenzwinkernde Kommentare, nie niedlich oder kindlich ("Krah, hallo!" entfällt) |
| Ton        | herzlich, "ihr"                                  | sachlich-respektvoll, "ihr", wie ein gutes Jugendmagazin; Humor durch Understatement                                           |
| Gestaltung | runde Formen, viel Illustration, Fredoka         | ruhiger, mehr Weißraum, Illustrationen sparsamer und kleiner, Überschriften in Nunito (Grundwerte schon in theme.css)          |
| Inhalte    | gleich                                           | gleich (gleiche Fakten aus `apps/web/content/`), Aufgabenstellung eher auf Beurteilen und Begründen                            |

Texte: Zu jedem Schlüssel kann es `<schluessel>Forschen` geben (wieder `standard` und `einfach`). `useT()` aus `apps/web/src/app/strings.ts` wählt ihn automatisch; für eigene `strings.ts` den Helfer `fuerAlter(tabelle, schluessel, alter)` nutzen. Gestaltung über `:root[data-alter='forschen'] ...` in der eigenen CSS-Datei. Beide Darstellungen müssen barrierefrei sein (axe, Tastatur, 200 %, hoher Kontrast).

## Klarheit und Ruhe (verbindlich, nach der Design-Kritik vom 01.12.2026)

Ziel: Auf dem Handy zeigt der **erste Bildschirm die Aufgabe oder den nächsten Schritt**, nicht Einleitungen. Kinder lesen nicht, sie scrollen; Leseschwache brauchen wenig Text.

1. **Erster Bildschirm (390 x 844):** Überschrift, höchstens ein Satz Einleitung, dann die Aufgabe bzw. der Hauptknopf. Alles andere darunter oder eingeklappt.
2. **Doro höchstens einmal je Seitenzustand.** In "entdecken" _ist_ Doro die Anleitung (ersetzt den Anleitungstext, nicht zusätzlich). In "forschen" in Stationen und Minigames keine Randnotiz; sonst höchstens eine je Seite, sachlich statt ironisch.
3. **Jede Information einmal.** Kein doppelter Fortschritt, keine doppelte Kennzeichnung, keine Wiederholung von Doro und Anleitung.
4. **Neue Zustände ersetzen alte.** Rückmeldung ersetzt die Aufgabe, Belohnung erscheint oben; Vorheriges höchstens eingeklappt ("Eure Lösung ansehen"). Fokus springt auf die neue Überschrift.
5. **Ein Hauptknopf je Zustand** (`.knopf-primaer` oder `.knopf-akzent`), Nebenaktionen als einfache Knöpfe oder Links.
6. **Bedienhinweise einklappbar** ("So geht's", `<details>` oder Knopf mit aria-expanded); Knöpfe als Alternative zum Ziehen bleiben immer sichtbar.
7. **Kurze Texte:** Anleitung ein Satz, Aufgabensätze bis ca. 12 Wörter, keine Fachwörter (kein "PNG", "JSON", "Item").
8. **Fortschritt nur auf Ort und Station.**
9. **Keine Silbentrennung** (global `hyphens: manual`).

## Begriffe (überall gleich verwenden)

| Sache                                  | entdecken | forschen    | nie verwenden                   |
| -------------------------------------- | --------- | ----------- | ------------------------------- |
| Ding, das man an einer Station bekommt | Fundstück | Fundstück   | Item, Gegenstand, Schatz        |
| Sammlung der Fundstücke                | Album     | Fundstücke  | Sammelalbum, Archiv, Sammelbuch |
| Gestaltung aus Fundstücken             | Collage   | Collage     | Bildbeitrag-Werkstatt           |
| Ergebnis der Collage                   | Bild      | Bildbeitrag | Grafik, Export                  |
| Station abgeschlossen                  | geschafft | erledigt    | abgeschlossen, fertig           |
| Fundstück bekommen                     | gefunden  | gesichert   | gesammelt, erhalten             |
| das Ganze                              | Quest     | Auftrag     | Abenteuer, Mission              |
