import { useAltersstufe } from "../app/alter";
import { Erzaehler } from "../app/Erzaehler";
import { href } from "../app/router";
import { Seite } from "../app/Seite";
import { TextBlock } from "../app/TextBlock";
import { useFortschritt } from "../app/zustand";
import { albrechtsburg } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import "./items.css";
import { ItemSymbol } from "./ItemSymbol";
import { useItemT } from "./strings";

import type { Stimmung } from "../app/Erzaehler";
import type { ItemStringSchluessel } from "./strings";

/**
 * Album (#/album), in "forschen" "Fundstücke".
 * Erster Bildschirm: Überschrift, der Stand genau einmal (entdecken: Doro in höchstens zwei Sätzen,
 * forschen: eine sachliche Zeile), dann die Fundstücke als kompakte Liste und ein Hauptknopf.
 * Gefundene Fundstücke zeigen Symbol, Name, Marke "gefunden" und ihren Satz; offene einen Umriss und den Fundort.
 */
export function AlbumSeite() {
	const ti = useItemT();
	const sprache = useSprache();
	const forschen = useAltersstufe() === "forschen";
	const { fortschritt } = useFortschritt();
	const items = albrechtsburg.items;
	const gesamt = items.length;
	const anzahl = items.filter((i) => fortschritt.items.includes(i.id)).length;

	const [doroText, stimmung]: [ItemStringSchluessel, Stimmung] =
		anzahl === 0
			? ["doroAlbumLeer", "winkt"]
			: anzahl < gesamt
				? ["doroAlbumTeil", "denkt"]
				: ["doroAlbumVoll", "freut-sich"];

	return (
		<Seite titel={ti("albumTitel")}>
			{forschen ? (
				<p className="album-stand">
					{ti("albumStandForschen", { anzahl, gesamt })}
				</p>
			) : (
				<div className="items-doro">
					<Erzaehler
						text={ti(doroText, { anzahl, gesamt })}
						stimmung={stimmung}
						klein
					/>
				</div>
			)}

			<ul className="album-liste" aria-label={ti("albumSeiteBeschriftung")}>
				{items.map((item) => {
					const gesammelt = fortschritt.items.includes(item.id);
					const station = albrechtsburg.stationen.find(
						(s) => s.item === item.id,
					);

					return (
						<li
							key={item.id}
							className={`album-karte ${gesammelt ? "album-karte-gesammelt" : "album-karte-offen"}`}
						>
							<div className="album-bildfeld">
								<ItemSymbol itemId={item.id} gesammelt={gesammelt} dekorativ />
							</div>
							<div className="album-text">
								<div className="album-kopfzeile">
									<h2 className="album-name">{textIn(item.name, sprache)}</h2>
									<p
										className={`album-marke ${gesammelt ? "album-marke-gefunden" : "album-marke-offen"}`}
									>
										{gesammelt && <span aria-hidden="true">&#10003; </span>}
										{ti(gesammelt ? "gefunden" : "nochNichtGefunden")}
									</p>
								</div>
								{gesammelt ? (
									<TextBlock text={textIn(item.satz, sprache)} />
								) : (
									station && (
										<p className="album-fundort">
											{ti("albumFundort", {
												nr: station.nr,
												titel: textIn(station.titel, sprache),
											})}
										</p>
									)
								)}
							</div>
						</li>
					);
				})}
			</ul>

			<div className="knopf-reihe">
				{anzahl > 0 ? (
					<a
						className={`knopf ${forschen ? "knopf-primaer" : "knopf-akzent"} knopf-gross`}
						href={href({ name: "collage" })}
					>
						{ti("zurCollage")}
					</a>
				) : (
					<a
						className="knopf knopf-primaer knopf-gross"
						href={href({ name: "karte" })}
					>
						{ti("zurKarte")}
					</a>
				)}
			</div>
		</Seite>
	);
}
