import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { inflateSync } from "node:zlib";

import { pruefeBarrierefreiheit, sammleFremdeAnfragen } from "./helfer";
import { geheZu, sammleAlleItems, tabBis } from "./items.helfer";

import type { Download, Locator, Page } from "@playwright/test";

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Fokussiert ein Element und drückt Enter (Knöpfe und Links per Tastatur auslösen). */
async function enter(page: Page, ziel: Locator): Promise<void> {
	await ziel.focus();
	await page.keyboard.press("Enter");
}

async function hoherKontrast(page: Page): Promise<void> {
	const menue = page
		.getByRole("banner")
		.getByRole("button", { name: "Einstellungen" });
	await enter(page, menue);
	const schalter = page.getByRole("banner").getByLabel("Hoher Kontrast");
	await schalter.focus();
	await page.keyboard.press("Space");
	await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
	await page.keyboard.press("Escape");
}

async function dateiInhalt(download: Download): Promise<Buffer> {
	const pfad = await download.path();

	return await readFile(pfad);
}

function pngMasse(b: Buffer): { breite: number; hoehe: number } {
	expect(b.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
	expect(b.subarray(12, 16).toString("ascii")).toBe("IHDR");

	return { breite: b.readUInt32BE(16), hoehe: b.readUInt32BE(20) };
}

/** Farbe des Pixels oben links (Zeile 0, Spalte 0) aus einem PNG mit 8 Bit je Kanal, ohne fremde Pakete. */
function pngEckpixel(b: Buffer): string {
	pngMasse(b);
	expect(b[24]).toBe(8);
	const farbtyp = b[25];
	const kanaele = farbtyp === 6 ? 4 : farbtyp === 2 ? 3 : 0;
	expect(kanaele).toBeGreaterThan(0);
	const daten: Buffer[] = [];
	for (let i = 8; i < b.length;) {
		const laenge = b.readUInt32BE(i);
		if (b.subarray(i + 4, i + 8).toString("ascii") === "IDAT") {
			daten.push(b.subarray(i + 8, i + 8 + laenge));
		}

		i += 12 + laenge;
	}

	const roh = inflateSync(Buffer.concat(daten));

	// Erste Zeile, erstes Pixel: Bei jedem PNG-Filter ist der Vorhersagewert hier 0, die Bytes sind also roh.
	return [...roh.subarray(1, 4)]
		.map((x) => x.toString(16).padStart(2, "0"))
		.join("");
}

function farbAbstand(a: string, b: string): number {
	const teile = (h: string) =>
		[0, 2, 4].map((i) => parseInt(h.replace("#", "").slice(i, i + 2), 16));
	const [x, y] = [teile(a), teile(b)];

	return Math.max(...x.map((w, i) => Math.abs(w - (y[i] ?? 0))));
}

function webpMasse(b: Buffer): { breite: number; hoehe: number } {
	expect(b.subarray(0, 4).toString("ascii")).toBe("RIFF");
	expect(b.subarray(8, 12).toString("ascii")).toBe("WEBP");
	const art = b.subarray(12, 16).toString("ascii");
	if (art === "VP8X") {
		return { breite: 1 + b.readUIntLE(24, 3), hoehe: 1 + b.readUIntLE(27, 3) };
	}

	if (art === "VP8L") {
		const bits = b.readUInt32LE(21);

		return { breite: (bits & 0x3fff) + 1, hoehe: ((bits >> 14) & 0x3fff) + 1 };
	}

	expect(art).toBe("VP8 ");

	return {
		breite: b.readUInt16LE(26) & 0x3fff,
		hoehe: b.readUInt16LE(28) & 0x3fff,
	};
}

test.describe("Album", () => {
	test('zeigt offene Fundstücke als Umriss mit "noch nicht gefunden"', async ({
		page,
	}) => {
		await page.goto("./#/album");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Album");
		await expect(page.locator(".album-karte-offen")).toHaveCount(3);
		// Die Fundstücke beginnen im ersten Bildschirm (390 x 844)
		const liste = await page
			.getByRole("list", { name: "Eure Fundstücke" })
			.boundingBox();
		expect(liste?.y ?? 9999).toBeLessThan(600);
		await expect(
			page.getByText("noch nicht gefunden", { exact: true }),
		).toHaveCount(3);
		for (const name of ["Baustein", "Sanduhr", "Porzellantasse"]) {
			await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
		}

		// Hinweis, wo es das Fundstück gibt (Stationstitel aus den Inhalten); den Stand nennt nur Doro
		await expect(
			page.getByText("Gibt es an Station 2: „Was geschah wann?“"),
		).toBeVisible();
		await expect(
			page.getByText("Gibt es an Station 3: „Das Geheimnis des Porzellans“"),
		).toBeVisible();
		await expect(
			page.getByRole("complementary", { name: "Doro" }),
		).toContainText("Euer Album ist noch leer.");
		await expect(page.locator(".album-marke-gefunden")).toHaveCount(0);
		await expect(page.getByRole("main")).not.toContainText(
			/Item|Gegenstand|Sammelalbum/,
		);
		await expect(
			page.getByRole("main").getByRole("link", { name: "Zur Karte" }),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
	});

	test("nach allen Stationen sind alle Fundstücke farbig mit Name und Satz", async ({
		page,
		browserName,
	}) => {
		await sammleAlleItems(page, browserName);
		await enter(
			page,
			page.getByRole("navigation").getByRole("link", { name: "Album" }),
		);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Album");
		await expect(page.locator(".album-karte-gesammelt")).toHaveCount(3);
		await expect(
			page.getByText("noch nicht gefunden", { exact: true }),
		).toHaveCount(0);
		await expect(page.locator(".album-marke-gefunden")).toHaveCount(3);
		await expect(page.locator(".album-marke-gefunden").first()).toHaveText(
			/gefunden/,
		);
		await expect(
			page.getByRole("complementary", { name: "Doro" }),
		).toContainText("Alle 3 Fundstücke gefunden!");
		await expect(page.getByRole("main")).toContainText(
			"Porzellan war damals sehr wertvoll.",
		);
		await pruefeBarrierefreiheit(page);

		await hoherKontrast(page);
		await pruefeBarrierefreiheit(page);

		await enter(
			page,
			page.getByRole("main").getByRole("link", { name: "Zur Collage" }),
		);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Collage");
	});
});

test.describe("Album in einfacher Sprache", () => {
	test("nennt den Stationstitel in einfacher Sprache", async ({ page }) => {
		await page.goto("./#/album");
		const menue = page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" });
		await enter(page, menue);
		await page.getByRole("banner").getByLabel("Einfache Sprache").check();
		await page.keyboard.press("Escape");
		await expect(
			page.getByText("Das gibt es an Station 2: „Was war zuerst?“"),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
	});
});

test.describe("Collage", () => {
	test("ohne Fundstücke: ein Satz und Link zur Karte, kein KI-Ausblick", async ({
		page,
	}) => {
		await page.goto("./#/collage");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Collage");
		await expect(page.getByRole("main")).toContainText(
			"Ihr habt noch keine Fundstücke.",
		);
		await expect(page.getByRole("main")).not.toContainText("KI-Bild");
		await expect(page.getByRole("button", { name: /hinzufügen/ })).toHaveCount(
			0,
		);
		await pruefeBarrierefreiheit(page);
		await enter(
			page,
			page.getByRole("main").getByRole("link", { name: "Zur Karte" }),
		);
		await expect(page).toHaveURL(/#\/karte$/);
	});

	test("nur Tastatur: hinzufügen, verschieben, drehen, Größe, entfernen", async ({
		page,
		browserName,
	}) => {
		await sammleAlleItems(page, browserName);
		await geheZu(page, "#/collage");
		const status = page.locator(".collage-ansage");

		const hinzu = page.getByRole("button", { name: "Baustein hinzufügen" });
		await page.locator("#seitentitel").focus();
		await tabBis(page, browserName, hinzu);
		await page.keyboard.press("Enter");
		await expect(status).toHaveText("Baustein liegt jetzt auf der Fläche.");

		// Die Fläche steht oben: von der Überschrift per Tab zum Fundstück auf der Fläche
		const flaeche = page.getByRole("group", { name: "Collage-Fläche" });
		const baustein = flaeche.getByRole("button", { name: "Baustein" });
		await page.locator("#seitentitel").focus();
		await tabBis(page, browserName, baustein, 5);
		await expect(baustein).toHaveAttribute("aria-pressed", "true");
		await expect(baustein).toHaveAttribute("data-x", "30");

		await page.keyboard.press("ArrowRight");
		await expect(baustein).toHaveAttribute("data-x", "35");
		await expect(status).toHaveText("Baustein: 35 % von links, 30 % von oben.");
		await page.keyboard.press("ArrowDown");
		await expect(baustein).toHaveAttribute("data-y", "35");

		await page.keyboard.press("r");
		await expect(baustein).toHaveAttribute("data-drehung", "15");
		await expect(status).toHaveText("Baustein ist jetzt um 15 Grad gedreht.");
		await page.keyboard.press("l");
		await page.keyboard.press("l");
		await expect(baustein).toHaveAttribute("data-drehung", "345");

		await page.keyboard.press("+");
		await expect(baustein).toHaveAttribute("data-groesse", "1.25");
		await page.keyboard.press("-");
		await page.keyboard.press("-");
		await page.keyboard.press("-");
		await expect(baustein).toHaveAttribute("data-groesse", "0.75");
		await expect(status).toContainText("Das ist die Grenze.");

		for (let i = 0; i < 8; i++) {
			await page.keyboard.press("ArrowUp");
		}

		await expect(baustein).toHaveAttribute("data-y", "0");
		await expect(status).toHaveText(
			"Baustein ist am Rand. Weiter geht es nicht.",
		);

		// Gleiche Aktionen über die Knöpfe
		const steuerung = page.getByRole("region", {
			name: "Ausgewähltes Fundstück ändern",
		});
		await expect(steuerung).toContainText("Ausgewählt: Baustein");
		await enter(
			page,
			steuerung.getByRole("button", { name: "nach rechts", exact: true }),
		);
		await expect(baustein).toHaveAttribute("data-x", "40");
		await enter(
			page,
			steuerung.getByRole("button", { name: "nach rechts drehen" }),
		);
		await expect(baustein).toHaveAttribute("data-drehung", "0");
		await enter(page, steuerung.getByRole("button", { name: "größer" }));
		await expect(baustein).toHaveAttribute("data-groesse", "1");
		await expect(steuerung).toContainText(
			"40 % von links, 0 % von oben, gedreht um 0 Grad, Größe 100 %.",
		);

		// Zweites Item, dann beide entfernen
		await enter(page, page.getByRole("button", { name: "Sanduhr hinzufügen" }));
		await expect(flaeche.getByRole("button")).toHaveCount(2);
		await pruefeBarrierefreiheit(page);

		await baustein.focus();
		await page.keyboard.press("Delete");
		await expect(status).toHaveText("Baustein ist von der Fläche entfernt.");
		const sanduhr = flaeche.getByRole("button", { name: "Sanduhr" });
		await expect(sanduhr).toBeFocused();
		await enter(page, steuerung.getByRole("button", { name: "entfernen" }));
		await expect(flaeche.getByRole("button")).toHaveCount(0);
		await expect(flaeche).toBeFocused();
		await expect(flaeche).toContainText("Die Fläche ist noch leer.");
		// Der leere Zustand steht nur einmal da; ohne Fundstück gibt es keine Werkzeuge und keinen Speichern-Knopf
		await expect(page.getByText(/noch leer/)).toHaveCount(1);
		await expect(steuerung).toHaveCount(0);
		await expect(
			page.getByRole("button", { name: "Bild speichern" }),
		).toHaveCount(0);
	});

	test("erster Bildschirm: Überschrift, ein Satz, darunter gleich die Arbeitsfläche", async ({
		page,
	}) => {
		await page.addInitScript(() => {
			const stand = {
				version: 1,
				fortschritt: {
					teamname: "",
					erledigteStationen: [1, 2, 3],
					items: ["baustein", "sanduhr", "porzellantasse"],
					collage: [],
				},
				einstellungen: {
					sprache: "standard",
					kontrast: "normal",
					vorlesen: false,
					altersstufe: "entdecken",
					vorleseTempo: 1,
				},
			};
			localStorage.setItem(
				"klassesachsen-demonstrator:stand",
				JSON.stringify(stand),
			);
		});
		await page.goto("./#/collage");
		const flaeche = page.getByRole("group", { name: "Collage-Fläche" });
		await expect(flaeche).toBeVisible();
		const box = await flaeche.boundingBox();
		// Vorher begann die Fläche bei etwa 1.300 px; jetzt im ersten Bildschirm (390 x 844)
		expect(box?.y ?? 9999).toBeLessThan(500);
		await expect(page.getByRole("main")).not.toContainText(
			/PNG|JSON|Pixel|2048|Item|Gegenstand|KI-Bild/,
		);
		// Reihenfolge: Fläche, Fundstücke dazulegen, Hintergrund
		const oben = async (l: Locator) => (await l.boundingBox())?.y ?? 0;
		const vorrat = await oben(
			page.getByRole("heading", { name: "Fundstücke dazulegen" }),
		);
		const hintergrund = await oben(
			page.getByRole("radiogroup", { name: "Hintergrund" }),
		);
		expect(box?.y ?? 0).toBeLessThan(vorrat);
		expect(vorrat).toBeLessThan(hintergrund);
		await pruefeBarrierefreiheit(page);
	});

	test('Doro passt zum Zustand, Hintergründe 2 x 2, "Bild speichern" haftet unten', async ({
		page,
	}) => {
		await page.addInitScript(() => {
			if (sessionStorage.getItem("test-stand-gesetzt")) {
				return;
			}

			sessionStorage.setItem("test-stand-gesetzt", "1");
			const stand = {
				version: 1,
				fortschritt: {
					teamname: "",
					erledigteStationen: [1, 2, 3],
					items: ["baustein", "sanduhr", "porzellantasse"],
					collage: [],
				},
				einstellungen: {
					sprache: "standard",
					kontrast: "normal",
					vorlesen: false,
					altersstufe: "entdecken",
					vorleseTempo: 1,
				},
			};
			localStorage.setItem(
				"klassesachsen-demonstrator:stand",
				JSON.stringify(stand),
			);
		});
		await page.goto("./#/collage");
		const doro = page.getByRole("complementary", { name: "Doro, die Dohle" });
		// Leer: Es gibt noch keinen Knopf zum Speichern, also sagt Doro auch nichts vom Speichern
		await expect(doro).toContainText(
			"Hier macht ihr ein Bild aus euren Fundstücken.",
		);
		await expect(doro).not.toContainText("speicher");
		await expect(
			page.getByRole("button", { name: "Bild speichern" }),
		).toHaveCount(0);

		// Vier Hintergründe gleichmäßig: zwei Reihen mit je zwei Kacheln
		const kacheln = page.locator(".collage-hintergrund-wahl");
		await expect(kacheln).toHaveCount(4);
		const oben: number[] = [];
		for (let i = 0; i < 4; i++) {
			oben.push(Math.round((await kacheln.nth(i).boundingBox())?.y ?? -1));
		}

		expect(oben[0]).toBe(oben[1]);
		expect(oben[2]).toBe(oben[3]);
		expect(oben[2]).toBeGreaterThan(oben[0] ?? 0);

		await enter(
			page,
			page.getByRole("button", { name: "Baustein hinzufügen" }),
		);
		await expect(doro).toContainText("speichert es");
		// Ganz oben auf der Seite ist der Hauptknopf trotzdem sichtbar (haftende Leiste)
		await page.evaluate(() => {
			window.scrollTo(0, 0);
		});
		const speichern = page.getByRole("button", { name: "Bild speichern" });
		await expect(speichern).toBeInViewport();
		const knopf = await speichern.boundingBox();
		expect((knopf?.y ?? 0) + (knopf?.height ?? 0)).toBeLessThanOrEqual(844);
		await pruefeBarrierefreiheit(page);
		// Per Tastatur auslösen; die Meldung steht direkt neben dem Knopf
		await enter(page, speichern);
		await expect(
			page.locator(".collage-speichern-leiste .collage-export-meldung"),
		).toHaveText("Euer Bild ist gespeichert.");
		await expect(
			page.getByRole("link", { name: "Bild", exact: true }),
		).toBeInViewport();
	});

	test("200 % Schrift: Collage ohne waagerechtes Scrollen, Speichern erreichbar", async ({
		page,
		browserName,
	}) => {
		await sammleAlleItems(page, browserName);
		await geheZu(page, "#/collage");
		await enter(page, page.getByRole("button", { name: "Sanduhr hinzufügen" }));
		await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
		const ueberstand = await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth,
		);
		expect(ueberstand).toBeLessThanOrEqual(1);
		const speichern = page.getByRole("button", { name: "Bild speichern" });
		await tabBis(page, browserName, speichern, 120);
		await expect(speichern).toBeInViewport();
	});

	test("Ziehen mit dem Zeiger verschiebt ein Item (zusätzliche Bedienung)", async ({
		page,
		browserName,
	}) => {
		await sammleAlleItems(page, browserName);
		await geheZu(page, "#/collage");
		await enter(
			page,
			page.getByRole("button", { name: "Porzellantasse hinzufügen" }),
		);
		const tasse = page
			.getByRole("group", { name: "Collage-Fläche" })
			.getByRole("button", { name: "Porzellantasse" });
		await page
			.getByRole("group", { name: "Collage-Fläche" })
			.scrollIntoViewIfNeeded();
		const flaeche = await page
			.getByRole("group", { name: "Collage-Fläche" })
			.boundingBox();
		const box = await tasse.boundingBox();
		if (!flaeche || !box) {
			throw new Error("Fläche nicht sichtbar");
		}

		const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
		await page.mouse.move(start.x, start.y);
		await page.mouse.down();
		await page.mouse.move(
			start.x + flaeche.width * 0.2,
			start.y + flaeche.width * 0.1,
			{ steps: 5 },
		);
		await page.mouse.up();
		await expect(tasse).toHaveAttribute("data-x", "50");
		await expect(tasse).toHaveAttribute("data-y", "40");
		await expect(page.locator(".collage-ansage")).toHaveText(
			"Porzellantasse: 50 % von links, 40 % von oben.",
		);
	});

	test("Export: PNG 2048 x 2048, Vorschau 512 x 512 und Metadaten ohne Teamnamen", async ({
		page,
		browserName,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		const teamname = "Klasse 6b Burgfüchse";
		await page.goto("./#/");
		await page.getByLabel("Teamname (freiwillig)").focus();
		await page.keyboard.type(teamname);

		await sammleAlleItems(page, browserName);
		await geheZu(page, "#/collage");
		for (const name of ["Baustein", "Sanduhr", "Porzellantasse"]) {
			await enter(
				page,
				page.getByRole("button", { name: `${name} hinzufügen` }),
			);
		}

		await enter(page, page.getByRole("button", { name: "Bild speichern" }));
		await expect(page.locator(".collage-export-meldung")).toHaveText(
			"Euer Bild ist gespeichert.",
		);
		await expect(page.getByRole("main")).toContainText(
			"Euer Teamname steht nicht darin.",
		);
		await expect(page.getByRole("main")).not.toContainText(
			/PNG|JSON|Pixel|2048/,
		);
		await pruefeBarrierefreiheit(page);

		const laden = async (name: string): Promise<Download> => {
			const link = page.getByRole("link", { name, exact: true });
			await link.focus();
			const [download] = await Promise.all([
				page.waitForEvent("download"),
				page.keyboard.press("Enter"),
			]);

			return download;
		};

		const bild = await laden("Bild");
		expect(bild.suggestedFilename()).toMatch(
			new RegExp(`^bildbeitrag-${UUID}\\.png$`),
		);
		const kennung = bild
			.suggestedFilename()
			.slice("bildbeitrag-".length, -".png".length);
		expect(pngMasse(await dateiInhalt(bild))).toEqual({
			breite: 2048,
			hoehe: 2048,
		});

		const vorschau = await laden("Kleines Vorschaubild");
		expect(vorschau.suggestedFilename()).toMatch(
			new RegExp(`^bildbeitrag-${kennung}-vorschau\\.(webp|png)$`),
		);
		const vorschauDaten = await dateiInhalt(vorschau);
		const istWebp = vorschau.suggestedFilename().endsWith(".webp");
		expect(
			istWebp ? webpMasse(vorschauDaten) : pngMasse(vorschauDaten),
		).toEqual({ breite: 512, hoehe: 512 });

		const json = await laden("Beschreibung für die Ausstellung");
		expect(json.suggestedFilename()).toBe(`bildbeitrag-${kennung}.json`);
		const text = (await dateiInhalt(json)).toString("utf8");
		const metadaten = JSON.parse(text);
		expect(metadaten).toMatchObject({
			kennung,
			art: "item-collage",
			items: ["baustein", "sanduhr", "porzellantasse"],
			bild: {
				datei: bild.suggestedFilename(),
				format: "image/png",
				breite: 2048,
				hoehe: 2048,
			},
			vorschau: {
				datei: vorschau.suggestedFilename(),
				format: istWebp ? "image/webp" : "image/png",
				breite: 512,
				hoehe: 512,
			},
		});
		expect(new Date(metadaten.erstellt).toISOString()).toBe(metadaten.erstellt);
		for (const teil of [teamname, "Klasse 6b", "Burgfüchse"]) {
			expect(text).not.toContain(teil);
			expect(
				bild.suggestedFilename() + vorschau.suggestedFilename(),
			).not.toContain(teil);
		}

		expect(fremd).toEqual([]);
	});

	test("Hintergrund per Tastatur wählen; er bleibt gemerkt und steckt im Export", async ({
		page,
		browserName,
	}) => {
		await sammleAlleItems(page, browserName);
		await geheZu(page, "#/collage");
		const gruppe = page.getByRole("radiogroup", { name: "Hintergrund" });
		await expect(gruppe.getByRole("radio")).toHaveCount(4);
		const elbufer = gruppe.getByRole("radio", { name: "Elbufer" });
		await expect(elbufer).toBeChecked();
		const flaeche = page.getByRole("group", { name: "Collage-Fläche" });
		await expect(flaeche).toHaveAttribute("data-hintergrund", "elbufer");

		await page.locator("#seitentitel").focus();
		await tabBis(page, browserName, elbufer);
		await page.keyboard.press("ArrowRight");
		await expect(gruppe.getByRole("radio", { name: "Burghof" })).toBeChecked();
		await page.keyboard.press("ArrowRight");
		const nacht = gruppe.getByRole("radio", { name: "Sternennacht" });
		await expect(nacht).toBeChecked();
		await expect(nacht).toBeFocused();
		await expect(flaeche).toHaveAttribute("data-hintergrund", "sternennacht");
		await pruefeBarrierefreiheit(page);

		// Nach einem Seitenwechsel ist die Wahl noch da
		await geheZu(page, "#/album");
		await geheZu(page, "#/collage");
		await expect(nacht).toBeChecked();

		await enter(page, page.getByRole("button", { name: "Sanduhr hinzufügen" }));
		await enter(page, page.getByRole("button", { name: "Bild speichern" }));
		const link = page.getByRole("link", { name: "Bild", exact: true });
		await link.focus();
		const [download] = await Promise.all([
			page.waitForEvent("download"),
			page.keyboard.press("Enter"),
		]);
		const bild = await dateiInhalt(download);
		expect(pngMasse(bild)).toEqual({ breite: 2048, hoehe: 2048 });
		// Die Ecke oben links hat die Himmelsfarbe der Sternennacht (#1f2f5a)
		const ecke = pngEckpixel(bild);
		expect(
			farbAbstand(ecke, "1f2f5a"),
			`Eckpixel #${ecke}`,
		).toBeLessThanOrEqual(3);

		// Hintergrund wechseln macht die Dateien veraltet
		await gruppe.getByRole("radio", { name: "Weißes Blatt" }).check();
		await expect(
			page.getByText("Ihr habt das Bild geändert. Speichert es noch einmal."),
		).toBeVisible();
	});

	test("Bildbeitrag wird für die Lehrkräfte-Ansicht gemerkt, ohne Teamnamen", async ({
		page,
		browserName,
	}) => {
		const teamname = "Die Zinnenzwerge";
		await page.goto("./#/");
		await page.getByLabel("Teamname (freiwillig)").focus();
		await page.keyboard.type(teamname);
		await sammleAlleItems(page, browserName);
		await geheZu(page, "#/collage");
		await enter(
			page,
			page.getByRole("button", { name: "Baustein hinzufügen" }),
		);
		await enter(
			page,
			page.getByRole("button", { name: "Porzellantasse hinzufügen" }),
		);
		await enter(page, page.getByRole("button", { name: "Bild speichern" }));
		await expect(page.locator(".collage-export-meldung")).toHaveText(
			"Euer Bild ist gespeichert.",
		);

		const ausstellung = page.locator(".collage-ausstellung");
		await expect(ausstellung).toContainText(
			"Eure Lehrkraft kann das Bild für die Ausstellung freigeben.",
		);
		const lehrkraft = ausstellung.getByRole("link", {
			name: "Zur Ansicht für Lehrkräfte",
		});
		await expect(lehrkraft).toHaveAttribute("href", "#/lehrkraft");

		const json = page.getByRole("link", {
			name: "Beschreibung für die Ausstellung",
		});
		const kennung = ((await json.getAttribute("download")) ?? "").slice(
			"bildbeitrag-".length,
			-".json".length,
		);
		expect(kennung).toMatch(new RegExp(`^${UUID}$`));

		const gemerkt = await page.evaluate(() =>
			localStorage.getItem("klassesachsen-demonstrator:bildbeitraege"),
		);
		expect(gemerkt).not.toBeNull();
		expect(gemerkt).not.toContain(teamname);
		const liste = JSON.parse(gemerkt ?? "[]") as {
			kennung: string;
			erstellt: string;
			vorschau: string;
			items: string[];
			freigabe: string;
		}[];
		expect(liste).toHaveLength(1);
		const beitrag = liste[0];
		expect(beitrag).toMatchObject({
			kennung,
			items: ["baustein", "porzellantasse"],
			freigabe: "offen",
		});
		expect(new Date(beitrag?.erstellt ?? "").toISOString()).toBe(
			beitrag?.erstellt,
		);
		expect(beitrag?.vorschau).toMatch(/^data:image\/(webp|jpeg|png);base64,/);
		const masse = await page.evaluate(async (url) => {
			const bild = new Image();
			bild.src = url;
			await bild.decode();

			return { breite: bild.naturalWidth, hoehe: bild.naturalHeight };
		}, beitrag?.vorschau ?? "");
		expect(masse).toEqual({ breite: 256, hoehe: 256 });
		await pruefeBarrierefreiheit(page);
	});
});
