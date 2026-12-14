import { describe, expect, it } from "vitest";

import { LEERER_FORTSCHRITT, STANDARD_EINSTELLUNGEN } from "./types";
import { MAX_TEAMNAME, pruefeStand } from "./validierung";

import type { GespeicherterStand } from "./types";

const gueltig: GespeicherterStand = {
	version: 1,
	fortschritt: {
		teamname: "Klasse 6b",
		erledigteStationen: [1, 3],
		items: ["baustein", "sanduhr"],
		collage: [
			{ id: "c1", itemId: "baustein", x: 40, y: 60, drehung: 15, groesse: 1.2 },
		],
		ergebnisse: {
			"1": { typ: "schaetzfrage", schaetzung: 1500 },
			"2": { typ: "puzzle", pruefungen: 3 },
			"3": { typ: "dilemma", option: "bewahren", begruendung: "versprechen" },
		},
	},
	einstellungen: {
		sprache: "einfach",
		kontrast: "hoch",
		vorlesen: true,
		altersstufe: "forschen",
		vorleseTempo: 1.2,
	},
};

describe("pruefeStand", () => {
	it("lässt einen gültigen Stand unverändert", () => {
		expect(pruefeStand(structuredClone(gueltig))).toEqual(gueltig);
	});

	it("verwirft Daten ohne passende Version oder Grundform", () => {
		for (const roh of [
			null,
			undefined,
			42,
			"text",
			[],
			{},
			{ version: 2, fortschritt: {}, einstellungen: {} },
		]) {
			expect(pruefeStand(roh)).toBeNull();
		}

		expect(pruefeStand({ version: 1 })).toBeNull();
		expect(pruefeStand({ ...gueltig, version: "1" })).toBeNull();
	});

	it("setzt kaputte Einstellungen auf den Standard", () => {
		const stand = pruefeStand({
			...gueltig,
			einstellungen: { sprache: "englisch", kontrast: 3, vorlesen: "ja" },
		});
		expect(stand?.einstellungen).toEqual(STANDARD_EINSTELLUNGEN);
		expect(stand?.fortschritt).toEqual(gueltig.fortschritt);
	});

	it("setzt einen fehlenden Fortschritt auf leer", () => {
		const stand = pruefeStand({
			version: 1,
			einstellungen: gueltig.einstellungen,
		});
		expect(stand?.fortschritt).toEqual(LEERER_FORTSCHRITT);
	});

	it("verwirft kaputte Listeneinträge und Doppelte", () => {
		const stand = pruefeStand({
			version: 1,
			fortschritt: {
				teamname: 7,
				erledigteStationen: [3, "zwei", 1, 1.5, -1, 0, 3],
				items: ["sanduhr", "", 5, null, "sanduhr"],
				collage: [
					{ id: "a", itemId: "baustein", x: 10, y: 10, drehung: 0, groesse: 1 },
					{ id: "a", itemId: "sanduhr", x: 20, y: 20, drehung: 0, groesse: 1 },
					{
						id: "b",
						itemId: "sanduhr",
						x: Number.NaN,
						y: 20,
						drehung: 0,
						groesse: 1,
					},
					{ id: "c", itemId: "sanduhr", x: 20, y: 20, drehung: 0, groesse: 0 },
					"kein Objekt",
				],
			},
			einstellungen: gueltig.einstellungen,
		});
		expect(stand?.fortschritt).toEqual({
			teamname: "",
			erledigteStationen: [1, 3],
			items: ["sanduhr"],
			collage: [
				{ id: "a", itemId: "baustein", x: 10, y: 10, drehung: 0, groesse: 1 },
			],
			ergebnisse: {},
		});
	});

	it("lässt ältere Stände ohne Ergebnisse gültig (dann leer)", () => {
		const { ergebnisse: _weg, ...alt } = gueltig.fortschritt;
		const stand = pruefeStand({ ...gueltig, fortschritt: alt });
		expect(stand?.fortschritt).toEqual({ ...alt, ergebnisse: {} });
	});

	it("verwirft kaputte Ergebnisse einzeln", () => {
		const stand = pruefeStand({
			...gueltig,
			fortschritt: {
				...gueltig.fortschritt,
				ergebnisse: {
					"1": { typ: "schaetzfrage", schaetzung: "1500" },
					"2": { typ: "puzzle", pruefungen: 0 },
					"3": { typ: "dilemma", option: "bewahren", begruendung: "" },
					"4": { typ: "puzzle", pruefungen: 1e9 },
					"5": { typ: "lootbox" },
					"6": "kein Objekt",
					"0": { typ: "puzzle", pruefungen: 1 },
					"01": { typ: "puzzle", pruefungen: 1 },
					zwei: { typ: "puzzle", pruefungen: 1 },
				},
			},
		});
		expect(stand?.fortschritt.ergebnisse).toEqual({
			"3": { typ: "dilemma", option: "bewahren" },
			"4": { typ: "puzzle", pruefungen: 1000 },
		});
		expect(
			pruefeStand({
				...gueltig,
				fortschritt: { ...gueltig.fortschritt, ergebnisse: [1, 2] },
			})?.fortschritt.ergebnisse,
		).toEqual({});
	});

	it("begrenzt Werte auf sinnvolle Bereiche", () => {
		const stand = pruefeStand({
			...gueltig,
			fortschritt: {
				...gueltig.fortschritt,
				teamname: "x".repeat(500),
				collage: [
					{
						id: "a",
						itemId: "baustein",
						x: -20,
						y: 250,
						drehung: -15,
						groesse: 99,
					},
				],
			},
		});
		expect(stand?.fortschritt.teamname).toHaveLength(MAX_TEAMNAME);
		expect(stand?.fortschritt.collage).toEqual([
			{ id: "a", itemId: "baustein", x: 0, y: 100, drehung: 345, groesse: 10 },
		]);
	});

	it("übernimmt keine fremden Felder", () => {
		const stand = pruefeStand({
			...gueltig,
			geheim: "x",
			fortschritt: { ...gueltig.fortschritt, extra: 1 },
		});
		expect(Object.keys(stand ?? {})).toEqual([
			"version",
			"fortschritt",
			"einstellungen",
		]);
		expect(Object.keys(stand?.fortschritt ?? {})).toEqual([
			"teamname",
			"erledigteStationen",
			"items",
			"collage",
			"ergebnisse",
		]);
	});
});
