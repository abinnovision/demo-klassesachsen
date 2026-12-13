import { expect, test } from "@playwright/test";

import { pruefeBarrierefreiheit, sammleFremdeAnfragen } from "./helfer";

// Offline (W6): Nach dem ersten Laden liefert der Service Worker alles aus dem Vorab-Cache.

const ROUTEN = [
	"#/",
	"#/karte",
	"#/ort/albrechtsburg",
	"#/ort/albrechtsburg/station/1",
	"#/ort/albrechtsburg/station/2",
	"#/ort/albrechtsburg/station/3",
	"#/album",
	"#/collage",
	"#/fertig",
	"#/info",
];

test.describe("Offline", () => {
	test("nach dem ersten Laden sind alle Routen offline erreichbar", async ({
		page,
		context,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		await page.goto("./");
		await page.evaluate(() =>
			navigator.serviceWorker.ready.then(() => undefined),
		);
		await expect
			.poll(() =>
				page.evaluate(() => navigator.serviceWorker.controller !== null),
			)
			.toBe(true);

		const fehlgeschlagen: string[] = [];
		page.on("requestfailed", (r) => fehlgeschlagen.push(r.url()));
		await context.setOffline(true);
		await page.reload();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Die Quest an der Albrechtsburg",
		);
		await expect(page.getByRole("banner")).toContainText(
			"Ihr seid offline. Der Demonstrator funktioniert trotzdem.",
		);

		for (const route of ROUTEN) {
			await page.evaluate((h) => {
				window.location.hash = h;
			}, route);
			const titel = page.getByRole("heading", { level: 1 });
			await expect(titel).toBeVisible();
			await expect(titel).not.toHaveText("Seite nicht gefunden");
		}

		// Direkter Aufruf einer Unterseite offline (neues Dokument aus dem Cache).
		await page.goto("./#/info");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Über den Demonstrator",
		);
		await pruefeBarrierefreiheit(page);

		// Speichern und Löschen gehen auch offline.
		await page.goto("./#/");
		await page.getByLabel("Teamname (freiwillig)").fill("Offline-Team");
		await page.goto("./#/fertig");
		await page
			.getByRole("button", { name: "Daten auf diesem Gerät löschen" })
			.click();
		await page.getByRole("button", { name: "Ja, löschen" }).click();
		await expect(
			page.getByText("Alle Daten auf diesem Gerät sind gelöscht."),
		).toBeVisible();

		expect(fehlgeschlagen).toEqual([]);
		expect(fremd).toEqual([]);
	});

	test("Offline-Hinweis erscheint und verschwindet mit der Verbindung", async ({
		page,
		context,
	}) => {
		await page.goto("./#/info");
		const hinweis = page.getByText(
			"Ihr seid offline. Der Demonstrator funktioniert trotzdem.",
		);
		await expect(hinweis).toHaveCount(0);
		await context.setOffline(true);
		await expect(hinweis).toBeVisible();
		await pruefeBarrierefreiheit(page);
		await context.setOffline(false);
		await expect(hinweis).toHaveCount(0);
	});
});

test.describe("PWA", () => {
	test("Manifest und Icons sind vollständig und eigen", async ({ request }) => {
		const antwort = await request.get("./manifest.webmanifest");
		expect(antwort.ok()).toBe(true);
		const manifest = (await antwort.json()) as {
			name: string;
			lang: string;
			theme_color: string;
			start_url: string;
			display: string;
			icons: { src: string; sizes: string; type: string; purpose: string }[];
		};
		expect(manifest).toMatchObject({
			name: "klasseSachsen Demonstrator",
			lang: "de",
			theme_color: "#1d4e89",
			display: "standalone",
		});
		const png = manifest.icons.filter((i) => i.type === "image/png");
		expect(png.map((i) => `${i.sizes} ${i.purpose}`).sort()).toEqual([
			"192x192 any",
			"512x512 any",
			"512x512 maskable",
		]);
		for (const icon of png) {
			expect(icon.src).not.toMatch(/^https?:/);
			const bild = await request.get(`./${icon.src}`);
			expect(bild.ok(), icon.src).toBe(true);
			const daten = await bild.body();
			// PNG-Kopf: Breite und Höhe ab Byte 16.
			const groesse = `${String(daten.readUInt32BE(16))}x${String(daten.readUInt32BE(20))}`;
			expect(groesse, icon.src).toBe(icon.sizes);
		}
	});

	test("Service Worker lädt nichts von fremden Hosts", async ({ request }) => {
		const sw = await (await request.get("./sw.js")).text();
		const vorabCache = [...sw.matchAll(/url:"([^"]+)"/g)].map(
			(m) => m[1] ?? "",
		);
		expect(vorabCache).toEqual(
			expect.arrayContaining([
				"index.html",
				"manifest.webmanifest",
				"icons/icon-192.png",
			]),
		);
		expect(vorabCache.some((u) => /^assets\/index-.*\.js$/.test(u))).toBe(true);
		for (const url of vorabCache) {
			expect(url).not.toMatch(/^(https?:)?\/\//);
		}

		expect(sw).not.toMatch(/importScripts\(\s*["']https?:/);
		expect(sw).not.toMatch(/storage\.googleapis|cdn\./);
	});
});
