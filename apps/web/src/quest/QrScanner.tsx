/*
 * QR-Code scannen, nur wenn der Browser BarcodeDetector hat. Die Kamera startet erst nach Klick,
 * das Bild wird nur lokal ausgewertet und der Stream beim Ausschalten oder Verlassen gestoppt.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { useT } from "../app/strings";
import { useQuestT } from "./strings";

// BarcodeDetector ist noch nicht in den DOM-Typen von TypeScript enthalten.
interface ErkannterCode {
	rawValue: string;
}

interface BarcodeDetectorInstanz {
	detect: (quelle: CanvasImageSource) => Promise<ErkannterCode[]>;
}

type BarcodeDetectorKlasse = new (optionen?: {
	formats?: string[];
}) => BarcodeDetectorInstanz;

function barcodeDetector(): BarcodeDetectorKlasse | undefined {
	if (typeof window === "undefined" || !("BarcodeDetector" in window)) {
		return undefined;
	}

	return (window as unknown as { BarcodeDetector: BarcodeDetectorKlasse })
		.BarcodeDetector;
}

/** Abstand zwischen zwei Leseversuchen. Kein Zeitlimit: Gescannt wird, bis jemand die Kamera ausschaltet. */
const PAUSE_MS = 300;

type Zustand = "aus" | "startet" | "an" | "fehler";

/** true, wenn der Browser QR-Codes lokal lesen kann. */
export function kannQrLesen(): boolean {
	return (
		barcodeDetector() !== undefined &&
		typeof (navigator as Partial<Navigator>).mediaDevices?.getUserMedia ===
			"function"
	);
}

export function QrScanner({
	erwartet,
	onErkannt,
}: {
	erwartet: string;
	onErkannt: () => void;
}) {
	const t = useT();
	const q = useQuestT();
	const id = useId();
	const videoRef = useRef<HTMLVideoElement>(null);
	const streamRef = useRef<MediaStream | null>(null);
	const timerRef = useRef<number | undefined>(undefined);
	const letzterFalscherRef = useRef("");
	// Zählt Startversuche hoch. Ausschalten oder Verlassen macht einen laufenden Start ungültig.
	const versuchRef = useRef(0);
	const [zustand, setZustand] = useState<Zustand>("aus");
	const [ansage, setAnsage] = useState("");
	const [fehler, setFehler] = useState("");

	const stoppen = useCallback(() => {
		window.clearTimeout(timerRef.current);
		timerRef.current = undefined;
		streamRef.current?.getTracks().forEach((spur) => {
			spur.stop();
		});
		streamRef.current = null;
		if (videoRef.current) {
			videoRef.current.srcObject = null;
		}
	}, []);

	// Beim Verlassen der Seite (Unmount) die Kamera immer ausschalten.
	useEffect(
		() => () => {
			versuchRef.current++;
			stoppen();
		},
		[stoppen],
	);

	const ausschalten = () => {
		versuchRef.current++;
		stoppen();
		setZustand("aus");
		setFehler("");
		setAnsage(q("kameraGestoppt"));
	};

	const starten = async () => {
		const Detector = barcodeDetector();
		if (!Detector) {
			return;
		}

		const meinVersuch = ++versuchRef.current;
		const gueltig = () => meinVersuch === versuchRef.current;
		setZustand("startet");
		setFehler("");
		setAnsage("");
		letzterFalscherRef.current = "";
		try {
			const neu = await navigator.mediaDevices.getUserMedia({
				video: { facingMode: "environment" },
				audio: false,
			});
			if (!gueltig()) {
				// Während des Starts ausgeschaltet oder Seite verlassen.
				neu.getTracks().forEach((spur) => {
					spur.stop();
				});

				return;
			}

			streamRef.current = neu;
			const el = videoRef.current;
			if (el) {
				el.srcObject = neu;
				// Nicht auf play() warten: Manche Browser lösen das Versprechen erst spät oder gar nicht auf.
				el.play().catch(() => undefined);
			}

			setZustand("an");
			setAnsage(q("kameraLaeuft"));
			const detector = new Detector({ formats: ["qr_code"] });
			// Nach jedem await neu prüfen: Das Beenden setzt die Refs zurück.
			const laeuft = () => gueltig() && streamRef.current !== null;
			const lesen = async () => {
				if (!laeuft() || !videoRef.current) {
					return;
				}

				let codes: ErkannterCode[] = [];
				try {
					codes = await detector.detect(videoRef.current);
				} catch {
					// Noch kein Bild da: beim nächsten Versuch weiter.
				}

				if (!laeuft()) {
					return;
				}

				const treffer = codes.find((c) => c.rawValue.trim() === erwartet);
				if (treffer) {
					stoppen();
					setZustand("aus");
					onErkannt();

					return;
				}

				const falsch = codes[0]?.rawValue;
				if (falsch !== undefined && falsch !== letzterFalscherRef.current) {
					letzterFalscherRef.current = falsch;
					setFehler(t("qrPasstNicht"));
				}

				timerRef.current = window.setTimeout(() => void lesen(), PAUSE_MS);
			};

			void lesen();
		} catch {
			if (!gueltig()) {
				return;
			}

			stoppen();
			setZustand("fehler");
			setFehler(q("kameraFehler"));
		}
	};

	const laeuft = zustand === "an" || zustand === "startet";

	return (
		<div className="qr">
			<div className="knopf-reihe">
				{laeuft ? (
					<button type="button" className="knopf" onClick={ausschalten}>
						{t("kameraAus")}
					</button>
				) : (
					<button
						type="button"
						className="knopf"
						onClick={() => void starten()}
					>
						{t("qrScannen")}
					</button>
				)}
			</div>
			{/* Live-Bild der Kamera ohne Ton (muted), daher keine Untertitel. */}
			<video
				ref={videoRef}
				className="qr-video"
				hidden={!laeuft}
				muted
				playsInline
				aria-label={q("kameraVideo")}
				aria-describedby={`${id}-ansage`}
			/>
			<p id={`${id}-ansage`} className="qr-ansage" aria-live="polite">
				{ansage}
			</p>
			<p className="fehler" role="alert">
				{fehler}
			</p>
		</div>
	);
}
