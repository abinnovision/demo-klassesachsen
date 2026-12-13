import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { istDeutsch, waehleStimme } from "./sprachausgabe";

describe("waehleStimme", () => {
	it("erkennt deutsche Sprachcodes", () => {
		for (const lang of ["de", "de-DE", "de_AT", "DE-ch"]) {
			expect(istDeutsch(lang)).toBe(true);
		}

		for (const lang of ["", "en-US", "dek", "nl-DE"]) {
			expect(istDeutsch(lang)).toBe(false);
		}
	});

	it("nimmt nur lokale deutsche Stimmen", () => {
		expect(waehleStimme([])).toBeNull();
		expect(
			waehleStimme([
				{ lang: "de-DE", localService: false },
				{ lang: "en-US", localService: true },
			]),
		).toBeNull();
		const lokal = { lang: "de-AT", localService: true };
		expect(
			waehleStimme([
				{ lang: "de-DE", localService: false, default: true },
				lokal,
			]),
		).toBe(lokal);
	});

	it("bevorzugt de-DE und die Standardstimme", () => {
		const at = { lang: "de-AT", localService: true, default: true };
		const de = { lang: "de-DE", localService: true };
		const deStandard = { lang: "de-DE", localService: true, default: true };
		expect(waehleStimme([at, de])).toBe(de);
		expect(waehleStimme([at, de, deStandard])).toBe(deStandard);
	});
});

describe("vorlesen", () => {
	class TestAeusserung {
		public voice: unknown = null;
		public lang = "";
		public rate = 1;
		public onend: (() => void) | null = null;
		public onerror: (() => void) | null = null;
		public constructor(public text: string) {}
	}

	let synth: {
		gesprochen: TestAeusserung[];
		paused: boolean;
		speak: (u: TestAeusserung) => void;
		cancel: () => void;
		pause: () => void;
		resume: () => void;
		getVoices: () => unknown[];
		addEventListener: () => void;
	};
	const stimmeDaten: Partial<SpeechSynthesisVoice> = {
		lang: "de-DE",
		localService: true,
		name: "Lokal",
	};
	const stimme = stimmeDaten as SpeechSynthesisVoice;

	beforeEach(() => {
		vi.resetModules();
		synth = {
			gesprochen: [],
			paused: false,
			speak(u) {
				this.gesprochen.push(u);
			},
			cancel: vi.fn(),
			pause() {
				this.paused = true;
			},
			resume() {
				this.paused = false;
			},
			getVoices: () => [stimme],
			addEventListener: () => undefined,
		};
		vi.stubGlobal("window", {
			speechSynthesis: synth,
			addEventListener: () => undefined,
		});
		vi.stubGlobal("SpeechSynthesisUtterance", TestAeusserung);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("liest vor, pausiert, liest weiter und stoppt", async () => {
		const v = await import("./sprachausgabe");
		v.vorlesen({ id: "a", text: "Hallo", stimme });
		expect(synth.gesprochen.map((u) => u.text)).toEqual(["Hallo"]);
		expect(synth.gesprochen[0]?.voice).toBe(stimme);
		expect(v.vorleseSchnappschuss()).toEqual({ id: "a", zustand: "spricht" });
		v.pausieren("a");
		expect(synth.paused).toBe(true);
		expect(v.vorleseSchnappschuss().zustand).toBe("pausiert");
		v.weiterlesen("a");
		expect(synth.paused).toBe(false);
		v.stoppen("a");
		expect(synth.cancel).toHaveBeenCalled();
		expect(v.vorleseSchnappschuss()).toEqual({ id: null, zustand: "aus" });
	});

	it("liest nur einen Text gleichzeitig; das Ende des alten ändert den neuen Stand nicht", async () => {
		const v = await import("./sprachausgabe");
		v.vorlesen({ id: "a", text: "Erster", stimme });
		v.vorlesen({ id: "b", text: "Zweiter", stimme });
		expect(v.vorleseSchnappschuss()).toEqual({ id: "b", zustand: "spricht" });
		synth.gesprochen[0]?.onend?.();
		expect(v.vorleseSchnappschuss().id).toBe("b");
		// Stoppen mit fremder id lässt den laufenden Text in Ruhe.
		v.stoppen("a");
		expect(v.vorleseSchnappschuss().id).toBe("b");
		synth.gesprochen[1]?.onend?.();
		expect(v.vorleseSchnappschuss()).toEqual({ id: null, zustand: "aus" });
	});

	it("nutzt nie eine Online-Stimme", async () => {
		const v = await import("./sprachausgabe");
		const online: Partial<SpeechSynthesisVoice> = {
			...stimmeDaten,
			localService: false,
		};
		v.vorlesen({
			id: "a",
			text: "Hallo",
			stimme: online as SpeechSynthesisVoice,
		});
		expect(synth.gesprochen).toEqual([]);
		expect(v.vorleseSchnappschuss().zustand).toBe("aus");
	});
});
