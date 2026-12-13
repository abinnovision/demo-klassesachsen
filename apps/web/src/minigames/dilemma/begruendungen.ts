/*
 * Vorgegebene Begründungen für das Dilemma in der Darstellung "forschen" (Klasse 6 bis 8).
 * Taxonomie-Stufe "Beurteilen/Sich positionieren": Nach der Entscheidung wählt das Team den Grund,
 * der seine Entscheidung am besten trägt. Kein Freitext, nur feste Kennungen für die Beobachtungsdaten.
 *
 * Die Begründungen sind Meinungen, keine historischen Fakten. Sie greifen nur auf, was in den Inhalten
 * (Folgen und Gegenposition in content/quests/albrechtsburg.json) schon steht: Versprechen, Wissen hilft
 * vielen, Werkstatt, teures Porzellan. Neu formulierte Inhalte, daher als Vorschlag markiert (`pruefen: true`).
 * Feste Reihenfolge, nie zufällig. Gehören zu einem Dilemma über die Kennungen seiner Optionen.
 */

import type { DilemmaConfig, Text } from "../../content/types";

const BEGRUENDUNGEN: Readonly<Record<string, readonly Begruendung[]>> = {
	"bewahren|verraten": [
		{
			id: "versprechen",
			text: {
				standard: "Ein gegebenes Versprechen muss man halten.",
				einfach: "Ein Versprechen muss man halten.",
			},
			pruefen: true,
		},
		{
			id: "wissen-teilen",
			text: {
				standard: "Wissen zu teilen hilft vielen Menschen.",
				einfach: "Wissen teilen hilft vielen Menschen.",
			},
			pruefen: true,
		},
		{
			id: "werkstatt",
			text: {
				standard:
					"Die Werkstatt und die Arbeit aller, die dort arbeiten, müssen geschützt werden.",
				einfach: "Die Arbeit in der Werkstatt soll sicher bleiben.",
			},
			pruefen: true,
		},
		{
			id: "gerechter-preis",
			text: {
				standard:
					"Porzellan sollte nicht nur für wenige Menschen bezahlbar sein.",
				einfach:
					"Porzellan soll nicht so teuer sein. Auch andere sollen es kaufen können.",
			},
			pruefen: true,
		},
	],
};

export interface Begruendung {
	/** Feste Kennung, gemeldet als Lösungsweg `begruendung-<id>`. */
	id: string;
	text: Text;
	/** Neu formulierter Inhalt, fachlich zu prüfen (Fakten nur aus content/). */
	pruefen: true;
}

/** Schlüssel eines Dilemmas: die Kennungen seiner Optionen in der Reihenfolge der Inhalte. */
export function dilemmaSchluessel(
	config: Pick<DilemmaConfig, "optionen">,
): string {
	return config.optionen.map((o) => o.id).join("|");
}

/** Begründungen zu diesem Dilemma; leer, wenn es keine gibt (dann entfällt der Schritt). */
export function begruendungenFuer(
	config: Pick<DilemmaConfig, "optionen">,
): readonly Begruendung[] {
	return BEGRUENDUNGEN[dilemmaSchluessel(config)] ?? [];
}
