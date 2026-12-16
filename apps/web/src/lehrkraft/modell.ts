// Gemeinsame Typen und Helfer der Lehrkräfte-Ansicht.
import type { Ereignis } from "../app/ereignisse";
import type { Auswertung } from "./auswertung";
import type { Gruppe } from "./gruppen";

export const GERAET_ID = "geraet";

/** Reiter der Ansicht, in dieser Reihenfolge. */
export const REITER = ["bilder", "uebersicht", "gruppen"] as const;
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
}
