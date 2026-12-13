/*
 * Prüft die Inhalte in content/quests gegen das Schema und auf inhaltliche Stimmigkeit.
 * Prüft außerdem, dass in Inhalten und Code keine langen Gedankenstriche stehen.
 * Aufruf: node scripts/check-content.ts (Teil von yarn check)
 */

import Ajv2020 from "ajv/dist/2020.js";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import type { Quest } from "../src/content/types.ts";
import type { SchemaObject } from "ajv";

const wurzel = fileURLToPath(new URL("..", import.meta.url));
const fehler: string[] = [];

const schema = JSON.parse(
	readFileSync(join(wurzel, "content/schema/quest.schema.json"), "utf8"),
) as SchemaObject;
const ajv = new Ajv2020({ allErrors: true, strict: true, strictTypes: false });
const pruefe = ajv.compile<Quest>(schema);

const questOrdner = join(wurzel, "content/quests");
const dateien = readdirSync(questOrdner).filter((d) => d.endsWith(".json"));
if (dateien.length === 0) {
	fehler.push("content/quests enthält keine Quest");
}

function istPermutation(a: string[], b: string[]): boolean {
	return (
		a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|")
	);
}

for (const datei of dateien) {
	const pfad = `content/quests/${datei}`;
	let quest: unknown;
	try {
		quest = JSON.parse(readFileSync(join(questOrdner, datei), "utf8"));
	} catch (e) {
		fehler.push(
			`${pfad}: kein gültiges JSON (${e instanceof Error ? e.message : String(e)})`,
		);
		continue;
	}

	if (!pruefe(quest)) {
		for (const f of pruefe.errors ?? []) {
			fehler.push(`${pfad}${f.instancePath}: ${String(f.message)}`);
		}

		continue;
	}

	if (`${quest.id}.json` !== datei) {
		fehler.push(`${pfad}: id "${quest.id}" passt nicht zum Dateinamen`);
	}

	const itemIds = quest.items.map((i) => i.id);
	if (new Set(itemIds).size !== itemIds.length) {
		fehler.push(`${pfad}: doppelte Item-IDs`);
	}

	quest.stationen.forEach((s, i) => {
		const wo = `${pfad} Station ${String(s.nr)}`;
		if (s.nr !== i + 1) {
			fehler.push(`${wo}: Stationen müssen fortlaufend ab 1 nummeriert sein`);
		}

		if (!itemIds.includes(s.item)) {
			fehler.push(`${wo}: Item "${s.item}" fehlt in "items"`);
		}

		if (s.typ === "puzzle") {
			const ids = s.config.karten.map((k) => k.id);
			if (!istPermutation(ids, s.config.richtig)) {
				fehler.push(`${wo}: "richtig" passt nicht zu den Karten`);
			}

			if (!istPermutation(ids, s.config.start)) {
				fehler.push(`${wo}: "start" passt nicht zu den Karten`);
			}

			if (s.config.start.join() === s.config.richtig.join()) {
				fehler.push(`${wo}: Start ist schon gelöst`);
			}
		}

		if (s.typ === "schaetzfrage") {
			const c = s.config;
			if (!(c.min < c.max)) {
				fehler.push(`${wo}: min muss kleiner als max sein`);
			}

			if (c.loesung < c.min || c.loesung > c.max) {
				fehler.push(`${wo}: Lösung liegt nicht im Bereich`);
			}

			if (c.start < c.min || c.start > c.max) {
				fehler.push(`${wo}: Startwert liegt nicht im Bereich`);
			}

			if (!(c.stufen.ganz_nah < c.stufen.nah_dran)) {
				fehler.push(`${wo}: ganz_nah muss kleiner als nah_dran sein`);
			}
		}
	});
	const vergeben = quest.stationen.map((s) => s.item);
	if (new Set(vergeben).size !== vergeben.length) {
		fehler.push(`${pfad}: ein Item wird von mehreren Stationen vergeben`);
	}
}

// Keine langen Gedankenstriche in Inhalten, Code und Doku.
const LANGER_STRICH = "—";
function durchsuche(ordner: string): void {
	for (const name of readdirSync(ordner)) {
		const pfad = join(ordner, name);
		if (statSync(pfad).isDirectory()) {
			durchsuche(pfad);
		} else if (
			/\.(json|ts|tsx|css|md|html)$/.test(name) &&
			readFileSync(pfad, "utf8").includes(LANGER_STRICH)
		) {
			fehler.push(
				`${relative(wurzel, pfad)}: enthält einen langen Gedankenstrich`,
			);
		}
	}
}

for (const ordner of ["content", "src"]) {
	durchsuche(join(wurzel, ordner));
}

if (fehler.length > 0) {
	console.error(`Inhaltsprüfung: ${String(fehler.length)} Fehler`);
	for (const f of fehler) {
		console.error(`  - ${f}`);
	}

	process.exit(1);
}

console.log(`Inhaltsprüfung: ${String(dateien.length)} Quest(s) in Ordnung`);
