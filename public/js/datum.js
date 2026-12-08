/* Datumslogik. Ein Datum ist immer ein lokaler Kalendertag "JJJJ-MM-TT".
   Reine Funktionen ohne DOM; "heute" wird in der übrigen Logik als
   Parameter übergeben und nur hier aus der Uhr gelesen. */

function zweistellig(zahl) {
  return String(zahl).padStart(2, "0");
}

function heuteLokal(jetzt) {
  const d = jetzt || new Date();
  return d.getFullYear() + "-" + zweistellig(d.getMonth() + 1) + "-" + zweistellig(d.getDate());
}

function istGueltigesDatum(wert) {
  if (typeof wert !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(wert)) return false;
  const [jahr, monat, tag] = wert.split("-").map(Number);
  const d = new Date(jahr, monat - 1, tag);
  return d.getFullYear() === jahr && d.getMonth() === monat - 1 && d.getDate() === tag;
}

function istGueltigerZeitstempel(wert) {
  if (typeof wert !== "string" || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(wert)) return false;
  return istGueltigesDatum(wert.slice(0, 10)) && Number.isFinite(Date.parse(wert));
}

/* "2026-12-07" → "07.12.2026" für die Anzeige. */
function anzeigeDatum(datum) {
  if (!istGueltigesDatum(datum)) return "";
  const [jahr, monat, tag] = datum.split("-");
  return tag + "." + monat + "." + jahr;
}
