/*
 * Eigene SVG-Symbole der drei Items (CC BY-SA 4.0, siehe CONTENT-LICENSE).
 * Eine Quelle für beides: die React-Komponente ItemSymbol und das Rendern ins Canvas beim Export.
 * Stil nach docs/GESTALTUNG.md: flache Farben, kräftige dunkle Umrisslinie mit runden Enden,
 * keine Verläufe, höchstens ein flacher Schlagschatten. Der Umriss (#2a211b) sorgt dafür, dass
 * die Symbole auf heller Fläche und im Modus "hoher Kontrast" mindestens 3:1 Kontrast haben.
 */

type FormElement = "path" | "rect" | "ellipse" | "circle" | "polygon";

/** Flacher Schlagschatten unter einem Symbol (nur farbig). */
function schatten({
	cx,
	cy,
	rx,
	ry,
}: {
	cx: number;
	cy: number;
	rx: number;
	ry: number;
}): Form {
	return {
		el: "ellipse",
		attr: { cx, cy, rx, ry, fillOpacity: 0.12 },
		fuellung: UMRISS_FARBE,
		ohneLinie: true,
		nurFarbig: true,
	};
}

/** Kurzer heller Glanzstrich (nur farbig). */
function glanz(d: string, staerke = 2): Form {
	return {
		el: "path",
		attr: { d },
		linie: "#ffffff",
		staerke,
		nurFarbig: true,
	};
}

function kebab(name: string): string {
	return name.replace(/[A-Z]/g, (b) => `-${b.toLowerCase()}`);
}

function escapeAttr(wert: string | number): string {
	return String(wert)
		.replace(/&/g, "&amp;")
		.replace(/"/g, "&quot;")
		.replace(/</g, "&lt;");
}

export type SymbolVariante = "farbig" | "umriss";

export interface Form {
	el: FormElement;
	attr: Record<string, string | number>;
	/** Füllfarbe in der farbigen Fassung; ohne Angabe keine Füllung. */
	fuellung?: string;
	/** Linienfarbe in der farbigen Fassung; Standard ist der dunkle Umriss. */
	linie?: string;
	/** Linienstärke (Standard 2.5). */
	staerke?: number;
	/** Ohne Umrisslinie (z. B. Schatten, Glanzpunkte, große Flächen). */
	ohneLinie?: boolean;
	/** Nur in der farbigen Fassung zeichnen (Details wie Sand, Muster, Schatten). */
	nurFarbig?: boolean;
}

/** Kantenlänge der viewBox aller Symbole. */
export const SYMBOL_GROESSE = 64;

/** Umrisslinie der Illustrationen, gleich wie --farbe-linie in theme.css. */
export const UMRISS_FARBE = "#2a211b";

export const SYMBOLE: Readonly<Record<string, readonly Form[]>> = {
	// Ein Sandsteinquader mit Fugen und ein paar Körnchen.
	baustein: [
		schatten({ cx: 32, cy: 56.5, rx: 25, ry: 4 }),
		{
			el: "polygon",
			attr: { points: "7,23 19,12 57,12 45,23" },
			fuellung: "#f8e4b8",
		},
		{
			el: "polygon",
			attr: { points: "45,23 57,12 57,42 45,53" },
			fuellung: "#c98f52",
		},
		{
			el: "rect",
			attr: { x: 7, y: 23, width: 38, height: 30 },
			fuellung: "#e9b977",
		},
		{
			el: "path",
			attr: { d: "M7 38 H45 M20 23 V38 M32 38 V53 M45 38 L57 27" },
			staerke: 1.75,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 13, cy: 30, r: 1.2 },
			fuellung: "#b9804a",
			ohneLinie: true,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 38, cy: 31, r: 1 },
			fuellung: "#b9804a",
			ohneLinie: true,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 24, cy: 46, r: 1.2 },
			fuellung: "#b9804a",
			ohneLinie: true,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 40, cy: 47, r: 1 },
			fuellung: "#b9804a",
			ohneLinie: true,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 51, cy: 39, r: 1 },
			fuellung: "#9c6a3a",
			ohneLinie: true,
			nurFarbig: true,
		},
		glanz("M22 15.5 H36"),
		glanz("M10 27 V33", 1.75),
	],
	// Eine Sanduhr im Holzgestell, der Sand rieselt gerade.
	sanduhr: [
		schatten({ cx: 32, cy: 59.5, rx: 23, ry: 3.5 }),
		{
			el: "rect",
			attr: { x: 12.5, y: 12, width: 4, height: 40 },
			fuellung: "#9a6233",
			staerke: 2,
		},
		{
			el: "rect",
			attr: { x: 47.5, y: 12, width: 4, height: 40 },
			fuellung: "#9a6233",
			staerke: 2,
		},
		{
			el: "path",
			attr: {
				d: "M20 13 H44 V16 C44 25 35.5 27 33.5 32 C35.5 37 44 39 44 48 V51 H20 V48 C20 39 28.5 37 30.5 32 C28.5 27 20 25 20 16 Z",
			},
			fuellung: "#e4f3fb",
		},
		{
			el: "path",
			attr: {
				d: "M23.5 19 H40.5 C39.5 23.5 35 25.5 32 28.5 C29 25.5 24.5 23.5 23.5 19 Z",
			},
			fuellung: "#f2b544",
			staerke: 1.5,
			nurFarbig: true,
		},
		{
			el: "path",
			attr: {
				d: "M22.5 50 C23.5 44.5 28 42 32 40.5 C36 42 40.5 44.5 41.5 50 Z",
			},
			fuellung: "#f2b544",
			staerke: 1.5,
			nurFarbig: true,
		},
		{
			el: "path",
			attr: { d: "M32 28.5 V40.5" },
			linie: "#c98a17",
			staerke: 1.75,
			nurFarbig: true,
		},
		glanz("M24 16.5 C24.5 20 26 22.5 28 24"),
		glanz("M38.5 44 C39.5 45 40 46.5 40.2 48", 1.75),
		{
			el: "rect",
			attr: { x: 8.5, y: 6, width: 47, height: 7.5, rx: 3.5 },
			fuellung: "#b5753d",
		},
		{
			el: "rect",
			attr: { x: 8.5, y: 50.5, width: 47, height: 7.5, rx: 3.5 },
			fuellung: "#b5753d",
		},
		glanz("M13 8.75 H22", 1.5),
		glanz("M13 53.25 H22", 1.5),
	],
	// Eine Tasse mit blauem Blumenmuster auf der Untertasse, es dampft ein wenig.
	porzellantasse: [
		{
			el: "path",
			attr: { d: "M23 13 C20 10 26 8 23 4" },
			linie: "#7d93a8",
			staerke: 2,
			nurFarbig: true,
		},
		{
			el: "path",
			attr: { d: "M33 12 C30 9 36 7 33 3" },
			linie: "#7d93a8",
			staerke: 2,
			nurFarbig: true,
		},
		{
			el: "ellipse",
			attr: { cx: 32, cy: 52.5, rx: 27, ry: 6.5 },
			fuellung: "#ffffff",
		},
		{
			el: "ellipse",
			attr: { cx: 31, cy: 51.5, rx: 16, ry: 3 },
			linie: "#2a5db0",
			staerke: 1.5,
			nurFarbig: true,
		},
		{
			el: "path",
			attr: {
				d: "M46 23 C60 21 61 41 45 43.5 L45.5 38.5 C55 38 55 27.5 46.5 28 Z",
			},
			fuellung: "#ffffff",
		},
		{
			el: "path",
			attr: {
				d: "M12 19 H50 V29 C50 41 42 49.5 31 49.5 C20 49.5 12 41 12 29 Z",
			},
			fuellung: "#ffffff",
		},
		{
			el: "ellipse",
			attr: { cx: 31, cy: 19, rx: 19, ry: 3.5 },
			fuellung: "#eef3fb",
			staerke: 2,
		},
		{
			el: "ellipse",
			attr: { cx: 31, cy: 19.4, rx: 15, ry: 2 },
			fuellung: "#c7883f",
			ohneLinie: true,
			nurFarbig: true,
		},
		{
			el: "path",
			attr: { d: "M12.5 26 H49.5" },
			linie: "#2a5db0",
			staerke: 2,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 31, cy: 31.5, r: 2.2 },
			fuellung: "#8db4e8",
			linie: "#2a5db0",
			staerke: 1.2,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 31, cy: 40.5, r: 2.2 },
			fuellung: "#8db4e8",
			linie: "#2a5db0",
			staerke: 1.2,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 26.5, cy: 36, r: 2.2 },
			fuellung: "#8db4e8",
			linie: "#2a5db0",
			staerke: 1.2,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 35.5, cy: 36, r: 2.2 },
			fuellung: "#8db4e8",
			linie: "#2a5db0",
			staerke: 1.2,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 31, cy: 36, r: 2.4 },
			fuellung: "#2a5db0",
			ohneLinie: true,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 19.5, cy: 34, r: 1.5 },
			fuellung: "#2a5db0",
			ohneLinie: true,
			nurFarbig: true,
		},
		{
			el: "circle",
			attr: { cx: 42.5, cy: 34, r: 1.5 },
			fuellung: "#2a5db0",
			ohneLinie: true,
			nurFarbig: true,
		},
		glanz("M16 30 C16 35 18 39 21 42"),
	],
};

export function hatSymbol(itemId: string): boolean {
	return itemId in SYMBOLE;
}

/** Attribute einer Form in camelCase (für React). */
export function formAttribute(
	form: Form,
	variante: SymbolVariante,
	umrissFarbe = "currentColor",
): Record<string, string | number> {
	const farbig = variante === "farbig";
	const ohneLinie = farbig && form.ohneLinie;

	return {
		...form.attr,
		fill: farbig && form.fuellung ? form.fuellung : "none",
		stroke: ohneLinie
			? "none"
			: farbig
				? (form.linie ?? UMRISS_FARBE)
				: umrissFarbe,
		strokeWidth: form.staerke ?? 2.5,
		strokeLinejoin: "round",
		strokeLinecap: "round",
		...(farbig ? {} : { strokeDasharray: "4 3" }),
	};
}

export function formenFuer(
	itemId: string,
	variante: SymbolVariante,
): readonly Form[] {
	const formen = SYMBOLE[itemId] ?? [];

	return variante === "farbig" ? formen : formen.filter((f) => !f.nurFarbig);
}

/** Formen als SVG-Markup (für den Export ins Canvas). */
export function formenMarkup(
	formen: readonly Form[],
	variante: SymbolVariante = "farbig",
): string {
	return formen
		.map((form) => {
			const attr = formAttribute(form, variante, UMRISS_FARBE);
			const text = Object.entries(attr)
				.map(([k, v]) => `${kebab(k)}="${escapeAttr(v)}"`)
				.join(" ");

			return `<${form.el} ${text}/>`;
		})
		.join("");
}

/** Innere SVG-Elemente eines Symbols als Zeichenkette (viewBox 0 0 64 64), z. B. für den Export. */
export function symbolMarkup(
	itemId: string,
	variante: SymbolVariante = "farbig",
): string {
	return formenMarkup(formenFuer(itemId, variante), variante);
}
