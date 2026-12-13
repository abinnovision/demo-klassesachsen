import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../content/quest";
import {
	BALD_MARKER,
	BREITE,
	ELBE,
	HOEHE,
	pfadAus,
	projiziere,
	RAHMEN,
	UMRISS,
	weicherPfadAus,
} from "./geometrie";

describe("kartenprojektion", () => {
	it("legt die Ecken des Rahmens auf die Ecken der Zeichenfläche", () => {
		expect(projiziere(RAHMEN.lonMin, RAHMEN.latMax)).toEqual({ x: 0, y: 0 });
		expect(projiziere(RAHMEN.lonMax, RAHMEN.latMin)).toEqual({
			x: BREITE,
			y: HOEHE,
		});
	});

	it("setzt Meißen aus den Koordinaten der Inhalte ungefähr in die Mitte, etwas nördlich", () => {
		const { lon, lat } = albrechtsburg.ort.koordinaten;
		const p = projiziere(lon, lat);
		expect(p.x).toBeCloseTo(202, 0);
		expect(p.y).toBeCloseTo(102, 0);
	});

	it("der Umriss bleibt im Rahmen und ist geschlossen", () => {
		for (const [lon, lat] of UMRISS) {
			const p = projiziere(lon, lat);
			expect(p.x).toBeGreaterThanOrEqual(0);
			expect(p.x).toBeLessThanOrEqual(BREITE);
			expect(p.y).toBeGreaterThanOrEqual(0);
			expect(p.y).toBeLessThanOrEqual(HOEHE);
		}

		const d = pfadAus(UMRISS);
		expect(d.startsWith("M")).toBe(true);
		expect(d.endsWith("Z")).toBe(true);
	});

	it("die dekorativen Marker liegen nicht auf dem echten Ort", () => {
		const { lon, lat } = albrechtsburg.ort.koordinaten;
		const ort = projiziere(lon, lat);
		for (const p of BALD_MARKER) {
			expect(Math.hypot(p.x - ort.x, p.y - ort.y)).toBeGreaterThan(60);
		}
	});

	it("die Elbe fließt von Südosten nach Nordwesten durch Meißen", () => {
		const { lon, lat } = albrechtsburg.ort.koordinaten;
		expect(ELBE.some(([x, y]) => x === lon && y === lat)).toBe(true);
		const erster = ELBE[0] as readonly [number, number];
		const letzter = ELBE[ELBE.length - 1] as readonly [number, number];
		expect(erster[0]).toBeGreaterThan(letzter[0]);
		expect(erster[1]).toBeLessThan(letzter[1]);
	});

	it("der weiche Pfad ist geschlossen bzw. offen und endet am letzten Punkt", () => {
		expect(weicherPfadAus(UMRISS, true).endsWith("Z")).toBe(true);
		const fluss = weicherPfadAus(ELBE, false);
		const ende = ELBE[ELBE.length - 1] as readonly [number, number];
		const p = projiziere(ende[0], ende[1]);
		expect(fluss.endsWith(`${String(p.x)} ${String(p.y)}`)).toBe(true);
		expect(fluss.split("C")).toHaveLength(ELBE.length);
	});
});
