import { albrechtsburg } from "../../content/quest";
import { Erzaehler } from "../Erzaehler";
import { Symbol } from "../illustrationen/Symbol";
import {
	BILDSCHIRMLESER_GEPRUEFT,
	LIZENZ_CODE_URL,
	LIZENZ_INHALTE_URL,
	QUELLCODE_URL,
	STAND,
	VERSION,
} from "../konfig";
import { Seite } from "../Seite";
import { useT } from "../strings";
import { TextBlock } from "../TextBlock";
import "./info.css";

import type { SymbolName } from "../illustrationen/Symbol";
import type { ReactNode } from "react";

function datumDeutsch(iso: string): string {
	const [j, m, d] = iso.split("-");

	return j && m && d ? `${d}.${m}.${j}` : iso;
}

/** Ein Abschnitt der Info-Seite als Karte mit Symbol vor der Überschrift. */
function Abschnitt({
	titel,
	symbol,
	children,
}: {
	titel: string;
	symbol: SymbolName;
	children: ReactNode;
}) {
	return (
		<section className="info-abschnitt">
			<h2 className="info-titel">
				<span className="info-titel-symbol">
					<Symbol name={symbol} />
				</span>
				{titel}
			</h2>
			{children}
		</section>
	);
}

/**
 * Info-Seite für Erwachsene. Die Kennzeichnung steht im Abschnitt "Zweck" und in der Fußzeile,
 * nicht zusätzlich als Band (jede Information einmal).
 */
export function InfoSeite() {
	const t = useT();

	return (
		<Seite titel={t("infoTitel")}>
			<Erzaehler text={t("infoDoro")} stimmung="denkt" klein />

			<Abschnitt titel={t("infoZweckTitel")} symbol="gluehbirne">
				<TextBlock text={t("infoZweck")} />
			</Abschnitt>

			<div className="info-raster">
				<Abschnitt titel={t("infoStandTitel")} symbol="kalender">
					<TextBlock
						text={t("infoStand", {
							version: VERSION,
							stand: STAND,
							anzahl: albrechtsburg.stationen.length,
						})}
					/>
				</Abschnitt>

				<Abschnitt titel={t("infoLizenzTitel")} symbol="urkunde">
					<ul>
						<li>
							{t("infoLizenzCode")}{" "}
							<a href={LIZENZ_CODE_URL}>
								{t("lizenztext", { lizenz: "EUPL-1.2" })}
							</a>
						</li>
						<li>
							{t("infoLizenzInhalte")}{" "}
							<a href={LIZENZ_INHALTE_URL}>
								{t("lizenztext", { lizenz: "CC BY-SA 4.0" })}
							</a>
						</li>
					</ul>
					<p>
						<a href={QUELLCODE_URL}>{t("infoQuellcode")}</a>
					</p>
				</Abschnitt>
			</div>

			<Abschnitt titel={t("infoBildbeitragTitel")} symbol="collage">
				<TextBlock text={`${t("infoBildbeitrag")} ${t("kiHinweis")}`} />
			</Abschnitt>

			<Abschnitt titel={t("infoQuellenTitel")} symbol="buecher">
				<TextBlock text={t("infoQuellenHinweis")} />
				<ul>
					{albrechtsburg.quellen.map((q) => (
						<li key={q.url}>
							<a href={q.url}>{q.titel}</a>,{" "}
							{t("infoAbgerufen", { datum: datumDeutsch(q.abgerufen) })}
						</li>
					))}
				</ul>
			</Abschnitt>

			<Abschnitt titel={t("infoDatenschutzTitel")} symbol="schloss">
				<TextBlock text={t("infoDatenschutz")} />
			</Abschnitt>

			<Abschnitt titel={t("infoBarrierefreiheitTitel")} symbol="zugang">
				<TextBlock text={t("infoBarrierefreiheit", { stand: STAND })} />
				<h3>{t("infoPruefungTitel")}</h3>
				<ul>
					<li>{t("infoPruefungAxe")}</li>
					<li>{t("infoPruefungTastatur")}</li>
					<li>
						{t(
							BILDSCHIRMLESER_GEPRUEFT
								? "infoPruefungVorleser"
								: "infoPruefungVorleserOffen",
						)}
					</li>
				</ul>
				<h3>{t("infoEinschraenkungenTitel")}</h3>
				<ul>
					<li>{t("infoEinschraenkungKarte")}</li>
					<li>{t("infoEinschraenkungQr")}</li>
					<li>{t("infoEinschraenkungVorlesen")}</li>
					<li>{t("infoEinschraenkungExport")}</li>
					<li>{t("infoEinschraenkungPruefstelle")}</li>
				</ul>
				<h3>{t("infoBarriereMeldenTitel")}</h3>
				<p>
					{t("infoBarriereMelden")} <a href={QUELLCODE_URL}>{t("quellcode")}</a>
				</p>
			</Abschnitt>
		</Seite>
	);
}
