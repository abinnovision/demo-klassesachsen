import { useEffect, useId, useRef, useState } from "react";

import { VORLESE_TEMPO_MAX, VORLESE_TEMPO_MIN } from "../storage/types";
import { Symbol } from "./illustrationen/Symbol";
import { useT } from "./strings";
import { useEinstellungen } from "./zustand";

import type { SymbolName } from "./illustrationen/Symbol";
import type { StringSchluessel } from "./strings";

interface Schalter {
	name: "sprache" | "kontrast" | "vorlesen";
	label: StringSchluessel;
	hilfe: StringSchluessel;
	symbol: SymbolName;
}

const SCHALTER: Schalter[] = [
	{
		name: "sprache",
		label: "einfacheSprache",
		hilfe: "einfacheSpracheHilfe",
		symbol: "sprache",
	},
	{
		name: "kontrast",
		label: "hoherKontrast",
		hilfe: "hoherKontrastHilfe",
		symbol: "kontrast",
	},
	{
		name: "vorlesen",
		label: "vorlesen",
		hilfe: "vorlesenHilfe",
		symbol: "vorlesen",
	},
];

/** Zustand und Umschalten der drei Schalter, gemeinsam für das Menü und die Schnellschalter der Startseite. */
function useSchalter() {
	const { einstellungen, aendereEinstellungen } = useEinstellungen();
	const istAn = (name: Schalter["name"]) =>
		name === "sprache"
			? einstellungen.sprache === "einfach"
			: name === "kontrast"
				? einstellungen.kontrast === "hoch"
				: einstellungen.vorlesen;
	const setze = (name: Schalter["name"], an: boolean) => {
		if (name === "sprache") {
			aendereEinstellungen({ sprache: an ? "einfach" : "standard" });
		} else if (name === "kontrast") {
			aendereEinstellungen({ kontrast: an ? "hoch" : "normal" });
		} else {
			aendereEinstellungen({ vorlesen: an });
		}
	};

	return { istAn, setze };
}

/**
 * Vorlesen und einfache Sprache als kleine Schalter direkt unter der Überschrift der Startseite,
 * damit Kinder, die sie brauchen, sie vor dem ersten längeren Text finden. Echte Kontrollkästchen;
 * alle weiteren Einstellungen (hoher Kontrast, Vorlese-Tempo, Darstellung) stehen im Menü der Kopfzeile.
 */
export function Schnellschalter() {
	const t = useT();
	const id = useId();
	const { istAn, setze } = useSchalter();
	const schalter = SCHALTER.filter((s) => s.name !== "kontrast").reverse();

	return (
		<fieldset className="schnellschalter">
			<legend className="visuell-versteckt">{t("schnellschalterTitel")}</legend>
			{schalter.map((s) => {
				const an = istAn(s.name);

				return (
					<div
						className={`schnellschalter-feld${an ? " einstellung-an" : ""}`}
						key={s.name}
					>
						<input
							type="checkbox"
							className="einstellung-eingabe schnellschalter-eingabe"
							id={`${id}-${s.name}`}
							checked={an}
							onChange={(e) => {
								setze(s.name, e.currentTarget.checked);
							}}
						/>
						<label
							className="schnellschalter-titel"
							htmlFor={`${id}-${s.name}`}
						>
							{t(s.label)}
						</label>
					</div>
				);
			})}
		</fieldset>
	);
}

/**
 * Die drei Einstellungen als Schalter-Karten. Technisch echte Kontrollkästchen mit Beschriftung;
 * die ganze Karte ist klickbar, der Zustand steht zusätzlich als Wort ("an"/"aus") daneben.
 * Im Menü der Kopfzeile auf jeder Seite.
 */
export function EinstellungenFelder({
	legende = true,
	hinweis,
	mitDarstellung = true,
}: {
	legende?: boolean;
	hinweis?: string;
	/** Auswahl der Darstellung (Klassenstufe). */
	mitDarstellung?: boolean;
}) {
	const t = useT();
	const id = useId();
	const { einstellungen, aendereEinstellungen } = useEinstellungen();
	const { istAn, setze } = useSchalter();

	return (
		<>
			<fieldset className="einstellungen-gruppe">
				<legend
					className={legende ? "einstellungen-legende" : "visuell-versteckt"}
				>
					{t("einstellungen")}
				</legend>
				{hinweis && <p className="einstellungen-hinweis">{hinweis}</p>}
				<div className="einstellungen-behaelter">
					<div className="einstellungen-karten">
						{SCHALTER.map((s) => {
							const an = istAn(s.name);

							return (
								<div
									className={`einstellung-karte${an ? " einstellung-an" : ""}`}
									key={s.name}
								>
									<span className="einstellung-symbol">
										<Symbol name={s.symbol} />
									</span>
									<span className="einstellung-texte">
										<label
											className="einstellung-titel"
											htmlFor={`${id}-${s.name}`}
										>
											{t(s.label)}
										</label>
										<span
											className="einstellung-hilfe"
											id={`${id}-${s.name}-hilfe`}
										>
											{t(s.hilfe)}
										</span>
									</span>
									<span className="einstellung-schalter">
										<input
											type="checkbox"
											className="einstellung-eingabe"
											id={`${id}-${s.name}`}
											aria-describedby={`${id}-${s.name}-hilfe`}
											checked={an}
											onChange={(e) => {
												setze(s.name, e.currentTarget.checked);
											}}
										/>
										<span className="einstellung-zustand" aria-hidden="true">
											{t(an ? "einstellungAn" : "einstellungAus")}
										</span>
									</span>
								</div>
							);
						})}
					</div>
				</div>
			</fieldset>
			{/* Eigene Blöcke außerhalb der Gruppe: Ein Einfügen innerhalb des fieldset ließ in Chromium
          den Container der Schalter-Karten auf Höhe 0 fallen. */}
			{einstellungen.vorlesen && (
				<div className="einstellung-tempo">
					<label htmlFor={`${id}-tempo`} className="einstellung-zusatz-titel">
						{t("vorleseTempo")}
					</label>
					<span className="einstellung-hilfe" id={`${id}-tempo-hilfe`}>
						{t("vorleseTempoHilfe")}
					</span>
					<div className="einstellung-tempo-zeile">
						<input
							id={`${id}-tempo`}
							type="range"
							min={VORLESE_TEMPO_MIN}
							max={VORLESE_TEMPO_MAX}
							step={0.1}
							value={einstellungen.vorleseTempo}
							aria-describedby={`${id}-tempo-hilfe`}
							aria-valuetext={t("vorleseTempoWert", {
								prozent: Math.round(einstellungen.vorleseTempo * 100),
							})}
							onChange={(e) => {
								aendereEinstellungen({
									vorleseTempo: Number(e.currentTarget.value),
								});
							}}
						/>
						<output htmlFor={`${id}-tempo`}>
							{t("vorleseTempoWert", {
								prozent: Math.round(einstellungen.vorleseTempo * 100),
							})}
						</output>
					</div>
				</div>
			)}
			{mitDarstellung && (
				<fieldset
					className="einstellung-darstellung"
					aria-describedby={`${id}-darstellung-hilfe`}
				>
					<legend className="einstellung-zusatz-titel">
						{t("darstellungTitel")}
					</legend>
					<p className="einstellung-hilfe" id={`${id}-darstellung-hilfe`}>
						{t("darstellungHilfe")}
					</p>
					<div className="einstellung-darstellung-wahl">
						{(["entdecken", "forschen"] as const).map((stufe) => (
							<div
								className={`einstellung-darstellung-option${einstellungen.altersstufe === stufe ? " einstellung-an" : ""}`}
								key={stufe}
							>
								<input
									type="radio"
									id={`${id}-alter-${stufe}`}
									name={`${id}-alter`}
									value={stufe}
									checked={einstellungen.altersstufe === stufe}
									aria-describedby={`${id}-alter-${stufe}-hilfe`}
									onChange={() => {
										aendereEinstellungen({ altersstufe: stufe });
									}}
								/>
								<label htmlFor={`${id}-alter-${stufe}`}>
									{t(
										stufe === "entdecken" ? "stufeEntdecken" : "stufeForschung",
									)}
								</label>
								<span
									className="einstellung-hilfe"
									id={`${id}-alter-${stufe}-hilfe`}
								>
									{t(
										stufe === "entdecken"
											? "stufeEntdeckenHilfe"
											: "stufeForschungHilfe",
									)}
								</span>
							</div>
						))}
					</div>
				</fieldset>
			)}
		</>
	);
}

/**
 * Knopf "Einstellungen" in der Kopfzeile, klappt die Einstellungen als Overlay über dem Inhalt auf
 * (Disclosure mit aria-expanded, kein modaler Dialog). Der Inhalt darunter verschiebt sich nicht.
 * Schließen: Knopf noch einmal, Knopf "Schließen" im Panel, Escape (egal wo der Fokus gerade steht;
 * stand er im Menü, kehrt er auf den Knopf zurück), Klick außerhalb, oder der Fokus verlässt das Menü
 * (dann verdeckt das Overlay nie ein fokussiertes Element darunter).
 * Beim Seitenwechsel schließt das Menü (Layout setzt dafür `key` auf die Route).
 */
export function EinstellungenMenue() {
	const t = useT();
	const [offen, setOffen] = useState(false);
	const knopfRef = useRef<HTMLButtonElement>(null);
	const bereichRef = useRef<HTMLDivElement>(null);
	const panelId = useId();

	const schliessen = (fokusZurueck: boolean) => {
		setOffen(false);
		if (fokusZurueck) {
			knopfRef.current?.focus();
		}
	};

	useEffect(() => {
		if (!offen) {
			return;
		}

		const beiTaste = (e: globalThis.KeyboardEvent) => {
			if (e.key !== "Escape" || e.defaultPrevented) {
				return;
			}

			const fokus = document.activeElement;
			const fokusImMenue =
				!fokus ||
				fokus === document.body ||
				!!bereichRef.current?.contains(fokus);
			e.preventDefault();
			setOffen(false);
			if (fokusImMenue) {
				knopfRef.current?.focus();
			}
		};

		const beiZeiger = (e: PointerEvent) => {
			if (e.target instanceof Node && bereichRef.current?.contains(e.target)) {
				return;
			}

			setOffen(false);
		};

		/*
		 * Verlässt der Fokus Knopf und Panel (z. B. mit Tab), schließt das Overlay, statt Inhalte zu verdecken.
		 * Ohne neues Ziel (Fenster verliert den Fokus, Klick ins Leere) regelt das der Klick außerhalb.
		 */
		const beiFokusWeg = (e: FocusEvent) => {
			const neu = e.relatedTarget;
			if (!(neu instanceof Node) || bereichRef.current?.contains(neu)) {
				return;
			}

			setOffen(false);
		};

		const knoten = bereichRef.current;
		document.addEventListener("keydown", beiTaste);
		document.addEventListener("pointerdown", beiZeiger);
		knoten?.addEventListener("focusout", beiFokusWeg);

		return () => {
			document.removeEventListener("keydown", beiTaste);
			document.removeEventListener("pointerdown", beiZeiger);
			knoten?.removeEventListener("focusout", beiFokusWeg);
		};
	}, [offen]);

	return (
		<div className="kopf-einstellungen-bereich" ref={bereichRef}>
			<button
				ref={knopfRef}
				type="button"
				className="knopf kopf-einstellungen-knopf"
				aria-expanded={offen}
				aria-controls={panelId}
				onClick={() => {
					setOffen((o) => !o);
				}}
			>
				<svg
					aria-hidden="true"
					focusable="false"
					viewBox="0 0 24 24"
					className="kopf-einstellungen-symbol"
				>
					<path d="M4 7h9M18 7h2M4 17h2M11 17h9" />
					<circle cx="15.5" cy="7" r="2.5" />
					<circle cx="8.5" cy="17" r="2.5" />
				</svg>
				<span className="kopf-einstellungen-text">{t("einstellungen")}</span>
			</button>
			{/* Overlay unter der Kopfzeile (rahmen.css); bei großer Schrift innen scrollbar. */}
			<div id={panelId} className="kopf-einstellungen" hidden={!offen}>
				<EinstellungenFelder legende={false} />
				<p className="kopf-einstellungen-ende">
					<button
						type="button"
						className="knopf"
						onClick={() => {
							schliessen(true);
						}}
					>
						{t("einstellungenSchliessen")}
					</button>
				</p>
			</div>
		</div>
	);
}
