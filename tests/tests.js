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
  gleich(s.kontaktIstAllgemein, null);
  gleich(s.bewerbungsfrist, null);
  gleich(s.anschreibenEntwurf, "");
  gleich(s.nachfassenAutomatisch, false);
  wahr(typeof s.id === "string" && s.id.length > 0, "id");
});

test("T2 Link genügt beim Merken", () => {
  const p = pruefeStelle(PFLICHT_FELDER, { url: "https://beispiel-firma.de/jobs/1", titel: "Titel", firma: "  " }, [], null);
  gleich(p.ok, true);
  gleich(p.fehler, {});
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
  wahr(erzeugeErfassungsPrompt(beispielStelle(p.werte.url)).text.includes("Link: https://beispiel-firma.de/jobs/7"), "Prompt");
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
  const p = erzeugeErfassungsPrompt(s);
  ["Link: https://beispiel-firma.de/jobs/42", ...KI_FELDER.map((feld) => JSON.stringify(feld.name))]
    .forEach((teil) => wahr(p.text.includes(teil), teil));
  wahr(!p.text.includes("Studiengang") && !p.text.includes("Projekte"), "keine Profildaten");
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

test("Übersicht: letzte Statusänderung zuerst, Gleichstand später angelegte zuerst", () => {
  const a = beispielStelle("https://beispiel.de/a", { statusVerlauf: [{ status: "gemerkt", datum: "2026-12-01" }] });
  const b = beispielStelle("https://beispiel.de/b", { statusVerlauf: [{ status: "gemerkt", datum: "2026-12-05" }] });
  const c = beispielStelle("https://beispiel.de/c", { statusVerlauf: [{ status: "gemerkt", datum: "2026-12-05" }] });
  gleich(statusGruppen([a, b, c])[0].stellen.map((s) => s.url), ["https://beispiel.de/c", "https://beispiel.de/b", "https://beispiel.de/a"]);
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
  gleich(s.kontaktIstAllgemein, null);
  gleich(s.nachfassenAutomatisch, false);
  gleich(s.notizen, "bleibt");
  gleich(s.nachfassenAm, null);
  gleich(s.checkliste.lebenslaufAktuell, false);
  gleich(geladen.daten.textbausteine, []);
});

function vorgemerkteStelle() {
  const stelle = beispielStelle("https://beispiel-firma.de/7");
  stelle.statusVerlauf[0].datum = "2026-11-25";
  return stelle;
}

function erwartetFehler(aktion, muster) {
  let meldung = "";
  try { aktion(); } catch (fehler) { meldung = fehler.message; }
  wahr(muster.test(meldung), "Erwarteter Fehler fehlt: " + muster + " / " + meldung);
}

test("T12–T16d Status, Korrektur und Rückgängig", () => {
  const s = vorgemerkteStelle();
  wechsleStatus(s, "beworben", "2026-12-01", HEUTE);
  gleich([aktuellerStatus(s), s.nachfassenAm, s.nachfassenAutomatisch], ["beworben", "2026-12-15", true]);
  for (const tag of ["2026-12-10", "2026-11-30"]) {
    erwartetFehler(() => wechsleStatus(s, "eingeladen", tag, HEUTE), /Datum|datum/);
    gleich(s.statusVerlauf.length, 2);
  }
  wechsleStatus(s, "eingeladen", "2026-12-04", HEUTE);
  erwartetFehler(() => korrigiereStatusdatum(s, 1, "2026-12-05", HEUTE), /datum/);
  korrigiereStatusdatum(s, 1, "2026-12-02", HEUTE);
  gleich(s.nachfassenAm, "2026-12-16");
  letzterSchrittZurueck(s);
  s.notizen = "Fiktive Notiz";
  letzterSchrittZurueck(s);
  gleich([aktuellerStatus(s), s.nachfassenAm, s.nachfassenAutomatisch], ["gemerkt", null, false]);
  for (const termin of ["2026-12-15", "2026-12-20"]) {
    setzeNachfassen(s, termin);
    wechsleStatus(s, "beworben", "2026-12-01", HEUTE);
    letzterSchrittZurueck(s);
    gleich([s.nachfassenAm, s.nachfassenAutomatisch], [termin, false]);
  }
});

test("T14/T17–T17e erlaubte Runden, Abschluss und verworfene Stellen", () => {
  const s = vorgemerkteStelle();
  s.bewerbungsfrist = "2026-12-09";
  gleich(UEBERGAENGE.get("gemerkt"), ["beworben", "nichtWeiterverfolgt"]);
  wechsleStatus(s, "nichtWeiterverfolgt", HEUTE, HEUTE);
  gleich(faelligeTermine([s], HEUTE), []);
  letzterSchrittZurueck(s);
  gleich(faelligeTermine([s], HEUTE).length, 1);
  for (const status of ["beworben", "eingeladen", "gespraechGefuehrt", "eingeladen", "gespraechGefuehrt", "angebot", "angenommen"]) {
    wechsleStatus(s, status, HEUTE, HEUTE);
  }
  gleich(statusGruppen([s])[0].wert, "angenommen");
  gleich(pruefeUebergang("eingeladen", "beworben"), false);
  for (const status of STATUSWERTE.filter((s) => s.endstatus)) gleich(UEBERGAENGE.has(status.wert), false);
});

test("T18–T22 Terminfenster, Sortierung und manuelles Nachfassen", () => {
  const s = vorgemerkteStelle();
  for (const [tag, tage] of [["07", 0], ["06", -1], ["14", 7], ["15", null]]) {
    s.bewerbungsfrist = "2026-12-" + tag;
    gleich(faelligeTermine([s], HEUTE)[0]?.tage ?? null, tage);
  }
  s.bewerbungsfrist = "2026-12-01";
  wechsleStatus(s, "beworben", HEUTE, HEUTE);
  for (const [tag, tage] of [["10", 3], ["11", null], ["04", -3]]) {
    setzeNachfassen(s, "2026-12-" + tag);
    gleich(faelligeTermine([s], HEUTE).map((t) => t.tage), tage === null ? [] : [tage]);
  }
  setzeNachfassen(s, null);
  gleich(faelligeTermine([s], HEUTE), []);
  setzeNachfassen(s, datumPlusTage(HEUTE, 7));
  gleich(s.nachfassenAm, "2026-12-14");
  setzeNachfassen(s, "2026-12-01");
  wechsleStatus(s, "abgelehnt", HEUTE, HEUTE);
  gleich(faelligeTermine([s], HEUTE), []);
  const offen = vorgemerkteStelle();
  offen.nachfassenAm = s.nachfassenAm;
  gleich(faelligeTermine([offen], HEUTE), []);
});

function fiktiverExport() {
  const daten = leereDaten();
  daten.profil.semester = 4;
  daten.stellen = [1, 2, 3].map((n) => beispielStelle("https://beispiel-firma.de/" + n));
  wechsleStatus(daten.stellen[1], "beworben", HEUTE, HEUTE);
  wechsleStatus(daten.stellen[2], "beworben", HEUTE, HEUTE);
  wechsleStatus(daten.stellen[2], "abgelehnt", HEUTE, HEUTE);
  daten.textbausteine = [1, 2].map((n) => ({ id: String(n), titel: "Beispiel", text: "Fiktiver Text" }));
  return erzeugeExport(daten, HEUTE + "T12:00:00.000Z");
}

test("T23/T24/T29 vollständiges Backup und Exportalter", () => {
  const datei = fiktiverExport();
  const daten = pruefeImport(JSON.stringify(datei), HEUTE);
  // Objekt-Schlüsselreihenfolge ist für JSON-Daten unerheblich.
  for (const [i, s] of datei.daten.stellen.entries()) {
    for (const name of Object.keys(s)) gleich(daten.stellen[i][name], s[name]);
  }
  gleich(daten.profil, { ...Object.fromEntries(PROFIL_FELDER.map((f) => [f.name, datei.daten.profil[f.name]])), projekte: [] });
  gleich(daten.textbausteine, datei.daten.textbausteine);
  gleich(daten.einstellungen.letzterExport, datei.exportiertAm);
  gleich(exportHinweis(daten, HEUTE).text, "Letzter Export heute");
  gleich(exportHinweis(daten, "2026-12-21").hervorheben, false);
  gleich(exportHinweis(daten, "2026-12-22").hervorheben, true);
  daten.einstellungen.letzterExport = null;
  gleich(exportHinweis(daten, HEUTE), { text: "Noch nie exportiert", hervorheben: true });
});

test("T25/T26 beschädigte Dateien und ungültige Modellfelder", () => {
  erwartetFehler(() => pruefeImport("{", HEUTE), /Datei ist kein gültiges JSON/);
  for (const [aendere, muster] of [
    [(d) => delete d.stellen[0].firma, /firma/],
    [(d) => d.stellen[0].url = "kein link", /Link zur Anzeige.*HTTPS-Link/],
    [(d) => d.stellen[0].statusVerlauf[0].status = "unbekannt", /statusVerlauf/],
    [(d) => d.stellen[0].statusVerlauf[0].status = "angebot", /statusVerlauf/],
    [(d) => d.stellen[0].statusVerlauf.push({ status: "zurueckgezogen", datum: HEUTE }), /statusVerlauf/],
    [(d) => d.stellen[0].bewerbungsfrist = "2026-02-30", /Bewerbungsfrist.*gültiges Datum/],
    [(d) => d.stellen[1].url = d.stellen[0].url + "?UTM_Source=test", /doppelte url/],
    [(d) => d.stellen[1].id = d.stellen[0].id, /doppelte id/],
    [(d) => d.textbausteine[1].id = d.textbausteine[0].id, /doppelte id/],
    [(d) => d.profil.semester = 0, /Semester.*1 bis 30/],
    [(d) => d.stellen[0].checkliste.lebenslaufAktuell = "ja", /checkliste/],
    [(d) => d.stellen[0].bewerbungsUrl = "ftp://beispiel.de", /Bewerbungslink.*HTTPS-Link/],
    [(d) => d.stellen[0].kontaktIstAllgemein = "ja", /Allgemeiner Kontakt.*true oder false/]
  ]) {
    const datei = fiktiverExport();
    aendere(datei.daten);
    erwartetFehler(() => pruefeImport(JSON.stringify(datei), HEUTE), muster);
  }
});

test("T27 fehlende optionale Importfelder erhalten Modellstandardwerte", () => {
  const datei = fiktiverExport();
  const s = datei.daten.stellen[0];
  const standard = neueStelle(s, HEUTE);
  const namen = ["notizen", "nachfassenAm", "checkliste", "originalanzeigeUrl", "bewerbungsUrl", "kontakt", "kontaktQuelleUrl", "kontaktIstAllgemein", "anschreibenEntwurf", "nachfassenAutomatisch"];
  namen.forEach((name) => delete s[name]);
  const eingelesen = pruefeImport(JSON.stringify(datei), HEUTE).stellen[0];
  namen.forEach((name) => gleich(eingelesen[name], standard[name]));
});

test("T24b bestätigter Import ersetzt den Bestand genau einmal", async () => {
  const sp = ersatzSpeicher(false);
  const ds = oeffneInstanz(sp);
  await ds.aendere((d) => { d.stellen.push(vorgemerkteStelle()); });
  const neu = pruefeImport(JSON.stringify(fiktiverExport()), HEUTE);
  let anzahl = 0;
  const schreiben = sp.setItem;
  sp.setItem = (schluessel, wert) => { anzahl++; schreiben(schluessel, wert); };
  wahr((await ds.aendere((d) => Object.assign(d, neu), true)).ok);
  gleich(anzahl, 1);
  gleich(ladeDaten(sp).daten.stellen.map((s) => s.id), neu.stellen.map((s) => s.id));
});

test("Abgebrochene Reparatur bei Schreibfehler bewahrt Rohdaten", async () => {
  const sp = ersatzSpeicher(true);
  sp.inhalt[SPEICHER_SCHLUESSEL] = "{kaputt";
  const ds = oeffneInstanz(sp);
  const neu = pruefeImport(JSON.stringify(fiktiverExport()), HEUTE);
  gleich((await ds.aendere((d) => Object.assign(d, neu), true)).grund, "fehler");
  gleich(ds.modus, "gesperrt");
  gleich(sp.inhalt[SPEICHER_SCHLUESSEL], "{kaputt");
});

test("Detailkonflikt: Notiz behält fremden Nachfasstermin und Automatik", async () => {
  const sp = ersatzSpeicher(false);
  const a = oeffneInstanz(sp);
  const stelle = vorgemerkteStelle();
  await a.aendere((d) => { d.stellen.push(stelle); });
  const b = oeffneInstanz(sp);
  const ausgang = { notizen: "", nachfassenAm: "", url: stelle.url };
  const eingabe = { ...ausgang, notizen: "Fiktive Notiz" };
  await a.aendere((d) => wechsleStatus(d.stellen[0], "beworben", HEUTE, HEUTE));
  const pruefung = pruefeDetailaenderungen(ausgang, eingabe, b.lesen().stellen, stelle.id);
  gleich(pruefung.werte, { notizen: "Fiktive Notiz" });
  const schreiben = (d) => Object.assign(d.stellen[0], pruefung.werte);
  gleich((await b.aendere(schreiben)).grund, "konflikt");
  wahr((await b.aendere(schreiben)).ok);
  const ende = ladeDaten(sp).daten.stellen[0];
  gleich([ende.notizen, ende.nachfassenAm, ende.nachfassenAutomatisch], [eingabe.notizen, "2026-12-21", true]);
  gleich(pruefeDetailaenderungen({ nachfassenAm: "2026-12-21" }, { nachfassenAm: "" }, [], stelle.id).werte, { nachfassenAm: null });
});

test("Nur Link: Neuladen und Dateirundlauf mit Fortschritt", () => {
  const d = leereDaten();
  const stelle = neueStelle({ url: "https://beispiel-firma.de/job/5" }, HEUTE);
  d.stellen.push(stelle);
  stelle.fortschritt = "erfassung";
  const geladen = deuteRohdaten(JSON.stringify(d));
  gleich(geladen.zustand, "ok");
  const kopie = pruefeImport(JSON.stringify(erzeugeExport(geladen.daten, HEUTE + "T12:00:00Z")), HEUTE).stellen[0];
  gleich([kopie.titel, kopie.firma, stellenTitel(kopie), naechsterSchritt(kopie, HEUTE)],
    ["", "", "beispiel-firma.de/job/5", "KI-Antwort einfügen"]);
  delete stelle.anforderungen;
  delete stelle.fortschritt;
  gleich(deuteRohdaten(JSON.stringify(d)).daten.stellen[0].anforderungen, "");
  gleich(pruefeImport(JSON.stringify(erzeugeExport(d, HEUTE + "T12:00:00Z")), HEUTE).stellen[0].fortschritt, "");
});

test("Erfassungs-JSON: Begleittext, Leereinträge, Typen und geschützte Felder", () => {
  const zaun = String.fromCharCode(96).repeat(3);
  const text = ["Antwort:", zaun + "json", '{"titel":"Beispiel","bewerbungsfrist":null}', zaun, "Ende"].join("\n");
  gleich(pruefeKiAntwort(text), { titel: "Beispiel" });
  gleich(pruefeKiAntwort('Hier die Daten: {"firma":"Beispiel GmbH"} Ende.'), { firma: "Beispiel GmbH" });
  gleich(pruefeKiAntwort('{"kontaktIstAllgemein":false,"kontaktQuelleUrl":"beispiel.de/team"}'),
    { kontaktIstAllgemein: false, kontaktQuelleUrl: "https://beispiel.de/team" });
  for (const falsch of ["{", "[]", "{}", '{"stunden":[]}', '{"notizen":"x"}', '{"titel":"OK","bewerbungsfrist":"2026-02-30"}', '{"bewerbungsUrl":"ftp://beispiel.de"}']) {
    erwartetFehler(() => pruefeKiAntwort(falsch), /JSON|Feld|Datentyp|Angaben|Datum|Link/);
  }
  wahr(erzeugeBewerbungsPrompt(leeresProfil(), { ...T1A, anforderungen: "Fiktiver Nachweis" }).text.includes("Fiktiver Nachweis"));
});

test("Nächster Schritt: jede Tabellenzeile, Daten und Status haben Vorrang", () => {
  const s = neueStelle({ url: "https://beispiel.de/job" }, HEUTE);
  const schritt = () => naechsterSchritt(s, HEUTE);
  gleich(schritt(), "Mit KI ausfüllen");
  s.fortschritt = "erfassung";
  gleich(schritt(), "KI-Antwort einfügen");
  s.fortschritt = "";
  s.bewerbungsfrist = HEUTE;
  gleich(schritt(), "Mit KI ausfüllen");
  s.titel = "Prüfstelle";
  gleich(schritt(), "Mit KI ausfüllen");
  s.firma = "Beispiel GmbH";
  gleich(schritt(), "Mit KI ausfüllen");
  s.anforderungen = "Beispielanforderung";
  gleich(schritt(), "Bewerbungs-Prompt kopieren");
  s.fortschritt = "anschreiben";
  gleich(schritt(), "Entwurf einfügen");
  s.anschreibenEntwurf = "Beispiel";
  gleich(schritt(), "Zum Bewerbungsportal");
  s.fortschritt = "portal";
  gleich(schritt(), "Als beworben markieren");
  wechsleStatus(s, "beworben", HEUTE, HEUTE);
  gleich(schritt(), "Antwort erfassen");
  setzeNachfassen(s, HEUTE);
  gleich(schritt(), "Nachfassen");
  wechsleStatus(s, "abgelehnt", HEUTE, HEUTE);
  gleich(schritt(), "Verlauf ansehen");
});

test("KI-Antwort mit numerischen Stunden und falschen Datums- oder Schaltertypen", () => {
  gleich(pruefeKiAntwort('{"stunden":20}'), { stunden: "20" });
  for (const name of ["kontaktIstAllgemein", "bewerbungsfrist", "bewerbungsUrl"]) {
    erwartetFehler(() => pruefeKiAntwort(JSON.stringify({ [name]: 20 })), /Datentyp/);
  }
});

test("Importfehler bei titelloser Stelle nennt Domain und Pfad", () => {
  const datei = fiktiverExport();
  Object.assign(datei.daten.stellen[0], { titel: "", url: "https://beispiel.de/jobs/7", stunden: [] });
  erwartetFehler(() => pruefeImport(JSON.stringify(datei), HEUTE), /beispiel\.de\/jobs\/7.*Stunden/);
});

test("Kontakt aus Altbestand bleibt vollständig und bietet Kontaktwege", () => {
  const exportdatei = fiktiverExport();
  const alt = exportdatei.daten.stellen[0];
  const text = "Team Beispiel, team@beispiel.invalid, +49 30 000000, Beispielweg 7";
  alt.kontakt = text;
  KONTAKTANGABEN.forEach(([name]) => { delete alt[name]; delete alt[name + "QuelleUrl"]; });
  const daten = pruefeImport(JSON.stringify(exportdatei), HEUTE);
  const stelle = daten.stellen[0];
  const wege = freitextKontaktwege(stelle.kontakt);
  gleich(wege.map((weg) => weg.href), ["mailto:team@beispiel.invalid", "tel:+4930000000"]);
  const neu = vergleicheKontaktangabe(stelle, "kontaktTelefon", "+49 30 000001", "", wege);
  wahr(neu.konflikt);
  gleich(neu.bisher, "+49 30 000000");
  Object.assign(stelle, pruefeKiAntwort('{"kontaktName":"Team Beispiel","kontaktEmail":"team@beispiel.invalid","bewerbungsfrist":"2026-12-20"}'));
  gleich(pruefeImport(JSON.stringify(erzeugeExport(daten, exportdatei.exportiertAm)), HEUTE).stellen[0], stelle);
  gleich(stelle.kontakt, text);
  gleich(kontaktAktion("kontaktEmail", "a@beispiel.invalid?bcc=x"), "");
});

test("Kontaktvorschlag bindet Quelle an die gewählte Nummer", () => {
  const stelle = { kontaktTelefon: "+49 30 000000", kontaktTelefonQuelleUrl: "https://beispiel.de/team" };
  const gleichwertig = vergleicheKontaktangabe(stelle, "kontaktTelefon", "+49-30-000000", "", []);
  wahr(gleichwertig.gleich);
  gleich(gleichwertig.auswahl, {});
  const neu = vergleicheKontaktangabe(stelle, "kontaktTelefon", "030 000001", "https://beispiel.de/jobs", []);
  wahr(neu.konflikt);
  gleich(neu.auswahl, { kontaktTelefon: "030 000001", kontaktTelefonQuelleUrl: "https://beispiel.de/jobs" });
});

test("Linkvorschau behält den Original-Link bei reinem Formatunterschied", () => {
  const feld = { typ: "url" };
  const alt = "https://beispiel.de/job?titel=A%20B&id=7";
  wahr(gleicherVorschlagswert(feld, alt, "https://beispiel.de/job?id=7&titel=A+B"));
  gleich(gleicherVorschlagswert(feld, alt, alt + "#bewerben"), false);
  gleich(gleicherVorschlagswert(feld, alt, alt.replace("id=7", "id=8")), false);
});

/* ---- Revision 9: Infos über mich (nur fiktive Angaben) ---- */

function fehlerText(fn) {
  try { fn(); } catch (fehler) { return fehler.message; }
  return "";
}

test("R9 JSON aus dem Lebenslauf-Prompt mit Begleittext", () => {
  const antwort = "Hier ist das Ergebnis:\n```json\n" + JSON.stringify({ infos: [
    { art: "kenntnis", text: "Python (Pandas)" },
    { art: "erfahrung", titel: "Werkstudent IT", zeitraum: "2024–2025", ort: "Beispiel GmbH", text: "Skripte geschrieben" },
    { art: "Hobby", text: "Klettern" },
    { art: "kenntnis", text: "<b>SQL</b>" }
  ] }) + "\n```\nViel Erfolg!";
  const ergebnis = erkenneInfos(antwort);
  gleich(ergebnis.format, "json");
  gleich(ergebnis.eintraege, [
    { art: "kenntnis", text: "Python (Pandas)" },
    { art: "erfahrung", text: "Werkstudent IT, 2024–2025, Beispiel GmbH: Skripte geschrieben" },
    { art: "sonstiges", text: "Klettern" },
    { art: "kenntnis", text: "<b>SQL</b>" }
  ]);
  gleich(erkenneInfos('[{"art":"sprache","text":"Englisch C1"}, "Führerschein B"]').eintraege,
    [{ art: "sprache", text: "Englisch C1" }, { art: "sonstiges", text: "Führerschein B" }]);
});

test("R9 JSON mit Rubriken als Schlüssel", () => {
  const ergebnis = erkenneInfos('{"Skills": ["Python", "SQL"], "Sprachen": "Deutsch (Muttersprache), Englisch (C1, fließend)", "Hobbys": "Klettern", "Zertifikate": null}');
  gleich(ergebnis.eintraege, [
    { art: "kenntnis", text: "Python" }, { art: "kenntnis", text: "SQL" },
    { art: "sprache", text: "Deutsch (Muttersprache)" }, { art: "sprache", text: "Englisch (C1, fließend)" },
    { art: "sonstiges", text: "Hobbys: Klettern" }
  ]);
});

test("R9 ungültiges JSON wird abgelehnt, kein Rückfall auf Freitext", () => {
  wahr(/ungültig/.test(fehlerText(() => erkenneInfos('```json\n{"infos": [{"art": "kenntnis", "text": "Python"\n```'))));
  wahr(/ungültig/.test(fehlerText(() => erkenneInfos('{"infos": [ "abgeschnitten'))));
  gleich(fehlerText(() => erkenneInfos('{"infos": [{"art": "kenntnis"}]}')), "Eintrag 1: Text fehlt.");
  gleich(fehlerText(() => erkenneInfos('{"infos": [{"text": "x", "geheim": 1}]}')), "Eintrag 1: unbekanntes Feld geheim.");
  gleich(fehlerText(() => erkenneInfos('{"infos": [{"text": 5}]}')), "Eintrag 1: text muss Text sein.");
  gleich(fehlerText(() => erkenneInfos('{"infos": "Python"}')), "„infos“ muss eine Liste sein.");
  wahr(/genau einen/.test(fehlerText(() => erkenneInfos("```json\n[]\n```\n```json\n[]\n```"))));
  wahr(/länger als 4000/.test(fehlerText(() => erkenneInfos(JSON.stringify(["x".repeat(4001)])))));
  gleich(fehlerText(() => erkenneInfos("  \n ")), "Bitte zuerst Text einfügen.");
});

test("R9 gegliederter Text: Überschriften, Aufzählungen, Rubrikzeilen", () => {
  const text = [
    "## Kenntnisse",
    "- Python, SQL; Excel (Pivot, SVerweis)",
    "- Erfahrung mit Datenanalyse in mehreren Projekten, insbesondere mit großen Tabellen und Berichten",
    "",
    "**Berufserfahrung**",
    "**Werkstudent bei Beispiel GmbH (2024–2025)**",
    "* Tickets bearbeitet",
    "  und Skripte gepflegt",
    "",
    "Sprachen: Deutsch, Englisch (C1)",
    "",
    "## Hobbys",
    "1. Klettern"
  ].join("\n");
  const ergebnis = erkenneInfos(text);
  gleich(ergebnis.format, "gegliedert");
  gleich(ergebnis.eintraege, [
    { art: "kenntnis", text: "Python" }, { art: "kenntnis", text: "SQL" },
    { art: "kenntnis", text: "Excel (Pivot, SVerweis)" },
    { art: "kenntnis", text: "Erfahrung mit Datenanalyse in mehreren Projekten, insbesondere mit großen Tabellen und Berichten" },
    { art: "erfahrung", text: "Werkstudent bei Beispiel GmbH (2024–2025): Tickets bearbeitet\nund Skripte gepflegt" },
    { art: "sprache", text: "Deutsch" }, { art: "sprache", text: "Englisch (C1)" },
    { art: "sonstiges", text: "Hobbys: Klettern" }
  ]);
});

test("R9 Freitext: ein Eintrag je Absatz, URL ist keine Rubrik", () => {
  const ergebnis = erkenneInfos("Ich habe ein Tutorium in Statistik gegeben.\nDabei habe ich Übungen erstellt.\n\nPortfolio: https://beispiel.de/portfolio");
  gleich(ergebnis.format, "freitext");
  gleich(ergebnis.eintraege, [
    { art: "sonstiges", text: "Ich habe ein Tutorium in Statistik gegeben.\nDabei habe ich Übungen erstellt." },
    { art: "sonstiges", text: "Portfolio: https://beispiel.de/portfolio" }
  ]);
});

test("R9 Dubletten in der Eingabe und gegen Gespeichertes", () => {
  gleich(erkenneInfos("Skills: Python, python., SQL").eintraege, [{ art: "kenntnis", text: "Python" }, { art: "kenntnis", text: "SQL" }]);
  const vorhanden = [{ id: "1", art: "kenntnis", text: "  PYTHON " }];
  gleich(neueInfosOhneDubletten([{ art: "kenntnis", text: "Python!" }, { art: "sonstiges", text: "Python" }], vorhanden),
    [{ art: "sonstiges", text: "Python" }]);
});

test("R9 Bewerbungs-Prompt enthält Infos gruppiert, Erfassungs-Prompt nicht", () => {
  const infos = [
    { id: "1", art: "sprache", text: "Englisch C1" },
    { id: "2", art: "kenntnis", text: "Python" },
    { id: "3", art: "erfahrung", text: "Werkstudent IT\nTickets bearbeitet" }
  ];
  const stelle = beispielStelle("https://beispiel-firma.de/jobs/1", { anzeigentext: "Fiktive Anzeige", motivation: "Fiktiv" });
  const p = erzeugeBewerbungsPrompt(leeresProfil(), stelle, infos);
  wahr(p.text.includes("## Weitere Infos über mich\nWähle daraus die Angaben aus, die zu dieser Stelle passen."), p.text);
  wahr(p.text.includes("### Kenntnisse & Werkzeuge\n- Python\n### Erfahrung\n- Werkstudent IT\n  Tickets bearbeitet\n### Sprachen\n- Englisch C1"), p.text);
  wahr(p.text.indexOf("## Weitere Infos") < p.text.indexOf("## Meine Motivation"));
  gleich(p.warnungen, ["Keine Projekte im Profil"]);
  gleich(erzeugeBewerbungsPrompt(leeresProfil(), stelle, [{ id: "4", art: "projekt", text: "Fiktives Projekt" }]).warnungen, []);
  wahr(!erzeugeBewerbungsPrompt(leeresProfil(), stelle).text.includes("Weitere Infos"));
  wahr(erzeugeBewerbungsPrompt(leeresProfil(), stelle, [{ id: "5", art: "sonstiges", text: "x".repeat(12001) }]).warnungen
    .includes("Viele Infos – der Prompt ist sehr lang"));
  wahr(!erzeugeErfassungsPrompt(stelle).text.includes("Python"));
  const lebenslauf = erzeugeLebenslaufPrompt().text;
  wahr(lebenslauf.includes('"infos"') && lebenslauf.includes("kenntnis (Kenntnisse & Werkzeuge)"));
  wahr(/Anschrift, Geburtsdatum, Telefonnummer, E-Mail, Foto/.test(lebenslauf));
  gleich(erkenneInfos(lebenslauf.slice(lebenslauf.indexOf("{"))).format, "json");
});

test("R9 Infos im Backup, alte Backups und Prüfung", () => {
  const datei = fiktiverExport();
  datei.daten.infos = [{ id: "a", art: "kenntnis", text: "Python" }, { id: "b", art: "erfahrung", text: "Fiktiver Job" }];
  gleich(pruefeImport(JSON.stringify(datei), HEUTE).infos, datei.daten.infos);
  const daten = pruefeImport(JSON.stringify(datei), HEUTE);
  gleich(pruefeImport(JSON.stringify(erzeugeExport(daten, HEUTE + "T12:00:00.000Z")), HEUTE).infos, datei.daten.infos);
  const alt = fiktiverExport();
  delete alt.daten.infos;
  gleich(pruefeImport(JSON.stringify(alt), HEUTE).infos, []);
  datei.daten.infos[1].art = "geheim";
  gleich(fehlerText(() => pruefeImport(JSON.stringify(datei), HEUTE)), "Info 2: unbekannte Art.");
  datei.daten.infos[1] = { id: "a", art: "kenntnis", text: "SQL" };
  gleich(fehlerText(() => pruefeImport(JSON.stringify(datei), HEUTE)), "Info 2: doppelte id");
  datei.daten.infos = "Python";
  gleich(fehlerText(() => pruefeImport(JSON.stringify(datei), HEUTE)), "infos ist keine Liste");
  gleich(ergaenzeStandardwerte({ formatVersion: FORMAT_VERSION }).infos, []);
  gleich(pruefeGespeicherteStruktur({ formatVersion: FORMAT_VERSION, infos: [{ id: "x" }] }), "Info 1: unbekannte Art.");
});

/* ---- Revision 9: Reviewbefunde von Codex ---- */

test("R9b Grenze 4000 Zeichen gilt nach dem Zusammensetzen, Backup bleibt importierbar", () => {
  const text = "x".repeat(4000);
  wahr(/länger als 4000/.test(fehlerText(() => erkenneInfos(JSON.stringify({ infos: [{ art: "zertifikat", titel: "Kurstitel", text }] })))));
  gleich(erkenneInfos(JSON.stringify({ infos: [{ art: "zertifikat", text }] })).eintraege[0].text.length, 4000);
  wahr(/länger als 4000/.test(fehlerText(() => erkenneInfos("## Hobbys\n- " + "y".repeat(3995)))));
  const datei = fiktiverExport();
  datei.daten.infos = [{ id: "a", art: "zertifikat", text }];
  const daten = pruefeImport(JSON.stringify(datei), HEUTE);
  gleich(pruefeImport(JSON.stringify(erzeugeExport(daten, HEUTE + "T12:00:00.000Z")), HEUTE).infos, datei.daten.infos);
});

test("R9b JSON nach Einleitung erkannt, abgeschnitten oder mit Restzeichen abgelehnt", () => {
  const ungueltig = /ungültig oder unvollständig/;
  wahr(ungueltig.test(fehlerText(() => erkenneInfos('Hier die Daten:\n{"infos":['))));
  wahr(ungueltig.test(fehlerText(() => erkenneInfos('{"infos":["SQL"]},'))));
  wahr(ungueltig.test(fehlerText(() => erkenneInfos('Hier: {"infos": ["SQL"]'))));
  gleich(erkenneInfos('Hier die Daten:\n{"infos": ["SQL"]}\nViel Erfolg!').eintraege, [{ art: "sonstiges", text: "SQL" }]);
  gleich(erkenneInfos('Gern: {"infos": [{"art": "kenntnis", "text": "SQL"}]}').eintraege, [{ art: "kenntnis", text: "SQL" }]);
  /* Eckige Klammer im Freitext ist kein JSON. */
  gleich(erkenneInfos("[Lücke 2023] Auslandssemester").format, "freitext");
  /* Stellenimport unverändert. */
  gleich(pruefeKiAntwort('Hier: {"titel": "Werkstudent Daten"} danke').titel, "Werkstudent Daten");
});

test("R9b kopierter Lebenslauf: Stationen, Tabs, zwei Stationen hintereinander", () => {
  const text = [
    "Berufserfahrung",
    "09/2024 – heute\tTutor Statistik, Beispiel-Universität",
    "• Übungen konzipiert",
    "• Fragen beantwortet",
    "03/2023 – 08/2024",
    "Werkstudent IT, Beispiel GmbH",
    "",
    "• Tickets bearbeitet",
    "Kenntnisse\tPython, SQL",
    "Sprachen\tDeutsch (Muttersprache), Englisch (C1)"
  ].join("\n");
  gleich(erkenneInfos(text).eintraege, [
    { art: "erfahrung", text: "09/2024 – heute Tutor Statistik, Beispiel-Universität: Übungen konzipiert" },
    { art: "erfahrung", text: "09/2024 – heute Tutor Statistik, Beispiel-Universität: Fragen beantwortet" },
    { art: "erfahrung", text: "03/2023 – 08/2024, Werkstudent IT, Beispiel GmbH: Tickets bearbeitet" },
    { art: "kenntnis", text: "Python" }, { art: "kenntnis", text: "SQL" },
    { art: "sprache", text: "Deutsch (Muttersprache)" }, { art: "sprache", text: "Englisch (C1)" }
  ]);
});

test("R9b Rubrikzeile nach laufendem Absatz, Sätze bleiben ganz, App-Namen als Rubrik", () => {
  gleich(erkenneInfos("Mein Ziel: Daten verständlich erklären.\nSkills: SQL, Python").eintraege, [
    { art: "sonstiges", text: "Mein Ziel: Daten verständlich erklären." },
    { art: "kenntnis", text: "SQL" }, { art: "kenntnis", text: "Python" }
  ]);
  gleich(erkenneInfos("## Sprachen\nIch spreche Englisch, auch im Beruf.").eintraege,
    [{ art: "sprache", text: "Ich spreche Englisch, auch im Beruf." }]);
  gleich(erkenneInfos("## Sprachen\nEnglisch, auch im Beruf").eintraege,
    [{ art: "sprache", text: "Englisch, auch im Beruf" }]);
  gleich(erkenneInfos("Kenntnisse & Werkzeuge: Git, Docker").eintraege,
    [{ art: "kenntnis", text: "Git" }, { art: "kenntnis", text: "Docker" }]);
  gleich(erkenneInfos('{"Stärken & Soft Skills": ["Geduld"]}').eintraege, [{ art: "staerke", text: "Geduld" }]);
});

test("R9b Dublette auch mit Leerzeichen vor dem Satzzeichen", () => {
  gleich(neueInfosOhneDubletten([{ art: "kenntnis", text: "SQL ." }, { art: "kenntnis", text: "SQL ;!" }],
    [{ id: "1", art: "kenntnis", text: "SQL" }]), []);
});

test("R9b Laden prüft Infos wie der Import", () => {
  const basis = { formatVersion: FORMAT_VERSION };
  gleich(pruefeGespeicherteStruktur({ ...basis, infos: [{ id: "a", art: "geheim", text: "x" }] }), "Info 1: unbekannte Art.");
  gleich(pruefeGespeicherteStruktur({ ...basis, infos: [{ id: "a", art: "kenntnis", text: "x" }, { id: "a", art: "kenntnis", text: "y" }] }), "Info 2: doppelte id");
  gleich(pruefeGespeicherteStruktur({ ...basis, infos: [{ id: "a", art: "kenntnis", text: "z".repeat(4001) }] }),
    "Info 1: Text ist länger als 4000 Zeichen. Bitte aufteilen.");
  gleich(pruefeGespeicherteStruktur({ ...basis, infos: [{ art: "kenntnis", text: "x" }] }), "Info 1: id fehlt");
  gleich(pruefeGespeicherteStruktur({ ...basis, infos: [{ id: "a", art: "kenntnis", text: "Python" }] }), null);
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

/* ---- Revision 9: zweites Review von Codex ---- */

test("R9c Bearbeitung: nur geänderte Felder, gleiches Feld ist Konflikt", () => {
  const ausgang = { art: "kenntnis", text: "SQL" };
  /* Anderes Fenster ändert die Art, hier nur der Text: beides bleibt. */
  gleich(fuehreInfoBearbeitungZusammen({ art: "projekt", text: "SQL" }, ausgang, { art: "kenntnis", text: "SQL (Grundlagen)" }),
    { aenderung: { text: "SQL (Grundlagen)" }, konflikte: [] });
  /* Beide ändern den Text verschieden: Konflikt. */
  gleich(fuehreInfoBearbeitungZusammen({ art: "kenntnis", text: "SQL, PostgreSQL" }, ausgang, { art: "kenntnis", text: "SQL (Grundlagen)" }).konflikte, ["text"]);
  /* Beide gleich geändert: kein Konflikt. */
  gleich(fuehreInfoBearbeitungZusammen({ art: "projekt", text: "SQL" }, ausgang, { art: "projekt", text: "SQL" }).konflikte, []);
});

test("R9c JSON nur am Anfang, im Codeblock oder nach Einleitung; Fehler gemeldet", () => {
  const ungueltig = /ungültig oder unvollständig/;
  wahr(ungueltig.test(fehlerText(() => erkenneInfos('{infos: ["SQL"]}'))));
  wahr(ungueltig.test(fehlerText(() => erkenneInfos("['Python', 'SQL']"))));
  gleich(erkenneInfos('Im Projekt habe ich Beispiele wie {"infos":["SQL"]} dokumentiert.').format, "freitext");
  wahr(/weiterer Block/.test(fehlerText(() => erkenneInfos('{"infos":["SQL"]}\n{"infos":['))));
  gleich(erkenneInfos('Hier die Daten:\n{"infos": ["SQL"]}\nViel Erfolg!').eintraege, [{ art: "sonstiges", text: "SQL" }]);
  gleich(erkenneInfos('{"infos": [{"text": "Klammer } im Text"}]}').eintraege, [{ art: "sonstiges", text: "Klammer } im Text" }]);
});

test("R9c Zwischenüberschrift und Zeitraum bilden gemeinsam die Station", () => {
  const text = "## Berufserfahrung\n**Tutor, Beispiel-Uni**\n09/2024 – heute\n- Übungen geleitet\n" +
    "**Werkstudent, Beispiel GmbH**\n03/2023 – 08/2024\n- Tickets bearbeitet";
  gleich(erkenneInfos(text).eintraege, [
    { art: "erfahrung", text: "Tutor, Beispiel-Uni, 09/2024 – heute: Übungen geleitet" },
    { art: "erfahrung", text: "Werkstudent, Beispiel GmbH, 03/2023 – 08/2024: Tickets bearbeitet" }
  ]);
});

test("R9c Satz vor Leerzeile ist keine Station", () => {
  gleich(erkenneInfos("Ich spreche außerdem Englisch.\n\n- Führerschein Klasse B").eintraege, [
    { art: "sonstiges", text: "Ich spreche außerdem Englisch." },
    { art: "sonstiges", text: "Führerschein Klasse B" }
  ]);
});

test("R9c Skills mit Schlusspunkt, eingerückte Fortsetzung", () => {
  gleich(erkenneInfos("Skills: Python, SQL, Excel.").eintraege,
    [{ art: "kenntnis", text: "Python" }, { art: "kenntnis", text: "SQL" }, { art: "kenntnis", text: "Excel" }]);
  gleich(erkenneInfos("Skills: Python\n  mit Pandas").eintraege, [{ art: "kenntnis", text: "Python\nmit Pandas" }]);
});

/* ---- Revision 9: drittes Review von Codex ---- */

test("R9d JSON: Codeblock mit Rest, Einleitung mit Leerzeile", () => {
  const zaun = "```";
  wahr(/weiterer Block/.test(fehlerText(() => erkenneInfos(zaun + 'json\n{"infos":["SQL"]}\n' + zaun + '\n{"infos":['))));
  gleich(erkenneInfos(zaun + 'json\n{"infos":["SQL"]}\n' + zaun + "\nViel Erfolg!").eintraege, [{ art: "sonstiges", text: "SQL" }]);
  gleich(erkenneInfos('Hier sind deine Angaben:\n\n{"infos": [{"art": "kenntnis", "text": "SQL"}]}').eintraege, [{ art: "kenntnis", text: "SQL" }]);
  wahr(/ungültig oder unvollständig/.test(fehlerText(() => erkenneInfos('Hier sind deine Angaben:\n\n{"infos": ['))));
});

test("R9d Freitext mit eckiger Klammer bleibt Freitext", () => {
  gleich(erkenneInfos("[2024] Tutor im Beispielverein").eintraege, [{ art: "sonstiges", text: "[2024] Tutor im Beispielverein" }]);
  gleich(erkenneInfos("Projektbeschreibung: [intern] Messdaten ausgewertet").eintraege,
    [{ art: "sonstiges", text: "Projektbeschreibung: [intern] Messdaten ausgewertet" }]);
  wahr(/ungültig/.test(fehlerText(() => erkenneInfos("[1, 2"))));
});

test("R9d Station mit „Seit“ und Abkürzung am Zeilenende", () => {
  gleich(erkenneInfos("Seit 09/2024\nTutor beim Beispielverein\n\n- Übungen geleitet").eintraege,
    [{ art: "sonstiges", text: "Seit 09/2024, Tutor beim Beispielverein: Übungen geleitet" }]);
  gleich(erkenneInfos("## Berufserfahrung\n03/2023 – 08/2024\nTrainer, Beispiel e. V.\n- Kurse geplant").eintraege,
    [{ art: "erfahrung", text: "03/2023 – 08/2024, Trainer, Beispiel e. V.: Kurse geplant" }]);
});

test("R9d Satz in Sprachen bleibt ganz, Rubrik vor Einrückung", () => {
  gleich(erkenneInfos("## Sprachen\nFranzösisch verstehe ich gut, sprechen fällt mir schwer.").eintraege,
    [{ art: "sprache", text: "Französisch verstehe ich gut, sprechen fällt mir schwer." }]);
  gleich(erkenneInfos("Skills: Python\n  Sprachen: Englisch").eintraege,
    [{ art: "kenntnis", text: "Python" }, { art: "sprache", text: "Englisch" }]);
});
