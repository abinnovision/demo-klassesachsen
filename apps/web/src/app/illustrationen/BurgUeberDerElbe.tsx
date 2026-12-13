/*
 * Titelbild der Startseite: eine stilisierte Burg auf einem Sandsteinfelsen über dem Fluss,
 * mit Weinbergen, Wolken und Doro auf einer Zinne. Eigene Zeichnung (CC BY-SA 4.0), keine Nachbildung
 * eines Fotos oder Logos. Rein dekorativ: Was die Seite sagt, steht als Text daneben.
 * Farben über Klassen in illustrationen.css, damit der Modus "hoher Kontrast" eine Strichzeichnung zeigt.
 */
import { DohleFormen } from "../Erzaehler";
import "./illustrationen.css";

/** Wolke mit flacher Unterkante, linke untere Ecke bei (x, y). */
function wolke(x: number, y: number): string {
	return `M${String(x)} ${String(y)} H${String(x + 60)} a10 10 0 0 0 -8 -17 a14 14 0 0 0 -24 -8 a12 12 0 0 0 -22 8 a9 9 0 0 0 -6 17 Z`;
}

function bogenfenster({
	x,
	y,
	breite = 8,
	hoehe = 11,
}: {
	x: number;
	y: number;
	breite?: number;
	hoehe?: number;
}): string {
	const r = breite / 2;

	return `M${String(x)} ${String(y + hoehe)} V${String(y + r)} a${String(r)} ${String(r)} 0 0 1 ${String(breite)} 0 V${String(y + hoehe)} Z`;
}

const SONNENSTRAHLEN = Array.from({ length: 8 }, (_, i) => {
	const w = (i * Math.PI) / 4;
	const p = (r: number) =>
		`${(58 + Math.cos(w) * r).toFixed(1)} ${(52 + Math.sin(w) * r).toFixed(1)}`;

	return `M${p(27)} L${p(35)}`;
}).join(" ");

const HALLENFENSTER = [140, 160, 180, 200, 220]
	.flatMap((x) => [bogenfenster({ x, y: 96 }), bogenfenster({ x, y: 116 })])
	.join(" ");

/** Mauer mit Zinnen als geschlossene Fläche; beginnt und endet mit einer Zinne, wenn die Breite passt. */
export function zinnenMauer({
	links,
	rechts,
	oben,
	unten,
	zinne = 8,
	hoehe = 6,
}: {
	links: number;
	rechts: number;
	oben: number;
	unten: number;
	zinne?: number;
	hoehe?: number;
}): string {
	let d = `M${String(links)} ${String(unten)} V${String(oben - hoehe)}`;
	let x = links;
	let hoch = true;
	while (x < rechts) {
		const naechstes = Math.min(x + zinne, rechts);
		d += ` H${String(naechstes)}`;
		x = naechstes;
		if (x < rechts) {
			hoch = !hoch;
			d += ` V${String(hoch ? oben - hoehe : oben)}`;
		}
	}

	return `${d} V${String(unten)} Z`;
}

/**
 * `ruhig` (Darstellung "forschen"): dieselbe Burg, zurückgenommen. Ohne Doro, Sonnenstrahlen und Boot,
 * Wolken ohne Bewegung, gedämpfte Farben (illustrationen.css) und ein schmalerer Ausschnitt.
 * `flach`: Breitbild etwa halb so hoch (Startseite auf dem Handy). Die Landschaft läuft dafür links
 * und rechts weiter; im normalen Ausschnitt (0 bis 400) ist davon nichts zu sehen.
 */
export function BurgUeberDerElbe({
	ruhig = false,
	flach = false,
}: {
	ruhig?: boolean;
	flach?: boolean;
}) {
	const ausschnitt = flach
		? "-160 2 720 218"
		: ruhig
			? "40 0 340 160"
			: "0 0 400 240";

	return (
		<svg
			className={`illu illu-burg${ruhig ? " illu-ruhig" : ""}${flach ? " illu-flach" : ""}`}
			viewBox={ausschnitt}
			preserveAspectRatio="xMidYMid slice"
			aria-hidden="true"
			focusable="false"
		>
			<rect className="i-himmel" x="-300" y="-10" width="1000" height="260" />
			<g className="i-szene">
				{/* Himmel */}
				{!ruhig && <path className="i-strahlen" d={SONNENSTRAHLEN} />}
				{!ruhig && <circle className="i-sonne" cx="58" cy="52" r="20" />}
				<path
					className={ruhig ? "i-wolke" : "i-wolke i-wolke-1"}
					d={wolke(118, 40)}
				/>
				<path
					className={ruhig ? "i-wolke" : "i-wolke i-wolke-2"}
					d={wolke(282, 70)}
				/>
				{flach && (
					<path className="i-wolke" d={`${wolke(-96, 74)} ${wolke(424, 40)}`} />
				)}

				{/* Landschaft hinten */}
				<path
					className="i-huegel"
					d="M-300 136 C-200 128 -60 154 0 146 C48 126 104 128 150 140 C200 152 270 116 340 116 C366 116 386 120 400 124 C500 134 600 120 700 124 V260 H-300 Z"
				/>
				<path
					className="i-weinberg"
					d="M226 200 C252 150 300 112 400 108 C470 105 560 114 700 110 V260 H226 Z"
				/>
				<path
					className="i-reben"
					d="M246 196 C270 160 318 132 396 126 C450 122 530 124 600 126 M270 200 C292 172 334 150 396 144 C450 140 530 142 600 144 M296 202 C316 184 350 168 396 162 C450 158 530 160 600 162 M324 204 C340 194 366 184 396 180 C450 176 530 178 600 180"
				/>

				{/* Burg: hoher Turm, Halle mit steilem Dach, runder Turm, Mauer mit Tor */}
				<rect className="i-mauer" x="236" y="66" width="24" height="90" />
				<path
					className="i-fenster"
					d={`${bogenfenster({ x: 244, y: 82 })} ${bogenfenster({ x: 244, y: 104 })}`}
				/>
				<path className="i-dach" d="M231 68 L248 16 L265 68 Z" />
				<path className="i-linie" d="M248 16 V4" />
				<path className="i-fahne" d="M248 4 L263 8.5 L248 13 Z" />

				<rect className="i-mauer-hell" x="128" y="86" width="108" height="64" />
				<path className="i-fenster" d={HALLENFENSTER} />
				<path className="i-dach" d="M122 88 L146 50 L218 50 L242 88 Z" />
				<path
					className="i-mauer-hell"
					d="M160 80 L168 66 L176 80 Z M196 80 L204 66 L212 80 Z"
				/>

				<rect className="i-mauer" x="102" y="84" width="24" height="70" />
				<path className="i-fenster" d={bogenfenster({ x: 110, y: 98 })} />
				<path className="i-dach" d="M97 86 L114 46 L131 86 Z" />

				<path
					className="i-mauer"
					d={zinnenMauer({ links: 96, rechts: 264, oben: 134, unten: 158 })}
				/>
				<path className="i-tor" d="M172 158 V144 a8 8 0 0 1 16 0 V158 Z" />

				{/* Wachturm, auf dessen Zinnen Doro sitzt */}
				<path
					className="i-mauer"
					d={zinnenMauer({
						links: 64,
						rechts: 94,
						oben: 110,
						unten: 174,
						zinne: 6,
						hoehe: 6,
					})}
				/>
				<path
					className="i-fenster"
					d={bogenfenster({ x: 75, y: 126, breite: 6, hoehe: 10 })}
				/>

				{/* Sandsteinfelsen mit Büschen */}
				<path
					className="i-fels"
					d="M22 212 C32 196 44 182 56 174 L64 162 L92 154 L270 152 C282 162 292 180 304 196 L314 212 Z"
				/>
				<path
					className="i-detail"
					d="M118 166 l8 12 M168 172 l-5 12 l7 8 M232 164 l9 13 M78 184 l-6 10 M274 178 l6 9"
				/>
				<path
					className="i-busch"
					d="M282 196 a8 8 0 0 1 6 -12 a8 8 0 0 1 14 2 a7 7 0 0 1 4 10 Z M30 206 a7 7 0 0 1 6 -11 a8 8 0 0 1 13 3 a6 6 0 0 1 2 8 Z"
				/>

				{/* Fluss mit Wellen und Boot */}
				<path
					className="i-fluss"
					d="M-300 196 C-200 204 -80 190 0 198 C64 190 140 208 220 200 C290 193 344 204 400 198 C470 192 560 206 700 198 V260 H-300 Z"
				/>
				<path
					className="i-welle"
					d="M24 216 q8 -5 16 0 q8 5 16 0 M120 228 q8 -5 16 0 q8 5 16 0 M218 216 q8 -5 16 0 q8 5 16 0 M266 232 q8 -5 16 0 M370 226 q8 -5 16 0 M-86 212 q8 -5 16 0 q8 5 16 0 M444 214 q8 -5 16 0 q8 5 16 0"
				/>
				{!ruhig && (
					<>
						<path className="i-linie" d="M338 214 V188" />
						<path className="i-segel" d="M340 190 L357 211 H340 Z" />
						<path className="i-boot" d="M312 214 H364 L356 225 H320 Z" />
					</>
				)}
			</g>
			{/* Doro sitzt auf dem Wachturm und winkt (nur in der Darstellung "entdecken") */}
			{!ruhig && (
				<g transform="translate(54 58) scale(0.4)">
					<DohleFormen stimmung="winkt" linienFaktor={1.8} />
				</g>
			)}
		</svg>
	);
}
