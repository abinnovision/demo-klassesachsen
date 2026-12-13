/**
 * Eigenes Zeichen des Demonstrators: eine kleine Burg mit zwei Türmen auf einem grünen Hügel,
 * im Stil der Illustrationen (flach, dunkle Umrisslinie). Dekorativ, der Name steht daneben als Text.
 * Gleiche Zeichnung wie public/favicon.svg.
 */
export function Marke() {
	return (
		<svg
			className="marke-burg"
			viewBox="0 0 48 48"
			aria-hidden="true"
			focusable="false"
		>
			<g
				stroke="var(--farbe-linie)"
				strokeWidth="2.5"
				strokeLinejoin="round"
				strokeLinecap="round"
			>
				<circle className="marke-himmel" cx="24" cy="24" r="22" />
				<path
					className="marke-huegel"
					d="M2.8 30 Q24 21 45.2 30 A22 22 0 0 1 2.8 30 Z"
				/>
				{/* Mauer mit Zinnen und Tor */}
				<path
					className="marke-mauer"
					d="M15 34 V21 h3 v-3 h4 v3 h4 v-3 h4 v3 h3 V34 Z"
				/>
				<path className="marke-tor" d="M21 34 v-5 a3 3 0 0 1 6 0 v5 Z" />
				{/* zwei Türme mit roten Dächern */}
				<path className="marke-mauer" d="M10.5 35 V17 h7 V35 Z" />
				<path className="marke-mauer" d="M30.5 35 V17 h7 V35 Z" />
				<path className="marke-dach" d="M9 17.5 L14 7.5 L19 17.5 Z" />
				<path className="marke-dach" d="M29 17.5 L34 7.5 L39 17.5 Z" />
				<path
					className="marke-fenster"
					d="M13 26 v-2.5 a1 1 0 0 1 2 0 V26 Z M33 26 v-2.5 a1 1 0 0 1 2 0 V26 Z"
					strokeWidth="1.5"
				/>
			</g>
		</svg>
	);
}
