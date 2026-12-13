/*
 * Karte (SPEC 2, Bildschirm 2): illustrierte Landkarte mit selbst gezeichnetem Sachsen-Umriss, der Elbe,
 * Hügeln und Wäldern als Schmuck. Meißen ist eine kleine Burg und ein Link; die "bald"-Orte sind
 * verschlossene Schatzkisten und eine Fahne (Dekoration, ohne Ortsnamen, nicht fokussierbar).
 * Darunter dieselben Orte als Kacheln für Tastatur und Vorleseprogramm.
 * Darstellung "forschen" (Klasse 6 bis 8): gleiche Geometrie als ruhige Lagekarte mit Gradnetz,
 * Höhenlinien statt Hügeln, schlichten gesperrten Markierungen statt Schatzkisten.
 * Doro sagt nur einen kurzen Satz, damit Karte und Ortsknopf auf den ersten Bildschirm passen.
 */
import { useId } from "react";

import { useAltersstufe } from "../app/alter";
import { Erzaehler } from "../app/Erzaehler";
import { href } from "../app/router";
import { Seite } from "../app/Seite";
import { useT } from "../app/strings";
import { useFortschritt } from "../app/zustand";
import { quests } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import {
	BurgSymbol,
	Fahne,
	GesperrtMarke,
	Kompass,
	Nordpfeil,
	Schatzkiste,
} from "./Bilder";
import {
	BAEUME,
	BALD_MARKER,
	BREITE,
	ELBE,
	GRADNETZ,
	HOEHE,
	HUEGEL,
	projiziere,
	RAND,
	UMRISS,
	weicherPfadAus,
} from "./geometrie";
import "./quest.css";
import { useQuestT } from "./strings";

const UMRISS_PFAD = weicherPfadAus(UMRISS, true);

const ELBE_PFAD = weicherPfadAus(ELBE, false);

/** Flacher Bogen über der Grundlinie (Hügel bzw. Höhenlinie), ohne Schluss-Z. */
function bogen(x: number, y: number, breite: number): string {
	return `M${String(x - breite / 2)} ${String(y)} C${String(x - breite / 4)} ${String(y - breite * 0.55)} ${String(x + breite / 4)} ${String(y - breite * 0.55)} ${String(x + breite / 2)} ${String(y)}`;
}

export function KartenSeite() {
	const t = useT();
	const q = useQuestT();
	const sprache = useSprache();
	const forschen = useAltersstufe() === "forschen";
	const { fortschritt } = useFortschritt();
	const id = useId();
	const beschriftungId = `${id}-beschreibung`;

	return (
		<Seite titel={t("karteTitel")}>
			<Erzaehler text={q("karteDoro")} stimmung="winkt" klein />

			<figure className="karte">
				<svg
					className="karte-flaeche"
					viewBox={`${String(-RAND)} ${String(-RAND)} ${String(BREITE + 2 * RAND)} ${String(HOEHE + 2 * RAND)}`}
					role="group"
					aria-labelledby={beschriftungId}
				>
					<g
						className="karte-schmuck"
						aria-hidden="true"
						strokeLinejoin="round"
						strokeLinecap="round"
					>
						<rect
							className="karte-papier"
							x={-RAND + 2}
							y={-RAND + 2}
							width={BREITE + 2 * RAND - 4}
							height={HOEHE + 2 * RAND - 4}
							rx={forschen ? 6 : 18}
						/>
						{forschen ? (
							<>
								<g className="karte-gradnetz">
									{GRADNETZ.laengen.map((l) => (
										<path
											key={`l${String(l.grad)}`}
											d={`M${String(l.x)} ${String(-RAND + 2)} V${String(HOEHE + RAND - 2)}`}
										/>
									))}
									{GRADNETZ.breiten.map((b) => (
										<path
											key={`b${String(b.grad)}`}
											d={`M${String(-RAND + 2)} ${String(b.y)} H${String(BREITE + RAND - 2)}`}
										/>
									))}
								</g>
								<path className="karte-umriss" d={UMRISS_PFAD} />
								{HUEGEL.map((h) => (
									<g
										key={`${String(h.x)},${String(h.y)}`}
										className="karte-hoehenlinie"
									>
										<path d={bogen(h.x, h.y, h.breite)} />
										<path d={bogen(h.x, h.y - 3, h.breite * 0.5)} />
									</g>
								))}
								{BAEUME.map((b) => (
									<circle
										key={`${String(b.x)},${String(b.y)}`}
										className="karte-wald"
										cx={b.x}
										cy={b.y - 8}
										r={5}
									/>
								))}
								<path className="karte-fluss" d={ELBE_PFAD} />
								<g className="karte-gradnetz-text">
									{GRADNETZ.laengen.map((l) => (
										<text
											key={`l${String(l.grad)}`}
											x={l.x - 3}
											y={HOEHE + RAND - 6}
											textAnchor="end"
										>
											{q("karteLaenge", { grad: l.grad })}
										</text>
									))}
									{GRADNETZ.breiten.map((b) => (
										<text key={`b${String(b.grad)}`} x={-RAND + 6} y={b.y - 3}>
											{q("karteBreite", {
												grad: String(b.grad).replace(".", ","),
											})}
										</text>
									))}
								</g>
							</>
						) : (
							<>
								<path
									className="karte-schatten"
									d={UMRISS_PFAD}
									transform="translate(4 5)"
								/>
								<path className="karte-umriss" d={UMRISS_PFAD} />
								{HUEGEL.map((h) => (
									<path
										key={`${String(h.x)},${String(h.y)}`}
										className="karte-huegel"
										d={`${bogen(h.x, h.y, h.breite)} Z`}
									/>
								))}
								{BAEUME.map((b) => (
									<g
										key={`${String(b.x)},${String(b.y)}`}
										className="karte-baum"
									>
										<path
											d={`M${String(b.x)} ${String(b.y)} V${String(b.y - 8)}`}
										/>
										<circle cx={b.x} cy={b.y - 13} r={7} />
									</g>
								))}
								<path className="karte-fluss-rand" d={ELBE_PFAD} />
								<path className="karte-fluss" d={ELBE_PFAD} />
							</>
						)}
						<text className="karte-fluss-name" x={128} y={46} textAnchor="end">
							{q("karteElbe")}
						</text>
						{forschen ? (
							<Nordpfeil x={378} y={252} norden={q("karteNorden")} />
						) : (
							<Kompass x={370} y={262} />
						)}
					</g>

					<g className="karte-bald" aria-hidden="true">
						{BALD_MARKER.map((p) => (
							<g key={`${String(p.x)},${String(p.y)}`}>
								{forschen ? (
									<GesperrtMarke x={p.x} y={p.y} />
								) : p.art === "kiste" ? (
									<Schatzkiste x={p.x - 18} y={p.y - 15} breite={36} />
								) : (
									<Fahne x={p.x - 8} y={p.y - 30} hoehe={34} />
								)}
								<text
									x={p.x}
									y={p.y + (forschen ? 24 : 30)}
									textAnchor="middle"
								>
									{forschen ? q("karteMarkeGesperrt") : t("bald")}
								</text>
							</g>
						))}
					</g>

					{quests.map((quest) => {
						const p = projiziere(
							quest.ort.koordinaten.lon,
							quest.ort.koordinaten.lat,
						);

						return (
							<a
								key={quest.id}
								className="karte-marker"
								href={href({ name: "ort", ortId: quest.id })}
							>
								<circle
									className="karte-marker-flaeche"
									cx={p.x}
									cy={p.y - 16}
									r={34}
								/>
								{forschen ? (
									<>
										<circle
											className="karte-marker-fokus"
											cx={p.x}
											cy={p.y}
											r={20}
										/>
										<circle
											className="karte-marker-ring"
											cx={p.x}
											cy={p.y}
											r={12}
										/>
										<circle
											className="karte-marker-ort"
											cx={p.x}
											cy={p.y}
											r={5}
										/>
									</>
								) : (
									<>
										<circle
											className="karte-marker-fokus"
											cx={p.x}
											cy={p.y - 18}
											r={29}
										/>
										<circle
											className="karte-marker-ort"
											cx={p.x}
											cy={p.y}
											r={5}
										/>
										<circle
											className="karte-marker-plakette"
											cx={p.x}
											cy={p.y - 18}
											r={22}
										/>
										<BurgSymbol x={p.x - 17} y={p.y - 36} groesse={34} />
									</>
								)}
								<text
									className="karte-marker-text"
									x={p.x}
									y={p.y + 30}
									textAnchor="middle"
								>
									{textIn(quest.ort.name, sprache)}
								</text>
							</a>
						);
					})}
				</svg>
				<figcaption id={beschriftungId} className="visuell-versteckt">
					{t("karteBeschreibung")}
				</figcaption>
			</figure>

			<h2 className="visuell-versteckt">{t("orteListe")}</h2>
			<ul className="ortsliste">
				{quests.map((quest) => {
					const erledigt = quest.stationen.filter((s) =>
						fortschritt.erledigteStationen.includes(s.nr),
					).length;

					return (
						<li key={quest.id} className="ort-kachel">
							<span className="ort-kachel-bild">
								<BurgSymbol />
							</span>
							<span className="ort-kachel-text">
								<a
									className="ort-kachel-link"
									href={href({ name: "ort", ortId: quest.id })}
								>
									{textIn(quest.ort.name, sprache)}
								</a>
								<span className="ort-kachel-info">
									{q("ortStationen", { anzahl: quest.stationen.length })}
									{", "}
									{q("ortStand", { erledigt, gesamt: quest.stationen.length })}
								</span>
							</span>
							<span className="ort-kachel-pfeil" aria-hidden="true">
								›
							</span>
						</li>
					);
				})}
				<li className="ort-kachel ort-kachel-bald">
					<span className="ort-kachel-bild">
						{forschen ? (
							<svg
								className="gesperrt-symbol"
								viewBox="-20 -20 40 40"
								aria-hidden="true"
								focusable="false"
							>
								<GesperrtMarke x={0} y={0} />
							</svg>
						) : (
							<Schatzkiste />
						)}
					</span>
					<span className="ort-kachel-text">
						<span className="ort-kachel-name">{q("weitereOrte")}</span>
						<span className="ort-kachel-info">{q("weitereOrteHinweis")}</span>
					</span>
				</li>
			</ul>
		</Seite>
	);
}
