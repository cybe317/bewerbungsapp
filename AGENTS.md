# Regeln für Coding-Agents – Bewerbungs-App

Maßgeblich ist `docs/SPEC.md`. Bei Widerspruch gilt die SPEC; Unklarheiten
fragen, nicht raten.

## Tech-Stack
- Nur HTML, CSS, JavaScript. Keine Frameworks, keine Bibliotheken, kein
  Build-Schritt, kein npm.
- Klassische `<script defer>`-Dateien, keine ES-Module (App muss auch per
  `file://` laufen).
- Kein Server, kein Backend, keine externen Dienste, keine API-Schlüssel,
  kein CDN, keine extern geladenen Schriften oder Bilder, kein Tracking.
- Keine Netzwerkanfragen (`fetch`, XHR, WebSocket, Beacons) im App-Code.

## Code
- Deutsche Variablen- und Funktionsnamen (z. B. `speichereStelle`,
  `normalisiereUrl`, `aktuellerStatus`).
- DRY: Logik genau einmal. Insbesondere erzeugt dieselbe Funktion
  Prompt-Vorschau und kopierten Text; der aktuelle Status wird immer aus
  `statusVerlauf` abgeleitet, nie separat gespeichert.
- Reine Logik (URL, Status, Fälligkeit, Prompts, Import-Prüfung) ohne
  DOM-Zugriffe und mit `heute` als Parameter, damit sie in
  `tests/tests.html` mit festem Datum prüfbar ist.
- Gespeicherte oder importierte Texte nur über `textContent`/`value`
  ausgeben, nie über `innerHTML`. Weblinks mit `pruefeUrl` prüfen. Für Kontaktaktionen erzeugt ausschließlich
  `kontaktAktion` aus einer validierten Adresse oder Nummer ein `mailto:`- bzw. `tel:`-Ziel.

## Ordner
- App-Dateien liegen in `public/`. Nur dieser Ordner wird veröffentlicht.
- Dokumentation in `docs/`, Tests in `tests/`.

## DATENSCHUTZ
- Profil, Anzeigen, Notizen und Statusverlauf sind **persönliche Daten**.
- Sie werden nur lokal im Browser gespeichert und landen **nie** im Code,
  in Testdateien, in Commits oder im Repo – auch nicht als Beispiel.
- Testdaten sind ausschließlich fiktiv (z. B. „Beispiel GmbH“,
  `beispiel-firma.de`).
- Export-Dateien und echte Daten nie im Projektordner ablegen oder committen.
  `.gitignore` ignoriert alle `*.json` außer unter `public/` (App-Dateien)
  und `tests/fixtures/` (nur fiktive Daten). In `public/` nie Exporte
  ablegen.
- Vor jeder Veröffentlichung den tatsächlichen Inhalt von `public/` prüfen.
- Zwischenablage nur auf ausdrücklichen Tipp lesen oder schreiben.

## Rollen
- **Claude Code** baut.
- **Codex** prüft gegen `docs/SPEC.md` und die Abnahmekriterien
  (Abschnitt 6).
- Ablauf, Stichworte („prüf“, „korrigier“, „bau“, „tausch“) und
  Prüfliste: `docs/PRUEFEN.md`. Prüfauftrag und Prüfergebnis stehen in
  `docs/HANDOFF.md`, nicht im Chat.

## Übergabe
- Nach jeder Aufgabe `docs/HANDOFF.md` aktualisieren: erledigt, offen,
  bekannte Probleme.
- Codex und Claude Code ergänzen nach jeder Änderung an Code, Tests, SPEC,
  Workflow, Konfiguration oder Dokumentation einen eigenen Eintrag in
  `docs/AENDERUNGEN.md`, neueste zuerst. Das gilt auch für kleine Korrekturen.

## Freigaben
- **Nie ohne ausdrückliche Freigabe pushen oder veröffentlichen**
  (kein `git push`, kein GitHub Pages-Deployment).
- Nur committen, wenn darum gebeten wurde.
