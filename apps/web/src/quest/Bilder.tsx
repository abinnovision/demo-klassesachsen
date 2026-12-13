/*
 * Eigene Illustrationen des Quest-Ablaufs (CC BY-SA 4.0, siehe CONTENT-LICENSE).
 * Stil nach docs/GESTALTUNG.md: flach, kräftige dunkle Umrisslinie, runde Linienenden, wenige Flächen
 * aus der Palette. Alle Bilder hier sind Schmuck (aria-hidden); die Information steht immer als Text daneben.
 * Farben kommen über CSS-Klassen (quest.css), damit der Modus "hoher Kontrast" sie umstellen kann.
 */
import type { Rolle } from "../app/ereignisse";

const linie = {
	stroke: "var(--farbe-linie)",
	strokeLinejoin: "round",
	strokeLinecap: "round",
} as const;

/** Spitze eines Siegels: Sternpolygon mit vielen Zacken. */
function zacken(r1: number, r2: number, anzahl: number): string {
	const punkte: string[] = [];
	for (let i = 0; i < anzahl * 2; i++) {
		const r = i % 2 === 0 ? r1 : r2;
		const w = (Math.PI * i) / anzahl - Math.PI / 2;
		punkte.push(
			`${(60 + r * Math.cos(w)).toFixed(1)},${(60 + r * Math.sin(w)).toFixed(1)}`,
		);
	}

	return punkte.join(" ");
}

const SIEGEL_RAND = zacken(54, 48, 22);

/** Kleine Burg als Symbol (Karte, Ortskachel). viewBox 48 x 48. */
export function BurgSymbol({
	x = 0,
	y = 0,
	groesse = 48,
}: {
	x?: number;
	y?: number;
	groesse?: number;
}) {
	return (
		<svg
			x={x}
			y={y}
			width={groesse}
			height={groesse}
			viewBox="0 0 48 48"
			className="burg-symbol"
			aria-hidden="true"
			focusable="false"
			{...linie}
		>
			<rect
				className="ill-sand"
				x="17"
				y="22"
				width="14"
				height="18"
				strokeWidth="2.5"
			/>
			<path
				className="ill-sand"
				d="M17 22 V18 H21 V22 M27 22 V18 H31 V22"
				strokeWidth="2.5"
			/>
			<rect
				className="ill-sand-hell"
				x="7"
				y="18"
				width="11"
				height="22"
				strokeWidth="2.5"
			/>
			<rect
				className="ill-sand-hell"
				x="30"
				y="18"
				width="11"
				height="22"
				strokeWidth="2.5"
			/>
			<path
				className="ill-dach"
				d="M5 18 L12.5 5 L20 18 Z M28 18 L35.5 5 L43 18 Z"
				strokeWidth="2.5"
			/>
			<path
				className="ill-linie-flaeche"
				d="M21 40 V34 A3 3 0 0 1 27 34 V40 Z"
				strokeWidth="2"
			/>
			<path d="M12.5 25 V29 M35.5 25 V29" strokeWidth="2.5" />
		</svg>
	);
}

/** Verschlossene Schatzkiste ("bald"). viewBox 48 x 40. */
export function Schatzkiste({
	x = 0,
	y = 0,
	breite = 48,
}: {
	x?: number;
	y?: number;
	breite?: number;
}) {
	return (
		<svg
			x={x}
			y={y}
			width={breite}
			height={(breite * 40) / 48}
			viewBox="0 0 48 40"
			className="schatzkiste"
			aria-hidden="true"
			focusable="false"
			{...linie}
		>
			<path
				className="ill-holz"
				d="M5 18 C5 8 13 4 24 4 C35 4 43 8 43 18 Z"
				strokeWidth="2.5"
			/>
			<rect
				className="ill-holz"
				x="5"
				y="18"
				width="38"
				height="18"
				rx="2"
				strokeWidth="2.5"
			/>
			<path
				className="ill-band"
				d="M12 5.5 V36 M36 5.5 V36"
				strokeWidth="2.5"
				fill="none"
			/>
			<rect
				className="ill-schloss"
				x="19"
				y="15"
				width="10"
				height="11"
				rx="2"
				strokeWidth="2.5"
			/>
			<path d="M24 19.5 V22" strokeWidth="2.5" />
		</svg>
	);
}

/** Fahne ("bald"). viewBox 40 x 48. */
export function Fahne({
	x = 0,
	y = 0,
	hoehe = 48,
}: {
	x?: number;
	y?: number;
	hoehe?: number;
}) {
	return (
		<svg
			x={x}
			y={y}
			width={(hoehe * 40) / 48}
			height={hoehe}
			viewBox="0 0 40 48"
			className="fahne"
			aria-hidden="true"
			focusable="false"
			{...linie}
		>
			<path d="M10 45 V4" strokeWidth="3" fill="none" />
			<path
				className="ill-fahne"
				d="M11 6 C18 2 24 10 33 6 V22 C24 26 18 18 11 22 Z"
				strokeWidth="2.5"
			/>
			<ellipse
				className="ill-sand"
				cx="10"
				cy="45"
				rx="7"
				ry="2.5"
				strokeWidth="2"
			/>
		</svg>
	);
}

/** Kompassrose (Schmuck auf der Karte). */
export function Kompass({ x, y }: { x: number; y: number }) {
	return (
		<g
			className="kompass"
			transform={`translate(${String(x)} ${String(y)})`}
			{...linie}
		>
			<circle className="ill-papier" r="20" strokeWidth="2.5" />
			<path className="ill-dach" d="M0 -17 L5 0 L0 0 Z" strokeWidth="2" />
			<path className="ill-sand-hell" d="M0 -17 L-5 0 L0 0 Z" strokeWidth="2" />
			<path
				className="ill-sand"
				d="M0 17 L5 0 L-5 0 Z M17 0 L0 4 L0 -4 Z M-17 0 L0 4 L0 -4 Z"
				strokeWidth="2"
			/>
		</g>
	);
}

/** Gesperrter Ort auf der Lagekarte (Darstellung "forschen"): schlichter Kreis mit kleinem Schloss, Mitte bei (x, y). */
export function GesperrtMarke({ x, y }: { x: number; y: number }) {
	return (
		<g
			className="gesperrt-marke"
			transform={`translate(${String(x)} ${String(y)})`}
		>
			<circle className="gesperrt-kreis" r="11" />
			<path
				className="gesperrt-buegel"
				d="M-3 -1.5 V-4 A3 3 0 0 1 3 -4 V-1.5"
			/>
			<rect
				className="gesperrt-schloss"
				x="-4.5"
				y="-1.5"
				width="9"
				height="7"
				rx="1.2"
			/>
		</g>
	);
}

/** Schlichter Nordpfeil (Schmuck auf der Lagekarte, Darstellung "forschen"). */
export function Nordpfeil({
	x,
	y,
	norden,
}: {
	x: number;
	y: number;
	norden: string;
}) {
	return (
		<g className="nordpfeil" transform={`translate(${String(x)} ${String(y)})`}>
			<path className="nordpfeil-spitze" d="M0 -16 L6 6 L0 2 L-6 6 Z" />
			<text x="0" y="-21" textAnchor="middle">
				{norden}
			</text>
		</g>
	);
}

/** Symbole der drei Teamrollen. viewBox 48 x 48. */
export function RollenSymbol({ rolle }: { rolle: Rolle }) {
	return (
		<svg
			viewBox="0 0 48 48"
			className="rollen-symbol"
			aria-hidden="true"
			focusable="false"
			{...linie}
		>
			{rolle === "navigation" && (
				<>
					<circle
						className="ill-papier"
						cx="24"
						cy="24"
						r="19"
						strokeWidth="3"
					/>
					<path className="ill-dach" d="M24 9 L29 24 H19 Z" strokeWidth="2.5" />
					<path
						className="ill-sand"
						d="M24 39 L19 24 H29 Z"
						strokeWidth="2.5"
					/>
					<circle
						cx="24"
						cy="24"
						r="2"
						className="ill-linie-flaeche"
						strokeWidth="1"
					/>
				</>
			)}
			{rolle === "protokoll" && (
				<>
					<rect
						className="ill-papier"
						x="9"
						y="6"
						width="26"
						height="36"
						rx="3"
						strokeWidth="3"
					/>
					<path
						d="M15 15 H29 M15 22 H29 M15 29 H23"
						strokeWidth="2.5"
						fill="none"
					/>
					<path
						className="ill-dach"
						d="M30 40 L42 22 L46 25 L34 43 L29 44 Z"
						strokeWidth="2.5"
					/>
				</>
			)}
			{rolle === "recherche" && (
				<>
					<path d="M31 31 L42 42" strokeWidth="7" fill="none" />
					<path
						className="ill-holz-linie"
						d="M31 31 L42 42"
						strokeWidth="3"
						fill="none"
					/>
					<circle
						className="ill-wasser"
						cx="21"
						cy="21"
						r="14"
						strokeWidth="3"
					/>
					<path
						className="ill-glanz"
						d="M14 18 C15 14 18 12 21 12"
						strokeWidth="2.5"
						fill="none"
					/>
				</>
			)}
		</svg>
	);
}

/** Siegel der Urkunde. viewBox 120 x 120. */
export function Siegel() {
	return (
		<svg
			viewBox="0 0 120 120"
			className="siegel"
			aria-hidden="true"
			focusable="false"
			{...linie}
		>
			<path
				className="ill-dach"
				d="M40 92 L30 118 L44 112 L50 120 L58 96 Z M80 92 L90 118 L76 112 L70 120 L62 96 Z"
				strokeWidth="2.5"
			/>
			<polygon className="ill-dach" points={SIEGEL_RAND} strokeWidth="2.5" />
			<circle
				className="ill-siegel-innen"
				cx="60"
				cy="60"
				r="38"
				strokeWidth="2.5"
			/>
			<circle
				cx="60"
				cy="60"
				r="32"
				fill="none"
				strokeWidth="1.5"
				strokeDasharray="2 4"
				className="siegel-punkte"
			/>
			<BurgSymbol x={36} y={34} groesse={48} />
			<path
				className="ill-sonne"
				d="M60 22 L62 27 L67 27 L63 30 L65 35 L60 32 L55 35 L57 30 L53 27 L58 27 Z"
				strokeWidth="1.5"
			/>
		</svg>
	);
}

/** Lichtstrahlen hinter der Belohnung. viewBox 200 x 200. */
export function Strahlen() {
	const strahlen: string[] = [];
	for (let i = 0; i < 12; i++) {
		const w1 = (Math.PI * 2 * i) / 12;
		const w2 = w1 + Math.PI / 14;
		strahlen.push(
			`M100 100 L${(100 + 100 * Math.cos(w1)).toFixed(1)} ${(100 + 100 * Math.sin(w1)).toFixed(1)} L${(100 + 100 * Math.cos(w2)).toFixed(1)} ${(100 + 100 * Math.sin(w2)).toFixed(1)} Z`,
		);
	}

	return (
		<svg
			viewBox="0 0 200 200"
			className="strahlen"
			aria-hidden="true"
			focusable="false"
		>
			<circle className="ill-licht" cx="100" cy="100" r="62" />
			<path className="ill-strahl" d={strahlen.join(" ")} />
		</svg>
	);
}

/** Stilisierte Burg über der Elbe mit Weinbergen (Ort-Seite). Kein Abbild, kein Logo. viewBox 360 x 200. */
export function BurgBild() {
	return (
		<svg
			viewBox="0 0 360 200"
			className="burg-bild"
			aria-hidden="true"
			focusable="false"
			{...linie}
		>
			<rect
				className="ill-himmel"
				x="1.5"
				y="1.5"
				width="357"
				height="197"
				rx="22"
				strokeWidth="3"
			/>
			<circle className="ill-sonne" cx="312" cy="42" r="17" strokeWidth="2.5" />
			<path
				className="ill-papier"
				d="M38 52 C38 42 52 38 58 46 C62 36 80 38 80 50 C88 50 90 60 82 62 H40 C32 62 32 52 38 52 Z"
				strokeWidth="2.5"
			/>
			<path
				className="ill-papier"
				d="M244 34 C246 26 258 26 260 32 C266 26 278 30 276 38 C282 40 280 46 274 46 H246 C240 46 238 38 244 34 Z"
				strokeWidth="2.5"
			/>

			{/* Weinberge links und rechts */}
			<path
				className="ill-wiese"
				d="M1.5 132 C40 104 80 100 120 118 L130 160 H1.5 Z"
				strokeWidth="3"
			/>
			<path
				className="ill-wiese"
				d="M250 124 C290 104 330 104 358.5 116 V160 H240 Z"
				strokeWidth="3"
			/>
			<path
				className="ill-reben"
				d="M20 132 l8 -6 M38 126 l8 -6 M56 122 l8 -6 M74 120 l8 -6 M92 122 l8 -6 M30 146 l8 -6 M48 140 l8 -6 M66 136 l8 -6 M84 134 l8 -6 M102 136 l8 -6"
				strokeWidth="3"
				fill="none"
			/>
			<path
				className="ill-reben"
				d="M272 122 l8 -6 M290 116 l8 -6 M308 114 l8 -6 M326 114 l8 -6 M344 116 l8 -6 M282 138 l8 -6 M300 132 l8 -6 M318 130 l8 -6 M336 130 l8 -6"
				strokeWidth="3"
				fill="none"
			/>

			{/* Fels */}
			<path
				className="ill-fels"
				d="M96 164 C108 140 116 118 132 106 H270 C284 118 292 140 300 164 Z"
				strokeWidth="3"
			/>
			<path
				d="M140 124 l10 8 M250 122 l-8 10 M200 140 l6 10 M164 146 l-6 8"
				strokeWidth="2.5"
				fill="none"
			/>

			{/* Burg: Mauer, Schloss mit hohem Dach, Türme */}
			<path
				className="ill-sand"
				d="M126 106 V96 H134 V100 H142 V96 H150 V100 H250 V96 H258 V100 H266 V96 H274 V106 Z"
				strokeWidth="2.5"
			/>
			<rect
				className="ill-sand-hell"
				x="152"
				y="62"
				width="104"
				height="38"
				strokeWidth="3"
			/>
			<path
				className="ill-dach"
				d="M146 62 L164 26 H244 L262 62 Z"
				strokeWidth="3"
			/>
			<path
				className="ill-sand-hell"
				d="M184 50 L192 38 L200 50 Z M212 50 L220 38 L228 50 Z"
				strokeWidth="2.5"
			/>
			<path
				className="ill-fenster"
				d="M164 92 V80 A5 5 0 0 1 174 80 V92 Z M184 92 V80 A5 5 0 0 1 194 80 V92 Z M214 92 V80 A5 5 0 0 1 224 80 V92 Z M234 92 V80 A5 5 0 0 1 244 80 V92 Z"
				strokeWidth="2.5"
			/>
			<path
				className="ill-linie-flaeche"
				d="M198 100 V88 A6 6 0 0 1 210 88 V100 Z"
				strokeWidth="2.5"
			/>

			<rect
				className="ill-sand-hell"
				x="128"
				y="46"
				width="24"
				height="54"
				strokeWidth="3"
			/>
			<path
				className="ill-dach"
				d="M124 46 L140 12 L156 46 Z"
				strokeWidth="3"
			/>
			<path d="M140 12 V2" strokeWidth="2.5" />
			<path className="ill-fahne" d="M141 3 L152 6 L141 9 Z" strokeWidth="2" />
			<path
				className="ill-fenster"
				d="M136 70 V62 A4 4 0 0 1 144 62 V70 Z"
				strokeWidth="2.5"
			/>

			<rect
				className="ill-sand-hell"
				x="258"
				y="44"
				width="18"
				height="56"
				strokeWidth="3"
			/>
			<path className="ill-dach" d="M254 44 L267 6 L280 44 Z" strokeWidth="3" />
			<path
				className="ill-fenster"
				d="M264 66 V60 A3 3 0 0 1 270 60 V66 Z"
				strokeWidth="2.5"
			/>

			{/* Elbe */}
			<path
				className="ill-wasser"
				d="M1.5 160 H358.5 V176 C358.5 188 348 198.5 336 198.5 H24 C12 198.5 1.5 188 1.5 176 Z"
				strokeWidth="3"
			/>
			<path
				className="ill-welle"
				d="M30 176 q8 -5 16 0 t16 0 M110 184 q8 -5 16 0 t16 0 M220 178 q8 -5 16 0 t16 0 M300 186 q8 -5 16 0 t16 0"
				strokeWidth="2.5"
				fill="none"
			/>
		</svg>
	);
}
