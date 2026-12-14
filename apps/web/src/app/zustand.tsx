import {
	createContext,
	useCallback,
	use,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";

import { speicher } from "../storage";
import { LEERER_FORTSCHRITT, STANDARD_EINSTELLUNGEN } from "../storage/types";
import { ereignisseLoeschen } from "./ereignisse";

import type {
	Einstellungen,
	Fortschritt,
	FortschrittKontext,
} from "../storage/types";
import type { ReactNode } from "react";

interface EinstellungenKontext {
	einstellungen: Einstellungen;
	aendereEinstellungen: (teil: Partial<Einstellungen>) => void;
}

const EinstellungenContext = createContext<EinstellungenKontext | null>(null);
const FortschrittContext = createContext<FortschrittKontext | null>(null);

function ohneDoppelte<T>(liste: T[], neu: T): T[] {
	return liste.includes(neu) ? liste : [...liste, neu];
}

/** Hält Einstellungen und Fortschritt, lädt sie beim Start aus dem Speicher und schreibt Änderungen zurück. */
export function ZustandProvider({ children }: { children: ReactNode }) {
	const [einstellungen, setEinstellungen] = useState<Einstellungen>(
		STANDARD_EINSTELLUNGEN,
	);
	const [fortschritt, setFortschritt] =
		useState<Fortschritt>(LEERER_FORTSCHRITT);
	/*
	 * Speichern erst nach dem Laden und erst nach einer Änderung durch das Team,
	 * damit "Daten löschen" den Speicher wirklich leer zurücklässt.
	 */
	const geaendertRef = useRef(false);

	useEffect(() => {
		let aktiv = true;
		speicher
			.laden()
			.then((stand) => {
				if (!aktiv || !stand || geaendertRef.current) {
					return;
				}

				setEinstellungen({ ...STANDARD_EINSTELLUNGEN, ...stand.einstellungen });
				setFortschritt({ ...LEERER_FORTSCHRITT, ...stand.fortschritt });
			})
			.catch(() => undefined);

		return () => {
			aktiv = false;
		};
	}, []);

	useEffect(() => {
		if (!geaendertRef.current) {
			return;
		}

		speicher
			.speichern({ version: 1, einstellungen, fortschritt })
			.catch(() => undefined);
	}, [einstellungen, fortschritt]);

	useEffect(() => {
		const html = document.documentElement;
		if (einstellungen.kontrast === "hoch") {
			html.dataset["kontrast"] = "hoch";
		} else {
			delete html.dataset["kontrast"];
		}
	}, [einstellungen.kontrast]);

	useEffect(() => {
		document.documentElement.dataset["alter"] = einstellungen.altersstufe;
	}, [einstellungen.altersstufe]);

	const aendereEinstellungen = useCallback((teil: Partial<Einstellungen>) => {
		geaendertRef.current = true;
		setEinstellungen((alt) => ({ ...alt, ...teil }));
	}, []);

	const aendereFortschritt = useCallback(
		(f: (alt: Fortschritt) => Fortschritt) => {
			geaendertRef.current = true;
			setFortschritt(f);
		},
		[],
	);

	const fortschrittKontext = useMemo<FortschrittKontext>(
		() => ({
			fortschritt,
			setzeTeamname: (teamname) => {
				aendereFortschritt((alt) => ({ ...alt, teamname }));
			},
			stationAbschliessen: (nr) => {
				aendereFortschritt((alt) => ({
					...alt,
					erledigteStationen: ohneDoppelte(alt.erledigteStationen, nr).sort(
						(a, b) => a - b,
					),
				}));
			},
			ergebnisMerken: (nr, ergebnis) => {
				aendereFortschritt((alt) => ({
					...alt,
					ergebnisse: { ...alt.ergebnisse, [String(nr)]: ergebnis },
				}));
			},
			itemSammeln: (itemId) => {
				aendereFortschritt((alt) => ({
					...alt,
					items: ohneDoppelte(alt.items, itemId),
				}));
			},
			setzeCollage: (collage) => {
				aendereFortschritt((alt) => ({ ...alt, collage }));
			},
			datenLoeschen: async () => {
				try {
					await speicher.datenLoeschen();
				} catch {
					// Speicher nicht verfügbar: Es gibt nichts zu löschen.
				}

				ereignisseLoeschen();
				geaendertRef.current = false;
				setFortschritt(LEERER_FORTSCHRITT);
			},
		}),
		[fortschritt, aendereFortschritt],
	);

	const einstellungenKontext = useMemo(
		() => ({ einstellungen, aendereEinstellungen }),
		[einstellungen, aendereEinstellungen],
	);

	return (
		<EinstellungenContext value={einstellungenKontext}>
			<FortschrittContext value={fortschrittKontext}>
				{children}
			</FortschrittContext>
		</EinstellungenContext>
	);
}

export function useEinstellungen(): EinstellungenKontext {
	const ctx = use(EinstellungenContext);
	if (!ctx) {
		throw new Error(
			"useEinstellungen nur innerhalb von ZustandProvider verwenden",
		);
	}

	return ctx;
}

export function useFortschritt(): FortschrittKontext {
	const ctx = use(FortschrittContext);
	if (!ctx) {
		throw new Error(
			"useFortschritt nur innerhalb von ZustandProvider verwenden",
		);
	}

	return ctx;
}
