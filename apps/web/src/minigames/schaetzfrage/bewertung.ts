// Reine Logik der Schätzfrage: Eingabe lesen, auf den Bereich klemmen, Abstand und Stufe bestimmen.
import type { SchaetzfrageConfig } from "../../content/types";

type Bereich = Pick<SchaetzfrageConfig, "min" | "max" | "schritt">;

const PUNKTE: Record<Stufe, number> = { ganz_nah: 3, nah_dran: 2, weit_weg: 1 };

/** Anzahl der Nachkommastellen einer Zahl (für saubere Rundung bei Schritten wie 0,1). */
function nachkommastellen(zahl: number): number {
	const text = String(zahl);
	const punkt = text.indexOf(".");

	return punkt === -1 ? 0 : text.length - punkt - 1;
}

function rundeAuf(zahl: number, stellen: number): number {
	return Number(zahl.toFixed(stellen));
}

export type Stufe = "ganz_nah" | "nah_dran" | "weit_weg";

export interface Bewertung {
	/** Die gewertete Schätzung (geklemmt auf min bis max). */
	schaetzung: number;
	/** Betrag des Abstands zur Lösung. */
	abstand: number;
	stufe: Stufe;
	/** Nur intern (3, 2 oder 1), keine Rangliste. */
	punkte: number;
}

export function klemme(wert: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, wert));
}

/**
 * Bringt einen beliebigen Wert in den Bereich: auf das Schrittraster (ab min) runden, dann klemmen.
 * Nicht endliche Werte ergeben min.
 */
export function normalisiere(
	wert: number,
	{ min, max, schritt }: Bereich,
): number {
	if (!Number.isFinite(wert)) {
		return min;
	}

	const stellen = Math.max(nachkommastellen(min), nachkommastellen(schritt));
	const gerastert =
		schritt > 0 ? min + Math.round((wert - min) / schritt) * schritt : wert;

	return rundeAuf(klemme(gerastert, min, max), stellen);
}

/**
 * Liest den Text aus dem Zahlenfeld. Leer oder keine Zahl: null.
 * Ein Komma gilt als Dezimaltrennzeichen.
 */
export function leseEingabe(text: string): number | null {
	const sauber = text.trim().replace(",", ".");
	if (sauber === "") {
		return null;
	}

	const zahl = Number(sauber);

	return Number.isFinite(zahl) ? zahl : null;
}

/** Stufe zu einem Abstand. Genau auf der Grenze zählt die bessere Stufe. */
export function stufeFuer(
	abstand: number,
	stufen: SchaetzfrageConfig["stufen"],
): Stufe {
	if (abstand <= stufen.ganz_nah) {
		return "ganz_nah";
	}

	if (abstand <= stufen.nah_dran) {
		return "nah_dran";
	}

	return "weit_weg";
}

/**
 * Gemeinsamer Maßstab für Team und Lehrkraft: Im Zielbereich ist alles bis einschließlich `stufen.nah_dran`
 * aus den Inhalten, also "Ganz nah!" bzw. "Sehr genau" und "Nah dran!" bzw. "Gute Näherung".
 * Nur eine Schätzung außerhalb ("Noch weit weg." bzw. "Deutliche Abweichung") meldet die Schätzfrage als
 * Versuch, der noch nicht passte (E3 mit richtig = false).
 */
export function imZielbereich(stufe: Stufe): boolean {
	return stufe !== "weit_weg";
}

/** Bewertet eine Schätzung. Werte außerhalb von min bis max werden vorher geklemmt. */
export function bewerte(
	wert: number,
	config: Pick<
		SchaetzfrageConfig,
		"min" | "max" | "schritt" | "loesung" | "stufen"
	>,
): Bewertung {
	const schaetzung = normalisiere(wert, config);
	const stellen = Math.max(
		nachkommastellen(schaetzung),
		nachkommastellen(config.loesung),
	);
	const abstand = rundeAuf(Math.abs(schaetzung - config.loesung), stellen);
	const stufe = stufeFuer(abstand, config.stufen);

	return { schaetzung, abstand, stufe, punkte: PUNKTE[stufe] };
}

/** Zahl für die Anzeige: deutsches Komma, keine Tausenderpunkte (Jahreszahlen bleiben 1471). */
export function zahlText(zahl: number, einheit?: string): string {
	const text = String(zahl).replace(".", ",").replace("-", "\u2212");

	return einheit ? `${text} ${einheit}` : text;
}

/** Lage eines Werts auf dem Zeitstrahl, 0 (min) bis 1 (max). */
export function anteil(
	wert: number,
	{ min, max }: Pick<SchaetzfrageConfig, "min" | "max">,
): number {
	if (max <= min) {
		return 0;
	}

	return klemme((wert - min) / (max - min), 0, 1);
}

/**
 * Marken für den Zeitstrahl: runde Werte (1, 2 oder 5 mal eine Zehnerpotenz) mit 3 bis 6 Marken,
 * dazu immer min und max. Für 1300 bis 1700 sind das die Jahrhunderte 1300, 1400, 1500, 1600, 1700.
 */
export function marken({
	min,
	max,
}: Pick<SchaetzfrageConfig, "min" | "max">): number[] {
	if (!(max > min) || !Number.isFinite(min) || !Number.isFinite(max)) {
		return [min];
	}

	const spanne = max - min;
	const basis = 10 ** Math.floor(Math.log10(spanne));
	let abstand = basis;
	for (const faktor of [0.1, 0.2, 0.5, 1, 2, 5]) {
		abstand = basis * faktor;
		if (spanne / abstand <= 5) {
			break;
		}
	}

	const stellen = Math.max(0, -Math.floor(Math.log10(abstand)));
	const werte = new Set<number>([min]);
	for (let w = Math.ceil(min / abstand) * abstand; w < max; w += abstand) {
		const gerundet = rundeAuf(w, stellen);
		// Zu nah an min oder max (weniger als ein Drittel Abstand): weglassen, sonst überlappen die Beschriftungen.
		if (gerundet - min >= abstand / 3 && max - gerundet >= abstand / 3) {
			werte.add(gerundet);
		}
	}

	werte.add(max);

	return [...werte];
}
