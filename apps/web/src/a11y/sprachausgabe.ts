/*
 * Vorlesen über die Web Speech API, nur mit deutschen Stimmen, die auf dem Gerät laufen (localService).
 * Online-Stimmen würden den Text an einen fremden Dienst schicken; die nutzen wir nie (Vorlesen nur lokal).
 * Es liest immer nur ein Text gleichzeitig. Beim Seitenwechsel und beim Verlassen der Seite endet das Vorlesen.
 */

function synth(): SpeechSynthesis | null {
	try {
		return typeof window === "undefined"
			? null
			: ((window as Partial<Window>).speechSynthesis ?? null);
	} catch {
		return null;
	}
}

/** Manche Browser melden voiceschanged nie, wenn es keine Stimmen gibt. Danach gilt: keine Stimme. */
const STIMMEN_WARTEZEIT_MS = 1500;

let stimmenStand: StimmenStand = { laedt: true, stimme: null };

const stimmenHoerer = new Set<() => void>();

let stimmenGestartet = false;

function stimmenAktualisieren(endgueltig: boolean): void {
	const s = synth();
	let liste: SpeechSynthesisVoice[];
	try {
		liste = s ? s.getVoices() : [];
	} catch {
		liste = [];
	}

	const stimme = waehleStimme(liste);
	const laedt =
		s !== null && liste.length === 0 && !endgueltig && stimmenStand.laedt;
	if (stimme === stimmenStand.stimme && laedt === stimmenStand.laedt) {
		return;
	}

	stimmenStand = { laedt, stimme };
	stimmenHoerer.forEach((h) => {
		h();
	});
}

function stimmenStarten(): void {
	if (stimmenGestartet) {
		return;
	}

	stimmenGestartet = true;
	const s = synth();
	if (!s) {
		stimmenStand = { laedt: false, stimme: null };

		return;
	}

	const geaendert = () => {
		stimmenAktualisieren(true);
	};

	if (typeof s.addEventListener === "function") {
		s.addEventListener("voiceschanged", geaendert);
	} else {
		s.onvoiceschanged = geaendert;
	}

	stimmenAktualisieren(false);
	if (stimmenStand.laedt) {
		setTimeout(() => {
			stimmenAktualisieren(true);
		}, STIMMEN_WARTEZEIT_MS);
	}
}

const AUS: VorleseStand = { id: null, zustand: "aus" };

let vorleseStand: VorleseStand = AUS;

let aktuelleAeusserung: SpeechSynthesisUtterance | null = null;

const vorleseHoerer = new Set<() => void>();

let seitenHoererAktiv = false;

function setze(neu: VorleseStand): void {
	vorleseStand = neu;
	vorleseHoerer.forEach((h) => {
		h();
	});
}

function abbrechen(s: SpeechSynthesis): void {
	aktuelleAeusserung = null;
	try {
		s.cancel();
		// Chrome bleibt nach cancel() im Pausenzustand hängen, wenn vorher pausiert war.
		if (s.paused) {
			s.resume();
		}
	} catch {
		// Nichts zu tun.
	}
}

function seitenHoererAnmelden(): void {
	if (seitenHoererAktiv || typeof window === "undefined") {
		return;
	}

	seitenHoererAktiv = true;
	// Seitenwechsel im Hash-Router und Verlassen oder Neuladen der Seite beenden das Vorlesen.
	window.addEventListener("hashchange", () => {
		stoppen();
	});
	window.addEventListener("pagehide", () => {
		stoppen();
	});
}

export interface StimmeInfo {
	lang: string;
	localService: boolean;
	default?: boolean;
}

export function istDeutsch(lang: string): boolean {
	return /^de([-_]|$)/i.test(lang.trim());
}

/** Wählt eine lokale deutsche Stimme, bevorzugt de-DE und die Standardstimme. Keine passende: `null`. */
export function waehleStimme<T extends StimmeInfo>(
	stimmen: readonly T[],
): T | null {
	const rang = (s: T) =>
		(/^de[-_]DE$/i.test(s.lang.trim()) ? 0 : 2) + (s.default ? 0 : 1);
	const passend = stimmen.filter((s) => s.localService && istDeutsch(s.lang));

	return [...passend].sort((a, b) => rang(a) - rang(b))[0] ?? null;
}

// ---------- Stimmen (laden asynchron, Ereignis voiceschanged) ----------

export interface StimmenStand {
	/** `true`, solange der Browser seine Stimmen noch nicht gemeldet hat. */
	laedt: boolean;
	stimme: SpeechSynthesisVoice | null;
}

export function stimmenAbonnieren(hoerer: () => void): () => void {
	stimmenStarten();
	stimmenHoerer.add(hoerer);

	return () => stimmenHoerer.delete(hoerer);
}

export function stimmenSchnappschuss(): StimmenStand {
	return stimmenStand;
}

// ---------- Vorlesen (ein Text gleichzeitig) ----------

export type VorleseZustand = "aus" | "spricht" | "pausiert";

export interface VorleseStand {
	/** Welcher Knopf gerade vorliest. */
	id: string | null;
	zustand: VorleseZustand;
}

export function vorleseAbonnieren(hoerer: () => void): () => void {
	seitenHoererAnmelden();
	vorleseHoerer.add(hoerer);

	return () => vorleseHoerer.delete(hoerer);
}

export function vorleseSchnappschuss(): VorleseStand {
	return vorleseStand;
}

/** Liest `text` mit `stimme` vor. Ein laufendes Vorlesen endet vorher. */
export function vorlesen({
	id,
	text,
	stimme,
	tempo = 1,
}: {
	id: string;
	text: string;
	stimme: SpeechSynthesisVoice;
	tempo?: number;
}): void {
	const s = synth();
	if (!s || !stimme.localService) {
		return;
	}

	abbrechen(s);
	const aeusserung = new SpeechSynthesisUtterance(text);
	aeusserung.voice = stimme;
	aeusserung.lang = stimme.lang;
	// Grundtempo etwas ruhiger als die Systemvorgabe, mal dem eingestellten Vorlese-Tempo.
	aeusserung.rate = 0.95 * tempo;
	const ende = () => {
		if (aktuelleAeusserung !== aeusserung) {
			return;
		}

		aktuelleAeusserung = null;
		setze(AUS);
	};

	aeusserung.onend = ende;
	aeusserung.onerror = ende;
	aktuelleAeusserung = aeusserung;
	try {
		s.speak(aeusserung);
		setze({ id, zustand: "spricht" });
	} catch {
		aktuelleAeusserung = null;
		setze(AUS);
	}
}

export function pausieren(id: string): void {
	const s = synth();
	if (!s || vorleseStand.id !== id || vorleseStand.zustand !== "spricht") {
		return;
	}

	s.pause();
	setze({ id, zustand: "pausiert" });
}

export function weiterlesen(id: string): void {
	const s = synth();
	if (!s || vorleseStand.id !== id || vorleseStand.zustand !== "pausiert") {
		return;
	}

	s.resume();
	setze({ id, zustand: "spricht" });
}

/** Beendet das Vorlesen. Mit `id` nur, wenn genau dieser Knopf gerade vorliest. */
export function stoppen(id?: string): void {
	if (vorleseStand.id === null) {
		return;
	}

	if (id !== undefined && vorleseStand.id !== id) {
		return;
	}

	const s = synth();
	if (s) {
		abbrechen(s);
	} else {
		aktuelleAeusserung = null;
	}

	setze(AUS);
}
