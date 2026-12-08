/* Laden und Speichern in localStorage (SPEC 1.2, 2.9). Ohne DOM; der
   Speicher wird übergeben, damit Tests einen Ersatz nutzen können.
   Jede Änderung wird als ein setItem des Gesamtobjekts geschrieben. */

const SPEICHER_SCHLUESSEL = "bewerbungsApp.daten.v1";

function klone(wert) {
  return JSON.parse(JSON.stringify(wert));
}

/* Rohtext aus dem Speicher deuten.
   Ergebnis: { zustand: "ok" | "neu" | "beschaedigt", daten, grund } */
function deuteRohdaten(roh) {
  if (roh === null) return { zustand: "neu", daten: leereDaten() };
  let geparst;
  try {
    geparst = JSON.parse(roh);
  } catch (fehler) {
    return { zustand: "beschaedigt", daten: leereDaten(), grund: "kein gültiges JSON" };
  }
  const grund = pruefeGespeicherteStruktur(geparst);
  if (grund) return { zustand: "beschaedigt", daten: leereDaten(), grund };
  return { zustand: "ok", daten: ergaenzeStandardwerte(geparst) };
}

/* Ergebnis: { zustand: "ok" | "neu" | "nichtVerfuegbar" | "beschaedigt",
   daten, rohdaten, grund } */
function ladeDaten(speicher) {
  let roh;
  try {
    if (!speicher) throw new Error("kein Speicher");
    roh = speicher.getItem(SPEICHER_SCHLUESSEL);
  } catch (fehler) {
    return { zustand: "nichtVerfuegbar", daten: leereDaten(), rohdaten: null };
  }
  return Object.assign({ rohdaten: roh }, deuteRohdaten(roh));
}

function speichermodus(ladezustand) {
  if (ladezustand === "nichtVerfuegbar") return "nurArbeitsspeicher";
  if (ladezustand === "beschaedigt") return "gesperrt";
  return "normal";
}

/* Sperre: führt aufgabe() exklusiv aus und liefert ihr Ergebnis als
   Promise. Im Browser über die Web Locks API (gilt für alle Fenster und
   Tabs derselben Herkunft, siehe app.js). Die Warteschlange hier
   serialisiert nur innerhalb einer JavaScript-Umgebung: Ausweichweg ohne
   Web Locks und Ersatz in den Tests (zwei Instanzen teilen sich eine). */
function erzeugeWarteschlange() {
  let kette = Promise.resolve();
  return (aufgabe) => {
    const ergebnis = kette.then(() => aufgabe());
    kette = ergebnis.catch(() => {});
    return ergebnis;
  };
}

/* Hält den zuletzt gelesenen bzw. erfolgreich geschriebenen Stand.

   aendere(fn) liefert ein Promise. Unter der Sperre wird geprüft, ob der
   Speicher seit dem letzten Lesen/Schreiben von einer anderen Instanz
   (anderes Fenster, anderer Tab) geändert wurde; nur wenn nicht, wird fn
   auf eine Kopie angewendet und geschrieben. Prüfen und Schreiben bilden
   so eine geschützte Operation: Eine andere Instanz kann nicht zwischen
   beiden schreiben. Bei Abweichung wird nichts geschrieben, der neue
   Stand übernommen und "konflikt" gemeldet; ein erneuter Versuch wendet
   die Änderung auf den neuen Stand an.

   Ergebnis von aendere: { ok: true, nurSitzung } oder
   { ok: false, grund: "gesperrt" | "abgebrochen" | "konflikt" | "beschaedigt" | "fehler" }.

   Modus: "normal" | "nurArbeitsspeicher" (localStorage fehlt: Änderungen
   gelten nur bis zum Schließen) | "gesperrt" (gespeicherte Daten
   beschädigt: nichts überschreiben). */
function erzeugeDatenspeicher(speicher, ladeergebnis, sperre) {
  let modus = speichermodus(ladeergebnis.zustand);
  const exklusiv = sperre || erzeugeWarteschlange();
  let stand = ladeergebnis.daten;
  let bekannterRohstand = ladeergebnis.rohdaten === undefined ? null : ladeergebnis.rohdaten;

  function leseRoh() {
    return speicher.getItem(SPEICHER_SCHLUESSEL);
  }

  /* Übernimmt einen fremden Stand, falls er lesbar ist. */
  function uebernimm(roh) {
    const gedeutet = deuteRohdaten(roh);
    if (gedeutet.zustand === "beschaedigt") return false;
    stand = gedeutet.daten;
    bekannterRohstand = roh;
    return true;
  }

  /* Läuft vollständig unter der Sperre, ohne await dazwischen. */
  function pruefeUndSchreibe(fn, rohBeimAbsenden) {
    if (modus !== "nurArbeitsspeicher") {
      let aktuellerRoh;
      try {
        aktuellerRoh = leseRoh();
      } catch (fehler) {
        return { ok: false, grund: "fehler" };
      }
      if (aktuellerRoh !== rohBeimAbsenden) {
        return { ok: false, grund: uebernimm(aktuellerRoh) ? "konflikt" : "beschaedigt" };
      }
    }

    const kopie = klone(stand);
    if (fn(kopie) === false) return { ok: false, grund: "abgebrochen" };

    if (modus !== "nurArbeitsspeicher") {
      const roh = JSON.stringify(kopie);
      try {
        speicher.setItem(SPEICHER_SCHLUESSEL, roh);
      } catch (fehler) {
        return { ok: false, grund: "fehler" };
      }
      bekannterRohstand = roh;
    }
    if (modus === "gesperrt") modus = "normal";
    stand = kopie;
    return { ok: true, nurSitzung: modus === "nurArbeitsspeicher" };
  }

  return {
    get modus() { return modus; },
    lesen() {
      return stand;
    },

    /* Für das storage-Ereignis: true, wenn sich etwas geändert hat und
       der neue Stand übernommen wurde. */
    neuLaden() {
      if (modus !== "normal") return false;
      let roh;
      try {
        roh = leseRoh();
      } catch (fehler) {
        return false;
      }
      if (roh === bekannterRohstand) return false;
      return uebernimm(roh);
    },

    async aendere(fn, importBestaetigt = false) {
      if (modus === "gesperrt" && !importBestaetigt) return { ok: false, grund: "gesperrt" };
      const rohBeimAbsenden = bekannterRohstand;
      try {
        return await exklusiv(() => pruefeUndSchreibe(fn, rohBeimAbsenden));
      } catch (fehler) {
        return { ok: false, grund: "fehler" };
      }
    }
  };
}

/* Bestätigungstext; im Arbeitsspeichermodus mit deutlichem Zusatz. */
function bestaetigung(text, ergebnis) {
  return ergebnis.nurSitzung ? text + " – nur für diese Sitzung übernommen, geht beim Schließen verloren" : text;
}

const FEHLERTEXTE = {
  fehler: "Speichern fehlgeschlagen – die Änderung ist nicht gespeichert. Bitte erneut versuchen. Exportiere deine Daten, um sie zu sichern.",
  konflikt: "Die Daten wurden inzwischen in einem anderen Fenster geändert. Es wurde nichts überschrieben. " +
    "Deine Eingabe ist noch da – speichere erneut, um sie auf den neuen Stand anzuwenden.",
  gesperrt: "Speichern ist gesperrt, weil die gespeicherten Daten beschädigt sind (siehe Hinweis oben).",
  beschaedigt: "Die gespeicherten Daten sind nicht mehr lesbar (in einem anderen Fenster verändert). " +
    "Es wurde nichts überschrieben. Lade die App neu.",
  abgebrochen: "Der Eintrag existiert nicht mehr – vermutlich in einem anderen Fenster gelöscht."
};
