import { VorlesenKnopf } from "../a11y/Vorlesen";

import type { ReactNode } from "react";

/**
 * Ein Absatz mit Vorlese-Knopf. Für alle längeren Texte verwenden (Anleitung, Kurzinfo, Erklärung),
 * damit der Knopf "Vorlesen" aus W6 überall erscheint, wenn Vorlesen eingeschaltet ist.
 */
export function TextBlock({
	text,
	children,
}: {
	text: string;
	children?: ReactNode;
}) {
	return (
		<div className="textblock">
			<p>{children ?? text}</p>
			<VorlesenKnopf text={text} />
		</div>
	);
}
