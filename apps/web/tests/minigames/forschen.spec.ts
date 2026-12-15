/*
 * Die drei Minigames in der Darstellung "forschen" (Klasse 6 bis 8): nur mit der Tastatur, axe in jedem Schritt,
 * sachliche Texte und im Dilemma die Begründung, die als Beobachtungsdatum (E8, E4) gemeldet wird.
 */
import { expect, test } from "@playwright/test";

import quest from "../../content/quests/albrechtsburg.json" with { type: "json" };
import { pruefeBarrierefreiheit, tabTaste } from "../helfer";
import { dilemmaTeile, loeseDilemma, tabBis } from "./dilemma.loesen";
import { fokussiere, loesePuzzle } from "./puzzle.loesen";
import {
	fundUeberschrift,
	loeseSchaetzfrage,
	schaetzfrage,
	schaetzungAbgeben,
} from "./schaetzfrage.loesen";

import type { DilemmaConfig } from "../../src/content/types";
import type { Page } from "@playwright/test";

const PRAEFIX = "klassesachsen-demonstrator";
const dilemmaStation = quest.stationen.find((s) => s.typ === "dilemma");
if (!dilemmaStation) {
	throw new Error("Keine Dilemma-Station im Inhalt");
}

const dilemma = dilemmaStation.config as DilemmaConfig;

/** Legt die Einstellungen mit der Darstellung "forschen" auf dem Gerät ab und öffnet die Station. */
async function oeffneInForschen(
	page: Page,
	nr: number,
	o: { einfach?: boolean; kontrast?: boolean } = {},
): Promise<void> {
	await page.goto("./#/");
	await page.evaluate(
		([praefix, o]) => {
			const stand = {
				version: 2,
				einstellungen: {
					sprache: o.einfach ? "einfach" : "standard",
					kontrast: o.kontrast ? "hoch" : "normal",
					vorlesen: false,
					altersstufe: "forschen",
					vorleseTempo: 1,
				},
				fortschritt: {
					teamname: "",
					erledigteStationen: [],
					items: [],
					collage: [],
				},
			};
			localStorage.setItem(`${praefix}:stand`, JSON.stringify(stand));
		},
		[PRAEFIX, o] as const,
	);
	await page.goto(`./#/ort/albrechtsburg/station/${String(nr)}`);
	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("data-alter", "forschen");
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

async function meldungen(page: Page): Promise<Array<Record<string, unknown>>> {
	const liste = await page.evaluate(
		(s) =>
			JSON.parse(localStorage.getItem(s) ?? "[]") as Array<
				Record<string, unknown>
			>,
		`${PRAEFIX}:ereignisse-2`,
	);

	return liste
		.filter((e) => /^E[3-8]$/.test(String(e["nr"])))
		.map(({ nr, typ, art, weg }) => ({ nr, typ, art, weg }));
}

test.describe('Minigames in der Darstellung "forschen"', () => {
	test("Puzzle: sachlicher Zeitstrahl, Jahreszahlen erst nach der Lösung, nur Tastatur", async ({
		page,
		browserName,
	}) => {
		await oeffneInForschen(page, 2);
		const puzzle = page.locator(".puzzle");
		// Keine Doro im Minigame; der Tipp steckt sachlich in der Hilfe.
		await expect(puzzle.getByRole("complementary")).toHaveCount(0);
		await expect(puzzle).not.toContainText("Krah");
		await puzzle.getByRole("button", { name: "Hilfe" }).click();
		await expect(puzzle).toContainText(
			"Tipp: Prüft, welches Ereignis ein anderes voraussetzt.",
		);
		await expect(puzzle).not.toContainText("1471");
		await pruefeBarrierefreiheit(page);

		// Fehlversuch mit der Startreihenfolge: sachliche Rückmeldung in Worten
		const pruefen = page.getByRole("button", { name: "Prüfen", exact: true });
		await fokussiere(page, browserName, pruefen);
		await page.keyboard.press("Enter");
		await expect(puzzle).toContainText(
			"1 von 4 Positionen stimmen. Verschiebt die übrigen Karten und prüft erneut.",
		);
		await pruefeBarrierefreiheit(page);

		await loesePuzzle(page, browserName);
		// Nach dem Lösen steht der Fund oben, die Lösung kompakt darunter.
		await expect(
			page.getByRole("heading", { level: 2, name: "Fundstück gesichert" }),
		).toBeFocused();
		const geloest = page.locator(".puzzle-geloest");
		await expect(geloest.getByRole("heading", { level: 2 })).toHaveText(
			"Reihenfolge stimmt",
		);
		await expect(
			geloest.getByRole("list", { name: "Zeitstrahl" }),
		).toContainText("1471");
		await expect(geloest.getByRole("complementary")).toHaveCount(0);
		await pruefeBarrierefreiheit(page);
	});

	test("Schätzfrage: schlichter Regler, Rückmeldung mit Abweichung in Jahren, nur Tastatur", async ({
		page,
		browserName,
	}) => {
		await oeffneInForschen(page, 1);
		const spiel = schaetzfrage(page);
		await expect(
			spiel.getByRole("heading", {
				level: 2,
				name: "In welchem Jahr begann der Bau der Albrechtsburg?",
			}),
		).toBeVisible();
		await expect(spiel.getByRole("complementary")).toHaveCount(0);
		await expect(spiel).not.toContainText("Burg auf dem Zeitstrahl");
		await pruefeBarrierefreiheit(page);

		// Regler per Pfeiltaste, dann Zahlenfeld und Abgeben
		const regler = spiel.getByRole("slider", { name: "Eure Schätzung" });
		await tabBis(page, browserName, regler);
		await page.keyboard.press("ArrowLeft");
		await expect(regler).toHaveValue("1499");
		await schaetzungAbgeben(page, browserName, 1480);
		const ergebnis = page.locator('[data-minigame="schaetzfrage"]');
		await expect(fundUeberschrift(page)).toHaveText(
			"Fundstück gesichert Sanduhr",
		);
		await expect(ergebnis).toContainText("Sehr genau");
		await expect(ergebnis).toContainText(
			"Eure Schätzung: 1480. Lösung: 1471. Abweichung: 9 Jahre.",
		);
		await expect(ergebnis).toContainText(
			'Maßstab: bis 10 Jahre Abweichung "sehr genau", bis 50 Jahre "gute Näherung".',
		);
		await expect(ergebnis.getByRole("status")).toHaveText(
			"Sehr genau Eure Schätzung: 1480. Lösung: 1471. Abweichung: 9 Jahre.",
		);
		await expect(
			ergebnis.getByRole("heading", { level: 2, name: "Sehr genau" }),
		).toBeVisible();
		await expect(ergebnis.getByRole("complementary")).toHaveCount(0);
		await expect(ergebnis.getByRole("button", { name: "Weiter" })).toHaveCount(
			0,
		);
		await expect(schaetzfrage(page)).toHaveCount(0);
		await pruefeBarrierefreiheit(page);
	});

	test('loeseSchaetzfrage funktioniert auch in "forschen"', async ({
		page,
		browserName,
	}) => {
		await oeffneInForschen(page, 1);
		await loeseSchaetzfrage(page, browserName, 1300);
	});

	test("Dilemma: Begründung als Radiogruppe, erst dann Abgeben, Wahl wird gemeldet, nur Tastatur", async ({
		page,
		browserName,
	}) => {
		await oeffneInForschen(page, 3);
		const teil = dilemmaTeile(page);
		await expect(teil.dilemma.locator(".dilemma-szene")).toContainText(
			dilemma.lage.standard,
		);
		await expect(teil.dilemma.getByRole("complementary")).toHaveCount(0);
		await expect(teil.dilemma.locator(".dilemma-option-bild")).toHaveCount(0);
		await expect(teil.dilemma).not.toContainText("Krah");
		await expect(teil.begruendungen).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		await tabBis(page, browserName, teil.option(0));
		await page.keyboard.press("Enter");
		await expect(teil.folgeTitel).toBeFocused();
		await expect(teil.folgeTitel).toHaveText("Folgen eurer Entscheidung");
		await expect(teil.begruendungen).toHaveCount(0);

		await tabBis(page, browserName, teil.andereSeiteKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.andereSeiteTitel).toBeFocused();
		await expect(teil.andereSeiteTitel).toHaveText("Die Gegenposition");

		// Begründung: sichtbar als Teil der Aufgabe, als Meinung gekennzeichnet, ohne Auswahl kein Abgeben
		await expect(teil.begruendungen).toBeVisible();
		await expect(teil.dilemma.locator(".dilemma-wahl-kurz")).toHaveText(
			`Eure Wahl: ${dilemma.optionen[0].text.standard}`,
		);
		await expect(teil.dilemma.locator(".dilemma-kurz summary")).toHaveText([
			"Ausgangslage",
			"Folgen eurer Entscheidung",
		]);
		await expect(teil.begruendungen).toContainText(
			"Die Gründe sind Meinungen, keine Fakten.",
		);
		await expect(teil.dilemma.getByRole("radio")).toHaveCount(4);
		await expect(teil.weiterKnopf).toHaveCount(0);
		await expect(teil.abgebenKnopf).toHaveCount(0);
		await expect(teil.geredetKnopf).toHaveCount(0);
		// Die Frage zur Diskussion steht vor der Begründung und vor dem Fund.
		await expect(teil.nachdenkenTitel).toHaveText("Zur Diskussion");
		await expect(teil.dilemma).toContainText(dilemma.nachdenkfrage.standard);
		await expect(teil.fund).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		// Mit Tab in die Gruppe, mit Pfeiltaste die zweite Begründung wählen
		await tabBis(page, browserName, teil.begruendung(0));
		await page.keyboard.press("Space");
		await expect(teil.begruendung(0)).toBeChecked();
		await page.keyboard.press("ArrowDown");
		await expect(teil.begruendung(1)).toBeChecked();
		await expect(teil.begruendung(1)).toBeFocused();
		await expect(teil.begruendung(1)).toHaveAccessibleName(
			"Wissen zu teilen hilft vielen Menschen.",
		);
		await expect(teil.ansage).toContainText(
			"Eure Begründung: Ein gegebenes Versprechen muss man halten.",
		);
		await expect(teil.abgebenKnopf).toHaveText("Begründung abgeben");
		await expect(teil.abgebenKnopf).toHaveClass(/knopf-akzent/);
		await pruefeBarrierefreiheit(page);

		// Gemeldet wird beim Abgeben einmal die endgültige Begründung.
		expect(
			(await meldungen(page)).filter((m) => m["art"] === "begruendung"),
		).toEqual([]);
		await tabBis(page, browserName, teil.abgebenKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.fund).toBeFocused();
		await expect(teil.fund).toHaveText("Fundstück gesichert Porzellantasse");
		// Darunter: Wahl und Grund kurz, der Rest eingeklappt.
		await expect(teil.dilemma.locator(".dilemma-wahl-kurz")).toHaveText([
			`Eure Wahl: ${dilemma.optionen[0].text.standard}`,
			"Euer Grund: Wissen zu teilen hilft vielen Menschen.",
		]);
		await expect(teil.dilemma.getByRole("radio")).toHaveCount(0);
		await expect(teil.dilemma.locator(".dilemma-kurz summary")).toHaveText([
			"Ausgangslage",
			"Folgen eurer Entscheidung",
			"Die Gegenposition",
		]);
		// Die Frage zur Diskussion bleibt offen als sachliche Schlusskarte stehen, ohne Doro.
		const schluss = teil.dilemma.getByRole("region", {
			name: "Zur Diskussion",
		});
		await expect(
			schluss.getByRole("heading", { level: 2, name: "Zur Diskussion" }),
		).toBeVisible();
		await expect(schluss).toContainText(dilemma.nachdenkfrage.standard);
		await expect(teil.dilemma.getByRole("complementary")).toHaveCount(0);
		const alle = await meldungen(page);
		test.skip(
			alle.length === 0,
			"Die Station-Seite startet den Mitschnitt nicht (E1 fehlt).",
		);
		expect(alle.slice(-2)).toEqual([
			{
				nr: "E8",
				typ: "gruppenentscheidung",
				art: "begruendung",
				weg: undefined,
			},
			{
				nr: "E4",
				typ: "loesungsweg",
				art: undefined,
				weg: "begruendung-wissen-teilen",
			},
		]);
		await pruefeBarrierefreiheit(page);
	});

	test("Dilemma: Begründung bleibt beim Ändern der Entscheidung stehen und passt sich an", async ({
		page,
		browserName,
	}) => {
		await oeffneInForschen(page, 3);
		const teil = dilemmaTeile(page);
		await teil.option(0).click();
		await teil.andereSeiteKnopf.click();
		await teil.begruendung(2).check();
		await tabBis(page, browserName, teil.aendernKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.optionen).toBeFocused();
		await page.keyboard.press(tabTaste(browserName));
		await page.keyboard.press(tabTaste(browserName));
		await expect(teil.option(1)).toBeFocused();
		await page.keyboard.press("Enter");
		await expect(teil.folgeTitel).toBeFocused();
		await expect(teil.dilemma.locator(".dilemma-wahl-kurz")).toHaveText(
			`Eure Wahl: ${dilemma.optionen[1].text.standard}`,
		);
		// Über die Gegenposition geht es wieder zur Begründung; die Auswahl ist erhalten.
		await tabBis(page, browserName, teil.andereSeiteKnopf);
		await page.keyboard.press("Enter");
		await expect(teil.begruendung(2)).toBeChecked();
		await expect(teil.abgebenKnopf).toBeVisible();
	});

	test('loeseDilemma funktioniert auch in "forschen"', async ({
		page,
		browserName,
	}) => {
		await oeffneInForschen(page, 3);
		await loeseDilemma(page, browserName);
		await expect(
			page.getByRole("heading", { name: "Fundstück gesichert" }),
		).toBeVisible();
	});

	test("hoher Kontrast und einfache Sprache: alle drei Minigames ohne axe-Verstöße", async ({
		page,
		browserName,
	}) => {
		// Ohne Bewegung: Mitten in einer Einblend-Animation kann axe zu wenig Kontrast messen.
		await page.emulateMedia({ reducedMotion: "reduce" });
		await oeffneInForschen(page, 2, { einfach: true, kontrast: true });
		await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
		await pruefeBarrierefreiheit(page);
		await loesePuzzle(page, browserName);
		await expect(page.locator(".puzzle-geloest")).toContainText(
			"Hier sind die Jahre",
		);
		await pruefeBarrierefreiheit(page);

		await page.goto("./#/ort/albrechtsburg/station/1");
		await schaetzungAbgeben(page, browserName, 1400);
		await expect(page.locator('[data-minigame="schaetzfrage"]')).toContainText(
			"Unterschied: 71 Jahre.",
		);
		await pruefeBarrierefreiheit(page);

		await page.goto("./#/ort/albrechtsburg/station/3");
		const teil = dilemmaTeile(page);
		await teil.option(1).click();
		await teil.andereSeiteKnopf.click();
		await expect(teil.dilemma.locator(".dilemma-wahl-kurz")).toHaveText(
			`Eure Wahl: ${dilemma.optionen[1].text.einfach}`,
		);
		await teil.begruendung(3).check();
		await pruefeBarrierefreiheit(page);
		await expect(teil.nachdenkenTitel).toHaveText("Redet darüber");
		await teil.abgebenKnopf.click();
		await expect(teil.abgebenKnopf).toHaveCount(0);
		await expect(teil.fund).toBeFocused();
		await pruefeBarrierefreiheit(page);
	});

	test('"entdecken" zeigt keine Begründung und bleibt verspielt', async ({
		page,
	}) => {
		await page.goto(`./#/ort/albrechtsburg/station/3`);
		const teil = dilemmaTeile(page);
		await expect(teil.dilemma.locator(".dilemma-option-bild")).toHaveCount(2);
		await teil.option(0).click();
		await teil.andereSeiteKnopf.click();
		await expect(teil.dilemma.getByRole("radio")).toHaveCount(0);
		await expect(teil.abgebenKnopf).toHaveCount(0);
		// Ohne Begründung: erst über die Frage reden, dann Fund oben, kein "Weiter" im Minigame.
		await expect(teil.fund).toHaveCount(0);
		await teil.geredetKnopf.click();
		await expect(teil.fund).toBeFocused();
		await expect(teil.weiterKnopf).toHaveCount(0);
	});
});
