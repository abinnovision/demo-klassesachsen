import { questNachId, stationNachNr } from "../content/quest";
import { AlbumSeite, CollageSeite } from "../items";
import { LehrkraftSeite } from "../lehrkraft";
import { FertigSeite, KartenSeite, OrtSeite, StationSeite } from "../quest";
import { Layout } from "./Layout";
import { useRoute } from "./router";
import { InfoSeite } from "./seiten/Info";
import { NichtGefundenSeite } from "./seiten/NichtGefunden";
import { StartSeite } from "./seiten/Start";

import type { Route } from "./router";

function Inhalt({ route }: { route: Route }) {
	switch (route.name) {
		case "start":
			return <StartSeite />;
		case "karte":
			return <KartenSeite />;
		case "ort": {
			const quest = questNachId(route.ortId);

			return quest ? <OrtSeite quest={quest} /> : <NichtGefundenSeite />;
		}

		case "station": {
			const quest = questNachId(route.ortId);
			const station = quest && stationNachNr(quest, route.nr);

			// key: neuer Zustand für jede Station
			return quest && station ? (
				<StationSeite
					key={`${quest.id}-${String(station.nr)}`}
					quest={quest}
					station={station}
				/>
			) : (
				<NichtGefundenSeite />
			);
		}

		case "album":
			return <AlbumSeite />;
		case "collage":
			return <CollageSeite />;
		case "fertig":
			return <FertigSeite />;
		case "lehrkraft":
			return <LehrkraftSeite />;
		case "info":
			return <InfoSeite />;
		case "unbekannt":
			return <NichtGefundenSeite />;
	}
}

export function App() {
	const route = useRoute();

	return (
		<Layout route={route}>
			<Inhalt route={route} />
		</Layout>
	);
}
