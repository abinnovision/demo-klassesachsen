// Reine Logik der Collage (ohne DOM), getestet in collageLogik.spec.ts.

import type { CollageElement } from "../storage/types";

function begrenze(wert: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, wert));
}

/** Rundet auf zwei Nachkommastellen, damit keine Gleitkomma-Reste entstehen. */
function runde(wert: number): number {
	return Math.round(wert * 100) / 100;
}

/** Schrittweite beim Verschieben in Prozent der Fläche. */
export const SCHRITT = 5;

/** Schrittweite beim Drehen in Grad. */
export const DREH_SCHRITT = 15;

export const GROESSE_SCHRITT = 0.25;

export const GROESSE_MIN = 0.75;

export const GROESSE_MAX = 2;

/** Breite eines Items bei Größe 1 in Prozent der Flächenbreite. */
export const BASIS_BREITE = 24;

export const POSITION_MIN = 0;

export const POSITION_MAX = 100;

/** Erste freie ID der Form "<itemId>-<n>". */
export function neueElementId(
	liste: readonly CollageElement[],
	itemId: string,
): string {
	const belegt = new Set(liste.map((e) => e.id));
	let n = 1;
	while (belegt.has(`${itemId}-${String(n)}`)) {
		n += 1;
	}

	return `${itemId}-${String(n)}`;
}

/** Legt ein Item neu auf die Fläche; die Startpositionen versetzen sich, damit nicht alles übereinander liegt. */
export function hinzufuegen(
	liste: readonly CollageElement[],
	itemId: string,
): CollageElement[] {
	const n = liste.length;
	const element: CollageElement = {
		id: neueElementId(liste, itemId),
		itemId,
		x: 30 + (n % 3) * 20,
		y: 30 + (Math.floor(n / 3) % 3) * 20,
		drehung: 0,
		groesse: 1,
	};

	return [...liste, element];
}

export function verschiebeAuf(
	element: CollageElement,
	x: number,
	y: number,
): CollageElement {
	return {
		...element,
		x: runde(begrenze(x, POSITION_MIN, POSITION_MAX)),
		y: runde(begrenze(y, POSITION_MIN, POSITION_MAX)),
	};
}

/** Verschiebt um dx, dy Schritte (je SCHRITT Prozent) und bleibt in der Fläche. */
export function verschiebe(
	element: CollageElement,
	dx: number,
	dy: number,
): CollageElement {
	return verschiebeAuf(
		element,
		element.x + dx * SCHRITT,
		element.y + dy * SCHRITT,
	);
}

/** Dreht um einen Schritt (15 Grad) nach rechts (+1) oder links (-1); Ergebnis zwischen 0 und 345. */
export function drehe(
	element: CollageElement,
	richtung: 1 | -1,
): CollageElement {
	const roh =
		Math.round(element.drehung / DREH_SCHRITT) * DREH_SCHRITT +
		richtung * DREH_SCHRITT;

	return { ...element, drehung: ((roh % 360) + 360) % 360 };
}

/** Ändert die Größe um einen Schritt innerhalb der Grenzen GROESSE_MIN bis GROESSE_MAX. */
export function skaliere(
	element: CollageElement,
	richtung: 1 | -1,
): CollageElement {
	return {
		...element,
		groesse: runde(
			begrenze(
				element.groesse + richtung * GROESSE_SCHRITT,
				GROESSE_MIN,
				GROESSE_MAX,
			),
		),
	};
}

export function ersetze(
	liste: readonly CollageElement[],
	neu: CollageElement,
): CollageElement[] {
	return liste.map((e) => (e.id === neu.id ? neu : e));
}

export function entferne(
	liste: readonly CollageElement[],
	id: string,
): CollageElement[] {
	return liste.filter((e) => e.id !== id);
}

/** Holt ein Element nach vorn (zuletzt gezeichnet). */
export function nachVorn(
	liste: readonly CollageElement[],
	id: string,
): CollageElement[] {
	const element = liste.find((e) => e.id === id);

	return element ? [...entferne(liste, id), element] : [...liste];
}

export function istGleichePosition(
	a: CollageElement,
	b: CollageElement,
): boolean {
	return a.x === b.x && a.y === b.y;
}

/** Verwendete Item-IDs ohne Doppelte, in der Reihenfolge ihres ersten Auftretens. */
export function verwendeteItems(liste: readonly CollageElement[]): string[] {
	return [...new Set(liste.map((e) => e.itemId))];
}

/** Behält nur Elemente bekannter Items mit gültigen Werten (Schutz gegen alte oder kaputte Entwürfe). */
export function bereinige(
	liste: readonly CollageElement[],
	bekannt: (itemId: string) => boolean,
): CollageElement[] {
	return liste
		.filter(
			(e) =>
				bekannt(e.itemId) &&
				[e.x, e.y, e.drehung, e.groesse].every(Number.isFinite),
		)
		.map((e) => ({
			...verschiebeAuf(e, e.x, e.y),
			drehung:
				(((Math.round(e.drehung / DREH_SCHRITT) * DREH_SCHRITT) % 360) + 360) %
				360,
			groesse: begrenze(e.groesse, GROESSE_MIN, GROESSE_MAX),
		}));
}

// Export (LV 4.4)

export const BILD_GROESSE = 2048;

export const VORSCHAU_GROESSE = 512;

export const ART = "item-collage";

export interface Dateinamen {
	bild: string;
	vorschau: string;
	metadaten: string;
}

export function endungFuer(format: string): string {
	if (format === "image/webp") {
		return "webp";
	}

	if (format === "image/jpeg") {
		return "jpg";
	}

	return "png";
}

export function dateinamen(
	kennung: string,
	vorschauFormat: string,
): Dateinamen {
	return {
		bild: `bildbeitrag-${kennung}.png`,
		vorschau: `bildbeitrag-${kennung}-vorschau.${endungFuer(vorschauFormat)}`,
		metadaten: `bildbeitrag-${kennung}.json`,
	};
}

export interface BildbeitragMetadaten {
	kennung: string;
	erstellt: string;
	art: typeof ART;
	items: string[];
	/** Gewählter Hintergrund (eine der eigenen Szenen, z. B. "elbufer"). */
	hintergrund: string;
	bild: { datei: string; format: "image/png"; breite: number; hoehe: number };
	vorschau: { datei: string; format: string; breite: number; hoehe: number };
	elemente: {
		itemId: string;
		x: number;
		y: number;
		drehung: number;
		groesse: number;
	}[];
}

/**
 * Metadaten des Bildbeitrags. Bekommt bewusst nur die Collage, nie den Fortschritt:
 * So kann kein Teamname hineingeraten.
 */
export function erstelleMetadaten({
	elemente,
	kennung,
	erstellt,
	vorschauFormat,
	hintergrund = "elbufer",
}: {
	elemente: readonly CollageElement[];
	kennung: string;
	erstellt: Date;
	vorschauFormat: string;
	hintergrund?: string;
}): BildbeitragMetadaten {
	const namen = dateinamen(kennung, vorschauFormat);

	return {
		kennung,
		erstellt: erstellt.toISOString(),
		art: ART,
		items: verwendeteItems(elemente),
		hintergrund,
		bild: {
			datei: namen.bild,
			format: "image/png",
			breite: BILD_GROESSE,
			hoehe: BILD_GROESSE,
		},
		vorschau: {
			datei: namen.vorschau,
			format: vorschauFormat,
			breite: VORSCHAU_GROESSE,
			hoehe: VORSCHAU_GROESSE,
		},
		elemente: elemente.map(({ itemId, x, y, drehung, groesse }) => ({
			itemId,
			x,
			y,
			drehung,
			groesse,
		})),
	};
}

/** UUID v4; crypto.randomUUID gibt es nur in sicheren Kontexten, sonst aus getRandomValues. */
export function neueKennung(
	c: Pick<Crypto, "getRandomValues"> &
		Partial<Pick<Crypto, "randomUUID">> = crypto,
): string {
	if (typeof c.randomUUID === "function") {
		return c.randomUUID();
	}

	const b = c.getRandomValues(new Uint8Array(16));
	b[6] = ((b[6] ?? 0) & 0x0f) | 0x40;
	b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
	const hex = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
