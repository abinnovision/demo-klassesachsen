import { useT } from "../app/strings";

import type { MinigameProps } from "./types";

/** Platzhalter, bis W2 bis W4 die echten Minigames bauen. */
export function MinigamePlatzhalter({
	name,
	onFertig,
}: { name: string } & Pick<MinigameProps<unknown>, "onFertig">) {
	const t = useT();

	return (
		<div className="kasten">
			<p>{t("platzhalterMinigame", { name })}</p>
			<button
				type="button"
				className="knopf"
				onClick={() => {
					onFertig({ geloest: true });
				}}
			>
				{t("ueberspringenPlatzhalter")}
			</button>
		</div>
	);
}
