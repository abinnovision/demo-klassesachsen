import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../content/quest";
import { MINIGAME_TYPEN } from "../content/types";
import { questStrings } from "./strings";
import {
	ROLLEN,
	ROLLEN_AUFGABE,
	ROLLEN_NAME,
	rolleAmGeraet,
} from "./teamrollen";

describe("teamrollen", () => {
	it("die Rolle am Gerät wechselt reihum von Station zu Station", () => {
		expect([1, 2, 3, 4].map(rolleAmGeraet)).toEqual([
			"navigation",
			"protokoll",
			"recherche",
			"navigation",
		]);
		// Jede Station der Quest hat eine andere Rolle am Gerät.
		const rollen = albrechtsburg.stationen.map((s) => rolleAmGeraet(s.nr));
		expect(new Set(rollen).size).toBe(albrechtsburg.stationen.length);
	});

	it("jede Rolle hat für jede Art von Minigame einen Namen und eine Aufgabe in beiden Fassungen", () => {
		for (const rolle of ROLLEN) {
			expect(questStrings[ROLLEN_NAME[rolle]].standard).not.toBe("");
			for (const typ of MINIGAME_TYPEN) {
				const aufgabe = questStrings[ROLLEN_AUFGABE[typ][rolle]];
				expect(aufgabe.standard).not.toBe("");
				expect(aufgabe.einfach).not.toBe("");
			}
		}
	});

	it("die Aufgaben einer Art unterscheiden sich je Rolle", () => {
		for (const typ of MINIGAME_TYPEN) {
			const texte = ROLLEN.map(
				(r) => questStrings[ROLLEN_AUFGABE[typ][r]].standard,
			);
			expect(new Set(texte).size).toBe(ROLLEN.length);
		}
	});
});
