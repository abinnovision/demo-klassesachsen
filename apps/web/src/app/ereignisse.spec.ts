import { beforeEach, describe, expect, it } from "vitest";

import {
	bildbeitraegeLesen,
	bildbeitragMerken,
	erfassungSetzen,
	ereignisseLesen,
	ereignisseLoeschen,
	freigabeSetzen,
	protokolliere,
	setzeRolle,
	stationBeenden,
	stationBeginnen,
} from "./ereignisse";

describe("ereignis-Mitschnitt (Anlage 2)", () => {
	beforeEach(() => {
		erfassungSetzen({ lerngruppe: "", aktiv: true });
		setzeRolle(null);
		ereignisseLoeschen();
	});

	it("erfasst außerhalb einer Station nichts", () => {
		protokolliere({ typ: "hilfe", art: "hinweis" });
		expect(ereignisseLesen()).toEqual([]);
	});

	it("erfasst Beginn, Meldungen, Ende und aktive Zeit einer Station", () => {
		stationBeginnen(2);
		setzeRolle("protokoll");
		protokolliere({ typ: "versuch", richtig: false });
		protokolliere({ typ: "eingabe" });
		stationBeenden("abgeschlossen");
		const e = ereignisseLesen();
		expect(e.map((x) => x.nr)).toEqual(["E1", "E3", "E7", "E2", "E9"]);
		expect(e.every((x) => !("station" in x) || x.station === 2)).toBe(true);
		expect(e.find((x) => x.typ === "eingabe")).toMatchObject({
			rolle: "protokoll",
		});
		expect(e.find((x) => x.typ === "station-ende")).toMatchObject({
			status: "abgeschlossen",
		});
	});

	it("beendet eine offene Station als abgebrochen, wenn die nächste beginnt", () => {
		stationBeginnen(1);
		stationBeginnen(2);
		expect(
			ereignisseLesen().find((x) => x.typ === "station-ende"),
		).toMatchObject({ station: 1, status: "abgebrochen" });
	});

	it("enthält keine personenbezogenen Felder", () => {
		stationBeginnen(1);
		protokolliere({ typ: "eingabe" });
		stationBeenden("abgeschlossen");
		const felder = new Set(ereignisseLesen().flatMap((x) => Object.keys(x)));
		for (const verboten of [
			"name",
			"person",
			"teamname",
			"gruppe",
			"lat",
			"lon",
			"geraet",
		]) {
			expect(felder.has(verboten)).toBe(false);
		}
	});

	it("merkt Bildbeiträge mit Freigabe offen und ändert die Freigabe", () => {
		bildbeitragMerken({
			kennung: "k1",
			erstellt: new Date().toISOString(),
			vorschau: "data:,",
			items: ["sanduhr"],
		});
		expect(bildbeitraegeLesen()[0]?.freigabe).toBe("offen");
		freigabeSetzen("k1", "freigegeben");
		expect(bildbeitraegeLesen()[0]?.freigabe).toBe("freigegeben");
		ereignisseLoeschen();
		expect(bildbeitraegeLesen()).toEqual([]);
	});

	it("erfasst außerhalb der Kernzielgruppe gar nichts", () => {
		erfassungSetzen({ lerngruppe: "k9plus", aktiv: false });
		stationBeginnen(1);
		protokolliere({ typ: "eingabe" });
		stationBeenden("abgeschlossen");
		expect(ereignisseLesen()).toEqual([]);
	});
});
