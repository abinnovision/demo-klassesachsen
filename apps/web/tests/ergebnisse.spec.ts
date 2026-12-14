/*
 * Ergebnisse der Gruppe auf Urkunde und Forschungsbericht (nur auf dem Gerät, beide Darstellungen,
 * beide Sprachfassungen, Druckansicht, "Daten löschen") und Live-Region nach "Begründung abgeben".
 * Stationen werden über ihren Minigame-Typ gefunden, nie über feste Nummern.
 */
import { expect, test } from "@playwright/test";

import quest from "../content/quests/albrechtsburg.json" with { type: "json" };
import { begruendungenFuer } from "../src/minigames/dilemma/begruendungen";
import { pruefeBarrierefreiheit } from "./helfer";
import { dilemmaTeile, loeseDilemma } from "./minigames/dilemma.loesen";
import { loesePuzzle } from "./minigames/puzzle.loesen";
import { schaetzungAbgeben } from "./minigames/schaetzfrage.loesen";
import { perTastatur } from "./quest.helfer";

import type {
	DilemmaConfig,
	MinigameTyp,
	SchaetzfrageConfig,
} from "../src/content/types";
import type { Locator, Page } from "@playwright/test";

function station(typ: MinigameTyp) {
	const s = quest.stationen.find((x) => x.typ === typ);
	if (!s) {
		throw new Error(`keine Station vom Typ ${typ}`);
	}

	return s;
}

const SCHAETZ = station("schaetzfrage");
const PUZZLE = station("puzzle");
const DILEMMA = station("dilemma");
const SCHAETZ_CONFIG = SCHAETZ.config as SchaetzfrageConfig;
const DILEMMA_CONFIG = DILEMMA.config as DilemmaConfig;
/** 29 Jahre neben der Lösung: "Nah dran!" bzw. "Gute Näherung", also im Zielbereich. */
const SCHAETZUNG = SCHAETZ_CONFIG.loesung + 29;
const TEAM = "Die Elbpiraten";

function stationUrl(nr: number): string {
	return `./#/ort/${quest.id}/station/${String(nr)}`;
}

async function klasseWaehlen(page: Page, klasse: string): Promise<void> {
	await page.goto("./#/");
	await page
		.getByRole("radiogroup", { name: "Welche Klasse seid ihr?" })
		.getByRole("radio", { name: klasse })
		.check();
	await page.getByLabel("Teamname (freiwillig)").fill(TEAM);
}

async function schaetzfrageSpielen(page: Page, browserName: string) {
	await page.goto(stationUrl(SCHAETZ.nr));
	await schaetzungAbgeben(page, browserName, SCHAETZUNG);
}

async function puzzleSpielen(page: Page, browserName: string) {
	await page.goto(stationUrl(PUZZLE.nr));
	await loesePuzzle(page, browserName);
}

async function dilemmaSpielen(page: Page, browserName: string) {
	await page.goto(stationUrl(DILEMMA.nr));
	await loeseDilemma(page, browserName);
}

/** Die Angaben einer Station im Abschnitt "Ergebnisse" (Überschrift ist der Titel der Station). */
function ergebnisVon(ergebnisse: Locator, titel: string): Locator {
	return ergebnisse.getByRole("listitem").filter({
		has: ergebnisse.page().getByRole("heading", { level: 4, name: titel }),
	});
}

/** Prüft ein Paar aus Begriff (dt) und Wert (dd) in der Beschreibungsliste. */
async function angabe(bereich: Locator, begriff: string, wert: string) {
	const zeile = bereich.locator("div:has(> dt)").filter({
		has: bereich.page().getByRole("term").getByText(begriff, { exact: true }),
	});
	await expect(zeile.getByRole("definition")).toHaveText(wert);
}

test.describe("Ergebnisse der Gruppe", () => {
	test("Urkunde (Entdecken): Team, Klasse, Schätzung, Entscheidung, Reihenfolge; druckbar; Daten löschen entfernt sie", async ({
		page,
		browserName,
	}) => {
		await klasseWaehlen(page, "Klasse 4 und 5");
		await schaetzfrageSpielen(page, browserName);
		await expect(
			page.getByRole("heading", { level: 2, name: "Nah dran!" }),
		).toBeVisible();
		await puzzleSpielen(page, browserName);
		await dilemmaSpielen(page, browserName);

		await page.goto("./#/fertig");
		const urkunde = page.getByRole("region", { name: /Urkunde/ });
		await expect(urkunde.locator(".urkunde-team")).toHaveText(TEAM);
		await expect(urkunde.locator(".urkunde-klasse")).toHaveText(
			"Klasse 4 und 5",
		);
		const ergebnisse = urkunde.getByTestId("ergebnisse");
		await expect(
			ergebnisse.getByRole("heading", { level: 3, name: "Eure Ergebnisse" }),
		).toBeVisible();

		const schaetz = ergebnisVon(ergebnisse, SCHAETZ.titel.standard);
		await angabe(schaetz, "Eure Schätzung", String(SCHAETZUNG));
		await angabe(schaetz, "Lösung", String(SCHAETZ_CONFIG.loesung));
		await angabe(schaetz, "So nah wart ihr", "Nah dran!");

		const puzzle = ergebnisVon(ergebnisse, PUZZLE.titel.standard);
		await angabe(puzzle, "Ergebnis", "Reihenfolge stimmt");
		await angabe(puzzle, "Prüfversuche", "1");

		const dilemma = ergebnisVon(ergebnisse, DILEMMA.titel.standard);
		await angabe(
			dilemma,
			"Eure Entscheidung",
			DILEMMA_CONFIG.optionen[0].text.standard,
		);
		// In "entdecken" gibt es keine Begründung.
		await expect(dilemma.getByRole("term")).toHaveCount(1);
		// Keine Punkte, keine Noten.
		await expect(urkunde).not.toContainText(/Punkt|Note/);
		await pruefeBarrierefreiheit(page);

		// Druckansicht: Ergebnisse stehen auf der Urkunde, Knöpfe nicht.
		await page.emulateMedia({ media: "print" });
		await expect(ergebnisse).toBeVisible();
		await expect(urkunde.locator(".urkunde-klasse")).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Urkunde drucken" }),
		).toBeHidden();
		await page.emulateMedia({ media: "screen" });

		// Daten löschen entfernt auch die Ergebnisse: Nach dem Neuladen und einer neuen Station steht nur sie da.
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
		await expect(page.getByRole("status").last()).toHaveText(
			"Alle Daten auf diesem Gerät sind gelöscht.",
		);
		await page.reload();
		await puzzleSpielen(page, browserName);
		await page.goto("./#/fertig");
		const neu = page.getByRole("region", { name: /Urkunde/ });
		await expect(neu.getByTestId("ergebnisse")).toBeVisible();
		await expect(
			neu.getByTestId("ergebnisse").getByRole("heading", { level: 4 }),
		).toHaveText([PUZZLE.titel.standard]);
		await expect(neu.locator(".urkunde-team")).toHaveText("Dieses Team");
	});

	test("Forschungsbericht (Forschen, beide Sprachfassungen): Klassenstufe, Gute Näherung, Begründung; Live-Region nach dem Abgeben", async ({
		page,
		browserName,
	}) => {
		await klasseWaehlen(page, "Klasse 6 bis 8");
		await schaetzfrageSpielen(page, browserName);
		await expect(
			page.getByRole("heading", { level: 2, name: "Gute Näherung" }),
		).toBeVisible();
		await dilemmaSpielen(page, browserName);
		// Die Aufforderung "Gebt sie ab, ..." bleibt nach dem Abgeben nicht stehen.
		const ansage = dilemmaTeile(page).ansage;
		await expect(ansage).toHaveText("Begründung abgegeben.");

		await page.goto("./#/fertig");
		const bericht = page.getByRole("region", { name: "Forschungsbericht" });
		await angabe(
			bericht.locator(".bericht-angaben"),
			"Klassenstufe",
			"Klasse 6 bis 8",
		);
		await angabe(bericht.locator(".bericht-angaben"), "Team", TEAM);
		const ergebnisse = bericht.getByTestId("ergebnisse");
		await expect(
			ergebnisse.getByRole("heading", {
				level: 3,
				name: "Ergebnisse der Gruppe",
			}),
		).toBeVisible();
		const schaetz = ergebnisVon(ergebnisse, SCHAETZ.titel.standard);
		await angabe(schaetz, "Eure Schätzung", String(SCHAETZUNG));
		await angabe(schaetz, "Einordnung", "Gute Näherung");
		const [grund] = begruendungenFuer(DILEMMA_CONFIG);
		const dilemma = ergebnisVon(ergebnisse, DILEMMA.titel.standard);
		await angabe(
			dilemma,
			"Eure Entscheidung",
			DILEMMA_CONFIG.optionen[0].text.standard,
		);
		await angabe(dilemma, "Eure Begründung", grund?.text.standard ?? "");
		// Nicht gespielt: keine Angaben zum Puzzle.
		await expect(ergebnisVon(ergebnisse, PUZZLE.titel.standard)).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		await page.emulateMedia({ media: "print" });
		await expect(ergebnisse).toBeVisible();
		await expect(page.getByRole("banner")).toBeHidden();
		await page.emulateMedia({ media: "screen" });

		// Einfache Sprache (Schnellschalter der Startseite): dieselben Ergebnisse in der einfachen Fassung.
		await page.goto("./#/");
		await page
			.getByRole("main")
			.getByRole("checkbox", { name: "Einfache Sprache" })
			.check();
		await page.goto("./#/fertig");
		await expect(
			ergebnisse.getByRole("heading", { level: 3, name: "Eure Ergebnisse" }),
		).toBeVisible();
		await angabe(
			ergebnisVon(ergebnisse, SCHAETZ.titel.einfach),
			"So nah wart ihr",
			"Nah dran",
		);
		await angabe(
			ergebnisVon(ergebnisse, DILEMMA.titel.einfach),
			"Euer Grund",
			grund?.text.einfach ?? "",
		);
		await pruefeBarrierefreiheit(page);
	});
});
