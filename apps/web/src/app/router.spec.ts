import { describe, expect, it } from "vitest";

import { href, parseHash, routenSchluessel } from "./router";

describe("parseHash", () => {
	it.each([
		["", { name: "start" }],
		["#", { name: "start" }],
		["#/", { name: "start" }],
		["#/karte", { name: "karte" }],
		["#/karte/", { name: "karte" }],
		["#/album", { name: "album" }],
		["#/collage", { name: "collage" }],
		["#/fertig", { name: "fertig" }],
		["#/info", { name: "info" }],
		["#/ort/albrechtsburg", { name: "ort", ortId: "albrechtsburg" }],
		[
			"#/ort/albrechtsburg/station/2",
			{ name: "station", ortId: "albrechtsburg", nr: 2 },
		],
	])("%s", (hash, erwartet) => {
		expect(parseHash(hash)).toEqual(erwartet);
	});

	it.each([
		"#/gibtsnicht",
		"#/ort",
		"#/ort/albrechtsburg/station/0",
		"#/ort/albrechtsburg/station/x",
		"#inhalt",
	])("unbekannt: %s", (hash) => {
		expect(parseHash(hash).name).toBe("unbekannt");
	});
});

describe("href", () => {
	it("baut Links, die parseHash wieder versteht", () => {
		const routen = [
			{ name: "start" },
			{ name: "karte" },
			{ name: "ort", ortId: "albrechtsburg" },
			{ name: "station", ortId: "albrechtsburg", nr: 3 },
			{ name: "info" },
		] as const;
		for (const r of routen) {
			expect(parseHash(href(r))).toEqual(r);
		}
	});

	it("liefert eindeutige Schlüssel", () => {
		expect(routenSchluessel(parseHash("#/ort/a/station/1"))).not.toBe(
			routenSchluessel(parseHash("#/ort/a/station/2")),
		);
	});
});
