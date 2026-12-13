import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";

import type { Page } from "@playwright/test";

/** Prüft die aktuelle Seite mit axe auf WCAG 2.1 A und AA. */
export async function pruefeBarrierefreiheit(page: Page): Promise<void> {
	const ergebnis = await new AxeBuilder({ page })
		.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
		.analyze();
	const verstoesse = ergebnis.violations.map((v) => ({
		regel: v.id,
		beschreibung: v.help,
		stellen: v.nodes.map((n) => n.target.join(" ")),
	}));
	expect(verstoesse, "axe-Verstöße").toEqual([]);
}

/** Merkt sich jede Anfrage an einen fremden Host. */
export function sammleFremdeAnfragen(page: Page, baseURL: string): string[] {
	const eigen = new URL(baseURL).origin;
	const fremd: string[] = [];
	page.on("request", (req) => {
		const url = req.url();
		if (url.startsWith("data:") || url.startsWith("blob:")) {
			return;
		}

		if (new URL(url).origin !== eigen) {
			fremd.push(url);
		}
	});

	return fremd;
}

/**
 * Taste für "nächstes Element". WebKit auf macOS springt mit Tab nicht auf Links
 * (Safari-Standard), erst mit Alt+Tab. Für reine Tastaturtests überall diese Funktion nutzen.
 */
export function tabTaste(browserName: string): string {
	return browserName === "webkit" && process.platform === "darwin"
		? "Alt+Tab"
		: "Tab";
}

/** Schaltet den hohen Kontrast über das Einstellungsmenü der Kopfzeile ein und schließt das Menü wieder. */
export async function kontrastEinschalten(page: Page): Promise<void> {
	const kopf = page.getByRole("banner");
	await kopf.getByRole("button", { name: "Einstellungen" }).click();
	await kopf
		.getByRole("checkbox", { name: /^(Hoher Kontrast|Starke Farben)$/ })
		.check();
	await page.keyboard.press("Escape");
	await expect(page.locator("html")).toHaveAttribute("data-kontrast", "hoch");
}

/**
 * Prüft den Fortschritt in der Kopfzeile. Er steht nur auf Ort- und Station-Seiten,
 * deshalb wechselt die Funktion per Hash auf die Ort-Seite (ohne Neuladen) und wieder zurück.
 */
export async function fortschrittPruefen(
	page: Page,
	text: string,
): Promise<void> {
	const vorher = await page.evaluate(() => window.location.hash);
	await page.evaluate(() => {
		window.location.hash = "#/ort/albrechtsburg";
	});
	await expect(page.getByRole("banner")).toContainText(text);
	if (vorher && vorher !== "#/ort/albrechtsburg") {
		await page.evaluate((h) => {
			window.location.hash = h;
		}, vorher);
		await expect(page).toHaveURL(
			new RegExp(`${vorher.replace(/[/#]/g, "\\$&")}$`),
		);
	}
}
