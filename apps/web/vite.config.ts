import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Gleiche Richtlinie wie im Dockerfile (nginx), damit `yarn preview` und die Tests sie mitprüfen.
const CSP = [
	"default-src 'self'",
	"img-src 'self' data: blob:",
	"style-src 'self' 'unsafe-inline'",
	"script-src 'self'",
	"connect-src 'self'",
	"manifest-src 'self'",
	"worker-src 'self'",
	"base-uri 'none'",
	"form-action 'none'",
	"frame-ancestors 'none'",
].join("; ");

export default defineConfig({
	base: "./",
	plugins: [
		react(),
		/*
		 * PWA (W6): Service Worker mit Vorab-Cache aller Dateien in dist/ (App, Inhalte im JS-Bündel, SVGs, Icons).
		 * Die Workbox-Laufzeit wird als eigene Datei mit ausgeliefert, kein CDN. Kein Laufzeit-Caching fremder Hosts.
		 */
		VitePWA({
			registerType: "autoUpdate",
			injectRegister: "script",
			// Alles aus public/ erfasst schon globPatterns; so steht keine Datei doppelt im Vorab-Cache.
			includeAssets: [],
			includeManifestIcons: false,
			manifest: {
				id: "./",
				name: "klasseSachsen Demonstrator",
				short_name: "klasseSachsen",
				description:
					"Demonstrator der abi group GmbH. Beispielinhalte, kein Produkt der Auftraggeberin.",
				lang: "de",
				dir: "ltr",
				start_url: "./",
				scope: "./",
				display: "standalone",
				background_color: "#fbfaf7",
				// Entspricht --farbe-primaer in src/app/theme.css.
				theme_color: "#1d4e89",
				categories: ["education"],
				icons: [
					{
						src: "icons/icon-192.png",
						sizes: "192x192",
						type: "image/png",
						purpose: "any",
					},
					{
						src: "icons/icon-512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "any",
					},
					{
						src: "icons/icon-maskable-512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "maskable",
					},
					{
						src: "icons/icon.svg",
						sizes: "any",
						type: "image/svg+xml",
						purpose: "any",
					},
				],
			},
			workbox: {
				// manifest.webmanifest fügt das Plugin selbst hinzu.
				globPatterns: ["**/*.{js,css,html,svg,png,webp,json,woff2}"],
				navigateFallback: "index.html",
				cleanupOutdatedCaches: true,
				clientsClaim: true,
				skipWaiting: true,
				// Workbox nicht vom CDN laden, sondern als Datei neben sw.js ausliefern.
				inlineWorkboxRuntime: false,
				sourcemap: false,
			},
		}),
	],
	preview: {
		headers: { "Content-Security-Policy": CSP },
	},
});
