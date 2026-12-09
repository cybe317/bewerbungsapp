## 2026-12-09 – Reviewkorrekturen an Schrittfolge, KI-Vorschau und Import

- **Wer:** Codex
- **Was:** Mindestangaben für Anschreiben festgelegt, Pfad als Titelersatz ergänzt, altes Zeilenformat entfernt. Numerische Textwerte und unbekannte Kontaktart unterstützt. Bei Konflikt aktualisiert die Bestätigung den Steckbrief sofort.
- **Warum:** Der nächste Schritt soll mit den vorhandenen Daten ausführbar sein. Die Vorschau unterscheidet erstmalige Angaben von Ersetzungen.
- **Dateien:** public/js/bewerbung.js, public/js/steckbrief.js, public/js/ansichten.js, public/js/phase3-ansichten.js, public/js/recherche.js (entfernt), public/js/backup.js, public/js/daten.js, public/js/prompts.js, public/css/stil.css, public/index.html, tests/tests.html, tests/tests.js, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** 55/55 Logiktests, Gesamtweg in Chrome, Schreibkonflikt vor Zustellung des Speicherereignisses sowie automatische Übernahme zwischen zwei Tabs. Altbestand und Export/Import mit fiktiven Daten bestanden.

## 2026-12-09 – Stellen per Link merken

- **Wer:** Codex
- **Was:** Eine URL genügt. Duplikate öffnen den vorhandenen Eintrag.
- **Warum:** Eine Anzeige lässt sich beim Stöbern sofort ablegen.
- **Dateien:** public/js/ansichten.js, public/js/daten.js, public/js/backup.js
- **Geprüft:** Link, Duplikat, manuelle Eingabe, Altbestand und Backup in Chrome geprüft.

## 2026-12-09 – KI-Erfassung mit Vorschau

- **Wer:** Codex
- **Was:** Erfassungs-Prompt und lokalen JSON-Import ergänzt. Die Vorschau zeigt bisherige und vorgeschlagene Angaben.
- **Warum:** Anzeigendaten lassen sich ohne Abtippen prüfen und übernehmen.
- **Dateien:** public/js/bewerbung.js, public/js/steckbrief.js, public/js/prompts.js
- **Geprüft:** Fehlerhafte Antwort, Vorschau, Überschreibabbruch und Übernahme geprüft.

## 2026-12-09 – Steckbrief und nächster Schritt

- **Wer:** Codex
- **Was:** Lesen und Bearbeiten getrennt. Eine gemeinsame Funktion bestimmt die Hauptaktion.
- **Warum:** Leere Felder entfallen beim Lesen und der nächste Schritt ist direkt erreichbar.
- **Dateien:** public/js/steckbrief.js, public/js/bewerbung.js, public/js/app.js, public/css/stil.css, public/index.html
- **Geprüft:** Steckbrief, Entwurf, Portalaktion und Versandbestätigung in Chrome geprüft.

## 2026-12-09 – Übersicht und Abnahme

- **Wer:** Codex
- **Was:** Kompakte Karten nach Fälligkeit sortiert und Abnahmefälle ergänzt.
- **Warum:** Dringende Stellen und nächste Schritte sind schon in der Übersicht sichtbar.
- **Dateien:** public/js/phase3-ansichten.js, tests/tests.html, tests/tests.js, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** Fällige Karte an erster Stelle. 55 Logiktests bestanden. Mobilansicht mit 390 Pixel Breite geprüft.

## 2026-12-08 – Feldweises Speichern im Stellendetail
- **Wer:** Codex
- **Was:** Formularwerte beim Öffnen festhalten und nur Änderungen übernehmen.
- **Warum:** Notizen aus einem zweiten Tab konnten den automatischen Nachfasstermin löschen.
- **Dateien:** public/js/ansichten.js, public/js/daten.js, tests/tests.js, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** T16e in zwei Chrome-Tabs und als Logiktest bestanden.

## 2026-12-08 – Robustere Recherche-Zerlegung
- **Wer:** Codex
- **Was:** Verlinkte Markdown-Beschriftungen und Links in spitzen Klammern auspacken, fehlende Angaben mit Satzzeichen erkennen, erläuterte Schalterwerte lesen.
- **Warum:** Formatvarianten aus dem Review.
- **Dateien:** public/js/recherche.js, tests/tests.js, docs/SPEC.md
- **Geprüft:** Parserfälle einschließlich ungültigem Linkschema bestanden.

## 2026-12-08 – Importmeldungen mit Feld und Grund
- **Wer:** Codex
- **Was:** Typ-, Pflicht- und Wertefehler der Feldprüfung nennen Feldbezeichnung und erwartetes Format. Stellen sind mit Nummer und Titel bezeichnet.
- **Warum:** SPEC 2.8 und Review des Imports.
- **Dateien:** public/js/backup.js, tests/tests.js
- **Geprüft:** Negativfälle im Browsertest bestanden.

## 2026-12-08 – Rückmeldung zum Exportdatum
- **Wer:** Codex
- **Was:** Bei fehlgeschlagener Metadaten-Speicherung wird der bereits gestartete Download erwähnt.
- **Warum:** Ein Speicherkonflikt nach dem Download betrifft das Exportdatum.
- **Dateien:** public/js/phase3-ansichten.js, docs/SPEC.md
- **Geprüft:** Blob-Download und überlappender Schreibvorgang in Chrome geprüft.

## 2026-12-08 – Rücklink zur Übersicht
- **Wer:** Codex
- **Was:** Rückverweise im Stellendetail heißen Übersicht.
- **Warum:** Beschriftung an die Phase-3-Navigation angleichen.
- **Dateien:** public/js/ansichten.js
- **Geprüft:** Beschriftung mit der Navigation abgeglichen.

## 2026-12-08 – Freigabe und lokale Abnahme von Phase 3
- **Wer:** Codex
- **Was:** Revision 6 als freigegeben gekennzeichnet, Browserabnahme und offene Geräteprüfung festgehalten.
- **Warum:** Übergabe an Claude Code für die Prüfung nach Abschnitt 6.
- **Dateien:** `docs/SPEC.md`, `docs/HANDOFF.md`, `docs/AENDERUNGEN.md`, `tests/tests.html`, `tests/tests.js`
- **Geprüft:** 50 Logiktests bestanden. Lokaler Chrome mit deaktiviertem Cache, zwei Tabs und einem zweiten isolierten Profil; Phase-2-Bestand vollständig erhalten. Keine fremden HTTP-Anfragen oder JavaScript-Ausnahmen.

## 2026-12-08 – Recherche-Antwort ins Formular übernehmen
- **Wer:** Codex
- **Was:** Prompt und Parser teilen die fünf Zeilenbezeichnungen. Der Einfügeknopf prüft URLs und Schalterwerte, zeigt fehlende Angaben am Feld, fragt vor dem Ersetzen nach und bietet ein manuelles Textfeld an.
- **Warum:** Freigegebene SPEC 2.4.3 und E1.
- **Dateien:** `public/js/recherche.js`, `public/js/prompts.js`, `public/js/ansichten.js`, `public/js/phase3-ansichten.js`, `public/index.html`, `tests/tests.html`, `tests/tests.js`
- **Geprüft:** T31–T35 mit fiktiven Texten, einschließlich Überschreibabbruch, verweigertem Clipboard-Zugriff und wörtlicher HTML-Darstellung.

## 2026-12-08 – Lokale Sicherung und Wiederherstellung
- **Wer:** Codex
- **Was:** JSON-Download, Exportalter, strenge Importprüfung und Vergleich vor dem vollständigen Ersetzen unter der Schreibsperre. Ein bestätigter Import kann beschädigte Rohdaten ersetzen.
- **Warum:** SPEC 2.8–2.9, Übertragung zwischen iPhone und Mac per Datei.
- **Dateien:** `public/js/backup.js`, `public/js/daten.js`, `public/js/datum.js`, `public/js/speicher.js`, `public/js/ansichten.js`, `public/js/phase3-ansichten.js`, `public/js/app.js`, `public/index.html`, `tests/tests.html`, `tests/tests.js`, `docs/SPEC.md`
- **Geprüft:** Dateidownload und Import ins leere Browserprofil, Vergleich aller Felder, Abbruch, defekte Datei, Reparatur und Schreibfehler.

## 2026-12-08 – Übersicht mit Fristen und Nachfassterminen
- **Wer:** Codex
- **Was:** Die Übersicht gruppiert Stellen nach Status und Termine nach Fälligkeit. Nachfasstermine können erledigt, um sieben oder vierzehn Tage ab heute verschoben oder auf ein gewähltes Datum gesetzt werden.
- **Warum:** SPEC 2.7 und T18–T22.
- **Dateien:** `public/js/status.js`, `public/js/daten.js`, `public/js/ansichten.js`, `public/js/phase3-ansichten.js`, `public/js/app.js`, `public/index.html`, `public/css/stil.css`, `tests/tests.html`, `tests/tests.js`
- **Geprüft:** Frist- und Nachfassgrenzen am festen Testtag, Sortierung und Sichtbarkeit; Schnellwahl im Browser.

## 2026-12-08 – Statusverlauf und automatische Nachfasstermine
- **Wer:** Codex
- **Was:** Erlaubte Übergänge, datierte Einträge, Korrektur und Rückgängig in der Detailansicht. Automatische Termine folgen dem Bewerbungsdatum; manuelle Termine bleiben beim Rückgängig erhalten.
- **Warum:** SPEC 2.6 und T12–T17e.
- **Dateien:** `public/js/status.js`, `public/js/ansichten.js`, `public/js/phase3-ansichten.js`, `public/index.html`, `tests/tests.html`, `tests/tests.js`
- **Geprüft:** Fiktive Phase-2-Stelle nachträglich als beworben markiert, rückgängig gemacht und erneut markiert. Offene Eingabe im zweiten Tab blieb beim Konflikt erhalten.

## 2026-12-08 – Entwurf zur lokalen Übernahme der Recherche-Antwort
- **Wer:** Codex
- **Was:** Revision 6 beschreibt Feldzuordnung, Rückfrage, manuelles Einfügen und die Abnahmefälle T31–T35.
- **Warum:** Recherche-Ergebnisse sollen sich mit weniger Tipparbeit prüfen und übernehmen lassen (E1).
- **Dateien:** `docs/SPEC.md`, `docs/HANDOFF.md`, `docs/AENDERUNGEN.md`
- **Geprüft:** Fünf Beschriftungen mit dem Recherche-Prompt abgeglichen. Browsertests stehen bis zur Umsetzung aus.

## 2026-12-08 – Rollenwechsel und Änderungsprotokoll
- **Wer:** Codex
- **Was:** Codex baut, Claude Code prüft. Beide protokollieren jede Projektänderung mit Anlass und Prüfergebnis. Der Handoff führt den aktuellen Stand.
- **Warum:** Auftrag zur Vorbereitung von Phase 3.
- **Dateien:** `AGENTS.md`, `docs/HANDOFF.md`, `docs/AENDERUNGEN.md`
- **Geprüft:** Rollen und Übergaberegel mit dem Auftrag abgeglichen.

## 2026-12-08 – Rückblick auf Phase 1, Phase 2 und Veröffentlichung
- **Wer:** Codex
- **Was:** Rückblick erstellt. Phase 1 legte SPEC und Projektregeln fest. Phase 2 brachte lokale Stellenerfassung, Profil, Prompts und Textbausteine. Die Reviews verbesserten unter anderem Ladeprüfung, Formularerhalt und Schutz vor Schreibkonflikten. GitHub Pages veröffentlicht den Ordner `public/`.
- **Warum:** Ausgangsstand für die fortlaufende Historie festhalten.
- **Dateien:** `docs/AENDERUNGEN.md` (Rückblick)
- **Geprüft:** Handoff und Git-Historie bis `8486b02` abgeglichen. Im Handoff sind 41 bestandene Logiktests und die erfolgreiche Live-Prüfung dokumentiert.
