/*
 * Fortschritt in der Kopfzeile: ein kleiner Pfad mit einem Punkt je Station.
 * Zustände erledigt, aktuell und offen unterscheiden sich in Form und Zeichen (Haken, Ring, gestrichelt),
 * nicht nur in der Farbe, und stehen für Vorleseprogramme als Text in jedem Punkt.
 */
import { albrechtsburg } from "../content/quest";
import { useT } from "./strings";
import { useFortschritt } from "./zustand";

import type { Route } from "./router";
import type { StringSchluessel } from "./strings";

const BESCHRIFTUNG: Record<PunktZustand, StringSchluessel> = {
	erledigt: "pfadErledigt",
	hier: "pfadHier",
	naechste: "pfadNaechste",
	offen: "pfadOffen",
};

export type PunktZustand = "erledigt" | "hier" | "naechste" | "offen";

/** Zustand jeder Station für den Pfad. Auf einer Station ist diese "hier", sonst ist die erste offene "naechste". */
export function pfadZustaende(
	nummern: number[],
	erledigt: number[],
	aktuelleStation: number | null,
): PunktZustand[] {
	const ersteOffene = nummern.find((nr) => !erledigt.includes(nr));

	return nummern.map((nr) => {
		if (aktuelleStation !== null) {
			if (nr === aktuelleStation) {
				return "hier";
			}

			return erledigt.includes(nr) ? "erledigt" : "offen";
		}

		if (erledigt.includes(nr)) {
			return "erledigt";
		}

		return nr === ersteOffene ? "naechste" : "offen";
	});
}

export function Fortschrittspfad({ route }: { route: Route }) {
	const t = useT();
	const { fortschritt } = useFortschritt();
	const nummern = [...albrechtsburg.stationen]
		.map((s) => s.nr)
		.sort((a, b) => a - b);
	const gesamt = nummern.length;
	const aufStation = route.name === "station" ? route.nr : null;
	const erledigt = fortschritt.erledigteStationen.filter((nr) =>
		nummern.includes(nr),
	);
	const zustaende = pfadZustaende(nummern, erledigt, aufStation);

	const text =
		aufStation !== null
			? t("fortschrittStation", { nr: aufStation, gesamt })
			: t("fortschrittStationen", { erledigt: erledigt.length, gesamt });

	return (
		<div className="kopf-fortschritt">
			<p className="kopf-fortschritt-text">
				<span className="visuell-versteckt">{t("fortschrittLabel")}: </span>
				{text}
			</p>
			<div className="kopf-pfad-weg">
				<ol className="kopf-pfad" aria-label={t("fortschrittPfad")}>
					{nummern.map((nr, i) => {
						const zustand = zustaende[i] ?? "offen";

						return (
							<li
								key={nr}
								className={`kopf-pfad-punkt kopf-pfad-${zustand}`}
								aria-current={zustand === "hier" ? "step" : undefined}
							>
								<span className="kopf-pfad-marke" aria-hidden="true">
									{zustand === "erledigt" ? (
										<svg viewBox="0 0 16 16" focusable="false">
											<path d="M3.5 8.5 L6.8 11.5 L12.5 4.5" />
										</svg>
									) : (
										nr
									)}
								</span>
								<span className="visuell-versteckt">
									{t(BESCHRIFTUNG[zustand], { nr })}
								</span>
							</li>
						);
					})}
				</ol>
				<svg
					className="kopf-pfad-ziel"
					viewBox="0 0 24 24"
					aria-hidden="true"
					focusable="false"
				>
					<path className="kopf-pfad-fahne" d="M7 4 L19 8 L7 12 Z" />
					<path d="M7 3 V21" />
				</svg>
			</div>
		</div>
	);
}
