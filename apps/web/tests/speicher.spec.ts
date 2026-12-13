import { expect, test } from "@playwright/test";

import {
	pruefeBarrierefreiheit,
	fortschrittPruefen,
	kontrastEinschalten,
} from "./helfer";

import type { Page } from "@playwright/test";

// Speicher auf dem Gerät (W6): IndexedDB, Fallback localStorage, "Daten löschen".

const DB = "klassesachsen-demonstrator";
const SCHLUESSEL = "klassesachsen-demonstrator:stand";

/** Liest den Stand direkt aus IndexedDB, ohne die Datenbank anzulegen, falls sie fehlt. */
function idbStand(page: Page): Promise<unknown> {
	return page.evaluate(
		({ db, schluessel }) =>
			new Promise<unknown>((resolve) => {
				const anfrage = indexedDB.open(db);
				anfrage.onupgradeneeded = () => anfrage.transaction?.abort();
				anfrage.onerror = () => {
					resolve(null);
				};

				anfrage.onsuccess = () => {
					const verbindung = anfrage.result;
					if (!verbindung.objectStoreNames.contains("stand")) {
						verbindung.close();
						resolve(null);

						return;
					}

					const lesen = verbindung
						.transaction("stand")
						.objectStore("stand")
						.get(schluessel);
					lesen.onsuccess = () => {
						verbindung.close();
						resolve(lesen.result ?? null);
					};

					lesen.onerror = () => {
						verbindung.close();
						resolve(null);
					};
				};
			}),
		{ db: DB, schluessel: SCHLUESSEL },
	);
}

function teamnameAusStand(stand: unknown): string | null {
	const s = stand as { fortschritt?: { teamname?: string } } | null;

	return s?.fortschritt?.teamname ?? null;
}

function lokaleSchluessel(page: Page): Promise<string[]> {
	return page.evaluate(() =>
		Object.keys(localStorage).filter((k) => k.startsWith("klassesachsen")),
	);
}

async function teamnameSetzen(page: Page, name: string): Promise<void> {
	await page.goto("./#/");
	await page.getByLabel("Teamname (freiwillig)").fill(name);
}

test.describe("Speicher", () => {
	test("Teamname und Einstellungen bleiben nach dem Neuladen erhalten (IndexedDB)", async ({
		page,
	}) => {
		await teamnameSetzen(page, "Klasse 6b");
		await kontrastEinschalten(page);
		await expect
			.poll(async () => teamnameAusStand(await idbStand(page)))
			.toBe("Klasse 6b");
		expect(await lokaleSchluessel(page)).toEqual([]);

		await page.reload();
		await expect(page.getByLabel("Teamname (freiwillig)")).toHaveValue(
			"Klasse 6b",
		);
		await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
	});

	test("Daten löschen leert IndexedDB, localStorage und den Collage-Entwurf", async ({
		page,
	}) => {
		await teamnameSetzen(page, "Die Elbpiraten");
		await expect
			.poll(async () => teamnameAusStand(await idbStand(page)))
			.toBe("Die Elbpiraten");
		// Ein Entwurf unter dem Präfix des Demonstrators (z. B. Collage) und ein fremder Schlüssel.
		await page.evaluate(() => {
			localStorage.setItem("klassesachsen-demonstrator:collage-entwurf", "[]");
			sessionStorage.setItem("klassesachsen-demonstrator:irgendwas", "1");
			localStorage.setItem("fremder-schluessel", "bleibt");
		});

		await page.goto("./#/fertig");
		await page
			.getByRole("button", { name: "Daten auf diesem Gerät löschen" })
			.click();
		await page.getByRole("button", { name: "Ja, löschen" }).click();
		await expect(
			page.getByText("Alle Daten auf diesem Gerät sind gelöscht."),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);

		expect(
			await page.evaluate(
				async (db) => (await indexedDB.databases()).some((d) => d.name === db),
				DB,
			),
		).toBe(false);
		expect(await lokaleSchluessel(page)).toEqual([]);
		expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
		expect(
			await page.evaluate(() => localStorage.getItem("fremder-schluessel")),
		).toBe("bleibt");

		await page.goto("./#/");
		await page.reload();
		await expect(page.getByLabel("Teamname (freiwillig)")).toHaveValue("");
		await fortschrittPruefen(page, "0 von 3 Stationen geschafft");
	});

	test("ohne IndexedDB speichert die App in localStorage", async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(window, "indexedDB", {
				configurable: true,
				get() {
					throw new Error("IndexedDB gesperrt");
				},
			});
		});
		await teamnameSetzen(page, "Die Turmfalken");
		await expect
			.poll(() => page.evaluate((s) => localStorage.getItem(s), SCHLUESSEL))
			.toContain('"teamname":"Die Turmfalken"');

		await page.reload();
		await expect(page.getByLabel("Teamname (freiwillig)")).toHaveValue(
			"Die Turmfalken",
		);

		await page.goto("./#/fertig");
		await page
			.getByRole("button", { name: "Daten auf diesem Gerät löschen" })
			.click();
		await page.getByRole("button", { name: "Ja, löschen" }).click();
		await expect(
			page.getByText("Alle Daten auf diesem Gerät sind gelöscht."),
		).toBeVisible();
		expect(await lokaleSchluessel(page)).toEqual([]);
	});

	test("ohne jeden Speicher läuft die App weiter", async ({ page }) => {
		const fehler: string[] = [];
		page.on("pageerror", (e) => fehler.push(e.message));
		await page.addInitScript(() => {
			for (const name of ["indexedDB", "localStorage", "sessionStorage"]) {
				Object.defineProperty(window, name, {
					configurable: true,
					get() {
						throw new DOMException("Speicher gesperrt", "SecurityError");
					},
				});
			}
		});
		await teamnameSetzen(page, "Die Schlossgeister");
		await page.getByRole("link", { name: "Los geht's" }).click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Karte von Sachsen",
		);
		await page.goto("./#/fertig");
		await page
			.getByRole("button", { name: "Daten auf diesem Gerät löschen" })
			.click();
		await page.getByRole("button", { name: "Ja, löschen" }).click();
		await expect(
			page.getByText("Alle Daten auf diesem Gerät sind gelöscht."),
		).toBeVisible();
		expect(fehler).toEqual([]);
	});

	test("kaputte gespeicherte Daten werden verworfen, gültige geladen", async ({
		page,
	}) => {
		await page.goto("./#/");
		await page.evaluate((s) => {
			localStorage.setItem(s, "{kein json");
		}, SCHLUESSEL);
		await page.reload();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Die Quest an der Albrechtsburg",
		);
		await expect(page.getByLabel("Teamname (freiwillig)")).toHaveValue("");
		await expect
			.poll(() => page.evaluate((s) => localStorage.getItem(s), SCHLUESSEL))
			.toBeNull();

		await page.evaluate((s) => {
			localStorage.setItem(
				s,
				JSON.stringify({
					version: 1,
					fortschritt: {
						teamname: "Gespeichert",
						erledigteStationen: [2, "x"],
						items: [],
						collage: "kaputt",
					},
					einstellungen: {
						sprache: "einfach",
						kontrast: "unbekannt",
						vorlesen: false,
					},
				}),
			);
		}, SCHLUESSEL);
		await page.reload();
		await expect(
			page.getByLabel("Name für euer Team (freiwillig)"),
		).toHaveValue("Gespeichert");
		await fortschrittPruefen(page, "Geschafft: 1 von 3 Stationen");
		await expect(page.locator("html")).not.toHaveAttribute(
			"data-kontrast",
			"hoch",
		);
	});
});
