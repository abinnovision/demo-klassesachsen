/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role --
   Die Rollen bleiben erhalten, wenn CSS die Tabelle bei schmaler Breite stapelt (display: block). */
// F5 Kompetenzraster: Niveaustufen in Rasterform je Indikatorgruppe, mit Vorschlag und Wahl der Lehrkraft.
import { useSprache } from "../content/useText";
import { BEREICHE, STUFEN } from "./auswertung";
import { BEREICH_NAME, RASTER, STUFEN_NAME } from "./raster";
import { useLkT } from "./strings";
import { geltendeStufe } from "./texte";

import type { Bereich, Vorschlag } from "./auswertung";
import type { Wahl } from "./texte";

export function Raster({
	name,
	vorschlag,
	wahl,
}: {
	name: string;
	vorschlag: Record<Bereich, Vorschlag>;
	wahl: Wahl;
}) {
	const l = useLkT();
	const sprache = useSprache();

	return (
		<table className="lk-tabelle lk-raster lk-stapel" role="table">
			<caption>{l("rasterTabelle", { gruppe: name })}</caption>
			<thead role="rowgroup">
				<tr role="row">
					<th scope="col" role="columnheader">
						{l("indikatorgruppe")}
					</th>
					{STUFEN.map((s) => (
						<th key={s} scope="col" role="columnheader">
							{STUFEN_NAME[s][sprache]}
						</th>
					))}
				</tr>
			</thead>
			<tbody role="rowgroup">
				{BEREICHE.map((bereich) => {
					const vorgeschlagen = vorschlag[bereich].stufe;
					const gewaehlt = wahl[bereich];
					const gilt = geltendeStufe(bereich, vorschlag, wahl);

					return (
						<tr role="row" key={bereich}>
							<th scope="row" role="rowheader">
								{BEREICH_NAME[bereich][sprache]}
							</th>
							{STUFEN.map((s) => {
								const klassen = ["lk-zelle"];
								if (s === vorgeschlagen) {
									klassen.push("ist-vorschlag");
								}

								if (s === gilt) {
									klassen.push("ist-gewaehlt");
								}

								return (
									<td role="cell" key={s} className={klassen.join(" ")}>
										<span className="lk-zellen-label" aria-hidden="true">
											{STUFEN_NAME[s][sprache]}:{" "}
										</span>
										{RASTER[bereich][s][sprache]}
										{(s === vorgeschlagen || (s === gilt && gewaehlt)) && (
											<span className="lk-marken">
												{s === vorgeschlagen && (
													<span className="lk-marke lk-marke-vorschlag">
														<span aria-hidden="true">◇ </span>
														{l("markeVorschlag")}
													</span>
												)}
												{s === gilt && gewaehlt && (
													<span className="lk-marke lk-marke-wahl">
														<span aria-hidden="true">✓ </span>
														{l("markeWahl")}
													</span>
												)}
											</span>
										)}
									</td>
								);
							})}
						</tr>
					);
				})}
			</tbody>
		</table>
	);
}
