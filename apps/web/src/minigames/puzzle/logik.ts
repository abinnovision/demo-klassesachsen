// Reine Logik des Reihenfolge-Puzzles (SPEC 3.1). Keine React-Abhängigkeit, getestet in logik.spec.ts.

import type { PuzzleConfig } from "../../content/types";

/** Ab so vielen Fehlversuchen erscheint der Knopf "Hilfe". */
export const HILFE_AB_FEHLVERSUCHEN = 2;

export interface PuzzleZustand {
	/** Karten-IDs in der aktuellen Reihenfolge, oben zuerst. */
	reihenfolge: string[];
	/** Ergebnis des letzten Prüfens je Position, null solange nicht (oder nicht mehr gültig) geprüft. */
	pruefung: boolean[] | null;
	fehlversuche: number;
	geloest: boolean;
}

export type PuzzleAktion =
	| { typ: "verschieben"; id: string; nach: number }
	| { typ: "pruefen" }
	| { typ: "hilfe" };

/** Feste Startreihenfolge aus den Inhalten. Passt sie nicht zu den Karten, gilt die Reihenfolge der Karten. */
export function startReihenfolge(config: PuzzleConfig): string[] {
	const ids = config.karten.map((k) => k.id);
	const passt =
		config.start.length === ids.length &&
		ids.every((id) => config.start.includes(id));

	return passt ? [...config.start] : ids;
}

export function startZustand(config: PuzzleConfig): PuzzleZustand {
	return {
		reihenfolge: startReihenfolge(config),
		pruefung: null,
		fehlversuche: 0,
		geloest: false,
	};
}

/** Legt die Karte `id` an die Position `nach` (0-basiert, wird begrenzt). Liefert eine neue Liste. */
export function verschiebe(
	reihenfolge: readonly string[],
	id: string,
	nach: number,
): string[] {
	const von = reihenfolge.indexOf(id);
	if (von < 0) {
		return [...reihenfolge];
	}

	const ziel = Math.max(0, Math.min(reihenfolge.length - 1, nach));
	const neu = reihenfolge.filter((k) => k !== id);
	neu.splice(ziel, 0, id);

	return neu;
}

/** Verschiebt die Karte um `schritt` Positionen (negativ: nach oben). */
export function verschiebeUm(
	reihenfolge: readonly string[],
	id: string,
	schritt: number,
): string[] {
	return verschiebe(reihenfolge, id, reihenfolge.indexOf(id) + schritt);
}

/** Je Position: liegt dort die richtige Karte? */
export function pruefe(
	reihenfolge: readonly string[],
	richtig: readonly string[],
): boolean[] {
	return reihenfolge.map((id, i) => richtig[i] === id);
}

export function istGeloest(
	reihenfolge: readonly string[],
	richtig: readonly string[],
): boolean {
	return (
		reihenfolge.length === richtig.length &&
		pruefe(reihenfolge, richtig).every(Boolean)
	);
}

export interface HilfeErgebnis {
	reihenfolge: string[];
	/** Die Karte, die richtig gelegt wurde. */
	id: string;
	/** Ihre neue (richtige) Position, 0-basiert. */
	position: number;
}

/** Legt die erste falsch liegende Karte an ihre richtige Position. Null, wenn schon alles richtig liegt. */
export function hilfe(
	reihenfolge: readonly string[],
	richtig: readonly string[],
): HilfeErgebnis | null {
	const position = reihenfolge.findIndex((id, i) => richtig[i] !== id);
	if (position < 0) {
		return null;
	}

	const id = richtig[position];
	if (id === undefined || !reihenfolge.includes(id)) {
		return null;
	}

	return { reihenfolge: verschiebe(reihenfolge, id, position), id, position };
}

export function hilfeVerfuegbar(zustand: PuzzleZustand): boolean {
	return !zustand.geloest && zustand.fehlversuche >= HILFE_AB_FEHLVERSUCHEN;
}

/** Zustandsübergänge des Puzzles. `richtig` kommt aus der Konfiguration. */
export function puzzleSchritt(
	zustand: PuzzleZustand,
	aktion: PuzzleAktion,
	richtig: readonly string[],
): PuzzleZustand {
	if (zustand.geloest) {
		return zustand;
	}

	switch (aktion.typ) {
		case "verschieben": {
			const reihenfolge = verschiebe(
				zustand.reihenfolge,
				aktion.id,
				aktion.nach,
			);
			if (reihenfolge.every((id, i) => zustand.reihenfolge[i] === id)) {
				return zustand;
			}

			return { ...zustand, reihenfolge, pruefung: null };
		}

		case "pruefen": {
			const pruefung = pruefe(zustand.reihenfolge, richtig);
			const geloest = istGeloest(zustand.reihenfolge, richtig);

			return {
				...zustand,
				pruefung,
				geloest,
				fehlversuche: zustand.fehlversuche + (geloest ? 0 : 1),
			};
		}

		case "hilfe": {
			if (!hilfeVerfuegbar(zustand)) {
				return zustand;
			}

			const ergebnis = hilfe(zustand.reihenfolge, richtig);
			if (!ergebnis) {
				return zustand;
			}

			return { ...zustand, reihenfolge: ergebnis.reihenfolge, pruefung: null };
		}
	}
}

/**
 * Zielposition beim Ziehen: Anzahl der anderen Karten, deren Mitte über dem Zeiger liegt.
 * `mitten` sind die senkrechten Mitten aller Karten in aktueller Reihenfolge, `von` die gezogene Karte.
 */
export function zielBeimZiehen(
	mitten: readonly number[],
	von: number,
	zeigerY: number,
): number {
	return mitten.filter((mitte, i) => i !== von && mitte < zeigerY).length;
}

/** Kartentext für Ansagen: ohne Satzzeichen am Ende, damit er in Anführungszeichen passt. */
export function kurzfassung(text: string): string {
	return text.trim().replace(/[.!?]+$/, "");
}

/**
 * Die ersten Wörter eines Kartentexts (ohne Satzzeichen am Ende), als kurzer Bezug für die Pfeilknöpfe.
 * So hört das Vorleseprogramm an jedem Knopf nicht den ganzen Text, sondern nur den Anfang.
 */
export function anfang(text: string, woerter = 4): string {
	const teile = kurzfassung(text).split(/\s+/).filter(Boolean);

	return teile
		.slice(0, woerter)
		.join(" ")
		.replace(/[,;:.!?]+$/, "");
}
