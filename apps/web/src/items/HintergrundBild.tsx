import { createElement } from "react";

import { HINTERGRUND_GROESSE, hintergrundFuer } from "./hintergruende";
import { formAttribute } from "./symbole";

/** Eine Hintergrund-Szene der Collage als SVG. Reiner Schmuck: Der Name steht immer als Text daneben. */
export function HintergrundBild({
	id,
	className,
	ausschnitt = false,
}: {
	id: string;
	className?: string;
	ausschnitt?: boolean;
}) {
	const hintergrund = hintergrundFuer(id);

	return (
		<svg
			className={className}
			viewBox={`0 0 ${String(HINTERGRUND_GROESSE)} ${String(HINTERGRUND_GROESSE)}`}
			preserveAspectRatio={ausschnitt ? "xMidYMid slice" : "none"}
			aria-hidden="true"
			focusable="false"
			data-hintergrund={hintergrund.id}
		>
			{hintergrund.formen.map((form) =>
				createElement(form.el, {
					key: JSON.stringify(form),
					...formAttribute(form, "farbig"),
				}),
			)}
		</svg>
	);
}
