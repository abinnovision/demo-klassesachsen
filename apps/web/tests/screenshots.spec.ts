/*
 * Bildschirmfotos für das Angebot (yarn shots): 390 x 844, deviceScaleFactor 2, nach screenshots/.
 * Jeweils der erste Bildschirm, keine privaten Daten (kein Teamname).
 * 01 bis 03 sind die drei Fotos aus dem Entwicklungsplan (Karte, Minigame, Collage),
 * 04 und 05 zeigen die Darstellung für Klasse 6 bis 8 und die Lehrkräfte-Ansicht,
 * 06 den Forschungsbericht mit den Ergebnissen der Gruppe, 07 die Freigabe der Bildbeiträge durch die Lehrkraft.
 */
import { expect, test } from "@playwright/test";

import type { Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

type Altersstufe = "entdecken" | "forschen";

const ALLE_FUNDSTUECKE = ["baustein", "sanduhr", "porzellantasse"];

const COLLAGE = [
	{
		id: "baustein-1",
		itemId: "baustein",
		x: 26,
		y: 70,
		drehung: 0,
		groesse: 1.25,
	},
	{
		id: "sanduhr-1",
		itemId: "sanduhr",
		x: 52,
		y: 34,
		drehung: 15,
		groesse: 1,
	},
	{
		id: "porzellantasse-1",
		itemId: "porzellantasse",
		x: 74,
		y: 66,
		drehung: -15,
		groesse: 1.25,
	},
];

async function standSetzen(
	page: Page,
	altersstufe: Altersstufe,
	fortschritt: {
		erledigteStationen?: number[];
		items?: string[];
		collage?: unknown[];
		ergebnisse?: Record<string, unknown>;
	} = {},
): Promise<void> {
	await page.addInitScript(
		({ altersstufe, fortschritt }) => {
			localStorage.setItem(
				"klassesachsen-demonstrator:stand",
				JSON.stringify({
					version: 2,
					fortschritt: {
						teamname: "",
						erledigteStationen: [],
						items: [],
						ergebnisse: {},
						collage: [],
						...fortschritt,
					},
					einstellungen: {
						sprache: "standard",
						kontrast: "normal",
						vorlesen: false,
						altersstufe,
						vorleseTempo: 1,
					},
				}),
			);
			localStorage.setItem("klassesachsen-demonstrator:klasse-gewaehlt", "1");
		},
		{ altersstufe, fortschritt },
	);
}

async function foto(page: Page, datei: string, obenAn?: string): Promise<void> {
	await page.evaluate((selektor) => {
		(document.activeElement as HTMLElement | null)?.blur();
		window.scrollTo(0, 0);
		if (selektor) {
			document.querySelector(selektor)?.scrollIntoView({ block: "start" });
		}
	}, obenAn);
	await page.mouse.move(0, 0);
	// Animationen (Doro, Fund) ausklingen lassen
	await page.waitForTimeout(700);
	await page.screenshot({ path: `../../screenshots/${datei}` });
}

test("01-karte.png", async ({ page }) => {
	await standSetzen(page, "entdecken");
	await page.goto("./#/karte");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Karte von Sachsen",
	);
	await foto(page, "01-karte.png");
});

test("02-minigame-puzzle.png", async ({ page }) => {
	await standSetzen(page, "entdecken", {
		erledigteStationen: [1],
		items: ["sanduhr"],
	});
	await page.goto("./#/ort/albrechtsburg/station/2");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Was geschah wann?",
	);
	// Zwischenstand: einmal geprüft, richtige Karte mit "passt" markiert, eine Satzrückmeldung
	await page.getByRole("button", { name: "Prüfen", exact: true }).click();
	await foto(page, "02-minigame-puzzle.png");
});

test("03-collage.png", async ({ page }) => {
	await standSetzen(page, "entdecken", {
		erledigteStationen: [1, 2, 3],
		items: ALLE_FUNDSTUECKE,
		collage: COLLAGE,
	});
	await page.goto("./#/collage");
	await expect(page.locator(".collage-flaeche")).toBeVisible();
	await foto(page, "03-collage.png");
});

test("04-forschen-dilemma.png", async ({ page }) => {
	await standSetzen(page, "forschen", {
		erledigteStationen: [1, 2],
		items: ["baustein", "sanduhr"],
	});
	await page.goto("./#/ort/albrechtsburg/station/3");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(
		"Das Geheimnis des Porzellans",
	);
	await foto(page, "04-forschen-dilemma.png");
});

test("05-lehrkraefte.png", async ({ page }) => {
	await standSetzen(page, "entdecken");
	await page.goto("./#/lehrkraft");
	await expect(page.getByRole("tablist")).toBeVisible();
	await page.getByRole("tab", { name: "Übersicht" }).click();
	await foto(page, "05-lehrkraefte.png");
});

test("06-forschungsbericht.png", async ({ page }) => {
	await standSetzen(page, "forschen", {
		erledigteStationen: [1, 2, 3],
		items: ALLE_FUNDSTUECKE,
		ergebnisse: {
			"1": { typ: "schaetzfrage", schaetzung: 1480 },
			"2": { typ: "puzzle", pruefungen: 2 },
			"3": { typ: "dilemma", option: "bewahren", begruendung: "versprechen" },
		},
	});
	await page.goto("./#/fertig");
	await expect(page.locator("section.bericht")).toBeVisible();
	await foto(
		page,
		"06-forschungsbericht.png",
		"section.bericht [data-testid=ergebnisse]",
	);
});

/** Speichert eine Collage als Bildbeitrag (wie das Team am Ende der Quest). */
async function bildbeitragSpeichern(
	page: Page,
	collage: typeof COLLAGE,
): Promise<void> {
	await standSetzen(page, "entdecken", {
		erledigteStationen: [1, 2, 3],
		items: ALLE_FUNDSTUECKE,
		collage,
	});
	await page.goto("./#/collage");
	await page.getByRole("button", { name: "Bild speichern" }).click();
	await expect(
		page.getByRole("link", { name: "Bild", exact: true }),
	).toBeVisible();
}

test("07-lehrkraefte-freigabe.png", async ({ page, context }) => {
	// Zwei Bildbeiträge: der ältere schon freigegeben, der neuere noch offen.
	const erste = await context.newPage();
	await bildbeitragSpeichern(
		erste,
		COLLAGE.map((t, i) => ({ ...t, x: 100 - t.x, drehung: i * 10 - 10 })),
	);
	await erste.close();
	await bildbeitragSpeichern(page, COLLAGE);
	await page.goto("./#/lehrkraft");
	const flaeche = page.getByRole("tabpanel", {
		name: "Bildbeiträge freigeben",
	});
	const beitraege = flaeche.getByRole("listitem");
	await expect(beitraege).toHaveCount(2);
	await beitraege
		.nth(1)
		.getByRole("button", { name: /^Freigeben:/ })
		.click();
	await expect(beitraege.nth(1)).toContainText("freigegeben");
	await foto(page, "07-lehrkraefte-freigabe.png", ".lk-reiter");
});
