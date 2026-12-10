/* Infos über mich (SPEC Revision 9): Eingaben erkennen, prüfen, Dubletten
   finden und für den Bewerbungs-Prompt aufbereiten. Reine Funktionen ohne DOM. */

/* Reihenfolge = Reihenfolge in Ansicht und Prompt. `namen` sind bekannte
   Rubrikbezeichnungen (klein geschrieben), `teilen` trennt Aufzählungen
   mit Komma in einzelne Einträge. */
const INFO_ARTEN = [
  { wert: "kenntnis", anzeige: "Kenntnisse & Werkzeuge", teilen: true, namen: ["kenntnisse", "kenntnis",
    "fachkenntnisse", "it-kenntnisse", "edv-kenntnisse", "technische kenntnisse", "skills", "hard skills",
    "fähigkeiten", "faehigkeiten", "kompetenzen", "fachliche kompetenzen", "werkzeuge", "tools", "software",
    "programmiersprachen", "technologien"] },
  { wert: "erfahrung", anzeige: "Erfahrung", namen: ["erfahrung", "berufserfahrung", "praxiserfahrung",
    "arbeitserfahrung", "berufliche erfahrung", "beruflicher werdegang", "werdegang", "praktika", "praktikum",
    "nebenjobs", "jobs", "ehrenamt", "ehrenamtliches engagement", "engagement", "experience", "work experience"] },
  { wert: "projekt", anzeige: "Projekte", namen: ["projekte", "projekt", "studienprojekte", "eigene projekte",
    "projects"] },
  { wert: "ausbildung", anzeige: "Ausbildung & Studium", namen: ["ausbildung", "studium", "bildung",
    "bildungsweg", "schulbildung", "schule", "hochschule", "akademischer werdegang", "education"] },
  { wert: "sprache", anzeige: "Sprachen", teilen: true, namen: ["sprachen", "sprache", "sprachkenntnisse",
    "languages"] },
  { wert: "zertifikat", anzeige: "Zertifikate & Kurse", namen: ["zertifikate", "zertifikat",
    "zertifizierungen", "kurse", "weiterbildung", "weiterbildungen", "fortbildungen", "certificates"] },
  { wert: "staerke", anzeige: "Stärken & Soft Skills", namen: ["stärken", "staerken", "soft skills",
    "softskills", "persönliche stärken", "persönliche kompetenzen", "eigenschaften"] },
  { wert: "sonstiges", anzeige: "Sonstiges", namen: ["sonstiges", "sonstige", "weiteres"] }
];

const INFO_MAX_LAENGE = 4000;
const INFO_PROMPT_WARNGRENZE = 12000;
/* Einträge dürfen nur diese Schlüssel haben; titel, zeitraum, ort werden vorangestellt. */
const INFO_JSON_SCHLUESSEL = ["art", "text", "titel", "zeitraum", "ort"];

function infoArtAnzeige(wert) {
  return INFO_ARTEN.find((a) => a.wert === wert)?.anzeige || "Sonstiges";
}

function normalisiereRubrik(text) {
  return String(text).toLowerCase().replace(/[*_#:]/g, "").replace(/\s+/g, " ").trim();
}

/* Art zu einem Rubriknamen, Artwert oder angezeigten Namen der App, sonst null. */
function artAusName(name) {
  const schluessel = normalisiereRubrik(name);
  return INFO_ARTEN.find((a) => a.wert === schluessel || a.namen.includes(schluessel) ||
    normalisiereRubrik(a.anzeige) === schluessel)?.wert || null;
}

/* Vergleichsschlüssel für Dubletten: Art plus Text ohne Unterschiede in
   Groß-/Kleinschreibung, Leerraum und Satzzeichen am Ende. */
function infoSchluessel(art, text) {
  return art + "|" + String(text).toLowerCase().replace(/\s+/g, " ").replace(/[\s.,;:!?…]+$/, "").trim();
}

/* Trennt an Komma/Semikolon außerhalb von Klammern – nur wenn jeder Teil
   ohne Klammerinhalt höchstens vier Wörter hat und der Text kein Satz ist
   (Satzzeichen am Ende oder ein Teil beginnt mit einem Satzanschluss). */
const SATZANSCHLUSS = /^(?:auch|und|aber|oder|sowie|insbesondere|vor allem|z\.\s?b\.|etwa|wobei|weil|da|dass|wenn|um|vor|nach|seit|ich|wir)(?=\s|$)/i;

function istKurzerBegriff(teil) {
  return teil.replace(/\([^()]*\)/g, " ").trim().split(/\s+/).length <= 4 && teil.length <= 80 &&
    !SATZANSCHLUSS.test(teil);
}

function teileAufzaehlung(text) {
  const teile = [];
  let tiefe = 0;
  let aktuell = "";
  for (const zeichen of text) {
    if ("([{".includes(zeichen)) tiefe++;
    if (")]}".includes(zeichen)) tiefe = Math.max(0, tiefe - 1);
    if ((zeichen === "," || zeichen === ";") && tiefe === 0) {
      teile.push(aktuell);
      aktuell = "";
    } else aktuell += zeichen;
  }
  teile.push(aktuell);
  const sauber = teile.map((t) => t.trim()).filter(Boolean);
  /* Ein Schlusspunkt allein macht noch keinen Satz („Python, SQL, Excel.“);
     Sätze erkennt istKurzerBegriff an Länge und Satzanschluss. */
  const woerter = (t) => t.replace(/\([^()]*\)/g, " ").trim().split(/\s+/).length;
  const istSatz = /[!?]$/.test(text.trim()) || (/\.$/.test(text.trim()) && sauber.some((t) => woerter(t) >= 3));
  if (sauber.length < 2 || istSatz || !sauber.every(istKurzerBegriff)) return [text.trim()];
  sauber[sauber.length - 1] = sauber[sauber.length - 1].replace(/\.$/, "");
  return sauber;
}

function pruefeInfoText(text, ort) {
  if (typeof text !== "string" || !text.trim()) throw new Error(ort + ": Text fehlt.");
  if (text.trim().length > INFO_MAX_LAENGE) {
    throw new Error(ort + ": Text ist länger als " + INFO_MAX_LAENGE + " Zeichen. Bitte aufteilen.");
  }
  return text.trim();
}

/* Gespeicherter oder bearbeiteter Eintrag (Import, Bearbeiten). */
function pruefeInfoEintrag(eintrag, ort) {
  if (!INFO_ARTEN.some((a) => a.wert === eintrag.art)) throw new Error(ort + ": unbekannte Art.");
  return { art: eintrag.art, text: pruefeInfoText(eintrag.text, ort) };
}

/* ---- JSON ---- */

function infoAusJsonEintrag(roh, ort) {
  if (typeof roh === "string") return { art: "sonstiges", text: pruefeInfoText(roh, ort) };
  if (!istObjekt(roh)) throw new Error(ort + ": Text oder Objekt mit art und text erwartet.");
  for (const schluessel of Object.keys(roh)) {
    if (!INFO_JSON_SCHLUESSEL.includes(schluessel)) throw new Error(ort + ": unbekanntes Feld " + schluessel + ".");
  }
  for (const schluessel of INFO_JSON_SCHLUESSEL) {
    if (roh[schluessel] != null && typeof roh[schluessel] !== "string") {
      throw new Error(ort + ": " + schluessel + " muss Text sein.");
    }
  }
  const kopf = [roh.titel, roh.zeitraum, roh.ort].map((t) => (t || "").trim()).filter(Boolean).join(", ");
  const text = pruefeInfoText(roh.text, ort);
  /* Die Grenze gilt für den gespeicherten Text einschließlich Titel, Zeitraum und Ort. */
  return { art: (roh.art && artAusName(roh.art)) || "sonstiges", text: pruefeInfoText(kopf ? kopf + ": " + text : text, ort) };
}

/* Objekt mit Rubriken als Schlüssel: {"Kenntnisse": ["Python", "SQL"], ...} */
function infosAusRubriken(objekt) {
  const eintraege = [];
  for (const [rubrik, wert] of Object.entries(objekt)) {
    if (wert === null || wert === "") continue;
    const art = artAusName(rubrik);
    const werte = Array.isArray(wert) ? wert : [wert];
    werte.forEach((einzeln, i) => {
      const ort = "Rubrik „" + rubrik + "“" + (werte.length > 1 ? ", Eintrag " + (i + 1) : "");
      if (typeof einzeln !== "string") throw new Error(ort + ": Text erwartet.");
      if (!einzeln.trim()) return;
      const text = pruefeInfoText(art ? einzeln : rubrik + ": " + einzeln, ort);
      const teile = INFO_ARTEN.find((a) => a.wert === art)?.teilen ? teileAufzaehlung(text) : [text];
      teile.forEach((t) => eintraege.push({ art: art || "sonstiges", text: t }));
    });
  }
  return eintraege;
}

function infosAusJson(wert) {
  let liste = null;
  if (Array.isArray(wert)) liste = wert;
  else if (istObjekt(wert) && Object.hasOwn(wert, "infos")) {
    if (!Array.isArray(wert.infos)) throw new Error("„infos“ muss eine Liste sein.");
    liste = wert.infos;
  } else if (istObjekt(wert)) return infosAusRubriken(wert);
  else throw new Error("Ein JSON-Objekt oder eine Liste wird erwartet.");
  return liste.map((roh, i) => infoAusJsonEintrag(roh, "Eintrag " + (i + 1)));
}

/* ---- Text ---- */

const AUFZAEHLUNG = /^(\s*)(?:[-*•–+▪·]|\d{1,2}[.)])\s+(.+)$/;
/* „Rubrik: Wert“ oder „Rubrik<Tab>Wert“ (aus PDF oder Tabelle kopiert). */
const RUBRIKZEILE = /^([^:\t\n]{2,40}?)[ \t]*(?::[ \t]+|\t+)(\S.*)$/;
/* Bis zu drei kurze Zeilen direkt vor einer Aufzählung sind eine Station
   („09/2024 – heute“, „Tutor, Beispiel-Uni“) und gehören zu jedem Punkt. */
const STATION_MAX_ZEILEN = 3;
const STATION_MAX_LAENGE = 120;
/* Zeitangabe wie 2023, 09/2024, „seit“, „heute“; DATUM nur mit Ziffern. */
const ZEITANGABE = /\b(?:\d{4}|\d{1,2}[./]\d{2,4}|heute|seit|bis)\b/i;
const DATUM = /\b(?:\d{4}|\d{1,2}[./]\d{2,4})\b/;
/* Satzende, aber nicht nach Abkürzungen wie „e. V.“, „Co.“, „Inc.“. */
const SATZENDE = /(?:[!?]|(?:^|\s)[^\s.]{4,}\.)$/;

/* Liefert { text, markdown } oder null. Eine unbekannte Zwischenzeile
   („**Werkstudent bei X**“, „Tutor:“) behält die Art der Rubrik darüber. */
function ueberschriftAus(zeile) {
  const t = zeile.trim();
  const markdown = t.match(/^#{1,6}\s+(.+?)\s*#*$/);
  if (markdown) return { text: markdown[1], markdown: true };
  const fett = t.match(/^(?:\*\*|__)(.+?)(?:\*\*|__):?$/);
  if (fett) return { text: fett[1], markdown: false };
  const mitDoppelpunkt = t.match(/^([^:]{2,40}):$/);
  if (mitDoppelpunkt) return { text: mitDoppelpunkt[1], markdown: false };
  if (t.length <= 40 && artAusName(t)) return { text: t, markdown: false };
  return null;
}

function ohneFett(text) {
  return text.replace(/\*\*(.+?)\*\*|__(.+?)__/g, "$1$2").replace(/\t+/g, " ").trim();
}

function zerlegeInfoText(text) {
  const eintraege = [];
  let art = null;
  let rubrikKopf = "";   // unbekannte Überschrift oder Zwischenzeile
  let stationsKopf = ""; // Station vor einer Aufzählung
  let stationUnterKopf = false; // schon eine Station unter dieser Zwischenzeile
  let gegliedert = false;
  let absatz = [];
  let absatzBeendet = false; // Leerzeile nach dem Absatz gesehen
  let letzter = null;

  function hinzufuegen(roh, zielArt, kopf) {
    const t = ohneFett(roh);
    if (!t) return;
    const teile = INFO_ARTEN.find((a) => a.wert === zielArt)?.teilen ? teileAufzaehlung(t) : [t];
    for (const teil of teile) {
      letzter = { art: zielArt, text: pruefeInfoText(kopf ? kopf + ": " + teil : teil, "Absatz „" + teil.slice(0, 30) + "…“") };
      eintraege.push(letzter);
    }
  }
  function absatzAbschliessen() {
    if (absatz.length) hinzufuegen(absatz.join("\n"), art || "sonstiges", rubrikKopf);
    absatz = [];
    absatzBeendet = false;
  }
  const istStation = () => absatz.length > 0 && absatz.length <= STATION_MAX_ZEILEN &&
    absatz.every((z) => z.length <= STATION_MAX_LAENGE &&
      (DATUM.test(z) || (!SATZENDE.test(z) && !SATZANSCHLUSS.test(z)))) &&
    (!absatzBeendet || absatz.some((z) => ZEITANGABE.test(z)));
  /* Bekannte Rubrik vor Doppelpunkt oder Tab wird ein Eintrag dieser Art. */
  function rubrikzeile(inhalt) {
    const treffer = inhalt.match(RUBRIKZEILE);
    const rubrikArt = treffer && artAusName(treffer[1]);
    if (!rubrikArt) return false;
    hinzufuegen(treffer[2], rubrikArt, "");
    return true;
  }

  for (const zeile of text.split("\n")) {
    if (!zeile.trim()) {
      if (absatz.length) absatzBeendet = true;
      letzter = null;
      continue;
    }
    const ueberschrift = ueberschriftAus(zeile);
    if (ueberschrift !== null) {
      absatzAbschliessen();
      const gefunden = artAusName(ueberschrift.text);
      if (gefunden) art = gefunden;
      else if (ueberschrift.markdown || !art) art = "sonstiges";
      rubrikKopf = gefunden ? "" : ohneFett(ueberschrift.text);
      stationsKopf = "";
      stationUnterKopf = false;
      gegliedert = true;
      letzter = null;
      continue;
    }
    const punkt = zeile.match(AUFZAEHLUNG);
    if (punkt) {
      if (istStation()) {
        /* Zweite Station unter derselben Zwischenzeile ersetzt beide. */
        if (stationUnterKopf) rubrikKopf = "";
        stationUnterKopf = true;
        stationsKopf = absatz.map(ohneFett).join(", ");
        absatz = [];
        absatzBeendet = false;
      } else absatzAbschliessen();
      gegliedert = true;
      if (!rubrikzeile(punkt[2].trim())) hinzufuegen(punkt[2], art || "sonstiges", [rubrikKopf, stationsKopf].filter(Boolean).join(", "));
      continue;
    }
    if (RUBRIKZEILE.test(zeile.trim()) && artAusName(zeile.trim().match(RUBRIKZEILE)[1])) {
      absatzAbschliessen();
      stationsKopf = "";
      rubrikzeile(zeile.trim());
      gegliedert = true;
      continue;
    }
    if (/^\s+\S/.test(zeile) && letzter && !absatz.length) {
      letzter.text = pruefeInfoText(letzter.text + "\n" + ohneFett(zeile), "Eintrag");
      continue;
    }
    if (absatzBeendet) absatzAbschliessen();
    if (!absatz.length) stationsKopf = "";
    absatz.push(ohneFett(zeile));
  }
  absatzAbschliessen();
  return { eintraege, gegliedert };
}

/* ---- Erkennen ---- */

/* Wann gilt eine Eingabe als JSON (SPEC Revision 9)?
   - ein ```-Codeblock,
   - die Eingabe beginnt wie JSON: { oder [ gefolgt von {, ", ', ], Zeilen-
     ende oder einer Zahlenliste („[1, 2]“) – nicht „[2024] Tutor …“ oder
     „[intern] …“, das bleibt Freitext,
   - eine klare Einleitung: erste Zeile, höchstens 80 Zeichen, endet mit
     Doppelpunkt; danach (auch nach Leerzeilen) ein JSON-Anfang wie oben.
   Ein Beispiel mitten in einem Satz bleibt Freitext. */
const JSON_ANFANG_QUELLE = String.raw`(?:\{|\[[ \t]*(?:[{"'\]]|\n|$|-?\d+(?:\.\d+)?[ \t]*(?:,|\][ \t]*(?:\n|$))))`;
const JSON_BEGINN = new RegExp("^" + JSON_ANFANG_QUELLE);
const JSON_EINLEITUNG = new RegExp(String.raw`^[^\n{[]{1,80}:[ \t]*(?:\n[ \t]*)*(?=` + JSON_ANFANG_QUELLE + ")");
/* Ein weiterer JSON-Anfang am Zeilenbeginn (für Reste nach dem Block). */
const JSON_ANFANG_ZEILE = new RegExp("^[ \\t]*" + JSON_ANFANG_QUELLE, "m");

const FEHLER_WEITERER_BLOCK = "Nach dem JSON-Block folgt ein weiterer Block. Bitte nur eine vollständige Antwort einfügen.";
const FEHLER_JSON = "Die Eingabe sieht wie JSON aus, ist aber ungültig oder unvollständig. Bitte den vollständigen Block einfügen.";

/* Ende des ersten vollständigen JSON-Werts ab Position 0 (Klammern außerhalb
   von Zeichenketten), oder -1, wenn er nicht abgeschlossen ist. */
function endeDesJsonWerts(text) {
  let tiefe = 0;
  let inText = false;
  for (let i = 0; i < text.length; i++) {
    const zeichen = text[i];
    if (inText) {
      if (zeichen === "\\") i++;
      else if (zeichen === '"') inText = false;
    } else if (zeichen === '"') inText = true;
    else if (zeichen === "{" || zeichen === "[") tiefe++;
    else if (zeichen === "}" || zeichen === "]") {
      tiefe--;
      if (tiefe === 0) return i;
    }
  }
  return -1;
}

/* JSON-Text für Infos oder null, wenn die Eingabe nicht wie JSON aussieht.
   Nach dem ersten vollständigen Wert darf auf derselben Zeile nichts mehr
   stehen (z. B. ein Komma), und es darf kein weiterer JSON-Block folgen;
   Begleittext in eigenen Zeilen ist erlaubt. */
function infoJsonText(text) {
  if (/^[ \t]*`{3}/m.test(text)) {
    const block = jsonKandidat(text);
    /* Auch außerhalb des Codeblocks darf kein weiterer Block beginnen. */
    if (JSON_ANFANG_ZEILE.test(text.replace(/`{3}[\s\S]*?(?:`{3}|$)/g, ""))) throw new Error(FEHLER_WEITERER_BLOCK);
    return block;
  }
  let anfang;
  if (JSON_BEGINN.test(text)) anfang = 0;
  else {
    const einleitung = text.match(JSON_EINLEITUNG);
    if (!einleitung) return null;
    anfang = einleitung[0].length;
  }
  const rest = text.slice(anfang);
  const ende = endeDesJsonWerts(rest);
  if (ende < 0) throw new Error(FEHLER_JSON);
  const danach = rest.slice(ende + 1);
  if (!/^[ \t]*(?:\n|$)/.test(danach)) throw new Error(FEHLER_JSON);
  if (JSON_ANFANG_ZEILE.test(danach)) throw new Error(FEHLER_WEITERER_BLOCK);
  return rest.slice(0, ende + 1);
}

/* Ergebnis: { format: "json" | "gegliedert" | "freitext", eintraege: [{ art, text }] }.
   Sieht die Eingabe wie JSON aus, gibt es keinen Rückfall auf Freitext. */
function erkenneInfos(eingabe) {
  const text = String(eingabe || "").replace(/\r\n?/g, "\n").trim();
  if (!text) throw new Error("Bitte zuerst Text einfügen.");
  let format;
  let eintraege;
  const kandidat = infoJsonText(text);
  if (kandidat !== null) {
    let wert;
    try { wert = JSON.parse(kandidat); }
    catch { throw new Error(FEHLER_JSON); }
    format = "json";
    eintraege = infosAusJson(wert);
  } else {
    const zerlegt = zerlegeInfoText(text);
    format = zerlegt.gegliedert ? "gegliedert" : "freitext";
    eintraege = zerlegt.eintraege;
  }
  const gesehen = new Set();
  eintraege = eintraege.filter((e) => {
    const schluessel = infoSchluessel(e.art, e.text);
    if (gesehen.has(schluessel)) return false;
    gesehen.add(schluessel);
    return true;
  });
  if (!eintraege.length) throw new Error("Keine Angaben gefunden.");
  return { format, eintraege };
}

/* Bearbeitung zusammenführen: nur Felder schreiben, die im Entwurf seit dem
   Öffnen geändert wurden. Hat ein anderes Fenster dasselbe Feld anders
   geändert, ist es ein Konflikt (nichts schreiben, nachfragen).
   aktuell/ausgang/eingabe: { art, text }. */
function fuehreInfoBearbeitungZusammen(aktuell, ausgang, eingabe) {
  const aenderung = {};
  const konflikte = [];
  for (const feld of ["art", "text"]) {
    if (eingabe[feld] === ausgang[feld]) continue;
    if (aktuell[feld] !== ausgang[feld] && aktuell[feld] !== eingabe[feld]) konflikte.push(feld);
    aenderung[feld] = eingabe[feld];
  }
  return { aenderung, konflikte };
}

/* Nur Einträge, die es mit gleicher Art und gleichem Text noch nicht gibt. */
function neueInfosOhneDubletten(eintraege, vorhandene) {
  const gesehen = new Set(vorhandene.map((i) => infoSchluessel(i.art, i.text)));
  return eintraege.filter((e) => {
    const schluessel = infoSchluessel(e.art, e.text);
    if (gesehen.has(schluessel)) return false;
    gesehen.add(schluessel);
    return true;
  });
}

/* ---- Prompts ---- */

function erzeugeLebenslaufPrompt() {
  const beispiel = { infos: [
    { art: "kenntnis", text: "Python (Pandas, 2 Jahre)" },
    { art: "erfahrung", text: "Werkstudent IT-Support, Beispiel GmbH, 2024–2025: Tickets bearbeitet, Skripte zur Automatisierung geschrieben" }
  ] };
  return { text: [
    "Ich hänge dir meinen Lebenslauf oder ein ähnliches Dokument an (z. B. Zeugnis, Projektbeschreibung).",
    "Zerlege ihn in einzelne, knappe Angaben für meine Bewerbungen als Werkstudent:in. Erfinde nichts.",
    "Nenne bei Erfahrung, Projekten und Ausbildung Zeitraum, Organisation und was ich konkret gemacht oder erreicht habe.",
    "Lass Anschrift, Geburtsdatum, Telefonnummer, E-Mail, Foto und Familienstand weg.",
    "Erlaubte Werte für art: " + INFO_ARTEN.map((a) => a.wert + " (" + a.anzeige + ")").join(", ") + ".",
    "Antworte nur mit einem JSON-Objekt in einem json-Codeblock in genau diesem Aufbau:",
    JSON.stringify(beispiel, null, 2)
  ].join("\n"), warnungen: [], hinweis: "Der Prompt enthält keine persönlichen Daten. Deinen Lebenslauf hängst du erst im KI-Chat an." };
}

/* Abschnitt für den Bewerbungs-Prompt, leer ohne Infos. */
function infoZeilen(infos) {
  if (!infos || !infos.length) return [];
  const zeilen = ["", "## Weitere Infos über mich",
    "Wähle daraus die Angaben aus, die zu dieser Stelle passen. Nicht jede Angabe muss vorkommen."];
  for (const art of INFO_ARTEN) {
    const auswahl = infos.filter((i) => i.art === art.wert);
    if (!auswahl.length) continue;
    zeilen.push("### " + art.anzeige, ...auswahl.map((i) => "- " + i.text.split("\n").join("\n  ")));
  }
  return zeilen;
}

function infoZeichen(infos) {
  return (infos || []).reduce((summe, i) => summe + i.text.length, 0);
}
