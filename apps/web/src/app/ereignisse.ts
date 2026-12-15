/*
 * Mitschnitt der Beobachtungsdaten für die Lehrkräfte-Ansicht (Vergabeunterlagen Anlage 2, Abschnitt 4.2).
 *
 * Grundsätze (Anlage 2, Abschnitt 3), hier technisch umgesetzt:
 * - G1 nur Gruppenebene: Kein Ereignis trägt eine Person. Rollen sind Positionen (Navigation, Protokoll,
 *   Recherche), keine Personen.
 * - Erfasst wird abschließend E1 bis E10, nichts sonst: keine Standorte, keine Freitexte, keine Gerätekennung.
 * - Aufbewahrung: Ereignisse älter als 12 Wochen werden beim Lesen verworfen (Anlage 2, 4.4 Abs. 1).
 * - Speicher nur auf dem Gerät (localStorage mit dem Präfix des Demonstrators, sonst Arbeitsspeicher).
 *   "Daten löschen" entfernt alles.
 *
 * Verwendung:
 *   stationBeginnen(nr) / stationBeenden('abgeschlossen')   Station-Seite (E1, E2, E9)
 *   setzeRolle('navigation')                                 Station-Seite, wenn das Team die Rolle wechselt
 *   protokolliere({ typ: 'versuch', richtig: false })       Minigames (E3 bis E8)
 *   bildbeitragMerken(...) / freigabeSetzen(...)             Collage und Lehrkräfte-Ansicht
 *   useEreignisse() / useBildbeitraege()                     Lehrkräfte-Ansicht (live)
 */

import { useSyncExternalStore } from "react";

import { SCHLUESSEL_PRAEFIX } from "../storage";

// Suffix 2: Ereignisse unter dem alten Schlüssel stammen aus der alten Stationsreihenfolge und werden verworfen.
const EREIGNISSE_SCHLUESSEL = `${SCHLUESSEL_PRAEFIX}:ereignisse-2`;

const BEITRAEGE_SCHLUESSEL = `${SCHLUESSEL_PRAEFIX}:bildbeitraege`;

const ERFASSUNG_SCHLUESSEL = `${SCHLUESSEL_PRAEFIX}:erfassung`;

const AUFBEWAHRUNG_MS = 12 * 7 * 24 * 60 * 60 * 1000;

const HOECHSTZAHL = 3000;

const NUMMER: Record<Meldung["typ"], Ereignis["nr"]> = {
	versuch: "E3",
	loesungsweg: "E4",
	hilfe: "E5",
	"vorgehen-gewechselt": "E6",
	eingabe: "E7",
	gruppenentscheidung: "E8",
};

// ---------- Ablage (localStorage, sonst Arbeitsspeicher) ----------

const ersatz = new Map<string, string>();

function ablage(): Pick<Storage, "getItem" | "setItem" | "removeItem"> | null {
	try {
		const s = (globalThis as { localStorage?: Storage }).localStorage;

		return s ?? null;
	} catch {
		return null;
	}
}

try {
	ablage()?.removeItem(`${SCHLUESSEL_PRAEFIX}:ereignisse`);
} catch {
	// nichts zu tun
}

function lies<T>(schluessel: string): T[] {
	let text: string | null;
	try {
		text = ablage()?.getItem(schluessel) ?? ersatz.get(schluessel) ?? null;
	} catch {
		text = ersatz.get(schluessel) ?? null;
	}

	if (!text) {
		return [];
	}

	try {
		const wert: unknown = JSON.parse(text);

		return Array.isArray(wert) ? (wert as T[]) : [];
	} catch {
		return [];
	}
}

function schreib(schluessel: string, liste: unknown[]): void {
	const text = JSON.stringify(liste);
	try {
		const s = ablage();
		if (s) {
			s.setItem(schluessel, text);
			ersatz.delete(schluessel);
		} else {
			ersatz.set(schluessel, text);
		}
	} catch {
		ersatz.set(schluessel, text);
	}
}

// ---------- Beobachter (für useSyncExternalStore) ----------

const beobachter = new Set<() => void>();

let version = 0;

let cacheVersion = -1;

let cacheEreignisse: Ereignis[] = [];

let cacheBeitraege: Bildbeitrag[] = [];

function geaendert(): void {
	version++;
	for (const b of beobachter) {
		b();
	}
}

function abonnieren(b: () => void): () => void {
	beobachter.add(b);

	return () => beobachter.delete(b);
}

function aktualisiereCache(): void {
	if (cacheVersion === version) {
		return;
	}

	const grenze = Date.now() - AUFBEWAHRUNG_MS;
	cacheEreignisse = lies<Ereignis>(EREIGNISSE_SCHLUESSEL).filter(
		(e) => Date.parse(e.zeit) >= grenze,
	);
	cacheBeitraege = lies<Bildbeitrag>(BEITRAEGE_SCHLUESSEL).filter(
		(b) => Date.parse(b.erstellt) >= grenze,
	);
	cacheVersion = version;
}

// ---------- Zustand der laufenden Station ----------

let aktuelleStation: number | null = null;

let rolle: Rolle | null = null;

let aktivSeit: number | null = null;

let aktivMs = 0;

function jetzt(): string {
	return new Date().toISOString();
}

function anhaengen(e: Ereignis): void {
	if (!erfassungLesen().aktiv) {
		return;
	}

	const liste = lies<Ereignis>(EREIGNISSE_SCHLUESSEL);
	liste.push(e);
	schreib(EREIGNISSE_SCHLUESSEL, liste.slice(-HOECHSTZAHL));
	geaendert();
}

function sichtbar(): boolean {
	return (
		typeof document === "undefined" || document.visibilityState !== "hidden"
	);
}

function zeitAnhalten(): void {
	if (aktivSeit !== null) {
		aktivMs += Date.now() - aktivSeit;
	}

	aktivSeit = null;
}

function zeitFortsetzen(): void {
	if (aktuelleStation !== null && aktivSeit === null && sichtbar()) {
		aktivSeit = Date.now();
	}
}

export const ROLLEN = ["navigation", "protokoll", "recherche"] as const;

export type Rolle = (typeof ROLLEN)[number];

/** Ereignisse nach Anlage 2, 4.2. `zeit` als ISO-Zeit, `station` ist die Stationsnummer. */
export type Ereignis =
	| { nr: "E1"; typ: "station-beginn"; station: number; zeit: string }
	| {
			nr: "E2";
			typ: "station-ende";
			station: number;
			zeit: string;
			status: "abgeschlossen" | "abgebrochen";
	  }
	| {
			nr: "E3";
			typ: "versuch";
			station: number;
			zeit: string;
			richtig?: boolean;
	  }
	| { nr: "E4"; typ: "loesungsweg"; station: number; zeit: string; weg: string }
	| { nr: "E5"; typ: "hilfe"; station: number; zeit: string; art: string }
	| {
			nr: "E6";
			typ: "vorgehen-gewechselt";
			station: number;
			zeit: string;
			gewechselt: boolean;
	  }
	| {
			nr: "E7";
			typ: "eingabe";
			station: number;
			zeit: string;
			rolle: Rolle | "ohne";
	  }
	| {
			nr: "E8";
			typ: "gruppenentscheidung";
			station: number;
			zeit: string;
			art: string;
	  }
	| {
			nr: "E9";
			typ: "aktive-zeit";
			station: number;
			zeit: string;
			sekunden: number;
	  }
	| { nr: "E10"; typ: "verbindung"; zeit: string; online: boolean };

/** Was Minigames und Seiten melden; Nummer, Zeit, Station und Rolle ergänzt das Modul. */
export type Meldung =
	| { typ: "versuch"; richtig?: boolean }
	| { typ: "loesungsweg"; weg: string }
	| { typ: "hilfe"; art: string }
	| { typ: "vorgehen-gewechselt"; gewechselt: boolean }
	| { typ: "eingabe" }
	| { typ: "gruppenentscheidung"; art: string };

export type Freigabe = "offen" | "freigegeben" | "abgelehnt";

/** Ein erstellter Bildbeitrag. Keine Namen, keine Gruppenbezeichnung (LV 4.4). */
export interface Bildbeitrag {
	kennung: string;
	erstellt: string;
	/** Kleine Vorschau als data:-URL (z. B. 256 x 256 WebP oder PNG), nur zur Anzeige für die Lehrkraft. */
	vorschau: string;
	items: string[];
	freigabe: Freigabe;
}

// ---------- Erfassung nur für die Kernzielgruppe (Anlage 2, Abschnitt 2) ----------

/** Lerngruppenzuordnung dieses Geräts, gewählt von der Lehrkraft. '' = nicht gewählt (Demonstrator: erfassen). */
export interface Erfassung {
	lerngruppe: string;
	aktiv: boolean;
}

export function erfassungLesen(): Erfassung {
	const gespeichert = lies<Erfassung>(ERFASSUNG_SCHLUESSEL)[0];

	return gespeichert &&
		typeof gespeichert.aktiv === "boolean" &&
		typeof gespeichert.lerngruppe === "string"
		? gespeichert
		: { lerngruppe: "", aktiv: true };
}

/**
 * Außerhalb der Kernzielgruppe entstehen keine Datensätze (Anlage 2, 2 Abs. 2): Mit `aktiv: false`
 * werden alle weiteren Ereignisse verworfen, nicht nur ausgeblendet.
 */
export function erfassungSetzen(erfassung: Erfassung): void {
	schreib(ERFASSUNG_SCHLUESSEL, [erfassung]);
	geaendert();
}

/** E1: Station beginnt. Startet die Messung der aktiven Zeit (E9, nur solange die Seite sichtbar ist). */
export function stationBeginnen(station: number): void {
	if (aktuelleStation !== null) {
		stationBeenden("abgebrochen");
	}

	aktuelleStation = station;
	aktivMs = 0;
	aktivSeit = null;
	zeitFortsetzen();
	anhaengen({ nr: "E1", typ: "station-beginn", station, zeit: jetzt() });
}

/** E1/E2 und E9: Station endet. Ohne laufende Station passiert nichts (mehrfacher Aufruf ist harmlos). */
export function stationBeenden(status: "abgeschlossen" | "abgebrochen"): void {
	const station = aktuelleStation;
	if (station === null) {
		return;
	}

	zeitAnhalten();
	const zeit = jetzt();
	anhaengen({ nr: "E2", typ: "station-ende", station, zeit, status });
	anhaengen({
		nr: "E9",
		typ: "aktive-zeit",
		station,
		zeit,
		sekunden: Math.round(aktivMs / 1000),
	});
	aktuelleStation = null;
	aktivMs = 0;
}

/** Aktuelle Rollenposition des Teams (für E7). `null`: ohne Rollen. */
export function setzeRolle(neu: Rolle | null): void {
	rolle = neu;
}

export function aktuelleRolle(): Rolle | null {
	return rolle;
}

/** E3 bis E8 aus Minigames und Seiten. Außerhalb einer Station wird nichts erfasst. */
export function protokolliere(meldung: Meldung): void {
	const station = aktuelleStation;
	if (station === null) {
		return;
	}

	const basis = { nr: NUMMER[meldung.typ], station, zeit: jetzt() };
	const e =
		meldung.typ === "eingabe"
			? { ...basis, typ: "eingabe" as const, rolle: rolle ?? "ohne" }
			: { ...basis, ...meldung };
	anhaengen(e as Ereignis);
}

/** E10: Wechsel zwischen offline und online. Einmal beim Start der App aufrufen. */
export function starteVerbindungsMitschnitt(): () => void {
	if (typeof window === "undefined") {
		return () => undefined;
	}

	const melden = () => {
		anhaengen({
			nr: "E10",
			typ: "verbindung",
			zeit: jetzt(),
			online: navigator.onLine,
		});
	};

	const sichtbarkeit = () => {
		if (sichtbar()) {
			zeitFortsetzen();
		} else {
			zeitAnhalten();
		}
	};

	// Änderungen aus einem anderen Tab (z. B. Team spielt, Lehrkraft-Ansicht offen) sofort übernehmen.
	const anderesFenster = (e: StorageEvent) => {
		if (e.key === null || e.key.startsWith(SCHLUESSEL_PRAEFIX)) {
			geaendert();
		}
	};

	window.addEventListener("storage", anderesFenster);
	window.addEventListener("online", melden);
	window.addEventListener("offline", melden);
	document.addEventListener("visibilitychange", sichtbarkeit);

	return () => {
		window.removeEventListener("storage", anderesFenster);
		window.removeEventListener("online", melden);
		window.removeEventListener("offline", melden);
		document.removeEventListener("visibilitychange", sichtbarkeit);
	};
}

// ---------- Bildbeiträge und Freigabe ----------

export function bildbeitragMerken(b: Omit<Bildbeitrag, "freigabe">): void {
	const liste = lies<Bildbeitrag>(BEITRAEGE_SCHLUESSEL).filter(
		(x) => x.kennung !== b.kennung,
	);
	liste.push({ ...b, freigabe: "offen" });
	schreib(BEITRAEGE_SCHLUESSEL, liste.slice(-20));
	geaendert();
}

export function freigabeSetzen(kennung: string, freigabe: Freigabe): void {
	const liste = lies<Bildbeitrag>(BEITRAEGE_SCHLUESSEL).map((b) =>
		b.kennung === kennung ? { ...b, freigabe } : b,
	);
	schreib(BEITRAEGE_SCHLUESSEL, liste);
	geaendert();
}

// ---------- Lesen und Löschen ----------

export function ereignisseLesen(): Ereignis[] {
	aktualisiereCache();

	return cacheEreignisse;
}

export function bildbeitraegeLesen(): Bildbeitrag[] {
	aktualisiereCache();

	return cacheBeitraege;
}

/** F8 und "Daten löschen": entfernt alle Ereignisse und Bildbeiträge auf dem Gerät. */
export function ereignisseLoeschen(): void {
	for (const s of [EREIGNISSE_SCHLUESSEL, BEITRAEGE_SCHLUESSEL]) {
		try {
			ablage()?.removeItem(s);
		} catch {
			// nichts zu tun
		}

		ersatz.delete(s);
	}

	aktuelleStation = null;
	aktivMs = 0;
	aktivSeit = null;
	geaendert();
}

export function useEreignisse(): Ereignis[] {
	return useSyncExternalStore(abonnieren, ereignisseLesen, ereignisseLesen);
}

export function useBildbeitraege(): Bildbeitrag[] {
	return useSyncExternalStore(
		abonnieren,
		bildbeitraegeLesen,
		bildbeitraegeLesen,
	);
}
