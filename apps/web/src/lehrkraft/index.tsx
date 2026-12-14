/*
 * Lehrkräfte-Ansicht (Vergabeunterlagen 4.3 und Anlage 2; Bieterinformation 2, Antwort 29a, F1 bis F8).
 * Im Demonstrator: die Gruppe auf diesem Gerät (Ereignisse aus src/app/ereignisse.ts) und erfundene
 * Beispielgruppen. Alles bleibt im Arbeitsspeicher bzw. auf dem Gerät; nichts geht an einen Server.
 *
 * Aufbau: eine immer sichtbare Zeile zur Abgrenzung (Anlage 2, 1.2) und vier Reiter
 * (Übersicht F3, Gruppen F1/F2, Auswertung F4 bis F8, Bildbeiträge); die F-Nummern stehen klein im Reiter,
 * damit Bewertende die Funktionen ohne Suchen finden. Die Reiter sind interner Zustand,
 * der Hash bleibt beim Router (#/lehrkraft). Alle Reiterflächen bleiben gerendert (nur `hidden`),
 * damit Eingaben beim Wechsel erhalten bleiben.
 */
import { useCallback, useMemo, useRef, useState } from "react";

import {
	erfassungLesen,
	erfassungSetzen,
	ereignisseLesen,
	ereignisseLoeschen,
	useEreignisse,
} from "../app/ereignisse";
import { Seite } from "../app/Seite";
import { useGewaehlteKlasse } from "../app/seiten/klassenwahlMerken";
import { useT } from "../app/strings";
import { useEinstellungen, useFortschritt } from "../app/zustand";
import { albrechtsburg } from "../content/quest";
import { useSprache } from "../content/useText";
import { auswerten, stufenVorschlag } from "./auswertung";
import { beispielGruppen } from "./beispiele";
import { Bericht } from "./Bericht";
import { Bildbeitraege } from "./Bildbeitraege";
import { Detail } from "./Detail";
import {
	altersstufeFuer,
	inKernzielgruppe,
	LERNGRUPPE_ZUR_KLASSE,
	LERNGRUPPEN,
	neueId,
	wirdErfasst,
} from "./gruppen";
import { Gruppenverwaltung } from "./Gruppenverwaltung";
import "./lehrkraft.css";
import { GERAET_ID, ohne, REITER, springeZu } from "./modell";
import { lk, useLkT } from "./strings";
import { Uebersicht } from "./Uebersicht";

import type { Gruppe, Lerngruppe } from "./gruppen";
import type { GruppeMitDaten, ReiterId } from "./modell";
import type { Wahl } from "./texte";
import type { KeyboardEvent, ReactNode } from "react";

const STATIONEN = albrechtsburg.stationen.map((s) => s.nr);
/** Entscheidungsaufgaben: Quelle der Urteilskraft (LV 2.1). */
const DILEMMA_STATIONEN = albrechtsburg.stationen
	.filter((s) => s.typ === "dilemma")
	.map((s) => s.nr);

/** Überschrift je Reiterfläche: Fokusziel, wenn ein Knopf auf der Seite in einen Reiter springt. */
const REITER_TITEL: Record<ReiterId, string> = {
	uebersicht: "lk-uebersicht",
	gruppen: "lk-gruppen",
	auswertung: "lk-auswertung",
	bilder: "lk-bilder",
};

/** Gespeicherte Lerngruppenzuordnung dieses Geräts (überlebt das Neuladen). */
function geraetLerngruppe(): Lerngruppe | "" {
	const l = erfassungLesen().lerngruppe;

	return (LERNGRUPPEN as readonly string[]).includes(l)
		? (l as Lerngruppe)
		: "";
}

export function LehrkraftSeite() {
	const t = useT();
	const l = useLkT();
	const sprache = useSprache();
	const { fortschritt, setzeTeamname } = useFortschritt();
	const { einstellungen, aendereEinstellungen } = useEinstellungen();
	const geraetEreignisse = useEreignisse();
	// Klassenwahl auf der Startseite: belegt die Lerngruppe dieses Geräts vor, bis die Lehrkraft selbst wählt.
	const gewaehlteKlasse = useGewaehlteKlasse();
	const [geraetVorbelegen, setGeraetVorbelegen] = useState(
		() => geraetLerngruppe() === "",
	);

	const [gruppen, setGruppen] = useState<Gruppe[]>(() => [
		{
			id: GERAET_ID,
			bezeichnung: "",
			herkunft: "geraet",
			lerngruppe: geraetLerngruppe(),
			freigegeben: true,
			ereignisse: [],
		},
		...beispielGruppen(),
	]);
	const [auswahl, setAuswahl] = useState<string>(() =>
		ereignisseLesen().length > 0 ? GERAET_ID : "beispiel-eule",
	);
	const [reiter, setReiter] = useState<ReiterId>("uebersicht");
	const reiterKnoepfeRef = useRef<
		Partial<Record<ReiterId, HTMLButtonElement | null>>
	>({});
	const [wahlen, setWahlen] = useState<Record<string, Wahl>>({});
	const [entwuerfe, setEntwuerfe] = useState<
		Record<string, string | undefined>
	>({});
	const [ansage, setAnsage] = useState("");
	const ansageZaehlerRef = useRef(0);

	const sage = useCallback((text: string) => {
		// Gleicher Text zweimal hintereinander: unsichtbares Zeichen anhängen, damit er erneut angesagt wird.
		ansageZaehlerRef.current++;
		setAnsage(text + (ansageZaehlerRef.current % 2 ? "" : " "));
	}, []);

	const teamname = fortschritt.teamname.trim();
	const geraetName = teamname || lk("geraetOhneName", sprache);

	const daten: GruppeMitDaten[] = useMemo(
		() =>
			gruppen.map((eingetragen) => {
				const lerngruppeVorbelegt =
					eingetragen.herkunft === "geraet" &&
					eingetragen.lerngruppe === "" &&
					geraetVorbelegen &&
					gewaehlteKlasse !== null;
				const g: Gruppe = lerngruppeVorbelegt
					? {
							...eingetragen,
							lerngruppe: LERNGRUPPE_ZUR_KLASSE[gewaehlteKlasse],
						}
					: eingetragen;
				const erfasst = wirdErfasst(g);
				const ereignisse = !erfasst
					? []
					: g.herkunft === "geraet"
						? geraetEreignisse
						: g.ereignisse;
				const auswertung = auswerten(ereignisse, STATIONEN, DILEMMA_STATIONEN);
				const geraet = g.herkunft === "geraet";
				const name = geraet ? geraetName : g.bezeichnung;
				const ohneNamen = geraet && teamname === "";

				return {
					gruppe: g,
					name,
					ohneNamen,
					lerngruppeVorbelegt,
					erfasst,
					ereignisse,
					auswertung,
					vorschlag: stufenVorschlag(auswertung),
				};
			}),
		[
			gruppen,
			geraetEreignisse,
			geraetName,
			teamname,
			geraetVorbelegen,
			gewaehlteKlasse,
		],
	);

	const aendere = (id: string, teil: Partial<Gruppe>) => {
		setGruppen((alt) => alt.map((g) => (g.id === id ? { ...g, ...teil } : g)));
	};

	const aktionen = {
		anlegen: (bezeichnung: string) => {
			const id = neueId();
			setGruppen((alt) => [
				...alt,
				{
					id,
					bezeichnung,
					herkunft: "neu",
					lerngruppe: "",
					freigegeben: false,
					ereignisse: [],
				},
			]);
			sage(l("angelegt", { gruppe: bezeichnung }));
		},
		umbenennen: (id: string, bezeichnung: string) => {
			if (id === GERAET_ID) {
				setzeTeamname(bezeichnung);
			} else {
				aendere(id, { bezeichnung });
			}

			sage(l("umbenannt", { gruppe: bezeichnung }));
		},
		loeschen: (id: string) => {
			const g = daten.find((d) => d.gruppe.id === id);
			setGruppen((alt) => alt.filter((x) => x.id !== id));
			setWahlen((alt) => ohne(alt, id));
			setEntwuerfe((alt) => ohne(alt, id));
			if (auswahl === id) {
				setAuswahl(GERAET_ID);
			}

			if (g) {
				sage(l("geloeschtGruppe", { gruppe: g.name }));
			}
		},
		lerngruppe: (id: string, lerngruppe: Lerngruppe | "") => {
			aendere(id, { lerngruppe });
			// Für dieses Gerät wirkt die Zuordnung auf die Erfassung selbst (Anlage 2, 2 Abs. 2).
			if (id !== GERAET_ID) {
				return;
			}

			// Ab jetzt gilt die Wahl der Lehrkraft, auch "bitte wählen".
			setGeraetVorbelegen(false);
			erfassungSetzen({
				lerngruppe,
				aktiv: lerngruppe === "" || inKernzielgruppe(lerngruppe),
			});
			// Die Klassenstufe legt die Darstellung der App auf diesem Gerät fest (LV 4.2).
			const altersstufe = altersstufeFuer(lerngruppe);
			if (altersstufe) {
				aendereEinstellungen({ altersstufe });
				sage(
					l("darstellungAnsage", {
						lerngruppe: l(`lg-${lerngruppe as Lerngruppe}`),
						darstellung: l(`darstellung_${altersstufe}`),
					}),
				);
			}
		},
		freigabe: (id: string, freigegeben: boolean) => {
			aendere(id, { freigegeben });
			const g = daten.find((d) => d.gruppe.id === id);
			if (!g) {
				return;
			}

			sage(
				freigegeben
					? l("freigegebenAnsage", {
							gruppe: g.name,
							quest: albrechtsburg.ort.name[sprache],
						})
					: l("zurueckgenommenAnsage", { gruppe: g.name }),
			);
		},
	};

	const datenLoeschen = (id: string) => {
		if (id === GERAET_ID) {
			ereignisseLoeschen();
		} else {
			aendere(id, { ereignisse: [] });
		}

		setWahlen((alt) => ohne(alt, id));
		setEntwuerfe((alt) => ohne(alt, id));
		const g = daten.find((d) => d.gruppe.id === id);
		if (g) {
			sage(l("datenGeloescht", { gruppe: g.name }));
		}
	};

	/** Wechselt den Reiter und setzt den Fokus auf seine Überschrift (Sprung aus einem Knopf). */
	const oeffneReiter = (r: ReiterId) => {
		setReiter(r);
		// Nach dem Rendern: Fläche ist sichtbar, dann Fokus und Sicht auf die Überschrift.
		requestAnimationFrame(() => {
			springeZu(REITER_TITEL[r]);
		});
	};

	/** Jury-Pfad: aus der Übersicht direkt zur Auswertung einer Gruppe. */
	const auswertungAnsehen = (id: string) => {
		setAuswahl(id);
		oeffneReiter("auswertung");
	};

	/** Tastatur in der Reiterliste (WAI-ARIA Tabs): Pfeile links/rechts, Pos1, Ende; Auswahl folgt dem Fokus. */
	const reiterTaste = (e: KeyboardEvent<HTMLButtonElement>) => {
		const i = REITER.indexOf(reiter);
		const ziel =
			e.key === "ArrowRight"
				? REITER[(i + 1) % REITER.length]
				: e.key === "ArrowLeft"
					? REITER[(i - 1 + REITER.length) % REITER.length]
					: e.key === "Home"
						? REITER[0]
						: e.key === "End"
							? REITER[REITER.length - 1]
							: undefined;
		if (!ziel) {
			return;
		}

		e.preventDefault();
		setReiter(ziel);
		reiterKnoepfeRef.current[ziel]?.focus();
	};

	const aktiv = daten.find((d) => d.gruppe.id === auswahl) ?? daten[0];

	const flaeche = (r: ReiterId, inhalt: ReactNode) => (
		<div
			key={r}
			role="tabpanel"
			id={`lk-flaeche-${r}`}
			aria-labelledby={`lk-reiter-${r}`}
			className="lk-flaeche"
			// WAI-ARIA Tabs: Die Fläche ist erreichbar, weil ihr erstes Element (Überschrift) nicht fokussierbar ist.
			// eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
			tabIndex={0}
			hidden={reiter !== r}
		>
			{inhalt}
		</div>
	);

	return (
		<Seite titel={t("lehrkraftTitel")}>
			<div className="lk-seite">
				<p className="lk-abgrenzung">
					<span className="lk-abgrenzung-symbol" aria-hidden="true">
						ⓘ
					</span>
					{l("abgrenzungZeile")}
				</p>

				<div className="lk-reiter" role="tablist" aria-label={l("reiterListe")}>
					{REITER.map((r) => (
						<button
							key={r}
							ref={(el) => {
								reiterKnoepfeRef.current[r] = el;
							}}
							type="button"
							role="tab"
							id={`lk-reiter-${r}`}
							className="lk-reiter-knopf"
							aria-selected={reiter === r}
							aria-controls={`lk-flaeche-${r}`}
							tabIndex={reiter === r ? 0 : -1}
							onClick={() => {
								setReiter(r);
							}}
							onKeyDown={reiterTaste}
						>
							<span className="lk-reiter-name">{l(`reiter_${r}`)}</span>
							{r !== "bilder" && (
								<>
									{" "}
									<span className="lk-f lk-reiter-f">{l(`reiterF_${r}`)}</span>
								</>
							)}
						</button>
					))}
				</div>

				<p className="visuell-versteckt" role="status" aria-live="polite">
					{ansage}
				</p>

				{flaeche(
					"uebersicht",
					<Uebersicht daten={daten} onAnsehen={auswertungAnsehen} />,
				)}

				{flaeche(
					"gruppen",
					<Gruppenverwaltung
						daten={daten}
						aktionen={aktionen}
						sage={sage}
						geraetAltersstufe={einstellungen.altersstufe}
					/>,
				)}

				{flaeche(
					"auswertung",
					aktiv && (
						<Detail
							daten={daten}
							aktiv={aktiv}
							onAuswahl={setAuswahl}
							wahl={wahlen[aktiv.gruppe.id] ?? {}}
							onWahl={(w) => {
								setWahlen((alt) => ({ ...alt, [aktiv.gruppe.id]: w }));
							}}
							entwurf={entwuerfe[aktiv.gruppe.id]}
							onEntwurf={(text) => {
								setEntwuerfe((alt) => ({ ...alt, [aktiv.gruppe.id]: text }));
							}}
							onDatenLoeschen={() => {
								datenLoeschen(aktiv.gruppe.id);
							}}
							sage={sage}
						/>
					),
				)}

				{flaeche("bilder", <Bildbeitraege sage={sage} />)}

				{aktiv && (
					<Bericht
						aktiv={aktiv}
						wahl={wahlen[aktiv.gruppe.id] ?? {}}
						entwurf={entwuerfe[aktiv.gruppe.id]}
					/>
				)}
			</div>
		</Seite>
	);
}
