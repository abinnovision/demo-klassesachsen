/*
 * Lehrkräfte-Ansicht nach Bieterinformation 8: Freigabe der Bildbeiträge als erster Reiter, dazu Übersicht und
 * Gruppen. Keine Bewertung von Teamleistung, Problemlösung oder Urteilskraft, keine Funktionsnummern.
 * Beispielgruppen, Gruppenverwaltung mit Namenshinweis, Ereignisse einer gespielten Station, Bildbeiträge, axe,
 * keine wertenden Wörter in den sichtbaren Texten.
 */
import { expect, test } from "@playwright/test";

import {
	pruefeBarrierefreiheit,
	sammleFremdeAnfragen,
	tabTaste,
} from "./helfer";
import { stationLoesen } from "./quest.helfer";

import type { Page } from "@playwright/test";

const PRAEFIX = "klassesachsen-demonstrator";
/** Wörter, die eine Bewertung von Teamleistung, Problemlösung oder Urteilskraft nahelegen (Abnahme Punkt 8). */
const BEWERTUNG =
	/teamleistung|problemlösung|urteilskraft|kompetenz|niveaustufe|verbaleinschätzung|auswertung|einblick gewinnen|beurteilen|anlage 2|\bF[1-8]\b/i;
const PNG_1X1 =
	"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

/** Legt Einstellungen und Teamnamen auf dem Gerät ab und lädt die Lehrkräfte-Ansicht neu. */
async function oeffne(
	page: Page,
	opt: {
		kontrast?: boolean;
		einfach?: boolean;
		teamname?: string;
		forschen?: boolean;
	} = {},
) {
	await page.goto("./#/");
	await page.evaluate(
		([praefix, o]) => {
			const stand = {
				version: 2,
				einstellungen: {
					sprache: o.einfach ? "einfach" : "standard",
					kontrast: o.kontrast ? "hoch" : "normal",
					vorlesen: true,
					altersstufe: o.forschen ? "forschen" : "entdecken",
					vorleseTempo: 1,
				},
				fortschritt: {
					teamname: o.teamname ?? "",
					erledigteStationen: [],
					items: [],
					collage: [],
				},
			};
			localStorage.setItem(`${praefix}:stand`, JSON.stringify(stand));
		},
		[PRAEFIX, opt] as const,
	);
	await page.goto("./#/lehrkraft");
	await page.reload();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		opt.einfach ? "Für Lehrerinnen und Lehrer" : "Für Lehrkräfte",
	);
}

/** Wählt einen Reiter und gibt seine Fläche zurück. */
async function reiter(page: Page, name: string) {
	await page.getByRole("tab", { name }).click();
	await expect(page.getByRole("tab", { name })).toHaveAttribute(
		"aria-selected",
		"true",
	);

	return page.getByRole("tabpanel", { name });
}

/**
 * Schreibt Ereignisse (E1 bis E10) in den Mitschnitt auf dem Gerät, Zeiten relativ zu jetzt: Die Gruppe hat das
 * Puzzle (Station 2) abgeschlossen und danach die Schätzfrage (Station 1) begonnen.
 */
async function legeEreignisseAn(page: Page) {
	await page.evaluate((praefix) => {
		let t = Date.now() - 30 * 60_000;
		const z = () => new Date((t += 60_000)).toISOString();
		const e = [
			{ nr: "E1", typ: "station-beginn", station: 2, zeit: z() },
			{ nr: "E7", typ: "eingabe", station: 2, zeit: z(), rolle: "navigation" },
			{ nr: "E3", typ: "versuch", station: 2, zeit: z(), richtig: false },
			{
				nr: "E6",
				typ: "vorgehen-gewechselt",
				station: 2,
				zeit: z(),
				gewechselt: true,
			},
			{ nr: "E5", typ: "hilfe", station: 2, zeit: z(), art: "loesungshilfe" },
			{ nr: "E7", typ: "eingabe", station: 2, zeit: z(), rolle: "protokoll" },
			{ nr: "E3", typ: "versuch", station: 2, zeit: z(), richtig: true },
			{
				nr: "E2",
				typ: "station-ende",
				station: 2,
				zeit: z(),
				status: "abgeschlossen",
			},
			{ nr: "E9", typ: "aktive-zeit", station: 2, zeit: z(), sekunden: 240 },
			{ nr: "E1", typ: "station-beginn", station: 1, zeit: z() },
		];
		localStorage.setItem(`${praefix}:ereignisse-2`, JSON.stringify(e));
	}, PRAEFIX);
}

/** Wertende Wörter: Die Ansicht ist kein Kontrollinstrument. */
const WERTEND =
	/fehler|fehlversuch|falsch|schlecht|gescheitert|abgebrochen|abbruch|abbrüche|abbricht|\bbricht\b/i;

/** Sichtbarer Text der Hauptfläche. */
async function sichtbarerText(page: Page): Promise<string> {
	return await page.evaluate(
		() => document.querySelector("main")?.innerText ?? "",
	);
}

const status = (page: Page) =>
	page
		.getByRole("status")
		.filter({ hasText: /\S/ })
		.filter({ hasNotText: "Offline-Stimme" });

test.describe("Lehrkräfte-Ansicht", () => {
	test("erster Bildschirm: Abgrenzung, Reiter, Übersicht der Gruppen ohne Rangfolge", async ({
		page,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		await oeffne(page, { teamname: "Die Elbpiraten" });
		const main = page.getByRole("main");
		const abgrenzung = main.getByText(
			"Kein Mess- oder Kontrollinstrument, keine Noten.",
		);
		await expect(abgrenzung).toBeInViewport();
		const reiterListe = page.getByRole("tablist", {
			name: "Bereiche der Lehrkräfte-Ansicht",
		});
		// Geschuldet ist die Freigabe der Bildbeiträge: erster Reiter, beim Öffnen gewählt.
		await expect(reiterListe.getByRole("tab")).toHaveText([
			"Bildbeiträge freigeben",
			"Übersicht",
			"Gruppen",
		]);
		await expect(reiterListe).toBeInViewport();
		await expect(
			page.getByRole("tab", { name: "Bildbeiträge freigeben" }),
		).toHaveAttribute("aria-selected", "true");
		await expect(
			page
				.getByRole("tabpanel", { name: "Bildbeiträge freigeben" })
				.getByRole("heading", { level: 2 }),
		).toHaveText("Bildbeiträge freigeben");

		await reiter(page, "Übersicht");
		const uebersicht = page.getByRole("table", { name: /Laufende Übersicht/ });
		await expect(uebersicht).toBeInViewport();
		const zeilen = uebersicht.getByRole("rowheader");
		await expect(zeilen).toHaveCount(4);
		await expect(zeilen.nth(0)).toContainText("Die Elbpiraten");
		await expect(zeilen.nth(0)).toContainText("auf diesem Gerät");
		for (const [i, name] of ["Eule", "Türkis", "Kompass"].entries()) {
			await expect(zeilen.nth(i + 1)).toContainText(name);
			await expect(zeilen.nth(i + 1)).toContainText("Beispiel");
		}

		await expect(
			uebersicht.getByRole("row").filter({ hasText: "Türkis" }),
		).toContainText("in Bearbeitung");
		// E2 "abgebrochen" erscheint neutral als "unterbrochen".
		await expect(
			uebersicht.getByRole("row").filter({ hasText: "Kompass" }),
		).toContainText("unterbrochen");
		// Keine Bewertung, keine Prozentwerte oder Punkte.
		expect(await sichtbarerText(page)).not.toMatch(BEWERTUNG);
		await expect(main).not.toContainText("%");
		await expect(main).toContainText("Schullogin");

		// Die Abgrenzung bleibt in jedem Reiter sichtbar.
		for (const name of ["Gruppen", "Bildbeiträge freigeben"]) {
			await reiter(page, name);
			await expect(abgrenzung).toBeVisible();
		}

		// Beispieldaten werden nie gespeichert.
		const gespeichert = await page.evaluate(
			(p) => localStorage.getItem(`${p}:ereignisse-2`),
			PRAEFIX,
		);
		expect(gespeichert).toBeNull();
		expect(fremd).toEqual([]);
	});

	test("Reiter per Tastatur: Pfeiltasten, Pos1, Ende; Tab führt in die Fläche; die Route bleibt", async ({
		page,
		browserName,
	}) => {
		await oeffne(page);
		const tab = (name: string) => page.getByRole("tab", { name });
		await tab("Bildbeiträge freigeben").focus();
		await page.keyboard.press("ArrowRight");
		await expect(tab("Übersicht")).toBeFocused();
		await expect(tab("Übersicht")).toHaveAttribute("aria-selected", "true");
		await expect(
			page.getByRole("tabpanel", { name: "Übersicht" }),
		).toBeVisible();
		await expect(
			page.getByRole("tabpanel", { name: "Bildbeiträge freigeben" }),
		).toBeHidden();
		await page.keyboard.press("End");
		await expect(tab("Gruppen")).toBeFocused();
		await page.keyboard.press("ArrowRight");
		await expect(tab("Bildbeiträge freigeben")).toBeFocused();
		await page.keyboard.press("ArrowLeft");
		await expect(tab("Gruppen")).toBeFocused();
		await page.keyboard.press("Home");
		await expect(tab("Bildbeiträge freigeben")).toBeFocused();
		await expect(tab("Bildbeiträge freigeben")).toHaveAttribute(
			"aria-selected",
			"true",
		);
		// Nur der gewählte Reiter liegt in der Tab-Reihenfolge; danach kommt die Fläche.
		await expect(tab("Gruppen")).toHaveAttribute("tabindex", "-1");
		await page.keyboard.press(tabTaste(browserName));
		await expect(
			page.getByRole("tabpanel", { name: "Bildbeiträge freigeben" }),
		).toBeFocused();
		await expect(page).toHaveURL(/#\/lehrkraft$/);
	});

	test('Gruppe auf diesem Gerät ohne Teamnamen: kein doppeltes "auf diesem Gerät"', async ({
		page,
	}) => {
		await oeffne(page);
		await reiter(page, "Übersicht");
		const zeile = page
			.getByRole("table", { name: /Laufende Übersicht/ })
			.getByRole("rowheader")
			.first();
		await expect(zeile).toHaveText("Gruppe auf diesem Gerät");
		const gruppen = await reiter(page, "Gruppen");
		const karte = gruppen.getByRole("listitem").filter({
			has: page.getByRole("heading", { name: "Gruppe auf diesem Gerät" }),
		});
		await expect(karte.getByRole("heading", { level: 4 })).toHaveText(
			"Gruppe auf diesem Gerät",
		);
		await expect(
			karte.locator("p").filter({ hasText: "auf diesem Gerät" }),
		).toHaveCount(0);
		expect(await sichtbarerText(page)).not.toMatch(/Gruppe Gruppe/);
	});

	for (const einfach of [false, true]) {
		test(`keine wertenden Wörter und keine Bewertung in sichtbaren Texten: ${einfach ? "einfache Sprache" : "Standard"}`, async ({
			page,
		}) => {
			await oeffne(page, { einfach, teamname: "Die Elbpiraten" });
			// Gerätegruppe mit einem Versuch, der noch nicht passte; Beispiel Kompass mit unterbrochenen Stationen.
			await legeEreignisseAn(page);
			await page.reload();
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			const namen = einfach
				? ["Bilder freigeben", "Übersicht", "Gruppen"]
				: ["Bildbeiträge freigeben", "Übersicht", "Gruppen"];
			await expect(page.getByRole("tab")).toHaveText(namen);
			for (const name of namen) {
				await reiter(page, name);
				const text = await sichtbarerText(page);
				for (const muster of [WERTEND, BEWERTUNG]) {
					const treffer = muster.exec(text);
					const umfeld = treffer
						? text.slice(Math.max(0, treffer.index - 80), treffer.index + 40)
						: "";
					expect(treffer?.[0] ?? null, `${name}: ${umfeld}`).toBeNull();
				}
			}
		});
	}

	for (const modus of [
		{ name: "normal", kontrast: false, einfach: false },
		{ name: "hoher Kontrast", kontrast: true, einfach: false },
		{ name: "einfache Sprache", kontrast: false, einfach: true },
		{
			name: "Darstellung Forschen",
			kontrast: false,
			einfach: false,
			forschen: true,
		},
	]) {
		test(`axe ohne Verstöße in allen Reitern: ${modus.name}`, async ({
			page,
		}) => {
			await oeffne(page, modus);
			await legeEreignisseAn(page);
			await page.reload();
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			await pruefeBarrierefreiheit(page);

			// Gruppen: offene Rückfrage und Namenshinweis ebenfalls prüfen.
			await reiter(page, "Gruppen");
			await page.getByRole("button", { name: "Löschen: Eule" }).click();
			await page
				.getByLabel(/Bezeichnung der Gruppe|Name der Gruppe/)
				.fill("Team Nord");
			await page
				.getByRole("button", { name: /Gruppe speichern|^Speichern$/ })
				.click();
			await pruefeBarrierefreiheit(page);

			await reiter(page, "Übersicht");
			await pruefeBarrierefreiheit(page);
		});
	}

	for (const forschen of [false, true]) {
		test(`200 % Schrift: kein waagerechtes Scrollen in allen Reitern${forschen ? " (Darstellung Forschen)" : ""}`, async ({
			page,
		}) => {
			await oeffne(page, { forschen });
			await page.addStyleTag({
				content: "html { font-size: 200% !important; }",
			});
			for (const name of ["Bildbeiträge freigeben", "Übersicht", "Gruppen"]) {
				await reiter(page, name);
				const breite = await page.evaluate(
					() => document.documentElement.scrollWidth - window.innerWidth,
				);
				expect(breite, name).toBeLessThanOrEqual(1);
			}
		});
	}

	test("Klassenstufe der Gruppe auf diesem Gerät setzt die Darstellung (4 und 5 Entdecken, 6 bis 8 Forschen)", async ({
		page,
	}) => {
		await oeffne(page, { teamname: "Die Elbpiraten" });
		const html = page.locator("html");
		await expect(html).toHaveAttribute("data-alter", "entdecken");
		await reiter(page, "Gruppen");
		const liste = page.locator(".lk-gruppenliste");
		const geraet = liste
			.getByRole("listitem")
			.filter({ has: page.getByRole("heading", { name: /Die Elbpiraten/ }) });

		await geraet
			.getByLabel("Lerngruppe von Die Elbpiraten")
			.selectOption({ label: "Klassenstufe 7" });
		await expect(html).toHaveAttribute("data-alter", "forschen");
		await expect(geraet).toContainText("Darstellung der App: Forschen.");
		await expect(status(page)).toHaveText(
			/Klassenstufe 7: Die App erscheint auf diesem Gerät in der Darstellung Forschen/,
		);
		// Der Hinweis zur Kernzielgruppe steht einmal für alle Gruppen und beschreibt jede Auswahl.
		await expect(
			geraet.getByLabel("Lerngruppe von Die Elbpiraten"),
		).toHaveAccessibleDescription(/Erfasst wird nur in Klassenstufe 4 bis 8/);

		// Beispielgruppen: Darstellung aus ihrer Klassenstufe (Türkis Klasse 7, Eule Klasse 5).
		const tuerkis = liste
			.getByRole("listitem")
			.filter({ has: page.getByRole("heading", { name: /Türkis/ }) });
		await expect(tuerkis.getByLabel("Lerngruppe von Türkis")).toHaveValue("k7");
		await expect(tuerkis).toContainText("Darstellung der App: Forschen");
		const eule = liste
			.getByRole("listitem")
			.filter({ has: page.getByRole("heading", { name: /Eule/ }) });
		await expect(eule.getByLabel("Lerngruppe von Eule")).toHaveValue("k5");
		await expect(eule).toContainText("Darstellung der App: Entdecken");

		// Die Lehrkräfte-Ansicht selbst bleibt sachlich: gleiche Texte in beiden Darstellungen.
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Für Lehrkräfte",
		);
		await pruefeBarrierefreiheit(page);

		// Die Einstellung bleibt nach dem Neuladen, die Zuordnung ebenso.
		await page.reload();
		await expect(html).toHaveAttribute("data-alter", "forschen");
		await reiter(page, "Gruppen");
		await expect(
			geraet.getByLabel("Lerngruppe von Die Elbpiraten"),
		).toHaveValue("k7");

		// Klasse 4: zurück zu Entdecken. Außerhalb der Kernzielgruppe bleibt die Darstellung, wie sie ist.
		await geraet
			.getByLabel("Lerngruppe von Die Elbpiraten")
			.selectOption({ label: "Klassenstufe 4" });
		await expect(html).toHaveAttribute("data-alter", "entdecken");
		await expect(geraet).toContainText("Darstellung der App: Entdecken");
		await geraet
			.getByLabel("Lerngruppe von Die Elbpiraten")
			.selectOption({ label: "Klassenstufe 9 oder höher" });
		await expect(html).toHaveAttribute("data-alter", "entdecken");
		await expect(geraet).not.toContainText("Darstellung der App");
		await expect(geraet).toContainText(
			"Dieses Gerät zeichnet ab jetzt nichts mehr auf",
		);
	});

	test("Gruppe aus Vorschlag anlegen, freie Bezeichnung erst nach Namenshinweis, freigeben, löschen", async ({
		page,
	}) => {
		await oeffne(page);
		await reiter(page, "Gruppen");
		const liste = page.locator(".lk-gruppenliste");
		const uebersichtZeile = async (name: string) => {
			await reiter(page, "Übersicht");

			return page.getByRole("row").filter({ hasText: name });
		};

		// Vorschlag: ohne Hinweis
		await page.getByRole("button", { name: "Biber", exact: true }).click();
		await expect(page.getByLabel("Bezeichnung der Gruppe")).toHaveValue(
			"Biber",
		);
		await page.getByRole("button", { name: "Gruppe speichern" }).click();
		await expect(status(page)).toHaveText(/Gruppe Biber angelegt/);
		await expect(liste.getByRole("heading", { name: /Biber/ })).toBeVisible();

		// Freie Eingabe: Hinweis erscheint vor dem Speichern, die Gruppe ist noch nicht angelegt.
		await page.getByLabel("Bezeichnung der Gruppe").fill("Lena und Tom");
		await page.getByRole("button", { name: "Gruppe speichern" }).click();
		const hinweis = page.getByRole("group", {
			name: /Bitte prüfen Sie die Bezeichnung/,
		});
		await expect(hinweis).toBeVisible();
		await expect(hinweis).toBeFocused();
		await expect(hinweis).toContainText(
			"keine Namen oder Namensbestandteile von Lernenden",
		);
		await expect(liste).not.toContainText("Lena und Tom");
		await hinweis.getByRole("button", { name: "Bezeichnung ändern" }).click();
		await expect(page.getByLabel("Bezeichnung der Gruppe")).toBeFocused();
		await page.getByLabel("Bezeichnung der Gruppe").fill("Tisch 4");
		await page.getByRole("button", { name: "Gruppe speichern" }).click();
		await page
			.getByRole("button", { name: "Enthält keine Namen, speichern" })
			.click();
		await expect(liste.getByRole("heading", { name: /Tisch 4/ })).toBeVisible();

		// Doppelte Bezeichnung
		await page.getByLabel("Bezeichnung der Gruppe").fill("eule");
		await page.getByRole("button", { name: "Gruppe speichern" }).click();
		await expect(
			page.getByText("Die Bezeichnung „eule“ gibt es schon."),
		).toBeVisible();

		// Freigabe: erst Lerngruppe wählen; außerhalb der Kernzielgruppe wird nichts erfasst.
		const biber = liste
			.getByRole("listitem")
			.filter({ has: page.getByRole("heading", { name: /Biber/ }) });
		await biber
			.getByRole("button", { name: "Quest für Biber freigeben" })
			.click();
		await expect(biber).toContainText(
			"Bitte wählen Sie zuerst die Lerngruppe von Biber.",
		);
		await biber
			.getByLabel("Lerngruppe von Biber")
			.selectOption({ label: "Klassenstufe 9 oder höher" });
		await biber
			.getByRole("button", { name: "Quest für Biber freigeben" })
			.click();
		await expect(status(page)).toHaveText(
			/Quest Albrechtsburg Meißen für Biber freigegeben/,
		);
		await expect(biber).toContainText(
			"Außerhalb der Kernzielgruppe: Für Biber wird nichts erfasst",
		);
		await expect(await uebersichtZeile("Biber")).toContainText(
			"keine Erfassung",
		);
		await reiter(page, "Gruppen");
		await biber
			.getByLabel("Lerngruppe von Biber")
			.selectOption({ label: "Klassenstufe 6" });
		await expect(await uebersichtZeile("Biber")).toContainText(
			"noch nicht begonnen",
		);
		await reiter(page, "Gruppen");

		// Umbenennen
		await biber.getByRole("button", { name: "Umbenennen: Biber" }).click();
		await expect(page.getByLabel("Bezeichnung der Gruppe")).toBeFocused();
		await page.getByLabel("Bezeichnung der Gruppe").fill("Dachs");
		await page.getByRole("button", { name: "Gruppe speichern" }).click();
		await expect(liste.getByRole("heading", { name: /Dachs/ })).toBeVisible();

		// Löschen mit Rückfrage
		const dachs = liste
			.getByRole("listitem")
			.filter({ has: page.getByRole("heading", { name: /Dachs/ }) });
		await dachs.getByRole("button", { name: "Löschen: Dachs" }).click();
		await expect(
			dachs.getByRole("button", { name: "Abbrechen" }),
		).toBeFocused();
		await dachs.getByRole("button", { name: "Ja, löschen" }).click();
		await expect(liste.getByRole("heading", { name: /Dachs/ })).toHaveCount(0);
		await expect(status(page)).toHaveText(/Gruppe Dachs gelöscht/);
	});

	test("eine Station spielen: die Gruppe auf diesem Gerät erscheint mit ihren Ereignissen", async ({
		page,
		browserName,
	}) => {
		await oeffne(page, { teamname: "Die Turmfalken" });
		await page.evaluate(() => {
			window.location.hash = "#/ort/albrechtsburg/station/1";
		});
		await stationLoesen(page, browserName, 1);
		await expect(
			page.getByRole("heading", { name: "Ihr habt etwas gefunden!" }),
		).toBeVisible();
		await page.evaluate(() => {
			window.location.hash = "#/lehrkraft";
		});
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Für Lehrkräfte",
		);
		await reiter(page, "Übersicht");
		await expect(
			page.getByRole("row").filter({ hasText: "Die Turmfalken" }),
		).toBeVisible();

		const anzahl = await page.evaluate(
			(p) =>
				JSON.parse(localStorage.getItem(`${p}:ereignisse-2`) ?? "[]").length,
			PRAEFIX,
		);
		expect(anzahl).toBeGreaterThan(0);
		await expect(
			page.getByRole("row").filter({ hasText: "Die Turmfalken" }),
		).toContainText("Station 1 von 3");
	});

	test("Bildbeiträge einzeln und gesammelt freigeben oder ablehnen", async ({
		page,
	}) => {
		await page.goto("./#/");
		await page.evaluate(
			([p, bild]) => {
				const jetzt = Date.now();
				const b = (kennung: string, minuten: number) => ({
					kennung,
					erstellt: new Date(jetzt - minuten * 60_000).toISOString(),
					vorschau: bild,
					items: ["baustein", "sanduhr"],
					freigabe: "offen",
				});
				localStorage.setItem(
					`${p}:bildbeitraege`,
					JSON.stringify([b("a-1", 30), b("b-2", 20), b("c-3", 10)]),
				);
			},
			[PRAEFIX, PNG_1X1] as const,
		);
		await page.goto("./#/lehrkraft");
		await page.reload();
		const bereich = await reiter(page, "Bildbeiträge freigeben");
		await expect(bereich.getByRole("heading", { level: 2 })).toHaveText(
			"Bildbeiträge freigeben",
		);
		await expect(bereich).toContainText(
			"Nur freigegebene Beiträge gingen im fertigen System über die Schnittstelle",
		);
		const liste = bereich.getByRole("list", { name: "Bildbeiträge" });
		await expect(liste.getByRole("listitem")).toHaveCount(3);
		await expect(liste.getByRole("img").first()).toHaveAttribute(
			"alt",
			/^Bildbeitrag vom /,
		);
		await expect(liste.getByRole("listitem").first()).toContainText(
			"Fundstücke: Baustein, Sanduhr",
		);

		await liste
			.getByRole("listitem")
			.first()
			.getByRole("button", { name: /^Freigeben:/ })
			.click();
		await expect(liste.getByRole("listitem").first()).toContainText(
			"Status: freigegeben",
		);
		await pruefeBarrierefreiheit(page);

		await bereich
			.getByRole("button", { name: "Alle offenen ablehnen (2)" })
			.click();
		await expect(
			bereich.getByRole("button", { name: /Alle offenen/ }),
		).toHaveCount(0);
		const stand = await page.evaluate(
			(p) =>
				(
					JSON.parse(localStorage.getItem(`${p}:bildbeitraege`) ?? "[]") as {
						kennung: string;
						freigabe: string;
					}[]
				)
					.map((b) => `${b.kennung}:${b.freigabe}`)
					.sort(),
			PRAEFIX,
		);
		expect(stand).toEqual([
			"a-1:abgelehnt",
			"b-2:abgelehnt",
			"c-3:freigegeben",
		]);
	});
});
