import { expect } from "@playwright/test";

import { tabTaste } from "./helfer";
import { stationLoesen } from "./stationen";

import type { Locator, Page } from "@playwright/test";

/** Drückt Tab (bzw. Alt+Tab in WebKit auf macOS), bis das Ziel den Fokus hat. */
export async function tabBis(
	page: Page,
	browserName: string,
	ziel: Locator,
	hoechstens = 60,
): Promise<void> {
	for (let i = 0; i < hoechstens; i++) {
		if (await ziel.evaluate((el) => el === document.activeElement)) {
			return;
		}

		await page.keyboard.press(tabTaste(browserName));
	}

	await expect(ziel).toBeFocused();
}

/** Wechselt die Route über den Hash, ohne neu zu laden (der Zustand liegt bis W6 nur im Arbeitsspeicher). */
export async function geheZu(page: Page, hash: string): Promise<void> {
	if (page.url() === "about:blank") {
		await page.goto(`./${hash}`);

		return;
	}

	await page.evaluate((h) => {
		window.location.hash = h;
	}, hash);
	await expect(page).toHaveURL(new RegExp(`${hash.replace(/[/#]/g, "\\$&")}$`));
}

/** Schließt alle drei Stationen mit den echten Minigames ab, damit alle Items gesammelt sind. Nur Tastatur. */
export async function sammleAlleItems(
	page: Page,
	browserName: string,
): Promise<void> {
	for (const nr of [1, 2, 3]) {
		await geheZu(page, `#/ort/albrechtsburg/station/${String(nr)}`);
		await page.locator("#seitentitel").focus();
		await stationLoesen(page, browserName, nr);
		await expect(
			page.getByRole("heading", { name: "Ihr habt etwas gefunden!" }),
		).toBeVisible();
	}
}
