/* Links prüfen, für den Duplikatvergleich normalisieren, Duplikate finden
   (SPEC 2.1, 2.2). Reine Funktionen ohne DOM. */

const TRACKING_PARAMETER = new Set([
  "gclid", "gbraid", "wbraid", "fbclid", "msclkid", "yclid", "mc_cid", "mc_eid",
  "_hsenc", "_hsmi", "igshid", "ref", "refid", "trk", "trkinfo", "trackingid", "from"
]);

/* Liefert { ok: true, url } mit getrimmter Eingabe (ggf. mit "https://")
   oder { ok: false }. Regeln (SPEC 2.1):
   - Ein Schema zählt nur am Anfang ("https://…"); "://" in Parametern
     spielt keine Rolle.
   - Andere Schemata ("mailto:", "javascript:", "ftp://") sind ungültig.
   - Mit Schema genügt jeder Hostname, den der Browser akzeptiert
     (auch "https://team/jobs/73"). Ohne Schema muss der Hostname einen
     Punkt enthalten oder "localhost" sein, damit ein einzelnes Wort nicht
     als Link durchgeht. */
function pruefeUrl(eingabe) {
  if (typeof eingabe !== "string") return { ok: false };
  let wert = eingabe.trim();
  if (wert === "" || /\s/.test(wert)) return { ok: false };

  const hatSchema = /^[a-z][a-z0-9+.-]*:\/\//i.test(wert);
  if (!hatSchema) {
    /* "wort:" ohne folgende Ziffer ist ein fremdes Schema (mailto:, javascript:);
       "beispiel.de:8080/…" ist dagegen ein Port. */
    if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(wert)) return { ok: false };
    wert = "https://" + wert;
  }

  let geparst;
  try {
    geparst = new URL(wert);
  } catch (fehler) {
    return { ok: false };
  }
  if (geparst.protocol !== "http:" && geparst.protocol !== "https:") return { ok: false };
  if (!geparst.hostname) return { ok: false };
  if (!hatSchema && !geparst.hostname.includes(".") && geparst.hostname !== "localhost") {
    return { ok: false };
  }
  return { ok: true, url: wert };
}

/* true, wenn der Wert ohne Änderung eine gültige http/https-URL ist
   (für Import und klickbare Links). */
function istSichereUrl(wert) {
  const ergebnis = pruefeUrl(wert);
  return ergebnis.ok && ergebnis.url === wert;
}

/* Vergleichswert "host[:port]pfad[?parameter]". Nur zum Vergleich, wird nie
   gespeichert. Eingabe muss pruefeUrl bestanden haben; sonst null. */
function normalisiereUrl(url) {
  const geprueft = pruefeUrl(url);
  if (!geprueft.ok) return null;
  const geparst = new URL(geprueft.url);

  const host = geparst.hostname.toLowerCase().replace(/^www\./, "");
  const port = geparst.port ? ":" + geparst.port : "";

  let pfad = geparst.pathname;
  if (pfad.length > 1 && pfad.endsWith("/")) pfad = pfad.replace(/\/+$/, "") || "/";

  const parameter = [];
  geparst.searchParams.forEach((wert, name) => {
    const klein = name.toLowerCase();
    if (klein.startsWith("utm_") || TRACKING_PARAMETER.has(klein)) return;
    parameter.push([name, wert]);
  });
  parameter.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const suche = parameter.length
    ? "?" + parameter.map(([n, w]) => encodeURIComponent(n) + "=" + encodeURIComponent(w)).join("&")
    : "";

  return host + port + pfad + suche;
}

/* Erste Stelle mit gleicher normalisierter URL; die Stelle mit ausserId
   (die gerade bearbeitete) wird übersprungen. */
function findeDuplikat(stellen, url, ausserId) {
  const gesucht = normalisiereUrl(url);
  if (gesucht === null) return null;
  return stellen.find((s) => s.id !== ausserId && normalisiereUrl(s.url) === gesucht) || null;
}
