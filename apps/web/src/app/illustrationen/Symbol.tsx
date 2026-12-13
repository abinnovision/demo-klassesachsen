/*
 * Kleine eigene Symbole im Stil der Illustrationen (48er viewBox, dunkle Umrisslinie, CC BY-SA 4.0).
 * Immer dekorativ (aria-hidden): Die Bedeutung steht als Text daneben.
 */
import "./illustrationen.css";

import type { ReactNode } from "react";

const FORMEN: Record<SymbolName, ReactNode> = {
	// Sprechblase mit kurzen Zeilen: einfache Sprache
	sprache: (
		<>
			<path
				className="s-blau"
				d="M8 10 H40 a4 4 0 0 1 4 4 V32 a4 4 0 0 1 -4 4 H22 L13 43 V36 H8 a4 4 0 0 1 -4 -4 V14 a4 4 0 0 1 4 -4 Z"
			/>
			<path className="s-ohne" d="M12 19 H34 M12 27 H26" />
		</>
	),
	// Halb schwarzer, halb weißer Kreis: Kontrast
	kontrast: (
		<>
			<circle className="s-weiss" cx="24" cy="24" r="18" />
			<path className="s-dunkel" d="M24 6 A18 18 0 0 1 24 42 Z" />
			<circle className="s-ohne" cx="24" cy="24" r="18" />
		</>
	),
	// Lautsprecher mit Schallwellen: Vorlesen
	vorlesen: (
		<>
			<path className="s-gelb" d="M6 18 H14 L25 9 V39 L14 30 H6 Z" />
			<path
				className="s-ohne"
				d="M31 18 a8 8 0 0 1 0 12 M36 12 a16 16 0 0 1 0 24"
			/>
		</>
	),
	karte: (
		<>
			<path
				className="s-gruen"
				d="M5 11 L17 6 L31 11 L43 6 V37 L31 42 L17 37 L5 42 Z"
			/>
			<path className="s-ohne" d="M17 6 V37 M31 11 V42" />
			<circle className="s-rot" cx="24" cy="22" r="3.5" />
		</>
	),
	album: (
		<>
			<path
				className="s-rot"
				d="M8 8 H36 a4 4 0 0 1 4 4 V40 H12 a4 4 0 0 1 -4 -4 Z"
			/>
			<path
				className="s-weiss"
				d="M8 36 a4 4 0 0 1 4 -4 H40 V40 H12 a4 4 0 0 1 -4 -4 Z"
			/>
			<path
				className="s-gelb"
				d="M24 13 l2.6 5.4 5.9 0.8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -0.8 Z"
			/>
		</>
	),
	collage: (
		<>
			<rect className="s-weiss" x="5" y="7" width="38" height="34" rx="4" />
			<path className="s-blau" d="M9 11 H39 V31 H9 Z" />
			<path className="s-gruen" d="M9 31 L19 20 L27 28 L32 23 L39 31 Z" />
			<circle className="s-gelb" cx="31" cy="16" r="3" />
		</>
	),
	wuerfel: (
		<>
			<rect className="s-weiss" x="8" y="8" width="32" height="32" rx="7" />
			<circle className="s-dunkel" cx="17" cy="17" r="2.6" strokeWidth="0" />
			<circle className="s-dunkel" cx="24" cy="24" r="2.6" strokeWidth="0" />
			<circle className="s-dunkel" cx="31" cy="31" r="2.6" strokeWidth="0" />
		</>
	),
	schloss: (
		<>
			<path
				className="s-ohne"
				d="M16 22 V16 a8 8 0 0 1 16 0 V22"
				strokeWidth="3.5"
			/>
			<rect className="s-gelb" x="10" y="21" width="28" height="21" rx="4" />
			<path className="s-ohne" d="M24 29 V34" strokeWidth="3.5" />
		</>
	),
	pfeil: (
		<path
			className="s-ohne"
			d="M8 24 H38 M27 13 L38 24 L27 35"
			strokeWidth="5"
		/>
	),
	gluehbirne: (
		<>
			<path
				className="s-gelb"
				d="M24 5 a14 14 0 0 1 8 25.5 V35 H16 V30.5 A14 14 0 0 1 24 5 Z"
			/>
			<path
				className="s-weiss"
				d="M17 35 H31 V40 a3 3 0 0 1 -3 3 H20 a3 3 0 0 1 -3 -3 Z"
			/>
			<path className="s-ohne" d="M20 22 l4 5 4 -5" />
		</>
	),
	kalender: (
		<>
			<rect className="s-weiss" x="6" y="9" width="36" height="33" rx="4" />
			<path
				className="s-rot"
				d="M6 13 a4 4 0 0 1 4 -4 H38 a4 4 0 0 1 4 4 V19 H6 Z"
			/>
			<path className="s-ohne" d="M15 5 V12 M33 5 V12" />
			<path
				className="s-dunkel"
				d="M14 25 h5 v5 h-5 Z M22 25 h5 v5 h-5 Z M30 25 h5 v5 h-5 Z M14 33 h5 v4 h-5 Z"
				strokeWidth="1"
			/>
		</>
	),
	urkunde: (
		<>
			<path className="s-sand" d="M10 5 H32 L40 13 V43 H10 Z" />
			<path className="s-ohne" d="M16 16 H30 M16 23 H34 M16 30 H26" />
			<circle className="s-rot" cx="32" cy="35" r="5" />
		</>
	),
	buecher: (
		<>
			<rect className="s-blau" x="6" y="10" width="10" height="32" rx="2" />
			<rect className="s-rot" x="17" y="6" width="10" height="36" rx="2" />
			<path className="s-gruen" d="M29 12 L37 10 L44 40 L36 42 Z" />
		</>
	),
	zugang: (
		<>
			<circle className="s-blau" cx="24" cy="24" r="19" />
			<circle className="s-dunkel" cx="24" cy="13" r="3" strokeWidth="0" />
			<path
				className="s-ohne"
				d="M13 19 L24 21 L35 19 M24 21 V29 M24 29 L18 38 M24 29 L30 38"
				strokeWidth="3.5"
			/>
		</>
	),
	tafel: (
		<>
			<rect className="s-gruen" x="5" y="8" width="38" height="26" rx="3" />
			<path
				className="s-ohne"
				d="M12 17 H28 M12 24 H22 M16 34 L12 43 M32 34 L36 43"
			/>
		</>
	),
	info: (
		<>
			<circle className="s-blau" cx="24" cy="24" r="19" />
			<circle className="s-dunkel" cx="24" cy="15" r="2.5" strokeWidth="0" />
			<path className="s-ohne" d="M24 22 V34" strokeWidth="4" />
		</>
	),
	// Lupe über einem beschriebenen Blatt: Forschen (Klasse 6 bis 8)
	lupe: (
		<>
			<path className="s-sand" d="M7 5 H27 L33 11 V41 H7 Z" />
			<path className="s-ohne" d="M12 14 H25 M12 20 H28 M12 26 H19" />
			<path className="s-ohne" d="M34 34 L43 43" strokeWidth="5" />
			<circle className="s-blau" cx="28" cy="28" r="9" />
			<path className="s-ohne" d="M23.5 25.5 a5 5 0 0 1 4 -3" strokeWidth="2" />
		</>
	),
};

export type SymbolName =
	| "sprache"
	| "kontrast"
	| "vorlesen"
	| "karte"
	| "album"
	| "collage"
	| "wuerfel"
	| "schloss"
	| "pfeil"
	| "gluehbirne"
	| "kalender"
	| "urkunde"
	| "buecher"
	| "zugang"
	| "tafel"
	| "info"
	| "lupe";

export function Symbol({
	name,
	className,
}: {
	name: SymbolName;
	className?: string;
}) {
	return (
		<svg
			className={className ? `symbol ${className}` : "symbol"}
			viewBox="0 0 48 48"
			aria-hidden="true"
			focusable="false"
		>
			{FORMEN[name]}
		</svg>
	);
}
