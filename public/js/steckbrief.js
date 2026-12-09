function steckbriefWert(feld, wert) {
  if (wert == null) return "";
  if (feld.typ === "schalter") return wert ? "Ja" : "Nein";
  if (feld.typ === "datum") return anzeigeDatum(wert);
  return wert || "";
}

function ansichtSteckbrief(id) {
  const stelle = datenspeicher.lesen().stellen.find((s) => s.id === id);
  if (!stelle) return el("section", {}, el("h1", { text: "Stelle nicht gefunden" }),
    el("a", { href: "#/stellen", text: "Zur Übersicht" }));
  const karte = el("section", { klasse: "schrittkarte" }, el("h2", { text: "Nächster Schritt" }));
  const status = el("details", {}, el("summary", { text: "Status und Verlauf" }), statusBereich(stelle));
  const panel = el("div", {});
  const aktionen = el("div", { klasse: "knopfreihe" });
  const ziel = naechsterSchritt(stelle, heuteLokal());

  async function speichern(werte, meldung) {
    // Die Bestätigung gilt ausschließlich für die sichtbaren bisherigen Werte.
    function aktualisieren() {
      zeigeAnsicht();
      zeigeMeldung("Die Ansicht wurde aktualisiert. Bitte prüfe die aktuellen Angaben.", "fehler");
    }
    const aktuell = datenspeicher.lesen().stellen.find((s) => s.id === id);
    if (!aktuell || Object.keys(werte).some((name) => aktuell[name] !== stelle[name]) ||
        aktuellerStatus(aktuell) !== aktuellerStatus(stelle)) {
      aktualisieren();
      return false;
    }
    const ok = await aendereOderMelde((daten) => {
      const s = daten.stellen.find((eintrag) => eintrag.id === id);
      if (!s) return false;
      Object.assign(s, werte);
    }, meldung, false, aktualisieren);
    if (ok) zeigeAnsicht();
    return ok;
  }

  async function promptKopieren(erfassung) {
    const prompt = erfassung ? erzeugeErfassungsPrompt(stelle) : erzeugeBewerbungsPrompt(datenspeicher.lesen().profil, stelle);
    const kopiert = await kopiereText(prompt.text);
    if (!karte.isConnected) return;
    if (await speichern({ fortschritt: erfassung ? "erfassung" : "anschreiben" }, kopiert ? "Prompt kopiert" : "")) {
      if (!kopiert) markiereAlles(oeffneVorschau("Prompt manuell kopieren", prompt));
    }
  }

  function vorschau(text, entwurf) {
    let werte;
    try {
      if (!text.trim()) throw new Error("Bitte zuerst Text einfügen.");
      werte = entwurf ? { anschreibenEntwurf: text.trim() } : pruefeKiAntwort(text);
    } catch (fehler) {
      zeigeMeldung(fehler.message, "fehler");
      return false;
    }
    const liste = el("dl", { klasse: "profilwerte" });
    const geaendert = {};
    let ersetzt = false;
    for (const [name, wert] of Object.entries(werte)) {
      if (stelle[name] === wert) continue;
      const feld = STELLEN_FELDER.find((f) => f.name === name);
      geaendert[name] = wert;
      const bisher = steckbriefWert(feld, stelle[name]);
      liste.append(el("dt", { text: feld.label }), el("dd", {},
        bisher ? el("p", { text: "Bisher: " + bisher }) : null,
        el("p", { text: (bisher ? "Vorschlag: " : "") + steckbriefWert(feld, wert) })));
      if (bisher) ersetzt = true;
    }
    panel.replaceChildren(el("h3", { text: "Wird übernommen" }), liste);
    if (!Object.keys(geaendert).length) panel.append(el("p", { text: "Alle Angaben stimmen bereits überein." }));
    panel.append(aktionsknopf(ersetzt ? "Änderungen bestätigen" : "Übernehmen", () =>
      speichern({ ...geaendert, fortschritt: "" }, "Übernommen"), "haupt"),
      aktionsknopf("Abbrechen", () => panel.replaceChildren()));
    return true;
  }

  async function einfuegen(entwurf) {
    let text;
    try { text = await navigator.clipboard.readText(); }
    catch { text = ""; }
    if (!karte.isConnected) return;
    if (text.trim() && vorschau(text, entwurf)) return;
    const feld = el("textarea", { rows: 5, value: text, "aria-label": entwurf ? "Entwurf" : "KI-Antwort" });
    panel.replaceChildren(el("label", {}, (entwurf ? "Entwurf" : "KI-Antwort") + " manuell einfügen", feld),
      aktionsknopf("Vorschau", () => vorschau(feld.value, entwurf)), aktionsknopf("Abbrechen", () => panel.replaceChildren()));
    feld.focus();
  }

  function alsBeworben() {
    if (confirm("Hast du die Bewerbung abgeschickt und möchtest sie als beworben markieren?")) {
      aendereStellenstand(stelle, (s) => wechsleStatus(s, "beworben", heuteLokal(), heuteLokal()));
    }
  }
  function statusOeffnen() {
    status.open = true;
    status.scrollIntoView({ block: "start" });
    status.querySelector("summary").focus();
  }
  const aktion = {
    "Mit KI ausfüllen": () => promptKopieren(true),
    "KI-Antwort einfügen": () => einfuegen(false),
    "Bewerbungs-Prompt kopieren": () => promptKopieren(false),
    "Entwurf einfügen": () => einfuegen(true),
    "Als beworben markieren": alsBeworben,
    "Antwort erfassen": statusOeffnen,
    "Verlauf ansehen": () => {
      statusOeffnen();
      const historie = status.querySelector("details:last-child");
      if (historie) historie.open = true;
    },
    "Nachfassen": () => {
      const termin = faelligeTermine([stelle], heuteLokal())[0];
      if (termin) panel.replaceChildren(el("ul", { klasse: "liste" }, terminZeile(termin, heuteLokal())));
    }
  };
  if (ziel === "Zum Bewerbungsportal") {
    const link = externerLink(stelle.bewerbungsUrl || stelle.url, ziel);
    if (link) {
      link.className = "portalaktion";
      link.addEventListener("click", () => speichern({ fortschritt: "portal" }, ""));
      aktionen.append(link);
    }
  } else aktionen.append(aktionsknopf(ziel, aktion[ziel], "haupt"));

  if (ziel === "Bewerbungs-Prompt kopieren") karte.append(el("p", { text: "Der Prompt enthält deine Profilangaben." }));
  if (stelle.nachfassenAm && aktuellerStatus(stelle) !== "gemerkt" && UEBERGAENGE.has(aktuellerStatus(stelle))) {
    karte.append(el("p", { text: "Nachfassen am " + anzeigeDatum(stelle.nachfassenAm) }));
  }
  if (stelle.anschreibenEntwurf) aktionen.append(aktionsknopf("Entwurf kopieren", () => kopiereMitAusweichweg("Entwurf", stelle.anschreibenEntwurf)));
  karte.append(aktionen, panel);
  const angaben = el("dl", { klasse: "profilwerte" });
  for (const feld of STELLEN_FELDER) {
    const wert = stelle[feld.name];
    if (istLeer(wert) && wert !== false || ["titel", "firma", "url"].includes(feld.name)) continue;
    const anzeige = steckbriefWert(feld, wert);
    let inhalt = anzeige;
    if (feld.typ === "url") inhalt = externerLink(wert, anzeige);
    if (feld.typ === "langtext") {
      angaben.append(el("dt", {}, el("details", {}, el("summary", { text: feld.label }), el("p", { text: anzeige }))));
    } else angaben.append(el("dt", { text: feld.label }), el("dd", {}, inhalt));
  }
  const extras = el("details", {}, el("summary", { text: "Weitere Aktionen" }),
    aktionsknopf("Erfassungs-Prompt kopieren", () => promptKopieren(true)),
    aktionsknopf("KI-Antwort einfügen", () => einfuegen(false)),
    aktionsknopf("Bewerbungs-Prompt anzeigen", () => oeffneVorschau("Bewerbungs-Prompt", erzeugeBewerbungsPrompt(datenspeicher.lesen().profil, stelle))));
  return el("section", {}, el("a", { href: "#/stellen", text: "← Übersicht" }),
    el("h1", { text: stellenTitel(stelle) }), el("p", { klasse: "unterzeile" }, [stelle.firma, statusName(aktuellerStatus(stelle))].filter(Boolean).join(" · ")),
    karte, el("div", { klasse: "knopfreihe" }, externerLink(stelle.url, "Anzeige öffnen"),
      el("a", { href: "#/bearbeiten/" + encodeURIComponent(id), text: "Bearbeiten" })), angaben, status, extras);
}
