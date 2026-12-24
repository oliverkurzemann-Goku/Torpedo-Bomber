# Yokosuka Ohka Model 11 fürs Spiel

- `ohka_model11.glb`: Spielfigur mit animierbaren Rudern, 19.448 Dreiecke. Der Export misst 5,12 m Spannweite, 6,06 m Länge und 1,16 m Höhe. Die Texturen sind im GLB eingebettet: Grundfarbe, Normalmap und ORM (R: Occlusion, G: Roughness, B: Metallic).
- `ohka_museumswagen.glb`: optionaler vereinfachter Museumswagen, 1.812 Dreiecke. Lade ihn bei unveränderten Ursprüngen zusammen mit dem Airframe, wenn du eine Ausstellungsszene brauchst. Der Wagen ist kein Fahrwerk. Das Flugmodell hat kein Fahrwerk und keine nachgebildete separate Landeklappenanlage.
- `ANSICHTEN/`: aus den gelieferten GLBs gerendert. `ruder.jpg` zeigt einen Testausschlag, `stand.jpg` den optionalen Wagen.
- `PRUEFUNG/`: Khronos-Berichte für beide Dateien, Three.js-Importtest und geprüfte Drehpunkte.

## Import und Animation

Rechtshändig, X quer, Y nach oben, Bug nach +Z. Einheiten: Meter. Kein globaler Drehversatz, keine eingebetteten Animationsclips. Alle Ruder starten neutral. Animationswerte setzt dein Spiel um die lokale Achse des jeweiligen Knotens. Die GLB-Extras `gameControl`, `axis` und `restDegrees` kennzeichnen die sechs Knoten. L und R gelten aus Sicht des Piloten. Bei den unten angegebenen Gradwerten handelt es sich um Testposen der Spielgrafik, keine Originalwerte.

| Knoten | Lokale Achse | Testpose |
|---|---|---:|
| `Querruder_L` | X | +19° |
| `Querruder_R` | X | −19° |
| `Hoehenruder_L` und `Hoehenruder_R` | X | +17° |
| `Seitenruder_L` und `Seitenruder_R` | Y | +20° |

## Abnahme

- Seitlich: abgerundete Nase; die gerahmte Haube sitzt hinter der Rumpfmitte; der Wagen ist ein separates Zubehörteil.
- Schräg und von oben: kurze, tief angesetzte Flügel mit gerundeten Enden; das waagrechte Heck trägt zwei Endscheiben. Die graugrüne Lackierung mit gelber Blüte folgt dem RAF-Exponat, nicht der anders lackierten I-18. Die Kamera ist angenähert.
- Im Heck-Render sind drei geschlossene Zierdetails zu sehen. Die zuerst im Render verdeckte untere Blende ist freigelegt. An der Haube sind die sichtbaren Schattierungskanten des ersten Exports geglättet.
- Im finalen Three.js-Test ließen sich alle sechs Ruder einzeln um ihre Knoten drehen. Beide Dateien sind GLB 2.0 ohne Erweiterungen und bestanden den Khronos-Check ohne Fehler oder Warnungen. In deinem Spiel ist der Import nicht getestet.

Das ist ein vereinfachtes Außenmodell; die getönte Haube hat keinen Innenraum. Keine technische Nachbildung. Der Wagen ist nach dem Ausstellungsfoto gestaltet, keine exakte Replik.

## Quellen

- [Imperial War Museums, Yokosuka MXY-7 Ohka Model 11](https://www.iwm.org.uk/collections/item/object/70000551): Außenmaße und Ansichten.
- [Planes of Fame Air Museum, Model 11](https://planesoffame.org/aircraft/plane-MXY-7): zweites erhaltenes Exponat und Maße.
- [Steve Knight, RAF Museum, Seitenansicht](https://www.flickr.com/photos/58415659@N00/53417054889/) und [I-18, obere Heckschräge](https://www.flickr.com/photos/58415659@N00/52752260183/), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- [Clemens Vasters, RAF Museum, Frontschräge](https://www.flickr.com/photos/7489441@N06/52978796256/), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
