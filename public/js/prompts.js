/* Prompts für Claude/ChatGPT (SPEC 2.4). Eine Funktion je Prompt erzeugt
   Vorschau und Kopiertext zugleich. Reine Funktionen ohne DOM. */

const KEINE_ANGABE = "(keine Angabe)";

function oderKeineAngabe(wert) {
  if (wert === null || wert === undefined) return KEINE_ANGABE;
  const text = String(wert).trim();
  return text === "" ? KEINE_ANGABE : text;
}

function projektZeilen(projekte) {
  if (!projekte || projekte.length === 0) return ["Projekte: " + KEINE_ANGABE];
  return ["Projekte:"].concat(projekte.map((p, i) =>
    (i + 1) + ". Name: " + oderKeineAngabe(p.name) +
    " | Was ich gemacht habe: " + oderKeineAngabe(p.wasIchGemachtHabe) +
    " | Welche Fähigkeit das belegt: " + oderKeineAngabe(p.welcheFaehigkeitDasBelegt)
  ));
}

function anredeZeile(stelle) {
  const kontakt = (stelle.kontaktName || stelle.kontakt || "").trim();
  if (kontakt === "") return "(keine Angabe – bitte neutrale Anrede verwenden)";
  if (stelle.kontaktIstAllgemein == null) return kontakt + " (Kontaktart unbekannt – bitte neutrale Anrede verwenden)";
  if (stelle.kontaktIstAllgemein) return kontakt + " (allgemeiner Kontakt – bitte neutrale Anrede verwenden)";
  return kontakt + " (bestimmte Person – bitte persönlich anreden)";
}

function bewerbungsWarnungen(profil, stelle, infos) {
  const warnungen = [];
  const hatInfos = infos.length > 0;
  if (profilIstLeer(profil) && !hatInfos) warnungen.push("Profil ist leer");
  else if ((!profil.projekte || profil.projekte.length === 0) && !infos.some((i) => i.art === "projekt")) {
    warnungen.push("Keine Projekte im Profil");
  }
  if (infoZeichen(infos) > INFO_PROMPT_WARNGRENZE) warnungen.push("Viele Infos – der Prompt ist sehr lang");
  if (istLeer((stelle.anzeigentext || "").trim())) warnungen.push("Kein Anzeigentext");
  if (istLeer((stelle.motivation || "").trim())) warnungen.push("Keine Motivation");
  return warnungen;
}

function erzeugeBewerbungsPrompt(profil, stelle, infos = []) {
  const zeilen = [
    "Du hilfst mir bei einer Bewerbung als Werkstudent:in.",
    "Nutze ausschließlich die Angaben unten. Erfinde keine Erfahrungen, Kenntnisse, Noten oder Projekte. " +
      "Wenn etwas fehlt, benenne es als Lücke oder offene Frage, statt es zu ergänzen.",
    "",
    "## Stelle",
    "Titel: " + oderKeineAngabe(stelle.titel),
    "Firma: " + oderKeineAngabe(stelle.firma),
    "Anzeigentext:",
    oderKeineAngabe(stelle.anzeigentext),
    "Anforderungen: " + oderKeineAngabe(stelle.anforderungen),
    "",
    "## Mein Profil",
    "Studiengang: " + oderKeineAngabe(profil.studiengang),
    "Semester: " + oderKeineAngabe(profil.semester),
    "Gewünschte Wochenstunden: " + oderKeineAngabe(profil.wunschStunden),
    "Kenntnisse: " + oderKeineAngabe(profil.kenntnisse)
  ].concat(projektZeilen(profil.projekte), infoZeilen(infos), [
    "",
    "## Meine Motivation für diese Stelle",
    oderKeineAngabe(stelle.motivation),
    "",
    "## Kontakt für die Anrede",
    anredeZeile(stelle),
    "",
    "## Aufgaben",
    "1. Anforderungsabgleich: Liste jede Anforderung der Anzeige und ordne ihr konkrete Belege " +
      "aus meinen Projekten, Kenntnissen oder weiteren Infos zu (mit Projektname bzw. Angabe). Kennzeichne: erfüllt / teilweise / nicht belegt.",
    "2. Lücken: Welche Anforderungen kann ich nicht belegen? Wie gehe ich ehrlich damit um?",
    "3. Offene Fragen: Was solltest du von mir wissen, um besser zu helfen? Was sollte ich die Firma fragen?",
    "4. Anschreiben-Entwurf: Deutsch, max. eine Seite, nur auf Basis meiner Angaben. " +
      "Markiere Stellen, an denen ich etwas ergänzen muss, mit [ERGÄNZEN]."
  ]);
  return {
    text: zeilen.join("\n"),
    warnungen: bewerbungsWarnungen(profil, stelle, infos),
    hinweis: "Dieser Text enthält persönliche Angaben aus deinem Profil."
  };
}
