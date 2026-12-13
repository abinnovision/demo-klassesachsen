import { expect, test } from "@playwright/test";

import { pruefeBarrierefreiheit, kontrastEinschalten } from "./helfer";

import type { Page } from "@playwright/test";

// Vorlesen (W6) mit nachgebautem speechSynthesis: Die Tests hängen nicht von den Stimmen des Rechners ab.

interface TestStimme {
	name: string;
	lang: string;
	localService: boolean;
	default?: boolean;
}

interface Optionen {
	stimmen: TestStimme[];
	/** Stimmen kommen erst später mit voiceschanged (wie in Chrome). */
	verzoegert?: boolean;
	/** Browser ohne speechSynthesis. */
	ohne?: boolean;
}

const LOKAL_DE: TestStimme = {
	name: "Lokale Stimme",
	lang: "de-DE",
	localService: true,
	default: true,
};

async function sprachausgabeNachbauen(
	page: Page,
	optionen: Optionen,
): Promise<void> {
	await page.addInitScript((o: Optionen) => {
		const w = window as unknown as Record<string, unknown>;
		if (o.ohne) {
			Object.defineProperty(window, "speechSynthesis", {
				configurable: true,
				value: undefined,
			});

			return;
		}

		interface Aeusserung {
			text: string;
			voice: TestStimme | null;
			onend: ((e: unknown) => void) | null;
			onerror: ((e: unknown) => void) | null;
		}
		const protokoll = {
			gesprochen: [] as string[],
			stimmen: [] as string[],
			aufrufe: [] as string[],
		};
		w["__vorlesen"] = protokoll;
		let aktuell: Aeusserung | null = null;
		let stimmen = o.verzoegert ? [] : o.stimmen;
		const ereignisse = new EventTarget();
		const synth = {
			speaking: false,
			paused: false,
			pending: false,
			onvoiceschanged: null,
			getVoices: () => stimmen,
			speak(u: Aeusserung) {
				protokoll.aufrufe.push("speak");
				protokoll.gesprochen.push(u.text);
				protokoll.stimmen.push(u.voice?.name ?? "");
				aktuell = u;
				synth.speaking = true;
			},
			cancel() {
				protokoll.aufrufe.push("cancel");
				const u = aktuell;
				aktuell = null;
				synth.speaking = false;
				if (u) {
					setTimeout(() => u.onerror?.({ error: "interrupted" }), 0);
				}
			},
			pause() {
				protokoll.aufrufe.push("pause");
				synth.paused = true;
			},
			resume() {
				protokoll.aufrufe.push("resume");
				synth.paused = false;
			},
			addEventListener: ereignisse.addEventListener.bind(ereignisse),
			removeEventListener: ereignisse.removeEventListener.bind(ereignisse),
		};
		/** Der Text ist zu Ende gesprochen. */
		w["__vorlesenEnde"] = () => {
			const u = aktuell;
			aktuell = null;
			synth.speaking = false;
			u?.onend?.({});
		};

		class TestAeusserung {
			public voice = null;
			public lang = "";
			public rate = 1;
			public onend = null;
			public onerror = null;
			public constructor(public text: string) {}
		}
		Object.defineProperty(window, "speechSynthesis", {
			configurable: true,
			value: synth,
		});
		Object.defineProperty(window, "SpeechSynthesisUtterance", {
			configurable: true,
			writable: true,
			value: TestAeusserung,
		});
		if (o.verzoegert) {
			setTimeout(() => {
				stimmen = o.stimmen;
				ereignisse.dispatchEvent(new Event("voiceschanged"));
			}, 300);
		}
	}, optionen);
}

function protokoll(
	page: Page,
): Promise<{ gesprochen: string[]; stimmen: string[]; aufrufe: string[] }> {
	return page.evaluate(
		() => (window as unknown as { __vorlesen: never }).__vorlesen,
	);
}

/**
 * Schaltet Vorlesen auf der Startseite ein und wählt "Klasse 4 und 5": Erst nach der Klassenwahl
 * begrüßt Doro dort mit einem Textblock, der vorgelesen werden kann (vorher ist die Seite neutral).
 */
async function vorlesenEinschalten(page: Page): Promise<void> {
	const main = page.getByRole("main");
	await main.getByRole("checkbox", { name: "Vorlesen" }).check();
	if (await main.locator(".klassenwahl").count()) {
		await main
			.locator(".klassenwahl-karte")
			.filter({ hasText: "Klasse 4 und 5" })
			.click();
		await expect(
			page.getByRole("complementary", { name: "Doro, die Dohle" }),
		).toBeVisible();
	}
}

const START_TEXT = "Spielt im Team eine Quest an der Albrechtsburg Meißen.";

test.describe("Vorlesen", () => {
	test("ist aus, bis es in den Einstellungen eingeschaltet wird", async ({
		page,
	}) => {
		await sprachausgabeNachbauen(page, { stimmen: [LOKAL_DE] });
		await page.goto("./#/");
		await expect(page.getByRole("button", { name: "Vorlesen" })).toHaveCount(0);
		await vorlesenEinschalten(page);
		await expect(
			page.getByRole("button", { name: "Vorlesen", exact: true }),
		).toHaveCount(1);
	});

	test("mit lokaler deutscher Stimme: Start, Pause, Weiterlesen, Stopp", async ({
		page,
	}) => {
		await sprachausgabeNachbauen(page, {
			stimmen: [
				{ name: "Online", lang: "de-DE", localService: false, default: true },
				LOKAL_DE,
			],
		});
		await page.goto("./#/");
		await vorlesenEinschalten(page);
		const block = page.locator(".textblock").first();
		const haupt = block.getByRole("button").first();

		await expect(haupt).toHaveText("Vorlesen");
		await haupt.click();
		await expect(haupt).toHaveText("Pause");
		await expect(block.getByRole("button", { name: "Stopp" })).toBeVisible();
		let p = await protokoll(page);
		expect(p.gesprochen).toHaveLength(1);
		expect(p.gesprochen[0]).toContain(START_TEXT);
		expect(p.stimmen).toEqual(["Lokale Stimme"]);
		await pruefeBarrierefreiheit(page);

		await haupt.click();
		await expect(haupt).toHaveText("Weiterlesen");
		await haupt.click();
		await expect(haupt).toHaveText("Pause");
		p = await protokoll(page);
		expect(p.aufrufe).toEqual(expect.arrayContaining(["pause", "resume"]));

		await block.getByRole("button", { name: "Stopp" }).click();
		await expect(haupt).toHaveText("Vorlesen");
		await expect(haupt).toBeFocused();
		await expect(block.getByRole("button", { name: "Stopp" })).toHaveCount(0);
		expect((await protokoll(page)).aufrufe.at(-1)).toMatch(/cancel|resume/);

		// Ende des Textes: zurück auf "Vorlesen".
		await haupt.click();
		await expect(haupt).toHaveText("Pause");
		await page.evaluate(() => {
			(window as unknown as { __vorlesenEnde: () => void }).__vorlesenEnde();
		});
		await expect(haupt).toHaveText("Vorlesen");
	});

	test("per Tastatur bedienbar, Fokus bleibt nach Stopp im Textblock", async ({
		page,
	}) => {
		await sprachausgabeNachbauen(page, { stimmen: [LOKAL_DE] });
		await page.goto("./#/");
		await vorlesenEinschalten(page);
		const block = page.locator(".textblock").first();
		const haupt = block.getByRole("button").first();
		await haupt.focus();
		await page.keyboard.press("Enter");
		await expect(haupt).toHaveText("Pause");
		await block.getByRole("button", { name: "Stopp" }).focus();
		// Text endet, während "Stopp" den Fokus hat: Fokus springt auf "Vorlesen".
		await page.evaluate(() => {
			(window as unknown as { __vorlesenEnde: () => void }).__vorlesenEnde();
		});
		await expect(haupt).toHaveText("Vorlesen");
		await expect(haupt).toBeFocused();
		await page.keyboard.press("Space");
		await expect(haupt).toHaveText("Pause");
	});

	test("liest die aktuelle Sprachfassung", async ({ page }) => {
		await sprachausgabeNachbauen(page, { stimmen: [LOKAL_DE] });
		await page.goto("./#/");
		await page.getByRole("main").getByLabel("Einfache Sprache").check();
		await vorlesenEinschalten(page);
		await page
			.locator(".textblock")
			.first()
			.getByRole("button", { name: "Vorlesen" })
			.click();
		expect((await protokoll(page)).gesprochen[0]).toContain(
			"Spielt im Team. Es geht um die Albrechtsburg in Meißen.",
		);
	});

	test("nur ein Text gleichzeitig, Seitenwechsel beendet das Vorlesen", async ({
		page,
	}) => {
		await sprachausgabeNachbauen(page, { stimmen: [LOKAL_DE] });
		await page.goto("./#/");
		await vorlesenEinschalten(page);
		await page
			.getByRole("navigation", { name: "Hauptnavigation" })
			.getByRole("link", { name: "Info" })
			.click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Über den Demonstrator",
		);

		const erster = page
			.locator(".textblock")
			.nth(0)
			.getByRole("button")
			.first();
		const zweiter = page
			.locator(".textblock")
			.nth(1)
			.getByRole("button")
			.first();
		await erster.click();
		await expect(erster).toHaveText("Pause");
		await zweiter.click();
		await expect(zweiter).toHaveText("Pause");
		await expect(erster).toHaveText("Vorlesen");
		await expect(page.getByRole("button", { name: "Stopp" })).toHaveCount(1);
		let p = await protokoll(page);
		expect(p.gesprochen).toHaveLength(2);
		expect(
			p.aufrufe.filter((a) => a === "cancel").length,
		).toBeGreaterThanOrEqual(2);

		const cancelVorher = p.aufrufe.filter((a) => a === "cancel").length;
		await page
			.getByRole("navigation", { name: "Hauptnavigation" })
			.getByRole("link", { name: "Karte" })
			.click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(
			"Karte von Sachsen",
		);
		p = await protokoll(page);
		expect(p.aufrufe.filter((a) => a === "cancel").length).toBeGreaterThan(
			cancelVorher,
		);
		expect(await page.evaluate(() => window.speechSynthesis.speaking)).toBe(
			false,
		);
	});

	test("Stimmen, die erst später geladen werden, zählen", async ({ page }) => {
		await sprachausgabeNachbauen(page, {
			stimmen: [LOKAL_DE],
			verzoegert: true,
		});
		await page.goto("./#/");
		await vorlesenEinschalten(page);
		await expect(
			page.getByRole("button", { name: "Vorlesen", exact: true }),
		).toBeVisible();
		await expect(page.getByText("keine deutsche Offline-Stimme")).toHaveCount(
			0,
		);
	});

	test("ohne lokale deutsche Stimme erscheint ein Hinweis statt einer Online-Stimme", async ({
		page,
	}) => {
		await sprachausgabeNachbauen(page, {
			stimmen: [
				{
					name: "Online Deutsch",
					lang: "de-DE",
					localService: false,
					default: true,
				},
				{ name: "Local English", lang: "en-US", localService: true },
			],
		});
		await page.goto("./#/info");
		await page
			.getByRole("banner")
			.getByRole("button", { name: "Einstellungen" })
			.click();
		await page
			.getByRole("banner")
			.getByRole("checkbox", { name: "Vorlesen" })
			.check();
		const hinweis = page.getByText(
			"Auf diesem Gerät ist keine deutsche Offline-Stimme installiert.",
		);
		await expect(hinweis).toHaveCount(1);
		await expect(hinweis).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Vorlesen", exact: true }),
		).toHaveCount(0);
		expect((await protokoll(page)).gesprochen).toEqual([]);
		await pruefeBarrierefreiheit(page);
	});

	test("ohne Sprachausgabe im Browser erscheint der Hinweis", async ({
		page,
	}) => {
		await sprachausgabeNachbauen(page, { stimmen: [], ohne: true });
		await page.goto("./#/");
		await vorlesenEinschalten(page);
		await expect(
			page.getByText(
				"Auf diesem Gerät ist keine deutsche Offline-Stimme installiert.",
			),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Vorlesen", exact: true }),
		).toHaveCount(0);
		await pruefeBarrierefreiheit(page);
	});

	test("axe ohne Verstöße mit eingeschaltetem Vorlesen und hohem Kontrast", async ({
		page,
	}) => {
		// zwei vollständige axe-Prüfungen langer Seiten
		test.setTimeout(90_000);
		await sprachausgabeNachbauen(page, { stimmen: [LOKAL_DE] });
		await page.goto("./#/");
		await vorlesenEinschalten(page);
		await kontrastEinschalten(page);
		await page
			.locator(".textblock")
			.first()
			.getByRole("button", { name: "Vorlesen" })
			.click();
		await pruefeBarrierefreiheit(page);
		await page
			.getByRole("navigation", { name: "Hauptnavigation" })
			.getByRole("link", { name: "Info" })
			.click();
		await expect(
			page.getByRole("button", { name: "Vorlesen", exact: true }).first(),
		).toBeVisible();
		await pruefeBarrierefreiheit(page);
	});
});
