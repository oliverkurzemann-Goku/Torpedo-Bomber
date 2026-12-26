USS ENTERPRISE (CV-6) | Juni 1942 | enterprise-cv6-v2.glb

Für den ersten Einbautest in Build 332. Kaga ist nicht enthalten.

1. Maßstab und Ausrichtung
   1 Einheit = 1 m; +Y oben; +Z zum Bug; −X nach Steuerbord.
   Ursprung: Schiffsmitte auf der Wasserlinie (Y = 0).
   Keine Skalierung, Drehung oder Verschiebung an Near/Far/Collision.

2. Darstellung und Kollision
   Beim Import sind technisch alle drei Wurzelknoten vorhanden. Zeige nur
   Near oder Far. Collision ausschließlich als unsichtbares Kollisionsmesh
   anschliessen, nicht darstellen. Keine automatische Umschaltung eingebaut.
   Near: 27.554 Dreiecke, 4 Materialien. Statisch je ein Mesh pro Material.
   Far: 4.336 Dreiecke, 2 Materialien. Kleine Aufbauten, Netz und der
   Markierungs-Layer sind reduziert bzw. entfallen in der Fernansicht.
   Collision: 1.072 Dreiecke, 1 geschlossenes, verbundenes Mesh ohne Textur.
   Die Kollisionsfläche bleibt über den Aufzugsschächten geschlossen, auch
   wenn das Spiel die sichtbaren Aufzüge später absenkt. Für befahrbare
   abgesenkte Aufzüge braucht das Spiel eine eigene dynamische Kollision.

3. Flugdeck
   Rumpflänge 246,74 m; Wasserlinienlänge 234,70 m; Wasserlinienbreite 25,37 m;
   Kiel Y = −7,91 m. Deck 244,45 × 26,21 m; von Z −120 bis +120 volle
   Breite und auf Y = 16,85 m. Die Ecken und Enden runden erst außerhalb
   dieses Abschnitts ab. Die Markierungsschicht folgt dem Deck mit +0,04 m
   (Y = 16,89 m in der Ebene). Der fahrbare Korridor X −11 bis +11 ist frei.
   Keine Fangseile oder Fangzäune. Keine Flugzeuge, Menschen, Fahrzeuge,
   Flaggen, Lichter, Rauch oder Wasser im Modell. Die vier Rollenpaare liegen
   am Rand unterhalb der Deckkante. Die Fangleinen kommen aus dem Spiel.

4. Bewegliche Teile und leere Knoten
   Elevator_1 / Elevator_2 / Elevator_3: Bug → Heck auf der Mittellinie;
   Z = +77,30 / +3,50 / −74,80 m. +Y ist nach oben. Die Plattform samt
   Markierung bewegt sich als Einheit um den Knoten; unter jeder liegt ein
   dunkler Schacht. In der gelieferten Pose sind alle drei oben und bündig.
   Radar_1: eigener Drehpunkt, Drehung um seine lokale Y-Achse.
   Exhaust_1 / Exhaust_2: lokale +Z zeigt aus der Öffnung nach oben.
   Prop_1 bis Prop_4: leere Knoten an den vier statischen Schrauben.
   Gun_127_01 bis _08, Gun_28_01 bis _04, Gun_20_01 bis _32: leere visuelle
   Spiel-Anker für die Klassen in Block B. Lokale +Z weist nach außen.
   Block A nennt Gun_25_…; die Enterprise in Block B hat 20- und 28-mm-
   Silhouetten. Es gibt keine Gun_25-Knoten oder doppelten Aliasse. Falls
   der Importer diesen Präfix zwingend filtert, liest er die neuen Anker
   nicht ein. Der Importer von Build 332 lag für diesen Test nicht vor.
   Alle dargestellten Geschützformen sind unbewegliche äußere Kulissen.

5. Texturen
   Planken: eingebettet, 1024², alle 8 × 8 m wiederholt. Markierungen:
   2048 × 512, Alpha, separat. Stahlatlas: 2048²; Normalmap: 1024².
   Gitter: eigene kleine Alpha-Maske. Keine externen Dateien, kein Draco,
   Meshopt oder KTX2. Auf dem iPad die Texturen in Originalgröße laden;
   die 512-Pixel-Verkleinerung nicht auf den Markierungsatlas anwenden.

6. Abnahme
   Khronos glTF Validator: null Fehler, Warnungen und Infos. Near, Far
   und Collision separat in Three.js aus diesem Export geladen und
   gerendert. Vollbreite, Kollisionshöhe in der Landegasse, Markierungshöhe,
   Aufzugflächen, Dimensionen und Hindernisse sind im Messprotokoll belegt.
   Nicht getestet: Build 332, iPad-Framerate, Spiel-Importer, alte Add-ons,
   Start/Landung, Seegang oder spielseitige Animationen. Vorschauen zeigen
   nur die Exportgeometrie mit Studiobeleuchtung und Hintergrund.
