/*
 * Zuordnung Minigame-Typ -> Komponente. Einzige gemeinsame Datei der Minigames:
 * Jeder Minigame-Workspace darf hier höchstens eine Zeile ändern.
 */
import { createElement } from "react";

import Dilemma from "../minigames/dilemma";
import Puzzle from "../minigames/puzzle";
import Schaetzfrage from "../minigames/schaetzfrage";

import type {
	MinigameConfigs,
	MinigameTyp,
	Sprache,
	Station,
} from "../content/types";
import type { MinigameErgebnis, MinigameProps } from "../minigames/types";
import type { ComponentType, ReactElement } from "react";

export type MinigameRegistry = {
	[T in MinigameTyp]: ComponentType<MinigameProps<MinigameConfigs[T]>>;
};

export const registry: MinigameRegistry = {
	puzzle: Puzzle,
	schaetzfrage: Schaetzfrage,
	dilemma: Dilemma,
};

/** Rendert das Minigame einer Station mit ihrer Konfiguration. */
export function minigameFuerStation(
	station: Station,
	sprache: Sprache,
	onFertig: (ergebnis: MinigameErgebnis) => void,
): ReactElement {
	const komponente = registry[station.typ] as ComponentType<
		MinigameProps<Station["config"]>
	>;

	return createElement(komponente, {
		key: station.nr,
		config: station.config,
		sprache,
		onFertig,
	});
}
