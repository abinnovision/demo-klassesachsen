import { useEffect, useRef, useState } from "react";

import { useAltersstufe } from "../app/alter";
import { bildbeitragMerken } from "../app/ereignisse";
import { href } from "../app/router";
import { erstelleBildbeitrag } from "./export";
import { useItemT } from "./strings";

import type { CollageElement } from "../storage/types";

interface Ergebnis {
	/** Collage, aus der die Dateien entstanden sind (zum Erkennen späterer Änderungen). */
	stand: string;
	bildUrl: string;
	vorschauUrl: string;
	jsonUrl: string;
	dateien: { bild: string; vorschau: string; metadaten: string };
}

function freigeben(e: Ergebnis | null) {
	if (!e) {
		return;
	}

	URL.revokeObjectURL(e.bildUrl);
	URL.revokeObjectURL(e.vorschauUrl);
	URL.revokeObjectURL(e.jsonUrl);
}

/**
 * Speichern als Bildbeitrag (LV 4.4, technisch unverändert: PNG 2048 x 2048, Vorschau 512 x 512, Metadaten ohne Namen).
 * Die Dateien entstehen lokal und werden über blob-URLs heruntergeladen. Die Seite nennt keine Formate;
 * die technischen Angaben stehen auf der Info-Seite.
 */
export function CollageExport({
	elemente,
	hintergrund,
}: {
	elemente: readonly CollageElement[];
	/** Gewählte Hintergrund-Szene (wird mitgerendert). */
	hintergrund: string;
}) {
	const ti = useItemT();
	const forschen = useAltersstufe() === "forschen";
	const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
	const [laeuft, setLaeuft] = useState(false);
	const [meldung, setMeldung] = useState("");
	const [fehler, setFehler] = useState("");
	const aktuellRef = useRef<Ergebnis | null>(null);
	const ergebnisBereichRef = useRef<HTMLDivElement>(null);
	const stand = JSON.stringify({ hintergrund, elemente });
	const veraltet = ergebnis !== null && ergebnis.stand !== stand;

	useEffect(
		() => () => {
			freigeben(aktuellRef.current);
		},
		[],
	);

	// Neue Dateien erscheinen unter der Leiste: ins Bild holen, der Fokus bleibt auf dem Knopf.
	useEffect(() => {
		if (ergebnis) {
			ergebnisBereichRef.current?.scrollIntoView({ block: "nearest" });
		}
	}, [ergebnis]);

	const erstellen = async () => {
		if (laeuft || elemente.length === 0) {
			return;
		}

		setLaeuft(true);
		setFehler("");
		setMeldung(ti("exportLaeuft"));
		try {
			const b = await erstelleBildbeitrag(elemente, hintergrund);
			const neu: Ergebnis = {
				stand,
				bildUrl: URL.createObjectURL(b.bild),
				vorschauUrl: URL.createObjectURL(b.vorschau),
				jsonUrl: URL.createObjectURL(b.json),
				dateien: b.dateien,
			};
			/*
			 * Für die Lehrkräfte-Ansicht merken (nur auf dem Gerät, ohne Namen). Die Freigabe für die
			 * Ausstellung erteilt dort die Lehrkraft.
			 */
			bildbeitragMerken({
				kennung: b.kennung,
				erstellt: b.metadaten.erstellt,
				vorschau: b.merkVorschau,
				items: b.metadaten.items,
			});
			freigeben(aktuellRef.current);
			aktuellRef.current = neu;
			setErgebnis(neu);
			setMeldung(ti("exportFertig"));
		} catch {
			setMeldung("");
			setFehler(ti("exportFehler"));
		} finally {
			setLaeuft(false);
		}
	};

	return (
		<>
			{/* Haftende Leiste: Der Hauptknopf bleibt beim Gestalten am unteren Rand sichtbar (items.css). */}
			<div className="collage-speichern-leiste">
				<button
					type="button"
					className={`knopf ${forschen ? "knopf-primaer" : "knopf-akzent"} knopf-gross`}
					aria-disabled={laeuft}
					aria-describedby="collage-export-erklaerung"
					onClick={() => void erstellen()}
				>
					{ti("exportStarten")}
				</button>
				<p className="collage-export-meldung" role="status" aria-live="polite">
					{veraltet ? "" : meldung}
				</p>
			</div>
			<div className="collage-abschnitt collage-export">
				<p className="feld-hilfe" id="collage-export-erklaerung">
					{ti("exportErklaerung")}
				</p>
				<p className="fehler" role="alert">
					{fehler}
				</p>
				{veraltet && <p className="hinweis">{ti("exportVeraltet")}</p>}
				{ergebnis && !veraltet && (
					<div className="kasten collage-dateien" ref={ergebnisBereichRef}>
						<img
							className="collage-vorschau"
							src={ergebnis.vorschauUrl}
							width={256}
							height={256}
							alt={ti("vorschauAlt")}
						/>
						<div className="collage-dateien-text">
							<h2 className="collage-abschnitt-titel">{ti("dateienTitel")}</h2>
							<ul>
								<li>
									<a
										className="knopf"
										href={ergebnis.bildUrl}
										download={ergebnis.dateien.bild}
									>
										{ti("dateiPng")}
									</a>
								</li>
								<li>
									<a
										className="knopf"
										href={ergebnis.vorschauUrl}
										download={ergebnis.dateien.vorschau}
									>
										{ti("dateiVorschau")}
									</a>
								</li>
								<li>
									<a
										className="knopf"
										href={ergebnis.jsonUrl}
										download={ergebnis.dateien.metadaten}
									>
										{ti("dateiJson")}
									</a>
								</li>
							</ul>
						</div>
						<p className="collage-ausstellung">
							{ti("ausstellungHinweis")}{" "}
							<a href={href({ name: "lehrkraft" })}>{ti("zurLehrkraft")}</a>
						</p>
					</div>
				)}
			</div>
		</>
	);
}
