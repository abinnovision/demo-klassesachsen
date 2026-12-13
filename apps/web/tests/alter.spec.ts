import { expect, test } from "@playwright/test";

import { pruefeBarrierefreiheit, tabTaste } from "./helfer";

import type { Page } from "@playwright/test";

/*
 * Zwei Altersdarstellungen (LV 4.2): "entdecken" (Klasse 4 und 5) und "forschen" (Klasse 6 bis 8).
 * Erster Schritt auf der Startseite ist die Wahl der Klasse; sie wirkt sofort und bleibt gespeichert.
 */

const html = (page: Page) => page.locator("html");
const doro = (page: Page) =>
	page.getByRole("complementary", { name: "Doro, die Dohle" });

/** Die Klassenwahl auf der Startseite (nicht die gleichnamige Auswahl im eingeklappten Einstellungsmenü). */
function klassenwahl(page: Page) {
	return page
		.getByRole("main")
		.getByRole("radiogroup", { name: "Welche Klasse seid ihr?" });
}

async function forschenWaehlen(page: Page): Promise<void> {
	await page.goto("./#/");
	await klassenwahl(page)
		.getByRole("radio", { name: "Klasse 6 bis 8" })
		.check();
	await expect(html(page)).toHaveAttribute("data-alter", "forschen");
}

/** Liest die gespeicherte Altersstufe direkt aus IndexedDB (W6: Datenbank und Schlüssel). */
function gespeicherteStufe(page: Page): Promise<string | null> {
	return page.evaluate(
		() =>
			new Promise<string | null>((resolve) => {
				const anfrage = indexedDB.open("klassesachsen-demonstrator");
				anfrage.onupgradeneeded = () => anfrage.transaction?.abort();
				anfrage.onerror = () => {
					resolve(null);
				};

				anfrage.onsuccess = () => {
					const db = anfrage.result;
					if (!db.objectStoreNames.contains("stand")) {
						db.close();
						resolve(null);

						return;
					}

					const lesen = db
						.transaction("stand")
						.objectStore("stand")
						.get("klassesachsen-demonstrator:stand");
					lesen.onsuccess = () => {
						db.close();
						const stand = lesen.result as
							{ einstellungen?: { altersstufe?: string } } | undefined;
						resolve(stand?.einstellungen?.altersstufe ?? null);
					};

					lesen.onerror = () => {
						db.close();
						resolve(null);
					};
				};
			}),
	);
}

test.describe("Altersdarstellung", () => {
	test("Startseite fragt zuerst nach der Klasse, Wahl per Tastatur wirkt sofort", async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/");
		const gruppe = klassenwahl(page);
		const klein = gruppe.getByRole("radio", { name: "Klasse 4 und 5" });
		const gross = gruppe.getByRole("radio", { name: "Klasse 6 bis 8" });
		// Beim ersten Start ist keine Klasse angehakt; bis zur Wahl gilt still "entdecken".
		await expect(klein).not.toBeChecked();
		await expect(gross).not.toBeChecked();
		await expect(html(page)).toHaveAttribute("data-alter", "entdecken");

		// Im Inhalt zuerst die Schnellschalter (Vorlesen, einfache Sprache), dann die Klassenwahl
		const main = page.getByRole("main");
		await main.focus();
		await page.keyboard.press(tabTaste(browserName));
		await expect(
			main.getByRole("checkbox", { name: "Vorlesen" }),
		).toBeFocused();
		await page.keyboard.press(tabTaste(browserName));
		await expect(
			main.getByRole("checkbox", { name: "Einfache Sprache" }),
		).toBeFocused();
		await page.keyboard.press(tabTaste(browserName));
		await expect(klein).toBeFocused();

		await page.keyboard.press("ArrowRight");
		await expect(gross).toBeChecked();
		await expect(gross).toBeFocused();
		await expect(html(page)).toHaveAttribute("data-alter", "forschen");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Forschungsauftrag Albrechtsburg",
		);
		await expect(
			main.getByText("Darstellung für Klasse 6 bis 8 ist eingestellt."),
		).toBeAttached();
		await expect(
			main.getByRole("link", { name: "Auftrag starten" }),
		).toBeVisible();

		await page.keyboard.press("ArrowLeft");
		await expect(klein).toBeChecked();
		await expect(html(page)).toHaveAttribute("data-alter", "entdecken");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Die Quest an der Albrechtsburg",
		);
		await expect(main.getByRole("link", { name: "Los geht's" })).toBeVisible();
	});

	test("Erster Start: keine Klasse angehakt, Los geht's bleibt bedienbar, eine Wahl bleibt gemerkt", async ({
		page,
	}) => {
		await page.goto("./#/");
		const gruppe = klassenwahl(page);
		await expect(gruppe.getByRole("radio", { checked: true })).toHaveCount(0);
		await pruefeBarrierefreiheit(page);
		// Ohne Wahl geht es trotzdem los, in der Grundeinstellung "entdecken"; gemerkt wird dabei nichts.
		await page
			.getByRole("main")
			.getByRole("link", { name: "Los geht's" })
			.click();
		await expect(html(page)).toHaveAttribute("data-alter", "entdecken");
		await page.goto("./#/");
		await expect(gruppe.getByRole("radio", { checked: true })).toHaveCount(0);
		// Eine Wahl bleibt nach dem Neuladen angehakt.
		await gruppe.getByRole("radio", { name: "Klasse 4 und 5" }).check();
		await page.reload();
		await expect(
			gruppe.getByRole("radio", { name: "Klasse 4 und 5" }),
		).toBeChecked();
		await expect(
			gruppe.getByRole("radio", { name: "Klasse 6 bis 8" }),
		).not.toBeChecked();
	});

	test('"forschen": Forschungsauftrag ohne Doro auf der Startseite, sachlicher Rahmen', async ({
		page,
	}) => {
		await forschenWaehlen(page);
		const main = page.getByRole("main");
		await expect(main).toContainText("kein Produkt der Auftraggeberin");
		await expect(main).toContainText("Albrechtsburg Meißen · 3 Stationen");
		await expect(main.getByRole("complementary")).toHaveCount(0);
		await expect(page.locator(".start-titelbild .illu-ruhig")).toHaveCount(1);

		const banner = page.getByRole("banner");
		await expect(
			banner.getByRole("navigation").getByRole("link", { name: "Fundstücke" }),
		).toBeVisible();
		await page.goto("./#/ort/albrechtsburg");
		await expect(banner).toContainText("0 von 3 Stationen erledigt");
		await expect(
			banner.getByRole("list", { name: "Stationen des Auftrags" }),
		).toBeVisible();
		await page.goto("./#/");

		// Nur eine Auswahl der Klasse auf der Startseite; im Einstellungsmenü heißt sie weiter "Darstellung"
		await expect(main.getByRole("radio")).toHaveCount(2);
		await banner.getByRole("button", { name: "Einstellungen" }).click();
		await expect(
			banner.getByRole("group", { name: "Darstellung" }),
		).toBeVisible();
		await banner.getByLabel("Entdecken (Klasse 4 und 5)").check();
		await expect(html(page)).toHaveAttribute("data-alter", "entdecken");
		// Die Klasse ist gewählt: In "entdecken" begrüßt Doro jetzt unter der Klassenwahl
		await expect(doro(page)).toContainText("Kra, hallo!");
	});

	test('"forschen": Doros Hinweis heißt schlicht "Hinweis", kleine Figur, nie "Randnotiz"', async ({
		page,
	}) => {
		await forschenWaehlen(page);
		await page.goto("./#/gibtsnicht");
		await expect(doro(page)).toHaveClass(/erzaehler-notiz/);
		await expect(doro(page).locator(".erzaehler-name")).toHaveText("Hinweis");
		await expect(doro(page)).not.toContainText("Randnotiz");
		await expect(doro(page)).not.toContainText("Kra");
	});

	test('Kopfzeile bleibt in "forschen" auf 390 px kompakt', async ({
		page,
	}) => {
		await forschenWaehlen(page);
		await page.goto("./#/album");
		const kopf = await page.getByRole("banner").boundingBox();
		expect(kopf?.height ?? 999).toBeLessThanOrEqual(120);
		await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
	});

	test('"forschen": Hauptknopf auf 390 x 844 im ersten Bildschirm', async ({
		page,
	}) => {
		await forschenWaehlen(page);
		await page.evaluate(() => {
			window.scrollTo(0, 0);
		});
		await expect(
			page.getByRole("main").getByText("kein Produkt der Auftraggeberin"),
		).toBeInViewport();
		const los = await page
			.getByRole("main")
			.getByRole("link", { name: "Auftrag starten" })
			.boundingBox();
		expect(los?.y ?? 9999, "Oberkante des Hauptknopfs").toBeLessThan(844 - 40);
	});

	test("Darstellung bleibt nach dem Neuladen erhalten", async ({ page }) => {
		await forschenWaehlen(page);
		await expect.poll(() => gespeicherteStufe(page)).toBe("forschen");
		await page.reload();
		await expect(html(page)).toHaveAttribute("data-alter", "forschen");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Forschungsauftrag Albrechtsburg",
		);
		await expect(
			klassenwahl(page).getByRole("radio", { name: "Klasse 6 bis 8" }),
		).toBeChecked();
	});

	for (const [route, titel, mitDoro] of [
		["#/", "Forschungsauftrag Albrechtsburg", false],
		["#/info", "Über den Demonstrator", true],
		["#/gibtsnicht", "Seite nicht gefunden", true],
	] as const) {
		test(`"forschen": ${route} ohne axe-Verstöße, auch mit hohem Kontrast und einfacher Sprache`, async ({
			page,
		}) => {
			// zwei vollständige axe-Prüfungen
			test.setTimeout(60_000);
			await forschenWaehlen(page);
			await page.goto(`./${route}`);
			await expect(page.getByRole("heading", { level: 1 })).toHaveText(titel);
			await expect(doro(page)).toHaveCount(mitDoro ? 1 : 0);
			await pruefeBarrierefreiheit(page);

			const banner = page.getByRole("banner");
			await banner.getByRole("button", { name: "Einstellungen" }).click();
			await banner.getByLabel("Hoher Kontrast").check();
			await banner.getByLabel("Einfache Sprache").check();
			await expect(html(page)).toHaveAttribute("data-kontrast", "hoch");
			await expect(html(page)).toHaveAttribute("data-alter", "forschen");
			await pruefeBarrierefreiheit(page);
		});
	}

	test('"forschen" in einfacher Sprache: Doros Hinweis in der einfachen Fassung', async ({
		page,
	}) => {
		await forschenWaehlen(page);
		await page.getByRole("main").getByLabel("Einfache Sprache").check();
		await expect(
			page.getByLabel("Name für euer Team (freiwillig)"),
		).toBeVisible();
		await page.goto("./#/gibtsnicht");
		await expect(doro(page)).toContainText("Geht zurück zum Start.");
	});

	test('"forschen" bei 200 % Schrift: Start, Info und Fehlerseite ohne waagerechtes Scrollen', async ({
		page,
	}) => {
		await forschenWaehlen(page);
		for (const route of ["#/", "#/info", "#/gibtsnicht"]) {
			await page.goto(`./${route}`);
			await page.addStyleTag({
				content: "html { font-size: 200% !important; }",
			});
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			const ueberstand = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth,
			);
			expect(
				ueberstand,
				`waagerechtes Scrollen auf ${route}`,
			).toBeLessThanOrEqual(1);
		}
	});
});
