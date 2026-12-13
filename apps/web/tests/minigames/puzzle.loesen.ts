/*
 * Löst das Reihenfolge-Puzzle auf der geöffneten Station nur mit der Tastatur.
 * Für den eigenen Test und für den späteren Gesamtdurchlauf.
 */

import { expect } from "@playwright/test";

import quest from "../../content/quests/albrechtsburg.json" with { type: "json" };
import { tabTaste } from "../helfer";

import type { PuzzleConfig } from "../../src/content/types";
import type { Locator, Page } from "@playwright/test";

const puzzleStation = quest.stationen.find((s) => s.typ === "puzzle");
if (!puzzleStation) {
	throw new Error("Keine Puzzle-Station in den Inhalten");
}

/** Richtige Reihenfolge der Karten-IDs aus den Inhalten. */
export const RICHTIG: readonly string[] = (puzzleStation.config as PuzzleConfig)
	.richtig;

/** Bewegt den Fokus nur mit Tab bzw. Umschalt+Tab auf das Element. */
export async function fokussiere(
	page: Page,
	browserName: string,
	ziel: Locator,
	hoechstens = 60,
): Promise<void> {
	const vor = tabTaste(browserName);
	for (let i = 0; i < hoechstens; i += 1) {
		const richtung = await ziel.evaluate((el) => {
			const aktiv = document.activeElement;
			if (aktiv === el) {
				return 0;
			}

			if (!aktiv || aktiv === document.body) {
				return 1;
			}

			return aktiv.compareDocumentPosition(el) &
				Node.DOCUMENT_POSITION_FOLLOWING
				? 1
				: -1;
		});
		if (richtung === 0) {
			return;
		}

		await page.keyboard.press(richtung > 0 ? vor : `Shift+${vor}`);
	}

	await expect(ziel, "per Tab erreichbar").toBeFocused();
}

/** Die Karte (das fokussierbare Element zum Verschieben) mit der ID aus den Inhalten. */
export function karte(page: Page, id: string): Locator {
	return page.locator(
		`.puzzle-karte[data-karte-id="${id}"] [data-fokus="karte"]`,
	);
}

/** Pfeilknopf "nach oben" bzw. "nach unten" an der Karte mit der ID aus den Inhalten. */
export function pfeil(
	page: Page,
	id: string,
	richtung: "oben" | "unten",
): Locator {
	return page.locator(
		`.puzzle-karte[data-karte-id="${id}"] [data-fokus="${richtung}"]`,
	);
}

/** Aktuelle Reihenfolge der Karten-IDs auf der Seite. */
export async function reihenfolge(page: Page): Promise<string[]> {
	return await page
		.locator(".puzzle-karte")
		.evaluateAll((els) =>
			els.map((el) => el.getAttribute("data-karte-id") ?? ""),
		);
}

/** Überschrift des Funds, den die Station nach onFertig oben zeigt (beide Darstellungen). */
export function fundUeberschrift(page: Page): Locator {
	return page.getByRole("heading", {
		level: 2,
		name: /^(Ihr habt etwas gefunden!|Fundstück gesichert) /,
	});
}

/**
 * Legt alle Karten mit Pfeiltasten richtig und drückt "Prüfen". Das Puzzle ruft dabei sofort onFertig
 * (kein eigenes "Weiter"); die Funktion endet, wenn der Fund der Station den Fokus hat.
 */
export async function loesePuzzle(
	page: Page,
	browserName: string,
): Promise<void> {
	await expect(page.locator(".puzzle-karte").first()).toBeVisible();
	for (const [ziel, id] of RICHTIG.entries()) {
		const element = karte(page, id);
		const jetzt = (await reihenfolge(page)).indexOf(id);
		if (jetzt === ziel) {
			continue;
		}

		await fokussiere(page, browserName, element);
		for (let i = jetzt; i > ziel; i -= 1) {
			await page.keyboard.press("ArrowUp");
		}

		await expect(element).toBeFocused();
	}

	expect(await reihenfolge(page)).toEqual(RICHTIG);

	const pruefen = page.getByRole("button", { name: "Prüfen", exact: true });
	await fokussiere(page, browserName, pruefen);
	await page.keyboard.press("Enter");

	await expect(page.locator(".puzzle-geloest-titel")).toBeVisible();
	await expect(fundUeberschrift(page)).toBeFocused();
}
