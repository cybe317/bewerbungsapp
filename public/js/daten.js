/* Datenmodell (SPEC 1): Felddefinitionen, Standardwerte, neue Datensätze,
   Prüfung von Formulareingaben. Reine Funktionen ohne DOM. */

const FORMAT_VERSION = 1;

const KONTAKTANGABEN = [
  ["kontaktName", "Ansprechperson oder Team"],
  ["kontaktEmail", "E-Mail"],
  ["kontaktTelefon", "Telefon Recruiting"],
  ["kontaktZentrale", "Telefon Zentrale"],
  ["kontaktAnschrift", "Anschrift"]
];

/* Eine Definition für alle Stellenfelder: steuert Standardwerte,
   Prüfung und das Formular der Detailansicht. */
const STELLEN_FELDER = [
  { name: "url", label: "Link zur Anzeige", typ: "url", pflicht: true, gruppe: "Stelle" },
  { name: "titel", label: "Titel", typ: "text", gruppe: "Stelle" },
  { name: "firma", label: "Firma", typ: "text", gruppe: "Stelle" },
  { name: "stunden", label: "Stunden", typ: "text", gruppe: "Stelle", hinweis: "z. B. 15–20 h/Woche" },
  { name: "einstieg", label: "Einstieg", typ: "text", gruppe: "Stelle", hinweis: "z. B. ab sofort" },
  { name: "veroeffentlichtAm", label: "Veröffentlicht am", typ: "datum", gruppe: "Stelle" },
  { name: "bewerbungsfrist", label: "Bewerbungsfrist", typ: "datum", gruppe: "Stelle" },
  { name: "nachfassenAm", label: "Nachfassen am", typ: "datum", gruppe: "Stelle" },
  { name: "anzeigentext", label: "Anzeigentext", typ: "langtext", gruppe: "Anzeige" },
  { name: "anforderungen", label: "Anforderungen", typ: "langtext", gruppe: "Anzeige" },
  { name: "originalanzeigeUrl", label: "Originalanzeige (Firmenwebsite)", typ: "url", gruppe: "Recherche" },
  { name: "bewerbungsUrl", label: "Bewerbungslink", typ: "url", gruppe: "Recherche" },
  ...KONTAKTANGABEN.flatMap(([name, label]) => [
    { name, label, typ: "text", gruppe: "Recherche" },
    { name: name + "QuelleUrl", label: "Quelle für " + label, typ: "url", gruppe: "Recherche" }
  ]),
  { name: "kontakt", label: "Kontakt (Freitext)", typ: "langtext", gruppe: "Recherche" },
  { name: "kontaktQuelleUrl", label: "Quelle für den Kontakt", typ: "url", gruppe: "Recherche" },
  { name: "kontaktIstAllgemein", label: "Allgemeiner Kontakt, keine bestimmte Person", typ: "schalter", gruppe: "Recherche" },
  { name: "motivation", label: "Motivation", typ: "langtext", gruppe: "Bewerbung" },
  { name: "anschreibenEntwurf", label: "Anschreiben-Entwurf", typ: "langtext", gruppe: "Bewerbung", gross: true },
  { name: "notizen", label: "Notizen", typ: "langtext", gruppe: "Notizen" },
  { name: "learnings", label: "Learnings", typ: "langtext", gruppe: "Notizen" }
];

/* Statuswerte in der verbindlichen Reihenfolge (SPEC 2.6); die Übersicht
   in Phase 3 wird aus dieser Liste erzeugt. */
const STATUSWERTE = [
  { wert: "gemerkt", anzeige: "Gemerkt", endstatus: false },
  { wert: "beworben", anzeige: "Beworben", endstatus: false },
  { wert: "eingeladen", anzeige: "Eingeladen", endstatus: false },
  { wert: "gespraechGefuehrt", anzeige: "Gespräch geführt", endstatus: false },
  { wert: "angebot", anzeige: "Angebot", endstatus: false },
  { wert: "keineAntwort", anzeige: "Keine Antwort", endstatus: false },
  { wert: "angenommen", anzeige: "Angebot angenommen", endstatus: true },
  { wert: "abgelehnt", anzeige: "Abgelehnt", endstatus: true },
  { wert: "zurueckgezogen", anzeige: "Zurückgezogen", endstatus: true },
  { wert: "nichtWeiterverfolgt", anzeige: "Nicht weiterverfolgt", endstatus: true }
];

const STELLEN_GRUPPEN =["Stelle", "Anzeige", "Recherche", "Bewerbung", "Notizen"];

const CHECKLISTEN_PUNKTE = [
  { name: "lebenslaufAktuell", label: "Lebenslauf aktuell" },
  { name: "anschreibenAngepasst", label: "Anschreiben angepasst" },
  { name: "unterlagenAngehaengt", label: "Unterlagen angehängt" }
];

const PROFIL_FELDER = [
  { name: "studiengang", label: "Studiengang", typ: "text", hinweis: "z. B. B.Sc. Wirtschaftsinformatik" },
  { name: "semester", label: "Semester", typ: "zahl", min: 1, max: 30 },
  { name: "wunschStunden", label: "Wunschstunden pro Woche", typ: "zahl", min: 1, max: 40 },
  { name: "kenntnisse", label: "Kenntnisse", typ: "langtext", hinweis: "eine pro Zeile oder kommagetrennt" }
];

/* Projekt: genau drei Angaben (SPEC 1.3). */
const PROJEKT_FELDER = [
  { name: "name", label: "Name", typ: "text", pflicht: true },
  { name: "wasIchGemachtHabe", label: "Was ich gemacht habe", typ: "langtext" },
  { name: "welcheFaehigkeitDasBelegt", label: "Welche Fähigkeit das belegt", typ: "langtext" }
];

function standardwert(typ) {
  if (typ === "datum" || typ === "zahl") return null;
  if (typ === "schalter") return null;
  return "";
}

function neueId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
}

function leereCheckliste() {
  const liste = {};
  CHECKLISTEN_PUNKTE.forEach((p) => { liste[p.name] = false; });
  return liste;
}

function leeresProfil() {
  const profil = { projekte: [] };
  PROFIL_FELDER.forEach((f) => { profil[f.name] = standardwert(f.typ); });
  return profil;
}

function leereDaten() {
  return {
    formatVersion: FORMAT_VERSION,
    profil: leeresProfil(),
    stellen: [],
    textbausteine: [],
    infos: [],
    einstellungen: { letzterExport: null }
  };
}

/* Neue Stelle aus bereits geprüften Pflichtangaben. */
function neueStelle(pflichtangaben, heute) {
  const stelle = { id: neueId() };
  STELLEN_FELDER.forEach((f) => { stelle[f.name] = standardwert(f.typ); });
  stelle.url = pflichtangaben.url;
  stelle.titel = pflichtangaben.titel || "";
  stelle.firma = pflichtangaben.firma || "";
  stelle.fortschritt = "";
  stelle.checkliste = leereCheckliste();
  stelle.statusVerlauf = [{ status: "gemerkt", datum: heute }];
  stelle.nachfassenAutomatisch = false;
  return stelle;
}

function istObjekt(wert) {
  return wert !== null && typeof wert === "object" && !Array.isArray(wert);
}

function istNichtleererText(wert) {
  return typeof wert === "string" && wert.trim() !== "";
}

/* Grobe Strukturprüfung des gespeicherten Stands beim Laden (SPEC 2.9).
   Liefert null, wenn lesbar, sonst eine Beschreibung des Problems.
   Fehlende Hauptfelder sind erlaubt, vorhandene mit falschem Typ nicht. */
function pruefeGespeicherteStruktur(d) {
  if (!istObjekt(d)) return "kein Objekt";
  if (d.formatVersion !== FORMAT_VERSION) return "unbekannte formatVersion";
  if ("profil" in d) {
    if (!istObjekt(d.profil)) return "profil ist kein Objekt";
    if ("projekte" in d.profil &&
      (!Array.isArray(d.profil.projekte) || !d.profil.projekte.every(istObjekt))) {
      return "profil.projekte ist keine Liste von Objekten";
    }
  }
  if ("stellen" in d) {
    if (!Array.isArray(d.stellen)) return "stellen ist keine Liste";
    for (let i = 0; i < d.stellen.length; i++) {
      const s = d.stellen[i];
      const wo = "Stelle " + (i + 1);
      if (!istObjekt(s)) return wo + " ist kein Objekt";
      for (const feld of ["id", "url"]) {
        if (!istNichtleererText(s[feld])) return wo + ": " + feld + " fehlt";
      }
      for (const feld of ["titel", "firma"]) {
        if (typeof s[feld] !== "string") return wo + ": " + feld + " fehlt oder ist kein Text";
      }
      if (!Array.isArray(s.statusVerlauf) || s.statusVerlauf.length === 0 || !s.statusVerlauf.every(istObjekt)) {
        return wo + ": statusVerlauf fehlt oder ist ungültig";
      }
      if ("checkliste" in s && !istObjekt(s.checkliste)) return wo + ": checkliste ist kein Objekt";
    }
  }
  if ("textbausteine" in d) {
    if (!Array.isArray(d.textbausteine)) return "textbausteine ist keine Liste";
    const index = d.textbausteine.findIndex((b) => !istObjekt(b) || !istNichtleererText(b.id));
    if (index >= 0) {
      return "Textbaustein " + (index + 1) + ": id fehlt";
    }
  }
  if ("infos" in d) {
    if (!Array.isArray(d.infos)) return "infos ist keine Liste";
    /* Gleiche Regeln wie beim Backup-Import (SPEC Revision 9). */
    const ids = new Set();
    for (const [index, info] of d.infos.entries()) {
      const ort = "Info " + (index + 1);
      if (!istObjekt(info) || !istNichtleererText(info.id)) return ort + ": id fehlt";
      if (ids.has(info.id)) return ort + ": doppelte id";
      ids.add(info.id);
      try { pruefeInfoEintrag(info, ort); } catch (fehler) { return fehler.message; }
    }
  }
  if ("einstellungen" in d && !istObjekt(d.einstellungen)) return "einstellungen ist kein Objekt";
  return null;
}

/* Ergänzt nur tatsächlich fehlende Felder mit Standardwerten. Erwartet
   einen Stand, der pruefeGespeicherteStruktur bestanden hat. */
function ergaenzeStandardwerte(daten) {
  const voll = leereDaten();
  if (daten.profil) Object.assign(voll.profil, daten.profil);
  if (daten.textbausteine) voll.textbausteine = daten.textbausteine;
  if (daten.infos) voll.infos = daten.infos;
  if (daten.einstellungen) Object.assign(voll.einstellungen, daten.einstellungen);
  if (daten.stellen) {
    voll.stellen = daten.stellen.map((s) => {
      const stelle = Object.assign({}, s);
      STELLEN_FELDER.forEach((f) => {
        if (!(f.name in stelle)) stelle[f.name] = standardwert(f.typ);
      });
      if (!("fortschritt" in stelle)) stelle.fortschritt = "";
      stelle.checkliste = Object.assign(leereCheckliste(), s.checkliste || {});
      if (!("nachfassenAutomatisch" in stelle)) stelle.nachfassenAutomatisch = false;
      return stelle;
    });
  }
  return voll;
}

function istLeer(wert) {
  return wert === null || wert === undefined || wert === "" || wert === false;
}

/* Profil gilt als leer, wenn kein Feld ausgefüllt und kein Projekt da ist. */
function profilIstLeer(profil) {
  return PROFIL_FELDER.every((f) => istLeer(profil[f.name])) &&
    (!profil.projekte || profil.projekte.length === 0);
}

/* ---- Prüfung von Formulareingaben ----
   Eingaben sind Rohwerte aus dem Formular (Texte, Booleans).
   Ergebnis: { ok, werte, fehler: { feldname: meldung } }. */

function pruefeFeld(feld, roh, fehler, werte) {
  if (feld.typ === "schalter") {
    werte[feld.name] = roh ?? null;
    return;
  }
  const text = typeof roh === "string" ? roh.trim() : "";
  if (text === "") {
    if (feld.pflicht) fehler[feld.name] = "Pflichtfeld";
    werte[feld.name] = standardwert(feld.typ);
    return;
  }
  if (feld.typ === "url") {
    const geprueft = pruefeUrl(text);
    if (!geprueft.ok) fehler[feld.name] = "Kein gültiger Link";
    else werte[feld.name] = geprueft.url;
    return;
  }
  if (feld.typ === "datum") {
    if (!istGueltigesDatum(text)) fehler[feld.name] = "Kein gültiges Datum";
    else werte[feld.name] = text;
    return;
  }
  if (feld.typ === "zahl") {
    const zahl = Number(text);
    if (!Number.isInteger(zahl) || zahl < feld.min || zahl > feld.max) {
      fehler[feld.name] = "Ganze Zahl von " + feld.min + " bis " + feld.max;
    } else {
      werte[feld.name] = zahl;
    }
    return;
  }
  werte[feld.name] = text;
}

function pruefeEingaben(felder, eingaben) {
  const fehler = {};
  const werte = {};
  felder.forEach((f) => pruefeFeld(f, eingaben[f.name], fehler, werte));
  return { ok: Object.keys(fehler).length === 0, werte, fehler };
}

/* Stelle: Feldprüfung plus Duplikatprüfung gegen alle anderen Stellen. */
function pruefeStelle(felder, eingaben, stellen, eigeneId) {
  const ergebnis = pruefeEingaben(felder, eingaben);
  ergebnis.duplikat = null;
  if (ergebnis.ok && "url" in ergebnis.werte) {
    ergebnis.duplikat = findeDuplikat(stellen, ergebnis.werte.url, eigeneId);
    if (ergebnis.duplikat) ergebnis.ok = false;
  }
  return ergebnis;
}

const PFLICHT_FELDER = STELLEN_FELDER.filter((f) => f.pflicht);

/* Vergleich mit dem angezeigten Formular, auch nach einem Tab-Konflikt. */
function pruefeDetailaenderungen(ausgang, eingaben, stellen, id) {
  const geaendert = STELLEN_FELDER.filter(({ name }) => eingaben[name] !== ausgang[name]);
  return pruefeStelle(geaendert, eingaben, stellen, id);
}

/* Profil inkl. Projekte. Ein Projekt ohne Namen ist ein Fehler, damit
   keine Eingabe stillschweigend verloren geht. */
function pruefeProfil(eingaben) {
  const ergebnis = pruefeEingaben(PROFIL_FELDER, eingaben);
  ergebnis.projektFehler = [];
  ergebnis.werte.projekte = (eingaben.projekte || []).map((p, i) => {
    const projekt = pruefeEingaben(PROJEKT_FELDER, p);
    ergebnis.projektFehler[i] = projekt.fehler;
    if (!projekt.ok) ergebnis.ok = false;
    return projekt.werte;
  });
  return ergebnis;
}

const TEXTBAUSTEIN_FELDER = [
  { name: "titel", label: "Titel", typ: "text", pflicht: true },
  { name: "text", label: "Text", typ: "langtext", pflicht: true }
];
