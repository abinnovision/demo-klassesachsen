import { describe, expect, it } from "vitest";

import { gewaehlteKlasse } from "./klassenwahlMerken";

describe("gewaehlteKlasse", () => {
	it("nach der Wahl auf der Startseite die gewählte Darstellung, sonst keine Klasse", () => {
		expect(gewaehlteKlasse("entdecken", true)).toBe("entdecken");
		expect(gewaehlteKlasse("forschen", true)).toBe("forschen");
		expect(gewaehlteKlasse("entdecken", false)).toBeNull();
	});

	it('"forschen" gilt wie auf der Startseite immer als Wahl', () => {
		expect(gewaehlteKlasse("forschen", false)).toBe("forschen");
	});

	it("ohne Speicher: keine Wahl gemerkt", () => {
		expect(gewaehlteKlasse("entdecken")).toBeNull();
	});
});
