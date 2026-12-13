import { useEinstellungen } from "../app/zustand";

import type { Sprache, Text } from "./types";

export function textIn(feld: Text, sprache: Sprache): string {
	return feld[sprache];
}

/** Liefert die aktuelle Sprachfassung (standard oder einfach) eines Textfelds aus den Inhalten. */
export function useText(feld: Text): string {
	return textIn(feld, useEinstellungen().einstellungen.sprache);
}

/** Aktuelle Sprachfassung, z. B. für Minigames (Prop `sprache`). */
export function useSprache(): Sprache {
	return useEinstellungen().einstellungen.sprache;
}
