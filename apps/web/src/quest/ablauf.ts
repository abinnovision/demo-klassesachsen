// Reine Logik des Quest-Ablaufs (ohne React), getestet in ablauf.spec.ts.

import type { StringSchluessel } from "../app/strings";
import type { Item, MinigameTyp, Quest, Station } from "../content/types";
import type { Altersstufe, Fortschritt } from "../storage/types";
import type { QuestStringSchluessel } from "./strings";

/** Beschriftung der Minigame-Art im Forschungsbericht. */
export const ART_SCHLUESSEL: Record<MinigameTyp, QuestStringSchluessel> = {
	puzzle: "artPuzzle",
	schaetzfrage: "artSchaetzfrage",
	dilemma: "artDilemma",
};

/** Gewählte Klasse in Worten wie auf der Startseite ("Klasse 4 und 5", "Klasse 6 bis 8"). */
export const KLASSE_TITEL: Record<Altersstufe, StringSchluessel> = {
	entdecken: "klasseKleinTitel",
	forschen: "klasseGrossTitel",
};

/** Die Station nach `nr` in der Reihenfolge der Inhalte, oder undefined nach der letzten. */
export function naechsteStation(quest: Quest, nr: number): Station | undefined {
	const sortiert = [...quest.stationen].sort((a, b) => a.nr - b.nr);

	return sortiert.find((s) => s.nr > nr);
}

export interface Zusammenfassung {
	/** Nur gesetzt, wenn das Team einen Namen eingetragen hat. */
	team: string | null;
	stationen: { station: Station; geschafft: boolean }[];
	erledigt: number;
	gesamt: number;
	/** Gesammelte Items in der Reihenfolge der Inhalte. */
	items: Item[];
}

/** Fasst den Fortschritt in Worten zusammen (keine Punkte, keine Rangliste). */
export function zusammenfassen(
	quest: Quest,
	fortschritt: Fortschritt,
): Zusammenfassung {
	const name = fortschritt.teamname.trim();
	const stationen = [...quest.stationen]
		.sort((a, b) => a.nr - b.nr)
		.map((station) => ({
			station,
			geschafft: fortschritt.erledigteStationen.includes(station.nr),
		}));

	return {
		team: name === "" ? null : name,
		stationen,
		erledigt: stationen.filter((s) => s.geschafft).length,
		gesamt: stationen.length,
		items: quest.items.filter((i) => fortschritt.items.includes(i.id)),
	};
}
