# Handoff

Stand: 2026-12-09 · Phase 3 auf `origin/main` (26720b3). Revision 7 liegt lokal auf `main` zum Review vor.

## Erledigt

- Reviewkorrekturen vom 09.12.: Für die Anschreiben-Empfehlung sind Titel, Firma und Anzeigentext oder Anforderungen erforderlich. Titellose Stellen zeigen den Pfad. Die Erfassung verwendet ausschließlich JSON. Kontaktart kann unbekannt sein. Eine überholte Vorschau wird beim ersten Konflikt aktualisiert.
- 55/55 Logiktests bestanden. Zwei echte Chrome-Tabs, verspätete Konflikterkennung, ausgefüllter Steckbrief, 390-Pixel-Ansicht und Backup im zweiten Browserprofil geprüft. Unabhängige Nachprüfung vor Commit und iPhone-Test offen.

- Link allein merken, KI-Antwort mit Vorschau übernehmen und Stellen im Steckbrief öffnen. Übersicht und Steckbrief zeigen denselben nächsten Schritt.
- 55 von 55 Logiktests bestanden. In Chrome bei 390 Pixel Breite den Ablauf vom Link bis zur Versandbestätigung mit fiktiven Daten geprüft, einschließlich Duplikat, manueller Eingabe und Abbruch beim Überschreiben.
- Einen mit Phase 3 erzeugten Bestand geladen und bestehende Feldwerte verglichen. Ein Export stellte im zweiten Browserprofil den geprüften Bestand wieder her.
- Reviewkorrekturen vom 08.12.: Detailänderungen werden feldweise übernommen.
  T16e mit echten Chrome-Tabs und fiktiven Daten bestanden. Notiz, Status,
  Nachfasstermin und Automatik blieben nach Konflikt und erneutem Speichern erhalten.
  Recherchevarianten, verständliche Importfehler, Exportkonfliktmeldung und
  Rücklink zur Übersicht umgesetzt. 52/52 Logiktests im Browser bestanden.
- Phase 3 lokal umgesetzt: Statuswechsel, Nachtragen, Korrektur und Rückgängig,
  Termingruppen mit Nachfassen-Aktionen, Backup mit bestätigtem Ersetzen
  und lokale Übernahme der fünf Recherche-Felder.
- Schritt B in Chrome über den lokalen Testserver mit fiktiven Daten geprüft:
  50 Logiktests bestanden. Ein mit den Funktionen von Phase 2 erzeugter Bestand
  blieb beim Laden vollständig erhalten. Statuswechsel und Rückgängig,
  Nachfasstermin, Frist und ein offenes Formular im zweiten Tab geprüft.
  Die heruntergeladene Exportdatei stellte in einem leeren Browserprofil
  denselben Datenbestand wieder her. Importabbruch, fehlerhaftes JSON und
  Wiederherstellung eines beschädigten Speichers geprüft.
- Recherche mit simulierter Zwischenablage einschließlich verweigertem Zugriff,
  manueller Eingabe, Abbrechen und Überschreibbestätigung geprüft.
  Keine fremden HTTP-Anfragen oder JavaScript-Ausnahmen im Browserdurchlauf.
  Phase 3 auf iPhone, in Safari und Firefox sowie per Doppelklick noch ungeprüft.
- Phase 1: SPEC (Revision 3), `AGENTS.md`, `CLAUDE.md`, `.gitignore`,
  Git-Repo; SPEC freigegeben (Details siehe Git-Historie).
- Phase 2 umgesetzt in `public/`:
  - `js/datum.js` – Kalendertage, Prüfung, Anzeigeformat.
  - `js/url.js` – `pruefeUrl`, `normalisiereUrl`, `findeDuplikat`,
    `istSichereUrl`.
  - `js/daten.js` – Felddefinitionen (steuern Standardwerte, Prüfung und
    Formulare), neue Stelle, Profil- und Stellenprüfung.
  - `js/prompts.js` – Bewerbungs- und Recherche-Prompt inkl. Warnungen und
    Anrede-Regel.
  - `js/speicher.js` – Laden/Speichern, Schreibfehler, beschädigte Daten,
    Modus ohne `localStorage`.
  - `js/ansichten.js`, `js/app.js` – Neue Stelle (mit „Aus
    Zwischenablage einfügen“), Stellenliste, Detailansicht mit
    Recherche-Feldern, Anschreiben-Entwurf, Checkliste, Prompt-Vorschau,
    Profil mit Projekten, Textbausteine, Rückfrage bei ungespeicherten
    Änderungen, Hinweis-Banner (Safari-Tab, Speicher nicht verfügbar,
    beschädigte Daten).
  - `manifest.webmanifest`, `icons/` (180/192/512 px), iOS-Meta-Tags,
    Content-Security-Policy.
- `tests/tests.html` + `tests/tests.js`: Tests der reinen Logik, alle
  bestanden (Browser, lokal über `python3 -m http.server` aus dem
  Projektordner, dann `/tests/tests.html`).
- Im Browser geprüft (nur fiktive Daten): T1a, T2, T4, T5, T8, T8b, T9,
  T10, T10b (Zwischenablage verweigert → Markieren), T10c, T11, T11b
  (HTML-Titel wird wörtlich angezeigt), T11c (Schreibfehler), T11d (nur
  eigene Dateien geladen, keine Konsolenfehler).
- SPEC 2.4 ergänzt: Fließtext-Absätze im Prompt stehen in einer Zeile.
- Review Phase 2 (Codex) eingearbeitet, SPEC Revision 4:
  - KRITISCH behoben: Zwei Fenster/Tabs überschreiben sich nicht mehr.
    Vor jedem Schreiben wird der Speicherinhalt mit dem zuletzt bekannten
    Rohtext verglichen; bei Abweichung wird nichts geschrieben, der neue
    Stand übernommen, die Eingabe bleibt; erneutes Speichern wendet sie
    auf den neuen Stand an. Zusätzlich `storage`-Ereignis: anderer Tab
    übernimmt den neuen Stand sofort, wenn dort nichts Ungespeichertes
    offen ist. Regressionstest T11f (Prüfstelle 73 + Semester 4).
  - Ladeprüfung: falsche Typen/Formatversion → Modus „beschädigt“
    (gesperrt, Rohdaten kopierbar); Standardwerte nur für fehlende Felder.
  - Ohne `localStorage`: jede Bestätigung mit „nur für diese Sitzung
    übernommen …“.
  - Link-Regeln: Schema nur am Anfang, fremde Schemata ungültig, Host ohne
    Punkt nur mit Schema (SPEC 2.1, T3/T3b).
  - `.gitignore`: Export-Namen als letzte Regel in jeder Ordnertiefe.
  - SPEC: Feld `nachfassenAutomatisch` (Herkunft statt Wertvergleich,
    T16c/T16d), verbindliche Statusreihenfolge (`STATUSWERTE` im Code),
    T10c mit drei Recherche-Links, A1 nennt die Datenwege ehrlich.
- 37 Logiktests bestanden; im Browser mit zwei Tabs geprüft (Konflikt,
  automatische Übernahme, beschädigte Daten gesperrt).
- Zweites Review (Codex, „Commit-Freigabe: nein“) eingearbeitet, SPEC
  Revision 5:
  - KRITISCH behoben: Vergleich und Schreiben laufen unter einer Sperre
    über alle Tabs (Web Locks, `navigator.locks`); `aendere` ist dadurch
    asynchron. Regressionstest T11i (überlappend) plus Kontrolltest, der
    ohne gemeinsame Sperre den alten Datenverlust nachstellt.
  - „Neue Stelle“ gilt beim Tippen und nach „Aus Zwischenablage einfügen“
    als ungespeichert; ein fremdes Speichern leert das Formular nicht mehr
    (T11j).
  - Anderen Textbaustein löschen entfernt nur dessen Eintrag; der offene
    Entwurf bleibt (T11k).
  - Anschreiben-Entwurf wächst beim Öffnen und Tippen mit (T11l).
  - Doppeltipp auf Speichern wird ignoriert, solange gespeichert wird.
- 40 Logiktests bestanden. Im Browser mit zwei Tabs geprüft (fiktive
  Daten): T11j (getippt und eingefügt), echte Sperre (Tab B hält sie
  1,5 s, Tab A wartet, beide Änderungen bleiben), T11k, T11l; keine
  Konsolenfehler.
- Drittes Review (Codex, „Commit-Freigabe: nein“) eingearbeitet:
  - Während des Speicherns (auch beim Warten auf die Sperre) sind Ansicht
    und Navigation `inert`; ab 0,5 s Wartehinweis; Zurück-Geste wird in
    der Zeit abgefangen. Fokus kehrt danach zurück.
  - Textbaustein: Ziel-ID wird beim Absenden festgehalten.
  - Im Browser mit gehaltener Sperre geprüft: T11m (Tippen und
    Navigation blockiert, „Erster Titel“ gespeichert, nichts still
    verworfen), T11n (B auch bei per Skript erzwungenem Öffnen
    unverändert). 40 Logiktests bestanden.
- Laut Codex startet die App per Doppelklick (`file://`) in Chrome mit
  verfügbaren Web Locks und speichert.
- Viertes Review umgesetzt: Jeder Schreibversuch vergleicht unter der Sperre
  mit dem Rohstand beim Absenden. Während des Wartens baut ein fremdes
  Speicherereignis das Formular nicht neu auf. Nach erfolgreichem Speichern
  erhält das entsprechende Feld im neu aufgebauten Formular den Fokus.
- 41 von 41 Logiktests im lokalen Chrome bestanden. T11o mit zwei Tabs
  und fiktiven Daten geprüft: fremder Studiengang bleibt nach dem Konflikt
  erhalten; Fokus nach Konflikt und erneutem Speichern im Semesterfeld.
- Abschlusstest vor dem Push (2026-12-08, Claude Code, nur fiktive Daten):
  41/41 Logiktests; Durchlauf Neue Stelle (HTML-Titel wörtlich,
  Pflichtfeld, Duplikat), Detail (Link-Prüfung, Recherche-Felder,
  Entwurf), Checkliste, beide Prompts, Profil mit Projekt, Textbaustein,
  Neuladen; T11o mit zwei Tabs bestätigt; nur eigene Dateien geladen.
  `public/` enthält nur App-Dateien (13 Dateien, keine JSON-Datei, keine
  externen Adressen, keine persönlichen Daten).

- Veröffentlichung (2026-12-08):
  - `phase-2` in `main` gemergt (Fast-Forward); Workflow
    `.github/workflows/pages.yml` lädt nur `public/` hoch und
    veröffentlicht es (Umgebung `github-pages`).
  - Historie vor dem Push bereinigt: Vorname in `docs/HANDOFF.md` neutral
    ersetzt, Autor-E-Mail auf `cybe317@example.invalid` umgeschrieben;
    `user.email` dieses Repos entsprechend gesetzt.
  - `main` nach `https://github.com/cybe317/bewerbungsapp.git` gepusht
    (ohne Force). Erster Lauf scheiterte, weil Pages noch nicht auf
    „GitHub Actions“ stand; nach dem Umstellen lief der Neustart durch.
  - Live geprüft: nur Dateien aus `public/` erreichbar (docs/, tests/,
    AGENTS.md → 404), ausgelieferte Dateien identisch mit dem Repo,
    fiktive Stelle speicherbar, keine fremden Anfragen, keine
    Konsolenfehler; Testdaten gelöscht.

## Offen
- Datei-Download und Übergabe an den Mac in der iPhone-Home-Bildschirm-App praktisch prüfen.
- **Praxistest A1** auf dem iPhone (Home-Bildschirm-App, echte Stelle über
  zwei Tage) – nur der Nutzer selbst; hier nur „bestanden/nicht bestanden“ vermerken.
- T11e (Home-Bildschirm-Banner/Start) und „15 Sekunden“ nur auf echtem
  iPhone prüfbar.
- Review gegen SPEC Revision 7 vor dem Commit. Auf einem echten iPhone stehen insbesondere Zwischenablage, Wechsel zum Chat und Rückkehr zur App aus.
- Optional: Actions im Workflow auf Node-24-Versionen anheben (GitHub
  warnt, dass `checkout@v4`, `deploy-pages@v4`, `upload-artifact@v4` noch
  Node 20 nutzen; läuft derzeit trotzdem).

## Bekannte Probleme / Hinweise
- iPhone: https://cybe317.github.io/bewerbungsapp/ in Safari öffnen und
  „Zum Home-Bildschirm“ wählen; mit einer lokalen Datei geht das nicht.
- Das Repo ist öffentlich: Code, SPEC und HANDOFF sind für alle lesbar.
  Persönliche Daten liegen nur lokal im Browser.
- Start per Doppelklick (`file://`): in Chrome laut Codex funktionsfähig;
  andere Browser ungeprüft.
- Projekt ohne Namen: Die App zeigt einen Fehler am Feld, statt das
  Projekt stillschweigend zu verwerfen (damit keine Eingabe verloren geht).
- Daten im Safari-Tab können nach 7 Tagen ohne Nutzung gelöscht werden;
  Home-Bildschirm-App hat getrennten Speicher (SPEC 3, E2).
- `*.json` unter `public/` wird nicht ignoriert (Vorgabe des Nutzers); nur
  Export-Namen sind dort ausgeschlossen. Das Review empfiehlt, unter
  `public/` nur konkret benötigte JSON-Dateien freizugeben – offen zur
  Entscheidung. Derzeit braucht die App dort keine JSON-Datei.
- Sperre über Fenster nur mit Web Locks (Safari ab 15.4, Chrome, Firefox
  aktuell); ohne sie schützt die App nur innerhalb eines Fensters.
  `file://` in Chrome: laut Codex verfügbar; Safari/Firefox ungeprüft.
- `inert` gibt es ab Safari 15.5; in älteren Browsern bleibt nur der
  Schutz gegen Doppeltipp.
- Nach einem Konflikt schreibt die Detailansicht nur tatsächlich bearbeitete Felder. Beim Profil gilt nach der Warnung der gesamte Formularstand.
