/*
 * Abnahme (SPEC Abschnitt 9, automatisch prüfbarer Teil): kompletter Durchlauf nur mit Tastatur
 * mit den echten Minigames bis zum Export, axe auf allen Routen in allen Darstellungsarten,
 * keine Anfragen an fremde Hosts, keine Fehler in der Konsole (z. B. CSP-Verstöße).
 */
import { expect, test } from "@playwright/test";

import {
	pruefeBarrierefreiheit,
	sammleFremdeAnfragen,
	fortschrittPruefen,
	kontrastEinschalten,
} from "./helfer";
import { geheZu, sammleAlleItems } from "./items.helfer";
import { perTastatur, stationLoesen } from "./quest.helfer";

import type { Page } from "@playwright/test";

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
	"#/lehrkraft",
] as const;

function sammleKonsolenfehler(page: Page): string[] {
	const fehler: string[] = [];
	page.on("console", (m) => {
		if (m.type() === "error") {
			fehler.push(m.text());
		}
	});
	page.on("pageerror", (e) => fehler.push(e.message));

	return fehler;
}

test.describe("Abnahme", () => {
	test("kompletter Durchlauf nur mit Tastatur bis zum Export und Abschluss", async ({
		page,
		browserName,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		const konsole = sammleKonsolenfehler(page);
		const h1 = page.getByRole("heading", { level: 1 });

		await page.goto("./#/");
		await perTastatur(
			page,
			browserName,
			page.getByRole("link", { name: "Los geht's" }),
		);
		await expect(h1).toHaveText("Karte von Sachsen");
		await perTastatur(
			page,
			browserName,
			page.locator("svg").getByRole("link", { name: "Albrechtsburg Meißen" }),
		);
		await perTastatur(
			page,
			browserName,
			page.getByRole("link", { name: "Station 1 starten" }),
		);

		for (const nr of [1, 2, 3]) {
			await expect(page.getByRole("banner")).toContainText(
				`Station ${String(nr)} von 3`,
			);
			await stationLoesen(page, browserName, nr);
			await expect(
				page.getByRole("heading", { name: "Ihr habt etwas gefunden!" }),
			).toBeFocused();
			await perTastatur(
				page,
				browserName,
				page.getByRole("link", { name: nr < 3 ? "Weiter" : "Zum Abschluss" }),
			);
		}

		await expect(h1).toHaveText("Geschafft!");
		await fortschrittPruefen(page, "3 von 3 Stationen geschafft");

		// Album und Collage mit allen drei Items
		await perTastatur(
			page,
			browserName,
			page.getByRole("main").getByRole("link", { name: /Album/ }).first(),
		);
		await expect(h1).toHaveText("Album");
		await expect(page.getByRole("main")).not.toContainText(
			"noch nicht gefunden",
		);
		await geheZu(page, "#/collage");
		for (const name of ["Baustein", "Sanduhr", "Porzellantasse"]) {
			await perTastatur(
				page,
				browserName,
				page.getByRole("button", { name: `${name} hinzufügen` }),
			);
		}

		await pruefeBarrierefreiheit(page);

		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Bild speichern" }),
		);
		const bildLink = page.getByRole("link", { name: "Bild", exact: true });
		await expect(bildLink).toBeVisible();
		const download = page.waitForEvent("download");
		await perTastatur(page, browserName, bildLink);
		const datei = await download;
		expect(datei.suggestedFilename()).toMatch(
			/^bildbeitrag-[0-9a-f-]{36}\.png$/,
		);

		// Abschluss: Daten löschen
		await geheZu(page, "#/fertig");
		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Daten auf diesem Gerät löschen" }),
		);
		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Ja, löschen" }),
		);
		await expect(
			page
				.getByRole("status")
				.filter({ hasText: "Alle Daten auf diesem Gerät sind gelöscht." }),
		).toBeVisible();
		await fortschrittPruefen(page, "0 von 3 Stationen geschafft");

		expect(fremd, "Anfragen an fremde Hosts").toEqual([]);
		expect(konsole, "Fehler in der Konsole").toEqual([]);
	});

	const MODI = [
		{ name: "normal", kontrast: false, einfach: false },
		{ name: "hoher Kontrast", kontrast: true, einfach: false },
		{ name: "einfache Sprache", kontrast: false, einfach: true },
		{
			name: "hoher Kontrast und einfache Sprache",
			kontrast: true,
			einfach: true,
		},
	];

	for (const modus of MODI) {
		test(`axe auf allen Routen mit gesammelten Items: ${modus.name}`, async ({
			page,
			browserName,
			baseURL,
		}) => {
			test.setTimeout(90_000);
			const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
			const konsole = sammleKonsolenfehler(page);
			await page.goto("./#/");
			const main = page.getByRole("main");
			if (modus.kontrast) {
				await kontrastEinschalten(page);
			}

			if (modus.einfach) {
				await main.getByLabel("Einfache Sprache").check();
			}

			// damit auch die Vorlese-Knöpfe geprüft werden
			await main.getByRole("checkbox", { name: "Vorlesen" }).check();
			await sammleAlleItems(page, browserName);

			for (const route of ROUTEN) {
				await geheZu(page, route);
				await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
				await pruefeBarrierefreiheit(page);
			}

			expect(fremd, "Anfragen an fremde Hosts").toEqual([]);
			expect(konsole, "Fehler in der Konsole").toEqual([]);
		});
	}

	test("200 % Schriftgröße: kein waagerechtes Scrollen bei Handybreite", async ({
		page,
	}) => {
		await page.goto("./#/");
		// Ohne Silbentrennung (wie WebKit unter Linux ohne deutsches Wörterbuch): der schwierigste Fall.
		await page.addStyleTag({
			content:
				"html { font-size: 200% !important; } * { hyphens: manual !important; -webkit-hyphens: manual !important; }",
		});
		for (const route of ROUTEN) {
			await geheZu(page, route);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			const breite = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth,
			);
			expect(breite, `waagerechtes Scrollen auf ${route}`).toBeLessThanOrEqual(
				1,
			);
		}
	});
});
