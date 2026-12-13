// Eigene, schlichte Symbole des Puzzles. Immer neben Text, deshalb für Screenreader versteckt.

const gemeinsam = {
	"aria-hidden": true,
	focusable: false,
	viewBox: "0 0 24 24",
	width: 24,
	height: 24,
	className: "puzzle-symbol",
} as const;

export function SymbolRichtig() {
	return (
		<svg {...gemeinsam}>
			<circle cx="12" cy="12" r="11" fill="currentColor" />
			<path
				d="M6.5 12.5l3.5 3.5 7.5-8"
				fill="none"
				stroke="#fff"
				strokeWidth="2.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export function SymbolHoch() {
	return (
		<svg {...gemeinsam}>
			<path d="M12 5l7 8h-4.5v6h-5v-6H5z" fill="currentColor" />
		</svg>
	);
}

export function SymbolRunter() {
	return (
		<svg {...gemeinsam}>
			<path d="M12 19l-7-8h4.5V5h5v6H19z" fill="currentColor" />
		</svg>
	);
}

/** Griff zum Ziehen: zwei Reihen Punkte. */
export function SymbolGriff() {
	return (
		<svg {...gemeinsam}>
			{[6, 12, 18].map((y) => (
				<g key={y}>
					<circle cx="9" cy={y} r="1.9" fill="currentColor" />
					<circle cx="15" cy={y} r="1.9" fill="currentColor" />
				</g>
			))}
		</svg>
	);
}
