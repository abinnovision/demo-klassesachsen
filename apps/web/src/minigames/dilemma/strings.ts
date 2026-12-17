/*
 * Bedienbeschriftungen des Dilemmas, die in src/app/strings.ts fehlen. Format wie dort: { standard, einfach }.
 * Die Inhalte (Lage, Optionen, Folgen, Gegenposition, Nachdenkfrage) kommen aus content/quests/*.json.
 */

import { fuerAlter } from "../../app/alter";
import { ersetze } from "../../app/strings";

import type { Altersstufe } from "../../app/alter";
import type { Werte } from "../../app/strings";
import type { Sprache, Text } from "../../content/types";

export const dilemmaStrings = {
	lageTitel: { standard: "Die Lage", einfach: "Die Geschichte" },
	entscheidungTitel: {
		standard: "Wie entscheidet ihr euch?",
		einfach: "Was macht ihr?",
	},
	// Einziger Satz zu "kein Richtig oder Falsch", direkt bei der Entscheidung.
	keinRichtigFalsch: {
		standard: "Hier gibt es kein Richtig oder Falsch.",
		einfach: "Hier gibt es kein Richtig und kein Falsch.",
	},
	gewaehlt: { standard: "Eure Wahl", einfach: "Eure Wahl" },
	wahlKurz: { standard: "Eure Wahl:", einfach: "Eure Wahl:" },
	grundKurz: { standard: "Euer Grund:", einfach: "Euer Grund:" },
	folgeTitel: { standard: "Das passiert", einfach: "Das passiert dann" },
	andereSeiteTitel: {
		standard: "Die andere Seite",
		einfach: "Die andere Seite",
	},
	nachdenkenTitel: { standard: "Zum Nachdenken", einfach: "Denkt nach" },
	// Schlusskarte in "entdecken": Doro stellt die Frage zum Nachdenken aus den Inhalten noch einmal.
	nachdenkenDoro: {
		standard:
			"Da grübelt sogar eine Dohle: {frage} Redet ruhig weiter darüber.",
		einfach: "Ich denke noch nach: {frage} Redet weiter darüber.",
	},
	// Hilfe (immer sichtbar, eingeklappt): Tipp und Ablauf
	tipp: {
		standard: "Hört allen im Team zu, bevor ihr entscheidet.",
		einfach: "Hört allen im Team zu.",
	},
	soGehts: {
		standard:
			"Wählt eine Karte. Dann seht ihr, was passiert und was die andere Seite sagt. Redet danach über die Frage. Bis dahin könnt ihr eure Wahl ändern.",
		einfach:
			"Wählt eine Karte. Dann seht ihr, was passiert. Danach hört ihr die andere Seite und redet darüber.",
	},
	ansageFolge: {
		standard: "Eure Wahl: {wahl} Das passiert: {folge}",
		einfach: "Eure Wahl: {wahl} Das passiert dann: {folge}",
	},
	ansageAndereSeite: {
		standard: "Die andere Seite: {text}",
		einfach: "Die andere Seite: {text}",
	},
	ansageAendern: {
		standard: "Wählt noch einmal. Eure bisherige Wahl ist markiert.",
		einfach: "Wählt noch einmal. Eure Wahl ist markiert.",
	},

	// Abstimmung im Team: freiwillig, nur Anzahlen, keine Namen
	abstimmenKnopf: {
		standard: "Im Team abstimmen",
		einfach: "Im Team abstimmen",
	},
	abstimmenText: {
		standard:
			'Wer mag, zählt vor der Entscheidung die Handzeichen: Hebt die Hand und zählt unter den Karten mit "+" und "−". Es zählt nur die Anzahl, keine Namen.',
		einfach:
			'Ihr könnt vorher Hände zählen. Hebt die Hand. Zählt unter den Karten mit "+" und "−". Nur zählen, keine Namen.',
	},
	handzeichenGruppe: {
		standard: "Handzeichen für: {option}",
		einfach: "Hände für: {option}",
	},
	handzeichen: {
		standard: "{anzahl} Handzeichen",
		einfach: "{anzahl} Handzeichen",
	},
	stimmeMehr: {
		standard: "Ein Handzeichen mehr für: {option}",
		einfach: "Eine Hand mehr für: {option}",
	},
	stimmeWeniger: {
		standard: "Ein Handzeichen weniger für: {option}",
		einfach: "Eine Hand weniger für: {option}",
	},
	ansageHandzeichen: {
		standard: "{option}: {anzahl} Handzeichen. {stand}",
		einfach: "{option}: {anzahl} Handzeichen. {stand}",
	},
	standMehrheit: {
		standard: 'Stand: {mehr} zu {weniger} für "{option}".',
		einfach: '{mehr} zu {weniger} für "{option}".',
	},
	standGleich: {
		standard: "Stand: Gleichstand, je {je}. Sprecht noch einmal darüber.",
		einfach: "Gleich viele, je {je}. Redet noch einmal.",
	},
	nachAbstimmungMehrheit: {
		standard: "Ihr habt so entschieden, wie die meisten abgestimmt haben.",
		einfach: "Ihr habt gemacht, was die meisten wollten.",
	},
	nachAbstimmungGegen: {
		standard:
			"Ihr habt anders entschieden als die meisten Handzeichen. Auch dafür kann es gute Gründe geben.",
		einfach:
			"Ihr habt anders entschieden als die meisten. Das ist auch in Ordnung.",
	},
	nachAbstimmungGleich: {
		standard: "Es stand unentschieden, und ihr habt euch gemeinsam geeinigt.",
		einfach: "Es war gleich. Ihr habt euch zusammen geeinigt.",
	},

	// Letzte Stufe in "entdecken" (und in "forschen", falls es keine vorgegebenen Gründe gibt): erst reden, dann der Fund.
	geredet: {
		standard: "Wir haben darüber geredet",
		einfach: "Wir haben darüber geredet",
	},

	// Begründung (nur Darstellung "forschen"): Taxonomie-Stufe "Beurteilen/Sich positionieren".
	begruendungFrage: {
		standard: "Welcher Grund passt am besten zu eurer Entscheidung?",
		einfach: "Welcher Grund passt am besten zu eurer Wahl?",
	},
	begruendungHilfe: {
		standard:
			"Die Gründe sind Meinungen, keine Fakten. Einigt euch auf den wichtigsten.",
		einfach: "Das sind Meinungen. Sucht im Team den wichtigsten Grund aus.",
	},
	ansageBegruendung: {
		standard: "Eure Begründung: {grund} Gebt sie ab, wenn ihr euch einig seid.",
		einfach: "Euer Grund: {grund} Gebt ihn ab, wenn ihr euch einig seid.",
	},
	begruendungAbgeben: {
		standard: "Begründung abgeben",
		einfach: "Grund abgeben",
	},
	// Ersetzt nach dem Abgeben die Ansage "Gebt sie ab, wenn ihr euch einig seid." in der Live-Region.
	ansageBegruendungAbgegeben: {
		standard: "Begründung abgegeben.",
		einfach: "Grund abgegeben.",
	},

	// Darstellung "forschen" (Klasse 6 bis 8): sachlich, ohne Doro.
	lageTitelForschen: { standard: "Ausgangslage", einfach: "Die Lage" },
	folgeTitelForschen: {
		standard: "Folgen eurer Entscheidung",
		einfach: "Das passiert dann",
	},
	andereSeiteTitelForschen: {
		standard: "Die Gegenposition",
		einfach: "Die andere Seite",
	},
	nachdenkenTitelForschen: {
		standard: "Zur Diskussion",
		einfach: "Redet darüber",
	},
	keinRichtigFalschForschen: {
		standard:
			"Eine richtige Lösung gibt es nicht, nur besser und schlechter begründete Positionen.",
		einfach:
			"Hier gibt es kein Richtig und kein Falsch. Aber gute Gründe sind wichtig.",
	},
	tippForschen: {
		standard: "Sammelt erst Argumente für beide Seiten, dann entscheidet.",
		einfach: "Sammelt erst Gründe für beide Seiten.",
	},
	soGehtsForschen: {
		standard:
			"Wählt eine Möglichkeit und seht euch Folgen und Gegenposition an. Dann wählt ihr den Grund, der eure Entscheidung am besten trägt. Bis zum Abgeben könnt ihr alles ändern.",
		einfach:
			"Wählt eine Karte. Dann seht ihr, was passiert. Dann wählt ihr euren wichtigsten Grund. Bis zum Abgeben könnt ihr alles ändern.",
	},
} satisfies Record<string, Text>;

export type DilemmaSchluessel = keyof typeof dilemmaStrings;

/** Text in der Sprachfassung; in der Darstellung "forschen" die Fassung `<schluessel>Forschen`, wenn es sie gibt. */
export function dt({
	schluessel,
	sprache,
	werte,
	alter = "entdecken",
}: {
	schluessel: DilemmaSchluessel;
	sprache: Sprache;
	werte?: Werte | undefined;
	alter?: Altersstufe;
}): string {
	return ersetze(
		dilemmaStrings[fuerAlter(dilemmaStrings, schluessel, alter)][sprache],
		werte,
	);
}
