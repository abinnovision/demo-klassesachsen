/*
 * F6 Gruppenbericht: nur im Druck sichtbar (@media print in lehrkraft.css). Enthält Questbezeichnung,
 * Datum, Niveaustufen mit Beschreibungen, die Beobachtungen und den Entwurf, ohne Ziffernnoten.
 * "Als PDF speichern" bietet der Druckdialog des Browsers; es entsteht keine Datei in der App.
 */
import { useState } from "react";

import { albrechtsburg } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { BEREICHE } from "./auswertung";
import { BEREICH_NAME, RASTER, STUFEN_NAME } from "./raster";
import { useLkT } from "./strings";
import {
	beobachtungen,
	datumText,
	entwurfErzeugen,
	geltendeStufe,
	zeitText,
} from "./texte";
import { lerngruppeText } from "./Uebersicht";

import type { GruppeMitDaten } from "./modell";
import type { Wahl } from "./texte";

export function Bericht({
	aktiv,
	wahl,
	entwurf,
}: {
	aktiv: GruppeMitDaten;
	wahl: Wahl;
	entwurf: string | undefined;
}) {
	const l = useLkT();
	const sprache = useSprache();
	const { name, auswertung, vorschlag, erfasst } = aktiv;
	const [heute] = useState(() => new Date());
	const b = beobachtungen(auswertung, albrechtsburg, sprache);
	const text =
		entwurf ??
		entwurfErzeugen({
			gruppe: name,
			quest: albrechtsburg,
			vorschlag,
			wahl,
			sprache,
			datum: heute,
		});

	return (
		<div className="lk-bericht" data-testid="gruppenbericht">
			<h2>{l("berichtUeberschrift", { gruppe: name })}</h2>
			<dl className="lk-bericht-kopf">
				<div>
					<dt>{l("berichtQuest")}</dt>
					<dd>{textIn(albrechtsburg.ort.name, sprache)}</dd>
				</div>
				<div>
					<dt>{l("berichtGruppe")}</dt>
					<dd>
						{name}, {lerngruppeText(aktiv, sprache)}
					</dd>
				</div>
				<div>
					<dt>{l("berichtDatum")}</dt>
					<dd>{datumText(heute)}</dd>
				</div>
				{auswertung.von && auswertung.bis && (
					<div>
						<dt>{l("berichtZeitraum")}</dt>
						<dd>
							{l("vonBis", {
								von: zeitText(auswertung.von),
								bis: zeitText(auswertung.bis),
							})}
						</dd>
					</div>
				)}
			</dl>

			<h3>{l("berichtStufen")}</h3>
			<table className="lk-tabelle">
				<thead>
					<tr>
						<th scope="col">{l("indikatorgruppe")}</th>
						<th scope="col">{l("spalteStufe")}</th>
						<th scope="col">{l("spalteBeschreibung")}</th>
						<th scope="col">{l("spalteHerkunft")}</th>
					</tr>
				</thead>
				<tbody>
					{BEREICHE.map((bereich) => {
						const stufe = geltendeStufe(bereich, vorschlag, wahl);

						return (
							<tr key={bereich}>
								<th scope="row">{BEREICH_NAME[bereich][sprache]}</th>
								<td>
									{stufe ? STUFEN_NAME[stufe][sprache] : l("berichtOhneStufe")}
								</td>
								<td>{stufe ? RASTER[bereich][stufe][sprache] : ""}</td>
								<td>
									{wahl[bereich]
										? l("herkunftLehrkraft")
										: stufe
											? l("herkunftVorschlag")
											: ""}
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
			<p className="lk-bericht-klein">
				{l("beispiel")}: {l("rasterBeispiel")}
			</p>

			<h3>{l("beobachtungenTitel")}</h3>
			{!erfasst ? (
				<p>{l("keineErfassungText")}</p>
			) : b.teamleistung.length === 0 ? (
				<p>{l("keineBeobachtung")}</p>
			) : (
				BEREICHE.map((bereich) => (
					<div key={bereich} className="lk-bericht-block">
						<h4>{BEREICH_NAME[bereich][sprache]}</h4>
						<ul>
							{(b[bereich].length > 0
								? b[bereich]
								: [
										bereich === "urteilskraft"
											? l("urteilLeer")
											: l("bereichLeer"),
									]
							).map((s) => (
								<li key={s}>{s}</li>
							))}
						</ul>
					</div>
				))
			)}
			{b.kontext.length > 0 && (
				<div className="lk-bericht-block">
					<h4>{l("kontextTitel")}</h4>
					<ul>
						{b.kontext.map((s) => (
							<li key={s}>{s}</li>
						))}
					</ul>
				</div>
			)}

			<h3>
				{l("entwurfTitel")} ({l("entwurfMarke")})
			</h3>
			<p className="lk-bericht-entwurf">{text}</p>

			<p className="lk-bericht-klein">{l("berichtFuss")}</p>
		</div>
	);
}
