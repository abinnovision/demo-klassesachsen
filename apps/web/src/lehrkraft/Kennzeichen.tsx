import { useLkT } from "./strings";

import type { GruppeMitDaten } from "./modell";

/**
 * Kleines Etikett: Beispiel, auf diesem Gerät oder neu angelegt. Entfällt, wenn der Name es schon sagt
 * (Gruppe auf diesem Gerät ohne Teamnamen), damit nichts doppelt steht.
 */
export function Kennzeichen({ d }: { d: GruppeMitDaten }) {
	const l = useLkT();
	if (d.ohneNamen) {
		return null;
	}

	const herkunft = d.gruppe.herkunft;
	const text =
		herkunft === "beispiel"
			? l("beispiel")
			: herkunft === "geraet"
				? l("diesesGeraet")
				: l("neu");

	return (
		<span className={`lk-etikett lk-etikett-${herkunft}`}>
			<span className="visuell-versteckt">(</span>
			{text}
			<span className="visuell-versteckt">)</span>
		</span>
	);
}

/** Kleine Marke mit der Nummer der Funktion aus der Ausschreibung (F1 bis F8), für Bewertende. */
export function FMarke({ nr }: { nr: string }) {
	const l = useLkT();

	return <span className="lk-f">{l("fMarke", { nr })}</span>;
}
