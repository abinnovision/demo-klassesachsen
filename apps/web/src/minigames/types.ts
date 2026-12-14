import type { Sprache } from "../content/types";
import type { StationErgebnis } from "../storage/types";

export interface MinigameErgebnis {
	geloest: boolean;
	punkte?: number;
	/**
	 * Optional: was die Gruppe gewählt bzw. geschätzt hat. Die Station merkt es auf dem Gerät
	 * (`useFortschritt().ergebnisMerken`) für Forschungsbericht und Urkunde. Keine Namen, keine Freitexte.
	 */
	ergebnis?: StationErgebnis;
}

/** Vertrag für Minigames (feste Belohnungen, nur Inhalte aus content/). */
export interface MinigameProps<C> {
	/** Aus content/quests/*.json, Feld "config" der Station. */
	config: C;
	sprache: Sprache;
	onFertig: (ergebnis: MinigameErgebnis) => void;
}
