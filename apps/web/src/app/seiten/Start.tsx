import { useEffect, useId, useState } from "react";

import { albrechtsburg } from "../../content/quest";
import { useText } from "../../content/useText";
import { useAltersstufe } from "../alter";
import { Schnellschalter } from "../Einstellungen";
import { Erzaehler } from "../Erzaehler";
import { BurgUeberDerElbe } from "../illustrationen/BurgUeberDerElbe";
import { Symbol } from "../illustrationen/Symbol";
import { Kennzeichnung } from "../Kennzeichnung";
import { href } from "../router";
import { Seite } from "../Seite";
import {
	TEAMNAMEN_VORSCHLAEGE,
	TEAMNAMEN_VORSCHLAEGE_FORSCHEN,
	useT,
} from "../strings";
import { useFortschritt } from "../zustand";
import { Klassenwahl } from "./Klassenwahl";
import { klasseGewaehltLesen, klasseGewaehltMerken } from "./klassenwahlMerken";
import "./start.css";

/** Nächster Namensvorschlag aus der Liste; ein Name, der nicht darin steht, beginnt wieder vorn. */
export function naechsterVorschlag(
	aktuell: string,
	liste: readonly string[] = TEAMNAMEN_VORSCHLAEGE,
): string {
	const i = liste.indexOf(aktuell);

	return liste[(i + 1) % liste.length] ?? "";
}

/**
 * Startseite, auf dem Handy möglichst in einem Bildschirm (GESTALTUNG.md, Klarheit und Ruhe):
 * flaches Titelbild, Überschrift, Kennzeichnung, Schnellschalter Vorlesen und einfache Sprache,
 * Klassenwahl, Teamname mit Datenschutz in einer Zeile, Hauptknopf.
 * Vor der Klassenwahl ist die Seite neutral: ruhiges Titelbild, keine Doro, keine Klasse angehakt.
 * "Los geht's" bleibt trotzdem bedienbar (dann gilt "entdecken"), kein gesperrter Hauptknopf. Erst nach der Wahl
 * "Klasse 4 und 5" begrüßt Doro (klein, unter der Klassenwahl) und sitzt auf der Zinne im Bild.
 * "forschen" (Klasse 6 bis 8): ruhiges Bild mit Dachzeile, ohne Doro; die Dachzeile nennt Ort und Stationen.
 * Hoher Kontrast, Vorlese-Tempo und Darstellung stehen im Einstellungsmenü der Kopfzeile.
 */
export function StartSeite() {
	const t = useT();
	const id = useId();
	const forschen = useAltersstufe() === "forschen";
	const ortName = useText(albrechtsburg.ort.name);
	const { fortschritt, setzeTeamname } = useFortschritt();
	const [ansage, setAnsage] = useState("");
	const anzahl = albrechtsburg.stationen.length;
	/*
	 * Hat das Team die Klasse schon gewählt? "forschen" ist immer eine Wahl (Standard ist "entdecken").
	 * Gleiche Regel wie gewaehlteKlasse() in klassenwahlMerken.ts (Urkunde, Bericht, Lehrkräfte-Ansicht).
	 */
	const [gewaehlt, setGewaehlt] = useState(klasseGewaehltLesen);
	const klasseGewaehlt = gewaehlt || forschen;
	const mitDoro = klasseGewaehlt && !forschen;

	useEffect(() => {
		if (forschen) {
			klasseGewaehltMerken();
		}
	}, [forschen]);

	const beiKlassenwahl = () => {
		klasseGewaehltMerken();
		setGewaehlt(true);
	};

	const vorschlagen = () => {
		const name = naechsterVorschlag(
			fortschritt.teamname,
			forschen ? TEAMNAMEN_VORSCHLAEGE_FORSCHEN : TEAMNAMEN_VORSCHLAEGE,
		);
		setzeTeamname(name);
		setAnsage(t("namenVorgeschlagen", { name }));
	};

	return (
		<Seite
			titel={t("startTitel")}
			titelbild={
				<>
					<div
						className={`start-titelbild${forschen ? " start-titelbild-ruhig" : ""}`}
					>
						<BurgUeberDerElbe ruhig={!mitDoro} flach />
					</div>
					{forschen && (
						<p className="start-dachzeile">
							{t("startDachzeile", { ort: ortName, anzahl })}
						</p>
					)}
				</>
			}
		>
			<Kennzeichnung kompakt />
			<Schnellschalter />

			<Klassenwahl gewaehlt={klasseGewaehlt} onGewaehlt={beiKlassenwahl} />

			{mitDoro && (
				<Erzaehler text={t("startDoroHallo")} stimmung="winkt" klein />
			)}

			<div className="feld start-team">
				<label htmlFor={`${id}-team`}>{t("teamname")}</label>
				<div className="start-team-zeile">
					<input
						id={`${id}-team`}
						className="eingabe start-team-eingabe"
						type="text"
						autoComplete="off"
						maxLength={40}
						aria-describedby={`${id}-datenschutz`}
						value={fortschritt.teamname}
						onChange={(e) => {
							setzeTeamname(e.currentTarget.value);
						}}
					/>
					<button
						type="button"
						className="knopf start-vorschlag"
						onClick={vorschlagen}
					>
						<Symbol name="wuerfel" className="start-vorschlag-symbol" />
						{t("namenVorschlagen")}
					</button>
				</div>
				<p className="start-datenschutz" id={`${id}-datenschutz`}>
					<span className="start-datenschutz-symbol">
						<Symbol name="schloss" />
					</span>
					{t("datenschutzHinweis")}
				</p>
				<p className="visuell-versteckt" aria-live="polite">
					{ansage}
				</p>
			</div>

			<p className="start-los">
				<a
					className="knopf knopf-akzent knopf-gross start-los-knopf"
					href={href({ name: "karte" })}
				>
					{t("losGehts")}
					<Symbol name="pfeil" className="start-los-pfeil" />
				</a>
			</p>
		</Seite>
	);
}
