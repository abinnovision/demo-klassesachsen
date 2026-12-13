/*
 * Altersgerechte Darstellung (LV 4.2): eine App, zwei Darstellungen.
 * 'entdecken' (Klasse 4 und 5): verspielt, Doro als Begleiterin.
 * 'forschen' (Klasse 6 bis 8): sachlicher, Forschungsauftrag statt Quest-Abenteuer, Doro zurückhaltend.
 *
 * Texte: Zu jedem Schlüssel kann es eine Fassung `<schluessel>Forschen` geben (wieder mit standard und einfach).
 * `fuerAlter()` wählt sie, wenn die Darstellung "forschen" aktiv ist; sonst gilt der Schlüssel selbst.
 * Gestaltung: CSS über `:root[data-alter='forschen']` (setzt ZustandProvider am <html>).
 */
import { useEinstellungen } from "./zustand";

import type { Altersstufe } from "../storage/types";

export type { Altersstufe };

export function useAltersstufe(): Altersstufe {
	return useEinstellungen().einstellungen.altersstufe;
}

/** Schlüssel für die aktuelle Altersstufe: `<schluessel>Forschen`, wenn vorhanden und "forschen" aktiv ist. */
export function fuerAlter<K extends string>(
	tabelle: Record<K, unknown>,
	schluessel: K,
	alter: Altersstufe,
): K {
	if (alter !== "forschen") {
		return schluessel;
	}

	const forschen = `${schluessel}Forschen`;

	return forschen in tabelle ? (forschen as K) : schluessel;
}

/** Wählt einen Wert je Altersstufe, z. B. `jeNachAlter(alter, 'Urkunde', 'Forschungsbericht')`. */
export function jeNachAlter<T>(
	alter: Altersstufe,
	entdecken: T,
	forschen: T,
): T {
	return alter === "forschen" ? forschen : entdecken;
}
