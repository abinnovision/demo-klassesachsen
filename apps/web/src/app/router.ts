import { useSyncExternalStore } from "react";

function abonnieren(callback: () => void): () => void {
	window.addEventListener("hashchange", callback);

	return () => {
		window.removeEventListener("hashchange", callback);
	};
}

// Kleiner Hash-Router (#/karte), damit statisches Hosting ohne Server-Regeln reicht.

export type Route =
	| { name: "start" }
	| { name: "karte" }
	| { name: "ort"; ortId: string }
	| { name: "station"; ortId: string; nr: number }
	| { name: "album" }
	| { name: "collage" }
	| { name: "fertig" }
	| { name: "info" }
	| { name: "lehrkraft" }
	| { name: "unbekannt"; pfad: string };

export function parseHash(hash: string): Route {
	const pfad = hash.replace(/^#/, "").replace(/\/+$/, "") || "/";
	const teile = pfad.split("/").filter(Boolean);
	if (teile.length === 0) {
		return { name: "start" };
	}

	const [a, b, c, d] = teile;
	if (teile.length === 1) {
		if (
			a === "karte" ||
			a === "album" ||
			a === "collage" ||
			a === "fertig" ||
			a === "info" ||
			a === "lehrkraft"
		) {
			return { name: a };
		}
	}

	if (a === "ort" && b) {
		if (teile.length === 2) {
			return { name: "ort", ortId: b };
		}

		if (teile.length === 4 && c === "station" && d && /^[1-9]\d*$/.test(d)) {
			return { name: "station", ortId: b, nr: Number(d) };
		}
	}

	return { name: "unbekannt", pfad };
}

/** Baut den Link (mit #) zu einer Route. */
export function href(route: Exclude<Route, { name: "unbekannt" }>): string {
	switch (route.name) {
		case "start":
			return "#/";
		case "ort":
			return `#/ort/${route.ortId}`;
		case "station":
			return `#/ort/${route.ortId}/station/${String(route.nr)}`;
		default:
			return `#/${route.name}`;
	}
}

/** Eindeutiger Schlüssel einer Route, z. B. für den Fokuswechsel beim Seitenwechsel. */
export function routenSchluessel(route: Route): string {
	return route.name === "unbekannt" ? `unbekannt:${route.pfad}` : href(route);
}

export function navigiere(ziel: string): void {
	window.location.hash = ziel.startsWith("#") ? ziel.slice(1) : ziel;
}

export function useRoute(): Route {
	const hash = useSyncExternalStore(
		abonnieren,
		() => window.location.hash,
		() => "",
	);

	return parseHash(hash);
}
