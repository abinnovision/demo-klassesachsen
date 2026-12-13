/*
 * Erzeugt die PNG-Icons der PWA aus dem eigenen SVG public/icons/icon.svg.
 * Zeichnet mit dem Chromium aus Playwright (schon installiert), ohne weitere Abhängigkeit.
 * Aufruf: node scripts/icons.ts   Die erzeugten PNGs werden eingecheckt.
 *
 * icon-192.png, icon-512.png       Zweck "any": abgerundete Ecken, Rest transparent
 * icon-maskable-512.png            Zweck "maskable": volle Fläche, Turm in der sicheren Zone (Kreis 80 %)
 */

import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ordner = fileURLToPath(new URL("../public/icons/", import.meta.url));
const svg = readFileSync(join(ordner, "icon.svg"), "utf8");

const hintergrund = svg.match(/<rect[^>]*fill="(#[0-9a-fA-F]{3,6})"/)?.[1];
const turm = svg.match(/<path[^>]*\/>/)?.[0];
if (!hintergrund || !turm) {
	throw new Error("icon.svg hat nicht die erwartete Form (rect und path)");
}

// "any": abgerundetes Quadrat, Turm wie im Original.
const svgAny = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="${hintergrund}"/>${turm}</svg>`;

// "maskable": volle Fläche, Turm etwas kleiner, damit er auch in einer runden Maske ganz sichtbar bleibt.
const svgMaskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${hintergrund}"/>
  <g transform="translate(256 280) scale(0.8) translate(-256 -280)">${turm}</g></svg>`;

const auftraege = [
	{ datei: "icon-192.png", groesse: 192, quelle: svgAny },
	{ datei: "icon-512.png", groesse: 512, quelle: svgAny },
	{ datei: "icon-maskable-512.png", groesse: 512, quelle: svgMaskable },
];

const browser = await chromium.launch();
try {
	for (const { datei, groesse, quelle } of auftraege) {
		const page = await browser.newPage({
			viewport: { width: groesse, height: groesse },
			deviceScaleFactor: 1,
		});
		const daten = `data:image/svg+xml;base64,${Buffer.from(quelle).toString("base64")}`;
		await page.setContent(
			`<html><body style="margin:0;background:transparent"><img src="${daten}" width="${String(groesse)}" height="${String(groesse)}" style="display:block"></body></html>`,
		);
		await page.locator("img").evaluate((img: HTMLImageElement) => img.decode());
		await page.screenshot({ path: join(ordner, datei), omitBackground: true });
		await page.close();
		console.log(
			`public/icons/${datei} (${String(groesse)} x ${String(groesse)})`,
		);
	}
} finally {
	await browser.close();
}
