/*
 * Löst eine Station des Durchlaufs mit dem Minigame, das dort tatsächlich steht.
 * Solange ein Minigame noch Platzhalter ist, wird der Platzhalter übersprungen.
 * Neue Minigames tragen hier ihren Löser ein (je eine Zeile).
 */
import { expect } from "@playwright/test";

import { loeseDilemma } from "./minigames/dilemma.loesen";
import { loesePuzzle } from "./minigames/puzzle.loesen";
import { loeseSchaetzfrage } from "./minigames/schaetzfrage.loesen";

import type { Page } from "@playwright/test";

type Loeser = (page: Page, browserName: string) => Promise<void>;

const LOESER: Record<number, Loeser> = {
	1: loesePuzzle,
	2: (page, browserName) => loeseSchaetzfrage(page, browserName),
	3: loeseDilemma,
};

export async function stationLoesen(
	page: Page,
	browserName: string,
	nr: number,
): Promise<void> {
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	const platzhalter = page.getByRole("button", {
		name: "Überspringen (Platzhalter)",
	});
	const loeser = LOESER[nr];
	if (loeser && (await platzhalter.count()) === 0) {
		await loeser(page, browserName);

		return;
	}

	await platzhalter.click();
}
