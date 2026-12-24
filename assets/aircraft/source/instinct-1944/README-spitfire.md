# Supermarine Spitfire Mk IXc | Spielmodell

`Spitfire_MkIXc.glb` ist eine eigenständig erstellte glTF-2.0-Datei. Texturen sind eingebettet: Grundfarbe, Normalen und kombinierte Umgebungsverdeckung/Rauheit/Metallanteil. Das Modell hat 19.862 Dreiecke, 11,23 m Spannweite und 9,47 m Länge in der Standardpose. Keine glTF-Erweiterungen. Die Lackierung VX•T / Lark ist fiktiv und an die RAF der Zeit angelehnt. Bewaffnungsdetails sind rein optisch.

## Revision 2: Kanzelanschluss

Windschutzscheibe, Schiebehaube und hintere Verglasung wurden neu geformt. Der durchgehende untere Rahmen sitzt auf der tatsächlichen Kante des Rumpfausschnitts, vorne und hinten läuft die Einfassung in die Rumpfhaut ein. Die Cockpiteinbauten wurden nach innen gesetzt. Anordnung und Form der Verglasung sind mit der Zeichnung und den [Detailfotos von Phillip Treweek](https://www.ipmsstockholm.se/home/supermarine-spitfire-mk-ix-in-detail/) abgeglichen. Die Haube ist geschlossen und nicht animiert. Die sechs vorhandenen Animationen und Außenmaße bleiben gleich.

## Import und Animation

- Einheit Meter, +Y oben, Bug Richtung −Z. Das Modell startet mit ausgefahrenem Hauptfahrwerk und neutralen Rudern. Das Spornrad bleibt fest. Für eine statische Parkpose kann der Modell-Root etwa 9,07° mit der Nase nach oben geneigt werden; die Neigung ist nicht im Export eingebrannt.
- `Fahrwerk` (2 s): von ausgefahren bis eingefahren. Die Beine schwenken nach außen in die Radschächte. Halbzeit ist eine Zwischenstellung, keine Bodenkontaktpose.
- `Klappen` (1,4 s): von geschlossen bis ausgefahren. Die Spaltklappen bewegen sich an der Unterseite.
- `Querruder`, `Hoehenruder`, `Seitenruder` (je 2 s): Beispielbewegungen nach beiden Seiten. Separat benannte Drehpunkte erlauben die Ansteuerung im Spiel.
- `Propeller` (1 s): Beispielumdrehung. Für eine andere Drehzahl entsprechend die Abspielgeschwindigkeit ändern.

`mesh-report.json` enthält Maße und Drehpunkte. `Khronos-Validator.json` zeigt 0 Fehler und 0 Warnungen. `ThreeJS-Pose-Checks.json` hält den Import und Posencheck in Three.js r188 fest; die Ansichten sind aus genau diesem GLB gerendert. Keine Flugphysik, Kollisionskörper oder Prüfung in der Ziel-Engine enthalten.

## Referenzen und Prüfung

Die Modellkontur wurde in orthografischer Drauf- und Seitenansicht über eine [veröffentlichte Maßstabszeichnung](https://airpages.ru/eng/draw/spit9c.shtml) gelegt. Die Zeichnung ist nicht als Werksoriginal bestätigt. Die [Referenzmaße](https://airpages.ru/eng/uk/spitf9.shtml), die [Pilot's Notes des Air Ministry, AP 1565J P & L](https://www.iwm.org.uk/collections/item/object/1500103854) und [Detailaufnahmen](https://www.ipmsstockholm.se/home/supermarine-spitfire-mk-ix-in-detail/) stützen die Form und sichtbaren Details. Für den Abgleich in Seiten- und Schrägansicht wurden Aufnahmen erhaltener Mk IXc verwendet, [MK356](https://commons.wikimedia.org/wiki/File:Supermarine_Spitfire_LF_Mk_IXc_-_MK356_(42054956324).jpg) und [MH434](https://commons.wikimedia.org/wiki/File:Spitfire_-_Season_Premiere_Airshow_2018_(cropped).jpg). Perspektive im Fotopaar angenähert. Kleine Abweichungen von der Referenz, etwa an der unteren Rumpflinie und am Fahrwerk, bleiben. Dies ist ein Spielmodell, keine bauteilgenaue Rekonstruktion.
