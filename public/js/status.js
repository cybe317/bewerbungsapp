/* Der erste erlaubte Folgestatus ist die häufigste nächste Aktion. */
const UEBERGAENGE = new Map([
  ["gemerkt", ["beworben", "nichtWeiterverfolgt"]],
  ["beworben", ["eingeladen", "abgelehnt", "keineAntwort", "zurueckgezogen"]],
  ["keineAntwort", ["eingeladen", "abgelehnt", "zurueckgezogen"]],
  ["eingeladen", ["gespraechGefuehrt", "abgelehnt", "zurueckgezogen"]],
  ["gespraechGefuehrt", ["angebot", "eingeladen", "abgelehnt", "keineAntwort", "zurueckgezogen"]],
  ["angebot", ["angenommen", "zurueckgezogen"]]
]);

function aktuellerStatus(stelle) {
  return stelle.statusVerlauf[stelle.statusVerlauf.length - 1].status;
}

function statusName(wert) {
  return STATUSWERTE.find((eintrag) => eintrag.wert === wert)?.anzeige || "Unbekannt";
}

function pruefeUebergang(von, nach) {
  return (UEBERGAENGE.get(von) || []).includes(nach);
}

function datumPlusTage(datum, tage) {
  const tag = new Date(datum + "T00:00:00Z");
  tag.setUTCDate(tag.getUTCDate() + tage);
  return tag.toISOString().slice(0, 10);
}

function tageDazwischen(von, bis) {
  return (Date.parse(bis) - Date.parse(von)) / 86400000;
}

function pruefeVerlaufsdatum(datum, vorher, nachher, heute) {
  if (!istGueltigesDatum(datum) || datum > heute || (vorher && datum < vorher) || (nachher && datum > nachher)) {
    throw new Error("Statusdatum ungültig. Bitte Reihenfolge und heutigen Tag beachten.");
  }
}

function wechsleStatus(stelle, status, datum, heute) {
  const verlauf = stelle.statusVerlauf;
  if (!pruefeUebergang(aktuellerStatus(stelle), status)) throw new Error("Statuswechsel nicht erlaubt.");
  pruefeVerlaufsdatum(datum, verlauf[verlauf.length - 1].datum, null, heute);
  verlauf.push({ status, datum });
  if (status === "beworben" && !stelle.nachfassenAm) {
    stelle.nachfassenAm = datumPlusTage(datum, 14);
    stelle.nachfassenAutomatisch = true;
  }
}

function korrigiereStatusdatum(stelle, index, datum, heute) {
  const verlauf = stelle.statusVerlauf;
  pruefeVerlaufsdatum(datum, verlauf[index - 1]?.datum, verlauf[index + 1]?.datum, heute);
  verlauf[index].datum = datum;
  if (verlauf[index].status === "beworben" && stelle.nachfassenAutomatisch) {
    stelle.nachfassenAm = datumPlusTage(datum, 14);
  }
}

function setzeNachfassen(stelle, datum) {
  stelle.nachfassenAm = datum;
  stelle.nachfassenAutomatisch = false;
}

function letzterSchrittZurueck(stelle) {
  if (stelle.statusVerlauf.length < 2) throw new Error("Der erste Eintrag bleibt erhalten.");
  if (stelle.statusVerlauf.pop().status === "beworben" && stelle.nachfassenAutomatisch) {
    setzeNachfassen(stelle, null);
  }
}

function statusGruppen(stellen) {
  return STATUSWERTE.map((status) => ({
    ...status,
    stellen: stellen.filter((s) => aktuellerStatus(s) === status.wert).reverse()
      .sort((a, b) => b.statusVerlauf[b.statusVerlauf.length - 1].datum
        .localeCompare(a.statusVerlauf[a.statusVerlauf.length - 1].datum))
  })).filter((gruppe) => gruppe.stellen.length);
}

function faelligeTermine(stellen, heute) {
  const termine = [];
  for (const stelle of stellen) {
    const status = aktuellerStatus(stelle);
    if (!UEBERGAENGE.has(status)) continue;
    const frist = status === "gemerkt";
    const datum = frist ? stelle.bewerbungsfrist : stelle.nachfassenAm;
    if (!datum) continue;
    const tage = tageDazwischen(heute, datum);
    if (tage <= (frist ? 7 : 3)) termine.push({ stelle, datum, tage, frist });
  }
  return termine.sort((a, b) => a.datum.localeCompare(b.datum));
}
