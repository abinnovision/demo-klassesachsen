/*
 * Quest-Ablauf: Karte, Ort mit Questpfad, Stationen mit Rollen und Belohnung, Urkunde. Durchlauf nur mit Tastatur.
 * Dazu die Regeln aus "Klarheit und Ruhe" (docs/GESTALTUNG.md): erster Bildschirm, Doro einmal, neue Zustände
 * ersetzen alte, Fortschritt einmal, Rückfrage vor dem Löschen.
 */
import { expect, test } from "@playwright/test";

import {
	fortschrittPruefen,
	kontrastEinschalten,
	pruefeBarrierefreiheit,
	sammleFremdeAnfragen,
} from "./helfer";
import { perTastatur, stationLoesen, tabBis } from "./quest.helfer";

import type { Locator, Page } from "@playwright/test";

const STATIONEN = [
	{
		nr: 1,
		titel: "Schätzt mal!",
		item: "Sanduhr",
		rolle: "Navigation",
		anleitung: "Stellt ein Jahr ein",
	},
	{
		nr: 2,
		titel: "Was geschah wann?",
		item: "Baustein",
		rolle: "Protokoll",
		anleitung: "Bringt die vier Ereignisse",
	},
	{
		nr: 3,
		titel: "Das Geheimnis des Porzellans",
		item: "Porzellantasse",
		rolle: "Recherche",
		anleitung: "Diese Szene ist ausgedacht",
	},
] as const;

/** Wechselt die Route ohne Neuladen. */
async function geheZu(page: Page, hash: string): Promise<void> {
	await page.evaluate((h) => {
		window.location.hash = h;
	}, hash);
}

/** Doro auf der Seite selbst (nicht in einem Minigame): Geschwister der h1, auf der Station in .station-doro. */
const seitenDoro = (page: Page) =>
	page.locator(
		"#seitentitel ~ aside.erzaehler, #seitentitel ~ .station-doro > aside.erzaehler",
	);

/** Oberkante eines Elements im Dokument (px). */
const oben = (page: Page, selektor: string) =>
	page
		.locator(selektor)
		.first()
		.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

/** Liegt `unten` vollständig unter `oben` (Oberkante unter Unterkante)? Für "erst lernen, dann weiter". */
async function unterhalb(unten: Locator, darueber: Locator): Promise<boolean> {
	const [a, b] = await Promise.all([
		unten.boundingBox(),
		darueber.boundingBox(),
	]);

	return !!a && !!b && a.y >= b.y + b.height - 1;
}

test.describe("Quest-Ablauf", () => {
	test("Durchlauf Start, Karte, Ort, drei Stationen, Abschluss nur mit Tastatur", async ({
		page,
		browserName,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		const h1 = page.getByRole("heading", { level: 1 });
		const main = page.getByRole("main");
		const kopf = page.getByRole("banner");

		// Start
		await page.goto("./#/");
		await pruefeBarrierefreiheit(page);
		await tabBis(page, browserName, page.getByLabel("Teamname (freiwillig)"));
		await page.keyboard.type("Klasse 6b");
		await perTastatur(
			page,
			browserName,
			page.getByRole("link", { name: "Los geht's" }),
		);

		// Karte: Marker in der SVG-Karte ist ein Link und per Tastatur erreichbar
		await expect(h1).toHaveText("Karte von Sachsen");
		await expect(h1).toBeFocused();
		await expect(main).toContainText("Weitere Orte folgen.");
		await pruefeBarrierefreiheit(page);
		const marker = page
			.locator("svg")
			.getByRole("link", { name: "Albrechtsburg Meißen" });
		await perTastatur(page, browserName, marker);

		// Ort: ein Hauptknopf, Questpfad mit vorher sichtbaren Fundstücken, Umschaltung Klassenzimmer / vor Ort
		await expect(page).toHaveURL(/#\/ort\/albrechtsburg$/);
		await expect(h1).toHaveText("Albrechtsburg Meißen");
		await expect(main.locator(".knopf-akzent")).toHaveCount(1);
		await expect(main.locator(".knopf-akzent")).toHaveText("Station 1 starten");
		const pfad = page.locator("ol.questpfad > li");
		await expect(pfad).toHaveCount(3);
		for (const [i, { nr, titel, item }] of STATIONEN.entries()) {
			await expect(pfad.nth(i)).toContainText(`Station ${String(nr)}`);
			await expect(pfad.nth(i)).toContainText(titel);
			await expect(pfad.nth(i)).toContainText(`Fundstück: ${item}`);
			await expect(pfad.nth(i)).toContainText("offen");
		}

		const klasse = page.getByRole("button", { name: "Im Klassenzimmer" });
		const vorOrt = page.getByRole("button", { name: "Vor Ort" });
		await expect(klasse).toHaveAttribute("aria-pressed", "true");
		await expect(vorOrt).toHaveAttribute("aria-pressed", "false");
		await expect(
			page.getByRole("link", { name: "Station bestätigen" }),
		).toHaveCount(0);
		await pruefeBarrierefreiheit(page);
		await perTastatur(page, browserName, vorOrt);
		await expect(vorOrt).toHaveAttribute("aria-pressed", "true");
		await pruefeBarrierefreiheit(page);
		await perTastatur(
			page,
			browserName,
			page.getByRole("link", { name: "Station bestätigen" }),
		);

		// Drei Stationen mit fester Belohnung
		for (const { nr, titel, item, rolle, anleitung } of STATIONEN) {
			await expect(page).toHaveURL(
				new RegExp(`#/ort/albrechtsburg/station/${String(nr)}$`),
			);
			await expect(h1).toHaveText(titel);
			await expect(kopf).toContainText(`Station ${String(nr)} von 3`);
			await expect(main.locator(".station-fund")).toHaveText(
				`Fundstück: ${item}`,
			);
			await expect(main).toContainText(`Wer tippt: ${rolle}`);
			await expect(
				page.getByRole("button", { name: "Rolle ändern" }),
			).toHaveAttribute("aria-expanded", "false");
			// In "entdecken" ist Doro die Anleitung: eine Blase mit dem Text aus den Inhalten, kein eigener Block
			await expect(seitenDoro(page)).toHaveCount(1);
			await expect(seitenDoro(page)).toContainText(anleitung);
			await expect(
				page.getByRole("heading", { name: "Anleitung" }),
			).toHaveCount(0);
			await pruefeBarrierefreiheit(page);

			await stationLoesen(page, browserName, nr);

			// Fund kompakt oben: Symbol und eine Überschrift mit dem Namen; "gefunden" steht nur einmal da.
			const belohnung = page.getByRole("heading", {
				level: 2,
				name: `Ihr habt etwas gefunden! ${item}`,
			});
			await expect(belohnung).toBeFocused();
			await expect(
				page.getByRole("status").filter({ hasText: item }),
			).toContainText(`Ihr habt ein Fundstück gefunden: ${item}.`);
			expect(
				(await main.locator(".belohnung").innerText()).match(/gefunden/gi),
			).toHaveLength(1);
			await expect(main.locator(".belohnung-stempel")).toHaveCount(0);
			await expect(main.locator(".belohnung a, .belohnung button")).toHaveCount(
				0,
			);
			await expect(
				page.getByRole("link", { name: "Ins Album" }),
			).toHaveAttribute("href", "#/album");
			/*
			 * Die Aufgabe ist ersetzt: keine Zeile mit Fundstück und Rolle, keine Anleitungs-Doro mehr. Darunter das
			 * Ergebnis des Minigames mit dem Lerninhalt, erst danach der eine Hauptknopf.
			 */
			await expect(main.locator(".station-fund, .rollen")).toHaveCount(0);
			await expect(seitenDoro(page)).toHaveCount(0);
			expect(
				await main
					.getByRole("complementary", { name: "Doro, die Dohle" })
					.count(),
			).toBeLessThanOrEqual(1);
			await expect(
				page.getByRole("region", { name: "Eure Lösung" }),
			).toBeVisible();
			await expect(main.locator(".knopf-akzent, .knopf-primaer")).toHaveCount(
				1,
			);
			await expect(main.getByRole("button", { name: "Weiter" })).toHaveCount(0);
			await pruefeBarrierefreiheit(page);

			const weiter =
				nr < 3 ? `Weiter zu Station ${String(nr + 1)}` : "Zum Abschluss";
			const weiterLink = page.getByRole("link", { name: weiter, exact: true });
			await expect(weiterLink).toHaveClass(/knopf-akzent/);
			expect(
				await unterhalb(
					weiterLink,
					page.getByRole("region", { name: "Eure Lösung" }),
				),
			).toBe(true);
			await perTastatur(page, browserName, weiterLink);
		}

		// Abschluss: Urkunde, keine zweite Liste, Kennzeichnung nur in der Fußzeile, Daten löschen mit Rückfrage
		await expect(page).toHaveURL(/#\/fertig$/);
		await expect(h1).toHaveText("Geschafft!");
		await expect(h1).toBeFocused();
		await fortschrittPruefen(page, "3 von 3 Stationen geschafft");
		await expect(seitenDoro(page)).toHaveCount(1);
		await expect(seitenDoro(page)).toContainText("Gut gemacht, Klasse 6b!");
		const urkunde = page.getByRole("region", { name: /Urkunde/ });
		await expect(urkunde).toContainText("Klasse 6b");
		await expect(urkunde).toContainText(
			"hat alle 3 Stationen der Quest an der Albrechtsburg Meißen gemeistert.",
		);
		await expect(urkunde).toContainText(
			/Ausgestellt am \d{1,2}\. \p{L}+ \d{4}/u,
		);
		for (const { item } of STATIONEN) {
			await expect(urkunde).toContainText(item);
		}

		await expect(main).not.toContainText("Station 1: Schätzt mal!");
		await expect(
			main.locator(':text("kein Produkt der Auftraggeberin"):visible'),
		).toHaveCount(0);
		await expect(page.getByRole("contentinfo")).toContainText(
			"kein Produkt der Auftraggeberin",
		);
		// Eine Knopfreihe: Drucken als Hauptknopf, Album und Collage als Nebenaktionen; Löschen nur als Text-Knopf.
		await expect(main.locator(".knopf-akzent")).toHaveText(["Urkunde drucken"]);
		await expect(
			main.locator(".knopf-warnung, .daten-loeschen .knopf"),
		).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Daten auf diesem Gerät löschen" }),
		);
		await expect(page.getByText("Wirklich alles löschen?")).toBeFocused();
		await pruefeBarrierefreiheit(page);
		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Ja, löschen" }),
		);
		await expect(
			page.getByRole("status").filter({ hasText: "gelöscht" }),
		).toHaveText("Alle Daten auf diesem Gerät sind gelöscht.");
		await expect(h1).toHaveText("Noch nicht geschafft");
		await expect(main).not.toContainText("Klasse 6b");
		await expect(page.getByRole("region", { name: /Urkunde/ })).toHaveCount(0);
		await expect(
			page.getByRole("button", { name: "Daten auf diesem Gerät löschen" }),
		).toBeFocused();
		await pruefeBarrierefreiheit(page);
		await fortschrittPruefen(page, "0 von 3 Stationen geschafft");

		expect(fremd).toEqual([]);
	});
});

test.describe("Reihenfolge der Stationen", () => {
	/*
	 * Die Schätzfrage (Baubeginn) ist Station 1, die Chronologie Station 2: Der Zeitstrahl des Puzzles zeigt die
	 * Lösung der Schätzfrage. Bis zur Abgabe der Schätzung darf sie deshalb auf keiner Seite sichtbar sein.
	 */
	const LOESUNG = "1471";
	const VARIANTEN = [
		{ klasse: "Klasse 4 und 5", einfach: false },
		{ klasse: "Klasse 6 bis 8", einfach: true },
	] as const;

	for (const { klasse, einfach } of VARIANTEN) {
		test(`vor der Abgabe der Schätzung steht ${LOESUNG} nirgends (Start, Karte, Ort, Station 1): ${klasse}${einfach ? ", einfache Sprache" : ""}`, async ({
			page,
			browserName,
		}) => {
			const h1 = page.getByRole("heading", { level: 1 });
			const main = page.getByRole("main");
			const ohneLoesung = async (wo: string) => {
				await expect(h1).toBeVisible();
				expect(await page.locator("body").innerText(), wo).not.toContain(
					LOESUNG,
				);
			};

			await page.goto("./#/");
			await main
				.getByRole("radiogroup", { name: "Welche Klasse seid ihr?" })
				.getByRole("radio", { name: klasse })
				.check();
			if (einfach) {
				await main.getByLabel("Einfache Sprache").check();
			}

			await ohneLoesung("Start");
			await main
				.getByRole("link", { name: /^(Los geht's|Auftrag starten)$/ })
				.click();

			await expect(h1).toHaveText("Karte von Sachsen");
			await ohneLoesung("Karte");
			await page
				.locator("ul.ortsliste")
				.getByRole("link", { name: /^Albrechtsburg (in )?Meißen$/ })
				.click();

			// Ort mit Questpfad, in beiden Wegen
			await expect(page).toHaveURL(/#\/ort\/albrechtsburg$/);
			await ohneLoesung("Ort, im Klassenzimmer");
			await main
				.getByRole("button", { name: /^(Vor Ort|An der Burg)$/ })
				.click();
			await ohneLoesung("Ort, vor Ort");
			await main
				.getByRole("button", { name: /^(Im Klassenzimmer|In der Schule)$/ })
				.click();
			await main.getByRole("link", { name: "Station 1 starten" }).click();

			// Station 1 ist die Schätzfrage: auch mit Rollenwahl und Hilfe kein Hinweis auf die Lösung
			await expect(page).toHaveURL(/#\/ort\/albrechtsburg\/station\/1$/);
			await expect(main.locator('[data-minigame="schaetzfrage"]')).toHaveCount(
				1,
			);
			await ohneLoesung("Station 1");
			await page.getByRole("button", { name: "Rolle ändern" }).click();
			await main
				.locator('[data-minigame="schaetzfrage"]')
				.getByRole("button", { name: "Hilfe" })
				.click();
			await ohneLoesung("Station 1 mit Rollenwahl und Hilfe");

			// Erst nach der Abgabe steht die Lösung da.
			await stationLoesen(page, browserName, 1);
			await expect(main).toContainText(LOESUNG);
		});
	}
});

test.describe("Karte", () => {
	test('Umriss und "bald"-Orte sind Dekoration, Marker sitzt an Meißen', async ({
		page,
	}) => {
		await page.goto("./#/karte");
		const karte = page.locator("figure.karte svg.karte-flaeche");
		await expect(karte).toHaveAttribute("aria-labelledby", /.+/);
		await expect(karte).toHaveAccessibleName(
			"Vereinfachte Karte von Sachsen mit den Orten der Quest.",
		);
		await expect(page.locator(".karte-bald")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		await expect(
			page.locator(".karte-bald a, .karte-bald [tabindex]"),
		).toHaveCount(0);
		await expect(page.locator(".karte-schmuck")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		await expect(page.locator(".karte-bald .schatzkiste")).toHaveCount(2);
		// Meißen (13.471, 51.166) liegt im Kartenrahmen bei ungefähr (202, 102), auf der Elbe
		await expect(page.locator(".karte-marker-ort")).toHaveAttribute(
			"cx",
			"202",
		);
		await expect(page.locator(".karte-marker-ort")).toHaveAttribute(
			"cy",
			"102.1",
		);
		await expect(page.locator(".karte-fluss")).toHaveAttribute(
			"d",
			/202 102\.1/,
		);
		await expect(page.locator(".karte-marker")).toHaveAttribute(
			"href",
			"#/ort/albrechtsburg",
		);
		// Dieselben Orte als Liste unter der Karte
		const liste = page.locator("ul.ortsliste");
		await expect(
			liste.getByRole("link", { name: "Albrechtsburg Meißen" }),
		).toHaveAttribute("href", "#/ort/albrechtsburg");
		await expect(liste).toContainText("Weitere Orte folgen.");
		await expect(liste).toContainText("3 Stationen, 0 von 3 geschafft");
		await expect(
			page.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveText(/Tippt auf die Burg!/);
	});

	test("erster Bildschirm (390 x 844): Doro in einer Zeile, Karte und Ortsknopf ganz sichtbar", async ({
		page,
	}) => {
		await page.goto("./#/karte");
		const zeile = await page
			.locator(".erzaehler-text")
			.evaluate((el) =>
				Math.round(
					el.getBoundingClientRect().height /
						parseFloat(getComputedStyle(el).lineHeight),
				),
			);
		expect(zeile).toBe(1);
		await expect(page.locator("figure.karte")).toBeInViewport({ ratio: 1 });
		await expect(
			page
				.locator("ul.ortsliste")
				.getByRole("link", { name: "Albrechtsburg Meißen" }),
		).toBeInViewport({
			ratio: 1,
		});
	});

	test("einfache Sprache und hoher Kontrast ohne axe-Verstöße", async ({
		page,
	}) => {
		await page.goto("./#/");
		await page.getByRole("main").getByLabel("Einfache Sprache").check();
		await kontrastEinschalten(page);
		await geheZu(page, "#/karte");
		await expect(page.getByRole("main")).toContainText(
			"Bald kommen mehr Orte.",
		);
		await expect(
			page
				.locator("ul.ortsliste")
				.getByRole("link", { name: "Albrechtsburg in Meißen" }),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
		await geheZu(page, "#/ort/albrechtsburg");
		await page.getByRole("button", { name: "An der Burg" }).click();
		await expect(
			page.getByRole("link", { name: "Wir sind an der Station" }),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
		await geheZu(page, "#/ort/albrechtsburg/station/1");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Schätzt mal!",
		);
		await expect(page.getByRole("main")).toContainText("Es tippt: Navigation");
		await page.getByRole("button", { name: "Rolle ändern" }).click();
		await pruefeBarrierefreiheit(page);
		await geheZu(page, "#/fertig");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Noch nichts geschafft",
		);
		await expect(page.getByRole("main")).toContainText(
			"Ihr habt noch keine Station geschafft.",
		);
		await pruefeBarrierefreiheit(page);
	});
});

test.describe("Ort", () => {
	test("Klassenzimmer ist vorgewählt: Hinweis aus den Inhalten, Hauptknopf zu Station 1", async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/ort/albrechtsburg");
		await expect(page.getByRole("main")).toContainText(
			"Ihr spielt im Klassenzimmer? Kein Problem.",
		);
		/*
		 * "Wo spielt ihr?" steht vor dem Start (die Wahl ändert den Ablauf), der Hauptknopf im ersten Bildschirm,
		 * beides vor dem Questpfad.
		 */
		await expect(
			page.getByRole("link", { name: "Station 1 starten" }),
		).toBeInViewport({ ratio: 1 });
		expect(await oben(page, ".wege")).toBeLessThan(
			await oben(page, ".ort-start"),
		);
		expect(await oben(page, ".ort-start")).toBeLessThan(
			await oben(page, ".questpfad"),
		);
		// Fortschritt nur einmal: im Pfad, nicht zusätzlich als Zähler
		await expect(page.getByRole("main")).not.toContainText(
			/\d von \d Stationen/,
		);
		await perTastatur(
			page,
			browserName,
			page.getByRole("link", { name: "Station 1 starten" }),
		);
		await expect(page).toHaveURL(/#\/ort\/albrechtsburg\/station\/1$/);
	});

	test('ohne BarcodeDetector gibt es unter "Vor Ort" keinen Scan-Knopf, nur "Station bestätigen"', async ({
		page,
	}) => {
		await page.addInitScript(() => {
			delete (window as unknown as { BarcodeDetector?: unknown })
				.BarcodeDetector;
		});
		await page.goto("./#/ort/albrechtsburg");
		await page.getByRole("button", { name: "Vor Ort" }).click();
		await expect(page.getByRole("main")).toContainText(
			"Scannt den QR-Code an der Station.",
		);
		await expect(
			page.getByRole("link", { name: "Station bestätigen" }),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "QR-Code scannen" }),
		).toHaveCount(0);
	});

	test.describe("mit BarcodeDetector (Kamera und Erkennung simuliert)", () => {
		test.beforeEach(async ({ page }) => {
			await page.addInitScript(() => {
				const w = window as unknown as {
					BarcodeDetector: unknown;
					__qrWert: string;
					__kameraStarts: number;
					__spuren: MediaStreamTrack[];
				};
				w.__qrWert = "";
				w.__kameraStarts = 0;
				w.__spuren = [];
				w.BarcodeDetector = class {
					public detect() {
						return Promise.resolve(
							w.__qrWert ? [{ rawValue: w.__qrWert }] : [],
						);
					}
				};
				Object.defineProperty(navigator, "mediaDevices", {
					configurable: true,
					value: {
						getUserMedia() {
							w.__kameraStarts++;
							const canvas = document.createElement("canvas");
							canvas.width = 64;
							canvas.height = 48;
							canvas.getContext("2d")?.fillRect(0, 0, 64, 48);
							const stream = canvas.captureStream(5);
							w.__spuren.push(...stream.getTracks());

							return Promise.resolve(stream);
						},
					},
				});
			});
		});

		const kameraStarts = (page: Page) =>
			page.evaluate(
				() => (window as unknown as { __kameraStarts: number }).__kameraStarts,
			);
		const alleSpurenGestoppt = (page: Page) =>
			page.evaluate(() =>
				(window as unknown as { __spuren: MediaStreamTrack[] }).__spuren.every(
					(s) => s.readyState === "ended",
				),
			);
		const setzeCode = (page: Page, wert: string) =>
			page.evaluate((v) => {
				(window as unknown as { __qrWert: string }).__qrWert = v;
			}, wert);

		test("Kamera erst nach Klick, falscher Code wird angesagt, richtiger startet Station 1", async ({
			page,
			browserName,
		}) => {
			await page.goto("./#/ort/albrechtsburg");
			await expect(
				page.getByRole("button", { name: "QR-Code scannen" }),
			).toHaveCount(0);
			await perTastatur(
				page,
				browserName,
				page.getByRole("button", { name: "Vor Ort" }),
			);
			const scannen = page.getByRole("button", { name: "QR-Code scannen" });
			await expect(scannen).toBeVisible();
			expect(await kameraStarts(page)).toBe(0);

			await perTastatur(page, browserName, scannen);
			await expect(page.getByLabel("Bild der Kamera")).toBeVisible();
			await expect(page.getByRole("main")).toContainText("Die Kamera ist an.");
			await expect(
				page.getByRole("button", { name: "Kamera ausschalten" }),
			).toBeFocused();
			expect(await kameraStarts(page)).toBe(1);

			await setzeCode(page, "IRGENDEIN-ANDERER-CODE");
			await expect(page.getByRole("alert")).toHaveText(
				"Dieser Code gehört nicht zu dieser Station.",
			);
			await pruefeBarrierefreiheit(page);

			await setzeCode(page, "KS-DEMO-ALBRECHTSBURG");
			await expect(page).toHaveURL(/#\/ort\/albrechtsburg\/station\/1$/);
			await expect(page.getByRole("heading", { level: 1 })).toHaveText(
				"Schätzt mal!",
			);
			expect(await alleSpurenGestoppt(page)).toBe(true);
		});

		test('"Kamera ausschalten", Umschalten und Verlassen der Seite stoppen den Stream', async ({
			page,
			browserName,
		}) => {
			await page.goto("./#/ort/albrechtsburg");
			await page.getByRole("button", { name: "Vor Ort" }).click();
			await perTastatur(
				page,
				browserName,
				page.getByRole("button", { name: "QR-Code scannen" }),
			);
			await expect(page.getByLabel("Bild der Kamera")).toBeVisible();
			await expect(page.getByRole("main")).toContainText("Die Kamera ist an.");
			// Fokus bleibt auf dem Knopf, jetzt "Kamera ausschalten"
			await page.keyboard.press("Enter");
			await expect(
				page.getByRole("button", { name: "QR-Code scannen" }),
			).toBeFocused();
			await expect(page.getByLabel("Bild der Kamera")).toBeHidden();
			await expect(page.getByRole("main")).toContainText("Die Kamera ist aus.");
			expect(await alleSpurenGestoppt(page)).toBe(true);

			// Zurück zu "Im Klassenzimmer" schaltet die Kamera ebenfalls aus
			await page.getByRole("button", { name: "QR-Code scannen" }).click();
			await expect(page.getByLabel("Bild der Kamera")).toBeVisible();
			await page.getByRole("button", { name: "Im Klassenzimmer" }).click();
			await expect(page.getByLabel("Bild der Kamera")).toHaveCount(0);
			expect(await alleSpurenGestoppt(page)).toBe(true);

			await page.getByRole("button", { name: "Vor Ort" }).click();
			await page.getByRole("button", { name: "QR-Code scannen" }).click();
			await expect(page.getByLabel("Bild der Kamera")).toBeVisible();
			await expect(page.getByRole("main")).toContainText("Die Kamera ist an.");
			await geheZu(page, "#/karte");
			await expect(page.getByRole("heading", { level: 1 })).toHaveText(
				"Karte von Sachsen",
			);
			expect(await kameraStarts(page)).toBe(3);
			expect(await alleSpurenGestoppt(page)).toBe(true);
		});
	});
});

test.describe("Questpfad", () => {
	test("nach Station 1: Stand in Text, Hauptknopf führt zur nächsten offenen Station", async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/ort/albrechtsburg/station/1");
		await stationLoesen(page, browserName, 1);
		await geheZu(page, "#/ort/albrechtsburg");
		const pfad = page.locator("ol.questpfad > li");
		await expect(pfad.nth(0)).toContainText("geschafft");
		await expect(pfad.nth(0)).toContainText("Fundstück: Sanduhr");
		await expect(pfad.nth(1)).toContainText("offen");
		await expect(pfad.nth(1)).toContainText("Fundstück: Baustein");
		await expect(page.getByRole("main").locator(".knopf-akzent")).toHaveCount(
			1,
		);
		await expect(
			page.getByRole("link", { name: "Station 2 starten" }),
		).toHaveAttribute("href", "#/ort/albrechtsburg/station/2");
		await expect(
			pfad.nth(2).getByRole("link", { name: "Das Geheimnis des Porzellans" }),
		).toHaveAttribute("href", "#/ort/albrechtsburg/station/3");
		await pruefeBarrierefreiheit(page);
	});
});

test.describe("Station", () => {
	const ereignisse = (page: Page) =>
		page.evaluate(() =>
			(
				JSON.parse(
					localStorage.getItem("klassesachsen-demonstrator:ereignisse-2") ??
						"[]",
				) as {
					nr: string;
					status?: string;
					station?: number;
				}[]
			)
				// Nur die Ereignisse der Station-Seite (E1, E2, E9); E3 bis E8 melden die Minigames.
				.filter((e) => ["E1", "E2", "E9"].includes(e.nr))
				.map(
					(e) =>
						`${e.nr}:${String(e.station ?? "")}${e.status ? `:${e.status}` : ""}`,
				),
		);

	test("erster Bildschirm (390 x 844): eine Zeile für Fund und Rolle, Aufgabe beginnt oben", async ({
		page,
	}) => {
		// Oberkante des Anfangs der Aufgabe je Station: Fragekarte, Kopfzeile des Puzzles, Lage.
		const aufgabe = {
			1: ".schaetzfrage-fragekarte",
			2: ".puzzle-kopf",
			3: ".dilemma-szene",
		} as const;
		// Die Hilfe: in der Fragekarte, neben "früher", neben "Wie entscheidet ihr euch?".
		const hilfeOrt = {
			1: ".schaetzfrage-fragekarte",
			2: ".puzzle-kopf",
			3: ".dilemma > .dilemma-kopf",
		} as const;
		for (const { nr } of STATIONEN) {
			await page.goto(`./#/ort/albrechtsburg/station/${String(nr)}`);
			await expect(page.locator(".minigame")).toBeVisible();
			// Fundstück und Rolle stehen in einer Zeile direkt unter der Überschrift.
			const zeile = page.locator("#seitentitel + .rollen .station-zeile");
			await expect(zeile.locator(".station-fund")).toBeVisible();
			await expect(
				zeile.getByRole("button", { name: "Rolle ändern" }),
			).toBeVisible();
			// Die Hilfe sitzt in der Kopfzeile der Aufgabe, nicht als eigener Block darüber.
			await expect(
				page.locator(`${hilfeOrt[nr]} .minigame-hilfe-knopf`),
			).toHaveCount(1);
			expect(
				await oben(page, aufgabe[nr]),
				`Station ${String(nr)}`,
			).toBeLessThan(nr === 2 ? 520 : 560);
		}

		// Puzzle: erste Karte weit oben, "Prüfen" haftet am unteren Rand und ist ohne Scrollen zu sehen.
		await page.goto("./#/ort/albrechtsburg/station/2");
		expect(await oben(page, ".puzzle-karte")).toBeLessThan(560);
		await expect(
			page.getByRole("button", { name: "Prüfen", exact: true }),
		).toBeInViewport({ ratio: 1 });
		// Dilemma ("entdecken"): Bild und die ganze Lage mit dem Konflikt, die erste Karte ganz im ersten Bildschirm.
		await page.goto("./#/ort/albrechtsburg/station/3");
		await expect(page.locator(".dilemma-option").first()).toBeInViewport({
			ratio: 1,
		});
	});

	test("Rollen als eine Zeile: rotieren je Station, Auswahl aufklappbar und per Tastatur wählbar", async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/ort/albrechtsburg/station/1");
		const main = page.getByRole("main");
		const aendern = page.getByRole("button", { name: "Rolle ändern" });
		await expect(main).toContainText("Wer tippt: Navigation");
		await expect(aendern).toHaveAttribute("aria-expanded", "false");
		await expect(
			page.getByRole("group", { name: "Wer tippt gerade?" }),
		).toBeHidden();

		await perTastatur(page, browserName, aendern);
		await expect(aendern).toHaveAttribute("aria-expanded", "true");
		const gruppe = page.getByRole("group", { name: "Wer tippt gerade?" });
		await expect(gruppe).toBeVisible();
		const navigation = gruppe.getByRole("radio", { name: "Navigation" });
		await expect(navigation).toBeChecked();
		await expect(navigation).toHaveAccessibleDescription(
			"Lest die Frage laut vor und fragt alle nach ihrer Schätzung.",
		);
		await pruefeBarrierefreiheit(page);
		await tabBis(page, browserName, navigation);
		await page.keyboard.press("ArrowDown");
		await expect(
			gruppe.getByRole("radio", { name: "Protokoll" }),
		).toBeChecked();
		await expect(main).toContainText("Wer tippt: Protokoll");
		await gruppe
			.getByRole("radio", { name: "Wir spielen ohne Rollen" })
			.check();
		await expect(main).toContainText("Ihr spielt ohne Rollen.");
		await perTastatur(page, browserName, aendern);
		await expect(gruppe).toBeHidden();

		await geheZu(page, "#/ort/albrechtsburg/station/2");
		await expect(main).toContainText("Wer tippt: Protokoll");
		await page.getByRole("button", { name: "Rolle ändern" }).click();
		await expect(page.getByRole("radio", { name: "Protokoll" })).toBeChecked();
		await expect(
			page.getByRole("radio", { name: "Recherche" }),
		).toHaveAccessibleDescription(
			"Sucht in den Kartentexten nach Jahreszahlen und Hinweisen.",
		);
		await geheZu(page, "#/ort/albrechtsburg/station/3");
		await expect(main).toContainText("Wer tippt: Recherche");
		await expect(seitenDoro(page)).toContainText("Diese Szene ist ausgedacht");
		await pruefeBarrierefreiheit(page);
	});

	test("Mitschnitt: Beginn einmal, Abschluss nach dem Minigame, Abbruch beim Verlassen", async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/ort/albrechtsburg/station/1");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Schätzt mal!",
		);
		await expect.poll(() => ereignisse(page)).toEqual(["E1:1"]);
		await stationLoesen(page, browserName, 1);
		await expect
			.poll(() => ereignisse(page))
			.toEqual(["E1:1", "E2:1:abgeschlossen", "E9:1"]);

		await geheZu(page, "#/ort/albrechtsburg/station/2");
		await expect
			.poll(() => ereignisse(page))
			.toEqual(["E1:1", "E2:1:abgeschlossen", "E9:1", "E1:2"]);
		await geheZu(page, "#/karte");
		await expect
			.poll(() => ereignisse(page))
			.toEqual([
				"E1:1",
				"E2:1:abgeschlossen",
				"E9:1",
				"E1:2",
				"E2:2:abgebrochen",
				"E9:2",
			]);
	});

	test('Fund kompakt oben, Erklärung darunter, "Weiter" erst danach, ohne Bewegung bei prefers-reduced-motion', async ({
		page,
		browserName,
	}) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("./#/ort/albrechtsburg/station/1");
		await expect(page.locator(".station-fund")).toHaveText(
			"Fundstück: Sanduhr",
		);
		await stationLoesen(page, browserName, 1);
		const fund = page.getByRole("heading", {
			level: 2,
			name: "Ihr habt etwas gefunden! Sanduhr",
		});
		await expect(fund).toBeFocused();
		for (const teil of [".belohnung-licht", ".belohnung-item"]) {
			await expect(page.locator(teil)).toHaveCSS("animation-name", "none");
		}

		// Der Fund ersetzt Zeile und Anleitung: kompakt direkt unter der Überschrift, ohne eigenen Knopf.
		await expect(page.locator(".belohnung")).toBeInViewport();
		expect(
			(await page.locator(".belohnung").boundingBox())?.height,
		).toBeLessThan(130);
		// Erst lernen, dann weiter: Der Hauptknopf steht unter der Erklärung, nicht darüber.
		const erklaerung = page
			.locator(".schaetzfrage-ergebnis > .textblock")
			.last();
		await expect(erklaerung).toContainText("Arnold von Westfalen");
		expect(
			await unterhalb(
				page.getByRole("link", { name: "Weiter zu Station 2" }),
				erklaerung,
			),
		).toBe(true);
		expect(
			await page.locator(".belohnung").evaluate((el) => {
				const minigame = document.querySelector(".minigame");

				return (
					!!minigame &&
					!!(
						el.compareDocumentPosition(minigame) &
						Node.DOCUMENT_POSITION_FOLLOWING
					)
				);
			}),
		).toBe(true);
		// Darunter das Ergebnis, ohne Aufklappen und ohne eigenes "Weiter".
		const loesung = page.getByRole("region", { name: "Eure Lösung" });
		await expect(loesung).toBeVisible();
		await expect(loesung).toContainText("Richtig ist: 1471");
		await expect(loesung).toContainText("Abstand: 9 Jahre.");
		await expect(
			page.getByRole("button", { name: "Eure Lösung ansehen" }),
		).toHaveCount(0);
		await expect(page.getByRole("button", { name: "Weiter" })).toHaveCount(0);
		await pruefeBarrierefreiheit(page);

		await geheZu(page, "#/karte");
		await geheZu(page, "#/ort/albrechtsburg/station/1");
		await expect(page.locator(".station-fund")).toHaveText(
			"Schon gefunden: Sanduhr",
		);
	});

	test('Dilemma: erst reden, dann der Fund; Verlauf eingeklappt, Frage offen, "Weiter" am Ende', async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/ort/albrechtsburg/station/3");
		// Der Löser prüft, dass die Frage zum Nachdenken vor dem Fund kommt.
		await stationLoesen(page, browserName, 3);
		await expect(
			page.getByRole("heading", {
				level: 2,
				name: "Ihr habt etwas gefunden! Porzellantasse",
			}),
		).toBeFocused();
		const loesung = page.getByRole("region", { name: "Eure Lösung" });
		await expect(loesung.locator(".dilemma-kurz summary")).toHaveText([
			"Die Lage",
			"Das passiert",
			"Die andere Seite",
		]);
		// Die Frage zum Nachdenken bleibt offen als Schlusskarte; Doro stellt sie (die einzige Doro auf der Seite).
		const schluss = loesung.getByRole("region", { name: "Zum Nachdenken" });
		await expect(schluss).toContainText("Wann ist es gut, Wissen zu teilen");
		await expect(
			page
				.getByRole("main")
				.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toHaveCount(1);
		await expect(
			schluss.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toBeVisible();
		expect(
			await unterhalb(
				page.getByRole("link", { name: "Zum Abschluss" }),
				loesung,
			),
		).toBe(true);
		await pruefeBarrierefreiheit(page);
	});
});

test.describe("Abschluss", () => {
	test('Urkunde ohne Teamnamen, mit Fundstücken als Symbolen und Knopf "Urkunde drucken"', async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/ort/albrechtsburg/station/3");
		await stationLoesen(page, browserName, 3);
		await page.evaluate(() => {
			const w = window as unknown as { __gedruckt: number };
			w.__gedruckt = 0;
			window.print = () => {
				w.__gedruckt++;
			};
		});
		await geheZu(page, "#/fertig");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Euer Zwischenstand",
		);
		const urkunde = page.getByRole("region", { name: /Urkunde/ });
		await expect(urkunde).toContainText("Dieses Team");
		await expect(urkunde).toContainText(
			"hat 1 von 3 Stationen der Quest an der Albrechtsburg Meißen gemeistert.",
		);
		await expect(urkunde).toContainText("Eure Fundstücke");
		await expect(urkunde).toContainText("Porzellantasse");
		await expect(urkunde).toContainText("Baustein (noch nicht gefunden)");
		await expect(
			page.getByRole("main").getByRole("link", { name: "Zur Karte" }),
		).toBeVisible();
		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Urkunde drucken" }),
		);
		expect(
			await page.evaluate(
				() => (window as unknown as { __gedruckt: number }).__gedruckt,
			),
		).toBe(1);
		await pruefeBarrierefreiheit(page);

		// Druckansicht: nur die Urkunde, ohne Kopf, Fuß und Knöpfe
		await page.emulateMedia({ media: "print" });
		await expect(page.getByRole("banner")).toBeHidden();
		await expect(
			page.getByRole("button", { name: "Urkunde drucken" }),
		).toBeHidden();
		await expect(
			page.getByRole("button", { name: "Daten auf diesem Gerät löschen" }),
		).toBeHidden();
		await expect(urkunde).toBeVisible();
		await expect(urkunde.locator(".urkunde-kennzeichnung")).toBeVisible();
		await expect(urkunde).toContainText("kein Produkt der Auftraggeberin");
	});

	test("ohne Fortschritt: ehrliche Überschrift, kein Gruß, keine Liste, Hauptknopf zur Karte", async ({
		page,
	}) => {
		await page.goto("./#/fertig");
		const main = page.getByRole("main");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Noch nicht geschafft",
		);
		await expect(seitenDoro(page)).toContainText(
			"Hier gibt es noch nichts zu feiern.",
		);
		await expect(main).not.toContainText("Gut gemacht");
		await expect(main).not.toContainText("Station 2");
		await expect(page.getByRole("region", { name: /Urkunde/ })).toHaveCount(0);
		await expect(
			page.getByRole("button", { name: "Urkunde drucken" }),
		).toHaveCount(0);
		await expect(main.getByRole("link", { name: "Zur Karte" })).toHaveAttribute(
			"href",
			"#/karte",
		);
		await expect(main.getByRole("link", { name: "Zur Karte" })).toHaveClass(
			/knopf-primaer/,
		);
		await pruefeBarrierefreiheit(page);
	});

	test('Daten löschen: unauffällig ganz unten, mit Rückfrage, "Abbrechen" löscht nichts', async ({
		page,
		browserName,
	}) => {
		await page.goto("./#/ort/albrechtsburg/station/1");
		await stationLoesen(page, browserName, 1);
		await geheZu(page, "#/fertig");
		const bereich = page.getByRole("region", { name: "Daten löschen" });
		await expect(bereich).toContainText(
			"Teamname, Fortschritt und Collage liegen nur auf diesem Gerät.",
		);
		const loeschen = bereich.getByRole("button", {
			name: "Daten auf diesem Gerät löschen",
		});
		// Text-Knopf ganz unten: nach Urkunde und allen anderen Knöpfen, kein Warnkasten.
		await expect(loeschen).toHaveClass(/station-link-knopf/);
		expect(await oben(page, ".daten-loeschen")).toBeGreaterThan(
			await oben(page, ".fertig-knoepfe"),
		);
		await expect(bereich).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
		await perTastatur(page, browserName, loeschen);
		await expect(bereich.getByText("Wirklich alles löschen?")).toBeFocused();
		await perTastatur(
			page,
			browserName,
			bereich.getByRole("button", { name: "Abbrechen" }),
		);
		await expect(loeschen).toBeFocused();
		await fortschrittPruefen(page, "1 von 3 Stationen geschafft");
		await expect(page.getByRole("region", { name: /Urkunde/ })).toBeVisible();
		await pruefeBarrierefreiheit(page);
	});
});

test.describe("200 % Schrift", () => {
	test("Karte, Ort, Station mit Rollenwahl, Belohnung und Abschluss ohne waagerechtes Scrollen", async ({
		page,
		browserName,
	}) => {
		const ueberstand = () =>
			page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth,
			);
		await page.goto("./#/karte");
		await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
		for (const route of [
			"#/karte",
			"#/ort/albrechtsburg",
			"#/ort/albrechtsburg/station/1",
		]) {
			await geheZu(page, route);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			expect(await ueberstand(), route).toBeLessThanOrEqual(1);
		}

		await page.getByRole("button", { name: "Rolle ändern" }).click();
		expect(await ueberstand(), "Rollenwahl").toBeLessThanOrEqual(1);
		await stationLoesen(page, browserName, 1);
		expect(await ueberstand(), "Belohnung").toBeLessThanOrEqual(1);
		await geheZu(page, "#/fertig");
		await expect(page.getByRole("region", { name: /Urkunde/ })).toBeVisible();
		expect(await ueberstand(), "#/fertig").toBeLessThanOrEqual(1);
	});
});
