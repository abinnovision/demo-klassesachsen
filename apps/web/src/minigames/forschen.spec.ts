// Texte der Darstellung "forschen" (Klasse 6 bis 8) in den drei Minigames und die Begründungen des Dilemmas.
import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../content/quest";
import { begruendungenFuer, dilemmaSchluessel } from "./dilemma/begruendungen";
import { dilemmaStrings, dt } from "./dilemma/strings";
import { puzzleStrings, puzzleText } from "./puzzle/strings";
import { schaetzfrageStrings, ts } from "./schaetzfrage/strings";

import type { Text } from "../content/types";

const tabellen: Record<string, Readonly<Record<string, Text>>> = {
	puzzle: puzzleStrings,
	schaetzfrage: schaetzfrageStrings,
	dilemma: dilemmaStrings,
};

const platzhalter = (s: string) =>
	[...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('fassungen "forschen" der Minigame-Texte', () => {
	for (const [name, tabelle] of Object.entries(tabellen)) {
		const forschen = Object.keys(tabelle).filter((k) => k.endsWith("Forschen"));

		it(`${name}: hat Fassungen für "forschen"`, () => {
			expect(forschen.length).toBeGreaterThan(0);
		});

		it.each(forschen)(
			`${name}: %s gehört zu einem Schlüssel und hat beide Sprachfassungen`,
			(schluessel) => {
				const basis = schluessel.slice(0, -"Forschen".length);
				expect(Object.keys(tabelle)).toContain(basis);
				const text = tabelle[schluessel] as Text;
				expect(text.standard.trim()).not.toBe("");
				expect(text.einfach.trim()).not.toBe("");
				expect(platzhalter(text.einfach)).toEqual(platzhalter(text.standard));
			},
		);

		it(`${name}: Doro spricht in "forschen" im Minigame nicht, also keine Doro-Fassungen dafür`, () => {
			expect(forschen.filter((k) => k.startsWith("doro"))).toEqual([]);
		});

		it(`${name}: keine langen Gedankenstriche und kein "Krah" in "forschen"`, () => {
			for (const k of forschen) {
				const text = tabelle[k] as Text;
				for (const s of [text.standard, text.einfach]) {
					expect(s).not.toContain(String.fromCharCode(0x2014));
					expect(s).not.toMatch(/krah/i);
				}
			}
		});
	}

	it('wählt die Fassung je Darstellung, "entdecken" bleibt unverändert', () => {
		expect(puzzleText("standard")("geloestTitel")).toBe(
			puzzleStrings.geloestTitel.standard,
		);
		expect(puzzleText("standard", "entdecken")("tipp")).toBe(
			puzzleStrings.tipp.standard,
		);
		expect(puzzleText("standard", "forschen")("tipp")).toBe(
			puzzleStrings.tippForschen.standard,
		);
		expect(puzzleText("standard", "forschen")("geloestTitel")).toBe(
			"Reihenfolge stimmt",
		);
		// Schlüssel ohne Fassung "forschen" bleiben gleich.
		expect(puzzleText("einfach", "forschen")("frueher")).toBe(
			puzzleStrings.frueher.einfach,
		);

		expect(ts({ schluessel: "tipp", sprache: "standard" })).toBe(
			schaetzfrageStrings.tipp.standard,
		);
		expect(
			ts({ schluessel: "tipp", sprache: "standard", alter: "forschen" }),
		).toBe(schaetzfrageStrings.tippForschen.standard);
		expect(
			ts({
				schluessel: "abstand",
				sprache: "standard",
				werte: { schaetzung: 1480, loesung: 1471, abstand: "9 Jahre" },
				alter: "forschen",
			}),
		).toBe("Eure Schätzung: 1480. Lösung: 1471. Abweichung: 9 Jahre.");

		expect(dt({ schluessel: "lageTitel", sprache: "standard" })).toBe(
			"Die Lage",
		);
		expect(
			dt({ schluessel: "lageTitel", sprache: "standard", alter: "forschen" }),
		).toBe("Ausgangslage");
	});

	it('nennt die Burg nicht als Reglerknopf in "forschen"', () => {
		const tipp = schaetzfrageStrings.tippForschen;
		expect(`${tipp.standard} ${tipp.einfach}`).not.toMatch(/Burg/);
	});

	it("nutzt keine Wörter, die laut Begriffstabelle nie vorkommen sollen", () => {
		for (const tabelle of Object.values(tabellen)) {
			for (const text of Object.values(tabelle)) {
				for (const s of [text.standard, text.einfach]) {
					expect(s).not.toMatch(
						/\b(Item|Gegenstand|Schatz|Sammelalbum|Mission|Abenteuer)\b/,
					);
				}
			}
		}
	});

	it('sagt "kein Richtig oder Falsch" im Dilemma nur an einer Stelle', () => {
		const treffer = Object.entries(dilemmaStrings).filter(
			([k, text]) =>
				!k.endsWith("Forschen") && /kein Richtig/i.test(text.standard),
		);
		expect(treffer.map(([k]) => k)).toEqual(["keinRichtigFalsch"]);
	});
});

describe("begründungen im Dilemma", () => {
	const station = albrechtsburg.stationen.find((s) => s.typ === "dilemma");
	if (!station) {
		throw new Error("Keine Dilemma-Station im Inhalt");
	}

	const begruendungen = begruendungenFuer(station.config);

	it("gibt es für das Dilemma der Albrechtsburg: drei bis vier, feste Reihenfolge, eindeutige Kennungen", () => {
		expect(dilemmaSchluessel(station.config)).toBe("bewahren|verraten");
		expect(begruendungen.length).toBeGreaterThanOrEqual(3);
		expect(begruendungen.length).toBeLessThanOrEqual(4);
		expect(new Set(begruendungen.map((b) => b.id)).size).toBe(
			begruendungen.length,
		);
		expect(begruendungenFuer(station.config)).toBe(begruendungen);
	});

	it.each(begruendungen.map((b) => [b.id, b] as const))(
		"%s hat beide Fassungen und ist als Vorschlag markiert",
		(_, b) => {
			expect(b.text.standard.trim()).not.toBe("");
			expect(b.text.einfach.trim()).not.toBe("");
			expect(b.pruefen).toBe(true);
			expect(b.id).toMatch(/^[a-z-]+$/);
		},
	);

	it("entfällt bei einem Dilemma ohne vorgegebene Begründungen", () => {
		const [a, b] = station.config.optionen;
		expect(begruendungenFuer({ optionen: [{ ...a, id: "x" }, b] })).toEqual([]);
	});
});
