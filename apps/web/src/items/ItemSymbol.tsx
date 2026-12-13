import { createElement, useId } from "react";

import { useT } from "../app/strings";
import { albrechtsburg, itemNachId } from "../content/quest";
import { textIn, useSprache } from "../content/useText";
import { formAttribute, formenFuer, SYMBOL_GROESSE } from "./symbole";

export interface ItemSymbolProps {
	itemId: string;
	/** Gesammelt: farbig. Sonst gestrichelter Umriss. Standard: true. */
	gesammelt?: boolean;
	/**
	 * Steht der Name des Items daneben als sichtbarer Text, ist das Symbol nur Schmuck
	 * (aria-hidden). Sonst trägt es Name und Satz bzw. "noch nicht gefunden" als title/desc.
	 */
	dekorativ?: boolean;
}

/** Eigenes SVG-Symbol eines Items (baustein, sanduhr, porzellantasse). */
export function ItemSymbol({
	itemId,
	gesammelt = true,
	dekorativ = false,
}: ItemSymbolProps) {
	const t = useT();
	const sprache = useSprache();
	const id = useId();
	const item = itemNachId(albrechtsburg, itemId);
	const variante = gesammelt ? "farbig" : "umriss";
	const formen = formenFuer(itemId, variante).map((form) =>
		createElement(form.el, {
			key: JSON.stringify(form),
			...formAttribute(form, variante),
		}),
	);
	const klasse = `item-symbol ${gesammelt ? "item-symbol-farbig" : "item-symbol-umriss"}`;
	const viewBox = `0 0 ${String(SYMBOL_GROESSE)} ${String(SYMBOL_GROESSE)}`;

	if (dekorativ || !item) {
		return (
			<svg
				className={klasse}
				viewBox={viewBox}
				aria-hidden="true"
				focusable="false"
			>
				{formen}
			</svg>
		);
	}

	const titel = textIn(item.name, sprache);
	const beschreibung = gesammelt
		? textIn(item.satz, sprache)
		: t("nochNichtGefunden");

	return (
		<svg
			className={klasse}
			viewBox={viewBox}
			role="img"
			aria-labelledby={`${id}-t`}
			aria-describedby={`${id}-d`}
			focusable="false"
		>
			<title id={`${id}-t`}>{titel}</title>
			<desc id={`${id}-d`}>{beschreibung}</desc>
			{formen}
		</svg>
	);
}
