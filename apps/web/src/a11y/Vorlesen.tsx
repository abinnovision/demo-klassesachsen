/*
 * Knopf "Vorlesen" an jedem TextBlock. Sichtbar nur, wenn in den Einstellungen "Vorlesen" an ist.
 * Start, Pause/Weiterlesen und Stopp über speechSynthesis, nur mit lokaler deutscher Stimme.
 * Gibt es keine, erscheint einmal pro Seite der Hinweis "keineOfflineStimme" statt einer Online-Stimme.
 */

import {
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useSyncExternalStore,
} from "react";

import { useT } from "../app/strings";
import { useEinstellungen } from "../app/zustand";
import {
	pausieren,
	stimmenAbonnieren,
	stimmenSchnappschuss,
	stoppen,
	vorleseAbonnieren,
	vorlesen,
	vorleseSchnappschuss,
	weiterlesen,
} from "./sprachausgabe";
import "./vorlesen.css";

// Der Hinweis "keine Offline-Stimme" erscheint nur am ersten Textblock der Seite, nicht an jedem.
let hinweisAnwaerter: string[] = [];

const hinweisHoerer = new Set<() => void>();

function hinweisMelden(id: string): () => void {
	hinweisAnwaerter = [...hinweisAnwaerter, id];
	hinweisHoerer.forEach((h) => {
		h();
	});

	return () => {
		hinweisAnwaerter = hinweisAnwaerter.filter((a) => a !== id);
		hinweisHoerer.forEach((h) => {
			h();
		});
	};
}

function hinweisAbonnieren(h: () => void): () => void {
	hinweisHoerer.add(h);

	return () => hinweisHoerer.delete(h);
}

const ersterAnwaerter = () => hinweisAnwaerter[0] ?? null;

function KeineStimme({ id }: { id: string }) {
	const t = useT();
	const erster = useSyncExternalStore(
		hinweisAbonnieren,
		ersterAnwaerter,
		ersterAnwaerter,
	);
	useEffect(() => hinweisMelden(id), [id]);

	// Die Statusregion bleibt stehen, damit der Hinweis beim Einschalten angesagt wird.
	return (
		<div role="status" className="vorlesen-status">
			{erster === id && (
				<p className="vorlesen-hinweis">{t("keineOfflineStimme")}</p>
			)}
		</div>
	);
}

function Symbol({
	art,
}: {
	art: "lautsprecher" | "pause" | "weiter" | "stopp";
}) {
	return (
		<svg
			className="vorlesen-symbol"
			viewBox="0 0 20 20"
			aria-hidden="true"
			focusable="false"
		>
			{art === "lautsprecher" && (
				<>
					<path d="M3 7.5h3l4.5-3.5v12L6 12.5H3z" fill="currentColor" />
					<path
						d="M13 7a4 4 0 0 1 0 6M15 4.5a7.5 7.5 0 0 1 0 11"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
					/>
				</>
			)}
			{art === "pause" && (
				<>
					<rect
						x="4.5"
						y="4"
						width="3.5"
						height="12"
						rx="1"
						fill="currentColor"
					/>
					<rect
						x="12"
						y="4"
						width="3.5"
						height="12"
						rx="1"
						fill="currentColor"
					/>
				</>
			)}
			{art === "weiter" && <path d="M6 4l10 6-10 6z" fill="currentColor" />}
			{art === "stopp" && (
				<rect
					x="4.5"
					y="4.5"
					width="11"
					height="11"
					rx="1.5"
					fill="currentColor"
				/>
			)}
		</svg>
	);
}

function VorlesenSteuerung({ text }: VorlesenKnopfProps) {
	const { einstellungen } = useEinstellungen();
	const t = useT();
	const id = useId();
	const { laedt, stimme } = useStimme();
	const stand = useVorleseStand();
	const hauptKnopfRef = useRef<HTMLButtonElement>(null);
	const stoppHatFokusRef = useRef(false);
	const zustand = stand.id === id ? stand.zustand : "aus";

	// Unmount (Seitenwechsel, Vorlesen ausgeschaltet) oder neuer Text (andere Sprachfassung): Vorlesen endet.
	useEffect(
		() => () => {
			stoppen(id);
		},
		[id, text],
	);

	// Endet das Vorlesen von selbst, verschwindet der Knopf "Stopp". Hatte er den Fokus, geht er an "Vorlesen".
	useLayoutEffect(() => {
		if (zustand !== "aus" || !stoppHatFokusRef.current) {
			return;
		}

		stoppHatFokusRef.current = false;
		const aktiv = document.activeElement;
		if (aktiv === null || aktiv === document.body) {
			hauptKnopfRef.current?.focus();
		}
	}, [zustand]);

	if (laedt) {
		return null;
	}

	if (!stimme) {
		return <KeineStimme id={id} />;
	}

	const haupt =
		zustand === "spricht"
			? {
					label: t("vorlesenPause"),
					symbol: "pause" as const,
					aktion: () => {
						pausieren(id);
					},
				}
			: zustand === "pausiert"
				? {
						label: t("vorlesenWeiter"),
						symbol: "weiter" as const,
						aktion: () => {
							weiterlesen(id);
						},
					}
				: {
						label: t("vorlesenStarten"),
						symbol: "lautsprecher" as const,
						aktion: () => {
							vorlesen({ id, text, stimme, tempo: einstellungen.vorleseTempo });
						},
					};

	return (
		<div className="vorlesen" data-zustand={zustand}>
			<button
				ref={hauptKnopfRef}
				type="button"
				className="knopf vorlesen-knopf"
				onClick={haupt.aktion}
			>
				<Symbol art={haupt.symbol} />
				{haupt.label}
			</button>
			{zustand !== "aus" && (
				<button
					type="button"
					className="knopf vorlesen-knopf"
					onFocus={() => {
						stoppHatFokusRef.current = true;
					}}
					onBlur={(e) => {
						if (e.relatedTarget) {
							stoppHatFokusRef.current = false;
						}
					}}
					onClick={() => {
						stoppHatFokusRef.current = false;
						stoppen(id);
						hauptKnopfRef.current?.focus();
					}}
				>
					<Symbol art="stopp" />
					{t("vorlesenStopp")}
				</button>
			)}
		</div>
	);
}

export interface VorlesenKnopfProps {
	/** Der Text in der aktuellen Sprachfassung. */
	text: string;
}

export function VorlesenKnopf({ text }: VorlesenKnopfProps) {
	const { einstellungen } = useEinstellungen();
	if (!einstellungen.vorlesen || text.trim() === "") {
		return null;
	}

	return <VorlesenSteuerung text={text} />;
}

/** Liefert die gewählte lokale deutsche Stimme und ob die Stimmen noch laden. */
export function useStimme() {
	return useSyncExternalStore(
		stimmenAbonnieren,
		stimmenSchnappschuss,
		stimmenSchnappschuss,
	);
}

/** Welcher Knopf gerade vorliest und ob er spricht oder pausiert. */
export function useVorleseStand() {
	return useSyncExternalStore(
		vorleseAbonnieren,
		vorleseSchnappschuss,
		vorleseSchnappschuss,
	);
}
