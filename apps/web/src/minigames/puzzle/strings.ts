// Beschriftungen des Puzzles, die in src/app/strings.ts fehlen. Format wie dort: { standard, einfach }.

import { fuerAlter } from "../../app/alter";
import { ersetze, strings } from "../../app/strings";

import type { Altersstufe } from "../../app/alter";
import type { StringSchluessel, Werte } from "../../app/strings";
import type { Sprache, Text } from "../../content/types";

export const puzzleStrings = {
	kartenListe: { standard: "Karten", einfach: "Karten" },
	/*
	 * Hilfe (immer sichtbar, eingeklappt): Tipp und Bedienung
	 * Hilfreich, ohne die Lösung zu verraten und ohne neue Fakten: Denkweg "Was muss vorher da sein?"
	 */
	tipp: {
		standard:
			"Fragt euch bei jeder Karte: Was muss vorher schon da sein? Zum Beispiel wird erst gebaut, dann umgebaut.",
		einfach:
			"Was muss zuerst da sein? Erst wird etwas gebaut. Dann wird es umgebaut.",
	},
	soGehts: {
		standard:
			"Verschiebt eine Karte mit den Pfeil-Knöpfen oder zieht sie am Griff. Mit der Tastatur: Karte auswählen, dann Pfeiltasten.",
		einfach:
			"Drückt auf die Pfeil-Knöpfe. Oder zieht die Karte am Griff. Oder wählt die Karte aus und drückt die Pfeil-Tasten.",
	},
	tastenhinweis: {
		standard: "Mit den Pfeiltasten verschieben.",
		einfach: "Mit den Pfeil-Tasten verschieben.",
	},
	// Pfeilknöpfe: kurzer Name mit der Platznummer; der Anfang des Kartentexts steht als Beschreibung daneben.
	karteNachOben: {
		standard: "Karte {nr} nach oben",
		einfach: "Karte {nr} nach oben",
	},
	karteNachUnten: {
		standard: "Karte {nr} nach unten",
		einfach: "Karte {nr} nach unten",
	},
	position: {
		standard: "Position {pos} von {gesamt}",
		einfach: "Platz {pos} von {gesamt}",
	},
	verschoben: {
		standard: 'Die Karte "{karte}" ist jetzt an Position {pos} von {gesamt}.',
		einfach: 'Die Karte "{karte}" ist jetzt auf Platz {pos} von {gesamt}.',
	},
	schonOben: {
		standard: 'Die Karte "{karte}" ist schon ganz oben.',
		einfach: 'Die Karte "{karte}" ist schon ganz oben.',
	},
	schonUnten: {
		standard: 'Die Karte "{karte}" ist schon ganz unten.',
		einfach: 'Die Karte "{karte}" ist schon ganz unten.',
	},
	// Nach dem Prüfen: nur richtige Plätze werden markiert, dazu ein ruhiger Satz (keine zweite Doro).
	passt: { standard: "passt", einfach: "passt" },
	teilweiseRichtig: {
		standard: "{anzahl} von {gesamt} Karten liegen richtig. Probiert weiter!",
		einfach: "{anzahl} von {gesamt} Karten sind richtig. Probiert weiter!",
	},
	hilfeAngebot: {
		standard: "Wenn ihr wollt, könnt ihr euch eine Karte richtig legen lassen.",
		einfach: "Ihr könnt euch eine Karte richtig legen lassen.",
	},
	loesungshilfe: {
		standard: "Eine Karte legen lassen",
		einfach: "Eine Karte legen lassen",
	},
	hilfeGelegt: {
		standard:
			'Die Karte "{karte}" liegt jetzt richtig, an Position {pos} von {gesamt}.',
		einfach:
			'Die Karte "{karte}" ist jetzt richtig, auf Platz {pos} von {gesamt}.',
	},
	hilfeAllesRichtig: {
		standard: 'Alle Karten liegen schon richtig. Drückt auf "Prüfen".',
		einfach: 'Alle Karten sind schon richtig. Drückt auf "Prüfen".',
	},
	geloestTitel: { standard: "Richtig gelöst!", einfach: "Richtig!" },
	geloestText: {
		standard: "Krah-tastisch! Jetzt seht ihr, wann alles passiert ist.",
		einfach: "Super! Hier seht ihr die Jahre.",
	},

	// Zeitstrahl
	frueher: { standard: "früher", einfach: "früher" },
	spaeter: { standard: "später", einfach: "später" },
	zeitstrahl: { standard: "Zeitstrahl", einfach: "Zeitstrahl" },

	// Darstellung "forschen" (Klasse 6 bis 8): sachlich, ohne Doro.
	tippForschen: {
		standard:
			"Prüft, welches Ereignis ein anderes voraussetzt. Ein Umbau etwa setzt einen Bau voraus.",
		einfach: "Was muss vorher da sein? Ein Umbau braucht zuerst einen Bau.",
	},
	teilweiseRichtigForschen: {
		standard:
			"{anzahl} von {gesamt} Positionen stimmen. Verschiebt die übrigen Karten und prüft erneut.",
		einfach:
			"{anzahl} von {gesamt} Karten stimmen. Verschiebt die anderen. Dann prüft noch einmal.",
	},
	hilfeAngebotForschen: {
		standard: "Die Lösungshilfe legt bei Bedarf eine Karte richtig.",
		einfach: "Ihr könnt euch eine Karte richtig legen lassen.",
	},
	geloestTitelForschen: {
		standard: "Reihenfolge stimmt",
		einfach: "Reihenfolge stimmt",
	},
	geloestTextForschen: {
		standard: "Die Ereignisse mit Jahreszahlen:",
		einfach: "Hier sind die Jahre:",
	},
} satisfies Record<string, Text>;

export type PuzzleSchluessel = keyof typeof puzzleStrings;

/**
 * Übersetzt Beschriftungen aus src/app/strings.ts und aus diesem Ordner in die gewählte Sprachfassung.
 * In der Darstellung "forschen" gilt die Fassung `<schluessel>Forschen` aus diesem Ordner, wenn es sie gibt.
 */
export function puzzleText(sprache: Sprache, alter: Altersstufe = "entdecken") {
	return (
		schluessel: PuzzleSchluessel | StringSchluessel,
		werte?: Werte,
	): string => {
		const eintrag: Text =
			schluessel in puzzleStrings
				? puzzleStrings[
						fuerAlter(puzzleStrings, schluessel as PuzzleSchluessel, alter)
					]
				: strings[schluessel as StringSchluessel];

		return ersetze(eintrag[sprache], werte);
	};
}
