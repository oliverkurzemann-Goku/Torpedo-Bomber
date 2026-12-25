# Vorgaben für Gebäude-Modelle (Rhein und Okinawa)

Stand: Build 330. Zum Weitergeben an Instinct. Die beiden Blöcke unten kann man einzeln kopieren.

## Warum einzelne Häuser und keine fertigen Dörfer

- Am Rhein stehen rund 21 000 Gebäude an Stellen aus echten Kartendaten, auf Okinawa rund 800 in Dörfern, die das Spiel selbst setzt.
- Das Gelände ist überall geneigt, Straßen und Bäche liegen fest. Ein fertiges Dorf auf ebener Platte würde schweben, im Hang stecken oder auf der Straße stehen.
- Aus acht bis zehn guten Einzelhäusern macht das Spiel durch Drehung, Spiegelung und Farbton abwechslungsreiche Orte. Der Rechner zeichnet gleiche Häuser außerdem gesammelt, das hält die Bildrate.
- Sinnvoll als fertige Gruppe ist nur, was zusammengehört und auf rund 40 × 40 m passt, zum Beispiel ein Vierseithof.

## Technische Regeln (für beide Pakete)

- Format GLB (glTF 2.0), Texturen eingebettet, keine Komprimierung (kein Draco, kein Meshopt, kein KTX2).
- 1 Einheit = 1 Meter. Y oben, Vorderseite mit der Haustür nach +Z.
- Nullpunkt in der Mitte des Grundrisses auf Bodenhöhe (Y = 0). Das Fundament geht 1,5 m darunter weiter, damit am Hang keine Lücke entsteht.
- Jedes Haus ist eine eigene GLB-Datei mit drei Knoten:
  - `Near`: volle Form, 300 bis 800 Dreiecke. Kirche, Bahnhof, Fabrik und Zuckermühle bis 3 000.
  - `Far`: gleiche Außenform und Farben, höchstens 40 Dreiecke (große Gebäude 150).
  - `Wreck`: ausgebrannte Ruine auf demselben Grundriss, bis 800 Dreiecke. Nur bei den mit (Z) markierten Zielen.
- Pro Region genau **ein** gemeinsames Material mit **einem** Atlas 2048 × 2048 (Grundfarbe als PNG oder JPEG). Alle Häuser der Region verwenden denselben Atlas. Metallisch 0, Rauheit 0,8 bis 1. Keine Normal-Map nötig.
- Fenster, Türen, Fachwerk und Dachziegel dürfen gemalt sein. Als Form gebaut: Dachüberstand, Schornstein, Gauben, Veranda, Mauern. Aus 100 bis 500 m Höhe zählen Dachform und Farbe am meisten.
- Fenster dunkel und undurchsichtig. Keine Transparenz, keine Animation, keine Lichter, keine Innenräume.
- Geschlossene Außenflächen, richtige Außenseiten (nicht doppelseitig), keine losen Teile, keine deckungsgleichen Flächen, die flackern.
- Farben matt und verwittert, nicht reinweiß und nicht bunt. Keine eingemalten Schatten von einer Seite, nur leichte Verdunkelung in Ecken und unter Dächern.
- Keine Hakenkreuze, Firmenlogos oder lesbaren echten Namen.
- Alles neu gebaut. Nichts aus anderen Spielen oder Modellseiten übernehmen, auch keine Texturen. Beilegen: kurze Textdatei mit Urheber, verwendeten Quellen und der Erlaubnis zur kommerziellen Nutzung im Spiel.
- Zusätzlich ein Vorschaubild mit allen Häusern nebeneinander, dazu eine Liste mit Name, Maßen und Dreieckszahl.

## Block 1: Rhein, Raum Remagen, Frühjahr 1945

```
Baue ein Paket Gebäude für einen Flugsimulator: Rheintal bei Remagen, März 1945.
Man sieht sie meist aus 50 bis 500 m Höhe, manchmal im Tiefflug.
Maße = Breite × Tiefe × Firsthöhe in Metern.

Wohnhäuser
1. rhine_fachwerk_a      Fachwerkhaus, zwei Geschosse, steiles Giebeldach      10 × 9 × 10
2. rhine_fachwerk_b      schmales Fachwerkhaus, Giebel zur Straße               7 × 12 × 11
3. rhine_putzhaus_a      verputztes Haus, Schieferdach, zwei Gauben            11 × 10 × 10
4. rhine_putzhaus_b      kleines Siedlungshaus, Ziegeldach                      9 × 8 × 8
5. rhine_stadthaus       dreigeschossiges Haus für geschlossene Straßenzeilen,
                         Seitenwände ohne Fenster                               9 × 12 × 14
6. rhine_winzerhaus      Bruchsteinhaus mit Kellertor                          12 × 9 × 9
Landwirtschaft
7. rhine_scheune         große Scheune, Holztore                               18 × 11 × 11
8. rhine_hof             Vierseithof mit Innenhof                              36 × 34 × 11
Besondere Gebäude
9. rhine_kirche          Dorfkirche mit Westturm und Schieferhelm              28 × 12 × 38
10. rhine_bahnhof (Z)    kleiner Bahnhof mit Güterschuppen                     34 × 12 × 11
11. rhine_fabrik (Z)     Werkhalle mit Sheddach und Backsteinschornstein       60 × 30 × 12, Schornstein 35
12. rhine_villa          Rheinvilla der Kaiserzeit mit Türmchen                15 × 14 × 16
Kriegsschäden
13. rhine_ruine_a        ausgebrannte Hausschale, Schutt im Inneren            10 × 9 × 9
14. rhine_ruine_b        halb eingestürztes Stadthaus                           9 × 12 × 12

Dächer: dunkler Schiefer und rotbraune Ziegel, je nach Haus.
Wände: grauer, beiger und ockerfarbener Putz, dunkles Fachwerk, roter Backstein, Bruchstein.
```

## Block 2: Okinawa, Raum Yomitan, Frühjahr 1945

```
Baue ein Paket Gebäude für einen Flugsimulator: Okinawa, Raum Yomitan, April 1945.
Man sieht sie meist aus 50 bis 500 m Höhe, manchmal im Tiefflug.
Maße = Breite × Tiefe × Firsthöhe in Metern.

Wohnhäuser
1. oki_minka_ziegel_a    eingeschossiges Holzhaus, rotes Ziegel-Walmdach mit
                         weißen Mörtelfugen, breite Veranda nach +Z             11 × 9 × 5,5
2. oki_minka_ziegel_b    kleinere Variante, Küchenanbau an der Seite             9 × 7 × 5
3. oki_minka_stroh_a     Haus mit dickem Strohdach, niedrige Wände               9 × 7 × 5
4. oki_minka_stroh_b     kleine Hütte mit Strohdach                              5 × 4 × 4
5. oki_hof               ummauertes Gehöft: Haupthaus, Nebenhaus, Speicher,
                         Korallensteinmauer 1,6 m, Sichtschutzmauer am Eingang  24 × 22 × 5,5
Nebengebäude
6. oki_speicher          Speicher auf Pfosten mit Strohdach                      4 × 4 × 5
7. oki_stall             Schweinestall aus Korallenstein                         5 × 3 × 2
8. oki_mauer             gerades Stück Korallensteinmauer zum Aneinanderreihen   8 × 0,8 × 1,6
Besondere Gebäude
9. oki_schule (Z)        lange Holzschule, Ziegeldach                           45 × 9 × 7
10. oki_zuckermuehle (Z) Zuckerfabrik mit Schornstein                           40 × 18 × 10, Schornstein 25
11. oki_hafenschuppen (Z) Holzschuppen mit Wellblechdach                        22 × 10 × 7
12. oki_schrein          kleiner Schrein mit Steintor                            6 × 6 × 5
13. oki_grab             Schildkrötengrab, in den Hang gebaut                   12 × 14 × 4
Kriegsschäden
14. oki_ruine_a          ausgebranntes Haus, nur Mauern und Balken              11 × 9 × 3
15. oki_ruine_b          eingestürztes Ziegeldach                                9 × 7 × 3

Dächer: verblichenes Ziegelrot mit weißen Fugen, graubraunes Stroh, rostiges Wellblech.
Wände: dunkles, verwittertes Holz. Mauern: hellgrauer Korallenstein mit Moos.
Keine typisch festlandjapanischen Häuser (kein dunkelgraues Schwungdach, keine Burgen, keine Pagoden).
```

## Stand der Lieferung

Die vier Probehäuser `rhine_fachwerk_a`, `rhine_putzhaus_a`, `oki_minka_ziegel_a` und `oki_minka_stroh_a` sind geprüft und seit Build 330 im Spiel. Maßstab, Farben, Dreieckszahl und Atlas passen, bitte genau so weiterbauen.

Der Rest in dieser Reihenfolge, nach Wirkung im Spiel:

1. Rhein: `rhine_putzhaus_b`, `rhine_scheune`, `rhine_stadthaus`, `rhine_kirche`. Damit verschwinden die meisten der alten, einfachen Häuser und Scheunen.
2. Okinawa: `oki_minka_ziegel_b`, `oki_minka_stroh_b`, `oki_hof`, `oki_speicher`, `oki_mauer`.
3. Ziele mit `Wreck`: `rhine_bahnhof`, `rhine_fabrik`, `oki_schule`, `oki_zuckermuehle`, `oki_hafenschuppen`.
4. Alles Übrige.

Wichtig für die nächsten Pakete:

- Denselben Atlas je Region weiterverwenden, Bild für Bild gleich. Neue Flächen nur in freie Felder malen und dann **alle** Häuser der Region mit dem neuen Atlas noch einmal liefern.
- Dachflächen liegen in der linken Spalte des Atlas (Feld 2 und 4 von oben). Das Spiel färbt genau diese Felder als Dach um. Neue Dächer bitte auch dort ablegen oder die Lage der Felder nennen.
- Knoten weiter `Near`, `Far` und `Wreck` nennen, ohne Verschiebung, Drehung oder Skalierung.
