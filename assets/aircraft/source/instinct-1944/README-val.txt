AICHI D3A2 „VAL“ | MODEL 22
Spielmodell • Maße in Metern • glTF 2.0 binär

IMPORT
1. D3A2_Val_Base.glb als Hauptmodell importieren. +Y oben, +Z nach vorne zur Nase; +X ist die linke Flugzeugseite (in Flugrichtung). Ursprung: Längsachse, 4,10 m hinter der Spinnerspitze.
2. Beladungsdateien optional mit identischem Ursprung und ohne Versatz unter dieselbe Instanz des Flugzeugmodells laden. Jede Datei bleibt ein eigenes Objekt. Es sind vereinfachte, nicht funktionsfähige Spielrequisiten.
   D3A2_Val_250kg_Center.glb: Mitte
   D3A2_Val_60kg_Port.glb: linke Tragfläche
   D3A2_Val_60kg_Starboard.glb: rechte Tragfläche
3. Maße des exportierten Grundmodells: Spannweite 14,37 m, Länge 10,20 m.
   Basis 19.325 Dreiecke. Ein Zusatz 19.545. Nur beide Außenlasten 19.765. Alle drei 19.985. Für die Budgets gelten die Indexdaten, nicht der Draw-Call-Zähler (der durch Culling oder transparente Materialien abweichen kann).

BEWEGLICHE TEILE
Die Standardpose ist neutral. Keine Animation startet von selbst; keine Animationsclips eingebettet. Drehpunkte sind Teil der GLB-Hierarchie. Das Spiel dreht die folgenden Nodes um die in glTF-extras gespeicherte, normierte rotationAxis. In Three.js steht sie nach dem Import unter node.userData.rotationAxis. L/R beziehen sich auf die Flugrichtung. Das Hauptfahrwerk und das Spornrad sind historisch fest; nicht einziehen. Die Fanghakensilhouette ist fest, kein animiertes System.

Node                      Testwinkel links/rechts, Grad
Klappe_L / Klappe_R                 -27 / +27
Querruder_L / Querruder_R           +15 / +15
Hoehenruder_L / Hoehenruder_R       -17 / +17
Seitenruder                         +21
Sturzflugbremse_L / _R              -26 / +26
Propeller                           +39 (frei um die Z-Achse weiterdrehbar)
Die Testwinkel belegen die Funktion im Modell, sie sind keine historischen Endanschläge. Verwende im Spiel ein Spielmodell-gerechtes Limit und bewahre die lokalen Drehpunkte; beim Import Nicht-Zusammenfassen bzw. Hierarchie erhalten. Mechanik und Flugphysik sind nicht enthalten.

THREE.JS-BEISPIEL (nach Laden der Basis-GLB)
const node = gltf.scene.getObjectByName('Klappe_L');
const axis = new THREE.Vector3().fromArray(node.userData.rotationAxis);
node.quaternion.setFromAxisAngle(axis, THREE.MathUtils.degToRad(-27));

PRÜFUNG
Alle 4 GLBs: Khronos glTF Validator, 0 Fehler, 0 Warnungen, 0 Hinweise; in Three.js r188 geladen. Drei optionale Anbauten gemeinsam in Position geprüft. Die zehn Drehpunkte wurden bei eingestellter Pose geprüft; Drehpunkte, Rumpf und Fahrwerk blieben am Platz. Nicht im Zielspiel getestet.
Oberfläche: integrierte Farb-, Normal- und ORM-Texturen ohne glTF-Erweiterungen. Normalmap-Vergleich im Ordner Ansichten. Zwei versenkte Öffnungen in der Motorhaube stellen die vorderen MGs rein äußerlich dar. Innenraum bewusst schlicht.

QUELLEN UND ABNAHME
- AirPages, veröffentlichter D3A2 Model 22 Dreiseitenriss (nicht als Aichi-Werkszeichnung belegt): https://airpages.ru/eng/draw/jp99.shtml
- TAIC, US-Luftaufklärung, Dezember 1944, Val 22, Blatt 401A-2 (PDF-Seite 161): https://archive.org/details/japanese-aircraft-performance-characteristics-taic-manual
  Der historische Vergleich enthält nur den Maß-/Umrissausschnitt. TAIC gibt 47,5 ft und 35,4 ft (ca. 14,48 m und 10,79 m) an. Das Modell verwendet die metrischen 14,37 m und 10,20 m nach Francillon; die Museumslänge ist ähnlich, nicht die TAIC-Länge.
- Francillon-Daten über CombinedFleet: https://www.combinedfleet.com/ijna/d3a.htm
- Planes of Fame Air Museum, D3A2: https://planesoffame.org/aircraft/plane-D3A2
- Pacific Wrecks, Originalzelle 3105, Fahrwerks- und Bremsendetails: https://pacificwrecks.com/aircraft/d3a2/3105/index.html
- Pacific Wrecks, D3A2 82-224, Dunkelgrün über Grau als zeitgenössisches Vorbild für die generische Lackierung: https://img.pacificwrecks.com/aircraft/d3a2/hoskins.html
- World War Photos, schräg von vorne, 321. Kōkūtai: https://www.worldwarphotos.info/gallery/japan/aircrafts/d3a/dive-bomber-d3a-321/
- Historischer Vorbeiflug via Free Images/Wikimedia: https://free-images.com/display/aichi_d3a2_bombers_in.html

Kontrolliert wurden elliptische Flügel, Proportionen und Lage der Kanzel, Spinner, feste Hauptbeine mit Spats, Heckkontur und die beiden Bremsen unter den Tragflächen. Die erste Tiefansicht zeigte einen Spalt am Flügel-Rumpf-Übergang und einen unruhigen Radkastenrand; beides wurde überarbeitet und erneut gerendert. Die Vergleichsansichten zeigen das exportierte Spielmodell, keinen Bauplan. Lackierung und Kennzeichen sind keine exakte Kopie einer einzelnen Maschine.
