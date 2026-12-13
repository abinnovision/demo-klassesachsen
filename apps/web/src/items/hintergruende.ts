/*
 * Hintergründe der Collage als eigene SVG-Szenen (CC BY-SA 4.0, siehe CONTENT-LICENSE).
 * Nur Formen, keine Fakten: eine Flusslandschaft, ein Burghof, eine Sternennacht und ein leeres Blatt,
 * dazu für die Darstellung "forschen" zwei schlichte Varianten (Rasterpapier und Grafik).
 * Eine Quelle für die Ansicht (HintergrundBild) und das Rendern ins Canvas beim Export (export.ts).
 */
import { SCHLUESSEL_PRAEFIX } from "../storage";

import type { Form } from "./symbole";

/** Kantenlänge der viewBox aller Hintergründe. */
const HINTERGRUND_GROESSE = 120;

function flaeche(farbe: string): Form {
	return {
		el: "rect",
		attr: { x: 0, y: 0, width: 120, height: 120 },
		fuellung: farbe,
		ohneLinie: true,
	};
}

function stern(cx: number, cy: number, r: number): Form {
	const punkte: string[] = [];
	for (let i = 0; i < 10; i++) {
		const winkel = (Math.PI / 5) * i - Math.PI / 2;
		const radius = i % 2 === 0 ? r : r * 0.45;
		punkte.push(
			`${(cx + Math.cos(winkel) * radius).toFixed(2)},${(cy + Math.sin(winkel) * radius).toFixed(2)}`,
		);
	}

	return {
		el: "polygon",
		attr: { points: punkte.join(" ") },
		fuellung: "#fff3b0",
		linie: "#fff3b0",
		staerke: 0.8,
	};
}

const ELBUFER: Hintergrund = {
	id: "elbufer",
	grundfarbe: "#cfe7f6",
	formen: [
		flaeche("#cfe7f6"),
		{
			el: "circle",
			attr: { cx: 95, cy: 22, r: 10 },
			fuellung: "#f7c948",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: {
				d: "M12 34 C12 28 20 26 23 30 C25 24 35 24 36 31 C41 30 44 34 41 37 H15 C13 37 12 36 12 34 Z",
			},
			fuellung: "#ffffff",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: {
				d: "M62 18 C62 14 68 13 70 16 C72 12 79 13 79 18 C82 18 83 21 81 22 H64 C62 22 62 20 62 18 Z",
			},
			fuellung: "#ffffff",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: {
				d: "M-2 60 C14 50 30 52 44 58 C58 48 78 46 92 56 C102 50 114 52 122 56 V80 H-2 Z",
			},
			fuellung: "#8cbf7e",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: {
				d: "M54 60 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 M60 66 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0 M8 64 q3 -3 6 0 q3 -3 6 0 q3 -3 6 0",
			},
			linie: "#4f8a4a",
			staerke: 1.2,
		},
		{
			el: "path",
			attr: { d: "M-2 72 C20 68 40 76 60 72 C80 68 100 76 122 72 V96 H-2 Z" },
			fuellung: "#5d9fd3",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: {
				d: "M12 80 q4 -3 8 0 M48 84 q4 -3 8 0 M86 80 q4 -3 8 0 M30 89 q3 -2 6 0",
			},
			linie: "#ffffff",
			staerke: 1.3,
		},
		{
			el: "path",
			attr: { d: "M-2 92 C20 89 40 96 60 93 C80 90 100 95 122 91 V122 H-2 Z" },
			fuellung: "#f2dfb8",
			staerke: 1.5,
		},
		{
			el: "ellipse",
			attr: { cx: 30, cy: 106, rx: 4, ry: 2 },
			fuellung: "#d8c39a",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 76, cy: 112, rx: 5, ry: 2.4 },
			fuellung: "#d8c39a",
			staerke: 1,
		},
		{
			el: "path",
			attr: {
				d: "M10 111 l-2 -5 M12 111 v-7 M14 111 l2 -5 M98 105 l-2 -5 M100 105 v-7 M102 105 l2 -5",
			},
			linie: "#3c7a47",
			staerke: 1.4,
		},
	],
};

const BURGHOF: Hintergrund = {
	id: "burghof",
	grundfarbe: "#d6ebf7",
	formen: [
		flaeche("#d6ebf7"),
		{
			el: "path",
			attr: {
				d: "M-2 34 H12 V27 H24 V34 H36 V27 H48 V34 H60 V27 H72 V34 H84 V27 H96 V34 H108 V27 H122 V88 H-2 Z",
			},
			fuellung: "#ead2a2",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: {
				d: "M0 48 H120 M0 62 H120 M0 75 H120 M18 34 V48 M50 34 V48 M82 34 V48 M112 34 V48 M34 48 V62 M66 48 V62 M98 48 V62 M8 62 V75 M42 62 V75 M80 62 V75 M108 62 V75 M24 75 V88 M94 75 V88",
			},
			linie: "#c4a06a",
			staerke: 1.1,
		},
		{ el: "path", attr: { d: "M60 27 V11" }, staerke: 1.5 },
		{
			el: "polygon",
			attr: { points: "60,11 75,15 60,19" },
			fuellung: "#d0643a",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: { d: "M20 56 V46 a6 6 0 0 1 12 0 V56 Z" },
			fuellung: "#5b4636",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: { d: "M88 56 V46 a6 6 0 0 1 12 0 V56 Z" },
			fuellung: "#5b4636",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: { d: "M47 88 V68 a13 13 0 0 1 26 0 V88 Z" },
			fuellung: "#8a5a3c",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: { d: "M55.5 88 V56.5 M64.5 88 V56.5" },
			linie: "#6b4429",
			staerke: 1.1,
		},
		{
			el: "circle",
			attr: { cx: 68, cy: 76, r: 1.4 },
			fuellung: "#f7c948",
			staerke: 0.8,
		},
		{
			el: "rect",
			attr: { x: -2, y: 88, width: 124, height: 34 },
			fuellung: "#cdb894",
			staerke: 1.5,
		},
		{
			el: "ellipse",
			attr: { cx: 12, cy: 97, rx: 6, ry: 3 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 33, cy: 105, rx: 7, ry: 3.5 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 58, cy: 97, rx: 6, ry: 3 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 80, cy: 107, rx: 7, ry: 3.5 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 104, cy: 97, rx: 6, ry: 3 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 16, cy: 114, rx: 6, ry: 3 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 58, cy: 115, rx: 7, ry: 3 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "ellipse",
			attr: { cx: 104, cy: 115, rx: 6, ry: 3 },
			fuellung: "#bda57d",
			staerke: 1,
		},
		{
			el: "circle",
			attr: { cx: 8, cy: 86, r: 7 },
			fuellung: "#5f9f5a",
			staerke: 1.5,
		},
		{
			el: "circle",
			attr: { cx: 113, cy: 86, r: 7 },
			fuellung: "#5f9f5a",
			staerke: 1.5,
		},
	],
};

const STERNENNACHT: Hintergrund = {
	id: "sternennacht",
	grundfarbe: "#1f2f5a",
	formen: [
		flaeche("#1f2f5a"),
		{
			el: "path",
			attr: { d: "M92 10 A15 15 0 1 0 106 34 A12 12 0 1 1 92 10 Z" },
			fuellung: "#f6e7a8",
			linie: "#f6e7a8",
			staerke: 1,
		},
		stern(16, 18, 3.5),
		stern(42, 10, 2.5),
		stern(60, 30, 3),
		stern(28, 46, 2.5),
		stern(76, 12, 2.2),
		stern(112, 52, 3),
		stern(8, 62, 2.2),
		stern(54, 56, 2),
		stern(86, 46, 2.4),
		...[
			[30, 26],
			[70, 44],
			[100, 62],
			[18, 34],
			[46, 38],
			[112, 18],
		].map(([cx, cy]): Form => ({
			el: "circle",
			attr: { cx: cx ?? 0, cy: cy ?? 0, r: 0.9 },
			fuellung: "#ffffff",
			ohneLinie: true,
		})),
		{
			el: "path",
			attr: { d: "M-2 84 C20 74 40 76 60 84 C80 74 100 72 122 80 V122 H-2 Z" },
			fuellung: "#2e5a3c",
			linie: "#14261a",
			staerke: 1.5,
		},
		{
			el: "path",
			attr: {
				d: "M-2 100 C30 92 60 96 80 104 C96 98 110 98 122 100 V122 H-2 Z",
			},
			fuellung: "#24452f",
			linie: "#14261a",
			staerke: 1.5,
		},
		{
			el: "circle",
			attr: { cx: 30, cy: 96, r: 1.3 },
			fuellung: "#f7c948",
			ohneLinie: true,
		},
		{
			el: "circle",
			attr: { cx: 70, cy: 110, r: 1.3 },
			fuellung: "#f7c948",
			ohneLinie: true,
		},
		{
			el: "circle",
			attr: { cx: 102, cy: 106, r: 1.3 },
			fuellung: "#f7c948",
			ohneLinie: true,
		},
	],
};

const BLATT: Hintergrund = {
	id: "blatt",
	grundfarbe: "#ffffff",
	formen: [flaeche("#ffffff")],
};

/** Rasterpapier: helles Papier mit feinen Kästchen, wie ein Blatt aus dem Forschungsheft. */
function raster(abstand: number): string {
	const teile: string[] = [];
	for (let i = abstand; i < HINTERGRUND_GROESSE; i += abstand) {
		teile.push(`M${String(i)} 0 V120 M0 ${String(i)} H120`);
	}

	return teile.join(" ");
}

const PAPIER: Hintergrund = {
	id: "papier",
	grundfarbe: "#f7f3ea",
	formen: [
		flaeche("#f7f3ea"),
		{ el: "path", attr: { d: raster(8) }, linie: "#e4dccd", staerke: 0.3 },
		{ el: "path", attr: { d: raster(40) }, linie: "#d3c8b5", staerke: 0.45 },
	],
};

/** Grafik: ruhige Farbflächen (Himmel, Sonne, Fluss) ohne Details. */
const GRAFIK: Hintergrund = {
	id: "grafik",
	grundfarbe: "#e6edf2",
	formen: [
		flaeche("#e6edf2"),
		{
			el: "circle",
			attr: { cx: 88, cy: 34, r: 17 },
			fuellung: "#f2dfb8",
			ohneLinie: true,
		},
		{
			el: "rect",
			attr: { x: 0, y: 80, width: 120, height: 40 },
			fuellung: "#1b5e8c",
			ohneLinie: true,
		},
		{
			el: "rect",
			attr: { x: 0, y: 76, width: 120, height: 4 },
			fuellung: "#b4401c",
			ohneLinie: true,
		},
		{
			el: "path",
			attr: { d: "M14 22 H44 M14 28 H34" },
			linie: "#5e5048",
			staerke: 1.2,
		},
	],
};

/*
 * Gewählter Hintergrund, nur auf dem Gerät. Der Schlüssel trägt das Präfix des Demonstrators,
 * damit "Daten löschen" ihn mit entfernt. Ohne Speicher gilt einfach der Standard.
 */
const SCHLUESSEL = `${SCHLUESSEL_PRAEFIX}:collage-hintergrund`;

export const HINTERGRUND_IDS = [
	"elbufer",
	"burghof",
	"sternennacht",
	"blatt",
	"papier",
	"grafik",
] as const;

export type HintergrundId = (typeof HINTERGRUND_IDS)[number];

export const STANDARD_HINTERGRUND: HintergrundId = "elbufer";

/** Auswahl je Darstellung: "entdecken" wie bisher, "forschen" zuerst die schlichten Varianten. */
export const HINTERGRUENDE_ENTDECKEN: readonly HintergrundId[] = [
	"elbufer",
	"burghof",
	"sternennacht",
	"blatt",
];

export const HINTERGRUENDE_FORSCHEN: readonly HintergrundId[] = [
	"papier",
	"grafik",
	"elbufer",
	"burghof",
	"sternennacht",
	"blatt",
];

export const STANDARD_HINTERGRUND_FORSCHEN: HintergrundId = "papier";

export interface Hintergrund {
	id: HintergrundId;
	/** Farbe der Ecke oben links (für Tests und als Grundfarbe). */
	grundfarbe: string;
	formen: readonly Form[];
}

export const HINTERGRUENDE: Readonly<Record<HintergrundId, Hintergrund>> = {
	elbufer: ELBUFER,
	burghof: BURGHOF,
	sternennacht: STERNENNACHT,
	blatt: BLATT,
	papier: PAPIER,
	grafik: GRAFIK,
};

export function istHintergrund(id: unknown): id is HintergrundId {
	return (
		typeof id === "string" &&
		(HINTERGRUND_IDS as readonly string[]).includes(id)
	);
}

export function hintergrundFuer(id: string): Hintergrund {
	return istHintergrund(id)
		? HINTERGRUENDE[id]
		: HINTERGRUENDE[STANDARD_HINTERGRUND];
}

/** Gemerkte Wahl; ohne gemerkte Wahl gilt `standard` (je nach Darstellung verschieden). */
export function hintergrundLesen(): HintergrundId;

export function hintergrundLesen<T extends HintergrundId | null>(
	standard: T,
): HintergrundId | T;

export function hintergrundLesen(
	standard: HintergrundId | null = STANDARD_HINTERGRUND,
): HintergrundId | null {
	try {
		const wert = (
			globalThis as Partial<typeof globalThis>
		).localStorage?.getItem(SCHLUESSEL);

		return istHintergrund(wert) ? wert : standard;
	} catch {
		return standard;
	}
}

export function hintergrundMerken(id: HintergrundId): void {
	try {
		(globalThis as Partial<typeof globalThis>).localStorage?.setItem(
			SCHLUESSEL,
			id,
		);
	} catch {
		// ohne Speicher gilt die Wahl nur bis zum Neuladen
	}
}

export { HINTERGRUND_GROESSE };
