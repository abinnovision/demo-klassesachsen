/*
 * Fundstück und Rolle an der Station in einer Zeile: "Fundstück: Sanduhr, Wer tippt: Protokoll" (je mit Symbol) und ein kleiner
 * Link-Knopf "Rolle ändern", der die Auswahl aufklappt (aria-expanded). Das Fundstück kommt als `children` von der
 * Station. Rollen sind Positionen, keine Personen (keine Namen, Anlage 2, G1).
 * Vorgeschlagen ist die Rolle, die an dieser Station an der Reihe ist (Rotation, teamrollen.ts);
 * die Wahl ist freiwillig, "ohne Rollen" ist möglich. Die gewählte Rolle geht in den Mitschnitt (setzeRolle).
 */
import { useEffect, useId, useState } from "react";

import { setzeRolle } from "../app/ereignisse";
import { RollenSymbol } from "./Bilder";
import { useQuestT } from "./strings";
import {
	ROLLEN,
	ROLLEN_AUFGABE,
	ROLLEN_NAME,
	rolleAmGeraet,
} from "./teamrollen";

import type { Station } from "../content/types";
import type { Rolle } from "./teamrollen";
import type { ReactNode } from "react";

type Wahl = Rolle | "ohne";

export function RollenKarte({
	station,
	children,
}: {
	station: Station;
	children?: ReactNode;
}) {
	const q = useQuestT();
	const id = useId();
	const [wahl, setWahl] = useState<Wahl>(() => rolleAmGeraet(station.nr));
	const [offen, setOffen] = useState(false);

	// Rolle für den Mitschnitt (E7) setzen; beim Verlassen der Station wieder "ohne Rolle".
	useEffect(() => {
		setzeRolle(wahl === "ohne" ? null : wahl);
	}, [wahl]);
	useEffect(
		() => () => {
			setzeRolle(null);
		},
		[],
	);

	return (
		<div className="rollen">
			<div className="station-zeile">
				{children}
				{/* Das Symbol der Rolle trennt sichtbar vom Fundstück; es bleibt beim Umbruch beim Text. */}
				<span className="rollen-stand">
					{wahl !== "ohne" && (
						<span className="rolle-symbol">
							<RollenSymbol rolle={wahl} />
						</span>
					)}
					<span>
						{wahl === "ohne"
							? q("rollenAus")
							: q("rollenZeile", { rolle: q(ROLLEN_NAME[wahl]) })}
					</span>
				</span>
				<button
					type="button"
					className="station-link-knopf rollen-aendern"
					aria-expanded={offen}
					aria-controls={`${id}-wahl`}
					onClick={() => {
						setOffen(!offen);
					}}
				>
					{q("rollenAendern")}
				</button>
			</div>

			<div id={`${id}-wahl`} className="rollen-auswahl" hidden={!offen}>
				<p className="rollen-hinweis">{q("rollenHinweis")}</p>
				<fieldset className="rollen-wahl">
					<legend>{q("werTippt")}</legend>
					<div className="rollen-liste">
						{ROLLEN.map((rolle) => {
							const eingabeId = `${id}-${rolle}`;
							const gewaehlt = wahl === rolle;

							return (
								<div
									key={rolle}
									className={`rolle${gewaehlt ? " rolle-gewaehlt" : ""}`}
								>
									<input
										id={eingabeId}
										type="radio"
										name={`${id}-rolle`}
										value={rolle}
										checked={gewaehlt}
										onChange={() => {
											setWahl(rolle);
										}}
										aria-describedby={`${eingabeId}-aufgabe`}
									/>
									<label htmlFor={eingabeId} className="rolle-name">
										<span className="rolle-symbol">
											<RollenSymbol rolle={rolle} />
										</span>
										<span className="rolle-name-text">
											{q(ROLLEN_NAME[rolle])}
										</span>
										{gewaehlt && (
											<span className="rolle-am-geraet" aria-hidden="true">
												{q("amGeraet")}
											</span>
										)}
									</label>
									<p id={`${eingabeId}-aufgabe`} className="rolle-aufgabe">
										{q(ROLLEN_AUFGABE[station.typ][rolle])}
									</p>
								</div>
							);
						})}
					</div>
					<div className="rolle-ohne">
						<input
							id={`${id}-ohne`}
							type="radio"
							name={`${id}-rolle`}
							value="ohne"
							checked={wahl === "ohne"}
							onChange={() => {
								setWahl("ohne");
							}}
						/>
						<label htmlFor={`${id}-ohne`}>{q("ohneRollen")}</label>
					</div>
				</fieldset>
			</div>
		</div>
	);
}
