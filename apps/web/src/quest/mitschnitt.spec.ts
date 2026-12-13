import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ereignisseLesen, ereignisseLoeschen } from "../app/ereignisse";
import {
	mitschnittZuruecksetzen,
	stationAbschliessenMitschnitt,
	stationOeffnen,
	stationVerlassen,
} from "./mitschnitt";

const kurz = () =>
	ereignisseLesen().map((e) =>
		e.typ === "station-ende"
			? `${e.nr}:${String(e.station)}:${e.status}`
			: `${e.nr}:${String("station" in e ? e.station : "")}`,
	);

describe("mitschnitt der Station (E1, E2, E9)", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		ereignisseLoeschen();
		mitschnittZuruecksetzen();
	});
	afterEach(() => {
		mitschnittZuruecksetzen();
		vi.useRealTimers();
	});

	it("strictMode (einhängen, aushängen, einhängen) erfasst den Beginn nur einmal", () => {
		stationOeffnen(1);
		stationVerlassen(1);
		stationOeffnen(1);
		vi.runAllTimers();
		expect(kurz()).toEqual(["E1:1"]);
		stationAbschliessenMitschnitt(1);
		expect(kurz()).toEqual(["E1:1", "E2:1:abgeschlossen", "E9:1"]);
	});

	it("abschluss zählt nur einmal, auch wenn onFertig doppelt kommt; danach kein Abbruch beim Verlassen", () => {
		stationOeffnen(2);
		stationAbschliessenMitschnitt(2);
		stationAbschliessenMitschnitt(2);
		stationVerlassen(2);
		vi.runAllTimers();
		expect(kurz()).toEqual(["E1:2", "E2:2:abgeschlossen", "E9:2"]);
	});

	it('verlassen ohne Abschluss meldet "abgebrochen" nach einem Takt', () => {
		stationOeffnen(3);
		stationVerlassen(3);
		expect(kurz()).toEqual(["E1:3"]);
		vi.runAllTimers();
		expect(kurz()).toEqual(["E1:3", "E2:3:abgebrochen", "E9:3"]);
	});

	it("wechsel direkt zur nächsten Station bricht die alte ab und beginnt die neue", () => {
		stationOeffnen(1);
		stationVerlassen(1);
		stationOeffnen(2);
		vi.runAllTimers();
		expect(kurz()).toEqual(["E1:1", "E2:1:abgebrochen", "E9:1", "E1:2"]);
	});

	it("dieselbe Station nach dem Abschluss erneut öffnen beginnt einen neuen Besuch", () => {
		stationOeffnen(1);
		stationAbschliessenMitschnitt(1);
		stationVerlassen(1);
		stationOeffnen(1);
		vi.runAllTimers();
		expect(kurz().filter((e) => e.startsWith("E1"))).toEqual(["E1:1", "E1:1"]);
	});
});
