// Löst die Schätzfrage nur mit der Tastatur. Für den eigenen Test und den späteren Gesamtdurchlauf.
import { expect } from "@playwright/test";

import { tabTaste } from "../helfer";

import type { Locator, Page } from "@playwright/test";

/** Das Minigame auf der Seite, solange onFertig noch nicht ausgelöst wurde. */
export function schaetzfrage(page: Page): Locator {
	return page.locator('[data-minigame="schaetzfrage"]:not([data-fertig])');
}

/** Drückt Tab (bzw. tabTaste), bis das Element den Fokus hat. */
export async function tabBis(
	page: Page,
	browserName: string,
	ziel: Locator,
	hoechstens = 40,
): Promise<void> {
	await expect(ziel).toBeVisible();
	for (let i = 0; i < hoechstens; i++) {
		if (await ziel.evaluate((el) => el === document.activeElement)) {
			return;
		}

		await page.keyboard.press(tabTaste(browserName));
	}

	await expect(ziel).toBeFocused();
}

/** Überschrift des Funds, den die Station nach onFertig oben zeigt (beide Darstellungen). */
export function fundUeberschrift(page: Page): Locator {
	return page.getByRole("heading", {
		level: 2,
		name: /^(Ihr habt etwas gefunden!|Fundstück gesichert) /,
	});
}

/**
 * Tippt eine Schätzung ins Zahlenfeld und gibt mit Enter ab. Abgeben ruft sofort onFertig (kein eigenes "Weiter"):
 * Die Ergebnis-Karte ersetzt Frage und Eingabe und bleibt stehen, der Fund der Station oben hat den Fokus.
 * Die Seite muss die Station mit der Schätzfrage zeigen.
 */
export async function schaetzungAbgeben(
	page: Page,
	browserName: string,
	wert: number,
): Promise<void> {
	const spiel = schaetzfrage(page);
	const feld = spiel.getByRole("spinbutton", { name: "Eure Schätzung" });
	await tabBis(page, browserName, feld);
	await page.keyboard.press("ControlOrMeta+A");
	await page.keyboard.type(String(wert));
	await page.keyboard.press("Enter");
	await expect(
		page.locator(
			'[data-minigame="schaetzfrage"][data-fertig] .schaetzfrage-ergebnis',
		),
	).toBeVisible();
	await expect(fundUeberschrift(page)).toBeFocused();
}

/** Löst die Schätzfrage nur mit der Tastatur und endet, nachdem onFertig ausgelöst wurde. */
export async function loeseSchaetzfrage(
	page: Page,
	browserName: string,
	wert = 1480,
): Promise<void> {
	await expect(schaetzfrage(page)).toHaveCount(1);
	await schaetzungAbgeben(page, browserName, wert);
	await expect(schaetzfrage(page)).toHaveCount(0);
}
