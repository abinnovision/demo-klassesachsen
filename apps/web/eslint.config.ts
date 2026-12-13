import {
	base,
	configFiles,
	stylistic,
	vitest,
} from "@abinnovision/eslint-config-base";
import { react } from "@abinnovision/eslint-config-react";
import { defineConfig, globalIgnores } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default defineConfig([
	{
		extends: [base, react, vitest, stylistic],
		languageOptions: {
			parserOptions: {
				project: "./tsconfig.json",
				tsconfigRootDir: import.meta.dirname,
			},
		},
	},
	// Barrierefreiheit (WCAG 2.1 AA) ist Pflicht, deshalb die strenge Stufe.
	jsxA11y.flatConfigs.strict,
	{
		files: ["src/**/*.spec.{ts,tsx}"],
		rules: {
			// Vitest nimmt als zweites Argument eine Meldung für den Fehlerfall.
			"vitest/valid-expect": ["error", { maxArgs: 2 }],
		},
	},
	{
		files: ["tests/**/*.ts", "scripts/**/*.ts"],
		rules: {
			// Playwright-Schritte und Bildschirmfotos laufen bewusst nacheinander auf einer Seite.
			"no-await-in-loop": "off",
		},
	},
	{ files: ["*.{c,m,}{t,j}s", "scripts/**/*.ts"], extends: [configFiles] },
	globalIgnores(["dist", "dev-dist", "playwright-report", "test-results"]),
]);
