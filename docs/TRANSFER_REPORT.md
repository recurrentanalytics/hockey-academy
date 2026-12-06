# Bericht: Übernahme von `academy-content-transfer.zip`

Stand: 6. Dezember 2026. Nichts davon ist gepusht. Alle Commits liegen auf `main` dieses Repositorys.

## 1. Was übernommen wurde

Alle acht Kurse und 25 Lektionen des Geschwister-Builds sind übernommen. Wo meine Kurse schon dasselbe Thema behandelten, habe ich zusammengeführt statt doppelt anzulegen.

| Geschwister | Hier | Commit | Fragen übernommen |
|---|---|---|---|
| FND 101 The Sheet and the Laws | HST 101 Rules and the Rink (zusammengeführt) | 2c6b688 | 25 von 30 |
| RES 101 How the Academy Knows | HST 110 How Hockey Knowledge Is Established (zusammengeführt) | f260f22 | 17 von 18 |
| ANA 101 Counting What Matters | HAD 101 First Statistics (zusammengeführt) | fa20280 | 11 von 12 |
| GOL 101 Geometry of the Save | SKB 230 Goaltending I (neu eröffnet) | c476c5d | 16 von 18 |
| PHY 101 Ice, Puck and Blade | SSP 201 Biomechanics I (neu eröffnet) | b31b1dd | 18 von 18 |
| ANA 201 Chance, Sample Size and xG | HAD 201 (neuer Kurs) | 0f18c54 | 18 von 18 |
| TAC 101 Space, Time and Support | TAC 301 Principles of Play (zusammengeführt) | d2bf83b | 14 von 18 |
| TAC 201 Forecheck and Breakout | TAC 302 Forechecking (zusammengeführt) | 6e9020d | 12 von 18 |

Insgesamt sind 131 der 150 Fragen übernommen. Die übrigen 19 wären Dubletten bestehender Aufgaben gewesen, oder ihre Antwort kehrt sich in meinem Modell um (Abschnitt 3).

Den Fragetyp „nach Evidenzklasse einordnen“ habe ich behalten. Er ist jetzt das elfte Aufgabenformat (`evidence-classification`) und wird vom Validator geprüft.

**Atlas.** Alle 97 Begriffe sind dem Atlas inhaltlich zugeordnet: 75 über dieselbe Kennung, 22 über ihre Bedeutung (Commit a503eeb).
- Neue Begriffe aus diesem Abgleich: `team-play-system`, `structure-tradeoff`, `zone-entry`, `lateral-movement`, `rules-history`.
- Weitere neue Begriffe aus den Kursports: zehn Physik-Begriffe und zehn Begriffe zu Zufall und xG.
- Jeder der 145 Begriffe hat eine deutsche Entsprechung. 98 davon sind etablierte Fachbegriffe. Bei 47 kenne ich keinen etablierten Begriff; diese sind als eigene Übersetzung der Akademie gekennzeichnet (`deCoined`). Atlas und Glossar zeigen die Kennzeichnung an.

**Prüfstand.** Nach jedem Commit liefen 530 Tests, die Typprüfung und der Build fehlerfrei. Jede geänderte Lektion wurde im Browser auf Desktop- und Telefonbreite geprüft, ohne Fehler.

## 2. Quellen

Die Bibliothek umfasst 143 Werke: 138 verifiziert, 3 korrigiert, 2 nicht gefunden. Dazu kommen 193 Regel- und Geschichtsfakten, davon 4 nicht gefunden.

Abgleich der Geschwister-Quellen:

| Was | Anzahl | Ergebnis |
|---|---|---|
| Literaturangaben | 73 | 42 passten zu vorhandenen Einträgen, 3 waren Aliasse, 28 waren neu. Von den 28 neuen ließen sich 27 verifizieren; 1 wurde korrigiert. |
| Aussagen, an der Quelle nachgeprüft | 155 | 83 gestützt, 47 teilweise gestützt, 20 nicht gestützt, 5 wegen der Evidenzklasse gesperrt |
| Regelfakten | 58 | wörtlich im Regelbuch nachgeprüft |
| Geschichtsfakten | 18 | nachgeprüft |

Zwei Werke ließen sich nur bibliografisch bestätigen: die NHL-Einführung von 2015 und Postmedia 2014. Sie tragen keinen Befund.

## 3. Umgeschrieben, herabgestuft, gestrichen

**IIHF-Passagen.** Der Geschwister-Text schrieb an mehreren Stellen, über die internationale Eisfläche „können wir nicht sprechen“. Diese Passagen sind überall durch die Werte des IIHF-Regelbuchs 2026/27 ersetzt. Gezeigt werden jetzt Eckradien, die Trapezbasis und die Flächen der Eisfläche, und die Lektionen erklären, was ein Wert ist, der nur in einem Diagramm steht.

**Laborwerte.** Kein Geschwister-Labor wurde übernommen. Jede Zahl aus den Geschwister-Laboren habe ich mit meinen eigenen Engines neu berechnet oder gestrichen. Wichtige Abweichungen:
- **Space Control** (anderes Fahrermodell: v_max 9, s 0,35, Reichweite 1,5 m):
  - Erste 5 m 1,58 s, nächste 5 m 0,67 s.
  - Lücke von 5 m auf 3 m schließen: 0,43 s statt 0,46 s.
  - Druck aus 6 m Entfernung: 1,85 s bzw. 0,74 s statt 1,80 s bzw. 0,70 s.
  - Seitwärtsweg des Verteidigers im 2-gegen-1: 0,53 m statt 0,08 m. Meine Engine hat eine Abgabeverzögerung von 0,25 s. Die Schlussfolgerung bleibt gleich.
  - Abdeckung in einer Sekunde: etwa ein Achtel der Endzone statt eines Sechstels.
- **Ausgelesene Laborwerte des Geschwisters** (66,4 %, 0,35 s, 0,97 s, 0,88/0,48/0,07/−0,13, Bully 50 %) sind gestrichen. An ihre Stelle treten Werte aus meinen Bibliotheksszenarien. Beispiele:
  - Beim kontrollierten Zoneneintritt kontrollieren die Angreifer 55 % der Eisfläche, aber nur 11 % der Zone, in die sie eindringen.
  - Die beiden Forechecks habe ich bei 18 und 12 m/s durchgerechnet; die Ergebnisse stehen als Tabelle in TAC 302.
- **Weggefallenes Artefakt.** Beim Geschwister konnte ein Schläger, der schon in der Passlinie liegt, die ersten 6 m nicht abfangen. Durch meine Abgabeverzögerung schrumpft dieser Bereich auf 0,9 m. Die Frage q18 kehrt sich deshalb um und steht jetzt als Aussage im Text.
- **Reibung.** Mein Passmodell rechnet mit Reibung. Die Zeile „Puck behält seine Geschwindigkeit“ in der Auslassungstabelle ist entsprechend umgeschrieben.
- **Pull-Zeiten** sind mit meiner Workbench neu berechnet. Sie reproduziert Asness & Brown (5:46 statt 5:40, 11:41 statt 11:40) und Washburn (2,52 statt 2,47) aus deren Eingaben.

**Herabgestuft.** Auch eigene Aussagen habe ich herabgestuft, wo keine gelesene Quelle sie definiert:
- In TAC 302 von C auf I: die Beschreibung des 2-1-2, die Falle in der neutralen Zone, der Left-Wing-Lock und die Beschreibungen der Breakouts.

**Hochgestuft.** Eine Stufe ist gestiegen, weil meine Records den Volltext halten, nicht durch die Übernahme:
- Die Kleinstichproben-Prognose in HAD 201 steht jetzt als S statt H. Der Grund (jlikens 2011 im Volltext) steht im Lektionstext.

**Gestrichen.** Diese Aussagen ließen sich an meinen Records nicht bestätigen:
- der Windkanal-Bereich nach Manning
- Versuchsdetails von Bowden & Hughes
- Washburns wörtliches „now or never“
- Erkuts „fast vier Tore pro Spiel“
- der Glossareintrag „triangulation“ aus dem IIHF-Handbuch
- der USA-Hockey-Artikel zur Gap-Kontrolle
- „Morrison“ als Quelle einer Aussage (der Record ist nur bibliografisch; der Fehler wird jetzt Beaudoin & Swartz zugeschrieben)

**Eigene veraltete Angaben korrigiert:**
- Fernández, Ritchie, Radke 2021 und McCurdy 2014/2020 standen als „nur bibliografisch“. Sie liegen im Volltext vor. McCurdy ist jetzt eine S-Position im Seminar.
- Bei mehreren Werken war die Zugriffsstufe falsch angegeben.

## 4. Wo meine Lesart von der des Geschwisters abweicht

- **Hockey Canada U17** schlägt die Begriffe *up, over, wheel, reverse* und *wrap* ausdrücklich vor. Das Geschwister sagte, nur „wheel“ sei genannt. Die „rim“ steht nicht in dieser Liste.
- **Coach-1-Hierarchie.** Mein Record enthält das Beispiel des Handbuchs für die Mannschaftstaktik („3 vs. 2“).
- **Verbandshandbücher.** Meine Records enthalten den Wortlaut der vier Prinzipien, nicht nur deren Namen.
- **Ritchie et al. 2022** (bei mir Volltext, beim Geschwister Abstract):
  - Die Raumkontrolle ist weich gewichtet, angelehnt an Spearman. Reine Erstankunft ist nur ihr Grenzfall.
  - Eine „Passweg-Marge“ kommt im Papier nicht vor.
  - Der Schläger hat dort eine Reichweite von 6,5 ft.
- **Woods 2015:** Geantwortet wurde mit einer Gaming-Maustaste, nicht mit einer Taste.
- **Rosenberg** datiert Faradays Postulat in der Zusammenfassung auf 1859, im Text auf einen Vortrag vom 7. Juni 1850.
- **Panchuk:** Die Dissertation berichtet N = 8.
- **Böhm 2007:** Der Abstract meines Records handelt von Schutzglas.
- **Manning 2020:** nur ein französischer Abstract.
- **HAD 201:**
  - Mehrere Werke, die das Geschwister nicht öffnen konnte, liegen bei mir im Volltext vor: jlikens, Found, Franks, Weissbock, Ryder, Krzywicki, Sprigings, Younggren und MoneyPuck.
  - Die PDO-Regression um 87 % (Arctic Ice Hockey) steht nur in einer Anmerkung, weil die Datenquelle unbekannt ist.
- **Tulsky 2013:** Die Sloan-Zuordnung steht nur in der Kopfgrafik des PDF.
- **Torhüter-Tiefe:** Die Zeile für 0,50 m ergibt 86 %, nicht 83 %.

## 5. Vorschläge für Engines (nicht umgesetzt)

1. **Regelautomaten für Abseits und Icing** (`rink/offside.ts`, `rink/icing.ts` des Geschwisters), mit Tests, als Übungsgerät für HST 101.
2. **Zwei-Kodierer-Übereinstimmung** (Kappa, nach `film/engine.ts`) für das Video Analysis Studio. Das passt zu den Hypothesen in TAC 301/302, die eine Zweitkodierung verlangen.
3. **Tabelle „Systeme × Outlets“** im Tactical Rink Laboratory: alle Forechecks gegen alle Outlets, mit einem Regler für die Passgeschwindigkeit.
4. **Kurve „Zeit bis zum Punkt gegen Entfernung“** für mehrere Anfangsgeschwindigkeiten, als Abbildung zur Abfangzeit.

Bereits vorhanden und deshalb nicht vorgeschlagen: das xG-Experiment mit ausgelassener Variable (Workbench) und die Pull-Engine. Meine Pull-Engine ersetzt die des Geschwisters.
