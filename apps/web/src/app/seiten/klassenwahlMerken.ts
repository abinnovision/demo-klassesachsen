/*
 * Merkt auf dem Gerät, dass das Team die Klasse auf der Startseite gewählt hat.
 * Vorher zeigt die Startseite eine neutrale Fassung ohne Doro (Jonas, 13, soll nicht zuerst
 * die verspielte Darstellung sehen). Nur ein Ja/Nein, keine personenbezogenen Daten.
 * Schlüssel mit dem Präfix des Demonstrators: "Daten löschen" entfernt ihn mit.
 */
import { SCHLUESSEL_PRAEFIX } from "../../storage";

const SCHLUESSEL = `${SCHLUESSEL_PRAEFIX}:klasse-gewaehlt`;

export function klasseGewaehltLesen(): boolean {
	try {
		return (
			(globalThis as Partial<typeof globalThis>).localStorage?.getItem(
				SCHLUESSEL,
			) === "1"
		);
	} catch {
		return false;
	}
}

export function klasseGewaehltMerken(): void {
	try {
		(globalThis as Partial<typeof globalThis>).localStorage?.setItem(
			SCHLUESSEL,
			"1",
		);
	} catch {
		// ohne Speicher gilt die Wahl bis zum Neuladen
	}
}
