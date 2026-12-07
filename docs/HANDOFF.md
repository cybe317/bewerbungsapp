# Handoff

Stand: 2026-12-07 · Phase 1 abgeschlossen, SPEC Revision 3

## Erledigt
- `docs/SPEC.md`: Datenmodell, Funktionen, Statusübergänge,
  Fälligkeitsregeln, Datenschutz, Testfälle, Abnahmekriterien,
  spätere Erweiterungen.
- `AGENTS.md`, `CLAUDE.md`, `.gitignore`, Git-Repo mit erstem Commit
  (`5320a2e`).
- SPEC am 2026-12-07 freigegeben.
- Projekt nach `~/Documents/Codex/2026-12-07/bewerbungsapp` verschoben;
  Git-Historie mitkopiert (beim ersten Verschieben fehlte `.git`, daher sah
  das Review kein Repository).
- Review-Korrekturen in SPEC Revision 2 eingearbeitet:
  - Phase 2: Stellenliste und Detailansicht zum Wiederöffnen/Bearbeiten.
  - `stelle.url` = getrimmte Eingabe + ggf. `https://`; Normalisierung nur
    zum Vergleich; eigene Stelle beim Bearbeiten vom Duplikatvergleich
    ausgenommen; Standardport nur zum eigenen Schema.
  - Neuer Endstatus „Angebot angenommen“.
  - Nachfassen: Automatik bei Rückgängig/Datumskorrektur; „Neu setzen“ ab
    heute; Nachfassen nicht mehr bei Status Gemerkt.
  - Import: vollständige Prüfregeln (fehlend → Standardwert, ungültig →
    Fehler), Startstatus, Übergänge, Duplikate; `letzterExport` nach
    Import = `exportiertAm`.
  - Speicherfehler und Laden je Phase festgelegt.
  - Sichere Ausgabe (`textContent`, nur http/https als `href`).
  - Datenschutz-Abschnitt auf tatsächliche Datenwege präzisiert.
  - Testfälle mit festem Testtag, Phasenzuordnung, Grenzfällen
    (+7/+8, +3/+4, Ports, Groß-/Kleinschreibung) neu nummeriert (T1a–T30).
- SPEC Revision 3 (auf Wunsch des Nutzers):
  - Endstatus „Nicht weiterverfolgt“ (nur aus Gemerkt); „Zurückgezogen“
    nur noch nach einer Bewerbung.
  - Getrennte Felder `originalanzeigeUrl`, `bewerbungsUrl`, `kontakt`,
    `kontaktQuelleUrl`, `kontaktIstAllgemein` ersetzen `ansprechperson`
    und `bewerbungsweg`; Recherche-Prompt fragt genau diese Felder ab;
    Bewerbungs-Prompt wählt daraus die Anrede.
  - Feld `anschreibenEntwurf` mit „Entwurf kopieren“.
  - Praxistest A1 (echte Stelle über zwei Tage) als Phase-2-Abnahme.
  - Abschnitt 8 „Entscheidungen“ (E1 Recherche manuell, E2 iPhone nur
    Home-Bildschirm-App, E3, E4); automatische Recherche unter
    „Spätere Erweiterungen“.
  - iPhone-Hinweis korrigiert: Home-Bildschirm-Apps ohne 7-Tage-Löschung,
    aber mit eigenem Speicher; Manifest und Banner ab Phase 2.
  - Projekte einheitlich mit drei Angaben.
- `.gitignore` ignoriert alle `*.json` außer unter `public/` und
  `tests/fixtures/`.

## Offen
- Phase 2: Speichern und Schreiben (noch kein App-Code vorhanden).

## Bekannte Probleme / Entscheidungen zur Prüfung
- Daten im Safari-Tab können nach 7 Tagen ohne Nutzung gelöscht werden;
  Home-Bildschirm-App hat getrennten Speicher (SPEC 3, E2). Wird die
  Home-Bildschirm-App gelöscht, ist ihr Speicher weg – nur Export schützt.
- `*.json` unter `public/` wird nicht ignoriert: dort nie Exporte ablegen.
- Zwischenablage unter `file://` je nach Browser nicht verfügbar;
  Ausweichwege sind spezifiziert.
