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
	// Kopf: Abgrenzung, bleibt über den Reitern immer sichtbar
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
	reiter_bilder: {
		standard: "Bildbeiträge freigeben",
		einfach: "Bilder freigeben",
	},
	reiter_uebersicht: { standard: "Übersicht", einfach: "Übersicht" },
	reiter_gruppen: { standard: "Gruppen", einfach: "Gruppen" },

	// Abschnitte
	uebersichtTitel: {
		standard: "Laufende Übersicht",
		einfach: "Wo sind die Gruppen?",
	},
	uebersichtText: {
		standard:
			"Station und Status aller Gruppen, ohne Bewertung; die Reihenfolge ist die des Anlegens, keine Rangfolge.",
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

	// Übersicht
	spalteGruppe: { standard: "Gruppe", einfach: "Gruppe" },
	spalteLerngruppe: { standard: "Lerngruppe", einfach: "Klasse" },
	spalteStation: { standard: "Aktuelle Station", einfach: "Station" },
	spalteStatus: { standard: "Status", einfach: "Stand" },
	keineStation: { standard: "keine", einfach: "keine" },
	statusNichtBegonnen: {
		standard: "noch nicht begonnen",
		einfach: "noch nicht angefangen",
	},
	/*
	 * Status einer Station (E2). Die Ausschreibung sagt "abgeschlossen, abgebrochen, offen"; die Oberfläche
	 * beschreibt neutral (kein Kontrollinstrument).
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

	// Gruppenverwaltung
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
			"Den Namen wählt das Team in der App; die Quest ist hier immer freigegeben. Am Ende der Quest kann das Team alle seine Daten löschen.",
		einfach:
			"Den Namen wählt das Team in der App. Die Quest ist hier immer frei. Am Ende kann das Team alles löschen.",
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

	// Questfreigabe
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

	// Darstellung nach Klassenstufe (LV 4.2), gesetzt über die Lerngruppenzuordnung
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

	// Bildbeiträge: Freigabe durch die Lehrkraft am Gerät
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
