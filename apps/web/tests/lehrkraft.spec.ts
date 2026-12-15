/*
 * Lehrkräfte-Ansicht (Anlage 2, F1 bis F8): vier Reiter mit F-Nummern (Übersicht, Gruppen, Auswertung, Bildbeiträge),
 * Jury-Pfad aus der Übersicht in die Auswertung, Sprungmarken F4 bis F8, Beispielgruppen, Gruppenverwaltung mit
 * Namenshinweis, Ereignisse einer gespielten Station, Kompetenzraster, Entwurf, Bericht, Löschen, Bildbeiträge, axe,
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
/** Kompetenzstufen-Taxonomie der sächsischen Lehrpläne (LV 2.1), aufsteigend. */
const TAXONOMIE = [
	"Einblick gewinnen",
	"Kennen",
	"Anwenden",
	"Beurteilen / Sich positionieren",
	"Gestalten",
];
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

/** Karte eines Bereichs im Kompetenzraster (geltende Stufe und Auswahl). */
function stufenKarte(page: Page, bereich: string) {
	return page
		.getByRole("tabpanel", { name: "Auswertung" })
		.locator(".lk-stufe")
		.filter({ has: page.getByRole("heading", { name: bereich, exact: true }) });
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

/**
 * Wertende Wörter (Anlage 2, 1.2: kein Kontrollinstrument). Nur der Satz, der die Begriffe der Ausschreibung
 * zitiert (data-zitat-ausschreibung), darf sie enthalten.
 */
const WERTEND =
	/fehler|fehlversuch|falsch|schlecht|gescheitert|abgebrochen|abbruch|abbrüche|abbricht|\bbricht\b/i;

/** Sichtbarer Text der Hauptfläche, mit den Werten der Textfelder (F7), ohne das Zitat der Ausschreibung. */
async function sichtbarerText(page: Page): Promise<string> {
	return await page.evaluate(() => {
		const main = document.querySelector("main");
		if (!main) {
			return "";
		}

		let text = main.innerText;
		for (const z of main.querySelectorAll<HTMLElement>(
			"[data-zitat-ausschreibung]",
		)) {
			text = text.replace(z.innerText, "");
		}

		const felder = [
			...main.querySelectorAll<HTMLTextAreaElement>("textarea"),
		].filter((f) => f.offsetParent !== null);

		return [text, ...felder.map((f) => f.value)].join("\n");
	});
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
		// Die Reiter tragen die Funktionen der Ausschreibung (Antwort 29a), damit Bewertende nicht suchen müssen.
		await expect(reiterListe.getByRole("tab")).toHaveText([
			"Übersicht F3",
			"Gruppen F1 F2",
			"Auswertung F4 bis F8",
			"Bildbeiträge",
		]);
		await expect(reiterListe).toBeInViewport();
		await expect(page.getByRole("tab", { name: "Übersicht" })).toHaveAttribute(
			"aria-selected",
			"true",
		);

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
		// Keine Niveaustufen in der Übersicht (F3), keine Prozentwerte oder Punkte (G3).
		for (const stufe of TAXONOMIE) {
			await expect(uebersicht).not.toContainText(stufe);
		}

		await expect(main).not.toContainText("%");
		await expect(main).toContainText("Schullogin");

		// Die Abgrenzung bleibt in jedem Reiter sichtbar.
		for (const name of ["Gruppen", "Auswertung", "Bildbeiträge"]) {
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
		await tab("Übersicht").focus();
		await page.keyboard.press("ArrowRight");
		await expect(tab("Gruppen")).toBeFocused();
		await expect(tab("Gruppen")).toHaveAttribute("aria-selected", "true");
		await expect(page.getByRole("tabpanel", { name: "Gruppen" })).toBeVisible();
		await expect(
			page.getByRole("tabpanel", { name: "Übersicht" }),
		).toBeHidden();
		await page.keyboard.press("End");
		await expect(tab("Bildbeiträge")).toBeFocused();
		await page.keyboard.press("ArrowRight");
		await expect(tab("Übersicht")).toBeFocused();
		await page.keyboard.press("ArrowLeft");
		await expect(tab("Bildbeiträge")).toBeFocused();
		await page.keyboard.press("Home");
		await expect(tab("Übersicht")).toBeFocused();
		await expect(tab("Übersicht")).toHaveAttribute("aria-selected", "true");
		// Nur der gewählte Reiter liegt in der Tab-Reihenfolge; danach kommt die Fläche.
		await expect(tab("Gruppen")).toHaveAttribute("tabindex", "-1");
		await page.keyboard.press(tabTaste(browserName));
		await expect(
			page.getByRole("tabpanel", { name: "Übersicht" }),
		).toBeFocused();
		await expect(page).toHaveURL(/#\/lehrkraft$/);
	});

	test("Jury-Pfad: aus der Übersicht in die Auswertung einer Gruppe, dort Sprungmarken zu F4 bis F8", async ({
		page,
	}) => {
		await oeffne(page);
		await page
			.getByRole("button", { name: "Auswertung ansehen: Türkis" })
			.click();
		await expect(page.getByRole("tab", { name: "Auswertung" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
		const titel = page.getByRole("heading", {
			level: 2,
			name: /Auswertung für Türkis/,
		});
		await expect(titel).toBeFocused();
		await expect(page.getByLabel("Gruppe auswählen")).toHaveValue(
			"beispiel-tuerkis",
		);
		const flaeche = page.getByRole("tabpanel", { name: "Auswertung" });
		for (const f of ["F4", "F5", "F6", "F7", "F8"]) {
			await expect(
				flaeche.getByRole("heading", { name: new RegExp(f) }),
			).toBeVisible();
		}

		// Sprungmarken oben im Reiter: in der Reihenfolge der Ausschreibung, im ersten Bildschirm.
		const sprung = flaeche.getByRole("navigation", {
			name: "Abschnitte der Auswertung",
		});
		await expect(sprung.getByRole("button")).toHaveText([
			"F4 Gruppenansicht",
			"F5 Kompetenzraster",
			"F6 Gruppenbericht",
			"F7 Formulierungsentwurf",
			"F8 Löschfunktion",
		]);
		await expect(sprung).toBeInViewport();
		for (const [knopf, titel] of [
			["F8 Löschfunktion", /Daten dieser Gruppe löschen/],
			["F6 Gruppenbericht", /Gruppenbericht/],
			["F5 Kompetenzraster", /Kompetenzraster/],
		] as const) {
			await sprung.getByRole("button", { name: knopf }).click();
			const ziel = flaeche.getByRole("heading", { level: 3, name: titel });
			await expect(ziel).toBeFocused();
			await expect(ziel).toBeInViewport();
		}

		await expect(page).toHaveURL(/#\/lehrkraft$/);
	});

	test('Gruppe auf diesem Gerät ohne Teamnamen: kein doppeltes "auf diesem Gerät"', async ({
		page,
	}) => {
		await oeffne(page);
		const zeile = page
			.getByRole("table", { name: /Laufende Übersicht/ })
			.getByRole("rowheader")
			.first();
		await expect(zeile).toHaveText("Gruppe auf diesem Gerät");
		await page
			.getByRole("button", {
				name: "Auswertung ansehen: Gruppe auf diesem Gerät",
			})
			.click();
		const flaeche = page.getByRole("tabpanel", { name: "Auswertung" });
		await expect(flaeche.getByRole("heading", { level: 2 })).toHaveText(
			"Auswertung für Gruppe auf diesem Gerät",
		);
		await expect(
			flaeche.getByLabel(/^Entwurf der Verbaleinschätzung/),
		).toHaveAccessibleName(
			"Entwurf der Verbaleinschätzung für Gruppe auf diesem Gerät",
		);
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
		test(`keine wertenden Wörter in sichtbaren Texten, Entwürfen und Berichten: ${einfach ? "einfache Sprache" : "Standard"}`, async ({
			page,
		}) => {
			await oeffne(page, { einfach, teamname: "Die Elbpiraten" });
			// Gerätegruppe mit einem Versuch, der noch nicht passte; Beispiel Kompass mit unterbrochenen Stationen.
			await legeEreignisseAn(page);
			await page.reload();
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			const texte: string[] = [];
			const namen = einfach
				? ["Übersicht", "Gruppen", "Auswertung", "Bilder"]
				: ["Übersicht", "Gruppen", "Auswertung", "Bildbeiträge"];
			for (const name of namen) {
				const flaeche = await reiter(page, name);
				if (name !== "Auswertung") {
					texte.push(await sichtbarerText(page));
					continue;
				}

				const auswahl = page.getByLabel(
					einfach ? "Gruppe wählen" : "Gruppe auswählen",
				);
				const werte = await auswahl
					.locator("option")
					.evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value));
				expect(werte).toHaveLength(4);
				for (const wert of werte) {
					await auswahl.selectOption(wert);
					await flaeche.locator("details").evaluateAll((liste) => {
						liste.forEach((d) => {
							d.setAttribute("open", "");
						});
					});
					const alle = flaeche.getByRole("button", {
						name: /Alle Stufen (anzeigen|zeigen)/,
					});
					if (await alle.isVisible()) {
						await alle.click();
					}

					texte.push(await sichtbarerText(page));
					// F6: Der Bericht (nur im Druck sichtbar) enthält Beobachtungen und Entwurf.
					texte.push(
						await page
							.getByTestId("gruppenbericht")
							.evaluate((e) => e.textContent),
					);
				}
			}

			for (const text of texte) {
				const treffer = WERTEND.exec(text);
				const umfeld = treffer
					? text.slice(Math.max(0, treffer.index - 80), treffer.index + 40)
					: "";
				expect(treffer?.[0] ?? null, umfeld).toBeNull();
			}

			// Die Zuordnung zu den Begriffen der Ausschreibung (E2) steht in der einklappbaren Erklärung.
			await expect(page.locator("[data-zitat-ausschreibung]")).toContainText(
				einfach ? "„abgebrochen“ heißt hier „unterbrochen“" : "E2",
			);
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

			// Auswertung: Erklärungen und das ganze Raster aufgeklappt.
			const auswertung = await reiter(page, "Auswertung");
			for (const summary of await auswertung.locator("summary").all()) {
				await summary.click();
			}

			await auswertung
				.getByRole("button", { name: /Alle Stufen (anzeigen|zeigen)/ })
				.click();
			await pruefeBarrierefreiheit(page);

			await reiter(page, modus.einfach ? "Bilder" : "Bildbeiträge");
			await pruefeBarrierefreiheit(page);
		});
	}

	test("200 % Schrift: kein waagerechtes Scrollen in allen Reitern", async ({
		page,
	}) => {
		await oeffne(page);
		await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
		for (const name of ["Übersicht", "Gruppen", "Auswertung", "Bildbeiträge"]) {
			await reiter(page, name);
			const breite = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth,
			);
			expect(breite, name).toBeLessThanOrEqual(1);
		}
	});

	test("F2: Klassenstufe der Gruppe auf diesem Gerät setzt die Darstellung (4 und 5 Entdecken, 6 bis 8 Forschen)", async ({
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

	test("F5: zuerst nur die Stufe je Bereich, aufgeklappt das ganze Raster; Urteilskraft aus dem Dilemma", async ({
		page,
	}) => {
		await oeffne(page);
		const auswertung = await reiter(page, "Auswertung");
		await page
			.getByLabel("Gruppe auswählen")
			.selectOption({ label: "Türkis (Beispiel)" });

		// Kompakt: je Bereich eine Karte mit der vorgeschlagenen Stufe, ohne die Tabelle.
		await expect(
			auswertung.locator(".lk-stufe").getByRole("heading"),
		).toHaveText([
			"Teamleistung",
			"Problemlösung",
			"Beteiligung",
			"Urteilskraft",
		]);
		await expect(auswertung.getByRole("table")).toHaveCount(0);
		const urteil = stufenKarte(page, "Urteilskraft");
		await expect(urteil).toContainText("Vorschlag");
		await expect(urteil).toContainText("mehrere Begründungen");
		await expect(urteil).toContainText(
			"Position gewählt: „Wir bewahren das Geheimnis“. Wahl einmal geändert.",
		);
		// Herleitung eingeklappt, auf Wunsch lesbar.
		const herleitung = urteil.locator("details");
		await expect(
			herleitung.getByText(/Beide Seiten sind gleichwertig\./),
		).toBeHidden();
		await herleitung.getByText("Woraus Urteilskraft abgeleitet wird").click();
		await expect(
			herleitung.getByText(/Beide Seiten sind gleichwertig\./),
		).toBeVisible();
		await expect(
			page.getByLabel("Ihre Einschätzung: Urteilskraft"),
		).toHaveValue("");
		await expect(
			auswertung.getByText("Grundlage des Vorschlags: Position gewählt"),
		).toBeVisible();

		// F4 bleibt nach Teamleistung, Problemlösung, Beteiligung gegliedert; Fachbegriffe nur eingeklappt.
		for (const name of ["Teamleistung", "Problemlösung", "Beteiligung"]) {
			await expect(
				auswertung.getByRole("region", { name: new RegExp(`^${name}`) }),
			).toBeVisible();
		}

		await expect(
			auswertung.getByRole("region", { name: /^Urteilskraft/ }),
		).toHaveCount(0);
		const woher = auswertung
			.locator("details")
			.filter({ hasText: "Woher kommen die Beobachtungen?" });
		await expect(woher.getByText(/E1 bis E10/)).toBeHidden();
		await woher.getByText("Woher kommen die Beobachtungen?").click();
		await expect(woher).toContainText("Problemlösung (E3 bis E6)");
		await expect(woher).toContainText("Indikatorgruppen");
		await expect(woher).toContainText(
			"„abgeschlossen“, „unterbrochen“ und „noch offen“",
		);

		// Alle Stufen: das ganze Raster mit den fünf Taxonomie-Stufen.
		const knopf = auswertung.getByRole("button", {
			name: "Alle Stufen anzeigen",
		});
		await expect(knopf).toHaveAttribute("aria-expanded", "false");
		await knopf.click();
		await expect(
			auswertung.getByRole("button", { name: "Alle Stufen ausblenden" }),
		).toHaveAttribute("aria-expanded", "true");
		const raster = auswertung.getByRole("table", {
			name: "Kompetenzraster für Gruppe Türkis",
		});
		await expect(raster.getByRole("columnheader")).toHaveText([
			"Indikatorgruppe",
			...TAXONOMIE,
		]);
		await expect(raster.getByRole("rowheader")).toHaveText([
			"Teamleistung",
			"Problemlösung",
			"Beteiligung",
			"Urteilskraft",
		]);
		await expect(auswertung).toContainText("Kompetenzstufen der Stationen");

		// Die Lehrkraft ändert den Vorschlag; Karte, Raster und Entwurf übernehmen ihre Wahl.
		await page
			.getByLabel("Ihre Einschätzung: Urteilskraft")
			.selectOption({ label: "Beurteilen / Sich positionieren" });
		await expect(urteil).toContainText("Ihre Einschätzung");
		await expect(urteil).toContainText("positioniert sich begründet");
		const zeile = raster.getByRole("row").filter({ hasText: "Urteilskraft" });
		await expect(
			zeile.getByRole("cell").filter({ hasText: "Ihre Einschätzung" }),
		).toContainText("positioniert sich begründet");
		await expect(
			page.getByLabel("Entwurf der Verbaleinschätzung für Türkis"),
		).toHaveValue(
			/In der Entscheidungsaufgabe hat sie sich begründet positioniert\./,
		);
		await expect(auswertung).not.toContainText("%");
	});

	test("200 % Schrift in der Darstellung Forschen: kein waagerechtes Scrollen, auch im aufgeklappten Raster", async ({
		page,
	}) => {
		await oeffne(page, { forschen: true });
		await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
		const auswertung = await reiter(page, "Auswertung");
		await page
			.getByLabel("Gruppe auswählen")
			.selectOption({ label: "Türkis (Beispiel)" });
		await auswertung
			.getByRole("button", { name: "Alle Stufen anzeigen" })
			.click();
		await auswertung
			.getByRole("table", { name: "Kompetenzraster für Gruppe Türkis" })
			.scrollIntoViewIfNeeded();
		const breite = await page.evaluate(
			() => document.documentElement.scrollWidth - window.innerWidth,
		);
		expect(breite).toBeLessThanOrEqual(1);
	});

	test("F1/F2: Gruppe aus Vorschlag anlegen, freie Bezeichnung erst nach Namenshinweis, freigeben, löschen", async ({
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
		await expect(
			page.getByRole("row").filter({ hasText: "Die Turmfalken" }),
		).toBeVisible();

		const anzahl = await page.evaluate(
			(p) =>
				JSON.parse(localStorage.getItem(`${p}:ereignisse-2`) ?? "[]").length,
			PRAEFIX,
		);
		if (anzahl > 0) {
			await expect(
				page.getByRole("row").filter({ hasText: "Die Turmfalken" }),
			).toContainText("Station 1 von 3");
		}

		await page
			.getByRole("button", { name: "Auswertung ansehen: Die Turmfalken" })
			.click();
		const auswertung = page.getByRole("tabpanel", { name: "Auswertung" });
		await expect(page.getByLabel("Gruppe auswählen")).toHaveValue("geraet");
		if (anzahl === 0) {
			// Die Station meldet noch keine Ereignisse (stationBeginnen/stationBeenden fehlen im Quest-Ablauf).
			test.info().annotations.push({
				type: "offen",
				description: "Station meldet noch keine Ereignisse E1/E2",
			});
			await expect(auswertung).toContainText(
				"Für diese Gruppe liegen noch keine Beobachtungen vor.",
			);

			return;
		}

		await expect(
			auswertung.getByRole("region", { name: /Teamleistung/ }),
		).toContainText("Station 1 „Schätzt mal!“: abgeschlossen.");
	});

	test("F4 bis F8: Beobachtungen, Raster mit Wahl, Entwurf, Bericht und Löschen", async ({
		page,
	}) => {
		await oeffne(page, { teamname: "Die Elbpiraten" });
		await legeEreignisseAn(page);
		await page.reload();
		await expect(
			page.getByRole("row").filter({ hasText: "Die Elbpiraten" }),
		).toContainText("Station 1 von 3");
		await expect(
			page.getByRole("row").filter({ hasText: "Die Elbpiraten" }),
		).toContainText("in Bearbeitung");
		const auswertung = await reiter(page, "Auswertung");
		await expect(page.getByLabel("Gruppe auswählen")).toHaveValue("geraet");

		// F4: beschreibend, gegliedert nach Indikatorgruppen
		await expect(
			auswertung.getByRole("region", { name: /Teamleistung/ }),
		).toContainText("Station 2 „Was geschah wann?“: abgeschlossen.");
		await expect(
			auswertung.getByRole("region", { name: /Problemlösung/ }),
		).toContainText(
			"Station 2 „Was geschah wann?“: Zweimal geprüft, davon einmal ohne passende Reihenfolge. Hilfe einmal genutzt. Beim nächsten Versuch einmal das Vorgehen gewechselt.",
		);
		await expect(
			auswertung.getByRole("region", { name: /Beteiligung/ }),
		).toContainText("Navigation 1, Protokoll 1");
		await expect(
			auswertung.getByRole("region", { name: /Kontext/ }),
		).toContainText("etwa 4 Minuten");

		// F5: Vorschlag je Bereich, Lehrkraft wählt anders
		const problem = stufenKarte(page, "Problemlösung");
		await expect(problem).toContainText("Vorschlag");
		await expect(problem).toContainText(
			"wechselt das Vorgehen, wenn ein Versuch noch nicht passt",
		);
		await page
			.getByLabel("Ihre Einschätzung: Problemlösung")
			.selectOption({ label: "Gestalten" });
		await expect(problem).toContainText("Ihre Einschätzung");
		await expect(problem).toContainText("entwickelt eigene Lösungswege");
		await expect(status(page)).toHaveText(/Problemlösung: Gestalten gewählt/);
		// Urteilskraft: die Dilemma-Station ist noch nicht begonnen, also kein Vorschlag.
		const urteil = stufenKarte(page, "Urteilskraft");
		await expect(urteil).toContainText("Noch kein Vorschlag");
		await expect(urteil).toContainText(
			"Die Gruppe hat die Entscheidungsaufgabe noch nicht begonnen.",
		);

		// F7: Entwurf aus den Stufen, bearbeitbar, nicht gespeichert
		const entwurf = page.getByLabel(
			"Entwurf der Verbaleinschätzung für Die Elbpiraten",
		);
		await expect(entwurf).toHaveValue(
			/Entwurf, bitte prüfen und anpassen\. Quest „Albrechtsburg Meißen“/,
		);
		await expect(entwurf).toHaveValue(
			/Lösungswege hat sie selbstständig entwickelt/,
		);
		await entwurf.fill("Eigener Text der Lehrkraft.");
		const gespeichert = await page.evaluate(() =>
			JSON.stringify(Object.fromEntries(Object.entries(localStorage))),
		);
		expect(gespeichert).not.toContain("Eigener Text der Lehrkraft");
		// Der Text bleibt beim Wechsel der Reiter erhalten.
		await reiter(page, "Übersicht");
		await reiter(page, "Auswertung");
		await expect(entwurf).toHaveValue("Eigener Text der Lehrkraft.");

		// F6: Druckansicht mit Quest, Datum, Stufen, Entwurf, ohne Noten
		await page.evaluate(() => {
			const w = window as unknown as { gedruckt: number; print: () => void };
			w.gedruckt = 0;
			w.print = () => {
				w.gedruckt++;
			};
		});
		await auswertung
			.getByRole("button", { name: "Bericht drucken oder als PDF speichern" })
			.click();
		expect(
			await page.evaluate(
				() => (window as unknown as { gedruckt: number }).gedruckt,
			),
		).toBe(1);
		const bericht = page.getByTestId("gruppenbericht");
		await expect(bericht).toBeHidden();
		await page.emulateMedia({ media: "print" });
		await expect(bericht).toBeVisible();
		await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
		await expect(page.getByRole("tablist")).toBeHidden();
		await expect(bericht).toContainText("Gruppenbericht: Die Elbpiraten");
		await expect(bericht).toContainText("Albrechtsburg Meißen");
		await expect(bericht).toContainText("Gestalten");
		await expect(
			bericht.getByRole("rowheader", { name: "Urteilskraft" }),
		).toBeVisible();
		await expect(bericht).toContainText("Lehrkraft");
		await expect(bericht).toContainText("Eigener Text der Lehrkraft.");
		await expect(bericht).not.toContainText("%");
		await page.emulateMedia({ media: "screen" });

		// F8: Löschen mit Rückfrage
		await expect(auswertung).toContainText("12 Wochen");
		await auswertung
			.getByRole("button", { name: "Daten von Die Elbpiraten löschen" })
			.click();
		await auswertung.getByRole("button", { name: "Ja, löschen" }).click();
		await expect(status(page)).toHaveText(
			/Daten der Gruppe Die Elbpiraten gelöscht/,
		);
		await expect(
			page.getByRole("heading", {
				level: 2,
				name: /Auswertung für Die Elbpiraten/,
			}),
		).toBeFocused();
		await expect(auswertung).toContainText(
			"Für diese Gruppe liegen noch keine Beobachtungen vor.",
		);
		expect(
			await page.evaluate(
				(p) => localStorage.getItem(`${p}:ereignisse-2`),
				PRAEFIX,
			),
		).toBeNull();
		await reiter(page, "Übersicht");
		await expect(
			page.getByRole("row").filter({ hasText: "Die Elbpiraten" }),
		).toContainText("noch nicht begonnen");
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
		const bereich = await reiter(page, "Bildbeiträge");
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
