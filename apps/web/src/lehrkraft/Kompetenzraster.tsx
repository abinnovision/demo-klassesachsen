/*
 * F5 Kompetenzraster: je Indikatorgruppe zuerst nur die geltende Stufe (Vorschlag oder Wahl der Lehrkraft)
 * mit ihrer Beschreibung und der Auswahl. "Alle Stufen anzeigen" klappt das ganze Raster
 * (fünf Taxonomie-Stufen je Bereich) und die Zuordnung der Stationen zu den Kompetenzstufen auf.
 * Urteilskraft kommt aus der Entscheidungsaufgabe (LV 2.1); ihre Herleitung ist einklappbar.
 */
import { useState } from "react";

import { albrechtsburg } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { BEREICHE, STUFEN } from "./auswertung";
import { FMarke } from "./Kennzeichen";
import { BEREICH_NAME, RASTER, STUFEN_NAME, TAXONOMIE } from "./raster";
import { Raster } from "./RasterTabelle";
import { useLkT } from "./strings";
import { geltendeStufe, gruendeText } from "./texte";

import type { Bereich, Stufe, Vorschlag } from "./auswertung";
import type { Wahl } from "./texte";

interface Props {
	name: string;
	vorschlag: Record<Bereich, Vorschlag>;
	wahl: Wahl;
	onWahl: (wahl: Wahl) => void;
	erfasst: boolean;
	/** Beobachtungen aus der Entscheidungsaufgabe, in Sätzen. */
	urteil: string[];
	sage: (text: string) => void;
}

export function Kompetenzraster({
	name,
	vorschlag,
	wahl,
	onWahl,
	erfasst,
	urteil,
	sage,
}: Props) {
	const l = useLkT();
	const sprache = useSprache();
	const [alle, setAlle] = useState(false);

	const waehle = (bereich: Bereich, wert: string) => {
		const neu: Wahl = Object.fromEntries(
			Object.entries(wahl).filter(([k]) => k !== bereich),
		);
		if (wert !== "") {
			neu[bereich] = wert as Stufe | "keine";
		}

		onWahl(neu);
		const stufe = geltendeStufe(bereich, vorschlag, neu);
		sage(
			l("wahlAnsage", {
				bereich: BEREICH_NAME[bereich][sprache],
				stufe: stufe ? STUFEN_NAME[stufe][sprache] : l("wahlKeine"),
			}),
		);
	};

	return (
		<>
			<h3 id="lk-f5" tabIndex={-1}>
				{l("rasterTitel")} <FMarke nr="5" />
			</h3>
			<p className="lk-einleitung">
				{l("rasterText")}{" "}
				<span className="lk-etikett lk-etikett-beispiel">{l("beispiel")}</span>{" "}
				{l("rasterBeispiel")}
			</p>

			<ul className="lk-stufen">
				{BEREICHE.map((bereich) => {
					const v = vorschlag[bereich];
					const gilt = geltendeStufe(bereich, vorschlag, wahl);
					const gewaehlt = wahl[bereich];
					const id = `lk-wahl-${bereich}`;

					return (
						<li key={bereich} className="kasten lk-stufe">
							<h4 id={`${id}-titel`}>{BEREICH_NAME[bereich][sprache]}</h4>
							{gilt ? (
								<>
									<p className="lk-stufe-name">
										<strong>{STUFEN_NAME[gilt][sprache]}</strong>{" "}
										{gewaehlt ? (
											<span className="lk-marke lk-marke-wahl">
												<span aria-hidden="true">✓ </span>
												{l("markeWahl")}
											</span>
										) : (
											<span className="lk-marke lk-marke-vorschlag">
												<span aria-hidden="true">◇ </span>
												{l("markeVorschlag")}
											</span>
										)}
									</p>
									<p className="lk-stufe-text">
										{RASTER[bereich][gilt][sprache]}
									</p>
								</>
							) : (
								<p className="lk-stufe-name">
									{gewaehlt === "keine"
										? l("wahlKeine")
										: l("keinVorschlagKurz")}
								</p>
							)}

							{bereich === "urteilskraft" && (
								<>
									{erfasst && (
										<>
											<p className="lk-urteil-beobachtet">
												{l("urteilBeobachtet")}
											</p>
											{urteil.length > 0 ? (
												<ul className="lk-saetze">
													{urteil.map((s) => (
														<li key={s}>{s}</li>
													))}
												</ul>
											) : (
												<p>{l("urteilLeer")}</p>
											)}
										</>
									)}
									<details className="lk-erklaerung">
										<summary>{l("urteilTitel")}</summary>
										<div className="lk-erklaerung-inhalt">
											<p>{l("urteilErklaerung")}</p>
										</div>
									</details>
								</>
							)}

							<div className="feld lk-stufe-wahl">
								<label htmlFor={id}>
									{l("einschaetzung", {
										bereich: BEREICH_NAME[bereich][sprache],
									})}
								</label>
								<select
									id={id}
									className="eingabe"
									value={gewaehlt ?? ""}
									aria-describedby={`${id}-grund`}
									onChange={(e) => {
										waehle(bereich, e.target.value);
									}}
								>
									<option value="">
										{v.stufe
											? l("wahlVorschlag", {
													stufe: STUFEN_NAME[v.stufe][sprache],
												})
											: l("wahlOhneVorschlag")}
									</option>
									{STUFEN.map((s) => (
										<option key={s} value={s}>
											{STUFEN_NAME[s][sprache]}
										</option>
									))}
									<option value="keine">{l("wahlKeine")}</option>
								</select>
								<span id={`${id}-grund`} className="feld-hilfe">
									{v.stufe
										? l("grundlage", { gruende: gruendeText(v, sprache) })
										: l("keinVorschlag")}
								</span>
							</div>
						</li>
					);
				})}
			</ul>

			<div className="knopf-reihe">
				<button
					type="button"
					className="knopf"
					aria-expanded={alle}
					aria-controls="lk-raster-alle"
					onClick={() => {
						setAlle((x) => !x);
					}}
				>
					{alle ? l("alleStufenVerbergen") : l("alleStufenZeigen")}
				</button>
			</div>
			<div id="lk-raster-alle" className="lk-raster-alle" hidden={!alle}>
				{alle && (
					<>
						<Raster name={name} vorschlag={vorschlag} wahl={wahl} />
						<p className="lk-leise">{l("rasterAbstimmung")}</p>
						<p className="lk-taxonomie-titel" id="lk-taxonomie">
							{l("taxonomieTitel")}
						</p>
						<ul className="lk-taxonomie" aria-labelledby="lk-taxonomie">
							{albrechtsburg.stationen.map((s) => (
								<li key={s.nr}>
									{l("stationName", {
										nr: s.nr,
										titel: textIn(s.titel, sprache),
									})}
									: {STUFEN_NAME[TAXONOMIE[s.typ]][sprache]}
								</li>
							))}
						</ul>
					</>
				)}
			</div>
		</>
	);
}
