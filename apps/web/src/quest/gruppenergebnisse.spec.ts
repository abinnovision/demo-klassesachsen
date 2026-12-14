import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../content/quest";
import { begruendungenFuer } from "../minigames/dilemma/begruendungen";
import { LEERER_FORTSCHRITT } from "../storage/types";
import { ergebnisseDerGruppe } from "./gruppenergebnisse";
import { questText } from "./strings";

import type { Altersstufe } from "../app/alter";
import type { Sprache, Station } from "../content/types";
import type { Fortschritt, StationErgebnis } from "../storage/types";

/** Stationen über den Minigame-Typ, nicht über feste Nummern. */
function station<T extends Station["typ"]>(
	typ: T,
): Extract<Station, { typ: T }> {
	const s = albrechtsburg.stationen.find(
		(x): x is Extract<Station, { typ: T }> => x.typ === typ,
	);
	if (!s) {
		throw new Error(`keine Station vom Typ ${typ}`);
	}

	return s;
}

/** Erste vorgegebene Begründung zum Dilemma (Darstellung "forschen"). */
function ersteBegruendung() {
	const [grund] = begruendungenFuer(station("dilemma").config);
	if (!grund) {
		throw new Error("keine Begründungen zum Dilemma");
	}

	return grund;
}

const schaetzfrage = station("schaetzfrage");
const dilemma = station("dilemma");
const puzzle = station("puzzle");

function mit(ergebnisse: Record<number, StationErgebnis>): Fortschritt {
	return {
		...LEERER_FORTSCHRITT,
		ergebnisse: Object.fromEntries(
			Object.entries(ergebnisse).map(([nr, e]) => [nr, e]),
		),
	};
}

function zeilen(
	fortschritt: Fortschritt,
	sprache: Sprache = "standard",
	alter: Altersstufe = "entdecken",
) {
	return ergebnisseDerGruppe({
		quest: albrechtsburg,
		fortschritt,
		sprache,
		alter,
		q: questText(sprache, alter),
	}).map((e) => ({
		typ: e.station.typ,
		zeilen: Object.fromEntries(e.zeilen.map((z) => [z.begriff, z.wert])),
	}));
}

describe("ergebnisseDerGruppe", () => {
	it("ohne gespeicherte Ergebnisse: nichts (auch bei älteren Ständen)", () => {
		expect(zeilen(LEERER_FORTSCHRITT)).toEqual([]);
	});

	it("schätzfrage: Schätzung, Lösung und Stufe in den Worten des Minigames", () => {
		const { loesung } = schaetzfrage.config;
		const f = mit({
			[schaetzfrage.nr]: { typ: "schaetzfrage", schaetzung: loesung + 29 },
		});
		expect(zeilen(f, "standard", "forschen")).toEqual([
			{
				typ: "schaetzfrage",
				zeilen: {
					"Eure Schätzung": String(loesung + 29),
					Lösung: String(loesung),
					Einordnung: "Gute Näherung",
				},
			},
		]);
		expect(zeilen(f, "einfach", "entdecken")[0]?.zeilen).toEqual({
			"Eure Schätzung": String(loesung + 29),
			"Richtig ist": String(loesung),
			"So nah wart ihr": "Nah dran!",
		});
	});

	it("dilemma: Entscheidung und, falls gegeben, die Begründung als Text aus den Inhalten", () => {
		const [option] = dilemma.config.optionen;
		const grund = ersteBegruendung();

		expect(
			zeilen(
				mit({
					[dilemma.nr]: {
						typ: "dilemma",
						option: option.id,
						begruendung: grund.id,
					},
				}),
				"einfach",
				"forschen",
			)[0]?.zeilen,
		).toEqual({
			"Eure Wahl": option.text.einfach,
			"Euer Grund": grund.text.einfach,
		});
		expect(
			zeilen(mit({ [dilemma.nr]: { typ: "dilemma", option: option.id } }))[0]
				?.zeilen,
		).toEqual({ "Eure Entscheidung": option.text.standard });
	});

	it("puzzle: Reihenfolge stimmt mit der Zahl der Prüfversuche", () => {
		expect(
			zeilen(mit({ [puzzle.nr]: { typ: "puzzle", pruefungen: 3 } }))[0]?.zeilen,
		).toEqual({ Ergebnis: "Reihenfolge stimmt", Prüfversuche: "3" });
		expect(
			zeilen(
				mit({ [puzzle.nr]: { typ: "puzzle", pruefungen: 1 } }),
				"einfach",
			)[0]?.zeilen,
		).toEqual({ Ergebnis: "Reihenfolge stimmt", "So oft geprüft": "1" });
	});

	it("in der Reihenfolge der Stationen; unpassende oder unbekannte Ergebnisse fallen weg", () => {
		const f = mit({
			[dilemma.nr]: { typ: "dilemma", option: "gibt-es-nicht" },
			[puzzle.nr]: { typ: "schaetzfrage", schaetzung: 1500 },
			[schaetzfrage.nr]: { typ: "schaetzfrage", schaetzung: 1500 },
			99: { typ: "puzzle", pruefungen: 1 },
		});
		expect(zeilen(f).map((e) => e.typ)).toEqual(["schaetzfrage"]);

		const alle = mit({
			[dilemma.nr]: { typ: "dilemma", option: dilemma.config.optionen[1].id },
			[puzzle.nr]: { typ: "puzzle", pruefungen: 2 },
			[schaetzfrage.nr]: { typ: "schaetzfrage", schaetzung: 1500 },
		});
		const reihenfolge = [...albrechtsburg.stationen]
			.sort((a, b) => a.nr - b.nr)
			.map((s) => s.typ);
		expect(zeilen(alle).map((e) => e.typ)).toEqual(reihenfolge);
	});

	it("keine Punkte, Noten oder Prozentwerte", () => {
		const alle = mit({
			[dilemma.nr]: { typ: "dilemma", option: dilemma.config.optionen[0].id },
			[puzzle.nr]: { typ: "puzzle", pruefungen: 2 },
			[schaetzfrage.nr]: { typ: "schaetzfrage", schaetzung: 1400 },
		});
		for (const sprache of ["standard", "einfach"] as const) {
			for (const alter of ["entdecken", "forschen"] as const) {
				const text = JSON.stringify(zeilen(alle, sprache, alter));
				expect(text).not.toMatch(/punkt|note|%|prozent|rang/i);
			}
		}
	});
});
