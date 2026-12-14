// Gemeinsame Typen und Helfer der Lehrkräfte-Ansicht.
import type { Ereignis } from "../app/ereignisse";
import type { Auswertung, Bereich, Vorschlag } from "./auswertung";
import type { Gruppe } from "./gruppen";

export const GERAET_ID = "geraet";

/** Reiter der Ansicht, in dieser Reihenfolge. */
export const REITER = [
	"uebersicht",
	"gruppen",
	"auswertung",
	"bilder",
] as const;
export type ReiterId = (typeof REITER)[number];

/** Ausgewertete Gruppe, wie sie die Abschnitte brauchen. */
export interface GruppeMitDaten {
	gruppe: Gruppe;
	name: string;
	/** Gruppe auf diesem Gerät ohne Teamnamen: Der Ersatzname sagt schon "auf diesem Gerät", kein Etikett dazu. */
	ohneNamen: boolean;
	/** Gruppe auf diesem Gerät: Lerngruppe aus der Klassenwahl auf der Startseite vorbelegt (noch nicht von der Lehrkraft gewählt). */
	lerngruppeVorbelegt: boolean;
	/** false: außerhalb der Kernzielgruppe oder Quest nicht freigegeben, dann keine Daten. */
	erfasst: boolean;
	ereignisse: readonly Ereignis[];
	auswertung: Auswertung;
	vorschlag: Record<Bereich, Vorschlag>;
}

/** Springt zu einem Abschnitt, ohne den Hash zu ändern (der Hash gehört dem Router). */
export function springeZu(id: string): void {
	const ziel = document.getElementById(id);
	if (!ziel) {
		return;
	}

	ziel.focus();
	ziel.scrollIntoView({ block: "start" });
}

/** Kopie ohne einen Schlüssel. */
export function ohne<T>(
	obj: Record<string, T>,
	schluessel: string,
): Record<string, T> {
	return Object.fromEntries(
		Object.entries(obj).filter(([k]) => k !== schluessel),
	);
}
