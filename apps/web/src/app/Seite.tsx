import { useEffect } from "react";

import { useT } from "./strings";

import type { ReactNode } from "react";

/**
 * Rahmen jeder Seite: genau eine h1 (Ziel des Fokus beim Seitenwechsel) und der Fenstertitel.
 * Jede Route rendert ihren Inhalt in <Seite titel="...">.
 * Optional steht über der Überschrift ein Titelbild (rein dekorativ, z. B. auf der Startseite).
 */
export function Seite({
	titel,
	titelbild,
	children,
}: {
	titel: string;
	titelbild?: ReactNode;
	children?: ReactNode;
}) {
	const t = useT();
	const appName = t("appName");
	useEffect(() => {
		document.title = `${titel} · ${appName}`;
	}, [titel, appName]);

	return (
		<>
			{titelbild}
			<h1 id="seitentitel" tabIndex={-1}>
				{titel}
			</h1>
			{children}
		</>
	);
}
