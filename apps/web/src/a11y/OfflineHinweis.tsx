import { useSyncExternalStore } from "react";

import { useT } from "../app/strings";

function abonnieren(callback: () => void): () => void {
	window.addEventListener("online", callback);
	window.addEventListener("offline", callback);

	return () => {
		window.removeEventListener("online", callback);
		window.removeEventListener("offline", callback);
	};
}

/** Hinweis in der Kopfzeile, wenn das Gerät offline ist. */
export function OfflineHinweis() {
	const t = useT();
	const online = useSyncExternalStore(
		abonnieren,
		() => navigator.onLine,
		() => true,
	);

	return (
		<div role="status">
			{!online && (
				<p className="kopf-offline">
					{/* Wolke mit Strich: kein Netz */}
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path d="M6 18 H17 a4 4 0 0 0 0.5 -8 a6 6 0 0 0 -11.3 1.2 A3.5 3.5 0 0 0 6 18 Z" />
						<path d="M4 4 L20 20" />
					</svg>
					{t("offline")}
				</p>
			)}
		</div>
	);
}
