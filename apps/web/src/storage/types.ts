/*
 * Gemeinsames Interface für Fortschritt, Einstellungen und Speicher.
 * W0 legt es an; W1, W5 und W6 nutzen es und ändern diese Datei nicht.
 */

import type { Sprache } from "../content/types";

export interface Einstellungen {
	sprache: Sprache;
	kontrast: "normal" | "hoch";
	vorlesen: boolean;
	/**
	 * Altersgerechte Darstellung (LV 4.2: altersgerecht für Klasse 4 bis 8):
	 * 'entdecken' für Klasse 4 und 5 (verspielt), 'forschen' für Klasse 6 bis 8 (sachlicher).
	 */
	altersstufe: Altersstufe;
	/** Geschwindigkeit beim Vorlesen, Faktor 0,6 bis 1,4 (LV 4.1: anpassbare Wiedergabegeschwindigkeit). */
	vorleseTempo: number;
}

export type Altersstufe = "entdecken" | "forschen";
export const VORLESE_TEMPO_MIN = 0.6;
export const VORLESE_TEMPO_MAX = 1.4;

/** Ein Item auf der Collage. Positionen in Prozent der Fläche (0 bis 100, Mittelpunkt des Items). */
export interface CollageElement {
	/** Eindeutig innerhalb der Collage (ein Item kann mehrfach liegen). */
	id: string;
	itemId: string;
	x: number;
	y: number;
	/** Drehung in Grad, in 15-Grad-Schritten. */
	drehung: number;
	/** Größe als Faktor, 1 = Standardgröße. */
	groesse: number;
}

/**
 * Ergebnis der Gruppe an einer Station, für Forschungsbericht und Urkunde. Nur auf dem Gerät,
 * keine Namen, keine Punkte, keine Freitexte: feste Kennungen aus den Inhalten und Zahlen.
 * `typ` ist der Minigame-Typ der Station; passt er nicht (mehr) zur Station, wird das Ergebnis nicht gezeigt.
 */
export type StationErgebnis =
	| {
			typ: "puzzle";
			/** Wie oft die Gruppe "Prüfen" gedrückt hat, bis die Reihenfolge stimmte (mindestens 1). */
			pruefungen: number;
	  }
	| {
			typ: "schaetzfrage";
			/** Die abgegebene Schätzung; Lösung und Stufe kommen aus den Inhalten. */
			schaetzung: number;
	  }
	| {
			typ: "dilemma";
			/** ID der gewählten Option. */
			option: string;
			/** ID der gewählten Begründung (nur Darstellung "forschen"). */
			begruendung?: string;
	  };

export interface Fortschritt {
	/** Frei wählbar, bleibt nur auf dem Gerät, nie im Export. */
	teamname: string;
	/** Nummern der erledigten Stationen. */
	erledigteStationen: number[];
	/** IDs der gesammelten Items. */
	items: string[];
	/** Entwurf der Collage. */
	collage: CollageElement[];
	/**
	 * Ergebnisse je Station, Schlüssel ist die Stationsnummer als Text. Ältere Stände ohne das Feld
	 * bleiben gültig (dann leer). "Daten löschen" entfernt sie mit dem übrigen Fortschritt.
	 */
	ergebnisse: Record<string, StationErgebnis>;
}

export interface GespeicherterStand {
	version: 2;
	fortschritt: Fortschritt;
	einstellungen: Einstellungen;
}

/**
 * Speicher auf dem Gerät. Jede Methode muss Fehler selbst abfangen:
 * Die App läuft auch, wenn kein Speicher verfügbar ist.
 */
export interface Speicher {
	laden: () => Promise<GespeicherterStand | null>;
	speichern: (stand: GespeicherterStand) => Promise<void>;
	/** Leert IndexedDB, localStorage und den Collage-Entwurf. */
	datenLoeschen: () => Promise<void>;
}

/** Was `useFortschritt()` liefert. */
export interface FortschrittKontext {
	fortschritt: Fortschritt;
	setzeTeamname: (name: string) => void;
	/** Markiert eine Station als erledigt (mehrfacher Aufruf ist harmlos). */
	stationAbschliessen: (nr: number) => void;
	/** Merkt das Ergebnis der Gruppe an einer Station (ein neues ersetzt ein älteres). */
	ergebnisMerken: (nr: number, ergebnis: StationErgebnis) => void;
	/** Legt ein Item ins Album (mehrfacher Aufruf ist harmlos). */
	itemSammeln: (itemId: string) => void;
	setzeCollage: (elemente: CollageElement[]) => void;
	/** Löscht alle Daten auf dem Gerät und setzt den Fortschritt zurück. */
	datenLoeschen: () => Promise<void>;
}

export const STANDARD_EINSTELLUNGEN: Einstellungen = {
	sprache: "standard",
	kontrast: "normal",
	vorlesen: false,
	altersstufe: "entdecken",
	vorleseTempo: 1,
};

export const LEERER_FORTSCHRITT: Fortschritt = {
	teamname: "",
	erledigteStationen: [],
	items: [],
	collage: [],
	ergebnisse: {},
};
