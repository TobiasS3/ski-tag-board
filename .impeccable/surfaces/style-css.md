---
version: 1
slug: "style-css"
primary_target: "style.css"
related_targets: ["index.html","chat.html"]
---

# Surface brief: Ski Tag Board (alle Seiten)

Scope: alle sieben Seiten (Neu, Chat+Unterlagen, Meine Aufgaben, Tagebuch, Zeitplan, Fragen, Businessplan) plus Anmeldung. Mode: Operate. Audience: 3-Personen-Team, Laptop und Handy gleich. Job: sehen, was neu und fällig ist, abhaken, schreiben. Constraints: Funktionen, Texte und Datenformate unverändert; Vanilla CSS; Hell und Dunkel umschaltbar.

## Direction contract

THESIS: Das Board liest sich wie ein Lawinenlagebericht: ruhige Schneeflächen, ein tiefblauer Kopf, und Termine tragen eine echte, fünfstufige Dringlichkeitsskala. Verweigert wird das graue SaaS-Raster mit einer Akzentfarbe.

OWN-WORLD: Kopf und Menü in Nachtblau #13243a; Grund Gletscherweiß (hell) bzw. Tiefblau (dunkel); Akzent Bulletin-Blau; Stufenfarben grün-gelb-orange-rot nur für Fälligkeit/Neu; Pistenfarben für Bereiche. Eine Graurampe, Tabellenziffern, Archivo als einzige Schrift. Erledigtes bekommt einen Stempel statt zu verschwinden.

STORY: Öffnen, oben in der Lage-Zeile sehen: Tage bis KitzSki, offen, bald fällig, überfällig; dann Liste abarbeiten; Neues lesen; Unterlagen hochladen.

FIRST VIEWPORT: Nachtblauer Kopf mit Logo, Menü-Tabs, Nutzer und Hell/Dunkel-Schalter; darunter Lage-Zeile mit vier Kennzahlen und Stufenbalken; Inhalt in weißen Karten mit 14px Radius; primäre Aktion pro Karte oben.

FORM: Grounded candidate 6 (Lawinenlagebericht) of seven, seed:31c9dab0ec96cc14. Raises: Ticketmappe (Stempel), Dunkelkammer (eine Tonrampe, Tabellenziffern), Lexikon (feste Textbreite, mitlaufende Tagesüberschriften), U-Bahn-Plan (Fokus hebt Zeile, Rest tritt zurück).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
