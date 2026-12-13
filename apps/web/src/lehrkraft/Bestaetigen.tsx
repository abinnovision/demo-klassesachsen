import { useEffect, useId, useRef } from "react";

import { useLkT } from "./strings";

/**
 * Rückfrage vor dem Löschen, im Seitenfluss statt als Browser-Dialog. Der Fokus springt auf
 * "Abbrechen" (die sichere Wahl); Escape bricht ebenfalls ab.
 */
export function Bestaetigen({
	frage,
	ja,
	onJa,
	onNein,
}: {
	frage: string;
	ja: string;
	onJa: () => void;
	onNein: () => void;
}) {
	const l = useLkT();
	const id = useId();
	const neinRef = useRef<HTMLButtonElement>(null);
	useEffect(() => neinRef.current?.focus(), []);

	return (
		// eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape als Abkürzung für "Abbrechen"
		<div
			className="lk-bestaetigen"
			role="group"
			aria-labelledby={id}
			onKeyDown={(e) => {
				if (e.key === "Escape") {
					onNein();
				}
			}}
		>
			<p id={id}>{frage}</p>
			<div className="knopf-reihe">
				<button type="button" className="knopf knopf-primaer" onClick={onJa}>
					{ja}
				</button>
				<button type="button" className="knopf" ref={neinRef} onClick={onNein}>
					{l("abbrechen")}
				</button>
			</div>
		</div>
	);
}
