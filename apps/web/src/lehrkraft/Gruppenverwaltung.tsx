/*
 * F1 Gruppenverwaltung und F2 Questfreigabe (Anlage 2, 2 und 4.1).
 * - Vorschlagsliste neutraler Bezeichnungen (Tiere, Farben, Dinge).
 * - Bei freier Eingabe erscheint vor dem Speichern der Hinweis, keine Namen von Lernenden zu verwenden.
 * - Freigabe mit Lerngruppenzuordnung; außerhalb der Kernzielgruppe wird nichts erfasst.
 */
import { useEffect, useRef, useState } from "react";

import { albrechtsburg } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { Bestaetigen } from "./Bestaetigen";
import {
	altersstufeFuer,
	bereinige,
	inKernzielgruppe,
	istVorschlag,
	LERNGRUPPEN,
	VORSCHLAEGE,
} from "./gruppen";
import { Kennzeichen } from "./Kennzeichen";
import { GERAET_ID } from "./modell";
import { useLkT } from "./strings";

import type { Altersstufe } from "../app/alter";
import type { Lerngruppe } from "./gruppen";
import type { GruppeMitDaten } from "./modell";
import type { LkSchluessel } from "./strings";
import type { SubmitEvent } from "react";

type Modus = { art: "neu" } | { art: "umbenennen"; id: string };

const VORSCHLAG_ART: Record<(typeof VORSCHLAEGE)[number]["art"], LkSchluessel> =
	{
		tiere: "vorschlagTiere",
		farben: "vorschlagFarben",
		dinge: "vorschlagDinge",
	};

export interface Aktionen {
	anlegen: (bezeichnung: string) => void;
	umbenennen: (id: string, bezeichnung: string) => void;
	loeschen: (id: string) => void;
	lerngruppe: (id: string, lerngruppe: Lerngruppe | "") => void;
	freigabe: (id: string, freigegeben: boolean) => void;
}

export function Gruppenverwaltung({
	daten,
	aktionen,
	sage,
	geraetAltersstufe,
}: {
	daten: GruppeMitDaten[];
	aktionen: Aktionen;
	sage: (text: string) => void;
	/** Darstellung, die auf diesem Gerät gerade gilt (Einstellung `altersstufe`). */
	geraetAltersstufe: Altersstufe;
}) {
	const l = useLkT();
	const sprache = useSprache();
	const [modus, setModus] = useState<Modus>({ art: "neu" });
	const [eingabe, setEingabe] = useState("");
	const [fehler, setFehler] = useState("");
	const [hinweisFuer, setHinweisFuer] = useState<string | null>(null);
	const [loeschFrage, setLoeschFrage] = useState<string | null>(null);
	const [freigabeFehler, setFreigabeFehler] = useState<string | null>(null);
	const feldRef = useRef<HTMLInputElement>(null);
	const hinweisRef = useRef<HTMLDivElement>(null);
	const listeRef = useRef<HTMLHeadingElement>(null);
	const loeschKnopfRef = useRef<Record<string, HTMLButtonElement | null>>({});

	useEffect(() => {
		if (hinweisFuer) {
			hinweisRef.current?.focus();
		}
	}, [hinweisFuer]);

	const vergeben = new Set(
		daten
			.filter((d) => modus.art === "neu" || d.gruppe.id !== modus.id)
			.map((d) => d.name.toLocaleLowerCase("de-DE")),
	);
	const umbenennenGruppe =
		modus.art === "umbenennen"
			? daten.find((d) => d.gruppe.id === modus.id)
			: undefined;

	const zuruecksetzen = () => {
		setModus({ art: "neu" });
		setEingabe("");
		setFehler("");
		setHinweisFuer(null);
	};

	const speichern = (bezeichnung: string) => {
		if (modus.art === "neu") {
			aktionen.anlegen(bezeichnung);
		} else {
			aktionen.umbenennen(modus.id, bezeichnung);
		}

		zuruecksetzen();
		feldRef.current?.focus();
	};

	const absenden = (e: SubmitEvent) => {
		e.preventDefault();
		const bezeichnung = bereinige(eingabe);
		if (!bezeichnung) {
			setFehler(l("fehlerLeer"));
			feldRef.current?.focus();

			return;
		}

		if (vergeben.has(bezeichnung.toLocaleLowerCase("de-DE"))) {
			setFehler(l("fehlerDoppelt", { name: bezeichnung }));
			feldRef.current?.focus();

			return;
		}

		setFehler("");
		// Freie Bezeichnung: erst der Hinweis, dann das Speichern (Anlage 2, 4.1 Abs. 3).
		if (!istVorschlag(bezeichnung)) {
			setHinweisFuer(bezeichnung);

			return;
		}

		speichern(bezeichnung);
	};

	const umbenennenStarten = (d: GruppeMitDaten) => {
		setModus({ art: "umbenennen", id: d.gruppe.id });
		setEingabe(
			d.gruppe.id === GERAET_ID && d.name === l("geraetOhneName") ? "" : d.name,
		);
		setFehler("");
		setHinweisFuer(null);
		requestAnimationFrame(() => feldRef.current?.focus());
	};

	const freigeben = (d: GruppeMitDaten) => {
		if (d.gruppe.lerngruppe === "") {
			setFreigabeFehler(d.gruppe.id);

			return;
		}

		setFreigabeFehler(null);
		aktionen.freigabe(d.gruppe.id, true);
	};

	const questName = textIn(albrechtsburg.ort.name, sprache);
	const formTitel = umbenennenGruppe
		? l("umbenennenTitel", { gruppe: umbenennenGruppe.name })
		: l("neueGruppe");

	return (
		<>
			<h2 id="lk-gruppen" tabIndex={-1}>
				{l("gruppenTitel")}
			</h2>
			<p className="lk-einleitung">{l("gruppenText")}</p>

			<h3 ref={listeRef} tabIndex={-1}>
				{l("gruppenListe")}
			</h3>
			{/* Einmal für alle Gruppen; jede Auswahl "Lerngruppe" verweist darauf. */}
			<p id="lk-lg-hilfe" className="feld-hilfe lk-lg-hilfe">
				{l("lerngruppeHilfe")}
			</p>
			<ul className="lk-gruppenliste">
				{daten.map((d) => {
					const g = d.gruppe;
					const geraet = g.id === GERAET_ID;
					const ausserhalb =
						g.lerngruppe !== "" && !inKernzielgruppe(g.lerngruppe);
					const lgId = `lk-lg-${g.id}`;
					const fehlerId = `lk-lg-fehler-${g.id}`;
					const vorbelegtId = `lk-lg-vorbelegt-${g.id}`;
					// Auf diesem Gerät gilt die eingestellte Darstellung, sonst die aus der Klassenstufe.
					const darstellung = geraet
						? geraetAltersstufe
						: altersstufeFuer(g.lerngruppe);

					return (
						<li key={g.id} className="kasten lk-gruppe">
							<h4 className="lk-gruppe-kopf">
								<span className="lk-gruppenname">{d.name}</span>{" "}
								<Kennzeichen d={d} />
							</h4>
							{geraet && <p className="feld-hilfe">{l("geraetHinweis")}</p>}

							<div className="feld lk-feld-lerngruppe">
								<label htmlFor={lgId}>
									{l("spalteLerngruppe")}
									<span className="visuell-versteckt">
										{" "}
										{l("von", { gruppe: d.name })}
									</span>
								</label>
								<select
									id={lgId}
									className="eingabe"
									value={g.lerngruppe}
									aria-describedby={[
										freigabeFehler === g.id ? fehlerId : "",
										d.lerngruppeVorbelegt ? vorbelegtId : "",
										"lk-lg-hilfe",
									]
										.filter(Boolean)
										.join(" ")}
									onChange={(e) => {
										aktionen.lerngruppe(
											g.id,
											e.target.value as Lerngruppe | "",
										);
										if (freigabeFehler === g.id) {
											setFreigabeFehler(null);
										}
									}}
								>
									<option value="">{l("lerngruppeLeer")}</option>
									{LERNGRUPPEN.map((lg) => (
										<option key={lg} value={lg}>
											{l(`lg-${lg}`)}
										</option>
									))}
								</select>
								{d.lerngruppeVorbelegt && (
									<p id={vorbelegtId} className="feld-hilfe">
										{l("lerngruppeVorbelegt")}
									</p>
								)}
							</div>

							<p className="lk-freigabe-stand">
								<span className="lk-symbol" aria-hidden="true">
									{geraet || g.freigegeben ? "✓" : "○"}
								</span>{" "}
								{l("quest")} „{questName}“:{" "}
								{geraet || g.freigegeben
									? l("freigegebenText")
									: l("nichtFreigegebenText")}
							</p>
							{darstellung && !ausserhalb && (
								<p
									className="lk-darstellung"
									data-testid={`darstellung-${g.id}`}
								>
									{l("darstellungHinweis", {
										darstellung: l(`darstellung_${darstellung}`),
									})}
									{geraet && <> {l("darstellungGeraet")}</>}
								</p>
							)}
							{ausserhalb && (
								<p className="lk-warnung">
									<span className="lk-symbol" aria-hidden="true">
										!
									</span>{" "}
									{l("ausserhalbKern", { gruppe: d.name })}{" "}
									{geraet && l("ausserhalbKernGeraet")}
								</p>
							)}
							{freigabeFehler === g.id && (
								<p id={fehlerId} className="fehler lk-fehler">
									{l("fehlerLerngruppe", { gruppe: d.name })}
								</p>
							)}

							{loeschFrage === g.id ? (
								<Bestaetigen
									frage={l("loeschenFrage", { gruppe: d.name })}
									ja={l("jaLoeschen")}
									onJa={() => {
										setLoeschFrage(null);
										if (modus.art === "umbenennen" && modus.id === g.id) {
											zuruecksetzen();
										}

										aktionen.loeschen(g.id);
										listeRef.current?.focus();
									}}
									onNein={() => {
										setLoeschFrage(null);
										requestAnimationFrame(() =>
											loeschKnopfRef.current[g.id]?.focus(),
										);
									}}
								/>
							) : (
								<div className="knopf-reihe lk-knopf-reihe">
									{!geraet &&
										(g.freigegeben ? (
											<button
												type="button"
												className="knopf"
												onClick={() => {
													aktionen.freigabe(g.id, false);
												}}
											>
												{l("freigabeZuruecknehmen", { gruppe: d.name })}
											</button>
										) : (
											<button
												type="button"
												className="knopf"
												onClick={() => {
													freigeben(d);
												}}
											>
												{l("freigeben", { gruppe: d.name })}
											</button>
										))}
									<button
										type="button"
										className="knopf"
										aria-label={`${l("umbenennen")}: ${d.name}`}
										onClick={() => {
											umbenennenStarten(d);
										}}
									>
										{l("umbenennen")}
									</button>
									{!geraet && (
										<button
											type="button"
											className="knopf"
											ref={(el) => {
												loeschKnopfRef.current[g.id] = el;
											}}
											aria-label={`${l("loeschen")}: ${d.name}`}
											onClick={() => {
												setLoeschFrage(g.id);
											}}
										>
											{l("loeschen")}
										</button>
									)}
								</div>
							)}
						</li>
					);
				})}
			</ul>

			<form
				className="kasten lk-formular"
				onSubmit={absenden}
				noValidate
				aria-labelledby="lk-formular-titel"
			>
				<h3 id="lk-formular-titel">{formTitel}</h3>
				<div className="feld">
					<label htmlFor="lk-bezeichnung">{l("bezeichnung")}</label>
					<input
						id="lk-bezeichnung"
						ref={feldRef}
						className="eingabe"
						type="text"
						autoComplete="off"
						maxLength={40}
						value={eingabe}
						aria-invalid={fehler ? true : undefined}
						aria-describedby={
							fehler
								? "lk-bezeichnung-fehler lk-bezeichnung-hilfe"
								: "lk-bezeichnung-hilfe"
						}
						onChange={(e) => {
							setEingabe(e.target.value);
							setHinweisFuer(null);
							setFehler("");
						}}
					/>
					<span id="lk-bezeichnung-hilfe" className="feld-hilfe">
						{l("bezeichnungHilfe")}
					</span>
					{fehler && (
						<p id="lk-bezeichnung-fehler" className="fehler lk-fehler">
							{fehler}
						</p>
					)}
				</div>

				<fieldset className="lk-vorschlaege">
					<legend>{l("vorschlaege")}</legend>
					{VORSCHLAEGE.map((v) => {
						const frei = v.namen
							.map((n) => n[sprache])
							.filter((n) => !vergeben.has(n.toLocaleLowerCase("de-DE")));
						if (frei.length === 0) {
							return null;
						}

						return (
							<div key={v.art} className="lk-vorschlag-art">
								<p className="lk-vorschlag-titel">{l(VORSCHLAG_ART[v.art])}</p>
								<ul className="lk-chips">
									{frei.map((n) => (
										<li key={n}>
											<button
												type="button"
												className="lk-chip"
												aria-pressed={bereinige(eingabe) === n}
												onClick={() => {
													setEingabe(n);
													setHinweisFuer(null);
													setFehler("");
													sage(l("vorschlagNehmen", { name: n }));
												}}
											>
												{n}
											</button>
										</li>
									))}
								</ul>
							</div>
						);
					})}
				</fieldset>

				{hinweisFuer ? (
					<div
						className="lk-namenhinweis"
						ref={hinweisRef}
						tabIndex={-1}
						role="group"
						aria-labelledby="lk-namenhinweis-titel"
					>
						<p id="lk-namenhinweis-titel" className="lk-namenhinweis-titel">
							<span className="lk-symbol" aria-hidden="true">
								!
							</span>{" "}
							{l("namenHinweisTitel")}
						</p>
						<p>{l("namenHinweis", { name: hinweisFuer })}</p>
						<div className="knopf-reihe">
							<button
								type="button"
								className="knopf knopf-primaer"
								onClick={() => {
									speichern(hinweisFuer);
								}}
							>
								{l("namenBestaetigen")}
							</button>
							<button
								type="button"
								className="knopf"
								onClick={() => {
									setHinweisFuer(null);
									feldRef.current?.focus();
								}}
							>
								{l("namenAendern")}
							</button>
						</div>
					</div>
				) : (
					<div className="knopf-reihe">
						<button type="submit" className="knopf knopf-primaer">
							{l("speichern")}
						</button>
						{modus.art === "umbenennen" && (
							<button type="button" className="knopf" onClick={zuruecksetzen}>
								{l("abbrechen")}
							</button>
						)}
					</div>
				)}
			</form>
		</>
	);
}
