import { describe, expect, it } from "vitest";

import { albrechtsburg } from "../../content/quest";
import {
	abstimmungsStand,
	andereSeiteZeigen,
	ansageAndereSeite,
	ansageFolge,
	anzahl,
	begruenden,
	entscheidungNachAbstimmung,
	gewaehlteOption,
	kannBegruenden,
	kannWeiter,
	ohnePunkt,
	standText,
	START,
	STIMMEN_HOECHSTENS,
	stimmeAendern,
	waehlen,
} from "./logik";
import { dilemmaStrings, dt } from "./strings";

import type { DilemmaConfig } from "../../content/types";
import type { Stimmen } from "./logik";

const station = albrechtsburg.stationen.find((s) => s.typ === "dilemma");
if (!station) {
	throw new Error("Keine Dilemma-Station im Inhalt");
}

const config: DilemmaConfig = station.config;
const [erste, zweite] = config.optionen;

describe("abstimmung im Team", () => {
	const zaehle = (
		stimmen: Stimmen,
		id: string,
		mal: number,
		delta: 1 | -1 = 1,
	) => {
		let s = stimmen;
		for (let i = 0; i < mal; i++) {
			s = stimmeAendern({ stimmen: s, config, id, delta });
		}

		return s;
	};

	it("zählt Handzeichen je Option zwischen 0 und der Höchstzahl, unbekannte Optionen nicht", () => {
		let s: Stimmen = {};
		expect(stimmeAendern({ stimmen: s, config, id: erste.id, delta: -1 })).toBe(
			s,
		);
		expect(
			stimmeAendern({ stimmen: s, config, id: "gibt-es-nicht", delta: 1 }),
		).toBe(s);
		s = zaehle(s, erste.id, 3);
		expect(anzahl(s, erste.id)).toBe(3);
		expect(anzahl(s, zweite.id)).toBe(0);
		s = zaehle(s, erste.id, 1, -1);
		expect(anzahl(s, erste.id)).toBe(2);
		s = zaehle(s, zweite.id, STIMMEN_HOECHSTENS + 5);
		expect(anzahl(s, zweite.id)).toBe(STIMMEN_HOECHSTENS);
	});

	it("bestimmt den Stand: leer, Gleichstand oder Mehrheit", () => {
		expect(abstimmungsStand({}, config)).toEqual({ art: "leer" });
		expect(abstimmungsStand({ [erste.id]: 2, [zweite.id]: 2 }, config)).toEqual(
			{ art: "gleichstand", je: 2 },
		);
		expect(abstimmungsStand({ [erste.id]: 1, [zweite.id]: 4 }, config)).toEqual(
			{
				art: "mehrheit",
				fuer: zweite,
				mehr: 4,
				weniger: 1,
			},
		);
	});

	it("ordnet die Entscheidung der Abstimmung zu (für E8)", () => {
		const mehrheitErste = { [erste.id]: 3, [zweite.id]: 1 };
		expect(entscheidungNachAbstimmung(erste.id, {}, config)).toBeNull();
		expect(entscheidungNachAbstimmung(erste.id, mehrheitErste, config)).toBe(
			"entscheidung-mehrheit",
		);
		expect(entscheidungNachAbstimmung(zweite.id, mehrheitErste, config)).toBe(
			"entscheidung-gegen-mehrheit",
		);
		expect(
			entscheidungNachAbstimmung(
				zweite.id,
				{ [erste.id]: 1, [zweite.id]: 1 },
				config,
			),
		).toBe("entscheidung-gleichstand");
	});

	it("beschreibt den Stand in Worten, ohne Satzzeichen am Optionstext", () => {
		expect(standText({ art: "leer" }, "standard")).toBe("");
		expect(
			standText(
				abstimmungsStand({ [erste.id]: 3, [zweite.id]: 2 }, config),
				"standard",
			),
		).toBe(`Stand: 3 zu 2 für "${ohnePunkt(erste.text.standard)}".`);
		expect(standText({ art: "gleichstand", je: 2 }, "einfach")).toBe(
			"Gleich viele, je 2. Redet noch einmal.",
		);
	});
});

describe("dilemma-Ablauf", () => {
	it("beginnt ohne Wahl und ohne andere Seite", () => {
		expect(START).toEqual({
			wahl: null,
			andereSeiteOffen: false,
			begruendung: null,
		});
		expect(kannWeiter(START)).toBe(false);
	});

	it("nimmt nur Optionen aus der Konfiguration an", () => {
		expect(waehlen(START, config, "gibt-es-nicht")).toBe(START);
		expect(waehlen(START, config, erste.id).wahl).toBe(erste.id);
	});

	it("zeigt die andere Seite erst nach einer Wahl", () => {
		expect(andereSeiteZeigen(START)).toBe(START);
		const gewaehlt = waehlen(START, config, erste.id);
		expect(kannWeiter(gewaehlt)).toBe(false);
		const offen = andereSeiteZeigen(gewaehlt);
		expect(offen.andereSeiteOffen).toBe(true);
		expect(kannWeiter(offen)).toBe(true);
	});

	it("lässt die Wahl ändern, die andere Seite bleibt offen", () => {
		const offen = andereSeiteZeigen(waehlen(START, config, erste.id));
		const geaendert = waehlen(offen, config, zweite.id);
		expect(geaendert).toEqual({
			wahl: zweite.id,
			andereSeiteOffen: true,
			begruendung: null,
		});
		expect(gewaehlteOption(geaendert, config)).toBe(zweite);
		expect(kannWeiter(geaendert)).toBe(true);
	});

	it('begründung ("forschen"): erst nach Wahl und anderer Seite, nur vorgegebene, danach erst Weiter', () => {
		const ids = ["versprechen", "wissen-teilen"];
		const gewaehlt = waehlen(START, config, erste.id);
		expect(kannBegruenden(gewaehlt)).toBe(false);
		expect(begruenden(gewaehlt, ids, "versprechen")).toBe(gewaehlt);
		const offen = andereSeiteZeigen(gewaehlt);
		expect(kannBegruenden(offen)).toBe(true);
		expect(begruenden(offen, ids, "gibt-es-nicht")).toBe(offen);
		expect(kannWeiter(offen, true)).toBe(false);
		const begruendet = begruenden(offen, ids, "versprechen");
		expect(begruendet.begruendung).toBe("versprechen");
		expect(kannWeiter(begruendet, true)).toBe(true);
		// Andere Wahl: die Begründung bleibt stehen und kann geändert werden.
		const anders = waehlen(begruendet, config, zweite.id);
		expect(anders.begruendung).toBe("versprechen");
		expect(begruenden(anders, ids, "wissen-teilen").begruendung).toBe(
			"wissen-teilen",
		);
	});

	it("sagt Wahl und Folge in beiden Sprachfassungen an", () => {
		for (const sprache of ["standard", "einfach"] as const) {
			const ansage = ansageFolge(erste, sprache);
			expect(ansage).toContain(erste.text[sprache]);
			expect(ansage).toContain(erste.folge[sprache]);
			expect(ansageAndereSeite(config, sprache)).toContain(
				config.gegenposition[sprache],
			);
		}
	});
});

describe("dilemma-Beschriftungen", () => {
	const platzhalter = (s: string) =>
		[...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

	it.each(Object.entries(dilemmaStrings))(
		"%s hat beide Fassungen mit gleichen Platzhaltern",
		(_, text) => {
			expect(text.standard.trim()).not.toBe("");
			expect(text.einfach.trim()).not.toBe("");
			expect(platzhalter(text.einfach)).toEqual(platzhalter(text.standard));
		},
	);

	it("ersetzt Platzhalter", () => {
		expect(
			dt({
				schluessel: "ansageAndereSeite",
				sprache: "standard",
				werte: { text: "X" },
			}),
		).toBe("Die andere Seite: X");
	});
});
