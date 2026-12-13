/*
 * Beginn und Ende einer Station für den Mitschnitt (E1, E2, E9 aus src/app/ereignisse.ts).
 *
 * Die Station-Seite ruft stationOeffnen() beim Einhängen und stationVerlassen() beim Aushängen auf.
 * In der Entwicklung hängt React StrictMode jede Komponente einmal aus und sofort wieder ein. Damit dabei
 * weder ein zweites E1 noch ein falsches "abgebrochen" entsteht, wartet stationVerlassen() einen Takt:
 * Wird dieselbe Station im selben Takt wieder geöffnet, läuft sie einfach weiter.
 */
import { stationBeenden, stationBeginnen } from "../app/ereignisse";

/** Station, die wir begonnen und noch nicht beendet haben. */
let offen: number | null = null;
/** Geplanter Abbruch nach dem Aushängen, bis zum nächsten Takt. */
let geplant: { nr: number; timer: ReturnType<typeof setTimeout> } | null = null;

function abbruchAusfuehren(): void {
	if (geplant) {
		clearTimeout(geplant.timer);
	}

	geplant = null;
	if (offen !== null) {
		stationBeenden("abgebrochen");
	}

	offen = null;
}

/** E1, höchstens einmal je Besuch einer Station. */
export function stationOeffnen(nr: number): void {
	if (geplant) {
		const gleiche = geplant.nr === nr && offen === nr;
		clearTimeout(geplant.timer);
		geplant = null;
		if (gleiche) {
			// StrictMode: gleich wieder eingehängt, die Station läuft weiter.
			return;
		}

		abbruchAusfuehren();
	}

	if (offen === nr) {
		return;
	}

	if (offen !== null) {
		abbruchAusfuehren();
	}

	stationBeginnen(nr);
	offen = nr;
}

/** E2 "abgeschlossen" und E9, nach onFertig des Minigames. Mehrfacher Aufruf ist harmlos. */
export function stationAbschliessenMitschnitt(nr: number): void {
	if (offen !== nr) {
		return;
	}

	if (geplant) {
		clearTimeout(geplant.timer);
	}

	geplant = null;
	stationBeenden("abgeschlossen");
	offen = null;
}

/** Beim Aushängen: E2 "abgebrochen", falls die Station noch läuft (einen Takt verzögert, siehe oben). */
export function stationVerlassen(nr: number): void {
	if (offen !== nr) {
		return;
	}

	if (geplant) {
		clearTimeout(geplant.timer);
	}

	geplant = { nr, timer: setTimeout(abbruchAusfuehren, 0) };
}

/** Nur für Tests: Zustand zurücksetzen. */
export function mitschnittZuruecksetzen(): void {
	if (geplant) {
		clearTimeout(geplant.timer);
	}

	geplant = null;
	offen = null;
}
