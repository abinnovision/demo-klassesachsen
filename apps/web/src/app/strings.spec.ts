import { describe, expect, it } from "vitest";

import { naechsterVorschlag } from "./seiten/Start";
import {
	ersetze,
	strings,
	TEAMNAMEN_VORSCHLAEGE,
	TEAMNAMEN_VORSCHLAEGE_FORSCHEN,
	uebersetze,
} from "./strings";

const platzhalter = (s: string) =>
	[...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("strings", () => {
	it.each(Object.entries(strings))(
		"%s hat beide Fassungen mit gleichen Platzhaltern",
		(_, text) => {
			expect(text.standard.trim()).not.toBe("");
			expect(text.einfach.trim()).not.toBe("");
			expect(platzhalter(text.einfach)).toEqual(platzhalter(text.standard));
		},
	);

	it("ersetzt Platzhalter", () => {
		expect(
			uebersetze("fortschrittStation", "standard", { nr: 2, gesamt: 3 }),
		).toBe("Station 2 von 3");
		expect(ersetze("{a} und {b}", { a: 1 })).toBe("1 und {b}");
	});

	/*
	 * Ein Schlüssel auf "Forschen" ist immer die Fassung für Klasse 6 bis 8 eines anderen Schlüssels (alter.ts).
	 * Sonst setzte useT() ihn in der Darstellung "forschen" versehentlich an dessen Stelle.
	 */
	const tabelle: Record<string, { standard: string; einfach: string }> =
		strings;
	const forschenFassungen = Object.keys(strings).filter((k) =>
		k.endsWith("Forschen"),
	);
	it.each(forschenFassungen)(
		"%s gehört zu einem Grundschlüssel mit gleichen Platzhaltern",
		(schluessel) => {
			const grund = tabelle[schluessel.slice(0, -"Forschen".length)];
			expect(grund).toBeDefined();
			expect(platzhalter(tabelle[schluessel]?.standard ?? "")).toEqual(
				platzhalter(grund?.standard ?? ""),
			);
		},
	);

	it("hat Forschen-Fassungen für Doro und die kindlichen Beschriftungen", () => {
		// startDoroHallo hat keine: In "forschen" steht auf der Startseite keine Doro.
		for (const k of [
			"infoDoro",
			"nichtGefundenDoro",
			"losGehts",
			"startTitel",
		]) {
			expect(Object.keys(strings)).toContain(`${k}Forschen`);
		}
	});

	it("enthält die Kennzeichnung als Demonstrator", () => {
		expect(strings.kennzeichnung.standard).toContain(
			"kein Produkt der Auftraggeberin",
		);
		expect(strings.kennzeichnung.einfach).toContain(
			"kein Produkt der Auftraggeberin",
		);
	});
});

describe("teamnamen", () => {
	it("schlägt der Reihe nach vor und beginnt wieder von vorn", () => {
		expect(naechsterVorschlag("")).toBe(TEAMNAMEN_VORSCHLAEGE[0]);
		const [erster, zweiter] = TEAMNAMEN_VORSCHLAEGE;
		const letzter = TEAMNAMEN_VORSCHLAEGE.at(-1) ?? "";
		expect(naechsterVorschlag(erster ?? "")).toBe(zweiter);
		expect(naechsterVorschlag(letzter)).toBe(erster);
	});

	it('nimmt in der Darstellung "forschen" die sachlicheren Vorschläge', () => {
		expect(naechsterVorschlag("", TEAMNAMEN_VORSCHLAEGE_FORSCHEN)).toBe(
			TEAMNAMEN_VORSCHLAEGE_FORSCHEN[0],
		);
		// Ein Name aus der anderen Liste zählt wie kein Vorschlag: Es geht vorn los.
		expect(
			naechsterVorschlag(
				TEAMNAMEN_VORSCHLAEGE[2] ?? "",
				TEAMNAMEN_VORSCHLAEGE_FORSCHEN,
			),
		).toBe(TEAMNAMEN_VORSCHLAEGE_FORSCHEN[0]);
	});
});
