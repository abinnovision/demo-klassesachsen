/*
 * Minigame Schätzfrage (SPEC 3.2): Regler als Zeitstrahl mit Burg als Knopf, Zahlenfeld, Abgeben,
 * Rückmeldung in Worten, Auflösung mit Schätzung und Lösung nebeneinander auf dem Zeitstrahl.
 * Bedienung bleibt der native Regler (input type=range) und das Zahlenfeld; die Gestaltung ist nur CSS.
 * Darstellung "forschen" (Klasse 6 bis 8): schlichter Regler ohne Burg, Rückmeldung mit Abweichung und Maßstab.
 * Ruhe: Die Frage ist die Überschrift, "Hilfe" steht als kleiner Knopf in der Fragekarte. Nach "Abgeben" ersetzt
 * eine Ergebnis-Karte (Rückmeldung, Auflösung, Erklärung) Frage und Eingabe und onFertig folgt sofort (kein eigenes
 * "Weiter"): Die Station zeigt den Fund oben und setzt den Fokus darauf, die Ergebnis-Karte mit der Erklärung
 * steht darunter, "Weiter" erst danach. "Abgeben" haftet wie "Prüfen" im Puzzle am unteren Rand.
 */
import { useEffect, useId, useRef, useState } from "react";

import { VorlesenKnopf } from "../../a11y/Vorlesen";
import { useAltersstufe } from "../../app/alter";
import { Erzaehler } from "../../app/Erzaehler";
import { uebersetze } from "../../app/strings";
import { TextBlock } from "../../app/TextBlock";
import { schaetzfrageBeobachter } from "../beobachtung";
import "../gemeinsam.css";
import { useMinigameHilfe } from "../Hilfe";
import {
	anteil,
	bewerte,
	leseEingabe,
	marken,
	normalisiere,
	zahlText,
} from "./bewertung";
import "./schaetzfrage.css";
import { ts } from "./strings";

import type { Stimmung } from "../../app/Erzaehler";
import type { SchaetzfrageConfig } from "../../content/types";
import type { MinigameProps } from "../types";
import type { Bewertung, Stufe } from "./bewertung";
import type { SchaetzfrageSchluessel } from "./strings";
import type { CSSProperties, SubmitEvent } from "react";

/** Wartezeit, bis ein neuer Wert angesagt wird (damit Pfeiltasten am Regler die Ansage nicht überladen). */
const ANSAGE_VERZOEGERUNG_MS = 700;

const STUFEN_SCHLUESSEL = {
	ganz_nah: "ganzNah",
	nah_dran: "nahDran",
	weit_weg: "nochWeitWeg",
} as const satisfies Record<Stufe, string>;

/** Sachliche Stufen für die Darstellung "forschen". */
const STUFEN_FORSCHEN = {
	ganz_nah: "stufeGanzNah",
	nah_dran: "stufeNahDran",
	weit_weg: "stufeWeitWeg",
} as const satisfies Record<Stufe, SchaetzfrageSchluessel>;

function doroReaktion(b: Bewertung): {
	text: SchaetzfrageSchluessel;
	stimmung: Stimmung;
} {
	if (b.abstand === 0) {
		return { text: "doroGenau", stimmung: "staunt" };
	}

	if (b.stufe === "ganz_nah") {
		return { text: "doroGanzNah", stimmung: "freut-sich" };
	}

	if (b.stufe === "nah_dran") {
		return { text: "doroNahDran", stimmung: "freut-sich" };
	}

	return { text: "doroWeitWeg", stimmung: "winkt" };
}

/** Lage auf dem Zeitstrahl als CSS-Variable (0 bis 1). */
const lage = (p: number): CSSProperties => ({ "--p": p });

export default function Schaetzfrage({
	config,
	sprache,
	onFertig,
}: MinigameProps<SchaetzfrageConfig>) {
	const id = useId();
	const alter = useAltersstufe();
	const forschen = alter === "forschen";
	const st = (
		schluessel: SchaetzfrageSchluessel,
		werte?: Parameters<typeof ts>[0]["werte"],
	) => ts({ schluessel, sprache, werte, alter });
	const startWert = normalisiere(config.start, config);
	const [wert, setWert] = useState(startWert);
	const [eingabe, setEingabe] = useState(String(startWert));
	const [ansage, setAnsage] = useState("");
	const [bewertung, setBewertung] = useState<Bewertung | null>(null);
	const [fertig, setFertig] = useState(false);
	const [beobachter] = useState(() => schaetzfrageBeobachter());
	const zuletztAngesagtRef = useRef(startWert);
	const hilfeTeile = useMinigameHilfe({
		sprache,
		tipp: st("tipp"),
		soGehts: st("soGehts"),
		onOeffnen: () => {
			beobachter.hilfe("hilfe-text");
		},
	});

	const einheitText = config.einheit?.trim();
	const einheit = einheitText === "" ? undefined : einheitText;
	const ganzzahlig =
		Number.isInteger(config.schritt) && Number.isInteger(config.min);
	const skala = marken(config);

	// Wert entprellt ansagen, nur bis zur Abgabe und nur wenn er sich geändert hat.
	useEffect(() => {
		if (bewertung) {
			return;
		}

		if (wert === zuletztAngesagtRef.current) {
			return;
		}

		const zeitgeber = window.setTimeout(() => {
			zuletztAngesagtRef.current = wert;
			setAnsage(st("ansageWert", { wert: zahlText(wert, einheit) }));
		}, ANSAGE_VERZOEGERUNG_MS);

		return () => {
			window.clearTimeout(zeitgeber);
		};
		// st hängt nur von Sprache und Darstellung ab.
		// eslint-disable-next-line react-hooks/exhaustive-deps, @eslint-react/exhaustive-deps
	}, [wert, bewertung, sprache, alter, einheit]);

	// Beim Verlassen eine noch nicht gemeldete Eingabe melden.
	useEffect(
		() => () => {
			beobachter.beenden();
		},
		[beobachter],
	);

	const reglerGeaendert = (text: string) => {
		const neu = normalisiere(Number(text), config);
		if (neu !== wert) {
			beobachter.geaendert("regler");
		}

		setWert(neu);
		setEingabe(String(neu));
	};

	// Beim Tippen Zwischenzustände (leer, "14") stehen lassen; der Regler folgt nur gültigen Werten.
	const feldGeaendert = (text: string) => {
		setEingabe(text);
		const zahl = leseEingabe(text);
		if (zahl !== null && zahl >= config.min && zahl <= config.max) {
			const neu = normalisiere(zahl, config);
			if (neu !== wert) {
				beobachter.geaendert("zahlenfeld");
			}

			setWert(neu);
		}
	};

	/** Übernimmt den Text im Zahlenfeld: klemmen und runden, bei leerem Feld den letzten Wert behalten. */
	const feldUebernehmen = (): number => {
		const zahl = leseEingabe(eingabe);
		const neu = zahl === null ? wert : normalisiere(zahl, config);
		if (neu !== wert) {
			beobachter.geaendert("zahlenfeld");
		}

		setWert(neu);
		setEingabe(String(neu));

		return neu;
	};

	const abgeben = (ereignis: SubmitEvent<HTMLFormElement>) => {
		ereignis.preventDefault();
		const ergebnis = bewerte(feldUebernehmen(), config);
		beobachter.abgegeben(ergebnis.stufe === "ganz_nah");
		setBewertung(ergebnis);
		setAnsage(`${stufenText(ergebnis)} ${abstandText(ergebnis)}`);
		// Abgegeben heißt fertig: Die Station zeigt sofort den Fund, das Ergebnis bleibt darunter stehen.
		if (!fertig) {
			setFertig(true);
			onFertig({ geloest: true, punkte: ergebnis.punkte });
		}
	};

	const stufenText = (b: Bewertung) => {
		if (b.abstand === 0) {
			return st("genauGetroffen");
		}

		return forschen
			? st(STUFEN_FORSCHEN[b.stufe])
			: uebersetze(STUFEN_SCHLUESSEL[b.stufe], sprache);
	};

	/** Abstand mit Einheit. Ohne Einheit aus den Inhalten ist es eine Jahreszahl-Frage: "29 Jahre". */
	const abstandMitEinheit = (abstand: number) =>
		einheit
			? zahlText(abstand, einheit)
			: st(abstand === 1 ? "jahr" : "jahre", { anzahl: zahlText(abstand) });

	const abstandText = (b: Bewertung) =>
		b.abstand === 0
			? st("getroffen", { schaetzung: zahlText(b.schaetzung, einheit) })
			: st("abstand", {
					schaetzung: zahlText(b.schaetzung, einheit),
					loesung: zahlText(config.loesung, einheit),
					abstand: abstandMitEinheit(b.abstand),
				});

	const idLabel = `${id}-label`;
	const idRegler = `${id}-regler`;
	const idBereich = `${id}-bereich`;
	const idErgebnis = `${id}-ergebnis`;

	/** Beschriftete Marken unter dem Strahl (Schmuck, die Werte stehen auch im Text). */
	const skalaMarken = (
		<div className="schaetzfrage-marken" aria-hidden="true">
			{skala.map((m, i) => (
				<span key={m}>
					<span
						className="schaetzfrage-strich"
						style={lage(anteil(m, config))}
					/>
					<span
						className={`schaetzfrage-marke${i === 0 || i === skala.length - 1 ? " schaetzfrage-marke-rand" : ""}`}
						style={lage(anteil(m, config))}
					>
						{zahlText(m)}
					</span>
				</span>
			))}
		</div>
	);

	const reaktion = bewertung ? doroReaktion(bewertung) : null;

	return (
		<div
			className="schaetzfrage"
			data-minigame="schaetzfrage"
			data-fertig={fertig ? "ja" : undefined}
		>
			{!bewertung && (
				<>
					<form className="schaetzfrage-form" noValidate onSubmit={abgeben}>
						<div className="schaetzfrage-fragekarte minigame-kopf">
							<div className="textblock">
								<h2 className="schaetzfrage-frage">{config.frage[sprache]}</h2>
								<VorlesenKnopf text={config.frage[sprache]} />
							</div>
							{hilfeTeile.knopf}
						</div>
						{hilfeTeile.inhalt}
						<div className="feld schaetzfrage-feld">
							<div className="schaetzfrage-kopf">
								<label id={idLabel} htmlFor={idRegler}>
									{st("eureSchaetzung")}
								</label>
								<div className="schaetzfrage-zahl-rahmen">
									<input
										className="eingabe schaetzfrage-zahl"
										type="number"
										inputMode={ganzzahlig ? "numeric" : "decimal"}
										min={config.min}
										max={config.max}
										step={config.schritt}
										value={eingabe}
										aria-labelledby={idLabel}
										aria-describedby={idBereich}
										onChange={(e) => {
											feldGeaendert(e.target.value);
										}}
										onBlur={feldUebernehmen}
									/>
									{einheit && <span aria-hidden="true">{einheit}</span>}
								</div>
							</div>
							<div className="schaetzfrage-zeitstrahl">
								<input
									id={idRegler}
									className="schaetzfrage-regler"
									type="range"
									min={config.min}
									max={config.max}
									step={config.schritt}
									value={wert}
									aria-valuetext={zahlText(wert, einheit)}
									aria-describedby={idBereich}
									onChange={(e) => {
										reglerGeaendert(e.target.value);
									}}
								/>
								{skalaMarken}
							</div>
							{/* Die Skala zeigt den Bereich schon; der Satz ist für Screenreader. */}
							<span id={idBereich} className="visuell-versteckt">
								{st("bereich", {
									min: zahlText(config.min, einheit),
									max: zahlText(config.max, einheit),
								})}
							</span>
						</div>
						{/* Haftet wie "Prüfen" im Puzzle am unteren Rand, solange die Frage zu sehen ist (nicht bei großer Schrift). */}
						<div className="knopf-reihe schaetzfrage-abgeben-leiste">
							<button type="submit" className="knopf knopf-akzent knopf-gross">
								{uebersetze("abgeben", sprache)}
							</button>
						</div>
					</form>
				</>
			)}

			{bewertung && reaktion && (
				<section
					className={`kasten schaetzfrage-ergebnis stufe-${bewertung.stufe}`}
					aria-labelledby={idErgebnis}
				>
					<h2 id={idErgebnis} className="schaetzfrage-stufe">
						{stufenText(bewertung)}
					</h2>
					{!forschen && (
						<Erzaehler
							klein
							stimmung={reaktion.stimmung}
							text={st(reaktion.text)}
						/>
					)}
					{/* Schätzung und Lösung auf dem Zeitstrahl; Schmuck, denn der Satz darunter nennt beide Werte. */}
					<div className="schaetzfrage-vergleich" aria-hidden="true">
						<div
							className="schaetzfrage-pin schaetzfrage-pin-schaetzung"
							style={lage(anteil(bewertung.schaetzung, config))}
						>
							<span className="schaetzfrage-pin-text">
								{st("markeSchaetzung", {
									wert: zahlText(bewertung.schaetzung, einheit),
								})}
							</span>
						</div>
						<div className="schaetzfrage-strahl" />
						<div
							className="schaetzfrage-pin schaetzfrage-pin-loesung"
							style={lage(anteil(config.loesung, config))}
						>
							<span className="schaetzfrage-pin-text">
								{st("markeLoesung", {
									wert: zahlText(config.loesung, einheit),
								})}
							</span>
						</div>
						{skalaMarken}
					</div>
					<p className="schaetzfrage-abstand">{abstandText(bewertung)}</p>
					{forschen && (
						<p className="feld-hilfe schaetzfrage-massstab">
							{st("toleranz", {
								ganzNah: abstandMitEinheit(config.stufen.ganz_nah),
								nahDran: abstandMitEinheit(config.stufen.nah_dran),
							})}
						</p>
					)}
					<TextBlock text={config.erklaerung[sprache]} />
				</section>
			)}

			<p className="visuell-versteckt" role="status">
				{ansage}
			</p>
		</div>
	);
}
