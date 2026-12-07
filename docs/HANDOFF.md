# Handoff

Stand: 2026-12-07 · Phase 1

## Erledigt
- `docs/SPEC.md`: Datenmodell, Funktionen, Statusübergänge,
  Fälligkeitsregeln, Datenschutz, 24 Testfälle, Abnahmekriterien,
  spätere Erweiterungen.
- `AGENTS.md`, `CLAUDE.md`, `.gitignore`, Git-Repo mit erstem Commit.

## Offen
- Freigabe der SPEC (Datenmodell, Statusübergänge,
  Fälligkeitsregeln).
- Phase 2: Speichern und Schreiben (noch kein App-Code vorhanden).

## Bekannte Probleme / Entscheidungen zur Prüfung
- Safari kann `localStorage` nach 7 Tagen ohne Nutzung löschen
  (siehe SPEC 3). Gegenmaßnahmen sind spezifiziert, Restrisiko bleibt.
