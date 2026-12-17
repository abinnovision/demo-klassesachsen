import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../../content/quest";
import {
	HILFE_AB_FEHLVERSUCHEN,
	hilfe,
	hilfeVerfuegbar,
	istGeloest,
	kurzfassung,
	anfang,
	pruefe,
	puzzleSchritt,
	startReihenfolge,
	startZustand,
	verschiebe,
	verschiebeUm,
	zielBeimZiehen,
} from "./logik";
import { puzzleStrings } from "./strings";

import type { PuzzleConfig } from "../../content/types";
import type { PuzzleZustand } from "./logik";

const richtig = ["a", "b", "c", "d"];
const config: PuzzleConfig = {
	karten: richtig.map((id) => ({ id, text: { standard: id, einfach: id } })),
	richtig,
	start: ["c", "a", "d", "b"],
};

describe("verschiebe", () => {
	it("legt eine Karte an die Zielposition und lässt die anderen in ihrer Reihenfolge", () => {
		expect(verschiebe(["a", "b", "c", "d"], "d", 1)).toEqual([
			"a",
			"d",
			"b",
			"c",
		]);
		expect(verschiebe(["a", "b", "c", "d"], "a", 2)).toEqual([
			"b",
			"c",
			"a",
			"d",
		]);
	});

	it("begrenzt die Zielposition auf die Liste", () => {
		expect(verschiebe(["a", "b", "c"], "b", -5)).toEqual(["b", "a", "c"]);
		expect(verschiebe(["a", "b", "c"], "b", 99)).toEqual(["a", "c", "b"]);
	});

	it("ändert die Eingabe nicht und ignoriert unbekannte Karten", () => {
		const liste = ["a", "b"];
		expect(verschiebe(liste, "x", 0)).toEqual(["a", "b"]);
		verschiebe(liste, "b", 0);
		expect(liste).toEqual(["a", "b"]);
	});

	it("verschiebt um einen Schritt nach oben und unten, am Rand bleibt alles gleich", () => {
		expect(verschiebeUm(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
		expect(verschiebeUm(["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
		expect(verschiebeUm(["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
		expect(verschiebeUm(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
	});
});

describe("pruefe", () => {
	it("markiert jede Position als richtig oder falsch", () => {
		expect(pruefe(["a", "c", "b", "d"], richtig)).toEqual([
			true,
			false,
			false,
			true,
		]);
		expect(istGeloest(["a", "c", "b", "d"], richtig)).toBe(false);
		expect(istGeloest(richtig, richtig)).toBe(true);
	});
});

describe("hilfe", () => {
	it("legt die erste falsche Karte richtig", () => {
		expect(hilfe(["c", "a", "d", "b"], richtig)).toEqual({
			reihenfolge: ["a", "c", "d", "b"],
			id: "a",
			position: 0,
		});
		expect(hilfe(["a", "c", "d", "b"], richtig)).toEqual({
			reihenfolge: ["a", "b", "c", "d"],
			id: "b",
			position: 1,
		});
	});

	it("liefert null, wenn alles richtig liegt", () => {
		expect(hilfe(richtig, richtig)).toBeNull();
	});

	it("löst jedes Puzzle in höchstens n - 1 Schritten", () => {
		let reihenfolge = ["d", "c", "b", "a"];
		let schritte = 0;
		for (
			let e = hilfe(reihenfolge, richtig);
			e;
			e = hilfe(reihenfolge, richtig)
		) {
			reihenfolge = e.reihenfolge;
			schritte += 1;
		}

		expect(reihenfolge).toEqual(richtig);
		expect(schritte).toBeLessThanOrEqual(richtig.length - 1);
	});
});

describe("puzzleSchritt", () => {
	const schritt = (z: PuzzleZustand, a: Parameters<typeof puzzleSchritt>[1]) =>
		puzzleSchritt(z, a, richtig);

	it("startet mit der festen Startreihenfolge aus den Inhalten", () => {
		expect(startZustand(config)).toEqual({
			reihenfolge: ["c", "a", "d", "b"],
			pruefung: null,
			fehlversuche: 0,
			geloest: false,
		});
	});

	it("nimmt die Reihenfolge der Karten, wenn die Startreihenfolge nicht passt", () => {
		expect(startReihenfolge({ ...config, start: ["a", "b"] })).toEqual(richtig);
	});

	it("zählt Fehlversuche und bietet erst nach zwei Fehlversuchen Hilfe an", () => {
		let z = startZustand(config);
		expect(hilfeVerfuegbar(z)).toBe(false);
		expect(schritt(z, { typ: "hilfe" })).toBe(z);
		z = schritt(z, { typ: "pruefen" });
		expect(z.pruefung).toEqual([false, false, false, false]);
		expect(z.fehlversuche).toBe(1);
		expect(hilfeVerfuegbar(z)).toBe(false);
		z = schritt(z, { typ: "pruefen" });
		expect(z.fehlversuche).toBe(HILFE_AB_FEHLVERSUCHEN);
		expect(hilfeVerfuegbar(z)).toBe(true);
		z = schritt(z, { typ: "hilfe" });
		expect(z.reihenfolge).toEqual(["a", "c", "d", "b"]);
		expect(z.pruefung).toBeNull();
	});

	it("verwirft die Markierungen nach dem Verschieben, aber nicht bei einem Schritt ohne Wirkung", () => {
		let z = schritt(startZustand(config), { typ: "pruefen" });
		expect(schritt(z, { typ: "verschieben", id: "c", nach: -1 })).toBe(z);
		z = schritt(z, { typ: "verschieben", id: "a", nach: 0 });
		expect(z.reihenfolge).toEqual(["a", "c", "d", "b"]);
		expect(z.pruefung).toBeNull();
	});

	it("ist nach richtigem Prüfen gelöst und nimmt danach keine Änderungen mehr an", () => {
		let z = startZustand({ ...config, start: richtig });
		z = schritt(z, { typ: "pruefen" });
		expect(z.geloest).toBe(true);
		expect(z.fehlversuche).toBe(0);
		expect(z.pruefung).toEqual([true, true, true, true]);
		expect(schritt(z, { typ: "verschieben", id: "a", nach: 3 })).toBe(z);
		expect(hilfeVerfuegbar(z)).toBe(false);
	});
});

describe("zielBeimZiehen", () => {
	it("zählt die anderen Karten, deren Mitte über dem Zeiger liegt", () => {
		const mitten = [50, 150, 250, 350];
		expect(zielBeimZiehen(mitten, 0, 10)).toBe(0);
		expect(zielBeimZiehen(mitten, 0, 160)).toBe(1);
		expect(zielBeimZiehen(mitten, 3, 10)).toBe(0);
		expect(zielBeimZiehen(mitten, 1, 400)).toBe(3);
		expect(zielBeimZiehen(mitten, 2, 240)).toBe(2);
	});
});

describe("inhalte und Beschriftungen", () => {
	it("die Puzzle-Station der Albrechtsburg ist lösbar und startet nicht gelöst", () => {
		const station = albrechtsburg.stationen.find((s) => s.typ === "puzzle");
		expect(station).toBeDefined();
		const c = station?.config as PuzzleConfig;
		expect([...c.richtig].sort()).toEqual(c.karten.map((k) => k.id).sort());
		expect(startReihenfolge(c)).toEqual(c.start);
		expect(istGeloest(c.start, c.richtig)).toBe(false);
	});

	it("jede Beschriftung hat beide Fassungen", () => {
		for (const eintrag of Object.values(puzzleStrings)) {
			expect(eintrag.standard.length).toBeGreaterThan(0);
			expect(eintrag.einfach.length).toBeGreaterThan(0);
		}
	});

	it("kürzt Satzzeichen am Ende für Ansagen", () => {
		expect(kurzfassung("Ein Satz. ")).toBe("Ein Satz");
		expect(kurzfassung("Heinrich I. baut")).toBe("Heinrich I. baut");
	});

	it("nimmt die ersten Wörter als kurzen Bezug für die Pfeilknöpfe", () => {
		expect(
			anfang(
				"August der Starke lässt im Schloss eine Porzellanmanufaktur einrichten.",
			),
		).toBe("August der Starke lässt");
		expect(anfang("Kurz.")).toBe("Kurz");
		expect(
			anfang("Das Schloss wird umgebaut, die Wände bekommen große Malereien."),
		).toBe("Das Schloss wird umgebaut");
		expect(anfang("Das Schloss wird umgebaut. Danach mehr.")).toBe(
			"Das Schloss wird umgebaut",
		);
		expect(anfang("  Zwei   Wörter ", 4)).toBe("Zwei Wörter");
	});
});
