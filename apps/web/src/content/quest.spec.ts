import Ajv2020 from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";

import schema from "../../content/schema/quest.schema.json";
import {
	albrechtsburg,
	itemNachId,
	questNachId,
	quests,
	stationNachNr,
} from "./quest";
import { MINIGAME_TYPEN } from "./types";

describe("inhalte", () => {
	const pruefe = new Ajv2020({ allErrors: true, strictTypes: false }).compile(
		schema,
	);

	it.each(quests.map((q) => [q.id, q] as const))(
		"%s entspricht dem Schema",
		(_, quest) => {
			const ok = pruefe(quest);
			expect(pruefe.errors ?? []).toEqual([]);
			expect(ok).toBe(true);
		},
	);

	it("jede Station vergibt ein vorhandenes Item und nutzt einen bekannten Minigame-Typ", () => {
		for (const station of albrechtsburg.stationen) {
			expect(itemNachId(albrechtsburg, station.item)).toBeDefined();
			expect(MINIGAME_TYPEN).toContain(station.typ);
		}
	});

	it("findet Quest und Stationen", () => {
		expect(questNachId("albrechtsburg")).toBe(albrechtsburg);
		expect(questNachId("gibtsnicht")).toBeUndefined();
		expect(stationNachNr(albrechtsburg, 1)?.typ).toBe("schaetzfrage");
		expect(stationNachNr(albrechtsburg, 2)?.typ).toBe("puzzle");
		expect(stationNachNr(albrechtsburg, 99)).toBeUndefined();
	});
});
