# Spezifikation Demonstrator klasseSachsen

## 1. Zweck

Belegt im Angebot (Grobkonzept, Nachweis nach Bieterinformation 2 Antwort 35 c und Bieterinformation 3 Antwort 168): Spielelemente, Bildungs- und Kulturkontext, Open Source, Barrierefreiheit, mobile Web-Anwendung, datensparsame Technik. Jede Aussage im Grobkonzept über den Demonstrator muss im Demonstrator stimmen.

## 2. Bildschirme und Ablauf (ca. 10 Minuten)

| Nr. | Route                           | Bildschirm              | Inhalt                                                                                                                                                                                                                                                                                |
| --- | ------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `#/`                            | Start                   | Titel, Satz "Demonstrator der abi group GmbH, Beispielinhalte, kein Produkt der Auftraggeberin", Feld Teamname (optional, Vorschlag per Knopf), Einstellungen (einfache Sprache, hoher Kontrast, Vorlesen), Hinweis "Wir speichern nichts außer auf diesem Gerät", Knopf "Los geht's" |
| 2   | `#/karte`                       | Sachsen-Karte           | eigene vereinfachte SVG-Umrisskarte, ein aktiver Ort (Meißen), zwei ausgegraute Orte "bald" (nur Dekoration, nicht fokussierbar oder mit Hinweis), Liste der Orte als Text unter der Karte (Tastatur und Vorleseprogramm)                                                             |
| 3   | `#/ort/albrechtsburg`           | Ort                     | Kurzinfo zum Ort, zwei Wege: "Wir sind vor Ort" (QR-Code scannen oder Knopf "Station bestätigen") und "Wir spielen im Klassenzimmer"                                                                                                                                                  |
| 4   | `#/ort/albrechtsburg/station/1` | Minigame 1: Puzzle      | Ereignisse in die richtige Reihenfolge bringen                                                                                                                                                                                                                                        |
| 5   | `.../station/2`                 | Minigame 2: Schätzfrage | Jahr schätzen mit Regler und Zahlenfeld                                                                                                                                                                                                                                               |
| 6   | `.../station/3`                 | Minigame 3: Dilemma     | gemeinsam entscheiden, Folge erleben, Gegenposition lesen                                                                                                                                                                                                                             |
| 7   | nach jeder Station              | Belohnung               | Item erscheint, kurze Erklärung, Knopf "Ins Album"                                                                                                                                                                                                                                    |
| 8   | `#/album`                       | Sammelalbum             | alle Items, gesammelt und noch offen                                                                                                                                                                                                                                                  |
| 9   | `#/collage`                     | Collage                 | Items auf einer Fläche anordnen (ziehen oder per Knöpfen/Pfeiltasten), speichern, als PNG exportieren                                                                                                                                                                                 |
| 10  | `#/fertig`                      | Abschluss               | Zusammenfassung in Worten (keine Punktetabelle), Knopf "Daten auf diesem Gerät löschen", Hinweis Demonstrator, Link zum Quellcode                                                                                                                                                     |
| -   | `#/info`                        | Über                    | Zweck, Stand, Lizenz, Quellen der Inhalte, Barrierefreiheitserklärung (kurz, ehrlich)                                                                                                                                                                                                 |

Ein Fortschrittsbalken in Worten ("Station 2 von 3") steht oben. Zurück-Navigation ist immer möglich. Kein Bildschirm hat ein Zeitlimit.

## 3. Minigames

### 3.1 Puzzle (Reihenfolge)

- 4 Karten mit Ereignissen, gemischt (feste Mischung aus den Inhalten, kein Zufall, damit Tests stabil sind)
- Bedienung A: Ziehen (Pointer Events, Touch und Maus)
- Bedienung B: je Karte Knöpfe "nach oben" und "nach unten"; Pfeiltasten bei fokussierter Karte
- Knopf "Prüfen": richtige Positionen werden in Worten und mit Symbol (nicht nur Farbe) markiert
- nach zwei Fehlversuchen: Knopf "Hilfe" legt die erste falsche Karte richtig
- `aria-live` sagt Verschiebungen an ("Baubeginn ist jetzt an Position 2 von 4")

### 3.2 Schätzfrage

- Frage mit Bereich (min, max, Schritt), Regler (`input type=range`) und Zahlenfeld, beide synchron
- "Abgeben": Abstand zur Lösung, Rückmeldung in drei Stufen ("ganz nah", "nah dran", "noch weit weg"), dann Auflösung mit Erklärung
- immer gelöst nach Abgabe (Lernziel ist die Erklärung)

### 3.3 Dilemma

- Ausgangslage (2 bis 3 Sätze), zwei Optionen als große Knöpfe
- nach Wahl: Folge der Entscheidung, danach "Was sagt die andere Seite?" mit Gegenposition
- Abschlussfrage zum Nachdenken, kein Richtig oder Falsch

## 4. Items und Collage

- Drei Items, je eines pro Station, als eigene SVG-Symbole (einfache Formen, freundlich, kein Markenstil)
- Album zeigt gesammelte Items farbig, offene als Umriss mit Text "noch nicht gefunden"
- Collage: quadratische Fläche (1:1, wie LV 4.4 für den Bildbeitrag verlangt), Items platzieren, drehen in 15-Grad-Schritten, größer/kleiner; alles per Knöpfen und Tastatur möglich
- Export nach LV 4.4: PNG verlustfrei 2.048 x 2.048 Pixel, zusätzlich Vorschau als WebP (z. B. 512 x 512), dazu Metadaten als JSON (eindeutige Kennung, Erstellungszeitpunkt, "art": "item-collage", verwendete Items). Kein Name und kein Teamname im Bild oder in den Metadaten. Rendern über ein lokales Canvas (nur zum Export, nicht zur Bedienung). Dateiname `bildbeitrag-<kennung>.png`
- KI-Bilder gibt es im Demonstrator nicht (im Angebot ist das Option 1); auf der Collage-Seite steht ein Satz dazu

## 5. Barrierefreiheit

- Einstellungen auf jeder Seite über ein Menü erreichbar: einfache Sprache, hoher Kontrast, Vorlesen an/aus
- Vorlesen: Knopf "Vorlesen" an jedem Textblock; Start, Pause, Stopp; liest die aktuelle Sprachfassung
- Fokus springt beim Seitenwechsel auf die Hauptüberschrift
- Sprungmarke "Zum Inhalt"
- `lang="de"` am Dokument
- Bedienflächen mindestens 44 x 44 px
- Prüfung: axe ohne Verstöße auf allen Routen, manuelle Prüfung Tastatur und Vorleseprogramm (siehe Abnahme)

## 6. Datenschutz und Sicherheit

- Keine Cookies, kein Tracking, keine externen Anfragen (prüfbar im Netzwerk-Tab)
- Content-Security-Policy: `default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
- Speicher nur lokal; "Daten löschen" leert IndexedDB, localStorage und den Collage-Entwurf
- Kamera nur nach Klick auf "QR-Code scannen", Verarbeitung lokal über `BarcodeDetector`, wenn der Browser ihn hat; sonst nur der Knopf "Station bestätigen"

## 7. Architektur

| Baustein | Umsetzung                                                                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App      | statische PWA, Vite + React + TypeScript                                                                                                                                     |
| Routing  | Hash-Router (eigene kleine Lösung oder `react-router` HashRouter)                                                                                                            |
| Offline  | `vite-plugin-pwa`, Strategie precache für App und `apps/web/content/`, Manifest mit Icons 192/512                                                                            |
| Inhalte  | `apps/web/content/quests/*.json`, beim Build eingebunden, zur Laufzeit gegen `apps/web/content/schema/quest.schema.json` geprüft (Tests)                                     |
| Zustand  | React Context für Einstellungen und Fortschritt, Persistenz in `apps/web/src/storage`                                                                                        |
| Tests    | Vitest, Playwright (Chromium und WebKit, Handy-Viewport 390 x 844), axe                                                                                                      |
| Pipeline | GitHub Actions über `abinnovision/actions` (app-stack, publish-oci): `yarn check`, `yarn test-unit`, `yarn build`, in `apps/web` `yarn e2e` und `yarn sbom`, Container-Image |
| Hosting  | nginx im Container (`apps/web/Dockerfile`, Port 8080), erreichbar unter `klassesachsen.abitools.io`                                                                          |

## 8. Inhalte

Siehe `apps/web/content/quests/albrechtsburg.json`. Quellen der Fakten stehen im Feld `quellen`. Felder mit `"pruefen": true` vor Veröffentlichung von Anton bestätigen lassen.

## 9. Abnahme (Montag 30.11.)

- [ ] Durchlauf Smartphone (iOS Safari und Android Chrome), Tablet, Desktop
- [ ] Durchlauf nur Tastatur
- [ ] Stichprobe VoiceOver oder TalkBack
- [ ] Flugmodus nach erstem Laden: alles spielbar
- [ ] installierbar
- [ ] axe ohne Verstöße auf allen Routen
- [ ] Netzwerk-Tab: keine Aufrufe an Dritte
- [ ] Startseite, Info und README nennen Zweck, Stand, Lizenz
- [ ] Repository öffentlich, LICENSE und CONTENT-LICENSE vorhanden, Pipeline grün, SBOM erzeugt
- [ ] drei Bildschirmfotos in Handybreite: Karte, ein Minigame, Collage
