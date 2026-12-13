import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./app/App";
import { starteVerbindungsMitschnitt } from "./app/ereignisse";
import "./app/theme.css";
import { ZustandProvider } from "./app/zustand";

starteVerbindungsMitschnitt();

const wurzel = document.getElementById("app");
if (!wurzel) {
	throw new Error("Element #app fehlt in index.html");
}

createRoot(wurzel).render(
	<StrictMode>
		<ZustandProvider>
			<App />
		</ZustandProvider>
	</StrictMode>,
);
