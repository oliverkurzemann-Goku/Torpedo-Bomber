# Vorgaben für neue Flugzeugträger (USS Enterprise und Kaga)

Stand: 26.12.2026, Build 333. **Die Enterprise (Block B) ist geliefert und im Spiel.** Offen ist die Kaga: Block A plus Block C schicken, darunter den Nachtrag.

## Was an den Trägern gestört hat (Stand Build 332)

Im Spiel angesehen (Anflug, Seite, Insel, Deck):

- Das Deck ist verwaschen, Markierungen sind kaum zu erkennen. Eine einzige Textur muss 244 m Länge abdecken. Zusätzlich verkleinert das Spiel die Trägertextur auf dem iPad auf 512 Pixel. Das hebe ich beim Einbau auf.
- Bei der Enterprise ist die Hangarseite über fast die ganze Länge offen und innen hell. Das Schiff wirkt dadurch wie ein Regal.
- Insel und Schornstein sind glatte Kästen, der Rumpf ist fast ohne Einzelheiten.
- Jeder Träger hat rund 110 000 Dreiecke und über 40 Einzelteile, aber keine einfache Form für die Ferne. In manchen Einsätzen sind zwei Träger im Bild.

## Block A: Technische Regeln (gelten für beide Schiffe)

```
Baue einen Flugzeugträger für einen Flugsimulator. Der Spieler startet und landet
auf dem Deck. Er sieht das Schiff aus wenigen Metern Höhe beim Start, aus 50 bis
1500 m beim Anflug und als Ziel aus der Luft.

FORMAT
- Eine GLB-Datei (glTF 2.0), Texturen eingebettet, keine Komprimierung
  (kein Draco, kein Meshopt, kein KTX2).
- 1 Einheit = 1 Meter. Y oben. Bug zeigt nach +Z, Steuerbord ist -X.
- Nullpunkt: Mitte des Flugdecks (Länge und Breite), Höhe = Wasserlinie (Y = 0).
  Der Rumpf geht darunter bis zum Kiel weiter.
- Keine Skalierung und keine Drehung auf den Hauptknoten.

HAUPTKNOTEN (genau so nennen)
- Near       volle Form, höchstens 120 000 Dreiecke
- Far        gleicher Umriss und gleiche Farben, höchstens 5 000 Dreiecke
- Collision  geschlossene einfache Form aus Rumpf, Deck, Insel, Schornstein und
             Masten, höchstens 2 000 Dreiecke, ohne Textur. Das Spiel zeigt sie nicht.
Near: höchstens 6 Materialien, je Material alles zu einem Mesh zusammenfassen.
Ausnahme sind die beweglichen Teile unten. Far: höchstens 2 Materialien.

FLUGDECK (wichtigster Teil, bitte auf den Zentimeter genau)
- Völlig eben und waagerecht, in Near und Collision auf derselben Höhe.
- Geschlossen, keine Löcher. Die Aufzüge stehen oben und bündig.
- Von Z = -120 bis Z = +120 volle Breite und eben. Nur außerhalb davon darf das
  Deck am Heck und am Bug rund nach unten laufen.
- Zwischen X = -11 und X = +11 steht nichts auf dem Deck, auf der ganzen Länge:
  keine Geschütze, Fahrzeuge, Flugzeuge, Winden oder Geländer.
- Hinter dem Heck ragt nichts über die Deckhöhe.
- Markierungen als eigene flache Schicht genau 4 cm über dem Deck.
- KEINE Fangseile bauen, die zeichnet das Spiel. Sie liegen bei Z = -100, -81,7,
  -63,3 und -45. Dort dürfen außen am Deckrand Umlenkrollen sitzen.
- Fangzaun umgelegt oder weglassen.

NICHT MITBAUEN
- Keine Flugzeuge, keine Menschen, keine Fahrzeuge, keine Flaggen, kein Wasser,
  kein Rauch, keine Lichter. Das alles macht das Spiel.

BEWEGLICHE TEILE (eigene Knoten unter Near, Drehpunkt an der richtigen Stelle)
- Elevator_1, Elevator_2, Elevator_3   Aufzugplattformen, Nummer 1 vorne.
  Darunter ein dunkler Schacht bis zum Hangarboden.
- Radar_1 (falls vorhanden)            dreht sich um Y
- Gun_127_01 ... und Gun_25_01 ...     nur LEERE Knoten an jeder Geschützstellung,
  +Z zeigt in die Schussrichtung nach außen. Das Geschütz selbst gehört zu Near.
- Exhaust_1 ...                        leere Knoten in jeder Schornsteinöffnung,
  +Z zeigt in die Richtung, in die der Rauch austritt
- Prop_1 bis Prop_4                    leere Knoten an den Schiffsschrauben

TEXTUREN
- Deck: kachelbare Plankentextur 1024 x 1024 für 8 x 8 m, über die UV wiederholt.
  Einzelne Planken, Fugen, Zurrleisten und Gebrauchsspuren müssen erkennbar sein.
- Deckmarkierungen: eigene Textur 2048 x 512 mit Alpha (Linien, Umrisse der
  Aufzüge, Kennung, Reifen- und Ölspuren).
- Rumpf, Insel, Kleinteile: ein Atlas 2048 x 2048 (Grundfarbe).
- Dazu eine Normal-Map 1024 x 1024 mit Plattenstößen, Nieten und Schotten.
- Matt: metallisch 0, Rauheit 0,75 bis 0,9.
- Farben verwittert, mit Rostläufern an Speigatten und Ankerklüsen, hellerem Rand an
  der Wasserlinie und Ruß am Schornstein. Keine Schatten von einer Seite einmalen.

FORM
- Umriss zuerst: Rumpflinien, Überhang des Decks, Stützen vorn und achtern, Insel,
  Schornstein und Masten müssen aus 1500 m stimmen.
- Als echte Form bauen: Geschützplattformen, Galerien, Stützen, Boote, Kräne,
  Brückennocks, Treppen, Scheinwerfer, Entfernungsmesser.
- Nur gemalt: Bullaugen, Nieten, Türen, kleine Rohre.
- Reling, Antennen und Seile mindestens 5 cm dick, sonst flimmern sie. Netze und
  Gitter als Fläche mit ausgestanzter Textur (alphaMode MASK).
- Hangaröffnungen: höchstens etwa jede dritte offen, die übrigen mit geschlossenen
  Rolltoren. Innen dunkel, nur einfacher Boden und Rückwand.
- Geschlossene Außenflächen, richtige Außenseiten, nicht doppelseitig. Keine
  deckungsgleichen Flächen, die flackern.

RECHTE UND LIEFERUNG
- Alles neu gebaut. Nichts aus Spielen oder Modellseiten, auch keine Texturen.
- Beilegen: Textdatei mit Urheber, Quellen und der Erlaubnis zur kommerziellen
  Nutzung im Spiel. Liste mit gemessenen Maßen, Dreiecken und Materialien.
- Vorschaubilder: von der Seite, von oben, von schräg hinten aus 50 m Höhe, Deck aus
  5 m Höhe, Insel aus der Nähe.
```

## Block B: USS Enterprise

```
Schiff: USS Enterprise (CV-6), Zustand Juni 1942. Dateiname: enterprise-cv6-v2.glb

Rumpflänge                 246,74 m
Länge in der Wasserlinie   234,70 m
Breite in der Wasserlinie   25,37 m
Tiefgang                     7,91 m   (Kiel bei Y = -7,91)
Flugdeck                   244,45 x 26,21 m
Oberfläche des Flugdecks   Y = 16,85 genau

- Insel an Steuerbord (-X): etwa Z = -18 bis +33, beginnt erst außerhalb von X = -11.
  Brücke mit Nocks und Fensterband, großer flacher Schornstein direkt dahinter,
  Oberkante etwa Y = 31. Dreibeinmast bis etwa Y = 41, dahinter ein kleinerer Mast.
- Drei Aufzüge auf der Mittellinie.
- 8 Geschütze 127 mm in vier Paaren an den Deckecken, 4 Vierlinge 28 mm,
  rund 32 einzelne 20 mm in den Galerien.
- Offener Bug unter dem Deck mit sichtbaren Stützen, Kran an Steuerbord hinter der
  Insel, Beiboote in Nischen.
- Farbe: blaugrauer Rumpf und Insel, Holzdeck dunkel blaugrau gebeizt und deutlich
  abgenutzt, Deckmarkierungen nach Fotos vom Frühjahr und Sommer 1942.
- Vier Schrauben.
```

## Block C: Kaga

```
Schiff: japanischer Träger Kaga, Zustand Juni 1942. Dateiname: kaga-v2.glb

Rumpflänge                 247,65 m
Länge in der Wasserlinie   240,30 m
Breite in der Wasserlinie   32,50 m
Tiefgang                     9,48 m   (Kiel bei Y = -9,48)
Flugdeck                   248,58 x 30,48 m
Oberfläche des Flugdecks   Y = 21,20 genau

- Kleine Insel an Steuerbord (-X): etwa Z = +41 bis +55, beginnt erst außerhalb von
  X = -11,3. Mast bis etwa Y = 36.
- Großer, nach unten gebogener Schornstein an Steuerbord mittschiffs. Öffnung etwa
  bei X = -18,6, Y = 13, Z = +20, Rauch tritt nach unten außen aus.
- Drei verschieden große Aufzüge.
- 8 Zwillinge 127 mm, 11 Zwillinge 25 mm, 10 Geschütze 200 mm in Kasematten achtern.
- Hoher, geschlossener Rumpf mit Galerien, Stützen unter dem Deck an Bug und Heck,
  offene Galerie am Heck.
- Farbe: dunkelgrauer Rumpf, Deck in der Mitte helles Holz, vorn und achtern Stahl in
  Grau. Rote Kreisfläche auf dem Vordeck, rot-weiße Streifen am Heck.
- Die Kaga dient im Spiel als eigenes Schiff in den Zero-Einsätzen und als Ziel.
```

## Nachtrag für die Kaga (aus der Prüfung der Enterprise, bitte mitschicken)

```
Die Enterprise passt sehr gut. Bitte Aufbau, Knotennamen und Texturen genauso
wie bei enterprise-cv6-v2.glb. Zwei Fehler nicht wiederholen:
- Ziffern und Zeichen auf dem Deck waren spiegelverkehrt (die Textur der
  Markierungen lief quer zum Schiff gespiegelt). Bitte von oben und von hinten
  gesehen prüfen.
- Zwei Schottwände standen im Schacht von Elevator_1 (Z = 77 bis 78). Alle drei
  Schächte müssen unter der Plattform bis zum Hangarboden leer sein.
Außerdem das Holz des Decks heller: Im Spiel wirkt es deutlich dunkler als im
Modellbetrachter.
```

## Was ich nach der Lieferung mache

1. Maße, Deckhöhe, freie Startbahn, Knotennamen und Rechtetext prüfen.
2. Texturen auf dem iPad in voller Größe laden, Fernform und Kollisionsform anschließen.
3. Die heutigen Zusatzteile (`carrier-outfitting.js`) für das neue Schiff abschalten, sie sind auf das alte Modell gemessen.
4. Starts und Landungen mit allen Trägerflugzeugen testen, auch bei Seegang.

Die beweglichen Aufzüge und das Radar sind im Spiel neu und werden erst mit dem neuen Modell gebaut.
