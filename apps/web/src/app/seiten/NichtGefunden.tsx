import { Erzaehler } from "../Erzaehler";
import { Wegweiser } from "../illustrationen/Wegweiser";
import { href } from "../router";
import { Seite } from "../Seite";
import { useT } from "../strings";
import "./info.css";

export function NichtGefundenSeite() {
	const t = useT();

	return (
		<Seite titel={t("nichtGefundenTitel")}>
			<div className="info-wegweiser">
				<Wegweiser />
			</div>
			<Erzaehler text={t("nichtGefundenDoro")} stimmung="staunt" />
			<p className="info-nichtgefunden-los">
				<a
					className="knopf knopf-primaer knopf-gross"
					href={href({ name: "start" })}
				>
					{t("zurStartseite")}
				</a>
			</p>
		</Seite>
	);
}
