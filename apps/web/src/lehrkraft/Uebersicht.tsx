/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role --
   Die Rollen bleiben erhalten, wenn CSS die Tabelle bei schmaler Breite stapelt (display: block). */
/*
 * Reiter Übersicht. F3 Laufende Übersicht: Bearbeitungsstand aller Gruppen (Station, Status), ohne Niveaustufen.
 * Reihenfolge wie angelegt, nie nach Fortschritt sortiert (keine Rangfolge, G3).
 * Je Gruppe ein Sprung in die Auswertung (Jury-Pfad). Wo F1 bis F8 liegen, sagen die Reiter selbst.
 */
import { albrechtsburg } from "../content/quest";
import { useSprache } from "../content/useText";
import { inKernzielgruppe } from "./gruppen";
import { Kennzeichen } from "./Kennzeichen";
import { lk, useLkT } from "./strings";
import { statusText } from "./texte";

import type { Sprache } from "../content/types";
import type { GruppeMitDaten } from "./modell";

export function lerngruppeText(d: GruppeMitDaten, sprache: Sprache): string {
	const l = d.gruppe.lerngruppe;

	return l === "" ? lk("lerngruppeOffen", sprache) : lk(`lg-${l}`, sprache);
}

/** Aktuelle Station und Status einer Gruppe in Worten. */
export function stand(
	d: GruppeMitDaten,
	sprache: Sprache,
): { station: string; status: string } {
	const gesamt = albrechtsburg.stationen.length;
	const keine = lk("keineStation", sprache);
	const { gruppe, auswertung } = d;
	if (gruppe.lerngruppe !== "" && !inKernzielgruppe(gruppe.lerngruppe)) {
		return { station: keine, status: lk("statusKeineErfassung", sprache) };
	}

	if (!d.erfasst) {
		return { station: keine, status: lk("statusNichtFreigegeben", sprache) };
	}

	const a = auswertung.aktuell;
	if (!a) {
		return { station: keine, status: lk("statusNichtBegonnen", sprache) };
	}

	const station = lk("stationKurz", sprache, { nr: a.station, gesamt });
	if (auswertung.stationen.every((s) => s.status === "abgeschlossen")) {
		return { station, status: lk("statusQuestFertig", sprache) };
	}

	return { station, status: statusText(a.status, sprache) };
}

export function Uebersicht({
	daten,
	onAnsehen,
}: {
	daten: GruppeMitDaten[];
	onAnsehen: (id: string) => void;
}) {
	const l = useLkT();
	const sprache = useSprache();

	return (
		<>
			<h2 id="lk-uebersicht" tabIndex={-1}>
				{l("uebersichtTitel")}
			</h2>
			<p className="lk-einleitung">{l("uebersichtText")}</p>
			{/* Echte Tabelle; bei schmaler Breite stapelt CSS die Zeilen. Die Rollen bleiben dabei erhalten. */}
			<table
				className="lk-tabelle lk-stapel lk-uebersicht"
				role="table"
				aria-labelledby="lk-uebersicht"
			>
				<thead role="rowgroup">
					<tr role="row">
						<th scope="col" role="columnheader">
							{l("spalteGruppe")}
						</th>
						<th scope="col" role="columnheader">
							{l("spalteLerngruppe")}
						</th>
						<th scope="col" role="columnheader">
							{l("spalteStation")}
						</th>
						<th scope="col" role="columnheader">
							{l("spalteStatus")}
						</th>
						<th scope="col" role="columnheader">
							<span className="visuell-versteckt">{l("spalteAktion")}</span>
						</th>
					</tr>
				</thead>
				<tbody role="rowgroup">
					{daten.map((d) => {
						const s = stand(d, sprache);

						return (
							<tr role="row" key={d.gruppe.id}>
								<th scope="row" role="rowheader">
									<span className="lk-gruppenname">{d.name}</span>{" "}
									<Kennzeichen d={d} />
								</th>
								<td role="cell">
									<span className="lk-zellen-label" aria-hidden="true">
										{l("spalteLerngruppe")}:{" "}
									</span>
									{lerngruppeText(d, sprache)}
								</td>
								<td role="cell">
									<span className="lk-zellen-label" aria-hidden="true">
										{l("spalteStation")}:{" "}
									</span>
									{s.station}
								</td>
								<td role="cell">
									<span className="lk-zellen-label" aria-hidden="true">
										{l("spalteStatus")}:{" "}
									</span>
									{s.status}
								</td>
								<td role="cell" className="lk-zelle-aktion">
									<button
										type="button"
										className="knopf lk-knopf-klein"
										aria-label={`${l("auswertungAnsehen")}: ${d.name}`}
										onClick={() => {
											onAnsehen(d.gruppe.id);
										}}
									>
										{l("auswertungAnsehen")}
									</button>
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>

			<p className="lk-leise">{l("demoZeile")}</p>
		</>
	);
}
