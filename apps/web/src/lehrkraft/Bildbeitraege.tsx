/*
 * Bildbeiträge freigeben (Bieterinformation 8; LV 4.4): einzeln oder gesammelt freigeben oder ablehnen.
 * Das ist der geschuldete Teil der Lehrkräfte-Ansicht: Freigabe durch die Lehrkraft am Gerät.
 * Im fertigen System gingen nur freigegebene Beiträge über die Schnittstelle in die Ausstellung.
 */
import { freigabeSetzen, useBildbeitraege } from "../app/ereignisse";
import { albrechtsburg, itemNachId } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { useLkT } from "./strings";
import { zeitText } from "./texte";

import type { Bildbeitrag, Freigabe } from "../app/ereignisse";

const SYMBOL: Record<Freigabe, string> = {
	offen: "○",
	freigegeben: "✓",
	abgelehnt: "✕",
};

export function Bildbeitraege({ sage }: { sage: (text: string) => void }) {
	const l = useLkT();
	const sprache = useSprache();
	const beitraege = [...useBildbeitraege()].sort(
		(a, b) => Date.parse(b.erstellt) - Date.parse(a.erstellt),
	);
	const offen = beitraege.filter((b) => b.freigabe === "offen");

	const setze = (b: Bildbeitrag, freigabe: Freigabe) => {
		freigabeSetzen(b.kennung, freigabe);
		sage(
			l("bildAnsage", {
				zeit: zeitText(b.erstellt),
				status: l(`freigabe_${freigabe}`),
			}),
		);
	};

	const alle = (freigabe: Freigabe) => {
		for (const b of offen) {
			freigabeSetzen(b.kennung, freigabe);
		}

		sage(
			l("alleAnsage", {
				anzahl: offen.length,
				status: l(`freigabe_${freigabe}`),
			}),
		);
	};

	const itemNamen = (b: Bildbeitrag) => {
		const namen = b.items.map((id) => {
			const item = itemNachId(albrechtsburg, id);

			return item ? textIn(item.name, sprache) : id;
		});

		return namen.length > 0 ? namen.join(", ") : l("bildKeineItems");
	};

	return (
		<>
			<h2 id="lk-bilder" tabIndex={-1}>
				{l("bilderTitel")}
			</h2>
			<p className="lk-einleitung">{l("bilderText")}</p>
			{beitraege.length === 0 ? (
				<p className="lk-hinweis">{l("bilderLeer")}</p>
			) : (
				<>
					{offen.length > 0 && (
						<div className="knopf-reihe">
							<button
								type="button"
								className="knopf knopf-primaer"
								onClick={() => {
									alle("freigegeben");
								}}
							>
								{l("alleFreigeben", { anzahl: offen.length })}
							</button>
							<button
								type="button"
								className="knopf"
								onClick={() => {
									alle("abgelehnt");
								}}
							>
								{l("alleAblehnen", { anzahl: offen.length })}
							</button>
						</div>
					)}
					<ul className="lk-bilder" aria-label={l("bilderListe")}>
						{beitraege.map((b) => {
							const zeit = zeitText(b.erstellt);

							return (
								<li
									key={b.kennung}
									className={`kasten lk-bild lk-bild-${b.freigabe}`}
								>
									{b.vorschau.startsWith("data:image/") ? (
										<img
											className="lk-bild-vorschau"
											src={b.vorschau}
											alt={l("bildAlt", { zeit })}
											width={128}
											height={128}
										/>
									) : (
										<span
											className="lk-bild-vorschau lk-bild-leer"
											aria-hidden="true"
										/>
									)}
									<div className="lk-bild-text">
										<p className="lk-bild-titel">{l("bildAlt", { zeit })}</p>
										<p>{l("bildItems", { items: itemNamen(b) })}</p>
										<p className="lk-bild-status">
											<span className="lk-symbol" aria-hidden="true">
												{SYMBOL[b.freigabe]}
											</span>{" "}
											{l("bildStatus", { status: l(`freigabe_${b.freigabe}`) })}
										</p>
										<div className="knopf-reihe">
											{b.freigabe !== "freigegeben" && (
												<button
													type="button"
													className="knopf"
													aria-label={`${l("bildFreigeben")}: ${l("bildAlt", { zeit })}`}
													onClick={() => {
														setze(b, "freigegeben");
													}}
												>
													{l("bildFreigeben")}
												</button>
											)}
											{b.freigabe !== "abgelehnt" && (
												<button
													type="button"
													className="knopf"
													aria-label={`${l("bildAblehnen")}: ${l("bildAlt", { zeit })}`}
													onClick={() => {
														setze(b, "abgelehnt");
													}}
												>
													{l("bildAblehnen")}
												</button>
											)}
										</div>
									</div>
								</li>
							);
						})}
					</ul>
				</>
			)}
		</>
	);
}
