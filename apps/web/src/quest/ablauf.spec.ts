import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../content/quest";
import { LEERER_FORTSCHRITT } from "../storage/types";
import { naechsteStation, zusammenfassen } from "./ablauf";

describe("naechsteStation", () => {
	it("führt von Station zu Station und endet nach der letzten", () => {
		expect(naechsteStation(albrechtsburg, 1)?.nr).toBe(2);
		expect(naechsteStation(albrechtsburg, 2)?.nr).toBe(3);
		expect(naechsteStation(albrechtsburg, 3)).toBeUndefined();
	});
});

describe("zusammenfassen", () => {
	it("ohne Fortschritt: nichts geschafft, kein Team", () => {
		const z = zusammenfassen(albrechtsburg, LEERER_FORTSCHRITT);
		expect(z.team).toBeNull();
		expect(z.erledigt).toBe(0);
		expect(z.gesamt).toBe(3);
		expect(z.items).toEqual([]);
		expect(z.stationen.map((s) => s.geschafft)).toEqual([false, false, false]);
	});

	it("nennt Team, geschaffte Stationen und Items in der Reihenfolge der Inhalte", () => {
		const z = zusammenfassen(albrechtsburg, {
			...LEERER_FORTSCHRITT,
			teamname: "  Klasse 6b ",
			erledigteStationen: [3, 1],
			items: ["porzellantasse", "baustein"],
		});
		expect(z.team).toBe("Klasse 6b");
		expect(z.erledigt).toBe(2);
		expect(z.stationen.map((s) => [s.station.nr, s.geschafft])).toEqual([
			[1, true],
			[2, false],
			[3, true],
		]);
		expect(z.items.map((i) => i.id)).toEqual(["baustein", "porzellantasse"]);
	});

	it("ein leerer Teamname zählt nicht", () => {
		expect(
			zusammenfassen(albrechtsburg, { ...LEERER_FORTSCHRITT, teamname: "   " })
				.team,
		).toBeNull();
	});

	it("jede Station vergibt ein Item, das es in den Inhalten gibt", () => {
		const ids = albrechtsburg.items.map((i) => i.id);
		for (const s of albrechtsburg.stationen) {
			expect(ids).toContain(s.item);
		}
	});
});
