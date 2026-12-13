import albrechtsburgRoh from "../../content/quests/albrechtsburg.json";

import type { Item, Quest, Station } from "./types";

/*
 * Die Inhalte werden beim Build eingebunden und in den Tests gegen das Schema geprüft
 * (src/content/quest.spec.ts und scripts/check-content.ts).
 */
export const albrechtsburg: Quest = albrechtsburgRoh as unknown as Quest;

export const quests: readonly Quest[] = [albrechtsburg];

export function questNachId(id: string): Quest | undefined {
	return quests.find((q) => q.id === id);
}

export function stationNachNr(quest: Quest, nr: number): Station | undefined {
	return quest.stationen.find((s) => s.nr === nr);
}

export function itemNachId(quest: Quest, id: string): Item | undefined {
	return quest.items.find((i) => i.id === id);
}
