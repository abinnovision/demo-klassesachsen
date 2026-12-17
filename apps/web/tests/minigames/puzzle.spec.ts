import { expect, test } from "@playwright/test";

import { fortschrittPruefen, pruefeBarrierefreiheit } from "../helfer";
import {
	fokussiere,
	fundUeberschrift,
	karte,
	loesePuzzle,
	pfeil,
	reihenfolge,
	RICHTIG,
} from "./puzzle.loesen";

import type { Page } from "@playwright/test";

const STATION = "./#/ort/albrechtsburg/station/2";
const ansage = (page: Page) => page.locator('.puzzle [aria-live="polite"]');

/** onFertig wurde beim Lösen ausgelöst: kein eigenes "Weiter", die Station zählt im Fortschritt (Kopfzeile). */
async function stationGeschafft(page: Page, text: string) {
	await expect(
		page.getByRole("button", { name: "Weiter", exact: true }),
	).toHaveCount(0);
	await fortschrittPruefen(page, text);
}

test.describe("Minigame Puzzle", () => {
	test("nur mit Tastatur: Hilfe, verschieben, prüfen, Lösungshilfe, lösen", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Was geschah wann?",
		);
		// Startreihenfolge aus den Inhalten: genau eine Karte liegt schon richtig ("baubeginn" auf Platz 2).
		expect(await reihenfolge(page)).toEqual([
			"porzellan",
			"baubeginn",
			"malereien",
			"burg",
		]);
		// Zeitstrahl mit Richtung; die Jahreszahlen sind vor der Lösung nicht zu sehen (sonst wäre das Rätsel verraten).
		await expect(page.locator(".puzzle-richtung")).toHaveText([
			"früher",
			"später",
		]);
		for (const jahr of ["929", "1471", "1710", "1864"]) {
			await expect(page.locator(".puzzle")).not.toContainText(jahr);
		}

		// Ruhe: Keine Doro und kein Bedienhinweis vor der Aufgabe; Tipp und "So geht's" stecken in der Hilfe.
		const doro = page
			.locator(".puzzle")
			.getByRole("complementary", { name: "Doro, die Dohle" });
		await expect(doro).toHaveCount(0);
		await expect(page.locator(".puzzle")).not.toContainText("So geht");
		const hilfeKnopf = page
			.locator(".puzzle")
			.getByRole("button", { name: "Hilfe", exact: true });
		await expect(hilfeKnopf).toHaveAttribute("aria-expanded", "false");
		await fokussiere(page, browserName, hilfeKnopf);
		await page.keyboard.press("Enter");
		await expect(hilfeKnopf).toHaveAttribute("aria-expanded", "true");
		await expect(page.locator(".puzzle")).toContainText(
			"Was muss vorher schon da sein?",
		);
		await expect(page.locator(".puzzle")).toContainText(
			"So geht's: Verschiebt eine Karte",
		);
		await pruefeBarrierefreiheit(page);
		await page.keyboard.press("Enter");
		await expect(hilfeKnopf).toHaveAttribute("aria-expanded", "false");
		await expect(page.locator(".puzzle")).not.toContainText(
			"Was muss vorher schon da sein?",
		);
		// Die Pfeiltasten stehen als Beschreibung an jeder Karte.
		await expect(karte(page, "burg")).toHaveAccessibleDescription(
			"Mit den Pfeiltasten verschieben.",
		);

		// Pfeiltasten auf der fokussierten Karte, Fokus bleibt auf der Karte.
		const burg = karte(page, "burg");
		await fokussiere(page, browserName, burg);
		for (let i = 0; i < 3; i += 1) {
			await page.keyboard.press("ArrowUp");
		}

		expect(await reihenfolge(page)).toEqual([
			"burg",
			"porzellan",
			"baubeginn",
			"malereien",
		]);
		await expect(burg).toBeFocused();
		await expect(ansage(page)).toHaveText(
			'Die Karte "König Heinrich I. lässt auf dem Felsen eine Burg errichten" ist jetzt an Position 1 von 4.',
		);
		await page.keyboard.press("ArrowUp");
		await expect(ansage(page)).toContainText("ist schon ganz oben");
		expect(await reihenfolge(page)).toEqual([
			"burg",
			"porzellan",
			"baubeginn",
			"malereien",
		]);

		// Pfeilknöpfe heißen kurz "Karte N nach oben/unten"; der Anfang des Kartentexts steht als Beschreibung daneben.
		const pfeile = page.locator(".puzzle-pfeil");
		await expect(pfeile).toHaveCount(8);
		const namen = await pfeile.evaluateAll((els) =>
			els.map((el) => el.getAttribute("aria-label")),
		);
		expect(namen).toEqual(
			[1, 2, 3, 4].flatMap((nr) => [
				`Karte ${String(nr)} nach oben`,
				`Karte ${String(nr)} nach unten`,
			]),
		);
		const hoch = pfeil(page, "malereien", "oben");
		await expect(hoch).toHaveAccessibleName("Karte 4 nach oben");
		await expect(hoch).toHaveAccessibleDescription("Das Schloss wird umgebaut");

		// Knopf "nach oben" und gleich wieder "nach unten"; der Fokus bleibt am Knopf der verschobenen Karte.
		await fokussiere(page, browserName, hoch);
		await page.keyboard.press("Enter");
		expect(await reihenfolge(page)).toEqual([
			"burg",
			"porzellan",
			"malereien",
			"baubeginn",
		]);
		await expect(hoch).toBeFocused();
		await expect(hoch).toHaveAccessibleName("Karte 3 nach oben");
		await expect(ansage(page)).toContainText("ist jetzt an Position 3 von 4");
		const runter = pfeil(page, "malereien", "unten");
		await fokussiere(page, browserName, runter);
		await page.keyboard.press("Enter");
		expect(await reihenfolge(page)).toEqual([
			"burg",
			"porzellan",
			"baubeginn",
			"malereien",
		]);
		await expect(runter).toBeFocused();
		await expect(ansage(page)).toContainText("ist jetzt an Position 4 von 4");

		/*
		 * Prüfen markiert nur die richtigen Plätze, mit Text und Symbol; falsche bleiben neutral. Ein ruhiger Satz,
		 * ohne zweite Doro (sie spricht auf der Station schon die Anleitung).
		 */
		const pruefen = page.getByRole("button", { name: "Prüfen", exact: true });
		await fokussiere(page, browserName, pruefen);
		await page.keyboard.press("Enter");
		await expect(page.locator(".puzzle-meldung")).toContainText(
			"2 von 4 Karten liegen richtig. Probiert weiter!",
		);
		await expect(doro).toHaveCount(0);
		await expect(
			page
				.getByRole("main")
				.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		const markierungen = page.locator(".puzzle-markierung");
		await expect(markierungen).toHaveText(["passt", "passt"]);
		await expect(markierungen.locator("svg")).toHaveCount(2);
		await expect(page.locator(".puzzle-karte-richtig")).toHaveCount(2);
		await expect(page.locator(".puzzle .fehler")).toHaveCount(0);
		await expect(page.locator(".puzzle")).not.toContainText("nicht richtig");
		await expect(karte(page, "burg")).toHaveAccessibleDescription(
			"passt Mit den Pfeiltasten verschieben.",
		);
		const loesungshilfe = page.getByRole("button", {
			name: "Eine Karte legen lassen",
			exact: true,
		});
		await expect(loesungshilfe).toHaveCount(0);
		await expect(pruefen).toBeFocused();
		await pruefeBarrierefreiheit(page);

		// Nach zwei Fehlversuchen gibt es zusätzlich die Lösungshilfe; sie legt die erste falsche Karte richtig.
		await expect(pruefen).toBeFocused();
		await page.keyboard.press("Enter");
		await expect(loesungshilfe).toBeVisible();
		await expect(page.locator(".puzzle-meldung")).toContainText(
			"eine Karte richtig legen lassen",
		);
		await expect(ansage(page)).toContainText("eine Karte richtig legen lassen");
		await expect(doro).toHaveCount(0);
		await fokussiere(page, browserName, loesungshilfe);
		await page.keyboard.press("Enter");
		expect(await reihenfolge(page)).toEqual([
			"burg",
			"baubeginn",
			"porzellan",
			"malereien",
		]);
		await expect(page.locator(".puzzle-meldung")).toContainText(
			'Die Karte "Baumeister Arnold von Westfalen beginnt mit dem Bau des Schlosses" liegt jetzt richtig, an Position 2 von 4.',
		);
		await expect(markierungen).toHaveCount(0);
		await expect(loesungshilfe).toBeFocused();

		await loesePuzzle(page, browserName);
		await stationGeschafft(page, "1 von 3 Stationen geschafft");
	});

	test("Erfolg in Worten, axe ohne Verstöße auch mit hohem Kontrast und einfacher Sprache", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		const einstellungen = page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" });
		await einstellungen.click();
		await page.getByRole("banner").getByLabel("Hoher Kontrast").check();
		await page.getByRole("banner").getByLabel("Einfache Sprache").check();
		await page.keyboard.press("Escape");
		await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
		await expect(page.locator(".puzzle-karte").first()).toContainText(
			"Im Schloss macht man jetzt Porzellan.",
		);
		await pruefeBarrierefreiheit(page);

		// Erst einmal falsch prüfen, damit die Markierungen im Kontrastmodus geprüft werden.
		const pruefen = page.getByRole("button", { name: "Prüfen", exact: true });
		await fokussiere(page, browserName, pruefen);
		await page.keyboard.press("Enter");
		// Die Startreihenfolge hat genau eine richtige Karte: Die Markierung wird auch im Kontrastmodus geprüft.
		await expect(page.locator(".puzzle-meldung")).toContainText(
			"1 von 4 Karten sind richtig. Probiert weiter!",
		);
		await expect(page.locator(".puzzle-markierung")).toHaveCount(1);
		await pruefeBarrierefreiheit(page);

		// Lösen: Fund oben mit Fokus, die Lösung mit Jahreszahlen darunter, "Weiter" erst danach, dort axe.
		for (const [ziel, id] of RICHTIG.entries()) {
			const jetzt = (await reihenfolge(page)).indexOf(id);
			if (jetzt === ziel) {
				continue;
			}

			await fokussiere(page, browserName, karte(page, id));
			for (let i = jetzt; i > ziel; i -= 1) {
				await page.keyboard.press("ArrowUp");
			}
		}

		await fokussiere(page, browserName, pruefen);
		await page.keyboard.press("Enter");
		await expect(fundUeberschrift(page)).toBeFocused();
		const titel = page.locator(".puzzle-geloest-titel");
		await expect(titel).toHaveText("Richtig!");
		// Die Lösung ersetzt die Karten: keine Karten, keine Hilfe mehr, Doro sagt einen Satz.
		await expect(page.locator(".puzzle-karte")).toHaveCount(0);
		await expect(
			page.getByRole("button", { name: "Hilfe", exact: true }),
		).toHaveCount(0);
		await expect(
			page
				.locator(".puzzle-geloest")
				.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		await expect(
			page
				.getByRole("main")
				.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		await expect(page.locator(".puzzle-loesung li")).toHaveText([
			/^929: /,
			/^1471: /,
			/^1710: /,
			/^1864 bis 1870: /,
		]);
		const loesung = await page.locator(".puzzle-geloest").boundingBox();
		const weiter = await page
			.getByRole("link", { name: "Weiter zu Station 3" })
			.boundingBox();
		expect(weiter && loesung && weiter.y >= loesung.y + loesung.height).toBe(
			true,
		);
		await pruefeBarrierefreiheit(page);
		await stationGeschafft(page, "Geschafft: 1 von 3 Stationen");
	});

	test('"Prüfen" haftet unten, verdeckt aber keinen Fokus; Rand-Pfeile sind sichtbar gesperrt', async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		const leiste = page.locator(".puzzle-pruefen-leiste");
		await expect(
			page.getByRole("button", { name: "Prüfen", exact: true }),
		).toBeInViewport({ ratio: 1 });
		// Ganz oben bzw. unten: nicht nur blasser, sondern gestrichelt mit Strichmuster; aria-disabled bleibt.
		const gesperrt = page.locator('.puzzle-pfeil[aria-disabled="true"]');
		await expect(gesperrt).toHaveCount(2);
		await expect(gesperrt.first()).toHaveCSS("border-top-style", "dashed");
		await expect(gesperrt.first()).toHaveCSS(
			"background-image",
			/repeating-linear-gradient/,
		);
		const frei = page
			.locator('.puzzle-pfeil:not([aria-disabled="true"])')
			.first();
		await expect(frei).toHaveCSS("border-top-style", "solid");
		// Jeder Pfeilknopf, der per Tab den Fokus bekommt, liegt ganz oberhalb der Leiste.
		const pfeile = page.locator(".puzzle-pfeil");
		for (let i = 0; i < (await pfeile.count()); i += 1) {
			await fokussiere(page, browserName, pfeile.nth(i));
			const [knopf, leisteOben] = await Promise.all([
				pfeile.nth(i).evaluate((el) => el.getBoundingClientRect().bottom),
				leiste.evaluate((el) => el.getBoundingClientRect().top),
			]);
			expect(knopf, `Pfeil ${String(i + 1)}`).toBeLessThanOrEqual(leisteOben);
		}

		// Die Pfeilknöpfe bleiben mindestens 44 x 44 px groß.
		const groesse = await pfeile.first().boundingBox();
		expect(groesse?.width).toBeGreaterThanOrEqual(44);
		expect(groesse?.height).toBeGreaterThanOrEqual(44);
	});

	test("Lösen per Tastatur mit loesePuzzle ab der Startreihenfolge", async ({
		page,
		browserName,
	}) => {
		await page.goto(STATION);
		await loesePuzzle(page, browserName);
		await stationGeschafft(page, "1 von 3 Stationen geschafft");
	});

	test("Ziehen mit der Maus verschiebt eine Karte und sagt es an", async ({
		page,
	}) => {
		await page.goto(STATION);
		const von = page.locator(
			'.puzzle-karte[data-karte-id="burg"] .puzzle-anfasser',
		);
		const nach = page.locator(
			'.puzzle-karte[data-karte-id="porzellan"] .puzzle-anfasser',
		);
		await von.scrollIntoViewIfNeeded();
		const start = await von.boundingBox();
		const ziel = await nach.boundingBox();
		if (!start || !ziel) {
			throw new Error("Karten nicht sichtbar");
		}

		await page.mouse.move(
			start.x + start.width / 2,
			start.y + start.height / 2,
		);
		await page.mouse.down();
		await page.mouse.move(ziel.x + ziel.width / 2, ziel.y + 4, { steps: 8 });
		await page.mouse.up();
		expect(await reihenfolge(page)).toEqual([
			"burg",
			"porzellan",
			"baubeginn",
			"malereien",
		]);
		await expect(ansage(page)).toContainText("ist jetzt an Position 1 von 4");
	});
});
