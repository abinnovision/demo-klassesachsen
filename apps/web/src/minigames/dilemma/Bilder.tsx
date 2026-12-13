/*
 * Eigene Illustrationen des Dilemmas (CC BY-SA 4.0, siehe CONTENT-LICENSE): die Szene in der Werkstatt
 * und je ein Bild für die beiden Entscheidungskarten. Flach, dunkle Umrisslinie, wie Doro und die Item-Symbole.
 * Rein dekorativ (aria-hidden): Lage und Optionen stehen immer als Text daneben.
 */
import type { ReactElement } from "react";

const LINIE = "var(--farbe-linie)";

const HOLZ = "#a5642e";

const HOLZ_HELL = "#c98a4b";

const PORZELLAN = "#ffffff";

const BLAU = "#2f6fb0";

const GOLD = "#e8b33a";

const SACK = "#c99a52";

const strich = {
	stroke: LINIE,
	strokeWidth: 3,
	strokeLinejoin: "round",
	strokeLinecap: "round",
} as const;

/** Truhe mit Schloss: das Geheimnis bleibt verschlossen. */
function BildBewahren() {
	return (
		<>
			<path
				d="M18 60 V46 Q18 30 34 30 H86 Q102 30 102 46 V60 Z"
				fill={HOLZ_HELL}
			/>
			<rect x="18" y="58" width="84" height="44" rx="6" fill={HOLZ} />
			<path
				d="M36 30 V102 M84 30 V102"
				stroke={GOLD}
				strokeWidth="6"
				fill="none"
			/>
			<rect x="48" y="58" width="24" height="22" rx="4" fill={GOLD} />
			<path d="M53 58 V50 Q60 40 67 50 V58" fill="none" />
			<path d="M60 66 V72" strokeWidth="3.5" fill="none" />
			<circle cx="60" cy="65" r="2.5" fill={LINIE} stroke="none" />
			<path
				d="M44 22 H58 V28 Q58 32 54 32 H48 Q44 32 44 28 Z"
				fill={PORZELLAN}
				strokeWidth="2.5"
			/>
			<path d="M58 24 Q62 25 58 29" fill="none" strokeWidth="2" />
		</>
	);
}

/** Offene Schriftrolle mit Rezept und ein Geldsack: das Rezept wird verkauft. */
function BildVerraten() {
	return (
		<>
			<path d="M16 24 H66 V96 H16 Z" fill="#faf0dc" />
			<ellipse cx="41" cy="24" rx="27" ry="6" fill="#f2dfb8" />
			<ellipse cx="41" cy="96" rx="27" ry="6" fill="#f2dfb8" />
			<path
				d="M26 40 H56 M26 52 H50 M26 64 H56 M26 76 H46"
				fill="none"
				strokeWidth="2.5"
				stroke={BLAU}
			/>
			<path
				d="M84 104 C64 102 62 76 78 68 L72 58 H98 L92 68 C108 76 106 102 86 104 Z"
				fill={SACK}
			/>
			<path d="M74 66 H96" fill="none" />
			<path d="M80 92 Q85 82 90 92 M85 82 V98" fill="none" strokeWidth="2.5" />
			<circle cx="104" cy="104" r="7" fill={GOLD} />
			<circle cx="62" cy="108" r="6" fill={GOLD} />
		</>
	);
}

const OPTION_BILDER: Readonly<Record<string, () => ReactElement>> = {
	bewahren: BildBewahren,
	verraten: BildVerraten,
};

/** Die Werkstatt mit Porzellan im Regal und dem Händler mit Geldsack. */
export function WerkstattSzene() {
	return (
		<svg
			className="dilemma-szene-bild"
			viewBox="0 0 320 170"
			aria-hidden="true"
			focusable="false"
			{...strich}
		>
			{/* Wand und Boden */}
			<rect x="4" y="4" width="312" height="162" rx="16" fill="#f6e6c4" />
			<path
				d="M4 128 H316 V150 Q316 166 300 166 H20 Q4 166 4 150 Z"
				fill="#d9b382"
			/>
			<path
				d="M60 128 L52 166 M130 128 L128 166 M200 128 L204 166 M270 128 L280 166"
				strokeWidth="2"
				fill="none"
			/>

			{/* Rundbogenfenster mit Blick auf Himmel und Hügel */}
			<path d="M22 104 V52 Q22 26 48 26 Q74 26 74 52 V104 Z" fill="#cfe6f5" />
			<path
				d="M24 88 Q38 72 52 82 Q62 74 72 82 V102 H24 Z"
				fill="#8cc08f"
				strokeWidth="2"
			/>
			<path d="M48 26 V104 M22 66 H74" fill="none" />
			<path d="M18 104 H78" strokeWidth="4" fill="none" />

			{/* Regal mit Porzellan */}
			<rect x="90" y="58" width="112" height="8" rx="2" fill={HOLZ} />
			<path
				d="M100 66 L100 76 L110 66 M192 66 L192 76 L182 66"
				fill="none"
				strokeWidth="2.5"
			/>
			<path
				d="M104 58 C96 50 97 40 106 34 V27 H116 V34 C125 40 126 50 118 58 Z"
				fill={PORZELLAN}
			/>
			<path d="M100 46 H122" stroke={BLAU} strokeWidth="3" fill="none" />
			<path
				d="M134 42 H152 V52 Q152 58 146 58 H140 Q134 58 134 52 Z"
				fill={PORZELLAN}
			/>
			<path d="M152 45 Q159 47 152 53" fill="none" />
			<circle cx="143" cy="49" r="2.6" fill={BLAU} stroke="none" />
			<circle cx="178" cy="45" r="12" fill={PORZELLAN} />
			<circle
				cx="178"
				cy="45"
				r="6.5"
				fill="none"
				stroke={BLAU}
				strokeWidth="2.5"
			/>

			{/* Werkbank mit Tasse und Pinsel */}
			<rect x="88" y="100" width="116" height="9" rx="2" fill={HOLZ} />
			<rect x="96" y="109" width="9" height="30" fill={HOLZ_HELL} />
			<rect x="187" y="109" width="9" height="30" fill={HOLZ_HELL} />
			<path d="M116 100 V86 H140 V96 Q140 100 136 100 Z" fill={PORZELLAN} />
			<path
				d="M120 92 Q126 88 132 92"
				stroke={BLAU}
				strokeWidth="2.5"
				fill="none"
			/>
			<path d="M152 98 L172 80" strokeWidth="5" stroke={HOLZ} fill="none" />
			<path d="M152 98 L172 80" strokeWidth="1" fill="none" />
			<path d="M172 80 L178 74" strokeWidth="4" stroke={BLAU} fill="none" />

			{/* Der Händler mit Hut, Mantel und Geldsack */}
			<path
				d="M246 140 V152 H258 V140 M266 140 V152 H278 V140"
				fill="#3b2a20"
			/>
			<path d="M236 142 L244 88 Q261 76 278 88 L286 142 Z" fill="#6b4a8a" />
			<path d="M261 86 V142" fill="none" strokeWidth="2" />
			<circle cx="256" cy="104" r="2" fill={GOLD} strokeWidth="1.5" />
			<circle cx="256" cy="120" r="2" fill={GOLD} strokeWidth="1.5" />
			<circle cx="261" cy="68" r="13" fill="#f2c7a5" />
			<circle cx="256" cy="67" r="1.8" fill={LINIE} stroke="none" />
			<circle cx="266" cy="67" r="1.8" fill={LINIE} stroke="none" />
			<path d="M255 74 Q261 79 267 74" fill="none" strokeWidth="2.5" />
			<path d="M249 56 Q250 38 262 38 Q274 38 274 56 Z" fill="#3b2a20" />
			<ellipse cx="261" cy="56" rx="21" ry="5" fill="#3b2a20" />
			<path
				d="M272 44 Q290 30 296 40 Q284 40 274 50"
				fill="#b4401c"
				strokeWidth="2.5"
			/>
			{/* Arm hält den Geldsack hin */}
			<path
				d="M248 96 Q236 104 226 104"
				fill="none"
				strokeWidth="9"
				stroke="#6b4a8a"
			/>
			<path d="M248 96 Q236 104 226 104" fill="none" strokeWidth="2" />
			<path
				d="M214 124 C200 122 198 104 210 98 L206 90 H224 L220 98 C232 104 230 122 218 124 Z"
				fill={SACK}
			/>
			<path d="M207 96 H223" fill="none" />
			<path
				d="M210 114 Q215 106 220 114 M215 106 V120"
				fill="none"
				strokeWidth="2"
			/>
			<circle cx="232" cy="146" r="6" fill={GOLD} />
			<circle cx="220" cy="152" r="6" fill={GOLD} />
		</svg>
	);
}

/** Bild zur Option, falls es eines gibt (sonst nichts; der Text reicht). */
export function OptionBild({ id }: { id: string }) {
	const bild = OPTION_BILDER[id];
	if (!bild) {
		return null;
	}

	return (
		<svg
			className="dilemma-option-bild"
			viewBox="0 0 120 120"
			aria-hidden="true"
			focusable="false"
			{...strich}
		>
			{bild()}
		</svg>
	);
}
