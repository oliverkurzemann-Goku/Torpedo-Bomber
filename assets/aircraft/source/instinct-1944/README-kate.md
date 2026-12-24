# Nakajima B5N2 „Kate“ | Spielmodell

## Import

`B5N2_Kate.glb` ist das Basisflugzeug, im ausgefahrenen Zustand. Einheiten: Meter. +Y oben, -Z nach vorn, +X nach Steuerbord. Ursprung: Flugzeug-Bezugspunkt. 15,52 m Spannweite und 10,299 m Länge in der Standardpose. Alle Texturen sind eingebettet, sodass keine Texturpfade eingestellt werden müssen.

`B5N2_Type91_Visual.glb` oder `B5N2_250kg_Visual.glb` mit identischem Ursprung als gleichrangiges Kind desselben Flugzeug-Parents laden. Keine zusätzliche Verschiebung nötig. Beide sind rein visuelle Requisiten. Jeweils nur eine Beladung einblenden. Die Bomben-Datei zeigt einen einzelnen 250-kg-Spielprop, keine Behauptung über eine vollständige historische Missionsbeladung.

| Konfiguration | Dreiecke |
|---|---:|
| Basis | 19.124 |
| Basis + Typ 91 | 19.964 |
| Basis + 250 kg | 19.820 |

## Rig

Die Basisdatei startet in der Neutralstellung ohne laufende Animation. Die beweglichen Teile sind einzelne Modellknoten, keine mit dem Rumpf verbundene Geometrie. L = Backbord, R = Steuerbord. `extras.rotationAxisLocal` gibt die lokale normierte Drehachse an. Beim Steuern im Spiel den Quaternionwert relativ zur Neutralstellung setzen und die Demo-Clips nicht gleichzeitig auf dieselben Knoten anwenden.

| Knoten | Zweck |
|---|---|
| `Fahrwerk_L`, `Fahrwerk_R` | Beide Hauptbeine mit Rädern und mitlaufender Verkleidung; schwenken nach innen in reale Ausschnitte. ±89° um Z, links positiv. |
| `Klappen_L`, `Klappen_R` | Landeklappen, getrennt. |
| `Querruder_L`, `Querruder_R` | Querruder, unabhängig, in der Demo gegenläufig. |
| `Hoehenruder_L`, `Hoehenruder_R` | Höhenruder, getrennt. |
| `Seitenruder` | Seitenruder. |
| `Propeller` | Dreiblattpropeller mit Nabe. |

Clips: `Fahrwerk_einfahren` (0,00 s ausgefahren, 2,43 s eingefahren; ausfahren durch Rückwärtswiedergabe des Clips), `Ruderprobe` (kurze Bewegung und Rückkehr), `Propeller_Umlauf` (eine volle Drehung, geloopt spielbar). Die Kinematik der Hauptbeine ist für ein Spiel vereinfacht. Spornrad, Fanghaken, Kanzel und Flügelfaltung sind nicht animiert.

## Abnahme

- Das TAIC-Blatt 301A-4 (Dezember 1944, Kate 12) liefert Auf-, Unter-, Vorder- und Seitenriss. Spannweite und Länge sind aus Francillons Maßtabelle. Verglichen: breite gerundete Tragflächen, Lage der Flügelwurzel und die äußere V-Stellung, die lange Dreisitz-Kanzel, die knappere B5N2-Motorhaube und das auslaufende Heck.
- Schrägfoto einer erbeuteten B5N2 und das Modell aus ähnlicher Richtung verglichen. Geprüft: Grundform, Seitenleitwerk und Proportionen. Die Lackierung ist eine zeittypische IJN-Interpretation, keine Kopie des fotografierten Flugzeugs.
- Fahrwerk in Three.js ausgefahren, im Schwenk und eingefahren angesehen: Verkleidung läuft mit, Reifen sitzen in den Ausschnitten und bleiben von unten sichtbar. Beim ersten Rig-Test korrigiert: Ausschnitte für die nach innen schwenkenden Reifen sowie die Kontur der getrennten Höhenruder. Die Übergänge der Flügelwurzel und die Farbkante an der Motorhaube wurden nach der ersten Bildprüfung überarbeitet.
- Khronos glTF Validator: für alle drei GLB-Dateien 0 Fehler und 0 Warnungen. GLB 2.0 ohne Erweiterungen. Three.js r188: alle drei Modelle geladen und gerendert, die drei Clips geprüft. Nicht in deinem Spiel getestet.

## Quellen

- U.S. Technical Air Intelligence Center, *Japanese Aircraft Performance and Characteristics*, Blatt 301A-4 (Dezember 1944): https://archive.org/details/japanese-aircraft-performance-characteristics-taic-manual
- René J. Francillon, *Japanese Aircraft of the Pacific War*, Maßtabelle als Scan: https://www.combinedfleet.com/ijna/b5n.htm
- Pearl Harbor Aviation Museum, Typbeschreibung und Originalaufnahmen: https://www.pearlharboraviationmuseum.org/news/blog-archives/nakajima-b5n2-kate-type-97-3-carrier-attack-aircraft-at-pearl-harbor/
- Archivfoto der erbeuteten B5N2: https://www.worldwarphotos.info/gallery/japan/aircrafts/b5n/captured-b5n2-1945/
- Zustand der erhaltenen und rekonstruierten Teile, Bildquellen des Museums: https://vintageaviationnews.com/restorations/pearl-harbor-aviation-museum-installs-a-new-wing-on-nakajima-b5n2-kate.html
