# Bauen und Prüfen – Ablauf zwischen den Agents

Diese Datei ersetzt das Hin- und Herkopieren von Prompts. Der Nutzer
schreibt nur ein kurzes Stichwort, der Agent liest alles Weitere hier und
in `docs/HANDOFF.md`.

Wer baut und wer prüft, steht in `AGENTS.md` unter **Rollen**. Die Regeln
unten gelten für beide Richtungen: Claude Code baut und Codex prüft, oder
umgekehrt.

## Stichworte des Nutzers

| Der Nutzer schreibt | Der Agent tut |
|---|---|
| **„prüf“**, „review“ | Als **Prüfer** den Abschnitt „Prüfauftrag“ in `docs/HANDOFF.md` abarbeiten (siehe unten). |
| **„korrigier“**, „fix“ | Als **Bauer** alle Befunde aus „Letzte Prüfung“ in `docs/HANDOFF.md` beheben (siehe unten). |
| **„bau“** + Wunsch | Als **Bauer** den Wunsch umsetzen; vorher bei Bedarf die SPEC ergänzen und das Okay des Nutzers einholen. |
| **„tausch“** | Rollen in `AGENTS.md` tauschen, Eintrag in `docs/AENDERUNGEN.md`. |

Passt das Stichwort nicht zur eigenen Rolle (z. B. „prüf“ an den Bauer),
kurz nachfragen statt raten.

## Prüfer

1. Lesen: `docs/HANDOFF.md` (Abschnitte „Prüfauftrag“ und „Letzte
   Prüfung“), den obersten Eintrag in `docs/AENDERUNGEN.md` und die dort
   genannten Abschnitte von `docs/SPEC.md`. `git status` und `git diff`
   zeigen, was sich geändert hat.
2. Prüfen:
   - Jeden Punkt des Prüfauftrags, bei Korrekturrunden zuerst die
     Prüffälle der letzten Prüfung erneut.
   - Logiktests: `python3 -m http.server 8765 --bind 127.0.0.1` im
     Projektordner, dann `http://127.0.0.1:8765/tests/tests.html`. Alle
     müssen bestehen. Nach Codeänderungen den Browser-Cache umgehen
     (Datei neu laden oder neuer Query-Parameter).
   - Die App unter `http://127.0.0.1:8765/public/index.html` bei 390 px
     Breite, betroffene Abläufe mit fiktiven Daten durchspielen.
     Tippflächen mindestens 44 × 44 px, Eingabeschrift mindestens 16 px.
   - Bei Speicherthemen: zwei echte Tabs mit demselben Speicher.
   - Konsole ohne Fehler der App, keine Netzwerkanfragen außer an
     `127.0.0.1`.
   - Standardprüfungen:
     - `git diff --check`
     - `grep -nE "innerHTML|fetch\(|XMLHttpRequest|WebSocket|sendBeacon" public/js/*.js` – keine Treffer
     - keine echten Namen, persönlichen Daten oder Export-Dateien im
       Projektordner (`git status --short --ignored`)
3. Einstufen:
   - **WICHTIG**: tritt bei realistischer Nutzung auf und führt zu
     Datenverlust, falschen Daten im Bewerbungs-Prompt, Sicherheits- oder
     Datenschutzproblem oder Widerspruch zur SPEC.
   - **KLEINIGKEIT**: Randfall der Texterkennung, Bedienkomfort,
     Formulierung. Blockiert den Commit nicht.
4. Ergebnis eintragen (keine Antwort zum Kopieren nötig):
   - `docs/HANDOFF.md`, Abschnitt **„Letzte Prüfung“** vollständig
     ersetzen: Datum, Prüfer, geprüfter Stand, Tabelle (Schweregrad,
     Datei/Abschnitt, Befund mit Prüfwert, Korrekturvorschlag),
     „Selbst getestet“, „Nicht getestet“ und
     **„Commit-Freigabe: ja / nein / nach Korrekturen“**.
   - Eintrag in `docs/AENDERUNGEN.md`.
   - Dem Nutzer kurz antworten: Freigabe, Zahl der Befunde je
     Schweregrad, die wichtigen in je einem Satz.
5. **Freigabe „ja“**, wenn nur noch Kleinigkeiten offen sind. Diese
   wandern nach „Offen“ in `docs/HANDOFF.md`. So endet die Schleife.

## Bauer

1. Lesen: „Letzte Prüfung“ in `docs/HANDOFF.md`, dann den betroffenen
   Code.
2. Jeden Befund beheben oder begründet ablehnen (bei Ablehnung in der
   Antwort an den Nutzer sagen, warum). Zu jedem Befund einen Logiktest,
   wo die Logik testbar ist.
3. Tests im Browser ausführen, betroffene Abläufe bei 390 px prüfen,
   Standardprüfungen wie beim Prüfer.
4. SPEC anpassen, wenn sich Regeln ändern.
5. Eintragen:
   - `docs/HANDOFF.md`, Abschnitt **„Prüfauftrag“** vollständig ersetzen:
     Stand, was sich geändert hat, welche Prüffälle erneut laufen sollen,
     worauf besonders zu achten ist, Zahl der Logiktests.
   - In „Letzte Prüfung“ jeden Befund mit „erledigt“ oder „abgelehnt:
     Grund“ markieren.
   - Eintrag in `docs/AENDERUNGEN.md`.
6. Dem Nutzer kurz antworten: was behoben ist, was nicht getestet ist.
   Der Nutzer schreibt dann dem Prüfer nur noch „prüf“.

## Für beide

- Nur fiktive Testdaten (z. B. „Beispiel GmbH“). Testdaten im Browser
  danach löschen, Testserver beenden.
- Nichts committen oder pushen ohne ausdrückliche Bitte des Nutzers
  (`AGENTS.md`, Freigaben).
- Commit erst nach „Commit-Freigabe: ja“ und Okay des Nutzers.
