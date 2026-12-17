/*
 * Prüft gespeicherte Daten defensiv. Was aus dem Speicher kommt, kann alt, kaputt oder verändert sein.
 * Grundsatz: Falsche Version oder falsche Grundform verwirft den ganzen Stand,
 * einzelne kaputte Felder fallen auf den Standard zurück, kaputte Listeneinträge werden verworfen.
 */

import {
	LEERER_FORTSCHRITT,
	STANDARD_EINSTELLUNGEN,
	VORLESE_TEMPO_MAX,
	VORLESE_TEMPO_MIN,
} from "./types";

import type {
	CollageElement,
	Einstellungen,
	Fortschritt,
	GespeicherterStand,
	StationErgebnis,
} from "./types";
/** Obergrenzen gegen unsinnig große Datenmengen. */
const MAX_LISTE = 100;

const MAX_ID = 100;

type Objekt = Record<string, unknown>;

function istObjekt(wert: unknown): wert is Objekt {
	return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function istZahl(wert: unknown): wert is number {
	return typeof wert === "number" && Number.isFinite(wert);
}

function istId(wert: unknown): wert is string {
	return typeof wert === "string" && wert.length > 0 && wert.length <= MAX_ID;
}

function begrenze(wert: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, wert));
}

function pruefeEinstellungen(roh: unknown): Einstellungen {
	if (!istObjekt(roh)) {
		return { ...STANDARD_EINSTELLUNGEN };
	}

	return {
		sprache:
			roh["sprache"] === "einfach" || roh["sprache"] === "standard"
				? roh["sprache"]
				: STANDARD_EINSTELLUNGEN.sprache,
		kontrast:
			roh["kontrast"] === "hoch" || roh["kontrast"] === "normal"
				? roh["kontrast"]
				: STANDARD_EINSTELLUNGEN.kontrast,
		vorlesen:
			typeof roh["vorlesen"] === "boolean"
				? roh["vorlesen"]
				: STANDARD_EINSTELLUNGEN.vorlesen,
		altersstufe:
			roh["altersstufe"] === "entdecken" || roh["altersstufe"] === "forschen"
				? roh["altersstufe"]
				: STANDARD_EINSTELLUNGEN.altersstufe,
		vorleseTempo:
			typeof roh["vorleseTempo"] === "number" &&
			Number.isFinite(roh["vorleseTempo"]) &&
			roh["vorleseTempo"] >= VORLESE_TEMPO_MIN &&
			roh["vorleseTempo"] <= VORLESE_TEMPO_MAX
				? roh["vorleseTempo"]
				: STANDARD_EINSTELLUNGEN.vorleseTempo,
	};
}

function pruefeCollageElement(roh: unknown): CollageElement | null {
	if (!istObjekt(roh)) {
		return null;
	}

	const { id, itemId, x, y, drehung, groesse } = roh;
	if (!istId(id) || !istId(itemId)) {
		return null;
	}

	if (
		!istZahl(x) ||
		!istZahl(y) ||
		!istZahl(drehung) ||
		!istZahl(groesse) ||
		groesse <= 0
	) {
		return null;
	}

	return {
		id,
		itemId,
		x: begrenze(x, 0, 100),
		y: begrenze(y, 0, 100),
		drehung: ((drehung % 360) + 360) % 360,
		groesse: begrenze(groesse, 0.1, 10),
	};
}

/** Obergrenze für die Zahl der Prüfungen im Puzzle (gegen unsinnige Werte). */
const MAX_PRUEFUNGEN = 1000;

function pruefeErgebnis(roh: unknown): StationErgebnis | null {
	if (!istObjekt(roh)) {
		return null;
	}

	switch (roh["typ"]) {
		case "puzzle": {
			const n = roh["pruefungen"];

			return Number.isInteger(n) && (n as number) >= 1
				? { typ: "puzzle", pruefungen: Math.min(n as number, MAX_PRUEFUNGEN) }
				: null;
		}

		case "schaetzfrage": {
			const schaetzung = roh["schaetzung"];

			return istZahl(schaetzung) ? { typ: "schaetzfrage", schaetzung } : null;
		}

		case "dilemma": {
			const { option, begruendung } = roh;
			if (!istId(option)) {
				return null;
			}

			// Eine kaputte Begründung fällt weg, die Entscheidung bleibt.
			return istId(begruendung)
				? { typ: "dilemma", option, begruendung }
				: { typ: "dilemma", option };
		}

		default:
			return null;
	}
}

/** Ergebnisse je Station: nur positive ganze Stationsnummern als Schlüssel, kaputte Einträge fallen weg. */
function pruefeErgebnisse(roh: unknown): Record<string, StationErgebnis> {
	const ergebnisse: Record<string, StationErgebnis> = {};
	if (!istObjekt(roh)) {
		return ergebnisse;
	}

	for (const [schluessel, wert] of Object.entries(roh).slice(0, MAX_LISTE)) {
		const nr = Number(schluessel);
		const ergebnis = pruefeErgebnis(wert);
		if (
			Number.isInteger(nr) &&
			nr > 0 &&
			String(nr) === schluessel &&
			ergebnis
		) {
			ergebnisse[schluessel] = ergebnis;
		}
	}

	return ergebnisse;
}

function ohneDoppelte<T>(liste: T[]): T[] {
	return [...new Set(liste)];
}

function pruefeFortschritt(roh: unknown): Fortschritt {
	if (!istObjekt(roh)) {
		return structuredClone(LEERER_FORTSCHRITT);
	}

	const teamname =
		typeof roh["teamname"] === "string"
			? roh["teamname"].slice(0, MAX_TEAMNAME)
			: "";
	const stationen = Array.isArray(roh["erledigteStationen"])
		? roh["erledigteStationen"]
		: [];
	const items = Array.isArray(roh["items"]) ? roh["items"] : [];
	const collage = Array.isArray(roh["collage"]) ? roh["collage"] : [];

	const elemente: CollageElement[] = [];
	const ids = new Set<string>();
	for (const e of collage.slice(0, MAX_LISTE)) {
		const element = pruefeCollageElement(e);
		if (element && !ids.has(element.id)) {
			ids.add(element.id);
			elemente.push(element);
		}
	}

	return {
		teamname,
		erledigteStationen: ohneDoppelte(
			stationen
				.slice(0, MAX_LISTE)
				.filter((n): n is number => Number.isInteger(n) && (n as number) > 0),
		).sort((a, b) => a - b),
		items: ohneDoppelte(items.slice(0, MAX_LISTE).filter(istId)),
		collage: elemente,
		// Ältere Stände ohne Ergebnisse bleiben gültig: dann leer.
		ergebnisse: pruefeErgebnisse(roh["ergebnisse"]),
	};
}

/** Gleiche Grenze wie das Eingabefeld für den Teamnamen. */
export const MAX_TEAMNAME = 40;

/**
 * Macht aus beliebigen Daten einen gültigen Stand oder `null`.
 * `null` heißt: nichts Brauchbares gespeichert, die App startet leer.
 */
export function pruefeStand(roh: unknown): GespeicherterStand | null {
	if (!istObjekt(roh) || roh["version"] !== 2) {
		return null;
	}

	if (!istObjekt(roh["fortschritt"]) && !istObjekt(roh["einstellungen"])) {
		return null;
	}

	return {
		version: 2,
		fortschritt: pruefeFortschritt(roh["fortschritt"]),
		einstellungen: pruefeEinstellungen(roh["einstellungen"]),
	};
}
