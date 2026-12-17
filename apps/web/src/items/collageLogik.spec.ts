import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../content/quest";
import {
	ART,
	bereinige,
	dateinamen,
	drehe,
	entferne,
	erstelleMetadaten,
	GROESSE_MAX,
	GROESSE_MIN,
	hinzufuegen,
	nachVorn,
	neueElementId,
	neueKennung,
	skaliere,
	verschiebe,
	verwendeteItems,
} from "./collageLogik";
import { collageSvg } from "./export";
import {
	HINTERGRUENDE,
	HINTERGRUND_IDS,
	STANDARD_HINTERGRUND,
} from "./hintergruende";
import { itemStrings } from "./strings";
import { hatSymbol, symbolMarkup } from "./symbole";

import type { CollageElement, Fortschritt } from "../storage/types";

const basis: CollageElement = {
	id: "baustein-1",
	itemId: "baustein",
	x: 50,
	y: 50,
	drehung: 0,
	groesse: 1,
};

const UUID =
	/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("collage: hinzufügen", () => {
	it("vergibt eindeutige IDs, auch für mehrfach gelegte Items", () => {
		let liste = hinzufuegen([], "baustein");
		liste = hinzufuegen(liste, "baustein");
		liste = hinzufuegen(liste, "sanduhr");
		expect(liste.map((e) => e.id)).toEqual([
			"baustein-1",
			"baustein-2",
			"sanduhr-1",
		]);
		expect(new Set(liste.map((e) => e.id)).size).toBe(3);
	});

	it("füllt Lücken bei den IDs", () => {
		const liste = [basis, { ...basis, id: "baustein-3" }];
		expect(neueElementId(liste, "baustein")).toBe("baustein-2");
	});

	it("legt neue Items versetzt, Drehung 0 und Größe 1", () => {
		const liste = hinzufuegen(hinzufuegen([], "baustein"), "sanduhr");
		expect(liste[0]).toMatchObject({ x: 30, y: 30, drehung: 0, groesse: 1 });
		expect(liste[1]).toMatchObject({ x: 50, y: 30 });
	});
});

describe("collage: verschieben", () => {
	it("verschiebt in 5-%-Schritten", () => {
		expect(verschiebe(basis, 1, 0)).toMatchObject({ x: 55, y: 50 });
		expect(verschiebe(basis, 0, -1)).toMatchObject({ x: 50, y: 45 });
	});

	it("bleibt in der Fläche (0 bis 100)", () => {
		expect(verschiebe({ ...basis, x: 2 }, -1, 0).x).toBe(0);
		expect(verschiebe({ ...basis, x: 0 }, -1, 0).x).toBe(0);
		expect(verschiebe({ ...basis, y: 98 }, 0, 1).y).toBe(100);
		expect(verschiebe({ ...basis, y: 100 }, 0, 1).y).toBe(100);
	});

	it("lässt das Original unverändert", () => {
		verschiebe(basis, 1, 1);
		expect(basis.x).toBe(50);
	});
});

describe("collage: drehen", () => {
	it("dreht in 15-Grad-Schritten", () => {
		expect(drehe(basis, 1).drehung).toBe(15);
		expect(drehe(drehe(basis, 1), 1).drehung).toBe(30);
	});

	it("bleibt zwischen 0 und 345 Grad", () => {
		expect(drehe(basis, -1).drehung).toBe(345);
		expect(drehe({ ...basis, drehung: 345 }, 1).drehung).toBe(0);
	});

	it("rastet krumme Werte auf 15 Grad ein", () => {
		expect(drehe({ ...basis, drehung: 7 }, 1).drehung).toBe(15);
	});
});

describe("collage: Größe", () => {
	it("ändert die Größe in Schritten von 0,25", () => {
		expect(skaliere(basis, 1).groesse).toBe(1.25);
		expect(skaliere(basis, -1).groesse).toBe(0.75);
	});

	it("hält die Grenzen ein", () => {
		expect(skaliere({ ...basis, groesse: GROESSE_MAX }, 1).groesse).toBe(
			GROESSE_MAX,
		);
		expect(skaliere({ ...basis, groesse: GROESSE_MIN }, -1).groesse).toBe(
			GROESSE_MIN,
		);
		let el = basis;
		for (let i = 0; i < 20; i++) {
			el = skaliere(el, 1);
		}

		expect(el.groesse).toBe(GROESSE_MAX);
	});
});

describe("collage: entfernen und Reihenfolge", () => {
	const liste = hinzufuegen(
		hinzufuegen(hinzufuegen([], "baustein"), "sanduhr"),
		"porzellantasse",
	);

	it("entfernt genau ein Element", () => {
		const rest = entferne(liste, "sanduhr-1");
		expect(rest.map((e) => e.id)).toEqual(["baustein-1", "porzellantasse-1"]);
		expect(entferne(liste, "gibtsnicht")).toEqual(liste);
	});

	it("holt ein Element nach vorn", () => {
		expect(nachVorn(liste, "baustein-1").map((e) => e.id)).toEqual([
			"sanduhr-1",
			"porzellantasse-1",
			"baustein-1",
		]);
	});

	it("nennt verwendete Items ohne Doppelte", () => {
		expect(verwendeteItems(hinzufuegen(liste, "baustein"))).toEqual([
			"baustein",
			"sanduhr",
			"porzellantasse",
		]);
	});

	it("bereinigt unbekannte Items und ungültige Werte", () => {
		const kaputt: CollageElement[] = [
			{ ...basis, x: 140, y: -3, drehung: 22, groesse: 9 },
			{ ...basis, id: "x-1", itemId: "gibtsnicht" },
			{ ...basis, id: "baustein-2", x: Number.NaN },
		];
		expect(bereinige(kaputt, hatSymbol)).toEqual([
			{ ...basis, x: 100, y: 0, drehung: 15, groesse: GROESSE_MAX },
		]);
	});
});

describe("export: Metadaten und Dateinamen", () => {
	const fortschritt: Fortschritt = {
		teamname: "Die Burgfüchse aus der 6b",
		erledigteStationen: [1, 2, 3],
		items: ["baustein", "sanduhr", "porzellantasse"],
		collage: hinzufuegen(hinzufuegen([], "baustein"), "porzellantasse"),
		ergebnisse: {},
	};
	const kennung = "3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b";
	const erstellt = new Date("2026-11-29T10:15:00.000Z");

	it("enthält Kennung, Zeit, Art und Items nach LV 4.4", () => {
		const m = erstelleMetadaten({
			elemente: fortschritt.collage,
			kennung,
			erstellt,
			vorschauFormat: "image/webp",
		});
		expect(m).toMatchObject({
			kennung,
			erstellt: "2026-11-29T10:15:00.000Z",
			art: ART,
			items: ["baustein", "porzellantasse"],
			bild: {
				datei: `bildbeitrag-${kennung}.png`,
				format: "image/png",
				breite: 2048,
				hoehe: 2048,
			},
			vorschau: {
				datei: `bildbeitrag-${kennung}-vorschau.webp`,
				format: "image/webp",
				breite: 512,
				hoehe: 512,
			},
		});
		expect(m.art).toBe("item-collage");
	});

	it("enthält keinen Teamnamen, weder in Metadaten noch in Dateinamen oder Bild", () => {
		const m = erstelleMetadaten({
			elemente: fortschritt.collage,
			kennung,
			erstellt,
			vorschauFormat: "image/webp",
		});
		const text =
			JSON.stringify(m) +
			JSON.stringify(dateinamen(kennung, "image/webp")) +
			collageSvg(fortschritt.collage);
		expect(text).not.toContain(fortschritt.teamname);
		expect(text).not.toContain("Burgfüchse");
		expect(Object.keys(m).sort()).toEqual([
			"art",
			"bild",
			"elemente",
			"erstellt",
			"hintergrund",
			"items",
			"kennung",
			"vorschau",
		]);
	});

	it("nennt das tatsächliche Format der Vorschau (Safari liefert oft PNG statt WebP)", () => {
		const m = erstelleMetadaten({
			elemente: fortschritt.collage,
			kennung,
			erstellt,
			vorschauFormat: "image/png",
		});
		expect(m.vorschau).toMatchObject({
			datei: `bildbeitrag-${kennung}-vorschau.png`,
			format: "image/png",
		});
	});

	it("erzeugt UUIDs, auch ohne crypto.randomUUID", () => {
		expect(neueKennung()).toMatch(UUID);
		const ohne: Pick<Crypto, "getRandomValues"> = {
			getRandomValues: (a) => crypto.getRandomValues(a),
		};
		expect(neueKennung(ohne)).toMatch(UUID);
		expect(neueKennung()).not.toBe(neueKennung());
	});
});

describe("export: SVG", () => {
	it("ist 2048 x 2048 groß und zeichnet jedes Element", () => {
		const liste = hinzufuegen(hinzufuegen([], "baustein"), "sanduhr");
		const svg = collageSvg(liste);
		expect(svg).toContain('width="2048" height="2048"');
		expect(svg.match(/<g transform="translate/g)).toHaveLength(2);
		expect(svg).not.toMatch(/<text|<image|href=/);
	});

	it("zeichnet den gewählten Hintergrund unter die Items", () => {
		const liste = hinzufuegen([], "baustein");
		for (const id of HINTERGRUND_IDS) {
			const svg = collageSvg(liste, 2048, id);
			expect(svg).toContain(
				`<rect width="2048" height="2048" fill="${HINTERGRUENDE[id].grundfarbe}"/>`,
			);
			expect(svg.indexOf("scale(")).toBeLessThan(svg.indexOf("translate("));
			expect(svg).not.toMatch(/<text|<image|href=/);
		}

		// Unbekannte Werte fallen auf den Standard zurück.
		expect(collageSvg(liste, 2048, "gibtsnicht")).toBe(
			collageSvg(liste, 2048, STANDARD_HINTERGRUND),
		);
	});

	it("nennt den Hintergrund in den Metadaten", () => {
		const m = erstelleMetadaten({
			elemente: hinzufuegen([], "sanduhr"),
			kennung: "k",
			erstellt: new Date(0),
			vorschauFormat: "image/png",
			hintergrund: "sternennacht",
		});
		expect(m.hintergrund).toBe("sternennacht");
	});
});

describe("symbole und Beschriftungen", () => {
	it("jedes Item aus den Inhalten hat ein eigenes Symbol", () => {
		for (const item of albrechtsburg.items) {
			expect(hatSymbol(item.id), item.id).toBe(true);
			expect(symbolMarkup(item.id)).toMatch(
				/^<(path|rect|polygon|ellipse|circle) /,
			);
			expect(symbolMarkup(item.id, "umriss")).toContain('fill="none"');
		}
	});

	const platzhalter = (s: string) =>
		[...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
	it.each(Object.entries(itemStrings))(
		"%s hat beide Fassungen mit gleichen Platzhaltern",
		(_, text) => {
			expect(text.standard.trim()).not.toBe("");
			expect(text.einfach.trim()).not.toBe("");
			expect(platzhalter(text.einfach)).toEqual(platzhalter(text.standard));
			expect(text.standard + text.einfach).not.toContain(
				String.fromCharCode(0x2014),
			);
		},
	);
});
