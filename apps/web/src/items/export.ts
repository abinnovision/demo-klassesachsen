/*
 * Export der Collage als Bildbeitrag nach LV 4.4: PNG 2048 x 2048, Vorschau 512 x 512, Metadaten als JSON.
 * Das Canvas dient nur zum Rendern; bedient wird die Collage über HTML-Elemente.
 */
import {
	BASIS_BREITE,
	BILD_GROESSE,
	dateinamen,
	erstelleMetadaten,
	neueKennung,
	VORSCHAU_GROESSE,
} from "./collageLogik";
import {
	HINTERGRUND_GROESSE,
	hintergrundFuer,
	STANDARD_HINTERGRUND,
} from "./hintergruende";
import { formenMarkup, SYMBOL_GROESSE, symbolMarkup } from "./symbole";

import type { CollageElement } from "../storage/types";
import type { BildbeitragMetadaten, Dateinamen } from "./collageLogik";

function ladeBild(url: string): Promise<HTMLImageElement> {
	return new Promise((aufloesen, ablehnen) => {
		const bild = new Image();
		bild.onload = () => {
			aufloesen(bild);
		};

		bild.onerror = () => {
			ablehnen(new Error("SVG konnte nicht geladen werden"));
		};

		bild.src = url;
	});
}

function alsBlob(
	canvas: HTMLCanvasElement,
	typ: string,
	qualitaet?: number,
): Promise<Blob> {
	return new Promise((aufloesen, ablehnen) => {
		canvas.toBlob(
			(blob) => {
				if (blob) {
					aufloesen(blob);
				} else {
					ablehnen(new Error(`Canvas lieferte kein ${typ}`));
				}
			},
			typ,
			qualitaet,
		);
	});
}

function neuesCanvas(groesse: number): {
	canvas: HTMLCanvasElement;
	ctx: CanvasRenderingContext2D;
} {
	const canvas = document.createElement("canvas");
	canvas.width = groesse;
	canvas.height = groesse;
	const ctx = canvas.getContext("2d");
	if (!ctx) {
		throw new Error("Kein 2D-Canvas verfügbar");
	}

	return { canvas, ctx };
}

/** Kleine Vorschau als data:-URL: WebP, wo der Browser es kann, sonst JPEG (klein genug für den Speicher). */
function merkVorschauAus(quelle: HTMLCanvasElement): string {
	const klein = neuesCanvas(MERK_VORSCHAU_GROESSE);
	klein.ctx.imageSmoothingEnabled = true;
	klein.ctx.imageSmoothingQuality = "high";
	klein.ctx.drawImage(
		quelle,
		0,
		0,
		MERK_VORSCHAU_GROESSE,
		MERK_VORSCHAU_GROESSE,
	);
	const webp = klein.canvas.toDataURL("image/webp", 0.85);

	return webp.startsWith("data:image/webp")
		? webp
		: klein.canvas.toDataURL("image/jpeg", 0.85);
}

/** Kantenlänge der kleinen Vorschau, die sich die Lehrkräfte-Ansicht merkt. */
export const MERK_VORSCHAU_GROESSE = 256;

/**
 * Die ganze Collage als eigenständiges SVG (nur eigenes Markup, keine Texte, keine Namen).
 * Der Hintergrund ist dieselbe Szene wie in der Ansicht (HintergrundBild).
 */
export function collageSvg(
	elemente: readonly CollageElement[],
	groesse = BILD_GROESSE,
	hintergrundId: string = STANDARD_HINTERGRUND,
): string {
	const hintergrund = hintergrundFuer(hintergrundId);
	const teile = elemente.map((e) => {
		const cx = (e.x / 100) * groesse;
		const cy = (e.y / 100) * groesse;
		const faktor =
			((BASIS_BREITE / 100) * groesse * e.groesse) / SYMBOL_GROESSE;
		const halb = SYMBOL_GROESSE / 2;

		return `<g transform="translate(${String(cx)} ${String(cy)}) rotate(${String(e.drehung)}) scale(${String(faktor)}) translate(${String(-halb)} ${String(-halb)})">${symbolMarkup(e.itemId)}</g>`;
	});

	return (
		`<svg xmlns="http://www.w3.org/2000/svg" width="${String(groesse)}" height="${String(groesse)}" viewBox="0 0 ${String(groesse)} ${String(groesse)}">` +
		`<rect width="${String(groesse)}" height="${String(groesse)}" fill="${hintergrund.grundfarbe}"/>` +
		`<g transform="scale(${String(groesse / HINTERGRUND_GROESSE)})">${formenMarkup(hintergrund.formen)}</g>` +
		teile.join("") +
		"</svg>"
	);
}

export interface Bildbeitrag {
	kennung: string;
	bild: Blob;
	vorschau: Blob;
	metadaten: BildbeitragMetadaten;
	json: Blob;
	dateien: Dateinamen;
	/** Kleine Vorschau (256 x 256) als data:-URL für die Lehrkräfte-Ansicht. */
	merkVorschau: string;
}

/** Rendert die Collage lokal und liefert PNG, Vorschau und Metadaten. Nichts verlässt das Gerät. */
export async function erstelleBildbeitrag(
	elemente: readonly CollageElement[],
	hintergrundId: string = STANDARD_HINTERGRUND,
	jetzt = new Date(),
): Promise<Bildbeitrag> {
	const svg = collageSvg(elemente, BILD_GROESSE, hintergrundId);
	const bildSvg = await ladeBild(
		`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
	);

	const gross = neuesCanvas(BILD_GROESSE);
	gross.ctx.drawImage(bildSvg, 0, 0, BILD_GROESSE, BILD_GROESSE);
	const bild = await alsBlob(gross.canvas, "image/png");

	const klein = neuesCanvas(VORSCHAU_GROESSE);
	klein.ctx.imageSmoothingEnabled = true;
	klein.ctx.imageSmoothingQuality = "high";
	klein.ctx.drawImage(gross.canvas, 0, 0, VORSCHAU_GROESSE, VORSCHAU_GROESSE);
	// Safari liefert statt WebP oft PNG: das tatsächliche Format steht in blob.type.
	const vorschau = await alsBlob(klein.canvas, "image/webp", 0.9);
	const vorschauFormat = vorschau.type || "image/png";
	const merkVorschau = merkVorschauAus(klein.canvas);

	const kennung = neueKennung();
	const metadaten = erstelleMetadaten({
		elemente,
		kennung,
		erstellt: jetzt,
		vorschauFormat,
		hintergrund: hintergrundFuer(hintergrundId).id,
	});
	const json = new Blob([`${JSON.stringify(metadaten, null, 2)}\n`], {
		type: "application/json",
	});

	return {
		kennung,
		bild,
		vorschau,
		metadaten,
		json,
		dateien: dateinamen(kennung, vorschauFormat),
		merkVorschau,
	};
}
