const RECHERCHE_ZEILEN = [
  ["originalanzeigeUrl", "Originalanzeige", "direkter Link zur Anzeige auf der Firmenwebsite"],
  ["bewerbungsUrl", "Bewerbungslink", "Link zum Bewerbungsportal oder -formular"],
  ["kontakt", "Kontakt", "Name und Funktion der Ansprechperson oder Kontaktadresse"],
  ["kontaktIstAllgemein", "Kontakt ist allgemein", "ja, wenn keine bestimmte Person; sonst nein"],
  ["kontaktQuelleUrl", "Quelle für den Kontakt", "URL der Seite, auf der der Kontakt steht"]
];

function zerlegeRechercheAntwort(text) {
  const zeilen = new Map();
  for (const zeile of text.split(/\r?\n/)) {
    const teile = zeile.trim().replace(/^(?:[-*•+]\s+|\d+[.)]\s+)/, "").match(/^([^:]+):(.*)$/);
    if (!teile) continue;
    const label = teile[1].replace(/\*\*|__/g, "").trim().toLowerCase();
    const wert = teile[2].replace(/^(?:\*\*|__)(?=\s)/, "").trim().replace(/^(\*\*|__)(.*)\1$/, "$2");
    zeilen.set(label, wert);
  }
  const werte = {};
  const fehler = {};
  for (const [name, label] of RECHERCHE_ZEILEN) {
    const wert = zeilen.get(label.toLowerCase());
    if (!wert || /^\(?\s*nicht gefunden\s*[.!?…]*\s*\)?[.!?…]*$/i.test(wert)) {
      fehler[name] = "Keine Angabe in der Antwort.";
    } else if (name === "kontaktIstAllgemein") {
      const antwort = wert.match(/^(ja|true|nein|false)(?=$|[\s(.,;:!?–—-])/i);
      if (antwort) werte[name] = /^(ja|true)$/i.test(antwort[1]);
      else fehler[name] = "Ja oder Nein erwartet.";
    } else {
      const feld = STELLEN_FELDER.find((feld) => feld.name === name);
      let eingabe = wert;
      if (feld.typ === "url") {
        const link = wert.match(/^\[[^\]]*\]\((.+)\)$/);
        eingabe = (link ? link[1] : wert).replace(/^<([^<>]+)>$/, "$1");
      }
      pruefeFeld(feld, eingabe, fehler, werte);
    }
  }
  return { werte, fehler };
}
