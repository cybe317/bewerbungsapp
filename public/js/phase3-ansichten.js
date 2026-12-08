function aktionsknopf(text, aktion, klasse = "zweit") {
  return el("button", { type: "button", klasse, text, beiClick: aktion });
}

function rechercheEinfuegen(formular) {
  const bereich = el("div", { klasse: "recherche-einfuegen" });
  const manuell = el("textarea", { rows: 6, "aria-label": "Recherche-Antwort" });
  function uebernehmen(text) {
    if (!formular.isConnected || speichertGerade) return;
    const { werte, fehler } = zerlegeRechercheAntwort(text);
    const ersetzt = [];
    const aenderungen = [];
    for (const [name, label] of RECHERCHE_ZEILEN) {
      if (!(name in werte)) continue;
      const feld = formular.elements.namedItem(name);
      const eigenschaft = feld.type === "checkbox" ? "checked" : "value";
      if (feld[eigenschaft] === werte[name]) continue;
      if (feld[eigenschaft] !== "") ersetzt.push(label);
      aenderungen.push({ feld, eigenschaft, wert: werte[name] });
    }
    if (ersetzt.length && !confirm("Diese Felder ersetzen? " + ersetzt.join(", "))) return;
    for (const { feld, eigenschaft, wert } of aenderungen) feld[eigenschaft] = wert;
    if (aenderungen.length) setzeUngespeichert(true);
    ausweichweg.hidden = true;
    manuell.value = "";
    zeigeFeldfehler(bereich.closest("fieldset"), fehler);
  }
  const ausweichweg = el("div", { hidden: true }, el("label", {}, "Recherche-Antwort manuell einfügen", manuell),
    aktionsknopf("Übernehmen", () => uebernehmen(manuell.value)),
    aktionsknopf("Abbrechen", () => { ausweichweg.hidden = true; manuell.value = ""; }));
  manuell.addEventListener("input", (ereignis) => ereignis.stopPropagation());
  manuell.addEventListener("change", (ereignis) => ereignis.stopPropagation());
  bereich.append(aktionsknopf("Recherche-Antwort einfügen", async () => {
    try { uebernehmen(await navigator.clipboard.readText()); }
    catch { ausweichweg.hidden = false; manuell.focus(); }
  }), ausweichweg);
  return bereich;
}

/* Sofort-Aktionen binden Stelle und sichtbaren Verlauf an den Klick. */
async function aendereStellenstand(stelle, aendern) {
  if (ungespeichert) {
    zeigeMeldung("Bitte speichere zuerst die Änderungen im Formular.", "fehler");
    return;
  }
  const verlauf = JSON.stringify(stelle.statusVerlauf);
  let fehler = "";
  const ok = await aendereOderMelde((daten) => {
    const ziel = daten.stellen.find((s) => s.id === stelle.id);
    if (!ziel) return false;
    if (JSON.stringify(ziel.statusVerlauf) !== verlauf || ziel.nachfassenAm !== stelle.nachfassenAm ||
        ziel.nachfassenAutomatisch !== stelle.nachfassenAutomatisch) {
      fehler = "Die Stelle wurde geändert. Prüfe den aktualisierten Stand.";
      return false;
    }
    try { aendern(ziel); }
    catch (problem) { fehler = problem.message; return false; }
  }, "Gespeichert");
  if (ok || datenspeicher.lesen().stellen.find((s) => s.id === stelle.id) !== stelle) zeigeAnsicht();
  if (fehler) zeigeMeldung(fehler, "fehler");
}

function datumsfeld(label, datum, min, max) {
  return el("input", { type: "date", "aria-label": label, value: datum, min, max });
}

function statusBereich(stelle) {
  const heute = heuteLokal();
  const status = aktuellerStatus(stelle);
  const verlauf = stelle.statusVerlauf;
  const bereich = el("section", { klasse: "kasten statusbereich" }, el("h2", { text: "Status · " + statusName(status) }));
  const ziele = UEBERGAENGE.get(status) || [];
  if (ziele.length) {
    const datum = datumsfeld("Datum des Statuswechsels", heute, verlauf[verlauf.length - 1].datum, heute);
    function wechsel(ziel) {
      const tag = datum.value;
      return aendereStellenstand(stelle, (s) => wechsleStatus(s, ziel, tag, heuteLokal()));
    }
    bereich.append(el("label", {}, "Datum des Statuswechsels", datum),
      aktionsknopf(statusName(ziele[0]), () => wechsel(ziele[0]), "haupt"));
    if (ziele.length > 1) bereich.append(el("details", {}, el("summary", { text: "Anderer Status …" }),
      el("div", { klasse: "knopfreihe" }, ziele.slice(1).map((ziel) => aktionsknopf(statusName(ziel), () => wechsel(ziel))))));
  }
  if (stelle.nachfassenAm) bereich.append(el("p", { text: "Nachfassen am " + anzeigeDatum(stelle.nachfassenAm) }));
  const historie = el("details", {}, el("summary", { text: "Statusverlauf (" + verlauf.length + ")" }));
  verlauf.forEach((eintrag, index) => {
    const name = statusName(eintrag.status);
    const datum = datumsfeld("Datum für " + name, eintrag.datum, verlauf[index - 1]?.datum, verlauf[index + 1]?.datum || heute);
    historie.append(el("div", { klasse: "verlaufszeile" }, el("label", {}, name, datum),
      aktionsknopf("Datum korrigieren", () => {
        const tag = datum.value;
        return aendereStellenstand(stelle, (s) => korrigiereStatusdatum(s, index, tag, heuteLokal()));
      })));
  });
  if (verlauf.length > 1) historie.append(aktionsknopf("Letzten Schritt rückgängig", () => {
    if (confirm("Letzten Statuswechsel rückgängig machen?")) aendereStellenstand(stelle, letzterSchrittZurueck);
  }));
  bereich.append(historie);
  return bereich;
}

function stellenVerweis(stelle) {
  return el("a", { href: "#/stelle/" + encodeURIComponent(stelle.id), text: stellenName(stelle) });
}

function terminZeile({ stelle, tage, datum, frist }, heute) {
  const einheit = Math.abs(tage) === 1 ? " Tag" : " Tagen";
  let relativ = "heute";
  if (tage > 0) relativ = "in " + tage + einheit;
  if (tage < 0) relativ = "seit " + -tage + einheit;
  let art = "Nachfassen";
  if (frist) art = tage < 0 ? "Frist abgelaufen" : tage === 0 ? "Frist heute" : "Bewerbungsfrist";
  const zeile = el("li", {}, stellenVerweis(stelle), el("p", { text: art + " · " + anzeigeDatum(datum) + " · " + relativ }));
  if (!frist) {
    const eingabe = datumsfeld("Neuer Nachfasstermin", heute, heute);
    function setzen(wert) {
      if (wert !== null && (!istGueltigesDatum(wert) || wert < heuteLokal())) {
        zeigeMeldung("Wähle heute oder einen späteren Tag.", "fehler");
        return;
      }
      aendereStellenstand(stelle, (s) => setzeNachfassen(s, wert));
    }
    zeile.append(aktionsknopf("Erledigt", () => setzen(null)),
      el("details", {}, el("summary", { text: "Neu setzen" }),
        el("div", { klasse: "knopfreihe" }, [7, 14].map((tage) =>
          aktionsknopf("+" + tage + " Tage", () => setzen(datumPlusTage(heuteLokal(), tage))))),
        eingabe, aktionsknopf("Datum übernehmen", () => setzen(eingabe.value))));
  }
  return zeile;
}

function ansichtUebersicht() {
  const { stellen } = datenspeicher.lesen();
  const heute = heuteLokal();
  const termine = faelligeTermine(stellen, heute);
  const inhalt = el("section", {}, el("h1", { text: "Übersicht" }), el("h2", { text: "Termine" }));
  if (!termine.length) inhalt.append(el("p", { text: "Keine fälligen Termine" }));
  for (const bald of [false, true]) {
    const auswahl = termine.filter((t) => (t.tage > 0) === bald);
    if (auswahl.length) inhalt.append(el("h3", { text: bald ? "Bald fällig" : "Fällig" }),
      el("ul", { klasse: "liste" }, auswahl.map((t) => terminZeile(t, heute))));
  }
  inhalt.append(el("h2", { text: "Stellen nach Status" }));
  if (!stellen.length) inhalt.append(el("p", {}, "Noch keine Stellen gespeichert. ", el("a", { href: "#/neu", text: "Neue Stelle" })));
  for (const gruppe of statusGruppen(stellen)) {
    inhalt.append(el("details", { open: !["abgelehnt", "zurueckgezogen", "nichtWeiterverfolgt"].includes(gruppe.wert) },
      el("summary", { text: gruppe.anzeige + " (" + gruppe.stellen.length + ")" }),
      el("ul", { klasse: "liste" }, gruppe.stellen.map((s) => el("li", {}, stellenVerweis(s))))));
  }
  return inhalt;
}

function backupVergleich(titel, daten) {
  const gruppen = statusGruppen(daten.stellen).map((g) => g.stellen.length + " " + g.anzeige);
  const zeit = daten.einstellungen.letzterExport;
  return el("section", { klasse: "kasten" }, el("h3", { text: titel }),
    el("p", { text: daten.stellen.length + " Stellen" + (gruppen.length ? " (" + gruppen.join(", ") + ")" : "") }),
    el("p", { text: daten.textbausteine.length + " Textbausteine · Profil " + (profilIstLeer(daten.profil) ? "leer" : "ausgefüllt") }),
    el("p", { text: zeit ? "Exportdatum: " + new Date(zeit).toLocaleString("de-DE") : "Noch nie exportiert" }));
}

function ansichtBackup() {
  const bestand = datenspeicher.lesen();
  const gesperrt = datenspeicher.modus === "gesperrt";
  const hinweis = exportHinweis(bestand, heuteLokal());
  const ausgabe = el("div", { "aria-live": "polite" });
  const dateifeld = el("input", { type: "file", accept: ".json,application/json" });
  const eingang = el("section", {}, el("h2", { text: "Import" }), el("label", {}, "Backup-Datei wählen", dateifeld), ausgabe);
  dateifeld.addEventListener("change", async () => {
    ausgabe.replaceChildren();
    const datei = dateifeld.files[0];
    if (!datei) return;
    let neu;
    try { neu = pruefeImport(await datei.text(), heuteLokal()); }
    catch (fehler) {
      if (datei === dateifeld.files[0]) ausgabe.textContent = fehler.message;
      return;
    }
    if (!dateifeld.isConnected || datei !== dateifeld.files[0]) return;
    ausgabe.append(backupVergleich("Aktuell", bestand), backupVergleich("Aus Datei", neu),
      el("p", { text: "Deine aktuellen Daten werden vollständig ersetzt. Exportiere sie vorher, wenn du sie behalten willst." }),
      aktionsknopf("Ersetzen", async () => {
        if (datenspeicher.lesen() !== bestand) {
          zeigeAnsicht();
          zeigeMeldung("Bestand geändert. Bitte prüfe die Datei erneut.", "fehler");
          return;
        }
        if (await aendereOderMelde((daten) => Object.assign(daten, neu), "Backup übernommen", true)) {
          if (gesperrt) location.reload();
          else zeigeAnsicht();
        }
      }, "haupt"),
      aktionsknopf("Abbrechen", () => { dateifeld.value = ""; ausgabe.replaceChildren(); }));
  });
  const bereich = el("section", {}, el("h1", { text: "Backup" }));
  if (!gesperrt) bereich.append(el("h2", { text: "Export" }),
    el("p", { klasse: hinweis.hervorheben ? "kasten warnung" : "", text: hinweis.text }),
    el("p", { text: "Die Datei enthält alle deine persönlichen Daten. Speichere sie nicht im Projektordner." }),
    aktionsknopf("Alle Daten exportieren", async () => {
      const jetzt = new Date();
      const datei = erzeugeExport(datenspeicher.lesen(), jetzt.toISOString());
      const blob = new Blob([JSON.stringify(datei, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = el("a", { href: url, download: "bewerbungen-export-" + heuteLokal(jetzt) + ".json" });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      if (await aendereOderMelde((daten) => { daten.einstellungen.letzterExport = datei.exportiertAm; }, "Export erstellt")) zeigeAnsicht();
      else zeigeMeldung("Download gestartet. Das Exportdatum konnte nicht gespeichert werden.", "fehler");
    }, "haupt"));
  bereich.append(eingang);
  return bereich;
}
