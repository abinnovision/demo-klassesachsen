/*
 * Beobachtungsdaten der Minigames für die Lehrkräfte-Ansicht (E3 bis E8, siehe src/app/ereignisse.ts).
 * Erfasst wird nur innerhalb einer laufenden Station; die Station-Seite startet und beendet sie.
 * Nur Gruppenebene: keine Namen, keine Freitexte, nur feste Kennwörter und Anzahlen.
 *
 * Was die Minigames melden:
 *   E3 versuch               Puzzle: jedes "Prüfen" (richtig = gelöst).
 *                            Schätzfrage: "Abgeben" (richtig = im Zielbereich, also Stufe "ganz nah" oder
 *                            "nah dran"; gemeinsamer Maßstab mit der Ergebnis-Karte, siehe imZielbereich()).
 *   E4 loesungsweg           Bedienart je Eingabe: Puzzle 'ziehen' | 'knoepfe' | 'pfeiltasten',
 *                            Schätzfrage 'regler' | 'zahlenfeld', Dilemma die ID der gewählten Option.
 *   E5 hilfe                 'hilfe-text' (Hilfe aufgeklappt), 'loesungshilfe' (Puzzle legt eine Karte richtig).
 *   E6 vorgehen-gewechselt   Puzzle, nach einem Fehlversuch, gemeldet beim nächsten "Prüfen" (Regel unten).
 *   E7 eingabe               jede bedeutsame Eingabe: Karte verschoben, Wert geändert (entprellt),
 *                            Option gewählt, Handzeichen gezählt.
 *   E8 gruppenentscheidung   Dilemma: 'abstimmung' beim ersten gezählten Handzeichen einer Abstimmungsrunde,
 *                            'entscheidung-mehrheit' | 'entscheidung-gegen-mehrheit' | 'entscheidung-gleichstand'
 *                            bei der Entscheidung nach einer Abstimmung,
 *                            'begruendung' für die gewählte Begründung (Darstellung "forschen", siehe unten).
 *   Dilemma, Begründung      Beim "Begründung abgeben" einmal die endgültig gewählte Begründung: E8 'begruendung' und
 *                            E4 'begruendung-<id>'. Erst beim Abgeben, damit das Durchgehen der Auswahl mit
 *                            Pfeiltasten nicht als viele Entscheidungen zählt.
 */

import { protokolliere } from "../app/ereignisse";

export type PuzzleWeg = "ziehen" | "knoepfe" | "pfeiltasten";
export type SchaetzWeg = "regler" | "zahlenfeld";
export type HilfeArt = "hilfe-text" | "loesungshilfe";

/** Ein Schritt des Teams: wie (Bedienart) und was (Karte) bewegt wurde. */
export interface Schritt {
	weg: string;
	ziel: string;
}

/**
 * Regel für E6 "Vorgehen gewechselt": Verglichen werden die Schritte vor einem Fehlversuch mit den Schritten
 * danach bis zum nächsten Prüfen. Gewechselt hat das Team, wenn es danach mindestens einmal eine Bedienart
 * nutzt oder eine Karte bewegt, die es vorher nicht genutzt bzw. bewegt hat. Ohne Schritte danach: nicht gewechselt.
 */
export function vorgehenGewechselt(
	vorher: readonly Schritt[],
	nachher: readonly Schritt[],
): boolean {
	if (nachher.length === 0) {
		return false;
	}

	const wege = new Set(vorher.map((s) => s.weg));
	const ziele = new Set(vorher.map((s) => s.ziel));

	return nachher.some((s) => !wege.has(s.weg) || !ziele.has(s.ziel));
}

/** Merkt sich die Schritte zwischen zwei Versuchen und liefert beim Prüfen das Ergebnis für E6. */
export class VorgehenMerker {
	/** Schritte vor dem letzten Fehlversuch; null, solange kein Fehlversuch offen ist. */
	private vorher: Schritt[] | null = null;
	private aktuell: Schritt[] = [];

	public schritt(s: Schritt): void {
		this.aktuell.push(s);
	}

	/**
	 * Ein Versuch (Prüfen). Liefert true/false für E6, wenn der vorige Versuch ein Fehlversuch war, sonst null.
	 * Hat das Team zwischen zwei Fehlversuchen nichts bewegt, bleibt der ältere Vergleich stehen.
	 */
	public versuch(richtig: boolean): boolean | null {
		const ergebnis = this.vorher
			? vorgehenGewechselt(this.vorher, this.aktuell)
			: null;
		if (richtig) {
			this.vorher = null;
		} else if (this.aktuell.length > 0 || this.vorher === null) {
			this.vorher = this.aktuell;
		}

		this.aktuell = [];

		return ergebnis;
	}
}

// ---------- Puzzle ----------

export function puzzleBeobachter() {
	const merker = new VorgehenMerker();

	return {
		/** Eine Karte wurde vom Team verschoben (bei Ziehen einmal beim Loslassen). */
		verschoben(weg: PuzzleWeg, karte: string): void {
			protokolliere({ typ: "eingabe" });
			protokolliere({ typ: "loesungsweg", weg });
			merker.schritt({ weg, ziel: karte });
		},
		geprueft(richtig: boolean): void {
			const gewechselt = merker.versuch(richtig);
			if (gewechselt !== null) {
				protokolliere({ typ: "vorgehen-gewechselt", gewechselt });
			}

			protokolliere({ typ: "versuch", richtig });
		},
		/** Die endgültig gewählte Begründung (beim Abgeben, einmal). */
		begruendet(begruendungId: string): void {
			protokolliere({ typ: "gruppenentscheidung", art: "begruendung" });
			protokolliere({
				typ: "loesungsweg",
				weg: `begruendung-${begruendungId}`,
			});
		},
		hilfe(art: HilfeArt): void {
			protokolliere({ typ: "hilfe", art });
		},
	};
}

// ---------- Schätzfrage ----------

/** Wartezeit, bis eine Wertänderung als eine Eingabe zählt (Pfeiltasten und Ziehen am Regler erzeugen viele). */
export const EINGABE_ENTPRELLEN_MS = 700;

export function schaetzfrageBeobachter(wartezeitMs = EINGABE_ENTPRELLEN_MS) {
	let offen: SchaetzWeg | null = null;
	let zeitgeber: ReturnType<typeof setTimeout> | undefined;

	const melden = () => {
		clearTimeout(zeitgeber);
		if (offen === null) {
			return;
		}

		const weg = offen;
		offen = null;
		protokolliere({ typ: "eingabe" });
		protokolliere({ typ: "loesungsweg", weg });
	};

	return {
		/** Der Wert wurde geändert. Wechselt die Bedienart, zählt die bisherige Änderung sofort. */
		geaendert(weg: SchaetzWeg): void {
			if (offen !== null && offen !== weg) {
				melden();
			}

			offen = weg;
			clearTimeout(zeitgeber);
			zeitgeber = setTimeout(melden, wartezeitMs);
		},
		abgegeben(richtig: boolean): void {
			melden();
			protokolliere({ typ: "versuch", richtig });
		},
		hilfe(art: HilfeArt): void {
			protokolliere({ typ: "hilfe", art });
		},
		/** Beim Verlassen: noch offene Änderung melden. */
		beenden(): void {
			melden();
		},
	};
}

// ---------- Dilemma ----------

export type EntscheidungsArt =
	| "entscheidung-mehrheit"
	| "entscheidung-gegen-mehrheit"
	| "entscheidung-gleichstand";

export function dilemmaBeobachter() {
	let abstimmungGemeldet = false;

	return {
		/** Ein Handzeichen mehr oder weniger. Das erste einer Abstimmungsrunde meldet zusätzlich E8 'abstimmung'. */
		handzeichen(): void {
			protokolliere({ typ: "eingabe" });
			if (!abstimmungGemeldet) {
				protokolliere({ typ: "gruppenentscheidung", art: "abstimmung" });
			}

			abstimmungGemeldet = true;
		},
		/** Option gewählt; `nachAbstimmung` gesetzt, wenn vorher Handzeichen gezählt wurden. Danach beginnt eine neue Runde. */
		gewaehlt(optionId: string, nachAbstimmung: EntscheidungsArt | null): void {
			protokolliere({ typ: "eingabe" });
			protokolliere({ typ: "loesungsweg", weg: optionId });
			if (nachAbstimmung) {
				protokolliere({ typ: "gruppenentscheidung", art: nachAbstimmung });
			}

			abstimmungGemeldet = false;
		},
		/** Die endgültig gewählte Begründung (beim Abgeben, einmal). */
		begruendet(begruendungId: string): void {
			protokolliere({ typ: "gruppenentscheidung", art: "begruendung" });
			protokolliere({
				typ: "loesungsweg",
				weg: `begruendung-${begruendungId}`,
			});
		},
		hilfe(art: HilfeArt): void {
			protokolliere({ typ: "hilfe", art });
		},
	};
}
