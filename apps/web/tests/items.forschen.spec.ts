/*
 * Album und Collage in der Darstellung "forschen" (Klasse 6 bis 8): Seiten "Fundstücke" und "Collage" (Bildbeitrag).
 * Der Stand wird über localStorage vorgegeben (so ist der Test unabhängig von den Minigames);
 * einmal wird die Darstellung über das Einstellungsmenü gewählt.
 */
import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { inflateSync } from "node:zlib";

import { pruefeBarrierefreiheit, sammleFremdeAnfragen } from "./helfer";
import { tabBis } from "./items.helfer";

import type { Locator, Page } from "@playwright/test";

const ALLE = ["baustein", "sanduhr", "porzellantasse"];

/** Gibt einen gespeicherten Stand vor, einmal je Tab (nach "Daten löschen" oder Neuladen nicht erneut). */
async function standVorgeben(
	page: Page,
	{
		items = [] as string[],
		altersstufe = "forschen",
		kontrast = "normal",
	} = {},
): Promise<void> {
	const stand = {
		version: 1,
		fortschritt: {
			teamname: "",
			erledigteStationen: items.map((_, i) => i + 1),
			items,
			collage: [],
		},
		einstellungen: {
			sprache: "standard",
			kontrast,
			vorlesen: false,
			altersstufe,
			vorleseTempo: 1,
		},
	};
	await page.addInitScript((s) => {
		if (sessionStorage.getItem("test-stand-gesetzt")) {
			return;
		}

		sessionStorage.setItem("test-stand-gesetzt", "1");
		localStorage.setItem("klassesachsen-demonstrator:stand", JSON.stringify(s));
	}, stand);
}

/** Farbe des Pixels oben links aus einem PNG mit 8 Bit je Kanal (erste Zeile: Bytes sind bei jedem Filter roh). */
function pngEckpixel(b: Buffer): string {
	const daten: Buffer[] = [];
	for (let i = 8; i < b.length;) {
		const laenge = b.readUInt32BE(i);
		if (b.subarray(i + 4, i + 8).toString("ascii") === "IDAT") {
			daten.push(b.subarray(i + 8, i + 8 + laenge));
		}

		i += 12 + laenge;
	}

	const roh = inflateSync(Buffer.concat(daten));

	return [...roh.subarray(1, 4)]
		.map((x) => x.toString(16).padStart(2, "0"))
		.join("");
}

async function enter(page: Page, ziel: Locator): Promise<void> {
	await ziel.focus();
	await page.keyboard.press("Enter");
}

async function einstellungAendern(
	page: Page,
	beschriftung: string | RegExp,
): Promise<void> {
	await enter(
		page,
		page.getByRole("banner").getByRole("button", { name: "Einstellungen" }),
	);
	const feld = page.getByRole("banner").getByLabel(beschriftung);
	await feld.focus();
	await page.keyboard.press("Space");
	await page.keyboard.press("Escape");
}

async function ohneWaagerechtesScrollen(page: Page): Promise<void> {
	await page.addStyleTag({
		content:
			"html { font-size: 200% !important; } * { hyphens: manual !important; -webkit-hyphens: manual !important; }",
	});
	const ueberstand = await page.evaluate(
		() => document.documentElement.scrollWidth - window.innerWidth,
	);
	expect(ueberstand).toBeLessThanOrEqual(0);
}

test.describe("Fundstücke (forschen)", () => {
	test("Darstellung über das Einstellungsmenü: leere Liste mit einer sachlichen Zeile", async ({
		page,
	}) => {
		await page.goto("./#/album");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Album");
		await einstellungAendern(page, "Forschen (Klasse 6 bis 8)");
		await expect(page.locator("html")).toHaveAttribute(
			"data-alter",
			"forschen",
		);

		const main = page.getByRole("main");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Fundstücke",
		);
		await expect(main).toContainText("0 von 3 Fundstücken gesichert.");
		await expect(page.locator(".album-karte-offen")).toHaveCount(3);
		await expect(main.getByText("offen", { exact: true })).toHaveCount(3);
		await expect(
			main.getByText("Fundort: Station 1, „Was geschah wann?“"),
		).toBeVisible();
		for (const name of ["Baustein", "Sanduhr", "Porzellantasse"]) {
			await expect(main.getByRole("heading", { level: 2, name })).toBeVisible();
		}

		// Keine Randnotiz von Doro, kein zusätzlicher Fortschrittsbalken
		await expect(page.getByRole("complementary", { name: "Doro" })).toHaveCount(
			0,
		);
		await expect(page.locator(".album-marke-gefunden")).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		await einstellungAendern(page, "Hoher Kontrast");
		await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
		await pruefeBarrierefreiheit(page);
	});

	test("alle Fundstücke gesichert; nur Tastatur weiter zur Collage", async ({
		page,
		browserName,
	}) => {
		await standVorgeben(page, { items: ALLE });
		await page.goto("./#/album");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Fundstücke",
		);
		const main = page.getByRole("main");
		await expect(main).toContainText("3 von 3 Fundstücken gesichert.");
		await expect(page.locator(".album-karte-gesammelt")).toHaveCount(3);
		await expect(page.locator(".album-marke-gefunden")).toHaveCount(3);
		await expect(page.locator(".album-marke-gefunden").first()).toHaveText(
			/^\W*gesichert$/,
		);
		await expect(main).toContainText("Porzellan war damals sehr wertvoll.");
		await expect(page.getByRole("complementary", { name: "Doro" })).toHaveCount(
			0,
		);
		await pruefeBarrierefreiheit(page);

		const weiter = main.getByRole("link", { name: "Zur Collage" });
		await page.locator("#seitentitel").focus();
		await tabBis(page, browserName, weiter);
		await page.keyboard.press("Enter");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Collage");
	});

	test("hoher Kontrast und 200 % Schrift ohne waagerechtes Scrollen", async ({
		page,
	}) => {
		await standVorgeben(page, { items: ["baustein"], kontrast: "hoch" });
		await page.goto("./#/album");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Fundstücke",
		);
		await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
		await pruefeBarrierefreiheit(page);
		await ohneWaagerechtesScrollen(page);
	});
});

test.describe("Collage (forschen)", () => {
	test("ohne Fundstücke: sachlicher Hinweis mit Link zur Karte", async ({
		page,
	}) => {
		await standVorgeben(page);
		await page.goto("./#/collage");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Collage");
		await expect(page.getByRole("main")).toContainText(
			"Noch keine Fundstücke gesichert.",
		);
		await expect(page.getByRole("button", { name: /hinzufügen/ })).toHaveCount(
			0,
		);
		await pruefeBarrierefreiheit(page);
	});

	test("nur Tastatur: Hintergrund, einfügen, verschieben, drehen, Größe, entfernen", async ({
		page,
		browserName,
	}) => {
		await standVorgeben(page, { items: ALLE });
		await page.goto("./#/collage");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Collage");
		const flaeche = page.getByRole("group", { name: "Bildfläche" });
		expect((await flaeche.boundingBox())?.y ?? 9999).toBeLessThan(500);

		// Hintergründe: zusätzlich zwei schlichte Varianten, Rasterpapier ist der Standard
		const gruppe = page.getByRole("radiogroup", { name: "Hintergrund" });
		await expect(gruppe.getByRole("radio")).toHaveCount(6);
		const papier = gruppe.getByRole("radio", { name: "Rasterpapier" });
		await expect(papier).toBeChecked();
		await expect(flaeche).toHaveAttribute("data-hintergrund", "papier");
		await page.locator("#seitentitel").focus();
		await tabBis(page, browserName, papier);
		await page.keyboard.press("ArrowRight");
		await expect(gruppe.getByRole("radio", { name: "Formen" })).toBeChecked();
		await expect(flaeche).toHaveAttribute("data-hintergrund", "grafik");

		// Einfügen per Tab und Enter
		const status = page.locator(".collage-ansage");
		const hinzu = page.getByRole("button", { name: "Baustein hinzufügen" });
		await page.locator("#seitentitel").focus();
		await tabBis(page, browserName, hinzu);
		await page.keyboard.press("Enter");
		await expect(status).toHaveText("Baustein liegt jetzt auf der Fläche.");

		const baustein = flaeche.getByRole("button", { name: "Baustein" });
		await page.locator("#seitentitel").focus();
		await tabBis(page, browserName, baustein, 5);
		await expect(baustein).toHaveAttribute("aria-pressed", "true");
		await page.keyboard.press("ArrowRight");
		await expect(baustein).toHaveAttribute("data-x", "35");
		await page.keyboard.press("r");
		await expect(baustein).toHaveAttribute("data-drehung", "15");
		await page.keyboard.press("+");
		await expect(baustein).toHaveAttribute("data-groesse", "1.25");

		// Gleiche Aktionen über die Werkzeugleiste
		const steuerung = page.getByRole("region", { name: "Auswahl bearbeiten" });
		await expect(steuerung).toContainText("Ausgewählt: Baustein");
		await enter(
			page,
			steuerung.getByRole("button", { name: "nach unten", exact: true }),
		);
		await expect(baustein).toHaveAttribute("data-y", "35");
		await enter(page, steuerung.getByRole("button", { name: "kleiner" }));
		await expect(baustein).toHaveAttribute("data-groesse", "1");
		await pruefeBarrierefreiheit(page);

		await baustein.focus();
		await page.keyboard.press("Delete");
		await expect(status).toHaveText("Baustein ist von der Fläche entfernt.");
		await expect(flaeche).toBeFocused();
		await expect(flaeche).toContainText(
			"Noch leer. Fügt unten ein Fundstück ein.",
		);

		await einstellungAendern(page, "Hoher Kontrast");
		await enter(page, page.getByRole("button", { name: "Sanduhr hinzufügen" }));
		await pruefeBarrierefreiheit(page);
	});

	test("Export bleibt 2048 x 2048 und nimmt den schlichten Hintergrund mit", async ({
		page,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		await standVorgeben(page, { items: ALLE });
		await page.goto("./#/collage");
		for (const name of ["Baustein", "Sanduhr", "Porzellantasse"]) {
			await enter(
				page,
				page.getByRole("button", { name: `${name} hinzufügen` }),
			);
		}

		await enter(
			page,
			page.getByRole("button", { name: "Bildbeitrag speichern" }),
		);
		await expect(page.locator(".collage-export-meldung")).toHaveText(
			"Euer Bildbeitrag ist gespeichert.",
		);
		await expect(
			page.getByRole("img", { name: "Vorschau von eurem Bildbeitrag" }),
		).toBeVisible();
		await expect(page.getByRole("main")).not.toContainText(
			/PNG|JSON|Pixel|2048/,
		);
		await pruefeBarrierefreiheit(page);

		const link = page.getByRole("link", { name: "Bildbeitrag", exact: true });
		await link.focus();
		const [download] = await Promise.all([
			page.waitForEvent("download"),
			page.keyboard.press("Enter"),
		]);
		const bild = await readFile(await download.path());
		expect(bild.subarray(12, 16).toString("ascii")).toBe("IHDR");
		expect({
			breite: bild.readUInt32BE(16),
			hoehe: bild.readUInt32BE(20),
		}).toEqual({ breite: 2048, hoehe: 2048 });
		// Ecke oben links in der Papierfarbe des Standard-Hintergrunds "Rasterpapier" (#f7f3ea)
		const ecke = pngEckpixel(bild);
		const abstand = Math.max(
			...[0, 2, 4].map((i) =>
				Math.abs(
					parseInt(ecke.slice(i, i + 2), 16) -
						parseInt("f7f3ea".slice(i, i + 2), 16),
				),
			),
		);
		expect(abstand, `Eckpixel #${ecke}`).toBeLessThanOrEqual(3);
		expect(fremd).toEqual([]);
	});

	test("200 % Schrift ohne waagerechtes Scrollen", async ({ page }) => {
		await standVorgeben(page, { items: ALLE });
		await page.goto("./#/collage");
		await enter(
			page,
			page.getByRole("button", { name: "Porzellantasse hinzufügen" }),
		);
		await expect(
			page.getByRole("region", { name: "Auswahl bearbeiten" }),
		).toContainText("Ausgewählt");
		await ohneWaagerechtesScrollen(page);
	});
});

test.describe("entdecken bleibt unverändert", () => {
	test("Album mit Doro und Collage ohne zusätzliche Hintergründe", async ({
		page,
	}) => {
		await standVorgeben(page, { items: ALLE, altersstufe: "entdecken" });
		await page.goto("./#/album");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Album");
		await expect(page.locator(".album-marke-gefunden")).toHaveCount(3);
		await expect(page.getByRole("complementary", { name: "Doro" })).toHaveCount(
			1,
		);
		await page.evaluate(() => {
			window.location.hash = "#/collage";
		});
		await expect(page.getByRole("heading", { level: 1 })).toHaveText("Collage");
		await expect(
			page.getByRole("radiogroup", { name: "Hintergrund" }).getByRole("radio"),
		).toHaveCount(4);
		await expect(page.getByRole("radio", { name: "Elbufer" })).toBeChecked();
	});
});

test.describe("Collage (forschen): Anordnung", () => {
	test('sechs Hintergründe als 3 x 2, Einleitung ohne "speichert", solange die Fläche leer ist', async ({
		page,
	}) => {
		await standVorgeben(page, { items: ALLE });
		await page.goto("./#/collage");
		await expect(page.getByRole("main")).toContainText(
			"Hier gestaltet ihr aus euren Fundstücken einen Bildbeitrag.",
		);
		const kacheln = page.locator(".collage-hintergrund-wahl");
		await expect(kacheln).toHaveCount(6);
		const oben: number[] = [];
		for (let i = 0; i < 6; i++) {
			oben.push(Math.round((await kacheln.nth(i).boundingBox())?.y ?? -1));
		}

		expect(new Set(oben.slice(0, 3)).size).toBe(1);
		expect(new Set(oben.slice(3)).size).toBe(1);
		expect(oben[3]).toBeGreaterThan(oben[0] ?? 0);
		await enter(
			page,
			page.getByRole("button", { name: "Baustein hinzufügen" }),
		);
		await expect(page.getByRole("main")).toContainText(
			"Ordnet eure Fundstücke an und speichert den Bildbeitrag.",
		);
		await page.evaluate(() => {
			window.scrollTo(0, 0);
		});
		await expect(
			page.getByRole("button", { name: "Bildbeitrag speichern" }),
		).toBeInViewport();
	});
});
