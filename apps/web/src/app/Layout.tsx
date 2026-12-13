import { useEffect, useRef } from "react";

import { OfflineHinweis } from "../a11y/OfflineHinweis";
import { questNachId } from "../content/quest";
import { textIn } from "../content/useText";
import { EinstellungenMenue } from "./Einstellungen";
import { Fortschrittspfad } from "./Fortschrittspfad";
import { Symbol } from "./illustrationen/Symbol";
import { QUELLCODE_URL } from "./konfig";
import { Marke } from "./Marke";
import "./rahmen.css";
import { href, routenSchluessel } from "./router";
import { useT } from "./strings";
import { useEinstellungen } from "./zustand";

import type { SymbolName } from "./illustrationen/Symbol";
import type { Route } from "./router";
import type { StringSchluessel } from "./strings";
import type { MouseEvent, ReactNode } from "react";

type NavRoute = "karte" | "album" | "collage" | "info" | "lehrkraft";

/** Reiter für das Spiel (mit Symbol) und, abgesetzt, die Seiten für Erwachsene. */
const SPIEL_NAVIGATION: {
	route: NavRoute;
	label: StringSchluessel;
	symbol: SymbolName;
}[] = [
	{ route: "karte", label: "navKarte", symbol: "karte" },
	{ route: "album", label: "navAlbum", symbol: "album" },
	{ route: "collage", label: "navCollage", symbol: "collage" },
];
const ERWACHSENEN_NAVIGATION: { route: NavRoute; label: StringSchluessel }[] = [
	{ route: "lehrkraft", label: "navLehrkraft" },
	{ route: "info", label: "navInfo" },
];

/** Logisch übergeordnete Seite für den Link "Zurück" (funktioniert auch nach direktem Aufruf). */
function zurueckZiel(
	route: Route,
): { href: string; label: StringSchluessel | { ort: string } } | null {
	switch (route.name) {
		case "start":
			return null;
		case "ort":
		case "album":
		case "fertig":
			return { href: href({ name: "karte" }), label: "navKarte" };
		case "station":
			return {
				href: href({ name: "ort", ortId: route.ortId }),
				label: { ort: route.ortId },
			};
		case "collage":
			return { href: href({ name: "album" }), label: "navAlbum" };
		default:
			return { href: href({ name: "start" }), label: "navStart" };
	}
}

/**
 * Reiter mit aria-current nur, wo er die aktuelle Seite ist. Ort und Station sind eigene Seiten
 * unterhalb der Karte, nicht die Karte selbst: Dort ist kein Reiter markiert (Orientierung geben
 * der Link "Zurück" und der Fortschrittspfad).
 */
function aktuellerNavPunkt(route: Route): NavRoute | null {
	switch (route.name) {
		case "karte":
		case "album":
		case "collage":
		case "info":
		case "lehrkraft":
			return route.name;
		default:
			return null;
	}
}

export function Layout({
	route,
	children,
}: {
	route: Route;
	children: ReactNode;
}) {
	const t = useT();
	const { einstellungen } = useEinstellungen();
	const hauptbereichRef = useRef<HTMLElement>(null);
	const schluessel = routenSchluessel(route);
	const vorherigeRouteRef = useRef(schluessel);

	// Beim Seitenwechsel (nicht beim ersten Laden) springt der Fokus auf die Hauptüberschrift.
	useEffect(() => {
		if (vorherigeRouteRef.current === schluessel) {
			return;
		}

		vorherigeRouteRef.current = schluessel;
		window.scrollTo(0, 0);
		document.getElementById("seitentitel")?.focus();
	}, [schluessel]);

	const zumInhalt = (e: MouseEvent<HTMLAnchorElement>) => {
		// Kein Hash-Wechsel, sonst würde der Router die Seite wechseln.
		e.preventDefault();
		hauptbereichRef.current?.focus();
		hauptbereichRef.current?.scrollIntoView();
	};

	const zurueck = zurueckZiel(route);
	let zurueckLabel = "";
	if (zurueck) {
		if (typeof zurueck.label === "string") {
			zurueckLabel = t(zurueck.label);
		} else {
			const quest = questNachId(zurueck.label.ort);
			zurueckLabel = quest
				? textIn(quest.ort.name, einstellungen.sprache)
				: t("navKarte");
		}
	}

	const aktiv = aktuellerNavPunkt(route);
	// Fortschritt nur dort, wo er hilft: auf dem Ort und in den Stationen (GESTALTUNG.md, Klarheit 8).
	const mitFortschritt = route.name === "ort" || route.name === "station";

	return (
		<div className="seite">
			<a className="sprungmarke" href="#inhalt" onClick={zumInhalt}>
				{t("zumInhalt")}
			</a>
			<header className="kopf-rahmen">
				<div className="kopf-leiste">
					<div className="kopf-oben">
						<a className="kopf-marke" href={href({ name: "start" })}>
							<Marke />
							<span className="kopf-marke-text">
								<span className="kopf-marke-name">{t("markeName")}</span>{" "}
								<span className="kopf-marke-zusatz">{t("markeZusatz")}</span>
							</span>
						</a>
						{/* key: Beim Seitenwechsel startet das Menü neu und ist damit geschlossen. */}
						<EinstellungenMenue key={schluessel} />
					</div>
					<OfflineHinweis />
					<nav className="navigation-leiste" aria-label={t("hauptnavigation")}>
						<ul className="navigation-reiter">
							{SPIEL_NAVIGATION.map((n) => (
								<li key={n.route}>
									<a
										href={href({ name: n.route })}
										aria-current={aktiv === n.route ? "page" : undefined}
									>
										<Symbol name={n.symbol} className="navigation-symbol" />
										{t(n.label)}
									</a>
								</li>
							))}
						</ul>
						<ul className="navigation-erwachsene">
							{ERWACHSENEN_NAVIGATION.map((n) => (
								<li key={n.route}>
									<a
										href={href({ name: n.route })}
										aria-current={aktiv === n.route ? "page" : undefined}
									>
										{t(n.label)}
									</a>
								</li>
							))}
						</ul>
					</nav>
					{mitFortschritt && <Fortschrittspfad route={route} />}
				</div>
			</header>
			<main id="inhalt" className="inhalt" ref={hauptbereichRef} tabIndex={-1}>
				{zurueck && (
					<a className="zurueck inhalt-zurueck" href={zurueck.href}>
						<span className="inhalt-zurueck-pfeil" aria-hidden="true">
							&#8592;
						</span>
						{t("zurueck", { ziel: zurueckLabel })}
					</a>
				)}
				{children}
			</main>
			<footer className="fuss-rahmen">
				<div className="fuss-leiste">
					<p className="fuss-absender">
						<Marke />
						{t("fussAbsender")}
					</p>
					<p className="fuss-kennzeichnung">{t("kennzeichnung")}</p>
					<ul className="fuss-links">
						<li>
							<a href={href({ name: "info" })}>{t("lizenzKurz")}</a>
						</li>
						<li>
							<a href={QUELLCODE_URL}>{t("quellcode")}</a>
						</li>
					</ul>
				</div>
			</footer>
		</div>
	);
}
