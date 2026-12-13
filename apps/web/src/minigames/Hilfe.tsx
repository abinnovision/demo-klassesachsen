/*
 * Gleiche Hilfe in allen drei Minigames: ein kleiner Knopf "Hilfe" in der Kopfzeile der Aufgabe (neben "früher",
 * in der Fragekarte, neben der Überschrift des Schritts), von Anfang an sichtbar. Er klappt einen kurzen Tipp und
 * die Bedienhinweise ("So geht's") auf. Knöpfe als Alternative zum Ziehen bleiben immer sichtbar; hier stehen nur
 * die Erklärungen dazu. Knopf und Inhalt sind getrennt, damit jedes Minigame sie an seine Kopfzeile setzen kann.
 */
import { useId, useState } from "react";

import { uebersetze } from "../app/strings";
import { TextBlock } from "../app/TextBlock";
import { mt } from "./strings";

import type { Sprache } from "../content/types";
import type { ReactElement } from "react";

interface Optionen {
	sprache: Sprache;
	tipp: string;
	soGehts: string;
	/** Beim Aufklappen (für die Beobachtungsdaten, E5 'hilfe-text'). */
	onOeffnen?: () => void;
}

export interface MinigameHilfe {
	/** Der Knopf "Hilfe" (aria-expanded), für die Kopfzeile der Aufgabe. */
	knopf: ReactElement;
	/** Der aufklappbare Inhalt, direkt unter der Kopfzeile. */
	inhalt: ReactElement;
}

export function useMinigameHilfe({
	sprache,
	tipp,
	soGehts,
	onOeffnen,
}: Optionen): MinigameHilfe {
	const id = useId();
	const [offen, setOffen] = useState(false);
	const umschalten = () => {
		if (!offen) {
			onOeffnen?.();
		}

		setOffen(!offen);
	};

	const knopf = (
		<button
			type="button"
			className="knopf minigame-hilfe-knopf"
			aria-expanded={offen}
			aria-controls={`${id}-hilfe`}
			onClick={umschalten}
		>
			<svg
				className="minigame-hilfe-symbol"
				viewBox="0 0 24 24"
				aria-hidden="true"
				focusable="false"
			>
				<circle
					cx="12"
					cy="12"
					r="10"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.2"
				/>
				<path
					d="M9.3 9.4a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.3-2.7 4"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.2"
					strokeLinecap="round"
				/>
				<circle cx="12" cy="17.6" r="1.3" fill="currentColor" />
			</svg>
			{uebersetze("hilfe", sprache)}
		</button>
	);
	const inhalt = (
		<div
			id={`${id}-hilfe`}
			className="hinweis minigame-hilfe-inhalt"
			hidden={!offen}
		>
			{offen && (
				<>
					<TextBlock text={`${mt("tipp", sprache)} ${tipp}`}>
						<strong>{mt("tipp", sprache)}</strong> {tipp}
					</TextBlock>
					<TextBlock text={`${mt("soGehts", sprache)} ${soGehts}`}>
						<strong>{mt("soGehts", sprache)}</strong> {soGehts}
					</TextBlock>
				</>
			)}
		</div>
	);

	return { knopf, inhalt };
}
