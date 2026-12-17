import { expect, test } from "@playwright/test";

import {
	pruefeBarrierefreiheit,
	sammleFremdeAnfragen,
	tabTaste,
} from "../helfer";
import {
	fundUeberschrift,
	loeseSchaetzfrage,
	schaetzfrage,
	schaetzungAbgeben,
	tabBis,
} from "./schaetzfrage.loesen";

import type { Page } from "@playwright/test";

/** Das Minigame auch nach onFertig (die Ergebnis-Karte bleibt unter dem Fund stehen). */
const ergebnis = (page: Page) => page.locator('[data-minigame="schaetzfrage"]');

const STATION = "./#/ort/albrechtsburg/station/1";

test.describe("Schätzfrage", () => {
	test("zeigt die Frage, Regler und Zahlenfeld mit gemeinsamer Beschriftung, ohne axe-Verstöße", async ({
		page,
	}) => {
		await page.goto(STATION);
		const spiel = schaetzfrage(page);
		// Die Frage ist die Überschrift; vor der Aufgabe keine Doro, die Hilfe ist eingeklappt.
		await expect(
			spiel.getByRole("heading", {
				level: 2,
				name: "In welchem Jahr begann der Bau der Albrechtsburg?",
			}),
		).toBeVisible();
		await expect(
			spiel.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(0);
		await expect(spiel.getByRole("button", { name: "Hilfe" })).toHaveAttribute(
			"aria-expanded",
			"false",
		);
		await expect(
			spiel.getByText("Eure Schätzung", { exact: true }),
		).toBeVisible();
		await expect(
			spiel.getByRole("slider", { name: "Eure Schätzung" }),
		).toHaveValue("1500");
		await expect(
			spiel.getByRole("spinbutton", { name: "Eure Schätzung" }),
		).toHaveValue("1500");
		await expect(spiel.getByRole("button", { name: "Abgeben" })).toBeVisible();
		await pruefeBarrierefreiheit(page);
	});

	test("Regler und Zahlenfeld bleiben mit der Tastatur synchron, Werte werden geklemmt", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		const spiel = schaetzfrage(page);
		const regler = spiel.getByRole("slider", { name: "Eure Schätzung" });
		const feld = spiel.getByRole("spinbutton", { name: "Eure Schätzung" });
		const ansage = spiel.getByRole("status");

		await tabBis(page, browserName, regler);
		for (let i = 0; i < 3; i++) {
			await page.keyboard.press("ArrowRight");
		}

		await expect(regler).toHaveValue("1503");
		await expect(feld).toHaveValue("1503");
		await expect(ansage).toHaveText("Eure Schätzung: 1503");

		await page.keyboard.press("Home");
		await expect(feld).toHaveValue("1300");
		await page.keyboard.press("End");
		await expect(feld).toHaveValue("1700");

		// Zwischenzustand beim Tippen bleibt stehen, geklemmt wird erst beim Verlassen.
		await page.keyboard.press(`Shift+${tabTaste(browserName)}`);
		await expect(feld).toBeFocused();
		await page.keyboard.press("ControlOrMeta+A");
		await page.keyboard.type("14");
		await expect(feld).toHaveValue("14");
		await expect(regler).toHaveValue("1700");
		await page.keyboard.press(tabTaste(browserName));
		await expect(feld).toHaveValue("1300");
		await expect(regler).toHaveValue("1300");

		// Gültige Werte im Feld bewegen den Regler sofort.
		await feld.focus();
		await page.keyboard.press("ControlOrMeta+A");
		await page.keyboard.type("1599");
		await expect(regler).toHaveValue("1599");

		// Zu große Werte werden beim Abgeben geklemmt.
		await page.keyboard.press("ControlOrMeta+A");
		await page.keyboard.type("9999");
		await page.keyboard.press("Enter");
		await expect(ergebnis(page)).toContainText("Noch weit weg.");
		await expect(ergebnis(page)).toContainText(
			"Eure Schätzung: 1700. Richtig ist: 1471. Abstand: 229 Jahre.",
		);
	});

	const stufen = [
		[1475, "Ganz nah!"],
		[1500, "Nah dran!"],
		[1300, "Noch weit weg."],
		[1471, "Genau getroffen!"],
	] as const;
	for (const [wert, rueckmeldung] of stufen) {
		test(`Schätzung ${String(wert)} ergibt "${rueckmeldung}"`, async ({
			page,
			browserName,
		}) => {
			await page.goto(STATION);
			await schaetzungAbgeben(page, browserName, wert);
			await expect(ergebnis(page).locator(".schaetzfrage-stufe")).toHaveText(
				rueckmeldung,
			);
		});
	}

	test("nur Tastatur: Abgeben zeigt Fund und Ergebnis auf einem Bildschirm, ohne axe-Verstöße", async ({
		page,
		browserName,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		await page.goto(STATION);
		const spiel = ergebnis(page);

		await schaetzungAbgeben(page, browserName, 1480);
		// Abgeben ruft sofort onFertig: Der Fund steht oben und hat den Fokus, kein zweites "Weiter".
		await expect(fundUeberschrift(page)).toBeFocused();
		await expect(page.getByRole("button", { name: "Weiter" })).toHaveCount(0);
		await expect(
			page.getByRole("link", { name: "Weiter zu Station 2" }),
		).toHaveClass(/knopf-akzent/);
		// Erst die Erklärung, dann "Weiter": Der Hauptknopf steht unter der Ergebnis-Karte.
		const karte = await spiel.locator(".schaetzfrage-ergebnis").boundingBox();
		const weiter = await page
			.getByRole("link", { name: "Weiter zu Station 2" })
			.boundingBox();
		expect(karte && weiter && weiter.y >= karte.y + karte.height).toBe(true);
		// Darunter bleibt die Ergebnis-Karte stehen: Rückmeldung, Auflösung und Erklärung zusammen.
		await expect(
			spiel.getByRole("heading", { level: 2, name: "Ganz nah!" }),
		).toBeVisible();
		await expect(spiel.getByRole("heading")).toHaveCount(1);
		await expect(spiel).toContainText(
			"Eure Schätzung: 1480. Richtig ist: 1471. Abstand: 9 Jahre.",
		);
		await expect(spiel).toContainText("Der Bau begann 1471.");
		await expect(spiel.getByRole("status")).toContainText("Ganz nah!");
		// Doro sagt in "entdecken" genau einen Satz dazu, die Anleitung der Station ist ausgeblendet.
		await expect(
			spiel.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		await expect(
			page
				.getByRole("main")
				.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		// Nach der Abgabe gibt es keine Eingabe und keine Hilfe mehr.
		await expect(spiel.getByRole("slider")).toHaveCount(0);
		await expect(spiel.getByRole("button", { name: "Hilfe" })).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		// Hoher Kontrast nach der Auflösung.
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" })
			.click();
		await page.getByRole("banner").getByLabel("Hoher Kontrast").check();
		await page.keyboard.press("Escape");
		await pruefeBarrierefreiheit(page);
		expect(fremd).toEqual([]);
	});

	test('"Abgeben" haftet unten wie "Prüfen" im Puzzle, bei 200 % Schrift nicht', async ({
		page,
	}) => {
		await page.goto(STATION);
		const leiste = page.locator(".schaetzfrage-abgeben-leiste");
		const abgeben = schaetzfrage(page).getByRole("button", { name: "Abgeben" });
		await expect(leiste).toHaveCSS("position", "sticky");
		await expect(abgeben).toBeInViewport({ ratio: 1 });
		// Bei großer Schrift würde die Leiste zu viel verdecken: dann steht der Knopf einfach unter dem Regler.
		await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
		await expect(leiste).toHaveCSS("position", "static");
	});

	test("Hilfe lässt sich mit der Tastatur ein- und ausblenden", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		const hilfe = schaetzfrage(page).getByRole("button", { name: "Hilfe" });
		await tabBis(page, browserName, hilfe);
		await expect(hilfe).toHaveAttribute("aria-expanded", "false");
		await page.keyboard.press("Enter");
		await expect(hilfe).toHaveAttribute("aria-expanded", "true");
		await expect(schaetzfrage(page)).toContainText(
			"Tipp: Niemand muss das genau wissen.",
		);
		await expect(schaetzfrage(page)).toContainText(
			"So geht's: Schiebt den Regler",
		);
		await pruefeBarrierefreiheit(page);
		await page.keyboard.press("Enter");
		await expect(
			schaetzfrage(page).getByRole("button", { name: "Hilfe" }),
		).toHaveAttribute("aria-expanded", "false");
	});

	test("einfache Sprache: Frage und Erklärung in der einfachen Fassung", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" })
			.click();
		await page.getByRole("banner").getByLabel("Einfache Sprache").check();
		await page.keyboard.press("Escape");
		const spiel = schaetzfrage(page);
		await expect(spiel).toContainText(
			"Wann hat man angefangen, die Albrechtsburg zu bauen?",
		);
		await schaetzungAbgeben(page, browserName, 1460);
		await expect(ergebnis(page)).toContainText(
			"Ihr habt 1460 geschätzt. Richtig ist 1471. Ihr liegt um 11 Jahre daneben.",
		);
		await expect(ergebnis(page)).toContainText(
			"Zwei Brüder haben das Schloss bauen lassen.",
		);
		await pruefeBarrierefreiheit(page);
	});

	test("Helfer für den Gesamtdurchlauf löst die Station nur mit der Tastatur", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		await loeseSchaetzfrage(page, browserName);
		await expect(schaetzfrage(page)).toHaveCount(0);
	});
});
