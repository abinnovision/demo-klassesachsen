/*
 * Ablauf des Dilemmas ohne Oberfläche: wählen, andere Seite ansehen, Wahl ändern, darüber reden bzw. begründen.
 * Es gibt keine richtige oder falsche Option; der Ablauf kann nicht verloren werden.
 */

import { dt } from "./strings";

import type {
	DilemmaConfig,
	DilemmaOption,
	Sprache,
} from "../../content/types";
import type { EntscheidungsArt } from "../beobachtung";

export interface DilemmaZustand {
	/** ID der gewählten Option, null solange noch nichts gewählt ist. */
	wahl: string | null;
	/** Gegenposition einmal geöffnet; bleibt offen, auch wenn die Wahl geändert wird. */
	andereSeiteOffen: boolean;
	/** ID der gewählten Begründung (Darstellung "forschen"); bleibt bei einer geänderten Wahl stehen und änderbar. */
	begruendung: string | null;
}

export const START: DilemmaZustand = {
	wahl: null,
	andereSeiteOffen: false,
	begruendung: null,
};

export function waehlen(
	zustand: DilemmaZustand,
	config: DilemmaConfig,
	id: string,
): DilemmaZustand {
	if (!config.optionen.some((o) => o.id === id)) {
		return zustand;
	}

	return { ...zustand, wahl: id };
}

export function andereSeiteZeigen(zustand: DilemmaZustand): DilemmaZustand {
	if (zustand.wahl === null) {
		return zustand;
	}

	return { ...zustand, andereSeiteOffen: true };
}

export function gewaehlteOption(
	zustand: DilemmaZustand,
	config: DilemmaConfig,
): DilemmaOption | undefined {
	return config.optionen.find((o) => o.id === zustand.wahl);
}

/** Die Begründung kommt nach der Entscheidung und der Gegenposition. */
export function kannBegruenden(zustand: DilemmaZustand): boolean {
	return zustand.wahl !== null && zustand.andereSeiteOffen;
}

/** Wählt eine der vorgegebenen Begründungen (nur bekannte IDs, erst nach Entscheidung und Gegenposition). */
export function begruenden(
	zustand: DilemmaZustand,
	ids: readonly string[],
	id: string,
): DilemmaZustand {
	if (!kannBegruenden(zustand) || !ids.includes(id)) {
		return zustand;
	}

	return { ...zustand, begruendung: id };
}

/**
 * "Weiter" erst, wenn gewählt und die andere Seite angesehen wurde. Mit `begruendungNoetig`
 * (Darstellung "forschen" mit vorgegebenen Begründungen) zusätzlich erst nach der Begründung.
 */
export function kannWeiter(
	zustand: DilemmaZustand,
	begruendungNoetig = false,
): boolean {
	return (
		kannBegruenden(zustand) &&
		(!begruendungNoetig || zustand.begruendung !== null)
	);
}

/** Text für die aria-live-Ansage nach einer Wahl. */
export function ansageFolge(option: DilemmaOption, sprache: Sprache): string {
	return dt({
		schluessel: "ansageFolge",
		sprache,
		werte: {
			wahl: option.text[sprache],
			folge: option.folge[sprache],
		},
	});
}

export function ansageAndereSeite(
	config: DilemmaConfig,
	sprache: Sprache,
): string {
	return dt({
		schluessel: "ansageAndereSeite",
		sprache,
		werte: {
			text: config.gegenposition[sprache],
		},
	});
}

// ---------- Abstimmung im Team (freiwillig, nur Anzahlen, keine Namen) ----------

/** Handzeichen je Option-ID. */
export type Stimmen = Readonly<Record<string, number>>;

/** Höchstzahl je Option, damit die Anzeige übersichtlich bleibt (größer als jede Klasse). */
export const STIMMEN_HOECHSTENS = 99;

export function anzahl(stimmen: Stimmen, id: string): number {
	return stimmen[id] ?? 0;
}

/** Eine Stimme mehr (+1) oder weniger (-1), zwischen 0 und STIMMEN_HOECHSTENS. Unbekannte Optionen ändern nichts. */
export function stimmeAendern({
	stimmen,
	config,
	id,
	delta,
}: {
	stimmen: Stimmen;
	config: DilemmaConfig;
	id: string;
	delta: 1 | -1;
}): Stimmen {
	if (!config.optionen.some((o) => o.id === id)) {
		return stimmen;
	}

	const neu = Math.max(
		0,
		Math.min(STIMMEN_HOECHSTENS, anzahl(stimmen, id) + delta),
	);
	if (neu === anzahl(stimmen, id)) {
		return stimmen;
	}

	return { ...stimmen, [id]: neu };
}

export type AbstimmungsStand =
	| { art: "leer" }
	| { art: "gleichstand"; je: number }
	| { art: "mehrheit"; fuer: DilemmaOption; mehr: number; weniger: number };

export function abstimmungsStand(
	stimmen: Stimmen,
	config: DilemmaConfig,
): AbstimmungsStand {
	const [a, b] = config.optionen;
	const na = anzahl(stimmen, a.id);
	const nb = anzahl(stimmen, b.id);
	if (na + nb === 0) {
		return { art: "leer" };
	}

	if (na === nb) {
		return { art: "gleichstand", je: na };
	}

	return na > nb
		? { art: "mehrheit", fuer: a, mehr: na, weniger: nb }
		: { art: "mehrheit", fuer: b, mehr: nb, weniger: na };
}

/** Wie die Entscheidung zur Abstimmung steht (für E8). Ohne Handzeichen: null. */
export function entscheidungNachAbstimmung(
	wahl: string,
	stimmen: Stimmen,
	config: DilemmaConfig,
): EntscheidungsArt | null {
	const stand = abstimmungsStand(stimmen, config);
	if (stand.art === "leer") {
		return null;
	}

	if (stand.art === "gleichstand") {
		return "entscheidung-gleichstand";
	}

	return stand.fuer.id === wahl
		? "entscheidung-mehrheit"
		: "entscheidung-gegen-mehrheit";
}

/** Satz zum Stand der Abstimmung, z. B. "3 zu 2 für ...". Leer ohne Handzeichen. */
export function standText(stand: AbstimmungsStand, sprache: Sprache): string {
	if (stand.art === "leer") {
		return "";
	}

	if (stand.art === "gleichstand") {
		return dt({ schluessel: "standGleich", sprache, werte: { je: stand.je } });
	}

	return dt({
		schluessel: "standMehrheit",
		sprache,
		werte: {
			mehr: stand.mehr,
			weniger: stand.weniger,
			option: ohnePunkt(stand.fuer.text[sprache]),
		},
	});
}

/** Optionstext ohne Satzzeichen am Ende, damit er in Anführungszeichen und Ansagen passt. */
export function ohnePunkt(text: string): string {
	return text.trim().replace(/[.!?]+$/, "");
}
