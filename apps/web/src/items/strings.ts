/*
 * Bedienbeschriftungen für Album und Collage (W5), im selben Format wie src/app/strings.ts.
 * Begriffe nach docs/GESTALTUNG.md, Abschnitt "Begriffe": Fundstück, Album (forschen: Fundstücke), Collage,
 * Bild (forschen: Bildbeitrag), gefunden (forschen: gesichert).
 * Darstellung "forschen" (Klasse 6 bis 8): Schlüssel `<schluessel>Forschen`, useItemT() wählt sie über fuerAlter().
 */

import { fuerAlter, useAltersstufe } from "../app/alter";
import { ersetze } from "../app/strings";
import { useSprache } from "../content/useText";

import type { Werte } from "../app/strings";
import type { Sprache, Text } from "../content/types";

export const itemStrings = {
	// Seitentitel
	albumTitel: { standard: "Album", einfach: "Album" },
	albumTitelForschen: { standard: "Fundstücke", einfach: "Fundstücke" },
	collageTitel: { standard: "Collage", einfach: "Collage" },

	// Album
	albumSeiteBeschriftung: {
		standard: "Eure Fundstücke",
		einfach: "Eure Fundstücke",
	},
	albumSeiteBeschriftungForschen: {
		standard: "Fundstücke",
		einfach: "Fundstücke",
	},
	gefunden: { standard: "gefunden", einfach: "gefunden" },
	gefundenForschen: { standard: "gesichert", einfach: "gesichert" },
	nochNichtGefunden: {
		standard: "noch nicht gefunden",
		einfach: "noch nicht gefunden",
	},
	nochNichtGefundenForschen: { standard: "offen", einfach: "fehlt noch" },
	albumFundort: {
		standard: "Gibt es an Station {nr}: „{titel}“",
		einfach: "Das gibt es an Station {nr}: „{titel}“",
	},
	albumFundortForschen: {
		standard: "Fundort: Station {nr}, „{titel}“",
		einfach: "Zu finden an Station {nr}: „{titel}“",
	},
	zurCollage: { standard: "Zur Collage", einfach: "Zur Collage" },
	zurKarte: { standard: "Zur Karte", einfach: "Zur Karte" },

	// Album: Doro nennt den Stand (entdecken, höchstens zwei Sätze), forschen eine sachliche Zeile
	doroAlbumLeer: {
		standard:
			"Euer Album ist noch leer. An jeder Station findet ihr ein Fundstück.",
		einfach:
			"Euer Album ist noch leer. An jeder Station gibt es ein Fundstück.",
	},
	doroAlbumTeil: {
		standard:
			"{anzahl} von {gesamt} Fundstücken gefunden! Die leeren Plätze halte ich frei.",
		einfach:
			"Ihr habt {anzahl} von {gesamt} Fundstücken. Ich halte die leeren Plätze frei.",
	},
	doroAlbumVoll: {
		standard:
			"Alle {gesamt} Fundstücke gefunden! So ein schönes Album hat nicht mal eine Dohle.",
		einfach:
			"Ihr habt alle {gesamt} Fundstücke! So ein schönes Album habe ich nicht mal im Nest.",
	},
	albumStandForschen: {
		standard: "{anzahl} von {gesamt} Fundstücken gesichert.",
		einfach: "{anzahl} von {gesamt} Fundstücken gesichert.",
	},

	/*
	 * Collage: Einleitung (ein Satz) und leerer Zustand.
	 * Solange die Fläche leer ist, gibt es noch keinen Knopf zum Speichern: dann ohne "speichert".
	 */
	collageEinleitungLeer: {
		standard: "Hier macht ihr ein Bild aus euren Fundstücken.",
		einfach: "Hier macht ihr ein Bild aus euren Fundstücken.",
	},
	collageEinleitungLeerForschen: {
		standard: "Hier gestaltet ihr aus euren Fundstücken einen Bildbeitrag.",
		einfach: "Hier macht ihr aus euren Fundstücken einen Bildbeitrag.",
	},
	collageEinleitung: {
		standard: "Legt eure Fundstücke auf das Bild und speichert es.",
		einfach: "Legt eure Fundstücke auf das Bild. Dann speichert ihr es.",
	},
	collageEinleitungForschen: {
		standard: "Ordnet eure Fundstücke an und speichert den Bildbeitrag.",
		einfach: "Ordnet die Fundstücke an. Dann speichert ihr den Bildbeitrag.",
	},
	collageLeer: {
		standard: "Ihr habt noch keine Fundstücke. Spielt zuerst eine Station.",
		einfach: "Ihr habt noch keine Fundstücke. Spielt zuerst eine Station.",
	},
	collageLeerForschen: {
		standard: "Noch keine Fundstücke gesichert. Löst zuerst eine Station.",
		einfach: "Ihr habt noch keine Fundstücke. Löst zuerst eine Station.",
	},

	// Collage: Fläche
	flaecheBeschriftung: {
		standard: "Collage-Fläche",
		einfach: "Fläche für euer Bild",
	},
	flaecheBeschriftungForschen: {
		standard: "Bildfläche",
		einfach: "Fläche für euer Bild",
	},
	flaecheLeer: {
		standard: "Die Fläche ist noch leer. Tippt unten auf ein Fundstück.",
		einfach: "Hier ist noch nichts. Tippt unten auf ein Fundstück.",
	},
	flaecheLeerForschen: {
		standard: "Noch leer. Fügt unten ein Fundstück ein.",
		einfach: "Hier ist noch nichts. Tippt unten auf ein Fundstück.",
	},

	// Collage: Fundstücke dazulegen (sichtbar steht nur der Name, das Verb ist für Screenreader)
	hinzufuegenTitel: {
		standard: "Fundstücke dazulegen",
		einfach: "Fundstücke dazulegen",
	},
	hinzufuegenTitelForschen: {
		standard: "Fundstücke einfügen",
		einfach: "Fundstücke dazulegen",
	},
	hinzufuegenVerb: { standard: "hinzufügen", einfach: "dazulegen" },

	// Collage: Werkzeuge für das ausgewählte Fundstück
	steuerungTitel: {
		standard: "Ausgewähltes Fundstück ändern",
		einfach: "Fundstück ändern",
	},
	steuerungTitelForschen: {
		standard: "Auswahl bearbeiten",
		einfach: "Fundstück ändern",
	},
	keineAuswahl: {
		standard: "Tippt auf ein Fundstück auf der Fläche.",
		einfach: "Tippt zuerst auf ein Fundstück.",
	},
	keineAuswahlForschen: {
		standard: "Wählt ein Fundstück auf der Fläche aus.",
		einfach: "Tippt zuerst auf ein Fundstück.",
	},
	ausgewaehlt: {
		standard: "Ausgewählt: {name}",
		einfach: "Ausgewählt: {name}",
	},
	zustand: {
		standard:
			"{x} % von links, {y} % von oben, gedreht um {drehung} Grad, Größe {groesse} %.",
		einfach:
			"{x} % von links. {y} % von oben. Gedreht: {drehung} Grad. Größe: {groesse} %.",
	},
	verschiebenGruppe: { standard: "Verschieben", einfach: "Schieben" },
	nachLinks: { standard: "nach links", einfach: "nach links" },
	nachRechts: { standard: "nach rechts", einfach: "nach rechts" },
	nachOben: { standard: "nach oben", einfach: "nach oben" },
	nachUnten: { standard: "nach unten", einfach: "nach unten" },
	drehenGruppe: { standard: "Drehen", einfach: "Drehen" },
	groesseGruppe: { standard: "Größe", einfach: "Größe" },
	ordnenGruppe: { standard: "Ordnen", einfach: "Ordnen" },
	linksDrehen: { standard: "nach links drehen", einfach: "links drehen" },
	rechtsDrehen: { standard: "nach rechts drehen", einfach: "rechts drehen" },
	groesser: { standard: "größer", einfach: "größer" },
	kleiner: { standard: "kleiner", einfach: "kleiner" },
	nachVorn: { standard: "nach vorn holen", einfach: "nach vorn" },
	entfernen: { standard: "entfernen", einfach: "wegnehmen" },
	tastenHilfeTitel: { standard: "So geht’s", einfach: "So geht’s" },
	tastenHilfe: {
		standard:
			"Tastatur: Pfeiltasten verschieben das ausgewählte Fundstück. R dreht nach rechts, L nach links. Plus macht es größer, Minus kleiner. Entf nimmt es weg. Mit der Maus oder dem Finger könnt ihr Fundstücke auch ziehen.",
		einfach:
			"Tastatur: Mit den Pfeil-Tasten schiebt ihr das Fundstück. R dreht nach rechts. L dreht nach links. Plus macht es größer. Minus macht es kleiner. Entf nimmt es weg. Ihr könnt auch mit dem Finger ziehen.",
	},

	// Collage: Hintergrund
	hintergrundTitel: { standard: "Hintergrund", einfach: "Hintergrund" },
	hintergrundElbufer: { standard: "Elbufer", einfach: "Am Fluss" },
	hintergrundBurghof: { standard: "Burghof", einfach: "Burg-Hof" },
	hintergrundSternennacht: {
		standard: "Sternennacht",
		einfach: "Nacht mit Sternen",
	},
	hintergrundBlatt: { standard: "Weißes Blatt", einfach: "Weißes Blatt" },
	hintergrundPapier: {
		standard: "Rasterpapier",
		einfach: "Papier mit Kästchen",
	},
	hintergrundGrafik: { standard: "Formen", einfach: "Einfache Formen" },

	// Collage: Ansagen (aria-live)
	ansageHinzugefuegt: {
		standard: "{name} liegt jetzt auf der Fläche.",
		einfach: "{name} liegt jetzt auf dem Bild.",
	},
	ansagePosition: {
		standard: "{name}: {x} % von links, {y} % von oben.",
		einfach: "{name}: {x} % von links, {y} % von oben.",
	},
	ansageRand: {
		standard: "{name} ist am Rand. Weiter geht es nicht.",
		einfach: "{name} ist am Rand. Weiter geht es nicht.",
	},
	ansageDrehung: {
		standard: "{name} ist jetzt um {drehung} Grad gedreht.",
		einfach: "{name} ist jetzt {drehung} Grad gedreht.",
	},
	ansageGroesse: {
		standard: "{name}: Größe {groesse} %.",
		einfach: "{name}: Größe {groesse} %.",
	},
	ansageGroesseGrenze: {
		standard: "{name}: Größe {groesse} %. Das ist die Grenze.",
		einfach: "{name}: Größe {groesse} %. Mehr geht nicht.",
	},
	ansageVorn: {
		standard: "{name} liegt jetzt ganz vorn.",
		einfach: "{name} liegt jetzt oben drauf.",
	},
	ansageEntfernt: {
		standard: "{name} ist von der Fläche entfernt.",
		einfach: "{name} ist weg.",
	},

	// Speichern (technische Angaben zum Export stehen auf der Info-Seite, nicht hier)
	exportStarten: { standard: "Bild speichern", einfach: "Bild speichern" },
	exportStartenForschen: {
		standard: "Bildbeitrag speichern",
		einfach: "Bildbeitrag speichern",
	},
	exportErklaerung: {
		standard:
			"Euer Bild wird auf diesem Gerät gespeichert. Euer Teamname steht nicht darin.",
		einfach:
			"Euer Bild bleibt auf diesem Gerät. Euer Teamname steht nicht darin.",
	},
	exportErklaerungForschen: {
		standard:
			"Euer Bildbeitrag wird auf diesem Gerät gespeichert. Euer Teamname steht nicht darin.",
		einfach:
			"Euer Bildbeitrag bleibt auf diesem Gerät. Euer Teamname steht nicht darin.",
	},
	exportLaeuft: {
		standard: "Bild wird gespeichert …",
		einfach: "Bild wird gespeichert …",
	},
	exportLaeuftForschen: {
		standard: "Bildbeitrag wird gespeichert …",
		einfach: "Bildbeitrag wird gespeichert …",
	},
	exportFertig: {
		standard: "Euer Bild ist gespeichert.",
		einfach: "Euer Bild ist gespeichert.",
	},
	exportFertigForschen: {
		standard: "Euer Bildbeitrag ist gespeichert.",
		einfach: "Euer Bildbeitrag ist gespeichert.",
	},
	exportFehler: {
		standard: "Das hat nicht geklappt. Versucht es noch einmal.",
		einfach: "Das hat nicht geklappt. Versucht es noch einmal.",
	},
	exportVeraltet: {
		standard: "Ihr habt das Bild geändert. Speichert es noch einmal.",
		einfach: "Das Bild ist jetzt anders. Speichert es noch einmal.",
	},
	exportVeraltetForschen: {
		standard: "Ihr habt den Bildbeitrag geändert. Speichert ihn noch einmal.",
		einfach: "Der Bildbeitrag ist jetzt anders. Speichert ihn noch einmal.",
	},
	dateienTitel: { standard: "Herunterladen", einfach: "Herunterladen" },
	dateiPng: { standard: "Bild", einfach: "Bild" },
	dateiPngForschen: { standard: "Bildbeitrag", einfach: "Bildbeitrag" },
	dateiVorschau: {
		standard: "Kleines Vorschaubild",
		einfach: "Kleines Vorschaubild",
	},
	dateiJson: {
		standard: "Beschreibung für die Ausstellung",
		einfach: "Beschreibung für die Ausstellung",
	},
	vorschauAlt: {
		standard: "Vorschau von eurem Bild",
		einfach: "Vorschau von eurem Bild",
	},
	vorschauAltForschen: {
		standard: "Vorschau von eurem Bildbeitrag",
		einfach: "Vorschau von eurem Bildbeitrag",
	},
	ausstellungHinweis: {
		standard: "Eure Lehrkraft kann das Bild für die Ausstellung freigeben.",
		einfach: "Eure Lehrkraft kann das Bild für die Ausstellung freigeben.",
	},
	ausstellungHinweisForschen: {
		standard:
			"Eure Lehrkraft kann den Bildbeitrag für die Ausstellung freigeben.",
		einfach:
			"Eure Lehrkraft kann den Bildbeitrag für die Ausstellung freigeben.",
	},
	zurLehrkraft: {
		standard: "Zur Ansicht für Lehrkräfte",
		einfach: "Zur Seite für Lehrkräfte",
	},
} satisfies Record<string, Text>;

export type ItemStringSchluessel = keyof typeof itemStrings;

export function uebersetzeItem(
	schluessel: ItemStringSchluessel,
	sprache: Sprache,
	werte?: Werte,
): string {
	return ersetze(itemStrings[schluessel][sprache], werte);
}

/**
 * Wie useT() aus src/app/strings.ts, aber für die Beschriftungen von Album und Collage.
 * In der Darstellung "forschen" gilt `<schluessel>Forschen`, wenn es ihn gibt.
 */
export function useItemT(): (
	schluessel: ItemStringSchluessel,
	werte?: Werte,
) => string {
	const sprache = useSprache();
	const alter = useAltersstufe();

	return (schluessel, werte) =>
		uebersetzeItem(fuerAlter(itemStrings, schluessel, alter), sprache, werte);
}
