import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAltersstufe } from "../app/alter";
import { Erzaehler } from "../app/Erzaehler";
import { href } from "../app/router";
import { Seite } from "../app/Seite";
import { TextBlock } from "../app/TextBlock";
import { useFortschritt } from "../app/zustand";
import { albrechtsburg, itemNachId } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { CollageExport } from "./CollageExport";
import {
	BASIS_BREITE,
	bereinige,
	drehe,
	entferne,
	ersetze,
	GROESSE_MAX,
	GROESSE_MIN,
	hinzufuegen,
	istGleichePosition,
	nachVorn,
	skaliere,
	verschiebe,
	verschiebeAuf,
} from "./collageLogik";
import {
	HINTERGRUENDE_ENTDECKEN,
	HINTERGRUENDE_FORSCHEN,
	hintergrundLesen,
	hintergrundMerken,
	STANDARD_HINTERGRUND,
	STANDARD_HINTERGRUND_FORSCHEN,
} from "./hintergruende";
import { HintergrundBild } from "./HintergrundBild";
import "./items.css";
import { ItemSymbol } from "./ItemSymbol";
import { useItemT } from "./strings";
import { hatSymbol } from "./symbole";

import type { CollageElement } from "../storage/types";
import type { HintergrundId } from "./hintergruende";
import type { ItemStringSchluessel } from "./strings";
import type { KeyboardEvent, PointerEvent } from "react";

type Aktion =
	| { typ: "verschieben"; dx: number; dy: number }
	| { typ: "drehen"; richtung: 1 | -1 }
	| { typ: "groesse"; richtung: 1 | -1 }
	| { typ: "vorn" }
	| { typ: "entfernen" };

/** Tastenbelegung für ein fokussiertes Fundstück auf der Fläche. */
function aktionFuerTaste(taste: string): Aktion | null {
	switch (taste) {
		case "ArrowLeft":
			return { typ: "verschieben", dx: -1, dy: 0 };
		case "ArrowRight":
			return { typ: "verschieben", dx: 1, dy: 0 };
		case "ArrowUp":
			return { typ: "verschieben", dx: 0, dy: -1 };
		case "ArrowDown":
			return { typ: "verschieben", dx: 0, dy: 1 };
		case "r":
		case "R":
			return { typ: "drehen", richtung: 1 };
		case "l":
		case "L":
			return { typ: "drehen", richtung: -1 };
		case "+":
		case "=":
			return { typ: "groesse", richtung: 1 };
		case "-":
		case "_":
			return { typ: "groesse", richtung: -1 };
		case "Delete":
		case "Backspace":
			return { typ: "entfernen" };
		default:
			return null;
	}
}

const GESCHUETZTES_LEERZEICHEN = String.fromCharCode(0xa0);

interface Zug {
	id: string;
	pointerId: number;
	startX: number;
	startY: number;
	breite: number;
	hoehe: number;
	bewegt: boolean;
}

const HINTERGRUND_NAMEN: Record<HintergrundId, ItemStringSchluessel> = {
	elbufer: "hintergrundElbufer",
	burghof: "hintergrundBurghof",
	sternennacht: "hintergrundSternennacht",
	blatt: "hintergrundBlatt",
	papier: "hintergrundPapier",
	grafik: "hintergrundGrafik",
};

/** Stabile Reihenfolge im DOM (und damit beim Tabben), unabhängig davon, welches Item vorn liegt. */
function sortiere(liste: readonly CollageElement[]): CollageElement[] {
	return [...liste].sort((a, b) =>
		a.id.localeCompare(b.id, "de", { numeric: true }),
	);
}

type WerkzeugSymbolName =
	| "links"
	| "rechts"
	| "oben"
	| "unten"
	| "linksDrehen"
	| "rechtsDrehen"
	| "groesser"
	| "kleiner"
	| "vorn"
	| "weg";

const WERKZEUG_PFADE: Record<WerkzeugSymbolName, string> = {
	links: "M19 12 H5 M11 6 L5 12 L11 18",
	rechts: "M5 12 H19 M13 6 L19 12 L13 18",
	oben: "M12 19 V5 M6 11 L12 5 L18 11",
	unten: "M12 5 V19 M6 13 L12 19 L18 13",
	linksDrehen: "M4 5 V10 H9 M4.5 10 A8 8 0 1 1 6 17",
	rechtsDrehen: "M20 5 V10 H15 M19.5 10 A8 8 0 1 0 18 17",
	groesser: "M12 5 V19 M5 12 H19",
	kleiner: "M5 12 H19",
	vorn: "M4 9 H14 V20 H4 Z M9 4 H20 V15",
	weg: "M4 7 H20 M9 7 V4 H15 V7 M6.5 7 L7.5 20 H16.5 L17.5 7 M10 11 V16 M14 11 V16",
};

/** Kleines Werkzeug-Symbol (Schmuck, der Name steht als Text am Knopf). */
function WerkzeugSymbol({ name }: { name: WerkzeugSymbolName }) {
	return (
		<svg
			className="werkzeug-symbol"
			viewBox="0 0 24 24"
			aria-hidden="true"
			focusable="false"
		>
			<path
				d={WERKZEUG_PFADE[name]}
				fill="none"
				stroke="currentColor"
				strokeWidth="2.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

/**
 * Werkzeugleiste unter der Fläche: Verschieben als Steuerkreuz, daneben Drehen, Größe und Ordnen.
 * Jede Funktion gibt es auch per Tastatur direkt am Item (siehe "So geht's").
 */
function Werkzeugleiste({ onAktion }: { onAktion: (a: Aktion) => void }) {
	const ti = useItemT();
	const pfeil = ({
		symbol,
		text,
		dx,
		dy,
		klasse,
	}: {
		symbol: WerkzeugSymbolName;
		text: string;
		dx: number;
		dy: number;
		klasse: string;
	}) => (
		<button
			type="button"
			className={`knopf werkzeug-pfeil ${klasse}`}
			onClick={() => {
				onAktion({ typ: "verschieben", dx, dy });
			}}
		>
			<WerkzeugSymbol name={symbol} />
			<span className="visuell-versteckt">{text}</span>
		</button>
	);
	const knopf = ({
		symbol,
		text,
		aktion,
		klasse = "",
	}: {
		symbol: WerkzeugSymbolName;
		text: string;
		aktion: Aktion;
		klasse?: string;
	}) => (
		<button
			type="button"
			className={`knopf werkzeug-knopf ${klasse}`}
			onClick={() => {
				onAktion(aktion);
			}}
		>
			<WerkzeugSymbol name={symbol} />
			<span>{text}</span>
		</button>
	);

	return (
		<div className="werkzeugleiste">
			<fieldset className="werkzeug-gruppe werkzeug-gruppe-kreuz">
				<legend>{ti("verschiebenGruppe")}</legend>
				<div className="werkzeug-kreuz">
					{pfeil({
						symbol: "oben",
						text: ti("nachOben"),
						dx: 0,
						dy: -1,
						klasse: "kreuz-oben",
					})}
					{pfeil({
						symbol: "links",
						text: ti("nachLinks"),
						dx: -1,
						dy: 0,
						klasse: "kreuz-links",
					})}
					{pfeil({
						symbol: "rechts",
						text: ti("nachRechts"),
						dx: 1,
						dy: 0,
						klasse: "kreuz-rechts",
					})}
					{pfeil({
						symbol: "unten",
						text: ti("nachUnten"),
						dx: 0,
						dy: 1,
						klasse: "kreuz-unten",
					})}
				</div>
			</fieldset>
			<fieldset className="werkzeug-gruppe">
				<legend>{ti("drehenGruppe")}</legend>
				{knopf({
					symbol: "linksDrehen",
					text: ti("linksDrehen"),
					aktion: {
						typ: "drehen",
						richtung: -1,
					},
				})}
				{knopf({
					symbol: "rechtsDrehen",
					text: ti("rechtsDrehen"),
					aktion: {
						typ: "drehen",
						richtung: 1,
					},
				})}
			</fieldset>
			<fieldset className="werkzeug-gruppe">
				<legend>{ti("groesseGruppe")}</legend>
				{knopf({
					symbol: "groesser",
					text: ti("groesser"),
					aktion: { typ: "groesse", richtung: 1 },
				})}
				{knopf({
					symbol: "kleiner",
					text: ti("kleiner"),
					aktion: { typ: "groesse", richtung: -1 },
				})}
			</fieldset>
			<fieldset className="werkzeug-gruppe">
				<legend>{ti("ordnenGruppe")}</legend>
				{knopf({
					symbol: "vorn",
					text: ti("nachVorn"),
					aktion: { typ: "vorn" },
				})}
				{knopf({
					symbol: "weg",
					text: ti("entfernen"),
					aktion: { typ: "entfernen" },
					klasse: "collage-entfernen",
				})}
			</fieldset>
		</div>
	);
}

/**
 * Collage (#/collage): Fundstücke auf einer Fläche 1:1 anordnen und als Bild (forschen: Bildbeitrag) speichern.
 * Reihenfolge nach "Klarheit und Ruhe": ein Satz, die Fläche oben, darunter die Fundstücke zum Dazulegen,
 * die Werkzeuge des ausgewählten Fundstücks, die Hintergründe als kompakter Streifen und der Hauptknopf.
 * In "forschen" gleiche Funktionen, ruhigere Gestaltung und zwei schlichte Hintergründe mehr.
 */
export function CollageSeite() {
	const ti = useItemT();
	const sprache = useSprache();
	const forschen = useAltersstufe() === "forschen";
	const { fortschritt, setzeCollage } = useFortschritt();

	const gesammelt = albrechtsburg.items.filter(
		(i) => fortschritt.items.includes(i.id) && hatSymbol(i.id),
	);
	const elemente = useMemo(
		() =>
			bereinige(
				fortschritt.collage,
				(id) => hatSymbol(id) && !!itemNachId(albrechtsburg, id),
			),
		[fortschritt.collage],
	);

	const [auswahlId, setAuswahlId] = useState<string | null>(null);
	const [ansage, setAnsage] = useState({ text: "", n: 0 });
	const [gezogen, setGezogen] = useState<CollageElement | null>(null);
	const [fokusZiel, setFokusZiel] = useState<{
		id: string | null;
		n: number;
	} | null>(null);
	const zugRef = useRef<Zug | null>(null);
	const flaecheRef = useRef<HTMLDivElement>(null);
	const knoepfeRef = useRef(new Map<string, HTMLButtonElement>());
	// null: noch nichts gewählt, dann gilt der Standard der Darstellung (Einstellungen laden erst nach dem ersten Rendern).
	const [gewaehlt, setGewaehlt] = useState<HintergrundId | null>(() =>
		hintergrundLesen(null),
	);
	const hintergrund =
		gewaehlt ??
		(forschen ? STANDARD_HINTERGRUND_FORSCHEN : STANDARD_HINTERGRUND);
	const angebot = forschen ? HINTERGRUENDE_FORSCHEN : HINTERGRUENDE_ENTDECKEN;
	// Eine Wahl aus der anderen Darstellung bleibt sichtbar, damit immer genau ein Hintergrund ausgewählt ist.
	const hintergruende = angebot.includes(hintergrund)
		? angebot
		: [...angebot, hintergrund];

	const waehleHintergrund = (id: HintergrundId) => {
		setGewaehlt(id);
		hintergrundMerken(id);
	};

	const auswahl = elemente.find((e) => e.id === auswahlId) ?? null;

	const name = useCallback(
		(e: CollageElement) => {
			const item = itemNachId(albrechtsburg, e.itemId);
			const basis = item ? textIn(item.name, sprache) : e.itemId;
			const gleiche = elemente.filter((x) => x.itemId === e.itemId).length;
			const nr = e.id.slice(e.itemId.length + 1);

			return gleiche > 1 && nr ? `${basis} ${nr}` : basis;
		},
		[elemente, sprache],
	);

	// Gleiche Ansage zweimal hintereinander soll auch zweimal gesprochen werden.
	const sage = (text: string) => {
		setAnsage((alt) => ({
			text: alt.text === text ? `${text}${GESCHUETZTES_LEERZEICHEN}` : text,
			n: alt.n + 1,
		}));
	};

	useEffect(() => {
		if (!fokusZiel) {
			return;
		}

		const ziel = fokusZiel.id
			? knoepfeRef.current.get(fokusZiel.id)
			: flaecheRef.current;
		ziel?.focus();
	}, [fokusZiel]);

	const fuehreAus = (id: string, aktion: Aktion, vonTaste: boolean) => {
		const el = elemente.find((e) => e.id === id);
		if (!el) {
			return;
		}

		const n = name(el);
		switch (aktion.typ) {
			case "verschieben": {
				const neu = verschiebe(el, aktion.dx, aktion.dy);
				if (istGleichePosition(neu, el)) {
					sage(ti("ansageRand", { name: n }));

					return;
				}

				setzeCollage(ersetze(elemente, neu));
				sage(
					ti("ansagePosition", {
						name: n,
						x: Math.round(neu.x),
						y: Math.round(neu.y),
					}),
				);

				return;
			}

			case "drehen": {
				const neu = drehe(el, aktion.richtung);
				setzeCollage(ersetze(elemente, neu));
				sage(ti("ansageDrehung", { name: n, drehung: neu.drehung }));

				return;
			}

			case "groesse": {
				const neu = skaliere(el, aktion.richtung);
				if (neu.groesse !== el.groesse) {
					setzeCollage(ersetze(elemente, neu));
				}

				const groesse = Math.round(neu.groesse * 100);
				const amRand =
					neu.groesse === GROESSE_MIN || neu.groesse === GROESSE_MAX;
				sage(
					ti(amRand ? "ansageGroesseGrenze" : "ansageGroesse", {
						name: n,
						groesse,
					}),
				);

				return;
			}

			case "vorn": {
				setzeCollage(nachVorn(elemente, id));
				sage(ti("ansageVorn", { name: n }));

				return;
			}

			case "entfernen": {
				const sortiert = sortiere(elemente);
				const index = sortiert.findIndex((e) => e.id === id);
				const rest = entferne(elemente, id);
				const naechstes =
					sortiere(rest)[Math.min(index, rest.length - 1)] ?? null;
				setzeCollage(rest);
				setAuswahlId(naechstes?.id ?? null);
				sage(ti("ansageEntfernt", { name: n }));
				// Fokus nicht verlieren: auf das nächste Item oder, wenn keins mehr da ist, auf die Fläche.
				if (vonTaste || !naechstes) {
					setFokusZiel((alt) => ({
						id: naechstes?.id ?? null,
						n: (alt?.n ?? 0) + 1,
					}));
				}
			}
		}
	};

	const neuesItem = (itemId: string) => {
		const neu = hinzufuegen(elemente, itemId);
		const el = neu[neu.length - 1];
		if (!el) {
			return;
		}

		setzeCollage(neu);
		setAuswahlId(el.id);
		const item = itemNachId(albrechtsburg, itemId);
		sage(
			ti("ansageHinzugefuegt", {
				name: item ? textIn(item.name, sprache) : itemId,
			}),
		);
	};

	const beiTaste = (
		e: KeyboardEvent<HTMLButtonElement>,
		el: CollageElement,
	) => {
		if (e.altKey || e.ctrlKey || e.metaKey) {
			return;
		}

		const aktion = aktionFuerTaste(e.key);
		if (!aktion) {
			return;
		}

		e.preventDefault();
		setAuswahlId(el.id);
		fuehreAus(el.id, aktion, true);
	};

	const beiZeigerStart = (
		e: PointerEvent<HTMLButtonElement>,
		el: CollageElement,
	) => {
		if (e.pointerType === "mouse" && e.button !== 0) {
			return;
		}

		const rect = flaecheRef.current?.getBoundingClientRect();
		if (!rect || rect.width === 0) {
			return;
		}

		(e.currentTarget as Partial<HTMLElement>).setPointerCapture?.(e.pointerId);
		zugRef.current = {
			id: el.id,
			pointerId: e.pointerId,
			startX: e.clientX,
			startY: e.clientY,
			breite: rect.width,
			hoehe: rect.height,
			bewegt: false,
		};
		setAuswahlId(el.id);
	};

	const beiZeigerBewegung = (
		e: PointerEvent<HTMLButtonElement>,
		el: CollageElement,
	) => {
		const z = zugRef.current;
		if (!z || z.pointerId !== e.pointerId || z.id !== el.id) {
			return;
		}

		const dx = e.clientX - z.startX;
		const dy = e.clientY - z.startY;
		if (!z.bewegt && Math.hypot(dx, dy) < 4) {
			return;
		}

		z.bewegt = true;
		setGezogen(
			verschiebeAuf(
				el,
				el.x + (dx / z.breite) * 100,
				el.y + (dy / z.hoehe) * 100,
			),
		);
	};

	const beiZeigerEnde = (
		e: PointerEvent<HTMLButtonElement>,
		el: CollageElement,
	) => {
		const z = zugRef.current;
		if (!z || z.pointerId !== e.pointerId) {
			return;
		}

		zugRef.current = null;
		if (z.bewegt && gezogen && gezogen.id === el.id) {
			const neu = verschiebeAuf(
				el,
				Math.round(gezogen.x),
				Math.round(gezogen.y),
			);
			setzeCollage(ersetze(elemente, neu));
			sage(ti("ansagePosition", { name: name(el), x: neu.x, y: neu.y }));
		}

		setGezogen(null);
	};

	const beiZeigerAbbruch = () => {
		zugRef.current = null;
		setGezogen(null);
	};

	const anzeigen = sortiere(elemente);
	// Vom Speichern ist erst die Rede, wenn etwas auf der Fläche liegt (dann gibt es den Knopf).
	const einleitung: ItemStringSchluessel =
		elemente.length === 0 ? "collageEinleitungLeer" : "collageEinleitung";
	// Hintergründe gleichmäßig verteilen: 4 als 2 x 2, 6 als 3 x 2 (breit: alle in einer Reihe, wenn es passt).
	const spalten =
		hintergruende.length <= 3
			? hintergruende.length
			: Math.ceil(hintergruende.length / 2);
	const ebene = new Map(elemente.map((e, i) => [e.id, i + 1]));

	return (
		<Seite titel={ti("collageTitel")}>
			{gesammelt.length === 0 ? (
				<>
					<TextBlock text={ti("collageLeer")} />
					<div className="knopf-reihe">
						<a
							className="knopf knopf-primaer knopf-gross"
							href={href({ name: "karte" })}
						>
							{ti("zurKarte")}
						</a>
					</div>
				</>
			) : (
				<>
					{forschen ? (
						<TextBlock text={ti(einleitung)} />
					) : (
						<div className="items-doro">
							<Erzaehler text={ti(einleitung)} stimmung="winkt" klein />
						</div>
					)}

					<div className="collage-rahmen">
						<div
							ref={flaecheRef}
							className="collage-flaeche"
							role="group"
							aria-label={ti("flaecheBeschriftung")}
							tabIndex={-1}
							data-hintergrund={hintergrund}
						>
							<HintergrundBild
								id={hintergrund}
								className="collage-flaeche-hintergrund"
							/>
							{anzeigen.length === 0 && (
								<p className="collage-flaeche-leer">{ti("flaecheLeer")}</p>
							)}
							{anzeigen.map((original) => {
								const el =
									gezogen && gezogen.id === original.id ? gezogen : original;

								return (
									<button
										key={el.id}
										ref={(knoten) => {
											if (knoten) {
												knoepfeRef.current.set(el.id, knoten);
											} else {
												knoepfeRef.current.delete(el.id);
											}
										}}
										type="button"
										className={`collage-element${el.id === auswahl?.id ? " collage-element-auswahl" : ""}`}
										style={{
											left: `${String(el.x)}%`,
											top: `${String(el.y)}%`,
											width: `${String(BASIS_BREITE * el.groesse)}%`,
											zIndex: ebene.get(el.id) ?? 1,
											transform: `translate(-50%, -50%) rotate(${String(el.drehung)}deg)`,
										}}
										aria-label={name(original)}
										aria-pressed={el.id === auswahl?.id}
										aria-describedby="collage-tasten"
										data-x={el.x}
										data-y={el.y}
										data-drehung={el.drehung}
										data-groesse={el.groesse}
										onClick={() => {
											setAuswahlId(el.id);
										}}
										onFocus={() => {
											setAuswahlId(el.id);
										}}
										onKeyDown={(e) => {
											beiTaste(e, original);
										}}
										onPointerDown={(e) => {
											beiZeigerStart(e, original);
										}}
										onPointerMove={(e) => {
											beiZeigerBewegung(e, original);
										}}
										onPointerUp={(e) => {
											beiZeigerEnde(e, original);
										}}
										onPointerCancel={beiZeigerAbbruch}
										onLostPointerCapture={beiZeigerAbbruch}
									>
										<ItemSymbol itemId={el.itemId} dekorativ />
									</button>
								);
							})}
						</div>
					</div>

					<p
						className="collage-ansage"
						role="status"
						aria-live="polite"
						aria-atomic="true"
						data-n={ansage.n}
					>
						{ansage.text}
					</p>

					<section
						className="collage-abschnitt"
						aria-labelledby="collage-vorrat-titel"
					>
						<h2 id="collage-vorrat-titel" className="collage-abschnitt-titel">
							{ti("hinzufuegenTitel")}
						</h2>
						<ul className="collage-vorrat">
							{gesammelt.map((item) => (
								<li key={item.id}>
									<button
										type="button"
										className="knopf collage-sticker"
										onClick={() => {
											neuesItem(item.id);
										}}
									>
										<span className="collage-sticker-symbol">
											<ItemSymbol itemId={item.id} dekorativ />
										</span>
										<span className="collage-sticker-name">
											{textIn(item.name, sprache)}
											<span className="visuell-versteckt">
												{" "}
												{ti("hinzufuegenVerb")}
											</span>
										</span>
									</button>
								</li>
							))}
						</ul>
					</section>

					{elemente.length > 0 && (
						<section
							className="collage-abschnitt collage-werkzeug"
							aria-labelledby="collage-steuerung-titel"
						>
							<h2
								id="collage-steuerung-titel"
								className="collage-abschnitt-titel"
							>
								{ti("steuerungTitel")}
							</h2>
							{auswahl ? (
								<>
									<p className="collage-auswahl">
										<span className="collage-auswahl-symbol">
											<ItemSymbol itemId={auswahl.itemId} dekorativ />
										</span>
										<span>
											<strong>
												{ti("ausgewaehlt", { name: name(auswahl) })}
											</strong>
											<span className="visuell-versteckt">
												{" "}
												{ti("zustand", {
													x: Math.round(auswahl.x),
													y: Math.round(auswahl.y),
													drehung: auswahl.drehung,
													groesse: Math.round(auswahl.groesse * 100),
												})}
											</span>
										</span>
									</p>
									<Werkzeugleiste
										onAktion={(a) => {
											fuehreAus(auswahl.id, a, false);
										}}
									/>
								</>
							) : (
								<p className="collage-werkzeug-leer">{ti("keineAuswahl")}</p>
							)}
							<details className="collage-tipps">
								<summary>{ti("tastenHilfeTitel")}</summary>
								<p id="collage-tasten">{ti("tastenHilfe")}</p>
							</details>
						</section>
					)}

					<section
						className="collage-abschnitt collage-hintergrund-abschnitt"
						aria-labelledby="collage-hintergrund-titel"
					>
						<h2
							id="collage-hintergrund-titel"
							className="collage-abschnitt-titel"
						>
							{ti("hintergrundTitel")}
						</h2>
						<div
							className="collage-hintergruende"
							role="radiogroup"
							aria-labelledby="collage-hintergrund-titel"
							data-anzahl={hintergruende.length}
							style={{ "--spalten": spalten }}
						>
							{hintergruende.map((id) => (
								<label key={id} className="collage-hintergrund-wahl">
									<input
										type="radio"
										name="collage-hintergrund"
										value={id}
										checked={hintergrund === id}
										onChange={() => {
											waehleHintergrund(id);
										}}
									/>
									<HintergrundBild
										id={id}
										className="collage-hintergrund-bild"
										ausschnitt
									/>
									<span className="collage-hintergrund-name">
										{ti(HINTERGRUND_NAMEN[id])}
									</span>
								</label>
							))}
						</div>
					</section>

					{elemente.length > 0 && (
						<CollageExport elemente={elemente} hintergrund={hintergrund} />
					)}
				</>
			)}
		</Seite>
	);
}
