/*
 * Beschreibende Sätze aus der Auswertung (F4), Begründungen der Stufen-Vorschläge (F5) und
 * Formulierungsentwürfe (F7). Reine Funktionen, damit die Tests prüfen können, dass keine
 * Noten, Punkte, Prozentwerte oder Rangfolgen entstehen (G3).
 */

import { textIn } from "../content/useText";
import { abstandWort, stufenText } from "../minigames/schaetzfrage/strings";
import {
	BEREICHE,
	beobachteteStationen,
	summeEingaben,
	urteilsStationen,
	wahlGeaendert,
} from "./auswertung";
import { BAUSTEINE, STUFEN_NAME } from "./raster";
import { lk, lkStrings, ohneDoppelteGruppe } from "./strings";

import type { Altersstufe } from "../app/alter";
import type { Rolle } from "../app/ereignisse";
import type { MinigameTyp, Quest, Sprache, Text } from "../content/types";
import type {
	Auswertung,
	Bereich,
	Grund,
	StationAuswertung,
	StationStatus,
	Stufe,
	Vorschlag,
} from "./auswertung";
import type { LkSchluessel } from "./strings";

function gross(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}

function satz(station: string, teile: string[]): string {
	return `${station}: ${teile.map(gross).join(". ")}.`;
}

function dauer(sekunden: number, sprache: Sprache): string {
	const minuten = Math.round(sekunden / 60);
	if (minuten < 1) {
		return lk("dauerKurz", sprache);
	}

	if (minuten === 1) {
		return lk("dauerEine", sprache);
	}

	return lk("dauerMinuten", sprache, { anzahl: minuten });
}

/**
 * Versuche (E3) beschreibend, in den Worten der Aufgabe: Puzzle "geprüft" und "ohne passende Reihenfolge",
 * Schätzfrage "Schätzung abgegeben" und "noch nicht im Zielbereich" (Zielbereich wie bei der Gruppe, siehe
 * zielbereichTexte()). Keine wertenden Wörter (Anlage 2, 1.2).
 */
function versuchText(
	s: StationAuswertung,
	typ: MinigameTyp | undefined,
	sprache: Sprache,
): string {
	const nicht = s.fehlversuche;
	if (typ === "puzzle") {
		const geprueft = lk("puzzleGeprueft", sprache, {
			mal: mal(s.versuche, sprache),
		});
		if (nicht > 0) {
			return `${geprueft}, ${lk("puzzleNichtPassend", sprache, { mal: mal(nicht, sprache) })}`;
		}

		return s.passend > 0
			? `${geprueft}, ${lk("puzzlePassend", sprache)}`
			: geprueft;
	}

	if (typ === "schaetzfrage") {
		const abgegeben =
			s.versuche === 1
				? lk("schaetzungEins", sprache)
				: lk("schaetzungMehr", sprache, { anzahl: s.versuche });
		if (nicht > 0) {
			return `${abgegeben}, ${lk("schaetzungNichtImZiel", sprache, { anzahl: nicht })}`;
		}

		return s.passend > 0
			? `${abgegeben}, ${lk("schaetzungImZiel", sprache)}`
			: abgegeben;
	}

	const versuche =
		s.versuche === 1
			? lk("versucheEins", sprache)
			: lk("versucheMehr", sprache, { anzahl: s.versuche });
	if (nicht > 0) {
		return `${versuche}, ${lk("versucheNichtPassend", sprache, { mal: mal(nicht, sprache) })}`;
	}

	return s.passend > 0
		? `${versuche}, ${lk("versucheAllePassend", sprache)}`
		: versuche;
}

function problemTeile(
	s: StationAuswertung,
	typ: MinigameTyp | undefined,
	sprache: Sprache,
): string[] {
	const teile: string[] = [];
	teile.push(
		s.versuche === 0
			? lk("keineVersuche", sprache)
			: versuchText(s, typ, sprache),
	);
	if (s.hilfen > 0) {
		teile.push(lk("hilfeGenutzt", sprache, { mal: mal(s.hilfen, sprache) }));
	}

	if (s.wechselJa > 0) {
		teile.push(lk("wechselJa", sprache, { mal: mal(s.wechselJa, sprache) }));
	}

	if (s.wechselNein > 0) {
		teile.push(
			lk("wechselNein", sprache, { mal: mal(s.wechselNein, sprache) }),
		);
	}

	if (s.wege.length > 0) {
		// Aufeinanderfolgende gleiche Wege zusammenfassen: Ziehen, Ziehen, Knöpfe -> Ziehen, dann Knöpfe.
		const folge = s.wege
			.filter((w, i) => i === 0 || s.wege[i - 1] !== w)
			.map((w) => wegName(w, sprache));
		teile.push(
			lk("wege", sprache, { wege: folge.join(lk("wegeDann", sprache)) }),
		);
	}

	return teile;
}

function beteiligungTeile(s: StationAuswertung, sprache: Sprache): string[] {
	const teile: string[] = [];
	const rollen = (["navigation", "protokoll", "recherche"] as const).filter(
		(r) => s.eingaben[r] > 0,
	);
	if (rollen.length > 0) {
		teile.push(
			lk("eingabenRollen", sprache, {
				liste: rollen
					.map((r) => `${rolleName(r, sprache)} ${String(s.eingaben[r])}`)
					.join(", "),
			}),
		);
	}

	if (s.eingaben.ohne > 0) {
		teile.push(lk("eingabenOhne", sprache, { anzahl: s.eingaben.ohne }));
	}

	if (s.entscheidungen > 0) {
		teile.push(
			lk("entscheidung", sprache, { mal: mal(s.entscheidungen, sprache) }),
		);
	}

	if (teile.length === 0) {
		teile.push(lk("keineEingaben", sprache));
	}

	return teile;
}

/** Text eines Eintrags aus dem Inhalt der Station (Option oder Begründung), gesucht über die ID. */
function inhaltText({
	quest,
	nr,
	feld,
	id,
	sprache,
}: {
	quest: Quest;
	nr: number;
	feld: "optionen" | "begruendungen";
	id: string;
	sprache: Sprache;
}): string | null {
	const config = quest.stationen.find((s) => s.nr === nr)?.config as
		Record<string, unknown> | undefined;
	const liste = config?.[feld];
	if (!Array.isArray(liste)) {
		return null;
	}

	const eintrag = (liste as { id?: unknown; text?: Text }[]).find(
		(x) => x.id === id || x.id === `begruendung-${id}`,
	);

	return eintrag?.text ? ohnePunkt(textIn(eintrag.text, sprache)) : null;
}

function ohnePunkt(s: string): string {
	return s.replace(/[.!]+$/, "");
}

function urteilTeile(
	quest: Quest,
	s: StationAuswertung,
	sprache: Sprache,
): string[] {
	const teile: string[] = [];
	const letzte = s.optionen.at(-1);
	if (letzte === undefined) {
		teile.push(lk("urteilKeinePosition", sprache));
	} else {
		teile.push(
			lk("urteilPosition", sprache, {
				option:
					inhaltText({
						quest,
						nr: s.nr,
						feld: "optionen",
						id: letzte,
						sprache,
					}) ?? letzte,
			}),
		);
		const geaendert = wahlGeaendert(s);
		if (geaendert > 0) {
			teile.push(
				lk("urteilGeaendert", sprache, { mal: mal(geaendert, sprache) }),
			);
		}
	}

	if (s.gemeinsam.length > 0) {
		const arten = s.gemeinsam.map((a) => {
			const k = `urteilArt_${a}`;

			return k in lkStrings ? lk(k as LkSchluessel, sprache) : a;
		});
		teile.push(
			lk("urteilGemeinsam", sprache, { arten: [...new Set(arten)].join(", ") }),
		);
	} else if (s.abstimmungen > 0) {
		teile.push(lk("urteilHandzeichen", sprache));
	} else if (letzte !== undefined) {
		teile.push(lk("urteilOhneAbstimmung", sprache));
	}

	const begruendungen = [...new Set(s.begruendungen)];
	if (begruendungen.length === 0) {
		teile.push(lk("urteilKeineBegruendung", sprache));
	} else {
		const texte = begruendungen.map((b) =>
			inhaltText({ quest, nr: s.nr, feld: "begruendungen", id: b, sprache }),
		);
		teile.push(
			texte.every((x): x is string => x !== null)
				? lk("urteilBegruendungenListe", sprache, {
						liste: texte.map((x) => `„${x}“`).join(", "),
					})
				: lk("urteilBegruendungen", sprache, { anzahl: begruendungen.length }),
		);
	}

	return teile;
}

/** Wahl der Lehrkraft je Bereich: undefined = Vorschlag übernehmen, 'keine' = bewusst keine Stufe. */
export type Wahl = Partial<Record<Bereich, Stufe | "keine">>;

export function mal(anzahl: number, sprache: Sprache): string {
	if (anzahl === 1) {
		return lk("einmal", sprache);
	}

	if (anzahl === 2) {
		return lk("zweimal", sprache);
	}

	if (anzahl === 3) {
		return lk("dreimal", sprache);
	}

	return lk("nMal", sprache, { anzahl });
}

export function statusText(status: StationStatus, sprache: Sprache): string {
	const k: Record<StationStatus, LkSchluessel> = {
		offen: "statusOffen",
		laeuft: "statusLaeuft",
		abgeschlossen: "statusAbgeschlossen",
		// E2 "abgebrochen" heißt in der Oberfläche neutral "unterbrochen" (Anlage 2, 1.2).
		abgebrochen: "statusUnterbrochen",
	};

	return lk(k[status], sprache);
}

export function stationName(
	quest: Quest,
	nr: number,
	sprache: Sprache,
): string {
	const s = quest.stationen.find((x) => x.nr === nr);

	return s
		? lk("stationName", sprache, { nr, titel: textIn(s.titel, sprache) })
		: lk("stationKurz", sprache, { nr, gesamt: quest.stationen.length });
}

/**
 * Zielbereich jeder Schätzfrage der Quest, in denselben Worten wie die Ergebnis-Karte der Gruppe
 * (gemeinsamer Maßstab, siehe imZielbereich() in src/minigames/schaetzfrage/bewertung.ts):
 * bis einschließlich `stufen.nah_dran` aus den Inhalten.
 */
export function zielbereichTexte(quest: Quest, sprache: Sprache): string[] {
	return quest.stationen.flatMap((s) => {
		if (s.typ !== "schaetzfrage") {
			return [];
		}

		const { stufen, einheit } = s.config;
		const wort = (stufe: "ganz_nah" | "nah_dran", alter: Altersstufe) =>
			stufenText({
				bewertung: { stufe, abstand: stufen[stufe] },
				sprache,
				alter,
			});

		return [
			lk("zielbereich", sprache, {
				station: stationName(quest, s.nr, sprache),
				bis: abstandWort({
					abstand: stufen.nah_dran,
					einheit: einheit?.trim() === "" ? undefined : einheit?.trim(),
					sprache,
				}),
				ganzNah: wort("ganz_nah", "entdecken"),
				nahDran: wort("nah_dran", "entdecken"),
				ganzNahForschen: wort("ganz_nah", "forschen"),
				nahDranForschen: wort("nah_dran", "forschen"),
			}),
		];
	});
}

export function wegName(weg: string, sprache: Sprache): string {
	const k = `weg_${weg}`;
	if (k in lkStrings) {
		return lk(k as LkSchluessel, sprache);
	}

	return weg.charAt(0).toUpperCase() + weg.slice(1);
}

export function rolleName(rolle: Rolle, sprache: Sprache): string {
	return lk(`rolle_${rolle}`, sprache);
}

export function zeitText(iso: string): string {
	const d = new Date(iso);
	const datum = d.toLocaleDateString("de-DE", {
		day: "numeric",
		month: "numeric",
		year: "numeric",
	});
	const uhr = d.toLocaleTimeString("de-DE", {
		hour: "2-digit",
		minute: "2-digit",
	});

	return `${datum}, ${uhr} Uhr`;
}

export function datumText(d: Date): string {
	return d.toLocaleDateString("de-DE", {
		day: "numeric",
		month: "long",
		year: "numeric",
	});
}

export interface Beobachtungen {
	teamleistung: string[];
	problemloesung: string[];
	beteiligung: string[];
	/** Zusätzlich zu F4: Beobachtungen an Dilemma-Stationen, aus denen Urteilskraft abgeleitet wird (LV 2.1). */
	urteilskraft: string[];
	kontext: string[];
}

/** Beschreibende Sätze je Indikatorgruppe (F4). Leer, wenn es keine Beobachtung gibt. */
export function beobachtungen(
	a: Auswertung,
	quest: Quest,
	sprache: Sprache,
): Beobachtungen {
	const stationen = beobachteteStationen(a);
	const leer: Beobachtungen = {
		teamleistung: [],
		problemloesung: [],
		beteiligung: [],
		urteilskraft: [],
		kontext: [],
	};
	if (stationen.length === 0 && a.offlinePhasen === 0) {
		return leer;
	}

	const name = (nr: number) => stationName(quest, nr, sprache);
	const typ = (nr: number) => quest.stationen.find((x) => x.nr === nr)?.typ;

	const teamleistung = a.stationen.map((s) => {
		if (s.status === "abgeschlossen" && s.abbrueche > 0) {
			return s.abbrueche === 1
				? lk("satzWiederEins", sprache, { station: name(s.nr) })
				: lk("satzWiederMehr", sprache, {
						station: name(s.nr),
						anzahl: s.abbrueche,
					});
		}

		return lk("satzStatus", sprache, {
			station: name(s.nr),
			status: statusText(s.status, sprache),
		});
	});
	teamleistung.push(
		lk("satzStationenFertig", sprache, {
			anzahl: a.stationen.filter((s) => s.status === "abgeschlossen").length,
			gesamt: a.stationen.length,
		}),
	);

	const problemloesung = stationen
		.filter((s) => s.versuche > 0 || s.hilfen > 0)
		.map((s) => satz(name(s.nr), problemTeile(s, typ(s.nr), sprache)));
	const beteiligung = stationen
		.filter((s) => summeEingaben(s) > 0 || s.entscheidungen > 0)
		.map((s) => satz(name(s.nr), beteiligungTeile(s, sprache)));
	const urteilskraft = urteilsStationen(a)
		.filter(
			(s) =>
				s.begonnen > 0 || s.optionen.length > 0 || s.begruendungen.length > 0,
		)
		.map((s) => satz(name(s.nr), urteilTeile(quest, s, sprache)));

	const kontext = stationen
		.filter((s) => s.sekunden > 0)
		.map((s) =>
			lk("zeitStation", sprache, {
				station: name(s.nr),
				dauer: dauer(s.sekunden, sprache),
			}),
		);
	if (a.offlinePhasen === 0) {
		kontext.push(lk("offlineKeine", sprache));
	} else if (a.letzteSynchronisation) {
		kontext.push(
			lk("offlinePhasen", sprache, {
				anzahl: a.offlinePhasen,
				zeit: zeitText(a.letzteSynchronisation),
			}),
		);
	} else {
		kontext.push(lk("offlineOhneSync", sprache, { anzahl: a.offlinePhasen }));
	}

	return { teamleistung, problemloesung, beteiligung, urteilskraft, kontext };
}

export function grundText(g: Grund, sprache: Sprache): string {
	const { art, ...werte } = g;

	return lk(`grund_${art}`, sprache, werte);
}

export function gruendeText(v: Vorschlag, sprache: Sprache): string {
	return v.gruende.map((g) => grundText(g, sprache)).join("; ");
}

/** Stufe, die gilt: Wahl der Lehrkraft, sonst der Vorschlag. `null`: keine Stufe. */
export function geltendeStufe(
	bereich: Bereich,
	vorschlag: Record<Bereich, Vorschlag>,
	wahl: Wahl,
): Stufe | null {
	const w = wahl[bereich];
	if (w === "keine") {
		return null;
	}

	return w ?? vorschlag[bereich].stufe;
}

/** Formulierungsentwurf für eine Verbaleinschätzung (F7). */
export function entwurfErzeugen({
	gruppe,
	quest,
	vorschlag,
	wahl,
	sprache,
	datum,
}: {
	gruppe: string;
	quest: Quest;
	vorschlag: Record<Bereich, Vorschlag>;
	wahl: Wahl;
	sprache: Sprache;
	datum: Date;
}): string {
	const saetze = BEREICHE.flatMap((b) => {
		const stufe = geltendeStufe(b, vorschlag, wahl);

		return stufe
			? [
					ohneDoppelteGruppe(
						BAUSTEINE[b][stufe][sprache].replace("{gruppe}", gruppe),
					),
				]
			: [];
	});
	if (saetze.length === 0) {
		return lk("entwurfLeer", sprache, { gruppe });
	}

	const kopf = lk("entwurfKopf", sprache, {
		quest: textIn(quest.ort.name, sprache),
		datum: datumText(datum),
	});

	return `${kopf}\n\n${saetze.join(" ")}`;
}

export function stufeName(stufe: Stufe, sprache: Sprache): string {
	return STUFEN_NAME[stufe][sprache];
}
