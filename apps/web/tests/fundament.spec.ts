import { expect, test } from "@playwright/test";

import {
	pruefeBarrierefreiheit,
	sammleFremdeAnfragen,
	tabTaste,
} from "./helfer";
import { stationLoesen } from "./stationen";

test.describe("Start", () => {
	test("zeigt Titel, Kennzeichnung und hat keine axe-Verstöße", async ({
		page,
	}) => {
		await page.goto("./#/");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Die Quest an der Albrechtsburg",
		);
		await expect(page.locator("main")).toContainText(
			"kein Produkt der Auftraggeberin",
		);
		await expect(page.locator("main")).toContainText(
			"Alles bleibt auf diesem Gerät.",
		);
		await expect(page.locator("html")).toHaveAttribute("lang", "de");
		await pruefeBarrierefreiheit(page);
	});

	test("Sprungmarke führt zum Inhalt, ohne die Seite zu wechseln", async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/info");
		await page.keyboard.press(tabTaste(browserName));
		const sprungmarke = page.getByRole("link", { name: "Zum Inhalt springen" });
		await expect(sprungmarke).toBeFocused();
		await page.keyboard.press("Enter");
		await expect(page.locator("main")).toBeFocused();
		await expect(page).toHaveURL(/#\/info$/);
	});

	test("Teamname: Vorschlag per Knopf, Los geht es zur Karte", async ({
		page,
	}) => {
		await page.goto("./#/");
		const feld = page.getByLabel("Teamname (freiwillig)");
		await page.getByRole("button", { name: "Namen vorschlagen" }).click();
		await expect(feld).toHaveValue("Die Burgfüchse");
		await feld.fill("Klasse 6b");
		await page.getByRole("link", { name: "Los geht's" }).click();
		await expect(page).toHaveURL(/#\/karte$/);
		await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
	});

	test("einfache Sprache auf der Startseite, hoher Kontrast im Menü", async ({
		page,
	}) => {
		await page.goto("./#/");
		await page.getByRole("main").getByLabel("Einfache Sprache").check();
		await expect(
			page.getByLabel("Name für euer Team (freiwillig)"),
		).toBeVisible();
		// Hoher Kontrast steht nur im Einstellungsmenü, nicht doppelt auf der Startseite
		await expect(
			page.getByRole("main").getByLabel("Starke Farben"),
		).toHaveCount(0);
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" })
			.click();
		await page.getByRole("banner").getByLabel("Starke Farben").check();
		await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
		await pruefeBarrierefreiheit(page);
	});

	test("Einstellungsmenü in der Kopfzeile öffnet und schließt mit Escape", async ({
		page,
	}) => {
		await page.goto("./#/info");
		const knopf = page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" });
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await knopf.click();
		await expect(knopf).toHaveAttribute("aria-expanded", "true");
		const kontrast = page.getByRole("banner").getByLabel("Hoher Kontrast");
		await kontrast.focus();
		await page.keyboard.press("Space");
		await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
		await page.keyboard.press("Escape");
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await expect(knopf).toBeFocused();
	});

	test("Escape schließt auch mit dem Fokus auf dem Knopf oder auf dem Regler", async ({
		page,
	}) => {
		await page.goto("./#/info");
		const knopf = page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" });
		// Fokus auf dem Knopf (per Tastatur geöffnet)
		await knopf.focus();
		await page.keyboard.press("Enter");
		await expect(knopf).toHaveAttribute("aria-expanded", "true");
		await page.keyboard.press("Escape");
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await expect(knopf).toBeFocused();

		// Fokus tief im Panel: Regler für das Vorlese-Tempo
		await knopf.click();
		await page
			.getByRole("banner")
			.getByRole("checkbox", { name: "Vorlesen" })
			.check();
		const tempo = page.getByRole("banner").getByRole("slider");
		await tempo.focus();
		await page.keyboard.press("Escape");
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await expect(knopf).toBeFocused();

		// Geöffnet, ohne dass ein Element im Panel den Fokus hat (WebKit fokussiert Knöpfe beim Klick nicht)
		await knopf.click();
		await page.evaluate(() =>
			(document.activeElement as HTMLElement | null)?.blur(),
		);
		await page.keyboard.press("Escape");
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
	});

	test('Einstellungsmenü liegt über dem Inhalt; Klick außerhalb und "Schließen" schließen', async ({
		page,
	}) => {
		await page.goto("./#/info");
		const knopf = page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" });
		const titel = page.getByRole("heading", { level: 1 });
		const vorher = await titel.boundingBox();
		await knopf.click();
		const panel = page.locator(".kopf-einstellungen");
		await expect(panel).toBeVisible();
		// Der Inhalt bleibt, wo er war (Overlay statt nach unten schieben)
		const nachher = await titel.boundingBox();
		expect(
			Math.abs((nachher?.y ?? 0) - (vorher?.y ?? 999)),
		).toBeLessThanOrEqual(1);
		const box = await panel.boundingBox();
		expect((box?.y ?? 999) + (box?.height ?? 0)).toBeLessThanOrEqual(844);
		await pruefeBarrierefreiheit(page);

		// Klick außerhalb (unter dem Panel) schließt
		await page.mouse.click(195, 838);
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await expect(panel).toBeHidden();

		// Knopf "Schließen" am Ende des Panels: Fokus zurück auf den Knopf
		await knopf.click();
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Schließen" })
			.click();
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await expect(knopf).toBeFocused();
	});

	test("Tab aus dem Menü hinaus schließt es, nichts Fokussiertes liegt darunter", async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/info");
		const knopf = page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" });
		await knopf.focus();
		await page.keyboard.press("Enter");
		const schliessen = page
			.getByRole("banner")
			.getByRole("button", { name: "Schließen" });
		// Reihenfolge: Knopf, Panel bis "Schließen", danach die Navigation
		for (
			let i = 0;
			i < 12 &&
			!(await schliessen.evaluate((el) => el === document.activeElement));
			i++
		) {
			await page.keyboard.press(tabTaste(browserName));
		}

		await expect(schliessen).toBeFocused();
		await expect(knopf).toHaveAttribute("aria-expanded", "true");
		await page.keyboard.press(tabTaste(browserName));
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await expect(page.locator(".kopf-einstellungen")).toBeHidden();
	});

	test("200 % Schrift: Menü innen scrollbar, jede Einstellung erreichbar", async ({
		page,
	}) => {
		await page.goto("./#/info");
		await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" })
			.click();
		const box = await page.locator(".kopf-einstellungen").boundingBox();
		expect((box?.y ?? 999) + (box?.height ?? 0)).toBeLessThanOrEqual(844);
		const forschen = page
			.getByRole("banner")
			.getByLabel("Forschen (Klasse 6 bis 8)");
		await forschen.scrollIntoViewIfNeeded();
		await expect(forschen).toBeInViewport();
		await forschen.check();
		await expect(page.locator("html")).toHaveAttribute(
			"data-alter",
			"forschen",
		);
		const ueberstand = await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth,
		);
		expect(ueberstand).toBeLessThanOrEqual(1);
	});

	test("Einstellungsmenü schließt beim Seitenwechsel", async ({ page }) => {
		await page.goto("./#/info");
		const knopf = page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" });
		await knopf.click();
		await expect(
			page.getByRole("banner").getByLabel("Hoher Kontrast"),
		).toBeVisible();
		await page.evaluate(() => {
			window.location.hash = "#/karte";
		});
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Karte von Sachsen",
		);
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await expect(
			page.getByRole("banner").getByLabel("Hoher Kontrast"),
		).toBeHidden();
	});
});

test.describe("Info", () => {
	test("nennt Zweck, Stand, Lizenz und Quellen und hat keine axe-Verstöße", async ({
		page,
	}) => {
		await page.goto("./#/info");
		const main = page.locator("main");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Über den Demonstrator",
		);
		for (const abschnitt of [
			"Zweck",
			"Stand",
			"Lizenz",
			"Bildbeitrag und KI",
			"Quellen der Inhalte",
			"Datenschutz",
			"Barrierefreiheit",
		]) {
			await expect(
				page.getByRole("heading", { level: 2, name: abschnitt }),
			).toBeVisible();
		}

		// Kennzeichnung genau einmal im Inhalt (im Abschnitt Zweck), dazu in der Fußzeile
		await expect(main.getByText("kein Produkt der Auftraggeberin")).toHaveCount(
			1,
		);
		await expect(main).toContainText("2.048 x 2.048 Pixeln");
		await expect(main).toContainText("Die Metadaten enthalten keine Namen.");
		await expect(main).toContainText("KI-Bild");
		await expect(main).toContainText("EUPL-1.2");
		await expect(main).toContainText("CC BY-SA 4.0");
		await expect(
			page.getByRole("link", { name: "Albrechtsburg, Wikipedia (englisch)" }),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
	});
});

test.describe("Routen", () => {
	const routen = [
		["#/", "Die Quest an der Albrechtsburg"],
		["#/karte", "Karte von Sachsen"],
		["#/ort/albrechtsburg", "Albrechtsburg Meißen"],
		["#/ort/albrechtsburg/station/1", "Was geschah wann?"],
		["#/ort/albrechtsburg/station/2", "Schätzt mal!"],
		["#/ort/albrechtsburg/station/3", "Das Geheimnis des Porzellans"],
		["#/album", "Album"],
		["#/collage", "Collage"],
		["#/fertig", "Noch nicht geschafft"],
		["#/info", "Über den Demonstrator"],
		["#/lehrkraft", "Für Lehrkräfte"],
		["#/gibtsnicht", "Seite nicht gefunden"],
		["#/ort/gibtsnicht", "Seite nicht gefunden"],
		["#/ort/albrechtsburg/station/9", "Seite nicht gefunden"],
	] as const;

	for (const [route, titel] of routen) {
		test(`${route} ist erreichbar`, async ({ page }) => {
			await page.goto(`./${route}`);
			await expect(page.getByRole("heading", { level: 1 })).toHaveText(titel);
		});
	}

	test("Durchlauf über alle Stationen zählt den Fortschritt", async ({
		page,
		baseURL,
		browserName,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		await page.goto("./#/ort/albrechtsburg");
		await page.getByRole("link", { name: "Station 1 starten" }).click();
		for (const nr of [1, 2, 3]) {
			await expect(page.getByRole("banner")).toContainText(
				`Station ${String(nr)} von 3`,
			);
			await stationLoesen(page, browserName, nr);
			await page
				.getByRole("link", { name: nr < 3 ? "Weiter" : "Zum Abschluss" })
				.click();
		}

		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Geschafft!",
		);
		// Fortschritt steht nur auf Ort und Station, nicht auf dem Abschluss
		await expect(
			page.getByRole("banner").locator(".kopf-fortschritt"),
		).toHaveCount(0);
		await page.goto("./#/ort/albrechtsburg");
		await expect(page.getByRole("banner")).toContainText(
			"3 von 3 Stationen geschafft",
		);
		await page.goto("./#/fertig");
		await page
			.getByRole("button", { name: "Daten auf diesem Gerät löschen" })
			.click();
		await page.getByRole("button", { name: "Ja, löschen" }).click();
		await page.goto("./#/ort/albrechtsburg");
		await expect(page.getByRole("banner")).toContainText(
			"0 von 3 Stationen geschafft",
		);
		expect(fremd).toEqual([]);
	});
});

test.describe("Rahmen und Startseite (Gestaltung)", () => {
	test("Kopfzeile: Fortschrittspfad nennt jeden Stationspunkt in Worten", async ({
		page,
	}) => {
		await page.goto("./#/ort/albrechtsburg");
		const punkte = page
			.getByRole("banner")
			.getByRole("list", { name: "Stationen der Quest" })
			.getByRole("listitem");
		await expect(punkte).toHaveCount(3);
		await expect(punkte.nth(0)).toContainText("Station 1: kommt als Nächstes");
		await expect(punkte.nth(1)).toContainText("Station 2: noch offen");
		await expect(punkte.nth(2)).toContainText("Station 3: noch offen");

		await page.goto("./#/ort/albrechtsburg/station/2");
		const hier = page.getByRole("banner").locator('[aria-current="step"]');
		await expect(hier).toHaveCount(1);
		await expect(hier).toContainText("Station 2: hier seid ihr gerade");
		await expect(page.getByRole("banner")).toContainText("Station 2 von 3");
	});

	test("Navigation: Spiel-Reiter und abgesetzt der Link für Lehrkräfte", async ({
		page,
	}) => {
		await page.goto("./#/");
		const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
		for (const name of [
			"Karte",
			"Album",
			"Collage",
			"Info",
			"Für Lehrkräfte",
		]) {
			await expect(nav.getByRole("link", { name, exact: true })).toBeVisible();
		}

		await nav.getByRole("link", { name: "Für Lehrkräfte" }).click();
		await expect(page).toHaveURL(/#\/lehrkraft$/);
		await expect(
			nav.getByRole("link", { name: "Für Lehrkräfte" }),
		).toHaveAttribute("aria-current", "page");
	});

	test("Navigation: aria-current nur, wo der Reiter die aktuelle Seite ist", async ({
		page,
	}) => {
		const nav = page.getByRole("navigation", { name: "Hauptnavigation" });
		const markiert = nav.locator("[aria-current]");
		await page.goto("./#/karte");
		await expect(markiert).toHaveCount(1);
		await expect(nav.getByRole("link", { name: "Karte" })).toHaveAttribute(
			"aria-current",
			"page",
		);
		// Ort, Station, Abschluss und Startseite sind keine Reiter: nichts markiert (auch nicht "Karte")
		for (const route of [
			"#/ort/albrechtsburg",
			"#/ort/albrechtsburg/station/2",
			"#/fertig",
			"#/",
		]) {
			await page.goto(`./${route}`);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			await expect(markiert, route).toHaveCount(0);
		}
	});

	test("Marke bricht bei 200 % Zoom und 200 % Schrift nicht im Wort um", async ({
		page,
	}) => {
		const einzeilig = async () => {
			const zeilen = await page
				.getByRole("banner")
				.locator(".kopf-marke-name")
				.evaluate(
					(el) =>
						el.getBoundingClientRect().height /
						parseFloat(getComputedStyle(el).fontSize),
				);
			expect(zeilen, "Höhe der Marke in Schriftgrößen").toBeLessThan(1.8);
			const ueberstand = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth,
			);
			expect(ueberstand).toBeLessThanOrEqual(1);
		};

		// 200 % Zoom auf 390 x 844 entspricht 195 x 422 CSS-Pixeln
		await page.setViewportSize({ width: 195, height: 422 });
		await page.goto("./#/ort/albrechtsburg/station/1");
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		await einzeilig();
		await page.setViewportSize({ width: 390, height: 844 });
		await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
		await einzeilig();
	});

	test("Fortschritt nur auf Ort und Station, sonst nicht in der Kopfzeile", async ({
		page,
	}) => {
		for (const route of [
			"#/",
			"#/karte",
			"#/album",
			"#/collage",
			"#/fertig",
			"#/info",
			"#/lehrkraft",
		]) {
			await page.goto(`./${route}`);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			await expect(
				page
					.getByRole("banner")
					.getByRole("list", { name: "Stationen der Quest" }),
				route,
			).toHaveCount(0);
		}

		for (const route of [
			"#/ort/albrechtsburg",
			"#/ort/albrechtsburg/station/1",
		]) {
			await page.goto(`./${route}`);
			await expect(
				page
					.getByRole("banner")
					.getByRole("list", { name: "Stationen der Quest" }),
				route,
			).toBeVisible();
		}
	});

	test("Kopfzeile bleibt auf 390 px kompakt, die Überschrift ist sofort sichtbar", async ({
		page,
	}) => {
		await page.goto("./#/album");
		const kopf = await page.getByRole("banner").boundingBox();
		expect(kopf?.height ?? 999).toBeLessThanOrEqual(120);
		await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
		await page.goto("./#/ort/albrechtsburg/station/1");
		const mitFortschritt = await page.getByRole("banner").boundingBox();
		expect(mitFortschritt?.height ?? 999).toBeLessThanOrEqual(150);
	});

	test("Startseite: Kennzeichnung, Schnellschalter und Hauptknopf im ersten Bildschirm (390 x 844)", async ({
		page,
	}) => {
		await page.goto("./#/");
		const main = page.getByRole("main");
		await expect(
			main.getByText("kein Produkt der Auftraggeberin"),
		).toBeInViewport();
		await expect(main.getByLabel("Vorlesen")).toBeInViewport();
		await expect(main.getByLabel("Einfache Sprache")).toBeInViewport();
		const los = await main
			.getByRole("link", { name: "Los geht's" })
			.boundingBox();
		expect(los?.y ?? 9999, "Oberkante des Hauptknopfs").toBeLessThan(844 - 40);
	});

	test("Startseite: neutral bis zur Klassenwahl, dann begrüßt Doro; ganze Schalter-Karte klickbar", async ({
		page,
	}) => {
		await page.goto("./#/");
		const doro = page.getByRole("complementary", { name: "Doro, die Dohle" });
		await expect(
			page.getByRole("main").getByText("kein Produkt der Auftraggeberin"),
		).toBeVisible();
		// Vor der Wahl keine Doro: weder Sprechblase noch Figur im Titelbild
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
		await expect(doro).toHaveCount(0);
		await expect(page.locator(".start-titelbild .illu-ruhig")).toHaveCount(1);
		// Keine Klasse ist vorbelegt; "Klasse 4 und 5" anzutippen ist die Wahl
		await expect(
			page.getByRole("main").getByRole("radio", { checked: true }),
		).toHaveCount(0);
		await page
			.getByRole("main")
			.locator(".klassenwahl-karte")
			.filter({ hasText: "Klasse 4 und 5" })
			.click();
		await expect(doro).toContainText("Kra, hallo!");
		await expect(page.locator(".start-titelbild .illu-ruhig")).toHaveCount(0);
		// Doro steht unter der Klassenwahl, der Hauptknopf bleibt im ersten Bildschirm
		const wahl = await page
			.getByRole("radiogroup", { name: "Welche Klasse seid ihr?" })
			.boundingBox();
		const blase = await doro.boundingBox();
		expect(blase?.y ?? 0).toBeGreaterThan(wahl?.y ?? 9999);
		const los = await page
			.getByRole("main")
			.getByRole("link", { name: "Los geht's" })
			.boundingBox();
		expect(los?.y ?? 9999, "Oberkante des Hauptknopfs").toBeLessThan(844 - 40);
		// Die Wahl bleibt auf dem Gerät gemerkt
		await page.reload();
		await expect(doro).toContainText("Kra, hallo!");

		const feld = page
			.getByRole("main")
			.locator(".schnellschalter-feld")
			.filter({ hasText: "Einfache Sprache" });
		// Klick auf das Feld (Mitte, über der Beschriftung) schaltet um
		await feld.click();
		await expect(
			page.getByRole("main").getByLabel("Einfache Sprache"),
		).toBeChecked();
		await expect(feld).toHaveClass(/einstellung-an/);
		await expect(
			page.getByLabel("Name für euer Team (freiwillig)"),
		).toBeVisible();
		await expect(page.getByRole("link", { name: "Los geht's" })).toHaveClass(
			/knopf-akzent/,
		);
	});

	test("Seite nicht gefunden: Doro staunt, Weg zurück, axe auch mit hohem Kontrast", async ({
		page,
	}) => {
		await page.goto("./#/gibtsnicht");
		await expect(
			page.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toContainText("ausgeflogen");
		await pruefeBarrierefreiheit(page);
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" })
			.click();
		await page.getByRole("banner").getByLabel("Hoher Kontrast").check();
		await pruefeBarrierefreiheit(page);
		await page.keyboard.press("Escape");
		await page.getByRole("link", { name: "Zur Startseite" }).click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Die Quest an der Albrechtsburg",
		);
	});

	test("Info in einfacher Sprache und hohem Kontrast ohne axe-Verstöße", async ({
		page,
	}) => {
		await page.goto("./#/info");
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" })
			.click();
		await page.getByRole("banner").getByLabel("Hoher Kontrast").check();
		await page.getByRole("banner").getByLabel("Einfache Sprache").check();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Über diese App",
		);
		await pruefeBarrierefreiheit(page);
	});

	test("200 % Schrift: Start, Info und Fehlerseite ohne waagerechtes Scrollen", async ({
		page,
	}) => {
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
