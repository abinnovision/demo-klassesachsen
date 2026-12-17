/*
 * Löst eine Station des Durchlaufs mit dem Minigame, das dort tatsächlich steht.
 * Solange ein Minigame noch Platzhalter ist, wird der Platzhalter übersprungen.
 * Neue Minigames tragen hier ihren Löser ein (je eine Zeile). Welcher Löser an Station `nr` gilt,
 * steht im Typ der Station in den Inhalten, nicht in einer festen Reihenfolge.
 */
import { expect } from "@playwright/test";

import quest from "../content/quests/albrechtsburg.json" with { type: "json" };
import { loeseDilemma } from "./minigames/dilemma.loesen";
import { loesePuzzle } from "./minigames/puzzle.loesen";
import { loeseSchaetzfrage } from "./minigames/schaetzfrage.loesen";

import type { MinigameTyp } from "../src/content/types";
import type { Page } from "@playwright/test";

type Loeser = (page: Page, browserName: string) => Promise<void>;

const LOESER: Record<MinigameTyp, Loeser> = {
	puzzle: loesePuzzle,
	schaetzfrage: (page, browserName) => loeseSchaetzfrage(page, browserName),
	dilemma: loeseDilemma,
};

/** Typ des Minigames an Station `nr` laut Inhalten. */
function typAn(nr: number): MinigameTyp | undefined {
	return quest.stationen.find((s) => s.nr === nr)?.typ as
		MinigameTyp | undefined;
}

export async function stationLoesen(
	page: Page,
	browserName: string,
	nr: number,
): Promise<void> {
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	const platzhalter = page.getByRole("button", {
		name: "Überspringen (Platzhalter)",
	});
	const typ = typAn(nr);
	const loeser = typ ? LOESER[typ] : undefined;
	if (loeser && (await platzhalter.count()) === 0) {
		await loeser(page, browserName);

		return;
	}

	await platzhalter.click();
}
