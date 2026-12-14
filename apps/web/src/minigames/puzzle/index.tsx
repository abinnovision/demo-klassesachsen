/*
 * Reihenfolge-Puzzle (SPEC 3.1) als senkrechter Zeitstrahl. Logik in logik.ts, hier Darstellung und Bedienung.
 * Bedienung gleichwertig: Ziehen am Griff (Pointer Events), Knöpfe "nach oben"/"nach unten", Pfeiltasten auf der Karte.
 * Jahreszahlen erscheinen erst nach der Lösung, sonst wäre das Rätsel verraten.
 * Darstellung "forschen" (Klasse 6 bis 8): gleicher Ablauf, sachlicher Zeitstrahl (puzzle.css) und Texte (strings.ts).
 * Ruhe: Hilfe (Tipp, Bedienung) als kleiner Knopf in der Kopfzeile neben "früher"; nach "Prüfen" nur richtige Plätze
 * markiert ("passt") und ein Satz als ruhiger Hinweis (Doro spricht auf der Station schon die Anleitung).
 * Falsche Plätze bleiben neutral. "Prüfen" haftet als Leiste am unteren Rand, solange die Karten zu sehen sind.
 * Beim Lösen ruft das Puzzle sofort onFertig (kein eigenes "Weiter"); die Lösung mit Jahreszahlen ersetzt die
 * Karten und steht unter dem kompakten Fund, den die Station oben zeigt. "Weiter" kommt erst danach (Station).
 * Pfeilknöpfe heißen kurz "Karte 2 nach oben"; der Anfang des Kartentexts steht als Beschreibung daneben.
 */

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { useAltersstufe } from "../../app/alter";
import { Erzaehler } from "../../app/Erzaehler";
import { textIn } from "../../content/useText";
import { puzzleBeobachter } from "../beobachtung";
import "../gemeinsam.css";
import { useMinigameHilfe } from "../Hilfe";
import {
	anfang,
	hilfe,
	hilfeVerfuegbar,
	kurzfassung,
	puzzleSchritt,
	startZustand,
	zielBeimZiehen,
} from "./logik";
import "./puzzle.css";
import { puzzleText } from "./strings";
import {
	SymbolGriff,
	SymbolHoch,
	SymbolRichtig,
	SymbolRunter,
} from "./Symbole";

import type { PuzzleConfig, PuzzleKarte } from "../../content/types";
import type { PuzzleWeg } from "../beobachtung";
import type { MinigameProps } from "../types";
import type { PuzzleAktion } from "./logik";
import type { KeyboardEvent, PointerEvent } from "react";

type FokusZiel = "karte" | "oben" | "unten";

const GESCHUETZTES_LEERZEICHEN = String.fromCharCode(0xa0);
/** Abstand zum Fensterrand in Pixeln, ab dem beim Ziehen gescrollt wird. */
const RAND_SCROLLEN = 48;

interface Meldung {
	text: string;
	/** Rückmeldung nach dem Prüfen oder Hinweis nach der Lösungshilfe; beides neutral, nie rot. */
	art: "rueckmeldung" | "hinweis";
}

/** Welche Karte zuletzt eingerastet ist; `n` wechselt, damit die Animation jedes Mal neu startet. */
interface Einrasten {
	id: string;
	n: number;
}

export default function Puzzle({
	config,
	sprache,
	onFertig,
}: MinigameProps<PuzzleConfig>) {
	const alter = useAltersstufe();
	const forschen = alter === "forschen";
	const t = puzzleText(sprache, alter);
	const basisId = useId();
	const hinweisId = `${basisId}-hinweis`;
	const richtig = config.richtig;
	const gesamt = config.karten.length;

	const [zustand, setZustand] = useState(() => startZustand(config));
	const [meldung, setMeldung] = useState<Meldung | null>(null);
	const [ansage, setAnsage] = useState("");
	const [ziehtId, setZiehtId] = useState<string | null>(null);
	const [einrasten, setEinrasten] = useState<Einrasten | null>(null);
	const [beobachter] = useState(puzzleBeobachter);

	/*
	 * Aktueller Stand für Handler, die zwischen zwei Renderläufen mehrfach feuern (Ziehen).
	 * Jede Änderung läuft über schritt(), das Ref und State gemeinsam setzt.
	 */
	const zustandRef = useRef(zustand);
	const kartenRef = useRef(new Map<string, HTMLLIElement>());
	const fokusNachRef = useRef<{ id: string; ziel: FokusZiel } | null>(null);
	const ziehenRef = useRef<{
		id: string;
		pointerId: number;
		von: number;
	} | null>(null);
	const ansagenRef = useRef(0);

	const karteNachId = (id: string): PuzzleKarte | undefined =>
		config.karten.find((k) => k.id === id);
	const kurz = (id: string) => {
		const karte = karteNachId(id);

		return karte ? kurzfassung(textIn(karte.text, sprache)) : id;
	};

	/** Neue Ansage im aria-live-Bereich. Wechselndes Leerzeichen, damit gleiche Sätze erneut vorgelesen werden. */
	const sage = (text: string) => {
		ansagenRef.current += 1;
		setAnsage(
			ansagenRef.current % 2 === 0
				? `${text}${GESCHUETZTES_LEERZEICHEN}`
				: text,
		);
	};

	const schritt = (aktion: PuzzleAktion) => {
		const neu = puzzleSchritt(zustandRef.current, aktion, richtig);
		zustandRef.current = neu;
		setZustand(neu);

		return neu;
	};

	/** Die Karte ist an ihrem neuen Platz: Ansage, kleine Einrast-Bewegung, Beobachtungsdaten. */
	const eingerastet = (id: string, pos: number, weg: PuzzleWeg) => {
		setMeldung(null);
		setEinrasten((alt) => ({ id, n: (alt?.n ?? 0) + 1 }));
		sage(t("verschoben", { karte: kurz(id), pos: pos + 1, gesamt }));
		beobachter.verschoben(weg, id);
	};

	/*
	 * Nach dem Verschieben liegt der Fokus wieder auf dem Element, das ihn vorher hatte. Die Karte bleibt sichtbar,
	 * auch über der haftenden Leiste "Prüfen" (scroll-padding in puzzle.css).
	 */
	useLayoutEffect(() => {
		const ziel = fokusNachRef.current;
		if (!ziel) {
			return;
		}

		fokusNachRef.current = null;
		const element = kartenRef.current
			.get(ziel.id)
			?.querySelector<HTMLElement>(`[data-fokus="${ziel.ziel}"]`);
		if (!element) {
			return;
		}

		if (document.activeElement !== element) {
			element.focus();
		}

		if (!ziehenRef.current) {
			(element as Partial<HTMLElement>).scrollIntoView?.({ block: "nearest" });
		}
	}, [zustand]);

	const verschiebeUm = (id: string, schrittweite: number, ziel: FokusZiel) => {
		const alt = zustandRef.current;
		const von = alt.reihenfolge.indexOf(id);
		const neu = schritt({ typ: "verschieben", id, nach: von + schrittweite });
		if (neu === alt) {
			sage(
				t(schrittweite < 0 ? "schonOben" : "schonUnten", { karte: kurz(id) }),
			);

			return;
		}

		fokusNachRef.current = { id, ziel };
		eingerastet(
			id,
			neu.reihenfolge.indexOf(id),
			ziel === "karte" ? "pfeiltasten" : "knoepfe",
		);
	};

	const legeAn = (id: string, nach: number) => {
		const alt = zustandRef.current;
		const neu = schritt({ typ: "verschieben", id, nach });
		if (neu === alt) {
			return;
		}

		fokusNachRef.current = { id, ziel: "karte" };
		eingerastet(id, neu.reihenfolge.indexOf(id), "pfeiltasten");
	};

	const beiTaste = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
		switch (e.key) {
			case "ArrowUp":
				verschiebeUm(id, -1, "karte");
				break;
			case "ArrowDown":
				verschiebeUm(id, 1, "karte");
				break;
			case "Home":
				legeAn(id, 0);
				break;
			case "End":
				legeAn(id, gesamt - 1);
				break;
			default:
				return;
		}

		e.preventDefault();
	};

	/*
	 * Ziehen: Mit der Maus an der ganzen Karte, mit Finger oder Stift am Griff (sonst könnte man die Seite
	 * nicht mehr scrollen). Die Karte rückt beim Überfahren der Nachbarkarten mit. Bewegung und Loslassen werden
	 * am Fenster verfolgt, damit das Umsortieren im DOM nicht stört.
	 */
	const beiZeigerRunter = (e: PointerEvent<HTMLButtonElement>, id: string) => {
		if (e.pointerType === "mouse" && e.button !== 0) {
			return;
		}

		const amGriff = (e.target as Element).closest(".puzzle-anfasser") !== null;
		if (e.pointerType !== "mouse" && !amGriff) {
			return;
		}

		if (amGriff) {
			e.preventDefault();
		}

		ziehenRef.current = {
			id,
			pointerId: e.pointerId,
			von: zustandRef.current.reihenfolge.indexOf(id),
		};
		setZiehtId(id);
	};

	useEffect(() => {
		if (!ziehtId) {
			return;
		}

		const bewegen = (e: globalThis.PointerEvent) => {
			const z = ziehenRef.current;
			if (!z || e.pointerId !== z.pointerId) {
				return;
			}

			const reihenfolge = zustandRef.current.reihenfolge;
			const mitten = reihenfolge.map((id) => {
				const rahmen = kartenRef.current.get(id)?.getBoundingClientRect();

				return rahmen ? rahmen.top + rahmen.height / 2 : 0;
			});
			const von = reihenfolge.indexOf(z.id);
			const nach = zielBeimZiehen(mitten, von, e.clientY);
			if (nach !== von) {
				fokusNachRef.current = { id: z.id, ziel: "karte" };
				schritt({ typ: "verschieben", id: z.id, nach });
			}

			// Am Rand des Fensters mitscrollen, damit auch lange Listen auf dem Handy erreichbar sind.
			if (e.clientY < RAND_SCROLLEN) {
				window.scrollBy(0, -RAND_SCROLLEN / 2);
			} else if (e.clientY > window.innerHeight - RAND_SCROLLEN) {
				window.scrollBy(0, RAND_SCROLLEN / 2);
			}
		};

		const ende = (e: globalThis.PointerEvent) => {
			const z = ziehenRef.current;
			if (!z || e.pointerId !== z.pointerId) {
				return;
			}

			ziehenRef.current = null;
			setZiehtId(null);
			const pos = zustandRef.current.reihenfolge.indexOf(z.id);
			if (pos !== z.von) {
				eingerastet(z.id, pos, "ziehen");
			}
		};

		window.addEventListener("pointermove", bewegen);
		window.addEventListener("pointerup", ende);
		window.addEventListener("pointercancel", ende);

		return () => {
			window.removeEventListener("pointermove", bewegen);
			window.removeEventListener("pointerup", ende);
			window.removeEventListener("pointercancel", ende);
		};
		// Die Handler lesen den aktuellen Stand über Refs; neu binden nur, wenn ein Ziehen beginnt oder endet.
		// eslint-disable-next-line react-hooks/exhaustive-deps, @eslint-react/exhaustive-deps
	}, [ziehtId]);

	const pruefen = () => {
		const neu = schritt({ typ: "pruefen" });
		beobachter.geprueft(neu.geloest);
		if (neu.geloest) {
			setMeldung(null);
			/*
			 * Gelöst: sofort weiter. Die Station zeigt den Fund oben und setzt den Fokus auf seine Überschrift.
			 * Für Bericht und Urkunde: wie oft geprüft wurde (Fehlversuche plus dieses Prüfen).
			 */
			onFertig({
				geloest: true,
				ergebnis: { typ: "puzzle", pruefungen: neu.fehlversuche + 1 },
			});

			return;
		}

		const anzahl = neu.pruefung?.filter(Boolean).length ?? 0;
		const text = t("teilweiseRichtig", { anzahl, gesamt });
		const mitAngebot = hilfeVerfuegbar(neu)
			? `${text} ${t("hilfeAngebot")}`
			: text;
		setMeldung({ text: mitAngebot, art: "rueckmeldung" });
		sage(mitAngebot);
	};

	const hilfeNutzen = () => {
		beobachter.hilfe("loesungshilfe");
		const ergebnis = hilfe(zustandRef.current.reihenfolge, richtig);
		if (!ergebnis) {
			const text = t("hilfeAllesRichtig");
			setMeldung({ text, art: "hinweis" });
			sage(text);

			return;
		}

		schritt({ typ: "hilfe" });
		setEinrasten((alt) => ({ id: ergebnis.id, n: (alt?.n ?? 0) + 1 }));
		const text = t("hilfeGelegt", {
			karte: kurz(ergebnis.id),
			pos: ergebnis.position + 1,
			gesamt,
		});
		setMeldung({ text, art: "hinweis" });
		sage(text);
	};

	const hilfeTeile = useMinigameHilfe({
		sprache,
		tipp: t("tipp"),
		soGehts: t("soGehts"),
		onOeffnen: () => {
			beobachter.hilfe("hilfe-text");
		},
	});

	if (zustand.geloest) {
		return (
			<div className="kasten puzzle-geloest" data-minigame="puzzle">
				<h2 className="puzzle-geloest-titel erfolg">
					<SymbolRichtig />
					{t("geloestTitel")}
				</h2>
				{forschen ? (
					<p>{t("geloestText")}</p>
				) : (
					<Erzaehler klein stimmung="freut-sich" text={t("geloestText")} />
				)}
				<ol className="puzzle-loesung" aria-label={t("zeitstrahl")}>
					{richtig.map((id, i) => {
						const karte = karteNachId(id);
						if (!karte) {
							return null;
						}

						return (
							<li key={id} style={{ "--i": i }}>
								{karte.jahr && (
									<span className="puzzle-jahr">
										{karte.jahr}
										<span className="visuell-versteckt">: </span>
									</span>
								)}
								<span className="puzzle-loesung-text">
									{textIn(karte.text, sprache)}
								</span>
							</li>
						);
					})}
				</ol>
			</div>
		);
	}

	return (
		<div className="puzzle" data-minigame="puzzle">
			<span className="visuell-versteckt" id={hinweisId}>
				{t("tastenhinweis")}
			</span>

			<div className="puzzle-zeitstrahl">
				<div className="minigame-kopf puzzle-kopf">
					<p className="puzzle-richtung puzzle-richtung-oben">
						<SymbolHoch />
						{t("frueher")}
					</p>
					{hilfeTeile.knopf}
				</div>
				{hilfeTeile.inhalt}
				<ol className="puzzle-liste" aria-label={t("kartenListe")}>
					{zustand.reihenfolge.map((id, index) => {
						const karte = karteNachId(id);
						if (!karte) {
							return null;
						}

						const text = textIn(karte.text, sprache);
						// Nur richtige Plätze werden markiert; falsche bleiben neutral (kein Urteil in Rot).
						const markiert = zustand.pruefung?.[index] === true;
						const markId = `${basisId}-mark-${id}`;
						const anfangId = `${basisId}-anfang-${id}`;
						const klassen = ["puzzle-karte"];
						if (markiert) {
							klassen.push("puzzle-karte-richtig");
						}

						if (ziehtId === id) {
							klassen.push("puzzle-karte-zieht");
						} else if (einrasten?.id === id) {
							klassen.push(`puzzle-karte-rastet-${String(einrasten.n % 2)}`);
						}

						const ganzOben = index === 0;
						const ganzUnten = index === gesamt - 1;

						return (
							<li
								key={id}
								className={klassen.join(" ")}
								data-karte-id={id}
								ref={(el) => {
									if (el) {
										kartenRef.current.set(id, el);
									} else {
										kartenRef.current.delete(id);
									}
								}}
							>
								<span className="puzzle-nummer" aria-hidden="true">
									{index + 1}
								</span>
								<div className="puzzle-blatt">
									<button
										type="button"
										className="puzzle-griff"
										data-fokus="karte"
										aria-label={`${text} ${t("position", { pos: index + 1, gesamt })}`}
										aria-describedby={
											markiert ? `${markId} ${hinweisId}` : hinweisId
										}
										onKeyDown={(e) => {
											beiTaste(e, id);
										}}
										onPointerDown={(e) => {
											beiZeigerRunter(e, id);
										}}
									>
										<span className="puzzle-anfasser">
											<SymbolGriff />
										</span>
										<span className="puzzle-text">{text}</span>
									</button>
									{/* Kurzer Bezug für die Pfeilknöpfe: nur der Anfang des Kartentexts. */}
									<span id={anfangId} className="visuell-versteckt">
										{anfang(text)}
									</span>
									<div className="puzzle-knoepfe">
										<button
											type="button"
											className="knopf puzzle-pfeil"
											data-fokus="oben"
											aria-disabled={ganzOben}
											aria-label={t("karteNachOben", { nr: index + 1 })}
											aria-describedby={anfangId}
											onClick={() => {
												verschiebeUm(id, -1, "oben");
											}}
										>
											<SymbolHoch />
										</button>
										<button
											type="button"
											className="knopf puzzle-pfeil"
											data-fokus="unten"
											aria-disabled={ganzUnten}
											aria-label={t("karteNachUnten", { nr: index + 1 })}
											aria-describedby={anfangId}
											onClick={() => {
												verschiebeUm(id, 1, "unten");
											}}
										>
											<SymbolRunter />
										</button>
									</div>
									{markiert && (
										<p id={markId} className="puzzle-markierung erfolg">
											<SymbolRichtig />
											{t("passt")}
										</p>
									)}
								</div>
							</li>
						);
					})}
				</ol>
				<p className="puzzle-richtung puzzle-richtung-unten">
					<SymbolRunter />
					{t("spaeter")}
				</p>
			</div>

			{/* Ein Satz nach dem Prüfen, ruhig und nie rot. Keine zweite Doro: Sie spricht auf der Station die Anleitung. */}
			{meldung && (
				<div className={`puzzle-meldung puzzle-meldung-${meldung.art}`}>
					<p>{meldung.text}</p>
				</div>
			)}

			{hilfeVerfuegbar(zustand) && (
				<p className="puzzle-loesungshilfe">
					<button type="button" className="knopf" onClick={hilfeNutzen}>
						{t("loesungshilfe")}
					</button>
				</p>
			)}

			{/* Haftet am unteren Rand, solange das Puzzle zu sehen ist; scroll-padding hält fokussierte Karten frei. */}
			<div className="puzzle-pruefen-leiste">
				<button
					type="button"
					className="knopf knopf-akzent knopf-gross"
					onClick={pruefen}
				>
					{t("pruefen")}
				</button>
			</div>

			<p className="visuell-versteckt" aria-live="polite">
				{ansage}
			</p>
		</div>
	);
}
