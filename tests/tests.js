/* Tests ohne Framework. Nur fiktive Daten (AGENTS.md). Die Nummern
   beziehen sich auf SPEC Abschnitt 5. */

const HEUTE = "2026-12-07";
const ergebnisse = [];
const alleTests = [];

/* Tests dürfen async sein; sie laufen nacheinander (siehe unten). */
function test(name, fn) {
  alleTests.push({ name, fn });
}

async function fuehreTestsAus() {
  for (const { name, fn } of alleTests) {
    try {
      await fn();
      ergebnisse.push({ name, ok: true });
    } catch (fehler) {
      ergebnisse.push({ name, ok: false, meldung: fehler.message });
    }
  }
}

function gleich(ist, soll, text) {
  const a = JSON.stringify(ist);
  const b = JSON.stringify(soll);
  if (a !== b) throw new Error((text ? text + ": " : "") + "erwartet " + b + ", erhalten " + a);
}

function wahr(wert, text) {
  if (!wert) throw new Error(text || "erwartet wahr");
}

function beispielStelle(url, ergaenzung) {
  const stelle = neueStelle({ url, titel: "Werkstudent Datenanalyse", firma: "Beispiel GmbH" }, HEUTE);
  return Object.assign(stelle, ergaenzung || {});
}

/* beimLesen: optionaler Haken, der einmal beim nächsten getItem läuft –
   nachdem gelesen wurde (simuliert ein anderes Fenster, das genau zwischen
   Lesen und Schreiben speichert). */
function ersatzSpeicher(schreibenSchlaegtFehl) {
  const inhalt = {};
  const sp = {
    inhalt,
    beimLesen: null,
    getItem: (k) => {
      const wert = k in inhalt ? inhalt[k] : null;
      const haken = sp.beimLesen;
      sp.beimLesen = null;
      if (haken) haken();
      return wert;
    },
    setItem: (k, v) => {
      if (schreibenSchlaegtFehl) throw new Error("QuotaExceededError");
      inhalt[k] = String(v);
    }
  };
  return sp;
}

/* ---- Datum ---- */

test("istGueltigesDatum", () => {
  gleich(istGueltigesDatum("2026-12-07"), true);
  gleich(istGueltigesDatum("2026-02-30"), false, "30. Februar");
  gleich(istGueltigesDatum("2026-2-3"), false);
  gleich(istGueltigesDatum(""), false);
});

test("anzeigeDatum", () => {
  gleich(anzeigeDatum("2026-12-07"), "07.12.2026");
  gleich(anzeigeDatum("kaputt"), "");
});

test("heuteLokal nutzt lokalen Kalendertag", () => {
  gleich(heuteLokal(new Date(2026, 11, 7, 23, 59)), "2026-12-07");
});

/* ---- 5.1 Speichern, URL, Duplikate ---- */

test("T1a neue Stelle", () => {
  const s = beispielStelle("https://beispiel-firma.de/jobs/42");
  gleich(s.statusVerlauf, [{ status: "gemerkt", datum: HEUTE }]);
  gleich(s.checkliste, { lebenslaufAktuell: false, anschreibenAngepasst: false, unterlagenAngehaengt: false });
  gleich(s.kontaktIstAllgemein, false);
  gleich(s.bewerbungsfrist, null);
  gleich(s.anschreibenEntwurf, "");
  gleich(s.nachfassenAutomatisch, false);
  wahr(typeof s.id === "string" && s.id.length > 0, "id");
});

test("T2 Pflichtfeld Firma fehlt", () => {
  const p = pruefeStelle(PFLICHT_FELDER, { url: "https://beispiel-firma.de/jobs/1", titel: "Titel", firma: "  " }, [], null);
  gleich(p.ok, false);
  gleich(p.fehler, { firma: "Pflichtfeld" });
});

test("T3 ungültige Links", () => {
  gleich(pruefeUrl("kein link").ok, false);
  gleich(pruefeUrl("ftp://beispiel.de/x").ok, false);
  gleich(pruefeUrl("javascript:alert(1)").ok, false);
  gleich(pruefeUrl("").ok, false);
});

test("T4 Link ohne Schema wird mit https:// gespeichert", () => {
  const p = pruefeStelle(PFLICHT_FELDER, { url: "  beispiel-firma.de/jobs/7 ", titel: "T", firma: "F" }, [], null);
  gleich(p.ok, true);
  gleich(p.werte.url, "https://beispiel-firma.de/jobs/7");
  wahr(erzeugeRecherchePrompt(beispielStelle(p.werte.url)).text.includes("Link: https://beispiel-firma.de/jobs/7"), "Prompt");
});

const T1A = beispielStelle("https://beispiel-firma.de/jobs/42");

test("T5 Duplikat mit www, Großschreibung, Schrägstrich, utm", () => {
  const d = findeDuplikat([T1A], "https://WWW.Beispiel-Firma.de/jobs/42/?utm_source=linkedin&utm_medium=social", null);
  gleich(d && d.id, T1A.id);
});

test("T5b Trackingnamen ohne Groß-/Kleinschreibung", () => {
  gleich(!!findeDuplikat([T1A], "https://beispiel-firma.de/jobs/42?UTM_Source=x&FBCLID=y", null), true);
});

test("T5c abweichende Pfad-Schreibweise ist kein Duplikat", () => {
  gleich(findeDuplikat([T1A], "https://beispiel-firma.de/Jobs/42", null), null);
});

test("T6 echter Parameter ist kein Duplikat", () => {
  gleich(findeDuplikat([T1A], "https://beispiel-firma.de/jobs/42?id=2", null), null);
});

test("T7 Normalisierung", () => {
  gleich(normalisiereUrl("http://beispiel.de/a/?b=2&a=1&fbclid=x#oben"), "beispiel.de/a?a=1&b=2");
});

test("T7b Ports", () => {
  gleich(normalisiereUrl("http://beispiel.de:80/a"), "beispiel.de/a");
  gleich(normalisiereUrl("https://beispiel.de:443/a"), "beispiel.de/a");
  gleich(normalisiereUrl("https://beispiel.de:80/a"), "beispiel.de:80/a");
  gleich(normalisiereUrl("https://beispiel.de:8443/a"), "beispiel.de:8443/a");
});

test("T7c Bearbeiten: eigene Stelle ausgenommen", () => {
  const a = beispielStelle("https://beispiel-firma.de/jobs/42");
  const b = beispielStelle("https://beispiel-firma.de/jobs/43");
  const eingaben = { url: "https://beispiel-firma.de/jobs/42?utm_source=x", titel: "T", firma: "F" };
  gleich(pruefeStelle(PFLICHT_FELDER, eingaben, [a, b], a.id).ok, true, "eigene");
  eingaben.url = "https://beispiel-firma.de/jobs/43";
  const p = pruefeStelle(PFLICHT_FELDER, eingaben, [a, b], a.id);
  gleich(p.ok, false);
  gleich(p.duplikat.id, b.id);
});

/* ---- 5.2 Prompts, Felder, Profil ---- */

test("T9 leeres Profil, keine Anzeige, keine Motivation", () => {
  const p = erzeugeBewerbungsPrompt(leeresProfil(), beispielStelle("https://beispiel-firma.de/jobs/1"));
  gleich(p.warnungen, ["Profil ist leer", "Kein Anzeigentext", "Keine Motivation"]);
  wahr(p.text.includes("\nProjekte: (keine Angabe)\n"), "Projektzeile");
  wahr(p.text.includes("Studiengang: (keine Angabe)"), "Studiengang");
  wahr(p.text.includes("Anzeigentext:\n(keine Angabe)"), "Anzeigentext");
});

test("T9b nur Studiengang, keine Projekte", () => {
  const profil = Object.assign(leeresProfil(), { studiengang: "B.Sc. Beispielinformatik" });
  const s = beispielStelle("https://beispiel-firma.de/jobs/1", { anzeigentext: "Fiktive Anzeige", motivation: "Fiktive Motivation" });
  gleich(erzeugeBewerbungsPrompt(profil, s).warnungen, ["Keine Projekte im Profil"]);
});

test("Projekte: drei Angaben je Zeile", () => {
  const profil = Object.assign(leeresProfil(), {
    projekte: [{ name: "Fiktives Projekt", wasIchGemachtHabe: "Dashboard gebaut", welcheFaehigkeitDasBelegt: "Datenvisualisierung" }]
  });
  const text = erzeugeBewerbungsPrompt(profil, beispielStelle("https://beispiel-firma.de/jobs/1")).text;
  wahr(text.includes("1. Name: Fiktives Projekt | Was ich gemacht habe: Dashboard gebaut | Welche Fähigkeit das belegt: Datenvisualisierung"), text);
});

test("T10 Recherche-Prompt ohne Profildaten, mit Antwortformat", () => {
  const s = beispielStelle("https://beispiel-firma.de/jobs/42");
  const p = erzeugeRecherchePrompt(s);
  ["Titel: Werkstudent Datenanalyse", "Firma: Beispiel GmbH", "Link: https://beispiel-firma.de/jobs/42",
    "Originalanzeige:", "Bewerbungslink:", "Kontakt:", "Kontakt ist allgemein:", "Quelle für den Kontakt:"]
    .forEach((teil) => wahr(p.text.includes(teil), teil));
  wahr(!p.text.includes("Studiengang") && !p.text.includes("Projekte"), "keine Profildaten");
  gleich(p.warnungen, []);
});

test("T10c Recherche-Felder prüfen und speichern", () => {
  const eingaben = { url: "https://beispiel-firma.de/jobs/1", titel: "T", firma: "F", bewerbungsUrl: "kein link" };
  let p = pruefeStelle(STELLEN_FELDER, eingaben, [], null);
  gleich(p.fehler.bewerbungsUrl, "Kein gültiger Link");
  Object.assign(eingaben, {
    bewerbungsUrl: "beispiel-firma.de/bewerben",
    kontakt: "karriere@beispiel-firma.de",
    kontaktIstAllgemein: true,
    kontaktQuelleUrl: "https://beispiel-firma.de/karriere"
  });
  p = pruefeStelle(STELLEN_FELDER, eingaben, [], null);
  gleich(p.ok, true);
  gleich(p.werte.bewerbungsUrl, "https://beispiel-firma.de/bewerben");
  gleich(p.werte.originalanzeigeUrl, "");
  const text = erzeugeBewerbungsPrompt(leeresProfil(), Object.assign(beispielStelle(eingaben.url), p.werte)).text;
  wahr(text.includes("karriere@beispiel-firma.de (allgemeiner Kontakt – bitte neutrale Anrede verwenden)"), "Anrede");
});

test("T10d Anrede persönlich und ohne Kontakt; keine Recherche-URLs im Prompt", () => {
  const s = beispielStelle("https://beispiel-firma.de/jobs/1", {
    kontakt: "Maria Beispiel, HR", kontaktIstAllgemein: false, bewerbungsUrl: "https://beispiel-firma.de/bewerben"
  });
  let text = erzeugeBewerbungsPrompt(leeresProfil(), s).text;
  wahr(text.includes("Maria Beispiel, HR (bestimmte Person – bitte persönlich anreden)"), "persönlich");
  wahr(!text.includes("https://"), "keine URL");
  s.kontakt = "";
  text = erzeugeBewerbungsPrompt(leeresProfil(), s).text;
  wahr(text.includes("(keine Angabe – bitte neutrale Anrede verwenden)"), "neutral");
});

test("T10e Anschreiben-Entwurf behält Absätze", () => {
  const entwurf = "Sehr geehrte Damen und Herren,\n\nfiktiver Absatz eins.\n\nFiktiver Absatz zwei.";
  const p = pruefeStelle(STELLEN_FELDER, { url: "https://beispiel-firma.de/jobs/1", titel: "T", firma: "F", anschreibenEntwurf: entwurf + "  \n" }, [], null);
  gleich(p.werte.anschreibenEntwurf, entwurf);
});

test("Profil: Zahlenbereiche und Projektnamen", () => {
  gleich(pruefeProfil({ semester: "0" }).fehler.semester, "Ganze Zahl von 1 bis 30");
  gleich(pruefeProfil({ semester: "31" }).ok, false);
  gleich(pruefeProfil({ semester: "2.5" }).ok, false);
  gleich(pruefeProfil({ wunschStunden: "41" }).ok, false);
  const ok = pruefeProfil({ semester: "5", wunschStunden: "20", projekte: [] });
  gleich(ok.werte.semester, 5);
  gleich(ok.werte.studiengang, "");
  const ohneName = pruefeProfil({ projekte: [{ name: "", wasIchGemachtHabe: "etwas" }] });
  gleich(ohneName.ok, false);
  gleich(ohneName.projektFehler[0].name, "Pflichtfeld");
});

test("profilIstLeer", () => {
  gleich(profilIstLeer(leeresProfil()), true);
  gleich(profilIstLeer(Object.assign(leeresProfil(), { semester: 3 })), false);
  gleich(profilIstLeer(Object.assign(leeresProfil(), { projekte: [{ name: "X" }] })), false);
});

test("Stellenliste: neueste zuerst, Gleichstand später angelegte zuerst", () => {
  const a = beispielStelle("https://beispiel.de/a", { statusVerlauf: [{ status: "gemerkt", datum: "2026-12-01" }] });
  const b = beispielStelle("https://beispiel.de/b", { statusVerlauf: [{ status: "gemerkt", datum: "2026-12-05" }] });
  const c = beispielStelle("https://beispiel.de/c", { statusVerlauf: [{ status: "gemerkt", datum: "2026-12-05" }] });
  gleich(stellenNeuesteZuerst([a, b, c]).map((s) => s.url), ["https://beispiel.de/c", "https://beispiel.de/b", "https://beispiel.de/a"]);
});

test("Sichere Links nur für unveränderte http/https-URLs", () => {
  gleich(istSichereUrl("https://beispiel.de/a"), true);
  gleich(istSichereUrl("beispiel.de/a"), false);
  gleich(istSichereUrl("javascript:alert(1)"), false);
  gleich(istSichereUrl(""), false);
});

/* ---- Link-Regeln (T3, T3b) ---- */

test("T3 weitere ungültige Links", () => {
  gleich(pruefeUrl("mailto:jobs@beispiel.de").ok, false, "mailto");
  gleich(pruefeUrl("team/jobs/73").ok, false, "ohne Schema, ohne Punkt");
  gleich(pruefeUrl("https://beispiel.de/a b").ok, false, "Leerzeichen");
});

test("T3b gültige Grenzfälle", () => {
  gleich(pruefeUrl("beispiel-firma.de/jobs/73?ziel=https://beispiel.de").url,
    "https://beispiel-firma.de/jobs/73?ziel=https://beispiel.de", ":// im Parameter");
  gleich(pruefeUrl("https://team/jobs/73").url, "https://team/jobs/73", "Host ohne Punkt mit Schema");
  gleich(pruefeUrl("beispiel.de:8080/jobs/1").url, "https://beispiel.de:8080/jobs/1", "Port");
  gleich(pruefeUrl("HTTPS://Beispiel.de/x").url, "HTTPS://Beispiel.de/x", "Schema groß");
});

test("Statuswerte: verbindliche Reihenfolge", () => {
  gleich(STATUSWERTE.map((s) => s.wert), ["gemerkt", "beworben", "eingeladen", "gespraechGefuehrt", "angebot",
    "keineAntwort", "angenommen", "abgelehnt", "zurueckgezogen", "nichtWeiterverfolgt"]);
});

/* ---- Speicher (2.9, T11, T11c, T11f–T11h) ---- */

function oeffneInstanz(sp, sperre) {
  return erzeugeDatenspeicher(sp, ladeDaten(sp), sperre);
}

test("T11 Speichern und Laden", async () => {
  const sp = ersatzSpeicher(false);
  const ds = oeffneInstanz(sp);
  gleich(await ds.aendere((d) => { d.profil.studiengang = "B.Sc. Beispiel"; }), { ok: true, nurSitzung: false });
  const geladen = ladeDaten(sp);
  gleich(geladen.zustand, "ok");
  gleich(geladen.daten.profil.studiengang, "B.Sc. Beispiel");
});

test("T11c Schreibfehler: Stand bleibt unverändert", async () => {
  const ds = oeffneInstanz(ersatzSpeicher(true));
  gleich(await ds.aendere((d) => { d.stellen.push(T1A); }), { ok: false, grund: "fehler" });
  gleich(ds.lesen().stellen.length, 0);
});

test("T11f zwei Instanzen überschreiben sich nicht", async () => {
  const sp = ersatzSpeicher(false);
  const a = oeffneInstanz(sp);
  const b = oeffneInstanz(sp);
  const pruefstelle = beispielStelle("https://beispiel.de/pruefstelle-73", { titel: "Prüfstelle 73" });
  gleich((await a.aendere((d) => { d.stellen.push(pruefstelle); })).ok, true, "A speichert");
  const setzeSemester = (d) => { d.profil.semester = 4; };
  gleich(await b.aendere(setzeSemester), { ok: false, grund: "konflikt" }, "B erkennt Konflikt");
  gleich(ladeDaten(sp).daten.stellen.length, 1, "Stelle von A noch da");
  gleich(b.lesen().stellen.length, 1, "B hat neuen Stand übernommen");
  gleich((await b.aendere(setzeSemester)).ok, true, "erneuter Versuch");
  const ende = ladeDaten(sp).daten;
  gleich(ende.stellen.length, 1);
  gleich(ende.profil.semester, 4);
  /* A muss jetzt ebenfalls den Konflikt erkennen. */
  gleich((await a.aendere((d) => { d.profil.studiengang = "X"; })).grund, "konflikt");
});

/* Überlappend: A hat den Bestand schon gelesen, da speichert B. Ohne
   gemeinsame Sperre (Kontrolle) geht B's Semester verloren; mit Sperre
   wartet B, bis A fertig ist, und erkennt dann den Konflikt. */
async function ueberlappendesSpeichern(sperreA, sperreB) {
  const sp = ersatzSpeicher(false);
  const a = oeffneInstanz(sp, sperreA);
  const b = oeffneInstanz(sp, sperreB);
  const pruefstelle = beispielStelle("https://beispiel.de/pruefstelle-73", { titel: "Prüfstelle 73" });
  const setzeSemester = (d) => { d.profil.semester = 4; };
  let speichernB = null;
  sp.beimLesen = () => { speichernB = b.aendere(setzeSemester); };
  const ergebnisA = await a.aendere((d) => { d.stellen.push(pruefstelle); });
  const ergebnisB = await speichernB;
  return { sp, b, ergebnisA, ergebnisB, setzeSemester };
}

test("T11i Kontrolle: ohne gemeinsame Sperre geht eine Änderung verloren", async () => {
  const sofort = (aufgabe) => Promise.resolve(aufgabe());
  const { sp, ergebnisA, ergebnisB } = await ueberlappendesSpeichern(sofort, sofort);
  gleich([ergebnisA.ok, ergebnisB.ok], [true, true], "beide melden Erfolg");
  gleich(ladeDaten(sp).daten.profil.semester, null, "Semester verloren (so sah der Fehler aus)");
});

test("T11i überlappendes Speichern mit gemeinsamer Sperre", async () => {
  const sperre = erzeugeWarteschlange();
  const { sp, b, ergebnisA, ergebnisB, setzeSemester } = await ueberlappendesSpeichern(sperre, sperre);
  gleich(ergebnisA.ok, true, "A speichert");
  gleich(ergebnisB, { ok: false, grund: "konflikt" }, "B wartet und erkennt Konflikt");
  gleich((await b.aendere(setzeSemester)).ok, true, "erneuter Versuch");
  const ende = ladeDaten(sp).daten;
  gleich(ende.stellen.length, 1);
  gleich(ende.profil.semester, 4);
});

test("Wartender Profilversand vergleicht mit dem Stand beim Absenden", async () => {
  const sp = ersatzSpeicher(false);
  let freigeben;
  const freigabe = new Promise((weiter) => { freigeben = weiter; });
  const a = oeffneInstanz(sp, (aufgabe) => freigabe.then(aufgabe));
  const b = oeffneInstanz(sp);
  const formularProfil = leeresProfil();
  const versand = a.aendere((daten) => { daten.profil = formularProfil; });
  try {
    wahr((await b.aendere((daten) => { daten.profil.studiengang = "Fiktives Fach"; })).ok);
    wahr(a.neuLaden(), "fremder Stand vor Freigabe eingetroffen");
  } finally {
    freigeben();
  }
  gleich(await versand, { ok: false, grund: "konflikt" });
  gleich(ladeDaten(sp).daten.profil.studiengang, "Fiktives Fach");
});

test("Sperre: Fehler in einer Aufgabe blockiert die nächste nicht", async () => {
  const sperre = erzeugeWarteschlange();
  let fehlerGesehen = false;
  try {
    await sperre(() => { throw new Error("fiktiv"); });
  } catch (fehler) {
    fehlerGesehen = true;
  }
  wahr(fehlerGesehen, "Fehler weitergegeben");
  gleich(await sperre(() => 7), 7);
});

test("T11f gelöschter Eintrag in anderer Instanz", async () => {
  const sp = ersatzSpeicher(false);
  const a = oeffneInstanz(sp);
  await a.aendere((d) => { d.stellen.push(T1A); });
  const b = oeffneInstanz(sp);
  await a.aendere((d) => { d.stellen = []; });
  const aendereStelle = (d) => {
    const s = d.stellen.find((x) => x.id === T1A.id);
    if (!s) return false;
    s.notizen = "Fiktiv";
  };
  gleich((await b.aendere(aendereStelle)).grund, "konflikt");
  gleich((await b.aendere(aendereStelle)).grund, "abgebrochen");
  gleich(ladeDaten(sp).daten.stellen.length, 0);
});

test("Fremde Instanz hinterlässt beschädigte Daten", async () => {
  const sp = ersatzSpeicher(false);
  const a = oeffneInstanz(sp);
  sp.inhalt[SPEICHER_SCHLUESSEL] = "{kaputt";
  gleich(a.neuLaden(), false);
  gleich((await a.aendere((d) => { d.profil.semester = 1; })).grund, "beschaedigt");
  gleich(sp.inhalt[SPEICHER_SCHLUESSEL], "{kaputt");
});

test("neuLaden übernimmt fremde Änderung", async () => {
  const sp = ersatzSpeicher(false);
  const a = oeffneInstanz(sp);
  const b = oeffneInstanz(sp);
  gleich(b.neuLaden(), false, "nichts geändert");
  await a.aendere((d) => { d.profil.semester = 2; });
  gleich(b.neuLaden(), true);
  gleich(b.lesen().profil.semester, 2);
  gleich((await b.aendere((d) => { d.profil.semester = 3; })).ok, true);
});

async function pruefeBeschaedigt(roh, grundTeil) {
  const sp = ersatzSpeicher(false);
  sp.inhalt[SPEICHER_SCHLUESSEL] = roh;
  const geladen = ladeDaten(sp);
  gleich(geladen.zustand, "beschaedigt", roh);
  gleich(geladen.rohdaten, roh);
  wahr(geladen.grund.includes(grundTeil), geladen.grund);
  const ds = erzeugeDatenspeicher(sp, geladen);
  gleich(await ds.aendere((d) => { d.profil.studiengang = "X"; }), { ok: false, grund: "gesperrt" });
  gleich(sp.inhalt[SPEICHER_SCHLUESSEL], roh, "unverändert");
}

test("T11g beschädigte Daten werden erkannt und nicht überschrieben", async () => {
  await pruefeBeschaedigt("{kaputt", "JSON");
  await pruefeBeschaedigt('{"formatVersion":1,"stellen":{"id":"x"}}', "stellen");
  await pruefeBeschaedigt('{"formatVersion":2}', "formatVersion");
  await pruefeBeschaedigt('{"stellen":[]}', "formatVersion");
  await pruefeBeschaedigt('{"formatVersion":1,"stellen":[{"id":"a","url":"https://beispiel.de","titel":"T","firma":"F"}]}', "statusVerlauf");
  await pruefeBeschaedigt('{"formatVersion":1,"profil":[]}', "profil");
  await pruefeBeschaedigt('{"formatVersion":1,"profil":{"projekte":{}}}', "projekte");
  await pruefeBeschaedigt('{"formatVersion":1,"textbausteine":[{"titel":"ohne id"}]}', "Textbaustein");
  await pruefeBeschaedigt("[]", "kein Objekt");
});

test("T11h ohne localStorage: nur Sitzung, deutlich gekennzeichnet", async () => {
  const geladen = ladeDaten(null);
  gleich(geladen.zustand, "nichtVerfuegbar");
  const ds = erzeugeDatenspeicher(null, geladen);
  const ergebnis = await ds.aendere((d) => { d.profil.studiengang = "X"; });
  gleich(ergebnis, { ok: true, nurSitzung: true });
  gleich(ds.lesen().profil.studiengang, "X");
  gleich(bestaetigung("Profil gespeichert", ergebnis),
    "Profil gespeichert – nur für diese Sitzung übernommen, geht beim Schließen verloren");
  gleich(bestaetigung("Profil gespeichert", { ok: true, nurSitzung: false }), "Profil gespeichert");
});

test("Laden ergänzt nur fehlende Felder", async () => {
  const sp = ersatzSpeicher(false);
  sp.inhalt[SPEICHER_SCHLUESSEL] = JSON.stringify({
    formatVersion: 1,
    stellen: [{ id: "a", url: "https://beispiel.de/a", titel: "T", firma: "F", notizen: "bleibt",
      statusVerlauf: [{ status: "gemerkt", datum: HEUTE }] }]
  });
  const geladen = ladeDaten(sp);
  gleich(geladen.zustand, "ok");
  const s = geladen.daten.stellen[0];
  gleich(s.kontaktIstAllgemein, false);
  gleich(s.nachfassenAutomatisch, false);
  gleich(s.notizen, "bleibt");
  gleich(s.nachfassenAm, null);
  gleich(s.checkliste.lebenslaufAktuell, false);
  gleich(geladen.daten.textbausteine, []);
});

/* ---- Ausgabe ---- */

fuehreTestsAus().then(() => {
  const fehlgeschlagen = ergebnisse.filter((e) => !e.ok);
  document.getElementById("zusammenfassung").textContent =
    ergebnisse.length + " Tests, " + fehlgeschlagen.length + " fehlgeschlagen";
  document.getElementById("zusammenfassung").className = fehlgeschlagen.length ? "fehler" : "ok";
  document.getElementById("ergebnisse").replaceChildren(...ergebnisse.map((e) => {
    const li = document.createElement("li");
    li.className = e.ok ? "ok" : "fehler";
    li.textContent = (e.ok ? "✓ " : "✗ ") + e.name + (e.ok ? "" : " – " + e.meldung);
    return li;
  }));
});
