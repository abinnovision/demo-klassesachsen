import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env["E2E_PORT"] ?? 4173);
const handy = { width: 390, height: 844 };
const ohneFotos = /screenshots\.spec\.ts/;

export default defineConfig({
	testDir: "tests",
	testMatch: "**/*.spec.ts",
	fullyParallel: true,
	forbidOnly: !!process.env["CI"],
	retries: process.env["CI"] ? 1 : 0,
	reporter: process.env["CI"]
		? [["github"], ["html", { open: "never" }]]
		: "list",
	use: {
		baseURL: `http://127.0.0.1:${String(port)}/`,
		locale: "de-DE",
		trace: "retain-on-failure",
	},
	webServer: {
		command: `yarn build && yarn start --port ${String(port)} --strictPort --host 127.0.0.1`,
		url: `http://127.0.0.1:${String(port)}/`,
		reuseExistingServer: false,
		timeout: 180_000,
	},
	projects: [
		{
			name: "chromium",
			testIgnore: ohneFotos,
			use: { ...devices["Desktop Chrome"], viewport: handy },
		},
		{
			name: "webkit",
			testIgnore: ohneFotos,
			use: { ...devices["Desktop Safari"], viewport: handy },
		},
		{
			name: "shots",
			testMatch: ohneFotos,
			use: {
				...devices["Desktop Chrome"],
				viewport: handy,
				deviceScaleFactor: 2,
			},
		},
	],
});
