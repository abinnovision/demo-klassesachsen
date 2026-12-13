/*
 * Kleiner eigener Wrapper um IndexedDB: eine Datenbank, ein Objektspeicher, Schlüssel-Wert.
 * Jede Funktion kann ablehnen (kein IndexedDB, privater Modus, Speicher voll); der Aufrufer fängt das ab.
 */

const DB_VERSION = 1;

const STORE = "stand";

/** Manche Browser antworten im privaten Modus nie auf `open`. Dann lieber schnell auf localStorage ausweichen. */
const OEFFNEN_ZEITLIMIT_MS = 3000;

let verbindung: Promise<IDBDatabase> | null = null;

function fabrik(): IDBFactory {
	const idb = (globalThis as Partial<typeof globalThis>).indexedDB;
	if (!idb) {
		throw new Error("IndexedDB nicht verfügbar");
	}

	return idb;
}

function oeffnen(): Promise<IDBDatabase> {
	if (verbindung) {
		return verbindung;
	}

	const neu = new Promise<IDBDatabase>((resolve, reject) => {
		const anfrage = fabrik().open(DB_NAME, DB_VERSION);
		const zeit = setTimeout(() => {
			reject(new Error("IndexedDB antwortet nicht"));
		}, OEFFNEN_ZEITLIMIT_MS);
		anfrage.onupgradeneeded = () => {
			if (!anfrage.result.objectStoreNames.contains(STORE)) {
				anfrage.result.createObjectStore(STORE);
			}
		};

		anfrage.onsuccess = () => {
			clearTimeout(zeit);
			const db = anfrage.result;
			// Andere Tabs oder "Daten löschen" wollen die Datenbank entfernen: Verbindung freigeben.
			db.onversionchange = () => {
				db.close();
				verbindung = null;
			};

			db.onclose = () => {
				verbindung = null;
			};

			resolve(db);
		};

		anfrage.onerror = () => {
			clearTimeout(zeit);
			reject(anfrage.error ?? new Error("IndexedDB lässt sich nicht öffnen"));
		};

		anfrage.onblocked = () => {
			clearTimeout(zeit);
			reject(new Error("IndexedDB ist blockiert"));
		};
	});
	verbindung = neu;
	// Nach einem Fehler beim nächsten Mal neu versuchen.
	neu.catch(() => {
		if (verbindung === neu) {
			verbindung = null;
		}
	});

	return neu;
}

async function transaktion<T>(
	modus: IDBTransactionMode,
	aktion: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
	const db = await oeffnen();

	return await new Promise<T>((resolve, reject) => {
		const tx = db.transaction(STORE, modus);
		const anfrage = aktion(tx.objectStore(STORE));
		tx.oncomplete = () => {
			resolve(anfrage.result);
		};

		tx.onerror = () => {
			reject(tx.error ?? new Error("IndexedDB-Transaktion fehlgeschlagen"));
		};

		tx.onabort = () => {
			reject(tx.error ?? new Error("IndexedDB-Transaktion abgebrochen"));
		};
	});
}

export const DB_NAME = "klassesachsen-demonstrator";

export function idbLesen(schluessel: string): Promise<unknown> {
	return transaktion("readonly", (store) => store.get(schluessel));
}

export async function idbSchreiben(
	schluessel: string,
	wert: unknown,
): Promise<void> {
	await transaktion("readwrite", (store) => store.put(wert, schluessel));
}

export async function idbEntfernen(schluessel: string): Promise<void> {
	await transaktion("readwrite", (store) => store.delete(schluessel));
}

/** Leert den Objektspeicher und entfernt danach die ganze Datenbank vom Gerät. */
export async function idbAllesLoeschen(): Promise<void> {
	let fehler: Error | null = null;
	try {
		await transaktion("readwrite", (store) => store.clear());
	} catch (e) {
		fehler = e instanceof Error ? e : new Error(String(e));
	}

	const offen = verbindung;
	verbindung = null;
	if (offen) {
		try {
			(await offen).close();
		} catch {
			// Verbindung kam nie zustande.
		}
	}

	await new Promise<void>((resolve, reject) => {
		const anfrage = fabrik().deleteDatabase(DB_NAME);
		anfrage.onsuccess = () => {
			resolve();
		};

		anfrage.onerror = () => {
			reject(anfrage.error ?? new Error("IndexedDB lässt sich nicht löschen"));
		};

		// Ein anderer Tab hält die Datenbank offen. Der Inhalt ist oben schon geleert.
		anfrage.onblocked = () => {
			if (fehler) {
				reject(fehler);
			} else {
				resolve();
			}
		};
	});
}
