const FORTSCHRITTE = ["", "erfassung", "anschreiben", "portal"];
const KI_FELDER = STELLEN_FELDER.filter((feld) =>
  ["Stelle", "Anzeige", "Recherche"].includes(feld.gruppe) && !["url", "nachfassenAm", "kontakt", "kontaktQuelleUrl"].includes(feld.name));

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
    "Nenne Person oder Team, E-Mail, Recruiting-Durchwahl, Firmenzentrale und Anschrift einzeln. Gib zu jeder Angabe die offizielle Fundstelle im zugehörigen QuelleUrl-Feld an. Eine Zentrale ist keine Recruiting-Durchwahl. Telefonnummern sind Text mit Vorwahl.",
    "Antworte anschließend nur mit einem JSON-Objekt in einem json-Codeblock. Nutze genau diese Schlüssel.",
    "Unbekanntes ist null. Texte einschließlich Stunden und Anforderungen sind Zeichenketten, Datumswerte JJJJ-MM-TT, kontaktIstAllgemein ist true, false oder null.",
    JSON.stringify(vorlage, null, 2)
  ].join("\n") };
}

/* JSON-Text aus einer KI-Antwort: genau ein ```-Block, sonst der Bereich
   von der ersten { bis zur letzten }. Gemeinsam für Stellen und Infos. */
function jsonKandidat(text) {
  const bloecke = Array.from(text.matchAll(/^[ \t]*`{3}(?:json)?[^\S\n]*\n([\s\S]*?)^[ \t]*`{3}[^\S\n]*$/gim));
  if (bloecke.length > 1) throw new Error("Bitte genau einen JSON-Block einfügen.");
  let block = (bloecke[0]?.[1] ?? text).trim();
  if (!bloecke.length && !block.startsWith("[") && !block.includes("```")) {
    const anfang = block.indexOf("{");
    const ende = block.lastIndexOf("}");
    if (anfang >= 0 && ende >= anfang) block = block.slice(anfang, ende + 1);
  }
  return block;
}

function pruefeKiAntwort(text) {
  const block = jsonKandidat(text);
  let objekt;
  try { objekt = JSON.parse(block); }
  catch { throw new Error("Die Antwort enthält kein gültiges JSON-Objekt. Bitte den vollständigen Block einfügen."); }
  if (!istObjekt(objekt)) throw new Error("Ein JSON-Objekt mit Stellenangaben wird erwartet.");
  const werte = {};
  for (const [name, roh] of Object.entries(objekt)) {
    const feld = KI_FELDER.find((f) => f.name === name) ||
      (["kontakt", "kontaktQuelleUrl"].includes(name) && STELLEN_FELDER.find((f) => f.name === name));
    if (!feld) throw new Error("Unbekanntes Feld: " + name);
    const textfeld = feld.typ === "text" || feld.typ === "langtext";
    const wert = textfeld && !name.startsWith("kontakt") && Number.isFinite(roh) ? String(roh) : roh;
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

// Für die Vorschau bleiben Schema, Pfad, Fragment und mehrfach belegte Parameter relevant.
function gleicherVorschlagswert(feld, bisher, neu) {
  if (bisher === neu) return true;
  if (feld.typ === "url" && istSichereUrl(bisher) && istSichereUrl(neu)) {
    const vergleich = (text) => {
      const url = new URL(text);
      url.searchParams.sort();
      return url.href;
    };
    return vergleich(bisher) === vergleich(neu);
  }
  if (["kontaktTelefon", "kontaktZentrale"].includes(feld.name)) {
    const ziel = kontaktAktion(feld.name, bisher);
    return !!ziel && ziel === kontaktAktion(feld.name, neu);
  }
  return false;
}

function kontaktAktion(name, text) {
  if (typeof text !== "string") return "";
  if (name === "kontaktEmail" && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(text)) return "mailto:" + text;
  if (!["kontaktTelefon", "kontaktZentrale"].includes(name) || !/^\+?[\d ()/-]+$/.test(text)) return "";
  const nummer = text.replace(/[ ()/-]/g, "");
  return /^\+?\d{6,15}$/.test(nummer) ? "tel:" + nummer : "";
}

// Freitext bleibt wortgetreu erhalten. Nur eindeutig lesbare Kontaktwege verlinken.
function freitextKontaktwege(text) {
  const treffer = [];
  for (const fund of String(text || "").matchAll(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+\d|\b0\d)(?:[ ()/-]*\d){5,14}/gi)) {
    const name = fund[0].includes("@") ? "kontaktEmail" : "kontaktTelefon";
    const href = kontaktAktion(name, fund[0]);
    if (href) treffer.push({ text: fund[0], href, name });
  }
  return treffer;
}

function vergleicheKontaktangabe(stelle, name, neu, quelleNeu, alteWege) {
  const quelle = name + "QuelleUrl";
  const freitext = stelle.kontakt || "";
  const feld = STELLEN_FELDER.find((f) => f.name === name);
  const istTelefon = name === "kontaktTelefon" || name === "kontaktZentrale";
  const alt = stelle[name] || "";
  const alteKontakte = alteWege.filter((weg) => weg.name === (istTelefon ? "kontaktTelefon" : name));
  const istKontaktweg = istTelefon || name === "kontaktEmail";
  const ausFreitext = !alt && (istKontaktweg
    ? alteKontakte.some((weg) => weg.href === kontaktAktion(name, neu))
    : freitext.includes(neu));
  const gleich = gleicherVorschlagswert(feld, alt, neu);
  const quelleAnders = quelleNeu && !gleicherVorschlagswert({ typ: "url" }, stelle[quelle], quelleNeu);
  const bisher = alt || alteKontakte.map((weg) => weg.text).join(", ");
  const auswahl = {};
  if (!gleich) auswahl[name] = neu;
  if (quelleAnders) auswahl[quelle] = quelleNeu;
  else if (alt && !gleich && !quelleNeu && stelle[quelle]) auswahl[quelle] = "";
  const konflikt = (!gleich && bisher && !ausFreitext) || (quelleAnders && stelle[quelle]);
  return { gleich, quelleAnders, bisher, auswahl, konflikt, ausFreitext };
}
