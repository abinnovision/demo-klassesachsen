/*
 * Beobachtungsdaten der Minigames (E3 bis E8) im Browser, gelesen aus localStorage.
 * Erfasst wird nur, solange die Station-Seite eine Station gestartet hat (E1). Startet die Seite den Mitschnitt
 * (noch) nicht, werden diese Tests übersprungen; die Logik prüft src/minigames/beobachtung.spec.ts.
 */
import { expect, test } from "@playwright/test";

import { dilemmaTeile } from "./dilemma.loesen";
import { karte, pfeil } from "./puzzle.loesen";
import { schaetzfrage } from "./schaetzfrage.loesen";

import type { Page } from "@playwright/test";

const SCHLUESSEL = "klassesachsen-demonstrator:ereignisse-2";

interface Eintrag {
	nr: string;
	typ: string;
	station?: number;
	[feld: string]: unknown;
}

async function ereignisse(page: Page): Promise<Eintrag[]> {
	return await page.evaluate(
		(s) => JSON.parse(localStorage.getItem(s) ?? "[]") as Eintrag[],
		SCHLUESSEL,
	);
}

/** Öffnet die Station und überspringt den Test, wenn die Seite keine Station startet. */
async function stationOeffnen(page: Page, nr: number): Promise<void> {
	await page.goto(`./#/ort/albrechtsburg/station/${String(nr)}`);
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	const gestartet = (await ereignisse(page)).some(
		(e) => e.nr === "E1" && e.station === nr,
	);
	test.skip(
		!gestartet,
		"Die Station-Seite startet den Mitschnitt noch nicht (E1 fehlt).",
	);
}

/** Meldungen der Minigames (E3 bis E8) ohne Zeit und Station. */
async function meldungen(page: Page): Promise<Array<Record<string, unknown>>> {
	return (await ereignisse(page))
		.filter((e) => /^E[3-8]$/.test(e.nr))
		.map(({ zeit: _zeit, station: _station, rolle: _rolle, ...rest }) => {
			return rest;
		});
}

test.describe("Beobachtungsdaten der Minigames", () => {
	test("Puzzle: Hilfe, Verschieben, Fehlversuch, anderes Vorgehen, Lösungshilfe", async ({
		page,
	}) => {
		await stationOeffnen(page, 2);
		await page
			.locator(".puzzle")
			.getByRole("button", { name: "Hilfe", exact: true })
			.click();
		await karte(page, "burg").focus();
		await page.keyboard.press("ArrowUp");
		const pruefen = page.getByRole("button", { name: "Prüfen", exact: true });
		await pruefen.click();
		await pfeil(page, "baubeginn", "oben").click();
		await pruefen.click();
		await page
			.getByRole("button", { name: "Eine Karte legen lassen", exact: true })
			.click();
		await expect
			.poll(() => meldungen(page))
			.toEqual([
				{ nr: "E5", typ: "hilfe", art: "hilfe-text" },
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E4", typ: "loesungsweg", weg: "pfeiltasten" },
				{ nr: "E3", typ: "versuch", richtig: false },
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E4", typ: "loesungsweg", weg: "knoepfe" },
				{ nr: "E6", typ: "vorgehen-gewechselt", gewechselt: true },
				{ nr: "E3", typ: "versuch", richtig: false },
				{ nr: "E5", typ: "hilfe", art: "loesungshilfe" },
			]);
	});

	test("Schätzfrage: Regler entprellt, Zahlenfeld, Hilfe, Abgeben", async ({
		page,
	}) => {
		await stationOeffnen(page, 1);
		const spiel = schaetzfrage(page);
		await spiel.getByRole("button", { name: "Hilfe" }).click();
		await spiel.getByRole("slider").focus();
		for (let i = 0; i < 5; i++) {
			await page.keyboard.press("ArrowLeft");
		}

		await expect.poll(() => meldungen(page)).toHaveLength(3);
		const feld = spiel.getByRole("spinbutton");
		await feld.fill("1471");
		await spiel.getByRole("button", { name: "Abgeben" }).click();
		await expect
			.poll(() => meldungen(page))
			.toEqual([
				{ nr: "E5", typ: "hilfe", art: "hilfe-text" },
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E4", typ: "loesungsweg", weg: "regler" },
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E4", typ: "loesungsweg", weg: "zahlenfeld" },
				{ nr: "E3", typ: "versuch", richtig: true },
			]);
	});

	test("Dilemma: Abstimmung und Entscheidung nach Mehrheit", async ({
		page,
	}) => {
		await stationOeffnen(page, 3);
		const teil = dilemmaTeile(page);
		await teil.abstimmenKnopf.click();
		await teil.mehr(0).click();
		await teil.mehr(0).click();
		await teil.mehr(1).click();
		await teil.option(0).click();
		await expect
			.poll(() => meldungen(page))
			.toEqual([
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E8", typ: "gruppenentscheidung", art: "abstimmung" },
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E7", typ: "eingabe" },
				{ nr: "E4", typ: "loesungsweg", weg: "bewahren" },
				{ nr: "E8", typ: "gruppenentscheidung", art: "entscheidung-mehrheit" },
			]);
		// Nur Gruppenebene: keine Namen, keine Freitexte.
		const felder = new Set(
			(await ereignisse(page)).flatMap((e) => Object.keys(e)),
		);
		const erlaubt = [
			"nr",
			"typ",
			"zeit",
			"station",
			"rolle",
			"weg",
			"art",
			"richtig",
			"gewechselt",
			"status",
			"sekunden",
			"online",
		];
		for (const feld of felder) {
			expect(erlaubt).toContain(feld);
		}
	});
});
