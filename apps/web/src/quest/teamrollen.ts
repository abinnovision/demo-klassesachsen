/*
 * Teamrollen (Grobkonzept: "Quests vergeben Rollen wie Navigation, Protokoll und Recherche").
 * Rollen sind Positionen im Team, keine Personen: Es werden nie Namen eingetragen.
 */
import { ROLLEN } from "../app/ereignisse";

import type { Rolle } from "../app/ereignisse";
import type { MinigameTyp } from "../content/types";
import type { QuestStringSchluessel } from "./strings";

export { ROLLEN, type Rolle };

/** Welche Rolle an Station `nr` vorgeschlagen am Gerät ist: Die Rollen wechseln reihum von Station zu Station. */
export function rolleAmGeraet(nr: number): Rolle {
	const i = (((nr - 1) % ROLLEN.length) + ROLLEN.length) % ROLLEN.length;

	return ROLLEN[i] as Rolle;
}

export const ROLLEN_NAME: Record<Rolle, QuestStringSchluessel> = {
	navigation: "rolleNavigation",
	protokoll: "rolleProtokoll",
	recherche: "rolleRecherche",
};

/** Kurze Aufgabe je Rolle, passend zur Art des Minigames. */
export const ROLLEN_AUFGABE: Record<
	MinigameTyp,
	Record<Rolle, QuestStringSchluessel>
> = {
	puzzle: {
		navigation: "aufgabePuzzleNavigation",
		protokoll: "aufgabePuzzleProtokoll",
		recherche: "aufgabePuzzleRecherche",
	},
	schaetzfrage: {
		navigation: "aufgabeSchaetzfrageNavigation",
		protokoll: "aufgabeSchaetzfrageProtokoll",
		recherche: "aufgabeSchaetzfrageRecherche",
	},
	dilemma: {
		navigation: "aufgabeDilemmaNavigation",
		protokoll: "aufgabeDilemmaProtokoll",
		recherche: "aufgabeDilemmaRecherche",
	},
};
