/*
 * Alle Bedienbeschriftungen in zwei Fassungen: standard und einfach (einfache Sprache).
 * Platzhalter in geschweiften Klammern, z. B. {nr}, werden mit t('schluessel', { nr: 2 }) ersetzt.
 * Inhalte (Fakten, Aufgaben) stehen nicht hier, sondern in content/quests/*.json.
 */

import { useSprache } from "../content/useText";
import { fuerAlter, useAltersstufe } from "./alter";

import type { Sprache, Text } from "../content/types";

export const strings = {
	// Rahmen und Navigation
	appName: {
		standard: "klasseSachsen Demonstrator",
		einfach: "klasseSachsen Demonstrator",
	},
	zumInhalt: { standard: "Zum Inhalt springen", einfach: "Zum Inhalt" },
	hauptnavigation: { standard: "Hauptnavigation", einfach: "Menü" },
	navStart: { standard: "Start", einfach: "Start" },
	navKarte: { standard: "Karte", einfach: "Karte" },
	navAlbum: { standard: "Album", einfach: "Album" },
	navAlbumForschen: { standard: "Fundstücke", einfach: "Fundstücke" },
	navCollage: { standard: "Collage", einfach: "Collage" },
	navFertig: { standard: "Abschluss", einfach: "Ende" },
	navInfo: { standard: "Info", einfach: "Info" },
	navLehrkraft: { standard: "Für Lehrkräfte", einfach: "Für Lehrer" },
	erzaehlerName: { standard: "Doro, die Dohle", einfach: "Doro, die Dohle" },
	/** Sichtbare Zeile über Doros kurzem Hinweis in der Darstellung "forschen" (für Vorleseprogramme bleibt erzaehlerName). */
	erzaehlerNotiz: { standard: "Hinweis", einfach: "Hinweis" },
	lehrkraftTitel: {
		standard: "Für Lehrkräfte",
		einfach: "Für Lehrerinnen und Lehrer",
	},
	zurueck: { standard: "Zurück: {ziel}", einfach: "Zurück: {ziel}" },
	fortschrittLabel: { standard: "Fortschritt", einfach: "So weit seid ihr" },
	fortschrittStationen: {
		standard: "{erledigt} von {gesamt} Stationen geschafft",
		einfach: "Geschafft: {erledigt} von {gesamt} Stationen",
	},
	fortschrittStationenForschen: {
		standard: "{erledigt} von {gesamt} Stationen erledigt",
		einfach: "Erledigt: {erledigt} von {gesamt} Stationen",
	},
	fortschrittStation: {
		standard: "Station {nr} von {gesamt}",
		einfach: "Station {nr} von {gesamt}",
	},
	fortschrittPfad: {
		standard: "Stationen der Quest",
		einfach: "Die Stationen",
	},
	fortschrittPfadForschen: {
		standard: "Stationen des Auftrags",
		einfach: "Die Stationen",
	},
	pfadErledigt: {
		standard: "Station {nr}: geschafft",
		einfach: "Station {nr}: geschafft",
	},
	pfadErledigtForschen: {
		standard: "Station {nr}: erledigt",
		einfach: "Station {nr}: erledigt",
	},
	pfadHier: {
		standard: "Station {nr}: hier seid ihr gerade",
		einfach: "Station {nr}: hier seid ihr",
	},
	pfadHierForschen: {
		standard: "Station {nr}: hier arbeitet ihr gerade",
		einfach: "Station {nr}: hier seid ihr",
	},
	pfadNaechste: {
		standard: "Station {nr}: kommt als Nächstes",
		einfach: "Station {nr}: kommt als Nächstes",
	},
	pfadOffen: {
		standard: "Station {nr}: noch offen",
		einfach: "Station {nr}: kommt noch",
	},
	markeName: { standard: "klasseSachsen", einfach: "klasseSachsen" },
	markeZusatz: { standard: "Demonstrator", einfach: "Demonstrator" },
	offline: {
		standard: "Ihr seid offline. Der Demonstrator funktioniert trotzdem.",
		einfach: "Kein Internet. Das Spiel geht trotzdem.",
	},

	// Einstellungen
	einstellungen: { standard: "Einstellungen", einfach: "Einstellungen" },
	einstellungenSchliessen: { standard: "Schließen", einfach: "Schließen" },
	// Darstellung nach Klassenstufe (Einstellungsmenü). Kein Schlüssel endet hier auf "Forschen", siehe alter.ts.
	darstellungTitel: {
		standard: "Darstellung",
		einfach: "Wie soll die App aussehen?",
	},
	darstellungHilfe: {
		standard: "Passend zur Klassenstufe. Inhalte und Aufgaben bleiben gleich.",
		einfach: "Wählt eure Klasse. Die Aufgaben bleiben gleich.",
	},
	stufeEntdecken: {
		standard: "Entdecken (Klasse 4 und 5)",
		einfach: "Entdecken (Klasse 4 und 5)",
	},
	stufeEntdeckenHilfe: {
		standard: "Verspielt, mit Doro als Begleiterin.",
		einfach: "Bunt und lustig. Doro hilft euch.",
	},
	stufeForschung: {
		standard: "Forschen (Klasse 6 bis 8)",
		einfach: "Forschen (Klasse 6 bis 8)",
	},
	stufeForschungHilfe: {
		standard: "Sachlicher, als Forschungsauftrag.",
		einfach: "Ruhiger. Wie ein echter Auftrag.",
	},
	vorleseTempo: {
		standard: "Vorlese-Tempo",
		einfach: "Wie schnell soll vorgelesen werden?",
	},
	vorleseTempoWert: {
		standard: "{prozent} Prozent",
		einfach: "{prozent} Prozent",
	},
	vorleseTempoHilfe: {
		standard: "Langsamer oder schneller vorlesen. 100 Prozent ist normal.",
		einfach: "Weniger ist langsamer. Mehr ist schneller.",
	},
	einfacheSprache: {
		standard: "Einfache Sprache",
		einfach: "Einfache Sprache",
	},
	einfacheSpracheHilfe: {
		standard: "Kürzere Sätze und einfachere Wörter.",
		einfach: "Kurze Sätze. Einfache Wörter.",
	},
	hoherKontrast: { standard: "Hoher Kontrast", einfach: "Starke Farben" },
	hoherKontrastHilfe: {
		standard: "Schwarz auf Weiß mit kräftigen Rahmen.",
		einfach: "Schwarz und Weiß. Gut zu sehen.",
	},
	vorlesen: { standard: "Vorlesen", einfach: "Vorlesen" },
	vorlesenHilfe: {
		standard: "Zeigt an den Texten Knöpfe zum Vorlesen.",
		einfach: "Dann gibt es Knöpfe zum Vorlesen.",
	},
	einstellungAn: { standard: "an", einfach: "an" },
	einstellungAus: { standard: "aus", einfach: "aus" },

	// Kennzeichnung und Fußzeile
	kennzeichnung: {
		standard:
			"Demonstrator der abi group GmbH, Beispielinhalte, kein Produkt der Auftraggeberin.",
		einfach:
			"Probe-Version (Demonstrator) der abi group GmbH, Beispiel-Inhalte, kein Produkt der Auftraggeberin.",
	},
	lizenzKurz: {
		standard: "Code: EUPL-1.2, Inhalte: CC BY-SA 4.0",
		einfach: "Code: EUPL-1.2, Inhalte: CC BY-SA 4.0",
	},
	quellcode: { standard: "Quellcode", einfach: "Quellcode" },
	fussAbsender: { standard: "abi group GmbH", einfach: "abi group GmbH" },
	fussInfo: { standard: "Über den Demonstrator", einfach: "Über diese App" },

	// Start
	startTitel: {
		standard: "Die Quest an der Albrechtsburg",
		einfach: "Die Quest an der Albrechtsburg",
	},
	startTitelForschen: {
		standard: "Forschungsauftrag Albrechtsburg",
		einfach: "Forschungsauftrag Albrechtsburg",
	},
	/** Dachzeile über der Überschrift in der Darstellung "forschen". */
	startDachzeile: {
		standard: "{ort} · {anzahl} Stationen",
		einfach: "{ort} · {anzahl} Stationen",
	},
	/** Doro begrüßt (nur "entdecken", erst nach der Klassenwahl). Höchstens zwei kurze Sätze. */
	startDoroHallo: {
		standard:
			"Kra, hallo! Spielt im Team eine Quest an der Albrechtsburg Meißen.",
		einfach: "Spielt im Team. Es geht um die Albrechtsburg in Meißen.",
	},
	/** Kurze Schalter für Vorlesen und einfache Sprache direkt unter der Überschrift der Startseite. */
	schnellschalterTitel: {
		standard: "Hilfen zum Lesen",
		einfach: "Hilfen zum Lesen",
	},
	klassenwahlTitel: {
		standard: "Welche Klasse seid ihr?",
		einfach: "In welche Klasse geht ihr?",
	},
	klasseKleinTitel: { standard: "Klasse 4 und 5", einfach: "Klasse 4 und 5" },
	klasseKleinArt: { standard: "Entdecken", einfach: "Entdecken" },
	klasseGrossTitel: { standard: "Klasse 6 bis 8", einfach: "Klasse 6 bis 8" },
	klasseGrossArt: { standard: "Forschen", einfach: "Forschen" },
	ansageDarstellung: {
		standard: "Darstellung für {klasse} ist eingestellt.",
		einfach: "Jetzt ist die Ansicht für {klasse} an.",
	},
	teamname: {
		standard: "Teamname (freiwillig)",
		einfach: "Name für euer Team (freiwillig)",
	},
	namenVorschlagen: {
		standard: "Namen vorschlagen",
		einfach: "Namen vorschlagen",
	},
	namenVorgeschlagen: {
		standard: "Vorschlag: {name}",
		einfach: "Vorschlag: {name}",
	},
	/** Eine Zeile unter dem Teamnamen; gilt für Name und Fortschritt. */
	datenschutzHinweis: {
		standard: "Alles bleibt auf diesem Gerät. Kein Login.",
		einfach: "Alles bleibt auf diesem Gerät. Ohne Konto.",
	},
	losGehts: { standard: "Los geht's", einfach: "Los geht's" },
	losGehtsForschen: { standard: "Auftrag starten", einfach: "Auftrag starten" },

	// Info
	infoTitel: { standard: "Über den Demonstrator", einfach: "Über diese App" },
	infoDoro: {
		standard:
			"Hier steht das Kleingedruckte für Erwachsene. Mitlesen ist erlaubt!",
		einfach: "Hier stehen Infos für Erwachsene. Ihr dürft mitlesen.",
	},
	infoDoroForschen: {
		standard: "Das Kleingedruckte, vor allem für Erwachsene.",
		einfach: "Hier stehen Infos für Erwachsene.",
	},
	infoZweckTitel: { standard: "Zweck", einfach: "Wozu ist die App?" },
	infoZweck: {
		standard:
			"Dieser Demonstrator zeigt, wie die abi group GmbH eine Bildungs-App für Schulklassen an Kulturorten in Sachsen umsetzen würde: mit Spielelementen, in einfacher Sprache, barrierearm, offline nutzbar und ohne dass Daten das Gerät verlassen. Er gehört zu einem Angebot für die Ausschreibung klasseSachsen und ist kein Produkt der Auftraggeberin. Alle Inhalte sind Beispiele.",
		einfach:
			"Die abi group GmbH zeigt mit dieser App eine Idee. So könnte eine Lern-App für Schulklassen aussehen. Die App ist ein Beispiel für ein Angebot. Sie ist kein Produkt der Auftraggeberin. Die Inhalte sind Beispiele.",
	},
	infoStandTitel: { standard: "Stand", einfach: "Stand" },
	infoStand: {
		standard:
			"Version {version}, Stand {stand}. Ein Ort (Albrechtsburg Meißen) mit {anzahl} Stationen.",
		einfach: "Version {version} vom {stand}. Ein Ort mit {anzahl} Stationen.",
	},
	infoLizenzTitel: { standard: "Lizenz", einfach: "Lizenz" },
	infoLizenzCode: {
		standard:
			"Der Quellcode steht unter der Europäischen Open-Source-Lizenz EUPL-1.2.",
		einfach: "Der Code ist frei. Die Lizenz heißt EUPL-1.2.",
	},
	infoLizenzInhalte: {
		standard: "Texte und Grafiken stehen unter der Lizenz CC BY-SA 4.0.",
		einfach: "Texte und Bilder sind frei. Die Lizenz heißt CC BY-SA 4.0.",
	},
	lizenztext: {
		standard: "Lizenztext {lizenz}",
		einfach: "Lizenz {lizenz} lesen",
	},
	infoQuellcode: {
		standard: "Quellcode und Lizenztexte ansehen",
		einfach: "Code ansehen",
	},
	infoBildbeitragTitel: {
		standard: "Bildbeitrag und KI",
		einfach: "Euer Bild und KI",
	},
	infoBildbeitrag: {
		standard:
			"Die Collage lässt sich als PNG mit 2.048 x 2.048 Pixeln speichern, dazu eine kleine Vorschau. Die Metadaten enthalten keine Namen. Die Lehrkraft gibt Bildbeiträge am Gerät frei (Für Lehrkräfte); eine Bewertung der Gruppen gibt es dort nicht.",
		einfach:
			"Ihr könnt die Collage als großes Bild speichern: 2.048 mal 2.048 Pixel. Dazu gibt es ein kleines Vorschau-Bild. Im Bild stehen keine Namen. Eure Lehrkraft gibt das Bild frei. Sie bewertet euch dabei nicht.",
	},
	infoQuellenTitel: {
		standard: "Quellen der Inhalte",
		einfach: "Woher die Infos sind",
	},
	infoQuellenHinweis: {
		standard:
			"Die geschichtlichen Angaben stammen aus diesen Quellen. Das Dilemma an Station 3 ist eine ausgedachte Szene.",
		einfach:
			"Die Infos zur Geschichte sind aus diesen Quellen. Die Geschichte an Station 3 ist ausgedacht.",
	},
	infoAbgerufen: {
		standard: "abgerufen am {datum}",
		einfach: "gelesen am {datum}",
	},
	infoDatenschutzTitel: { standard: "Datenschutz", einfach: "Eure Daten" },
	infoDatenschutz: {
		standard:
			'Kein Login, keine Cookies, keine Analyse, keine Aufrufe an fremde Server. Teamname, Fortschritt und Collage bleiben auf diesem Gerät und lassen sich am Ende löschen. Die Kamera startet nur nach einem Klick auf "QR-Code scannen", das Bild bleibt auf dem Gerät.',
		einfach:
			"Ihr braucht kein Konto. Wir schauen nicht, was ihr macht. Alles bleibt auf diesem Gerät. Am Ende könnt ihr alles löschen. Die Kamera geht nur an, wenn ihr das wollt.",
	},
	infoBarrierefreiheitTitel: {
		standard: "Barrierefreiheit",
		einfach: "Für alle nutzbar",
	},
	infoBarrierefreiheit: {
		standard:
			"Stand dieser Erklärung: {stand}. Ziel ist WCAG 2.1 Stufe AA. Alle Funktionen sind per Tastatur bedienbar, es gibt einfache Sprache, einen Modus mit hohem Kontrast, Vorlesen und keine Zeitlimits. Ziehen geht immer auch mit Knöpfen.",
		einfach:
			"Stand: {stand}. Die App soll für alle gut nutzbar sein. Alles geht auch mit der Tastatur. Es gibt einfache Sprache, starke Farben und Vorlesen. Es gibt keine Zeit-Grenze. Statt Ziehen gibt es immer auch Knöpfe.",
	},
	infoPruefungTitel: {
		standard: "So haben wir geprüft",
		einfach: "So haben wir geprüft",
	},
	infoPruefungAxe: {
		standard:
			"Automatische Prüfung mit axe auf allen Seiten, im normalen Modus, mit hohem Kontrast und in einfacher Sprache, in Chromium und WebKit bei Handybreite.",
		einfach:
			"Ein Prüf-Programm hat alle Seiten getestet. Auch mit starken Farben und einfacher Sprache.",
	},
	infoPruefungTastatur: {
		standard:
			"Kompletter Durchlauf von der Startseite bis zum Abschluss nur mit der Tastatur, als automatischer Test.",
		einfach: "Ein Test spielt alles nur mit der Tastatur durch.",
	},
	infoPruefungVorleser: {
		standard:
			"Stichprobe mit einem Bildschirmleser (VoiceOver oder TalkBack): Startseite, ein Minigame und die Collage.",
		einfach:
			"Wir haben einen Teil mit einem Vorlese-Programm für blinde Menschen ausprobiert.",
	},
	infoPruefungVorleserOffen: {
		standard:
			"Eine Stichprobe mit einem Bildschirmleser (VoiceOver oder TalkBack) steht noch aus.",
		einfach:
			"Ein Test mit einem Vorlese-Programm für blinde Menschen kommt noch.",
	},
	infoEinschraenkungenTitel: {
		standard: "Bekannte Einschränkungen",
		einfach: "Was noch nicht so gut geht",
	},
	infoEinschraenkungKarte: {
		standard:
			"Die Karte von Sachsen ist eine vereinfachte Grafik. Alle Orte stehen zusätzlich als Liste darunter.",
		einfach:
			"Die Karte ist ein Bild. Darunter stehen alle Orte auch als Liste.",
	},
	infoEinschraenkungQr: {
		standard:
			'QR-Codes lassen sich nur in Browsern scannen, die das können (zum Beispiel Chrome auf Android). Sonst gibt es den Knopf "Station bestätigen".',
		einfach:
			'QR-Codes gehen nicht in jedem Browser. Dann drückt ihr auf "Wir sind an der Station".',
	},
	infoEinschraenkungVorlesen: {
		standard:
			"Vorlesen nutzt nur Stimmen, die auf dem Gerät installiert sind. Fehlt eine deutsche Offline-Stimme, bleibt es aus.",
		einfach: "Vorlesen geht nur, wenn das Gerät eine deutsche Stimme hat.",
	},
	infoEinschraenkungExport: {
		standard:
			"Die kleine Vorschau der Collage entsteht in Safari als PNG statt als WebP.",
		einfach: "In Safari ist das kleine Vorschau-Bild eine PNG-Datei.",
	},
	infoEinschraenkungPruefstelle: {
		standard:
			"Es gibt noch keine Prüfung durch eine externe Prüfstelle (zum Beispiel BITV-Test) und keine Prüfung der einfachen Sprache durch eine Prüfgruppe.",
		einfach: "Fachleute von außen haben die App noch nicht geprüft.",
	},
	infoBarriereMeldenTitel: {
		standard: "Barriere gefunden?",
		einfach: "Etwas geht nicht?",
	},
	infoBarriereMelden: {
		standard:
			"Meldet Barrieren bitte über das öffentliche Repository des Demonstrators.",
		einfach: "Dann schreibt uns bitte über die Seite mit dem Code.",
	},

	// Seite nicht gefunden
	nichtGefundenTitel: {
		standard: "Seite nicht gefunden",
		einfach: "Seite nicht gefunden",
	},
	nichtGefundenDoro: {
		standard:
			"Kra, diese Seite ist wohl ausgeflogen! Fliegt mit mir zurück zum Start.",
		einfach: "Diese Seite gibt es nicht. Kommt mit zurück zum Start!",
	},
	nichtGefundenDoroForschen: {
		standard:
			"Unter dieser Adresse gibt es keine Seite. Der Start führt zurück zum Auftrag.",
		einfach: "Diese Seite gibt es nicht. Geht zurück zum Start.",
	},
	zurStartseite: { standard: "Zur Startseite", einfach: "Zum Start" },

	// Platzhalter (werden von W1 bis W6 ersetzt)
	platzhalterSeite: {
		standard: "Dieser Bereich wird gerade gebaut.",
		einfach: "Das kommt noch.",
	},
	platzhalterMinigame: {
		standard: 'Hier entsteht das Minigame "{name}".',
		einfach: 'Hier kommt bald das Spiel "{name}".',
	},
	ueberspringenPlatzhalter: {
		standard: "Überspringen (Platzhalter)",
		einfach: "Überspringen (Platzhalter)",
	},

	// Quest-Ablauf (W1)
	karteTitel: { standard: "Karte von Sachsen", einfach: "Karte von Sachsen" },
	karteBeschreibung: {
		standard: "Vereinfachte Karte von Sachsen mit den Orten der Quest.",
		einfach: "Eine einfache Karte von Sachsen. Darauf sind die Orte.",
	},
	orteListe: { standard: "Orte", einfach: "Orte" },
	bald: { standard: "bald", einfach: "kommt bald" },
	vorOrt: { standard: "Wir sind vor Ort", einfach: "Wir sind da" },
	imKlassenzimmer: {
		standard: "Wir spielen im Klassenzimmer",
		einfach: "Wir spielen in der Schule",
	},
	qrScannen: { standard: "QR-Code scannen", einfach: "QR-Code scannen" },
	kameraAus: { standard: "Kamera ausschalten", einfach: "Kamera aus" },
	qrPasstNicht: {
		standard: "Dieser Code gehört nicht zu dieser Station.",
		einfach: "Dieser Code passt nicht.",
	},
	stationBestaetigen: {
		standard: "Station bestätigen",
		einfach: "Wir sind an der Station",
	},
	stationStarten: {
		standard: "Station {nr} starten",
		einfach: "Station {nr} starten",
	},
	belohnungTitel: {
		standard: "Ihr habt etwas gefunden!",
		einfach: "Ihr habt etwas gefunden!",
	},
	belohnungTitelForschen: {
		standard: "Fundstück gesichert",
		einfach: "Fundstück gesichert",
	},
	insAlbum: { standard: "Ins Album", einfach: "Ins Album" },
	insAlbumForschen: {
		standard: "Zu den Fundstücken",
		einfach: "Zu den Fundstücken",
	},
	weiter: { standard: "Weiter", einfach: "Weiter" },
	zumAbschluss: { standard: "Zum Abschluss", einfach: "Zum Ende" },
	fertigTitel: { standard: "Geschafft!", einfach: "Geschafft!" },
	fertigTitelForschen: {
		standard: "Auftrag erledigt",
		einfach: "Auftrag erledigt",
	},
	datenLoeschen: {
		standard: "Daten auf diesem Gerät löschen",
		einfach: "Alles auf diesem Gerät löschen",
	},
	datenGeloescht: {
		standard: "Alle Daten auf diesem Gerät sind gelöscht.",
		einfach: "Alles ist gelöscht.",
	},

	// Minigames (W2 bis W4)
	anleitung: { standard: "Anleitung", einfach: "So geht es" },
	hilfe: { standard: "Hilfe", einfach: "Hilfe" },
	pruefen: { standard: "Prüfen", einfach: "Prüfen" },
	nachOben: { standard: "nach oben", einfach: "nach oben" },
	nachUnten: { standard: "nach unten", einfach: "nach unten" },
	richtig: { standard: "richtig", einfach: "richtig" },
	nochNichtRichtig: {
		standard: "noch nicht richtig",
		einfach: "noch nicht richtig",
	},
	abgeben: { standard: "Abgeben", einfach: "Abgeben" },
	ganzNah: { standard: "Ganz nah!", einfach: "Ganz nah!" },
	nahDran: { standard: "Nah dran!", einfach: "Nah dran!" },
	nochWeitWeg: { standard: "Noch weit weg.", einfach: "Noch weit weg." },
	andereSeite: {
		standard: "Was sagt die andere Seite?",
		einfach: "Was sagt die andere Seite?",
	},
	entscheidungAendern: {
		standard: "Entscheidung ändern",
		einfach: "Anders entscheiden",
	},

	// Fundstücke und Collage (W5)
	albumTitel: { standard: "Album", einfach: "Album" },
	albumTitelForschen: { standard: "Fundstücke", einfach: "Eure Fundstücke" },
	nochNichtGefunden: {
		standard: "noch nicht gefunden",
		einfach: "noch nicht gefunden",
	},
	collageTitel: { standard: "Collage", einfach: "Eure Collage" },
	collageTitelForschen: { standard: "Collage", einfach: "Eure Collage" },
	kiHinweis: {
		standard:
			"Im fertigen Angebot kann aus den Fundstücken optional ein KI-Bild entstehen. Im Demonstrator nicht.",
		einfach:
			"Später kann aus den Fundstücken auch ein KI-Bild werden. Hier noch nicht.",
	},

	// Vorlesen (W6)
	vorlesenStarten: { standard: "Vorlesen", einfach: "Vorlesen" },
	vorlesenPause: { standard: "Pause", einfach: "Pause" },
	vorlesenWeiter: { standard: "Weiterlesen", einfach: "Weiterlesen" },
	vorlesenStopp: { standard: "Stopp", einfach: "Stopp" },
	keineOfflineStimme: {
		standard: "Auf diesem Gerät ist keine deutsche Offline-Stimme installiert.",
		einfach: "Auf diesem Gerät gibt es keine deutsche Vorlese-Stimme.",
	},
} satisfies Record<string, Text>;

export type StringSchluessel = keyof typeof strings;
export type Werte = Record<string, string | number>;

/** Namensvorschläge für den Teamnamen (Knopf "Namen vorschlagen", der Reihe nach). */
export const TEAMNAMEN_VORSCHLAEGE: readonly string[] = [
	"Die Burgfüchse",
	"Die Elbpiraten",
	"Die Turmfalken",
	"Die Porzellanprofis",
	"Die Zeitreisenden",
	"Die Schlossgeister",
];

/** Namensvorschläge in der Darstellung "forschen" (Klasse 6 bis 8): sachlicher. */
export const TEAMNAMEN_VORSCHLAEGE_FORSCHEN: readonly string[] = [
	"Team Elbufer",
	"Projektgruppe Porzellan",
	"Team Spurensuche",
	"Arbeitsgruppe Burgberg",
	"Team Zeitachse",
	"Gruppe Quellenarbeit",
];

export function ersetze(text: string, werte?: Werte): string {
	if (!werte) {
		return text;
	}

	return text.replace(/\{(\w+)\}/g, (ganz, name: string) =>
		name in werte ? String(werte[name]) : ganz,
	);
}

export function uebersetze(
	schluessel: StringSchluessel,
	sprache: Sprache,
	werte?: Werte,
): string {
	return ersetze(strings[schluessel][sprache], werte);
}

/**
 * Liefert t(schluessel, werte) für die aktuelle Sprachfassung und Altersstufe.
 * In der Darstellung "forschen" (Klasse 6 bis 8) gilt `<schluessel>Forschen`, wenn es ihn gibt.
 */
export function useT(): (
	schluessel: StringSchluessel,
	werte?: Werte,
) => string {
	const sprache = useSprache();
	const alter = useAltersstufe();

	return (schluessel, werte) =>
		uebersetze(fuerAlter(strings, schluessel, alter), sprache, werte);
}
