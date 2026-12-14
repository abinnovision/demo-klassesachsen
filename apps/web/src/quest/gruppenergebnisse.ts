/*
 * Ergebnisse der Gruppe für Urkunde und Forschungsbericht (reine Logik, getestet in gruppenergebnisse.spec.ts).
 * Quelle: `Fortschritt.ergebnisse` auf dem Gerät. Gezeigt wird nur, was die Gruppe gewählt bzw. geschätzt hat,
 * keine Punkte, keine Noten, keine Namen. Stationen werden über ihren Minigame-Typ zugeordnet, nicht über
 * feste Nummern: Passt ein gespeichertes Ergebnis nicht (mehr) zum Typ der Station, fällt es weg.
 */
import { textIn } from "../content/useText";
import { begruendungenFuer } from "../minigames/dilemma/begruendungen";
import { bewerte, zahlText } from "../minigames/schaetzfrage/bewertung";
import { stufenText } from "../minigames/schaetzfrage/strings";

import type { Altersstufe } from "../app/alter";
import type { Werte } from "../app/strings";
import type { Quest, Sprache, Station } from "../content/types";
import type { Fortschritt } from "../storage/types";
import type { QuestStringSchluessel } from "./strings";

type QuestText = (schluessel: QuestStringSchluessel, werte?: Werte) => string;

function zeilenFuer({
	station,
	fortschritt,
	sprache,
	alter,
	q,
}: {
	station: Station;
	fortschritt: Fortschritt;
	sprache: Sprache;
	alter: Altersstufe;
	q: QuestText;
}): ErgebnisZeile[] {
	const ergebnis = fortschritt.ergebnisse[String(station.nr)];
	if (station.typ === "schaetzfrage" && ergebnis?.typ === "schaetzfrage") {
		const config = station.config;
		const einheitText = config.einheit?.trim();
		const einheit = einheitText === "" ? undefined : einheitText;
		const bewertung = bewerte(ergebnis.schaetzung, config);

		return [
			{
				begriff: q("ergebnisSchaetzung"),
				wert: zahlText(bewertung.schaetzung, einheit),
			},
			{
				begriff: q("ergebnisLoesung"),
				wert: zahlText(config.loesung, einheit),
			},
			{
				begriff: q("ergebnisStufe"),
				wert: stufenText({ bewertung, sprache, alter }),
			},
		];
	}

	if (station.typ === "dilemma" && ergebnis?.typ === "dilemma") {
		const option = station.config.optionen.find(
			(o) => o.id === ergebnis.option,
		);
		if (!option) {
			return [];
		}

		const zeilen = [
			{
				begriff: q("ergebnisEntscheidung"),
				wert: textIn(option.text, sprache),
			},
		];
		const grund = begruendungenFuer(station.config).find(
			(b) => b.id === ergebnis.begruendung,
		);
		if (grund) {
			zeilen.push({
				begriff: q("ergebnisBegruendung"),
				wert: textIn(grund.text, sprache),
			});
		}

		return zeilen;
	}

	if (station.typ === "puzzle" && ergebnis?.typ === "puzzle") {
		return [
			{ begriff: q("ergebnisPuzzle"), wert: q("ergebnisReihenfolgeStimmt") },
			{ begriff: q("ergebnisPruefungen"), wert: String(ergebnis.pruefungen) },
		];
	}

	return [];
}

export interface ErgebnisZeile {
	begriff: string;
	wert: string;
}

export interface StationsErgebnis {
	station: Station;
	zeilen: ErgebnisZeile[];
}

/** Ergebnisse je Station in der Reihenfolge der Inhalte; Stationen ohne (passendes) Ergebnis fehlen. */
export function ergebnisseDerGruppe({
	quest,
	fortschritt,
	sprache,
	alter,
	q,
}: {
	quest: Quest;
	fortschritt: Fortschritt;
	sprache: Sprache;
	alter: Altersstufe;
	q: QuestText;
}): StationsErgebnis[] {
	return [...quest.stationen]
		.sort((a, b) => a.nr - b.nr)
		.map((station) => ({
			station,
			zeilen: zeilenFuer({ station, fortschritt, sprache, alter, q }),
		}))
		.filter((e) => e.zeilen.length > 0);
}
