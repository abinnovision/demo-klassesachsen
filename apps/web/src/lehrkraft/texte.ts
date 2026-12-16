/*
 * Texte der Lehrkräfte-Ansicht aus Daten: Status einer Station und Zeitpunkt eines Bildbeitrags.
 * Reine Funktionen, damit die Tests sie ohne Oberfläche prüfen können.
 */

import { lk } from "./strings";

import type { Sprache } from "../content/types";
import type { StationStatus } from "./auswertung";
import type { LkSchluessel } from "./strings";

export function statusText(status: StationStatus, sprache: Sprache): string {
	const k: Record<StationStatus, LkSchluessel> = {
		offen: "statusOffen",
		laeuft: "statusLaeuft",
		abgeschlossen: "statusAbgeschlossen",
		// E2 "abgebrochen" heißt in der Oberfläche neutral "unterbrochen".
		abgebrochen: "statusUnterbrochen",
	};

	return lk(k[status], sprache);
}

export function zeitText(iso: string): string {
	const d = new Date(iso);
	const datum = d.toLocaleDateString("de-DE", {
		day: "numeric",
		month: "numeric",
		year: "numeric",
	});
	const uhr = d.toLocaleTimeString("de-DE", {
		hour: "2-digit",
		minute: "2-digit",
	});

	return `${datum}, ${uhr} Uhr`;
}
