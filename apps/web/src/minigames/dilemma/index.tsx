/*
 * Minigame Dilemma (SPEC 3.3): Lage als Szene, zwei illustrierte Entscheidungskarten, Folge, Gegenposition,
 * Nachdenkfrage. Freiwillige Abstimmung im Team (Handzeichen zählen, nur Anzahlen, keine Namen).
 * Kein Richtig oder Falsch, keine Wertung in Farbe oder Wort. Die Wahl bleibt bis zum letzten Schritt änderbar.
 * Darstellung "forschen" (Klasse 6 bis 8): kleinere Szene, Karten ohne Bilder, sachliche Texte und zusätzlich
 * die Begründung (Taxonomie-Stufe "Beurteilen/Sich positionieren"): Nach Entscheidung und Gegenposition wählt
 * das Team aus vorgegebenen Gründen (begruendungen.ts) den wichtigsten und gibt ihn ab.
 * Ruhe: Schritt für Schritt. Die Lage steht ganz da (Bild klein daneben), denn erst Händler und Geld machen den
 * Konflikt; die erste Karte steht trotzdem im ersten Bildschirm (390 x 844). Nach der Wahl stehen Lage und Wahl nur noch
 * kurz oben ("Eure Wahl: ..."), frühere Schritte sind eingeklappt, nur der aktuelle Schritt steht in voller Länge da.
 * Fokus auf seine Überschrift.
 * Ablauf: "Das passiert" -> "Die andere Seite" mit der Frage zum Nachdenken -> "Wir haben darüber geredet"
 * (in "forschen": Begründung abgeben) -> onFertig. Erst nach dem Gespräch zeigt die Station den Fund und "Weiter".
 * Am Ende bleibt die Frage zum Nachdenken offen als Schlusskarte stehen (in "entdecken" stellt Doro sie),
 * die übrigen Schritte sind darüber eingeklappt.
 */
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { useAltersstufe } from "../../app/alter";
import { Erzaehler } from "../../app/Erzaehler";
import { uebersetze } from "../../app/strings";
import { TextBlock } from "../../app/TextBlock";
import { dilemmaBeobachter } from "../beobachtung";
import "../gemeinsam.css";
import { useMinigameHilfe } from "../Hilfe";
import { begruendungenFuer } from "./begruendungen";
import { OptionBild, WerkstattSzene } from "./Bilder";
import "./dilemma.css";
import {
	abstimmungsStand,
	andereSeiteZeigen,
	ansageAndereSeite,
	ansageFolge,
	anzahl,
	begruenden,
	entscheidungNachAbstimmung,
	gewaehlteOption,
	kannBegruenden,
	kannWeiter,
	ohnePunkt,
	standText,
	START,
	stimmeAendern,
	waehlen,
} from "./logik";
import { dt } from "./strings";

import type { Werte } from "../../app/strings";
import type {
	DilemmaConfig,
	DilemmaOption,
	Sprache,
} from "../../content/types";
import type { EntscheidungsArt } from "../beobachtung";
import type { MinigameProps } from "../types";
import type { Begruendung } from "./begruendungen";
import type { DilemmaZustand, Stimmen } from "./logik";
import type { DilemmaSchluessel } from "./strings";
import type { ReactElement, ReactNode } from "react";

const NACH_ABSTIMMUNG_TEXT: Record<EntscheidungsArt, DilemmaSchluessel> = {
	"entscheidung-mehrheit": "nachAbstimmungMehrheit",
	"entscheidung-gegen-mehrheit": "nachAbstimmungGegen",
	"entscheidung-gleichstand": "nachAbstimmungGleich",
};

/** Stand der Abstimmung im Moment der Entscheidung, für die Rückmeldung unter der Folge. */
interface AbstimmungBeiWahl {
	stand: string;
	art: EntscheidungsArt;
}

/** Welcher Schritt gerade in voller Länge steht; der andere ist (wenn schon gesehen) oben eingeklappt. */
type Aktuell = "folge" | "andere";

/** Haken neben "Eure Wahl" (Schmuck, das Wort steht daneben). */
function SymbolHaken() {
	return (
		<svg viewBox="0 0 16 16" width="16" height="16" focusable="false">
			<path
				d="M2.5 8.5l3.5 3.5 7.5-8"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

/** Erhobene Hand, Symbol für Handzeichen (immer neben Text). */
function SymbolHand() {
	return (
		<svg
			className="dilemma-hand"
			viewBox="0 0 24 24"
			aria-hidden="true"
			focusable="false"
		>
			<path
				d="M8 21c-2-1.5-3.5-4-4-6.5-.3-1.4.9-2.1 1.8-1.2L8 15.5V5.5a1.4 1.4 0 0 1 2.8 0V11V3.8a1.4 1.4 0 0 1 2.8 0V11V4.8a1.4 1.4 0 0 1 2.8 0V11V7a1.4 1.4 0 0 1 2.8 0v7.5c0 3.5-2 5.6-4 6.5z"
				fill="var(--farbe-hinweis-hell)"
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinejoin="round"
				strokeLinecap="round"
			/>
		</svg>
	);
}

type DilemmaText = (schluessel: DilemmaSchluessel, werte?: Werte) => string;

/** Satz zum Ergebnis der Abstimmung, die zur Wahl geführt hat. */
function abstimmungErgebnis(beiWahl: AbstimmungBeiWahl, d: DilemmaText) {
	return (
		<p className="dilemma-abstimmung-ergebnis">
			{beiWahl.stand} {d(NACH_ABSTIMMUNG_TEXT[beiWahl.art])}
		</p>
	);
}

/**
 * Schlusskarte: Die Frage zum Nachdenken bleibt offen stehen, damit das Gespräch weitergeht.
 * In "entdecken" stellt Doro sie (die Anleitung der Station ist dann weg, also nur eine Blase),
 * in "forschen" steht sie sachlich als Karte. Danach kommt nur noch "Weiter" der Station.
 */
function schlusskarte({
	id,
	forschen,
	d,
	frage,
}: {
	id: string;
	forschen: boolean;
	d: DilemmaText;
	frage: string;
}) {
	return (
		<section className="dilemma-schluss" aria-labelledby={`${id}-schluss`}>
			<h2
				id={`${id}-schluss`}
				className={forschen ? "dilemma-schluss-titel" : "visuell-versteckt"}
			>
				{d("nachdenkenTitel")}
			</h2>
			{forschen ? (
				<TextBlock text={frage} />
			) : (
				<Erzaehler
					klein
					stimmung="denkt"
					text={d("nachdenkenDoro", { frage })}
				/>
			)}
		</section>
	);
}

/** Rückblick nach der Wahl: gewählter Grund, Folge und Gegenposition, sobald sie gelesen sind. */
function rueckblick({
	d,
	sprache,
	config,
	option,
	grund,
	beendet,
	aktuell,
	andereSeiteOffen,
	abstimmungSatz,
}: {
	d: DilemmaText;
	sprache: Sprache;
	config: DilemmaConfig;
	option: DilemmaOption;
	grund: Begruendung | undefined;
	beendet: boolean;
	aktuell: Aktuell;
	andereSeiteOffen: boolean;
	abstimmungSatz: ReactNode;
}) {
	return (
		<>
			{beendet && grund && (
				<p className="dilemma-wahl-kurz">
					<span className="dilemma-etikett">{d("grundKurz")}</span>{" "}
					<strong>{grund.text[sprache]}</strong>
				</p>
			)}
			{(aktuell === "andere" || beendet) && (
				<details className="dilemma-kurz">
					<summary>{d("folgeTitel")}</summary>
					<TextBlock text={option.folge[sprache]} />
					{abstimmungSatz}
				</details>
			)}
			{andereSeiteOffen && (aktuell === "folge" || beendet) && (
				<details className="dilemma-kurz">
					<summary>{d("andereSeiteTitel")}</summary>
					<TextBlock text={config.gegenposition[sprache]} />
				</details>
			)}
		</>
	);
}

export default function Dilemma({
	config,
	sprache,
	onFertig,
}: MinigameProps<DilemmaConfig>) {
	const t = (schluessel: Parameters<typeof uebersetze>[0]) =>
		uebersetze(schluessel, sprache);
	const alter = useAltersstufe();
	const forschen = alter === "forschen";
	const d = (schluessel: DilemmaSchluessel, werte?: Werte) =>
		dt({ schluessel, sprache, werte, alter });
	const id = useId();
	const [zustand, setZustand] = useState<DilemmaZustand>(START);
	const [ansage, setAnsage] = useState("");
	const [abstimmungOffen, setAbstimmungOffen] = useState(false);
	const [stimmen, setStimmen] = useState<Stimmen>({});
	const [beiWahl, setBeiWahl] = useState<AbstimmungBeiWahl | null>(null);
	// Nach "Entscheidung ändern" stehen Lage und Karten wieder da, bis neu gewählt ist.
	const [aendern, setAendern] = useState(false);
	const [aktuell, setAktuell] = useState<Aktuell>("folge");
	const [beendet, setBeendet] = useState(false);
	const [beobachter] = useState(dilemmaBeobachter);

	const gruppeRef = useRef<HTMLDivElement>(null);
	const folgeRef = useRef<HTMLHeadingElement>(null);
	const andereSeiteRef = useRef<HTMLHeadingElement>(null);

	const hilfeTeile = useMinigameHilfe({
		sprache,
		tipp: d("tipp"),
		soGehts: d("soGehts"),
		onOeffnen: () => {
			beobachter.hilfe("hilfe-text");
		},
	});

	const option = gewaehlteOption(zustand, config);
	const stand = abstimmungsStand(stimmen, config);
	// Begründung nur in "forschen" und nur, wenn es zu diesem Dilemma vorgegebene Gründe gibt.
	const begruendungen = forschen ? begruendungenFuer(config) : [];
	const begruendungNoetig = begruendungen.length > 0;

	// flushSync, damit der neue Abschnitt im DOM steht, bevor er den Fokus bekommt.
	const beiWahlKlick = (optionId: string) => {
		const neu = waehlen(zustand, config, optionId);
		const gewaehlt = gewaehlteOption(neu, config);
		if (!gewaehlt) {
			return;
		}

		const art = entscheidungNachAbstimmung(optionId, stimmen, config);
		beobachter.gewaehlt(optionId, art);
		// eslint-disable-next-line @eslint-react/dom-no-flush-sync -- Fokus muss sofort in den neuen Abschnitt (Barrierefreiheit).
		flushSync(() => {
			setZustand(neu);
			setAendern(false);
			setAktuell("folge");
			setBeiWahl(art ? { stand: standText(stand, sprache), art } : null);
			setAnsage(ansageFolge(gewaehlt, sprache));
		});
		folgeRef.current?.focus();
	};

	/** Letzte Stufe erreicht: einmal melden, dann onFertig. Die Station setzt den Fokus auf den Fund. */
	const beenden = (begruendung: string | null) => {
		if (beendet) {
			return;
		}

		// Die endgültige Begründung einmal melden (E8 'begruendung', E4 'begruendung-<id>').
		const begruendet = begruendungNoetig && begruendung !== null;
		if (begruendet) {
			beobachter.begruendet(begruendung);
			// Die Aufforderung "Gebt sie ab, ..." darf nach dem Abgeben nicht stehen bleiben.
			setAnsage(d("ansageBegruendungAbgegeben"));
		}

		setBeendet(true);
		// Für Bericht und Urkunde: gewählte Option und, falls gegeben, die Begründung (nur Kennungen).
		onFertig({
			geloest: true,
			...(zustand.wahl && {
				ergebnis: {
					typ: "dilemma",
					option: zustand.wahl,
					...(begruendet && { begruendung }),
				},
			}),
		});
	};

	const beiAndereSeite = () => {
		const neu = andereSeiteZeigen(zustand);
		// eslint-disable-next-line @eslint-react/dom-no-flush-sync -- Fokus muss sofort in den neuen Abschnitt (Barrierefreiheit).
		flushSync(() => {
			setZustand(neu);
			setAktuell("andere");
			setAnsage(ansageAndereSeite(config, sprache));
		});
		andereSeiteRef.current?.focus();
	};

	/** Ohne Begründung ("entdecken"): Das Team hat über die Frage geredet, das ist die letzte Stufe. */
	const beiGeredet = () => {
		if (kannWeiter(zustand, false)) {
			beenden(null);
		}
	};

	const beiAendern = () => {
		// eslint-disable-next-line @eslint-react/dom-no-flush-sync -- Fokus muss sofort in den neuen Abschnitt (Barrierefreiheit).
		flushSync(() => {
			setAendern(true);
			setAnsage(d("ansageAendern"));
		});
		gruppeRef.current?.focus();
	};

	const beiBegruendung = (begruendungId: string) => {
		const neu = begruenden(
			zustand,
			begruendungen.map((b) => b.id),
			begruendungId,
		);
		if (neu === zustand) {
			return;
		}

		const gewaehlt = begruendungen.find((b) => b.id === begruendungId);
		// Beim ersten Mal ansagen, dass darunter die Diskussionsfrage erscheint; danach sagt der Screenreader die Auswahl selbst.
		if (zustand.begruendung === null && gewaehlt) {
			setAnsage(d("ansageBegruendung", { grund: gewaehlt.text[sprache] }));
		}

		setZustand(neu);
	};

	const beiBegruendungAbgeben = () => {
		if (kannWeiter(zustand, begruendungNoetig)) {
			beenden(zustand.begruendung);
		}
	};

	const beiHandzeichen = (optionId: string, delta: 1 | -1) => {
		const neu = stimmeAendern({ stimmen, config, id: optionId, delta });
		if (neu === stimmen) {
			return;
		}

		beobachter.handzeichen();
		setStimmen(neu);
		const o = config.optionen.find((x) => x.id === optionId);
		setAnsage(
			d("ansageHandzeichen", {
				option: ohnePunkt(o?.text[sprache] ?? optionId),
				anzahl: anzahl(neu, optionId),
				stand: standText(abstimmungsStand(neu, config), sprache),
			}),
		);
	};

	/** Überschrift des aktuellen Schritts mit dem kleinen Knopf "Hilfe" daneben (nur bis zum Ende). */
	const kopf = (ueberschrift: ReactElement) => (
		<>
			<div className="minigame-kopf dilemma-kopf">
				{ueberschrift}
				{!beendet && hilfeTeile.knopf}
			</div>
			{!beendet && hilfeTeile.inhalt}
		</>
	);

	const gewaehlterGrund = begruendungen.find(
		(b) => b.id === zustand.begruendung,
	);

	const abstimmungSatz = beiWahl && abstimmungErgebnis(beiWahl, d);

	return (
		<div
			className="dilemma"
			data-minigame="dilemma"
			data-fertig={beendet ? "ja" : undefined}
		>
			{/* Ab der Wahl (und solange nicht geändert wird) gilt der Schrittablauf. */}
			{option && !aendern ? (
				<>
					<div className="dilemma-verlauf">
						<details className="dilemma-kurz">
							<summary>{d("lageTitel")}</summary>
							<TextBlock text={config.lage[sprache]} />
						</details>
						<div className="dilemma-wahl-zeile">
							<p className="dilemma-wahl-kurz">
								<span className="dilemma-etikett">{d("wahlKurz")}</span>{" "}
								<strong>{option.text[sprache]}</strong>
							</p>
							{!beendet && (
								<button type="button" className="knopf" onClick={beiAendern}>
									{t("entscheidungAendern")}
								</button>
							)}
						</div>
						{rueckblick({
							d,
							sprache,
							config,
							option,
							grund: gewaehlterGrund,
							beendet,
							aktuell,
							andereSeiteOffen: zustand.andereSeiteOffen,
							abstimmungSatz,
						})}
					</div>

					{beendet &&
						schlusskarte({
							id,
							forschen,
							d,
							frage: config.nachdenkfrage[sprache],
						})}

					{!beendet && aktuell === "folge" && (
						<section
							className="dilemma-abschnitt dilemma-folge"
							aria-labelledby={`${id}-folge`}
						>
							{kopf(
								<h2 id={`${id}-folge`} ref={folgeRef} tabIndex={-1}>
									{d("folgeTitel")}
								</h2>,
							)}
							<TextBlock text={option.folge[sprache]} />
							{abstimmungSatz}
							<div className="knopf-reihe">
								<button
									type="button"
									className="knopf knopf-akzent knopf-gross"
									onClick={beiAndereSeite}
								>
									{t("andereSeite")}
								</button>
							</div>
						</section>
					)}

					{!beendet && aktuell === "andere" && (
						<>
							<section
								className="dilemma-abschnitt"
								aria-labelledby={`${id}-andere`}
							>
								{kopf(
									<h2 id={`${id}-andere`} ref={andereSeiteRef} tabIndex={-1}>
										{d("andereSeiteTitel")}
									</h2>,
								)}
								<TextBlock text={config.gegenposition[sprache]} />
							</section>

							{/* Die Frage zum Nachdenken kommt vor dem Fund: erst reden (bzw. begründen), dann weiter. */}
							<section
								className="dilemma-abschnitt dilemma-nachdenken"
								aria-labelledby={`${id}-nachdenken`}
							>
								<h2 id={`${id}-nachdenken`}>{d("nachdenkenTitel")}</h2>
								<TextBlock text={config.nachdenkfrage[sprache]} />
								{!begruendungNoetig && (
									<div className="knopf-reihe">
										<button
											type="button"
											className="knopf knopf-akzent knopf-gross"
											onClick={beiGeredet}
										>
											{d("geredet")}
										</button>
									</div>
								)}
							</section>

							{begruendungNoetig && kannBegruenden(zustand) && (
								<fieldset
									className="dilemma-abschnitt dilemma-gruende"
									aria-describedby={`${id}-gruende-hilfe`}
								>
									<legend>{d("begruendungFrage")}</legend>
									<p id={`${id}-gruende-hilfe`} className="feld-hilfe">
										{d("begruendungHilfe")}
									</p>
									<div className="dilemma-gruende-liste">
										{begruendungen.map((b) => (
											<label
												key={b.id}
												className={`dilemma-grund${zustand.begruendung === b.id ? " dilemma-grund-gewaehlt" : ""}`}
											>
												<input
													type="radio"
													name={`${id}-grund`}
													value={b.id}
													checked={zustand.begruendung === b.id}
													onChange={() => {
														beiBegruendung(b.id);
													}}
												/>
												<span>{b.text[sprache]}</span>
											</label>
										))}
									</div>
									{kannWeiter(zustand, begruendungNoetig) && (
										<div className="knopf-reihe">
											<button
												type="button"
												className="knopf knopf-akzent knopf-gross"
												onClick={beiBegruendungAbgeben}
											>
												{d("begruendungAbgeben")}
											</button>
										</div>
									)}
								</fieldset>
							)}
						</>
					)}
				</>
			) : (
				<>
					<section className="dilemma-szene" aria-labelledby={`${id}-lage`}>
						{/* In "entdecken" nur für die Gliederung; sichtbar sprechen Bild und Text, damit die Karten früh beginnen. */}
						<h2
							id={`${id}-lage`}
							className={forschen ? "dilemma-lage-titel" : "visuell-versteckt"}
						>
							{d("lageTitel")}
						</h2>
						<div className="dilemma-lage">
							<WerkstattSzene />
							{/* Die ganze Lage steht da: Erst der Händler mit dem Geld macht den Konflikt (Design-Kritik 3). */}
							<TextBlock text={config.lage[sprache]} />
						</div>
					</section>

					{kopf(<h2 id={`${id}-entscheidung`}>{d("entscheidungTitel")}</h2>)}
					<p className="dilemma-kein-urteil">{d("keinRichtigFalsch")}</p>
					<div
						ref={gruppeRef}
						role="group"
						aria-labelledby={`${id}-entscheidung`}
						tabIndex={-1}
						className="dilemma-optionen"
					>
						{config.optionen.map((o) => {
							const gedrueckt = zustand.wahl === o.id;
							const text = o.text[sprache];
							const n = anzahl(stimmen, o.id);

							return (
								<div
									key={o.id}
									className={`dilemma-karte${gedrueckt ? " dilemma-karte-gewaehlt" : ""}`}
								>
									<button
										type="button"
										className="dilemma-option"
										aria-pressed={gedrueckt}
										onClick={() => {
											beiWahlKlick(o.id);
										}}
									>
										{!forschen && <OptionBild id={o.id} />}
										<span className="dilemma-option-inhalt">
											<span className="dilemma-option-text">{text}</span>
											{gedrueckt && (
												<span className="dilemma-gewaehlt" aria-hidden="true">
													<SymbolHaken />
													{d("gewaehlt")}
												</span>
											)}
										</span>
									</button>
									{abstimmungOffen && (
										<div
											className="dilemma-zaehler"
											role="group"
											aria-label={d("handzeichenGruppe", {
												option: ohnePunkt(text),
											})}
										>
											<button
												type="button"
												className="knopf dilemma-zaehler-knopf"
												aria-label={d("stimmeWeniger", {
													option: ohnePunkt(text),
												})}
												aria-disabled={n === 0}
												onClick={() => {
													beiHandzeichen(o.id, -1);
												}}
											>
												<span aria-hidden="true">−</span>
											</button>
											<span className="dilemma-zaehler-zahl">
												<SymbolHand />
												{d("handzeichen", { anzahl: n })}
											</span>
											<button
												type="button"
												className="knopf dilemma-zaehler-knopf"
												aria-label={d("stimmeMehr", {
													option: ohnePunkt(text),
												})}
												onClick={() => {
													beiHandzeichen(o.id, 1);
												}}
											>
												<span aria-hidden="true">+</span>
											</button>
										</div>
									)}
								</div>
							);
						})}
					</div>
					{/* Freiwillig und nach den Karten, damit die erste Karte im ersten Bildschirm beginnt. */}
					<div className="dilemma-abstimmen">
						<button
							type="button"
							className="knopf"
							aria-expanded={abstimmungOffen}
							aria-controls={`${id}-abstimmen`}
							onClick={() => {
								setAbstimmungOffen(!abstimmungOffen);
							}}
						>
							<SymbolHand />
							{d("abstimmenKnopf")}
						</button>
						<div id={`${id}-abstimmen`} hidden={!abstimmungOffen}>
							<TextBlock text={d("abstimmenText")} />
						</div>
					</div>

					{abstimmungOffen && stand.art !== "leer" && (
						<p className="dilemma-stand">{standText(stand, sprache)}</p>
					)}
				</>
			)}

			<p className="visuell-versteckt" role="status">
				{ansage}
			</p>
		</div>
	);
}
