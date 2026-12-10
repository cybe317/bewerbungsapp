/* Ansicht „Infos über mich“ (SPEC Revision 9). Texte nur über
   textContent/value. Nach dem Speichern wird nur die Liste neu gezeichnet,
   damit Text im Eingabefeld erhalten bleibt. */

const INFO_FORMATE = {
  json: "JSON",
  gegliedert: "gegliederter Text (Überschriften, Aufzählungen, „Rubrik: Wert“)",
  freitext: "Freitext"
};

function artAuswahl(wert, beschriftung) {
  const auswahl = el("select", { "aria-label": beschriftung },
    INFO_ARTEN.map((a) => el("option", { value: a.wert, text: a.anzeige })));
  auswahl.value = wert;
  return auswahl;
}

function ansichtInfos() {
  const eingabe = el("textarea", { id: "infos-eingabe", rows: 8, "aria-describedby": "infos-hilfe" });
  const vorschau = el("div", { klasse: "infovorschau", "aria-live": "polite" });
  const listenbereich = el("div", {});
  /* Offene Bearbeitung { id, art, text }: übersteht das Neuzeichnen der
     Liste nach Speichern, Löschen oder Übernehmen anderer Einträge. */
  let entwurf = null;

  function merkeUngespeichert() {
    setzeUngespeichert(eingabe.value.trim() !== "" || entwurf !== null);
  }
  eingabe.addEventListener("input", () => {
    vorschau.replaceChildren();
    merkeUngespeichert();
  });

  function zeigeErkennung() {
    let ergebnis;
    try { ergebnis = erkenneInfos(eingabe.value); }
    catch (fehler) {
      vorschau.replaceChildren(el("p", { klasse: "feldfehler", text: fehler.message }));
      return;
    }
    const vorhanden = () => new Set(datenspeicher.lesen().infos.map((i) => infoSchluessel(i.art, i.text)));
    const bekannt = vorhanden();
    const zeilen = ergebnis.eintraege.map((e) => ({ ...e, gewaehlt: !bekannt.has(infoSchluessel(e.art, e.text)) }));
    const liste = el("ul", { klasse: "liste infoliste" }, zeilen.map((zeile, i) => {
      const haken = el("input", { type: "checkbox", checked: zeile.gewaehlt, "aria-label": "Eintrag " + (i + 1) + " übernehmen" });
      const hinweis = el("small", { text: "schon vorhanden", hidden: zeile.gewaehlt });
      const art = artAuswahl(zeile.art, "Art von Eintrag " + (i + 1));
      haken.addEventListener("change", () => { zeile.gewaehlt = haken.checked; zaehle(); });
      /* Neue Art: Dublettenstatus, Häkchen und Zähler gemeinsam neu setzen. */
      art.addEventListener("change", () => {
        zeile.art = art.value;
        const schon = vorhanden().has(infoSchluessel(zeile.art, zeile.text));
        zeile.gewaehlt = !schon;
        haken.checked = !schon;
        hinweis.hidden = !schon;
        zaehle();
      });
      return el("li", {}, el("div", { klasse: "infokopf" }, el("label", { klasse: "haken" }, haken), art, hinweis),
        el("p", { text: zeile.text }));
    }));
    const uebernehmen = aktionsknopf("", async () => {
      const auswahl = zeilen.filter((z) => z.gewaehlt).map(({ art, text }) => ({ art, text }));
      if (!auswahl.length) {
        zeigeMeldung("Kein Eintrag ausgewählt.", "fehler");
        return;
      }
      /* Dubletten erneut unter der Schreibsperre prüfen (anderes Fenster).
         Ändert ein anderes Fenster dazwischen etwas, meldet der Speicher einen
         Konflikt, und der nächste Tipp zählt neu. */
      const neu = neueInfosOhneDubletten(auswahl, datenspeicher.lesen().infos).length;
      const doppelt = auswahl.length - neu;
      const text = (neu === 1 ? "1 Info" : neu + " Infos") + " übernommen" +
        (doppelt ? ", " + doppelt + " schon vorhanden" : "");
      const ok = await aendereOderMelde((d) => {
        neueInfosOhneDubletten(auswahl, d.infos).forEach((e) => d.infos.push({ id: neueId(), ...e }));
      }, text);
      if (!ok) return;
      eingabe.value = "";
      vorschau.replaceChildren();
      merkeUngespeichert();
      zeichneListe();
    }, "haupt");
    function zaehle() {
      const anzahl = zeilen.filter((z) => z.gewaehlt).length;
      uebernehmen.textContent = anzahl === 1 ? "1 Eintrag übernehmen" : anzahl + " Einträge übernehmen";
    }
    zaehle();
    vorschau.replaceChildren(
      el("h2", { text: "Vorschau" }),
      el("p", { text: "Erkannt: " + INFO_FORMATE[ergebnis.format] + " · " + zeilen.length + (zeilen.length === 1 ? " Eintrag" : " Einträge") }),
      el("p", { klasse: "hinweis", text: "Art prüfen und nur übernehmen, was in Bewerbungen auftauchen darf." }),
      liste,
      el("div", { klasse: "knopfreihe" }, uebernehmen,
        aktionsknopf("Abbrechen", () => vorschau.replaceChildren())));
    vorschau.scrollIntoView({ block: "start" });
  }

  function bearbeiten(info) {
    if (entwurf) {
      zeigeMeldung("Bitte zuerst die offene Bearbeitung speichern oder abbrechen.", "fehler");
      return;
    }
    /* ausgang: Stand beim Öffnen, für den Vergleich mit anderen Fenstern. */
    entwurf = { id: info.id, art: info.art, text: info.text, ausgang: { art: info.art, text: info.text } };
    merkeUngespeichert();
    zeichneListe();
    listenbereich.querySelector(".infobearbeitung textarea")?.focus();
  }

  function bearbeitungsfeld() {
    const art = artAuswahl(entwurf.art, "Art");
    const text = el("textarea", { rows: 4, value: entwurf.text, "aria-label": "Text" });
    const fehler = el("p", { klasse: "feldfehler", "aria-live": "polite" });
    art.addEventListener("change", () => { entwurf.art = art.value; });
    text.addEventListener("input", () => { entwurf.text = text.value; });
    const schliessen = () => {
      entwurf = null;
      merkeUngespeichert();
      zeichneListe();
    };
    const id = entwurf.id;
    const konfliktbereich = el("div", { "aria-live": "polite" });

    /* Anderes Fenster hat dasselbe Feld geändert: fremden Wert vollständig
       zeigen, Entwurf behalten. Der nächste Tipp überschreibt bewusst. */
    function zeigeKonflikt(felder, werte) {
      felder.forEach((feld) => { entwurf.ausgang[feld] = werte[feld]; });
      const namen = felder.map((feld) => feld === "art" ? "Art" : "Text").join(" und ");
      const meldung = namen + " wurde in einem anderen Fenster geändert. Nichts gespeichert. " +
        "Erneut speichern überschreibt das mit deiner Eingabe.";
      zeigeMeldung(meldung, "fehler");
      konfliktbereich.replaceChildren(
        el("p", { klasse: "feldfehler", text: meldung }),
        felder.includes("art") ? el("p", { text: "Art dort: " + infoArtAnzeige(werte.art) }) : null,
        felder.includes("text") ? el("details", { open: werte.text.length <= 300 },
          el("summary", { text: "Text aus dem anderen Fenster" }),
          el("p", { klasse: "fremdtext", text: werte.text })) : null);
    }

    async function speichere() {
      let geprueft;
      try { geprueft = pruefeInfoEintrag({ art: art.value, text: text.value }, "Info"); }
      catch (f) {
        fehler.textContent = f.message;
        return;
      }
      fehler.textContent = "";
      /* Bei einem Speicherkonflikt hat der Speicher den neuen Stand schon
         übernommen: Feldvergleich sofort wiederholen; ohne Konflikt im
         selben Feld gleich speichern. */
      for (let versuch = 0; versuch < 2; versuch++) {
        let feldKonflikt = null;
        let fehlt = false;
        let speicherKonflikt = false;
        const ok = await aendereOderMelde((d) => {
          const ziel = d.infos.find((i) => i.id === id);
          if (!ziel) {
            fehlt = true;
            return false;
          }
          const { aenderung, konflikte } = fuehreInfoBearbeitungZusammen(ziel, entwurf.ausgang, geprueft);
          if (konflikte.length) {
            feldKonflikt = { felder: konflikte, werte: { art: ziel.art, text: ziel.text } };
            return false;
          }
          Object.assign(ziel, aenderung);
        }, "Info gespeichert", false, () => { speicherKonflikt = true; });
        if (ok) return schliessen();
        if (fehlt) return zeichneListe();
        if (feldKonflikt) return zeigeKonflikt(feldKonflikt.felder, feldKonflikt.werte);
        if (!speicherKonflikt) return;
      }
      zeigeMeldung(FEHLERTEXTE.konflikt, "fehler");
    }

    return el("li", { klasse: "infobearbeitung" }, art, text, fehler, konfliktbereich, el("div", { klasse: "knopfreihe" },
      aktionsknopf("Speichern", speichere, "haupt"),
      aktionsknopf("Abbrechen", schliessen)));
  }

  async function loeschen(info) {
    if (!confirm("Diese Info löschen?\n\n" + info.text.slice(0, 120))) return;
    if (await aendereOderMelde((d) => { d.infos = d.infos.filter((i) => i.id !== info.id); }, "Info gelöscht")) {
      zeichneListe();
    }
  }

  function zeichneListe() {
    const infos = datenspeicher.lesen().infos;
    if (entwurf && !infos.some((i) => i.id === entwurf.id)) {
      entwurf = null;
      merkeUngespeichert();
      zeigeMeldung("Die bearbeitete Info gibt es nicht mehr – vermutlich in einem anderen Fenster gelöscht.", "fehler");
    }
    if (!infos.length) {
      listenbereich.replaceChildren(el("p", { klasse: "leer", text: "Noch keine Infos gespeichert." }));
      return;
    }
    listenbereich.replaceChildren(...INFO_ARTEN.map((art) => {
      const auswahl = infos.filter((i) => i.art === art.wert);
      if (!auswahl.length) return null;
      return el("details", { open: true },
        el("summary", { text: art.anzeige + " (" + auswahl.length + ")" }),
        el("ul", { klasse: "liste infoliste" }, auswahl.map((info) => entwurf?.id === info.id
          ? bearbeitungsfeld()
          : el("li", {}, el("p", { text: info.text }), el("div", { klasse: "knopfreihe" },
            aktionsknopf("Bearbeiten", () => bearbeiten(info)),
            aktionsknopf("Löschen", () => loeschen(info), "gefahr"))))));
    }).filter(Boolean));
  }

  zeichneListe();
  const anzahl = datenspeicher.lesen().infos.length;
  return el("section", {},
    el("a", { href: "#/profil", text: "← Profil" }),
    el("h1", { text: "Infos über mich" }),
    el("p", { text: "Lebenslauf, Skills, Erfahrung und alles, was in Bewerbungen helfen kann. " +
      "Der Bewerbungs-Prompt enthält diese Infos" + (anzahl ? " (derzeit " + anzahl + ")" : "") +
      ", die KI wählt die passenden aus." }),
    el("h2", { text: "Hinzufügen" }),
    el("div", { klasse: "knopfreihe" },
      aktionsknopf("Lebenslauf-Prompt kopieren", () => kopiereMitAusweichweg("Lebenslauf-Prompt", erzeugeLebenslaufPrompt().text))),
    el("p", { klasse: "hinweis", text: "Optional: Prompt kopieren, im KI-Chat mit deinem Lebenslauf schicken und die Antwort unten einfügen." }),
    el("div", { klasse: "feld" },
      el("label", { for: "infos-eingabe", text: "Text oder KI-Antwort" }),
      el("small", { id: "infos-hilfe", text: "Erkannt werden JSON, Überschriften mit Aufzählungen, Zeilen wie „Sprachen: Deutsch, Englisch“ und Freitext (ein Eintrag je Absatz)." }),
      eingabe),
    el("div", { klasse: "knopfreihe" },
      aktionsknopf("Aus Zwischenablage einfügen", async () => {
        let text;
        try { text = await navigator.clipboard.readText(); }
        catch {
          zeigeMeldung("Zwischenablage nicht lesbar – bitte ins Feld einfügen.", "fehler");
          eingabe.focus();
          return;
        }
        if (!eingabe.isConnected) return;
        eingabe.value = text;
        merkeUngespeichert();
        zeigeErkennung();
      }),
      aktionsknopf("Erkennen", zeigeErkennung, "haupt")),
    vorschau,
    el("h2", { text: "Gespeichert" }),
    listenbereich);
}
