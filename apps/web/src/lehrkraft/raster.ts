/*
 * Beispiel-Kompetenzraster (F5) und Textbausteine für Formulierungsentwürfe (F7).
 * Die Niveaustufen sind die Kompetenzstufen-Taxonomie der sächsischen Lehrpläne, die das
 * Leistungsverzeichnis in Abschnitt 2.1 nennt: Einblick gewinnen > Kennen > Anwenden >
 * Beurteilen / Sich positionieren > Gestalten. Die Beschreibungen je Indikatorgruppe sind ein Entwurf
 * des Bieters; im Projekt werden sie mit Fokusgruppen und Fachdidaktik abgestimmt.
 * Alle Beschreibungen sind beobachtbares Vorgehen der Gruppe, keine Note.
 */

import type { MinigameTyp, Text } from "../content/types";
import type { Bereich, Stufe } from "./auswertung";

/** Namen der Taxonomie-Stufen. Fachbegriffe der Lehrpläne, darum in beiden Fassungen gleich. */
export const STUFEN_NAME: Record<Stufe, Text> = {
	einblick: { standard: "Einblick gewinnen", einfach: "Einblick gewinnen" },
	kennen: { standard: "Kennen", einfach: "Kennen" },
	anwenden: { standard: "Anwenden", einfach: "Anwenden" },
	beurteilen: {
		standard: "Beurteilen / Sich positionieren",
		einfach: "Beurteilen / Sich positionieren",
	},
	gestalten: { standard: "Gestalten", einfach: "Gestalten" },
};

export const BEREICH_NAME: Record<Bereich, Text> = {
	teamleistung: { standard: "Teamleistung", einfach: "Arbeit im Team" },
	problemloesung: { standard: "Problemlösung", einfach: "Probleme lösen" },
	beteiligung: { standard: "Beteiligung", einfach: "Mitmachen" },
	urteilskraft: {
		standard: "Urteilskraft",
		einfach: "Urteilen und entscheiden",
	},
};

/** Welche Ereignisse in welchen Bereich eingehen (Anlage 2, 4.2, Spalte Zweck; Urteilskraft: LV 2.1). */
export const BEREICH_QUELLE: Record<Bereich, string> = {
	teamleistung: "E1, E2",
	problemloesung: "E3 bis E6",
	beteiligung: "E7, E8",
	urteilskraft: "E4, E8",
};

/** Ausformulierte Beschreibung je Stufe und Indikatorgruppe (Rasterzellen). */
export const RASTER: Record<Bereich, Record<Stufe, Text>> = {
	teamleistung: {
		einblick: {
			standard:
				"Die Gruppe gewinnt Einblick in die gemeinsame Arbeit: Sie beginnt Stationen, führt aber noch keine bis zum Ende.",
			einfach: "Die Gruppe fängt Stationen an. Sie macht noch keine fertig.",
		},
		kennen: {
			standard:
				"Die Gruppe kennt den Ablauf einer Station: Sie schließt einen Teil der begonnenen Stationen ab, andere unterbricht sie.",
			einfach:
				"Die Gruppe weiß, wie eine Station geht. Sie macht einige fertig. Andere hört sie vorher auf.",
		},
		anwenden: {
			standard:
				"Die Gruppe wendet den gemeinsamen Ablauf zuverlässig an: Jede begonnene Station führt sie bis zum Abschluss.",
			einfach: "Die Gruppe macht jede Station fertig, die sie anfängt.",
		},
		beurteilen: {
			standard:
				"Die Gruppe schätzt ihren Stand selbst ein: Unterbrochene Stationen nimmt sie wieder auf und führt sie gemeinsam zu Ende.",
			einfach:
				"Die Gruppe merkt, was noch fehlt. Unterbrochene Stationen macht sie später fertig.",
		},
		gestalten: {
			standard:
				"Die Gruppe gestaltet die Quest als Ganzes: Sie schließt alle Stationen gemeinsam ab, auch wenn eine Station mehrere Anläufe braucht.",
			einfach:
				"Die Gruppe macht alle Stationen zusammen fertig. Auch wenn sie dafür mehrmals anfangen muss.",
		},
	},
	problemloesung: {
		einblick: {
			standard:
				"Die Gruppe gewinnt einen ersten Einblick in die Aufgaben: Sie probiert Lösungen aus und behält ihr Vorgehen beim nächsten Versuch meist bei.",
			einfach:
				"Die Gruppe probiert aus. Passt es noch nicht, macht sie meist weiter wie vorher.",
		},
		kennen: {
			standard:
				"Die Gruppe kennt die Hilfen der Aufgaben und kommt mit ihnen weiter. Passt ein Versuch noch nicht, ändert sie ihr Vorgehen gelegentlich.",
			einfach:
				"Die Gruppe kennt die Hilfen und nutzt sie. Passt es noch nicht, macht sie es manchmal anders.",
		},
		anwenden: {
			standard:
				"Die Gruppe wendet ein passendes Vorgehen an: Sie löst Aufgaben direkt oder wechselt das Vorgehen, wenn ein Versuch noch nicht passt, und setzt Hilfen gezielt ein.",
			einfach:
				"Die Gruppe weiß, was sie tun kann. Passt es noch nicht, macht sie es anders. Hilfe holt sie, wenn sie sie braucht.",
		},
		beurteilen: {
			standard:
				"Die Gruppe prüft ihr Vorgehen selbst: Passt ein Versuch noch nicht, erkennt sie den Grund, wechselt das Vorgehen und kommt ohne Hilfe zur Lösung.",
			einfach:
				"Die Gruppe prüft selbst, was nicht passt. Sie macht es anders und schafft es ohne Hilfe.",
		},
		gestalten: {
			standard:
				"Die Gruppe entwickelt eigene Lösungswege: Sie probiert verschiedene Wege aus und löst die Aufgaben selbstständig, ohne Hilfe.",
			einfach:
				"Die Gruppe findet eigene Wege. Sie probiert verschiedene Wege aus. Sie braucht keine Hilfe.",
		},
	},
	beteiligung: {
		einblick: {
			standard:
				"Die Eingaben kommen überwiegend aus einer Rollenposition. Vorgesehene Abstimmungen nutzt die Gruppe noch nicht.",
			einfach:
				"Meist gibt nur eine Rolle etwas ein. Die Gruppe stimmt nicht ab.",
		},
		kennen: {
			standard:
				"Die Gruppe kennt die Wege der Beteiligung: Mehrere Rollenpositionen machen Eingaben, oder sie nutzt eine vorgesehene Abstimmung.",
			einfach: "Mehrere Rollen geben etwas ein. Oder die Gruppe stimmt ab.",
		},
		anwenden: {
			standard:
				"Die Gruppe wendet die Rollen an: Alle Rollenpositionen machen Eingaben, oder mehrere arbeiten mit und die Gruppe stimmt ab.",
			einfach:
				"Alle Rollen geben etwas ein. Oder mehrere Rollen machen mit und die Gruppe stimmt ab.",
		},
		beurteilen: {
			standard:
				"Die Gruppe bezieht alle ein und wägt gemeinsam ab: Alle Rollenpositionen machen Eingaben, und die Gruppe entscheidet über vorgesehene Abstimmungen.",
			einfach:
				"Alle Rollen geben etwas ein. Die Gruppe stimmt ab und entscheidet zusammen.",
		},
		gestalten: {
			standard:
				"Die Gruppe gestaltet ihre Zusammenarbeit: Die Eingaben verteilen sich ausgewogen auf alle Rollenpositionen, und Entscheidungen trifft sie gemeinsam.",
			einfach:
				"Alle Rollen geben etwa gleich viel ein. Die Gruppe entscheidet zusammen.",
		},
	},
	urteilskraft: {
		einblick: {
			standard:
				"Die Gruppe gewinnt Einblick in eine Entscheidungssituation, legt sich aber noch auf keine Position fest.",
			einfach:
				"Die Gruppe lernt eine schwierige Frage kennen. Sie entscheidet sich noch nicht.",
		},
		kennen: {
			standard:
				"Die Gruppe entscheidet sich für eine Position und lernt deren Folgen und die Gegenposition kennen.",
			einfach:
				"Die Gruppe entscheidet sich. Sie lernt die Folgen und die andere Seite kennen.",
		},
		anwenden: {
			standard:
				"Die Gruppe wägt die Positionen ab: Sie entscheidet nach einer gemeinsamen Abstimmung oder ändert ihre Wahl, nachdem sie die Folgen gesehen hat.",
			einfach:
				"Die Gruppe denkt über beide Seiten nach. Sie stimmt ab. Oder sie ändert ihre Wahl.",
		},
		beurteilen: {
			standard:
				"Die Gruppe positioniert sich begründet: Zu ihrer Entscheidung wählt sie mindestens eine Begründung.",
			einfach: "Die Gruppe entscheidet sich und sagt, warum.",
		},
		gestalten: {
			standard:
				"Die Gruppe entwickelt eine eigene, begründete Position: Sie stützt ihre Entscheidung auf mehrere Begründungen und trifft sie nach gemeinsamem Abwägen.",
			einfach:
				"Die Gruppe hat eine eigene Meinung. Sie nennt mehrere Gründe. Vorher hat sie zusammen überlegt.",
		},
	},
};

/** Textbausteine für die Verbaleinschätzung (F7), je Stufe und Indikatorgruppe. {gruppe} wird ersetzt. */
export const BAUSTEINE: Record<Bereich, Record<Stufe, Text>> = {
	teamleistung: {
		einblick: {
			standard:
				"Die Gruppe {gruppe} hat Einblick in die gemeinsame Arbeit an den Stationen gewonnen; das gemeinsame Zu-Ende-Führen kann sie noch üben.",
			einfach:
				"Die Gruppe {gruppe} hat mit den Stationen angefangen. Sie kann noch üben, sie fertig zu machen.",
		},
		kennen: {
			standard:
				"Die Gruppe {gruppe} kennt den Ablauf der Stationen und hat einen Teil davon gemeinsam abgeschlossen.",
			einfach:
				"Die Gruppe {gruppe} weiß, wie die Stationen gehen. Einige hat sie zusammen fertig gemacht.",
		},
		anwenden: {
			standard:
				"Die Gruppe {gruppe} hat begonnene Aufgaben zuverlässig gemeinsam abgeschlossen.",
			einfach:
				"Die Gruppe {gruppe} hat jede angefangene Aufgabe zusammen fertig gemacht.",
		},
		beurteilen: {
			standard:
				"Die Gruppe {gruppe} hat ihren Stand selbst eingeschätzt und unterbrochene Stationen wieder aufgenommen und abgeschlossen.",
			einfach:
				"Die Gruppe {gruppe} hat gemerkt, was noch fehlt. Unterbrochene Stationen hat sie später fertig gemacht.",
		},
		gestalten: {
			standard:
				"Die Gruppe {gruppe} hat alle Stationen der Quest gemeinsam abgeschlossen.",
			einfach: "Die Gruppe {gruppe} hat alle Stationen zusammen geschafft.",
		},
	},
	problemloesung: {
		einblick: {
			standard:
				"Beim Lösen der Aufgaben hat sie verschiedene Antworten ausprobiert; das Vorgehen zu wechseln, wenn ein Versuch noch nicht passt, ist ein nächster Schritt.",
			einfach:
				"Bei den Aufgaben hat sie viel ausprobiert. Als Nächstes kann sie üben, etwas anderes zu versuchen, wenn es noch nicht passt.",
		},
		kennen: {
			standard:
				"Bei Schwierigkeiten hat sie die vorhandenen Hilfen genutzt und ihr Vorgehen teilweise angepasst, wenn ein Versuch noch nicht passte.",
			einfach:
				"Wenn es schwer war, hat sie sich Hilfe geholt. Manchmal hat sie es dann anders gemacht.",
		},
		anwenden: {
			standard:
				"Passte ein Versuch noch nicht, hat sie ihr Vorgehen überlegt geändert und Hilfen gezielt eingesetzt.",
			einfach:
				"Passte es noch nicht, hat sie es anders versucht. Hilfe hat sie gut genutzt.",
		},
		beurteilen: {
			standard:
				"Ihr Vorgehen hat sie selbst geprüft: Passte ein Versuch noch nicht, hat sie es geändert und die Lösung ohne Hilfe gefunden.",
			einfach:
				"Sie hat selbst gemerkt, was nicht passt. Dann hat sie es anders gemacht und es ohne Hilfe geschafft.",
		},
		gestalten: {
			standard:
				"Lösungswege hat sie selbstständig entwickelt und dabei verschiedene Wege erprobt, ohne auf Hilfen angewiesen zu sein.",
			einfach:
				"Sie hat eigene Wege gefunden und verschiedene ausprobiert. Hilfe brauchte sie nicht.",
		},
	},
	beteiligung: {
		einblick: {
			standard:
				"Die Eingaben kamen vor allem aus einer Rollenposition; eine breitere Beteiligung kann gestärkt werden.",
			einfach:
				"Meist hat eine Rolle etwas eingegeben. Die anderen Rollen können mehr mitmachen.",
		},
		kennen: {
			standard:
				"Mehrere Rollenpositionen haben sich eingebracht, oder die Gruppe hat eine Abstimmung genutzt.",
			einfach:
				"Mehrere Rollen haben mitgemacht. Oder die Gruppe hat abgestimmt.",
		},
		anwenden: {
			standard:
				"Die Rollenpositionen hat die Gruppe genutzt: Alle haben sich eingebracht, oder mehrere zusammen mit einer Abstimmung.",
			einfach:
				"Die Gruppe hat die Rollen gut genutzt. Alle oder mehrere Rollen haben mitgemacht.",
		},
		beurteilen: {
			standard:
				"Alle Rollenpositionen haben sich eingebracht, und die Gruppe hat über Abstimmungen gemeinsam abgewogen.",
			einfach: "Alle Rollen haben mitgemacht. Die Gruppe hat abgestimmt.",
		},
		gestalten: {
			standard:
				"Alle Rollenpositionen haben sich ausgewogen beteiligt, Entscheidungen hat die Gruppe gemeinsam getroffen.",
			einfach:
				"Alle Rollen haben gleich viel mitgemacht. Die Gruppe hat zusammen entschieden.",
		},
	},
	urteilskraft: {
		einblick: {
			standard:
				"In der Entscheidungsaufgabe hat sie die Lage kennengelernt, sich aber noch nicht festgelegt.",
			einfach: "Bei der schwierigen Frage hat sie sich noch nicht entschieden.",
		},
		kennen: {
			standard:
				"In der Entscheidungsaufgabe hat sie eine Position gewählt und deren Folgen kennengelernt.",
			einfach:
				"Bei der schwierigen Frage hat sie sich entschieden und die Folgen angesehen.",
		},
		anwenden: {
			standard:
				"In der Entscheidungsaufgabe hat sie die Positionen abgewogen, bevor sie sich entschieden hat.",
			einfach:
				"Bei der schwierigen Frage hat sie beide Seiten bedacht und dann entschieden.",
		},
		beurteilen: {
			standard:
				"In der Entscheidungsaufgabe hat sie sich begründet positioniert.",
			einfach:
				"Bei der schwierigen Frage hat sie sich entschieden und gesagt, warum.",
		},
		gestalten: {
			standard:
				"In der Entscheidungsaufgabe hat sie nach gemeinsamem Abwägen eine eigene, mehrfach begründete Position entwickelt.",
			einfach:
				"Bei der schwierigen Frage hat sie zusammen überlegt. Sie hat eine eigene Meinung mit mehreren Gründen.",
		},
	},
};

/**
 * Beispielhafte Zuordnung der Minigame-Formate zur Kompetenzstufen-Taxonomie (LV 2.1): welche Stufe
 * ein Format vor allem anspricht. Im fertigen System trägt jedes Minigame diese Angabe als Merkmal im Inhalt.
 */
export const TAXONOMIE: Record<MinigameTyp, Stufe> = {
	puzzle: "kennen",
	schaetzfrage: "einblick",
	dilemma: "beurteilen",
};
