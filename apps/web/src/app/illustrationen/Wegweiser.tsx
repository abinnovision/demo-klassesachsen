/*
 * Wegweiser mit leeren Schildern, die in verschiedene Richtungen zeigen (Seite "nicht gefunden").
 * Eigene Zeichnung (CC BY-SA 4.0), rein dekorativ.
 */
import "./illustrationen.css";

export function Wegweiser() {
	return (
		<svg
			className="illu illu-wegweiser"
			viewBox="0 0 200 150"
			aria-hidden="true"
			focusable="false"
		>
			<g className="i-szene">
				<path
					className="i-huegel"
					d="M8 138 C40 120 76 118 100 124 C130 132 160 118 192 128 V142 H8 Z"
				/>
				<rect className="i-boot" x="93" y="26" width="14" height="108" rx="3" />
				<path className="i-mauer" d="M40 36 H130 L144 48 L130 60 H40 Z" />
				<path className="i-dach" d="M160 66 H70 L56 78 L70 90 H160 Z" />
				<path className="i-fluss" d="M52 96 H128 L140 106 L128 116 H52 Z" />
				<path className="i-detail" d="M56 48 H110 M84 78 H140 M66 106 H112" />
				<path
					className="i-wolke"
					d="M150 30 H190 a8 8 0 0 0 -6 -13 a11 11 0 0 0 -18 -5 a9 9 0 0 0 -16 6 a7 7 0 0 0 0 12 Z"
				/>
			</g>
		</svg>
	);
}
