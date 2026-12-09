const FORTSCHRITTE = ["", "erfassung", "anschreiben", "portal"];
const KI_FELDER = STELLEN_FELDER.filter((feld) =>
  ["Stelle", "Anzeige", "Recherche"].includes(feld.gruppe) && !["url", "nachfassenAm"].includes(feld.name));

function stellenTitel(stelle) {
  if (stelle.titel) return stelle.titel;
  if (!istSichereUrl(stelle.url)) return "Gemerkte Stelle";
  const { host, pathname } = new URL(stelle.url);
  const pfad = pathname.replace(/\/+$/, "");
  return host + (pfad.length > 48 ? "/…" + pfad.slice(-46) : pfad);
}

function erzeugeErfassungsPrompt(stelle) {
  const vorlage = Object.fromEntries(KI_FELDER.map(({ name }) => [name, null]));
  return { text: [
    "Lies die Stellenanzeige. Link: " + stelle.url,
    "Kannst du die Anzeige nicht lesen, bitte mich zuerst um den Anzeigentext.",
    "Nutze die Anzeige und offizielle Firmenquellen. Suche Originalanzeige, Bewerbungslink und Kontakt mit Quellenlink. Erfinde nichts.",
    "Antworte anschließend nur mit einem JSON-Objekt in einem json-Codeblock. Nutze genau diese Schlüssel.",
    "Unbekanntes ist null. Texte einschließlich Stunden und Anforderungen sind Zeichenketten, Datumswerte JJJJ-MM-TT, kontaktIstAllgemein ist true, false oder null.",
    JSON.stringify(vorlage, null, 2)
  ].join("\n") };
}

function pruefeKiAntwort(text) {
  const bloecke = Array.from(text.matchAll(/^[ \t]*`{3}(?:json)?[^\S\n]*\n([\s\S]*?)^[ \t]*`{3}[^\S\n]*$/gim));
  if (bloecke.length > 1) throw new Error("Bitte genau einen JSON-Block einfügen.");
  let block = (bloecke[0]?.[1] ?? text).trim();
  if (!bloecke.length && !block.startsWith("[") && !block.includes("```")) {
    const anfang = block.indexOf("{");
    const ende = block.lastIndexOf("}");
    if (anfang >= 0 && ende >= anfang) block = block.slice(anfang, ende + 1);
  }
  let objekt;
  try { objekt = JSON.parse(block); }
  catch { throw new Error("Die Antwort enthält kein gültiges JSON-Objekt. Bitte den vollständigen Block einfügen."); }
  if (!istObjekt(objekt)) throw new Error("Ein JSON-Objekt mit Stellenangaben wird erwartet.");
  const werte = {};
  for (const [name, roh] of Object.entries(objekt)) {
    const feld = KI_FELDER.find((f) => f.name === name);
    if (!feld) throw new Error("Unbekanntes Feld: " + name);
    const textfeld = feld.typ === "text" || feld.typ === "langtext";
    const wert = textfeld && Number.isFinite(roh) ? String(roh) : roh;
    if (wert === null || (typeof wert === "string" && !wert.trim())) continue;
    if (typeof wert !== (feld.typ === "schalter" ? "boolean" : "string")) throw new Error(feld.label + ": falscher Datentyp.");
    const fehler = {};
    pruefeFeld(feld, wert, fehler, werte);
    if (fehler[name]) throw new Error(feld.label + ": " + fehler[name]);
  }
  if (!Object.keys(werte).length) throw new Error("Der Block enthält keine ausgefüllten Angaben.");
  return werte;
}

function naechsterSchritt(stelle, heute) {
  const status = aktuellerStatus(stelle);
  if (!UEBERGAENGE.has(status)) return "Verlauf ansehen";
  if (status !== "gemerkt") {
    return stelle.nachfassenAm && stelle.nachfassenAm <= heute ? "Nachfassen" : "Antwort erfassen";
  }
  if (stelle.anschreibenEntwurf) return stelle.fortschritt === "portal" ? "Als beworben markieren" : "Zum Bewerbungsportal";
  if (stelle.fortschritt === "erfassung") return "KI-Antwort einfügen";
  if (![stelle.titel, stelle.firma].every(istNichtleererText) ||
      ![stelle.anzeigentext, stelle.anforderungen].some(istNichtleererText)) return "Mit KI ausfüllen";
  return stelle.fortschritt === "anschreiben" ? "Entwurf einfügen" : "Bewerbungs-Prompt kopieren";
}
