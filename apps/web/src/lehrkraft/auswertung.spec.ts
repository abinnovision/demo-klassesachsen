import { describe, expect, it } from "vitest";

import { strings } from "../app/strings";
import { auswerten } from "./auswertung";
import { beispielGruppen } from "./beispiele";
import {
	altersstufeFuer,
	bereinige,
	inKernzielgruppe,
	istVorschlag,
	LERNGRUPPE_ZUR_KLASSE,
	LERNGRUPPEN,
	VORSCHLAEGE,
	wirdErfasst,
} from "./gruppen";
import { lkStrings } from "./strings";
import { statusText } from "./texte";

import type { Ereignis } from "../app/ereignisse";
import type { Sprache } from "../content/types";

const STATIONEN = [1, 2, 3];
const SPRACHEN: Sprache[] = ["standard", "einfach"];
let t = Date.parse("2026-11-30T09:00:00Z");
const z = () => new Date((t += 60_000)).toISOString();

/** Verbotene Ausgaben: Noten, Punkte, Prozentwerte, Rangfolgen. */
const VERBOTEN =
	/%|prozent|punkt|\bnote|ziffernnote|\brang|platz \d|\d\.\s*platz|beste|schlechteste|sieger/i;

/** Wertende Wörter: Die Ansicht ist kein Mess-, Prüfungs- oder Kontrollinstrument. */
const WERTEND =
	/fehler|fehlversuch|falsch|schlecht|gescheitert|abgebrochen|abbruch|abbrüche|abbricht|\bbricht\b/i;

describe("auswerten", () => {
	it("ohne Ereignisse: alle Stationen offen, keine aktuelle Station", () => {
		const a = auswerten([], STATIONEN);
		expect(a.stationen.map((s) => s.status)).toEqual([
			"offen",
			"offen",
			"offen",
		]);
		expect(a.aktuell).toBeNull();
	});

	it("status je Station und aktuelle Station aus Beginn und Ende", () => {
		const e: Ereignis[] = [
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
			{ nr: "E3", typ: "versuch", station: 1, zeit: z(), richtig: false },
			{
				nr: "E2",
				typ: "station-ende",
				station: 1,
				zeit: z(),
				status: "abgeschlossen",
			},
			{ nr: "E1", typ: "station-beginn", station: 2, zeit: z() },
		];
		const a = auswerten(e, STATIONEN);
		expect(a.stationen.map((s) => s.status)).toEqual([
			"abgeschlossen",
			"laeuft",
			"offen",
		]);
		expect(a.aktuell).toEqual({ station: 2, status: "laeuft" });
		// Nur Status, keine Zählwerte.
		expect(Object.keys(a.stationen[0] ?? {}).sort()).toEqual(["nr", "status"]);
	});

	it("ein späterer Abbruch macht einen Abschluss nicht ungeschehen", () => {
		const e: Ereignis[] = [
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
			{
				nr: "E2",
				typ: "station-ende",
				station: 1,
				zeit: z(),
				status: "abgeschlossen",
			},
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
			{
				nr: "E2",
				typ: "station-ende",
				station: 1,
				zeit: z(),
				status: "abgebrochen",
			},
		];
		const a = auswerten(e, STATIONEN);
		expect(a.stationen[0]?.status).toBe("abgeschlossen");
		expect(a.aktuell).toEqual({ station: 1, status: "abgebrochen" });
	});

	it("wertet Ereignisse in zeitlicher Reihenfolge aus, auch wenn sie unsortiert ankommen", () => {
		const e: Ereignis[] = [
			{
				nr: "E2",
				typ: "station-ende",
				station: 1,
				zeit: "2026-11-30T10:05:00Z",
				status: "abgeschlossen",
			},
			{
				nr: "E1",
				typ: "station-beginn",
				station: 1,
				zeit: "2026-11-30T10:00:00Z",
			},
		];
		expect(auswerten(e, STATIONEN).stationen[0]?.status).toBe("abgeschlossen");
	});

	it("beispielgruppen ergeben einen Stand für jede Station", () => {
		for (const g of beispielGruppen()) {
			expect(auswerten(g.ereignisse, STATIONEN).stationen).toHaveLength(3);
		}
	});
});

describe("status neutral", () => {
	it("abgebrochen heißt in der Oberfläche unterbrochen", () => {
		expect(statusText("abgebrochen", "standard")).toBe("unterbrochen");
		expect(statusText("abgeschlossen", "standard")).toBe("abgeschlossen");
		expect(statusText("offen", "einfach")).toBe("noch offen");
	});
});

describe("keine wertenden Wörter, keine Noten, Punkte, Prozentwerte oder Rangfolgen", () => {
	it("in allen Beschriftungen der Ansicht, außer in Sätzen, die das ausdrücklich ausschließen", () => {
		// Diese Sätze sagen ausdrücklich, dass es keine Noten, Punkte und Prozentwerte oder keine Rangfolge gibt.
		const abgrenzung = new Set(["abgrenzungZeile", "uebersichtText"]);
		for (const [k, v] of Object.entries(lkStrings)) {
			for (const sprache of SPRACHEN) {
				expect(v[sprache], k).not.toContain("\u2014");
				if (abgrenzung.has(k)) {
					continue;
				}

				expect(v[sprache], k).not.toMatch(WERTEND);
				expect(v[sprache], k).not.toMatch(VERBOTEN);
			}
		}
	});
});

describe("keine Bewertung von Teamleistung, Problemlösung oder Urteilskraft (Bieterinformation 8)", () => {
	it("keine Kompetenzbereiche, Raster, Funktionsnummern oder Verweise auf Anlage 2", () => {
		const BEWERTUNG =
			/teamleistung|problemlösung|urteilskraft|kompetenz|niveau|verbaleinschätzung|auswertung|anlage 2|\bF[1-8]\b/i;
		for (const [k, v] of Object.entries(lkStrings)) {
			for (const sprache of SPRACHEN) {
				expect(v[sprache], k).not.toMatch(BEWERTUNG);
			}
		}
	});
});

describe("gruppen", () => {
	it("kernzielgruppe sind die Klassenstufen 4 bis 8", () => {
		expect(LERNGRUPPEN.filter(inKernzielgruppe)).toEqual([
			"k4-5",
			"k4",
			"k5",
			"k6-8",
			"k6",
			"k7",
			"k8",
		]);
		expect(inKernzielgruppe("")).toBe(false);
	});

	it("außerhalb der Kernzielgruppe wird nichts erfasst", () => {
		expect(
			wirdErfasst({ herkunft: "neu", lerngruppe: "k6", freigegeben: true }),
		).toBe(true);
		expect(
			wirdErfasst({ herkunft: "neu", lerngruppe: "k6", freigegeben: false }),
		).toBe(false);
		expect(
			wirdErfasst({ herkunft: "neu", lerngruppe: "k9plus", freigegeben: true }),
		).toBe(false);
		expect(
			wirdErfasst({ herkunft: "geraet", lerngruppe: "", freigegeben: true }),
		).toBe(true);
		expect(
			wirdErfasst({
				herkunft: "geraet",
				lerngruppe: "ausserschulisch",
				freigegeben: true,
			}),
		).toBe(false);
	});

	it("lerngruppe setzt die Darstellung: Klasse 4 und 5 Entdecken, 6 bis 8 Forschen, sonst unverändert", () => {
		expect(LERNGRUPPEN.map((l) => [l, altersstufeFuer(l)])).toEqual([
			["k1-3", null],
			["k4-5", "entdecken"],
			["k4", "entdecken"],
			["k5", "entdecken"],
			["k6-8", "forschen"],
			["k6", "forschen"],
			["k7", "forschen"],
			["k8", "forschen"],
			["k9plus", null],
			["ausserschulisch", null],
		]);
		expect(altersstufeFuer("")).toBeNull();
	});

	it("die Klassenwahl der Startseite entspricht einer Lerngruppe in der Kernzielgruppe mit derselben Darstellung", () => {
		for (const stufe of ["entdecken", "forschen"] as const) {
			const l = LERNGRUPPE_ZUR_KLASSE[stufe];
			expect(inKernzielgruppe(l)).toBe(true);
			expect(altersstufeFuer(l)).toBe(stufe);
			expect(
				wirdErfasst({ herkunft: "geraet", lerngruppe: l, freigegeben: true }),
			).toBe(true);
		}

		// Gleiche Worte wie die Karten der Klassenwahl ("Klasse 4 und 5", "Klasse 6 bis 8").
		expect(lkStrings["lg-k4-5"].einfach).toBe(strings.klasseKleinTitel.einfach);
		expect(lkStrings["lg-k6-8"].einfach).toBe(strings.klasseGrossTitel.einfach);
	});

	it("beispielgruppen haben plausible Klassenstufen in der Kernzielgruppe, beide Darstellungen kommen vor", () => {
		const gruppen = beispielGruppen();
		for (const g of gruppen) {
			expect(inKernzielgruppe(g.lerngruppe)).toBe(true);
		}

		expect(new Set(gruppen.map((g) => altersstufeFuer(g.lerngruppe)))).toEqual(
			new Set(["entdecken", "forschen"]),
		);
	});

	it("erkennt Vorschläge und freie Eingaben", () => {
		expect(istVorschlag("Eule")).toBe(true);
		expect(istVorschlag(" Türkis ")).toBe(true);
		expect(istVorschlag("Lilly und Ben")).toBe(false);
		expect(bereinige("  Gruppe   A ")).toBe("Gruppe A");
	});

	it("vorschlagsliste hat Tiere, Farben und Dinge, ohne doppelte Einträge", () => {
		expect(VORSCHLAEGE.map((v) => v.art)).toEqual(["tiere", "farben", "dinge"]);
		const alle = VORSCHLAEGE.flatMap((v) => v.namen.map((n) => n.standard));
		expect(new Set(alle).size).toBe(alle.length);
	});

	it("beispielgruppen tragen neutrale Bezeichnungen aus der Vorschlagsliste", () => {
		for (const g of beispielGruppen()) {
			expect(g.herkunft).toBe("beispiel");
			expect(istVorschlag(g.bezeichnung)).toBe(true);
		}
	});
});

describe("texte", () => {
	it("alle Beschriftungen haben beide Sprachfassungen", () => {
		for (const [k, v] of Object.entries(lkStrings)) {
			expect(v.standard, k).not.toBe("");
			expect(v.einfach, k).not.toBe("");
		}
	});
});
