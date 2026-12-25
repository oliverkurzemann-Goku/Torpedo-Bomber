# Vorgaben für Gebäude-Modelle (Rhein und Okinawa)

Stand: 25.12.2026, nach Build 330. Zum Weitergeben an Instinct. Am besten die ganze Datei schicken; die Technischen Regeln gelten für beide Blöcke.

**Umfang: 46 Gebäude, davon 4 schon geliefert, also 42 neue** (Rhein 24, Okinawa 18).

## Dörfer sollen sich unterscheiden

Jedes Gebäude gehört zu einer Ortsart. Beim Einbau bekommt jeder Ort im Spiel eine Ortsart und verwendet dann vor allem deren vier bis sechs Typen. So sieht ein Winzerdorf am Rhein anders aus als ein Bauerndorf auf der Höhe, obwohl jeder Ort nur wenige Typen braucht. Mehr Typen je Ort würden vor allem Rechenzeit kosten, denn jede Art wird je Kartenstück einzeln gezeichnet.

- **Rhein:** Winzerdorf am Fluss, Bauerndorf auf der Höhe, Kleinstadt, Backsteinsiedlung.
- **Okinawa:** Ziegeldorf, Strohdorf, Fischerdorf.

## Warum einzelne Häuser und keine fertigen Dörfer

- Am Rhein stehen rund 21 000 Gebäude an Stellen aus echten Kartendaten, auf Okinawa rund 800 in Dörfern, die das Spiel selbst setzt.
- Das Gelände ist überall geneigt, Straßen und Bäche liegen fest. Ein fertiges Dorf auf ebener Platte würde schweben, im Hang stecken oder auf der Straße stehen.
- Aus wenigen guten Einzelhäusern je Ortsart macht das Spiel durch Drehung, Spiegelung und Farbton abwechslungsreiche Orte. Der Rechner zeichnet gleiche Häuser außerdem gesammelt, das hält die Bildrate.
- Sinnvoll als fertige Gruppe ist nur, was zusammengehört und auf rund 40 × 40 m passt, zum Beispiel ein Vierseithof.

## Technische Regeln (für beide Pakete)

- Format GLB (glTF 2.0), Texturen eingebettet, keine Komprimierung (kein Draco, kein Meshopt, kein KTX2).
- 1 Einheit = 1 Meter. Y oben, Vorderseite mit der Haustür nach +Z.
- Nullpunkt in der Mitte des Grundrisses auf Bodenhöhe (Y = 0). Das Fundament geht 1,5 m darunter weiter, damit am Hang keine Lücke entsteht.
- Jedes Haus ist eine eigene GLB-Datei mit drei Knoten:
  - `Near`: volle Form, 300 bis 800 Dreiecke. Kirche, Bahnhof, Fabrik und Zuckermühle bis 3 000.
  - `Far`: gleiche Außenform und Farben, höchstens 40 Dreiecke (große Gebäude 150).
  - `Wreck`: ausgebrannte Ruine auf demselben Grundriss, bis 800 Dreiecke. Nur bei den mit (Z) markierten Zielen.
- Knoten genau so nennen, ohne Verschiebung, Drehung oder Skalierung. Dateiname = Name aus der Liste.
- Typen einer Ortsart sollen sich im **Umriss** unterscheiden (Dachform, Höhe, Anbau), nicht nur in der Farbe. Farbtöne mischt das Spiel selbst.
- Texturen: Atlas 2048 × 2048 (Grundfarbe als PNG oder JPEG), 4 × 4 Felder zu je 512 Pixeln. Jedes Haus verwendet genau **einen** Atlas und **ein** Material. Metallisch 0, Rauheit 0,8 bis 1. Keine Normal-Map nötig.
- Je Region höchstens **drei** Atlanten. Der gelieferte Atlas bleibt unverändert und darf mitbenutzt werden; er ist voll. Neue Fassaden kommen in Atlas 2 und 3. Häuser mit demselben Atlas müssen ihn Bild für Bild gleich enthalten. Bitte in der Liste dazuschreiben, welches Haus welchen Atlas benutzt.
- Dachflächen liegen in jedem Atlas in der linken Spalte, Feld 2 und Feld 4 von oben. Das Spiel färbt genau diese Felder als Dach um, alles andere als Wand. In die übrigen Felder also kein Dach und in diese beiden keine Wand.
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

Winzerdorf am Fluss: eng, Fachwerk und Bruchstein, steile Schieferdächer
1. rhine_fachwerk_a       schon geliefert
2. rhine_fachwerk_b       schmales Fachwerkhaus, Giebel zur Straße              7 × 12 × 11
3. rhine_fachwerk_c       Eckhaus mit Winkelgrundriss und zwei Giebeln         12 × 11 × 11
4. rhine_winzerhaus_a     Bruchsteinhaus mit Kellertor, Giebeldach              12 × 9 × 9
5. rhine_winzerhaus_b     unten Bruchstein, oben Fachwerk, Halbwalmdach         9 × 10 × 11

Bauerndorf auf der Höhe: locker, verputzt, rotbraune Ziegel, viele Scheunen
6. rhine_bauernhaus_a     langes Haus, Wohnteil und Stall unter einem Dach      20 × 9 × 9
7. rhine_bauernhaus_b     verputztes Haus mit Krüppelwalm und Schuppenanbau     13 × 10 × 9
8. rhine_scheune_a        große Scheune, Holztore                               18 × 11 × 11
9. rhine_scheune_b        kleine Fachwerkscheune                                12 × 8 × 8
10. rhine_hof             Vierseithof mit Innenhof                              36 × 34 × 11

Kleinstadt: geschlossene Straßenzeilen, Seitenwände ohne Fenster
11. rhine_putzhaus_a      schon geliefert (freistehend)
12. rhine_stadthaus_a     dreigeschossig, verputzt, Satteldach zur Straße        9 × 12 × 14
13. rhine_stadthaus_b     dreigeschossig, Mansarddach mit Gauben                10 × 12 × 14
14. rhine_stadthaus_c     viergeschossig, schmal, Backstein, Treppengiebel       7 × 12 × 16
15. rhine_gasthof         breites Gasthaus mit Toreinfahrt, freistehend         18 × 12 × 13

Backsteinsiedlung: regelmäßige Reihen aus den 1920er Jahren
16. rhine_siedlungshaus   kleines Haus, Ziegeldach                               9 × 8 × 8
17. rhine_doppelhaus      Doppelhaus, zwei Türen, Schornstein in der Mitte      14 × 9 × 9
18. rhine_backsteinhaus   zweigeschossig, roter Backstein, Walmdach             10 × 10 × 10
19. rhine_schuppen        Schuppen oder Garage, flaches Pultdach                 6 × 4 × 3

Besondere Gebäude
20. rhine_kirche_a        Dorfkirche mit Westturm und spitzem Schieferhelm      28 × 12 × 38
21. rhine_kirche_b        kleine weiße Kirche, Turm mit Zwiebelhaube            20 × 9 × 24
22. rhine_villa           Rheinvilla der Kaiserzeit mit Türmchen                15 × 14 × 16
23. rhine_bahnhof (Z)     kleiner Bahnhof mit Güterschuppen                     34 × 12 × 11
24. rhine_fabrik (Z)      Werkhalle mit Sheddach und Backsteinschornstein       60 × 30 × 12, Schornstein 35

Kriegsschäden
25. rhine_ruine_a         ausgebrannte Hausschale, Schutt im Inneren            10 × 9 × 9
26. rhine_ruine_b         halb eingestürztes Stadthaus                           9 × 12 × 12

Dächer: dunkler Schiefer und rotbraune Ziegel, je nach Haus.
Wände: grauer, beiger und ockerfarbener Putz, dunkles Fachwerk, roter Backstein, Bruchstein.
```

## Block 2: Okinawa, Raum Yomitan, Frühjahr 1945

```
Baue ein Paket Gebäude für einen Flugsimulator: Okinawa, Raum Yomitan, April 1945.
Man sieht sie meist aus 50 bis 500 m Höhe, manchmal im Tiefflug.
Maße = Breite × Tiefe × Firsthöhe in Metern.

Ziegeldorf: wohlhabend, rote Ziegel-Walmdächer mit weißen Fugen, Steinmauern
1. oki_minka_ziegel_a     schon geliefert
2. oki_minka_ziegel_b     kleinere Variante, Küchenanbau an der Seite             9 × 7 × 5
3. oki_minka_ziegel_c     großes Haus mit Winkelgrundriss                       14 × 12 × 6
4. oki_hof                ummauertes Gehöft: Haupthaus, Nebenhaus, Speicher,
                          Korallensteinmauer 1,6 m, Sichtschutzmauer am Eingang 24 × 22 × 5,5

Strohdorf: arme Bauern, dicke Strohdächer, Speicher auf Pfosten
5. oki_minka_stroh_a      schon geliefert
6. oki_minka_stroh_b      kleine Hütte mit Strohdach                              5 × 4 × 4
7. oki_minka_stroh_c      langes Haus mit Strohdach und angebautem Stall         12 × 6 × 5
8. oki_speicher           Speicher auf Pfosten mit Strohdach                      4 × 4 × 5

Fischerdorf: an der Küste, Bretterwände, niedrige Dächer
9. oki_fischerhaus_a      Bretterhaus, Holzschindeldach mit Steinen beschwert     8 × 6 × 4
10. oki_fischerhaus_b     Bretterhaus mit Wellblechdach und offenem Vordach       9 × 6 × 4
11. oki_bootsschuppen     zur Seite +Z offener Schuppen für Boote                10 × 6 × 4

In allen Dörfern
12. oki_stall             Schweinestall aus Korallenstein                         5 × 3 × 2
13. oki_mauer             gerades Stück Korallensteinmauer zum Aneinanderreihen   8 × 0,8 × 1,6

Besondere Gebäude
14. oki_schule (Z)        lange Holzschule, Ziegeldach                           45 × 9 × 7
15. oki_zuckermuehle (Z)  Zuckerfabrik mit Schornstein                           40 × 18 × 10, Schornstein 25
16. oki_hafenschuppen (Z) Holzschuppen mit Wellblechdach                         22 × 10 × 7
17. oki_schrein           kleiner Schrein mit Steintor                            6 × 6 × 5
18. oki_grab              Schildkrötengrab, in den Hang gebaut                   12 × 14 × 4

Kriegsschäden
19. oki_ruine_a           ausgebranntes Haus, nur Mauern und Balken              11 × 9 × 3
20. oki_ruine_b           eingestürztes Ziegeldach                                9 × 7 × 3

Dächer: verblichenes Ziegelrot mit weißen Fugen, graubraunes Stroh, rostiges Wellblech.
Wände: dunkles, verwittertes Holz. Mauern: hellgrauer Korallenstein mit Moos.
Keine typisch festlandjapanischen Häuser (kein dunkelgraues Schwungdach, keine Burgen, keine Pagoden).
```

## Stand der Lieferung

Die vier Probehäuser `rhine_fachwerk_a`, `rhine_putzhaus_a`, `oki_minka_ziegel_a` und `oki_minka_stroh_a` sind geprüft und seit Build 330 im Spiel. Maßstab, Farben, Dreieckszahl und Atlas passen, bitte genau so weiterbauen.

Der Rest kann in einem Rutsch kommen. Falls lieber in Paketen, dann in dieser Reihenfolge nach Wirkung im Spiel:

1. Rhein, alle vier Ortsarten (Nr. 1 bis 19) und `rhine_kirche_a`.
2. Okinawa, alle drei Ortsarten (Nr. 1 bis 13).
3. Ziele mit `Wreck`: `rhine_bahnhof`, `rhine_fabrik`, `oki_schule`, `oki_zuckermuehle`, `oki_hafenschuppen`.
4. Alles Übrige.
