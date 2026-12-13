// Gemeinsame Beschriftungen der drei Minigames, die in src/app/strings.ts fehlen. Format: { standard, einfach }.
import type { Sprache, Text } from "../content/types";

export const minigameStrings = {
	tipp: { standard: "Tipp:", einfach: "Tipp:" },
	soGehts: { standard: "So geht's:", einfach: "So geht's:" },
} satisfies Record<string, Text>;

export function mt(
	schluessel: keyof typeof minigameStrings,
	sprache: Sprache,
): string {
	return minigameStrings[schluessel][sprache];
}
