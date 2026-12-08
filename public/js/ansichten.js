/* Darstellung und Ereignisse. Alle gespeicherten Texte werden nur über
   textContent bzw. value ausgegeben, nie als HTML (SPEC 3). */

/* Wird von app.js gesetzt. */
let datenspeicher = null;

/* ---- Ungespeicherte Änderungen ---- */

let ungespeichert = false;

function setzeUngespeichert(wert) {
  ungespeichert = wert;
}

/* ---- DOM-Hilfen ---- */

function el(tag, eigenschaften, ...kinder) {
  const element = document.createElement(tag);
  const e = eigenschaften || {};
  Object.keys(e).forEach((schluessel) => {
    const wert = e[schluessel];
    if (wert === undefined || wert === null || wert === false) return;
    if (schluessel === "text") element.textContent = wert;
    else if (schluessel === "klasse") element.className = wert;
    else if (schluessel.startsWith("bei")) element.addEventListener(schluessel.slice(3).toLowerCase(), wert);
    else if (schluessel in element && schluessel !== "list") element[schluessel] = wert;
    else element.setAttribute(schluessel, wert === true ? "" : wert);
  });
  kinder.flat().forEach((kind) => {
    if (kind === null || kind === undefined || kind === false) return;
    element.append(kind instanceof Node ? kind : document.createTextNode(String(kind)));
  });
  return element;
}

/* Klickbarer Link nur für sichere http/https-URLs, sonst null. */
function externerLink(url, text) {
  if (!istSichereUrl(url)) return null;
  return el("a", { href: url, target: "_blank", rel: "noopener noreferrer", text: text || url });
}

function stellenName(stelle) {
  return stelle.titel + " – " + stelle.firma;
}

let meldungsTimer = null;

function zeigeMeldung(text, art) {
  const meldung = document.getElementById("meldung");
  meldung.textContent = text;
  meldung.className = art || "";
  meldung.hidden = false;
  clearTimeout(meldungsTimer);
  meldungsTimer = setTimeout(() => { meldung.hidden = true; }, art === "fehler" ? 7000 : 3500);
}

/* Während gespeichert wird (ggf. Warten auf die Sperre eines anderen
   Fensters), sind Ansicht und Navigation nicht bedienbar. So kann keine
   Eingabe entstehen, die das Speichern danach verwirft, und kein anderes
   Ziel (z. B. anderer Textbaustein) gewählt werden (SPEC 2.9). */
const BEDIENBEREICHE = ["inhalt", "navigation"];

function sperreBedienung(gesperrt) {
  BEDIENBEREICHE.forEach((id) => {
    const bereich = document.getElementById(id);
    if (!bereich) return;
    bereich.inert = gesperrt;
    if (gesperrt) bereich.setAttribute("aria-busy", "true");
    else bereich.removeAttribute("aria-busy");
  });
}

/* Ändert die Daten; meldet Fehler (Speicherfehler, Konflikt mit anderem
   Fenster, gesperrt) und auf Wunsch den Erfolg. Liefert ein Promise:
   true bei Erfolg. Solange ein Speichervorgang läuft, wird ein weiterer
   (z. B. Doppeltipp) ignoriert. */
let speichertGerade = false;
const WARTETEXT = "Wird gespeichert – wartet auf ein anderes Fenster der App …";

async function aendereOderMelde(fn, erfolgsText) {
  if (speichertGerade) return false;
  speichertGerade = true;
  const fokus = document.activeElement;
  sperreBedienung(true);
  /* Dauert es länger, wartet die App auf ein anderes Fenster: sagen, warum
     gerade nichts bedienbar ist. */
  const warteHinweis = setTimeout(() => zeigeMeldung(WARTETEXT), 500);
  let ergebnis;
  try {
    ergebnis = await datenspeicher.aendere(fn);
  } finally {
    clearTimeout(warteHinweis);
    speichertGerade = false;
    sperreBedienung(false);
    if (fokus && fokus.isConnected && typeof fokus.focus === "function") fokus.focus({ preventScroll: true });
  }
  if (!ergebnis.ok) zeigeMeldung(FEHLERTEXTE[ergebnis.grund], "fehler");
  else if (erfolgsText) zeigeMeldung(bestaetigung(erfolgsText, ergebnis));
  else if (document.getElementById("meldung").textContent === WARTETEXT) document.getElementById("meldung").hidden = true;
  return ergebnis.ok;
}

/* Nach erfolgreichem Speichern ersetzt die Ansicht auch das fokussierte
   Formularfeld. Bei wiederholten Projektfeldern zählt die Formularreihenfolge. */
function erneuereGespeichertesFormular(formular) {
  const fokus = document.activeElement;
  const passt = (element) => element.name === fokus.name && element.type === fokus.type;
  const position = Array.from(formular.elements).filter(passt).indexOf(fokus);
  zeigeAnsicht();
  if (position < 0) return;
  const neuesFormular = document.querySelector("#inhalt form");
  const ziel = Array.from(neuesFormular.elements).filter(passt)[position];
  ziel?.focus({ preventScroll: true });
}

function nurSitzung() {
  return datenspeicher.modus === "nurArbeitsspeicher";
}

/* ---- Formularfelder aus Felddefinitionen ---- */

/* Große Textfelder wachsen mit dem Inhalt (SPEC 2.1a). Mindesthöhe sind
   die sichtbaren Zeilen (rows). */
function passeHoeheAn(textfeld) {
  /* Kurzzeitiges "auto" verkürzt die Seite; Scrollposition halten. */
  const position = window.scrollY;
  textfeld.style.height = "auto";
  const rahmen = textfeld.offsetHeight - textfeld.clientHeight;
  textfeld.style.height = textfeld.scrollHeight + rahmen + "px";
  window.scrollTo(window.scrollX, position);
}

/* Nach dem Einhängen in die Seite aufrufen (vorher ist die Höhe 0). */
function passeAlleHoehenAn(bereich) {
  bereich.querySelectorAll("textarea[data-mitwachsen]").forEach(passeHoeheAn);
}

function feldElement(feld, wert, praefix) {
  const id = praefix + "-" + feld.name;
  let eingabe;
  if (feld.typ === "langtext") {
    eingabe = el("textarea", {
      id, name: feld.name, rows: feld.gross ? 12 : 4, value: wert || "",
      "data-mitwachsen": feld.gross ? true : undefined,
      beiInput: feld.gross ? () => passeHoeheAn(eingabe) : undefined
    });
  } else if (feld.typ === "schalter") {
    eingabe = el("input", { id, name: feld.name, type: "checkbox", checked: !!wert });
  } else {
    const typen = { url: "url", datum: "date", zahl: "text", text: "text" };
    eingabe = el("input", {
      id,
      name: feld.name,
      type: typen[feld.typ],
      value: wert === null || wert === undefined ? "" : String(wert),
      inputMode: feld.typ === "zahl" ? "numeric" : feld.typ === "url" ? "url" : undefined,
      autocapitalize: feld.typ === "url" ? "off" : undefined,
      autocomplete: "off"
    });
  }
  const fehler = el("span", { klasse: "feldfehler", "data-fehler-fuer": feld.name, "aria-live": "polite" });
  const beschriftung = feld.label + (feld.pflicht ? " *" : "");
  if (feld.typ === "schalter") {
    return el("div", { klasse: "feld schalter" }, el("label", { for: id }, eingabe, " " + beschriftung), fehler);
  }
  return el("div", { klasse: "feld" },
    el("label", { for: id, text: beschriftung }),
    feld.hinweis ? el("small", { text: feld.hinweis }) : null,
    eingabe,
    fehler
  );
}

function leseFormular(felder, container) {
  const eingaben = {};
  felder.forEach((f) => {
    const eingabe = container.querySelector('[name="' + f.name + '"]');
    if (!eingabe) return;
    eingaben[f.name] = f.typ === "schalter" ? eingabe.checked : eingabe.value;
  });
  return eingaben;
}

function zeigeFeldfehler(container, fehler) {
  container.querySelectorAll(".feldfehler").forEach((span) => {
    span.textContent = fehler[span.getAttribute("data-fehler-fuer")] || "";
  });
  const erstes = Object.keys(fehler)[0];
  if (erstes) {
    const eingabe = container.querySelector('[name="' + erstes + '"]');
    if (eingabe) eingabe.focus();
  }
}

/* ---- Zwischenablage (nur auf Tipp) ---- */

async function kopiereText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (fehler) {
    return false;
  }
}

function markiereAlles(textfeld) {
  textfeld.focus();
  textfeld.select();
  textfeld.setSelectionRange(0, textfeld.value.length);
}

/* ---- Vorschau-Dialog (Prompts und Ausweichweg beim Kopieren) ---- */

function oeffneVorschau(titel, inhalt) {
  const dialog = document.getElementById("vorschau");
  const textfeld = document.getElementById("vorschau-text");
  const status = document.getElementById("vorschau-status");
  const warnungen = document.getElementById("vorschau-warnungen");
  const hinweis = document.getElementById("vorschau-hinweis");

  document.getElementById("vorschau-titel").textContent = titel;
  hinweis.textContent = inhalt.hinweis || "";
  hinweis.hidden = !inhalt.hinweis;
  warnungen.replaceChildren(...(inhalt.warnungen || []).map((w) => el("li", { text: w })));
  warnungen.hidden = !inhalt.warnungen || inhalt.warnungen.length === 0;
  textfeld.value = inhalt.text;
  status.textContent = "";

  document.getElementById("vorschau-kopieren").onclick = async () => {
    if (await kopiereText(textfeld.value)) {
      status.textContent = "Kopiert";
    } else {
      status.textContent = "Text markieren und manuell kopieren";
      markiereAlles(textfeld);
    }
  };
  document.getElementById("vorschau-schliessen").onclick = () => dialog.close();
  dialog.showModal();
  textfeld.scrollTop = 0;
  return textfeld;
}

/* Kopieren mit Ausweichweg: misslingt es, zeigt der Dialog den Text
   vollständig markiert. */
async function kopiereMitAusweichweg(titel, text) {
  if (await kopiereText(text)) {
    zeigeMeldung("Kopiert");
    return;
  }
  const textfeld = oeffneVorschau(titel, { text });
  document.getElementById("vorschau-status").textContent = "Text markieren und manuell kopieren";
  markiereAlles(textfeld);
}

/* ---- Ansicht: Neue Stelle (SPEC 2.1) ---- */

function duplikatHinweis(duplikat) {
  return el("div", { klasse: "kasten warnung" },
    el("p", { text: "Diese Stelle hast du schon gespeichert:" }),
    el("a", { href: "#/stelle/" + duplikat.id, text: stellenName(duplikat) })
  );
}

function ansichtNeu() {
  const ergebnis = el("div", { klasse: "ergebnis", "aria-live": "polite" });
  const urlFeld = feldElement(PFLICHT_FELDER[0], "", "neu");
  const urlEingabe = urlFeld.querySelector("input");

  const einfuegen = el("button", {
    type: "button",
    klasse: "zweit",
    text: "Aus Zwischenablage einfügen",
    beiClick: async () => {
      try {
        const text = await navigator.clipboard.readText();
        urlEingabe.value = text.trim();
        setzeUngespeichert(true);
      } catch (fehler) {
        zeigeMeldung("Bitte Link manuell einfügen", "fehler");
        urlEingabe.focus();
      }
    }
  });
  urlFeld.insertBefore(einfuegen, urlFeld.querySelector(".feldfehler"));

  const formular = el("form", { noValidate: true, klasse: "formular" },
    urlFeld,
    PFLICHT_FELDER.slice(1).map((f) => feldElement(f, "", "neu")),
    el("button", { type: "submit", klasse: "haupt", text: "Speichern" })
  );

  formular.addEventListener("input", () => setzeUngespeichert(true));

  formular.addEventListener("submit", async (ereignis) => {
    ereignis.preventDefault();
    ergebnis.replaceChildren();
    const daten = datenspeicher.lesen();
    const pruefung = pruefeStelle(PFLICHT_FELDER, leseFormular(PFLICHT_FELDER, formular), daten.stellen, null);
    zeigeFeldfehler(formular, pruefung.fehler);
    if (pruefung.duplikat) {
      ergebnis.append(duplikatHinweis(pruefung.duplikat));
      return;
    }
    if (!pruefung.ok) return;
    const stelle = neueStelle(pruefung.werte, heuteLokal());
    if (!(await aendereOderMelde((d) => { d.stellen.push(stelle); }))) return;
    formular.reset();
    setzeUngespeichert(false);
    ergebnis.append(el("div", { klasse: "kasten erfolg" },
      el("p", { text: bestaetigung("Gespeichert: " + stellenName(stelle), { nurSitzung: nurSitzung() }) }),
      el("a", { href: "#/stelle/" + stelle.id, text: "Details ergänzen" })
    ));
  });

  return el("section", {},
    el("h1", { text: "Neue Stelle" }),
    formular,
    ergebnis
  );
}

/* ---- Ansicht: Stellenliste (SPEC 2.1a, Phase 2) ---- */

function ansichtListe() {
  const stellen = stellenNeuesteZuerst(datenspeicher.lesen().stellen);
  const inhalt = stellen.length === 0
    ? el("p", { klasse: "leer" }, "Noch keine Stellen gespeichert. ", el("a", { href: "#/neu", text: "Neue Stelle" }))
    : el("ul", { klasse: "liste" }, stellen.map((s) =>
      el("li", {}, el("a", { href: "#/stelle/" + s.id },
        el("strong", { text: s.titel }),
        el("span", { text: s.firma }),
        el("small", { text: "gemerkt am " + anzeigeDatum(anlagedatum(s)) })
      ))
    ));
  return el("section", {}, el("h1", { text: "Stellen (" + stellen.length + ")" }), inhalt);
}

/* ---- Ansicht: Stelle (SPEC 2.1a, 2.4, 2.5) ---- */

function ansichtStelle(id) {
  const stelle = datenspeicher.lesen().stellen.find((s) => s.id === id);
  if (!stelle) {
    return el("section", {}, el("h1", { text: "Stelle nicht gefunden" }),
      el("a", { href: "#/stellen", text: "Zur Stellenliste" }));
  }

  const ergebnis = el("div", { klasse: "ergebnis", "aria-live": "polite" });
  const formular = el("form", { noValidate: true, klasse: "formular" });

  STELLEN_GRUPPEN.forEach((gruppe) => {
    const felder = STELLEN_FELDER.filter((f) => f.gruppe === gruppe);
    formular.append(el("fieldset", {},
      el("legend", { text: gruppe }),
      felder.map((f) => {
        const element = feldElement(f, stelle[f.name], "stelle");
        if (f.typ === "url") {
          const link = externerLink(stelle[f.name], "Öffnen");
          if (link) element.querySelector("label").append(" ", link);
        }
        if (f.name === "anschreibenEntwurf") {
          const textfeld = element.querySelector("textarea");
          element.insertBefore(el("button", {
            type: "button",
            klasse: "zweit",
            text: "Entwurf kopieren",
            beiClick: async () => {
              if (await kopiereText(textfeld.value)) zeigeMeldung("Kopiert");
              else {
                zeigeMeldung("Text markieren und manuell kopieren", "fehler");
                markiereAlles(textfeld);
              }
            }
          }), element.querySelector(".feldfehler"));
        }
        return element;
      })
    ));
  });

  formular.append(el("div", { klasse: "speicherleiste" },
    el("button", { type: "submit", klasse: "haupt", text: "Speichern" })));

  formular.addEventListener("input", () => setzeUngespeichert(true));
  formular.addEventListener("change", () => setzeUngespeichert(true));

  async function speichern() {
    ergebnis.replaceChildren();
    const aktuell = datenspeicher.lesen();
    const pruefung = pruefeStelle(STELLEN_FELDER, leseFormular(STELLEN_FELDER, formular), aktuell.stellen, id);
    zeigeFeldfehler(formular, pruefung.fehler);
    if (pruefung.duplikat) {
      ergebnis.append(duplikatHinweis(pruefung.duplikat));
      ergebnis.scrollIntoView({ block: "center" });
      return false;
    }
    if (!pruefung.ok) return false;
    const ok = await aendereOderMelde((d) => {
      const s = d.stellen.find((x) => x.id === id);
      if (!s) return false;
      /* Manuell geänderter Nachfasstermin ist kein Vorschlag mehr (SPEC 2.6). */
      if (s.nachfassenAm !== pruefung.werte.nachfassenAm) s.nachfassenAutomatisch = false;
      Object.assign(s, pruefung.werte);
    }, "Gespeichert");
    if (!ok) return false;
    setzeUngespeichert(false);
    const position = window.scrollY;
    erneuereGespeichertesFormular(formular);
    window.scrollTo(0, position);
    return true;
  }

  formular.addEventListener("submit", (ereignis) => {
    ereignis.preventDefault();
    speichern();
  });

  /* Prompts nutzen den gespeicherten Stand. */
  function mitGespeichertemStand(aktion) {
    return async () => {
      if (ungespeichert) {
        if (!confirm("Du hast ungespeicherte Änderungen. Erst speichern und dann fortfahren?")) return;
        if (!(await speichern())) return;
      }
      const daten = datenspeicher.lesen();
      aktion(daten, daten.stellen.find((s) => s.id === id));
    };
  }

  const promptKnoepfe = el("div", { klasse: "knopfreihe" },
    el("button", {
      type: "button", klasse: "haupt", text: "Bewerbungs-Prompt kopieren",
      beiClick: mitGespeichertemStand((d, s) => oeffneVorschau("Bewerbungs-Prompt", erzeugeBewerbungsPrompt(d.profil, s)))
    }),
    el("button", {
      type: "button", klasse: "zweit", text: "Recherche-Prompt kopieren",
      beiClick: mitGespeichertemStand((d, s) => oeffneVorschau("Recherche-Prompt", erzeugeRecherchePrompt(s)))
    })
  );

  const checkliste = el("fieldset", { klasse: "checkliste" },
    el("legend", { text: "Checkliste" }),
    CHECKLISTEN_PUNKTE.map((punkt) => {
      const kasten = el("input", {
        type: "checkbox",
        id: "check-" + punkt.name,
        checked: stelle.checkliste[punkt.name],
        beiChange: async () => {
          const ok = await aendereOderMelde((d) => {
            const s = d.stellen.find((x) => x.id === id);
            if (!s) return false;
            s.checkliste[punkt.name] = kasten.checked;
          }, nurSitzung() ? "Gespeichert" : null);
          if (!ok) kasten.checked = !kasten.checked;
        }
      });
      return el("label", { for: kasten.id }, kasten, " " + punkt.label);
    })
  );

  const loeschen = el("button", {
    type: "button",
    klasse: "gefahr",
    text: "Stelle löschen",
    beiClick: async () => {
      if (!confirm("Stelle endgültig löschen?")) return;
      if (!(await aendereOderMelde((d) => { d.stellen = d.stellen.filter((s) => s.id !== id); }, "Stelle gelöscht"))) return;
      setzeUngespeichert(false);
      location.hash = "#/stellen";
    }
  });

  const quelle = externerLink(stelle.url, "Anzeige öffnen");

  return el("section", {},
    el("p", {}, el("a", { href: "#/stellen", text: "← Stellen" })),
    el("h1", { text: stelle.titel }),
    el("p", { klasse: "unterzeile" }, stelle.firma, quelle ? " · " : "", quelle),
    promptKnoepfe,
    checkliste,
    ergebnis,
    formular,
    el("div", { klasse: "gefahrzone" }, loeschen)
  );
}

/* ---- Ansicht: Profil (SPEC 2.3) ---- */

function projektElement(projekt, nummer) {
  const kasten = el("fieldset", { klasse: "projekt" },
    el("legend", { text: "Projekt " + nummer }),
    PROJEKT_FELDER.map((f) => feldElement(f, projekt[f.name], "projekt" + nummer)),
    el("button", {
      type: "button",
      klasse: "gefahr klein",
      text: "Projekt löschen",
      beiClick: () => {
        if (!confirm("Projekt löschen?")) return;
        kasten.remove();
        setzeUngespeichert(true);
      }
    })
  );
  return kasten;
}

function ansichtProfil() {
  const profil = datenspeicher.lesen().profil;
  let zaehler = 0;
  const projekte = el("div", { klasse: "projekte" },
    profil.projekte.map((p) => projektElement(p, ++zaehler)));

  const formular = el("form", { noValidate: true, klasse: "formular" },
    PROFIL_FELDER.map((f) => feldElement(f, profil[f.name], "profil")),
    el("h2", { text: "Projekte" }),
    el("p", { klasse: "hinweis", text: "Je Projekt drei Angaben: Name, was du gemacht hast und welche Fähigkeit das belegt." }),
    projekte,
    el("button", {
      type: "button",
      klasse: "zweit",
      text: "Projekt hinzufügen",
      beiClick: () => {
        const neu = projektElement({}, ++zaehler);
        projekte.append(neu);
        setzeUngespeichert(true);
        neu.querySelector("input").focus();
      }
    }),
    el("div", { klasse: "speicherleiste" }, el("button", { type: "submit", klasse: "haupt", text: "Profil speichern" }))
  );

  formular.addEventListener("input", () => setzeUngespeichert(true));

  formular.addEventListener("submit", async (ereignis) => {
    ereignis.preventDefault();
    const eingaben = leseFormular(PROFIL_FELDER, formular);
    const projektKaesten = Array.from(projekte.children);
    eingaben.projekte = projektKaesten.map((k) => leseFormular(PROJEKT_FELDER, k));
    const pruefung = pruefeProfil(eingaben);
    zeigeFeldfehler(formular, pruefung.fehler);
    projektKaesten.forEach((k, i) => zeigeFeldfehler(k, pruefung.projektFehler[i]));
    if (!pruefung.ok) return;
    if (!(await aendereOderMelde((d) => { d.profil = pruefung.werte; }, "Profil gespeichert"))) return;
    setzeUngespeichert(false);
    erneuereGespeichertesFormular(formular);
  });

  return el("section", {}, el("h1", { text: "Profil" }), formular);
}

/* ---- Ansicht: Textbausteine (SPEC 2.5) ---- */

function ansichtBausteine() {
  const bausteine = datenspeicher.lesen().textbausteine;
  let bearbeiteteId = null;

  const ueberschrift = el("h2", { text: "Neuer Textbaustein" });
  const abbrechen = el("button", {
    type: "button", klasse: "zweit", text: "Abbrechen", hidden: true,
    beiClick: () => {
      if (ungespeichert && !confirm("Änderungen verwerfen?")) return;
      setzeUngespeichert(false);
      zeigeAnsicht();
    }
  });
  const formular = el("form", { noValidate: true, klasse: "formular" },
    TEXTBAUSTEIN_FELDER.map((f) => feldElement(f, "", "baustein")),
    el("div", { klasse: "knopfreihe" }, el("button", { type: "submit", klasse: "haupt", text: "Speichern" }), abbrechen)
  );
  formular.addEventListener("input", () => setzeUngespeichert(true));

  formular.addEventListener("submit", async (ereignis) => {
    ereignis.preventDefault();
    const pruefung = pruefeEingaben(TEXTBAUSTEIN_FELDER, leseFormular(TEXTBAUSTEIN_FELDER, formular));
    zeigeFeldfehler(formular, pruefung.fehler);
    if (!pruefung.ok) return;
    /* Ziel zusammen mit den Feldwerten festhalten, nicht erst unter der Sperre lesen. */
    const zielId = bearbeiteteId;
    const ok = await aendereOderMelde((d) => {
      if (!zielId) {
        d.textbausteine.push(Object.assign({ id: neueId() }, pruefung.werte));
        return;
      }
      const baustein = d.textbausteine.find((b) => b.id === zielId);
      if (!baustein) return false;
      Object.assign(baustein, pruefung.werte);
    }, "Textbaustein gespeichert");
    if (!ok) return;
    setzeUngespeichert(false);
    erneuereGespeichertesFormular(formular);
  });

  function bearbeiten(baustein) {
    if (ungespeichert && !confirm("Änderungen verwerfen?")) return;
    bearbeiteteId = baustein.id;
    formular.querySelector('[name="titel"]').value = baustein.titel;
    formular.querySelector('[name="text"]').value = baustein.text;
    ueberschrift.textContent = "Textbaustein bearbeiten";
    abbrechen.hidden = false;
    setzeUngespeichert(false);
    formular.scrollIntoView();
  }

  const leerHinweis = () => el("p", { klasse: "leer", text: "Noch keine Textbausteine." });

  /* Löschen eines anderen Bausteins entfernt nur dessen Eintrag, damit ein
     offener Entwurf im Formular erhalten bleibt. */
  async function loeschen(b, eintrag) {
    if (!confirm("Textbaustein „" + b.titel + "“ löschen?")) return;
    const ok = await aendereOderMelde((d) => { d.textbausteine = d.textbausteine.filter((x) => x.id !== b.id); },
      "Textbaustein gelöscht");
    if (!ok) return;
    if (b.id === bearbeiteteId) {
      /* Der bearbeitete Baustein existiert nicht mehr: Formular zurücksetzen. */
      setzeUngespeichert(false);
      zeigeAnsicht();
      return;
    }
    const ul = eintrag.parentNode;
    eintrag.remove();
    if (ul && ul.children.length === 0) ul.replaceWith(leerHinweis());
  }

  const liste = bausteine.length === 0
    ? leerHinweis()
    : el("ul", { klasse: "liste bausteine" }, bausteine.map((b) => {
      const eintrag = el("li", {},
        el("strong", { text: b.titel }),
        el("p", { klasse: "vorschautext", text: b.text }),
        el("div", { klasse: "knopfreihe" },
          el("button", { type: "button", klasse: "haupt", text: "Kopieren", beiClick: () => kopiereMitAusweichweg(b.titel, b.text) }),
          el("button", { type: "button", klasse: "zweit", text: "Bearbeiten", beiClick: () => bearbeiten(b) }),
          el("button", { type: "button", klasse: "gefahr", text: "Löschen", beiClick: () => loeschen(b, eintrag) })
        )
      );
      return eintrag;
    }));

  return el("section", {},
    el("h1", { text: "Textbausteine" }),
    liste,
    ueberschrift,
    formular
  );
}
