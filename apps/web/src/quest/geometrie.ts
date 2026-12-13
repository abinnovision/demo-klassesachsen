function runde(n: number): number {
	return Math.round(n * 10) / 10;
}

/*
 * Geometrie der Sachsen-Karte: einfache lineare Projektion und ein selbst gezeichneter,
 * stark vereinfachter Umriss. Keine fremden Geodaten: Die Eckpunkte sind von Hand grob gesetzt
 * und sollen nur die Gestalt des Landes andeuten.
 */

/** Kartenrahmen in Grad: Sachsen reicht grob von 11,87 bis 15,04 Grad Ost und 50,17 bis 51,68 Grad Nord. */
export const RAHMEN = {
	lonMin: 11.87,
	lonMax: 15.04,
	latMin: 50.17,
	latMax: 51.68,
} as const;

/** Zeichenfläche in SVG-Einheiten (Seitenverhältnis ungefähr wie Sachsen in dieser Breite). */
export const BREITE = 400;

export const HOEHE = 300;

/** Rand um die Zeichenfläche, damit Marker und Beschriftungen nicht abgeschnitten werden. */
export const RAND = 16;

export interface Punkt {
	x: number;
	y: number;
}

/** Lineare Projektion: Längengrad nach rechts, Breitengrad nach oben (SVG-y wächst nach unten). */
export function projiziere(lon: number, lat: number): Punkt {
	const x = ((lon - RAHMEN.lonMin) / (RAHMEN.lonMax - RAHMEN.lonMin)) * BREITE;
	const y = ((RAHMEN.latMax - lat) / (RAHMEN.latMax - RAHMEN.latMin)) * HOEHE;

	return { x: runde(x), y: runde(y) };
}

/**
 * Grober Umriss im Uhrzeigersinn, beginnend im Norden. Jeder Punkt ist [Längengrad, Breitengrad].
 * Absichtlich vereinfacht: wenige Ecken, keine exakten Grenzen.
 */
export const UMRISS: readonly (readonly [number, number])[] = [
	[12.9, 51.68],
	[13.25, 51.6],
	[13.6, 51.48],
	[14.0, 51.5],
	[14.35, 51.56],
	[14.75, 51.58],
	[14.98, 51.4],
	[15.04, 51.24],
	[14.97, 51.05],
	[14.82, 50.87],
	[14.6, 50.92],
	[14.38, 51.03],
	[14.25, 50.88],
	[13.9, 50.78],
	[13.55, 50.7],
	[13.25, 50.58],
	[12.95, 50.42],
	[12.55, 50.4],
	[12.3, 50.2],
	[12.15, 50.17],
	[12.05, 50.3],
	[11.87, 50.45],
	[11.95, 50.6],
	[12.15, 50.72],
	[12.4, 50.82],
	[12.45, 51.0],
	[12.2, 51.1],
	[12.15, 51.32],
	[12.2, 51.48],
	[12.55, 51.58],
];

/** SVG-Pfad (d-Attribut) zu einer Liste von Punkten [lon, lat]. */
export function pfadAus(
	punkte: readonly (readonly [number, number])[],
): string {
	return (
		punkte
			.map(([lon, lat], i) => {
				const p = projiziere(lon, lat);

				return `${i === 0 ? "M" : "L"}${String(p.x)} ${String(p.y)}`;
			})
			.join(" ") + " Z"
	);
}

/**
 * Weicher SVG-Pfad durch die Punkte (Catmull-Rom als kubische Bézierkurven), damit Umriss und Fluss
 * gezeichnet wirken statt eckig. `geschlossen`: Pfad endet mit Z und läuft rund um.
 */
export function weicherPfadAus(
	punkte: readonly (readonly [number, number])[],
	geschlossen: boolean,
): string {
	const p = punkte.map(([lon, lat]) => projiziere(lon, lat));
	const n = p.length;
	if (n < 2) {
		return "";
	}

	const an = (i: number): Punkt => {
		if (geschlossen) {
			return p[((i % n) + n) % n] as Punkt;
		}

		return p[Math.min(Math.max(i, 0), n - 1)] as Punkt;
	};

	const erster = an(0);
	const teile = [`M${String(erster.x)} ${String(erster.y)}`];
	const ende = geschlossen ? n : n - 1;
	for (let i = 0; i < ende; i++) {
		const p0 = an(i - 1);
		const p1 = an(i);
		const p2 = an(i + 1);
		const p3 = an(i + 2);
		const c1 = {
			x: runde(p1.x + (p2.x - p0.x) / 6),
			y: runde(p1.y + (p2.y - p0.y) / 6),
		};
		const c2 = {
			x: runde(p2.x - (p3.x - p1.x) / 6),
			y: runde(p2.y - (p3.y - p1.y) / 6),
		};
		teile.push(
			`C${String(c1.x)} ${String(c1.y)} ${String(c2.x)} ${String(c2.y)} ${String(p2.x)} ${String(p2.y)}`,
		);
	}

	return teile.join(" ") + (geschlossen ? " Z" : "");
}

/**
 * Die Elbe, stark vereinfacht: Sie kommt im Südosten nach Sachsen, fließt nach Nordwesten
 * und dabei durch Meißen (der Punkt dort ist genau der Ort aus den Inhalten).
 * Anfang und Ende liegen etwas außerhalb des Umrisses, damit der Fluss aus dem Bild heraus fließt.
 */
export const ELBE: readonly (readonly [number, number])[] = [
	[14.36, 50.83],
	[14.22, 50.9],
	[14.05, 50.94],
	[13.92, 50.98],
	[13.78, 51.04],
	[13.64, 51.1],
	[13.471, 51.166],
	[13.36, 51.25],
	[13.25, 51.33],
	[13.13, 51.42],
	[13.04, 51.52],
	[12.97, 51.62],
	[12.9, 51.74],
];

/**
 * Dekorative "bald"-Orte: verschlossene Schatzkisten und eine Fahne. Ohne Ortsnamen:
 * Die Stellen sind frei gewählt und bezeichnen keinen bestimmten Ort.
 */
export const BALD_MARKER: readonly (Punkt & { art: "kiste" | "fahne" })[] = [
	{ x: 105, y: 178, art: "kiste" },
	{ x: 320, y: 100, art: "kiste" },
	{ x: 78, y: 78, art: "fahne" },
];

/** Gradnetz der Lagekarte (Darstellung "forschen"): volle Längengrade und halbe Breitengrade im Rahmen. */
export const GRADNETZ = {
	laengen: [12, 13, 14, 15].map((grad) => ({
		grad,
		x: projiziere(grad, RAHMEN.latMax).x,
	})),
	breiten: [51.5, 51, 50.5].map((grad) => ({
		grad,
		y: projiziere(RAHMEN.lonMin, grad).y,
	})),
} as const;

/** Hügel (Schmuck) entlang des Südrands, Breite in SVG-Einheiten. */
export const HUEGEL: readonly (Punkt & { breite: number })[] = [
	{ x: 92, y: 236, breite: 40 },
	{ x: 136, y: 226, breite: 46 },
	{ x: 178, y: 206, breite: 40 },
	{ x: 218, y: 186, breite: 44 },
	{ x: 258, y: 170, breite: 38 },
];

/** Bäume (Schmuck), jeweils Fußpunkt des Stamms. */
export const BAEUME: readonly Punkt[] = [
	{ x: 246, y: 66 },
	{ x: 262, y: 74 },
	{ x: 232, y: 78 },
	{ x: 332, y: 62 },
	{ x: 346, y: 72 },
	{ x: 122, y: 110 },
	{ x: 108, y: 120 },
	{ x: 300, y: 40 },
];
