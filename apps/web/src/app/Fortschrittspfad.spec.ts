import { describe, expect, it } from "vitest";

import { pfadZustaende } from "./Fortschrittspfad";
import { zinnenMauer } from "./illustrationen/BurgUeberDerElbe";

describe("pfadZustaende", () => {
	it("markiert ohne Fortschritt die erste Station als nächste", () => {
		expect(pfadZustaende([1, 2, 3], [], null)).toEqual([
			"naechste",
			"offen",
			"offen",
		]);
	});

	it("zählt erledigte Stationen und springt zur ersten offenen", () => {
		expect(pfadZustaende([1, 2, 3], [1, 3], null)).toEqual([
			"erledigt",
			"naechste",
			"erledigt",
		]);
	});

	it('auf einer Station ist genau diese "hier", auch wenn sie schon erledigt ist', () => {
		expect(pfadZustaende([1, 2, 3], [1, 2], 2)).toEqual([
			"erledigt",
			"hier",
			"offen",
		]);
	});

	it("alles erledigt: keine nächste Station", () => {
		expect(pfadZustaende([1, 2, 3], [1, 2, 3], null)).toEqual([
			"erledigt",
			"erledigt",
			"erledigt",
		]);
	});
});

describe("zinnenMauer", () => {
	it("baut eine geschlossene Mauer mit Zinnen", () => {
		const d = zinnenMauer({
			links: 0,
			rechts: 24,
			oben: 10,
			unten: 30,
			zinne: 8,
			hoehe: 4,
		});
		expect(d).toBe("M0 30 V6 H8 V10 H16 V6 H24 V30 Z");
	});
});
