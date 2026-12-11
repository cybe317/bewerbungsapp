# Bewerbungs-App – Spezifikation

Stand: 2026-12-09 · Revision 9 – Infos über mich (Entwurf, Freigabe durch den Nutzer ausstehend)

## Infos über mich (ab Revision 9)

Ziel: Lebenslauf, Skills und andere Angaben über den Nutzer einmal sammeln,
damit der Bewerbungs-Prompt sie zusammen mit den Stelleninfos enthält.

**Datenmodell.** Neue Liste `infos` auf oberster Ebene neben `profil`,
`stellen` und `textbausteine`. Ein Eintrag ist `{ id, art, text }`. `art`
ist einer der Werte `kenntnis` (Kenntnisse & Werkzeuge), `erfahrung`
(Erfahrung), `projekt` (Projekte), `ausbildung` (Ausbildung & Studium),
`sprache` (Sprachen), `zertifikat` (Zertifikate & Kurse), `staerke`
(Stärken & Soft Skills) oder `sonstiges` (Sonstiges). `text` ist ein
nichtleerer Text, auch mehrzeilig, höchstens 4000 Zeichen – gemessen am
fertigen Eintrag einschließlich vorangestellter Überschrift, Station oder
Titel/Zeitraum/Ort. Beim Laden gelten dieselben Regeln wie beim Import
(Art, Text, eindeutige ID); ein Verstoß sperrt den Speicher wie andere
beschädigte Daten (2.9) und nennt die Eintragsnummer. Alte Daten und
Backups ohne `infos` bleiben lesbar und erhalten eine leere Liste. Das
Speichern des Profilformulars verändert `infos` nicht.

**Eingabe.** Die Seite „Infos über mich“ (`#/infos`, verlinkt im Profil)
hat ein Eingabefeld und den Knopf „Aus Zwischenablage einfügen“ (liest nur
auf Tipp). Die App erkennt in dieser Reihenfolge:

1. **JSON** – ein Codeblock, eine Eingabe, die wie JSON beginnt (`{`, oder
   `[` gefolgt von `{`, `"`, `]`, Zeilenende oder einer Zahlenliste – nicht
   `[2024] Tutor …` oder `[intern] …`), oder eine klare Einleitung (erste
   Zeile, höchstens 80 Zeichen, endet mit Doppelpunkt), auf die – auch nach
   Leerzeilen – ein solcher Anfang folgt. Ein
   Beispiel mitten in einem Satz bleibt Freitext. Geprüft wird der erste
   vollständige Block (Klammern außerhalb von Zeichenketten) streng; auch
   typische Syntaxfehler (`{infos: …}`, einfache Anführungszeichen) gelten
   als ungültiges JSON. Restzeichen auf derselben Zeile, eine abgeschnittene
   Antwort oder ein weiterer Block danach (auch nach einem Codeblock)
   führen zur Ablehnung der ganzen
   Eingabe; Begleittext in eigenen Zeilen ist erlaubt. Formate:
   `{"infos": [{"art": "…", "text": "…"}]}`, eine Liste solcher Einträge
   oder ein Objekt mit Rubriken als Schlüssel und Text oder Textlisten als
   Werte. Unbekannte Arten werden zu `sonstiges`. Ungültiges JSON oder ein
   Eintrag ohne Text verwirft die ganze Eingabe mit Meldung. Es gibt keinen
   stillen Rückfall auf Freitext.
2. **Gegliederter Text** – Überschriften (Markdown `#`, `**Fett**`, eine
   kurze Zeile mit Doppelpunkt am Ende oder ein bekannter Rubrikname wie
   „Kenntnisse“, „Skills“, „Berufserfahrung“, „Sprachen“) setzen die Art
   der folgenden Zeilen. Aufzählungspunkte (`-`, `*`, `•`, `1.`) werden je
   ein Eintrag, eingerückte Folgezeilen hängen am vorigen Eintrag. Bis zu
   drei kurze Zeilen (je höchstens 120 Zeichen, keine Sätze; Zeilen mit
   Datum wie „Seit 09/2024“ und Abkürzungen wie „e. V.“ zählen) direkt vor
   einer Aufzählung sind eine Station (z. B. Zeitraum, Rolle, Firma) und
   werden jedem Punkt vorangestellt; über eine Leerzeile hinweg nur, wenn
   sie eine Zeitangabe enthalten. Steht darüber eine unbekannte
   Zwischenzeile (Rolle, Firma), wird sie mit der Station verbunden; eine
   zweite Station darunter ersetzt beide. Zeilen
   „Rubrik: Wert“ oder „Rubrik<Tab>Wert“ mit bekannter Rubrik werden ein
   Eintrag dieser Art, auch mitten in einem Absatz. Bekannte Rubriken sind
   auch die in der App angezeigten Namen (z. B. „Kenntnisse & Werkzeuge“).
   Kenntnisse und Sprachen werden an Kommas und Semikolons außerhalb von
   Klammern in einzelne Einträge geteilt, sofern jeder Teil ohne
   Klammerinhalt höchstens vier Wörter hat. Sätze bleiben zusammen: kein
   Teilen bei Satzzeichen am Ende oder wenn ein Teil mit einem
   Satzanschluss wie „auch“, „und“, „insbesondere“ beginnt; ein Schlusspunkt
   allein ist kein Satz („Python, SQL, Excel.“ wird geteilt), außer ein
   Teil hat mindestens drei Wörter. Eingerückte Folgezeilen nach einer
   Rubrikzeile hängen an deren letztem Eintrag, es sei denn, sie sind
   selbst eine Rubrikzeile.
   Eine unbekannte Zwischenzeile (`**Werkstudent bei X**`, „Tutor:“)
   behält die Art der Rubrik darüber und wird den folgenden Einträgen
   vorangestellt. Unbekannte Überschriften ergeben
   `sonstiges`, der Überschriftstext wird dem Eintrag vorangestellt.
3. **Freitext** – alles Übrige. Jeder durch eine Leerzeile getrennte
   Absatz wird ein Eintrag der aktuellen Art, ohne Überschrift `sonstiges`.

**Vorschau.** Vor dem Speichern zeigt die App alle erkannten Einträge mit
erkanntem Format, Art (änderbar) und Text, je mit Häkchen. Einträge, die
es mit gleicher Art und gleichem Text (Groß-/Kleinschreibung, Leerraum und
Satzzeichen am Ende ignoriert) schon gibt, sind als „schon vorhanden“
markiert und nicht angehakt; ändert sich die Art, werden Markierung,
Häkchen und Zähler neu gesetzt. Häkchen haben eine Tippfläche von
mindestens 44 × 44 px. Erst „Übernehmen“ speichert, unter der
Schreibsperre wird erneut auf Dubletten geprüft. Gespeicherte Texte werden
nur über `textContent`/`value` angezeigt.

**Verwaltung.** Die Seite listet die Einträge nach Art gruppiert. Jeder
Eintrag lässt sich bearbeiten (Art und Text) und nach Rückfrage löschen.
Es ist höchstens eine Bearbeitung offen; ihr Entwurf bleibt erhalten, wenn
andere Einträge gespeichert, gelöscht oder übernommen werden. Ist der
bearbeitete Eintrag inzwischen gelöscht, meldet die App das. Beim
Speichern werden nur die tatsächlich geänderten Felder (Art, Text)
geschrieben. Meldet der Speicher einen Konflikt mit einem anderen
Fenster, vergleicht die App sofort feldweise: ohne Konflikt im selben
Feld speichert sie gleich; sonst zeigt sie den dortigen Wert vollständig
(langer Text aufklappbar) und speichert nichts – erst ein erneutes
Speichern überschreibt.

**Lebenslauf-Prompt.** „Lebenslauf-Prompt kopieren“ kopiert einen Prompt
ohne persönliche Daten. Er bittet die KI, einen angehängten Lebenslauf oder
ein ähnliches Dokument in einzelne Einträge im JSON-Format oben zu
zerlegen, nichts zu erfinden und Anschrift, Geburtsdatum, Telefonnummer,
E-Mail und Foto wegzulassen.

**Bewerbungs-Prompt.** Gibt es Infos, enthält der Bewerbungs-Prompt nach
den Projekten den Abschnitt „## Weitere Infos über mich“, nach Art
gruppiert in der Reihenfolge oben. Dazu kommt die Anweisung, daraus die für
die Stelle passenden Angaben auszuwählen. Der Anforderungsabgleich nutzt
auch diese Infos. Die Warnung „Profil ist leer“ entfällt, wenn Infos
vorhanden sind. Bei mehr als 12000 Zeichen Infos warnt die Vorschau, dass
der Prompt lang ist. Der Erfassungs-Prompt für Stellen enthält weiterhin
keine persönlichen Daten.

**Backup.** Export und Import enthalten `infos`. Der Import prüft Art, Text
und doppelte IDs. Der Vergleich vor dem Ersetzen nennt die Anzahl der Infos.

**Abnahme.** JSON aus dem Lebenslauf-Prompt, Markdown mit Überschriften und
Aufzählung, „Rubrik: Wert“-Zeilen und reinen Freitext einfügen. Ungültiges
JSON wird abgelehnt. Dubletten sind nicht angehakt. Art ändern, abwählen,
übernehmen, bearbeiten und löschen. Infos erscheinen gruppiert im
Bewerbungs-Prompt. Profil speichern lässt Infos unverändert. Export/Import
und alte Backups ohne `infos` funktionieren.

## Kontaktangaben (ab Revision 8)

Person oder Team, E-Mail, Recruiting-Telefon, Zentrale und Anschrift haben je ein optionales Textfeld (`kontaktName`, `kontaktEmail`, `kontaktTelefon`, `kontaktZentrale`, `kontaktAnschrift`) und ein zugehöriges URL-Feld mit dem Suffix `QuelleUrl`. Fehlende Felder in alten Daten erhalten den Standardwert `""`. Der Erfassungs-Prompt fragt jede Angabe mit ihrer offiziellen Quelle ab. Telefonangaben sind Zeichenketten.

Der vorhandene Freitext `kontakt` bleibt lesbar, manuell editierbar und im Backup enthalten. Antworten aus alten Erfassungs-Prompts mit `kontakt` oder `kontaktQuelleUrl` bleiben lesbar. Ein KI-Vorschlag ersetzt bestehenden Freitext nie. Erkennbare Telefonnummern und E-Mail-Adressen im Freitext bieten ebenfalls eine Kontaktaktion.

In der Vorschau sind abweichende strukturierte Kontaktwerte einzeln abwählbar und standardmäßig abgewählt. Die zugehörige Quelle wird mit der gewählten Angabe übernommen. Bei einer Ersetzung ohne neue Quelle entfällt die bisherige Quelle dieser Angabe. Fehlende Angaben löschen nichts. Der Vergleich von Weblinks berücksichtigt Parameterwerte, Schema, Pfad und Fragment. Reine Umsortierung der Parameternamen und gleichwertige Kodierung von Leerzeichen lösen keine Änderung aus.

## Vereinfachter Ablauf (maßgeblich ab Revision 7)

Dieser Abschnitt ersetzt die früheren Vorgaben zur Schnellerfassung, Pflicht
von Titel/Firma, Recherche-Prompt, Detailansicht und Darstellung der Übersicht.
Statusregeln, lokale Speicherung, Konfliktschutz und Backup gelten weiter.

- „Link merken“ liest nur auf Tipp und speichert eine gültige URL sofort
  als Gemerkt. Ein Duplikat öffnet den vorhandenen Steckbrief. Bei fehlender
  Berechtigung oder ungültigem Link ist manuelles Einfügen möglich. Erst
  „Mit KI ausfüllen“ schreibt den Erfassungs-Prompt in die Zwischenablage.
- Der externe Chat erhält den Link und ein JSON-Schema für Titel, Firma,
  Stunden, Einstieg, Frist, Anzeige, Anforderungen, Originalanzeige,
  Bewerbungslink, Kontakt, Kontaktart und Quelle. Unbekanntes ist null.
  Ist der Link unlesbar, fragt der Chat nach dem Anzeigentext.
- Die App liest ein JSON-Objekt, auch in einem Codeblock oder mit Begleittext. Nur die angefragten Schlüssel sind zulässig. Null,
  leere und fehlende Werte löschen nichts. Typ-, Datums- oder Linkfehler
  verwerfen den gesamten Vorschlag. Die Vorschau zeigt nur Änderungen,
  bei vorhandenen Angaben mit bisherigem und vorgeschlagenem Wert.
  Endliche Zahlen in Textfeldern außerhalb der Kontaktangaben werden als Text übernommen. Ein bisher unbekannter Kontakt gilt als neue Angabe. Bei einem Schreibkonflikt lädt die Bestätigung sofort die aktuelle Ansicht.
  Erst die ausdrückliche Bestätigung speichert. Manuelles Einfügen bleibt möglich.
- Standardansicht ist der Steckbrief. Titelersatz ist die Domain mit Pfad (bei langen Pfaden mit gekürztem Anfang). Lange
  Texte sind aufklappbar, leere Werte entfallen. „Bearbeiten“ öffnet die
  Feldansicht. Anforderungen fließen in den Bewerbungs-Prompt ein.
- Die Übersicht und der Steckbrief verwenden dieselbe Schrittfunktion.
  Fällige Karten stehen zuerst, danach bald fällige. Zu jeder Karte gehören
  Titel oder Domain mit Pfad, vorhandene Firma, Status, Schritt und relevante Termine.

| Zustand (Status hat Vorrang) | Hauptaktion |
|---|---|
| Gemerkt, Angaben für das Anschreiben unvollständig | Mit KI ausfüllen |
| Erfassungs-Prompt angefordert | KI-Antwort einfügen |
| Gemerkt mit Titel, Firma und mindestens Anzeigentext oder Anforderungen | Bewerbungs-Prompt kopieren |
| Bewerbungs-Prompt angefordert, Angaben weiterhin vollständig | Entwurf einfügen |
| Gemerkt mit Entwurf | Zum Bewerbungsportal (ersatzweise Anzeigenlink) |
| Portal geöffnet, Versand noch offen | Als beworben markieren |
| Offener Bewerbungsstatus, Nachfassen fällig | Nachfassen |
| Anderer offener Bewerbungsstatus | Antwort erfassen (erlaubte Statusauswahl) |
| Endstatus | Verlauf ansehen |

Die optionale Fortschrittsangabe merkt die Rückkehr aus Chat bzw. Portal.
Bei „KI-Antwort einfügen“ und „Entwurf einfügen“ steht neben der
Hauptaktion „Prompt erneut kopieren“: Es kopiert denselben Prompt (aus
den aktuellen Daten erzeugt) noch einmal, ohne den Schritt zu ändern.
Nur eine ausdrückliche Versandbestätigung erzeugt „Beworben“. Bestehende
Stellen und Backups ohne Zusatzfelder bleiben lesbar. Link-only-Stellen,
Anforderungen und Fortschritt überstehen Neuladen und Export/Import.

Abnahme: Link mit einem Tipp in der App merken, Duplikat und manuellen Weg
prüfen. JSON mit Begleittext, fehlerhaften und fehlenden Feldern, Vorschau,
Abbruch und Übernahme prüfen. Steckbrief ohne leere Felder, jede Tabellenzeile,
fällige Karten sowie Rückkehr nach erneutem Öffnen und Backup prüfen.

Bisheriger Stand: Revision 5 (Rev. 2: Review-Korrekturen; Rev. 3: Status „Nicht
weiterverfolgt“, getrennte Recherche-Felder, Anschreiben-Entwurf,
Entscheidungen, iPhone-Betrieb; Rev. 4: Review Phase 2 – Konflikte
zwischen Fenstern, Ladeprüfung, Link-Regeln, Herkunft des
Nachfasstermins; Rev. 5: Review-Nachtrag – Sperre über Fenster hinweg,
offene Formulare bei fremden Änderungen, mitwachsender Entwurf,
Bedienung während des Speicherns gesperrt)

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
| Zielgeräte | iPhone zuerst, Desktop-Browser zweitens. Bedienbar mit dem Daumen, Tippziele ≥ 44 px. |
| Betrieb auf dem iPhone | **Nur** als Home-Bildschirm-App (Symbol), nicht im Safari-Tab – siehe 3 „iPhone: Home-Bildschirm-App“ und Entscheidung E2. |
| Sprache | Oberfläche und Code-Bezeichner deutsch. |

### Phasen

| Phase | Inhalt |
|---|---|
| 1 | Spezifikation und Fundament (dieses Dokument, Repo-Regeln) |
| 2 | Speichern und Schreiben: Stelle erfassen, Duplikaterkennung, Stellenliste und Detailansicht zum Bearbeiten (inkl. Recherche-Felder und Anschreiben-Entwurf), Profil, beide Prompts mit Vorschau, Checkliste, Textbausteine, Home-Bildschirm-Betrieb |
| 3 | Status, Übersicht (ersetzt die einfache Stellenliste) und Backup, Recherche-Antwort einfügen → **Version 1 fertig** |
| später | siehe Abschnitt 7 „Spätere Erweiterungen“ |

---

## 1. Datenmodell

### 1.1 Konventionen

- **Datum** (`Datum`): Zeichenkette `JJJJ-MM-TT` (z. B. `2026-12-07`), immer
  als lokaler Kalendertag ohne Uhrzeit und ohne Zeitzone. Gültig heißt:
  Format passt **und** der Tag existiert im Kalender (kein `2026-02-30`).
- **Zeitstempel** (`Zeitstempel`): ISO-8601 mit Uhrzeit (`new Date().toISOString()`),
  nur für technische Metadaten.
- **ID**: nichtleere Zeichenkette, innerhalb ihrer Liste eindeutig.
  Erzeugt mit `crypto.randomUUID()`; Fallback, falls nicht vorhanden:
  Zeitstempel + Zufallszahl als Zeichenkette.
- **„Heute“** wird in der Logik nie direkt aus der Uhr gelesen, sondern als
  Parameter `heute` (Datum) übergeben. Die App übergibt das aktuelle lokale
  Datum, Tests einen festen Tag.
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

Fehlt der Schlüssel (erster Start), legt die App diese Struktur leer an.

### 1.3 Profil (genau eines, immer vorhanden)

| Feld | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `studiengang` | Text | optional | z. B. „B.Sc. Wirtschaftsinformatik“ |
| `semester` | ganze Zahl 1–30 \| null | optional | aktuelles Fachsemester |
| `kenntnisse` | Text | optional | Freitext, eine Kenntnis pro Zeile oder kommagetrennt |
| `wunschStunden` | ganze Zahl 1–40 \| null | optional | gewünschte Wochenstunden |
| `projekte` | Projekt[] | optional (leere Liste) | Belege für Fähigkeiten |

**Projekt** – genau **drei Angaben**: Name, was ich gemacht habe, welche
Fähigkeit das belegt. Diese drei Felder gelten überall gleich (Formular,
Prompt-Zeile, Import).

| Feld | Typ | Pflicht |
|---|---|---|
| `name` | Text, nicht leer | Pflicht (ein Projekt ohne Namen wird nicht gespeichert) |
| `wasIchGemachtHabe` | Text | optional |
| `welcheFaehigkeitDasBelegt` | Text | optional |

Das Profil darf vollständig leer sein.
**Profil gilt als ausgefüllt**, wenn mindestens ein Feld nicht leer ist
oder mindestens ein Projekt existiert; sonst als **leer**.

### 1.4 Stelle

| Feld | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `id` | ID | **Pflicht**, automatisch | |
| `url` | Text, gültige http/https-URL | **Pflicht** | Link, über den ich die Stelle gefunden habe (z. B. Jobportal). Getrimmte Eingabe; fehlte das Schema, mit vorangestelltem `https://` (siehe 2.1). Keine weitere Normalisierung. Grundlage der Duplikaterkennung. |
| `titel` | Text | optional, Standard `""` | Stellentitel, ersatzweise Domain in der Anzeige |
| `firma` | Text | optional, Standard `""` | Firmenname |
| `anforderungen` | Text | optional, Standard `""` | Für Steckbrief und Bewerbungs-Prompt |
| `fortschritt` | Text | optional, Standard `""` | Rückkehr aus KI/Portal: `erfassung`, `anschreiben`, `portal` |
| `anzeigentext` | Text | optional | eingefügter Text der Anzeige |
| `stunden` | Text | optional | Freitext, z. B. „15–20 h/Woche“ |
| `einstieg` | Text | optional | Freitext, z. B. „ab sofort“, „01.03.2027“ |
| `veroeffentlichtAm` | Datum \| null | optional | |
| `bewerbungsfrist` | Datum \| null | optional | |
| `nachfassenAm` | Datum \| null | optional | nächster Nachfasstermin |
| `originalanzeigeUrl` | Text: `""` oder gültige http/https-URL | optional | Originalanzeige auf der Firmenwebsite (Ergebnis der Recherche) |
| `bewerbungsUrl` | Text: `""` oder gültige http/https-URL | optional | Link, über den ich mich bewerbe (Portal, Formular) |
| `kontakt` | Text | optional | Ansprechperson oder Kontaktadresse, z. B. „Maria Beispiel, HR“ oder „karriere@beispiel-firma.de“ |
| `kontaktQuelleUrl` | Text: `""` oder gültige http/https-URL | optional | wo der Kontakt steht (Beleg aus der Recherche) |
| `kontaktIstAllgemein` | Boolean oder null | optional (Standard `null`) | `true`, wenn `kontakt` keine bestimmte Person ist (z. B. Sammeladresse, „HR-Team“) |
| `motivation` | Text | optional | warum diese Stelle (fließt in den Prompt) |
| `anschreibenEntwurf` | Text | optional | eingefügter und weiterbearbeiteter Anschreiben-Entwurf |
| `nachfassenAutomatisch` | Boolean | **Pflicht**, automatisch (Standard `false`) | `true`, solange `nachfassenAm` der automatische Vorschlag aus 2.6 ist; jede manuelle Änderung von `nachfassenAm` setzt es auf `false`. Kein Formularfeld. |
| `notizen` | Text | optional | |
| `learnings` | Text | optional | was ich aus dem Prozess mitnehme |
| `checkliste` | Checkliste | **Pflicht**, automatisch | |
| `statusVerlauf` | StatusEintrag[] | **Pflicht**, automatisch, mind. 1 Eintrag | |

**Checkliste** (feste Punkte, alle beim Anlegen `false`; jeder Wert ist
ein Boolean)

```js
{ lebenslaufAktuell: false, anschreibenAngepasst: false, unterlagenAngehaengt: false }
```

**StatusEintrag**

| Feld | Typ | Pflicht |
|---|---|---|
| `status` | einer der Statuswerte aus 2.6 | Pflicht |
| `datum` | Datum | Pflicht |

- Beim Anlegen: `statusVerlauf = [{ status: "gemerkt", datum: heute }]`.
- Der erste Eintrag ist immer `gemerkt`; jeder weitere ist ein erlaubter
  Übergang (2.6) vom vorherigen.
- Der Verlauf ist immer aufsteigend nach `datum` sortiert; bei gleichem Datum
  bleibt die Eingabereihenfolge erhalten. Kein Datum liegt nach heute.
- **Aktueller Status** = `status` des letzten Eintrags. Er wird nie separat
  gespeichert (keine doppelte Wahrheit).

### 1.5 Textbaustein

| Feld | Typ | Pflicht |
|---|---|---|
| `id` | ID | Pflicht, automatisch |
| `titel` | Text, nicht leer | Pflicht |
| `text` | Text, nicht leer | Pflicht |

---

## 2. Funktionen

### 2.1 Stelle speichern (historischer Phase-2-Ablauf, ersetzt durch Revision 7)

- Formular „Neue Stelle“ zeigt **nur** die Pflichtfelder `url`, `titel`,
  `firma` und den Button **„Speichern“**. Alles andere wird in der
  Detailansicht (2.1a) ergänzt.
- Button **„Aus Zwischenablage einfügen“** neben dem Link-Feld:
  liest per `navigator.clipboard.readText()` (nur auf Tipp) und setzt den
  Text in das Feld `url`. Schlägt das Lesen fehl (Berechtigung verweigert,
  Browser unterstützt es nicht, `file://`), erscheint der Hinweis „Bitte
  Link manuell einfügen“ und der Fokus springt ins Link-Feld.
- Validierung beim Speichern (`pruefeUrl`):
  - leere Pflichtfelder → Fehlermeldung direkt am Feld, nichts wird gespeichert;
  - Eingabe trimmen; enthält sie Leerzeichen → ungültig;
  - ein Schema zählt nur **am Anfang** (`https://…`); `://` in Parametern
    (z. B. `…?ziel=https://…`) spielt keine Rolle;
  - beginnt die Eingabe mit einem anderen Schema ohne `//`
    (z. B. `mailto:`, `javascript:`) → ungültig; `beispiel.de:8080/…`
    gilt als Port, nicht als Schema;
  - fehlt das Schema, wird `https://` vorangestellt;
  - mit `new URL()` nicht lesbar oder Schema nicht `http`/`https` →
    Fehlermeldung „Kein gültiger Link“;
  - **Hostname:** Mit angegebenem Schema genügt jeder Hostname, den
    `new URL()` akzeptiert (auch `https://team/jobs/73`). Ohne Schema muss
    er einen Punkt enthalten oder `localhost` sein, damit ein einzelnes
    Wort nicht als Link durchgeht;
  - gespeichert wird der so entstandene Wert (`stelle.url`); er dient als
    Linkziel und steht so im Recherche-Prompt.
- Neue Stellen starten mit Status **Gemerkt** (Datum: heute).
- Nach **erfolgreichem** Speichern (siehe 2.9): kurze Bestätigung,
  Formular leert sich, Link „Details ergänzen“ öffnet die neue Stelle.

### 2.1a Stellenliste und Detailansicht (ab Phase 2)

- **Stellenliste** (Phase 2): dauerhaft über die Navigation erreichbar,
  alle Stellen als „Titel – Firma“, neueste zuerst (nach Anlagedatum =
  Datum des ersten Verlaufseintrags, bei Gleichstand Eingabereihenfolge
  umgekehrt). Ein Tipp öffnet die Detailansicht. In Phase 3 wird die
  Liste durch die Übersicht (2.7) ersetzt.
- **Detailansicht**: alle Felder aus 1.4 außer `id`, `checkliste` und
  `statusVerlauf` sind als Formular editierbar. Datumsfelder als
  `<input type="date">`.
  - Gruppierung der Felder: *Stelle* (url, titel, firma, stunden,
    einstieg, Daten), *Anzeige* (anzeigentext), *Recherche*
    (originalanzeigeUrl, bewerbungsUrl, kontakt, kontaktQuelleUrl,
    kontaktIstAllgemein als Auswahl „Keine Angabe“, „Ja“ oder „Nein“), *Bewerbung* (motivation, anschreibenEntwurf), *Notizen*
    (notizen, learnings).
  - Button „Speichern“ übernimmt alle Änderungen gemeinsam; gleiche
    Validierung wie 2.1. Bei geänderter URL läuft die Duplikatprüfung
    gegen alle **anderen** Stellen (die eigene ist ausgenommen).
  - `originalanzeigeUrl`, `bewerbungsUrl`, `kontaktQuelleUrl`: leer
    erlaubt; sonst wie `url` mit `pruefeUrl` geprüft und gespeichert
    (ggf. `https://` ergänzt), ungültig → Fehlermeldung am Feld. Keine
    Duplikatprüfung auf diesen Feldern. Gesetzte Links sind klickbar.
  - `anschreibenEntwurf`: großes Textfeld (mindestens 12 Zeilen, wächst
    beim Öffnen und beim Tippen mit dem Inhalt, kein inneres Scrollen) mit
    Button „Entwurf kopieren“ (nur auf Tipp, Fehlerfall wie 2.4). Der
    Entwurf wird nur über „Speichern“ gesichert und bleibt nach Neuladen
    und an späteren Tagen erhalten.
  - Ungespeicherte Änderungen beim Verlassen der Ansicht (Navigation,
    Zurück, Neuladen) → Rückfrage „Änderungen verwerfen?“.
  - Die Prompt-Buttons (2.4) verwenden den **gespeicherten** Stand. Bei
    ungespeicherten Änderungen erscheint vorher „Erst speichern?“
    (Speichern und weiter / Abbrechen).
  - Checkliste (2.5) speichert sofort, unabhängig vom Formular.
  - Stelle löschen: Button mit Rückfrage („Stelle endgültig löschen?“).
  - Stellenlink öffnet in neuem Tab (siehe 3).

### 2.2 Duplikaterkennung

Vor dem Speichern wird die normalisierte URL mit den normalisierten URLs aller
(anderen) Stellen verglichen. Gespeichert wird weiterhin `stelle.url` aus 2.1;
der normalisierte Wert wird **nur zum Vergleich** gebildet und nie gespeichert.

**Normalisierung** (`normalisiereUrl`), Eingabe ist ein Wert, der
`pruefeUrl` bestanden hat:

1. Mit `new URL()` parsen. Der Browser entfernt dabei den Standardport
   **des jeweiligen Schemas** (`http:80`, `https:443`); andere Ports
   (z. B. `https://…:80`) bleiben erhalten und gehören zum Vergleichswert.
2. Schema ignorieren: `http` und `https` gelten als gleich.
3. Domain in Kleinbuchstaben, führendes `www.` entfernen.
4. Fragment (`#…`) entfernen.
5. Tracking-Parameter entfernen (Name ohne Groß-/Kleinschreibung
   verglichen): alle mit Präfix `utm_` sowie `gclid`, `gbraid`, `wbraid`,
   `fbclid`, `msclkid`, `yclid`, `mc_cid`, `mc_eid`, `_hsenc`, `_hsmi`,
   `igshid`, `ref`, `refid`, `trk`, `trkinfo`, `trackingid`, `from`.
6. Verbleibende Parameter nach Namen sortieren.
7. Pfad: Schrägstrich am Ende entfernen (außer beim reinen `/`).
   Groß-/Kleinschreibung im Pfad bleibt erhalten.

Ergebnisform: `host[:port]pfad[?parameter]`, z. B. `beispiel.de/a?a=1&b=2`.

**Treffer:** Es wird nicht gespeichert. Hinweis „Diese Stelle hast du schon
gespeichert:“ mit Link zum vorhandenen Eintrag („Titel – Firma“, ab Phase 3
zusätzlich Status).

### 2.3 Profil

- Eigene Ansicht „Profil“, einmal ausfüllen, jederzeit bearbeiten.
- Projekte: hinzufügen, bearbeiten, löschen (Löschen mit Rückfrage),
  Reihenfolge = Eingabereihenfolge.
- Speichern per Button; ungespeicherte Änderungen beim Verlassen → Rückfrage.
- Ungültige Zahlen (z. B. Semester 0 oder 31, Kommazahl) → Fehlermeldung
  am Feld, nichts wird gespeichert.

### 2.4 Prompts mit Vorschau

Beide Prompt-Buttons öffnen zuerst eine **Vorschau**: ein schreibgeschütztes
Textfeld mit exakt dem Text, der kopiert wird (dieselbe Funktion erzeugt
Vorschau und Kopiertext). Darunter der Button **„Kopieren“**. Kopiert wird
nur auf diesen Tipp (`navigator.clipboard.writeText`); Erfolg → „Kopiert“,
Fehler (z. B. unter `file://` oder ohne Berechtigung) → Hinweis „Text
markieren und manuell kopieren“, das Textfeld wird vollständig markiert.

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
1. Name: … | Was ich gemacht habe: … | Welche Fähigkeit das belegt: …

## Meine Motivation für diese Stelle
…

## Kontakt für die Anrede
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

Bei `projekte: []` lautet der Abschnitt genau `Projekte: (keine Angabe)`.

Fließtext-Absätze (Einleitung, Aufgaben) stehen im erzeugten Prompt jeweils
in **einer** Zeile; die Umbrüche in den Vorlagen oben dienen nur der
Lesbarkeit dieses Dokuments. Das gilt auch für 2.4.2.

Abschnitt „Kontakt für die Anrede“:
- `kontakt` gesetzt und `kontaktIstAllgemein = false` →
  `<kontakt> (bestimmte Person – bitte persönlich anreden)`;
- `kontakt` gesetzt und `kontaktIstAllgemein = true` →
  `<kontakt> (allgemeiner Kontakt – bitte neutrale Anrede verwenden)`;
- Bei Kontakt mit unbekannter Kontaktart lautet der Zusatz „(Kontaktart unbekannt – bitte neutrale Anrede verwenden)“.
- `kontakt` leer → `(keine Angabe – bitte neutrale Anrede verwenden)`.

URLs (`url`, `originalanzeigeUrl`, `bewerbungsUrl`, `kontaktQuelleUrl`)
und `anschreibenEntwurf` sind **nicht** Teil des Bewerbungs-Prompts.

**Warnungen** (in dieser Reihenfolge, jede höchstens einmal):

1. „Profil ist leer“ – wenn das Profil leer ist (1.3). Ersetzt dann die
   Warnung 2.
2. „Keine Projekte im Profil“ – nur wenn das Profil ausgefüllt ist, aber
   `projekte` leer ist.
3. „Kein Anzeigentext“
4. „Keine Motivation“

Zusätzlicher fester Hinweis über der Vorschau: „Dieser Text enthält
persönliche Angaben aus deinem Profil.“

#### 2.4.2 Erfassungs-Prompt

„Mit KI ausfüllen“ kopiert den Link und das JSON-Schema aus dem vereinfachten Ablauf. Der Prompt enthält keine Profilangaben.

#### 2.4.3 KI-Antwort einfügen

Der Steckbrief verarbeitet das JSON lokal nach den Regeln aus dem vereinfachten Ablauf. Im Bearbeiten-Modus lassen sich die einzelnen Felder manuell ändern.

### 2.5 Checkliste und Textbausteine

- Checkliste in der Detailansicht jeder Stelle: drei Kästchen
  „Lebenslauf aktuell“, „Anschreiben angepasst“, „Unterlagen angehängt“.
  Jeder Tipp speichert sofort (Fehlerfall siehe 2.9).
- Textbausteine: eigene Ansicht; anlegen, bearbeiten, löschen (mit
  Rückfrage), Button „Kopieren“ je Baustein (nur auf Tipp, Fehlerfall wie
  2.4).

### 2.6 Status (Phase 3)

**Statuswerte** (gespeicherter Wert → Anzeige):

| Wert | Anzeige | Art |
|---|---|---|
| `gemerkt` | Gemerkt | offen |
| `beworben` | Beworben | offen |
| `eingeladen` | Eingeladen | offen |
| `gespraechGefuehrt` | Gespräch geführt | offen |
| `angebot` | Angebot | offen |
| `keineAntwort` | Keine Antwort | offen |
| `angenommen` | Angebot angenommen | **Endstatus** |
| `abgelehnt` | Abgelehnt | **Endstatus** |
| `zurueckgezogen` | Zurückgezogen | **Endstatus** |
| `nichtWeiterverfolgt` | Nicht weiterverfolgt | **Endstatus** (nur aus Gemerkt: nie beworben) |

Die Reihenfolge dieser Tabelle ist **verbindlich**; der Code hält sie in
einer einzigen Liste, aus der die Übersicht (2.7) erzeugt wird.

**Erlaubte Übergänge** (fett = großer Button „häufigste nächste Aktion“,
die übrigen über „Anderer Status …“ auswählbar):

| Von | Nach |
|---|---|
| Gemerkt | **Beworben**, Nicht weiterverfolgt |
| Beworben | **Eingeladen**, Abgelehnt, Keine Antwort, Zurückgezogen |
| Keine Antwort | **Eingeladen**, Abgelehnt, Zurückgezogen |
| Eingeladen | **Gespräch geführt**, Abgelehnt, Zurückgezogen |
| Gespräch geführt | **Angebot**, Eingeladen (weitere Runde), Abgelehnt, Keine Antwort, Zurückgezogen |
| Angebot | **Angebot angenommen**, Zurückgezogen (Angebot abgelehnt) |
| Nicht weiterverfolgt | – (Endstatus) |
| Angebot angenommen | – (Endstatus) |
| Abgelehnt | – (Endstatus) |
| Zurückgezogen | – (Endstatus) |

Ein Wechsel auf denselben Status ist nicht möglich. Jeder offene Status
hat mindestens einen Ausgang; jeder Endstatus lässt sich über
„Rückgängig“ korrigieren.

**Abgrenzung der Endstatus ohne Erfolg:**
- *Nicht weiterverfolgt* – gemerkte Stelle, bei der ich mich **nicht**
  beworben habe (passt doch nicht, Frist verpasst, Stelle weg). Die Stelle
  verschwindet aus den Terminen (2.7), bleibt aber mit vollständigem
  Verlauf erhalten und zählt in Statistiken nicht als Bewerbung.
- *Zurückgezogen* – ich habe mich beworben und die Bewerbung oder ein
  Angebot selbst beendet.
- *Abgelehnt* – die Firma hat abgesagt.

**Datum eines Wechsels**

- Standard: heute. Vor dem Bestätigen kann ein anderes Datum gewählt werden
  („nachtragen“).
- Erlaubt: Datum ≥ Datum des bisher letzten Eintrags und ≤ heute.
  Sonst Fehlermeldung, nichts wird gespeichert.
- **Korrigieren:** Im Verlauf kann das Datum jedes Eintrags geändert werden,
  auch bei Endstatus. Regel: nicht nach heute, nicht vor dem vorherigen und
  nicht nach dem nächsten Eintrag (Reihenfolge bleibt erhalten).
- **Rückgängig:** Der letzte Eintrag kann gelöscht werden (mit Rückfrage),
  solange danach mindestens ein Eintrag bleibt.

**Nachfassen-Automatik** (Herkunft über `nachfassenAutomatisch`, nicht
über Wertvergleich – ein manueller Termin kann zufällig dasselbe Datum
haben):

- *Setzen:* Beim Wechsel auf „Beworben“ wird `nachfassenAm` auf
  Wechseldatum + 14 Tage und `nachfassenAutomatisch = true` gesetzt,
  **nur wenn** `nachfassenAm` leer ist.
- *Manuell ändern:* Jede Änderung von `nachfassenAm` durch mich
  (Detailansicht, „Erledigt“, „Neu setzen“) setzt
  `nachfassenAutomatisch = false`. Speichern der Detailansicht ohne
  Änderung dieses Feldes lässt die Kennzeichnung unverändert.
- *Rückgängig von „Beworben“:* Ist `nachfassenAutomatisch = true`, werden
  `nachfassenAm = null` und `nachfassenAutomatisch = false` gesetzt. Sonst
  bleibt der Termin.
- *Datum von „Beworben“ korrigieren:* Ist `nachfassenAutomatisch = true`,
  wird `nachfassenAm` auf neues Datum + 14 Tage verschoben. Sonst bleibt es.
- Alle anderen Wechsel ändern `nachfassenAm` nicht.

### 2.7 Übersicht (Termine weiterhin gültig, Kartendarstellung gemäß Revision 7)

**Oberer Bereich „Termine“** – zwei Arten von Terminen:

| Termin | Berücksichtigt bei Status | Fällig | Bald |
|---|---|---|---|
| `bewerbungsfrist` | nur **Gemerkt** (also nicht mehr nach „Nicht weiterverfolgt“) | Frist ≤ heute | heute + 1 ≤ Frist ≤ heute + 7 Tage |
| `nachfassenAm` | Beworben, Eingeladen, Gespräch geführt, Angebot, Keine Antwort (also offen, aber **nicht** Gemerkt) | Termin ≤ heute | heute + 1 ≤ Termin ≤ heute + 3 Tage |

- Vergleich immer als lokale Kalendertage (keine Uhrzeit).
- „Fällig“ steht vor „Bald“, innerhalb jeweils aufsteigend nach Datum.
- Anzeige je Termin: Art, Titel – Firma, Datum und relative Angabe
  („heute“, „seit 3 Tagen“, „in 2 Tagen“). Eine Frist vor heute heißt
  „Frist abgelaufen“ und bleibt sichtbar, bis Status oder Frist sich ändert.
- Nachfasstermin direkt in der Übersicht:
  - **„Erledigt“** (abhaken) → `nachfassenAm = null`,
    `nachfassenAutomatisch = false`;
  - **„Neu setzen“** → Schnellwahl „+7 Tage“ oder „+14 Tage“
    (jeweils **ab heute**) oder Datum wählen (≥ heute);
    `nachfassenAutomatisch = false`.
- Keine Termine → „Keine fälligen Termine“.

**Unterer Bereich „Stellen nach Status“**: Gruppen genau in der
Reihenfolge der Statustabelle in 2.6 (aus derselben Liste erzeugt),
jeweils mit Anzahl. Innerhalb einer Gruppe absteigend nach
Datum des letzten Statuswechsels. Die Gruppen „Abgelehnt“, „Zurückgezogen“
und „Nicht weiterverfolgt“ sind standardmäßig eingeklappt. Leere Gruppen werden ausgeblendet.

### 2.8 Backup (Phase 3)

**Export**

- Button „Alle Daten exportieren“ → Datei `bewerbungen-export-JJJJ-MM-TT.json`.
- Format:

  ```js
  { app: "bewerbungs-app", formatVersion: 1, exportiertAm: Zeitstempel,
    daten: { profil, stellen, textbausteine } }
  ```

- Nach dem Export: `einstellungen.letzterExport = exportiertAm`. Scheitert diese Speicherung, meldet die App den gestarteten Download und das fehlende Exportdatum.
- Anzeige: „Letzter Export vor X Tagen“ / „Letzter Export heute“ /
  „Noch nie exportiert“. Hervorgehoben, wenn noch nie oder vor mehr als
  14 Tagen exportiert wurde und mindestens eine Stelle existiert.
- Hinweis bei der Exportfunktion: „Die Datei enthält alle deine
  persönlichen Daten. Speichere sie nicht im Projektordner.“

**Import**

1. Datei wählen (`<input type="file" accept=".json,application/json">`).
2. Prüfung (`pruefeImport`). Bei jedem Fehler Abbruch mit verständlicher
   Meldung (welche Stelle/welcher Baustein, welches Feld, was falsch ist)
   und **ohne** Änderung der vorhandenen Daten.

   Grundregel: **Fehlt** ein optionales Feld, wird es mit dem
   Standardwert ergänzt. **Ist es vorhanden, aber ungültig**, ist das ein
   Fehler.

   | Bereich | Prüfung |
   |---|---|
   | Datei | gültiges JSON; `app === "bewerbungs-app"`; `formatVersion === 1`; `exportiertAm` gültiger Zeitstempel |
   | `daten` | `profil` Objekt; `stellen` und `textbausteine` Listen |
   | Profil | Textfelder Text; `semester` ganze Zahl 1–30 oder `null`; `wunschStunden` ganze Zahl 1–40 oder `null`; `projekte` Liste; jedes Projekt mit nicht leerem `name`, übrige Felder Text |
   | Stelle | `id` nicht leer und eindeutig; `url` besteht `pruefeUrl` und ist **unverändert** gültig (http/https mit Schema); `originalanzeigeUrl`, `bewerbungsUrl`, `kontaktQuelleUrl` jeweils `""` oder unverändert gültig wie `url`; `titel`, `firma` Text (darf leer sein); optionale Textfelder Text; `kontaktIstAllgemein` Boolean oder null, `nachfassenAutomatisch` Boolean; Datumsfelder gültiges Datum oder `null`; `checkliste` (falls vorhanden) Objekt mit drei Booleans |
   | Statusverlauf | nicht leer; nur bekannte Statuswerte; erster Eintrag `gemerkt`; jeder weitere ein erlaubter Übergang; gültige Daten, aufsteigend, keines nach heute |
   | Duplikate | keine zwei Stellen mit gleicher normalisierter URL (2.2) |
   | Textbaustein | `id` nicht leer und eindeutig; `titel`, `text` nicht leer |

   Standardwerte für fehlende Felder: Text `""` (auch die drei
   URL-Zusatzfelder und `anschreibenEntwurf`), Datum/Zahl `null`,
   `kontaktIstAllgemein: null`, `nachfassenAutomatisch: false`,
   `projekte: []`, `checkliste` mit drei `false`.
3. **Zusammenfassung** vor dem Ersetzen, gegenübergestellt
   „Aktuell → Aus Datei“: Exportdatum, Anzahl Stellen (davon je Status),
   Anzahl Textbausteine, Profil ausgefüllt ja/nein (1.3). Warnung: „Deine
   aktuellen Daten werden vollständig ersetzt. Exportiere sie vorher, wenn
   du sie behalten willst.“
4. Erst „Ersetzen“ überschreibt alles. „Abbrechen“ ändert nichts.
   Version 1 kennt kein Zusammenführen.
5. Nach dem Ersetzen: `einstellungen.letzterExport = exportiertAm` der
   Datei (der Stand entspricht genau diesem Export).

### 2.9 Speicherfehler, Konflikte und Laden

- Jede Änderung wird als **ein** `setItem` des Gesamtobjekts geschrieben.
  Erfolgsmeldungen erscheinen erst, **nachdem** das Schreiben gelungen ist.
- **Mehrere Fenster/Tabs:** Die App merkt sich den Rohtext, den sie
  zuletzt gelesen oder geschrieben hat. Vor jedem Schreiben vergleicht sie
  ihn mit dem aktuellen Speicherinhalt. Vergleich und Schreiben laufen
  zusammen unter einer Sperre, die für alle Fenster und Tabs der App gilt
  (Web Locks API, `navigator.locks`); ein anderes Fenster kann also nicht
  zwischen Vergleich und Schreiben speichern, sondern wartet. Ohne Web
  Locks (sehr alte Browser) gilt die Sperre nur innerhalb eines Fensters.
  Ein zweiter Speichervorgang, während einer läuft (Doppeltipp), wird
  ignoriert. Solange gespeichert wird (auch beim Warten auf die Sperre),
  sind Ansicht und Navigation nicht bedienbar (`inert`, abgeblendet);
  dauert es länger als 0,5 s, erscheint „Wird gespeichert – wartet auf
  ein anderes Fenster der App …“. Was gespeichert wird (Feldwerte **und**
  Ziel, z. B. welcher Textbaustein) und der bekannte Speicherstand werden
  beim Absenden festgehalten. Weicht der Speicherinhalt unter der Sperre
  von diesem Stand ab (eine andere Instanz hat
  inzwischen gespeichert):
  - es wird **nichts** geschrieben, der neue Stand wird übernommen;
  - Formulareingaben bleiben stehen, Sofort-Aktionen werden zurückgenommen;
  - Meldung: „Die Daten wurden inzwischen in einem anderen Fenster
    geändert. Es wurde nichts überschrieben. Deine Eingabe ist noch da –
    speichere erneut, um sie auf den neuen Stand anzuwenden.“
  - Ein erneuter Versuch wendet die Änderung auf den neuen Stand an
    (z. B. neue Stelle anhängen). In der Detailansicht zählt der Vergleich
    mit den Formularwerten beim Öffnen: Nur tatsächlich geänderte Felder
    werden geprüft und geschrieben. Ein unangetastetes Nachfassdatum behält
    den aktuellen Wert und seine Herkunft aus dem Speicher.
  - Wurde der bearbeitete Eintrag dort gelöscht, bricht das Speichern mit
    „Der Eintrag existiert nicht mehr …“ ab.
  - Zusätzlich: Meldet der Browser eine Änderung aus einem anderen Fenster
    (`storage`-Ereignis) und ist hier nichts Ungespeichertes offen, wird
    der neue Stand sofort angezeigt; sonst erscheint ein Warnhinweis.
    Während eines laufenden Schreibversuchs übernimmt die Prüfung unter
    der Sperre diese Aufgabe. Nach dem Neuaufbau eines gespeicherten
    Formulars erhält das zuvor fokussierte Feld wieder den Fokus.
    Als ungespeichert gilt jedes Formular mit Eingaben, auch „Neue
    Stelle“ (Tippen oder „Aus Zwischenablage einfügen“), bis es
    erfolgreich gespeichert ist.
  - Aktionen, die nur einen Listeneintrag betreffen (z. B. anderen
    Textbaustein löschen), aktualisieren nur diesen Eintrag; ein offener
    Entwurf im Formular bleibt erhalten.
- Schlägt das Schreiben fehl (Speicher voll, gesperrt, privater Modus):
  - Der Zustand im Speicher der App wird auf den letzten erfolgreich
    gespeicherten Stand zurückgesetzt.
  - Formulareingaben (Neue Stelle, Detailansicht, Profil, Textbaustein)
    bleiben im Formular stehen und können erneut gespeichert werden.
  - Sofort-Aktionen (Checkliste, Statuswechsel, Nachfassen) werden in der
    Anzeige zurückgenommen.
  - Import: Der bisherige Bestand bleibt unverändert (das fehlgeschlagene
    `setItem` ändert nichts).
  - Meldung Phase 2: „Speichern fehlgeschlagen – die Änderung ist nicht
    gespeichert. Bitte erneut versuchen.“ Ab Phase 3 zusätzlich: „Exportiere
    deine Daten, um sie zu sichern.“
- Beim Start: Ist `localStorage` nicht nutzbar, zeigt die App dauerhaft
  das Banner „Speichern ist in diesem Browser nicht möglich – Eingaben gehen
  beim Schließen verloren.“ Änderungen gelten dann nur für diese Sitzung;
  **jede** Bestätigung trägt den Zusatz „– nur für diese Sitzung
  übernommen, geht beim Schließen verloren“.
- **Ladeprüfung:** Der gespeicherte Wert gilt als beschädigt, wenn er kein
  gültiges JSON ist, `formatVersion` nicht 1 ist, ein vorhandenes
  Hauptfeld den falschen Typ hat (`profil`/`einstellungen` kein Objekt,
  `stellen`/`textbausteine`/`profil.projekte` keine Liste) oder ein
  Listeneintrag kaputt ist (Stelle ohne `id`/`url`/`titel`/`firma` oder
  ohne nicht leeren `statusVerlauf`; Textbaustein ohne `id`). Dann
  überschreibt die App ihn **nicht**, sperrt das Speichern, zeigt den Grund
  und bietet „Rohdaten kopieren“ an. Standardwerte werden nur für
  tatsächlich **fehlende** Felder ergänzt. Ein geprüfter, ausdrücklich
  bestätigter Import aus 2.8 darf den beschädigten Stand ersetzen. Erst
  nach erfolgreichem Schreiben wird die Sperre aufgehoben.

---

## 3. Datenfluss und Datenschutz

**Was die App tut – und was nicht**

- **Speichern nur lokal** im Browser (`localStorage`). Kein Server, kein
  Backend, keine Konten.
- **Die App selbst sendet nichts** an irgendeinen Dienst: keine
  `fetch`/XHR-Aufrufe, keine Analyse- oder Tracking-Skripte, keine extern
  geladenen Schriften, Bilder oder Bibliotheken (kein CDN). Absicherung per
  Content-Security-Policy im `<head>`:
  `default-src 'self'; connect-src 'none'; img-src 'self' data:; form-action 'none'; base-uri 'none'`.

**Wege, auf denen Daten die App verlassen – nur durch eine Handlung von mir**

| Handlung | Was passiert |
|---|---|
| „Kopieren“ (Prompt, Textbaustein) | Text liegt in der Systemzwischenablage; andere Apps können ihn dort lesen. Nur auf Tipp. |
| Prompt bei Claude/ChatGPT einfügen | Erst dadurch gehen die Prompt-Inhalte an den jeweiligen Dienst. Die App überträgt nichts. |
| Export | Schreibt eine Datei mit allen persönlichen Daten auf das Gerät. |
| Link öffnen (Stelle, Originalanzeige, Bewerbung, Kontaktquelle) | Der Browser ruft die Zielwebsite auf (neuer Tab, `rel="noopener noreferrer"`, kein Referrer). |
| „Aus Zwischenablage einfügen“, „Recherche-Antwort einfügen“ | Liest die Zwischenablage nur auf Tipp. |

Der Recherche-Prompt enthält bewusst keine Profildaten.

**Sichere Darstellung fremder Inhalte**

- Alle gespeicherten oder importierten Texte (Titel, Firma, Anzeigentext,
  Notizen, Textbausteine, Profil) werden ausschließlich über
  `textContent` bzw. `value` ausgegeben – nie über `innerHTML` o. Ä.
- Als klickbarer Link (`href`) wird nur eine URL gesetzt, die `pruefeUrl`
  besteht (http/https). Für Kontaktaktionen darf die App aus einer geprüften Telefonnummer oder E-Mail-Adresse ein tel:- oder mailto:-Ziel erzeugen. Das gilt auch nach einem Import.

**Repo**

- Echte Exporte und manuelle Testdaten werden **außerhalb** des
  Projektordners abgelegt. Die `.gitignore` ignoriert zusätzlich alle
  `*.json`-Dateien – **außer** unter `public/` (App-Dateien, die
  veröffentlicht werden) und fiktiven Fixtures unter `tests/fixtures/`.
  Als letzte Regel werden Dateien mit Export-Namen (`bewerbungen-export*.json`,
  `*-export*.json`) in **jeder** Ordnertiefe ausgeschlossen, auch in
  `public/` und `tests/fixtures/`. Eine anders benannte JSON-Datei in
  `public/` wird trotzdem nicht ausgeschlossen: Dort darf nie ein Export
  liegen.
- Vor jeder Veröffentlichung wird der tatsächliche Inhalt von `public/`
  geprüft (`.gitignore` bereinigt keinen Ordnerinhalt).

**iPhone: Home-Bildschirm-App** (Entscheidung E2)

- Safari kann den Speicher einer Website löschen, wenn sie 7 Tage nicht
  benutzt wurde. **Zum Home-Bildschirm hinzugefügte Web-Apps sind davon
  ausgenommen.**
- Eine Home-Bildschirm-App hat aber einen **eigenen Speicher, getrennt
  von Safari**. Was im Safari-Tab gespeichert wurde, ist in der
  Home-Bildschirm-App nicht sichtbar und umgekehrt.
- Daher: Die App wird auf dem iPhone **nur über das Home-Bildschirm-Symbol**
  benutzt. Ein Wechsel zwischen Safari-Tab und Home-Bildschirm-App (oder
  auf ein anderes Gerät) geht **nur per Export/Import** (2.8).
- Umsetzung ab Phase 2: `public/manifest.webmanifest` mit
  `"display": "standalone"`, Name und Symbol, dazu
  `<meta name="apple-mobile-web-app-capable" content="yes">` und
  `apple-touch-icon`, damit das Symbol als eigenständige App startet.
- Hinweis-Banner, wenn die App auf einem iPhone im Safari-Tab läuft
  (`navigator.standalone === false`): „Füge die App zum Home-Bildschirm
  hinzu und nutze sie nur dort. Daten im Safari-Tab sind dort nicht
  sichtbar und können nach 7 Tagen ohne Nutzung gelöscht werden.“ Das
  Banner lässt sich ausblenden, erscheint aber beim nächsten Start erneut.
- Ohne Service Worker (kommt erst mit der Offline-PWA, Abschnitt 7)
  braucht der **Start** der App eine Internetverbindung; die gespeicherten
  Daten bleiben davon unberührt.
- Export aus der Home-Bildschirm-App: Wenn `navigator.canShare({ files })`
  verfügbar ist, über das Teilen-Menü (z. B. „In Dateien sichern“), sonst
  als Download-Link.

**Bekannte Risiken**

- Daten im Safari-Tab (statt Home-Bildschirm-App) können nach 7 Tagen ohne
  Nutzung gelöscht werden; Gegenmaßnahme: Banner oben,
  Export-Hinweis (2.8), `navigator.storage.persist()` anfragen, wo
  verfügbar.
- Wird die Home-Bildschirm-App vom iPhone gelöscht, ist auch ihr Speicher
  weg. Nur ein Export schützt davor.
- Auf GitHub Pages teilen sich alle Projekte unter
  `<nutzer>.github.io` denselben Speicherbereich (Origin), z. B. mit dem
  Reisrechner. Deshalb eindeutiger Schlüssel `bewerbungsApp.*`; andere
  eigene Apps auf derselben Origin könnten die Daten technisch lesen.
- Im privaten Modus gehen Daten beim Schließen verloren.
- Unter `file://` funktionieren die Zwischenablage-Funktionen je nach
  Browser nicht; dann greifen die Ausweichwege aus 2.1 und 2.4.

---

## 4. Projektstruktur (Vorschlag für Phase 2)

```
public/              ← nur dieser Ordner wird veröffentlicht
  index.html
  css/stil.css
  js/speicher.js     Laden/Speichern, Export/Import, Prüfung
  js/url.js          pruefeUrl, normalisiereUrl, Duplikatsuche
  js/status.js       Statuswerte, Übergänge, Verlauf, Fälligkeit
  js/prompts.js      erzeugeBewerbungsPrompt, erzeugeRecherchePrompt
  js/ansichten.js    Darstellung und Ereignisse
  js/app.js          Start
tests/
  tests.html         reine Funktionen im Browser prüfen, nur fiktive Daten
  fixtures/          fiktive Import-Dateien
docs/
  SPEC.md  HANDOFF.md
```

Reine Logik (URL, Status, Fälligkeit, Prompts, Import-Prüfung) ist frei von
DOM-Zugriffen und bekommt `heute` als Parameter, damit sie in
`tests/tests.html` ohne Framework mit festem Datum geprüft werden kann.

---

## 5. Testfälle

Alle Testdaten fiktiv. **Fester Testtag: `heute = 2026-12-07`** (wird an
die Logik übergeben; manuelle Tests in der Oberfläche passen die Daten
relativ zum tatsächlichen Tag an). Spalte „Ph.“ = Phase, in der der Test
zur Abnahme gehört.

### 5.1 Speichern, URL, Duplikate

| # | Ph. | Eingabe / Ausgangslage | Erwartetes Ergebnis |
|---|---|---|---|
| T1a | 2 | Neue Stelle: url `https://beispiel-firma.de/jobs/42`, titel „Werkstudent Datenanalyse“, firma „Beispiel GmbH“ → Speichern | Gespeichert; `statusVerlauf = [{gemerkt, 2026-12-07}]`; Checkliste alles `false`; erscheint oben in der Stellenliste. |
| T1b | 3 | wie T1a | Stelle erscheint in Übersichtsgruppe „Gemerkt“. |
| T2 | 2 | Neue Stelle mit url und titel, firma leer → Speichern | Nicht gespeichert, Fehlermeldung am Feld „Firma“, Eingaben bleiben im Formular. |
| T3 | 2 | url `kein link` bzw. `ftp://beispiel.de/x` bzw. `mailto:jobs@beispiel.de` bzw. `javascript:alert(1)` bzw. `team/jobs/73` (ohne Schema, ohne Punkt) | Nicht gespeichert, Meldung „Kein gültiger Link“. |
| T3b | 2 | url `beispiel-firma.de/jobs/73?ziel=https://beispiel.de` bzw. `https://team/jobs/73` bzw. `beispiel.de:8080/jobs/1` | Gültig; gespeichert als `https://beispiel-firma.de/jobs/73?ziel=https://beispiel.de` bzw. `https://team/jobs/73` bzw. `https://beispiel.de:8080/jobs/1`. |
| T4 | 2 | url `  beispiel-firma.de/jobs/7 ` (ohne Schema, mit Leerzeichen) | Gespeicherter Wert `stelle.url = "https://beispiel-firma.de/jobs/7"`; Link in der Detailansicht zeigt darauf; Recherche-Prompt enthält `Link: https://beispiel-firma.de/jobs/7`. |
| T5 | 2 | T1a existiert. url `https://WWW.Beispiel-Firma.de/jobs/42/?utm_source=linkedin&utm_medium=social` | Nicht gespeichert; Hinweis „schon gespeichert“ mit Link auf T1a. |
| T5b | 2 | T1a existiert. url `https://beispiel-firma.de/jobs/42?UTM_Source=x&FBCLID=y` | Duplikat (Trackingnamen ohne Groß-/Kleinschreibung). |
| T5c | 2 | T1a existiert. url `https://beispiel-firma.de/Jobs/42` | **Kein** Duplikat (Pfad-Schreibweise zählt), wird gespeichert. |
| T6 | 2 | T1a existiert. url `https://beispiel-firma.de/jobs/42?id=2` | Kein Duplikat (echter Parameter), wird gespeichert. |
| T7 | 2 | `normalisiereUrl("http://beispiel.de/a/?b=2&a=1&fbclid=x#oben")` | `beispiel.de/a?a=1&b=2` |
| T7b | 2 | `normalisiereUrl` für `http://beispiel.de:80/a`, `https://beispiel.de:443/a`, `https://beispiel.de:80/a`, `https://beispiel.de:8443/a` | `beispiel.de/a`, `beispiel.de/a`, `beispiel.de:80/a`, `beispiel.de:8443/a` |
| T7c | 2 | Stelle A (`…/jobs/42`) und B (`…/jobs/43`) existieren. In A die URL auf `…/jobs/42?utm_source=x` ändern; danach in A die URL auf `…/jobs/43` ändern | Erste Änderung wird gespeichert (eigener Eintrag ausgenommen); zweite wird als Duplikat von B abgelehnt. |

### 5.2 Detailansicht, Profil, Prompts, Checkliste, Textbausteine

| # | Ph. | Eingabe / Ausgangslage | Erwartetes Ergebnis |
|---|---|---|---|
| T8 | 2 | Stelle anlegen → Seite neu laden → über Stellenliste öffnen → Motivation „Fiktive Motivation A“ eintragen, speichern → Bewerbungs-Prompt öffnen | Vorschau enthält „Fiktive Motivation A“. |
| T8b | 2 | In der Detailansicht Motivation ändern, **nicht** speichern, Prompt-Button tippen | Rückfrage „Erst speichern?“; „Abbrechen“ öffnet keine Vorschau. Beim Verlassen der Ansicht: „Änderungen verwerfen?“. |
| T9 | 2 | Leeres Profil, Stelle ohne Anzeigentext und Motivation → „Bewerbungs-Prompt kopieren“ | Warnungen genau: „Profil ist leer“, „Kein Anzeigentext“, „Keine Motivation“ (keine Projekt-Warnung); Felder `(keine Angabe)`; Zeile `Projekte: (keine Angabe)`; Kopieren möglich; kopierter Text = Vorschautext. |
| T9b | 2 | Profil mit nur Studiengang, keine Projekte, Anzeigentext und Motivation vorhanden | Genau eine Warnung „Keine Projekte im Profil“. |
| T10 | 2 | „Mit KI ausfüllen“ bei vollständigem Profil | Prompt enthält den Link, das JSON-Schema und **keine** Profildaten; kopierter Text = Vorschautext. |
| T10b | 2 | App per `file://` geöffnet (oder Zwischenablage-Berechtigung verweigert): „Aus Zwischenablage einfügen“ und „Kopieren“ tippen | Hinweis „Bitte Link manuell einfügen“ + Fokus im Link-Feld; bzw. Hinweis „Text markieren und manuell kopieren“ + Textfeld vollständig markiert. Keine Fehlermeldung in der Konsole, die die App blockiert. |
| T10c | 2 | Recherche-Felder: `bewerbungsUrl = "kein link"` → Speichern; danach `originalanzeigeUrl = "https://beispiel-firma.de/karriere/jobs/1"`, `bewerbungsUrl = "beispiel-firma.de/bewerben"`, `kontakt = "karriere@beispiel-firma.de"`, `kontaktIstAllgemein = true`, `kontaktQuelleUrl = "https://beispiel-firma.de/karriere"` → Speichern | Erst Fehlermeldung am Feld, nichts gespeichert; dann gespeichert mit `bewerbungsUrl = "https://beispiel-firma.de/bewerben"`; die drei Recherche-Links `originalanzeigeUrl`, `bewerbungsUrl` und `kontaktQuelleUrl` sind klickbar (zusätzlich wie immer der Stellenlink `url`); Bewerbungs-Prompt enthält `karriere@beispiel-firma.de (allgemeiner Kontakt – bitte neutrale Anrede verwenden)`. |
| T10d | 2 | Wie T10c, aber `kontakt = "Maria Beispiel, HR"`, `kontaktIstAllgemein = false`; danach `kontakt` leeren | Prompt-Zeile `Maria Beispiel, HR (bestimmte Person – bitte persönlich anreden)`; nach dem Leeren `(keine Angabe – bitte neutrale Anrede verwenden)`. Keine Recherche-URL im Bewerbungs-Prompt. |
| T10e | 2 | Fiktiven Anschreiben-Entwurf (mehrere Absätze) in `anschreibenEntwurf` einfügen → Speichern → Seite neu laden → Text ändern → Speichern → „Entwurf kopieren“ | Entwurf samt Absätzen nach dem Neuladen vorhanden; Änderung gespeichert; kopierter Text = Feldinhalt. |
| T11 | 2 | Profil (inkl. Projekt), Checkliste einer Stelle und einen Textbaustein ändern → Seite neu laden | Alle Änderungen vorhanden. |
| T11b | 2 | Fiktiver Titel `<b>Test</b><img src=x onerror=alert(1)>` speichern, in Liste, Detailansicht und Prompt-Vorschau ansehen | Text erscheint wörtlich, nichts wird als HTML ausgeführt, kein Alert. |
| T11c | 2 | `localStorage.setItem` per Entwicklertools so überschreiben, dass es einen Fehler wirft; dann Stelle speichern und Checklistenpunkt tippen | Meldung „Speichern fehlgeschlagen …“; keine Erfolgsmeldung; Formulareingaben bleiben stehen; Checkliste zeigt wieder den alten Wert; nach Wiederherstellen von `setItem` gelingt erneutes Speichern. |
| T11e | 2 | App auf dem iPhone im Safari-Tab öffnen; dann über „Zum Home-Bildschirm“ hinzufügen und über das Symbol starten | Im Safari-Tab erscheint das Home-Bildschirm-Banner; über das Symbol startet die App ohne Safari-Leiste und ohne Banner, mit leerem eigenem Speicher. |
| T11f | 2 | Zwei Fenster A und B mit leerem Bestand. A speichert die Stelle „Prüfstelle 73“. B (noch mit altem Stand, Profil-Formular geöffnet und geändert) speichert Semester 4 | B schreibt nicht, zeigt die Konflikt-Meldung, Eingabe Semester 4 bleibt stehen. Erneutes Speichern in B gelingt. Danach enthält der Speicher **1 Stelle und Semester 4**. |
| T11i | 2 | Wie T11f, aber überlappend: A hat den Speicher schon gelesen, da speichert B Semester 4; danach schreibt A die Stelle | B wartet, bis A fertig ist, und meldet dann den Konflikt; erneutes Speichern in B gelingt. Endstand **1 Stelle und Semester 4**; keine Instanz meldet Erfolg für eine verlorene Änderung. |
| T11j | 2 | Fenster A: „Neue Stelle“ mit getipptem Titel bzw. per „Aus Zwischenablage einfügen“ gefülltem Link. Fenster B speichert das Profil | In A bleiben Link und Titel stehen, Warnhinweis erscheint; Speichern in A meldet erst den Konflikt, dann Erfolg. |
| T11k | 2 | Textbaustein A bearbeiten (ungespeichert), dann Baustein B löschen | B ist gelöscht; der Entwurf von A steht unverändert im Formular. |
| T11l | 2 | Stelle mit gespeichertem Anschreiben-Entwurf von 20 Zeilen öffnen, dann weitertippen | Der ganze Entwurf ist ohne inneres Scrollen sichtbar; das Feld wächst beim Tippen mit. |
| T11m | 2 | Fenster B hält die Sperre einige Sekunden. In A „Neue Stelle“ mit „Erster Titel“ speichern und währenddessen versuchen, den Titel zu ändern bzw. die Navigation zu tippen | Während des Wartens nimmt A keine Eingaben an und wechselt die Ansicht nicht; Wartehinweis erscheint. Danach ist „Erster Titel“ gespeichert, keine Eingabe ging stillschweigend verloren. |
| T11n | 2 | Wie T11m, aber Textbaustein A wird gespeichert; während des Wartens wird Baustein B zum Bearbeiten geöffnet | B bleibt unverändert, A enthält die neue Fassung. |
| T11o | 2 | A sendet das unveränderte Profil mit Fokus im Semesterfeld ab. B hält die Sperre, speichert währenddessen „Fiktives Fach“ und gibt die Sperre nach dem Speicherereignis in A frei. | A meldet einen Konflikt. „Fiktives Fach“ bleibt gespeichert. Das Semesterfeld hat nach dem Konflikt und nach einem ausdrücklich wiederholten erfolgreichen Speichern den Fokus. |
| T11g | 2 | Gespeicherter Wert `{"formatVersion":1,"stellen":{"id":"x"}}` bzw. `{"formatVersion":2}` bzw. Stelle ohne `statusVerlauf` → App öffnen, etwas speichern | Banner „beschädigt“ mit Grund und „Rohdaten kopieren“; Speichern gesperrt; der gespeicherte Wert bleibt Zeichen für Zeichen unverändert. |
| T11h | 2 | Ohne nutzbaren `localStorage` Profil speichern | Banner „Speichern ist … nicht möglich“; Bestätigung „Profil gespeichert – nur für diese Sitzung übernommen, geht beim Schließen verloren“. |
| T11d | 2 | Netzwerk-Tab der Entwicklertools während: Stelle speichern, Detail bearbeiten, Profil, beide Prompts, Textbaustein kopieren | Keine Netzwerkanfragen außer dem Laden der eigenen App-Dateien. |

### 5.3 Status

| # | Ph. | Eingabe / Ausgangslage | Erwartetes Ergebnis |
|---|---|---|---|
| T12 | 3 | Stelle mit Verlauf `[{gemerkt, 2026-11-25}]`, `nachfassenAm = null`. Großer Button „Beworben“, Datum 2026-12-01 nachgetragen | Verlauf `[gemerkt 2026-11-25, beworben 2026-12-01]`; aktueller Status Beworben; `nachfassenAm = 2026-12-15`, `nachfassenAutomatisch = true`; Stelle steht in Gruppe „Beworben“. |
| T13 | 3 | Ausgangslage nach T12: Wechsel mit Datum 2026-12-10 (Zukunft) bzw. 2026-11-30 (vor letztem Eintrag) | Jeweils Fehlermeldung, Verlauf unverändert. |
| T14 | 3 | Status Abgelehnt | Kein großer Button, keine Statuswechsel angeboten; „Letzten Schritt rückgängig“ verfügbar; Datumskorrektur im Verlauf weiterhin möglich. |
| T15a | 3 | Verlauf `[gemerkt 2026-11-25, beworben 2026-12-01, eingeladen 2026-12-04]`: Datum von „beworben“ auf 2026-12-05 korrigieren | Fehlermeldung (nach nächstem Eintrag), nichts geändert. |
| T15b | 3 | Gleiche Ausgangslage, `nachfassenAm = 2026-12-15`: Datum von „beworben“ auf 2026-12-02 korrigieren | Gespeichert; Verlauf zeigt 2026-12-02; `nachfassenAm = 2026-12-16`. |
| T16 | 3 | Nach T12 „Rückgängig“ | Verlauf `[gemerkt 2026-11-25]`, Status Gemerkt, `nachfassenAm = null`, kein Nachfasstermin in „Termine“. |
| T16b | 3 | Nach T12 `nachfassenAm` manuell auf 2026-12-20, dann „Rückgängig“ | `nachfassenAm` bleibt 2026-12-20, `nachfassenAutomatisch = false`; wird nicht unter „Termine“ angezeigt (Status Gemerkt). |
| T16c | 3 | Stelle Gemerkt seit 2026-11-25, `nachfassenAm` **vorher manuell** auf 2026-12-15 gesetzt. „Beworben“ am 2026-12-01 (Vorschlag wäre ebenfalls 2026-12-15), dann „Rückgängig“ | `nachfassenAm` bleibt 2026-12-15 (manuell, `nachfassenAutomatisch = false`). |
| T16d | 3 | Nach T12 Detailansicht öffnen, nur `notizen` ändern, speichern; dann „Rückgängig“ | `nachfassenAutomatisch` bleibt bis zum Rückgängig `true`; danach `nachfassenAm = null`. |
| T16e | 3 | Tab B ergänzt eine Notiz. Tab A wechselt von Gemerkt auf Beworben am 07.12.2026. B speichert zweimal. | Erst Konflikthinweis. Nach erneutem Speichern sind Notiz, Status Beworben, Nachfasstermin 21.12.2026 und `nachfassenAutomatisch = true` erhalten. |
| T17 | 3 | Status Gespräch geführt → „Eingeladen“ wählen | Erlaubt (weitere Runde), Verlauf ergänzt. |
| T17b | 3 | Status Eingeladen | „Beworben“ und „Gemerkt“ werden nicht angeboten; `pruefeUebergang("eingeladen","beworben")` = nicht erlaubt. |
| T17c | 3 | Status Angebot → großer Button „Angebot angenommen“ | Endstatus, Stelle in Gruppe „Angebot angenommen“, ihr Nachfasstermin erscheint nicht mehr unter „Termine“. |
| T17d | 3 | Stelle Gemerkt seit 2026-12-01, Frist 2026-12-09 (steht unter „Termine“ als bald) → „Anderer Status …“ | Angeboten werden genau „Beworben“ (großer Button) und „Nicht weiterverfolgt“; „Zurückgezogen“ fehlt. |
| T17e | 3 | Wie T17d → „Nicht weiterverfolgt“ am 2026-12-07 | Verlauf `[gemerkt 2026-12-01, nichtWeiterverfolgt 2026-12-07]`; Frist verschwindet aus „Termine“; Stelle in eingeklappter Gruppe „Nicht weiterverfolgt“, Verlauf und alle Felder bleiben erhalten; keine weiteren Statuswechsel angeboten; „Rückgängig“ stellt Gemerkt wieder her und die Frist erscheint wieder. |

### 5.4 Termine

| # | Ph. | Eingabe / Ausgangslage | Erwartetes Ergebnis |
|---|---|---|---|
| T18 | 3 | Stelle Gemerkt, Frist 2026-12-07 / 2026-12-06 / 2026-12-14 / 2026-12-15 | fällig „Frist heute“ / fällig „Frist abgelaufen“ / bald „in 7 Tagen“ / nicht angezeigt. |
| T19 | 3 | Stelle Beworben, Frist 2026-12-01 | Frist nicht angezeigt (nur bei Gemerkt). |
| T20 | 3 | Stelle Beworben, `nachfassenAm` 2026-12-10 / 2026-12-11 | bald „in 3 Tagen“ / nicht angezeigt. |
| T21a | 3 | Stelle Beworben, `nachfassenAm` 2026-12-04 → „Erledigt“ | Vorher fällig „seit 3 Tagen“; danach `nachfassenAm = null`, Termin verschwindet. |
| T21b | 3 | Gleiche Ausgangslage wie T21a (unabhängig) → „Neu setzen: +7 Tage“ | `nachfassenAm = 2026-12-14`, nicht mehr unter „Termine“. |
| T22 | 3 | Stelle Abgelehnt bzw. Gemerkt mit `nachfassenAm` 2026-12-01 | Nicht unter „Termine“. |

### 5.5 Backup

| # | Ph. | Eingabe / Ausgangslage | Erwartetes Ergebnis |
|---|---|---|---|
| T23 | 3 | 3 Stellen (Status Gemerkt, Beworben, Abgelehnt), ausgefülltes Profil, 2 Textbausteine → Export | Datei `bewerbungen-export-2026-12-07.json`; `letzterExport = exportiertAm`; Anzeige „Letzter Export heute“. |
| T24 | 3 | Datei aus T23 in frischem Browserprofil (leer) importieren | Zusammenfassung „Aktuell: 0 Stellen, 0 Bausteine, Profil leer → Datei: 3 Stellen (1 Gemerkt, 1 Beworben, 1 Abgelehnt), 2 Bausteine, Profil ausgefüllt, Exportdatum“. Nach „Ersetzen“ sind alle Felder, Checklisten und Verläufe identisch zum Original; `letzterExport` = `exportiertAm` der Datei. |
| T24b | 3 | Datei aus T23 in ein Profil mit 1 anderer Stelle importieren → Ersetzen | Danach genau die 3 Stellen aus der Datei; die vorherige Stelle ist weg. |
| T25 | 3 | Abgeschnittene JSON-Datei importieren | „Datei ist kein gültiges JSON“, Daten unverändert. |
| T26 | 3 | Gültiges JSON mit: Stelle ohne `firma` / Status `"unbekannt"` / Verlauf beginnt mit `angebot` / `url: "javascript:alert(1)"` / Datum `2026-02-30` / doppelte Baustein-ID / zwei Stellen mit gleicher normalisierter URL / `semester: 0` / `checkliste.lebenslaufAktuell: "ja"` / `bewerbungsUrl: "javascript:alert(1)"` / `kontaktIstAllgemein: "ja"` / Verlauf `gemerkt → zurueckgezogen` | Jeweils Meldung mit betroffenem Eintrag und Feld, Daten unverändert. |
| T27 | 3 | Gültige Datei, in der einer Stelle `notizen`, `nachfassenAm`, `checkliste`, `originalanzeigeUrl`, `bewerbungsUrl`, `kontakt`, `kontaktQuelleUrl`, `kontaktIstAllgemein` und `anschreibenEntwurf` fehlen | Import möglich; danach Textfelder `""`, `nachfassenAm = null`, `kontaktIstAllgemein = null`, `checkliste` drei `false`. |
| T28 | 3 | Import geprüft, Zusammenfassung angezeigt → „Abbrechen“ | Keine Änderung. |
| T29 | 3 | Mindestens 1 Stelle, Export am 2026-12-07; Anzeige mit `heute = 2026-12-21` und `heute = 2026-12-22` | „vor 14 Tagen“ nicht hervorgehoben / „vor 15 Tagen“ hervorgehoben. Ohne jeden Export: „Noch nie exportiert“, hervorgehoben. |
| T30 | 3 | Netzwerk-Tab während Statuswechsel, Export und Import | Keine Netzwerkanfragen. |

### 5.6 KI-Antwort einfügen

| Fall | Eingabe | Erwartetes Ergebnis |
|---|---|---|
| T31 | Nur Link und Frist, anschließend Titel und Firma ergänzen | Bis zusätzlich Anzeigentext oder Anforderungen vorliegen, lautet die Empfehlung „Mit KI ausfüllen“. |
| T32 | JSON mit Stunden als Zahl 20 | Die Vorschau zeigt 20, nach Übernahme ist der gespeicherte Wert der Text „20“. |
| T33 | JSON mit numerischer Frist | Die gesamte Antwort wird abgelehnt. |
| T34 | Bei unbekannter Kontaktart true einfügen, danach false vorschlagen | Zuerst „Übernehmen“, beim zweiten Vorschlag „Bisher: Ja“ und „Änderungen bestätigen“. |
| T35 | Eine andere Instanz speichert zwischen Vorschau und Bestätigung | Der aktuelle Stand erscheint bei der ersten Bestätigung oder bereits durch das Speicherereignis. Die fremde Änderung bleibt erhalten. |

---

## 6. Abnahmekriterien

### Phase 2 – Speichern und Schreiben

- [ ] Eine Stelle lässt sich auf dem iPhone in ca. 15 Sekunden speichern
      (kopierter Link, ein Tipp auf „Link merken“).
- [ ] Ungültige Eingaben werden abgewiesen, gespeicherte URL wie
      spezifiziert (T2–T4).
- [ ] Duplikate werden gemäß 2.2 erkannt, auch beim Bearbeiten (T5–T7c).
- [ ] Gespeicherte Stellen lassen sich nach dem Neuladen wieder öffnen,
      bearbeiten und im Prompt verwenden (T8, T8b).
- [ ] Beide Prompts lassen sich mit Vorschau vollständig kopieren; der
      kopierte Text entspricht exakt der Vorschau; Ausweichweg ohne
      Zwischenablage funktioniert (T9–T10b).
- [ ] Profil, Checkliste und Textbausteine bleiben nach dem Neuladen
      erhalten (T11).
- [ ] Fremde Inhalte werden nie als HTML ausgeführt (T11b); Speicherfehler
      verlieren keine Eingaben (T11c); zwei Fenster überschreiben sich
      nicht, auch nicht überlappend (T11f, T11i); offene Formulare bleiben
      bei fremden Änderungen und während des Speicherns erhalten (T11j,
      T11k, T11m, T11n, T11o); beschädigte Daten werden nie überschrieben (T11g);
      Sitzungsmodus ist erkennbar (T11h).
- [ ] Link-Regeln wie in 2.1 (T3, T3b).
- [ ] Recherche-Felder und Anschreiben-Entwurf werden geprüft, gespeichert
      und im Prompt korrekt verwendet (T10c–T10e).
- [ ] Keine Netzwerkanfragen an fremde Dienste (T11d).
- [ ] **Praxistest A1** (unten) bestanden.

**Praxistest A1 – echter Ablauf über zwei Tage** (manuell, auf dem iPhone
in der Home-Bildschirm-App):

1. Tag 1: Eine **echte** Stelle in ca. 15 Sekunden speichern
   (kopierter Link, ein Tipp auf „Link merken“).
2. „Mit KI ausfüllen“ wählen, den Prompt im externen Chat ausführen und die JSON-Antwort im Steckbrief einfügen. Vorschau prüfen und bestätigen.
3. Sobald Titel, Firma und Anzeigentext oder Anforderungen vorliegen, den Bewerbungs-Prompt kopieren und im Chat ausführen.
4. Den erhaltenen Anschreiben-Entwurf in `anschreibenEntwurf` einfügen
   und speichern. App schließen.
5. Tag 2: App über das Home-Bildschirm-Symbol öffnen, Stelle über die
   Stellenliste finden, Entwurf weiterbearbeiten, speichern, Seite neu
   laden – alle Angaben und die Änderung sind vorhanden.

Bestanden, wenn alle Schritte ohne Datenverlust und ohne Umweg gelingen.

**Datenwege bei A1 (bewusst):** Die **App** speichert die echten Daten
nur lokal auf dem iPhone. In Schritt 2 und 3 übermittle **ich selbst** per
Einfügen Daten an Claude/ChatGPT: beim Erfassungs-Prompt den Link der Stelle, beim Bewerbungs-Prompt zusätzlich Anzeigentext,
Motivation, Kontakt und mein Profil. Das ist der vorgesehene Gebrauch der
App (SPEC 3). Wer das für A1 vermeiden will, führt Schritt 2 und 3 mit
einer fiktiven Stelle aus und fügt das Ergebnis trotzdem in die echte
Stelle ein. **Ins Repo** gelangt nichts davon: In `HANDOFF.md`
wird nur „A1 bestanden/nicht bestanden“ mit Datum und ggf. dem Problem
(ohne Firmen-, Stellen- oder Personendaten) vermerkt.

### Phase 3 – Status, Übersicht und Backup (Version 1)

- [ ] Ein Tipp auf „Beworben“ ergänzt den Verlauf und aktualisiert die
      Übersicht (T1b, T12).
- [ ] Übergänge, Nachtragen, Korrigieren und Rückgängig verhalten sich wie
      spezifiziert, inkl. „Nicht weiterverfolgt“ (T13–T17e).
- [ ] Nachgetragene Daten und fällige Nachfasstermine werden korrekt
      angezeigt, inkl. Grenzen (T18–T22).
- [ ] Ein Export lässt sich in einem frischen Browserprofil vollständig
      wiederherstellen (T23, T24); fehlerhafte Dateien ändern nichts
      (T25, T26).
- [ ] „Letzter Export vor X Tagen“ wird korrekt angezeigt (T29).
- [ ] Keine Netzwerkanfragen (T30).
- [ ] Die lokale Übernahme der Recherche-Antwort erfüllt T31–T35.

---

## 7. Spätere Erweiterungen (nicht Version 1)

- **Offline-PWA:** Service Worker für vollständige Offline-Nutzung inkl.
  App-Start ohne Netz. (Manifest und Home-Bildschirm-Betrieb gibt es schon
  ab Phase 2, siehe 3.)
- **Automatische Recherche:** Die App sucht Originalanzeige, Bewerbungslink
  und Kontakt selbst und füllt die Recherche-Felder vor. Benötigt einen
  Such- oder KI-Dienst und damit Netzwerkzugriff, Schlüssel oder ein
  Backend – widerspricht den Regeln von Version 1 und braucht vorher eine
  eigene Entscheidung (siehe E1).
- **Statistiken:**
  - Als *abgeschickte Bewerbung* zählt jede Stelle mit einem Eintrag
    „Beworben“ im Verlauf. Stellen, die nur Gemerkt → Nicht weiterverfolgt
    durchlaufen haben, zählen nicht.
  - *Rücklaufquote* = Bewerbungen mit inhaltlicher Antwort (Eingeladen,
    Abgelehnt, Angebot) ÷ abgeschickte Bewerbungen. Eingangsbestätigungen
    zählen **nicht** als Antwort.
  - *Gesprächsquote* = Bewerbungen, die Eingeladen erreicht haben ÷
    abgeschickte Bewerbungen – getrennt von der Rücklaufquote ausgewiesen.
  - *Dauer bis zur Antwort* = Tage von „Beworben“ bis zum ersten Eintrag
    Eingeladen/Abgelehnt/Angebot (Median und Spanne).
- **Gerätesynchronisierung** zwischen iPhone und Desktop – ohne eigenen
  Server, Ansatz noch offen (z. B. Export/Import über Dateien-App).

---

## 8. Entscheidungen

| # | Datum | Entscheidung | Begründung |
|---|---|---|---|
| E1 | 2026-12-07 | **Recherche in Version 1 manuell per Prompt.** Die App erzeugt den Recherche-Prompt (2.4.2); ich führe ihn in Claude/ChatGPT mit Websuche aus und prüfe die Recherche-Felder nach der manuellen Eingabe oder lokalen Übernahme gemäß 2.4.3. Eine automatische Suche kommt frühestens als spätere Erweiterung (7). | Kein Server, keine externen Dienste, keine API-Schlüssel; die Quelle jeder Angabe prüfe ich selbst. |
| E2 | 2026-12-07 | **iPhone-Nutzung nur als Home-Bildschirm-App.** Wechsel zwischen Safari-Tab, Home-Bildschirm-App und anderen Geräten nur per Export/Import. | Home-Bildschirm-Apps sind von der 7-Tage-Löschung ausgenommen, haben aber einen eigenen, von Safari getrennten Speicher. |
| E3 | 2026-12-07 | **Status „Nicht weiterverfolgt“** als eigener Endstatus für gemerkte Stellen; „Zurückgezogen“ ist nur nach einer Bewerbung möglich. | Saubere Trennung zwischen „nie beworben“ und „Bewerbung beendet“, wichtig für Termine und spätere Statistiken. |
| E4 | 2026-12-07 | **Getrennte Recherche-Felder** (`originalanzeigeUrl`, `bewerbungsUrl`, `kontakt`, `kontaktQuelleUrl`, `kontaktIstAllgemein`) statt der Freitextfelder `ansprechperson` und `bewerbungsweg`. | Links sind klickbar und prüfbar, die Quelle des Kontakts ist belegt, und der Bewerbungs-Prompt kann die Anrede korrekt wählen. |
