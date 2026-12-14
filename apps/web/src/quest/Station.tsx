/*
 * Station (SPEC 2, Bildschirme 4 bis 7), nach "Klarheit und Ruhe" (docs/GESTALTUNG.md): Auf dem Handy beginnt
 * das Minigame im ersten Bildschirm. Darüber nur eine Zeile mit Fundstück und Rolle ("Rolle ändern" klappt auf)
 * und die Anleitung aus den Inhalten: in "entdecken" als kleine Doro-Blase (Doro ist die Anleitung), in "forschen"
 * nur der Satz.
 * Die Minigames rufen onFertig direkt beim Lösen bzw. Abgeben. Dann ersetzt die feste Belohnung aus den Inhalten
 * Zeile und Anleitung: oben kompakt (Symbol, Überschrift mit Namen, ohne Knopf), der Fokus springt auf ihre
 * Überschrift. Darunter bleibt das Ergebnis des Minigames mit dem Lerninhalt stehen (Zeitstrahl, Erklärung) und
 * erst danach kommt der eine Hauptknopf (nächste Station bzw. Abschluss): erst lernen, dann weiter.
 * Mitschnitt nach Anlage 2: E1 beim Öffnen, E2/E9 nach onFertig oder beim Verlassen (siehe mitschnitt.ts).
 */
import { useEffect, useId, useRef, useState } from "react";

import { useAltersstufe } from "../app/alter";
import { Erzaehler } from "../app/Erzaehler";
import { minigameFuerStation } from "../app/registry";
import { href } from "../app/router";
import { Seite } from "../app/Seite";
import { useT } from "../app/strings";
import { TextBlock } from "../app/TextBlock";
import { useFortschritt } from "../app/zustand";
import { itemNachId } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { ItemSymbol } from "../items";
import { naechsteStation } from "./ablauf";
import { Strahlen } from "./Bilder";
import {
	stationAbschliessenMitschnitt,
	stationOeffnen,
	stationVerlassen,
} from "./mitschnitt";
import "./quest.css";
import { RollenKarte } from "./RollenKarte";
import { useQuestT } from "./strings";

import type { Quest, Station } from "../content/types";
import type { MinigameErgebnis } from "../minigames/types";

export function StationSeite({
	quest,
	station,
}: {
	quest: Quest;
	station: Station;
}) {
	const t = useT();
	const q = useQuestT();
	const sprache = useSprache();
	const forschen = useAltersstufe() === "forschen";
	const id = useId();
	const { fortschritt, stationAbschliessen, itemSammeln, ergebnisMerken } =
		useFortschritt();
	const [fertig, setFertig] = useState(false);
	const schonGesammelt = fortschritt.items.includes(station.item);
	const belohnungUeberschriftRef = useRef<HTMLHeadingElement>(null);

	const item = itemNachId(quest, station.item);
	const itemName = item ? textIn(item.name, sprache) : station.item;
	const naechste = naechsteStation(quest, station.nr);
	const anleitung = textIn(station.anleitung, sprache);

	// E1 beim Öffnen, E2 "abgebrochen" beim Verlassen ohne Abschluss. StrictMode-sicher (mitschnitt.ts).
	useEffect(() => {
		stationOeffnen(station.nr);

		return () => {
			stationVerlassen(station.nr);
		};
	}, [station.nr]);

	const beiFertig = ({ ergebnis }: MinigameErgebnis) => {
		if (fertig) {
			return;
		}

		// Ergebnis der Gruppe für Forschungsbericht und Urkunde, nur wenn es zum Typ der Station passt.
		if (ergebnis?.typ === station.typ) {
			ergebnisMerken(station.nr, ergebnis);
		}

		// Feste Belohnung: genau das Fundstück, das in den Inhalten an dieser Station steht.
		stationAbschliessen(station.nr);
		itemSammeln(station.item);
		stationAbschliessenMitschnitt(station.nr);
		setFertig(true);
	};

	/*
	 * Nach dem Minigame springt der Fokus auf den Fund, damit es mit der Tastatur direkt weitergeht.
	 * Der Effekt der Station läuft nach denen des Minigames, der Fund behält also den Fokus.
	 */
	useEffect(() => {
		if (fertig) {
			belohnungUeberschriftRef.current?.focus();
		}
	}, [fertig]);

	return (
		<Seite titel={textIn(station.titel, sprache)}>
			{!fertig && (
				<>
					<RollenKarte station={station}>
						<span className="station-fund">
							<span className="station-fund-symbol">
								<ItemSymbol
									itemId={station.item}
									gesammelt={schonGesammelt}
									dekorativ
								/>
							</span>
							<span>
								{q(schonGesammelt ? "fundSchonDa" : "fundstueck", {
									item: itemName,
								})}
							</span>
						</span>
					</RollenKarte>
					{forschen ? (
						<div className="station-anleitung">
							<TextBlock text={anleitung} />
						</div>
					) : (
						<div className="station-doro">
							<Erzaehler
								text={anleitung}
								stimmung={station.typ === "dilemma" ? "denkt" : "winkt"}
								klein
							/>
						</div>
					)}
				</>
			)}

			<p className="visuell-versteckt" role="status">
				{fertig ? q("belohnungAnsage", { item: itemName }) : ""}
			</p>

			{/* Kompakt: Symbol und Überschrift mit dem Namen. "gefunden" bzw. "gesichert" steht nur hier. */}
			{fertig && (
				<section
					className={`kasten belohnung${forschen ? " belohnung-fund" : ""}`}
					aria-labelledby={`${id}-belohnung`}
				>
					<div className="belohnung-symbol" aria-hidden="true">
						{!forschen && (
							<span className="belohnung-licht">
								<Strahlen />
							</span>
						)}
						<span className="belohnung-item">
							<ItemSymbol itemId={station.item} dekorativ />
						</span>
					</div>
					<h2
						id={`${id}-belohnung`}
						ref={belohnungUeberschriftRef}
						tabIndex={-1}
					>
						<span className="belohnung-titel">
							{forschen ? q("fundGesichert") : t("belohnungTitel")}
						</span>{" "}
						<span className="belohnung-name">{itemName}</span>
					</h2>
				</section>
			)}

			{/* Nach dem Ende bleibt das Ergebnis des Minigames mit dem Lerninhalt unter dem Fund stehen. */}
			<div
				className={`minigame${fertig ? " minigame-ergebnis" : ""}`}
				role={fertig ? "region" : undefined}
				aria-label={fertig ? q("eureLoesung") : undefined}
			>
				{minigameFuerStation(station, sprache, beiFertig)}
			</div>

			{/* Der eine Hauptknopf steht am Ende, nach dem Lerninhalt. */}
			{fertig && (
				<div className="knopf-reihe station-weiter">
					<a
						className="knopf knopf-akzent knopf-gross"
						href={
							naechste
								? href({ name: "station", ortId: quest.id, nr: naechste.nr })
								: href({ name: "fertig" })
						}
					>
						{naechste
							? q("weiterZuStation", { nr: naechste.nr })
							: t("zumAbschluss")}
					</a>
					<a className="knopf" href={href({ name: "album" })}>
						{t("insAlbum")}
					</a>
				</div>
			)}
		</Seite>
	);
}
