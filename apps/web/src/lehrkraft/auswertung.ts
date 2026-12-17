/*
 * Bearbeitungsstand einer Gruppe aus ihren Ereignissen (Stationsbeginn E1 und Stationsende E2),
 * für die Übersicht der Lehrkräfte-Ansicht.
 *
 * Eingabe ist immer die Ereignisliste einer Gruppe, es gibt keine Personen. Das Ergebnis enthält nur
 * den Status je Station und die aktuelle Station: keine Punkte, keine Prozentwerte, keine Rangfolge
 * und keine Bewertung.
 */

import type { Ereignis } from "../app/ereignisse";

export type StationStatus =
	"offen" | "laeuft" | "abgeschlossen" | "abgebrochen";

export interface StationAuswertung {
	nr: number;
	status: StationStatus;
}

export interface Auswertung {
	stationen: StationAuswertung[];
	/** Station des letzten E1/E2 und deren Status. */
	aktuell: { station: number; status: StationStatus } | null;
}

/** Wertet die Ereignisse einer Gruppe aus. `stationen`: Nummern der Stationen der Quest. */
export function auswerten(
	ereignisse: readonly Ereignis[],
	stationen: readonly number[],
): Auswertung {
	const sortiert = [...ereignisse].sort(
		(a, b) => Date.parse(a.zeit) - Date.parse(b.zeit),
	);
	const je = new Map<number, StationAuswertung>(
		stationen.map((nr) => [nr, { nr, status: "offen" }]),
	);
	const station = (nr: number) => {
		let s = je.get(nr);
		if (!s) {
			s = { nr, status: "offen" };
			je.set(nr, s);
		}

		return s;
	};

	let aktuell: Auswertung["aktuell"] = null;

	for (const e of sortiert) {
		if (e.typ === "station-beginn") {
			const s = station(e.station);
			// Eine schon abgeschlossene Station bleibt abgeschlossen, auch wenn die Gruppe sie erneut öffnet.
			if (s.status !== "abgeschlossen") {
				s.status = "laeuft";
			}

			aktuell = { station: e.station, status: "laeuft" };
		} else if (e.typ === "station-ende") {
			const s = station(e.station);
			// Ein späterer Abbruch macht einen früheren Abschluss nicht ungeschehen.
			if (s.status !== "abgeschlossen") {
				s.status = e.status;
			}

			aktuell = { station: e.station, status: e.status };
		}
	}

	return {
		stationen: [...je.values()].sort((a, b) => a.nr - b.nr),
		aktuell,
	};
}
