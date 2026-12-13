/*
 * Auswertung der Ereignisse E1 bis E10 einer Gruppe (Vergabeunterlagen Anlage 2, 4.2).
 *
 * Grundsätze (Anlage 2, 3):
 * - G1: Eingabe ist immer die Ereignisliste einer Gruppe. Es gibt keine Personen, nur Rollenpositionen.
 * - G3: Das Ergebnis enthält Anzahlen je Station, aber keine Gesamtpunktzahl, keinen Prozentwert und
 *   keine Rangfolge. Der Stufen-Vorschlag ist eine benannte Niveaustufe, keine Note.
 * - G4: Die Problemlösung wird aus dem Vorgehen abgeleitet (Wechsel nach Fehlversuch, Nutzung von
 *   Hilfen, Lösungswege), nicht allein aus dem Ergebnis.
 *
 * Urteilskraft (LV 2.1: Bewertungsfunktion für Teamleistung, Problemlösung und Urteilskraft) kommt aus
 * den Ereignissen der Dilemma-Stationen: E4 mit der ID der gewählten Option bzw. 'begruendung-...' für
 * gewählte Begründungen und E8 für die gemeinsame Entscheidung nach einer Abstimmung. Welche Option die
 * Gruppe wählt, geht nie in den Vorschlag ein: Es gibt keine richtige oder falsche Seite.
 */

import { ROLLEN } from "../app/ereignisse";

import type { Ereignis, Rolle } from "../app/ereignisse";
/** Präfix von E8 für eine Entscheidung nach einer Abstimmung. */
const ENTSCHEIDUNG_PRAEFIX = "entscheidung-";

/** E3: zählt den Versuch und, wenn angegeben, ob er passte. */
function versuchZaehlen(
	s: StationAuswertung,
	richtig: boolean | undefined,
): void {
	s.versuche++;
	if (richtig === false) {
		s.fehlversuche++;
	} else if (richtig === true) {
		s.passend++;
	}
}

/** E4: Begründung, Option einer Dilemma-Station oder Lösungsweg. */
function wegZuordnen({
	s,
	weg,
	dilemma,
}: {
	s: StationAuswertung;
	weg: string;
	dilemma: boolean;
}): void {
	if (weg.startsWith(BEGRUENDUNG_PRAEFIX)) {
		s.begruendungen.push(weg.slice(BEGRUENDUNG_PRAEFIX.length));
	} else if (dilemma) {
		s.optionen.push(weg);
	} else {
		s.wege.push(weg);
	}
}

/** E8: zählt die Entscheidung, getrennt nach Abstimmung und gemeinsamer Entscheidung. */
function entscheidungZaehlen(s: StationAuswertung, art: string): void {
	s.entscheidungen++;
	if (art === "abstimmung") {
		s.abstimmungen++;
	} else if (art.startsWith(ENTSCHEIDUNG_PRAEFIX)) {
		s.gemeinsam.push(art.slice(ENTSCHEIDUNG_PRAEFIX.length));
	}
}

function leereStation(nr: number): StationAuswertung {
	return {
		nr,
		status: "offen",
		begonnen: 0,
		abbrueche: 0,
		versuche: 0,
		fehlversuche: 0,
		passend: 0,
		wege: [],
		optionen: [],
		begruendungen: [],
		hilfen: 0,
		wechselJa: 0,
		wechselNein: 0,
		eingaben: { navigation: 0, protokoll: 0, recherche: 0, ohne: 0 },
		entscheidungen: 0,
		abstimmungen: 0,
		gemeinsam: [],
		sekunden: 0,
	};
}

function vorschlagTeamleistung(a: Auswertung): Vorschlag {
	const begonnen = a.stationen.filter((s) => s.begonnen > 0);
	if (begonnen.length === 0) {
		return { stufe: null, gruende: [] };
	}

	const abgeschlossen = a.stationen.filter(
		(s) => s.status === "abgeschlossen",
	).length;
	const abgebrochen = a.stationen.filter(
		(s) => s.status === "abgebrochen",
	).length;
	const wieder = a.stationen.filter(
		(s) => s.abbrueche > 0 && s.status === "abgeschlossen",
	).length;
	const gruende: Grund[] = [
		{ art: "abgeschlossen", anzahl: abgeschlossen, gesamt: a.stationen.length },
	];
	if (abgebrochen > 0) {
		gruende.push({ art: "abgebrochen", anzahl: abgebrochen });
	}

	if (wieder > 0) {
		gruende.push({ art: "wiederAufgenommen", anzahl: wieder });
	}

	let stufe: Stufe;
	if (abgeschlossen === a.stationen.length) {
		stufe = "gestalten";
	} else if (abgeschlossen > 0 && abgebrochen === 0 && wieder > 0) {
		stufe = "beurteilen";
	} else if (abgeschlossen > 0 && abgebrochen === 0) {
		stufe = "anwenden";
	} else if (abgeschlossen > 0) {
		stufe = "kennen";
	} else {
		stufe = "einblick";
	}

	return { stufe, gruende };
}

function vorschlagProblemloesung(a: Auswertung): Vorschlag {
	const mitVersuchen = a.stationen.filter((s) => s.versuche > 0);
	if (mitVersuchen.length === 0) {
		return { stufe: null, gruende: [] };
	}

	const fehl = sum(mitVersuchen, (s) => s.fehlversuche);
	const ja = sum(a.stationen, (s) => s.wechselJa);
	const nein = sum(a.stationen, (s) => s.wechselNein);
	const hilfen = sum(a.stationen, (s) => s.hilfen);
	const mehrereWege = a.stationen.some((s) => new Set(s.wege).size > 1);
	const gruende: Grund[] = [];
	if (fehl === 0) {
		gruende.push({ art: "ohneFehlversuch" });
	} else {
		gruende.push({ art: "fehlversuche", anzahl: fehl });
	}

	if (ja > 0) {
		gruende.push({ art: "wechselJa", anzahl: ja });
	}

	if (nein > 0) {
		gruende.push({ art: "wechselNein", anzahl: nein });
	}

	if (hilfen > 0) {
		gruende.push({ art: "hilfen", anzahl: hilfen });
	}

	if (mehrereWege) {
		gruende.push({ art: "mehrereWege" });
	}

	// G4: Das Vorgehen entscheidet (Wechsel nach Fehlversuch, eigene Wege, Hilfen), nicht die Zahl der Versuche.
	const wechselt = ja > 0 && ja >= nein;
	let stufe: Stufe;
	if (hilfen === 0 && mehrereWege && (fehl === 0 || wechselt)) {
		stufe = "gestalten";
	} else if (hilfen === 0 && wechselt) {
		stufe = "beurteilen";
	} else if (wechselt || (fehl === 0 && hilfen === 0)) {
		stufe = "anwenden";
	} else if (ja > 0 || hilfen > 0 || mehrereWege) {
		stufe = "kennen";
	} else {
		stufe = "einblick";
	}

	return { stufe, gruende };
}

function vorschlagBeteiligung(a: Auswertung): Vorschlag {
	const je = { navigation: 0, protokoll: 0, recherche: 0 };
	for (const s of a.stationen) {
		for (const r of ROLLEN) {
			je[r] += s.eingaben[r];
		}
	}

	const ohne = sum(a.stationen, (s) => s.eingaben.ohne);
	const entscheidungen = sum(a.stationen, (s) => s.entscheidungen);
	const werte = Object.values(je);
	const rollen = werte.filter((n) => n > 0).length;
	if (rollen === 0 && ohne === 0 && entscheidungen === 0) {
		return { stufe: null, gruende: [] };
	}

	const ausgewogen =
		rollen === ROLLEN.length && Math.min(...werte) * 2 >= Math.max(...werte);
	const gruende: Grund[] = [{ art: "rollen", anzahl: rollen }];
	if (ausgewogen) {
		gruende.push({ art: "ausgewogen" });
	}

	gruende.push(
		entscheidungen > 0
			? { art: "entscheidungen", anzahl: entscheidungen }
			: { art: "keineEntscheidung" },
	);

	let stufe: Stufe;
	if (ausgewogen && entscheidungen > 0) {
		stufe = "gestalten";
	} else if (rollen === ROLLEN.length && entscheidungen > 0) {
		stufe = "beurteilen";
	} else if (rollen === ROLLEN.length || (rollen >= 2 && entscheidungen > 0)) {
		stufe = "anwenden";
	} else if (rollen >= 2 || entscheidungen > 0) {
		stufe = "kennen";
	} else {
		stufe = "einblick";
	}

	return { stufe, gruende };
}

/**
 * Urteilskraft aus den Dilemma-Stationen: Position beziehen (E4 Option), die Wahl nach dem Ansehen
 * der Folgen überdenken (E4 mit anderer Option), gemeinsam entscheiden (E8 nach Abstimmung) und
 * begründen (E4 'begruendung-...'). Welche Option gewählt wurde, spielt keine Rolle.
 */
function vorschlagUrteilskraft(a: Auswertung): Vorschlag {
	const dilemma = urteilsStationen(a);
	const begonnen = dilemma.some((s) => s.begonnen > 0);
	const gewaehlt = dilemma.filter((s) => s.optionen.length > 0);
	const begruendungen = sum(dilemma, (s) => new Set(s.begruendungen).size);
	if (gewaehlt.length === 0 && begruendungen === 0) {
		return begonnen
			? { stufe: "einblick", gruende: [{ art: "positionOffen" }] }
			: { stufe: null, gruende: [] };
	}

	const geaendert = sum(gewaehlt, wahlGeaendert);
	const gemeinsam = sum(dilemma, (s) => s.gemeinsam.length);
	const gruende: Grund[] = [
		gewaehlt.length > 0 ? { art: "position" } : { art: "positionOffen" },
	];
	if (geaendert > 0) {
		gruende.push({ art: "positionGeaendert", anzahl: geaendert });
	}

	if (gemeinsam > 0) {
		gruende.push({ art: "gemeinsamEntschieden", anzahl: gemeinsam });
	}

	gruende.push(
		begruendungen > 0
			? { art: "begruendungen", anzahl: begruendungen }
			: { art: "keineBegruendung" },
	);

	const abgewogen = geaendert > 0 || gemeinsam > 0;
	let stufe: Stufe;
	if (begruendungen >= 2 && abgewogen) {
		stufe = "gestalten";
	} else if (begruendungen >= 1) {
		stufe = "beurteilen";
	} else if (abgewogen) {
		stufe = "anwenden";
	} else {
		stufe = "kennen";
	}

	return { stufe, gruende };
}

function sum<T>(liste: readonly T[], f: (x: T) => number): number {
	return liste.reduce((n, x) => n + f(x), 0);
}

/** Indikatorgruppen der Gruppenansicht (F4), gegliedert nach Anlage 2, 4.2 und Antwort 29a. */
export const F4_BEREICHE = [
	"teamleistung",
	"problemloesung",
	"beteiligung",
] as const;

/** Zeilen des Kompetenzrasters (F5): die Gruppen aus F4 und zusätzlich Urteilskraft (LV 2.1). */
export const BEREICHE = [...F4_BEREICHE, "urteilskraft"] as const;

export type Bereich = (typeof BEREICHE)[number];

/**
 * Niveaustufen: die Kompetenzstufen-Taxonomie der sächsischen Lehrpläne (LV 2.1), aufsteigend:
 * Einblick gewinnen > Kennen > Anwenden > Beurteilen / Sich positionieren > Gestalten.
 * Benannt statt nummeriert (keine Ziffernnoten).
 */
export const STUFEN = [
	"einblick",
	"kennen",
	"anwenden",
	"beurteilen",
	"gestalten",
] as const;

export type Stufe = (typeof STUFEN)[number];

/** Präfix von E4 für eine gewählte Begründung an einer Dilemma-Station. */
export const BEGRUENDUNG_PRAEFIX = "begruendung-";

export type StationStatus =
	"offen" | "laeuft" | "abgeschlossen" | "abgebrochen";

export interface StationAuswertung {
	nr: number;
	status: StationStatus;
	/** Anzahl E1 (mehr als 1: wieder aufgenommen). */
	begonnen: number;
	abbrueche: number;
	/** E3 */
	versuche: number;
	/** E3 mit richtig = false ("Fehlversuch" in Anlage 2; in der Oberfläche: Versuch, der noch nicht passte). */
	fehlversuche: number;
	/** E3 mit richtig = true. */
	passend: number;
	/** E4, in der gewählten Reihenfolge (Bedienwege; an Dilemma-Stationen leer). */
	wege: string[];
	/** E4 an Dilemma-Stationen: gewählte Optionen in zeitlicher Folge (eine geänderte Wahl erscheint zweimal). */
	optionen: string[];
	/** E4 'begruendung-...': gewählte Begründungen ohne Präfix, in zeitlicher Folge. */
	begruendungen: string[];
	/** E5 */
	hilfen: number;
	/** E6 */
	wechselJa: number;
	wechselNein: number;
	/** E7 je Rollenposition. */
	eingaben: Record<Rolle | "ohne", number>;
	/** E8, alle Arten. */
	entscheidungen: number;
	/** E8 'abstimmung': eine Abstimmungsrunde mit Handzeichen. */
	abstimmungen: number;
	/** E8 'entscheidung-...' nach einer Abstimmung, ohne Präfix: 'mehrheit', 'gegen-mehrheit', 'gleichstand'. */
	gemeinsam: string[];
	/** E9, summiert. */
	sekunden: number;
}

export interface Auswertung {
	stationen: StationAuswertung[];
	/** Nummern der Dilemma-Stationen (Quelle der Urteilskraft). */
	dilemmaStationen: number[];
	/** E10: Anzahl der Offline-Phasen und Zeitpunkt der letzten Synchronisation (wieder online). */
	offlinePhasen: number;
	letzteSynchronisation: string | null;
	/** Station des letzten E1/E2 und deren Status (für die laufende Übersicht, F3). */
	aktuell: { station: number; status: StationStatus } | null;
	/** Zeitraum der Beobachtung (ISO-Zeiten). */
	von: string | null;
	bis: string | null;
}

/**
 * Wertet die Ereignisse einer Gruppe aus. `stationen`: Nummern der Stationen der Quest.
 * `dilemmaStationen`: Stationen mit Entscheidungsaufgabe; dort zählt E4 zur Urteilskraft, nicht zu den Lösungswegen.
 */
export function auswerten(
	ereignisse: readonly Ereignis[],
	stationen: readonly number[],
	dilemmaStationen: readonly number[] = [],
): Auswertung {
	const sortiert = [...ereignisse].sort(
		(a, b) => Date.parse(a.zeit) - Date.parse(b.zeit),
	);
	const je = new Map<number, StationAuswertung>(
		stationen.map((nr) => [nr, leereStation(nr)]),
	);
	const station = (nr: number) => {
		let s = je.get(nr);
		if (!s) {
			s = leereStation(nr);
			je.set(nr, s);
		}

		return s;
	};

	let offlinePhasen = 0;
	let letzteSynchronisation: string | null = null;
	let aktuell: Auswertung["aktuell"] = null;

	for (const e of sortiert) {
		switch (e.typ) {
			case "station-beginn": {
				const s = station(e.station);
				s.begonnen++;
				// Eine schon abgeschlossene Station bleibt abgeschlossen, auch wenn die Gruppe sie erneut öffnet.
				if (s.status !== "abgeschlossen") {
					s.status = "laeuft";
				}

				aktuell = { station: e.station, status: "laeuft" };
				break;
			}

			case "station-ende": {
				const s = station(e.station);
				// Ein späterer Abbruch macht einen früheren Abschluss nicht ungeschehen.
				if (s.status !== "abgeschlossen") {
					s.status = e.status;
				}

				if (e.status === "abgebrochen") {
					s.abbrueche++;
				}

				aktuell = { station: e.station, status: e.status };
				break;
			}

			case "versuch":
				versuchZaehlen(station(e.station), e.richtig);
				break;
			case "loesungsweg":
				wegZuordnen({
					s: station(e.station),
					weg: e.weg,
					dilemma: dilemmaStationen.includes(e.station),
				});
				break;

			case "hilfe":
				station(e.station).hilfen++;
				break;
			case "vorgehen-gewechselt":
				if (e.gewechselt) {
					station(e.station).wechselJa++;
				} else {
					station(e.station).wechselNein++;
				}

				break;
			case "eingabe": {
				const s = station(e.station);
				const rolle = (ROLLEN as readonly string[]).includes(e.rolle)
					? e.rolle
					: "ohne";
				s.eingaben[rolle]++;
				break;
			}

			case "gruppenentscheidung":
				entscheidungZaehlen(station(e.station), e.art);
				break;

			case "aktive-zeit":
				station(e.station).sekunden += Math.max(0, e.sekunden);
				break;
			case "verbindung":
				if (e.online) {
					letzteSynchronisation = e.zeit;
				} else {
					offlinePhasen++;
				}

				break;
		}
	}

	return {
		stationen: [...je.values()].sort((a, b) => a.nr - b.nr),
		dilemmaStationen: [...dilemmaStationen],
		offlinePhasen,
		letzteSynchronisation,
		aktuell,
		von: sortiert[0]?.zeit ?? null,
		bis: sortiert.at(-1)?.zeit ?? null,
	};
}

/** Stationen mit mindestens einem Ereignis (begonnen oder mit Eingaben). */
export function beobachteteStationen(a: Auswertung): StationAuswertung[] {
	return a.stationen.filter(
		(s) =>
			s.begonnen > 0 ||
			s.versuche > 0 ||
			s.hilfen > 0 ||
			s.entscheidungen > 0 ||
			s.optionen.length > 0 ||
			s.begruendungen.length > 0 ||
			summeEingaben(s) > 0,
	);
}

/** Stationen, die zur Urteilskraft beitragen: Dilemma-Stationen und alle mit Optionen oder Begründungen. */
export function urteilsStationen(a: Auswertung): StationAuswertung[] {
	return a.stationen.filter(
		(s) =>
			a.dilemmaStationen.includes(s.nr) ||
			s.optionen.length > 0 ||
			s.begruendungen.length > 0,
	);
}

export function summeEingaben(s: StationAuswertung): number {
	return (
		s.eingaben.navigation +
		s.eingaben.protokoll +
		s.eingaben.recherche +
		s.eingaben.ohne
	);
}

/** Wie oft die Gruppe ihre Wahl an einer Station geändert hat (aufeinanderfolgende verschiedene Optionen). */
export function wahlGeaendert(s: StationAuswertung): number {
	return s.optionen.filter((o, i) => i > 0 && o !== s.optionen[i - 1]).length;
}

/** Gründe für einen Stufen-Vorschlag, als Schlüssel mit Werten (Texte in texte.ts). */
export type Grund =
	| { art: "abgeschlossen"; anzahl: number; gesamt: number }
	| { art: "abgebrochen"; anzahl: number }
	| { art: "wiederAufgenommen"; anzahl: number }
	| { art: "ohneFehlversuch" }
	| { art: "fehlversuche"; anzahl: number }
	| { art: "wechselJa"; anzahl: number }
	| { art: "wechselNein"; anzahl: number }
	| { art: "hilfen"; anzahl: number }
	| { art: "mehrereWege" }
	| { art: "rollen"; anzahl: number }
	| { art: "ausgewogen" }
	| { art: "entscheidungen"; anzahl: number }
	| { art: "keineEntscheidung" }
	| { art: "positionOffen" }
	| { art: "position" }
	| { art: "positionGeaendert"; anzahl: number }
	| { art: "gemeinsamEntschieden"; anzahl: number }
	| { art: "begruendungen"; anzahl: number }
	| { art: "keineBegruendung" };

export interface Vorschlag {
	/** `null`: Es gibt noch keine Beobachtung für diesen Bereich, also auch keinen Vorschlag. */
	stufe: Stufe | null;
	gruende: Grund[];
}

/** Vorschlag einer Niveaustufe je Indikatorgruppe. Die Lehrkraft kann jeden Vorschlag ändern. */
export function stufenVorschlag(a: Auswertung): Record<Bereich, Vorschlag> {
	return {
		teamleistung: vorschlagTeamleistung(a),
		problemloesung: vorschlagProblemloesung(a),
		beteiligung: vorschlagBeteiligung(a),
		urteilskraft: vorschlagUrteilskraft(a),
	};
}
