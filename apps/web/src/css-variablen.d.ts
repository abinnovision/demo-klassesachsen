import "react";

declare module "react" {
	/** CSS-Variablen wie `--spalten` im style-Attribut. */
	interface CSSProperties {
		[variable: `--${string}`]: string | number | undefined;
	}
}
