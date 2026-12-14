/*
 * Ergebnisse der Gruppe auf Urkunde ("entdecken") und Forschungsbericht ("forschen"): je Station eine Überschrift
 * und eine Beschreibungsliste (Schätzung, Lösung, Stufe in den Worten des Minigames; Entscheidung und Begründung;
 * "Reihenfolge stimmt" mit der Zahl der Prüfversuche). Nur auf dem Gerät gespeichert, keine Punkte, keine Noten.
 * Ohne gespeicherte Ergebnisse (z. B. ältere Stände) erscheint der Abschnitt nicht.
 */
import { useAltersstufe } from "../app/alter";
import { textIn, useSprache } from "../content/useText";
import { ART_SCHLUESSEL } from "./ablauf";
import { ergebnisseDerGruppe } from "./gruppenergebnisse";
import { useQuestT } from "./strings";

import type { Quest } from "../content/types";
import type { Fortschritt } from "../storage/types";

export function Ergebnisse({
	quest,
	fortschritt,
	art,
}: {
	quest: Quest;
	fortschritt: Fortschritt;
	art: "urkunde" | "bericht";
}) {
	const q = useQuestT();
	const sprache = useSprache();
	const alter = useAltersstufe();
	const liste = ergebnisseDerGruppe({ quest, fortschritt, sprache, alter, q });
	if (liste.length === 0) {
		return null;
	}

	return (
		<div className={`ergebnisse ergebnisse-${art}`} data-testid="ergebnisse">
			<h3
				className={
					art === "bericht" ? "bericht-abschnitt" : "urkunde-funde-titel"
				}
			>
				{q("ergebnisseTitel")}
			</h3>
			<ul className="ergebnisse-liste">
				{liste.map(({ station, zeilen }) => (
					<li key={station.nr} className="ergebnisse-station">
						<h4 className="ergebnisse-station-titel">
							{textIn(station.titel, sprache)}
						</h4>
						<p className="ergebnisse-art">{q(ART_SCHLUESSEL[station.typ])}</p>
						<dl className="ergebnisse-angaben">
							{zeilen.map((z) => (
								<div key={z.begriff}>
									<dt>{z.begriff}</dt>
									<dd>{z.wert}</dd>
								</div>
							))}
						</dl>
					</li>
				))}
			</ul>
		</div>
	);
}
