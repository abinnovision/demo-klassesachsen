// Helfer für die Tastatur-Durchläufe des Quest-Ablaufs (W1).
import { expect } from "@playwright/test";

import { tabTaste } from "./helfer";
import { stationLoesen as stationMitMinigameLoesen } from "./stationen";

import type { Locator, Page } from "@playwright/test";

/**
 * Drückt Tab (bzw. die passende Taste in WebKit), bis `ziel` den Fokus hat.
 * So bleibt der Durchlauf reine Tastaturbedienung, ohne die genaue Zahl der Tabstopps festzuschreiben.
 */
export async function tabBis(
	page: Page,
	browserName: string,
	ziel: Locator,
	hoechstens = 60,
): Promise<void> {
	await expect(ziel).toBeVisible();
	for (let i = 0; i < hoechstens; i++) {
		if (await ziel.evaluate((el) => el === document.activeElement)) {
			return;
		}

		await page.keyboard.press(tabTaste(browserName));
	}

	await expect(
		ziel,
		`nach ${String(hoechstens)} Tabstopps nicht erreicht`,
	).toBeFocused();
}

/** Fokussiert `ziel` per Tastatur und löst es mit Enter aus. */
export async function perTastatur(
	page: Page,
	browserName: string,
	ziel: Locator,
): Promise<void> {
	await tabBis(page, browserName, ziel);
	await page.keyboard.press("Enter");
}

/**
 * Löst das Minigame der Station `nr` nur mit der Tastatur: Platzhalter werden übersprungen,
 * echte Minigames über ihren Löser aus tests/stationen.ts.
 */
export async function stationLoesen(
	page: Page,
	browserName: string,
	nr: number,
): Promise<void> {
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	const platzhalter = page.getByRole("button", {
		name: "Überspringen (Platzhalter)",
	});
	if ((await platzhalter.count()) > 0) {
		await perTastatur(page, browserName, platzhalter);

		return;
	}

	await stationMitMinigameLoesen(page, browserName, nr);
}
