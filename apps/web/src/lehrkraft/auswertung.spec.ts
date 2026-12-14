import { describe, expect, it } from "vitest";

import { strings } from "../app/strings";
import { albrechtsburg } from "../content/quest";
import { bewerte, imZielbereich } from "../minigames/schaetzfrage/bewertung";
import { stufenText } from "../minigames/schaetzfrage/strings";
import {
	auswerten,
	BEREICHE,
	F4_BEREICHE,
	STUFEN,
	stufenVorschlag,
} from "./auswertung";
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
import { BAUSTEINE, RASTER, STUFEN_NAME, TAXONOMIE } from "./raster";
import { lkStrings } from "./strings";
import {
	beobachtungen,
	entwurfErzeugen,
	gruendeText,
	mal,
	zielbereichTexte,
} from "./texte";

import type { Ereignis } from "../app/ereignisse";
import type { Sprache, Station } from "../content/types";
import type { Auswertung } from "./auswertung";

const STATIONEN = [1, 2, 3];
/** Station 3 der Albrechtsburg ist das Dilemma. */
const DILEMMA = albrechtsburg.stationen
	.filter((s) => s.typ === "dilemma")
	.map((s) => s.nr);
const SPRACHEN: Sprache[] = ["standard", "einfach"];
let t = Date.parse("2026-11-30T09:00:00Z");
const z = () => new Date((t += 60_000)).toISOString();

/** Die Schätzfrage der Quest, über den Minigame-Typ gefunden (nicht über die Nummer). */
function schaetzStation(): Extract<Station, { typ: "schaetzfrage" }> {
	const station = albrechtsburg.stationen.find(
		(s): s is Extract<Station, { typ: "schaetzfrage" }> =>
			s.typ === "schaetzfrage",
	);
	if (!station) {
		throw new Error("keine Schätzfrage in der Quest");
	}

	return station;
}

/** Verbotene Ausgaben nach G3: Noten, Punkte, Prozentwerte, Rangfolgen. */
const VERBOTEN =
	/%|prozent|punkt|\bnote|ziffernnote|\brang|platz \d|\d\.\s*platz|beste|schlechteste|sieger/i;

function alleTexte(a: Auswertung, sprache: Sprache): string[] {
	const b = beobachtungen(a, albrechtsburg, sprache);
	const v = stufenVorschlag(a);

	return [
		...b.teamleistung,
		...b.problemloesung,
		...b.beteiligung,
		...b.urteilskraft,
		...b.kontext,
		...BEREICHE.map((x) => gruendeText(v[x], sprache)),
		entwurfErzeugen({
			gruppe: "Eule",
			quest: albrechtsburg,
			vorschlag: v,
			wahl: {},
			sprache,
			datum: new Date("2026-12-01"),
		}),
	];
}

describe("auswerten", () => {
	it("ohne Ereignisse: alle Stationen offen, kein Vorschlag", () => {
		const a = auswerten([], STATIONEN);
		expect(a.stationen.map((s) => s.status)).toEqual([
			"offen",
			"offen",
			"offen",
		]);
		expect(a.aktuell).toBeNull();
		const v = stufenVorschlag(a);
		for (const b of BEREICHE) {
			expect(v[b].stufe).toBeNull();
		}

		expect(beobachtungen(a, albrechtsburg, "standard").teamleistung).toEqual(
			[],
		);
	});

	it("zählt Versuche, Fehlversuche, Hilfen, Wechsel, Eingaben je Rolle und Zeit je Station", () => {
		const e: Ereignis[] = [
			{ nr: "E1", typ: "station-beginn", station: 2, zeit: z() },
			{ nr: "E7", typ: "eingabe", station: 2, zeit: z(), rolle: "navigation" },
			{ nr: "E3", typ: "versuch", station: 2, zeit: z(), richtig: false },
			{
				nr: "E6",
				typ: "vorgehen-gewechselt",
				station: 2,
				zeit: z(),
				gewechselt: true,
			},
			{ nr: "E5", typ: "hilfe", station: 2, zeit: z(), art: "loesungshilfe" },
			{ nr: "E4", typ: "loesungsweg", station: 2, zeit: z(), weg: "ziehen" },
			{ nr: "E4", typ: "loesungsweg", station: 2, zeit: z(), weg: "knoepfe" },
			{ nr: "E7", typ: "eingabe", station: 2, zeit: z(), rolle: "ohne" },
			{ nr: "E3", typ: "versuch", station: 2, zeit: z(), richtig: true },
			{
				nr: "E2",
				typ: "station-ende",
				station: 2,
				zeit: z(),
				status: "abgeschlossen",
			},
			{ nr: "E9", typ: "aktive-zeit", station: 2, zeit: z(), sekunden: 300 },
			{ nr: "E10", typ: "verbindung", zeit: z(), online: false },
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
		];
		const a = auswerten(e, STATIONEN);
		// Das Puzzle ist Station 2, danach beginnt die Schätzfrage (Station 1).
		const s2 = a.stationen[1];
		expect(s2).toMatchObject({
			status: "abgeschlossen",
			versuche: 2,
			fehlversuche: 1,
			hilfen: 1,
			wechselJa: 1,
			wechselNein: 0,
			wege: ["ziehen", "knoepfe"],
			sekunden: 300,
		});
		expect(s2?.eingaben).toEqual({
			navigation: 1,
			protokoll: 0,
			recherche: 0,
			ohne: 1,
		});
		expect(a.stationen[0]?.status).toBe("laeuft");
		expect(a.aktuell).toEqual({ station: 1, status: "laeuft" });
		expect(a.offlinePhasen).toBe(1);
		expect(a.letzteSynchronisation).toBeNull();

		const b = beobachtungen(a, albrechtsburg, "standard");
		expect(b.problemloesung[0]).toBe(
			"Station 2 „Was geschah wann?“: Zweimal geprüft, davon einmal ohne passende Reihenfolge. Hilfe einmal genutzt. Beim nächsten Versuch einmal das Vorgehen gewechselt. Lösungswege: Ziehen, dann Knöpfe.",
		);
		expect(
			beobachtungen(a, albrechtsburg, "einfach").problemloesung[0],
		).toContain(
			"Zweimal geprüft, einmal hat die Reihenfolge noch nicht gepasst.",
		);
		expect(b.teamleistung).toContain(
			"Station 2 „Was geschah wann?“: abgeschlossen.",
		);
		expect(b.teamleistung).toContain(
			"Station 1 „Schätzt mal!“: in Bearbeitung.",
		);
		expect(b.beteiligung[0]).toContain("Navigation 1");
		expect(b.kontext[0]).toContain("etwa 5 Minuten");
	});

	it("ein späterer Abbruch macht einen Abschluss nicht ungeschehen, Wiederaufnahme wird beschrieben", () => {
		const e: Ereignis[] = [
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
			{
				nr: "E2",
				typ: "station-ende",
				station: 1,
				zeit: z(),
				status: "abgebrochen",
			},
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
		expect(a.stationen[0]?.abbrueche).toBe(2);
		expect(
			beobachtungen(a, albrechtsburg, "standard").teamleistung[0],
		).toContain("nach 2 Unterbrechungen wieder aufgenommen");
	});

	it("status einer Station neutral: abgeschlossen, unterbrochen, noch offen (E2)", () => {
		const e: Ereignis[] = [
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
			{
				nr: "E2",
				typ: "station-ende",
				station: 1,
				zeit: z(),
				status: "abgebrochen",
			},
		];
		const t = beobachtungen(
			auswerten(e, STATIONEN),
			albrechtsburg,
			"standard",
		).teamleistung;
		expect(t).toContain("Station 1 „Schätzt mal!“: unterbrochen.");
		expect(t).toContain("Station 2 „Was geschah wann?“: noch offen.");
		expect(t).toContain("0 von 3 Stationen abgeschlossen.");
	});

	it("schätzungen werden als abgegeben beschrieben, mit Zielbereich statt Fehlversuch", () => {
		const beginn: Ereignis = {
			nr: "E1",
			typ: "station-beginn",
			station: 1,
			zeit: z(),
		};
		const daneben: Ereignis = {
			nr: "E3",
			typ: "versuch",
			station: 1,
			zeit: z(),
			richtig: false,
		};
		const nah: Ereignis = {
			nr: "E3",
			typ: "versuch",
			station: 1,
			zeit: z(),
			richtig: true,
		};
		const e = [beginn, daneben, nah];
		const a = auswerten(e, STATIONEN);
		expect(beobachtungen(a, albrechtsburg, "standard").problemloesung[0]).toBe(
			"Station 1 „Schätzt mal!“: 2 Schätzungen abgegeben, davon 1 noch nicht im Zielbereich.",
		);
		const nurPassend = auswerten([beginn, nah], STATIONEN);
		expect(
			beobachtungen(nurPassend, albrechtsburg, "standard").problemloesung[0],
		).toBe(
			"Station 1 „Schätzt mal!“: Eine Schätzung abgegeben, im Zielbereich.",
		);
		expect(gruendeText(stufenVorschlag(a).problemloesung, "standard")).toBe(
			"Versuche, die noch nicht passten: 1",
		);
	});

	it("schätzfrage: Lehrkraft-Text und Text der Gruppe nutzen denselben Maßstab (Gute Näherung ist im Zielbereich)", () => {
		const station = schaetzStation();
		const { config } = station;
		const nrn = albrechtsburg.stationen.map((s) => s.nr);
		const textBei = (abstand: number, sprache: Sprache) => {
			// Schätzung unterhalb der Lösung, falls oberhalb nicht mehr im Bereich.
			const wert =
				config.loesung + abstand <= config.max
					? config.loesung + abstand
					: config.loesung - abstand;
			const bewertung = bewerte(wert, config);
			const e: Ereignis[] = [
				{ nr: "E1", typ: "station-beginn", station: station.nr, zeit: z() },
				{
					nr: "E3",
					typ: "versuch",
					station: station.nr,
					zeit: z(),
					// So meldet die Schätzfrage den Versuch (src/minigames/schaetzfrage/index.tsx).
					richtig: imZielbereich(bewertung.stufe),
				},
			];
			const lehrkraft = beobachtungen(auswerten(e, nrn), albrechtsburg, sprache)
				.problemloesung[0];

			return {
				lehrkraft: lehrkraft ?? "",
				entdecken: stufenText({ bewertung, sprache, alter: "entdecken" }),
				forschen: stufenText({ bewertung, sprache, alter: "forschen" }),
				fehlversuche: stufenVorschlag(auswerten(e, nrn)).problemloesung.gruende,
			};
		};

		// Das Beispiel aus der Rückmeldung: 29 Jahre Abstand.
		const beispiel = textBei(29, "standard");
		expect(beispiel.forschen).toBe("Gute Näherung");
		expect(beispiel.entdecken).toBe("Nah dran!");
		expect(beispiel.lehrkraft).toContain("im Zielbereich");
		expect(beispiel.lehrkraft).not.toContain("noch nicht");
		expect(beispiel.fehlversuche).toEqual([{ art: "ohneFehlversuch" }]);

		for (const sprache of SPRACHEN) {
			const ziel = lkStrings.schaetzungImZiel[sprache];
			const nicht = lkStrings.schaetzungNichtImZiel[sprache].replace(
				/^davon \{anzahl\} /,
				"",
			);
			const [zielbereich] = zielbereichTexte(albrechtsburg, sprache);
			// Im Zielbereich: "Ganz nah!"/"Sehr genau" und "Nah dran!"/"Gute Näherung", bis einschließlich nah_dran.
			for (const abstand of [
				config.stufen.ganz_nah,
				config.stufen.ganz_nah + 1,
				config.stufen.nah_dran,
			]) {
				const b = textBei(abstand, sprache);
				expect(b.lehrkraft, String(abstand)).toContain(ziel);
				expect(b.lehrkraft).not.toContain(nicht);
				// Die Erklärung für die Lehrkraft nennt genau die Worte, die die Gruppe sieht.
				expect(zielbereich).toContain(`„${b.entdecken}“`);
				expect(zielbereich).toContain(`„${b.forschen}“`);
			}

			expect(textBei(0, sprache).lehrkraft).toContain(ziel);
			const weit = textBei(config.stufen.nah_dran + 1, sprache);
			expect(weit.lehrkraft).toContain(nicht);
			expect(zielbereich).not.toContain(`„${weit.entdecken}“`);
			expect(zielbereich).not.toContain(`„${weit.forschen}“`);
		}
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
});

describe("taxonomie (LV 2.1)", () => {
	it("die Niveaustufen sind die fünf Stufen der Kompetenzstufen-Taxonomie, aufsteigend", () => {
		for (const sprache of SPRACHEN) {
			expect(STUFEN.map((s) => STUFEN_NAME[s][sprache])).toEqual([
				"Einblick gewinnen",
				"Kennen",
				"Anwenden",
				"Beurteilen / Sich positionieren",
				"Gestalten",
			]);
		}
	});

	it("das Raster hat die Zeilen aus F4 und zusätzlich Urteilskraft, jede Zelle ausformuliert", () => {
		expect(F4_BEREICHE).toEqual([
			"teamleistung",
			"problemloesung",
			"beteiligung",
		]);
		expect(BEREICHE).toEqual([
			"teamleistung",
			"problemloesung",
			"beteiligung",
			"urteilskraft",
		]);
		for (const b of BEREICHE) {
			for (const s of STUFEN) {
				for (const sprache of SPRACHEN) {
					expect(RASTER[b][s][sprache].length, `${b}/${s}`).toBeGreaterThan(20);
					expect(BAUSTEINE[b][s][sprache].length, `${b}/${s}`).toBeGreaterThan(
						20,
					);
				}
			}
		}
	});

	it("minigame-Formate sind Taxonomie-Stufen zugeordnet, das Dilemma dem Beurteilen", () => {
		expect(TAXONOMIE.dilemma).toBe("beurteilen");
		for (const s of Object.values(TAXONOMIE)) {
			expect(STUFEN).toContain(s);
		}
	});
});

describe("stufen-Vorschlag", () => {
	it("liefert für die Beispielgruppen nachvollziehbare Stufen", () => {
		const [eule, tuerkis, kompass] = beispielGruppen(
			Date.parse("2026-12-01T12:00:00Z"),
		);
		const v = (g: typeof eule) => {
			const x = stufenVorschlag(
				auswerten(g?.ereignisse ?? [], STATIONEN, DILEMMA),
			);

			return {
				t: x.teamleistung.stufe,
				p: x.problemloesung.stufe,
				b: x.beteiligung.stufe,
				u: x.urteilskraft.stufe,
			};
		};

		expect(v(eule)).toEqual({
			t: "gestalten",
			p: "anwenden",
			b: "gestalten",
			u: "anwenden",
		});
		expect(v(tuerkis)).toEqual({
			t: "anwenden",
			p: "gestalten",
			b: "anwenden",
			u: "gestalten",
		});
		expect(v(kompass)).toEqual({
			t: "kennen",
			p: "kennen",
			b: "anwenden",
			u: "einblick",
		});
	});

	it("ordnet typische Ereignisfolgen den Stufen zu", () => {
		const fall = (e: Ereignis[]) =>
			stufenVorschlag(auswerten(e, STATIONEN, DILEMMA));
		const b1: Ereignis = {
			nr: "E1",
			typ: "station-beginn",
			station: 1,
			zeit: z(),
		};
		const ab1: Ereignis = {
			nr: "E2",
			typ: "station-ende",
			station: 1,
			zeit: z(),
			status: "abgebrochen",
		};
		const ok1: Ereignis = {
			nr: "E2",
			typ: "station-ende",
			station: 1,
			zeit: z(),
			status: "abgeschlossen",
		};
		// Teamleistung
		expect(fall([b1]).teamleistung.stufe).toBe("einblick");
		expect(fall([b1, ok1]).teamleistung.stufe).toBe("anwenden");
		expect(
			fall([b1, ab1, { ...b1, zeit: z() }, { ...ok1, zeit: z() }]).teamleistung
				.stufe,
		).toBe("beurteilen");
		expect(
			fall([
				b1,
				ok1,
				{ nr: "E1", typ: "station-beginn", station: 2, zeit: z() },
				{
					nr: "E2",
					typ: "station-ende",
					station: 2,
					zeit: z(),
					status: "abgebrochen",
				},
			]).teamleistung.stufe,
		).toBe("kennen");
		// Beteiligung
		const eingabe = (
			rolle: "navigation" | "protokoll" | "recherche",
		): Ereignis => ({ nr: "E7", typ: "eingabe", station: 1, zeit: z(), rolle });
		const abst: Ereignis = {
			nr: "E8",
			typ: "gruppenentscheidung",
			station: 3,
			zeit: z(),
			art: "abstimmung",
		};
		expect(fall([eingabe("navigation")]).beteiligung.stufe).toBe("einblick");
		expect(
			fall([eingabe("navigation"), eingabe("protokoll")]).beteiligung.stufe,
		).toBe("kennen");
		expect(
			fall([eingabe("navigation"), eingabe("protokoll"), eingabe("recherche")])
				.beteiligung.stufe,
		).toBe("anwenden");
		expect(
			fall([
				eingabe("navigation"),
				eingabe("navigation"),
				eingabe("navigation"),
				eingabe("protokoll"),
				eingabe("recherche"),
				abst,
			]).beteiligung.stufe,
		).toBe("beurteilen");
		expect(
			fall([
				eingabe("navigation"),
				eingabe("protokoll"),
				eingabe("recherche"),
				abst,
			]).beteiligung.stufe,
		).toBe("gestalten");
	});

	it("problemlösung folgt dem Vorgehen (G4): Wechsel nach Fehlversuch wiegt mehr als die Zahl der Versuche", () => {
		const basis: Ereignis[] = [
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
			{ nr: "E3", typ: "versuch", station: 1, zeit: z(), richtig: false },
			{ nr: "E3", typ: "versuch", station: 1, zeit: z(), richtig: false },
			{ nr: "E3", typ: "versuch", station: 1, zeit: z(), richtig: true },
		];
		const ohneWechsel = stufenVorschlag(auswerten(basis, STATIONEN))
			.problemloesung.stufe;
		const mitWechsel = stufenVorschlag(
			auswerten(
				[
					...basis,
					{
						nr: "E6",
						typ: "vorgehen-gewechselt",
						station: 1,
						zeit: z(),
						gewechselt: true,
					},
				],
				STATIONEN,
			),
		).problemloesung.stufe;
		expect(ohneWechsel).toBe("einblick");
		expect(mitWechsel).toBe("beurteilen");
		const mitHilfe = stufenVorschlag(
			auswerten(
				[
					...basis,
					{
						nr: "E6",
						typ: "vorgehen-gewechselt",
						station: 1,
						zeit: z(),
						gewechselt: true,
					},
					{
						nr: "E5",
						typ: "hilfe",
						station: 1,
						zeit: z(),
						art: "loesungshilfe",
					},
				],
				STATIONEN,
			),
		).problemloesung.stufe;
		expect(mitHilfe).toBe("anwenden");
		const nurHilfe = stufenVorschlag(
			auswerten(
				[
					...basis,
					{
						nr: "E5",
						typ: "hilfe",
						station: 1,
						zeit: z(),
						art: "loesungshilfe",
					},
				],
				STATIONEN,
			),
		).problemloesung.stufe;
		expect(nurHilfe).toBe("kennen");
	});
});

describe("urteilskraft aus den Dilemma-Ereignissen (LV 2.1)", () => {
	const beginn3: Ereignis = {
		nr: "E1",
		typ: "station-beginn",
		station: 3,
		zeit: z(),
	};
	const option = (id: string): Ereignis => ({
		nr: "E4",
		typ: "loesungsweg",
		station: 3,
		zeit: z(),
		weg: id,
	});
	const begr = (id: string): Ereignis => ({
		nr: "E4",
		typ: "loesungsweg",
		station: 3,
		zeit: z(),
		weg: `begruendung-${id}`,
	});
	const abst: Ereignis = {
		nr: "E8",
		typ: "gruppenentscheidung",
		station: 3,
		zeit: z(),
		art: "abstimmung",
	};
	const entsch = (art: string): Ereignis => ({
		nr: "E8",
		typ: "gruppenentscheidung",
		station: 3,
		zeit: z(),
		art: `entscheidung-${art}`,
	});
	const stufe = (e: Ereignis[]) =>
		stufenVorschlag(auswerten(e, STATIONEN, DILEMMA)).urteilskraft.stufe;

	it("ohne Dilemma-Ereignisse kein Vorschlag, begonnen ohne Position: Einblick gewinnen", () => {
		expect(
			stufe([{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() }]),
		).toBeNull();
		expect(stufe([beginn3])).toBe("einblick");
		expect(stufe([beginn3, abst])).toBe("einblick");
	});

	it("position: Kennen; abgewogen (Abstimmung oder geänderte Wahl): Anwenden", () => {
		expect(stufe([beginn3, option("bewahren")])).toBe("kennen");
		expect(stufe([beginn3, abst, option("bewahren"), entsch("mehrheit")])).toBe(
			"anwenden",
		);
		expect(stufe([beginn3, option("bewahren"), option("verraten")])).toBe(
			"anwenden",
		);
		// Dieselbe Option zweimal ist keine geänderte Wahl.
		expect(stufe([beginn3, option("bewahren"), option("bewahren")])).toBe(
			"kennen",
		);
	});

	it("begründungen: Beurteilen / Sich positionieren, mehrere nach Abwägen: Gestalten", () => {
		expect(stufe([beginn3, option("bewahren"), begr("versprechen")])).toBe(
			"beurteilen",
		);
		expect(
			stufe([
				beginn3,
				option("bewahren"),
				begr("versprechen"),
				begr("werkstatt"),
			]),
		).toBe("beurteilen");
		expect(
			stufe([
				beginn3,
				abst,
				option("bewahren"),
				entsch("gegen-mehrheit"),
				begr("versprechen"),
				begr("werkstatt"),
			]),
		).toBe("gestalten");
		// Dieselbe Begründung doppelt zählt einmal.
		expect(
			stufe([
				beginn3,
				option("verraten"),
				option("bewahren"),
				begr("wissen"),
				begr("wissen"),
			]),
		).toBe("beurteilen");
	});

	it("welche Option gewählt wird, ändert den Vorschlag nicht (keine richtige oder falsche Seite)", () => {
		for (const folge of [
			(o: string) => [beginn3, option(o)],
			(o: string) => [beginn3, abst, option(o), entsch("mehrheit"), begr("a")],
			(o: string) => [
				beginn3,
				option(o),
				begr("a"),
				begr("b"),
				entsch("gleichstand"),
			],
		]) {
			const a = stufenVorschlag(
				auswerten(folge("bewahren"), STATIONEN, DILEMMA),
			).urteilskraft;
			const b = stufenVorschlag(
				auswerten(folge("verraten"), STATIONEN, DILEMMA),
			).urteilskraft;
			expect(a).toEqual(b);
		}
	});

	it("e4 an der Dilemma-Station zählt nicht als Lösungsweg der Problemlösung", () => {
		const a = auswerten(
			[
				beginn3,
				option("verraten"),
				option("bewahren"),
				begr("versprechen"),
				abst,
				entsch("mehrheit"),
			],
			STATIONEN,
			DILEMMA,
		);
		const s3 = a.stationen[2];
		expect(s3).toMatchObject({
			wege: [],
			optionen: ["verraten", "bewahren"],
			begruendungen: ["versprechen"],
			abstimmungen: 1,
		});
		expect(s3?.gemeinsam).toEqual(["mehrheit"]);
		expect(beobachtungen(a, albrechtsburg, "standard").problemloesung).toEqual(
			[],
		);
	});

	it("beschreibt die Beobachtung mit dem Text der Option aus dem Inhalt", () => {
		const a = auswerten(
			[
				beginn3,
				abst,
				option("verraten"),
				option("bewahren"),
				entsch("mehrheit"),
				begr("versprechen"),
			],
			STATIONEN,
			DILEMMA,
		);
		const [satz] = beobachtungen(a, albrechtsburg, "standard").urteilskraft;
		expect(satz).toBe(
			"Station 3 „Das Geheimnis des Porzellans“: Position gewählt: „Wir bewahren das Geheimnis“. Wahl einmal geändert. Nach einer Abstimmung entschieden (mit der Mehrheit der Handzeichen). Begründungen gewählt: 1.",
		);
		const v = stufenVorschlag(a).urteilskraft;
		expect(gruendeText(v, "standard")).toBe(
			"Position gewählt; Wahl nach dem Abwägen geändert: 1; nach einer Abstimmung entschieden: 1; Begründungen gewählt: 1",
		);
	});
});

/**
 * Wertende Wörter (Anlage 2, 1.2: kein Leistungsmess-, Prüfungs- oder Kontrollinstrument). Erlaubt nur im
 * Satz, der die Begriffe der Ausschreibung zitiert (woherBegriffe).
 */
const WERTEND =
	/fehler|fehlversuch|falsch|schlecht|gescheitert|abgebrochen|abbruch|abbrüche|abbricht|\bbricht\b/i;

describe("keine wertenden Wörter (Anlage 2, 1.2; G4)", () => {
	it("in Beobachtungen, Begründungen und Entwürfen aller Beispielgruppen, in beiden Sprachfassungen", () => {
		for (const g of beispielGruppen()) {
			const a = auswerten(g.ereignisse, STATIONEN, DILEMMA);
			for (const sprache of SPRACHEN) {
				for (const text of alleTexte(a, sprache)) {
					expect(text, text).not.toMatch(WERTEND);
				}
			}
		}
	});

	it("im Raster, in den Textbausteinen und in allen Beschriftungen außer dem Zitat der Ausschreibung", () => {
		const texte = [
			...BEREICHE.flatMap((b) =>
				STUFEN.flatMap((s) => [RASTER[b][s], BAUSTEINE[b][s]]),
			),
			...Object.entries(lkStrings)
				.filter(([k]) => k !== "woherBegriffe")
				.map(([, v]) => v),
		];
		for (const t of texte) {
			for (const sprache of SPRACHEN) {
				expect(t[sprache], t[sprache]).not.toMatch(WERTEND);
			}
		}
	});
});

describe("keine Noten, Punkte, Prozentwerte oder Rangfolgen (G3)", () => {
	it("in Beobachtungen, Begründungen und Entwürfen aller Beispielgruppen, in beiden Sprachfassungen", () => {
		for (const g of beispielGruppen()) {
			const a = auswerten(g.ereignisse, STATIONEN, DILEMMA);
			for (const sprache of SPRACHEN) {
				for (const text of alleTexte(a, sprache)) {
					expect(text, text).not.toMatch(VERBOTEN);
					expect(text).not.toContain("\u2014");
				}
			}
		}
	});

	it("im Raster, in den Textbausteinen und in allen Beschriftungen der Ansicht nur im Satz zur Abgrenzung", () => {
		const texte = [
			...BEREICHE.flatMap((b) =>
				STUFEN.flatMap((s) => [RASTER[b][s], BAUSTEINE[b][s]]),
			),
			...Object.entries(lkStrings)
				// Diese Sätze sagen ausdrücklich, dass es keine Noten, Punkte und Prozentwerte gibt.
				.filter(
					([k]) =>
						![
							"abgrenzungZeile",
							"woherAbgrenzung",
							"berichtText",
							"berichtFuss",
							"uebersichtText",
						].includes(k),
				)
				.map(([, v]) => v),
		];
		for (const t of texte) {
			for (const sprache of SPRACHEN) {
				expect(t[sprache], t[sprache]).not.toMatch(VERBOTEN);
				expect(t[sprache]).not.toContain("\u2014");
			}
		}
	});

	it("stufen sind benannt, nicht nummeriert", () => {
		for (const s of STUFEN) {
			expect(s).not.toMatch(/\d/);
			for (const sprache of SPRACHEN) {
				expect(STUFEN_NAME[s][sprache]).not.toMatch(/\d/);
			}
		}
	});

	it("der Vorschlag ist eine Stufe oder nichts, nie eine Zahl, auch für Urteilskraft", () => {
		for (const g of beispielGruppen()) {
			const v = stufenVorschlag(auswerten(g.ereignisse, STATIONEN, DILEMMA));
			for (const b of BEREICHE) {
				const s = v[b].stufe;
				expect(s === null || (STUFEN as readonly string[]).includes(s)).toBe(
					true,
				);
				expect(Object.keys(v[b]).sort()).toEqual(["gruende", "stufe"]);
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

	it("mal() schreibt kleine Zahlen aus", () => {
		expect(mal(1, "standard")).toBe("einmal");
		expect(mal(2, "einfach")).toBe("zweimal");
		expect(mal(5, "standard")).toBe("5-mal");
	});

	it("der Entwurf nennt Quest und Gruppe und übernimmt die Wahl der Lehrkraft", () => {
		const a = auswerten(
			beispielGruppen()[0]?.ereignisse ?? [],
			STATIONEN,
			DILEMMA,
		);
		const v = stufenVorschlag(a);
		const text = entwurfErzeugen({
			gruppe: "Eule",
			quest: albrechtsburg,
			vorschlag: v,
			wahl: { beteiligung: "keine", problemloesung: "einblick" },
			sprache: "standard",
			datum: new Date(),
		});
		expect(text).toContain("Albrechtsburg Meißen");
		expect(text).toContain("Die Gruppe Eule hat alle Stationen");
		expect(text).toContain(BAUSTEINE.problemloesung.einblick.standard);
		expect(text).not.toContain(BAUSTEINE.beteiligung.gestalten.standard);
		// Urteilskraft steht im Entwurf, als letzter Satz.
		expect(text.endsWith(BAUSTEINE.urteilskraft.anwenden.standard)).toBe(true);
		const mitWahl = entwurfErzeugen({
			gruppe: "Eule",
			quest: albrechtsburg,
			vorschlag: v,
			wahl: { urteilskraft: "gestalten" },
			sprache: "einfach",
			datum: new Date(),
		});
		expect(mitWahl).toContain(BAUSTEINE.urteilskraft.gestalten.einfach);
		expect(
			entwurfErzeugen({
				gruppe: "Igel",
				quest: albrechtsburg,
				vorschlag: stufenVorschlag(auswerten([], STATIONEN)),
				wahl: {},
				sprache: "einfach",
				datum: new Date(),
			}),
		).toBe("Für die Gruppe Igel gibt es noch keine Stufen.");
	});
});
