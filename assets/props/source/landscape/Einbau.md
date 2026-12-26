# Landschaft für Rhein und Okinawa

20 einzelne GLBs, davon 7 für Rhein, 7 für Okinawa und 6 für beide Karten. Die beiden Karten und die bisherigen Pakete bleiben unverändert.

## Import und Platzierung

1. Die ausgewählten `.glb`-Dateien einzeln importieren. Koordinaten wie beim Figurenpaket: Meter, +Y oben, +Z vorne. Beide Knoten heißen `Near` und `Far`. Das GLB bringt beide mit, schaltet sie aber nicht von selbst. Nur einen Knoten pro Instanz anzeigen. Bei fehlender LOD-Steuerung den gewünschten Knoten einzeln verwenden.
2. Bei Bäumen und Sträuchern liegt der Anker auf der Bodenebene. Wurzeln reichen teils unter Y=0. Für Gruppen leicht um Y drehen, Größe maßvoll variieren und unterschiedliche Arten mischen. Die liegenden Bäume verlaufen vom Wurzelteller in Richtung +Z. Entlang des gesamten Stamms auf Bodenkontakt und Überschneidungen achten.
3. Texturen sind in den GLBs eingebettet. Vergib keine Gebäudetönung für diese Materialien. Bodenauflagen brauchen `BLEND`. Küstengras und Palmwedel brauchen die doppelseitige Materialeinstellung des GLB. An beiden LODs in Build 330 prüfen, ob der Importer diese Einstellungen übernimmt.

## Brandflecken und flache Krater

- Auf flachem oder fast flachem Gelände platzieren: Oberfläche im GLB auf Y=+0,018 m. Den Anker auf den Boden setzen; die Auflage darf weder flackern noch an Hängen schweben. Bei unebenem Boden als projiziertes Decal umsetzen oder Nahgeometrie an das Terrain anpassen. Die Near-Fläche ist in ein 6×6-Raster unterteilt, wird aber nicht automatisch an den Boden angepasst. Far ist ein Quad. Eine verformte Near-Auflage braucht am Hang daher auch eine passende Far-Lösung.
- Die zwei flachen Krater sind nur aufgemalte Vertiefungen. Die Oberfläche und Kollision bleiben unverändert. Für einen Ort entweder flach oder den 3D-Einsatz nehmen; nicht beide Varianten deckungsgleich stapeln.

## Krater mit 3D-Vertiefung

- Nur einsetzen, wenn das Terrain an dieser Stelle ausgespart oder das Modell beim Bau der Landschaft ins Terrain integriert werden kann. Auf unverändertem Boden verschwindet der Teil unter Y=0. Die Preview zeigt die Vertiefung mit tatsächlich ausgespartem Beispielboden.
- `cutout_xz` in `Modellliste.json` und in den GLB-Extras enthält den äußeren Polygonrand in lokalen Metern (X,Z), bei Near und Far identisch. Den Rand mit Instanz-Drehung, Maßstab und Position transformieren und in die Kartenkoordinaten übernehmen. Der Modellrand liegt 8 mm über der nominalen Ebene Y=0. Die Unterseite ist offen, weil es ein Oberflächeneinsatz ist. Mindestens 0,65 m bzw. 1,15 m freien Raum unter der Ebene lassen (bei Originalmaßstab), damit keine andere Oberfläche durchscheint.
- Die Ränder sind auf eine ebene Anschlussfläche ausgelegt. Auf einem Hang das Terrain am Rand angleichen oder die flache, projizierte Version benutzen. Die Erdtextur am Rand bei Bedarf mit der eigenen Karte abgleichen. Wenn Fahrzeuge darüber fahren sollen, Terrain-Kollision passend separat anlegen und testen. Die GLBs enthalten keine Kollision.

## Prüfung und Inhalt

- Statische Szenerie: keine Animationen, Kollisionen, Partikel oder Geländeveränderung zur Laufzeit. Kein Spieltest in Build 330.
- Alle 20 GLBs mit Khronos glTF Validator ohne Fehler oder Warnungen geprüft. Die Vorschauen wurden aus allen 40 exportierten LODs in Three.js gerendert; Probe-Bodenflächen und Beleuchtung sind nur in der Vorschau.
- Die CSV listet Namen, Einbau und Dreieckszahlen. Die JSON enthält zusätzlich Modellgrenzen und die beiden Schnittpolygone. Unter `Texturen` liegen die eingebetteten Texturen noch einmal separat. `Validierung` enthält die Prüfergebnisse und `Vorschau` die Beispielszenerien und LOD-Übersichten.
