import { describe, expect, it } from "vitest";

import { fuerAlter, jeNachAlter } from "./alter";

describe("altersstufe", () => {
	const tabelle = { gruss: 1, grussForschen: 2, nurEins: 3 };
	it('nimmt die Forschen-Fassung nur, wenn es sie gibt und "forschen" aktiv ist', () => {
		expect(fuerAlter(tabelle, "gruss", "forschen")).toBe("grussForschen");
		expect(fuerAlter(tabelle, "gruss", "entdecken")).toBe("gruss");
		expect(fuerAlter(tabelle, "nurEins", "forschen")).toBe("nurEins");
	});
	it("wählt Werte je Altersstufe", () => {
		expect(jeNachAlter("forschen", "a", "b")).toBe("b");
		expect(jeNachAlter("entdecken", "a", "b")).toBe("a");
	});
});
