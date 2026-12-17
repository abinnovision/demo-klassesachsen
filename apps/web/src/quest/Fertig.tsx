/*
 * Abschluss (SPEC 2, Bildschirm 10), nach "Klarheit und Ruhe" (docs/GESTALTUNG.md): Überschrift nach Stand,
 * eine Doro, dann die Urkunde (Datum, Teamname nur wenn gesetzt, Klasse nur wenn gewählt, Ergebnisse der Gruppe
 * aus Ergebnisse.tsx, Fundstücke als Symbole, Siegel; druckbar)
 * bzw. in "forschen" der Forschungsbericht (Forschungsbericht.tsx). Keine zweite Liste darunter.
 * Darunter genau eine Knopfreihe: Drucken (Hauptknopf), Album, Collage. Das Ende kippt nicht in Verwaltung:
 * "Daten auf diesem Gerät löschen" ist ein unauffälliger Text-Knopf ganz unten und fragt vorher nach.
 * Die Kennzeichnung als Demonstrator steht auf dem Bildschirm nur in der Fußzeile (Urkunde und Bericht im Druck).
 */
import { useId, useRef, useState } from "react";

import { useAltersstufe } from "../app/alter";
import { Erzaehler } from "../app/Erzaehler";
import { href } from "../app/router";
import { Seite } from "../app/Seite";
import { useGewaehlteKlasse } from "../app/seiten/klassenwahlMerken";
import { useT } from "../app/strings";
import { useFortschritt } from "../app/zustand";
import { albrechtsburg } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { ItemSymbol } from "../items";
import { KLASSE_TITEL, zusammenfassen } from "./ablauf";
import { Siegel } from "./Bilder";
import { Ergebnisse } from "./Ergebnisse";
import { Forschungsbericht } from "./Forschungsbericht";
import "./quest.css";
import { useQuestT } from "./strings";

const DATUM = new Intl.DateTimeFormat("de-DE", {
	day: "numeric",
	month: "long",
	year: "numeric",
});

export function FertigSeite() {
	const t = useT();
	const q = useQuestT();
	const sprache = useSprache();
	const forschen = useAltersstufe() === "forschen";
	const id = useId();
	const { fortschritt, datenLoeschen } = useFortschritt();
	const [geloescht, setGeloescht] = useState(false);
	const [rueckfrage, setRueckfrage] = useState(false);
	const loeschKnopfRef = useRef<HTMLButtonElement>(null);
	const frageRef = useRef<HTMLParagraphElement>(null);
	const z = zusammenfassen(albrechtsburg, fortschritt);
	const klasse = useGewaehlteKlasse();
	const ort = textIn(albrechtsburg.ort.name, sprache);
	const [heute] = useState(() => new Date());
	const datum = DATUM.format(heute);

	const fragen = () => {
		setGeloescht(false);
		setRueckfrage(true);
		requestAnimationFrame(() => frageRef.current?.focus());
	};

	const abbrechen = () => {
		setRueckfrage(false);
		requestAnimationFrame(() => loeschKnopfRef.current?.focus());
	};

	const loeschen = () => {
		setRueckfrage(false);
		void datenLoeschen().finally(() => {
			setGeloescht(true);
			loeschKnopfRef.current?.focus();
		});
	};

	const titel =
		z.erledigt === 0
			? q("fertigTitelLeer")
			: z.erledigt < z.gesamt
				? q("fertigTitelTeil")
				: t("fertigTitel");

	const doro =
		z.erledigt === 0
			? q("fertigDoroLeer")
			: z.team
				? q("fertigDoroTeam", { team: z.team })
				: q("fertigDoroOhneTeam");

	return (
		<Seite titel={titel}>
			<Erzaehler
				text={doro}
				stimmung={z.erledigt === 0 ? "denkt" : "freut-sich"}
				klein={forschen}
			/>

			{z.erledigt > 0 && forschen && (
				<>
					<Forschungsbericht
						quest={albrechtsburg}
						z={z}
						fortschritt={fortschritt}
						datum={datum}
						titelId={`${id}-bericht`}
					/>
				</>
			)}

			{z.erledigt > 0 && !forschen && (
				<>
					<section className="urkunde" aria-labelledby={`${id}-urkunde`}>
						<div className="urkunde-innen">
							<h2 id={`${id}-urkunde`} className="urkunde-titel">
								<span className="urkunde-titel-wort">{q("urkundeTitel")}</span>
								<span className="urkunde-fuer">{q("urkundeFuer")}</span>
							</h2>
							<p className="urkunde-bestaetigt">{q("urkundeBestaetigt")}</p>
							<p className="urkunde-team">{z.team ?? q("urkundeOhneName")}</p>
							{klasse && (
								<p className="urkunde-klasse">{t(KLASSE_TITEL[klasse])}</p>
							)}
							<p className="urkunde-satz">
								{z.erledigt === z.gesamt
									? q("urkundeAlles", { gesamt: z.gesamt, ort })
									: q("urkundeTeil", {
											erledigt: z.erledigt,
											gesamt: z.gesamt,
											ort,
										})}
							</p>
							<Ergebnisse
								quest={albrechtsburg}
								fortschritt={fortschritt}
								art="urkunde"
							/>
							<h3 className="urkunde-funde-titel">{q("urkundeFunde")}</h3>
							<ul className="urkunde-funde">
								{albrechtsburg.items.map((item) => {
									const gefunden = fortschritt.items.includes(item.id);
									const name = textIn(item.name, sprache);

									return (
										<li
											key={item.id}
											className={
												gefunden
													? "urkunde-fund"
													: "urkunde-fund urkunde-fund-offen"
											}
										>
											<span className="urkunde-fund-symbol">
												<ItemSymbol
													itemId={item.id}
													gesammelt={gefunden}
													dekorativ
												/>
											</span>
											<span>
												{gefunden
													? name
													: q("urkundeNichtGefunden", { item: name })}
											</span>
										</li>
									);
								})}
							</ul>
							<div className="urkunde-fuss">
								<p className="urkunde-datum">{q("urkundeDatum", { datum })}</p>
								<div className="urkunde-siegel">
									<Siegel />
								</div>
								<p className="urkunde-unterschrift">
									<span className="urkunde-signatur" aria-hidden="true">
										{q("urkundeSignatur")}
									</span>
									<span className="urkunde-unterschrift-name">
										{q("urkundeUnterschrift")}
									</span>
								</p>
							</div>
							<p className="urkunde-kennzeichnung nur-druck">
								{t("kennzeichnung")}
							</p>
						</div>
					</section>
				</>
			)}

			<div className="nicht-drucken">
				<div className="knopf-reihe fertig-knoepfe">
					{z.erledigt > 0 && (
						<button
							type="button"
							className="knopf knopf-akzent"
							onClick={() => {
								window.print();
							}}
						>
							{q(forschen ? "berichtDrucken" : "urkundeDrucken")}
						</button>
					)}
					{z.erledigt === 0 && (
						<a
							className="knopf knopf-primaer knopf-gross"
							href={href({ name: "karte" })}
						>
							{q("zurKarte")}
						</a>
					)}
					{z.items.length > 0 && (
						<>
							<a className="knopf" href={href({ name: "album" })}>
								{q("zumAlbum")}
							</a>
							<a className="knopf" href={href({ name: "collage" })}>
								{q("zurCollage")}
							</a>
						</>
					)}
					{z.erledigt > 0 && z.erledigt < z.gesamt && (
						<a className="knopf" href={href({ name: "karte" })}>
							{q("zurKarte")}
						</a>
					)}
				</div>

				{/* Ganz unten und unauffällig: Daten löschen als Text-Knopf, mit Rückfrage. */}
				<section className="daten-loeschen" aria-labelledby={`${id}-daten`}>
					<h2 id={`${id}-daten`} className="visuell-versteckt">
						{q("datenTitel")}
					</h2>
					{rueckfrage ? (
						<div className="daten-rueckfrage">
							<p ref={frageRef} tabIndex={-1} className="daten-frage">
								<span aria-hidden="true">⚠ </span>
								{q("datenFrage")}
							</p>
							<div className="knopf-reihe">
								<button
									type="button"
									className="knopf knopf-warnung"
									onClick={loeschen}
								>
									{q("datenJa")}
								</button>
								<button type="button" className="knopf" onClick={abbrechen}>
									{q("datenNein")}
								</button>
							</div>
						</div>
					) : (
						<p className="daten-zeile">
							<span>{q("datenHinweis")}</span>{" "}
							<button
								ref={loeschKnopfRef}
								type="button"
								className="station-link-knopf daten-link"
								onClick={fragen}
							>
								{t("datenLoeschen")}
							</button>
						</p>
					)}
					<p className="erfolg" role="status">
						{geloescht ? t("datenGeloescht") : ""}
					</p>
				</section>
			</div>
		</Seite>
	);
}
