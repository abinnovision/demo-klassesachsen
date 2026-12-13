import { Symbol } from "./illustrationen/Symbol";
import { useT } from "./strings";

/**
 * "Demonstrator der abi group GmbH, Beispielinhalte, kein Produkt der Auftraggeberin" als ruhige Hinweiszeile.
 * `kompakt`: kleine Zeile ohne Band, z. B. auf der Startseite direkt unter der Überschrift.
 */
export function Kennzeichnung({ kompakt = false }: { kompakt?: boolean }) {
	const t = useT();

	return (
		<p className={kompakt ? "kennzeichnung-zeile" : "kennzeichnung-band"}>
			<span
				className={
					kompakt ? "kennzeichnung-zeile-symbol" : "kennzeichnung-band-symbol"
				}
			>
				<Symbol name="info" />
			</span>
			<span>{t("kennzeichnung")}</span>
		</p>
	);
}
