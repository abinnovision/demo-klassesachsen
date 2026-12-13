// TypeScript-Typen passend zu content/schema/quest.schema.json.

interface StationBasis<T extends MinigameTyp> {
	nr: number;
	typ: T;
	titel: Text;
	anleitung: Text;
	config: MinigameConfigs[T];
	/** ID des Items, das diese Station fest vergibt. */
	item: string;
	pruefen?: boolean;
}

export type Sprache = "standard" | "einfach";

/** Jeder sichtbare Text liegt in zwei Fassungen vor. */
export interface Text {
	standard: string;
	einfach: string;
}

export interface PuzzleKarte {
	id: string;
	jahr?: string;
	text: Text;
}

export interface PuzzleConfig {
	karten: PuzzleKarte[];
	/** Karten-IDs in der richtigen Reihenfolge, älteste zuerst. */
	richtig: string[];
	/** Feste Startreihenfolge (kein Zufall, damit Tests stabil sind). */
	start: string[];
}

export interface SchaetzfrageConfig {
	frage: Text;
	min: number;
	max: number;
	schritt: number;
	start: number;
	loesung: number;
	einheit?: string;
	/** Höchster Abstand zur Lösung für die Stufen "ganz nah" und "nah dran". */
	stufen: { ganz_nah: number; nah_dran: number };
	erklaerung: Text;
}

export interface DilemmaOption {
	id: string;
	text: Text;
	folge: Text;
}

export interface DilemmaConfig {
	lage: Text;
	optionen: [DilemmaOption, DilemmaOption];
	gegenposition: Text;
	nachdenkfrage: Text;
}

export interface MinigameConfigs {
	puzzle: PuzzleConfig;
	schaetzfrage: SchaetzfrageConfig;
	dilemma: DilemmaConfig;
}

export type MinigameTyp = keyof MinigameConfigs;

export const MINIGAME_TYPEN: readonly MinigameTyp[] = [
	"puzzle",
	"schaetzfrage",
	"dilemma",
];

export type Station = { [T in MinigameTyp]: StationBasis<T> }[MinigameTyp];

export interface Item {
	id: string;
	name: Text;
	satz: Text;
}

export interface Quelle {
	titel: string;
	url: string;
	abgerufen: string;
	belegt?: string;
}

export interface Ort {
	name: Text;
	koordinaten: { lat: number; lon: number };
	kurzinfo: Text;
	qr_code: string;
	klassenzimmer: Text;
	pruefen?: boolean;
}

export interface Quest {
	id: string;
	version: string;
	hinweis?: string;
	ort: Ort;
	stationen: Station[];
	items: Item[];
	quellen: Quelle[];
}
