import { version } from "../../package.json";

export const VERSION: string = version;

/** Stand der Inhalte und der App, vor der Veröffentlichung aktualisieren. */
export const STAND = "02.12.2026";

/**
 * Erst auf true setzen, wenn die Stichprobe mit VoiceOver oder TalkBack (Start, ein Minigame, Collage)
 * wirklich gemacht ist. Steuert den Satz dazu in der Barrierefreiheitserklärung auf #/info.
 */
export const BILDSCHIRMLESER_GEPRUEFT: boolean = false;

/** Öffentliches Repository. Vor der Veröffentlichung prüfen, sobald das Repository öffentlich ist. */
export const QUELLCODE_URL =
	"https://github.com/abinnovision/demo-klassesachsen";

export const LIZENZ_CODE_URL =
	"https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12";
export const LIZENZ_INHALTE_URL =
	"https://creativecommons.org/licenses/by-sa/4.0/deed.de";
