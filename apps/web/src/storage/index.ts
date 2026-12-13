/*
 * Speicher auf dem Gerät: IndexedDB, Fallback localStorage, ohne Speicher läuft die App weiter.
 * Nichts verlässt das Gerät. Geladene Daten werden geprüft (validierung.ts), kaputte verworfen.
 *
 * Ablauf:
 * - speichern: zuerst IndexedDB. Klappt das, wird eine ältere Kopie in localStorage entfernt.
 *   Klappt es nicht, landet der Stand in localStorage.
 * - laden: Eine Kopie in localStorage gibt es nur, wenn das letzte Schreiben in IndexedDB scheiterte.
 *   Sie ist dann die neueste und hat Vorrang. Sonst gilt IndexedDB.
 * - datenLoeschen: entfernt die IndexedDB-Datenbank und alle Schlüssel des Demonstrators
 *   in localStorage und sessionStorage (auch Entwürfe wie den der Collage).
 * Alle Vorgänge laufen nacheinander, damit ein spätes Speichern nie ein Löschen überholt.
 */

import { idbAllesLoeschen, idbEntfernen, idbLesen, idbSchreiben } from "./idb";
import { pruefeStand } from "./validierung";

import type { GespeicherterStand, Speicher } from "./types";

/** Präfix aller Schlüssel des Demonstrators in localStorage und sessionStorage. "Daten löschen" entfernt sie alle. */
const SCHLUESSEL_PRAEFIX = "klassesachsen-demonstrator";
const STAND_SCHLUESSEL = `${SCHLUESSEL_PRAEFIX}:stand`;

function webStorage(art: "localStorage" | "sessionStorage"): Storage {
	// Schon der Zugriff auf window.localStorage kann eine SecurityError werfen.
	const ablage = (globalThis as Partial<Record<typeof art, Storage>>)[art];
	if (!ablage) {
		throw new Error(`${art} nicht verfügbar`);
	}

	return ablage;
}

function schluesselEntfernen(ablage: Storage): void {
	const weg: string[] = [];
	for (let i = 0; i < ablage.length; i++) {
		const s = ablage.key(i);
		if (s?.startsWith(SCHLUESSEL_PRAEFIX)) {
			weg.push(s);
		}
	}

	for (const s of weg) {
		ablage.removeItem(s);
	}
}

async function versuche<T>(
	aktion: () => Promise<T>,
): Promise<{ ok: true; wert: T } | { ok: false }> {
	try {
		return { ok: true, wert: await aktion() };
	} catch {
		return { ok: false };
	}
}

/** Führt `aktion` sofort aus und liefert das Ergebnis oder den Fehler als Promise. */
function alsPromise<T>(aktion: () => T): Promise<T> {
	return new Promise((resolve) => {
		resolve(aktion());
	});
}

/** Ein Ort, an dem der Stand liegen kann. Jede Methode darf ablehnen. */
export interface Ablage {
	lesen: () => Promise<unknown>;
	schreiben: (stand: GespeicherterStand) => Promise<void>;
	/** Entfernt nur den gespeicherten Stand. */
	entfernen: () => Promise<void>;
	/** Entfernt alles, was der Demonstrator hier abgelegt hat. */
	allesLoeschen: () => Promise<void>;
}

export const idbAblage: Ablage = {
	lesen: () => idbLesen(STAND_SCHLUESSEL),
	schreiben: (stand) => idbSchreiben(STAND_SCHLUESSEL, stand),
	entfernen: () => idbEntfernen(STAND_SCHLUESSEL),
	allesLoeschen: () => idbAllesLoeschen(),
};

export const lokalAblage: Ablage = {
	lesen: () =>
		alsPromise(() => {
			const ablage = webStorage("localStorage");
			const text = ablage.getItem(STAND_SCHLUESSEL);
			if (text === null) {
				return null;
			}

			try {
				return JSON.parse(text) as unknown;
			} catch {
				// Kein gültiges JSON: verwerfen.
				ablage.removeItem(STAND_SCHLUESSEL);

				return null;
			}
		}),
	schreiben: (stand) =>
		alsPromise(() => {
			webStorage("localStorage").setItem(
				STAND_SCHLUESSEL,
				JSON.stringify(stand),
			);
		}),
	entfernen: () =>
		alsPromise(() => {
			webStorage("localStorage").removeItem(STAND_SCHLUESSEL);
		}),
	allesLoeschen: () =>
		alsPromise(() => {
			let fehler: Error | null = null;
			for (const art of ["localStorage", "sessionStorage"] as const) {
				try {
					schluesselEntfernen(webStorage(art));
				} catch (e) {
					fehler ??= e instanceof Error ? e : new Error(String(e));
				}
			}

			if (fehler) {
				throw fehler;
			}
		}),
};

/** Baut einen Speicher aus zwei Ablagen. Exportiert für Tests; die App nutzt `speicher`. */
export function erstelleSpeicher(haupt: Ablage, ersatz: Ablage): Speicher {
	let kette: Promise<unknown> = Promise.resolve();
	function inReihe<T>(aktion: () => Promise<T>): Promise<T> {
		const ergebnis = kette.then(aktion, aktion);
		kette = ergebnis.catch(() => undefined);

		return ergebnis;
	}

	return {
		laden: () =>
			inReihe(async () => {
				const ausErsatz = await versuche(() => ersatz.lesen());
				if (
					ausErsatz.ok &&
					ausErsatz.wert !== null &&
					ausErsatz.wert !== undefined
				) {
					const stand = pruefeStand(ausErsatz.wert);
					if (stand) {
						return stand;
					}

					await versuche(() => ersatz.entfernen());
				}

				const ausHaupt = await versuche(() => haupt.lesen());
				if (
					!ausHaupt.ok ||
					ausHaupt.wert === null ||
					ausHaupt.wert === undefined
				) {
					return null;
				}

				const stand = pruefeStand(ausHaupt.wert);
				if (!stand) {
					await versuche(() => haupt.entfernen());
				}

				return stand;
			}),

		speichern: (stand) =>
			inReihe(async () => {
				const sauber = pruefeStand(stand);
				if (!sauber) {
					return;
				}

				if ((await versuche(() => haupt.schreiben(sauber))).ok) {
					await versuche(() => ersatz.entfernen());

					return;
				}

				// Kein IndexedDB: localStorage. Klappt auch das nicht, bleibt der Stand nur im Arbeitsspeicher.
				await versuche(() => ersatz.schreiben(sauber));
			}),

		datenLoeschen: () =>
			inReihe(async () => {
				await Promise.all([
					versuche(() => haupt.allesLoeschen()),
					versuche(() => ersatz.allesLoeschen()),
				]);
			}),
	};
}

export const speicher: Speicher = erstelleSpeicher(idbAblage, lokalAblage);

/** Löscht alle Daten auf dem Gerät. In der App über `useFortschritt().datenLoeschen()` aufrufen. */
export function datenLoeschen(): Promise<void> {
	return speicher.datenLoeschen();
}

export { SCHLUESSEL_PRAEFIX };
