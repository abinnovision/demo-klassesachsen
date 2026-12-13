import { useId, useState } from "react";

import { DohleFormen } from "../Erzaehler";
import { Symbol } from "../illustrationen/Symbol";
import { useT } from "../strings";
import { useEinstellungen } from "../zustand";

import type { Altersstufe } from "../alter";
import type { StringSchluessel } from "../strings";

const STUFEN: {
	stufe: Altersstufe;
	titel: StringSchluessel;
	art: StringSchluessel;
}[] = [
	{ stufe: "entdecken", titel: "klasseKleinTitel", art: "klasseKleinArt" },
	{ stufe: "forschen", titel: "klasseGrossTitel", art: "klasseGrossArt" },
];

/**
 * Erster Schritt auf der Startseite: "Welche Klasse seid ihr?" (LV 4.2, altersgerecht für Klasse 4 bis 8).
 * Zwei kompakte Karten (Bild, Klasse, Darstellung), technisch eine Gruppe echter Optionsfelder;
 * die ganze Karte ist Klickfläche. Die Erklärung der Darstellungen steht im Einstellungsmenü.
 * Die Wahl wirkt sofort (Darstellung "entdecken" oder "forschen") und wird angesagt.
 * Beim ersten Start (`gewaehlt` falsch) ist keine Karte angehakt, damit kein Team unbemerkt in einer
 * Darstellung landet; bis zur Wahl gilt still die Grundeinstellung "entdecken". Eine Wahl bleibt gemerkt.
 */
export function Klassenwahl({
	gewaehlt: schonGewaehlt,
	onGewaehlt,
}: {
	gewaehlt: boolean;
	onGewaehlt?: () => void;
}) {
	const t = useT();
	const id = useId();
	const { einstellungen, aendereEinstellungen } = useEinstellungen();
	const [ansage, setAnsage] = useState("");

	const waehle = (stufe: Altersstufe, titel: StringSchluessel) => {
		aendereEinstellungen({ altersstufe: stufe });
		onGewaehlt?.();
		setAnsage(t("ansageDarstellung", { klasse: t(titel) }));
	};

	return (
		<section
			className="start-abschnitt klassenwahl"
			aria-labelledby={`${id}-titel`}
		>
			<h2 className="start-abschnitt-titel" id={`${id}-titel`}>
				{t("klassenwahlTitel")}
			</h2>
			<div
				className="klassenwahl-karten"
				role="radiogroup"
				aria-labelledby={`${id}-titel`}
			>
				{STUFEN.map((s) => {
					const gewaehlt =
						schonGewaehlt && einstellungen.altersstufe === s.stufe;

					return (
						<div
							className={`klassenwahl-karte klassenwahl-${s.stufe}${gewaehlt ? " klassenwahl-gewaehlt" : ""}`}
							key={s.stufe}
						>
							<span className="klassenwahl-texte">
								<label
									className="klassenwahl-titel"
									htmlFor={`${id}-${s.stufe}`}
								>
									{t(s.titel)}
								</label>
								<span className="klassenwahl-art" id={`${id}-${s.stufe}-text`}>
									<span className="klassenwahl-bild">
										{s.stufe === "entdecken" ? (
											<svg
												viewBox="0 0 120 120"
												aria-hidden="true"
												focusable="false"
											>
												<DohleFormen stimmung="freut-sich" />
											</svg>
										) : (
											<Symbol name="lupe" />
										)}
									</span>
									{t(s.art)}
								</span>
							</span>
							<input
								type="radio"
								className="klassenwahl-eingabe"
								id={`${id}-${s.stufe}`}
								name={`${id}-stufe`}
								value={s.stufe}
								checked={gewaehlt}
								aria-describedby={`${id}-${s.stufe}-text`}
								onChange={() => {
									waehle(s.stufe, s.titel);
								}}
							/>
						</div>
					);
				})}
			</div>
			<p className="visuell-versteckt" aria-live="polite">
				{ansage}
			</p>
		</section>
	);
}
