import type { Sprache } from "../content/types";

export interface MinigameErgebnis {
	geloest: boolean;
	punkte?: number;
}

/** Vertrag für Minigames (feste Belohnungen, nur Inhalte aus content/). */
export interface MinigameProps<C> {
	/** Aus content/quests/*.json, Feld "config" der Station. */
	config: C;
	sprache: Sprache;
	onFertig: (ergebnis: MinigameErgebnis) => void;
}
