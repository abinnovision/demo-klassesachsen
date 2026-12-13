/*
 * Erzählerfigur "Doro, die Dohle" (Grobkonzept 1.2: Erzählerfigur führt altersgerecht und mit Witz durch die Quests).
 * Doro ist frei erfunden. Sie gibt Hinweise, macht Mut und kommentiert, erzählt aber keine Fakten,
 * die nicht in content/ stehen. Ihre Sätze stehen in den strings.ts der jeweiligen Ordner, in beiden Fassungen.
 *
 * Verwendung: <Erzaehler text={t('...')} stimmung="freut-sich" />
 * Die Figur ist Schmuck (aria-hidden); der Text ist normaler Seitentext mit Vorlese-Knopf.
 * Die Sprechblase ist ein Textblock (Klasse "textblock"), wie <TextBlock>.
 *
 * Darstellung "forschen" (Klasse 6 bis 8): Doro tritt zurück. Statt großer Figur mit Sprechblase steht
 * eine kleine Figur neben einem kurzen, sachlichen "Hinweis", ohne Winken und ohne Funkeln.
 * Das geschieht automatisch; die Texte wählt useT() über die Fassung `<schluessel>Forschen`.
 */
import { VorlesenKnopf } from "../a11y/Vorlesen";
import { useAltersstufe } from "./alter";
import "./erzaehler.css";
import { useT } from "./strings";

import type { ReactNode } from "react";

// Farben der Figur. Fest, damit Doro überall gleich aussieht; die Umrisslinie folgt dem Modus "hoher Kontrast".
const GEFIEDER = "#3d4252";

const GEFIEDER_DUNKEL = "#2c303c";

const BAUCH = "#596072";

const NACKEN = "#a3aab9";

const AUGE = "#eef6fd";

const PUPILLE = "#16171d";

const SCHNABEL = "#3b3631";

const WANGE = "#f2a58b";

const FUESSE = "#d98f2b";

const FUNKELN = "#f7c948";

interface Umriss {
	stroke: string;
	strokeWidth: number;
	strokeLinejoin: "round";
	strokeLinecap: "round";
}

/** Auge der Dohle, je nach Stimmung offen, staunend, nachdenklich oder lachend. */
function dohleAuge({
	stimmung,
	umriss,
	s,
}: {
	stimmung: Stimmung | "ruhig";
	umriss: Umriss;
	s: (breite: number) => number;
}) {
	return stimmung === "freut-sich" ? (
		<path d="M73 40 Q79 31 85 40" fill="none" {...umriss} />
	) : (
		<>
			<circle
				cx="79"
				cy="37"
				r={stimmung === "staunt" ? 11 : 9}
				fill={AUGE}
				{...umriss}
				strokeWidth={s(2.5)}
			/>
			{stimmung === "staunt" ? (
				<circle cx="80" cy="37" r="2.6" fill={PUPILLE} />
			) : (
				<>
					<circle
						cx={stimmung === "denkt" ? 82 : 81}
						cy={stimmung === "denkt" ? 34 : 38}
						r="3.8"
						fill={PUPILLE}
					/>
					<circle
						cx={stimmung === "denkt" ? 83.5 : 82.5}
						cy={stimmung === "denkt" ? 32.5 : 36.5}
						r="1.3"
						fill="#ffffff"
					/>
				</>
			)}
		</>
	);
}

export type Stimmung = "winkt" | "denkt" | "freut-sich" | "staunt";

export interface ErzaehlerProps {
	text: string;
	stimmung?: Stimmung;
	/** Zusätzlicher Inhalt in der Sprechblase, z. B. ein Knopf. */
	children?: ReactNode;
	/** Kleine Variante, z. B. in Minigames. */
	klein?: boolean;
}

export function Erzaehler({
	text,
	stimmung = "winkt",
	children,
	klein = false,
}: ErzaehlerProps) {
	const t = useT();
	const notiz = useAltersstufe() === "forschen";
	const klassen = [
		"erzaehler",
		klein && "erzaehler-klein",
		notiz && "erzaehler-notiz",
	]
		.filter(Boolean)
		.join(" ");

	return (
		<aside className={klassen} aria-label={t("erzaehlerName")}>
			{/* Die aside ist der Container: Wird die Blase zu schmal, rutscht sie unter Doro (erzaehler.css). */}
			<div className="erzaehler-innen">
				<div className="erzaehler-figur">
					<Dohle stimmung={stimmung} zurueckhaltend={notiz} />
				</div>
				<div className="erzaehler-blase">
					<p className="erzaehler-name" aria-hidden="true">
						{t(notiz ? "erzaehlerNotiz" : "erzaehlerName")}
					</p>
					<div className="textblock erzaehler-textblock">
						<p className="erzaehler-text">{text}</p>
						<VorlesenKnopf text={text} />
					</div>
					{children ? <div className="erzaehler-zusatz">{children}</div> : null}
				</div>
			</div>
		</aside>
	);
}

/**
 * Doro als eigenes SVG. Flach, dunkle Umrisslinie, wie die Item-Symbole.
 * `zurueckhaltend` (Darstellung "forschen"): kein Winken, kein Funkeln, keine Bewegung.
 */
export function Dohle({
	stimmung = "winkt",
	zurueckhaltend = false,
}: {
	stimmung?: Stimmung;
	zurueckhaltend?: boolean;
}) {
	return (
		<svg
			className={`dohle dohle-${stimmung}${zurueckhaltend ? " dohle-zurueckhaltend" : ""}`}
			viewBox="0 0 120 120"
			aria-hidden="true"
			focusable="false"
		>
			<DohleFormen stimmung={stimmung} zurueckhaltend={zurueckhaltend} />
		</svg>
	);
}

/**
 * Die Formen der Dohle als Gruppe (viewBox 0 0 120 120), damit Doro auch in größeren
 * Illustrationen sitzen kann (z. B. auf einer Zinne im Titelbild der Startseite).
 */
export function DohleFormen({
	stimmung: gewuenscht = "winkt",
	linienFaktor = 1,
	zurueckhaltend = false,
}: {
	stimmung?: Stimmung;
	/** Dickere Linien, wenn Doro verkleinert in einer Illustration steht. */
	linienFaktor?: number;
	/** Ohne Winken und Funkeln (Darstellung "forschen"): Doro sitzt einfach da. */
	zurueckhaltend?: boolean;
}) {
	// 'ruhig' ist die Grundhaltung: Flügel unten, keine Zeichen um den Kopf.
	const stimmung: Stimmung | "ruhig" =
		zurueckhaltend && gewuenscht === "winkt" ? "ruhig" : gewuenscht;
	const s = (breite: number) => breite * linienFaktor;
	const linie = "var(--farbe-linie)";
	const umriss: Umriss = {
		stroke: linie,
		strokeWidth: s(3),
		strokeLinejoin: "round",
		strokeLinecap: "round",
	};
	const fluegelOben = stimmung === "winkt" || stimmung === "freut-sich";

	return (
		<g className="dohle-koerper">
			{/* Funkeln beim Freuen, Ausrufezeichen beim Staunen, Gedankenblasen beim Denken */}
			{stimmung === "freut-sich" && !zurueckhaltend && (
				<g fill={FUNKELN} {...umriss} strokeWidth={s(2)}>
					<path d="M102 12 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" />
					<path d="M18 30 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2 -4.5 -4.5 -2 4.5 -2 Z" />
					<path d="M108 66 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6 Z" />
				</g>
			)}
			{stimmung === "staunt" && (
				<g
					className="dohle-ausruf"
					fill="var(--farbe-akzent)"
					{...umriss}
					strokeWidth={s(2)}
				>
					<path d="M101 6 h7 l-2 17 h-3 Z" />
					<circle cx="104.5" cy="29" r="3" />
				</g>
			)}
			{stimmung === "winkt" && (
				// Bewegungsstriche neben dem erhobenen Flügel
				<path
					d="M22 30 Q18 38 22 46 M14 26 Q8 38 14 50"
					fill="none"
					{...umriss}
					strokeWidth={s(2.5)}
				/>
			)}
			{stimmung === "denkt" && (
				<g fill="#ffffff" {...umriss} strokeWidth={s(2)}>
					<circle cx="98" cy="22" r="3" />
					<circle cx="106" cy="12" r="5" />
				</g>
			)}

			{/* Schwanz */}
			<path
				d="M36 88 L14 102 Q18 111 28 108 L44 98 Z"
				fill={GEFIEDER_DUNKEL}
				{...umriss}
			/>
			{/* hinterer Flügel: beim Winken und Freuen erhoben */}
			{fluegelOben && (
				<path
					className={stimmung === "winkt" ? "dohle-fluegel" : undefined}
					d="M46 74 C34 62 28 44 34 30 C44 40 54 56 58 72 Z"
					fill={GEFIEDER_DUNKEL}
					{...umriss}
				/>
			)}
			{/* Füße */}
			<path
				d="M54 106 L52 114 M47 115 H57 M68 106 L68 114 M63 115 H73"
				fill="none"
				stroke={FUESSE}
				strokeWidth={s(3.5)}
				strokeLinecap="round"
			/>
			{/* Körper und Bauch */}
			<path
				d="M30 84 C28 64 42 52 62 52 C82 52 94 66 92 84 C90 100 78 108 62 108 C44 108 32 100 30 84 Z"
				fill={GEFIEDER}
				{...umriss}
			/>
			<path
				d="M52 104 C46 94 48 80 60 74 C72 70 84 78 86 90 C84 100 74 106 62 106 Z"
				fill={BAUCH}
			/>
			{/* vorderer Flügel */}
			{stimmung === "denkt" ? (
				// Flügelspitze am Kinn, wie beim Nachdenken
				<path
					d="M50 86 C60 78 74 68 88 58 C92 62 88 70 80 76 C70 84 60 90 50 90 Z"
					fill={GEFIEDER_DUNKEL}
					{...umriss}
				/>
			) : stimmung === "freut-sich" ? (
				<path
					d="M64 76 C76 70 88 64 98 56 C100 64 92 76 80 84 C74 88 68 88 64 86 Z"
					fill={GEFIEDER_DUNKEL}
					{...umriss}
				/>
			) : (
				<path
					d="M40 78 C42 92 52 102 66 102 C62 90 56 80 46 72 Z"
					fill={GEFIEDER_DUNKEL}
					{...umriss}
				/>
			)}
			{/* Halstuch, Doros Erkennungszeichen */}
			<path
				d="M50 58 C60 66 78 66 88 56 L90 64 C78 74 60 74 48 66 Z"
				fill="var(--farbe-akzent)"
				{...umriss}
			/>
			<path
				d="M56 68 L50 82 L59 79 L62 70 Z"
				fill="var(--farbe-akzent)"
				{...umriss}
			/>

			{/* Kopf, beim Denken leicht geneigt */}
			<g transform={stimmung === "denkt" ? "rotate(-8 70 40)" : undefined}>
				{stimmung === "staunt" && (
					<path
						d="M62 16 L57 6 M69 14 L69 3 M76 16 L81 7"
						fill="none"
						{...umriss}
					/>
				)}
				<circle cx="70" cy="40" r="25" fill={GEFIEDER} {...umriss} />
				{/* grauer Nacken, typisch für Dohlen */}
				<path
					d="M47 46 C46 32 54 20 66 16 C60 26 58 38 62 52 C56 55 50 53 47 46 Z"
					fill={NACKEN}
				/>
				{/* Wange */}
				<ellipse cx="84" cy="51" rx="4.5" ry="2.8" fill={WANGE} />
				{/* Auge */}
				{dohleAuge({ stimmung, umriss, s })}
				{stimmung === "denkt" && (
					<path
						d="M72 24 Q79 21 87 25"
						fill="none"
						{...umriss}
						strokeWidth={s(2.5)}
					/>
				)}
				{/* Schnabel: beim Staunen offen, beim Freuen ein kleines Lachen */}
				{stimmung === "staunt" ? (
					<>
						<path
							d="M93 38 Q104 37 110 41 L94 44 Z"
							fill={SCHNABEL}
							{...umriss}
							strokeWidth={s(2.5)}
						/>
						<path
							d="M94 48 L107 51 Q101 56 93 53 Z"
							fill={SCHNABEL}
							{...umriss}
							strokeWidth={s(2.5)}
						/>
					</>
				) : stimmung === "freut-sich" ? (
					<>
						<path
							d="M93 40 Q104 40 110 44 L94 46 Z"
							fill={SCHNABEL}
							{...umriss}
							strokeWidth={s(2.5)}
						/>
						<path
							d="M94 48 Q102 50 106 47 Q101 54 94 52 Z"
							fill={SCHNABEL}
							{...umriss}
							strokeWidth={s(2.5)}
						/>
					</>
				) : (
					<path
						d="M93 40 Q104 41 109 46 Q103 50 93 51 Z"
						fill={SCHNABEL}
						{...umriss}
						strokeWidth={s(2.5)}
					/>
				)}
			</g>
		</g>
	);
}
