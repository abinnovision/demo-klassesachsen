/*
 * Forschungsbericht: Abschluss in der Darstellung "forschen" (Klasse 6 bis 8) statt der Urkunde.
 * Sachliches Dokument mit Auftrag, Datum, Team (nur wenn gesetzt), Klassenstufe (nur wenn gewählt), Stand,
 * bearbeiteten Stationen, Ergebnissen der Gruppe (Ergebnisse.tsx), Fundstücken und den Quellen der Inhalte. Ohne Siegel; druckbar wie die Urkunde (quest.css, @media print).
 * Die Kennzeichnung als Demonstrator erscheint wie bei der Urkunde nur im Druck (auf dem Bildschirm steht sie darunter).
 */
import { useGewaehlteKlasse } from "../app/seiten/klassenwahlMerken";
import { useT } from "../app/strings";
import { textIn, useSprache } from "../content/useText";
import { ItemSymbol } from "../items";
import { ART_SCHLUESSEL, KLASSE_TITEL } from "./ablauf";
import { Ergebnisse } from "./Ergebnisse";
import { useQuestT } from "./strings";

import type { Quest } from "../content/types";
import type { Fortschritt } from "../storage/types";
import type { Zusammenfassung } from "./ablauf";

export function Forschungsbericht({
	quest,
	z,
	fortschritt,
	datum,
	titelId,
}: {
	quest: Quest;
	z: Zusammenfassung;
	fortschritt: Fortschritt;
	datum: string;
	titelId: string;
}) {
	const t = useT();
	const q = useQuestT();
	const sprache = useSprache();
	const ort = textIn(quest.ort.name, sprache);
	const klasse = useGewaehlteKlasse();

	return (
		<section className="bericht" aria-labelledby={titelId}>
			<header className="bericht-kopf">
				<h2 id={titelId} className="bericht-titel">
					{q("berichtTitel")}
				</h2>
				<p className="bericht-ort">{ort}</p>
			</header>

			<dl className="bericht-angaben">
				<div>
					<dt>{q("berichtAuftrag")}</dt>
					<dd>{q("berichtAuftragWert", { gesamt: z.gesamt, ort })}</dd>
				</div>
				<div>
					<dt>{q("berichtDatum")}</dt>
					<dd>{datum}</dd>
				</div>
				{z.team && (
					<div>
						<dt>{q("berichtTeam")}</dt>
						<dd className="bericht-team">{z.team}</dd>
					</div>
				)}
				{klasse && (
					<div>
						<dt>{q("berichtKlasse")}</dt>
						<dd>{t(KLASSE_TITEL[klasse])}</dd>
					</div>
				)}
				<div>
					<dt>{q("berichtStand")}</dt>
					<dd>
						{z.erledigt === z.gesamt
							? q("berichtStandAlles", { gesamt: z.gesamt })
							: q("berichtStandTeil", {
									erledigt: z.erledigt,
									gesamt: z.gesamt,
								})}
					</dd>
				</div>
			</dl>

			<h3 className="bericht-abschnitt">{q("berichtStationenTitel")}</h3>
			<ul className="bericht-stationen">
				{z.stationen.map(({ station, geschafft }) => (
					<li
						key={station.nr}
						className={
							geschafft ? "bericht-station" : "bericht-station bericht-offen"
						}
					>
						<span className="bericht-station-nr">
							{q("pfadStation", { nr: station.nr })}
						</span>
						<span className="bericht-station-text">
							<strong>{textIn(station.titel, sprache)}</strong>
							<span className="bericht-station-art">
								{q(ART_SCHLUESSEL[station.typ])}
							</span>
						</span>
						<span className="bericht-status">
							<span aria-hidden="true">{geschafft ? "✓ " : "○ "}</span>
							{q(geschafft ? "berichtStationErledigt" : "berichtStationOffen")}
						</span>
					</li>
				))}
			</ul>

			<Ergebnisse quest={quest} fortschritt={fortschritt} art="bericht" />

			<h3 className="bericht-abschnitt">{q("berichtFundeTitel")}</h3>
			<ul className="bericht-funde">
				{quest.items.map((item) => {
					const gefunden = fortschritt.items.includes(item.id);

					return (
						<li
							key={item.id}
							className={
								gefunden ? "bericht-fund" : "bericht-fund bericht-offen"
							}
						>
							<span className="bericht-fund-symbol">
								<ItemSymbol itemId={item.id} gesammelt={gefunden} dekorativ />
							</span>
							<span className="bericht-fund-text">
								<strong>{textIn(item.name, sprache)}</strong>
								<span>
									{gefunden
										? textIn(item.satz, sprache)
										: q("berichtFundOffen")}
								</span>
							</span>
						</li>
					);
				})}
			</ul>

			{quest.quellen.length > 0 && (
				<>
					<h3 className="bericht-abschnitt">{q("berichtQuellenTitel")}</h3>
					<ul className="bericht-quellen">
						{quest.quellen.map((quelle) => (
							<li key={quelle.url}>{quelle.titel}</li>
						))}
					</ul>
				</>
			)}

			<p className="bericht-kennzeichnung nur-druck">{t("kennzeichnung")}</p>
		</section>
	);
}
