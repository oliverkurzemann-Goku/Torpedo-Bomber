# Okinawa: Fahrzeuge und Requisiten

Erweiterung für die Yomitan-Karte, April 1945. 15 eigenständige GLBs: vier unbewaffnete Dienstfahrzeuge, sieben zivile Requisiten für Küste, Dorf und Landwirtschaft sowie vier stilisierte, statische Panzer-/Flak-Kulissen. Die Fahrzeuge sind an Formen der Zeit angelehnt. Die Militärkulissen sind fiktive Silhouetten, keine maßgetreuen Nachbildungen. Es gibt keine Animationen, beweglichen Teile, Innenräume, Markierungen oder Spielmechanik. Gebäude und Gebäude-Atlanten bleiben unverändert.

## Import

- `glb/`: glTF 2.0, unkomprimiert, keine externen Abhängigkeiten. Pro Datei genau zwei unveränderte Root-Knoten: `Near`, `Far`. Beim Platzieren pro Instanz nur einen Knoten anzeigen; im Standard-glTF-Viewer werden sonst beide gleichzeitig geladen und überlagern sich. Kein `Wreck` für diese Requisiten.
- Meter, Y oben, +Z nach vorn, beim Sabani zum Bug. Y=0 ist der Bodenbezug. Beim Steg reichen die Pfähle 0,38 m darunter. Beim Sabani die sichtbare Lage nach Wasserlinie bzw. Strand ausrichten. Für rollende Fahrzeuge ist Y=0 die Radaufstandsfläche. Straßengefälle mit der Spiellogik ausrichten, keine Gebäudefundamente anwenden.
- Eine matte, undurchsichtige Grundfarbe-Textur pro GLB. Der eingebettete 2048 × 2048 JPEG-Atlas ist in allen Dateien bytegleich und liegt einzeln bei. Separater Requisiten-Atlas: Gebäuderegeln zur Dachfärbung hier nicht anwenden. Keine Normal-Maps oder Kompressionserweiterungen.
- `modelle.csv` und `modelle.json`: Maße der exportierten Grafiken, Detailstufen und Dreieckszahlen. X misst die Breite, Z die Tiefe. Höhe wird ab Y=0 angegeben. Die Stegpfähle unterhalb Y=0 sind getrennt angegeben. Die Far-Stufe hat je nach Form 48 bis 148 Dreiecke, die Near-Stufe 184 bis 1268.
- `vorschau/`: Nah-/Fernübersicht direkt aus den exportierten GLBs. Küste und Nachschub sind Beispielanordnungen, keine zusätzlichen Szenen-GLBs. Untergrund und Wasser sind nur im Vorschaubild enthalten.
- `pruefberichte.json`: Khronos glTF Validator. Zusätzlich wurden Knoten, Maße, Atlasbytes, Dreieckszahlen und Renderbarkeit aller 30 Detailstufen geprüft. Die Assets sind noch nicht in Build 330 getestet. Dort zuerst LOD-Umschaltung, Bodenkontakt der Räder, Wasserlinie und Bildrate prüfen.

## Urheberschaft und Nutzung

Geometrien, Texturen und Vorschau wurden neu für dieses Paket mit Instinct erzeugt und enthalten keine aus Spielen, Modellbibliotheken oder Museumsseiten übernommenen Medien. Das Paket ist zur Bearbeitung und zur kommerziellen Nutzung im Spiel bestimmt. An den unten verlinkten Referenzmedien werden keine Rechte eingeräumt.

Formreferenzen (nur zur Orientierung):
- Okinawa Prefectural Museum & Art Museum, Ausstellung zum Sabani: https://okimu.jp/exhibition/sabani/
- The National WWII Museum, Archivaufnahme eines GMC-Transporters: https://www.ww2online.org/image/gmc-cckw-25-ton-us-army-cargo-trucks-possibly-near-accra-ghana-during-world-war-ii
- Motorcar Museum of Japan, Fotografien des Typ-94-Transporters: https://commons.wikimedia.org/wiki/Category:Type_94_Six-wheeled_Truck_in_the_Motorcar_Museum_of_Japan
