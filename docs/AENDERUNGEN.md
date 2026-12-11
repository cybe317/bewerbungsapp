## 2026-12-11 – Korrekturen „Prompt erneut kopieren“

- **Wer:** Claude Code
- **Was:** Erneutes Kopieren nutzt denselben Ausweichdialog wie das erste Kopieren, mit Hinweis auf Profildaten und Warnungen (gemeinsame Funktionen `erzeugePrompt`, `manuellKopieren`). Dialog-Textfeld auf 16 px.
- **Warum:** Review von Codex (ein wichtiger, ein kleiner Befund).
- **Dateien:** public/js/steckbrief.js, public/css/stil.css, docs/HANDOFF.md
- **Geprüft:** Chrome bei 390 px, fiktive Daten: verweigerte Zwischenablage → erster und erneuter Dialog mit gleichem Hinweis, drei Warnungen, vollständig markiertem Text, 16 px; erlaubte Zwischenablage → „Prompt kopiert“, identischer Text, Fortschritt unverändert.

## 2026-12-11 – Review „Prompt erneut kopieren“

- **Wer:** Codex (Review)
- **Was:** Prüfbericht und Freigabeentscheidung in der Übergabe dokumentiert.
- **Warum:** Der manuelle Ausweichweg für den erneut kopierten Bewerbungs-Prompt verliert Hinweis und Warnungen der Vorschau.
- **Dateien:** docs/HANDOFF.md, docs/AENDERUNGEN.md
- **Geprüft:** 81/81 Logiktests, beide Promptarten je zweimal erneut kopiert, manueller Dialog und vollständige Markierung bei 390 px.

## 2026-12-11 – Prompt erneut kopieren

- **Wer:** Claude Code
- **Was:** Im Steckbrief steht neben „KI-Antwort einfügen“ und „Entwurf einfügen“ der Knopf „Prompt erneut kopieren“. Er kopiert den Erfassungs- bzw. Bewerbungs-Prompt (gleiche Erzeugerfunktion) noch einmal, ohne den Schritt zu ändern. SPEC ergänzt.
- **Warum:** Der Nutzer konnte einen Prompt nach dem ersten Kopieren nicht erneut kopieren, bis er die Antwort eingefügt hatte.
- **Dateien:** public/js/steckbrief.js, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** Chrome mit fiktiver Stelle und abgefangener Zwischenablage: nach dem Kopieren beide Knöpfe sichtbar, zweimal erneut kopiert mit identischem Text, Schritt und Fortschritt unverändert; Erfassungsweg ebenso.

## 2026-12-10 – Viertes Review „Infos über mich“

- **Wer:** Codex (Review)
- **Was:** Technische Commit-Freigabe und drei nicht blockierende Randfälle in der Übergabe dokumentiert.
- **Warum:** Die sechs vorigen Befunde sind mit den ursprünglichen Prüfwerten behoben.
- **Dateien:** docs/HANDOFF.md, docs/AENDERUNGEN.md
- **Geprüft:** 81/81 Tests, Zwei-Tab-Konflikte, vollständiger fremder Text bei der ersten Warnung, Parserfälle, mobile Ansicht und Standardprüfungen.

## 2026-12-10 – Ablauf Bauen/Prüfen ohne Kopieren

- **Wer:** Claude Code
- **Was:** Neue Datei `docs/PRUEFEN.md`: Stichworte des Nutzers („prüf“, „korrigier“, „bau“, „tausch“), Prüfliste, Einstufung WICHTIG/KLEINIGKEIT, Abbruchregel (Freigabe „ja“, wenn nur Kleinigkeiten offen sind), Pflichten von Bauer und Prüfer – gilt in beiden Rollenrichtungen. `docs/HANDOFF.md` hat dafür die festen Abschnitte „Prüfauftrag“ (schreibt der Bauer) und „Letzte Prüfung“ (schreibt der Prüfer). Verweis in `AGENTS.md` unter Rollen.
- **Warum:** Wunsch des Nutzers, Prüfaufträge nicht mehr zwischen den Agents hin- und herkopieren zu müssen.
- **Dateien:** docs/PRUEFEN.md, docs/HANDOFF.md, AGENTS.md
- **Geprüft:** Nur Dokumentation; Abschnitte und Verweise gelesen.

## 2026-12-10 – Dritte Reviewkorrekturen „Infos über mich“

- **Wer:** Claude Code
- **Was:** Speicherkonflikt beim Bearbeiten löst sofort den Feldvergleich aus: ohne Konflikt im selben Feld ein Tipp, sonst Hinweis mit vollständigem fremdem Text (aufklappbar) und Überschreiben beim zweiten Tipp. JSON: weiterer Block nach einem Codeblock wird abgelehnt; Einleitung mit Leerzeile vor dem JSON wird erkannt; `[2024] …` und `[intern] …` bleiben Freitext (gemeinsames Muster `JSON_ANFANG_QUELLE`). Station: Zeilen mit Datum („Seit 09/2024“) und Abkürzungen am Ende („e. V.“) zählen. Satz mit Schlusspunkt und einem Teil ab drei Wörtern bleibt ganz. Eingerückte Rubrikzeile geht vor Fortsetzung.
- **Warum:** Drittes Review von Codex zu Revision 9 (drei wichtige, drei kleine Befunde).
- **Dateien:** public/js/infos.js, public/js/infos-ansicht.js, public/css/stil.css, tests/tests.js, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** 81/81 Logiktests (4 neue). Ansicht mit simuliertem zweitem Fenster: Art-Änderung dort → ein Tipp speichert beide Änderungen; Textkonflikt → erster Tipp zeigt fremden Text vollständig, zweiter überschreibt. Keine Konsolenfehler der App.

## 2026-12-10 – Drittes Review „Infos über mich“

- **Wer:** Codex (Review)
- **Was:** Ergebnisse und offene Korrekturen in der Übergabe festgehalten.
- **Warum:** Getrennte Bearbeitungen bleiben erhalten. Die Erkennung kann weiterhin Teile einer KI-Antwort übergehen oder Tätigkeiten von ihrer Station trennen.
- **Dateien:** docs/HANDOFF.md, docs/AENDERUNGEN.md
- **Geprüft:** 77/77 Logiktests auf dem lokalen Testserver, zwei echte Chrome-Tabs und zusätzliche fiktive Eingaben.

## 2026-12-09 – Zweite Reviewkorrekturen „Infos über mich“

- **Wer:** Claude Code
- **Was:** Bearbeiten schreibt nur die geänderten Felder (`fuehreInfoBearbeitungZusammen`); ändert ein anderes Fenster dasselbe Feld, nennt die App dessen Wert und speichert erst beim erneuten Tipp. JSON-Erkennung neu: nur am Eingabebeginn, im Codeblock oder nach einer klaren Einleitungszeile; erster vollständiger Block per Klammerzählung, ein weiterer Block danach lehnt die Eingabe ab; `{infos: …}` und einfache Anführungszeichen gelten als ungültiges JSON; Beispiel im Satz bleibt Freitext. Station verbindet Zwischenüberschrift und Zeitraum; Sätze sind keine Station, über eine Leerzeile nur mit Zeitangabe. „Python, SQL, Excel.“ wird geteilt; eingerückte Folgezeile nach Rubrikzeile hängt am letzten Eintrag.
- **Warum:** Zweites Review von Codex zu Revision 9 (vier wichtige, zwei kleine Befunde).
- **Dateien:** public/js/infos.js, public/js/infos-ansicht.js, tests/tests.js, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** 77/77 Logiktests (5 neue). Ansicht mit simuliertem zweitem Fenster: Art-Änderung von dort bleibt beim Speichern des Textes erhalten; gleiches Feld zeigt Konflikt mit fremdem Wert, erneutes Speichern überschreibt. Keine Konsolenfehler der App.

## 2026-12-09 – Erneutes Review der Revision 9

- **Wer:** Codex (Review)
- **Was:** Nachprüfung und offene Befunde in der Übergabe dokumentiert.
- **Warum:** Die ursprünglichen Beispiele bestehen. Weitere fiktive Lebenslauftexte und ein Zwei-Tab-Test zeigen noch Fehler.
- **Dateien:** docs/HANDOFF.md, docs/AENDERUNGEN.md
- **Geprüft:** 72/72 Tests im Browser, mobile Trefferflächen, Dublettenanzeige, lokale und tabübergreifende Entwurfsfälle, Grenzwerte und Erkennung.

## 2026-12-09 – Reviewkorrekturen „Infos über mich“

- **Wer:** Claude Code
- **Was:** Offener Bearbeitungsentwurf übersteht Löschen, Speichern und Übernehmen anderer Einträge. 4000-Zeichen-Grenze gilt für den fertigen Eintrag einschließlich Titel, Zeitraum und Ort. JSON wird auch nach einer Einleitung erkannt und streng geprüft (abgeschnittene Antwort, Komma nach dem Block). Kurze Zeilen vor einer Aufzählung gelten als Station und werden jedem Punkt vorangestellt; Rubriken auch vor Tab und mitten im Absatz; Sätze mit Komma bleiben ganz; angezeigte Rubriknamen der App werden erkannt. Dublettenvergleich ignoriert Leerzeichen vor Satzzeichen. Artwechsel in der Vorschau setzt Markierung, Häkchen und Zähler gemeinsam. Häkchen mit 44 × 44 px Tippfläche, Art-Auswahl auch beim Bearbeiten 44 px hoch und 16 px Schrift. Laden prüft Infos wie der Import.
- **Warum:** Review von Codex zu Revision 9 (fünf wichtige, drei kleine Befunde).
- **Dateien:** public/js/infos.js, public/js/infos-ansicht.js, public/js/daten.js, public/js/backup.js, public/css/stil.css, tests/tests.js, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** 72/72 Logiktests (6 neue zu den Befunden). Chrome bei 390 px mit fiktiven Daten: Entwurf nach Löschen und Übernehmen erhalten, zweite Bearbeitung abgewiesen, Löschen des bearbeiteten Eintrags in anderem Fenster gemeldet, Artwechsel mit Dublette, Tippflächen gemessen (Häkchen 44 × 44, Auswahl 44 hoch), ungültige gespeicherte Info sperrt mit Eintragsnummer. Keine Konsolenfehler der App.

## 2026-12-09 – Review „Infos über mich“

- **Wer:** Codex (Review)
- **Was:** Reviewstand und offene Korrekturen in der Übergabe festgehalten.
- **Warum:** Ein speicherbarer Eintrag konnte den eigenen Backup-Import blockieren. Beim Löschen einer anderen Info ging der offene Bearbeitungsentwurf verloren.
- **Dateien:** docs/HANDOFF.md, docs/AENDERUNGEN.md
- **Geprüft:** 66 Logiktests, zusätzliche fiktive Parser- und Backupfälle, zwei Chrome-Tabs, Profil und Mobilansicht.

## 2026-12-09 – Infos über mich (Revision 9)

- **Wer:** Claude Code
- **Was:** Neue Liste `infos` (Art und Text) mit eigener Seite. Die Eingabe erkennt JSON, gegliederten Text (Überschriften, Aufzählungen, „Rubrik: Wert“) und Freitext, zeigt eine Vorschau mit änderbarer Art und Dubletten und speichert erst nach Bestätigung. Lebenslauf-Prompt ohne persönliche Daten. Der Bewerbungs-Prompt enthält die Infos nach Art gruppiert mit der Anweisung, Passendes auszuwählen. Export, Import und Backup-Vergleich enthalten die Infos. Die Suche nach dem JSON-Block ist jetzt eine gemeinsame Funktion für Stellen und Infos. Rollen in `AGENTS.md` getauscht.
- **Warum:** Auftrag des Nutzers: Lebenslauf und Skills einmal erfassen, auch unformatiert, und mit den Stelleninfos zum Bewerbungs-Prompt zusammensetzen.
- **Dateien:** public/js/infos.js (neu), public/js/infos-ansicht.js (neu), public/js/bewerbung.js, public/js/daten.js, public/js/backup.js, public/js/prompts.js, public/js/steckbrief.js, public/js/phase3-ansichten.js, public/js/ansichten.js, public/js/app.js, public/index.html, public/css/stil.css, tests/tests.html, tests/tests.js, docs/SPEC.md, docs/HANDOFF.md, AGENTS.md
- **Geprüft:** 66/66 Logiktests. Chrome bei 390 Pixel Breite mit fiktiven Daten: alle drei Eingabeformate, ungültiges JSON, HTML als Text, Dubletten, Konflikt mit anderem Fenster, Bearbeiten, Löschen, Profil speichern, Bewerbungs-Prompt, Export/Import.

## 2026-12-09 – Kontaktwege mit Quellen und gezielter Übernahme

- **Wer:** Codex
- **Was:** Kontaktfelder und Quellen ergänzt, bestehenden Freitext geschützt. Kontaktaktionen im Steckbrief ergänzt. Die Vorschau lässt widersprechende Angaben einzeln auswählen und blendet gleichwertige Links aus.
- **Warum:** Eine knappe KI-Antwort soll gespeicherte Telefonnummern und Anschriften erhalten.
- **Dateien:** public/js/daten.js, public/js/bewerbung.js, public/js/steckbrief.js, public/js/prompts.js, tests/tests.js, AGENTS.md, docs/SPEC.md, docs/HANDOFF.md
- **Geprüft:** 58 Logiktests. Mobilansicht in Chrome mit fiktivem Altbestand, teilweiser Antwort, neuer Frist und abweichender Nummer mit Quelle.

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
