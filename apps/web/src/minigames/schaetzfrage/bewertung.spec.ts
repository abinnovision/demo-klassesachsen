import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../../content/quest";
import {
	anteil,
	bewerte,
	imZielbereich,
	klemme,
	leseEingabe,
	marken,
	normalisiere,
	stufeFuer,
	zahlText,
} from "./bewertung";
import { schaetzfrageStrings, stufenText } from "./strings";

import type { SchaetzfrageConfig } from "../../content/types";

describe("zeitstrahl", () => {
	it("setzt für 1300 bis 1700 die Jahrhundert-Marken", () => {
		expect(marken({ min: 1300, max: 1700 })).toEqual([
			1300, 1400, 1500, 1600, 1700,
		]);
	});

	it("nimmt runde Abstände und immer min und max, ohne Marken zu dicht am Rand", () => {
		expect(marken({ min: 0, max: 2 })).toEqual([0, 0.5, 1, 1.5, 2]);
		expect(marken({ min: 1290, max: 1710 })).toEqual([
			1290, 1400, 1500, 1600, 1710,
		]);
		expect(marken({ min: 5, max: 5 })).toEqual([5]);
		for (const [min, max] of [
			[0, 7],
			[1, 1000],
			[1450, 1475],
		] as const) {
			const m = marken({ min, max });
			expect(m[0]).toBe(min);
			expect(m.at(-1)).toBe(max);
			expect(m.length).toBeGreaterThanOrEqual(2);
			expect(m.length).toBeLessThanOrEqual(7);
		}
	});

	it("rechnet die Lage auf dem Strahl von 0 bis 1", () => {
		expect(anteil(1300, { min: 1300, max: 1700 })).toBe(0);
		expect(anteil(1500, { min: 1300, max: 1700 })).toBe(0.5);
		expect(anteil(2000, { min: 1300, max: 1700 })).toBe(1);
		expect(anteil(3, { min: 3, max: 3 })).toBe(0);
	});
});

const config = {
	min: 1300,
	max: 1700,
	schritt: 1,
	loesung: 1471,
	stufen: { ganz_nah: 10, nah_dran: 50 },
};

describe("bewerte", () => {
	it("genau getroffen: Abstand 0, ganz nah, 3 Punkte", () => {
		expect(bewerte(1471, config)).toEqual({
			schaetzung: 1471,
			abstand: 0,
			stufe: "ganz_nah",
			punkte: 3,
		});
	});

	it("abstand ist der Betrag, egal ob darüber oder darunter", () => {
		expect(bewerte(1465, config).abstand).toBe(6);
		expect(bewerte(1477, config).abstand).toBe(6);
	});

	it('genau auf der Grenze "ganz nah" zählt noch als ganz nah', () => {
		expect(bewerte(1481, config)).toMatchObject({
			abstand: 10,
			stufe: "ganz_nah",
			punkte: 3,
		});
		expect(bewerte(1461, config)).toMatchObject({
			abstand: 10,
			stufe: "ganz_nah",
			punkte: 3,
		});
	});

	it('einen Schritt über "ganz nah" ist nah dran', () => {
		expect(bewerte(1482, config)).toMatchObject({
			abstand: 11,
			stufe: "nah_dran",
			punkte: 2,
		});
	});

	it('genau auf der Grenze "nah dran" zählt noch als nah dran', () => {
		expect(bewerte(1521, config)).toMatchObject({
			abstand: 50,
			stufe: "nah_dran",
			punkte: 2,
		});
		expect(bewerte(1421, config)).toMatchObject({
			abstand: 50,
			stufe: "nah_dran",
			punkte: 2,
		});
	});

	it('einen Schritt über "nah dran" ist noch weit weg', () => {
		expect(bewerte(1522, config)).toMatchObject({
			abstand: 51,
			stufe: "weit_weg",
			punkte: 1,
		});
		expect(bewerte(1500 + 200, config)).toMatchObject({
			stufe: "weit_weg",
			punkte: 1,
		});
	});

	it("werte außerhalb des Bereichs werden vor der Bewertung geklemmt", () => {
		expect(bewerte(14, config)).toMatchObject({
			schaetzung: 1300,
			abstand: 171,
			stufe: "weit_weg",
		});
		expect(bewerte(99999, config)).toMatchObject({
			schaetzung: 1700,
			abstand: 229,
			stufe: "weit_weg",
		});
		expect(bewerte(-5, config).schaetzung).toBe(1300);
	});

	it("werte zwischen den Schritten werden auf das Raster gerundet", () => {
		expect(bewerte(1470.6, config)).toMatchObject({
			schaetzung: 1471,
			abstand: 0,
		});
	});

	it("vergibt immer mindestens einen Punkt (nie verloren)", () => {
		for (let wert = config.min; wert <= config.max; wert += 7) {
			expect(bewerte(wert, config).punkte).toBeGreaterThanOrEqual(1);
		}
	});

	it("rechnet mit Dezimalschritten ohne Rundungsfehler", () => {
		const dezimal = {
			min: 0,
			max: 2,
			schritt: 0.1,
			loesung: 1.3,
			stufen: { ganz_nah: 0.2, nah_dran: 0.5 },
		};
		expect(bewerte(1.1, dezimal)).toMatchObject({
			schaetzung: 1.1,
			abstand: 0.2,
			stufe: "ganz_nah",
		});
		expect(bewerte(0.8, dezimal)).toMatchObject({
			schaetzung: 0.8,
			abstand: 0.5,
			stufe: "nah_dran",
		});
		expect(bewerte(0.7, dezimal)).toMatchObject({
			abstand: 0.6,
			stufe: "weit_weg",
		});
	});
});

describe("stufeFuer", () => {
	it("ordnet Abstände den drei Stufen zu", () => {
		const stufen = { ganz_nah: 10, nah_dran: 50 };
		expect(stufeFuer(0, stufen)).toBe("ganz_nah");
		expect(stufeFuer(10, stufen)).toBe("ganz_nah");
		expect(stufeFuer(10.5, stufen)).toBe("nah_dran");
		expect(stufeFuer(50, stufen)).toBe("nah_dran");
		expect(stufeFuer(50.5, stufen)).toBe("weit_weg");
	});
});

describe("imZielbereich (gemeinsamer Maßstab für Gruppe und Lehrkraft)", () => {
	it("alles bis einschließlich nah_dran ist im Zielbereich", () => {
		expect(imZielbereich("ganz_nah")).toBe(true);
		expect(imZielbereich("nah_dran")).toBe(true);
		expect(imZielbereich("weit_weg")).toBe(false);
	});

	it("die Worte der Gruppe passen zum Zielbereich", () => {
		const config = {
			min: 1300,
			max: 1700,
			schritt: 1,
			loesung: 1471,
			stufen: { ganz_nah: 10, nah_dran: 50 },
		};
		const b = bewerte(1500, config);
		expect(b.abstand).toBe(29);
		expect(imZielbereich(b.stufe)).toBe(true);
		expect(
			stufenText({ bewertung: b, sprache: "standard", alter: "forschen" }),
		).toBe("Gute Näherung");
		expect(stufenText({ bewertung: b, sprache: "standard" })).toBe("Nah dran!");
		const weit = bewerte(1522, config);
		expect(imZielbereich(weit.stufe)).toBe(false);
		expect(
			stufenText({ bewertung: weit, sprache: "standard", alter: "forschen" }),
		).toBe("Deutliche Abweichung");
		expect(
			stufenText({
				bewertung: bewerte(1471, config),
				sprache: "einfach",
				alter: "forschen",
			}),
		).toBe("Genau richtig");
	});
});

describe("klemme und normalisiere", () => {
	it("klemmt auf min und max", () => {
		expect(klemme(5, 10, 20)).toBe(10);
		expect(klemme(25, 10, 20)).toBe(20);
		expect(klemme(15, 10, 20)).toBe(15);
	});

	it("rastert ab min, nicht ab 0", () => {
		expect(normalisiere(14, { min: 3, max: 30, schritt: 5 })).toBe(13);
		expect(normalisiere(16, { min: 3, max: 30, schritt: 5 })).toBe(18);
	});

	it("bleibt im Bereich, auch wenn max nicht auf dem Raster liegt", () => {
		expect(normalisiere(1000, { min: 0, max: 7, schritt: 5 })).toBe(7);
	});

	it("macht aus nicht endlichen Werten min", () => {
		expect(normalisiere(Number.NaN, config)).toBe(1300);
		expect(normalisiere(Number.POSITIVE_INFINITY, config)).toBe(1300);
	});
});

describe("leseEingabe", () => {
	it("liest Zahlen, auch mit Komma", () => {
		expect(leseEingabe("1471")).toBe(1471);
		expect(leseEingabe(" 1471 ")).toBe(1471);
		expect(leseEingabe("1,5")).toBe(1.5);
	});

	it("gibt bei leerer oder ungültiger Eingabe null zurück", () => {
		expect(leseEingabe("")).toBeNull();
		expect(leseEingabe("   ")).toBeNull();
		expect(leseEingabe("abc")).toBeNull();
		expect(leseEingabe("-")).toBeNull();
	});

	it("lässt Zwischenzustände beim Tippen als Zahl durch (Klemmen erst später)", () => {
		expect(leseEingabe("14")).toBe(14);
	});
});

describe("zahlText", () => {
	it("zeigt Jahreszahlen ohne Tausenderpunkt und Dezimalzahlen mit Komma", () => {
		expect(zahlText(1471)).toBe("1471");
		expect(zahlText(1.5, "m")).toBe("1,5 m");
		expect(zahlText(12, "")).toBe("12");
	});
});

describe("inhalt und Beschriftungen", () => {
	it("die Schätzfrage der Albrechtsburg ist in sich stimmig", () => {
		const station = albrechtsburg.stationen.find(
			(s) => s.typ === "schaetzfrage",
		);
		expect(station).toBeDefined();
		const c = station?.config as SchaetzfrageConfig;
		expect(c.min).toBeLessThan(c.max);
		expect(c.schritt).toBeGreaterThan(0);
		expect(c.loesung).toBeGreaterThanOrEqual(c.min);
		expect(c.loesung).toBeLessThanOrEqual(c.max);
		expect(c.start).toBeGreaterThanOrEqual(c.min);
		expect(c.start).toBeLessThanOrEqual(c.max);
		expect(c.stufen.ganz_nah).toBeLessThanOrEqual(c.stufen.nah_dran);
		expect(normalisiere(c.start, c)).toBe(c.start);
	});

	it("jede eigene Beschriftung hat beide Fassungen", () => {
		for (const [schluessel, text] of Object.entries(schaetzfrageStrings)) {
			expect(text.standard, schluessel).not.toBe("");
			expect(text.einfach, schluessel).not.toBe("");
		}
	});
});
