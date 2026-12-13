import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

import { pruefeBarrierefreiheit, tabTaste } from "../helfer";
import { dilemmaTeile, loeseDilemma, tabBis } from "./dilemma.loesen";
import { fokussiere } from "./puzzle.loesen";

import type { DilemmaConfig, Quest } from "../../src/content/types";

const quest = JSON.parse(
	readFileSync(
		new URL("../../content/quests/albrechtsburg.json", import.meta.url),
		"utf8",
	),
) as Quest;
const station = quest.stationen.find((s) => s.typ === "dilemma");
if (!station) {
	throw new Error("Keine Dilemma-Station im Inhalt");
}

const config: DilemmaConfig = station.config;
const [bewahren, verraten] = config.optionen;
const kurzBewahren = bewahren.text.standard.replace(/\.$/, "");
// Die Lage steht ganz da: Erst der letzte Satz (Händler und Geld) macht den Konflikt.
const konflikt = (text: string) => text.split(/(?<=[.!?])\s+/).at(-1) ?? text;
const STATION = `./#/ort/${quest.id}/station/${String(station.nr)}`;

test.describe("Minigame Dilemma", () => {
	test("beide Optionen nur mit der Tastatur, axe in jedem Schritt", async ({
		page,
		browserName,
	}) => {
		const teil = dilemmaTeile(page);
		await page.goto(STATION);
		// Erster Bildschirm: Bild und die ganze Lage mit dem Konflikt, trotzdem steht die erste Karte im Bild (390 x 844).
		await expect(teil.dilemma.locator(".dilemma-szene .textblock")).toHaveText(
			config.lage.standard,
		);
		await expect(teil.dilemma.locator(".dilemma-szene")).toContainText(
			konflikt(config.lage.standard),
		);
		await expect(teil.dilemma.locator(".dilemma-szene")).toBeInViewport({
			ratio: 1,
		});
		await expect(teil.dilemma.locator("details")).toHaveCount(0);
		await expect(teil.option(0)).toBeInViewport({ ratio: 0.9 });
		await expect(teil.option(0)).toHaveAttribute("aria-pressed", "false");
		await expect(teil.option(1)).toHaveAttribute("aria-pressed", "false");
		await expect(teil.folgeTitel).toHaveCount(0);
		// Ruhe: keine Doro vor der Aufgabe, "kein Richtig oder Falsch" genau einmal.
		await expect(
			teil.dilemma.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(0);
		await expect(teil.dilemma.getByText(/kein Richtig/)).toHaveCount(1);
		await pruefeBarrierefreiheit(page);

		// Hilfe auf- und zuklappen
		const hilfe = teil.dilemma.getByRole("button", { name: "Hilfe" });
		await tabBis(page, browserName, hilfe);
		await page.keyboard.press("Enter");
		await expect(hilfe).toHaveAttribute("aria-expanded", "true");
		await expect(teil.dilemma).toContainText("könnt ihr eure Wahl ändern");
		await pruefeBarrierefreiheit(page);
		await page.keyboard.press("Space");
		await expect(hilfe).toHaveAttribute("aria-expanded", "false");

		// Erste Option
		await tabBis(page, browserName, teil.option(0));
		await expect(teil.option(0)).toHaveText(bewahren.text.standard);
		await page.keyboard.press("Enter");
		await expect(teil.folgeTitel).toBeFocused();
		await expect(teil.dilemma).toContainText(bewahren.folge.standard);
		// Die Wahl steht nur noch kurz oben, Lage und Karten sind weg.
		await expect(teil.dilemma.locator(".dilemma-wahl-kurz")).toHaveText(
			`Eure Wahl: ${bewahren.text.standard}`,
		);
		await expect(teil.dilemma.locator(".dilemma-szene")).toHaveCount(0);
		await expect(teil.dilemma.locator(".dilemma-option")).toHaveCount(0);
		await expect(teil.ansage).toContainText(bewahren.folge.standard);
		await expect(teil.weiterKnopf).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		// Anders entscheiden, solange die andere Seite noch nicht gezeigt ist: Fokus zurück zu den Optionen
		await tabBis(page, browserName, teil.aendernKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.optionen).toBeFocused();
		await page.keyboard.press(tabTaste(browserName));
		await expect(teil.option(0)).toBeFocused();
		await page.keyboard.press(tabTaste(browserName));
		await expect(teil.option(1)).toBeFocused();
		await expect(teil.option(1)).toHaveText(verraten.text.standard);
		await page.keyboard.press("Space");
		await expect(teil.folgeTitel).toBeFocused();
		await expect(teil.dilemma.locator(".dilemma-wahl-kurz")).toHaveText(
			`Eure Wahl: ${verraten.text.standard}`,
		);
		await expect(teil.dilemma).toContainText(verraten.folge.standard);
		await expect(teil.dilemma).not.toContainText(bewahren.folge.standard);
		await expect(teil.ansage).toContainText(verraten.folge.standard);
		await pruefeBarrierefreiheit(page);

		// Die andere Seite mit der Frage zum Nachdenken: erst reden, noch kein Fund.
		await tabBis(page, browserName, teil.andereSeiteKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.andereSeiteTitel).toBeFocused();
		await expect(teil.dilemma).toContainText(config.gegenposition.standard);
		await expect(teil.ansage).toContainText(config.gegenposition.standard);
		await expect(teil.nachdenkenTitel).toBeVisible();
		await expect(teil.dilemma).toContainText(config.nachdenkfrage.standard);
		await expect(teil.folgeTitel).toHaveCount(0);
		await expect(teil.eingeklappt).toHaveText(["Die Lage", "Das passiert"]);
		await expect(teil.fund).toHaveCount(0);
		await expect(teil.geredetKnopf).toHaveClass(/knopf-akzent/);
		// Ein Hauptknopf; Doro nur einmal auf der Seite (als Anleitung der Station).
		await expect(
			page.getByRole("main").locator(".knopf-akzent, .knopf-primaer"),
		).toHaveCount(1);
		await expect(
			page
				.getByRole("main")
				.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		await expect(
			teil.dilemma.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		// "Wir haben darüber geredet" ist die letzte Stufe: Ohne eigenes "Weiter" zeigt die Station den Fund oben.
		await tabBis(page, browserName, teil.geredetKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.fund).toBeFocused();
		await expect(teil.dilemma).toHaveAttribute("data-fertig", "ja");
		await expect(teil.andereSeiteKnopf).toHaveCount(0);
		await expect(teil.geredetKnopf).toHaveCount(0);
		await expect(teil.weiterKnopf).toHaveCount(0);
		await expect(teil.aendernKnopf).toHaveCount(0);
		await expect(
			teil.dilemma.getByRole("button", { name: "Hilfe" }),
		).toHaveCount(0);
		// Darunter der Verlauf eingeklappt; die Frage zum Nachdenken bleibt offen als Schlusskarte, Doro stellt sie.
		await expect(teil.dilemma).not.toContainText("kein Richtig");
		await expect(teil.eingeklappt).toHaveText([
			"Die Lage",
			"Das passiert",
			"Die andere Seite",
		]);
		const schluss = teil.dilemma.getByRole("region", {
			name: "Zum Nachdenken",
		});
		const doro = schluss.getByRole("complementary", {
			name: "Doro, die Dohle",
		});
		await expect(doro).toBeVisible();
		await expect(doro).toContainText(config.nachdenkfrage.standard);
		// Doro nur einmal: Die Anleitung der Station ist nach dem Ende weg.
		await expect(
			page
				.getByRole("main")
				.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		const verlaufUnten = await teil.dilemma
			.locator(".dilemma-verlauf")
			.evaluate((el) => el.getBoundingClientRect().bottom);
		const schlussOben = await schluss.evaluate(
			(el) => el.getBoundingClientRect().top,
		);
		const weiterOben = await page
			.getByRole("link", { name: "Zum Abschluss" })
			.evaluate((el) => el.getBoundingClientRect().top);
		expect(schlussOben).toBeGreaterThan(verlaufUnten);
		expect(weiterOben).toBeGreaterThan(schlussOben);
		await pruefeBarrierefreiheit(page);
	});

	test("Abstimmung im Team: Handzeichen zählen, dann entscheiden, nur mit der Tastatur", async ({
		page,
		browserName,
	}) => {
		const teil = dilemmaTeile(page);
		await page.goto(STATION);
		// Szene und Doro sind da, die Abstimmung ist zu Beginn eingeklappt.
		await expect(teil.dilemma.locator(".dilemma-szene-bild")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		await expect(
			teil.dilemma.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(0);
		await expect(teil.dilemma.locator(".dilemma-kein-urteil")).toContainText(
			"kein Richtig oder Falsch",
		);
		await expect(teil.abstimmenKnopf).toHaveAttribute("aria-expanded", "false");
		await expect(teil.mehr(0)).toHaveCount(0);

		// Die Abstimmung ist freiwillig und steht unter den Karten; die Zähler erscheinen oben an den Karten.
		await fokussiere(page, browserName, teil.abstimmenKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.abstimmenKnopf).toHaveAttribute("aria-expanded", "true");
		await expect(teil.dilemma).toContainText("keine Namen");
		await pruefeBarrierefreiheit(page);

		// 3 Handzeichen für die erste, 2 für die zweite Option; "−" bei 0 ändert nichts.
		await fokussiere(page, browserName, teil.weniger(1));
		await page.keyboard.press("Enter");
		await expect(teil.dilemma.locator(".dilemma-zaehler").nth(1)).toContainText(
			"0 Handzeichen",
		);
		await fokussiere(page, browserName, teil.mehr(0));
		for (let i = 0; i < 3; i++) {
			await page.keyboard.press("Enter");
		}

		await expect(teil.ansage).toHaveText(
			`${kurzBewahren}: 3 Handzeichen. Stand: 3 zu 0 für "${kurzBewahren}".`,
		);
		await fokussiere(page, browserName, teil.mehr(1));
		await page.keyboard.press("Enter");
		await page.keyboard.press("Space");
		await expect(teil.dilemma.locator(".dilemma-zaehler").nth(0)).toContainText(
			"3 Handzeichen",
		);
		await expect(teil.dilemma.locator(".dilemma-zaehler").nth(1)).toContainText(
			"2 Handzeichen",
		);
		await expect(teil.dilemma.locator(".dilemma-stand")).toHaveText(
			`Stand: 3 zu 2 für "${kurzBewahren}".`,
		);
		await pruefeBarrierefreiheit(page);

		// Gegen die Mehrheit entscheiden ist erlaubt; die Rückmeldung wertet nicht.
		await fokussiere(page, browserName, teil.option(1));
		await expect(teil.option(1)).toHaveText(verraten.text.standard);
		await page.keyboard.press("Enter");
		await expect(teil.folgeTitel).toBeFocused();
		await expect(
			teil.dilemma.locator(".dilemma-abstimmung-ergebnis"),
		).toContainText("Ihr habt anders entschieden als die meisten Handzeichen.");
		await pruefeBarrierefreiheit(page);

		await tabBis(page, browserName, teil.andereSeiteKnopf);
		await page.keyboard.press("Enter");
		await tabBis(page, browserName, teil.geredetKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.fund).toBeFocused();
		// Der Satz zur Abstimmung bleibt in der eingeklappten Folge erhalten.
		await expect(
			teil.dilemma.locator(".dilemma-abstimmung-ergebnis"),
		).toHaveCount(1);
	});

	test("einfache Sprache: ganze Lage mit dem Konflikt, erste Karte im ersten Bildschirm", async ({
		page,
	}) => {
		const teil = dilemmaTeile(page);
		await page.goto("./#/");
		await page.getByRole("main").getByLabel("Einfache Sprache").check();
		await page.goto(STATION);
		await expect(teil.dilemma.locator(".dilemma-szene .textblock")).toHaveText(
			config.lage.einfach,
		);
		await expect(teil.dilemma.locator(".dilemma-szene")).toContainText(
			konflikt(config.lage.einfach),
		);
		await expect(teil.dilemma.locator(".dilemma-szene")).toBeInViewport({
			ratio: 1,
		});
		await expect(teil.option(0)).toBeInViewport({ ratio: 1 });
		await pruefeBarrierefreiheit(page);
	});

	test("loeseDilemma löst die Station nur mit der Tastatur", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		await loeseDilemma(page, browserName);
		await expect(page.getByText("Ihr habt etwas gefunden!")).toBeVisible();
	});
});
