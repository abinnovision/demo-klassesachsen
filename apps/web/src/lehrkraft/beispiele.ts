/*
 * Erfundene Beispielgruppen, damit die Ansicht auch ohne eigenes Spielen gefüllt ist.
 * Sie leben nur im Arbeitsspeicher, werden nie gespeichert und sind in der Oberfläche als
 * "Beispiel" gekennzeichnet. Die Ereignisse folgen dem Schema E1 bis E10 aus src/app/ereignisse.ts.
 */

import type { Ereignis, Rolle } from "../app/ereignisse";
import type { Gruppe } from "./gruppen";

type OhneZeit<E> = E extends Ereignis ? Omit<E, "zeit"> : never;

/** Baut eine Ereignisfolge mit fortlaufender Zeit (Abstand in Minuten). */
function verlauf(
	beginn: number,
	schritte: [number, OhneZeit<Ereignis>][],
): Ereignis[] {
	let t = beginn;

	return schritte.map(([minuten, e]) => {
		t += minuten * 60_000;

		return { ...e, zeit: new Date(t).toISOString() };
	});
}

const beginn = (station: number): OhneZeit<Ereignis> => ({
	nr: "E1",
	typ: "station-beginn",
	station,
});
const ende = (
	station: number,
	status: "abgeschlossen" | "abgebrochen",
): OhneZeit<Ereignis> => ({
	nr: "E2",
	typ: "station-ende",
	station,
	status,
});
const versuch = (station: number, richtig?: boolean): OhneZeit<Ereignis> => ({
	nr: "E3",
	typ: "versuch",
	station,
	...(richtig === undefined ? {} : { richtig }),
});
const weg = (station: number, w: string): OhneZeit<Ereignis> => ({
	nr: "E4",
	typ: "loesungsweg",
	station,
	weg: w,
});
const hilfe = (station: number): OhneZeit<Ereignis> => ({
	nr: "E5",
	typ: "hilfe",
	station,
	art: "loesungshilfe",
});
const wechsel = (station: number, gewechselt: boolean): OhneZeit<Ereignis> => ({
	nr: "E6",
	typ: "vorgehen-gewechselt",
	station,
	gewechselt,
});
const eingabe = (station: number, rolle: Rolle): OhneZeit<Ereignis> => ({
	nr: "E7",
	typ: "eingabe",
	station,
	rolle,
});
const abstimmung = (station: number): OhneZeit<Ereignis> => ({
	nr: "E8",
	typ: "gruppenentscheidung",
	station,
	art: "abstimmung",
});
/** E8 nach einer Abstimmung: 'mehrheit', 'gegen-mehrheit' oder 'gleichstand'. */
const entscheidung = (station: number, art: string): OhneZeit<Ereignis> => ({
	nr: "E8",
	typ: "gruppenentscheidung",
	station,
	art: `entscheidung-${art}`,
});
/** E4 an einer Dilemma-Station: gewählte Option (ID aus dem Inhalt). */
const option = (station: number, id: string): OhneZeit<Ereignis> => ({
	nr: "E4",
	typ: "loesungsweg",
	station,
	weg: id,
});
/** E4 an einer Dilemma-Station: gewählte Begründung. */
const begruendung = (station: number, id: string): OhneZeit<Ereignis> => ({
	nr: "E4",
	typ: "loesungsweg",
	station,
	weg: `begruendung-${id}`,
});
const zeit = (station: number, sekunden: number): OhneZeit<Ereignis> => ({
	nr: "E9",
	typ: "aktive-zeit",
	station,
	sekunden,
});
const verbindung = (online: boolean): OhneZeit<Ereignis> => ({
	nr: "E10",
	typ: "verbindung",
	online,
});

const TAG = 24 * 60 * 60_000;

/** Die Beispielgruppen, Zeiten relativ zu `jetzt`. */
export function beispielGruppen(jetzt: number = Date.now()): Gruppe[] {
	return [
		{
			id: "beispiel-eule",
			bezeichnung: "Eule",
			herkunft: "beispiel",
			lerngruppe: "k5",
			freigegeben: true,
			/*
			 * Klasse 5 (Darstellung Entdecken): alle Stationen abgeschlossen, nach Fehlversuch Vorgehen
			 * gewechselt, Eingaben gut verteilt, im Dilemma nach einer Abstimmung entschieden.
			 */
			ereignisse: verlauf(jetzt - 2 * TAG, [
				[0, beginn(1)],
				[1, eingabe(1, "recherche")],
				[0, eingabe(1, "protokoll")],
				[0, eingabe(1, "navigation")],
				[2, versuch(1)],
				[0, ende(1, "abgeschlossen")],
				[0, zeit(1, 290)],
				[2, verbindung(false)],
				[4, verbindung(true)],
				[1, beginn(2)],
				[1, eingabe(2, "navigation")],
				[0, eingabe(2, "protokoll")],
				[0, weg(2, "ziehen")],
				[1, versuch(2, false)],
				[0, eingabe(2, "recherche")],
				[0, wechsel(2, true)],
				[0, weg(2, "knoepfe")],
				[1, eingabe(2, "navigation")],
				[0, versuch(2, false)],
				[1, hilfe(2)],
				[0, eingabe(2, "recherche")],
				[1, versuch(2, true)],
				[0, ende(2, "abgeschlossen")],
				[0, zeit(2, 410)],
				[3, beginn(3)],
				[1, eingabe(3, "protokoll")],
				[1, eingabe(3, "navigation")],
				[1, eingabe(3, "recherche")],
				[0, eingabe(3, "protokoll")],
				[2, abstimmung(3)],
				[1, option(3, "bewahren")],
				[0, entscheidung(3, "mehrheit")],
				[1, ende(3, "abgeschlossen")],
				[0, zeit(3, 470)],
			]),
		},
		{
			id: "beispiel-tuerkis",
			bezeichnung: "Türkis",
			herkunft: "beispiel",
			lerngruppe: "k7",
			freigegeben: true,
			/*
			 * Klasse 7 (Darstellung Forschen), läuft gerade: Stationen 1 und 2 ohne Fehlversuch, an der
			 * Entscheidungsaufgabe (Station 3) Wahl nach Abstimmung geändert und zwei Begründungen gewählt.
			 */
			ereignisse: verlauf(jetzt - 24 * 60_000, [
				[0, beginn(1)],
				[1, eingabe(1, "navigation")],
				[0, weg(1, "regler")],
				[1, eingabe(1, "navigation")],
				[0, weg(1, "zahlenfeld")],
				[1, versuch(1, true)],
				[0, ende(1, "abgeschlossen")],
				[0, zeit(1, 200)],
				[2, beginn(2)],
				[1, eingabe(2, "navigation")],
				[0, eingabe(2, "navigation")],
				[1, eingabe(2, "protokoll")],
				[0, eingabe(2, "navigation")],
				[0, weg(2, "knoepfe")],
				[1, versuch(2, true)],
				[0, ende(2, "abgeschlossen")],
				[0, zeit(2, 250)],
				[2, beginn(3)],
				[1, eingabe(3, "navigation")],
				[0, option(3, "verraten")],
				[1, eingabe(3, "protokoll")],
				[0, abstimmung(3)],
				[0, eingabe(3, "navigation")],
				[1, eingabe(3, "navigation")],
				[0, option(3, "bewahren")],
				[0, entscheidung(3, "gleichstand")],
				[2, eingabe(3, "navigation")],
				[0, begruendung(3, "versprechen")],
				[1, eingabe(3, "protokoll")],
				[0, begruendung(3, "werkstatt")],
			]),
		},
		{
			id: "beispiel-kompass",
			bezeichnung: "Kompass",
			herkunft: "beispiel",
			lerngruppe: "k4",
			freigegeben: true,
			/*
			 * Klasse 4 (Darstellung Entdecken): Puzzle (Station 2) nach Abbruch wieder aufgenommen, viele Hilfen,
			 * Station 3 nach einer Abstimmung ohne Entscheidung abgebrochen.
			 */
			ereignisse: verlauf(jetzt - TAG, [
				[0, beginn(1)],
				[1, eingabe(1, "navigation")],
				[0, eingabe(1, "navigation")],
				[2, versuch(1)],
				[0, ende(1, "abgeschlossen")],
				[0, zeit(1, 220)],
				[2, beginn(2)],
				[1, eingabe(2, "navigation")],
				[1, versuch(2, false)],
				[0, wechsel(2, false)],
				[1, versuch(2, false)],
				[0, wechsel(2, false)],
				[1, hilfe(2)],
				[1, ende(2, "abgebrochen")],
				[0, zeit(2, 230)],
				[5, beginn(2)],
				[1, hilfe(2)],
				[0, eingabe(2, "navigation")],
				[1, versuch(2, false)],
				[0, wechsel(2, true)],
				[1, eingabe(2, "protokoll")],
				[1, versuch(2, true)],
				[0, ende(2, "abgeschlossen")],
				[0, zeit(2, 360)],
				[2, beginn(3)],
				[1, eingabe(3, "navigation")],
				[1, abstimmung(3)],
				[1, ende(3, "abgebrochen")],
				[0, zeit(3, 160)],
			]),
		},
	];
}
