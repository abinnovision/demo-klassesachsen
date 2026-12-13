/*
 * Ort (SPEC 2, Bildschirm 3), nach "Klarheit und Ruhe" (docs/GESTALTUNG.md): Illustration, Kurzinfo, dann die
 * kompakte Wahl "Wo spielt ihr?" (sie ändert den Ablauf, deshalb vor dem Start) und genau ein Hauptknopf:
 * im Klassenzimmer "Station N starten", vor Ort "Station bestätigen" (dazu der QR-Scan). Darunter der Questpfad
 * kompakt mit dem Fundstück jeder Station (Belohnung ohne Zufall, vorher sichtbar) und dem Stand in Worten.
 * Der Fortschritt steht nur im Pfad.
 * Darstellung "forschen" (Klasse 6 bis 8): "Euer Forschungsauftrag" als ruhige Liste, kleinere Burg.
 */
import { useId, useState } from "react";

import { useAltersstufe } from "../app/alter";
import { href, navigiere } from "../app/router";
import { Seite } from "../app/Seite";
import { useT } from "../app/strings";
import { TextBlock } from "../app/TextBlock";
import { useFortschritt } from "../app/zustand";
import { itemNachId } from "../content/quest";
import { textIn, useSprache, useText } from "../content/useText";
import { ItemSymbol } from "../items";
import { BurgBild } from "./Bilder";
import { kannQrLesen, QrScanner } from "./QrScanner";
import "./quest.css";
import { useQuestT } from "./strings";

import type { Quest } from "../content/types";

type Weg = "klasse" | "vor-ort";

export function OrtSeite({ quest }: { quest: Quest }) {
	const t = useT();
	const q = useQuestT();
	const sprache = useSprache();
	const forschen = useAltersstufe() === "forschen";
	const id = useId();
	const { fortschritt } = useFortschritt();
	const [qrMoeglich] = useState(kannQrLesen);
	const [weg, setWeg] = useState<Weg>("klasse");
	const name = useText(quest.ort.name);
	const kurzinfo = useText(quest.ort.kurzinfo);
	const klassenzimmer = useText(quest.ort.klassenzimmer);

	const stationen = [...quest.stationen].sort((a, b) => a.nr - b.nr);
	const erledigt = (nr: number) => fortschritt.erledigteStationen.includes(nr);
	// Weiter geht es an der ersten offenen Station; ist alles geschafft, führt der Hauptknopf zum Abschluss.
	const offen = stationen.find((s) => !erledigt(s.nr));
	const ziel = offen ?? stationen[0];
	const zurStation = ziel
		? href({ name: "station", ortId: quest.id, nr: ziel.nr })
		: null;

	return (
		<Seite titel={name}>
			<div className="ort-bild">
				<BurgBild />
			</div>
			<TextBlock text={kurzinfo} />

			{offen && zurStation ? (
				<section className="wege" aria-labelledby={`${id}-wege`}>
					<h2 id={`${id}-wege`} className="wege-titel">
						{q("wegeTitel")}
					</h2>
					<div
						className="wege-umschalter"
						role="group"
						aria-labelledby={`${id}-wege`}
					>
						<button
							type="button"
							className="knopf wege-knopf"
							aria-pressed={weg === "klasse"}
							aria-controls={`${id}-weg`}
							onClick={() => {
								setWeg("klasse");
							}}
						>
							{q("wegKlasse")}
						</button>
						<button
							type="button"
							className="knopf wege-knopf"
							aria-pressed={weg === "vor-ort"}
							aria-controls={`${id}-weg`}
							onClick={() => {
								setWeg("vor-ort");
							}}
						>
							{q("wegVorOrt")}
						</button>
					</div>
					<div id={`${id}-weg`} className="weg">
						{weg === "klasse" ? (
							<TextBlock text={klassenzimmer} />
						) : (
							<>
								<TextBlock text={q("vorOrtHinweis")} />
								{qrMoeglich && (
									<QrScanner
										erwartet={quest.ort.qr_code}
										onErkannt={() => {
											navigiere(zurStation);
										}}
									/>
								)}
							</>
						)}
					</div>
					<p className="ort-start">
						<a className="knopf knopf-akzent knopf-gross" href={zurStation}>
							{weg === "klasse"
								? t("stationStarten", { nr: offen.nr })
								: t("stationBestaetigen")}
						</a>
					</p>
				</section>
			) : (
				<p className="ort-start">
					<a
						className="knopf knopf-akzent knopf-gross"
						href={href({ name: "fertig" })}
					>
						{q("zurUrkunde")}
					</a>
				</p>
			)}

			<section aria-labelledby={`${id}-pfad`}>
				<h2 id={`${id}-pfad`}>{q("questpfadTitel")}</h2>
				<ol className={`questpfad${forschen ? " questpfad-auftrag" : ""}`}>
					{stationen.map((station) => {
						const geschafft = erledigt(station.nr);
						const item = itemNachId(quest, station.item);
						const itemName = item ? textIn(item.name, sprache) : station.item;
						const gesammelt = fortschritt.items.includes(station.item);
						const naechste = offen?.nr === station.nr;

						return (
							<li
								key={station.nr}
								className={`pfad-schritt ${geschafft ? "pfad-erledigt" : "pfad-offen"}${naechste ? " pfad-naechste" : ""}`}
							>
								<span className="pfad-nummer" aria-hidden="true">
									{geschafft ? "✓" : station.nr}
								</span>
								<div className="pfad-karte">
									<p className="pfad-kopf">
										<span className="pfad-station">
											{q("pfadStation", { nr: station.nr })}
										</span>
										<span
											className={`pfad-status${geschafft ? " pfad-status-erledigt" : ""}`}
										>
											{q(geschafft ? "statusErledigt" : "statusOffen")}
										</span>
									</p>
									<h3 className="pfad-titel">
										<a
											href={href({
												name: "station",
												ortId: quest.id,
												nr: station.nr,
											})}
										>
											{textIn(station.titel, sprache)}
										</a>
									</h3>
									<p className="pfad-item">
										<span className="pfad-item-symbol">
											<ItemSymbol
												itemId={station.item}
												gesammelt={gesammelt}
												dekorativ
											/>
										</span>
										<span>{q("fundstueck", { item: itemName })}</span>
									</p>
								</div>
							</li>
						);
					})}
				</ol>
			</section>
		</Seite>
	);
}
