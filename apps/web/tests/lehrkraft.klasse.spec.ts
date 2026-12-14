/*
 * Lehrkräfte-Ansicht und Startseite: Die auf der Startseite gewählte Klasse belegt die Lerngruppe der Gruppe
 * auf diesem Gerät vor (statt "noch nicht zugeordnet"), und die Schätzfrage nutzt für Gruppe und Lehrkraft
 * denselben Maßstab ("Gute Näherung" ist im Zielbereich). Stationen über den Minigame-Typ, nie über Nummern.
 */
import { expect, test } from "@playwright/test";

import quest from "../content/quests/albrechtsburg.json" with { type: "json" };
import { pruefeBarrierefreiheit } from "./helfer";
import { schaetzungAbgeben } from "./minigames/schaetzfrage.loesen";

import type { SchaetzfrageConfig } from "../src/content/types";
import type { Page } from "@playwright/test";

function schaetzStation() {
	const s = quest.stationen.find((x) => x.typ === "schaetzfrage");
	if (!s) {
		throw new Error("keine Schätzfrage in der Quest");
	}

	return { nr: s.nr, config: s.config as SchaetzfrageConfig };
}

const SCHAETZ = schaetzStation();
const TEAM = "Die Elbpiraten";

async function klasseWaehlen(page: Page, klasse: string): Promise<void> {
	await page.goto("./#/");
	await page
		.getByRole("radiogroup", { name: "Welche Klasse seid ihr?" })
		.getByRole("radio", { name: klasse })
		.check();
	await page.getByLabel("Teamname (freiwillig)").fill(TEAM);
}

/** Auswahl "Lerngruppe" der Gruppe auf diesem Gerät im Reiter "Gruppen". */
async function lerngruppeAuswahl(page: Page) {
	await page.goto("./#/lehrkraft");
	await page.getByRole("tab", { name: /Gruppen/ }).click();

	return page.getByLabel(`Lerngruppe von ${TEAM}`);
}

/** Zeile der Gruppe auf diesem Gerät im Reiter "Übersicht". */
async function uebersichtZeile(page: Page) {
	await page.getByRole("tab", { name: /Übersicht/ }).click();

	return page
		.getByRole("tabpanel", { name: /Übersicht/ })
		.getByRole("row")
		.filter({ hasText: TEAM });
}

test.describe("Klassenwahl in der Lehrkräfte-Ansicht", () => {
	test("ohne Wahl bleibt die Lerngruppe offen, nach der Wahl Klasse 4 und 5 ist sie vorbelegt", async ({
		page,
	}) => {
		await page.goto("./#/");
		await page.getByLabel("Teamname (freiwillig)").fill(TEAM);
		const offen = await lerngruppeAuswahl(page);
		await expect(offen).toHaveValue("");
		await expect(await uebersichtZeile(page)).toContainText(
			"noch nicht zugeordnet",
		);

		await klasseWaehlen(page, "Klasse 4 und 5");
		const auswahl = await lerngruppeAuswahl(page);
		await expect(auswahl).toHaveValue("k4-5");
		await expect(page.locator("html")).toHaveAttribute(
			"data-alter",
			"entdecken",
		);
		await expect(await uebersichtZeile(page)).toContainText(
			"Klassenstufe 4 und 5",
		);
	});

	test("Lehrkräfte-Ansicht: gewählte Klassenstufe vorbelegt, Gute Näherung zählt als im Zielbereich", async ({
		page,
		browserName,
	}) => {
		await klasseWaehlen(page, "Klasse 6 bis 8");
		const { loesung } = SCHAETZ.config;
		await page.goto(`./#/ort/${quest.id}/station/${String(SCHAETZ.nr)}`);
		// 29 Jahre neben der Lösung.
		await schaetzungAbgeben(page, browserName, loesung + 29);
		await expect(
			page.getByRole("heading", { level: 2, name: "Gute Näherung" }),
		).toBeVisible();

		await page.goto("./#/lehrkraft");
		// Übersicht: Lerngruppe aus der Klassenwahl statt "noch nicht zugeordnet".
		const uebersicht = page.getByRole("tabpanel", { name: "Übersicht" });
		const zeile = uebersicht.getByRole("row").filter({ hasText: TEAM });
		await expect(zeile).toContainText("Klassenstufe 6 bis 8");
		await expect(zeile).not.toContainText("noch nicht zugeordnet");

		// Gruppen: die Auswahl ist vorbelegt und sagt, woher das kommt.
		await page.getByRole("tab", { name: /Gruppen/ }).click();
		const auswahl = page.getByLabel(`Lerngruppe von ${TEAM}`);
		await expect(auswahl).toHaveValue("k6-8");
		await expect(auswahl).toHaveAccessibleDescription(
			/Vorbelegt mit der Klassenwahl auf der Startseite/,
		);
		await expect(page.locator("html")).toHaveAttribute(
			"data-alter",
			"forschen",
		);
		await pruefeBarrierefreiheit(page);

		// Auswertung: dieselbe Schätzung ist im Zielbereich, kein Versuch, der noch nicht passte.
		await page.getByRole("tab", { name: /Auswertung/ }).click();
		const auswertung = page.getByRole("tabpanel", { name: /Auswertung/ });
		const problem = auswertung.getByRole("region", { name: /Problemlösung/ });
		await expect(problem).toContainText(
			"Eine Schätzung abgegeben, im Zielbereich.",
		);
		await expect(problem).not.toContainText("noch nicht im Zielbereich");
		// Die Erklärung nennt den Maßstab in den Worten der Gruppe.
		await expect(
			auswertung
				.locator(".lk-erklaerung")
				.filter({ hasText: "Woher kommen die Beobachtungen?" }),
		).toContainText("„Gute Näherung“");

		// Wählt die Lehrkraft selbst, gilt ihre Wahl (auch "bitte wählen").
		await page.getByRole("tab", { name: /Gruppen/ }).click();
		await auswahl.selectOption({ label: "Klassenstufe 7" });
		await expect(auswahl).toHaveValue("k7");
		await expect(auswahl).not.toHaveAccessibleDescription(/Vorbelegt/);
		await auswahl.selectOption({ label: "bitte wählen" });
		await expect(auswahl).toHaveValue("");
	});
});
