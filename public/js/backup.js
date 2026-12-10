function erzeugeExport(daten, exportiertAm) {
  const { profil, stellen, textbausteine, infos } = daten;
  return { app: "bewerbungs-app", formatVersion: FORMAT_VERSION, exportiertAm, daten: { profil, stellen, textbausteine, infos } };
}

function exportHinweis(daten, heute) {
  const zeit = daten.einstellungen.letzterExport;
  const tage = zeit ? tageDazwischen(heuteLokal(new Date(zeit)), heute) : null;
  let text = "Noch nie exportiert";
  if (zeit) text = tage === 0 ? "Letzter Export heute" : "Letzter Export vor " + tage + (tage === 1 ? " Tag" : " Tagen");
  return { text, hervorheben: daten.stellen.length > 0 && (tage === null || tage > 14) };
}

/* Nur Modellfelder übernehmen. Fehlende optionale Felder erhalten die
   Standardwerte des Formulars, vorhandene Werte müssen den Speichertyp haben. */
function importFelder(quelle, felder, ort) {
  const werte = {};
  for (const feld of felder) {
    const wert = Object.hasOwn(quelle, feld.name) ? quelle[feld.name] : standardwert(feld.typ);
    let grund = "";
    switch (feld.typ) {
      case "zahl":
        if (wert !== null && !(Number.isInteger(wert) && wert >= feld.min && wert <= feld.max)) {
          grund = "ganze Zahl von " + feld.min + " bis " + feld.max + " oder null erwartet";
        }
        break;
      case "datum":
        if (wert !== null && !istGueltigesDatum(wert)) grund = "kein gültiges Datum (JJJJ-MM-TT)";
        break;
      case "schalter":
        if (wert !== null && typeof wert !== "boolean") grund = "true oder false oder null erwartet";
        break;
      case "url":
        if (wert !== "" && !istSichereUrl(wert)) grund = "gültiger HTTP- oder HTTPS-Link mit Schema erwartet";
        break;
      default:
        if (typeof wert !== "string") grund = "Text erwartet";
    }
    if (!grund && feld.pflicht && !istNichtleererText(wert)) grund = "Pflichtfeld ist leer";
    if (grund) throw new Error(ort + ": " + feld.label + " – " + grund);
    werte[feld.name] = wert;
  }
  return werte;
}

function pruefeImport(text, heute) {
  let datei;
  try { datei = JSON.parse(text); } catch { throw new Error("Datei ist kein gültiges JSON"); }
  if (datei?.app !== "bewerbungs-app" || datei.formatVersion !== FORMAT_VERSION) throw new Error("Unbekannte App oder Formatversion.");
  if (!istGueltigerZeitstempel(datei.exportiertAm)) throw new Error("exportiertAm ist ungültig.");
  const quelle = datei.daten;
  if (!istObjekt(quelle?.profil) || !Array.isArray(quelle.stellen) || !Array.isArray(quelle.textbausteine)) {
    throw new Error("daten benötigt profil, stellen und textbausteine.");
  }
  const fehler = pruefeGespeicherteStruktur({ ...quelle, formatVersion: FORMAT_VERSION });
  if (fehler) throw new Error(fehler);
  const daten = leereDaten();
  daten.einstellungen.letzterExport = datei.exportiertAm;
  daten.profil = importFelder(quelle.profil, PROFIL_FELDER, "Profil");
  daten.profil.projekte = (quelle.profil.projekte || []).map((p, i) => importFelder(p, PROJEKT_FELDER, "Projekt " + (i + 1)));
  const ids = new Set();
  const urls = new Set();
  daten.stellen = quelle.stellen.map((s, i) => {
    const ort = "Stelle " + (i + 1) + " (" + stellenTitel(s) + ")";
    const stelle = { id: s.id, ...importFelder(s, STELLEN_FELDER, ort) };
    stelle.fortschritt = Object.hasOwn(s, "fortschritt") ? s.fortschritt : "";
    if (!FORTSCHRITTE.includes(stelle.fortschritt)) throw new Error(ort + ": unbekannter Fortschritt");
    const url = normalisiereUrl(stelle.url);
    if (ids.has(s.id)) throw new Error(ort + ": doppelte id");
    if (urls.has(url)) throw new Error(ort + ": doppelte url");
    ids.add(s.id);
    urls.add(url);
    stelle.checkliste = leereCheckliste();
    if ("checkliste" in s) {
      for (const { name } of CHECKLISTEN_PUNKTE) {
        if (typeof s.checkliste[name] !== "boolean") throw new Error(ort + ": checkliste." + name + " ungültig");
        stelle.checkliste[name] = s.checkliste[name];
      }
    }
    if ("nachfassenAutomatisch" in s && typeof s.nachfassenAutomatisch !== "boolean") throw new Error(ort + ": nachfassenAutomatisch ungültig");
    stelle.nachfassenAutomatisch = s.nachfassenAutomatisch === true;
    stelle.statusVerlauf = s.statusVerlauf.map(({ status, datum }, index, verlauf) => {
      const vorher = verlauf[index - 1];
      if (vorher ? !pruefeUebergang(vorher.status, status) : status !== "gemerkt") throw new Error(ort + ": statusVerlauf enthält ungültigen Statuswechsel");
      try { pruefeVerlaufsdatum(datum, vorher?.datum, null, heute); }
      catch { throw new Error(ort + ": statusVerlauf enthält ungültiges Datum"); }
      return { status, datum };
    });
    return stelle;
  });
  const bausteinIds = new Set();
  daten.textbausteine = quelle.textbausteine.map((b, i) => {
    const ort = "Textbaustein " + (i + 1);
    if (bausteinIds.has(b.id)) throw new Error(ort + ": doppelte id");
    bausteinIds.add(b.id);
    return { id: b.id, ...importFelder(b, TEXTBAUSTEIN_FELDER, ort) };
  });
  /* Backups vor Revision 9 haben keine Infos. Art, Text und doppelte IDs
     hat pruefeGespeicherteStruktur oben schon geprüft. */
  daten.infos = (quelle.infos || []).map((info, i) => ({ id: info.id, ...pruefeInfoEintrag(info, "Info " + (i + 1)) }));
  return daten;
}
