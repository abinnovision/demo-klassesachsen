import { describe, expect, it } from "vitest";

import { strings } from "../app/strings";
import { questStrings } from "./strings";

const platzhalter = (s: string) =>
	[...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("questStrings", () => {
	it.each(Object.entries(questStrings))(
		"%s hat beide Fassungen mit gleichen Platzhaltern",
		(_, text) => {
			expect(text.standard.trim()).not.toBe("");
			expect(text.einfach.trim()).not.toBe("");
			expect(platzhalter(text.einfach)).toEqual(platzhalter(text.standard));
		},
	);

	it("jede Forschen-Fassung hat dieselben Platzhalter wie ihr Grundschlüssel", () => {
		const tabelle: Record<string, { standard: string }> = questStrings;
		for (const [schluessel, text] of Object.entries(questStrings)) {
			if (!schluessel.endsWith("Forschen")) {
				continue;
			}

			const grund = tabelle[schluessel.slice(0, -"Forschen".length)];
			expect(grund, `${schluessel} ohne Grundschlüssel`).toBeDefined();
			expect(platzhalter(text.standard)).toEqual(
				platzhalter(grund?.standard ?? ""),
			);
		}
	});

	it("überschneidet sich nicht mit src/app/strings.ts", () => {
		for (const schluessel of Object.keys(questStrings)) {
			expect(strings).not.toHaveProperty(schluessel);
		}
	});
});
