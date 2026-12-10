/* Start, Navigation und Hinweise. */

const ANSICHTEN = {
  neu: ansichtNeu,
  stellen: ansichtUebersicht,
  backup: ansichtBackup,
  stelle: ansichtSteckbrief,
  bearbeiten: ansichtStelle,
  profil: ansichtProfil,
  infos: ansichtInfos,
  bausteine: ansichtBausteine
};

function leseRoute() {
  const teile = location.hash.replace(/^#\/?/, "").split("/");
  const name = ANSICHTEN[teile[0]] ? teile[0] : "neu";
  return { name, parameter: teile[1] ? decodeURIComponent(teile[1]) : null };
}

function zeigeAnsicht() {
  const route = leseRoute();
  const inhalt = document.getElementById("inhalt");
  inhalt.replaceChildren(ANSICHTEN[route.name](route.parameter));
  passeAlleHoehenAn(inhalt);
  document.querySelectorAll("#navigation a").forEach((link) => {
    const aktiv = link.dataset.ziel === route.name || (["stelle", "bearbeiten"].includes(route.name) && link.dataset.ziel === "stellen") ||
      (route.name === "infos" && link.dataset.ziel === "profil");
    if (aktiv) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

/* Navigation mit Rückfrage bei ungespeicherten Änderungen. */
function starteNavigation() {
  let letzterHash = location.hash;
  let ignorieren = false;
  window.addEventListener("hashchange", () => {
    if (ignorieren) {
      ignorieren = false;
      return;
    }
    /* Kein Ansichtswechsel (z. B. Zurück-Geste), solange gespeichert wird. */
    if (speichertGerade) {
      ignorieren = true;
      location.hash = letzterHash;
      return;
    }
    if (ungespeichert && !confirm("Änderungen verwerfen?")) {
      ignorieren = true;
      location.hash = letzterHash;
      return;
    }
    setzeUngespeichert(false);
    letzterHash = location.hash;
    zeigeAnsicht();
    window.scrollTo(0, 0);
  });
  window.addEventListener("beforeunload", (ereignis) => {
    if (!ungespeichert) return;
    ereignis.preventDefault();
    ereignis.returnValue = "";
  });
}

/* Änderung in einem anderen Fenster/Tab: neuen Stand übernehmen, solange
   hier nichts Ungespeichertes offen ist. Sonst nur warnen; das Speichern
   erkennt den Konflikt ohnehin (SPEC 2.9). */
function beobachteAndereFenster() {
  window.addEventListener("storage", (ereignis) => {
    if (ereignis.key !== SPEICHER_SCHLUESSEL && ereignis.key !== null) return;
    // Der laufende Schreibversuch liest den aktuellen Stand unter der Sperre.
    if (speichertGerade) return;
    if (ungespeichert) {
      zeigeMeldung("Die Daten wurden in einem anderen Fenster geändert. Beim Speichern wirst du gewarnt.", "fehler");
      return;
    }
    if (datenspeicher.neuLaden()) {
      zeigeAnsicht();
      zeigeMeldung("Änderungen aus einem anderen Fenster übernommen");
    }
  });
}

function hinweisKasten(text, ...knoepfe) {
  return el("div", { klasse: "banner" }, el("p", { text }), knoepfe.length ? el("div", { klasse: "knopfreihe" }, knoepfe) : null);
}

function zeigeHinweise(ladeergebnis) {
  const bereich = document.getElementById("hinweise");

  if (ladeergebnis.zustand === "nichtVerfuegbar") {
    bereich.append(hinweisKasten(
      "Speichern ist in diesem Browser nicht möglich – Eingaben gehen beim Schließen verloren."));
  }

  if (ladeergebnis.zustand === "beschaedigt") {
    bereich.append(hinweisKasten(
      "Die gespeicherten Daten sind beschädigt und können nicht gelesen werden (" + ladeergebnis.grund + "). " +
      "Die App ändert sie nicht. Kopiere die Rohdaten und sichere sie, bevor du etwas anderes tust.",
      el("a", { href: "#/backup", text: "Backup importieren" }),
      el("button", {
        type: "button", klasse: "haupt", text: "Rohdaten kopieren",
        beiClick: () => kopiereMitAusweichweg("Rohdaten", ladeergebnis.rohdaten)
      })
    ));
  }

  /* iPhone im Safari-Tab statt als Home-Bildschirm-App (SPEC 3, E2). */
  if (navigator.standalone === false) {
    const kasten = hinweisKasten(
      "Füge die App zum Home-Bildschirm hinzu (Teilen → „Zum Home-Bildschirm“) und nutze sie nur dort. " +
      "Daten im Safari-Tab sind dort nicht sichtbar und können nach 7 Tagen ohne Nutzung gelöscht werden.",
      el("button", { type: "button", klasse: "zweit", text: "Ausblenden", beiClick: () => kasten.remove() })
    );
    bereich.append(kasten);
  }
}

/* Prüfen und Schreiben tabübergreifend schützen (SPEC 2.9). Ohne Web Locks
   (sehr alte Browser) nur innerhalb dieses Fensters. */
const SPERREN_NAME = "bewerbungsApp.daten";

function tabuebergreifendeSperre() {
  if (navigator.locks && typeof navigator.locks.request === "function") {
    return (aufgabe) => navigator.locks.request(SPERREN_NAME, aufgabe);
  }
  return erzeugeWarteschlange();
}

function starteApp() {
  let speicher = null;
  try {
    speicher = window.localStorage;
  } catch (fehler) {
    speicher = null;
  }
  const ladeergebnis = ladeDaten(speicher);
  datenspeicher = erzeugeDatenspeicher(speicher, ladeergebnis, tabuebergreifendeSperre());

  if (ladeergebnis.zustand !== "nichtVerfuegbar" && navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  zeigeHinweise(ladeergebnis);
  beobachteAndereFenster();
  /* Drehen/Größe ändern verändert den Umbruch großer Textfelder. */
  window.addEventListener("resize", () => passeAlleHoehenAn(document.getElementById("inhalt")));
  starteNavigation();
  zeigeAnsicht();
}

starteApp();
