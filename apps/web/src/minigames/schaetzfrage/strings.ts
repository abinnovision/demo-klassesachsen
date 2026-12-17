// Bedienbeschriftungen der Schätzfrage, die in src/app/strings.ts fehlen. Format wie dort: { standard, einfach }.
import { fuerAlter } from "../../app/alter";
import { ersetze, uebersetze } from "../../app/strings";
import { zahlText } from "./bewertung";

import type { Altersstufe } from "../../app/alter";
import type { Werte } from "../../app/strings";
import type { Sprache, Text } from "../../content/types";
import type { Bewertung, Stufe } from "./bewertung";

/** Stufen in der Darstellung "entdecken" (Beschriftungen aus src/app/strings.ts). */
const STUFEN_SCHLUESSEL = {
	ganz_nah: "ganzNah",
	nah_dran: "nahDran",
	weit_weg: "nochWeitWeg",
} as const satisfies Record<Stufe, string>;

/** Sachliche Stufen für die Darstellung "forschen". */
const STUFEN_FORSCHEN = {
	ganz_nah: "stufeGanzNah",
	nah_dran: "stufeNahDran",
	weit_weg: "stufeWeitWeg",
} as const satisfies Record<Stufe, SchaetzfrageSchluessel>;

export const schaetzfrageStrings = {
	eureSchaetzung: { standard: "Eure Schätzung", einfach: "Eure Schätzung" },
	bereich: {
		standard: "Wählt einen Wert von {min} bis {max}.",
		einfach: "Wählt eine Zahl von {min} bis {max}.",
	},
	ansageWert: {
		standard: "Eure Schätzung: {wert}",
		einfach: "Eure Schätzung: {wert}",
	},
	// Hilfe (immer sichtbar, eingeklappt): Tipp und Bedienung
	tipp: {
		standard: "Niemand muss das genau wissen. Eine überlegte Schätzung reicht.",
		einfach: "Ihr müsst es nicht genau wissen. Schätzt einfach.",
	},
	soGehts: {
		standard:
			"Schiebt den Regler oder tippt eine Zahl ein. Am Regler ändern die Pfeiltasten den Wert. Ihr könnt so oft ändern, wie ihr wollt.",
		einfach:
			"Schiebt den Regler. Oder tippt eine Zahl ein. Ihr könnt so oft ändern, wie ihr wollt.",
	},
	// Ergebnis-Karte: ersetzt Frage und Eingabe
	genauGetroffen: { standard: "Genau getroffen!", einfach: "Genau richtig!" },
	abstand: {
		standard:
			"Eure Schätzung: {schaetzung}. Richtig ist: {loesung}. Abstand: {abstand}.",
		einfach:
			"Ihr habt {schaetzung} geschätzt. Richtig ist {loesung}. Ihr liegt um {abstand} daneben.",
	},
	getroffen: {
		standard: "Eure Schätzung: {schaetzung}. Das ist genau die Lösung.",
		einfach: "Ihr habt {schaetzung} geschätzt. Das ist genau richtig.",
	},
	// Zeitstrahl in der Ergebnis-Karte: Schätzung und Lösung nebeneinander (Schmuck, die Werte stehen im Satz)
	markeSchaetzung: {
		standard: "Eure Schätzung: {wert}",
		einfach: "Eure Schätzung: {wert}",
	},
	markeLoesung: { standard: "Lösung: {wert}", einfach: "Lösung: {wert}" },

	// Doro, die Dohle (nur "entdecken"): eine kurze Rückmeldung nach dem Abgeben, keine Fakten
	doroGenau: {
		standard: "Volltreffer! Habt ihr etwa eine Zeitmaschine?",
		einfach: "Genau getroffen! Habt ihr eine Zeitmaschine?",
	},
	doroGanzNah: {
		standard: "Krah, fast eine Punktlandung!",
		einfach: "Krah, ganz nah dran!",
	},
	doroNahDran: {
		standard: "Gar nicht schlecht! Den Rest verrät die Erklärung.",
		einfach: "Gut geschätzt! Lest die Erklärung.",
	},
	doroWeitWeg: {
		standard: "Schätzen ist schwer. Jetzt wisst ihr es!",
		einfach: "Schätzen ist schwer. Jetzt wisst ihr es!",
	},

	/*
	 * Darstellung "forschen" (Klasse 6 bis 8): sachliche Rückmeldung mit Abweichung, ohne Doro.
	 * Ohne Einheit in den Inhalten ist die Schätzfrage eine Jahreszahl-Frage (Zeitstrahl), daher "Jahre".
	 */
	genauGetroffenForschen: {
		standard: "Exakt getroffen",
		einfach: "Genau richtig",
	},
	stufeGanzNah: { standard: "Sehr genau", einfach: "Sehr nah dran" },
	stufeNahDran: { standard: "Gute Näherung", einfach: "Nah dran" },
	stufeWeitWeg: { standard: "Deutliche Abweichung", einfach: "Weit weg" },
	abstandForschen: {
		standard:
			"Eure Schätzung: {schaetzung}. Lösung: {loesung}. Abweichung: {abstand}.",
		einfach:
			"Ihr habt {schaetzung} geschätzt. Richtig ist {loesung}. Unterschied: {abstand}.",
	},
	getroffenForschen: {
		standard: "Eure Schätzung: {schaetzung}. Abweichung: keine.",
		einfach: "Ihr habt {schaetzung} geschätzt. Das ist genau richtig.",
	},
	toleranz: {
		standard:
			'Maßstab: bis {ganzNah} Abweichung "sehr genau", bis {nahDran} "gute Näherung". Beides liegt im Zielbereich.',
		einfach:
			"Bis {ganzNah} daneben: sehr nah dran. Bis {nahDran} daneben: nah dran. Beides ist nah genug.",
	},
	jahr: { standard: "{anzahl} Jahr", einfach: "{anzahl} Jahr" },
	jahre: { standard: "{anzahl} Jahre", einfach: "{anzahl} Jahre" },
	tippForschen: {
		standard:
			"Niemand erwartet die exakte Jahreszahl. Eine begründete Schätzung reicht.",
		einfach: "Ihr müsst es nicht genau wissen. Überlegt und schätzt.",
	},
} satisfies Record<string, Text>;

export type SchaetzfrageSchluessel = keyof typeof schaetzfrageStrings;

/** Text in der Sprachfassung; in der Darstellung "forschen" die Fassung `<schluessel>Forschen`, wenn es sie gibt. */
export function ts({
	schluessel,
	sprache,
	werte,
	alter = "entdecken",
}: {
	schluessel: SchaetzfrageSchluessel;
	sprache: Sprache;
	werte?: Werte | undefined;
	alter?: Altersstufe;
}): string {
	return ersetze(
		schaetzfrageStrings[fuerAlter(schaetzfrageStrings, schluessel, alter)][
			sprache
		],
		werte,
	);
}

/**
 * Die Stufe in Worten, wie sie die Ergebnis-Karte zeigt ("Nah dran!" bzw. "Gute Näherung").
 * Auch Forschungsbericht und Urkunde nutzen sie, damit überall dieselben Worte stehen.
 */
export function stufenText({
	bewertung,
	sprache,
	alter = "entdecken",
}: {
	bewertung: Pick<Bewertung, "abstand" | "stufe">;
	sprache: Sprache;
	alter?: Altersstufe;
}): string {
	if (bewertung.abstand === 0) {
		return ts({ schluessel: "genauGetroffen", sprache, alter });
	}

	return alter === "forschen"
		? ts({ schluessel: STUFEN_FORSCHEN[bewertung.stufe], sprache, alter })
		: uebersetze(STUFEN_SCHLUESSEL[bewertung.stufe], sprache);
}

/** Abstand mit Einheit. Ohne Einheit aus den Inhalten ist es eine Jahreszahl-Frage: "29 Jahre". */
export function abstandWort({
	abstand,
	einheit,
	sprache,
	alter = "entdecken",
}: {
	abstand: number;
	einheit?: string | undefined;
	sprache: Sprache;
	alter?: Altersstufe;
}): string {
	return einheit
		? zahlText(abstand, einheit)
		: ts({
				schluessel: abstand === 1 ? "jahr" : "jahre",
				sprache,
				alter,
				werte: { anzahl: zahlText(abstand) },
			});
}
