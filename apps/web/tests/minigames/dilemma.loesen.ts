/*
 * Löst das Dilemma nur mit der Tastatur. Für den eigenen Test und den späteren Gesamtdurchlauf.
 * Voraussetzung: Die Station mit dem Dilemma ist geöffnet. Endet, nachdem onFertig ausgelöst wurde.
 * Ablauf: Option wählen, "Was sagt die andere Seite?", dann (mit der Frage zum Nachdenken) in "entdecken"
 * "Wir haben darüber geredet", in "forschen" die erste Begründung wählen und abgeben. Erst danach zeigt die
 * Station den Fund (oben) und "Weiter" (am Ende).
 */
import { expect } from "@playwright/test";

import { tabTaste } from "../helfer";

import type { Locator, Page } from "@playwright/test";

/** Drückt Tab, bis `ziel` den Fokus hat (höchstens `max` Mal). */
export async function tabBis(
	page: Page,
	browserName: string,
	ziel: Locator,
	max = 40,
): Promise<void> {
	await expect(ziel).toBeVisible();
	for (let i = 0; i < max; i++) {
		if (await ziel.evaluate((el) => el === document.activeElement)) {
			return;
		}

		await page.keyboard.press(tabTaste(browserName));
	}

	await expect(ziel).toBeFocused();
}

/** Teile des Dilemmas, Namen in beiden Sprachfassungen und beiden Darstellungen ("entdecken", "forschen"). */
export function dilemmaTeile(page: Page) {
	const dilemma = page.locator('[data-minigame="dilemma"]');
	const optionen = dilemma.getByRole("group", {
		name: /^(Wie entscheidet ihr euch\?|Was macht ihr\?)$/,
	});

	return {
		dilemma,
		optionen,
		option: (nr: number) => optionen.locator(".dilemma-option").nth(nr),
		abstimmenKnopf: dilemma.getByRole("button", { name: "Im Team abstimmen" }),
		mehr: (nr: number) =>
			dilemma
				.getByRole("button", {
					name: /^(Ein Handzeichen|Eine Hand) mehr für: /,
				})
				.nth(nr),
		weniger: (nr: number) =>
			dilemma
				.getByRole("button", {
					name: /^(Ein Handzeichen|Eine Hand) weniger für: /,
				})
				.nth(nr),
		folgeTitel: dilemma.getByRole("heading", {
			level: 2,
			name: /^(Das passiert|Folgen eurer Entscheidung)/,
		}),
		andereSeiteTitel: dilemma.getByRole("heading", {
			level: 2,
			name: /^(Die andere Seite|Die Gegenposition)$/,
		}),
		nachdenkenTitel: dilemma.getByRole("heading", {
			level: 2,
			name: /^(Zum Nachdenken|Denkt nach|Zur Diskussion|Redet darüber)$/,
		}),
		/** Nur in "forschen": die vorgegebenen Begründungen als Radiogruppe. */
		begruendungen: dilemma.getByRole("group", {
			name: /^Welcher Grund passt am besten/,
		}),
		begruendung: (nr: number) => dilemma.getByRole("radio").nth(nr),
		andereSeiteKnopf: dilemma.getByRole("button", {
			name: "Was sagt die andere Seite?",
		}),
		aendernKnopf: dilemma.getByRole("button", {
			name: /^(Entscheidung ändern|Anders entscheiden)$/,
		}),
		weiterKnopf: dilemma.getByRole("button", { name: "Weiter", exact: true }),
		/** Letzte Stufe ohne Begründung ("entdecken"): erst reden, dann der Fund. */
		geredetKnopf: dilemma.getByRole("button", {
			name: "Wir haben darüber geredet",
		}),
		/** Eingeklappte Teile des Verlaufs (Lage, Folge, andere Seite, Nachdenken). */
		eingeklappt: dilemma.locator(".dilemma-kurz summary"),
		/** Nur in "forschen": gibt die gewählte Begründung ab (letzte Stufe). */
		abgebenKnopf: dilemma.getByRole("button", {
			name: /^(Begründung|Grund) abgeben$/,
		}),
		/** Überschrift des Funds, den die Station nach onFertig oben zeigt. */
		fund: page.getByRole("heading", {
			level: 2,
			name: /^(Ihr habt etwas gefunden!|Fundstück gesichert) /,
		}),
		ansage: dilemma.getByRole("status"),
	};
}

export async function loeseDilemma(
	page: Page,
	browserName: string,
): Promise<void> {
	const teil = dilemmaTeile(page);

	await tabBis(page, browserName, teil.option(0));
	await page.keyboard.press("Enter");
	await expect(teil.folgeTitel).toBeFocused();

	await tabBis(page, browserName, teil.andereSeiteKnopf);
	await page.keyboard.press("Enter");
	await expect(teil.andereSeiteTitel).toBeFocused();
	// Die Frage zum Nachdenken kommt vor dem Fund.
	await expect(teil.nachdenkenTitel).toBeVisible();
	await expect(teil.fund).toHaveCount(0);

	if ((await teil.begruendungen.count()) > 0) {
		// Darstellung "forschen": eine Begründung wählen und abgeben.
		await tabBis(page, browserName, teil.begruendung(0));
		await page.keyboard.press("Space");
		await expect(teil.begruendung(0)).toBeChecked();
		await tabBis(page, browserName, teil.abgebenKnopf);
	} else {
		await tabBis(page, browserName, teil.geredetKnopf);
	}

	await page.keyboard.press("Enter");

	await expect(teil.fund).toBeFocused();
	await expect(teil.dilemma).toHaveAttribute("data-fertig", "ja");
}
