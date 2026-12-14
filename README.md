# klasseSachsen Demonstrator

**Demonstrator der abi group GmbH, Beispielinhalte, kein Produkt der Auftraggeberin.**

Eine spielbare Quest an der Albrechtsburg Meißen als Progressive Web App für Schulklassen (Klassen 4 bis 8). Der Demonstrator gehört zu einem Angebot der abi group GmbH für die Ausschreibung klasseSachsen. Er zeigt Spielelemente mit Bildungsbezug, Open Source, Barrierefreiheit und eine mobile Web-Anwendung, bei der keine Daten das Gerät verlassen. Er nutzt keine Logos, Markenfarben, Bilder oder Inhalte der Auftraggeberin.

Stand: Version 1.1.0, 14.12.2026.

| Karte                                          | Minigame                                                      | Collage                                                     |
| ---------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| ![Karte von Sachsen](screenshots/01-karte.png) | ![Puzzle nach dem Prüfen](screenshots/02-minigame-puzzle.png) | ![Collage mit drei Fundstücken](screenshots/03-collage.png) |

| Klasse 6 bis 8 ("forschen")                                                 | Lehrkräfte-Ansicht                                                |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![Dilemma in der Darstellung forschen](screenshots/04-forschen-dilemma.png) | ![Lehrkräfte-Ansicht mit Reitern](screenshots/05-lehrkraefte.png) |

| Forschungsbericht mit Ergebnissen                                          | Auswertung für Lehrkräfte                                             |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| ![Forschungsbericht mit Ergebnissen](screenshots/06-forschungsbericht.png) | ![Auswertung einer Gruppe](screenshots/07-lehrkraefte-auswertung.png) |

## Funktionen

- **Ablauf:** Start mit freiwilligem Teamnamen, Karte von Sachsen, Ort mit zwei Wegen ("vor Ort" mit QR-Code oder Knopf, "im Klassenzimmer"), drei Stationen, Abschluss mit Zusammenfassung in Worten: Urkunde bzw. Forschungsbericht mit den Ergebnissen der Gruppe (Schätzung und Lösung, Prüfversuche der Chronologie, Entscheidung und Begründung im Dilemma), ohne Namen und ohne Noten, nur auf dem Gerät.
- **Drei Minigames:** Schätzfrage (Baujahr mit Regler und Zahlenfeld), Puzzle (Ereignisse ordnen), Dilemma (gemeinsam entscheiden, Gegenposition lesen, ohne Richtig oder Falsch). Kein Minigame kann verloren werden, keines hat ein Zeitlimit.
- **Feste Belohnungen:** Jede Station vergibt genau ein Fundstück aus den Inhalten, vorher sichtbar. Keine Zufallsbelohnungen, keine Ranglisten.
- **Album und Collage:** gesammelte Fundstücke im Album, Collage auf einer quadratischen Fläche, Export als PNG 2048 x 2048 mit Vorschau 512 x 512 und Metadaten (JSON) ohne Namen.
- **Zwei Altersdarstellungen:** "entdecken" für Klasse 4 und 5 (verspielt, Erzählerfigur Doro, die Dohle, Urkunde) und "forschen" für Klasse 6 bis 8 (sachlich, Forschungsauftrag, Forschungsbericht, Begründung im Dilemma). Gleiche Inhalte, Wahl auf der Startseite oder über die Klassenstufe in der Lehrkräfte-Ansicht.
- **Spielwelt:** eigene Illustrationen (Burg über der Elbe, Sachsen-Karte, Szenen), Questpfad mit vorher sichtbaren Fundstücken, Teamrollen (Navigation, Protokoll, Recherche), Abstimmung im Team beim Dilemma.
- **Lehrkräfte-Ansicht** (`#/lehrkraft`) nach Anlage 2 der Vergabeunterlagen, in vier Reitern mit den Funktionsnummern F1 bis F8: Gruppen mit neutralen Bezeichnungen, Questfreigabe für die Kernzielgruppe (außerhalb wird nichts erfasst), laufende Übersicht, Gruppenansicht aus den Ereignissen E1 bis E10 (nur Gruppenebene, beschreibend, ohne Noten, Punkte oder Ranking), Kompetenzraster nach der Taxonomie der sächsischen Lehrpläne mit Urteilskraft (als Beispiel), Gruppenbericht als PDF, Formulierungsentwürfe, Löschen, Freigabe der Bildbeiträge. Im Demonstrator mit Beispielgruppen und den Daten dieses Geräts.
- **Einstellungen auf jeder Seite:** einfache Sprache, hoher Kontrast, Vorlesen mit einstellbarem Tempo, Darstellung nach Klassenstufe.
- **Offline:** Nach dem ersten Laden ist alles ohne Netz spielbar; als App installierbar.

## Barrierefreiheit

Ziel ist WCAG 2.1 Stufe AA.

Umgesetzt:

- Jede Funktion per Tastatur, sichtbarer Fokus, Sprungmarke, Fokus auf die Überschrift beim Seitenwechsel.
- Jede Ziehen-Interaktion hat Knöpfe und Pfeiltasten als gleichwertige Alternative.
- Statusänderungen über `aria-live`, Markierungen mit Text und Symbol statt nur Farbe.
- Modus "hoher Kontrast", `prefers-reduced-motion`, Schrift in rem, kein waagerechtes Scrollen bei 200 % Schrift.
- Alle Texte in zwei Fassungen (standard und einfache Sprache); Vorlesen mit lokalen Stimmen und einstellbarem Tempo (60 bis 140 Prozent).
- Klare Abläufe: Die Aufgabe steht im ersten Handy-Bildschirm, ein Hauptknopf je Schritt, keine Silbentrennung, Lerninhalt vor dem Weiter-Knopf.

Automatisch geprüft (bei jedem Pull Request, Chromium und WebKit, 390 x 844):

- axe-core auf allen Routen, im normalen Modus, mit hohem Kontrast, in einfacher Sprache und in beiden zusammen.
- Kompletter Durchlauf nur mit Tastatur von der Startseite bis zum Export und zum Löschen der Daten.
- Kein waagerechtes Scrollen bei 200 % Schriftgröße, auch ohne Silbentrennung.
- Keine Anfragen an fremde Hosts, keine Konsolenfehler.

Nicht automatisch geprüft:

- Stichprobe mit Bildschirmlesern (VoiceOver, TalkBack) und Durchlauf auf echten Geräten.
- Keine Prüfung durch eine externe Prüfstelle (zum Beispiel BITV-Test), keine Prüfung der einfachen Sprache durch eine Prüfgruppe.

Bekannte Einschränkungen stehen in der App unter "Info".

## Datenschutz und Sicherheit

- Kein Login, keine Cookies, kein Tracking, keine Schriften, Karten oder Skripte von Dritten. Ein Test prüft, dass keine Anfrage an fremde Hosts geht.
- Teamname, Fortschritt und Collage liegen nur auf dem Gerät (IndexedDB, Fallback localStorage). "Daten auf diesem Gerät löschen" entfernt alles.
- Die Kamera startet nur nach Klick auf "QR-Code scannen"; das Bild wird im Browser ausgewertet und verlässt das Gerät nicht.
- Content-Security-Policy ohne Ausnahmen für fremde Quellen (siehe `apps/web/Dockerfile`), Server ohne Zugriffsprotokolle.

## Architektur

| Baustein | Umsetzung                                                                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App      | statische PWA mit Vite, React 18, TypeScript (strict)                                                                                                                              |
| Routing  | eigener Hash-Router (`#/karte`), statisches Hosting ohne Server-Regeln                                                                                                             |
| Inhalte  | `apps/web/content/quests/*.json`, geprüft gegen `apps/web/content/schema/quest.schema.json`                                                                                        |
| Zustand  | React Context, Speicher auf dem Gerät in `apps/web/src/storage`                                                                                                                    |
| Offline  | `vite-plugin-pwa` mit Vorab-Cache aller Dateien, Workbox lokal ausgeliefert                                                                                                        |
| Tests    | Vitest (Logik), Playwright mit axe-core (Chromium, WebKit)                                                                                                                         |
| Pipeline | GitHub Actions (`abinnovision/actions` app-stack und publish-oci): Prüfen, Unit-Tests, Tests in Chromium und WebKit, Softwarestückliste, Release mit tallyrelease, Container-Image |
| Betrieb  | nginx im Container (`apps/web/Dockerfile`, Port 8080). Jedes Release geht automatisch auf https://klassesachsen.abitools.io. Prüfen mit `./scripts/pruefen.sh`                     |

Konzept und Bildschirme: `docs/SPEC.md`.

## Befehle

Werkzeuge über [mise](https://mise.jdx.dev) (`.config/mise.toml`), Yarn 4 über corepack. Monorepo mit Yarn-Workspaces und Turborepo; die App liegt in `apps/web` (Paket `@internal/app-web`).

Im Wurzelverzeichnis:

```
mise install      # Node, hk, shellcheck, shfmt
yarn install      # Abhängigkeiten
yarn start:dev    # Entwicklungsserver
yarn check        # Formatierung, tsc, eslint, Schema-Prüfung der Inhalte
yarn fix          # Formatierung und eslint-Befunde beheben
yarn test-unit    # vitest
yarn build        # Produktions-Build nach apps/web/dist/
```

Nur für die App (`yarn workspace @internal/app-web <befehl>` oder in `apps/web`):

```
yarn e2e          # Playwright mit axe (Chromium und WebKit, 390 x 844)
yarn shots        # sieben Bildschirmfotos nach screenshots/
yarn sbom         # Softwarestückliste (CycloneDX) nach apps/web/sbom.json
yarn icons        # PWA-Icons aus public/icons/icon.svg erzeugen
```

Einmalig für die Tests: `yarn workspace @internal/app-web playwright install chromium webkit`. Git-Hooks (Conventional Commits, prettier, eslint): `hk install`.

## Lizenzen

- Quellcode: [EUPL-1.2](LICENSE)
- Inhalte und Grafiken (Texte in `apps/web/content/`, eigene SVG-Symbole, Bildschirmfotos): [CC BY-SA 4.0](CONTENT-LICENSE)
- Abhängigkeiten: siehe Softwarestückliste (`yarn sbom`, in der Pipeline als Artefakt)

## Quellen der Inhalte

Die geschichtlichen Angaben stammen aus den Quellen im Feld `quellen` von `apps/web/content/quests/albrechtsburg.json`:

- Albrechtsburg, Wikipedia (deutsch), abgerufen am 14.12.2026
- Albrechtsburg Meissen, Schlösserland Sachsen, abgerufen am 27.11.2026

Das Dilemma an Station 3 ist eine ausgedachte Szene.
