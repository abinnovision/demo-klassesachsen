import { afterEach, describe, expect, it, vi } from "vitest";

import {
	erstelleSpeicher,
	lokalAblage,
	SCHLUESSEL_PRAEFIX,
	speicher,
} from "./index";

import type { Ablage } from "./index";
import type { GespeicherterStand } from "./types";

const stand: GespeicherterStand = {
	version: 2,
	fortschritt: {
		teamname: "Die Burgfüchse",
		erledigteStationen: [1],
		items: ["baustein"],
		collage: [],
		ergebnisse: {},
	},
	einstellungen: {
		sprache: "standard",
		kontrast: "normal",
		vorlesen: false,
		altersstufe: "entdecken",
		vorleseTempo: 1,
	},
};

/** Ablage im Arbeitsspeicher; `kaputt` lässt jede Methode scheitern. */
function testAblage(
	kaputt = false,
): Ablage & { inhalt: unknown; geloescht: number } {
	const fehler = () => Promise.reject(new Error("kein Speicher"));
	const ablage = {
		inhalt: null as unknown,
		geloescht: 0,
		lesen: () =>
			kaputt ? fehler() : Promise.resolve(structuredClone(ablage.inhalt)),
		schreiben: (s: GespeicherterStand) => {
			if (kaputt) {
				return fehler();
			}

			ablage.inhalt = structuredClone(s);

			return Promise.resolve();
		},
		entfernen: () => {
			if (kaputt) {
				return fehler();
			}

			ablage.inhalt = null;

			return Promise.resolve();
		},
		allesLoeschen: () => {
			if (kaputt) {
				return fehler();
			}

			ablage.inhalt = null;
			ablage.geloescht++;

			return Promise.resolve();
		},
	};

	return ablage;
}

/** Einfaches Storage-Objekt für node. */
class TestStorage implements Storage {
	private daten = new Map<string, string>();
	public get length() {
		return this.daten.size;
	}

	public clear() {
		this.daten.clear();
	}

	public getItem(k: string) {
		return this.daten.get(k) ?? null;
	}

	public key(i: number) {
		return [...this.daten.keys()][i] ?? null;
	}

	public removeItem(k: string) {
		this.daten.delete(k);
	}

	public setItem(k: string, v: string) {
		this.daten.set(k, v);
	}
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("erstelleSpeicher", () => {
	it("speichert in der Hauptablage und lädt von dort", async () => {
		const haupt = testAblage();
		const ersatz = testAblage();
		const s = erstelleSpeicher(haupt, ersatz);
		expect(await s.laden()).toBeNull();
		await s.speichern(stand);
		expect(haupt.inhalt).toEqual(stand);
		expect(ersatz.inhalt).toBeNull();
		expect(await s.laden()).toEqual(stand);
	});

	it("weicht auf die Ersatzablage aus, wenn die Hauptablage scheitert", async () => {
		const ersatz = testAblage();
		const s = erstelleSpeicher(testAblage(true), ersatz);
		await s.speichern(stand);
		expect(ersatz.inhalt).toEqual(stand);
		expect(await s.laden()).toEqual(stand);
	});

	it("bevorzugt die Ersatzkopie, weil sie nur nach einem Fehler der Hauptablage entsteht", async () => {
		const haupt = testAblage();
		const ersatz = testAblage();
		haupt.inhalt = {
			...stand,
			fortschritt: { ...stand.fortschritt, teamname: "alt" },
		};
		ersatz.inhalt = stand;
		const s = erstelleSpeicher(haupt, ersatz);
		expect((await s.laden())?.fortschritt.teamname).toBe("Die Burgfüchse");
		// Klappt die Hauptablage wieder, verschwindet die Ersatzkopie.
		await s.speichern(stand);
		expect(ersatz.inhalt).toBeNull();
		expect(haupt.inhalt).toEqual(stand);
	});

	it("verwirft kaputte Daten und entfernt sie", async () => {
		const haupt = testAblage();
		const ersatz = testAblage();
		ersatz.inhalt = { version: 99 };
		haupt.inhalt = stand;
		const s = erstelleSpeicher(haupt, ersatz);
		expect(await s.laden()).toEqual(stand);
		expect(ersatz.inhalt).toBeNull();

		haupt.inhalt = "Unsinn";
		expect(await s.laden()).toBeNull();
		expect(haupt.inhalt).toBeNull();
	});

	it("läuft ohne jeden Speicher weiter, ohne Fehler zu werfen", async () => {
		const s = erstelleSpeicher(testAblage(true), testAblage(true));
		await expect(s.speichern(stand)).resolves.toBeUndefined();
		await expect(s.laden()).resolves.toBeNull();
		await expect(s.datenLoeschen()).resolves.toBeUndefined();
	});

	it("löscht beide Ablagen, auch wenn eine scheitert", async () => {
		const ersatz = testAblage();
		ersatz.inhalt = stand;
		const s = erstelleSpeicher(testAblage(true), ersatz);
		await s.datenLoeschen();
		expect(ersatz.geloescht).toBe(1);
		expect(await s.laden()).toBeNull();
	});

	it("führt Vorgänge der Reihe nach aus: Löschen nach Speichern bleibt leer", async () => {
		const haupt = testAblage();
		const s = erstelleSpeicher(haupt, testAblage());
		const vorgaenge = [s.speichern(stand), s.datenLoeschen(), s.laden()];
		const [, , geladen] = await Promise.all(vorgaenge);
		expect(geladen).toBeNull();
		expect(haupt.inhalt).toBeNull();
	});
});

describe("lokalAblage", () => {
	it("schreibt JSON unter dem eigenen Präfix und löscht nur eigene Schlüssel", async () => {
		const lokal = new TestStorage();
		const sitzung = new TestStorage();
		vi.stubGlobal("localStorage", lokal);
		vi.stubGlobal("sessionStorage", sitzung);
		lokal.setItem("fremd", "bleibt");
		lokal.setItem(`${SCHLUESSEL_PRAEFIX}:collage-entwurf`, "[]");
		sitzung.setItem(`${SCHLUESSEL_PRAEFIX}:irgendwas`, "1");

		await lokalAblage.schreiben(stand);
		expect(
			JSON.parse(lokal.getItem(`${SCHLUESSEL_PRAEFIX}:stand`) ?? "null"),
		).toEqual(stand);
		expect(await lokalAblage.lesen()).toEqual(stand);

		await lokalAblage.allesLoeschen();
		expect(lokal.length).toBe(1);
		expect(lokal.getItem("fremd")).toBe("bleibt");
		expect(sitzung.length).toBe(0);
	});

	it("lehnt ab, wenn localStorage fehlt, und verwirft kaputtes JSON", async () => {
		vi.stubGlobal("localStorage", undefined);
		await expect(lokalAblage.lesen()).rejects.toThrow();
		const lokal = new TestStorage();
		lokal.setItem(`${SCHLUESSEL_PRAEFIX}:stand`, "{kaputt");
		vi.stubGlobal("localStorage", lokal);
		await expect(lokalAblage.lesen()).resolves.toBeNull();
		expect(lokal.length).toBe(0);
	});
});

describe("speicher (App)", () => {
	it("läuft in einer Umgebung ohne IndexedDB und localStorage", async () => {
		vi.stubGlobal("indexedDB", undefined);
		vi.stubGlobal("localStorage", undefined);
		vi.stubGlobal("sessionStorage", undefined);
		await expect(speicher.speichern(stand)).resolves.toBeUndefined();
		await expect(speicher.laden()).resolves.toBeNull();
		await expect(speicher.datenLoeschen()).resolves.toBeUndefined();
	});

	it("nutzt localStorage, wenn IndexedDB fehlt", async () => {
		vi.stubGlobal("indexedDB", undefined);
		vi.stubGlobal("localStorage", new TestStorage());
		vi.stubGlobal("sessionStorage", new TestStorage());
		await speicher.speichern(stand);
		expect(await speicher.laden()).toEqual(stand);
		await speicher.datenLoeschen();
		expect(await speicher.laden()).toBeNull();
	});
});
