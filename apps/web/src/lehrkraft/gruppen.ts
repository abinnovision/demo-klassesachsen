/*
 * Gruppen der Lehrkräfte-Ansicht (Anlage 2, 4.1; Bieterinformation 2, Antwort 29a, F1 und F2).
 * Eine Gruppe hat nur eine Bezeichnung, keine Mitglieder (4.1 Abs. 4). Im Demonstrator leben
 * angelegte Gruppen nur im Arbeitsspeicher; die Gruppe "auf diesem Gerät" nutzt den Teamnamen.
 */

import type { Altersstufe } from "../app/alter";
import type { Ereignis } from "../app/ereignisse";
import type { Text } from "../content/types";

/** Neutrale Vorschlagsbezeichnungen (4.1 Abs. 2): Tiere, Farben, Dinge. */
const VORSCHLAEGE: {
	art: "tiere" | "farben" | "dinge";
	namen: Text[];
}[] = [
	{
		art: "tiere",
		namen: [
			{ standard: "Biber", einfach: "Biber" },
			{ standard: "Dachs", einfach: "Dachs" },
			{ standard: "Eule", einfach: "Eule" },
			{ standard: "Fuchs", einfach: "Fuchs" },
			{ standard: "Igel", einfach: "Igel" },
			{ standard: "Luchs", einfach: "Luchs" },
			{ standard: "Otter", einfach: "Otter" },
		],
	},
	{
		art: "farben",
		namen: [
			{ standard: "Blau", einfach: "Blau" },
			{ standard: "Gelb", einfach: "Gelb" },
			{ standard: "Grün", einfach: "Grün" },
			{ standard: "Orange", einfach: "Orange" },
			{ standard: "Türkis", einfach: "Türkis" },
			{ standard: "Violett", einfach: "Lila" },
		],
	},
	{
		art: "dinge",
		namen: [
			{ standard: "Anker", einfach: "Anker" },
			{ standard: "Feder", einfach: "Feder" },
			{ standard: "Kompass", einfach: "Kompass" },
			{ standard: "Laterne", einfach: "Laterne" },
			{ standard: "Schlüssel", einfach: "Schlüssel" },
			{ standard: "Sanduhr", einfach: "Sanduhr" },
		],
	},
];

const alleVorschlaege = new Set(
	VORSCHLAEGE.flatMap((v) => v.namen.flatMap((n) => [n.standard, n.einfach])),
);

let zaehler = 0;

export type Herkunft = "geraet" | "beispiel" | "neu";

/**
 * Lerngruppenzuordnung bei der Questfreigabe (Anlage 2, 2 Abs. 3). '' = noch nicht gewählt.
 * "k4-5" und "k6-8" entsprechen der Klassenwahl auf der Startseite ("Klasse 4 und 5", "Klasse 6 bis 8").
 */
export const LERNGRUPPEN = [
	"k1-3",
	"k4-5",
	"k4",
	"k5",
	"k6-8",
	"k6",
	"k7",
	"k8",
	"k9plus",
	"ausserschulisch",
] as const;

export type Lerngruppe = (typeof LERNGRUPPEN)[number];

/** Lerngruppe zur Klassenwahl auf der Startseite (Vorbelegung für die Gruppe auf diesem Gerät). */
export const LERNGRUPPE_ZUR_KLASSE: Record<Altersstufe, Lerngruppe> = {
	entdecken: "k4-5",
	forschen: "k6-8",
};

/** Kernzielgruppe nach Abschnitt 2.1: Klassenstufen 4 bis 8. */
export function inKernzielgruppe(l: Lerngruppe | ""): boolean {
	return altersstufeFuer(l) !== null;
}

/**
 * Darstellung der App für eine Lerngruppe (LV 4.2, docs/GESTALTUNG.md): Klasse 4 und 5 'entdecken',
 * Klasse 6 bis 8 'forschen'. Außerhalb der Kernzielgruppe oder ohne Zuordnung: `null` (bleibt, wie sie ist).
 */
export function altersstufeFuer(l: Lerngruppe | ""): Altersstufe | null {
	if (l === "k4-5" || l === "k4" || l === "k5") {
		return "entdecken";
	}

	if (l === "k6-8" || l === "k6" || l === "k7" || l === "k8") {
		return "forschen";
	}

	return null;
}

export interface Gruppe {
	id: string;
	bezeichnung: string;
	herkunft: Herkunft;
	lerngruppe: Lerngruppe | "";
	freigegeben: boolean;
	/** Nur Beispielgruppen und neue Gruppen; die Gruppe auf diesem Gerät liest `useEreignisse()`. */
	ereignisse: Ereignis[];
}

/** Ob für die Gruppe erfasst und angezeigt wird (Anlage 2, 2 Abs. 2). */
export function wirdErfasst(
	g: Pick<Gruppe, "lerngruppe" | "freigegeben" | "herkunft">,
): boolean {
	if (g.lerngruppe !== "" && !inKernzielgruppe(g.lerngruppe)) {
		return false;
	}

	// Auf diesem Gerät ist die Quest im Demonstrator schon offen, auch ohne Zuordnung.
	return g.herkunft === "geraet" || g.freigegeben;
}

/** Freie Eingabe heißt: nicht aus der Vorschlagsliste (dann Hinweis vor dem Speichern, 4.1 Abs. 3). */
export function istVorschlag(bezeichnung: string): boolean {
	return alleVorschlaege.has(bezeichnung.trim());
}

export function bereinige(bezeichnung: string): string {
	return bezeichnung.replace(/\s+/g, " ").trim().slice(0, 40);
}

export function neueId(): string {
	zaehler++;

	return `gruppe-${String(zaehler)}`;
}

export { VORSCHLAEGE };
