# Bewerbungs-App – Spezifikation

Stand: 2026-12-07 · Phase 1 (Spezifikation und Fundament)

Eine rein statische Web-App für die Werkstudentensuche: Stellen schnell
speichern, Bewerbungen mit Prompts für Claude/ChatGPT vorbereiten und den
Bewerbungsstand mit wenigen Tipps erfassen.

## 0. Rahmen

| Thema | Festlegung |
|---|---|
| Tech-Stack | HTML, CSS, JavaScript. Keine Frameworks, kein Build-Schritt, kein Server, kein Backend, keine API-Schlüssel. |
| Veröffentlichung | Später GitHub Pages, nur der Ordner `public/`. |
| Speicher | `localStorage` des Browsers, ein Schlüssel `bewerbungsApp.daten.v1`. |
| Skripte | Klassische `<script defer>`-Dateien, **keine ES-Module**, damit die App auch per Doppelklick (`file://`) ohne lokalen Server läuft. |
| Zielgeräte | iPhone (Safari) zuerst, Desktop-Browser zweitens. Bedienbar mit dem Daumen, Tippziele ≥ 44 px. |
| Sprache | Oberfläche und Code-Bezeichner deutsch. |

### Phasen

| Phase | Inhalt |
|---|---|
| 1 | Spezifikation und Fundament (dieses Dokument, Repo-Regeln) |
| 2 | Speichern und Schreiben: Stelle erfassen, Duplikaterkennung, Profil, beide Prompts mit Vorschau, Checkliste, Textbausteine |
| 3 | Status, Übersicht und Backup → **Version 1 fertig** |
| später | siehe Abschnitt 7 „Spätere Erweiterungen“ |

---

## 1. Datenmodell

### 1.1 Konventionen

- **Datum** (`Datum`): Zeichenkette `JJJJ-MM-TT` (z. B. `2026-12-07`), immer
  als lokaler Kalendertag ohne Uhrzeit und ohne Zeitzone.
- **Zeitstempel** (`Zeitstempel`): ISO-8601 mit Uhrzeit (`new Date().toISOString()`),
  nur für technische Metadaten.
- **ID**: `crypto.randomUUID()`; Fallback, falls nicht vorhanden:
  Zeitstempel + Zufallszahl als Zeichenkette.
- Leere optionale Textfelder werden als `""` gespeichert, leere optionale
  Datums- und Zahlenfelder als `null`. Texte werden beim Speichern an den
  Rändern getrimmt.

### 1.2 Gesamtstruktur im Speicher

```js
{
  formatVersion: 1,
  profil: Profil,
  stellen: Stelle[],
  textbausteine: Textbaustein[],
  einstellungen: {
    letzterExport: Zeitstempel | null
  }
}
```

### 1.3 Profil (genau eines)

| Feld | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `studiengang` | Text | optional | z. B. „B.Sc. Wirtschaftsinformatik“ |
| `semester` | Zahl (1–30) \| null | optional | aktuelles Fachsemester |
| `kenntnisse` | Text | optional | Freitext, eine Kenntnis pro Zeile oder kommagetrennt |
| `wunschStunden` | Zahl (1–40) \| null | optional | gewünschte Wochenstunden |
| `projekte` | Projekt[] | optional (leere Liste) | Belege für Fähigkeiten |

**Projekt**

| Feld | Typ | Pflicht |
|---|---|---|
| `name` | Text | Pflicht (ein Projekt ohne Namen wird nicht gespeichert) |
| `wasIchGemachtHabe` | Text | optional |
| `welcheFaehigkeitDasBelegt` | Text | optional |

Das Profil darf vollständig leer sein. Alle Profilfelder sind optional, weil
die App auch ohne Profil sofort nutzbar sein soll.

### 1.4 Stelle

| Feld | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `id` | Text (UUID) | **Pflicht**, automatisch | |
| `url` | Text (http/https-URL) | **Pflicht** | Link zur Anzeige, so gespeichert wie eingegeben (getrimmt) |
| `titel` | Text | **Pflicht** | Stellentitel |
| `firma` | Text | **Pflicht** | Firmenname |
| `anzeigentext` | Text | optional | eingefügter Text der Anzeige |
| `stunden` | Text | optional | Freitext, z. B. „15–20 h/Woche“ |
| `einstieg` | Text | optional | Freitext, z. B. „ab sofort“, „01.03.2027“ |
| `veroeffentlichtAm` | Datum \| null | optional | |
| `bewerbungsfrist` | Datum \| null | optional | |
| `nachfassenAm` | Datum \| null | optional | nächster Nachfasstermin |
| `ansprechperson` | Text | optional | Name, ggf. mit Quelle |
| `bewerbungsweg` | Text | optional | z. B. „Portal“, „E-Mail an …“, ggf. mit Quelle |
| `motivation` | Text | optional | warum diese Stelle (fließt in den Prompt) |
| `notizen` | Text | optional | |
| `learnings` | Text | optional | was ich aus dem Prozess mitnehme |
| `checkliste` | Checkliste | **Pflicht**, automatisch | |
| `statusVerlauf` | StatusEintrag[] | **Pflicht**, automatisch, mind. 1 Eintrag | |

**Checkliste** (feste Punkte, alle beim Anlegen `false`)

```js
{ lebenslaufAktuell: false, anschreibenAngepasst: false, unterlagenAngehaengt: false }
```

**StatusEintrag**

| Feld | Typ | Pflicht |
|---|---|---|
| `status` | einer der Statuswerte aus 2.6 | Pflicht |
| `datum` | Datum | Pflicht |

- Beim Anlegen: `statusVerlauf = [{ status: "gemerkt", datum: heute }]`.
- Der Verlauf ist immer aufsteigend nach `datum` sortiert; bei gleichem Datum
  bleibt die Eingabereihenfolge erhalten.
- **Aktueller Status** = `status` des letzten Eintrags. Er wird nie separat
  gespeichert (keine doppelte Wahrheit).

### 1.5 Textbaustein

| Feld | Typ | Pflicht |
|---|---|---|
| `id` | Text (UUID) | Pflicht, automatisch |
| `titel` | Text | Pflicht |
| `text` | Text | Pflicht |

---

## 2. Funktionen

### 2.1 Stelle in ca. 15 Sekunden speichern

- Formular „Neue Stelle“ zeigt **nur** die Pflichtfelder `url`, `titel`,
  `firma` und den Button **„Speichern“**. Alles andere wird später in der
  Detailansicht ergänzt.
- Button **„Aus Zwischenablage einfügen“** neben dem Link-Feld:
  liest per `navigator.clipboard.readText()` (nur auf Tipp) und setzt den
  Text in das Feld `url`. Schlägt das Lesen fehl (Berechtigung verweigert,
  Browser unterstützt es nicht, `file://`), erscheint der Hinweis „Bitte
  Link manuell einfügen“ und der Fokus springt ins Link-Feld.
- Validierung beim Speichern:
  - leere Pflichtfelder → Fehlermeldung direkt am Feld, nichts wird gespeichert;
  - `url` ohne Schema (z. B. `firma.de/jobs/1`) → `https://` wird ergänzt;
  - `url` nicht als http/https-URL lesbar → Fehlermeldung „Kein gültiger Link“.
- Neue Stellen starten mit Status **Gemerkt** (Datum: heute).
- Nach dem Speichern: kurze Bestätigung, Formular leert sich, Link
  „Details ergänzen“ öffnet die neue Stelle.

### 2.2 Duplikaterkennung

Vor dem Speichern wird die normalisierte URL mit den normalisierten URLs aller
vorhandenen Stellen verglichen. Gespeichert wird weiterhin die Original-URL.

**Normalisierung** (`normalisiereUrl`):

1. Leerzeichen am Rand entfernen; fehlt das Schema, `https://` voranstellen.
2. Mit `new URL()` parsen. Nicht parsebar oder nicht http/https → keine
   Normalisierung möglich, Eingabe ungültig.
3. Schema ignorieren: `http` und `https` gelten als gleich.
4. Domain in Kleinbuchstaben, führendes `www.` entfernen, Standard-Port
   (80/443) entfernen.
5. Fragment (`#…`) entfernen.
6. Tracking-Parameter entfernen (Vergleich ohne Groß-/Kleinschreibung):
   alle mit Präfix `utm_` sowie `gclid`, `gbraid`, `wbraid`, `fbclid`,
   `msclkid`, `yclid`, `mc_cid`, `mc_eid`, `_hsenc`, `_hsmi`, `igshid`,
   `ref`, `refid`, `trk`, `trkinfo`, `trackingid`, `from`.
7. Verbleibende Parameter nach Namen sortieren.
8. Pfad: Schrägstrich am Ende entfernen (außer beim reinen `/`).
   Groß-/Kleinschreibung im Pfad bleibt erhalten.

**Treffer:** Es wird nicht gespeichert. Hinweis „Diese Stelle hast du schon
gespeichert:“ mit Link zum vorhandenen Eintrag („Titel – Firma, Status“).

### 2.3 Profil

- Eigene Ansicht „Profil“, einmal ausfüllen, jederzeit bearbeiten.
- Projekte: hinzufügen, bearbeiten, löschen (Löschen mit Rückfrage),
  Reihenfolge = Eingabereihenfolge.
- Speichern per Button; ungespeicherte Änderungen beim Verlassen → Rückfrage.

### 2.4 Prompts mit Vorschau

Beide Prompt-Buttons öffnen zuerst eine **Vorschau**: ein schreibgeschütztes
Textfeld mit exakt dem Text, der kopiert wird (dieselbe Funktion erzeugt
Vorschau und Kopiertext). Darunter der Button **„Kopieren“**. Kopiert wird
nur auf diesen Tipp (`navigator.clipboard.writeText`); Erfolg → „Kopiert“,
Fehler → Hinweis „Text markieren und manuell kopieren“, Textfeld wird
vollständig markiert.

Leere Felder erscheinen im Prompt als `(keine Angabe)`. Über der Vorschau
stehen Warnungen, wenn wichtige Angaben fehlen; das Kopieren bleibt trotzdem
möglich.

#### 2.4.1 „Bewerbungs-Prompt kopieren“

Inhalt: Profil (alle Felder inkl. Projekte), Stellentitel, Firma,
Anzeigentext, Motivation. Aufbau:

```
Du hilfst mir bei einer Bewerbung als Werkstudent:in.
Nutze ausschließlich die Angaben unten. Erfinde keine Erfahrungen,
Kenntnisse, Noten oder Projekte. Wenn etwas fehlt, benenne es als Lücke
oder offene Frage, statt es zu ergänzen.

## Stelle
Titel: …
Firma: …
Anzeigentext:
…

## Mein Profil
Studiengang: …
Semester: …
Gewünschte Wochenstunden: …
Kenntnisse: …
Projekte:
1. Name: … | Was ich gemacht habe: … | Belegt: …

## Meine Motivation für diese Stelle
…

## Aufgaben
1. Anforderungsabgleich: Liste jede Anforderung der Anzeige und ordne ihr
   konkrete Belege aus meinen Projekten oder Kenntnissen zu (mit
   Projektname). Kennzeichne: erfüllt / teilweise / nicht belegt.
2. Lücken: Welche Anforderungen kann ich nicht belegen? Wie gehe ich
   ehrlich damit um?
3. Offene Fragen: Was solltest du von mir wissen, um besser zu helfen?
   Was sollte ich die Firma fragen?
4. Anschreiben-Entwurf: Deutsch, max. eine Seite, nur auf Basis meiner
   Angaben. Markiere Stellen, an denen ich etwas ergänzen muss, mit [ERGÄNZEN].
```

Warnungen: „Profil ist leer“, „Keine Projekte im Profil“, „Kein Anzeigentext“,
„Keine Motivation“.

#### 2.4.2 „Recherche-Prompt kopieren“

Inhalt: **nur** Link, Firma und Titel (keine Profildaten). Aufbau:

```
Bitte recherchiere mit Websuche zu folgender Stellenanzeige:
Titel: …
Firma: …
Link: …

1. Finde die Originalanzeige auf der offiziellen Website der Firma
   (Karriereseite). Nenne den direkten Link oder schreibe „nicht gefunden“.
2. Nenne die offizielle Ansprechperson für diese Stelle (Name, Funktion)
   und/oder den offiziellen Bewerbungsweg (Portal, E-Mail-Adresse).
3. Gib für jede Angabe die Quelle (URL) an. Verwende nur offizielle
   Firmenquellen oder die Anzeige selbst. Rate nicht; wenn du nichts
   Belastbares findest, schreibe das.
```

Das Ergebnis trägt der Nutzer von Hand in `ansprechperson` und
`bewerbungsweg` ein. Die App liest keine Antwort ein.

### 2.5 Checkliste und Textbausteine

- Checkliste in der Detailansicht jeder Stelle: drei Kästchen
  „Lebenslauf aktuell“, „Anschreiben angepasst“, „Unterlagen angehängt“.
  Jeder Tipp speichert sofort.
- Textbausteine: eigene Ansicht; anlegen, bearbeiten, löschen (mit
  Rückfrage), Button „Kopieren“ je Baustein (nur auf Tipp).

### 2.6 Status

**Statuswerte** (gespeicherter Wert → Anzeige):

| Wert | Anzeige | Art |
|---|---|---|
| `gemerkt` | Gemerkt | offen |
| `beworben` | Beworben | offen |
| `eingeladen` | Eingeladen | offen |
| `gespraechGefuehrt` | Gespräch geführt | offen |
| `angebot` | Angebot | offen |
| `keineAntwort` | Keine Antwort | offen |
| `abgelehnt` | Abgelehnt | **Endstatus** |
| `zurueckgezogen` | Zurückgezogen | **Endstatus** |

**Erlaubte Übergänge** (fett = großer Button „häufigste nächste Aktion“,
die übrigen über „Anderer Status …“ auswählbar):

| Von | Nach |
|---|---|
| Gemerkt | **Beworben**, Zurückgezogen |
| Beworben | **Eingeladen**, Abgelehnt, Keine Antwort, Zurückgezogen |
| Keine Antwort | **Eingeladen**, Abgelehnt, Zurückgezogen |
| Eingeladen | **Gespräch geführt**, Abgelehnt, Zurückgezogen |
| Gespräch geführt | **Angebot**, Eingeladen (weitere Runde), Abgelehnt, Keine Antwort, Zurückgezogen |
| Angebot | Zurückgezogen (Angebot abgelehnt) – kein großer Button |
| Abgelehnt | – (Endstatus) |
| Zurückgezogen | – (Endstatus) |

Ein Wechsel auf denselben Status ist nicht möglich.

**Datum eines Wechsels**

- Standard: heute. Vor dem Bestätigen kann ein anderes Datum gewählt werden
  („nachtragen“).
- Erlaubt: Datum ≥ Datum des bisher letzten Eintrags und ≤ heute.
  Sonst Fehlermeldung, nichts wird gespeichert.
- **Korrigieren:** Im Verlauf kann das Datum jedes Eintrags geändert werden.
  Regel: nicht in der Zukunft, nicht vor dem vorherigen und nicht nach dem
  nächsten Eintrag (Reihenfolge bleibt erhalten).
- **Rückgängig:** Der letzte Eintrag kann gelöscht werden (mit Rückfrage),
  solange danach mindestens ein Eintrag bleibt. Damit lassen sich
  Fehl-Tipps und auch Endstatus korrigieren.

**Nachfassen-Vorschlag:** Beim Wechsel auf „Beworben“ wird `nachfassenAm`
auf Wechseldatum + 14 Tage gesetzt, **nur wenn** es leer ist. Der Wert ist
danach frei änderbar.

### 2.7 Übersicht

**Oberer Bereich „Termine“** – zwei Arten von Terminen:

| Termin | Berücksichtigt bei Status | Fällig | Bald |
|---|---|---|---|
| `bewerbungsfrist` | nur **Gemerkt** | Frist ≤ heute | heute < Frist ≤ heute + 7 Tage |
| `nachfassenAm` | alle **offenen** Status (nicht Abgelehnt, nicht Zurückgezogen) | Termin ≤ heute | heute < Termin ≤ heute + 3 Tage |

- Vergleich immer als lokale Kalendertage (keine Uhrzeit).
- „Fällig“ steht vor „Bald“, innerhalb jeweils aufsteigend nach Datum.
- Anzeige je Termin: Art, Titel – Firma, Datum und relative Angabe
  („heute“, „seit 3 Tagen“, „in 2 Tagen“). Eine abgelaufene Bewerbungsfrist
  heißt „Frist abgelaufen“ und bleibt sichtbar, bis Status oder Frist sich
  ändert.
- Nachfasstermin direkt in der Übersicht:
  - **„Erledigt“** (abhaken) → `nachfassenAm = null`;
  - **„Neu setzen“** → Schnellwahl „+7 Tage“, „+14 Tage“ oder Datum wählen.
- Keine Termine → „Keine fälligen Termine“.

**Unterer Bereich „Stellen nach Status“**: Gruppen in der Reihenfolge der
Statustabelle (Gemerkt, Beworben, Eingeladen, Gespräch geführt, Angebot,
Keine Antwort, Abgelehnt, Zurückgezogen), jeweils mit Anzahl. Innerhalb einer
Gruppe absteigend nach Datum des letzten Statuswechsels. Endstatus-Gruppen
sind standardmäßig eingeklappt. Leere Gruppen werden ausgeblendet.

### 2.8 Backup

**Export**

- Button „Alle Daten exportieren“ → Datei `bewerbungen-export-JJJJ-MM-TT.json`.
- Format:

  ```js
  { app: "bewerbungs-app", formatVersion: 1, exportiertAm: Zeitstempel,
    daten: { profil, stellen, textbausteine } }
  ```

- Nach dem Export: `einstellungen.letzterExport = jetzt`.
- Anzeige: „Letzter Export vor X Tagen“ / „Letzter Export heute“ /
  „Noch nie exportiert“. Hervorgehoben, wenn noch nie oder vor mehr als
  14 Tagen exportiert wurde und mindestens eine Stelle existiert.

**Import**

1. Datei wählen (`<input type="file" accept=".json,application/json">`).
2. Prüfung (`pruefeImport`), bei jedem Fehler Abbruch mit verständlicher
   Meldung und **ohne** Änderung der vorhandenen Daten:
   - gültiges JSON, `app === "bewerbungs-app"`;
   - `formatVersion` ist eine bekannte Version (aktuell nur 1);
   - `daten.profil` Objekt, `daten.stellen` und `daten.textbausteine` Listen;
   - jede Stelle: `id`, `url`, `titel`, `firma` nicht leer; `id` eindeutig;
     `statusVerlauf` nicht leer, nur bekannte Statuswerte, gültige Daten
     `JJJJ-MM-TT`, aufsteigend sortiert; Datumsfelder `null` oder gültig;
   - jeder Textbaustein: `id`, `titel`, `text` vorhanden.
3. **Zusammenfassung** vor dem Ersetzen: Exportdatum, Anzahl Stellen
   (davon je Status), Anzahl Textbausteine, Profil vorhanden ja/nein –
   gegenübergestellt mit den aktuellen Daten. Warnung: „Deine aktuellen
   Daten werden vollständig ersetzt. Exportiere sie vorher, wenn du sie
   behalten willst.“
4. Erst „Ersetzen“ überschreibt alles. „Abbrechen“ ändert nichts.
   Version 1 kennt kein Zusammenführen.

Fehlende optionale Felder in einer Importdatei werden mit Standardwerten
ergänzt (`""`, `null`, Checkliste `false`).

### 2.9 Speicherfehler

Schlägt das Schreiben in `localStorage` fehl (z. B. Speicher voll, privater
Modus), zeigt die App „Speichern fehlgeschlagen – bitte exportieren“ und
behält die Eingabe im Formular.

---

## 3. Datenfluss und Datenschutz

- **Alle Daten bleiben lokal im Browser** (`localStorage`). Kein Server,
  kein Backend, keine Konten.
- **Die App sendet nichts** an irgendeinen Dienst: keine `fetch`/XHR-Aufrufe,
  keine Analyse- oder Tracking-Skripte, keine extern geladenen Schriften,
  Bilder oder Bibliotheken (kein CDN). Absicherung per
  Content-Security-Policy im `<head>`:
  `default-src 'self'; connect-src 'none'; img-src 'self' data:; form-action 'none'; base-uri 'none'`.
- **Zwischenablage nur auf Tipp:** Lesen nur über „Aus Zwischenablage
  einfügen“, Schreiben nur über „Kopieren“-Buttons. Kein automatisches
  Kopieren oder Einfügen.
- **Prompts:** Die App überträgt nichts an Claude/ChatGPT. Erst wenn ich den
  kopierten Text selbst dort einfüge, verlassen Daten das Gerät. Die
  Vorschau des Bewerbungs-Prompts weist darauf hin, dass er persönliche
  Angaben enthält. Der Recherche-Prompt enthält bewusst keine Profildaten.
- **Externe Links** (Stellen-URLs) öffnen in neuem Tab mit
  `rel="noopener noreferrer"`.
- **Export-Dateien** enthalten alle persönlichen Daten und gehören nicht ins
  Repo (`.gitignore`).

**Bekannte Risiken**

- Safari (iOS/macOS) kann `localStorage` einer Website löschen, wenn sie
  7 Tage nicht benutzt wurde (gilt nicht für zum Home-Bildschirm
  hinzugefügte Web-Apps). Gegenmaßnahmen: Export-Hinweis (2.8),
  Empfehlung „Zum Home-Bildschirm“, `navigator.storage.persist()` anfragen,
  wo verfügbar.
- Auf GitHub Pages teilen sich alle Projekte unter
  `<nutzer>.github.io` denselben Speicherbereich (Origin), z. B. mit dem
  Reisrechner. Deshalb eindeutiger Schlüssel `bewerbungsApp.*`; andere
  eigene Apps auf derselben Origin könnten die Daten technisch lesen.
- Im privaten Modus gehen Daten beim Schließen verloren.

---

## 4. Projektstruktur (Vorschlag für Phase 2)

```
public/              ← nur dieser Ordner wird veröffentlicht
  index.html
  css/stil.css
  js/speicher.js     Laden/Speichern, Export/Import, Prüfung
  js/url.js          normalisiereUrl, Duplikatsuche
  js/status.js       Statuswerte, Übergänge, Verlauf, Fälligkeit
  js/prompts.js      erzeugeBewerbungsPrompt, erzeugeRecherchePrompt
  js/ansichten.js    Darstellung und Ereignisse
  js/app.js          Start
tests/
  tests.html         reine Funktionen im Browser prüfen, nur fiktive Daten
docs/
  SPEC.md  HANDOFF.md
```

Reine Logik (URL, Status, Fälligkeit, Prompts, Import-Prüfung) ist frei von
DOM-Zugriffen, damit sie in `tests/tests.html` ohne Framework geprüft werden
kann.

---

## 5. Testfälle

Alle Testdaten fiktiv. „Heute“ = Datum der Testausführung, hier als
`2026-12-07` angenommen.

| # | Eingabe / Ausgangslage | Erwartetes Ergebnis |
|---|---|---|
| T1 | Neue Stelle: url `https://beispiel-firma.de/jobs/42`, titel „Werkstudent Datenanalyse“, firma „Beispiel GmbH“ → Speichern | Stelle gespeichert, Status Gemerkt mit Datum 2026-12-07, Checkliste alles `false`, erscheint in Gruppe „Gemerkt“. |
| T2 | Neue Stelle mit url und titel, firma leer → Speichern | Nicht gespeichert, Fehlermeldung am Feld „Firma“, Eingaben bleiben im Formular. |
| T3 | Neue Stelle mit url `kein link` | Nicht gespeichert, Meldung „Kein gültiger Link“. |
| T4 | Neue Stelle mit url `beispiel-firma.de/jobs/7` (ohne Schema) | Gespeichert; Link funktioniert als `https://beispiel-firma.de/jobs/7`. |
| T5 | T1 existiert. Neue Stelle mit url `https://WWW.Beispiel-Firma.de/jobs/42/?utm_source=linkedin&utm_medium=social` | Nicht gespeichert; Hinweis „schon gespeichert“ mit Link auf die Stelle aus T1. |
| T6 | T1 existiert. Neue Stelle mit url `https://beispiel-firma.de/jobs/42?id=2` | Kein Duplikat (abweichender echter Parameter), wird gespeichert. |
| T7 | `normalisiereUrl("http://beispiel.de/a/?b=2&a=1&fbclid=x#oben")` | `beispiel.de/a?a=1&b=2` (Schema ignoriert, Tracking/Fragment entfernt, Parameter sortiert). |
| T8 | Stelle im Status Gemerkt, großer Button „Beworben“ getippt, Datum auf 2026-12-01 nachgetragen | Verlauf: Gemerkt (Anlagedatum), Beworben 2026-12-01; aktueller Status Beworben; `nachfassenAm` = 2026-12-15 (war leer). Nur möglich, wenn Anlagedatum ≤ 2026-12-01. |
| T9 | Statuswechsel mit Datum 2026-12-10 (Zukunft) oder vor dem letzten Eintrag | Abgelehnt mit Fehlermeldung, Verlauf unverändert. |
| T10 | Status Abgelehnt | Kein großer Button, keine Übergänge angeboten; nur „Letzten Schritt rückgängig“ verfügbar. |
| T11 | Datum eines vorhandenen Verlaufseintrags korrigieren auf ein Datum nach dem nächsten Eintrag | Abgelehnt mit Fehlermeldung; gültige Korrektur wird gespeichert und in Übersicht angezeigt. |
| T12 | Stelle Gemerkt mit `bewerbungsfrist` 2026-12-07 | Unter „Termine“ als fällig, „Frist heute“. Mit Frist 2026-12-12: „bald“, „in 5 Tagen“. Mit Frist 2026-12-20: nicht angezeigt. |
| T13 | Stelle Beworben mit Frist 2026-12-01 | Frist wird nicht angezeigt (nur bei Gemerkt relevant). |
| T14 | Stelle Beworben, `nachfassenAm` 2026-12-04 | Fällig, „seit 3 Tagen“. „Erledigt“ → Termin verschwindet, `nachfassenAm = null`. „+7 Tage“ → 2026-12-14, nicht mehr in „Termine“. |
| T15 | Stelle Abgelehnt mit `nachfassenAm` 2026-12-01 | Nicht unter „Termine“. |
| T16 | 3 Stellen, Profil, 2 Textbausteine → Export; in frischem Browserprofil (leer) importieren | Zusammenfassung zeigt 3 Stellen, 2 Textbausteine, Profil ja; nach „Ersetzen“ sind alle Felder, Checklisten und Verläufe identisch zum Original. |
| T17 | Import einer beschädigten Datei (abgeschnittenes JSON) | Meldung „Datei ist kein gültiges JSON“, vorhandene Daten unverändert. |
| T18 | Import einer gültigen JSON-Datei mit Stelle ohne `firma` bzw. mit Status `"unbekannt"` | Meldung nennt die betroffene Stelle und das Problem, keine Änderung. |
| T19 | Import geprüft, Zusammenfassung angezeigt → „Abbrechen“ | Keine Änderung. |
| T20 | Leeres Profil, Stelle ohne Anzeigentext und Motivation → „Bewerbungs-Prompt kopieren“ | Vorschau erscheint mit Warnungen „Profil ist leer“, „Kein Anzeigentext“, „Keine Motivation“; Felder als „(keine Angabe)“; Kopieren möglich; kopierter Text = Vorschautext. |
| T21 | „Recherche-Prompt kopieren“ bei vollständigem Profil | Vorschau enthält Titel, Firma, Link und **keine** Profildaten. |
| T22 | Profil, Checkliste und Textbaustein ändern → Seite neu laden | Alle Änderungen vorhanden. |
| T23 | Export, danach Anzeige prüfen; Systemdatum +20 Tage | „Letzter Export heute“; später „vor 20 Tagen“, hervorgehoben. |
| T24 | Netzwerk-Tab der Entwicklertools während kompletter Nutzung (Speichern, Prompts, Export/Import) | Keine Netzwerkanfragen außer dem Laden der eigenen App-Dateien. |

---

## 6. Abnahmekriterien

### Phase 2 – Speichern und Schreiben

- [ ] Eine Stelle lässt sich auf dem iPhone in ca. 15 Sekunden speichern
      (Link aus Zwischenablage, Titel, Firma, Speichern).
- [ ] Duplikate werden gemäß 2.2 erkannt (T5–T7).
- [ ] Beide Prompts lassen sich mit Vorschau vollständig kopieren; der
      kopierte Text entspricht exakt der Vorschau (T20, T21).
- [ ] Profil, Checkliste und Textbausteine bleiben nach dem Neuladen
      erhalten (T22).
- [ ] Keine Netzwerkanfragen an fremde Dienste (T24).

### Phase 3 – Status, Übersicht und Backup (Version 1)

- [ ] Ein Tipp auf „Beworben“ ergänzt den Verlauf und aktualisiert die
      Übersicht (T8).
- [ ] Nachgetragene Daten und fällige Nachfasstermine werden korrekt
      angezeigt (T8, T11, T12–T15).
- [ ] Ein Export lässt sich in einem frischen Browserprofil vollständig
      wiederherstellen (T16); beschädigte Dateien ändern nichts (T17, T18).
- [ ] „Letzter Export vor X Tagen“ wird angezeigt (T23).

---

## 7. Spätere Erweiterungen (nicht Version 1)

- **Offline-PWA:** Web-App-Manifest und Service Worker, Installation auf
  dem Home-Bildschirm, vollständige Offline-Nutzung (verringert zugleich das
  Safari-Löschrisiko).
- **Statistiken:**
  - *Rücklaufquote* = Bewerbungen mit inhaltlicher Antwort (Eingeladen,
    Abgelehnt, Angebot) ÷ abgeschickte Bewerbungen. Eingangsbestätigungen
    zählen **nicht** als Antwort.
  - *Gesprächsquote* = Bewerbungen, die Eingeladen erreicht haben ÷
    abgeschickte Bewerbungen – getrennt von der Rücklaufquote ausgewiesen.
  - *Dauer bis zur Antwort* = Tage von „Beworben“ bis zum ersten Eintrag
    Eingeladen/Abgelehnt/Angebot (Median und Spanne).
- **Gerätesynchronisierung** zwischen iPhone und Desktop – ohne eigenen
  Server, Ansatz noch offen (z. B. Export/Import über Dateien-App).
