/*
 * Reiter Auswertung für die gewählte Gruppe: F4 Gruppenansicht, F5 Kompetenzraster (Kompetenzraster.tsx),
 * F7 Formulierungsentwurf, F6 Gruppenbericht (Knopf; der Bericht selbst steht in Bericht.tsx) und F8 Löschfunktion.
 * Fachbegriffe (E1 bis E10, Indikatorgruppen) stehen nur in der einklappbaren Erklärung.
 * Oben Sprungmarken zu F4 bis F8, weil der Reiter auf dem Handy sehr lang ist.
 */
import { useRef, useState } from "react";

import { useBildbeitraege, useEreignisse } from "../app/ereignisse";
import { albrechtsburg } from "../content/quest";
import { useSprache } from "../content/useText";
import { F4_BEREICHE } from "./auswertung";
import { Bestaetigen } from "./Bestaetigen";
import { FMarke, Kennzeichen } from "./Kennzeichen";
import { Kompetenzraster } from "./Kompetenzraster";
import { GERAET_ID, springeZu } from "./modell";
import { BEREICH_NAME, BEREICH_QUELLE } from "./raster";
import { useLkT } from "./strings";
import {
	beobachtungen,
	entwurfErzeugen,
	zeitText,
	zielbereichTexte,
} from "./texte";

import type { GruppeMitDaten } from "./modell";
import type { LkSchluessel } from "./strings";
import type { Wahl } from "./texte";

interface Props {
	daten: GruppeMitDaten[];
	aktiv: GruppeMitDaten;
	onAuswahl: (id: string) => void;
	wahl: Wahl;
	onWahl: (wahl: Wahl) => void;
	entwurf: string | undefined;
	onEntwurf: (text: string | undefined) => void;
	onDatenLoeschen: () => void;
	sage: (text: string) => void;
}

/** Sprungmarken in der Reihenfolge der Ausschreibung; Ziel ist die Überschrift des Abschnitts. */
const SPRUENGE: { nr: string; text: LkSchluessel }[] = [
	{ nr: "4", text: "sprung_f4" },
	{ nr: "5", text: "sprung_f5" },
	{ nr: "6", text: "sprung_f6" },
	{ nr: "7", text: "sprung_f7" },
	{ nr: "8", text: "sprung_f8" },
];

function Sprungmarken() {
	const l = useLkT();

	return (
		<nav className="lk-sprung" aria-label={l("sprungListe")}>
			<ul>
				{SPRUENGE.map(({ nr, text }) => (
					<li key={nr}>
						{/* Knopf statt Link: Der Hash gehört dem Router. */}
						<button
							type="button"
							className="lk-sprung-knopf"
							onClick={() => {
								springeZu(`lk-f${nr}`);
							}}
						>
							<span className="lk-f">{l("fMarke", { nr })}</span> {l(text)}
						</button>
					</li>
				))}
			</ul>
		</nav>
	);
}

/** Einklappbare Erklärung: welche Ereignisse in welche Indikatorgruppe eingehen (Anlage 2, 4.2). */
function Woher() {
	const l = useLkT();
	const sprache = useSprache();
	const zeilen = [
		...(
			["teamleistung", "problemloesung", "beteiligung", "urteilskraft"] as const
		).map((b) =>
			l("woherZeile", {
				bereich: BEREICH_NAME[b][sprache],
				quelle: BEREICH_QUELLE[b],
				was: l(`woher_${b}`),
			}),
		),
		l("woherZeile", {
			bereich: l("kontextTitel"),
			quelle: "E9, E10",
			was: l("woher_kontext"),
		}),
	];

	return (
		<details className="lk-erklaerung">
			<summary>{l("woherTitel")}</summary>
			<div className="lk-erklaerung-inhalt">
				<p>{l("woherText")}</p>
				<ul className="lk-saetze">
					{zeilen.map((z) => (
						<li key={z}>{z}</li>
					))}
				</ul>
				<p data-zitat-ausschreibung="">{l("woherBegriffe")}</p>
				{zielbereichTexte(albrechtsburg, sprache).map((z) => (
					<p key={z}>{z}</p>
				))}
				<p>{l("woherAbgrenzung")}</p>
			</div>
		</details>
	);
}

export function Detail({
	daten,
	aktiv,
	onAuswahl,
	wahl,
	onWahl,
	entwurf,
	onEntwurf,
	onDatenLoeschen,
	sage,
}: Props) {
	const l = useLkT();
	const sprache = useSprache();
	const geraetEreignisse = useEreignisse();
	const geraetBilder = useBildbeitraege();
	const [loeschFrage, setLoeschFrage] = useState(false);
	const loeschKnopfRef = useRef<HTMLButtonElement>(null);
	const [heute] = useState(() => new Date());

	const { gruppe, name, auswertung, vorschlag, erfasst } = aktiv;
	const b = beobachtungen(auswertung, albrechtsburg, sprache);
	const hatBeobachtung = b.teamleistung.length > 0 || b.kontext.length > 0;
	const geraet = gruppe.id === GERAET_ID;
	const hatDaten = geraet
		? geraetEreignisse.length > 0 || geraetBilder.length > 0
		: gruppe.ereignisse.length > 0;
	const generiert = entwurfErzeugen({
		gruppe: name,
		quest: albrechtsburg,
		vorschlag,
		wahl,
		sprache,
		datum: heute,
	});

	return (
		<>
			<h2 id="lk-auswertung" tabIndex={-1}>
				{l("auswertungFuer", { gruppe: name })} <Kennzeichen d={aktiv} />
			</h2>
			<div className="feld lk-auswahl">
				<label htmlFor="lk-auswahl">{l("gruppeWaehlen")}</label>
				<select
					id="lk-auswahl"
					className="eingabe"
					value={gruppe.id}
					onChange={(e) => {
						setLoeschFrage(false);
						onAuswahl(e.target.value);
					}}
				>
					{daten.map((d) => (
						<option key={d.gruppe.id} value={d.gruppe.id}>
							{d.gruppe.herkunft === "beispiel"
								? `${d.name} (${l("beispiel")})`
								: d.name}
						</option>
					))}
				</select>
			</div>
			<Sprungmarken />

			{/* F4 Gruppenansicht */}
			<h3 id="lk-f4" tabIndex={-1}>
				{l("beobachtungenTitel")} <FMarke nr="4" />
			</h3>
			<p className="lk-einleitung">{l("beobachtungenText")}</p>
			<Woher />
			{!erfasst ? (
				<p className="lk-hinweis">{l("keineErfassungText")}</p>
			) : !hatBeobachtung ? (
				<p className="lk-hinweis">
					{l("keineBeobachtung")} {geraet && l("keineBeobachtungGeraet")}
				</p>
			) : (
				<div className="lk-bereiche">
					{F4_BEREICHE.map((bereich) => (
						<section
							key={bereich}
							className="lk-bereich"
							aria-labelledby={`lk-bereich-${bereich}`}
						>
							<h4 id={`lk-bereich-${bereich}`}>
								{BEREICH_NAME[bereich][sprache]}
							</h4>
							{b[bereich].length > 0 ? (
								<ul className="lk-saetze">
									{b[bereich].map((s) => (
										<li key={s}>{s}</li>
									))}
								</ul>
							) : (
								<p>{l("bereichLeer")}</p>
							)}
						</section>
					))}
					<section
						className="lk-bereich lk-bereich-kontext"
						aria-labelledby="lk-bereich-kontext"
					>
						<h4 id="lk-bereich-kontext">{l("kontextTitel")}</h4>
						<ul className="lk-saetze">
							{b.kontext.map((s) => (
								<li key={s}>{s}</li>
							))}
						</ul>
						{auswertung.von && auswertung.bis && (
							<p className="feld-hilfe">
								{l("zeitraum", {
									von: zeitText(auswertung.von),
									bis: zeitText(auswertung.bis),
								})}
							</p>
						)}
					</section>
				</div>
			)}

			{/* F5 Kompetenzraster */}
			<Kompetenzraster
				name={name}
				vorschlag={vorschlag}
				wahl={wahl}
				onWahl={onWahl}
				erfasst={erfasst}
				urteil={b.urteilskraft}
				sage={sage}
			/>

			{/* F7 Formulierungsentwurf */}
			<h3 id="lk-f7" tabIndex={-1}>
				{l("entwurfTitel")}{" "}
				<span className="lk-etikett lk-etikett-entwurf">
					{l("entwurfMarke")}
				</span>{" "}
				<FMarke nr="7" />
			</h3>
			<p className="lk-einleitung">{l("entwurfText")}</p>
			<div className="feld">
				<label htmlFor="lk-entwurf">{l("entwurfFeld", { gruppe: name })}</label>
				<textarea
					id="lk-entwurf"
					className="eingabe lk-textfeld"
					rows={9}
					value={entwurf ?? generiert}
					onChange={(e) => {
						onEntwurf(e.target.value);
					}}
				/>
			</div>
			<div className="knopf-reihe">
				<button
					type="button"
					className="knopf"
					onClick={() => {
						onEntwurf(undefined);
						sage(l("entwurfNeuAnsage"));
					}}
				>
					{l("entwurfNeu")}
				</button>
			</div>

			{/* F6 Gruppenbericht */}
			<h3 id="lk-f6" tabIndex={-1}>
				{l("berichtTitel")} <FMarke nr="6" />
			</h3>
			<p className="lk-einleitung">{l("berichtText")}</p>
			<div className="knopf-reihe">
				<button
					type="button"
					className="knopf knopf-primaer"
					onClick={() => {
						window.print();
					}}
				>
					{l("drucken")}
				</button>
			</div>

			{/* F8 Löschfunktion */}
			<h3 id="lk-f8" tabIndex={-1}>
				{l("loeschenTitel")} <FMarke nr="8" />
			</h3>
			<p className="lk-einleitung">{l("aufbewahrung")}</p>
			{hatDaten ? (
				<>
					{loeschFrage ? (
						<Bestaetigen
							frage={l("datenLoeschenFrage", { gruppe: name })}
							ja={l("jaLoeschen")}
							onJa={() => {
								setLoeschFrage(false);
								onDatenLoeschen();
								document.getElementById("lk-auswertung")?.focus();
							}}
							onNein={() => {
								setLoeschFrage(false);
								requestAnimationFrame(() => loeschKnopfRef.current?.focus());
							}}
						/>
					) : (
						<div className="knopf-reihe lk-loeschen">
							<button
								type="button"
								className="knopf"
								ref={loeschKnopfRef}
								aria-describedby="lk-loeschen-hilfe"
								onClick={() => {
									setLoeschFrage(true);
								}}
							>
								{l("datenLoeschenKnopf", { gruppe: name })}
							</button>
							<span id="lk-loeschen-hilfe" className="feld-hilfe">
								{geraet ? l("loeschenGeraetText") : l("loeschenBeispielText")}
							</span>
						</div>
					)}
				</>
			) : (
				<p className="lk-hinweis">{l("keineDaten")}</p>
			)}
		</>
	);
}
