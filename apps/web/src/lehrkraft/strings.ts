/*
 * Bedienbeschriftungen der Lehrkräfte-Ansicht, im selben Format wie src/app/strings.ts.
 * "einfach": einfachere Wörter und kürzere Sätze, auch für Lehrkräfte mit Lese-Schwierigkeiten.
 * Der Seitentitel (lehrkraftTitel) steht in src/app/strings.ts.
 */

import { ersetze } from "../app/strings";
import { useSprache } from "../content/useText";

import type { Werte } from "../app/strings";
import type { Sprache, Text } from "../content/types";

export const lkStrings = {
	// Kopf: Abgrenzung (Anlage 2, 1.2), bleibt über den Reitern immer sichtbar
	abgrenzungZeile: {
		standard: "Kein Mess- oder Kontrollinstrument, keine Noten.",
		einfach:
			"Hier wird nichts gemessen oder kontrolliert. Es gibt keine Noten.",
	},

	// Reiter
	reiterListe: {
		standard: "Bereiche der Lehrkräfte-Ansicht",
		einfach: "Teile der Seite",
	},
	reiter_uebersicht: { standard: "Übersicht", einfach: "Übersicht" },
	reiter_gruppen: { standard: "Gruppen", einfach: "Gruppen" },
	reiter_auswertung: { standard: "Auswertung", einfach: "Auswertung" },
	reiter_bilder: { standard: "Bildbeiträge", einfach: "Bilder" },
	fMarke: { standard: "F{nr}", einfach: "F{nr}" },
	// Funktionen der Ausschreibung je Reiter (Bieterinformation 2, Antwort 29a), klein im Reiter
	reiterF_uebersicht: { standard: "F3", einfach: "F3" },
	reiterF_gruppen: { standard: "F1 F2", einfach: "F1 F2" },
	reiterF_auswertung: { standard: "F4 bis F8", einfach: "F4 bis F8" },

	// Sprungmarken oben im Reiter Auswertung
	sprungListe: {
		standard: "Abschnitte der Auswertung",
		einfach: "Springen zu",
	},
	sprung_f4: { standard: "Gruppenansicht", einfach: "Beobachtungen" },
	sprung_f5: { standard: "Kompetenzraster", einfach: "Raster" },
	sprung_f6: { standard: "Gruppenbericht", einfach: "Bericht" },
	sprung_f7: { standard: "Formulierungsentwurf", einfach: "Text-Vorschlag" },
	sprung_f8: { standard: "Löschfunktion", einfach: "Löschen" },

	// Abschnitte
	uebersichtTitel: {
		standard: "Laufende Übersicht",
		einfach: "Wo sind die Gruppen?",
	},
	uebersichtText: {
		standard:
			"Station und Status aller Gruppen, ohne Niveaustufen; die Reihenfolge ist die des Anlegens, keine Rangfolge.",
		einfach:
			"Hier sehen Sie, an welcher Station jede Gruppe ist. Die Reihenfolge ist keine Rangliste.",
	},
	gruppenTitel: {
		standard: "Gruppen anlegen und Quest freigeben",
		einfach: "Gruppen anlegen und Quest freigeben",
	},
	bilderTitel: {
		standard: "Bildbeiträge freigeben",
		einfach: "Bilder freigeben",
	},

	// Übersicht (F3)
	spalteGruppe: { standard: "Gruppe", einfach: "Gruppe" },
	spalteLerngruppe: { standard: "Lerngruppe", einfach: "Klasse" },
	spalteStation: { standard: "Aktuelle Station", einfach: "Station" },
	spalteStatus: { standard: "Status", einfach: "Stand" },
	spalteAktion: { standard: "Auswertung", einfach: "Auswertung" },
	auswertungAnsehen: {
		standard: "Auswertung ansehen",
		einfach: "Auswertung ansehen",
	},
	keineStation: { standard: "keine", einfach: "keine" },
	statusNichtBegonnen: {
		standard: "noch nicht begonnen",
		einfach: "noch nicht angefangen",
	},
	/*
	 * Status einer Station (E2). Die Ausschreibung sagt "abgeschlossen, abgebrochen, offen"; die Oberfläche
	 * beschreibt neutral (Anlage 2, 1.2: kein Kontrollinstrument). Die Zuordnung steht in woherBegriffe.
	 */
	statusOffen: { standard: "noch offen", einfach: "noch offen" },
	statusLaeuft: { standard: "in Bearbeitung", einfach: "läuft gerade" },
	statusAbgeschlossen: { standard: "abgeschlossen", einfach: "fertig" },
	statusUnterbrochen: { standard: "unterbrochen", einfach: "unterbrochen" },
	statusQuestFertig: {
		standard: "Quest abgeschlossen",
		einfach: "Quest fertig",
	},
	statusNichtFreigegeben: {
		standard: "Quest noch nicht freigegeben",
		einfach: "Quest noch nicht frei",
	},
	statusKeineErfassung: {
		standard: "keine Erfassung (außerhalb der Kernzielgruppe)",
		einfach: "wird nicht aufgezeichnet (nicht Klasse 4 bis 8)",
	},
	stationKurz: {
		standard: "Station {nr} von {gesamt}",
		einfach: "Station {nr} von {gesamt}",
	},
	demoZeile: {
		standard:
			"Im Demonstrator sehen Sie die Gruppe auf diesem Gerät und drei erfundene Beispielgruppen; im fertigen System kommen die Daten über den Server, angemeldet wird mit Schullogin.",
		einfach:
			"Hier sehen Sie die Gruppe auf diesem Gerät und drei ausgedachte Beispiel-Gruppen. Später melden Sie sich mit Schullogin an.",
	},

	// Kennzeichen
	beispiel: { standard: "Beispiel", einfach: "Beispiel" },
	diesesGeraet: { standard: "auf diesem Gerät", einfach: "auf diesem Gerät" },
	neu: { standard: "neu angelegt", einfach: "neu" },
	geraetOhneName: {
		standard: "Gruppe auf diesem Gerät",
		einfach: "Gruppe auf diesem Gerät",
	},

	// Gruppenverwaltung (F1)
	gruppenText: {
		standard:
			"Die Bezeichnung ist der einzige Bezug aller Daten; neue Gruppen bleiben im Demonstrator nur bis zum Neuladen.",
		einfach:
			"Jede Gruppe bekommt nur einen Namen. Neue Gruppen sind nach dem Neuladen wieder weg.",
	},
	gruppenListe: { standard: "Ihre Gruppen", einfach: "Ihre Gruppen" },
	neueGruppe: { standard: "Neue Gruppe anlegen", einfach: "Neue Gruppe" },
	umbenennenTitel: {
		standard: "Gruppe {gruppe} umbenennen",
		einfach: "Gruppe {gruppe} umbenennen",
	},
	bezeichnung: {
		standard: "Bezeichnung der Gruppe",
		einfach: "Name der Gruppe",
	},
	bezeichnungHilfe: {
		standard:
			"Vorschlag wählen oder eine neutrale Bezeichnung eingeben, keine Namen von Lernenden.",
		einfach: "Nehmen Sie einen Vorschlag. Bitte keine Namen von Kindern.",
	},
	vorschlaege: { standard: "Vorschläge", einfach: "Vorschläge" },
	vorschlagTiere: { standard: "Tiere", einfach: "Tiere" },
	vorschlagFarben: { standard: "Farben", einfach: "Farben" },
	vorschlagDinge: { standard: "Dinge", einfach: "Dinge" },
	vorschlagNehmen: {
		standard: "Vorschlag {name} übernehmen",
		einfach: "{name} nehmen",
	},
	speichern: { standard: "Gruppe speichern", einfach: "Speichern" },
	abbrechen: { standard: "Abbrechen", einfach: "Abbrechen" },
	namenHinweisTitel: {
		standard: "Bitte prüfen Sie die Bezeichnung",
		einfach: "Bitte prüfen Sie den Namen",
	},
	namenHinweis: {
		standard:
			"„{name}“ ist eine freie Bezeichnung. Verwenden Sie keine Namen oder Namensbestandteile von Lernenden, auch keine Initialen oder Spitznamen.",
		einfach:
			"„{name}“ haben Sie selbst geschrieben. Bitte keine Namen von Kindern. Auch keine Abkürzungen und keine Spitznamen.",
	},
	namenBestaetigen: {
		standard: "Enthält keine Namen, speichern",
		einfach: "Kein Kinder-Name. Speichern",
	},
	namenAendern: { standard: "Bezeichnung ändern", einfach: "Namen ändern" },
	fehlerLeer: {
		standard: "Bitte geben Sie eine Bezeichnung ein.",
		einfach: "Bitte schreiben Sie einen Namen.",
	},
	fehlerDoppelt: {
		standard: "Die Bezeichnung „{name}“ gibt es schon.",
		einfach: "Den Namen „{name}“ gibt es schon.",
	},
	umbenennen: { standard: "Umbenennen", einfach: "Umbenennen" },
	loeschen: { standard: "Löschen", einfach: "Löschen" },
	loeschenFrage: {
		standard: "Gruppe {gruppe} mit allen Daten löschen?",
		einfach: "Gruppe {gruppe} und alle Daten löschen?",
	},
	jaLoeschen: { standard: "Ja, löschen", einfach: "Ja, löschen" },
	geraetHinweis: {
		standard:
			"Den Namen wählt das Team in der App; die Quest ist hier immer freigegeben, Daten löschen Sie im Reiter Auswertung.",
		einfach:
			"Den Namen wählt das Team in der App. Die Quest ist hier immer frei. Löschen geht unter „Auswertung“.",
	},
	angelegt: {
		standard: "Gruppe {gruppe} angelegt.",
		einfach: "Gruppe {gruppe} ist angelegt.",
	},
	umbenannt: {
		standard: "Gruppe heißt jetzt {gruppe}.",
		einfach: "Die Gruppe heißt jetzt {gruppe}.",
	},
	geloeschtGruppe: {
		standard: "Gruppe {gruppe} gelöscht.",
		einfach: "Gruppe {gruppe} ist gelöscht.",
	},

	// Questfreigabe (F2)
	quest: { standard: "Quest", einfach: "Quest" },
	von: { standard: "von {gruppe}", einfach: "von {gruppe}" },
	lerngruppeLeer: { standard: "bitte wählen", einfach: "bitte wählen" },
	lerngruppeHilfe: {
		standard:
			"Erfasst wird nur in Klassenstufe 4 bis 8; die Stufe legt auch die Darstellung der App fest (4 und 5 Entdecken, 6 bis 8 Forschen).",
		einfach:
			"Aufgezeichnet wird nur bei Klasse 4 bis 8. Klasse 4 und 5 sehen „Entdecken“, Klasse 6 bis 8 „Forschen“.",
	},
	"lg-k1-3": { standard: "Klassenstufe 1 bis 3", einfach: "Klasse 1 bis 3" },
	"lg-k4-5": {
		standard: "Klassenstufe 4 und 5",
		einfach: "Klasse 4 und 5",
	},
	"lg-k6-8": {
		standard: "Klassenstufe 6 bis 8",
		einfach: "Klasse 6 bis 8",
	},
	"lg-k4": { standard: "Klassenstufe 4", einfach: "Klasse 4" },
	"lg-k5": { standard: "Klassenstufe 5", einfach: "Klasse 5" },
	"lg-k6": { standard: "Klassenstufe 6", einfach: "Klasse 6" },
	"lg-k7": { standard: "Klassenstufe 7", einfach: "Klasse 7" },
	"lg-k8": { standard: "Klassenstufe 8", einfach: "Klasse 8" },
	"lg-k9plus": {
		standard: "Klassenstufe 9 oder höher",
		einfach: "Klasse 9 oder höher",
	},
	"lg-ausserschulisch": {
		standard: "außerschulische Gruppe",
		einfach: "keine Schulklasse",
	},
	lerngruppeVorbelegt: {
		standard:
			"Vorbelegt mit der Klassenwahl auf der Startseite dieses Geräts. Sie können die Lerngruppe ändern.",
		einfach:
			"Das hat die Gruppe auf der Startseite gewählt. Sie können es ändern.",
	},
	lerngruppeOffen: {
		standard: "noch nicht zugeordnet",
		einfach: "noch nicht gewählt",
	},
	freigeben: {
		standard: "Quest für {gruppe} freigeben",
		einfach: "Quest für {gruppe} freigeben",
	},
	freigabeZuruecknehmen: {
		standard: "Freigabe für {gruppe} zurücknehmen",
		einfach: "Freigabe für {gruppe} zurücknehmen",
	},
	freigegebenText: { standard: "freigegeben", einfach: "frei" },
	nichtFreigegebenText: {
		standard: "nicht freigegeben",
		einfach: "nicht frei",
	},
	fehlerLerngruppe: {
		standard: "Bitte wählen Sie zuerst die Lerngruppe von {gruppe}.",
		einfach: "Bitte wählen Sie zuerst die Klasse von {gruppe}.",
	},
	ausserhalbKern: {
		standard:
			"Außerhalb der Kernzielgruppe: Für {gruppe} wird nichts erfasst, spielen kann die Gruppe trotzdem.",
		einfach:
			"{gruppe} ist nicht Klasse 4 bis 8. Darum wird nichts aufgezeichnet. Spielen geht trotzdem.",
	},
	ausserhalbKernGeraet: {
		standard:
			"Dieses Gerät zeichnet ab jetzt nichts mehr auf; Früheres bleibt bis zum Löschen, wird aber nicht angezeigt.",
		einfach:
			"Dieses Gerät schreibt ab jetzt nichts mehr auf. Alte Daten werden nicht gezeigt.",
	},
	freigegebenAnsage: {
		standard: "Quest {quest} für {gruppe} freigegeben.",
		einfach: "Quest {quest} ist für {gruppe} frei.",
	},
	zurueckgenommenAnsage: {
		standard: "Freigabe für {gruppe} zurückgenommen.",
		einfach: "Quest ist für {gruppe} nicht mehr frei.",
	},

	// Auswertung (F4 bis F8) für die gewählte Gruppe
	auswertungFuer: {
		standard: "Auswertung für {gruppe}",
		einfach: "Auswertung für {gruppe}",
	},
	gruppeWaehlen: { standard: "Gruppe auswählen", einfach: "Gruppe wählen" },
	beobachtungenTitel: {
		standard: "Beobachtungen (Gruppenansicht)",
		einfach: "Was die Gruppe gemacht hat",
	},
	beobachtungenText: {
		standard:
			"Beschreibend und nur für die ganze Gruppe; das Vorgehen zählt vor dem Ergebnis.",
		einfach:
			"Das hat die Gruppe beim Spielen gemacht. Der Weg ist wichtiger als das Ergebnis.",
	},
	keineBeobachtung: {
		standard: "Für diese Gruppe liegen noch keine Beobachtungen vor.",
		einfach: "Zu dieser Gruppe gibt es noch keine Daten.",
	},
	keineBeobachtungGeraet: {
		standard:
			"Sobald auf diesem Gerät eine Station gespielt wird, erscheinen hier die Beobachtungen.",
		einfach:
			"Spielen Sie auf diesem Gerät eine Station. Dann sehen Sie hier mehr.",
	},
	keineErfassungText: {
		standard:
			"Diese Gruppe liegt außerhalb der Kernzielgruppe. Es wird nichts erfasst und nichts angezeigt.",
		einfach:
			"Diese Gruppe ist nicht Klasse 4 bis 8. Darum gibt es keine Daten.",
	},
	bereichLeer: {
		standard: "In diesem Bereich gibt es noch keine Beobachtung.",
		einfach: "Hier gibt es noch keine Daten.",
	},
	kontextTitel: { standard: "Kontext", einfach: "Zeit und Internet" },
	taxonomieTitel: {
		standard:
			"Kompetenzstufen der Stationen (Beispielzuordnung zur Kompetenzstufen-Taxonomie der Lehrpläne):",
		einfach: "Lern-Stufen der Stationen (Beispiel):",
	},
	zeitraum: {
		standard: "Beobachtet von {von} bis {bis}.",
		einfach: "Daten von {von} bis {bis}.",
	},

	// Einklappbare Erklärung: Herkunft der Beobachtungen (Anlage 2, 3 und 4.2)
	woherTitel: {
		standard: "Woher kommen die Beobachtungen?",
		einfach: "Woher kommen die Daten?",
	},
	woherText: {
		standard:
			"Die App erfasst während der Quest nur zehn festgelegte Ereignisse (E1 bis E10, Anlage 2, 4.2), nur auf Gruppenebene und nie für einzelne Lernende. Sie gehen so in die Indikatorgruppen ein:",
		einfach:
			"Die App schreibt beim Spielen nur 10 feste Dinge auf (E1 bis E10). Immer für die ganze Gruppe, nie für ein Kind. So sind sie geordnet:",
	},
	woherZeile: {
		standard: "{bereich} ({quelle}): {was}",
		einfach: "{bereich} ({quelle}): {was}",
	},
	woher_teamleistung: {
		standard:
			"Beginn, Ende und Status der Stationen (abgeschlossen, unterbrochen, noch offen)",
		einfach: "Stationen angefangen, unterbrochen und fertig",
	},
	woher_problemloesung: {
		standard:
			"Lösungsversuche, Lösungswege, Hilfen und Wechsel des Vorgehens, wenn ein Versuch noch nicht passte",
		einfach: "Versuche, Wege, Hilfe und ein anderer Weg beim nächsten Versuch",
	},
	woher_beteiligung: {
		standard: "Eingaben je Rollenposition und Gruppenentscheidungen",
		einfach: "Eingaben je Rolle und Abstimmungen",
	},
	woher_urteilskraft: {
		standard:
			"Entscheidungsaufgabe: Position, Überdenken, Abstimmung und Begründungen",
		einfach: "die schwierige Frage: entscheiden, nachdenken, abstimmen, Gründe",
	},
	woher_kontext: {
		standard: "aktive Bearbeitungszeit, Offline-Phasen und Synchronisation",
		einfach: "Zeit an den Stationen, Zeiten ohne Internet",
	},
	// Zuordnung zu den Begriffen der Ausschreibung. Zitiert die Wörter aus Anlage 2 bewusst.
	woherBegriffe: {
		standard:
			"Begriffe der Ausschreibung: Den Status aus E2 („abgeschlossen, abgebrochen, offen“) zeigt die Ansicht als „abgeschlossen“, „unterbrochen“ und „noch offen“. Ein „Fehlversuch“ (G4, E6) heißt hier „Versuch, der noch nicht passte“, beim Puzzle „Prüfen ohne passende Reihenfolge“, bei der Schätzfrage „Schätzung noch nicht im Zielbereich“.",
		einfach:
			"In der Ausschreibung stehen andere Wörter. „abgebrochen“ heißt hier „unterbrochen“. „offen“ heißt „noch offen“. „Fehlversuch“ heißt hier „Versuch, der noch nicht gepasst hat“.",
	},
	woherAbgrenzung: {
		standard:
			"Die Ansicht bewertet nicht: keine Noten, Punkte oder Prozentwerte und kein Vergleich von Gruppen. Das Urteil bilden Sie.",
		einfach:
			"Es gibt keine Noten und keine Punkte. Gruppen werden nicht verglichen. Sie entscheiden selbst.",
	},

	// Sätze der Gruppenansicht (texte.ts)
	stationName: {
		standard: "Station {nr} „{titel}“",
		einfach: "Station {nr} „{titel}“",
	},
	satzStatus: {
		standard: "{station}: {status}.",
		einfach: "{station}: {status}.",
	},
	satzWiederEins: {
		standard:
			"{station}: nach einer Unterbrechung wieder aufgenommen und abgeschlossen.",
		einfach:
			"{station}: einmal unterbrochen, dann weitergemacht und fertig gemacht.",
	},
	satzWiederMehr: {
		standard:
			"{station}: nach {anzahl} Unterbrechungen wieder aufgenommen und abgeschlossen.",
		einfach:
			"{station}: {anzahl}-mal unterbrochen, dann weitergemacht und fertig gemacht.",
	},
	satzStationenFertig: {
		standard: "{anzahl} von {gesamt} Stationen abgeschlossen.",
		einfach: "{anzahl} von {gesamt} Stationen fertig.",
	},
	// Versuche (E3), beschreibend je Aufgabenart: Puzzle "Prüfen", Schätzfrage "Abgeben", sonst allgemein.
	versucheEins: { standard: "ein Lösungsversuch", einfach: "1 Versuch" },
	versucheMehr: {
		standard: "{anzahl} Lösungsversuche",
		einfach: "{anzahl} Versuche",
	},
	versucheNichtPassend: {
		standard: "davon {mal} noch ohne Lösung",
		einfach: "davon {mal} noch nicht gelöst",
	},
	versucheAllePassend: {
		standard: "jeweils mit Lösung",
		einfach: "jedes Mal gelöst",
	},
	puzzleGeprueft: { standard: "{mal} geprüft", einfach: "{mal} geprüft" },
	puzzleNichtPassend: {
		standard: "davon {mal} ohne passende Reihenfolge",
		einfach: "{mal} hat die Reihenfolge noch nicht gepasst",
	},
	puzzlePassend: {
		standard: "Reihenfolge passend",
		einfach: "die Reihenfolge hat gepasst",
	},
	schaetzungEins: {
		standard: "eine Schätzung abgegeben",
		einfach: "1 Schätzung abgegeben",
	},
	schaetzungMehr: {
		standard: "{anzahl} Schätzungen abgegeben",
		einfach: "{anzahl} Schätzungen abgegeben",
	},
	schaetzungNichtImZiel: {
		standard: "davon {anzahl} noch nicht im Zielbereich",
		einfach: "davon {anzahl} noch nicht nah genug",
	},
	schaetzungImZiel: { standard: "im Zielbereich", einfach: "nah genug" },
	// Gemeinsamer Maßstab mit der Ergebnis-Karte der Gruppe; die Stufen-Wörter kommen aus der Schätzfrage.
	zielbereich: {
		standard:
			"Zielbereich der Schätzfrage an {station}: höchstens {bis} Abstand zur Lösung. Die Gruppe sieht dann „{ganzNah}“ oder „{nahDran}“, in der Darstellung Forschen „{ganzNahForschen}“ oder „{nahDranForschen}“. Erst bei größerem Abstand zählt eine Schätzung als noch nicht im Zielbereich.",
		einfach:
			"Schätzfrage an {station}: Nah genug heißt höchstens {bis} daneben. Die Gruppe sieht dann „{ganzNah}“ oder „{nahDran}“, bei Forschen „{ganzNahForschen}“ oder „{nahDranForschen}“.",
	},
	hilfeGenutzt: {
		standard: "Hilfe {mal} genutzt",
		einfach: "Hilfe {mal} geholt",
	},
	wechselJa: {
		standard: "beim nächsten Versuch {mal} das Vorgehen gewechselt",
		einfach: "beim nächsten Versuch {mal} etwas anderes probiert",
	},
	wechselNein: {
		standard: "beim nächsten Versuch {mal} beim Vorgehen geblieben",
		einfach: "beim nächsten Versuch {mal} gleich weitergemacht",
	},
	wege: { standard: "Lösungswege: {wege}", einfach: "Wege: {wege}" },
	wegeDann: { standard: ", dann ", einfach: ", dann " },
	keineVersuche: {
		standard: "keine Lösungsversuche erfasst",
		einfach: "keine Versuche",
	},
	eingabenRollen: {
		standard: "Eingaben je Rollenposition: {liste}",
		einfach: "Eingaben je Rolle: {liste}",
	},
	eingabenOhne: {
		standard: "Eingaben ohne Rollenposition: {anzahl}",
		einfach: "Eingaben ohne Rolle: {anzahl}",
	},
	entscheidung: {
		standard: "Gruppenentscheidung {mal} genutzt",
		einfach: "{mal} zusammen abgestimmt",
	},
	keineEingaben: {
		standard: "keine Eingaben erfasst",
		einfach: "keine Eingaben",
	},
	zeitStation: {
		standard: "Aktive Bearbeitungszeit {station}: {dauer}.",
		einfach: "Zeit an {station}: {dauer}.",
	},
	dauerMinuten: {
		standard: "etwa {anzahl} Minuten",
		einfach: "etwa {anzahl} Minuten",
	},
	dauerEine: { standard: "etwa eine Minute", einfach: "etwa 1 Minute" },
	dauerKurz: {
		standard: "unter einer Minute",
		einfach: "weniger als 1 Minute",
	},
	offlineKeine: {
		standard: "Keine Offline-Phasen erfasst.",
		einfach: "Das Internet war nie weg.",
	},
	offlinePhasen: {
		standard: "Offline-Phasen: {anzahl}. Letzte Synchronisation: {zeit}.",
		einfach: "Ohne Internet: {anzahl}-mal. Wieder verbunden: {zeit}.",
	},
	offlineOhneSync: {
		standard: "Offline-Phasen: {anzahl}. Noch nicht wieder synchronisiert.",
		einfach: "Ohne Internet: {anzahl}-mal. Noch nicht wieder verbunden.",
	},
	einmal: { standard: "einmal", einfach: "einmal" },
	zweimal: { standard: "zweimal", einfach: "zweimal" },
	dreimal: { standard: "dreimal", einfach: "dreimal" },
	nMal: { standard: "{anzahl}-mal", einfach: "{anzahl}-mal" },
	rolle_navigation: { standard: "Navigation", einfach: "Navigation" },
	rolle_protokoll: { standard: "Protokoll", einfach: "Protokoll" },
	rolle_recherche: { standard: "Recherche", einfach: "Recherche" },
	weg_ziehen: { standard: "Ziehen", einfach: "Ziehen" },
	weg_knoepfe: { standard: "Knöpfe", einfach: "Knöpfe" },
	weg_tastatur: { standard: "Tastatur", einfach: "Tastatur" },
	weg_regler: { standard: "Regler", einfach: "Regler" },
	weg_zahlenfeld: { standard: "Zahlenfeld", einfach: "Zahlen-Feld" },

	// Gründe für den Stufen-Vorschlag
	grund_abgeschlossen: {
		standard: "{anzahl} von {gesamt} Stationen abgeschlossen",
		einfach: "{anzahl} von {gesamt} Stationen fertig",
	},
	grund_abgebrochen: {
		standard: "unterbrochene Stationen: {anzahl}",
		einfach: "unterbrochen: {anzahl}",
	},
	grund_wiederAufgenommen: {
		standard: "nach einer Unterbrechung wieder aufgenommen: {anzahl}",
		einfach: "weitergemacht: {anzahl}",
	},
	grund_ohneFehlversuch: {
		standard: "jeder Versuch passte",
		einfach: "jeder Versuch hat gepasst",
	},
	grund_fehlversuche: {
		standard: "Versuche, die noch nicht passten: {anzahl}",
		einfach: "hat noch nicht gepasst: {anzahl}",
	},
	grund_wechselJa: {
		standard: "Vorgehen beim nächsten Versuch gewechselt: {anzahl}",
		einfach: "danach anders probiert: {anzahl}",
	},
	grund_wechselNein: {
		standard: "beim Vorgehen geblieben: {anzahl}",
		einfach: "danach gleich weitergemacht: {anzahl}",
	},
	grund_hilfen: {
		standard: "Hilfen genutzt: {anzahl}",
		einfach: "Hilfe geholt: {anzahl}",
	},
	grund_mehrereWege: {
		standard: "mehrere Lösungswege ausprobiert",
		einfach: "verschiedene Wege probiert",
	},
	grund_rollen: {
		standard: "Rollenpositionen mit Eingaben: {anzahl} von 3",
		einfach: "Rollen mit Eingaben: {anzahl} von 3",
	},
	grund_ausgewogen: {
		standard: "Eingaben ausgewogen verteilt",
		einfach: "alle Rollen etwa gleich viel",
	},
	grund_entscheidungen: {
		standard: "Gruppenentscheidungen genutzt: {anzahl}",
		einfach: "abgestimmt: {anzahl}",
	},
	grund_keineEntscheidung: {
		standard: "keine Gruppenentscheidung genutzt",
		einfach: "nicht abgestimmt",
	},
	grund_positionOffen: {
		standard: "noch keine Position gewählt",
		einfach: "noch nicht entschieden",
	},
	grund_position: { standard: "Position gewählt", einfach: "entschieden" },
	grund_positionGeaendert: {
		standard: "Wahl nach dem Abwägen geändert: {anzahl}",
		einfach: "Wahl geändert: {anzahl}",
	},
	grund_gemeinsamEntschieden: {
		standard: "nach einer Abstimmung entschieden: {anzahl}",
		einfach: "nach Abstimmung entschieden: {anzahl}",
	},
	grund_begruendungen: {
		standard: "Begründungen gewählt: {anzahl}",
		einfach: "Gründe gewählt: {anzahl}",
	},
	grund_keineBegruendung: {
		standard: "keine Begründung erfasst",
		einfach: "kein Grund aufgeschrieben",
	},

	// Urteilskraft (LV 2.1), aus den Dilemma-Stationen
	urteilTitel: {
		standard: "Woraus Urteilskraft abgeleitet wird",
		einfach: "Woher der Vorschlag für Urteilen kommt",
	},
	urteilErklaerung: {
		standard:
			"Das Leistungsverzeichnis (2.1) nennt neben Teamleistung und Problemlösung auch Urteilskraft. Sie wird aus der Entscheidungsaufgabe (Dilemma) abgeleitet: ob die Gruppe eine Position bezieht (E4), ob sie ihre Wahl nach dem Ansehen der Folgen überdenkt (E4), ob sie nach einer Abstimmung gemeinsam entscheidet (E8) und ob sie Begründungen wählt (E4). Welche Position die Gruppe wählt, geht nicht in den Vorschlag ein: Beide Seiten sind gleichwertig.",
		einfach:
			"Urteilen sehen wir an der schwierigen Frage (Dilemma). Hat die Gruppe sich entschieden? Hat sie über beide Seiten nachgedacht? Hat sie abgestimmt? Hat sie Gründe gewählt? Welche Seite die Gruppe wählt, ist egal. Beide Seiten zählen gleich.",
	},
	urteilBeobachtet: {
		standard: "Beobachtet bei dieser Gruppe:",
		einfach: "Das hat die Gruppe gemacht:",
	},
	urteilLeer: {
		standard: "Die Gruppe hat die Entscheidungsaufgabe noch nicht begonnen.",
		einfach: "Die Gruppe war noch nicht bei der schwierigen Frage.",
	},
	urteilPosition: {
		standard: "Position gewählt: „{option}“",
		einfach: "Entscheidung: „{option}“",
	},
	urteilKeinePosition: {
		standard: "noch keine Position gewählt",
		einfach: "noch nicht entschieden",
	},
	urteilGeaendert: {
		standard: "Wahl {mal} geändert",
		einfach: "Wahl {mal} geändert",
	},
	urteilGemeinsam: {
		standard: "nach einer Abstimmung entschieden ({arten})",
		einfach: "nach Abstimmung entschieden ({arten})",
	},
	urteilArt_mehrheit: {
		standard: "mit der Mehrheit der Handzeichen",
		einfach: "wie die meisten",
	},
	"urteilArt_gegen-mehrheit": {
		standard: "anders als die Mehrheit der Handzeichen",
		einfach: "anders als die meisten",
	},
	urteilArt_gleichstand: {
		standard: "bei Gleichstand der Handzeichen",
		einfach: "bei gleich vielen Stimmen",
	},
	urteilHandzeichen: {
		standard: "Handzeichen gezählt",
		einfach: "Hände gezählt",
	},
	urteilOhneAbstimmung: {
		standard: "ohne Abstimmung entschieden",
		einfach: "ohne Abstimmung entschieden",
	},
	urteilBegruendungen: {
		standard: "Begründungen gewählt: {anzahl}",
		einfach: "Gründe gewählt: {anzahl}",
	},
	urteilBegruendungenListe: {
		standard: "Begründungen gewählt: {liste}",
		einfach: "Gründe: {liste}",
	},
	urteilKeineBegruendung: {
		standard: "keine Begründung erfasst",
		einfach: "kein Grund aufgeschrieben",
	},

	// Darstellung nach Klassenstufe (LV 4.2), gesetzt über die Lerngruppenzuordnung (F2)
	darstellung_entdecken: { standard: "Entdecken", einfach: "Entdecken" },
	darstellung_forschen: { standard: "Forschen", einfach: "Forschen" },
	darstellungHinweis: {
		standard: "Darstellung der App: {darstellung}.",
		einfach: "So sieht die App aus: {darstellung}.",
	},
	darstellungGeraet: {
		standard: "Gilt hier sofort, in den Einstellungen änderbar.",
		einfach: "Gilt hier sofort. In den Einstellungen kann man es ändern.",
	},
	darstellungAnsage: {
		standard:
			"Lerngruppe {lerngruppe}: Die App erscheint auf diesem Gerät in der Darstellung {darstellung}.",
		einfach:
			"{lerngruppe}: Die App sieht auf diesem Gerät jetzt so aus: {darstellung}.",
	},

	// Kompetenzraster (F5)
	rasterTitel: { standard: "Kompetenzraster", einfach: "Kompetenz-Raster" },
	rasterBeispiel: {
		standard:
			"Stufen nach der Kompetenzstufen-Taxonomie der sächsischen Lehrpläne; die Beschreibungen sind ein Beispiel.",
		einfach:
			"Die Stufen kommen aus den Lehrplänen in Sachsen. Die Texte sind ein Beispiel.",
	},
	rasterAbstimmung: {
		standard:
			"Im Projekt stimmen wir die Beschreibungen mit Fokusgruppen und Fachdidaktik ab.",
		einfach: "Wir besprechen die Texte später mit Lehrkräften und Fachleuten.",
	},
	rasterText: {
		standard:
			"Der Vorschlag kommt aus den Beobachtungen und ist kein Urteil; Sie können jede Stufe ändern.",
		einfach:
			"Der Vorschlag kommt aus den Daten. Sie können eine andere Stufe wählen.",
	},
	alleStufenZeigen: {
		standard: "Alle Stufen anzeigen",
		einfach: "Alle Stufen zeigen",
	},
	alleStufenVerbergen: {
		standard: "Alle Stufen ausblenden",
		einfach: "Stufen wieder ausblenden",
	},
	rasterTabelle: {
		standard: "Kompetenzraster für Gruppe {gruppe}",
		einfach: "Raster für Gruppe {gruppe}",
	},
	indikatorgruppe: { standard: "Indikatorgruppe", einfach: "Bereich" },
	markeVorschlag: { standard: "Vorschlag", einfach: "Vorschlag" },
	markeWahl: { standard: "Ihre Einschätzung", einfach: "Ihre Wahl" },
	einschaetzung: {
		standard: "Ihre Einschätzung: {bereich}",
		einfach: "Ihre Wahl: {bereich}",
	},
	wahlVorschlag: {
		standard: "Vorschlag übernehmen ({stufe})",
		einfach: "Vorschlag nehmen ({stufe})",
	},
	wahlOhneVorschlag: {
		standard: "Kein Vorschlag (noch keine Beobachtung)",
		einfach: "Kein Vorschlag (keine Daten)",
	},
	wahlKeine: { standard: "Keine Einschätzung", einfach: "Keine Wahl" },
	grundlage: {
		standard: "Grundlage des Vorschlags: {gruende}.",
		einfach: "Darum dieser Vorschlag: {gruende}.",
	},
	keinVorschlag: {
		standard: "Noch keine Beobachtung, daher kein Vorschlag.",
		einfach: "Noch keine Daten. Darum kein Vorschlag.",
	},
	keinVorschlagKurz: {
		standard: "Noch kein Vorschlag",
		einfach: "Noch kein Vorschlag",
	},
	wahlAnsage: {
		standard: "{bereich}: {stufe} gewählt.",
		einfach: "{bereich}: {stufe} gewählt.",
	},

	// Formulierungsentwurf (F7)
	entwurfTitel: { standard: "Formulierungsentwurf", einfach: "Text-Vorschlag" },
	entwurfMarke: { standard: "Entwurf", einfach: "Entwurf" },
	entwurfText: {
		standard:
			"Textbausteine aus den Stufen oben, frei bearbeitbar; der Text wird nicht gespeichert und steht im Bericht.",
		einfach:
			"Ein Text-Vorschlag aus den Stufen. Sie können ihn ändern. Er steht auch im Bericht.",
	},
	entwurfFeld: {
		standard: "Entwurf der Verbaleinschätzung für {gruppe}",
		einfach: "Entwurf für {gruppe}",
	},
	entwurfNeu: {
		standard: "Entwurf neu aus den Stufen erzeugen",
		einfach: "Neuen Vorschlag machen",
	},
	entwurfNeuAnsage: {
		standard: "Entwurf neu erzeugt.",
		einfach: "Neuer Vorschlag ist da.",
	},
	entwurfLeer: {
		standard: "Für die Gruppe {gruppe} liegen noch keine Niveaustufen vor.",
		einfach: "Für die Gruppe {gruppe} gibt es noch keine Stufen.",
	},
	entwurfKopf: {
		standard: "Entwurf, bitte prüfen und anpassen. Quest „{quest}“, {datum}.",
		einfach: "Entwurf, bitte prüfen. Quest „{quest}“, {datum}.",
	},

	// Gruppenbericht (F6)
	berichtTitel: { standard: "Gruppenbericht", einfach: "Bericht" },
	berichtText: {
		standard:
			"Mit Quest, Datum, Stufen, Beobachtungen und Entwurf, ohne Ziffernnoten; als PDF gespeichert liegt er außerhalb des Systems in Ihrer Verantwortung.",
		einfach:
			"Im Bericht stehen Quest, Datum, Stufen und Ihr Text, keine Noten. Danach sind Sie dafür verantwortlich.",
	},
	drucken: {
		standard: "Bericht drucken oder als PDF speichern",
		einfach: "Bericht drucken oder als PDF speichern",
	},
	berichtUeberschrift: {
		standard: "Gruppenbericht: {gruppe}",
		einfach: "Bericht: Gruppe {gruppe}",
	},
	berichtQuest: { standard: "Quest", einfach: "Quest" },
	berichtGruppe: { standard: "Gruppe", einfach: "Gruppe" },
	berichtDatum: { standard: "Datum", einfach: "Datum" },
	berichtZeitraum: { standard: "Beobachtungszeitraum", einfach: "Daten von" },
	vonBis: { standard: "{von} bis {bis}", einfach: "{von} bis {bis}" },
	berichtStufen: { standard: "Niveaustufen", einfach: "Stufen" },
	spalteStufe: { standard: "Niveaustufe", einfach: "Stufe" },
	spalteBeschreibung: { standard: "Beschreibung", einfach: "Beschreibung" },
	spalteHerkunft: { standard: "Festgelegt durch", einfach: "Wer hat gewählt?" },
	herkunftVorschlag: {
		standard: "Vorschlag aus den Beobachtungen",
		einfach: "Vorschlag aus den Daten",
	},
	herkunftLehrkraft: { standard: "Lehrkraft", einfach: "Lehrkraft" },
	berichtOhneStufe: { standard: "keine Einschätzung", einfach: "keine Wahl" },
	berichtFuss: {
		standard:
			"Beobachtungsgrundlage auf Gruppenebene für Kompetenzraster und Verbaleinschätzung. Keine Note, keine Punkte, keine Rangfolge. Erstellt mit dem klasseSachsen Demonstrator der abi group GmbH.",
		einfach:
			"Das sind Beobachtungen zur ganzen Gruppe. Es gibt keine Noten und keine Punkte. Erstellt mit dem klasseSachsen Demonstrator der abi group GmbH.",
	},

	// Löschen (F8)
	loeschenTitel: {
		standard: "Daten dieser Gruppe löschen",
		einfach: "Daten von dieser Gruppe löschen",
	},
	aufbewahrung: {
		standard:
			"Gruppendaten werden 12 Wochen nach der Quest automatisch gelöscht, spätestens zum Schuljahresende; Sie können sie jederzeit vorher löschen.",
		einfach:
			"Nach 12 Wochen werden die Daten von selbst gelöscht, am Ende vom Schuljahr auch. Sie können sie vorher löschen.",
	},
	loeschenGeraetText: {
		standard:
			"Löscht alle Beobachtungen und Bildbeiträge auf diesem Gerät; Album und Fortschritt des Teams bleiben.",
		einfach:
			"Löscht alle Daten und Bilder auf diesem Gerät. Das Album vom Team bleibt.",
	},
	loeschenBeispielText: {
		standard:
			"Löscht die Beispieldaten dieser Gruppe bis zum Neuladen der Seite.",
		einfach: "Löscht die Beispiel-Daten. Nach dem Neuladen sind sie wieder da.",
	},
	datenLoeschenKnopf: {
		standard: "Daten von {gruppe} löschen",
		einfach: "Daten von {gruppe} löschen",
	},
	datenLoeschenFrage: {
		standard: "Alle Daten der Gruppe {gruppe} unwiderruflich löschen?",
		einfach: "Alle Daten von {gruppe} löschen? Das geht nicht rückgängig.",
	},
	datenGeloescht: {
		standard: "Daten der Gruppe {gruppe} gelöscht.",
		einfach: "Die Daten von {gruppe} sind gelöscht.",
	},
	keineDaten: {
		standard: "Für diese Gruppe sind keine Daten gespeichert.",
		einfach: "Diese Gruppe hat keine Daten.",
	},

	// Bildbeiträge (Anlage 2, 1.1; LV 4.4)
	bilderText: {
		standard:
			"Nur freigegebene Beiträge gingen im fertigen System über die Schnittstelle in die Ausstellung; die Collagen tragen keine Namen.",
		einfach:
			"Nur Bilder, die Sie freigeben, kommen später in die Ausstellung. Darauf sind keine Namen.",
	},
	bilderLeer: {
		standard:
			"Noch keine Bildbeiträge auf diesem Gerät; sie entstehen, wenn ein Team seine Collage speichert.",
		einfach:
			"Noch keine Bilder auf diesem Gerät. Ein Bild entsteht, wenn ein Team seine Collage speichert.",
	},
	bilderListe: { standard: "Bildbeiträge", einfach: "Bilder" },
	bildAlt: { standard: "Bildbeitrag vom {zeit}", einfach: "Bild vom {zeit}" },
	bildItems: {
		standard: "Fundstücke: {items}",
		einfach: "Fundstücke: {items}",
	},
	bildKeineItems: { standard: "keine Angabe", einfach: "keine Angabe" },
	bildStatus: { standard: "Status: {status}", einfach: "Stand: {status}" },
	freigabe_offen: { standard: "nicht entschieden", einfach: "noch offen" },
	freigabe_freigegeben: { standard: "freigegeben", einfach: "freigegeben" },
	freigabe_abgelehnt: { standard: "nicht freigegeben", einfach: "abgelehnt" },
	bildFreigeben: { standard: "Freigeben", einfach: "Freigeben" },
	bildAblehnen: { standard: "Freigabe verweigern", einfach: "Ablehnen" },
	alleFreigeben: {
		standard: "Alle offenen freigeben ({anzahl})",
		einfach: "Alle offenen freigeben ({anzahl})",
	},
	alleAblehnen: {
		standard: "Alle offenen ablehnen ({anzahl})",
		einfach: "Alle offenen ablehnen ({anzahl})",
	},
	bildAnsage: {
		standard: "Bildbeitrag vom {zeit}: {status}.",
		einfach: "Bild vom {zeit}: {status}.",
	},
	alleAnsage: {
		standard: "{anzahl} Bildbeiträge: {status}.",
		einfach: "{anzahl} Bilder: {status}.",
	},
} satisfies Record<string, Text>;

export type LkSchluessel = keyof typeof lkStrings;

export function lk(
	schluessel: LkSchluessel,
	sprache: Sprache,
	werte?: Werte,
): string {
	return ohneDoppelteGruppe(ersetze(lkStrings[schluessel][sprache], werte));
}

/**
 * Vermeidet "Gruppe Gruppe auf diesem Gerät", wenn eine Bezeichnung selbst mit "Gruppe" beginnt
 * (Standardname der Gruppe auf diesem Gerät, aber auch frei eingegebene wie "Gruppe A").
 */
export function ohneDoppelteGruppe(text: string): string {
	return text.replace(/\bGruppe Gruppe /g, "Gruppe ");
}

/** Wie useT() aus src/app/strings.ts, aber für die Lehrkräfte-Ansicht. */
export function useLkT(): (schluessel: LkSchluessel, werte?: Werte) => string {
	const sprache = useSprache();

	return (schluessel, werte) => lk(schluessel, sprache, werte);
}
