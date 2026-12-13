import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	ereignisseLesen,
	ereignisseLoeschen,
	setzeRolle,
	stationBeginnen,
} from "../app/ereignisse";
import {
	dilemmaBeobachter,
	puzzleBeobachter,
	schaetzfrageBeobachter,
	VorgehenMerker,
	vorgehenGewechselt,
} from "./beobachtung";

import type { Ereignis } from "../app/ereignisse";

/** Ereignisse ohne Zeit und Station, damit die Erwartungen kurz bleiben. */
function kurz(): Array<Record<string, unknown>> {
	return ereignisseLesen()
		.filter((e) => e.nr !== "E1")
		.map((e: Ereignis) => {
			const {
				zeit: _zeit,
				station: _station,
				...rest
			} = e as Ereignis & { station?: number };

			return rest;
		});
}

beforeEach(() => {
	setzeRolle(null);
	ereignisseLoeschen();
});

describe('regel "Vorgehen gewechselt" (E6)', () => {
	const s = (weg: string, ziel: string) => ({ weg, ziel });

	it("gilt als gewechselt bei neuer Bedienart oder neuer Karte", () => {
		expect(vorgehenGewechselt([s("knoepfe", "a")], [s("ziehen", "a")])).toBe(
			true,
		);
		expect(vorgehenGewechselt([s("knoepfe", "a")], [s("knoepfe", "b")])).toBe(
			true,
		);
	});

	it("gilt als nicht gewechselt bei gleicher Bedienart und gleichen Karten oder ohne Schritte", () => {
		expect(
			vorgehenGewechselt(
				[s("knoepfe", "a"), s("ziehen", "b")],
				[s("ziehen", "a"), s("knoepfe", "b")],
			),
		).toBe(false);
		expect(vorgehenGewechselt([s("knoepfe", "a")], [])).toBe(false);
	});

	it("meldet erst nach einem Fehlversuch und vergleicht mit den Schritten davor", () => {
		const m = new VorgehenMerker();
		m.schritt(s("knoepfe", "a"));
		expect(m.versuch(false)).toBeNull();
		m.schritt(s("knoepfe", "a"));
		expect(m.versuch(false)).toBe(false);
		// Ohne Schritte bleibt der ältere Vergleich stehen.
		expect(m.versuch(false)).toBe(false);
		m.schritt(s("pfeiltasten", "a"));
		expect(m.versuch(true)).toBe(true);
		// Nach dem Lösen ist kein Fehlversuch mehr offen.
		expect(m.versuch(true)).toBeNull();
	});
});

describe("puzzle meldet E3 bis E7", () => {
	it("außerhalb einer Station wird nichts erfasst", () => {
		puzzleBeobachter().verschoben("knoepfe", "a");
		expect(ereignisseLesen()).toEqual([]);
	});

	it("verschieben, Fehlversuch, Wechsel, Hilfe, Lösung", () => {
		stationBeginnen(1);
		const b = puzzleBeobachter();
		b.verschoben("pfeiltasten", "burg");
		b.geprueft(false);
		b.verschoben("ziehen", "porzellan");
		b.hilfe("loesungshilfe");
		b.geprueft(true);
		expect(kurz()).toEqual([
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E4", typ: "loesungsweg", weg: "pfeiltasten" },
			{ nr: "E3", typ: "versuch", richtig: false },
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E4", typ: "loesungsweg", weg: "ziehen" },
			{ nr: "E5", typ: "hilfe", art: "loesungshilfe" },
			{ nr: "E6", typ: "vorgehen-gewechselt", gewechselt: true },
			{ nr: "E3", typ: "versuch", richtig: true },
		]);
	});
});

describe("schätzfrage meldet E3 bis E7", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	it("wertänderungen entprellt als eine Eingabe, Wechsel der Bedienart sofort", () => {
		stationBeginnen(2);
		const b = schaetzfrageBeobachter(700);
		b.geaendert("regler");
		b.geaendert("regler");
		vi.advanceTimersByTime(300);
		b.geaendert("regler");
		expect(kurz()).toEqual([]);
		vi.advanceTimersByTime(700);
		expect(kurz()).toEqual([
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E4", typ: "loesungsweg", weg: "regler" },
		]);
		ereignisseLoeschen();
		stationBeginnen(2);
		b.geaendert("regler");
		b.geaendert("zahlenfeld");
		expect(kurz().map((e) => e["weg"] ?? e["nr"])).toEqual(["E7", "regler"]);
	});

	it("abgeben meldet offene Eingabe, dann den Versuch; Hilfe als E5", () => {
		stationBeginnen(2);
		const b = schaetzfrageBeobachter(700);
		b.hilfe("hilfe-text");
		b.geaendert("zahlenfeld");
		b.abgegeben(true);
		vi.advanceTimersByTime(1000);
		expect(kurz()).toEqual([
			{ nr: "E5", typ: "hilfe", art: "hilfe-text" },
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E4", typ: "loesungsweg", weg: "zahlenfeld" },
			{ nr: "E3", typ: "versuch", richtig: true },
		]);
	});
});

describe("dilemma meldet E4, E7 und E8", () => {
	it("ohne Abstimmung nur Eingabe und gewählte Option", () => {
		stationBeginnen(3);
		dilemmaBeobachter().gewaehlt("bewahren", null);
		expect(kurz()).toEqual([
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E4", typ: "loesungsweg", weg: "bewahren" },
		]);
	});

	it("abstimmung: erstes Handzeichen meldet E8, Entscheidung danach ebenfalls", () => {
		stationBeginnen(3);
		const b = dilemmaBeobachter();
		b.handzeichen();
		b.handzeichen();
		b.gewaehlt("verraten", "entscheidung-gegen-mehrheit");
		b.handzeichen();
		expect(kurz()).toEqual([
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E8", typ: "gruppenentscheidung", art: "abstimmung" },
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E4", typ: "loesungsweg", weg: "verraten" },
			{
				nr: "E8",
				typ: "gruppenentscheidung",
				art: "entscheidung-gegen-mehrheit",
			},
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E8", typ: "gruppenentscheidung", art: "abstimmung" },
		]);
	});

	it('begründung ("forschen"): E8 begruendung und E4 begruendung-<id>', () => {
		stationBeginnen(3);
		const b = dilemmaBeobachter();
		b.gewaehlt("bewahren", null);
		b.begruendet("versprechen");
		expect(kurz()).toEqual([
			{ nr: "E7", typ: "eingabe", rolle: "ohne" },
			{ nr: "E4", typ: "loesungsweg", weg: "bewahren" },
			{ nr: "E8", typ: "gruppenentscheidung", art: "begruendung" },
			{ nr: "E4", typ: "loesungsweg", weg: "begruendung-versprechen" },
		]);
	});

	it("erfasst keine Namen oder Freitexte", () => {
		stationBeginnen(3);
		const b = dilemmaBeobachter();
		b.handzeichen();
		b.gewaehlt("bewahren", "entscheidung-mehrheit");
		b.begruendet("versprechen");
		const erlaubt = new Set([
			"nr",
			"typ",
			"zeit",
			"station",
			"rolle",
			"weg",
			"art",
		]);
		for (const e of ereignisseLesen()) {
			for (const feld of Object.keys(e)) {
				expect(erlaubt.has(feld), feld).toBe(true);
			}
		}
	});
});
