/*
 * Zusätzliche Bedienbeschriftungen und Sätze von Doro für den Quest-Ablauf, im selben Format wie src/app/strings.ts.
 * Inhalte (Fakten, Aufgaben) stehen nicht hier, sondern in content/quests/*.json.
 */

import { fuerAlter, useAltersstufe } from "../app/alter";
import { ersetze } from "../app/strings";
import { useSprache } from "../content/useText";

import type { Altersstufe } from "../app/alter";
import type { Werte } from "../app/strings";
import type { Sprache, Text } from "../content/types";

export const questStrings = {
	// Karte
	weitereOrte: {
		standard: "Weitere Orte folgen.",
		einfach: "Bald kommen mehr Orte.",
	},
	weitereOrteHinweis: {
		standard: "Die Schatzkisten auf der Karte sind noch verschlossen.",
		einfach: "Die Schatz-Kisten auf der Karte sind noch zu.",
	},
	weitereOrteHinweisForschen: {
		standard: "Auf der Karte grau markiert. Sie werden später freigeschaltet.",
		einfach: "Sie sind auf der Karte grau. Sie kommen später.",
	},
	karteDoro: {
		standard: "Tippt auf die Burg!",
		einfach: "Tippt auf die Burg!",
	},
	karteDoroForschen: {
		standard: "Euer Auftrag beginnt in Meißen.",
		einfach: "Ihr startet in Meißen.",
	},
	karteMarkeGesperrt: { standard: "folgt", einfach: "kommt bald" },
	karteElbe: { standard: "Elbe", einfach: "Elbe" },
	// Beschriftung der Lagekarte (Darstellung "forschen"): Nordpfeil und Gradnetz
	karteNorden: { standard: "N", einfach: "N" },
	karteLaenge: { standard: "{grad}° O", einfach: "{grad}° O" },
	karteBreite: { standard: "{grad}° N", einfach: "{grad}° N" },
	ortStationen: {
		standard: "{anzahl} Stationen",
		einfach: "{anzahl} Stationen",
	},
	ortStand: {
		standard: "{erledigt} von {gesamt} geschafft",
		einfach: "{erledigt} von {gesamt} geschafft",
	},
	ortStandForschen: {
		standard: "{erledigt} von {gesamt} erledigt",
		einfach: "{erledigt} von {gesamt} erledigt",
	},

	// Ort und Questpfad
	questpfadTitel: { standard: "Euer Questpfad", einfach: "Euer Weg" },
	questpfadTitelForschen: {
		standard: "Euer Forschungsauftrag",
		einfach: "Euer Auftrag",
	},
	pfadStation: { standard: "Station {nr}", einfach: "Station {nr}" },
	artPuzzle: { standard: "Reihenfolge-Puzzle", einfach: "Puzzle" },
	artPuzzleForschen: {
		standard: "Chronologie ordnen",
		einfach: "Reihenfolge ordnen",
	},
	artSchaetzfrage: { standard: "Schätzfrage", einfach: "Schätzen" },
	artSchaetzfrageForschen: {
		standard: "Schätzen und vergleichen",
		einfach: "Schätzen",
	},
	artDilemma: {
		standard: "Entscheidung im Team",
		einfach: "Zusammen entscheiden",
	},
	artDilemmaForschen: {
		standard: "Abwägen und entscheiden",
		einfach: "Zusammen entscheiden",
	},
	fundstueck: { standard: "Fundstück: {item}", einfach: "Fundstück: {item}" },
	fundGefunden: { standard: "Gefunden: {item}", einfach: "Gefunden: {item}" },
	fundGefundenForschen: {
		standard: "Gesichert: {item}",
		einfach: "Gesichert: {item}",
	},
	statusErledigt: { standard: "geschafft", einfach: "geschafft" },
	statusErledigtForschen: { standard: "erledigt", einfach: "erledigt" },
	statusOffen: { standard: "offen", einfach: "noch offen" },
	wegeTitel: { standard: "Wo spielt ihr?", einfach: "Wo spielt ihr?" },
	wegeTitelForschen: { standard: "Wo arbeitet ihr?", einfach: "Wo seid ihr?" },
	wegKlasse: { standard: "Im Klassenzimmer", einfach: "In der Schule" },
	wegVorOrt: { standard: "Vor Ort", einfach: "An der Burg" },
	zurUrkunde: { standard: "Zur Urkunde", einfach: "Zur Urkunde" },
	zurUrkundeForschen: {
		standard: "Zum Forschungsbericht",
		einfach: "Zum Bericht",
	},

	// Ort: vor Ort
	vorOrtHinweis: {
		standard:
			"Scannt den QR-Code an der Station. Oder bestätigt mit dem Knopf, dass ihr da seid.",
		einfach: "Scannt den QR-Code. Oder drückt auf den Knopf.",
	},
	kameraVideo: { standard: "Bild der Kamera", einfach: "Bild der Kamera" },
	kameraLaeuft: {
		standard:
			"Die Kamera ist an. Haltet sie auf den QR-Code. Das Bild bleibt auf diesem Gerät.",
		einfach:
			"Die Kamera ist an. Zeigt mit ihr auf den QR-Code. Das Bild bleibt hier.",
	},
	kameraFehler: {
		standard:
			'Die Kamera ließ sich nicht starten. Nutzt den Knopf "Station bestätigen".',
		einfach: "Die Kamera geht nicht. Drückt auf den Knopf.",
	},
	kameraGestoppt: {
		standard: "Die Kamera ist aus.",
		einfach: "Die Kamera ist aus.",
	},

	// Station
	fundSchonDa: {
		standard: "Schon gefunden: {item}",
		einfach: "Schon gefunden: {item}",
	},
	fundSchonDaForschen: {
		standard: "Schon gesichert: {item}",
		einfach: "Schon gesichert: {item}",
	},
	eureLoesung: { standard: "Eure Lösung", einfach: "Eure Lösung" },
	weiterZuStation: {
		standard: "Weiter zu Station {nr}",
		einfach: "Weiter zu Station {nr}",
	},

	// Teamrollen (Positionen, keine Personen). In "entdecken" (Klasse 4 und 5) ohne "am Gerät": wer tippt.
	rollenZeile: { standard: "Wer tippt: {rolle}", einfach: "Es tippt: {rolle}" },
	rollenZeileForschen: {
		standard: "Am Gerät: {rolle}",
		einfach: "Am Gerät: {rolle}",
	},
	rollenAus: { standard: "Ihr spielt ohne Rollen.", einfach: "Ohne Rollen." },
	rollenAusForschen: {
		standard: "Ihr arbeitet ohne Rollen.",
		einfach: "Ohne Rollen.",
	},
	rollenAendern: { standard: "Rolle ändern", einfach: "Rolle ändern" },
	rollenHinweis: {
		standard:
			"Rollen sind Aufgaben, keine Namen. An jeder Station tippt jemand anderes.",
		einfach:
			"Jede Rolle hat eine Aufgabe. An jeder Station tippt jemand anderes.",
	},
	rollenHinweisForschen: {
		standard:
			"Rollen sind Aufgaben, keine Namen. Wer das Gerät bedient, wechselt reihum.",
		einfach:
			"Jede Rolle hat eine Aufgabe. An jeder Station tippt jemand anderes.",
	},
	werTippt: { standard: "Wer tippt gerade?", einfach: "Wer tippt jetzt?" },
	werTipptForschen: {
		standard: "Wer bedient gerade das Gerät?",
		einfach: "Wer tippt jetzt?",
	},
	ohneRollen: { standard: "Wir spielen ohne Rollen", einfach: "Ohne Rollen" },
	amGeraet: { standard: "tippt", einfach: "tippt" },
	amGeraetForschen: { standard: "am Gerät", einfach: "am Gerät" },
	rolleNavigation: { standard: "Navigation", einfach: "Navigation" },
	rolleProtokoll: { standard: "Protokoll", einfach: "Protokoll" },
	rolleRecherche: { standard: "Recherche", einfach: "Recherche" },
	aufgabePuzzleNavigation: {
		standard:
			"Lest die Anleitung laut vor und achtet darauf, dass alle mitkommen.",
		einfach: "Lies die Anleitung laut vor.",
	},
	aufgabePuzzleNavigationForschen: {
		standard:
			"Leitet die Runde: Lest die Anleitung vor und holt alle ins Gespräch.",
		einfach: "Lies die Anleitung vor. Alle reden mit.",
	},
	aufgabePuzzleProtokoll: {
		standard: "Merkt euch, welche Karten schon sicher an ihrem Platz liegen.",
		einfach: "Merk dir, welche Karten schon richtig liegen.",
	},
	aufgabePuzzleProtokollForschen: {
		standard:
			"Haltet fest, welche Karten sicher liegen und woran ihr das erkennt.",
		einfach: "Merk dir, welche Karten sicher richtig liegen.",
	},
	aufgabePuzzleRecherche: {
		standard: "Sucht in den Kartentexten nach Jahreszahlen und Hinweisen.",
		einfach: "Such in den Karten nach Jahres-Zahlen.",
	},
	aufgabePuzzleRechercheForschen: {
		standard:
			"Prüft die Angaben auf den Karten: Welche Jahreszahlen und Hinweise passen zusammen?",
		einfach: "Prüf die Karten: Welche Jahres-Zahlen passen?",
	},
	aufgabeSchaetzfrageNavigation: {
		standard: "Lest die Frage laut vor und fragt alle nach ihrer Schätzung.",
		einfach: "Lies die Frage laut vor. Frag alle, was sie schätzen.",
	},
	aufgabeSchaetzfrageNavigationForschen: {
		standard:
			"Lest die Frage vor und holt von allen eine eigene Schätzung ein.",
		einfach: "Lies die Frage vor. Frag alle nach ihrer Schätzung.",
	},
	aufgabeSchaetzfrageProtokoll: {
		standard:
			"Merkt euch die Schätzungen und die Zahl, auf die ihr euch einigt.",
		einfach: "Merk dir, auf welche Zahl ihr euch einigt.",
	},
	aufgabeSchaetzfrageProtokollForschen: {
		standard:
			"Notiert die Schätzungen und wie ihr zu eurer gemeinsamen Zahl kommt.",
		einfach: "Merk dir die Schätzungen und eure gemeinsame Zahl.",
	},
	aufgabeSchaetzfrageRecherche: {
		standard: "Sucht in der Frage nach Hinweisen: Was genau ist gefragt?",
		einfach: "Lies die Frage genau. Was wird gefragt?",
	},
	aufgabeSchaetzfrageRechercheForschen: {
		standard:
			"Prüft die Angaben in der Frage: Was genau ist gefragt, und in welcher Einheit?",
		einfach: "Prüf die Frage genau: Was wird gefragt?",
	},
	aufgabeDilemmaNavigation: {
		standard:
			"Lest die Szene laut vor und sorgt dafür, dass alle zu Wort kommen.",
		einfach: "Lies die Geschichte laut vor. Alle dürfen etwas sagen.",
	},
	aufgabeDilemmaNavigationForschen: {
		standard:
			"Lest die Szene vor und sorgt dafür, dass jede Position gehört wird.",
		einfach: "Lies die Geschichte vor. Alle dürfen ihre Meinung sagen.",
	},
	aufgabeDilemmaProtokoll: {
		standard: "Merkt euch eure Entscheidung und die wichtigsten Gründe.",
		einfach: "Merk dir, wie ihr entscheidet und warum.",
	},
	aufgabeDilemmaProtokollForschen: {
		standard: "Haltet eure Entscheidung und die stärksten Argumente fest.",
		einfach: "Merk dir eure Entscheidung und die besten Gründe.",
	},
	aufgabeDilemmaRecherche: {
		standard: "Sucht in der Szene nach Gründen für beide Seiten.",
		einfach: "Such in der Geschichte Gründe für beide Seiten.",
	},
	aufgabeDilemmaRechercheForschen: {
		standard:
			"Prüft die Angaben im Text: Welche Gründe sprechen für welche Seite?",
		einfach: "Prüf den Text: Welche Gründe gibt es für jede Seite?",
	},

	// Belohnung
	fundGesichert: {
		standard: "Fundstück gesichert",
		einfach: "Fundstück gesichert",
	},
	belohnungAnsage: {
		standard:
			"Ihr habt ein Fundstück gefunden: {item}. Es liegt jetzt in eurem Album.",
		einfach:
			"Ihr habt ein Fundstück gefunden: {item}. Es ist jetzt in eurem Album.",
	},
	belohnungAnsageForschen: {
		standard:
			"Fundstück gesichert: {item}. Es liegt jetzt bei euren Fundstücken.",
		einfach: "Fundstück gesichert: {item}. Es ist jetzt bei euren Fundstücken.",
	},

	// Abschluss: Überschrift nach Stand (alle geschafft: fertigTitel aus src/app/strings.ts)
	fertigTitelLeer: {
		standard: "Noch nicht geschafft",
		einfach: "Noch nichts geschafft",
	},
	fertigTitelLeerForschen: {
		standard: "Auftrag noch offen",
		einfach: "Auftrag noch offen",
	},
	fertigTitelTeil: {
		standard: "Euer Zwischenstand",
		einfach: "So weit seid ihr",
	},
	fertigTitelTeilForschen: {
		standard: "Zwischenstand",
		einfach: "So weit seid ihr",
	},
	zurKarte: { standard: "Zur Karte", einfach: "Zur Karte" },
	zumAlbum: { standard: "Zum Album", einfach: "Zum Album" },
	zumAlbumForschen: {
		standard: "Zu den Fundstücken",
		einfach: "Zu den Fundstücken",
	},
	zurCollage: { standard: "Zur Collage", einfach: "Zur Collage" },
	datenTitel: { standard: "Daten löschen", einfach: "Daten löschen" },
	datenHinweis: {
		standard: "Teamname, Fortschritt und Collage liegen nur auf diesem Gerät.",
		einfach: "Alles ist nur auf diesem Gerät gespeichert.",
	},
	datenFrage: {
		standard: "Wirklich alles löschen? Das lässt sich nicht rückgängig machen.",
		einfach: "Wirklich alles löschen? Dann ist alles weg.",
	},
	datenJa: { standard: "Ja, löschen", einfach: "Ja, löschen" },
	datenNein: { standard: "Abbrechen", einfach: "Nein, behalten" },

	// Urkunde
	fertigDoroTeam: {
		standard:
			"Gut gemacht, {team}! Druckt eure Urkunde aus oder zeigt sie eurer Lehrkraft.",
		einfach: "Super, {team}! Ihr könnt eure Urkunde drucken.",
	},
	fertigDoroTeamForschen: {
		standard:
			"Der Bericht steht, {team}. Druckt ihn aus oder zeigt ihn eurer Lehrkraft.",
		einfach: "Hier ist euer Bericht, {team}. Ihr könnt ihn drucken.",
	},
	fertigDoroOhneTeam: {
		standard:
			"Gut gemacht! Druckt eure Urkunde aus oder zeigt sie eurer Lehrkraft.",
		einfach: "Super! Ihr könnt eure Urkunde drucken.",
	},
	fertigDoroOhneTeamForschen: {
		standard:
			"Der Bericht steht. Druckt ihn aus oder zeigt ihn eurer Lehrkraft.",
		einfach: "Hier ist euer Bericht. Ihr könnt ihn drucken.",
	},
	fertigDoroLeer: {
		standard:
			"Hier gibt es noch nichts zu feiern. Startet eure erste Station auf der Karte.",
		einfach: "Ihr habt noch keine Station geschafft. Fangt auf der Karte an.",
	},
	fertigDoroLeerForschen: {
		standard: "Noch nichts zu berichten. Der Auftrag beginnt auf der Karte.",
		einfach: "Ihr habt noch keine Station erledigt. Fangt auf der Karte an.",
	},
	urkundeTitel: { standard: "Urkunde", einfach: "Urkunde" },
	urkundeFuer: {
		standard: "für Burgforscherinnen und Burgforscher",
		einfach: "für Burg-Forscherinnen und Burg-Forscher",
	},
	urkundeBestaetigt: {
		standard: "Hiermit wird bestätigt:",
		einfach: "Das hat geschafft:",
	},
	urkundeOhneName: { standard: "Dieses Team", einfach: "Dieses Team" },
	urkundeAlles: {
		standard: "hat alle {gesamt} Stationen der Quest an der {ort} gemeistert.",
		einfach: "hat alle {gesamt} Stationen an der {ort} geschafft.",
	},
	urkundeTeil: {
		standard:
			"hat {erledigt} von {gesamt} Stationen der Quest an der {ort} gemeistert.",
		einfach: "hat {erledigt} von {gesamt} Stationen an der {ort} geschafft.",
	},
	urkundeFunde: { standard: "Eure Fundstücke", einfach: "Eure Fundstücke" },
	urkundeNichtGefunden: {
		standard: "{item} (noch nicht gefunden)",
		einfach: "{item} (noch nicht gefunden)",
	},
	urkundeDatum: { standard: "Ausgestellt am {datum}", einfach: "Am {datum}" },
	urkundeSignatur: { standard: "Doro", einfach: "Doro" },
	urkundeUnterschrift: {
		standard: "Doro, die Dohle, eure Quest-Begleiterin",
		einfach: "Doro, die Dohle",
	},
	urkundeDrucken: { standard: "Urkunde drucken", einfach: "Urkunde drucken" },

	// Forschungsbericht (Abschluss in der Darstellung "forschen", Klasse 6 bis 8)
	berichtTitel: { standard: "Forschungsbericht", einfach: "Forschungsbericht" },
	berichtAuftrag: { standard: "Auftrag", einfach: "Auftrag" },
	berichtAuftragWert: {
		standard: "{gesamt} Stationen an der {ort}",
		einfach: "{gesamt} Stationen an der {ort}",
	},
	berichtDatum: { standard: "Datum", einfach: "Datum" },
	berichtTeam: { standard: "Team", einfach: "Team" },
	berichtStand: { standard: "Stand", einfach: "Stand" },
	berichtStandAlles: {
		standard: "Alle {gesamt} Stationen erledigt",
		einfach: "Alle {gesamt} Stationen erledigt",
	},
	berichtStandTeil: {
		standard: "{erledigt} von {gesamt} Stationen erledigt",
		einfach: "{erledigt} von {gesamt} Stationen erledigt",
	},
	berichtStationenTitel: {
		standard: "Bearbeitete Stationen",
		einfach: "Die Stationen",
	},
	berichtStationErledigt: { standard: "erledigt", einfach: "erledigt" },
	berichtStationOffen: {
		standard: "nicht bearbeitet",
		einfach: "noch nicht gemacht",
	},
	berichtFundeTitel: {
		standard: "Gesicherte Fundstücke",
		einfach: "Eure Fundstücke",
	},
	berichtFundOffen: {
		standard: "noch nicht gesichert",
		einfach: "noch nicht gesichert",
	},
	berichtQuellenTitel: {
		standard: "Quellen der Inhalte",
		einfach: "Woher die Infos kommen",
	},
	berichtDrucken: { standard: "Bericht drucken", einfach: "Bericht drucken" },
	berichtKlasse: { standard: "Klassenstufe", einfach: "Klasse" },

	/*
	 * Ergebnisse der Gruppe auf Urkunde und Forschungsbericht: nur was die Gruppe gewählt bzw. geschätzt hat,
	 * keine Punkte, keine Noten. Die Stufe der Schätzfrage steht in denselben Worten wie im Minigame.
	 */
	ergebnisseTitel: { standard: "Eure Ergebnisse", einfach: "Eure Ergebnisse" },
	ergebnisseTitelForschen: {
		standard: "Ergebnisse der Gruppe",
		einfach: "Eure Ergebnisse",
	},
	ergebnisSchaetzung: { standard: "Eure Schätzung", einfach: "Eure Schätzung" },
	ergebnisLoesung: { standard: "Lösung", einfach: "Richtig ist" },
	ergebnisStufe: { standard: "So nah wart ihr", einfach: "So nah wart ihr" },
	ergebnisStufeForschen: { standard: "Einordnung", einfach: "So nah wart ihr" },
	ergebnisEntscheidung: {
		standard: "Eure Entscheidung",
		einfach: "Eure Wahl",
	},
	ergebnisBegruendung: { standard: "Eure Begründung", einfach: "Euer Grund" },
	ergebnisPuzzle: { standard: "Ergebnis", einfach: "Ergebnis" },
	ergebnisReihenfolgeStimmt: {
		standard: "Reihenfolge stimmt",
		einfach: "Reihenfolge stimmt",
	},
	ergebnisPruefungen: { standard: "Prüfversuche", einfach: "So oft geprüft" },
} satisfies Record<string, Text>;

export type QuestStringSchluessel = keyof typeof questStrings;

/**
 * Wie useT() aus src/app/strings.ts, nur für die Beschriftungen des Quest-Ablaufs.
 * In der Darstellung "forschen" (Klasse 6 bis 8) gilt `<schluessel>Forschen`, wenn es ihn gibt.
 */
export function useQuestT(): (
	schluessel: QuestStringSchluessel,
	werte?: Werte,
) => string {
	return questText(useSprache(), useAltersstufe());
}

/** Wie useQuestT(), ohne Hook (für reine Funktionen und Tests). */
export function questText(
	sprache: Sprache,
	alter: Altersstufe,
): (schluessel: QuestStringSchluessel, werte?: Werte) => string {
	return (schluessel, werte) =>
		ersetze(
			questStrings[fuerAlter(questStrings, schluessel, alter)][sprache],
			werte,
		);
}
