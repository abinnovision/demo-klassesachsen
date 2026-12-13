#!/usr/bin/env bash
# Prüft eine veröffentlichte Instanz: TLS, Sicherheitsheader, Service Worker, Manifest.
# Aufruf: ./scripts/pruefen.sh [https://klassesachsen.abitools.io]
# Checks are strings that pruefe evaluates later, so single quotes are intended.
# shellcheck disable=SC2016,SC2329
set -uo pipefail
URL="${1:-https://klassesachsen.abitools.io}"
fehler=0
pruefe() { if eval "$2"; then echo "ok      $1"; else
	echo "FEHLER  $1"
	fehler=$((fehler + 1))
fi; }

kopf="$(curl -sSI --max-time 15 "$URL/")" || {
	echo "FEHLER  $URL nicht erreichbar oder Zertifikat ungültig"; exit 1
}
echo "ok      $URL erreichbar, Zertifikat gültig"
hat() { grep -qi "^$1:.*$2" <<< "$kopf"; }

pruefe "Status 200" 'head -1 <<<"$kopf" | grep -q " 200"'
pruefe "Content-Security-Policy mit default-src 'self'" "hat content-security-policy \"default-src 'self'\""
pruefe "CSP ohne fremde Hosts (kein http in der Richtlinie)" '! grep -i "^content-security-policy:" <<<"$kopf" | grep -qi "http"'
pruefe "Strict-Transport-Security" 'hat strict-transport-security max-age'
pruefe "X-Content-Type-Options nosniff" 'hat x-content-type-options nosniff'
pruefe "Referrer-Policy no-referrer" 'hat referrer-policy no-referrer'
pruefe "Permissions-Policy erlaubt Kamera nur für die eigene Seite" 'hat permissions-policy "camera=(self)"'
pruefe "Server-Header ohne nginx-Version" '! grep -qiE "^server:.*nginx/[0-9]" <<<"$kopf"'
for datei in sw.js registerSW.js; do
	pruefe "/$datei erreichbar, nicht gecacht" "curl -sSI --max-time 15 \"\$URL/$datei\" | grep -qi \"^cache-control:.*no-cache\""
done
pruefe "Manifest erreichbar" 'curl -sS --max-time 15 "$URL/manifest.webmanifest" | grep -q "klasseSachsen Demonstrator"'
pruefe "HTTP leitet auf HTTPS um" 'curl -sSI --max-time 15 "${URL/https:/http:}/" | grep -qi "^location: https"'

echo
if [ "$fehler" -eq 0 ]; then echo "Alles in Ordnung."; else echo "$fehler Prüfung(en) fehlgeschlagen."; fi
exit "$fehler"
