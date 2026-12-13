/*
 * Quest-Ablauf in der Darstellung "forschen" (Klasse 6 bis 8): Lagekarte, Forschungsauftrag, Station mit
 * "Fundstück gesichert" und Forschungsbericht. Durchlauf nur mit Tastatur, axe auf allen Quest-Seiten.
 * In "forschen" steht auf der Station keine Doro, nur der Anleitungssatz (docs/GESTALTUNG.md, Klarheit und Ruhe).
 */
import { expect, test } from "@playwright/test";

import { pruefeBarrierefreiheit, sammleFremdeAnfragen } from "./helfer";
import { perTastatur, stationLoesen } from "./quest.helfer";

import type { Page } from "@playwright/test";

const STATIONEN = [
	{
		nr: 1,
		titel: "Was geschah wann?",
		item: "Baustein",
		rolle: "Navigation",
		anleitung: "Bringt die vier",
	},
	{
		nr: 2,
		titel: "Schätzt mal!",
		item: "Sanduhr",
		rolle: "Protokoll",
		anleitung: "Stellt ein Jahr ein",
	},
	{
		nr: 3,
		titel: "Das Geheimnis des Porzellans",
		item: "Porzellantasse",
		rolle: "Recherche",
		anleitung: "Diese Szene ist ausgedacht",
	},
] as const;

interface Vorgaben {
	teamname?: string;
	erledigteStationen?: number[];
	items?: string[];
	sprache?: "standard" | "einfach";
	kontrast?: "normal" | "hoch";
}

/**
 * Startet die App in der Darstellung "forschen". Der Stand liegt vor dem ersten Laden in localStorage,
 * das beim Laden Vorrang vor IndexedDB hat (src/storage/index.ts); danach übernimmt die App selbst.
 * Die Vorgabe wird nur beim ersten Laden des Tabs gesetzt (Merker in sessionStorage).
 */
async function starteForschen(
	page: Page,
	hash: string,
	v: Vorgaben = {},
): Promise<void> {
	await page.addInitScript((v) => {
		if (sessionStorage.getItem("test:forschen-vorgabe")) {
			return;
		}

		sessionStorage.setItem("test:forschen-vorgabe", "1");
		localStorage.setItem(
			"klassesachsen-demonstrator:stand",
			JSON.stringify({
				version: 1,
				fortschritt: {
					teamname: v.teamname ?? "",
					erledigteStationen: v.erledigteStationen ?? [],
					items: v.items ?? [],
					collage: [],
				},
				einstellungen: {
					sprache: v.sprache ?? "standard",
					kontrast: v.kontrast ?? "normal",
					vorlesen: false,
					altersstufe: "forschen",
					vorleseTempo: 1,
				},
			}),
		);
	}, v);
	await page.goto(`./${hash}`);
	await expect(page.locator("html")).toHaveAttribute("data-alter", "forschen");
}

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

test.describe('Darstellung "forschen": Quest-Ablauf', () => {
	test("Durchlauf Karte, Auftrag, drei Stationen, Forschungsbericht nur mit Tastatur", async ({
		page,
		browserName,
		baseURL,
	}) => {
		const fremd = sammleFremdeAnfragen(page, baseURL ?? "");
		const h1 = page.getByRole("heading", { level: 1 });
		const main = page.getByRole("main");
		await starteForschen(page, "#/karte", { teamname: "Klasse 7b" });

		// Karte: Lagekarte ohne Schatzkisten, Doro als kurze Notiz
		await expect(h1).toHaveText("Karte von Sachsen");
		await expect(
			page.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toContainText("Euer Auftrag beginnt in Meißen.");
		await expect(page.locator(".schatzkiste")).toHaveCount(0);
		await expect(main).toContainText("Auf der Karte grau markiert.");
		await pruefeBarrierefreiheit(page);
		await perTastatur(
			page,
			browserName,
			page.locator("svg").getByRole("link", { name: "Albrechtsburg Meißen" }),
		);

		// Ort: ein Hauptknopf, Forschungsauftrag als Liste mit Fundstück und Status, Stand nur dort
		await expect(page).toHaveURL(/#\/ort\/albrechtsburg$/);
		await expect(main.locator(".knopf-akzent")).toHaveText("Station 1 starten");
		await expect(
			page.getByRole("heading", { level: 2, name: "Euer Forschungsauftrag" }),
		).toBeVisible();
		await expect(main).not.toContainText("0 von 3 Stationen");
		await expect(seitenDoro(page)).toHaveCount(0);
		const auftrag = page.locator("ol.questpfad > li");
		await expect(auftrag).toHaveCount(3);
		for (const [i, { nr, titel, item }] of STATIONEN.entries()) {
			await expect(auftrag.nth(i)).toContainText(`Station ${String(nr)}`);
			await expect(auftrag.nth(i)).toContainText(titel);
			await expect(auftrag.nth(i)).toContainText(`Fundstück: ${item}`);
			await expect(auftrag.nth(i)).toContainText("offen");
		}

		await expect(
			page.getByRole("heading", { level: 2, name: "Wo arbeitet ihr?" }),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Vor Ort" }),
		);
		await perTastatur(
			page,
			browserName,
			page.getByRole("link", { name: "Station bestätigen" }),
		);

		for (const { nr, titel, item, rolle, anleitung } of STATIONEN) {
			await expect(page).toHaveURL(
				new RegExp(`#/ort/albrechtsburg/station/${String(nr)}$`),
			);
			await expect(h1).toHaveText(titel);
			await expect(main.locator(".station-fund")).toHaveText(
				`Fundstück: ${item}`,
			);
			await expect(main).toContainText(`Am Gerät: ${rolle}`);
			await expect(seitenDoro(page)).toHaveCount(0);
			await expect(main.locator(".station-anleitung")).toContainText(anleitung);
			await page.getByRole("button", { name: "Rolle ändern" }).click();
			await expect(
				page.getByRole("group", { name: "Wer bedient gerade das Gerät?" }),
			).toBeVisible();
			await pruefeBarrierefreiheit(page);

			await stationLoesen(page, browserName, nr);

			// Belohnung kompakt: "Fundstück gesichert" mit dem Namen, ruhig, Fokus auf der Überschrift, ohne Knopf
			const belohnung = page.getByRole("heading", {
				level: 2,
				name: `Fundstück gesichert ${item}`,
			});
			await expect(belohnung).toBeFocused();
			await expect(
				page.getByRole("status").filter({ hasText: item }),
			).toContainText(`Fundstück gesichert: ${item}.`);
			expect(
				(await page.locator(".belohnung").innerText()).match(/gesichert/gi),
			).toHaveLength(1);
			await expect(page.locator(".belohnung .erzaehler")).toHaveCount(0);
			await expect(
				page.locator(".belohnung .strahlen, .belohnung a"),
			).toHaveCount(0);
			await pruefeBarrierefreiheit(page);
			// Der Hauptknopf steht erst nach dem Ergebnis mit dem Lerninhalt.
			const weiter = page.locator(".station-weiter a.knopf-akzent");
			expect(
				await weiter.evaluate((el) => {
					const loesung = document.querySelector(".minigame-ergebnis");

					return (
						!!loesung &&
						!!(
							loesung.compareDocumentPosition(el) &
							Node.DOCUMENT_POSITION_FOLLOWING
						)
					);
				}),
			).toBe(true);
			await perTastatur(page, browserName, weiter);
		}

		// Abschluss: Forschungsbericht statt Urkunde, keine zweite Liste darunter
		await expect(page).toHaveURL(/#\/fertig$/);
		await expect(h1).toBeFocused();
		await expect(h1).toHaveText("Auftrag erledigt");
		await expect(main).toContainText("Der Bericht steht, Klasse 7b.");
		await expect(page.locator(".urkunde, .siegel")).toHaveCount(0);
		const bericht = page.getByRole("region", { name: "Forschungsbericht" });
		await expect(bericht).toContainText(
			"3 Stationen an der Albrechtsburg Meißen",
		);
		await expect(bericht).toContainText(/\d{1,2}\. \p{L}+ \d{4}/u);
		await expect(bericht.locator("dd.bericht-team")).toHaveText("Klasse 7b");
		await expect(bericht).toContainText("Alle 3 Stationen erledigt");
		const stationen = bericht.locator(".bericht-stationen > li");
		await expect(stationen).toHaveCount(3);
		for (const [i, { nr, titel, item }] of STATIONEN.entries()) {
			await expect(stationen.nth(i)).toContainText(`Station ${String(nr)}`);
			await expect(stationen.nth(i)).toContainText(titel);
			await expect(stationen.nth(i)).toContainText("erledigt");
			await expect(bericht.locator(".bericht-funde")).toContainText(item);
		}

		await expect(bericht).toContainText("Quellen der Inhalte");
		await expect(bericht).toContainText("kein Produkt der Auftraggeberin");
		// Die Kennzeichnung steht auf dem Bildschirm nur in der Fußzeile (im Bericht nur für den Druck).
		await expect(
			main.locator(':text("kein Produkt der Auftraggeberin"):visible'),
		).toHaveCount(0);
		await expect(
			main.getByRole("link", { name: "Zu den Fundstücken" }),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);

		await page.evaluate(() => {
			const w = window as unknown as { __gedruckt: number };
			w.__gedruckt = 0;
			window.print = () => {
				w.__gedruckt++;
			};
		});
		await perTastatur(
			page,
			browserName,
			page.getByRole("button", { name: "Bericht drucken" }),
		);
		expect(
			await page.evaluate(
				() => (window as unknown as { __gedruckt: number }).__gedruckt,
			),
		).toBe(1);

		expect(fremd).toEqual([]);
	});

	test("Forschungsbericht ohne Teamnamen, mit offenen Stationen, in der Druckansicht", async ({
		page,
	}) => {
		await starteForschen(page, "#/fertig", {
			erledigteStationen: [3],
			items: ["porzellantasse"],
		});
		const bericht = page.getByRole("region", { name: "Forschungsbericht" });
		await expect(bericht).toBeVisible();
		// Team nur, wenn gesetzt
		await expect(bericht.locator("dt", { hasText: "Team" })).toHaveCount(0);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Zwischenstand",
		);
		await expect(bericht).toContainText("1 von 3 Stationen erledigt");
		await expect(
			bericht.locator(".bericht-stationen > li").nth(0),
		).toContainText("nicht bearbeitet");
		await expect(bericht.locator(".bericht-funde > li").nth(0)).toContainText(
			"Baustein",
		);
		await expect(bericht.locator(".bericht-funde > li").nth(0)).toContainText(
			"noch nicht gesichert",
		);
		await expect(bericht.locator(".bericht-funde > li").nth(2)).toContainText(
			"Porzellantasse",
		);
		await expect(page.getByRole("main")).toContainText("Der Bericht steht.");
		await pruefeBarrierefreiheit(page);

		// Druckansicht: nur der Bericht, ohne Kopf, Fuß, Doro und Knöpfe
		await page.emulateMedia({ media: "print" });
		await expect(page.getByRole("banner")).toBeHidden();
		await expect(page.getByRole("contentinfo")).toBeHidden();
		await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
		await expect(
			page.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toBeHidden();
		await expect(
			page.getByRole("button", { name: "Bericht drucken" }),
		).toBeHidden();
		await expect(
			page.getByRole("region", { name: "Daten löschen" }),
		).toBeHidden();
		await expect(bericht).toBeVisible();
		await expect(bericht.locator(".bericht-kopf")).toBeVisible();
		await expect(bericht.locator(".bericht-kennzeichnung")).toBeVisible();
		await expect(bericht).toContainText("kein Produkt der Auftraggeberin");
	});

	test("ohne Fortschritt: kein Bericht, ehrliche Überschrift, Link zur Karte", async ({
		page,
	}) => {
		await starteForschen(page, "#/fertig");
		const main = page.getByRole("main");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Auftrag noch offen",
		);
		await expect(
			page.getByRole("region", { name: "Forschungsbericht" }),
		).toHaveCount(0);
		await expect(main).toContainText("Noch nichts zu berichten.");
		await expect(main).not.toContainText("Station 2");
		await expect(main.getByRole("link", { name: "Zur Karte" })).toHaveAttribute(
			"href",
			"#/karte",
		);
		await pruefeBarrierefreiheit(page);
	});

	test("Karte: gesperrte Markierungen sind Dekoration, Marker sitzt an Meißen", async ({
		page,
	}) => {
		await starteForschen(page, "#/karte");
		await expect(page.locator(".karte-bald")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		await expect(page.locator(".karte-bald .gesperrt-marke")).toHaveCount(3);
		await expect(
			page.locator(".karte-bald a, .karte-bald [tabindex]"),
		).toHaveCount(0);
		await expect(page.locator(".karte-marker-ort")).toHaveAttribute(
			"cx",
			"202",
		);
		await expect(page.locator(".karte-marker")).toHaveAttribute(
			"href",
			"#/ort/albrechtsburg",
		);
		await expect(page.locator("ul.ortsliste")).toContainText(
			"3 Stationen, 0 von 3 erledigt",
		);
	});

	test("Station: Rollen bleiben, Aufgaben sachlicher, Belohnung ohne Bewegung bei reduced-motion", async ({
		page,
		browserName,
	}) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await starteForschen(page, "#/ort/albrechtsburg/station/3");
		await expect(seitenDoro(page)).toHaveCount(0);
		await page.getByRole("button", { name: "Rolle ändern" }).click();
		const gruppe = page.getByRole("group", {
			name: "Wer bedient gerade das Gerät?",
		});
		await expect(
			gruppe.getByRole("radio", { name: "Recherche" }),
		).toBeChecked();
		await expect(
			gruppe.getByRole("radio", { name: "Recherche" }),
		).toHaveAccessibleDescription(
			"Prüft die Angaben im Text: Welche Gründe sprechen für welche Seite?",
		);
		await expect(page.locator(".station-anleitung")).toContainText(
			"Diese Szene ist ausgedacht",
		);
		await stationLoesen(page, browserName, 3);
		await expect(
			page.getByRole("heading", { level: 2, name: "Fundstück gesichert" }),
		).toBeFocused();
		await expect(page.locator(".belohnung-item")).toHaveCSS(
			"animation-name",
			"none",
		);
		await geheZu(page, "#/karte");
		await geheZu(page, "#/ort/albrechtsburg/station/3");
		await expect(page.locator(".station-fund")).toHaveText(
			"Schon gesichert: Porzellantasse",
		);
	});

	test("einfache Sprache und hoher Kontrast ohne axe-Verstöße auf allen Quest-Seiten", async ({
		page,
		browserName,
	}) => {
		await starteForschen(page, "#/karte", {
			sprache: "einfach",
			kontrast: "hoch",
			teamname: "Team Elbe",
		});
		await expect(page.getByRole("main")).toContainText(
			"Ihr startet in Meißen.",
		);
		await pruefeBarrierefreiheit(page);
		await geheZu(page, "#/ort/albrechtsburg");
		await expect(
			page.getByRole("heading", { level: 2, name: "Euer Auftrag" }),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
		await geheZu(page, "#/ort/albrechtsburg/station/1");
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Was war zuerst?",
		);
		await pruefeBarrierefreiheit(page);
		await stationLoesen(page, browserName, 1);
		await expect(
			page.getByRole("heading", { level: 2, name: "Fundstück gesichert" }),
		).toBeFocused();
		await pruefeBarrierefreiheit(page);
		await geheZu(page, "#/fertig");
		await expect(
			page.getByRole("region", { name: "Forschungsbericht" }),
		).toContainText("1 von 3 Stationen erledigt");
		await pruefeBarrierefreiheit(page);
	});
});
