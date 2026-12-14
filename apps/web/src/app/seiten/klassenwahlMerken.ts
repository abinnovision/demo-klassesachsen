/*
 * Merkt auf dem Gerät, dass das Team die Klasse auf der Startseite gewählt hat.
 * Vorher zeigt die Startseite eine neutrale Fassung ohne Doro (Jonas, 13, soll nicht zuerst
 * die verspielte Darstellung sehen). Nur ein Ja/Nein, keine personenbezogenen Daten.
 * Schlüssel mit dem Präfix des Demonstrators: "Daten löschen" entfernt ihn mit.
 *
 * Welche Klasse gewählt ist, steht in der Einstellung `altersstufe` ("entdecken" = Klasse 4 und 5,
 * "forschen" = Klasse 6 bis 8); die Startseite hakt genau diese Karte an. `gewaehlteKlasse()` liefert
 * sie nach derselben Regel für Urkunde, Forschungsbericht und Lehrkräfte-Ansicht.
 */
import { SCHLUESSEL_PRAEFIX } from "../../storage";
import { useEinstellungen } from "../zustand";

import type { Altersstufe } from "../../storage/types";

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

/**
 * Die auf der Startseite gewählte Klasse, wie die Startseite sie anhakt: nach einer Wahl die aktuelle
 * Darstellung; "forschen" gilt immer als Wahl (Standard ist "entdecken"). Ohne Wahl: null.
 */
export function gewaehlteKlasse(
	altersstufe: Altersstufe,
	gewaehlt: boolean = klasseGewaehltLesen(),
): Altersstufe | null {
	return gewaehlt || altersstufe === "forschen" ? altersstufe : null;
}

/** `gewaehlteKlasse()` mit der aktuellen Einstellung. */
export function useGewaehlteKlasse(): Altersstufe | null {
	return gewaehlteKlasse(useEinstellungen().einstellungen.altersstufe);
}
