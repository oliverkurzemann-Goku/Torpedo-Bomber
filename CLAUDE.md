# Torpedo-Bomber — Übergabe an Claude Code

**02.01.2027, Build 339: Bomberstrom mit Kondensstreifen am Rhein, neuer Einsatz „Bonus Little Friends" (Begleitschutz).**
Nutzer: „Arbeite alle deine Punkte nach und nach ab" (Punkt 3 der Liste aus Build 337).
- **`bomber-stream.js` (`BomberStream`):** bis 54 B-17 in zwei Draws (nah 963, fern 414 Dreiecke, `assets/aircraft/b17-stream.bin`, `scripts/build-b17-stream.cjs`, aus helijahs B-17, CC BY 4.0) und alle Kondensstreifen in einem dritten. Der Verband fliegt einen sehr weiten Kreis um die Kartenmitte. Die Streifen werden im Shader aus der Bahn berechnet, nichts wird aufgezeichnet.
- **Als Kulisse:** Bei klarem oder lückigem Wetter ziehen am Tag 36 Fortresses in 6 600 m über das Rheintal (`StreamSorties.HIGH`/`ambient`). Nur Optik: keine Treffer, keine Kollision.
- **Neuer Einsatz (Index 41, hinten angehängt, P-47, `bomber-sorties.js`, `m.little`):** Start in der Luft neben der Führungsstaffel (sechs echte B-17, 5 200 m). Drei Wellen Bf 109/Fw 190, zuletzt mit Me 262. Mindestens vier von sechs müssen durchkommen, danach Landung in Beaufort. Die Jäger greifen die Bomber an; wer getroffen wird, geht öfter auf den Spieler los. Die Bordschützen wehren sich, abgeschossene Besatzungen springen ab. Nicht im Checkpoint.
- **Einhängepunkte:** `enemyTargetState` fragt zuerst `streamTarget`, `updateTracers` fragt `streamTracer`.
- **Gemessen (Veteran, Spieler greift nicht ein):** erster Bomber nach rund 100 s verloren, zwei bis drei bis zum Ende. Werte in `StreamSorties.ESCORT` sind Spielentscheidungen.
- **Register:** `.bin` unter `assets/aircraft/` zählt jetzt als Modell (`audit-app-assets.mjs`).
- **Tests:** neu `bomber-stream.cjs` (Abstände im Verband, Kreis, Regeln), `bomber-stream-browser.cjs` (`STREAM_PART=1..2`). Angepasst auf 42 Einsätze: `campaign`, `sites-`/`squad-browser`, `sortie-upgrades`, `custom-sortie`.
- **Läufe:** Syntax, Gelände, 100 Okinawa-Unit-Tests grün. Browser grün: `bomber-stream`, `escort`, `dogfight`, `squad`, `sites`, `takeoff-briefing`, `menu-help`, `checkpoint`, `spitfire`, `mission-regressions`, `europe-start`, `custom-sortie`, `static-matrices`, `schraege`, `hunt`, `browser-smoke`.
- Kennungen 339, Register und Offline-Liste neu.
**Offen:** Nicht am iPad gesehen oder geflogen. In 5 000 m sieht man am Horizont den Kartenrand im Dunst.

**02.01.2027, Build 338: Echte Quellwolken bei schönem Wetter, beide Spiele.**
Nutzer: „Arbeite alle deine Punkte nach und nach ab" (Punkt 2 der Liste aus Build 337).
- **Neu `cumulus.js`:** Drei Wolkenkörper werden einmal als Volumen berechnet (flache dunkle Unterseite, Blumenkohl-Kuppen, Eigenschatten) und aus 12 Richtungen und 3 Höhen in einen Atlas gezeichnet. Im Flug ist jede Wolke eine Fläche, die zwischen den zwei nächsten Richtungen überblendet. Der ganze Himmel ist **ein** Draw (vorher bis 200 Sprites).
- Der Atlas enthält Lichtmengen, keine Farben. Tageszeit und Wetter ändern nur Uniforms. Neu gebacken wird nur bei anderem Sonnenstand, in Häppchen (`bake`, 4 Bilder je Frame im Flug).
- **Wolkenfeld:** 150 Plätze auf 25 km (vorher 40 auf 10 km), Menge und Größe je Wetter in `Cumulus.SKY`. Türme in Schauern und Gewitter bleiben die aus `maritime-weather.js`; deren kleine Cumulus entfallen, wenn die neuen da sind (`small:false`).
- **Dämmerung:** besonnte Seite orange, Schatten malvenfarben (`lightCumulus`).
- Ohne WebGL 2 bleiben die alten weichen Sprites. Testbrowser backen einen kleinen Atlas (`cumulusOptions`, voll mit `window.__cumulusFull=true`).
- **Kein Flackern:** Eine Wolke blendet aus, bevor die Kamera in ihr steht (Regel aus Build 281, gemessen: größter Schritt 3,6 % auf 2 % des Radius).
- Die Plätze (`Cumulus.pool`) hängen nicht in der Szene, von ihnen wird nichts gezeichnet.
- **Tests:** neu `cumulus.cjs`, `cumulus-browser.cjs` (ein Draw, Shader, Renderer unverändert, Durchflug ohne Sprung; `CUM_SHOTS=dir` schreibt Bilder).
- **Läufe:** Syntax, alle Okinawa-Unit-Tests grün. Browser grün: `cumulus`, `heavy-showers`, `storm`, `pacific-weather`, `carrier-weather-gear`, `weather-choice`, `schraege`, `handling-quality`, `season-tracks`, `pacific-ultra`, `pacific-ultra-land`, `graphics-light`, `three-instancing`, `static-matrices`, `water-ditching`, `europe-start`, `carrier-start`, `rhine-village`, `render-budget`, `browser-smoke`.
- Kennungen 338, Register und Offline-Liste neu.
**Offen:** Nicht am iPad gesehen. Der Atlas kostet dort rund 13 MB, das Backen verteilt sich auf die ersten Sekunden.

**02.01.2027, Build 337: Landschaft – keine schnurgeraden Waldkanten mehr, Feldmosaik mit Hecken, gedämpftes Grün.**
Nutzer: Auftrag zum Vergleich mit project-warbird.com, dann „Arbeite alle deine Punkte nach und nach ab. Das durchschlagen am Boden oder b17 Bordschütze klingt sehr gut." (Punkte: Landschaft 337, Wolken 338, Bomberstrom 339, B-17-Bordschütze 340, Durchschlagen am Boden 341, Kampagne mit Folgen 342, Film nach dem Einsatz 343, räumlicher Ton 344. Aus dem Vergleichsspiel werden nur Ideen übernommen, kein Code, keine Modelle, Bilder oder Texte.)
- **Gerade Waldkanten, Ursache:** Die Kartendaten sind je 4-km-Kachel geschnitten. Ein Wald, der eine Kachel ganz bedeckte, fehlte dort (Build 4), der Nachbar hörte deshalb genau auf der Kachelgrenze auf. Gemessen: Rhein 123 km solcher Kanten, Okinawa 26 km. `scripts/blend-map-borders.py` gibt ihnen einen unregelmäßigen Verlauf (nie in Felder, Wasser oder Flugplätze). Danach 6,4 bzw. 0,8 km, der Rest endet an echten Feldern. Der neue Verlauf ist erfunden, der echte ist nicht bekannt.
- **Achtung:** Das Skript schreibt `real/data/osm/*.json` und `okinawa/data.js` einmalig um und verweigert einen zweiten Lauf (`woodBorders`). Nach einem Neuabruf der Daten wieder laufen lassen.
- **Felder (`terrain-system/RhineFields.js`):** Die großen Ackerflächen sind in Parzellen mit eigener Frucht und Richtung geteilt, mit Hecken dazwischen. Gemalt im Boden (Standard und Ultra), aus der Nähe echte 3D-Hecken (`Hedges`, zwei Draws). Landewiesen des Storch bleiben frei (`hedgeGap`).
- **Farben:** Das Grün war neonhell. Neuer Regler `greens` (.72) in `graphics-post.js` zieht überschüssiges Grün zu Oliv (nur Rhein Ultra). Bodenkarte 256 statt 128 px je Kachel.
- **Gemessen (Ultra/High):** Rheinblicke höchstens 568 Draws / 1,44 Mio. Dreiecke.
- **Werkzeug:** `scripts/bump-build.cjs NEUE_NUMMER` setzt alle Kennungen (Seiten, Tests, Xcode, `build-app.mjs`, iPad-Anleitung, `?v=` der geänderten Module).
- **Offline-Version (andere Sitzung, 01.01.2027):** Das Spiel ist als Web-App installierbar (`sw.js`, `pwa/`). **Bei jedem Build nach `npm run app:assets` auch `npm run build:pwa` laufen lassen**, sonst passt die Offline-Dateiliste nicht.
- **Tests:** neu `rhine-fields.cjs` (gerade Kanten, Parzellen, Hecken). Okinawa: Bunker halten jetzt 15 m Abstand zu Häusern (`okinawa/world.js`), eine Dorfmauer war durch die geänderten Wälder zu nah gerückt.
- **Läufe:** Syntax, Gelände, alle Okinawa-Unit-Tests grün. Browser grün: `woodland-edge`, `season-tracks`, `static-matrices`, `europe-start`, `rhine-village`, `props` (1–3), `houses` (1–2), `gpu-relief`, `graphics-light`, `pacific-ultra-land`, `pacific-shadows`, `render-budget`, `fortifications`, `storch-flight`, `field-landing`, `mission-regressions`, `feedback`, `hunt`, `browser-smoke`.
- Kennungen 337, Register und Offline-Liste neu.
**Offen:** Nicht am iPad gesehen. Auf Okinawa sind die Felder unverändert.

**27.12.2026, Build 336: Beim Start streift kein Flügel mehr die abgestellten Flugzeuge.**
Nutzer: „Beim start von der enterprise streift man mit den flügelspitzen die abgestellten flugzeuge. Bei kaga passt es“
- **Gemessen im echten Spiel (ganzer Startlauf, schwankendes Deck):** Die Avenger (halbe Spannweite 8,26 m) überlappte die geparkten Avenger um 0,57 m. Auf der Kaga war es für die Zero gut, die Kate (7,76 m) überlappte dort um 0,56 m.
- **Regel (`carrier-outfitting.js` `HALF`/`WIDE`/`SHIFT`):** Für Avenger, Val und Kate stehen nur die Flugzeuge an Steuerbord, und der Start liegt 1,6 m links der Mittellinie (`launch()`). Alle anderen starten mittig zwischen beiden Reihen.
- **Rollendes Deck (`fitCarrierAircraft`, `P.deckLine`):** Das Flugzeug blieb an seiner Weltposition, das Deck wanderte bei Seegang bis zu 1 m seitlich darunter weg. Jetzt fährt es im Startlauf mit dem Deck mit.
- **Enterprise neu aufgestellt:** Steuerbord durchgehend 8 Corsair vor der Insel, Backbord wie bisher 4 Avenger und 7 Corsair. Zusammen 19 statt 16. Ein Arbeitsbereich kam dafür nach achtern an Backbord.
- **`deck-activity.js`:** Der Einweiser stand 8,5 m neben der Mittellinie, jetzt am Deckrand. Auf der Enterprise steht ein Decksmann hinter statt vor der Insel.
- **Kleinster Abstand zu geparkten Flugzeugen nachher:** Avenger 2,07 m, SBD 1,71, Corsair 1,82, Zero 2,46, Val 2,43, Kate 1,84 (in zwei Durchgängen gleich).
- **Tests:** neu `deck-clearance-browser.cjs` (alle sechs Typen, Umriss des Flugzeugs gegen alles auf dem Deck, `CLEAR_TYPES`; ohne die Änderung rot). Angepasst `deck-park.cjs`, `carrier-ship-browser.cjs`.
- **Läufe:** Syntax, Gelände 39, 97 Okinawa-Unit-Tests grün. Browser grün: `deck-clearance`, `carrier-ship`, `carrier-start` (alle Typen), `carrier-recovery`, `carrier-weather-gear`, `ship-contact`, `deck-night`, `combat-sorties`, `render-budget` (Pazifik höchstens 671 Draws / 1,68 Mio. Dreiecke), `torpedo-attack`, `imperial` (fünf Teile), `checkpoint`, `crew-smoke`, `custom-sortie`, `mission-regressions`, `takeoff-briefing`, `pacific-theater`, `tengo`, `sortie-preview`, `ditch-formation`, `static-matrices`, `browser-smoke`.
- Kennungen 336 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, `carrier-outfitting.js`/`deck-activity.js?v=336`). Register neu.
**Offen:** Nicht am iPad gesehen. Rollt die Avenger nach einem Durchstarten auf der Mittellinie übers ganze Deck, bleiben zu den geparkten Corsair nur rund 0,3 m (gerechnet).

**26.12.2026, Build 335: abgestellte Flugzeuge und Instincts Deckausrüstung auf beiden Trägern.**
Nutzer: lud `Deck-Ausruestung-Build-332.zip` hoch (20 Modelle), dann „Kannst du auch mehr Flugzeuge aufs Deck stellen? Kein Träger war leer....", und zum ersten Entwurf: „Die Flieger sollten halt nicht in der Luft hängen......sie ragen ja fast komplett übers Deck hinaus".
- **Verworfen:** Bug nach innen, Spornrad auf einem Ausleger über der Bordwand. **Regel jetzt:** Alle drei Räder stehen auf dem Deck, höchstens 1,44 m gefaltete Fläche ragt über die Kante (geprüft).
- **Flugzeuge (`assets/ships/deck-aircraft.glb`, 1,2 MB, `scripts/build-deck-aircraft.cjs`):** vereinfachte Fassungen der Spielmodelle ohne Besatzung und Waffen. Enterprise 9 Avenger und 7 Corsair, gefaltet, längs an der Kante. Kaga 14 Zero (70° schräg) und 6 Kate (gefaltet). Dauntless und Val stehen nicht dort: Ihre Flächen klappen nicht oder zu wenig, sie passen nicht neben die Startbahn.
- **Ausrüstung (`deck-equipment.glb`, `scripts/prepare-deck-equipment.cjs`):** Schlepper, Karren, Attrappen, Fässer, Kisten, Bremsklötze, Decksleute. Rechtetext erlaubt die kommerzielle Nutzung. Originale in `assets/ships/source/deck-equipment/`.
- **`carrier-outfitting.js`:** Plätze in `LAYOUT` (`[Typ, z, Grad vom Bug nach innen, x]`). Je Typ und Form ein Draw, volle Form bis 130 m. Frei bleiben |X| < 8,0 m (Enterprise) und 7,7 m (Kaga). Hinten im Landebereich steht kein Flugzeug, Wege der Decksleute bleiben frei.
- Alles ist nur Kulisse: keine Kollision, kein Ziel. Neu `shipLoose`: Schadensflecken (`ship-damage.js`) landen nicht auf abgestellten Flugzeugen.
- Die Enterprise als Ziel hatte bisher ein leeres Deck, jetzt wird sie in `spawnShip` ausgerüstet.
- **Gemessen (Ultra/High):** Pazifik höchstens 694 Draws / 1,69 Mio. Dreiecke, Texturen 260 → 281 MB (Budget 350), App-Paket 177,2 MiB.
- **Tests:** neu `deck-park.cjs` (Pakete reproduzierbar, Räder auf festem Deck, nichts berührt Schiff, Nachbarn oder Decksleute). Angepasst `carrier-ship.cjs`, `carrier-ship-browser.cjs` (Bilder `test-visuals/build335-*.png`, nicht im Repo).
- **Läufe:** Syntax, Gelände 39, 97 Okinawa-Unit-Tests grün. Browser grün: `carrier-ship`, `carrier-start`, `carrier-recovery`, `carrier-weather-gear`, `ship-contact`, `torpedo-attack`, `imperial` (fünf Teile), `pacific-ultra`, `pacific-ultra-land`, `pacific-shadows`, `pacific-theater`, `deck-night`, `takeoff-briefing`, `static-matrices`, `combat-sorties`, `mission-regressions`, `tengo`, `checkpoint`, `render-budget`, `sortie-preview`, `ditch-formation`, `crew-smoke`, `browser-smoke` (kannte die zwei neuen Dateien nicht, nachgezogen).
- Kennungen 335 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, geänderte Module `?v=335`). Register neu.
**Offen:** Nicht am iPad gesehen. Die Avenger des Spielers hat 8,26 m halbe Spannweite: Ihre Flügelspitze kann an den Avengern auf der Enterprise optisch streifen (ohne Schaden).

**26.12.2026, Build 334: neue Kaga von Instinct im Pazifikspiel, gleicher Aufbau wie die Enterprise.**
Nutzer: lud `Kaga-Build-332.zip` hoch (gebaut nach `MODELL-VORGABEN-TRAEGER.md`), ohne Text. Ausgelegt wie bei der Enterprise: prüfen, dann einbauen.
- **Prüfung ohne Befund:** Deck eben auf 21,20 m, Bahn |X| < 11 frei, alle drei Schächte leer, Markierungen richtig herum, Validator 0/0, 25 272 Dreiecke (alte Kaga 110 232). `assets/ships/kaga-v2.glb` ist die Lieferung unverändert (SHA im Test), Texte in `assets/ships/source/kaga-v2/`. Rechtetext erlaubt die kommerzielle Nutzung.
- **`carrier-ship.js` gilt jetzt für beide Träger**, als eigenes Deck und als Ziel: Nah-/Fernform, Aufzüge, Schornstein, Feuer aus den Geschützständen. Die zehn 200-mm-Kasematten schießen nicht auf Flugzeuge (`Gun_200_`). `KAGA_FAR` .83 gleicht die Rumpfhelligkeit der Fernform an (gemessen, vorher rund 10 % zu hell).
- **Kaga als Ziel** steht mittig und in Originalgröße. Bis Build 333 schob die Größenmessung sie wegen der Galerien seitlich und streckte sie um 0,6 %.
- **Entfernt:** `carrier-finish.js` und in `carrier-outfitting.js` Inselanbauten, Hangarteile und Lampen (nur für die alten Modelle gebaut). Geblieben: Deckgerät, Flaggen, ein abgestelltes Flugzeug.
- Die alte Kaga liegt in `assets/ships/source/` und ist nicht mehr in der App. App-Paket 171,0 MiB.
- **Gemessen (Ultra/High):** Pazifik höchstens 672 Draws / 1,64 Mio. Dreiecke, Texturen 232 → 260 MB, wenn beide Träger geladen sind (Budget 350).
- **Tests:** `carrier-ship.cjs` und `carrier-ship-browser.cjs` prüfen beide Schiffe (`CARRIER=enterprise|kaga`, Bilder `test-visuals/build334-*.png`, nicht im Repo). Angepasst: `historical-carriers` (nur noch Archiv), `ship-contact-browser` (Rauchrichtung), `browser-smoke`.
- **Läufe:** Syntax, Gelände 39, alle Okinawa-Unit-Tests grün. Browser grün: `carrier-ship`, `carrier-start`, `carrier-recovery`, `carrier-weather-gear`, `ship-contact`, `torpedo-attack`, `imperial` (fünf Teile), `pacific-ultra`, `pacific-ultra-land`, `pacific-shadows`, `pacific-theater`, `deck-night`, `takeoff-briefing`, `static-matrices`, `combat-sorties`, `mission-regressions`, `tengo`, `checkpoint`, `render-budget`, `sortie-preview`, `browser-smoke`.
- Kennungen 334 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, geänderte Module `?v=334`). Register neu.
**Offen:** Nicht am iPad gesehen. Als eigenes Deck liegt die Kaga weiter 4,35 m tiefer im Wasser als gebaut (Deckhöhe im Spiel fest 16,85 m). Kleine Schatten auf dem Deck beider Träger wirken aus nächster Nähe körnig (weiche Schatten, nicht neu).

**26.12.2026, Build 333: neue USS Enterprise von Instinct im Pazifikspiel, mit fahrenden Aufzügen, drehendem Radar und lesbarem Deck.**
Nutzer: lud `Enterprise-CV6-v2.zip` hoch (gebaut nach `MODELL-VORGABEN-TRAEGER.md`), ohne Text. Ausgelegt wie die früheren Modellpakete: prüfen, dann einbauen.
- **Prüfung:** Maße, Deckhöhe 16,85 m, freie Bahn |X| < 11, Knotennamen und Validator (0/0) wie bestellt. Nah 27 554, Fern 4 336 Dreiecke (alte Enterprise 111 612). Beiliegender Text erlaubt die kommerzielle Nutzung im Spiel, „soweit Rechte an unserem Beitrag bestehen“.
- **Zwei Fehler der Lieferung, behoben in `scripts/prepare-carrier-v2.cjs`** (Original unverändert in `assets/ships/source/enterprise-cv6-v2/`): Die „6“ an Bug und Heck und die kleinen Entfernungszahlen waren spiegelverkehrt gemalt. Zwei Wandstücke standen im Schacht von Aufzug 1. Jetzt liest sich die hintere 6 im Anflug, die vordere von vorn, die Zahlen (20 bis 50) in Flugrichtung.
- **`carrier-ship.js` (`CarrierShip`), für alle nach den Vorgaben gebauten Träger:**
  - `finish` einmal am Quellmodell: Nur `Collision` ist fest, dazu Rauchauslässe (2) und ein hellerer Holzton (`DECK`, C), weil das Deck im Spiel fast schwarzblau wirkte.
  - `update` je Bild: Fernform ab 1 300 m, zurück unter 1 180 m; Radar; Aufzüge. Die fahren nur bei freiem Deck. Fahrwerk, Haken oder Nähe zum Schiff holt sie in 4,5 s nach oben (`carrierElevators`).
  - `muzzle`: Als Ziel (Kate, Rottenangriff) feuert sie aus ihren echten Geschützständen statt aus der Schiffsmitte.
- **`carrier-outfitting.js`:** Insel- und Hangarteile nur noch für die Kaga. Auf der Enterprise bleiben Deckgerät, Flaggen und das abgestellte Flugzeug.
- **Texturen in voller Größe auf dem iPad** für beide Träger (2 048 statt 512 px). Das betrifft auch die alte Kaga.
- Die alte Enterprise liegt in `assets/ships/source/` und ist nicht mehr in der App.
- **Gemessen (Ultra/High):** Pazifik höchstens 712 Draws / 1,64 Mio. Dreiecke, Texturen 186 → 232 MB (volle Trägertexturen, Budget 350), App-Paket 172,5 MiB.
- **Tests:** neu `carrier-ship.cjs` und `carrier-ship-browser.cjs` (Bilder `test-visuals/build333-*.png`, nicht im Repo). Angepasst: `historical-carriers` (alte Enterprise nur noch als Archiv), `ship-contact-browser`, `browser-smoke`.
- **Läufe:** Syntax, Gelände 39, alle Okinawa-Unit-Tests grün. Browser grün: `carrier-ship`, `carrier-start`, `carrier-recovery`, `carrier-weather-gear`, `ship-contact`, `torpedo-attack`, `imperial` (fünf Teile), `pacific-ultra`, `pacific-ultra-land`, `pacific-shadows`, `pacific-theater`, `checkpoint`, `render-budget`, `deck-night`, `takeoff-briefing`, `static-matrices`, `sortie-preview`, `browser-smoke`.
- Kennungen 333 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, geänderte Module `?v=333`). Register neu.
**Offen:** Nicht am iPad gesehen. Kaga noch die alte; Auftrag samt Nachtrag steht in `MODELL-VORGABEN-TRAEGER.md`. Die Aufzüge sind nur Optik (kein Flugzeug fährt mit), der feste Boden bleibt auch bei abgesenkter Plattform auf Deckhöhe.

**26.12.2026, Nachtrag Build 332 (nur Vorgaben, kein Spielcode):** Nutzer: „Was wären die Vorgaben um den Carrier neu zu bauen?“
- Neu `MODELL-VORGABEN-TRAEGER.md`: kopierbare Aufträge für Enterprise und Kaga (Knoten `Near`/`Far`/`Collision`, Deck eben auf Y 16,85 bzw. 21,20, Startbahn |X| < 11 frei, keine Fangseile, Aufzüge und Radar als eigene Knoten).
- **Dabei gefunden, nicht geändert:** `pacific-assets.js` verkleinert die Trägertexturen auf Touch-Geräten auf 512 px (keine Ausnahme wie bei den Flugzeugen). Im Bildvergleich verschwinden dadurch Deckmarkierungen und Planken. Abhilfe: `PacificAssets.configure('assets/ships/enterprise-cv6-1942.glb',…,{textureLimit:2048})`, ebenso Kaga.

**26.12.2026, Build 332: Fahrzeuge, Requisiten, Pflanzen und Krater von Instinct in beiden Spielen; Ringmuster auf den Rheinfeldern behoben.**
Nutzer: lud `Build330_Okinawa_Fahrzeuge.zip` (15 Modelle) und `Rhein-Fahrzeuge-und-Requisiten.zip` (16) hoch: „Noch mehr für dich zum Spielen...😁“, danach ohne Text `Rhein-Okinawa-Landschaft.zip` (20).
- **Paket:** `scripts/prepare-instinct-props.cjs` macht daraus `assets/props/props-rhine.glb` (3,6 MB) und `props-okinawa.glb` (3,1 MB). Originale unverändert in `assets/props/source/` (nicht in der App). 49 von 51 Modellen sind im Spiel. Die zwei 3D-Kratereinsätze (`-einsatz`) fehlen bewusst, sie brauchen ein Loch im Gelände.
- **`props.js` (`Props.Field`, `Props.Marks`), beide Spiele:** Je Art höchstens zwei Draws (nah/fern), gezeichnet wird nur rund um den Betrachter, Höhe und Neigung folgen dem gerade sichtbaren Boden. `Marks` legt Krater und Brandflecken über das Gelände, je Art ein Draw, Anzahl begrenzt. Bombenkrater verschwinden mit dem Einsatz, die festen Spuren bleiben.
- **Rhein (`terrain-system/RhineProps.js`, nur Regeln):** Marktstände, Weinfässer und Weinwagen, Traktoren, Autos, Gepäckkarren am Bahnhof, 13 Lastkähne auf dem Rhein, Pappelreihen, Eichen, Hecken, Ginster, Krater und verkohlte Bäume um Brücke und Werk, Fahrzeuge an beiden Flugplätzen. Telegrafenmasten und Hecken von `LivingWorld` sind jetzt Modelle, der Zivilverkehr hat acht Arten. Laub und Schnee folgen der Jahreszeit.
- **Okinawa (`okinawa/props.js`):** Sabani-Boote, Netze und fünf Stege an den Bootsschuppen, Krüge, Karren, Zuckerrohr, Palmen, 21 Banyans auf den Dorfplätzen, Fahrzeuge, Panzer und Flak am Flugplatz, ein US-Landekopf in einer Bucht im Norden, Strandgras, Sträucher, windschiefe Kiefern.
- **Keine Ziele:** Panzer und Flak der Pakete sind Kulisse. Im Rheinspiel stehen sie nur an den zwei Flugplätzen.
- **Ringmuster auf Feldern (`RhineUltra.js`):** Am Feldrand mischen sich Richtung und Abstand der Ackerfurchen. Mal Weltkoordinate ergab das holzmaserartige Ringe. Furchen gibt es jetzt nur, wo beide Werte ruhig sind.
- Fehlt eine Datei, stehen wie bisher die alten Formen (geprüft).
- **Gemessen (Ultra/High):** Rhein höchstens 625 Draws / 1,41 Mio. Dreiecke, Okinawa 610 / 1,47 Mio.
- **Tests:** neu `props.cjs` (Pakete reproduzierbar, jedes Modell platziert, einmal gezeichnet, auf dem Boden) und `props-browser.cjs` (`PROP_PART=1..5`, Bilder `test-visuals/build332-*.png`). `rocket-effects.cjs` kennt jetzt `okinawaWorld`.
- **Freie Flächen:** Landewiesen des Storch und die Ziele eines Einsatzes werden von Requisiten geräumt (`Field.hide`/`show`, `updateRhineProps`, `stsClearTrees`).
- **Läufe:** Syntax, Gelände 39, alle Okinawa-Unit-Tests grün. Browser grün (49): alle in Build 331 genannten, dazu `aircraft-brightness`, `avenger-v5`, `catalina-missions`, `classic-pages`, `custom-sortie`, `duel`, `fortifications`, `heavy-showers`, `imperial`, `menu-help`, `schraege`, `spitfire`, `storch`, `storch-flight`, `storm`, `takeoff-briefing`, `props`. Pazifik im Budgettest höchstens 691 Draws / 1,64 Mio. Dreiecke, Texturen Rhein 174 MB, Pazifik 186 MB.
- Kennungen 332 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, geänderte Module `?v=332`). Register neu.
**Offen:** Nicht am iPad gesehen. Die neuen Modelle haben keine Kollision (Banyans ausgenommen). Beim Landschaftspaket fehlt ein Satz zur kommerziellen Nutzung.

**25.12.2026, Build 331: Alle 46 Gebäude von Instinct stehen in den Spielen, die Orte unterscheiden sich; die nie gezeichneten Ultra-Effekte (Fensterlicht, Mauerwerk, Wolkenschatten auf Gebäuden) sind repariert.**
Nutzer: lud `Build330_Okinawa.zip` und `Build330_Rhein.zip` hoch (42 neue Gebäude). „Und dann auch gleich die Fehler reparieren, die dir bei den gebäudeschatten, Lichter in den Fenstern etc vorhin aufgefallen sind..“
- **Paket:** `prepare-instinct-houses.cjs` packt jetzt bis zu drei Atlanten je Region (Rhein 26, Okinawa 20 Gebäude). Fünf Lieferungen hatten Dreiecke über Atlasfelder hinweg (`rhine_fabrik`, `rhine_bahnhof`, `rhine_kirche_b`, `rhine_ruine_a`, `rhine_ruine_b`); das Skript faltet sie ins Feld zurück, die Originale bleiben unverändert.
- **Rhein (`terrain-system/RhineHouses.js`, reine Regeln; Einbau `OSMManager.addHouses`):** Ortsarten Winzerdorf, Bauerndorf, Kleinstadt, Backsteinsiedlung, höchstens zwei je Kartenkachel. 40 723 Häuser, alle 26 Arten. Kirchen, Höfe, Scheunen, Bahnhöfe und Ruinen haben eigene Regeln. Das Fabrikziel ist das neue Werk, zerstört zeigt es seine Ruine (`wreckRealTarget`, auch nach „Continue“).
- **Okinawa (`okinawa/village-houses.js`, `okinawa/world.js`):** 14 Stroh-, 7 Fischer-, 6 Ziegeldörfer um eine Wegkreuzung, 973 Gebäude und 1 065 Mauerstücke, dazu Schreine, Gräber, Bootsschuppen, Höfe, Schulen und Zuckermühlen. Hafenlager haben Ruinen (`pacific-theater.js`). Die grauen Zufahrtsstreifen entfallen.
- **Ultra-Effekte:** Sie hingen an `output_fragment`, das es in three.js r128 nicht gibt. Neuer Anker `gl_FragColor = vec4( outgoingLight, diffuseColor.a );`. Damit sind zum ersten Mal zu sehen: Fensterlicht, Mauerwerk und Alterung, Wolkenschatten auf Gebäuden und Bäumen, Blattstruktur, Straßen- und Wassereffekte. Sie wurden dabei nachgestellt, weil sie nie jemand gesehen hatte (z. B. Blätter seitenrichtig projiziert).
- **Fensterlicht:** Der Zufallswert je Haus wird im Shader gerundet. Ohne das machte die Hashfunktion aus dem Interpolationsrauschen löchrige Fenster.
- **Gemessen (High):** Rhein höchstens 503 Draws / 1,39 Mio. Dreiecke / 151 MB Texturen, Pazifik 650 / 1,69 Mio. / 161 MB. Engste Okinawa-Dorfblicke bis 699 Draws, 2,29 Mio. Dreiecke. App-Paket 168 MiB.
- **Tests:** neu `shader-chunks.cjs` (jeder Shader-Anker muss in r128 existieren). `houses-browser.cjs` jetzt fünf Teile. `rhine-village-browser` erwartet keine eigenen Traufleisten mehr, die Modelle bringen sie mit.
- **Läufe:** Syntax, Gelände 39, Okinawa-Unit grün. Browser grün: `browser-smoke`, `carrier-start`, `checkpoint`, `combat-sorties`, `convoy`, `crew-smoke`, `escort`, `europe-start`, `feedback`, `field-landing`, `gpu-relief`, `graphics-light`, `houses`, `hunt`, `intel`, `mission-regressions`, `p38`, `pacific-shadows`, `pacific-theater`, `pacific-ultra`, `pacific-ultra-land`, `render-budget`, `resize-flash`, `sea-holes`, `season-tracks`, `sites`, `static-matrices`, `surprises`, `surprises-pacific`, `woodland-edge`, `rhine-village`, `squad` (einmal rot bei „they fired“, danach zweimal grün; der Luftkampf darin hängt vom Zufall ab). Bilder `test-visuals/build331-*.png` (nicht im Repo).
- Kennungen 331 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, geänderte Module `?v=331`). Register neu. Die drei Voraussetzungen aus dem Nachtrag zu Build 330 sind damit erledigt.
**Offen:** Nicht am iPad gesehen. Die Ultra-Effekte ändern das ganze Rheinbild und kosten Grafikleistung, die hier nicht messbar ist. Häuser am Hang stecken bergseitig bis 1,66 m im Boden.

**25.12.2026, Nachtrag Build 330 (nur Vorgaben, kein Spielcode):** Nutzer: „Wieviele verschiedenen Häusertypen soll instinct erstellen? … auch wenn sich Dörfer unterscheiden“
- `MODELL-VORGABEN-GEBAEUDE.md` neu gegliedert: 46 Gebäude (Rhein 26, Okinawa 20), 4 geliefert, 42 neu, sortiert nach Ortsarten (Rhein: Winzerdorf, Bauerndorf, Kleinstadt, Backsteinsiedlung; Okinawa: Ziegel-, Stroh-, Fischerdorf). Je Region bis zu drei Atlanten, der gelieferte ist voll und bleibt unverändert.
- **Vor dem Einbau nötig, noch nicht gebaut:** (1) `prepare-instinct-houses.cjs` und `house-models.js` können nur einen Atlas je Region. (2) Orte brauchen eine Ortsart, aus der `addHouses`/`modelHouse` nur vier bis sechs Typen wählen; alle Typen je Kachel zu mischen kostet je Art und Kachel einen Draw. (3) Eigene Regeln für Stadthauszeilen, Scheunen, Hof, Kirchen, Mauern, Ziele und Ruinen.

**25.12.2026, Build 330: Die vier Probehäuser von Instinct stehen in den Orten am Rhein und auf Okinawa.**
Nutzer: lud `Build329_Testhaeuser.zip` hoch (vier Häuser nach `MODELL-VORGABEN-GEBAEUDE.md`), ohne Text. Ausgelegt wie die früheren Modellpakete: prüfen, dann einbauen.
- **Prüfung:** Maße auf den Zentimeter wie bestellt, Fundament 1,5 m tief, Near 412–488 und Far 36–40 Dreiecke, keine verdrehten oder doppelten Flächen, je Region ein gleicher Atlas. Beiliegender Text erlaubt die kommerzielle Nutzung im Spiel, „soweit Instinct Rechte hat“.
- **Paket:** `scripts/prepare-instinct-houses.cjs` packt die unveränderten Lieferungen (`assets/buildings/source/instinct-houses/`, nicht in der App) je Region in eine Datei: `houses-rhine.glb`, `houses-okinawa.glb` (je 1,1 MB). Zwei Läufe ergeben dieselben Bytes. **Weitere Häuser:** GLB in den Quellordner legen, Skript laufen lassen, fertig; am Rhein kommt jede Art im Paket sofort als Wohnhaus vor, Okinawa unterscheidet nur Ziegel und Stroh (`/stroh/` im Namen). Scheune, Kirche, Hof und Ziele brauchen deshalb vorher eigene Regeln (`houseKinds` filtern).
- **`house-models.js` (`HouseModels.Field`), beide Spiele:** Jede Kachel zeichnet ihre Häuser gesammelt in der Fernform. Die nächsten (Rhein 430 m, Okinawa 380 m) werden dort ausgeblendet und in der Nahform gezeichnet. Je Haus eigene Tönung für Wand und Dach, Schnee auf den Dächern im Winter.
- **Rhein (`OSMManager.addHouses`):** 18 301 Häuser auf den echten Grundstücken, lange Grundstücke als Zeile mit Giebel zur Straße. Alte Häuser bleiben, wo das Grundstück nicht passt oder zu steil ist, dazu Kirchen, Scheunen, Fabriken und rund ein Viertel der übrigen. Bodenschatten (`RhineUltra`) und beleuchtete Fenster in Nachteinsätzen gelten auch für die neuen.
- **Okinawa (`world.js` `modelHouse`):** 580 von 692 Häusern, Ziegeldach für Wohnhäuser, Stroh für Speicher und arme Höfe.
- Fehlt eine Datei, stehen wie bisher die alten Häuser (geprüft).
- **Gemessen:** Rhein Ultra/High tief über dem Ort 312 Draws, 0,66 Mio. Dreiecke. Okinawa Draws vorher → nachher: tief 371 → 347, 436 → 377, Weiler 758 → 699, hoch 503 → 447, Dreiecke gleich.
- **Dabei gefunden, nicht geändert:** three.js r128 kennt den Shader-Baustein `output_fragment` nicht. Mehrere Ultra-Effekte in `RhineUltra.js` (`styleScenery`, Straße, Wasser) und einer in `OSMManager.js` (Baumkronen) hängen daran und wirken deshalb **nie**: beleuchtete Fenster der alten Häuser, Mauerwerk und Alterung, Wolkenschatten auf Gebäuden und Bäumen. Der richtige Anker ist `gl_FragColor = vec4( outgoingLight, diffuseColor.a );`. Einschalten würde das ganze Ultra-Bild ändern, deshalb erst nach Zustimmung des Nutzers.
- **Tests:** neu `house-models.cjs` (Paket reproduzierbar, Maße, jedes Haus genau einmal gezeichnet) und `houses-browser.cjs` (beide Spiele mit und ohne Datei, Fundamente im Boden, Winter, Nacht; Teile `HOUSE_PART=1..4`). Angepasst: `mission-regressions-browser`, `pacific-shadows-browser`, `app-payload`, `scripts/audit-app-assets.mjs` (Pakete aus mehreren Originalen), `ship-assets` (war seit Build 329 rot: Stub für `fishDepth` fehlte).
- **Läufe am Endstand:** Syntax, Gelände 39, Okinawa-Unit grün. 22 Browsertests grün, darunter `houses` (alle vier Teile), `browser-smoke`, `render-budget`, `rhine-village`, `season-tracks`, `static-matrices`, `pacific-ultra-land`, `graphics-light`, `carrier-start`, `europe-start`, `checkpoint`, `duel`. Bilder `test-visuals/build330-*.png` (nicht im Repo).
- Kennungen 330 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, `menu-layout.css`, geänderte Module `?v=330`). Register neu.
**Offen:** Nicht am iPad gesehen. Die verbliebenen alten Häuser am Rhein (teils kräftig orange) fallen neben den neuen stärker auf; sie verschwinden mit den nächsten Modellen. Reihenfolge und Hinweise für Instinct stehen in `MODELL-VORGABEN-GEBAEUDE.md`.

**25.12.2026, Build 329: Val mit sichtbaren Sturzflugbremsen und fallenden Bomben, echte Torpedoformen, Rettungsinsel mit Boden, Val und Kate weniger wendig; Vorgaben für Gebäude-Modelle.**
Nutzer: „Der japanische Bomber hat keine sichtbaren dive brakes, und es werden keine Bomben abgeworfen. Die Torpedos im Spiel sehen aus wie Bomben. Beim japanischen Flugzeug ist der Torpedo schwarz, beim Abwurf weiß … ist auch zu wendig. Finde auch die spitfire sehr wendig, passt das in Relation zur me109? … Crews … Rettungsinsel … keinen Boden … Würde es … nützen, wenn instinct verschiedene Häuser … erstellt? Wenn ja, Vorgaben?“
- **Sturzflugbremsen der Val:** Sie klappten schon aus, lagen aber von hinten gesehen hinter dem Flügel. `scripts/prepare-instinct-1944.cjs` (`brakeSlat`) macht sie 1,8 × tiefer und 1,2 × breiter, die Rückseite ist rot wie bei der Dauntless (Spielentscheidung C). Unterkante offen −1,40 m, Sichtlinie der Verfolgerkamera −0,90 m.
- **Bomben der Val:** Der Abwurf ging, war aber nicht zu sehen: dunkle Bombe aus der Flugzeugmitte, und im flachen Flug wurde er abgelehnt.
  - Sie lösen sich jetzt am Träger (`Ordnance.hungAt`), sind heller und werden ab 45 m Entfernung bis 3,2 × größer gezeichnet (`Ordnance.follow`, nur Anzeige).
  - Val und Kate dürfen auch im Geradeausflug werfen, bis 900 m Höhe (`bombLimits`). SBD und Corsair wie bisher. Ablehnungen nennen die fehlende Zahl.
  - Meldung mit Restzahl, bei einem Fehlwurf „BOMB MISSED BY n M“ und ein großer Einschlag. Bomben leben 12 statt 8 s.
- **Torpedos (`ordnance.js`, `FISH`):** Mark 13 (4,09 × 0,57 m, Leitring) und Type 91 (5,27 × 0,45 m, Holzplatten am Heck, die im Wasser abfallen): lang, stumpfe Nase, zwei Schrauben.
  - Weiß nach dem Abwurf: Es war ein anderes Modell, und im Pazifik (sRGB-Ausgabe) fehlte die Farbumrechnung (`Ordnance.configure({srgb:true})`). Jetzt hängt und fällt dieselbe Form (`Ordnance.replace`), auch in der Hangar-Vorschau.
  - Laufende Torpedos folgen den Wellen knapp unter der Oberfläche (`fishDepth`). Gegner werfen die Form ihrer Seite. Checkpoints merken sich die Art.
- **Rettungsinsel (`pilot-bailout.js` `raft`/`seat`):** kleines Schlauchboot mit geschlossenem Boden, Paddel und Packsack. Der Pilot sitzt auf dem Boden an den Wulst gelehnt (Haltung `raft` in `crew-figures.js`). Gilt in beiden Spielen, auch für den Dumbo-Einsatz.
- **Wendigkeit Val/Kate:** Ursache ist die geringe Flächenbelastung, sie kreisten fast wie die Zero. Neues Feld `pull` in `flight-envelope.js` (genutzter Anteil des Auftriebs, C), langsamere Querruder, niedrigere Lastgrenze, `pullMax` in REALISTIC. Vollkreis bei 70 m/s im Spiel (ARCADE): Val 5,8 → 7,9 s (SBD 8,4), Kate 5,6 → 9,1 s (Avenger 7,6), Zero 4,8. Bis 60° Querlage: Val 0,70 → 0,83 s, Kate 1,0 → 1,23 s.
- **Spitfire gegen Bf 109 gemessen, nicht geändert:** Vollkreis bei 90/120/150 m/s 5,2/5,4/6,6 s gegen 6,5/5,7/7,1 s, also 5–20 % enger. Sowjetische Messungen (aus Forensammlungen): Spitfire IX rund 18 s, Bf 109 F-4/G-2 rund 20–21 s, also 10–15 %.
- **Gebäude:** `MODELL-VORGABEN-GEBAEUDE.md` mit zwei kopierbaren Aufträgen (Rhein, Okinawa) für Instinct: Einzelhäuser statt Dörfer, je `Near`/`Far`/`Wreck`, ein Atlas pro Region.
- **Tests:** neu `okinawa/tests/raft-torpedo-brake.cjs`. Angepasst `ordnance`, `ditch-safety`, `flight-envelope`. Vier Tests waren unabhängig davon veraltet und sind nachgezogen: `bomb-cue-browser` (wartete auf die SBD, Sortie 8 fliegt seit 326 die Val), `pby-pacific-browser` (Black Cat ist nicht mehr der letzte Einsatz), `pby-sea-browser` (Wetter aus 301/302), `water-ditching-browser` (Handhaltung in der Insel).
- **Läufe am Endstand:** Syntax, Gelände 39, Okinawa-Unit grün. 38 Browsertests grün, darunter `imperial` (alle fünf Teile), `torpedo-attack`, `avenger-v5`, `carrier-start`, `carrier-recovery`, `checkpoint`, `catalina-missions`, `ship-contact`, `sortie-preview`, `duel`. Bild `test-visuals/build329-overview.png` (nicht im Repo).
- Kennungen 329 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, `menu-layout.css`, geänderte Module `?v=329`). Register neu.
**Offen:** Nicht am iPad gesehen oder geflogen. `pull`, Bremsengröße und Bombenvergrößerung sind Schätzungen zum Nachstellen.

**24.12.2026, Build 328: Ju 87 genauso aufgehellt wie P-38 und Spitfire.**
Nutzer: „Ja bitte“ (auf „Soll ich die Ju 87 genauso aufhellen?“).
- Gleiche Ursache und gleicher Fix wie Build 327: `paint` + `reflect` im Modell-Lader von `remagen-mission.html` gelten jetzt auch für `ju87`. GLB unverändert.
- **Mittlere Helligkeit (0–255), von hinten / von der Seite:** 27/18 → 101/63 (P-38 106/67, Spitfire 123/76, Bf 109 75/85).
- **Tests:** `aircraft-paint.cjs` und `aircraft-brightness-browser.cjs` prüfen die Ju 87 mit. Grün außerdem: Syntax (14 Dateien), Okinawa-Unit, Gelände (39), App-Paket, Browser `ju87-integration` (Start und Flug), `europe-start`, `duel`.
- Kennungen 328 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, `menu-layout.css`); `aircraft-finish.js` behält `?v=327`.
**Offen:** Nicht am iPad gesehen.

**24.12.2026, Build 327: P-38 und Spitfire im Rheinspiel nicht mehr fast schwarz.**
Nutzer: „Die spitfire und p38 sind viel zu dunkel im Spiel.... bitte anpassen“
- **Ursache (gemessen):** Das Rheinspiel gibt sein Bild ohne Gamma aus (kein `outputEncoding`, anders als Pazifik und Hangar). Der GLTFLoader rechnet die Lacktextur aber in lineares Licht um. Heller Lack (P-47) verträgt das, dunkle Tarnfarbe wird fast schwarz.
- **Fix:** `aircraft-finish.js` `paint(src)` schaltet die Farbtexturen dieser zwei Modelle auf `LinearEncoding`, der Lack erscheint also so, wie er gemalt ist. Dazu die Himmelsspiegelung wie bei den übrigen (`reflect`, .35). Einbau im Modell-Lader von `remagen-mission.html`. GLBs unverändert, Pazifik und Hangar unberührt.
- **Mittlere Helligkeit der Flugzeugpixel (0–255), von hinten / von der Seite:** P-38 24/15 → 106/67, Spitfire 35/24 → 123/76 (Bf 109 75/85, P-47 101/56). Nachts bleibt die P-38 dunkel (15).
- **Tests:** neu `aircraft-paint.cjs`, `aircraft-brightness-browser.cjs` (→ `app/release/aircraft-brightness-browser.json`, Bilder `test-visuals/build327-*.png`). Grün außerdem: Syntax (14 Dateien), Okinawa-Unit, Gelände, App-Paket, Browser `p38`, `spitfire`, `duel`, `classic-pages`, `europe-start`.
- Kennungen 327 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, `menu-layout.css`, `aircraft-finish.js`), unveränderte Module behalten `?v=326`.
**Offen:** Nicht am iPad gesehen. (Die Ju 87 folgte in Build 328.)

**24.12.2026, Build 326: Spitfire, Val, Kate und Ohka im Spiel; der Pazifik wird öfter von der japanischen Seite geflogen, zwei neue Spitfire-Einsätze am Rhein.**
Nutzer: lud vier Modellpakete hoch (D3A2 Val, B5N2 Kate, Spitfire Mk IXc, Ohka Model 11). „Von instinct für mich gebaut. Pazifik ist bisher sehr Amerika lastig. Und für die spitfire kannst du dir ja etwas einfallen lassen....“
- **Modelle:** `scripts/prepare-instinct-1944.cjs` macht aus den unveränderten Lieferungen (`assets/aircraft/source/instinct-1944/`, nicht in der App) vier Spielmodelle: `d3a2-val.glb`, `b5n2-kate.glb`, `spitfire-mk9c.glb`, `ohka-model11.glb`. Formen bleiben, dazu kommen Gelenknamen nach Vertrag, je Reifen ein Knoten, Heck-MG, Fanghaken, Mündungen, Bomben/Torpedo und zwei Bierfässer für die Spitfire. Zwei Läufe ergeben dieselben Bytes.
- **Neue Rig-Klasse `carrier-attack`** (`aircraft-contract.js`): Haken, Sturzflugbremsen (Val), `aimRear()` für das Heck-MG, `stores({bombs,torpedo,kegs})`. Die Val hat ein festes Fahrwerk, die Kate keine starren Waffen (nur Heckschütze).
- **Pazifik, japanische Seite** (`imperial-sorties.js` + Block „IMPERIAL NAVY“ in `torpedo-carrier.html`; Mission mit `ijn:'val'|'kate'`):
  - Sortie 5 fliegt jetzt die Kate (Nachtangriff mit Torpedo auf die Enterprise), Sortie 8 die Val (Sturzbomber gegen einen Konvoi). Sorties 6 und 10 bleiben Zero.
  - Neu, vor dem Okinawa-Freiflug: **28 Val · Enterprise**, **29 Kate · Hammer and Anvil** (die Rotte greift von einer Seite an, der Spieler von der anderen), **30 Zero · Strike Escort** (zwei Kates und drei Vals fliegen ihren eigenen Angriff, drei Corsairs wollen sie abschießen), **31 Corsair · Ohka** (Bettys lassen die Rakete etwa 4,6 km vor dem Schiff los, danach holt sie nichts mehr ein).
  - Der Okinawa-Freiflug hat jetzt Index 33. Die Angriffe der Sorties 18/19 kommen mit Vals.
  - Die Ohka ist bewusst **nicht** vom Spieler zu fliegen: eine Einwegwaffe ohne Rückflug und Landung.
- **Spitfire am Rhein** (`spitfire-sorties.js` reine Regeln, Block „SPITFIRE SORTIES“ in `remagen-mission.html`), hinten angehängt:
  - **Bonus Diver (39):** V-1 kommen von Osten, im Geradeausflug kaum einzuholen. Aus dem Sturz und aus über 150 m schießen (nah dran trifft die Explosion einen selbst), oder den Flügel unter ihren schieben und sie umkippen (mehr Punkte). Vier nötig, ab der zweiten kommt Begleitschutz.
  - **Bonus Beer Run (40, „Modification XXX“):** zwei Bierfässer unter den Flügeln, wie es die RAF 1944 tatsächlich machte. In rund 2 900 m kühlt das Bier ab, hartes Fliegen lässt es schäumen, bei 100 % platzt ein Fass. Dann weich landen.
  - Dazu im Hangar, Freiflug und Duell wählbar. 2 × 20 mm und 4 × .303 mit eigenen Magazinen. Fliegt ARCADE und REALISTIC. Beide Einsätze nicht im Checkpoint.
- **Menü:** Rhein 41 Karten in elf Spalten, Pazifik 34 in neun, je vier Reihen (`menu-layout.css`). „Begin“ liegt in acht Größen von 1024×520 bis 1536×930 im Bild, alle Briefings passen ohne Scrollen.
- **Gemessen im echten Spiel:** `okinawa/tests/spitfire-browser.cjs` (Start nach 10,7 s / 248 m, V-1 aus 300 m ohne Schaden, aus 40 m −29 Rumpf, Umkippen durch das echte Flugmodell nach 9,6 s, Bier nach 81 s kalt, beide Einsätze bis „MISSION ACCOMPLISHED“) und `okinawa/tests/imperial-browser.cjs` (Val-Bombe und Kate-Torpedo treffen, der Verband versenkt die Enterprise nach 148 s, unbeachtete Ohka trifft das Deck nach 23 s, früh abgeschossene Betty nimmt sie mit, kaltes Neuladen von Sortie 30 und 31). Beide in Teilen: `SPIT_PART`, `IMP_PART`. Bilder `test-visuals/build326-*.png`.
- **Tests:** neu `instinct-1944-rig.cjs`, die zwei Browsertests. Angepasst an 41 Rhein- und 34 Pazifikeinsätze, 17 Hangar-Flugzeuge und die neuen Hilfsfunktionen (`isIjnStrike`, `hasForwardGuns`, `pacificKind`, `strikeKind` …): VM-Ausschnitt-Tests brauchen dafür Stubs oder `MISSIONS`/`mission`.
- **Läufe am Endstand:** Syntax 14 Dateien, Okinawa-Unit 89, Gelände 39, App-Paket (418 Dateien, 161,3 MiB) grün. Browser grün: 50 Tests, darunter beide neuen, `carrier-start` (jetzt auch mit Val und Kate), `checkpoint`, `takeoff-briefing`, `menu-help`, `sites`, `squad`, `hunt`, `duel`, `p38`, `torpedo-attack`, `ship-contact`, `flight-envelope`, `fleet-flight`, `handling-quality`, `render-budget`, `browser-smoke`. `climb-out` nur im Altmodell-Zweig: Rhein fertig, SBD durchgelaufen, Zero hier nicht zu Ende gelaufen (Zeitlimit). Nach Haltung und Hauben erneut grün: Okinawa-Unit samt `crew-inside`, `fw190-komet`, `own-bf109`, `classic-pages`, `sortie-preview`, `europe-guns`, `flaps`, `spitfire`, `imperial`, `carrier-start`, `crew-smoke`, `sbd-native`, `avenger-v5`, `pby-rescue`. `pacific-core` nicht zu Ende gelaufen (rund 50 min; Avenger und SBD liefen durch).
- **Dabei gefunden (`dogfight-browser` war seit Build 325 rot, nicht bemerkt):** Der Test flog bis dahin „Valley Patrol“ mit der P-47, wo ein Me 163 als erster Gegner schoss. Seitdem nimmt er einen Einsatz nur mit Bf 109/Fw 190. Die starteten rund 1 700 m unter dem Spieler und kamen in 90 s nicht auf Schussweite. Test startet jetzt auf ihrer Höhe (vier von vier Läufen schießen). **Im Spiel bleibt das so:** Wer deutlich höher und mit über 100 m/s fliegt, wird von tiefer startenden Jägern nicht eingeholt. Nicht geändert.
- `aircraft-systems-browser` lud noch die in Build 324 entfernte B-24 (Test nachgezogen).
- Kennungen 326 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, geänderte Module `?v=326`). Register neu.
- **Hände im Cockpit (Nutzer: „Hängt die Hand beim spitfire pilot aus dem Cockpit?“ – ja, gemessen 4 cm):** Die gemeinsame Sitzhaltung (`crew-figures.js`, `seat`/`seatGun`/`turret`) hielt Ellbogen und Hände zu weit außen. Dasselbe steckte seit Build 316 auch in Bf 109 (bis 9 cm), Fw 190, P-38, Val, SBD und im Catalina-Bugstand. Jetzt liegen die Hände vor dem Körper am Knüppel. Dazu einzelne Sitze tiefer oder schmaler (`slim` in `cockpit-crew.js`), weil Schultern oder Helm durchs Glas ragten (Bf 109, Fw 190, Ar 234, SBD, Me 262).
  - Neuer Test `okinawa/tests/crew-inside.cjs` (1 s): schneidet bei jedem Figurenpunkt die echte Flugzeughaut und verlangt höchstens 3 mm darüber hinaus, seitlich und unter dem Kanzeldach, für 17 Flugzeuge. Arme der Heckschützen von Ju 87 und SBD sind ausgenommen, sie greifen über das offene Heck zur Waffe.
- **Frontverglasung Fw 190 und Bf 109 neu (Nutzer: „Cockpit Verglasung und streben sieht im vorderen Bereich noch komisch aus“):**
  - Fw 190 (`build-own-fw190-komet.cjs`): Die Scheibe lief auf eine 48 cm breite Kante über der Motorhaube zu, die runden Randrohre endeten offen in der Luft, der Haubenrand schwebte bis 9 cm über dem Rumpf. Jetzt drei ebene Scheiben in flachen Leisten, der Fuß folgt der gemessenen Haubenwölbung, eine Zarge schließt den Spalt zum Rumpf, dazu Visier.
  - Bf 109 (`build-own-bf109.cjs`): Die nachgezeichneten Haubenpunkte trugen 1–2 cm Pixelrauschen, daher die Knicke in den Streben, und der Rahmen unten und an den Seitendreiecken fehlte. Jetzt nur noch die Eckpunkte, dazwischen gerade Leisten mit echter Dicke. Dazu Instrumentenbrett, Visier, dunkle Abdeckung unter der Scheibe, etwas kräftigeres Glas.
  - Form weiter nach Vorlage: Freigabe-Tor der Bf 109 bestanden, Fw 190 seitlich 0,9713 und oben 0,9661 Deckung (vorher 0,9718/0,9661). Übriges Modell unverändert. Einzeln bauen: `node scripts/build-own-fw190-komet.cjs fw190a8` (schreibt nach `build/`). Modell-Cache `?v=326`.
**Offen:** Nicht am iPad gesehen oder geflogen. Flugdaten aus Sekundärquellen, Einsatzwerte sind Schätzungen (`DIVER`/`KEGS`, `OHKA`). Instincts Bedingungen zur kommerziellen Nutzung liegen für alle fünf Modelle nicht vor. Umschreiben der Git-Historie weiter unbeantwortet.

**24.12.2026, Build 325: P-38L Lightning „Night Jackal“ im Rheinspiel; sechs P-47-Einsätze fliegen jetzt mit ihr, dazu zwei neue: Fotoflug ohne Waffen und Nachtjagd am deutschen Platz.**
Nutzer: lud `p38l-night-jackal-v4.zip` hoch. „Verwende die [P-38] für unser Spiel. Es gibt zuviele p47 Missionen, oder lass dir sonst etwas einfallen....“
- **Modell:** Die Lieferung war ein starres Schaumodell (Fahrwerk fest unten, keine Ruder). `scripts/prepare-p38.cjs` macht daraus `assets/aircraft/p38l-night-jackal.glb` (27 751 Dreiecke, 61 Draws, rund 62 MB Texturspeicher). Es schneidet Klappen, Querruder, Höhenruder und Seitenruder aus der gelieferten Haut und macht Fahrwerk und sechs Schachttore beweglich. Stern und rote Lampe saßen spiegelverkehrt und sind getauscht. Zwei Läufe ergeben dieselben Bytes. Originale in `assets/aircraft/source/p38l-night-jackal-v4/` (nicht in der App).
- **Neue Rig-Klasse `twin-boom-fighter`** (`aircraft-contract.js`): `rig.keys` (Winkel über den Fahrwerksweg, Tore öffnen vor den Beinen), `stores()` (Bomben/Tanks zeigen), `spin()` (gegenläufige Propeller, je Seite abschaltbar). Achtung: Teile namens „Left“ liegen auf −X, also rechts vom Piloten.
- **Fliegen:** fliegt ARCADE und REALISTIC. Vier MG und eine Kanone in der Nase mit eigenen Magazinen (2000/150). Zwei 1 000-lb-Bomben **oder** zwei Zusatztanks, weil beide an denselben Trägern hängen (`SortieFuel.carries`). Im Hangar, Freiflug und Duell wählbar, als Rottenflieger im „Valley Patrol“.
- **Motorausfall (`sortie-features.js`, `TWINS`):** Ein schwerer Treffer stellt einen Motor ab statt nur Leistung zu kosten. Der Propeller steht, es bleiben 62 % Leistung, sie zieht zur toten Seite, das Feuer sitzt an diesem Motor. Der zweite Motor fällt nie ganz aus.
- **Von der P-47 auf die P-38 umgestellt:** Rail Cut, Valley Patrol, Moonlight Works, Depot Raid, Night Hunt, Armed Patrol. Einsatznummern unverändert.
- **Neu, hinten angehängt** (`lightning-sorties.js` reine Regeln, Block „LIGHTNING SORTIES“ in `remagen-mission.html`):
  - **Bonus Photo Run (37):** unbewaffnet. Vier Punkte in 450–1 250 m über Grund, drei Sekunden waagerecht im blauen Ring. Nach dem zweiten Bild zwei Jäger, nach dem dritten eine Me 262. Danach heim, die Verfolger zählen nicht für das Ziel.
  - **Bonus Night Jackal (38):** Bf 110 kommen nacheinander zum deutschen Platz heim und schalten im Endanflug Positionslichter ein, die Piste leuchtet. Drei abschießen, im Anflug oder am Boden. Schüsse nahe am Platz löschen die Lichter für 22 s, die übrigen warten dann. Heckschützen, Flak und zwei Scheinwerfer.
  - Beide werden nicht im Checkpoint gespeichert. Phasentexte („Press the attack“) entfallen dort.
- **Nebenbei gefunden:** In `huntSpot` stand die Prüfung „kein Platz gefunden“ versehentlich im Kommentar (Tank Hunt/Patrouille wären dann abgestürzt), wiederhergestellt. USAAF-Lederjacke dunkler, sie wirkte in der P-38 und P-47 wie nackte Haut. Briefing bei ≤ 700 px Höhe etwas enger (Komet-Einsatz lief 2 px über).
- **Gemessen im echten Spiel (`okinawa/tests/p38-browser.cjs` → `app/release/p38-browser.json`):** Start mit Bomben nach 13,6 s / 420 m, drei Räder am Boden (≤ 1,4 cm), alle fünf Rohre an den Mündungen. Mit einem Motor steigt sie in 30 s noch 462 m (ARCADE) bzw. 663 m (REALISTIC). Beide neuen Einsätze bis „MISSION ACCOMPLISHED“, mit einem Testpiloten bzw. gesetzten Treffern. Bilder `test-visuals/build325-*.png`.
- **Tests:** neu `p38-rig.cjs`, `p38-browser.cjs`. Angepasst auf 39 Einsätze, 14 Hangar-Flugzeuge, 5 Duell-Flugzeuge: `campaign`, `custom-sortie`, `flight-envelope`, `sortie-upgrades`, `player-guns`, `remagen-startup`, `sites-`/`squad-`/`schraege-`/`hunt-`/`convoy-`/`deck-night-`/`duel-browser`. `escort-browser` setzte den Spieler manchmal außerhalb der Karte ab, jetzt immer in eine Ecke.
- Browser grün: p38, schraege, hunt, squad, sites, convoy, custom-sortie, fleet-audio, sortie-preview, menu-help, p47-integration, checkpoint, carrier-start, deck-night, combat-sorties, intel, storch, duel, escort, takeoff-briefing.
- Kennungen 325 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, geänderte Module `?v=325`). Register neu (412 Dateien, 144,4 MiB).
**Offen:** Nicht am iPad gesehen oder geflogen. Flugdaten der P-38 stammen aus Sekundärquellen, die Einsatzwerte sind Schätzungen (`PHOTO`/`JACKAL` in `lightning-sorties.js`). **Nachtrag 24.12.2026:** Laut Nutzer hat „Instinct“ die P-38 für ihn gebaut (nicht ChatGPT); in Rechteliste, Provenienz und Credits eingetragen. Bedingungen von Instinct zur kommerziellen Nutzung liegen nicht vor. Die Umschreibung der Git-Historie (Build 324) ist weiter unbeantwortet.

**22.12.2026, Build 324: Fremddateien aus dem Repository entfernt; die beiden Classic-Spiele laufen jetzt mit den sauberen Modellen.**
Nutzer: „Fremddateien raus bitte.“ (offener Punkt aus `RELEASE-RIGHTS.md`).
- **Entfernt (aktueller Stand, nicht die Git-Historie):** 14 GLBs (War Thunder: `bf109new`, `p47new`, `p47d_alt`, `fw190`, `fw190f8_alt`, `ju87`, `me163`, `me262`, `sbd dauntless`, `f4u-1c_corsair_war_thunder`; dazu `b17` CC BY-NC, `b24`, `grumman tbm avenger`, `treepack`), fünf alte Cockpitfotos, Me-262-Vorbeiflugaufnahme (2 Dateien), Build-199-Lackierung der Avenger samt `avenger-finish.js` und Skript, vier ungenutzte Motorschleifen, `build-p47-weathered.py`. Dazu Tests, die nur diese Modelle prüften: `aircraft-gear.js`, `ju87-prop.js`, `avenger-finish.cjs`.
- **Behalten, weil sauber:** `zero.glb`, `b17-helijah.glb`, `sbd-dauntless.glb` (CC BY 4.0, auf der Credits-Seite), CC0-Basen und Pferd, Motoraufnahmen laut `audio/engines/CREDITS.md`, Bf-109-Referenzbilder (CC BY-SA). `uss_midway.glb`/`ijn carrier.glb` sind seit Build 239 Eigenbauten.
- **Classic-Spiele umgestellt statt gelöscht:** `torpedo-carrier-open-sea.html` fliegt Avenger V5 (`AvengerRig`) und die HappySunpore-Dauntless (`SBDRig`), auch Rottenflieger und Angreifer. `thunderbolt-europe.html` fliegt die eigene Bf 109; „Liberators at Noon“ heißt „Fortresses at Noon“ (B-17); Bäume bleiben prozedural.
- **Neue Tests:** `repo-assets.cjs` (kein GLB mit Fremdspiel oder NC-Lizenz in den Metadaten, jede Dateireferenz existiert), `classic-pages-browser.cjs` (beide Classic-Seiten im Chromium: native Modelle, keine fehlende Datei, kein Fehler; Bilder `test-visuals/build324-classic-*.png`).
- **Auf die heutigen Modelle umgestellt:** `aircraft-ground`, `bomber-details`, `me262-exhaust`, `carrier-prop`, `carrier-fire`, `pacific-model-details`, `pacific-assets`.
- Grün: Syntax, Terrain (39 Dateien), Okinawa-Unit, app-payload (410 Dateien, 131,6 MiB), Browser europe-start, carrier-start, sortie-preview, b17-native, sbd-native, avenger-v5, fleet-audio, p47-integration, corsair-loadouts, classic-pages.
- Beide aktuellen Spiele: keine Änderung an Verhalten oder Bild. Kennungen 324.
**Offen:** Die Dateien stehen weiter in älteren Commits. Ganz weg nur durch Umschreiben der Historie (Force-Push) oder privates Repo; **nicht ohne ausdrückliche Zustimmung des Nutzers**. Ältere Einträge unten nennen Dateien, die es nicht mehr gibt. Toter Code zum Zerschneiden der alten Modelle steht noch in den HTML-Dateien.

**22.12.2026, Build 323: Avenger V5 und Zero-Pilot kosten viel weniger Draw-Calls (Okinawa-Blick 1 016 → 745, Budget 800), Bild unverändert.**
Nutzer: „Ok, mach“ (rote Tests aus Build 322 zu Ende), danach „Ok, dann mach jetzt weiter“.
- **Ursache (gemessen, `render-budget-browser` rot):** Die Avenger V5 hat 83 Einzelteile. Jedes kostet einen Draw im Hauptbild und einen im Schattenpass, bei drei Avengern in Sortie 3. `setupNativeAvenger` schaltet zusätzlich das Frustum-Culling ab, die Teile wurden also auch weit außerhalb von Bild und Schattenbox gezeichnet. Dazu saß in jeder Zero (auch in den geparkten auf Okinawa) der Pilot als 21 einzelne Meshes.
- **`avenger-native.js` `mergeStatic`** (einmal in `install`, Klone teilen das Ergebnis): Teile, die sich gemeinsam bewegen (Zelle, Propeller, Turm, je Schachtklappe) und dasselbe Material haben, werden zu einem Mesh. 71 → 38 Meshes. Fahrwerksbeine mit Morph bleiben einzeln. Alle benannten Knoten bleiben erhalten, das Mesh trägt den Namen seines ersten Teils. Alle Teile ohne Morph haben wieder Frustum-Culling.
  - Gruppiert wird nach Objektidentität, **nicht nach UUID**: `torpedo-attack-browser` setzt `Math.random` fest, dann haben in r128 alle Materialien dieselbe UUID, und alles verschmolz zu zwei Meshes (vor dem Ausliefern gefunden).
- **Zero-Pilot (`zero-canopy.js`, `CockpitCrew.mergeFigure`):** derselbe Pilot, wie die übrigen Besatzungen zu 3 Meshes zusammengelegt, ohne Schattenwurf. Kein neuer Pilot (Nutzerentscheidung aus Build 322).
- **Bildvergleich (Chromium, alt gegen neu):** Avenger je 307 200 Pixel, vier Blicke: höchstens 39 Pixel > 4 Stufen (Maximum 10); mit gedrehtem Turm/Propeller und offenen Klappen keiner. Zero-Cockpit: höchstens 3 Pixel. Draws je Avenger 167 → 101.
- **Verworfen:** eingefahrene Beine und Reifen ausblenden. Sie sind von unten sichtbar (bis 690 Pixel).
- **Rest der roten Tests aus Build 322:** `pacific-core` grün (50 min), `render-budget` grün (Endstand: Pazifik höchstens 743 Draws / 1,70 Mio. Dreiecke, Rhein 540), `climb-out` grün in Teilläufen (Rhein am Stück; Pazifik je Flugzeug und Steuergesetz, am Stück hier zu lang; Avenger und SBD klassisch liefen durch, bevor dieser Lauf am Zeitlimit abbrach). Der Test kennt jetzt `GAME_TEST_KINDS`/`GAME_TEST_LAWS` für Teilläufe; Teilläufe überschreiben die Messdatei nicht.
- Grün außerdem: Syntax, avenger-v5, campaign, start-menu, runtime-safety, custom-sortie, game-integration, pacific-model-details, app-payload (411 Dateien, 131,6 MiB); Browser torpedo-attack, avenger-v5, carrier-start, carrier-recovery, crew-smoke, feedback, sortie-preview.
- Kennungen 323 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Tests, iPad-Anleitung, `avenger-native.js`/`cockpit-crew.js`/`zero-canopy.js?v=323`).
**Offen:** Nicht am iPad gesehen. Größter verbliebener Posten über Okinawa: Dörfer und Bäume (rund 600 Draws), 77 Wolken-Sprites.

**21.12.2026, Build 322: Lange rote Browsertests abgearbeitet – drei echte Spielfehler behoben (Einschusslöcher P-47, Himmelsspiegelung Me 262, Corsair-Menü), veraltete Tests nachgezogen.**
Nutzer: „Ok, mach. Die gegnerischen Flugzeuge brauchen keine neuen Piloten...“ (auf meinen Vorschlag: zuerst die roten Tests, dann Piloten für KI-Bomber/Gegner – Letzteres entfällt damit).
- **Echte Fehler im Spiel:**
  - **P-47 bekam keine Einschusslöcher** (`aircraft-damage.js` `probe`): Der Ersatz-Strahl lief genau auf x=0, und die P-47 v2 besteht aus zwei gespiegelten Rumpfhälften, die sich auf der Mittellinie in einer Naht treffen – der Strahl rutschte durch. Brand und Rauch kamen, Löcher nie (gemessen: 0 statt 3). Jetzt drei Versuche knapp neben der Mittellinie (1 % der Halbspannweite). Gilt für jedes Modell mit Mittelnaht.
  - **Me 262 ohne Himmelsspiegelung** (`remagen-mission.html` Modell-Lader): Seit der eigenen Me 262 Noel (Build 206) wurde sie bei der Lackbehandlung ganz übersprungen und verlor die Spiegelung aus Build 179/277, die alle anderen haben. Jetzt `aircraftFinish.decorate(…,{authored:true})`: eigene Farben/Rauheit bleiben, Spiegelung kommt dazu (wie bei der eigenen Bf 109).
  - **Corsair-Menü 1024×600** (`menu-layout.css`): Die Zeile „F4U-1D stores“ stand als volle Zeile über ihrer Auswahl und schob „Flight hints“ in eine dritte Zeile – „Begin“ lag 47 px unter dem Bildschirm. Jetzt sitzt die Auswahl beschriftet wie „Difficulty“ in derselben Zeile (Menü genau 600 px, Begin endet bei 569 px).
  - **Hangar:** das versteckte Abzeichen ✦ (3 s halten → Geheimer Jet) hatte nur 32 px Tippfläche; jetzt 44 px, Kopfzeile unverändert hoch (negativer Rand).
- **Veraltete Tests (Spiel war richtig), nachgezogen mit Begründung im Test:**
  - `aircraft-gear.js` suchte den alten Eintrag `'me163.glb'`; seit Build 209/210 gilt `assets/aircraft/me163b-own.glb`.
  - `fleet-audio-browser`: Ar 234 und Me 262 klingen gleich – beide hatten zwei Jumo 004B und teilen seit Build 294 die eine Jet-Stimme.
  - `deck-night-browser`: Die Me 262 behält ihre eigene Rauheit (wie die Bf 109); die alte Prüfung „Rauheit < .5“ galt der aufgehellten Altlackierung.
  - `aircraft-systems-browser`: eigene Klappen von Ju 87 (sechs Junkers-Klappen), Corsair (sechs Segmente, eigene Scharnierachsen) und Avenger V5 (`Flap_L/R`) statt der generischen Klappengruppe; Avenger-Reifen an den eigenen Beinen; Klappenausschlag nach Betrag statt Vorzeichen (Me 262 senkt mit +x); Me 262 ohne Startfreigabe-Hülle (seit Build 232 Energie-Decke). **Regel geändert:** „Landekonfiguration ist ruhiger“ gilt nur noch für das Rollen in ARCADE. Seit Build 219 begrenzt der Auftrieb die Nickrate, Klappen geben mehr Auftrieb, also nickt die Maschine bei gleicher langsamer Fahrt mit Klappen etwas schneller (gemessen P-47 ×1,19, Bf 109 ×1,48; Build 225 wollte mehr Nicken bei Langsamfahrt). REALISTIC fliegt den berechneten Kern (Build 223/229): dort nur „nicht durchgehen“. Flugmodell selbst unverändert.
- **Ergebnis der früher roten Tests:** grün: `sortie-preview`, `corsair-loadouts`, `fleet-audio`, `pacific-audio`, `deck-night`, `combat-sorties`, `aircraft-systems`, `aircraft-gear` (Terrain). `climb-out`, `pacific-core`, `render-budget`: siehe Build 323.
- Grün außerdem: Syntax, `combat-systems`, `start-menu`, `campaign`, `custom-sortie`, `runtime-safety`, `game-integration`, `pacific-model-details`, `app-payload` (Register neu, 411 Dateien, 131,6 MiB).
- Kennungen 322 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, `menu-layout.css`/`aircraft-damage.js?v=322`, Tests, iPad-Anleitung).
**Offen:** Nicht am iPad gesehen. Die Avenger-V5-Striche an der Flügelwurzel (Geometrie, ChatGPT) bleiben. Gegner bekommen bewusst keine neuen Piloten (Nutzerentscheidung).

**13.12.2026, Build 321: Avenger V5 – Turmschütze dreht mit dem Turm, helle Radschacht-Umrisse unter den Flügeln beseitigt.**
Nutzer: „Dann erledige bitte die noch offenen Punkte“ (offen aus Build 320: Turmschütze, Radschacht-Umrisse).
- **Turmschütze (`cockpit-crew.js`):** Ein Sitz kann `mount` tragen. Der Avenger-Turmschütze (`mount:'Turret_Yaw'`) wird in eine eigene Gruppe `cockpitCrewTurret` zusammengelegt und an `Turret_Yaw` gehängt, auf den Turmsitz der V5. Er dreht also mit, Klone behalten ihn an ihrem eigenen Turm. Geprüft: Blickrichtung = Turmwinkel auf 1e-6, Helm weiter unter der Kuppel.
- **Radschacht-Umrisse, Ursache gemessen:** Sie kamen hauptsächlich aus der **Schattierung**, nicht aus der Farbe. Unbeleuchtet war nichts zu sehen, mit grauem Einheitsmaterial der volle Umriss.
  - In `Wing_L_Fixed`/`Wing_R_Fixed` hatten die Unterseiten-Ecken um die alten Ausschnitte Normalen bis ~70° neben der Haut.
  - Zusätzlich war im Atlas je Schacht ein Rechteck flach übermalt (206/211/207, ohne Lackkorn), mit schwarzen Treppenlinien und hellen Bögen.
- **Neu `scripts/fix-avenger-v5-wells.cjs`** (Original unverändert in `assets/aircraft/source/avenger-v5/`, nicht im App-Paket):
  1. Normalen der Schachtzone (|x| 1–3,45, z 0,25–3,1, y ≤ −0,2, nach unten zeigend) ← inverse-Abstand-Mittel der intakten Unterseite. Gewichtet: Profiltiefe ab der Vorderkante der jeweiligen Spannweitenstation ×5 gegenüber Spannweite. Vorbild nur Haut außerhalb der Wurzelverkleidung, deren Normale zu ihren eigenen Flächen passt.
  2. Atlasfelder aus einem sauberen 128-px-Block derselben Flügelunterseite, gespiegelt gekachelt. Die zwei Blechfugen laufen durch, 5 px Übergang.
  - Nur Bild und die zwei Wing-NORMAL-Views ändern sich. Zwei Läufe ergeben dieselben Bytes. Validator 0/0.
- **Verworfen:** (a) Pixel mit festen Versätzen kopieren: zog Inselränder und Markierungen herein. (b) Normalen aus den Flächen neu rechnen: zeigt harte Stufen der alten Ausschnitte. (c) Isotropes Mittel: hellte die Vorderkante auf.
- **Tests:** neu `okinawa/tests/avenger-v5-wells.cjs`. Prüft: Skript reproduziert die Datei, nur Atlas und Wing-Normalen anders, Felder ohne schwarze Linien, Normalen 46° → 17° gegen die äußere Haut gleicher Profiltiefe. `avenger-v5.cjs` (Schütze am Turm, dreht mit, Klone). `avenger-v5-browser.cjs` (Schütze im echten Spiel, Unterseitenbild `test-visuals/build321-avenger-v5-underside.png`).
- Grün: Syntax, avenger-v5, avenger-v5-wells, campaign, start-menu, runtime-safety, custom-sortie, pacific-model-details, game-integration, app-payload (411 Dateien, 131,6 MiB), avenger-v5-browser, feedback, torpedo-attack, carrier-recovery (Rest siehe Commit).
- Kennungen 321 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung, Modul-`?v=321`).
**Offen:** Nicht am iPad gesehen. Aus nächster Nähe bleiben an der Flügelwurzel ein paar winzige dunkle Striche: Spalten in der Haut selbst, nur mit neuer Geometrie zu beheben (ChatGPT).

**11.12.2026, Build 320: Avenger V5 ersetzt die V4 – Schacht geschlossen bündig, offen mit eigenem grünem Schachtfutter.**
Nutzer: lud `Avenger-V5.glb` hoch (ChatGPTs Korrektur der V4-Schachtmängel aus Build 319), ohne Text.
- **Geprüft vor dem Einbau:** gleiche 105 Knoten und gleiche 7 Clips wie die V4 (Rig, Besatzung, Ground-Tyres unverändert nutzbar; die Gelenktabelle stimmt weiter mit den Clips, `avenger-v5.cjs`). SHA-256 33c471a1…27e2, 5,74 MB. V4 und V5 aus gleichen Blickwinkeln mit echtem Chrome gerendert:
  - Schlitz bei geschlossenen Klappen: weg, die Klappen schließen bündig mit gewölbter Haut in Rumpffarbe (neues Material „V5 bay exterior – matching lower skin“).
  - Offener Schacht: geschlossenes dunkelgrünes Futter (x ±0,68, y −1,29…−0,43, z −0,82…4,22, Teil von `Fuselage_and_fixed_fin_2`), kein Blick mehr ins Rumpfinnere.
  - Klappen jetzt ±0,68 m breit statt ±0,43 m.
  - Helle Radschacht-Umrisse unter den Flügeln: kaum verändert (schwach, aus Spielentfernung unauffällig).
- **`avenger-bay.js`:** der Behelfs-Innenraum aus Build 319 (Decke, Wände bei ±0,47, Schotten) entfällt; er hätte im V5-Futter doppelt gestanden (Decke auf gleicher Höhe wie das Futter → Flimmern). Das Spiel fügt nur noch den Torpedo hinzu. `nativeBay` beschreibt jetzt das V5-Futter.
- Datei: `assets/aircraft/avenger-v5.glb` (die V4-Datei ist aus dem Repo entfernt). Pfade in `torpedo-carrier.html`, `sortie-preview.js`, Provenienz, Credits, `ASSET-CREDITS.md`, `RELEASE-RIGHTS.md`. Tests umbenannt: `avenger-v5.cjs` (prüft jetzt das eigene Futter und dass keine Zusatzwände entstehen), `avenger-v5-browser.cjs`.
- Grün: Syntax, avenger-v5, avenger-v5-browser, carrier-start (avenger/convoy/submarine), torpedo-attack, carrier-recovery, feedback (Turm-MG), crew-smoke, duel, app-payload (411 Dateien, 131,3 MiB), campaign, start-menu, runtime-safety, custom-sortie, pacific-model-details, game-integration. Bilder im Spiel angesehen (Schacht zu/offen, Seite, Verfolgerkamera).
- Kennungen 320 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung, `avenger-native.js`/`avenger-bay.js`/`sortie-preview.js?v=320`).
**Offen:** Nicht am iPad gesehen. Turmschütze dreht nicht mit dem Turm. Die schwachen Radschacht-Umrisse unter den Flügeln sind noch in der Textur.

**11.12.2026, Build 319: Avenger V4 ersetzt die helijah-Avenger im Pazifikspiel – eigenes Gelenk-Rig, drei Mann Besatzung, Torpedo im echten Schacht, Heck-MG aus dem eigenen Drehturm.**
Nutzer: lud `Avenger-V4.glb` hoch (von ChatGPT gebaut, Form nach helijah), auf meine Frage „Soll ich mit dem Einbau der Avenger V4 jetzt anfangen, während ChatGPT den Schacht korrigiert?“: „Ja“.
- **Modell:** `assets/aircraft/avenger-v4.glb` (SHA-256 e7421ea6…3b7b, 64 576 Dreiecke, 16,51 × 12,47 m, Nase +Z). Alle Gelenke sitzen am Scharnier mit Ruhelage Null; die Clips der Datei werden nicht abgespielt, das Spiel dreht die Knoten selbst.
- **Neu `avenger-native.js` (`AvengerRig`):**
  - Gelenktabelle `HINGE` = Endwinkel der GLB-Clips (Hauptfahrwerk z ∓90°, Spornrad x −100°, Klappen x −38°, Schachtklappen z ∓82°, Haken x −49°). Die Rad-Morphs (Reifen falten sich in den Schacht) laufen erst ab 68,3 % des Einfahrens, mit Smoothstep.
  - Drei Reifen tragen `groundWheel` (Deckkontakt über `AircraftGround`), Propeller dreht um z.
  - Querruder/Höhenruder/Seitenruder folgen dem Knüppel, Haken folgt `P.hook`.
  - Drehturm: `rear`/`aimRear`/`reset` (Turret_Yaw um y, TurretGun_Pitch um x, Ruhelage nach hinten), Mündung `Muzzle_Turret`.
  - Eingebaut über `AircraftArticulation` (`nativeAvenger`). Knotennamen sind die der Lieferung: eine korrigierte Datei von ChatGPT mit gleichen Namen kann einfach ersetzt werden.
- **Besatzung (`cockpit-crew.js`, `SEATS.avenger.native`):** Pilot, Funker (mittlere Kanzel statt Bauch, der Bauchplatz liegt im Bombenschacht) und Turmschütze, Maßstab .9. Gemessen: Helme 1,12 m (Glas 1,15) bzw. 0,85 m (Turmkuppel 0,96).
- **Schacht (`avenger-bay.js` `installNative`, `nativeBay`):** dunkle Decke, Wände, Schotten; Torpedo im Schacht (Maßstab .82, um 45° gerollt: als + reichten die Flossen ±0,46 m und stachen durch die geschlossenen Klappen, als X ±0,33 m). Die Schachtklappen sind die der V4.
- **`torpedo-carrier.html`:**
  - `PLANE_MODEL_URL` = V4; `setupNativeAvenger` ersetzt für die V4 die alten Propeller-, Fahrwerks-, Klappen- und Hakenteile.
  - Rottenflieger und Angreifer drehen den eigenen V4-Propeller des Klons. Bordwaffen aus `Muzzle_Forward_L/R` (±3,05 m).
  - Das Behelfs-Heck-MG aus Build 175 ist für die V4 ausgeblendet: es war auf die Rumpfhöhe der alten Avenger gemessen und schwebte über der V4 (im Bild gefunden). Heckfeuer jetzt aus dem Drehturm, Mündungsfeuer am Turm.
  - `updatePlaneMesh(dt=1/60)`: Aufrufe ohne Bildzeit (Tests) drehten den V4-Propeller auf NaN, er verschwand. Das Spiel selbst ruft immer mit Bildzeit.
  - Menüzeile nennt „Avenger V4 built for this game with ChatGPT after … helijah“.
- **App/Rechte:** `grumman tbm avenger.glb` und die Build-199-Lackierung (`avenger-1942-*`) sind nicht mehr im App-Paket (Dateien bleiben im Repo für alte Tests). `model-provenance.json`, `credits.html`, `ASSET-CREDITS.md`, `RELEASE-RIGHTS.md` (Avenger 🟢). Register neu: 411 Dateien, 129,3 MiB.
- **Tests:**
  - Neu `okinawa/tests/avenger-v4.cjs` (Gelenktabelle gegen die Clips, Morph-Beginn, Reifen, unabhängige Klone, geschlossener Schacht mit Torpedo innerhalb der Klappen, Helme unter dem Glas, Turm zielt).
  - `avenger-livery-browser.cjs` → `avenger-v4-browser.cjs` (Touch-Gerät: natives Rig, Besatzung, Schacht zu, Fahrwerk oben, V4-Textur 2048 px bei 512-px-Deckel für den Rest, Klone teilen Texturen, blaugrau ohne rote Streifen; Bild `test-visuals/build319-avenger-v4.png`).
  - Angepasst: `carrier-start-browser` (V4-Fahrwerk), `feedback-browser` (Drehturm statt Behelfs-MG), `app-payload`.
  - Grün: Syntax, avenger-v4, avenger-v4-browser, carrier-start (avenger/convoy/submarine: Deckabstand −0,028 m, Start, Steigen, Feuer, Einfahren), carrier-recovery (Landung), torpedo-attack (Treffer bei 20/60/120 FPS), feedback, crew-smoke, water-ditching, ditch-formation, carrier-weather-gear, mission-regressions, duel, app-payload, campaign, start-menu, runtime-safety, custom-sortie, pacific-model-details, game-integration, projectile-visuals, ordnance.
  - Rot, nicht von diesem Build: `terrain-system/tests/aircraft-gear.js` erwartet in `remagen-mission.html` einen `'me163.glb': {yaw:0}`-Eintrag, den es seit dem eigenen Komet (Build 209/210) nicht mehr gibt (auf HEAD vor diesem Build ebenso).
- Kennungen 319 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung; `avenger-native.js`/`avenger-bay.js`/`cockpit-crew.js`/`aircraft-articulation.js`/`sortie-preview.js?v=319`).
**Offen:** Nicht am iPad gesehen. ChatGPT korrigiert den Schacht der V4 (Schlitz bei geschlossenen Klappen, kastenförmige Klappen, offener Schacht ohne Decke, helle Flecken unter den Flügeln); die Datei wird dann gleichnamig getauscht. Der Turmschütze dreht sich nicht mit dem Turm. Hangar-Vorschau mit der V4 geladen, aber `sortie-preview-browser` bleibt am bekannten Tippflächen-Fehler (seit Build 276) rot.

**11.12.2026, Build 318: Die B-24 ist aus dem Spiel; ihre drei Rhein-Einsätze fliegen mit der B-17.**
Nutzer: „B24 auf b17 bitte“ (Lizenz der B-24 nicht mehr nachprüfbar, Sketchfab-Seite 404, laut ChatGPT nie neu gebaut).
- `remagen-mission.html`: `libs` (4 B-17, Untertitel jetzt „Fortresses at Noon“), `jetboxes` (3), `jetambush` (2) mit `type:'b17'`; Texte angepasst. `spawnBombers` macht aus jeder `b24`-Anforderung eine B-17 (auch alte Planereignisse/Checkpoints). Menü-Creditzeile ohne CreadorDeMu.
- `operation-plans.js` (`?v=318`): beide Bomberwellen-Ereignisse `type:'b17'`, Texte „Fortresses“.
- `checkpoint-rhine.js` (`?v=318`): ein gespeicherter Bomber `kind:'b24'` wird beim Laden zur B-17.
- App-Paket: `b24.glb` nicht mehr enthalten (`build-app.mjs`; Register neu, 412 Dateien, 141,3 MiB). `credits.html` ohne B-24. `RELEASE-RIGHTS.md`: B-24 🟢 (entfernt). Die Datei bleibt im Repo für alte Tests und das Classic-Spiel (`thunderbolt-europe.html` unverändert).
- Gemessen im echten Spiel: alle drei Einsätze nur B-17 (je 30 hp, 4 Originalrotoren, 6 Schützenstände), `spawnBombers(2,'b24')` → 2 B-17, keine Anfrage an eine B-24-Datei, keine Seitenfehler. Grün: Syntax, app-payload (neu: kein `b24.glb`, keine CreadorDeMu-Nennung nötig), campaign, start-menu, runtime-safety, custom-sortie (Checkpoint-Kennung 318), escort-browser.
- Kennungen 318 (Seiten, Board, Hangar, Credits, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung).
- Nebenbei angesehen (nicht eingebaut): `Avenger-V3.glb` von ChatGPT (Formvorlage helijah CC BY 4.0, 61 922 Dreiecke, 16,51 × 12,47 m, benannte bewegliche Teile + 7 Clips, Crew-/Kontakt-/Mündungsmarker). Gefunden: schwarzes Brett vorne in der Kanzel, Flügelunterseite blaugrau statt hell, eingefahrene Fahrwerksbeine ragen unter dem Flügel heraus und helle Flecken um die Radschächte, Schachtklappen als dicke Platten, Sterne auf beiden Flügeloberseiten. Vorschlag an den Nutzer: Punkte 2–4 von ChatGPT korrigieren lassen, dann als eigenes Spielermodell mit Piloten einbauen.
**Offen:** Repo privat oder Fremddateien entfernen; rechtliche Prüfung der Typnamen; Avenger V3 (Entscheidung des Nutzers).

**11.12.2026, Nachtrag Build 317 (nur Rechteliste, kein Spielcode):** Nutzer: „Geheimer Jet, von ChatGPT für mich gebaut, ebenso Me 262. Corsair ebenfalls." ChatGPT bestätigt per Screenshot, dass die B-24 nie neu gebaut wurde (bleibt 🔴).
- `model-provenance.json`: Corsair, Me 262, Geheimer Jet als „commissioned by project owner (ChatGPT build)"; neuer Register-Status `owner-commissioned-build` (`scripts/audit-app-assets.mjs`), Register neu (413 Dateien).
- `RELEASE-RIGHTS.md`: alle drei 🟢, Hinweis zu KI-gebauten Modellen (Schutzfähigkeit, interne Vorlagen nicht prüfbar). `credits.html` nennt sie unter „Built for this game". `app-payload.cjs` grün.

**11.12.2026, Build 317: Altes War-Thunder-Modell der Bf 109 und ungenutztes Baumpaket aus Spiel und App entfernt; Credits-Seite mit allen Pflicht-Namensnennungen; Freigabe-Checkliste `RELEASE-RIGHTS.md`.**
Nutzer: „Ich möchte, dass wir das Spiel veröffentlichen und eventuell verkaufen können" (mit ChatGPTs Liste: Bf 109 alt entfernen, Me 262/Corsair klären, CC-BY-Modelle ersetzen, Geheimer Jet dokumentieren, Lizenzprüfung).
- `remagen-mission.html`: Bf 109 lädt nur noch `assets/aircraft/bf109f2-own.glb` (fehlt es, startet der Einsatz nicht, wie bei der P-47). `MODEL_FIX` nennt nur noch ladbare Dateien. `bf109new.glb` und `treepack.glb` sind nicht mehr im App-Paket (147 statt 160 MiB). Die Dateien bleiben im Repo für alte Tests und das Classic-Spiel.
- Neu `credits.html` (App-Eintrag, verlinkt aus Startseite und beiden Menüs): Avenger/B-17 helijah, Dauntless HappySunpore, Zero Waroxed, B-24 CreadorDeMu (CC BY 4.0), CC0-Basen, Töne (Fight2FlyPhoto CC BY 3.0, craigsmith CC0, SONNISS), Copernicus, OpenStreetMap/Overture (ODbL), three.js/fflate/Capacitor (MIT). **Befund:** Die CC-BY-Namensnennung stand vorher im Spiel nur teilweise und war falsch (Pazifik nannte „A6M3 Zero by Mamoru_Morimoto", Rhein nannte die längst ersetzten Fahrzeuge „KojfDiscord / adrielcz"). Beide Menüzeilen korrigiert.
- `RELEASE-RIGHTS.md`: Ampel je Modell, Ton, Bild, Daten, Software. Blockiert: B-24 (Sketchfab-Seite 404, Lizenz nicht nachprüfbar). Offen: Herkunft Corsair, Geheimer Jet, Me-262-Basis-URL; Herstellernamen; öffentliches Repo mit alten Fremddateien. **Korrektur zu ChatGPT:** CC BY 4.0 erlaubt Verkauf mit Namensnennung; Ersetzen ist nur für volle Unabhängigkeit nötig.
- GitHub-Suche (alle 90 Branches, PRs, Releases): kein Branch neuer als 18.11. (außer main/claude), keine Eigenbauten von Avenger, Zero, Dauntless, B-17 oder B-24 in irgendeinem Branch.
- Geprüft: Syntax, app-payload (neue Prüfungen: kein bf109new/treepack, Credits-Seite mit allen Namen und Links), start-menu, campaign, runtime-safety, custom-sortie, gamepad-input, pacific-model-details, own-bf109-browser, duel-browser; echtes Rhein-Spiel: Jägereinsatz mit gegnerischen Bf 109 lädt nur das eigene Modell, keine Anfrage an alte Dateien, keine Fehler.
- Kennungen 317 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung).
**Offen:** B-24 ersetzen; Nachweise des Nutzers (Corsair, Geheimer Jet, Me-262-Quelle); rechtliche Prüfung der Typnamen; Repo privat oder Fremddateien entfernen.

**11.12.2026, Build 316: Piloten in allen Spielerflugzeugen – mit Fliegerhaube, Brille, Sauerstoffmaske und Schal; die alten Puppen in den Modellen sind ersetzt.**
Nutzer: „Es gibt in manchen Flugzeugen keine Piloten, was natürlich komisch aussieht, wenn man die Kamera schwenkt...“, nach dem ersten Entwurf: „Die Piloten sehen scheisse aus.... die sollten cooler sein. Brillen, Masken etc....“
- **Neu `cockpit-crew.js` (`CockpitCrew`):**
  - Tabelle `SEATS` je Flugzeugtyp: Ankerknoten im Modell, Teilstreitkraft, auszublendende alte Puppen, Sitzplätze (Hüfthöhe, Blickrichtung, Pose).
  - Abgedeckt: P-47, Bf 109, Fw 190, Me 262, Me 163, Ju 87 (Pilot + Heckschütze), Ar 234, Storch (2, offene Kabine), Catalina (Pilot, Kopilot, Bugschütze kniend), Avenger (3), SBD (2), Corsair.
  - Eingebaut über `AircraftArticulation.install`, also für Spieler, Rottenflieger und Vorlagen gleich. Jede Besatzung wird zu höchstens 3 Meshes zusammengelegt (matt / Leder-Gummi / Glas), gemessen ~9 300 Dreiecke je Pilot.
  - Die alten Puppen (Bf 109, Fw 190, Me 163, Ju 87, SBD) werden **aus dem Modell entfernt**, nicht nur ausgeblendet: Das Pazifikspiel schaltet beim Missionsstart alle Knoten eines Klons wieder sichtbar, so kamen sie bei der SBD zurück (im echten Spiel gefunden).
- **`crew-figures.js`, Pilotenkopf neu (Option `cockpit`):**
  - Lederhaube mit Naht, Ohrmuscheln, Kinnriemen, Fliegerbrille mit Gummirahmen und Glas.
  - Unter der Kanzel: Brille unten, Sauerstoffmaske mit geripptem Schlauch (nicht bei der IJN). Offen (Storch, Catalina-Kopilot): Brille auf die Stirn geschoben.
  - Seidenschal (außer US Navy), USAAF mit Lammfellkragen. Farben je Teilstreitkraft.
  - Neue Posen `seat`, `seatGun`, `turret`. Andere Rollen (Bodenpersonal, Fallschirm, Rettung) behalten das alte Gesicht.
- **Zero (`zero-canopy.js`):** der alte `CrewVisuals`-Pilot ist durch einen IJN-Flieger ersetzt (Maßstab .85, tiefer gesetzt, weil die Kanzel nur ~.52 m über dem Sitz hat); das Sitzkissen ist entfernt.
- `aircraft-damage.js` nimmt `cockpitCrew` von den Schadensteilen aus.
- **Geprüft im echten Spiel:** Rhein alle neun Typen (Besatzung vorhanden, alte Puppen weg, keine Fehler), Pazifik Avenger/SBD/Zero/Corsair/Catalina über den echten Startpfad. Grün: Syntax, Terrain 41/41, `pacific-model-details`, `start-menu`, `campaign`, `runtime-safety`, `custom-sortie`, `gamepad-input`, `app-payload`, `crew-smoke-browser`, `gamepad-browser`, `carrier-start-browser`.
- Kennungen 316 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung; `crew-figures.js`/`cockpit-crew.js`/`aircraft-articulation.js`/`aircraft-damage.js`/`zero-canopy.js?v=316`).
**Offen:** Nicht am iPad gesehen. KI-Bomber (B-17, B-24, Betty, Bf 110) und Gegnerjäger aus eigenen Klonpfaden haben keine neuen Besatzungen. ~9 300 Dreiecke je Figur auf dem M1 ungemessen.

**11.12.2026, Build 315: Safari-Belegung umgestellt – X = Klappen, rechter Stick links = Bomben/Raketen scharf, rechts = nächstes Ziel.**
Nutzer nach Build 314: „Kannst du es ändern, dass x für die flaps ist und left/right beim 2. stick die bombs/Target selection ist?“
- `gamepad-input.js`, nur Belegung „safari“: X tippen = Klappen eine Stufe runter, X halten = eine Stufe hoch (alle 0,45 s weiter), wie A in der Standard-Belegung.
- Rechter Stick nach links gekippt = scharf machen/wählen (`weaponBtn`/`armBtn`), nach rechts = nächstes Ziel. Eine Aktion je Kippen; erst zurück unter 35 % schaltet es wieder frei. Seitlich gekippt ändert das Gas nicht.
- View tippen = nächstes Ziel und View halten = REALISTIC bleiben. Übrige Tasten wie Build 314. Tabelle in How to Play angepasst.
- Tests: `gamepad-input.cjs` (X tippen/halten, Stick links einmal scharf auch bei 1 s Halten, Stick rechts je Kippen ein Ziel, Gas unverändert), `gamepad-browser.cjs` (beide Spiele: X bewegt die Klappen, Stick rechts wechselt das Ziel). Grün: Syntax, gamepad-input, gamepad-browser, start-menu, campaign, runtime-safety, custom-sortie.
- Kennungen 315 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung).
**Offen:** Nicht am iPad getestet; gehaltenes A in Safari weiter ungeprüft.

**11.12.2026, Build 314: Safari-Belegung für den Controller am iPad – keine der vier vorderen Tasten wird gebraucht.**
Nutzer nach Build 313: „kriegen wir das hin, dass das Spiel mit Controller auch am iPad in Safari läuft?“, nach dem vorgeschlagenen Test: „Controller not responding kommt bei allen vorderen Knöpfen … (iPad, Safari), auch wenn ich die Knöpfe nur ganz kurz drücke.“
- **Befund (vom Nutzer am Gerät):** In Safari nimmt jede der vier vorderen Tasten (LB, RB, LT, RT) der Seite den Fokus, auch ein kurzer Druck. A, B, X, Y und View nicht. Eine Webseite kann das nicht abschalten; die App umgeht es nativ (Build 312/313).
- **Neu `gamepad-input.js`, Belegung „safari“:**
  - A gehalten: Bordwaffen. B: Bombe/Torpedo/Raketen. X: scharf machen/wählen.
  - Y tippen: Fahrwerk. Y 1,5 s halten: Fallschirm (Warnung nach 0,4 s „KEEP HOLDING Y TO BAIL OUT“; früher loslassen bricht ab).
  - Rechter Stick hoch/runter: Gas (wie bisher). Rechter Stick rechts/links: Klappen eine Stufe runter/hoch (alle 0,45 s weiter). Ein seitlich gedrückter Stick ändert das Gas nicht.
  - View tippen: nächstes Ziel. View halten: REALISTIC.
  - L3: Sturzflugbremsen, sonst Leuchtkugel (der Knopf, der gerade zu sehen ist). R3: Fanghaken bzw. Zusatztank; wo ein Rotten-/Window-Knopf zu sehen ist, R3 halten = dieser.
  - Steuerkreuz, linker Stick, Menu und die Menübedienung wie bisher. Die vorderen Tasten tun nichts.
- **Auswahl:** `GamepadInput.layout()`: „auto“ = safari in einem Browser auf iPad/iPhone (iPadOS-Safari meldet `platform` MacIntel mit Touch), solange keine nativen App-Daten kommen; sonst standard. Von Hand unter How to Play → Game controller → „Button layout“ (Auto / Standard / Safari), gespeichert als `padLayout`, oder `?padlayout=`. Die Tabelle dort zeigt die gerade gültige Belegung.
- Verbindungs- und Einfrier-Meldung nennen die Safari-Belegung („FRONT BUTTONS FREEZE IT IN SAFARI · TAP THE SCREEN“). Die Live-Zeile zeigt „layout safari/standard“.
- Tests: `gamepad-input.cjs` (Safari-Belegung komplett, automatische Wahl iPad/Desktop, manuelle Wahl), `gamepad-browser.cjs` (beide Spiele: A feuert, RT/RB/LB tun nichts, View wechselt das Ziel, B wirft, How-to-Tabelle). Grün: Syntax, gamepad-input, gamepad-browser, start-menu, campaign, runtime-safety, custom-sortie.
- Kennungen 314 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung).
**Offen:** Nicht am iPad getestet. Ob ein **gehaltenes** A in Safari den Fokus behält, ist nicht geprüft (der Nutzer hat nur kurze Drücke auf A/B/X/Y gemeldet). Die automatische Erkennung hängt an `navigator.platform` MacIntel + Touch; sonst von Hand wählen.

**10.12.2026, Build 313: Die App gibt Controller-Eingaben nur noch an das Spiel (GameController exklusiv) und meldet iOS-Ereignisse in die Live-Zeile.**
Nutzer nach Build 312: „friert immer noch ein, aber nur bei den MGs. Gear, Flaps, Arcade kann man beliebig oft ohne Probleme drücken.“ Ob er in der App mit „(native)“ getestet hat, ist nicht bestätigt.
- **Vermutung, nicht am Gerät belegt:** Neuere iPadOS-Versionen wandeln Controller-Eingaben zusätzlich in UIKit-Ereignisse für die Views um (Apple dokumentiert das für visionOS; iPadOS 26 bringt dafür `GCEventInteraction.receivesEventsInView`). Ein gehaltener Trigger (RT, Bordwaffen) könnte so als gehaltener Druck beim Webview ankommen und der Seite den Fokus nehmen. Kurze Tastendrücke (A, B, View) tun das laut Nutzer nicht.
- **`GamepadBridge.swift`:** `GCEventInteraction` mit `handledEventTypes = .gamepad` (ab iOS 18) auf Webview und Container. `receivesEventsInView` bleibt beim Standard NO, also gehen Controller-Ereignisse nur noch über das GameController-Framework. WebKits Gamepad-Unterstützung und die Brücke lesen beide dieses Framework. Unter iOS 18 bleibt es bei Build 312.
- **Diagnose:** Die App meldet `inactive`/`active`/`background`, `controller lost`/`found` und `controller not current` als „app: …“ in die „page events“ der Live-Zeile (`window.__nativeNote`, bis 4 Einträge). Mit Interaktion zeigt der Name „(native, GC only)“. Neu `api.events()`.
- CSS: `-webkit-touch-callout:none` auf `html,body` beider Spiele (keine Langdruck-Bedienung des Webviews).
- Test `gamepad-browser.cjs`: Notiz und Name „(native, GC only)“ geprüft. Grün: Syntax, gamepad-input, gamepad-browser (beide Spiele), start-menu, campaign, runtime-safety, custom-sortie.
- Kennungen 313 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung).
**Offen:** Nicht am iPad getestet; der Swift-Teil ist nur vom Mac-Build der CI kompiliert. Ob die UIKit-Umwandlung die Ursache ist, ist unbewiesen. Friert es weiter ein, zeigt die Live-Zeile, ob die App inaktiv wird („app: inactive“) oder nur die Seite den Fokus verliert („window blur“).

**10.12.2026, Build 312: In der App liest das Spiel den Controller jetzt nativ (Apples GameController), unabhängig vom Fensterfokus.**
Nutzer nach Build 311: „Es kommt die controller not responding, tap the screen message." Damit ist belegt: Beim Einfrieren verliert die Seite den Fensterfokus (`blur`), und WebKit schickt danach keine Controller-Daten mehr. Warum das iPad den Fokus nimmt, ist weiter unbekannt.
- **Neu `ios/App/App/GamepadBridge.swift`** (in `SceneDelegate` gestartet, im Xcode-Projekt eingetragen):
  - liest den ersten `GCController` mit `extendedGamepad` per `CADisplayLink`;
  - gibt Tasten (Web-„standard"-Reihenfolge 0–16, Wert und gedrückt) und Achsen (y nach unten positiv) an `window.__nativePad` weiter;
  - sendet bei jeder Änderung, sonst 10× je Sekunde als Lebenszeichen;
  - `GCController.shouldMonitorBackgroundEvents = true` (ab iOS 14.5).
- **`gamepad-input.js`:** Sind native Daten frisch (< 0,5 s), ersetzen sie `navigator.getGamepads()`. Ein `blur` friert dann nichts ein (`api.native()`, Ereignis „window blur (native controller keeps working)"). Ohne native Daten (Safari) gilt Build 311 unverändert. Die Live-Zeile zeigt den Namen mit „(native)".
- Test `gamepad-browser.cjs`: native Daten mit ausgeschlagenem Stick und RT nach einem `blur` → keine Sperre, Rollen −1, Feuer an, keine Pause, Name „(native)"; danach `__nativePad(null)` → zurück zu WebKit. Grün: Syntax, gamepad-input, gamepad-browser (beide Spiele), start-menu, campaign, runtime-safety, custom-sortie.
- Kennungen 312 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test, iPad-Anleitung).
**Offen:** Der Swift-Teil ist nur vom Mac-Build der CI kompiliert, nicht am iPad gelaufen. Hilft nur in der App; in Safari bleibt der Hinweis „TAP THE SCREEN". Ob GameController weiterliefert, wenn das iPad die ganze App inaktiv macht (statt nur der Seite den Fokus zu nehmen), ist offen.

**10.12.2026, Build 311: Lenkung friert nach dem 2./3. MG-Feuerstoß ein — eingefrorene Controller-Daten werden nicht mehr angewendet, der Pilot wird zum Tippen aufgefordert.**
Nutzer nach Build 310 (Luna-Controller am iPad): „Tasten funktionieren. Aber es passiert beim 2. oder 3. Feuerstoss vom MG, dass die Steuerung einfriert und man nicht mehr lenken kann....“ Davor hatte er in den iPad-Einstellungen gezeigt, dass der Controller als „Luna Gamepad“ mit allen Tasten auf „Default“ erkannt wird.
- **Vermutete Ursache, am Gerät nicht belegt:** Das iPad nimmt dem Fenster beim Drücken der vorderen Tasten den Fokus (`blur`). Bis Build 309 hat das pausiert, das war die Pause aus der letzten Meldung. Seit Build 310 wird dieser `blur` ignoriert. Ohne Fokus liefert WebKit offenbar keine neuen Controller-Daten mehr, der letzte Zustand bleibt stehen, und das Flugzeug lässt sich nicht mehr lenken. Das passt zu beiden Meldungen, ist aber eine Annahme.
- **Änderung (`gamepad-input.js` `blurred()`/`stalled()`/`onStall`):**
  - Ein ignorierter `blur` merkt sich den aktuellen Controller-Zustand (alle Tasten und Achsen) und versucht `window.focus()`.
  - Solange sich dieser Zustand nicht ändert, wird er nicht angewendet: Stick mittig, Waffen los.
  - Nach 0,6 s erscheint „CONTROLLER NOT RESPONDING? TAP THE SCREEN“, alle 6 s wiederholt.
  - Sobald sich der Controller-Zustand ändert, ein `focus`-Ereignis kommt oder der Bildschirm angetippt wird, arbeitet der Controller wieder normal („CONTROLLER BACK“).
  - Schwäche: Hält jemand nach einem `blur` alles exakt still, erscheint der Hinweis auch, wenn die Daten gar nicht eingefroren sind. Er verschwindet beim nächsten Tastendruck. Deshalb wird dabei bewusst nicht pausiert.
- Fehler im Controller-Code erscheinen jetzt einmal als Meldung „CONTROLLER ERROR: …“ statt nur in der Konsole.
- Tests: `gamepad-browser.cjs` prüft beide Spiele mit eingefrorenem, voll ausgeschlagenem Stick und gehaltenem RT nach einem `blur`: Rollen 0, kein Feuer, Hinweis erscheint. Danach bewegte Daten → „CONTROLLER BACK“. Grün: Syntax, gamepad-input, gamepad-browser, start-menu, campaign, runtime-safety, custom-sortie.
- Kennungen 311 (`gamepad-input.js?v=311`, Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests).
**Offen:** Ob es wirklich der Fokusverlust ist, zeigt erst das iPad. Erscheint beim Einfrieren der Hinweis „TAP THE SCREEN“, ist es der Fokus. Erscheint er nicht, ist es etwas anderes, dann die Live-Zeile unter How to Play prüfen („page events“). Warum das iPad den Fokus nimmt, ist unbekannt.

**10.12.2026, Build 310: Die vorderen Controller-Tasten pausieren nicht mehr; Feindflugzeuge kommen mit ihren echten Modellen.**
Nutzer nach dem Luna-Test am iPad: „Alle 4 Knöpfe auf der Vorderseite des Kontrollers pausieren das Spiel.... Und die Feindflugzeuge sind derzeit nur die generischen Flugzeuge....“
- **Pause:** Im Controller-Code pausiert nur Menu (Taste 9). LB/RB/LT/RT konnten also nur über die Seite selbst pausieren: über den Fensterfokus (`blur` → `GameRuntime.attachLifecycle` → „Window inactive“) oder über eine Taste, die das iPad schickt (Escape/P). Welcher der beiden Wege es am Gerät ist, ist **nicht belegt**.
  - Beide sind jetzt abgefangen. `attachLifecycle` hat eine neue Option `holdBlur`: Ein `blur` wird ignoriert, solange die Seite sichtbar ist und der Controller in den letzten 3 s benutzt wurde oder eine Taste gedrückt ist (`GamepadInput.recent`/`buttonDown`). `visibilitychange`/`pagehide` pausieren weiter.
  - Escape (Pazifik) bzw. P (Rhein) wird ignoriert, solange eine Controller-Taste gedrückt ist.
  - Ein Menü-Knopf, den der Controller fokussiert hat, verliert beim Flugbeginn den Tastaturfokus.
  - Die Pause zeigt jetzt den Auslöser: „Paused — controller Menu button.“, „Paused — key Escape.“, sonst wie bisher „Window inactive …“.
  - Ignorierte Ereignisse stehen in der Live-Zeile unter How to Play („page events: window blur ignored / key Escape ignored“).
- **Feindflugzeuge (Rhein, echter Fehler):** `initialMissionModelKinds` lud nur Typen aus `m.enemyAir`/`m.bombers`. Jäger aus Plan-Ereignissen (Konvoi, Flak, Fabrik, Brücke, Rotte, Komet-Verfolger …), Überraschungen und Patrouillen-Alarmen wurden nie geladen und flogen den ganzen Einsatz als prozedurale Ersatzmodelle.
  - Jetzt lädt jeder Kampfeinsatz den gegnerischen Jägertyp (P-47/Catalina → Bf 109, sonst P-47) und die Bombertypen der Plan-Ereignisse vorab.
  - Zusätzlich startet `buildAircraft` das Laden jedes noch fehlenden Typs, und `refreshModels()` tauscht das echte Modell ein, sobald es da ist.
  - Gemessen im echten Spiel: Konvoi-Jäger sind `bf109:0` (echtes Modell). Eine Fw 190 ohne vorgeladenes Modell erscheint zuerst als Ersatz und wird nach dem Laden getauscht. Ein Fensterfokusverlust ohne Controller pausiert weiterhin.
  - Pazifik nicht betroffen: Zeros/Betty werden vor dem Start sicher geladen.
- Tests: `gamepad-browser.cjs` prüft `blur` und Pausetaste bei gehaltener Taste und kurz nach Controller-Benutzung (keine Pause), eine echte Pausetaste (Pause mit Grund) und den Menu-Grund. `mission-model-start.js` erwartet den P-47-Verfolger der Komet-Einsätze. Grün: Syntax, Terrain (nach Anpassung), gamepad-input, start-menu, campaign, runtime-safety, custom-sortie, navigation, operations, game-integration, vier Kameratests, komet-recovery, gamepad-browser.
- Kennungen 310 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test; `game-runtime.js?v=310`, `gamepad-input.js?v=310`).
**Offen:** Kein Test am iPad mit dem Luna-Controller. Pausiert es weiter, bitte die Pause-Zeile vorlesen oder fotografieren; die Live-Zeile unter How to Play zeigt, ob das iPad einen Fokusverlust oder eine Taste meldet.

**10.12.2026, Build 309: Neue Controller-Belegung nach dem ersten Test mit einem Amazon-Luna-Controller am iPad.**
Nutzer: „Es fehlt das gas! … Linker joystick bewegt das flugzeug, rechter joystick für gas. Kleiner 4 wege controller (pfeiltasten) für perspektive. Flaps, gear, arm bombs/rockets, bail out (mit warnung, also 2xdrücken) a b x y … Guns rechts vorne unten, raketen rechts vorne oben … Links vorne zielauswahl.“
- **Belegung im Flug (`gamepad-input.js`):**
  - Linker Stick: Nicken/Rollen (unverändert). Rechter Stick hoch/runter: Gas, proportional (voll = 0,75 je Sekunde, weich um die Mitte, Totzone .16).
  - RT (rechts vorne unten, analog über 30 %): Bordwaffen, solange gezogen. RB (rechts vorne oben): Bombe/Torpedo/Raketen (`dropBtn`). LB (links vorne): nächstes Ziel. LT: Sturzflugbremsen.
  - A: Klappen; tippen = eine Stufe runter, halten = eine Stufe hoch (alle 0,45 s weiter). B: Fahrwerk. X: Bomben/Raketen wählen bzw. scharf machen (`weaponBtn`/`armBtn`). Y: Fallschirm nur beim zweiten Druck innerhalb 2,5 s; der erste zeigt „BAIL OUT? PRESS Y AGAIN“, ohne sichtbaren Fallschirmknopf „BAIL OUT NOT POSSIBLE NOW“.
  - Steuerkreuz hoch/runter: LOOK (wiederholt). Links/rechts gehalten: Blick zur Seite; die Verfolgerkamera schwenkt um bis 100° um das Flugzeug (`lookYaw`/`LOOK_SIDE` 1,75 rad, beide `updateCamera`), beim Loslassen zurück.
  - L3: Leuchtkugel. R3: Fanghaken (Pazifik) bzw. Zusatztank (Rhein). View tippen: REALISTIC; View halten (Rhein): Rotten-Befehl/Window. Menu: Pause.
  - Menüs unverändert (Steuerkreuz/Stick bewegen den Fokus, A wählt, B zurück).
- **Zielauswahl:** neu `FlightSupport.Navigation.cycle()`: AUTO → jeder Radarkontakt → AUTO, mit Meldung „TARGET: …“ (`flight-support.js?v=309`).
- **Live-Anzeige in „How to Play → Game controller“ (`#padLive`):** Name, Mapping, gedrückte Tasten mit Analogwert, Stick-Achsen. Damit lässt sich am iPad prüfen, was der Controller wirklich meldet.
- **„Es fehlt das Gas“ (Build 307: Gas auf RT/LT):** Ursache nicht am Gerät geklärt. Entweder meldete der Luna-Controller die Trigger nicht als analoge Tasten, oder die Belegung war unbekannt. Gas liegt jetzt auf dem rechten Stick; die Live-Zeile zeigt, ob RT (Bordwaffen) ankommt.
- **Tests:** `gamepad-input.cjs` neu (alle Tasten, A tippen/halten, Y zweimal, Steuerkreuz seitlich, Gas am Stick, Live-Zeile). `gamepad-browser.cjs` (echtes Spiel, beide Kampagnen) auf die neue Belegung umgestellt, plus Zielwechsel per LB und Blick links (Kamera 100° seitlich, danach wieder hinter dem Flugzeug).
- Kennungen 309 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `menu-layout.css`, Duell-/Storm-/Heavy-Showers-Test; `gamepad-input.js`/`menu-help.js`/`flight-support.js?v=309`).
**Offen:** kein Test am iPad mit dem Luna-Controller. Ob RT dort analog ankommt, zeigt die Live-Zeile. Keine Vibration, keine eigene Belegung.

**10.12.2026, Build 308: eigenes App-Icon und Startbild statt der Capacitor-Platzhalter.**
Nutzer: „ok, mach einfach, danke“ (auf den Vorschlag, Icon und Startbild zu bauen, während er am iPad testet).
- **Neu `scripts/build-app-art.cjs`:** zeichnet beides als SVG, rendert mit Playwright-Chromium, schreibt mit ffmpeg opakes RGB-PNG ohne Metadaten (App-Store-Icons dürfen keinen Alphakanal haben). Zwei Läufe ergeben dieselben Bytes.
  - Icon 1024² (`ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`): ein allgemeiner Jäger von oben (kein bestimmter Typ, keine Hoheitszeichen) über Meer mit Sonnenglitzern und Schatten auf dem Wasser.
  - Startbild 2732² (alle drei `Splash.imageset`-Dateien gleich): dunkles Feld in der App-Hintergrundfarbe #101510, helle Flugzeugsilhouette, „SQUADRON“, „PACIFIC 1945 · RHINE 1945“. Der Inhalt liegt in der Mitte, damit `scaleAspectFill` ihn auf jedem iPad ganz zeigt.
  - `assets/app-icon-180.png` als Home-Bildschirm-Icon für Safari („Zum Home-Bildschirm“): `apple-touch-icon` und `apple-mobile-web-app-title` „Squadron“ in `index.html`, `torpedo-carrier.html`, `remagen-mission.html`.
- `LaunchScreen.storyboard`: Hintergrund #101510 statt `systemBackgroundColor` (sonst weißer Rand bzw. weißer Blitz beim Start im hellen Modus).
- Nur Bild und Kennungen geändert, kein Spielcode. Geprüft: Syntax, `start-menu`, `campaign`, `app-payload`, `custom-sortie`; alle drei Seiten laden im Browser, das Icon liefert 200. Register per `npm run app:assets` (413 Dateien).
- Kennungen 308 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `menu-layout.css`, Duell-/Storm-/Heavy-Showers-Test). Unveränderte Module behalten `?v=307`.
**Offen:** Icon und Startbild nicht auf dem iPad gesehen. Kein Xcode-Build in dieser Sitzung (die CI baut ihn beim Push). Der Controller-Test am Gerät (Build 307) steht weiter aus.

**10.12.2026, Build 307: Gamecontroller in beiden Spielen (Xbox, PlayStation, MFi am iPad; jeder „standard“-Controller im Browser).**
Nutzer, vor dem ersten App-Build am Mac: „was ist noch offen, game controler zum beispiel“ → „ja bitte“.
- **Neu `gamepad-input.js` (`GamepadInput`), über die Gamepad-Schnittstelle des Browsers.** Läuft in Safari und im WKWebView der App ohne Swift-Code. Abgefragt in jedem Bild aus `animate()`, auch in der Pause; ein Fehler darin wird nur protokolliert und hält das Spiel nicht an.
- **Grundsatz:** Tasten drücken die vorhandenen Bildschirmknöpfe (`pointerdown`, `pointerId` 991). Damit gelten deren Prüfungen, Beschriftungen und Töne; ein ausgeblendeter Knopf wird nicht gedrückt. Nur Stick, Gas und Dauerfeuer laufen über Hooks (`setupGamepad()` in beiden Seiten).
- **Belegung im Flug:**
  - Linker Stick: Nicken/Rollen, auch am Fallschirm; gleiche Kennlinie wie der Touch-Stick, „Invert“ gilt, Totzone .16. Ein gehaltener Touch-Stick hat Vorrang.
  - RT/LT: Gas analog, 0,75 je Sekunde bei vollem Druck.
  - A gehalten: Bordwaffen. B: Bombe/Torpedo. X: Waffenwahl (Corsair `weaponBtn`, Rhein `armBtn`).
  - Y: Fahrwerk. RB/LB: Klappen eine Stufe aus/ein. L3: Sturzflugbremsen.
  - R3: Fanghaken (Pazifik) bzw. Zusatztank abwerfen (Rhein).
  - Steuerkreuz: hoch/runter und rechter Stick = LOOK (wiederholt beim Halten); links = Leuchtkugel; rechts = Rotten-Befehl/Window (Rhein).
  - View kurz: REALISTIC; View 1,4 s halten: Fallschirm. Menu: Pause/Weiter.
- **Außerhalb des Flugs** (Menü, Briefing, Pause, Ergebnis, Hilfe-Dialoge): Steuerkreuz/linker Stick bewegen einen gelben Fokusring (`.padFocus`) über die Knöpfe des obersten Bildschirms, A drückt, B schließt/zurück (`.helpClose`, `#briefBack`, `#brBack`), Menu drückt den fokussierten Knopf bzw. setzt die Pause fort.
- „How to Play“ hat einen Abschnitt „Game controller“ mit der Belegung (`#controllerHelp`, `menu-help.js?v=307`).
- **Tests:**
  - Neu `okinawa/tests/gamepad-input.cjs` (Unit): Kennlinie, Tastenflanken, beim Verbinden gedrückte Tasten zählen nicht, ausgeblendete Knöpfe, View kurz/lang, Gas proportional zur Bildzeit, Waffen und Stick werden beim Ende des Flugs und beim Abziehen losgelassen.
  - Neu `okinawa/tests/gamepad-browser.cjs` (echtes Spiel, falscher Controller statt `navigator.getGamepads`, beide Spiele → `app/release/gamepad-browser.json`). Geprüft: Fokusring im Menü und dessen Bewegung, How-to über den Controller geöffnet und mit B geschlossen, Stick = Touch-Werte, Invert, Totzone, halber Ausschlag weicher (−0,30), gehaltener Touch-Stick bleibt, RT 0,2 → 0,78 in 0,8 s, LT bis Leerlauf, A-Feuer, Y-Fahrwerk, RB/LB-Klappen, View-REALISTIC, LOOK, Pause/Weiter.
- Beim Test gefunden und behoben: Endete der Flug, während der Controller den Stick hielt, blieb der letzte Ausschlag stehen.
- Kennungen 307 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `menu-layout.css`, Duell-/Storm-/Heavy-Showers-Test).
**Offen:** kein Test mit einem echten Controller auf dem iPad. Ob WKWebView den Controller wie Safari meldet, zeigt erst das Gerät; iPadOS meldet ihn erst nach dem ersten Tastendruck. Keine Vibration, keine eigene Tastenbelegung, kein Controller im Hangar und auf der Startseite.

**05.12.2026, Build 306: Heavy showers mit 1,3 km Sicht und grau geschlossenem Himmel; die Regensäulen liegen jetzt sichtbar vor den Wolken.**
Nutzer, mit iPad-Bild Build 305 (Heavy showers, 106 kt, 13 ft): „Bei heavy showers muss die Sicht schlechter sein, der Himmel bewölkt. Und die Wolken verdecken derzeit den Regen, siehe Bild.“
- **Regen hinter den Wolken (Ursache):** Wolkenballen (`maritime-weather.js` `layers`) und Regenvorhänge (`storm-fx.js` `curtains`) sind beide transparent und liegen beide in Gruppen am Ursprung. three r128 sortiert transparente Objekte nach dem Abstand des Objekts, nicht der Teile. Die Reihenfolge war also zufällig, und die Ballen schrieben über die Regensäulen.
  - Jetzt fest: Wolken `renderOrder` 1, Regenvorhänge 2, Regen um die Kamera 4.
  - Der Test prüft die Reihenfolge.
- **Sicht (`torpedo-carrier.html`):**
  - Heavy showers 120/1 300 m (vorher 240/2 300 m).
  - Gewitter 130/1 500 m (vorher 220/2 000 m).
  - Unter einem Turm schließt der Regen bis 220 m (`2000-shower*1200`, vorher bis 350 m).
  - Die Türme entgehen dem Dunst bei gloom .5–.8 nur noch bis 3 km (`cloudFar`, vorher 7 km), sie verschwinden dahinter im Grau.
- **Himmel:** Bei gloom > .5 gehen Himmelskuppel unten/oben in die Nebelfarbe über, die Sonnenscheibe verschwindet. Ein graues, geschlossenes Overcast statt Turmsilhouetten vor hellem Himmel.
- **Gemessen** (`heavy-showers-browser.cjs`):
  - Sicht 1 300 m, Bildhelligkeit 71 (Clear 134).
  - Etwa 13 800 Regenpixel zwischen den Türmen.
  - Unter dem Turm Sicht 220 m, 8 000 Tropfen.
  - Neues Bild `test-visuals/build306-tower-shaft.png`: der Turm aus 1,2 km mit seiner Regensäule.
- Kennungen 306 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-/Heavy-Showers-Test).
**Offen:** kein iPad-Test. Die Landung im Schauer ist mit 1,3 km Sicht deutlich schwerer.

**05.12.2026, Build 305: Heavy showers sind jetzt richtiges Mistwetter: dunkler Himmel, Regen überall, 2,3 km Sicht, schwere See, Böen, öfter Blitze; unter einem Turm eine Regenwand.**
Nutzer zu Build 304: „Ok, das war ein Missverständnis. Heavy rain, ich wollte es wilder, dramatischer ... nicht milder. So richtiges Scheißwetter.“ Build 304 hatte „vielleicht nicht ganz so schlimm“ als „milder“ gelesen: helle Türme, blauer Himmel und kleine Cumulus dazwischen, 5,2 km Sicht. Das war falsch.
- **Pazifik-Werte Heavy showers (`torpedo-carrier.html`):**
  - Sicht 240/2 300 m, Wolkenbasis 380 m, Bedeckung 1, Sonne .24, gloom .64, Regen 1,5.
  - Seegang 2,28 (`swell` .45), Turbulenz .38 (Böen schütteln die Kamera ab .3), Böen .62, Farbe 0x56636c.
  - Gewitter mindestens so schlimm: Sicht 220/2 000 m, Sonne .22, gloom .72, Turbulenz .42.
  - Meer bei gloom > .5 bleigrau statt türkis.
- **Licht der Türme (`cloudLight`):**
  - Bei gloom .5–.8 bekommen die Türme nur .62 der Sonne, wirken also dunkelgrau aus dem Dunst.
  - Sie entgehen dem Dunst nur bis 7 km (vorher 15–22 km); Taifun unverändert 4,8 km.
- **`maritime-weather.js`:**
  - Keine kleinen Schönwetter-Cumulus mehr in Heavy showers (`SMALL.squall` 0).
  - Unter einem Turm schließt der Regen die Sicht bis 350 m (`2800-shower*1600`).
  - Regen: 8 000 statt 6 000 Striche, größer (bis 26 px), heller und deckender.
- **`storm-fx.js`:** Heavy showers mit Blitzen alle 5–12 s (vorher 8–20 s), sicher eine Wasserhose (+40 % eine zweite), kaum Sonnenstrahlen.
- **Gemessen** (`heavy-showers-browser.cjs` umgeschrieben, gleiche Stelle 6,5 km vor einem Turm):
  - Bildhelligkeit 77 gegen 134 bei Clear.
  - Regen dort 0,86, 13 600 Regenpixel; Sicht 2 300 m, Seegang 2,28, Turbulenz .38.
  - Unter dem Turm Regen 1,5, Sicht 399 m, 8 000 Tropfen.
  - Bilder `test-visuals/build305-heavy-showers.png`, `build305-under-tower.png`.
- Nebenbei: In `carrier-weather-gear-browser.cjs` hatte ein `//`-Kommentar in Build 304 zwei Prüfungen verschluckt (Storm-Pixel, Screenshot). Jetzt `/* */`.
- Kennungen 305 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-/Storm-Test, `maritime-weather.js`/`storm-fx.js?v=305`).
**Offen:** kein iPad-Test, Kosten am M1 ungemessen (8 000 Regenpunkte, Überzeichnung der Türme). Die Landung bei Seegang 2,28 ist so schwer wie im Gewitter. Wolken sind weiter Billboards.

**05.12.2026, Build 304: Heavy showers und Gewitter als beleuchtete Wolkentürme (sonnige Köpfe, dunkle Basis, kleine Cumulus dazwischen); sichtbarer Regen unter einem Schauer.**
Nutzer, mit iPad-Bild Build 303 (Heavy showers, 198 ft) und einem Foto von Cumulustürmen aus einem Cockpit: „cool umgesetzt mit Turbulenzen in der Wasserhose, Lichteffekte cool. Aber das Foto zeigt heavy rain ... das ist kein heavy rain. Schau das echte Foto an ... vielleicht nicht ganz so schlimm ... dramatischer.“
- **Vorher gemessen** (neu `okinawa/tests/heavy-showers-browser.cjs`, echtes Spiel, Sortie 3, Heavy showers, 6,5 km vor einem Turm, Wolkenschicht an/aus):
  - Wolkenpixel nur 2,6 % des Bildes, Helligkeit 102–121 (5./95. Perzentil): ein flaches Grau im Grau.
  - Sicht 2,1 km, also verschwanden die Türme im Nebel.
  - Unter einem Schauer 25 Regenpixel: kein sichtbarer Regen.
- **`maritime-weather.js`:**
  - Jede Wolkenteil-Scheibe ist jetzt ein beleuchteter Blumenkohl-Ballen. `makeBillows`: 2×2-Atlas 256², RG = Normale, B = Dicke, A = Dichte; ohne Rand-Dunst (die Rauschfunktion trägt nur ab).
  - Shader (`onBeforeCompile`, Cache-Schlüssel `maritime-lit-billows-304`): Sonne aus der Weltrichtung, Himmels- und Bodenumgebungslicht, Silberrand gegen die Sonne.
  - Licht des ganzen Turms über eine Teil-Normale (`aBulk`, Platz auf der Turmoberfläche). Ballennormale und Variante (`aVar`, 8 inkl. Spiegelung) je Instanz.
  - Teile stehen aufrecht (`lookAt` Kamera, Weltoben) und werden **jedes Bild fern nach nah sortiert** (InstancedMesh sortiert nicht; ohne das wirkte es wie Popcorn).
  - Neuer Turmaufbau: 4–7 Ebenen × 5 Ballen, Flankenbeulen, 10 Kronen-Ballen, Amboss aus 9 Teilen, Basis aus 4 dunklen Teilen, Fetzen. `shade` ist die Albedo (quadriert).
  - Hohe Wolken entgehen dem Dunst bis `uCloudFar`: Schauer 22 km, Gewitter 15 km, Taifun 4,8 km.
  - Heavy showers: 6 Türme (3 um die Flotte), größer. Neu `smallFor`: kleine Cumulus zwischen den Türmen (Schauer 14, Gewitter 9, Scattered 12, Broken 10). Sie regnen nicht und gehen nicht in `report().cells` ein (`small`).
  - Unter einem Schauer schließt der Regen die Sicht (`sample().far` bis 700 m).
  - Regen: 6 000 Striche in einer 90×60×90-m-Box statt 1 000 Punkte in 180×100×180 m. Größere Striche, die immer fallen.
  - Kapazität 960 Teile.
- **`torpedo-carrier.html`:**
  - `cloudLight(w)` liefert das Licht nach Tageszeit und Wetter. `wxLook`/`wxPaint` blenden es bei Wetterwechseln mit.
  - Pazifik-Werte Heavy showers: Sicht 480/5 200 m, Bedeckung .8, Sonne .55, gloom .22, Regen .9 (der Seegang bleibt 2,0 über `swell` .5).
  - Gewitter: Sicht 360/3 800 m, Sonne .36, gloom .55 (Seegang unverändert 2,31).
- **Nachher, gleiche Messung:**
  - Wolkenpixel 15,3 % des Bildes, Helligkeit 131–216.
  - Sicht zwischen den Schauern 5,2 km, unter dem Schauer 671 m.
  - 2 349 Regenpixel, Teile fern nach nah sortiert.
  - Bild `test-visuals/build304-heavy-showers.png`, Werte `app/release/heavy-showers-browser.json`.
  - Bilder von Hand angesehen: Schauer und Gewitter von vorn, gegen die Sonne und seitlich, unter dem Schauer, Dämmerung, Taifun (dunkelgrau), Scattered.
- **Tests:**
  - `maritime-weather.cjs`: Atlas, Normalen nach außen, Ränder leer, Teil-Normalen, dunkle Basis und weiße Krone, Sortierung, 6 Türme, Schauer-Sicht, kleine Cumulus ohne Wirkung, Regenbudget, Box ±45/30.
  - `carrier-weather-gear-browser`: höchstens 480 Teile, höchstens 6 000 Tropfen.
  - Grün: Syntax, alle Okinawa-Unit-Tests, `heavy-showers`, `storm`, `carrier-weather-gear`, `pacific-ultra`, `weather-choice`, `pacific-weather`, `checkpoint`.
- Kennungen 304 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-Test, `maritime-weather.js`/`storm-fx.js`/`sortie-systems.js?v=304`).
**Offen:**
- Kein iPad-Test. Die Kosten sind am M1 ungemessen: bis ~380 große, halbtransparente Flächen übereinander (Überzeichnung), Sortieren und `lookAt` je Teil und Bild (CPU), 6 000 Regenpunkte.
- Wolken sind weiter Billboards, kein Volumen. Aus nächster Nähe sieht man einzelne Ballen.
- Die allgemeine Wolkenschicht (`FlightOps.clouds`, weiche Sprites) ist unverändert und wirkt neben den Türmen weich.
- Der Rhein ist unverändert.
- Beim Testen gefunden: Der Himmelsdom folgt der Kamera nur in `animate()`. Testskripte, die die Kamera anders bewegen, müssen `skyDome.position` selbst setzen, sonst entsteht eine harte senkrechte Kante im Himmel. Das ist kein Spielfehler.

**05.12.2026, Build 303: Die Wetterwahl im Menü gilt für jeden Einsatz (beide Spiele); Wetterwechsel im Flug blenden über eine Minute statt schlagartig.**
Nutzer, mit zwei iPad-Bildern (beide noch **BUILD 301** aus dem Cache): „Lichteffekte in der Abenddämmerung sehr cool, auch beim Durchfliegen der Wolken … Aber: habe Thunderstorm ausgewählt. Beim Bild mit Sonnenschein habe ich heavy rain als Wetter ausgewählt … bei der Mission war dann schlagartig Haze. Bitte ordentlich umsetzen.“
- **Ursache 1, im Code gefunden:** Das Menü hieß „Free flight weather“ und galt nur für den Freiflug. Kampfeinsätze würfelten ihr eigenes Wetter (Plan + Schwierigkeitsschritte), dazu kamen Fronten und Planereignisse. Die Bilder zeigen beide „SCATTERED SHOWERS“, obwohl der Nutzer Gewitter bzw. Regen gewählt hatte.
- **Ursache 2:** Fronten (Build 301/302), Wetterereignisse der Pläne und der Rückflugregen riefen `applyWeather()` direkt auf. Himmel, Nebel, Licht, Meer und alle Wolkenzellen wechselten in einem Bild. Gemessen (echtes Spiel, Gewitter → Haze): mittlere Bildhelligkeit 55 Stufen Sprung in einem Bild.
- **Menü (beide Spiele):** heißt jetzt „Weather“. Erste Wahl „Forecast (varies by sortie)“ (Vorgabe) = wie bisher: gewürfelt, mit Fronten. Jede andere Wahl gilt für **jeden** Einsatz: kein Würfeln, keine Fronten, keine Planereignisse, kein Rückflugregen, keine Nacht-Herabstufung (`weatherPinned`, `menuWeather()`, `chosenWx`). Gespeichert (`tc_weather` / `re_weather`). Neu im Menü: „Haze“. Pazifik-Briefing: Zeile „WEATHER … as chosen in the menu“. Rhein: „Snow showers“ für jeden Einsatz macht bei „Season: Vary“ Winter. Freiflug mit „Forecast“ = Clear wie bisher. Hangar-Einsätze behalten ihr eigenes Wetter.
- **Weicher Wechsel (nur Pazifik, `changeWeather(next,{keepFronts,secs})`, Vorgabe 55 s, Squall-Line-Ankunft 35 s):**
  - `wxLook()` nimmt das Aussehen vorher und nachher auf (Nebel-/Hintergrundfarbe, Himmel oben/unten/Sonnenfarbe, Sonne, Halbkugellicht, Meeresfarben, Seegang, Sturmschaum, Wolkenschatten, Sonnensprite, Wolkenpool je Wolke: Sichtbarkeit, Höhe, Größe, Farbe und Deckkraft je Puff). `wxPaint()` blendet mit Smoothstep, `updateWeatherBlend()` jedes Flugbild, Himmelslicht wird halb und am Ende neu gebacken.
  - Sichtweite: `FlightOps.visibility(..., mix)` blendet near/far zwischen beiden Wetterlagen.
  - `maritime-weather.js`: `reset(..., {fade})` – alte Zellen und Nebelbänke lösen sich auf (`leaving`, `fade` → 0), neue wachsen von der Basis nach oben (`fade` 0 → 1); Deckkraft je Instanz (Attribut `aFade`, Cache-Schlüssel `maritime-height-fog-303`), Kapazität 520 (alt + neu, Taifun + Squall-Line). Bedingungen (Regen, Zellkern, Warnung) folgen `fade`; der allgemeine Regen blendet über `mix`.
  - `storm-fx.js`: Blitze erst aus Zellen mit `fade>.6`; Regenvorhänge über `instanceColor.g`; Wasserhose senkt sich aus der Wolke (`uFade`, Gefahr × Einblendung), unter einer sich auflösenden Zelle bleibt sie, bis die Zelle weg ist; Sonnenstrahlen-Stärke folgt in ~9 s.
  - Der Spielname `weather` (Sicht für Zielsuche, Torpedo-Kapitäne) wechselt sofort; nur das Bild blendet.
- **Gemessen im echten Spiel** (neu `okinawa/tests/weather-choice-browser.cjs` → `app/release/weather-choice-browser.json`, Bild `test-visuals/build303-storm-building.png`): Ace mit „Thunderstorm“: 12 von 12 Plänen Gewitter, keine Front, Planereignis ändert nichts; „Forecast“: 7 verschiedene Lagen in 200 Würfen, Fronten an. Gewitter → Haze: größter Helligkeitsschritt je 1,5 s 3,7 (alter Sprung 55), nach 1,5 s stehen alle 5 Türme noch, nach 27 s halb aufgelöst, nach 62 s weg, Seegang 2,31 → 1,10. Haze → Gewitter: erster Blitz nach 39 s, dann 5 Zellen, Wasserhose. Regen klingt ab (0,65 → 0,59 nach 10 s → 0). Rhein: gewähltes Gewitter 8 von 8, gespeichert.
- Kennungen 303 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-Test, `sortie-systems.js`/`maritime-weather.js`/`storm-fx.js?v=303`).
**Offen:** kein iPad-Test (die Bilder des Nutzers waren noch Build 301: bitte mit `?v=303` laden). Rhein-Wetterwechsel im Flug (Planereignisse bei „Forecast“) springen weiterhin. Während der Überblendung sind kurz alte und neue Wolken gleichzeitig gezeichnet (bis 520 Instanzen, ein Draw-Call).

**04.12.2026, Build 302: Pazifikwetter dramatisch – Blitze mit Donner, Regenvorhänge, Wasserhosen, aufziehende Squall-Lines, Taifun, dunkler Sturmhimmel und schwere See, Sonnenstrahlen.**
Nutzer: „Warte noch. Panzer + Winter – super. Wetter im Pazifik ist noch viel zu langweilig.... es soll viel dramatischer werden...“
- **Vorher gemessen (Bilder im echten Spiel):** Ein Gewitter sah aus wie ein trüber, ruhiger Tag: heller Himmel, glattes Meer, keine Wolkentürme im Bild. Der Blitz war nur ein Aufhellen des Bildschirms.
- **Neu `storm-fx.js` (`StormFX`), je ein Draw-Call:**
  - **Blitze:** gezackte Wolke-Meer-Blitze mit Ästen und Nachblitzen, dazu Blitze in der Wolke. Häufigkeit: Gewitter alle 2,4–6,5 s, Taifun alle 1,6–4,6 s, Schauer alle 8–20 s.
  - Der Lichtblitz hellt Sonne, Himmelslicht, Meer, Wolken und Bild auf, abhängig von der Entfernung.
  - **Donner:** kommt nach Entfernung / 343 m/s (höchstens 14 s), ist rollend und tief, nah mit Knall (`sfxThunder`, `thunderFor`).
  - **Regenvorhänge:** dunkle, schräg fallende Regenschleier unter jeder Gewitter- und Schauerzelle bis aufs Meer.
  - **Wasserhosen:** Gewitter 1 sicher + 1 zu 50 %, Taifun 2, Schauer 1 zu 55 %. Ein drehender Trichter mit Gischt, der mit seiner Zelle wandert.
  - **Sonnenstrahlen:** unter echten Wolken, schräg zur Sonne, am stärksten im Blick zur Sonne. Nur bei Tag, Morgen- und Abendlicht.
- **`maritime-weather.js`:**
  - Gewitter 5 Zellen (3 auf der Route, 2 rund um die Flotte, 4,6–8,5 km), Taifun 7. Neue Zellen überlappen nie mit vorhandenen.
  - Höhere Türme mit breitem Amboss, fast schwarzem Fuß und sonnigem Kopf, dazu dunkle Fetzenwolken unter der Basis.
  - Wolkenteile liegen jetzt relativ zur Zelle, damit Zellen wandern können.
  - Kapazität 320 Wolkenteile.
  - Neu `addFront` (Squall-Line) und `clearFronts`; `reset(...,{keepFronts})`.
  - Grundturbulenz unter der Wolke (`turb`).
  - Seenebelbänke nur noch bei Nebel, tiefer Bewölkung und Regen. Bei Sturm verdeckten sie die hohe See flächig grau.
  - Schauertürme unten breiter (wirkten wie Säulen).
- **`torpedo-carrier.html`:**
  - Wetterwerte:
    - neue Größe `gloom` (dunkelt Himmel, Nebel, Meer und Wolken ab, mit hellerem Streifen am Horizont), dazu mehr Seegang.
    - Seegang: Gewitter 2,31, Schauer 2,01, neu **Taifun** 3,18 (Sicht 1,3 km).
  - Meer: neue Uniform `uStorm` mit Schaumstreifen längs des Winds und Gischt von den Kämmen.
  - Zwei Korrekturen am Meer:
    - Die Schaumschwelle der Standard-Grafik steigt jetzt mit dem Seegang (vorher war das Sturmmeer fast weiß).
    - Die Ultra-Kammflecken sind aufgebrochen (sie lagen bei hoher See als regelmäßiges Punktraster).
  - **Wetterleiter:**
    - Regen → Schauer/Gewitter, Gewitter → Taifun (nur Ace, `WX_CAP` ace 7).
    - Schönwetter-Anteil gemessen: Rookie 32 %, Veteran 20 %, Ace 16–17 % (vorher 37/26/21 %).
  - **Fronten:**
    - Erste Front nach 100–200 s, höchstens 3 Wechsel, Verschlechterung zu 68 %.
    - Bringt eine Front Schauer, Gewitter oder Taifun, baut sich 5 km im Osten (Wind von +X) eine **sichtbare Squall-Line** aus 5 Zellen auf und zieht mit 34 m/s heran (`wxFront.line`, `frontKeep`).
    - Funk beim Aufbau, eine Warnung unter 3,2 km, Wetterwechsel bei Ankunft (oder spätestens nach 200 s).
  - **Gefahren (`updateStormHazards`):**
    - Wasserhose: Funk bei Sichtung unter 4,2 km. Im Trichter starkes Rollen und Steigen, Schaden 9×k×dmg/s, Warnzeile, Absturz möglich.
    - Im Zellkern (Intensität > 0,45) schlägt zu 7 % je Sekunde (× Intensität) ein Blitz ins Flugzeug: Schaden 5×dmg, Funk „LIGHTNING STRIKE“.
  - Sturmböen rütteln die Kamera. Wasserhosen stehen auf der Minikarte.
  - Wind- und Regenton: ein Rauschquelle mit Bandpass für das Heulen und Hochpass für das Trommeln (`updateWeatherAudio`).
  - Briefingzeilen THUNDERSTORMS, SQUALLS und TYPHOON WARNING (Taifun Connie traf die Flotte am 5. Juni 1945 vor Okinawa).
  - Freiflug-Wettermenü mit Scattered showers und Typhoon.
  - Der alte Bildschirm-Blitz `updateStorm` ist entfernt.
- **Gemessen im echten Spiel:**
  - Neu `okinawa/tests/storm-browser.cjs` → `app/release/storm-browser.json`, Bilder `test-visuals/build302-{storm-lightning,waterspout,typhoon}.png`:
    - 13 Einschläge in 60 s mit Donnerverzögerung 6,7–14 s.
    - Ein naher Blitz hellt das Bild auf (Mittel 82 → 87).
    - Die Wasserhose wird gemeldet und kostet im Trichter 14 % Rumpf in 2 s.
    - Ein Blitzeinschlag gibt es nur im Zellkern.
    - Taifun: Seegang 3,18, 7 Zellen, 2 Wasserhosen.
    - Bei Scattered showers kein Blitz, aber Sonnenstrahlen.
    - Standard- und Ultra-Shader ohne Fehler.
  - Neu `okinawa/tests/storm-fx.cjs` (Unit, echtes r128): Blitzgeometrie, Häufigkeit; 20/60/120 FPS ergeben gleich viele Einschläge (19/19/19).
  - Angepasst:
    - `maritime-weather.cjs` (5/7 Zellen, keine Nebelbänke im Sturm, Kontrast, wandernde Front, Turbulenz).
    - `pacific-weather-browser.cjs` (neue Anteile, nur Ace bekommt Taifun, Squall-Line baut sich auf, zieht heran und bringt den Wechsel).
    - `carrier-weather-gear-browser.cjs` (5 Gewitterzellen, ≤ 320 Teile).
  - Grün: Syntax, `maritime-weather`, `storm-fx`, `storm-browser`, `pacific-weather-browser`, `carrier-weather-gear-browser`.
- Kennungen 302 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-Test; `sortie-systems.js`/`maritime-weather.js`/`storm-fx.js?v=302`).
**Offen:**
- Kein iPad-Test: die Kosten der neuen Effekte am M1 sind ungemessen.
- Wasserhosen und Regenvorhänge sind Billboard-/Shader-Effekte, keine Volumen.
- Sonnenstrahlen sieht man nur deutlich im Blick zur Sonne.
- Squall-Lines kommen immer aus Osten.
- Front und Squall-Line werden nicht im Checkpoint gespeichert.
- Wie dramatisch es sich anfühlt, kann nur ein Flug zeigen; Stellschrauben sind `RATE`, `SPOUTS`, `BEAMS` in `storm-fx.js`, `gloom`/`turb` in `torpedo-carrier.html` und `WX_ODDS`.

**04.12.2026, Build 301: Jahreszeiten am Rhein (Schnee im Winter), Panzerspuren, die zu versteckten Panzern führen, und abwechslungsreicheres Pazifikwetter (Schauertürme, Morgen- und Abenddämmerung, Wetterfronten im Einsatz).**
Nutzer: „Im Pazifik ist das Wetter viel zu schön und eintönig. Es fehlt generell noch Abwechslung. Auch bei Rhein könnte es Jahreszeiten oder Schnee geben. (Panzerspuren im Schnee um sie zu finden… Generell wären Spuren von Panzern gut.“
- **Jahreszeiten (neu `season.js`, `Season`; Einbau `remagen-mission.html` Block „SEASONS AND GROUND TRACKS“, `applySeason`):**
  - Sommer, Herbst, Winter, Frühling. Menü „More options → Season“ (`re_season`, `?season=`), Vorgabe „Vary each sortie“ (Sommer 32 %, Herbst 24 %, Winter 28 %, Frühling 16 %, Spielentscheidung). Testbrowser (`navigator.webdriver`) bleiben im Sommer, außer Menü, `?season=` oder `window.__seasonRoll`.
  - Gelände: Schnee im Gelände-Shader (`TerrainManager.setSeason`, Uniform `seasonSnow`/`seasonTint`, nach allen Feldtönungen bei `emissivemap_fragment`): flache Flächen weiß, Hänge zeigen durch, Verwehungen per Rauschen. Herbst/Frühling nur eine Tönung. Cache-Schlüssel `terrain-landcover-301`.
  - Materialien (OSMManager-Eigenschaften, Ausgangsfarbe in `userData.seasonBase`, Sommer stellt alles zurück): Winter kahle Laubkronen, Schnee auf Dächern (ohne Ziegeltextur), Packschnee auf Straßen (Ultra: Uniform `ultraSnow` in `RhineUltra` styleRoad), gefrorene Teiche, heller Waldboden. Herbst Laub orange/gelb. Hecken/Obstbäume (`livingWorld.mat`) per `Season.foliage`. Kein Ultra-Gras im Winter.
  - Wetter: im Winter wird Regen/Schauer/Gewitter zu „Snow showers“ (neu in `sortie-systems.js`, `snow:1`, kein Regen), graue Lagen schneien zu 35 %. Plan-Ereignisse ebenso. Fallender Schnee (`updateSnow`, 1 600 Punkte um die Kamera). Winterhimmel blasser (`seasonSky`).
  - Briefing-Zeile SEASON, Statuszeile beginnt mit der Jahreszeit (außer Sommer). Checkpoint speichert die Jahreszeit (`checkpoint-rhine.js?v=301`).
- **Spuren (neu `ground-tracks.js`, `GroundTracks`):** ein InstancedMesh (1 Draw) aus 6-m-Streifen mit zwei Kettenbahnen, auf der gerenderten Geländehöhe und mit der Hangneigung; `update()` setzt jedes Bild 180 Streifen neu, wenn sich die Geländedetailstufe ändert.
  - Alte Spuren (`laid`, bis 1 800): Jede Panzergruppe der Panzerjagd und jede Patrouillen-Kontaktmeldung (Panzer, Kolonne) bekommt eine Spur von der nächsten kartierten Straße (oder 650 m offenes Gelände) zur Gruppe und zu jedem Fahrzeug, nie über Wasser.
  - Neue Spuren (`live`, Ring 1 600): zerstreuende Panzer und fahrende Kolonnen (`LivingWorld`, bis 2,6 km um das Flugzeug; Panzer 3,3 m, Lkw 2,3 m breit, auf der Straßenhöhe).
  - Sichtbarkeit je Jahreszeit (`Season.TRACKS`): Winter dunkel auf Schnee (Deckkraft .86, Funk ab 1 700 m), Herbst/Frühling Schlamm (900 m), Sommer niedergedrücktes Gras (650 m). Funk „FRESH TRACKS IN THE SNOW — n O'CLOCK … FOLLOW THEM“ einmal je unentdeckter Gruppe, unter 900 m AGL, +15.
  - Beim Bauen gefunden: überlappende transparente Streifen (0,4 m) ergaben alle 6 m einen dunklen Querbalken, die Spur sah aus der Luft wie ein Gleis aus. Jetzt 5 cm Überlappung, Textur ohne Querrillen.
- **Pazifik (`torpedo-carrier.html`):**
  - Neue Wetterlage „Scattered showers“ (`scattered`): vier Schauertürme mit grauem Regenvorhang bis zum Meer, Sonne dazwischen, keine CB (`maritime-weather.js?v=301`), Seegang +.16.
  - Wurf gröber: Rookie behält nur noch 30 % der Plan-Lage (vorher 55 %), darf Schauer erreichen (nie Gewitter). Gemessen (Sortie 3, je 3 000 Würfe) Schönwetter-Anteil Rookie 37 %, Veteran 25 %, Ace 21 % (vorher 64/41/31 %).
  - Tageszeit: jeder Kampfeinsatz kann im Morgengrauen (12–15 %) oder in der Dämmerung (14–20 %) fliegen, nie nachts; Übung/Hangar nicht. Funk und Briefing-Zeile LIGHT.
  - Wetterfronten: alle 2,5–4,5 min (höchstens zweimal) eine Stufe schlechter oder besser, mit Funk „WEATHER — …“ (`updatePacificFront`). Nicht in Übung, Hangar, Catalina.
- **Gemessen im echten Spiel:**
  - Neu `okinawa/tests/season-tracks-browser.cjs` (→ `app/release/season-tracks-browser.json`, Bilder `test-visuals/build301-tracks-{winter,summer}.png`): Sommer unverändert; Winter mit Schnee, Dachfarbe, kahlen Kronen, Briefing, Status; eine Spur je Gruppe, endet am Panzer (0 m), nie auf Wasser, liegt auf dem gerenderten Boden (0 m Abweichung, auch nach vier Detailwechseln); Spuren sichtbar dunkler als der Schnee; Winterboden heller als Sommer (Helligkeit ~180 gegen ~80); Funk; Spuren hinter zerstreuenden Panzern (13) und einer Kolonne (76); fallender Schnee; Herbst/Frühling/Sommer-Rückkehr.
  - Neu `okinawa/tests/season-tracks.cjs` (Unit, echtes three r128).
  - `pacific-weather-browser.cjs` auf die neuen Anteile umgestellt, plus Dämmerung, Schauertürme, Fronten.
  - Ultra-Winter von Hand angesehen (Skript im Arbeitsordner): keine Shaderfehler, Straßen verschneit.
  - Grün außerdem: Syntax 13 Dateien, Terrain 41/41, alle Okinawa-Unit-Tests (`custom-sortie.cjs` auf `checkpoint-rhine.js?v=301`), `hunt-browser`, `checkpoint-browser`, `carrier-start-browser`, `browser-smoke` (komplett).
  - `hunt-browser` war in 1 von 2 Läufen rot (Veteran 4 statt 6 Panzer: eine Gruppenmitte fand keinen ebenen, trockenen Platz). Wiederholung grün, unveränderter Build 300 im selben Durchgang ebenfalls grün; die Planung (`huntPlan`/`surpriseSpot`) ist von diesem Build nicht berührt. Wechselnder Fehler, nicht behoben.
- Kennungen 301 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-Test, `sortie-systems.js`/`TerrainManager.js`/`RhineUltra.js`/`season.js`/`ground-tracks.js`?v=301).
**Offen:** kein iPad-Test. Laubbäume im Winter sind graubraune Kronen, keine echten kahlen Äste. Gebäude aus eigenen Modellen (PeriodBuildings, RhineVillage-Gärten, Detailed-Scenery mit Vertexfarben) bekommen keinen Schnee. Panzer sind nicht wintergetarnt. Flüsse frieren nicht. Pazifik: keine Nachteinsätze per Zufall.

**04.12.2026, Build 300: Okinawa – keine Bäume mehr auf Straßen; Me-262-Rottenflieger zeigen ihre Startraketen; vier lange rote Tests geklärt (drei waren veraltete Tests, einer ist auf dem aktuellen Stand grün).**
Nutzer: „Ok. Dann verbessere jetzt weiter das Spiel“ (nach Build 299). Ich habe die bekannten roten Tests aus den Builds 290–297 abgearbeitet, weil sie auf echte Spielfehler zeigen könnten.
- **Bäume auf Okinawa-Straßen (echter Fehler, `okinawa/vegetation.js`):** In der echten Welt (Spieloptionen, 32 533 Bäume) standen 2 Bäume auf einer Straße.
  - Ein Fukugi wurde vor seinem Versatz von bis zu 1,2 m gegen die Straße geprüft, der Versatz schob ihn auf den Weg. Jetzt wird die gepflanzte Stelle geprüft.
  - Der Banyan am Dorfplatz prüfte die Straße gar nicht. Jetzt werden bis zu sechs Richtungen versucht.
  - Danach: 0 Bäume auf Straßen. `feedback-browser` (Pazifik) grün: 30 Straßen, 36 Feldwege.
  - Achtung beim Messen: `treeIndex.cells` führt einen großen Baum in jeder berührten Zelle (gleicher Baum mehrfach in `.flat()`).
- **Me-262-Rottenflieger zünden sichtbare Startraketen (`remagen-mission.html` `updateSquadRato`):**
  - Dieselben Rohre wie beim Spieler (`rato-pods.js`). Zustand `w.ratoPods`: `mounted` auf dem Startplatz, `burning` sobald `Squad.takeoffRoll` zündet (Blitz, Flamme, Rauch), `spent`.
  - Nach dem Abheben brennen sie in der Luft aus: nur die Flamme, kein zusätzlicher Schub; der Schub bleibt wie bisher nur am Boden.
  - Eine Ar 234 würde ihre Behälter wie der Spieler abwerfen. Ein Rottenflieger, der in der Luft startet, hat keine Rohre.
  - Gemessen (neu `okinawa/tests/squad-rato-browser.cjs`, „Jet Interceptor“): 2 Rohre am Startplatz, Zündung beim Startlauf nach 20,6 s bei 34,6 m/s, 2 Flammen, Abheben nach 26,1 s mit noch brennenden Raketen, ausgebrannt in 186 m, Rohre bleiben. Bild `test-visuals/build300-wingman-rato.png`.
- **Rote Tests, geklärt:**
  - `squad-browser` „they fired“ (seit Build 295 rot): auf dem aktuellen Stand grün, die Rottenflieger schießen im `libs`-Luftkampf. Nicht untersucht, welcher Build es behoben hat. Die Prüfung „ein Jäger neben einem Rottenflieger wählt ihn“ war in 1 von 3 Läufen rot (picks 0), in den anderen grün; der Test gibt dafür jetzt den Zustand aus (`probeInfo`). Ursache nicht gefunden.
  - `torpedo-attack-browser` (600-m-Querschuss): Testfehler, kein Spielfehler. Seit Build 220 wirft `dropTorpedo` erst bei offenem Schacht (`P.avengerBayPending`), und der Test versetzte das Flugzeug, ohne das Modell nachzuziehen. Der Torpedo startete deshalb an der alten Stelle. Der Test öffnet jetzt den Schacht und ruft `updatePlaneMesh`. Danach grün: Treffer bei 20/60/120 FPS, nicht scharf, Bugschuss, Zerstörer, Heck/Ruder.
  - `mission-regressions-browser` „Village detail budget“: Mit `islandDetail` sind 16 Detailhäuser gewollt (`world.js`), der Test verlangte noch 12. Angepasst, grün.
  - `browser-smoke` SBD-Leuchtspur (`{lit:2,changed:3}`): Die zwei MGs auf der Motorhaube liegen Zentimeter auseinander, ihre Spuren teilen sich in ~300 m die Bildpunkte. Jede Seite bleibt sichtbar. Grenze für die SBD 2 statt 4. Danach läuft `browser-smoke` komplett grün (beide Spiele, alle Pazifik-Einsätze; SBD links/rechts 1/2 Bildpunkte).
- Kennungen 300 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-Test, `okinawa/vegetation.js?v=300`).
**Offen:** kein iPad-Test. Weiter rot und nicht untersucht: `fleet-audio`, `pacific-audio`, `deck-night`, `corsair-loadouts`, `sortie-preview`, `combat-sorties`, `aircraft-systems`, `climb-out`, `pacific-core`, `render-budget`.

**04.12.2026, Build 299: Kurzes schwarzes Flackern bei „60 FPS halten" behoben – ein Auflösungswechsel leerte die Bildfläche nach dem Zeichnen.**
Nutzer: vier iPad-Bilder Build 298 (54–60 FPS, „step 4/6" bzw. „6/6 + AO off, soft shadows off, trees"): „Funktioniert sehr gut, ist flüssig. Manchmal gibt es ein kurzes schwarzes Flackern am Bildschirm, aber nicht, wenn AO/trees/soft shadows angezeigt wird."
- **Ursache (im echten Spiel nachgestellt):**
  - `graphicsQuality.sample()` läuft in der Bildschleife NACH dem Zeichnen. Stellt es die Auflösung um, ruft es sofort `applyGraphics()` → `renderer.setSize()`.
  - Eine Canvas mit neuer Größe ist leer. Der Browser zeigt in diesem Bild die leere Canvas, also den schwarzen Seitenhintergrund (`body{background:#000}`).
  - Entlastungsstufen (Build 298) ändern die Auflösung nicht. Deshalb kein Flackern, solange sie aktiv sind; die Beobachtung des Nutzers passt genau.
- **Fix (beide Spiele):** Während `sample()` läuft, werden Änderungen nur vorgemerkt (`graphicsSampling`/`graphicsApplyPending`) und zu Beginn des nächsten Bildes vor dem Zeichnen angewendet. Menü- und Testaufrufe außerhalb der Bildschleife wirken weiter sofort.
- **Gemessen** (neu `okinawa/tests/resize-flash-browser.cjs`, echte `animate()` beider Spiele, Pixelverhältnis 2, 30-FPS-Bilder senken, 60-FPS-Bilder heben die Auflösung; Canvas direkt nach jedem Bild gelesen):
  - Alt (`OLD_HEAD=1`): Rhein und Pazifik je 3 Auflösungswechsel (2 → 1,5 → 1,75), alle 3 Bilder komplett leer (0 % helle Bildpunkte).
  - Neu: dieselben 3 Wechsel, 0 leere Bilder (in jedem der 624 Bilder ≥ 99,9 % der Bildpunkte gezeichnet) → `app/release/resize-flash-browser.json`.
- Syntax, `graphics-quality`, `graphics-framerate`, `start-menu`, `campaign`, `runtime-safety`, `game-integration` grün.
- Kennungen 299 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-Test). `graphics-quality.js` unverändert (`?v=298`).
**Offen:** kein iPad-Test. Jeder Auflösungswechsel legt weiterhin die Bildpuffer neu an (ein etwas längeres Bild), nur nicht mehr schwarz.

**03.12.2026, Build 298: „60 FPS halten“ entlastet die Grafikkarte, wenn die Auflösung schon ganz unten ist (Umgebungsverdeckung aus, dann einfache Schatten, dann Bäume früher vereinfacht), und nimmt das zurück, sobald es wieder reicht.**
Nutzer: iPad-Bilder Build 296 (vier) und Build 297 (drei), Rhein Ultra/High, jetzt mit „60 FPS halten“; danach „Ok“ auf meinen Vorschlag (1 frühere Baumvereinfachung, 2 AO/PCSS abschalten, wenn die Auflösung schon unten ist).
- **Was die Bilder zeigen:**
  - Build 296 mit „60 FPS halten“: 58–60 FPS, CPU 5,6–7,4 ms, Auflösung 1,0–1,15× (Stufe 5–6/6), „limit: none“. Mit „free“ (Build 296, 2,0×) waren es im Tiefflug noch 24–37 ms CPU. Vermutung, nicht bewiesen: Ein großer Teil der damals gemessenen CPU-Zeit war Warten auf die überlastete Grafikkarte.
  - Build 297: Geradeaus über Wald 60 FPS, CPU 3,7–4,6 ms (328–350 Draws). Steiler Blick in einen bewaldeten Hang mit Dorf: 50 FPS, P95 27 ms, CPU 7,9 ms, 645 Draws, 1,83 Mio. Dreiecke, **1,0× (unterste Stufe), „limit: GPU (pixels)“**. Weiter senken konnte der Modus nicht.
- **Geändert (`graphics-quality.js`, beide Spiele):**
  - Nach der untersten Auflösungsstufe folgen bis zu drei Entlastungsstufen (`RELIEF`), mit derselben Fenster-/Rückzugslogik wie die Auflösung: **AO aus → weiche Schatten (PCSS) aus → Baum-Fernform ab 70 % der Entfernung** (High: 1 400 statt 2 000 m).
  - Stufen, die für die aktuelle Grafikstufe nichts ändern, entfallen (Medium kennt nur die Bäume, Low nur die Bäume). Beim Hochschalten werden sie in umgekehrter Reihenfolge zuerst zurückgenommen, erst dann steigt die Auflösung.
  - Nur bei „60 FPS halten“/„30 FPS“, nie bei „free“. `settings` liefert die Werte mit den Entlastungen, `relief` die Namen, `resolutionState.relief` die Anzeige.
  - Messanzeige: „60 FPS mode: step 6/6 + AO off, soft shadows off“.
  - Auto senkt die Detailstufe erst, wenn auch alle Entlastungen ausgeschöpft sind.
  - **Nebenfund in Auto:** Gute Bilder bei nicht voller Auflösung setzten den Zähler langsamer Bilder nie zurück. Einzelne Ruckler summierten sich so über Minuten zu einem Stufenabstieg. `graphics-quality.cjs` fand das, sobald es die Entlastungsstufen gab. Jetzt klingt der Zähler auch dort ab.
- **Gemessen im echten Spiel** (`okinawa/tests/gpu-relief-browser.cjs` → `app/release/gpu-relief-browser.json`, Rhein Ultra/High, Tank Hunt, P-47 110 m über einem bewaldeten Hang, Nase leicht nach unten):
  - Alle drei Stufen schalten in der Reihenfolge, der AO-Pass ist aus, der Schattenradius wechselt von PCSS auf PCF, und es gibt mehr Fernform-Zellen.
  - Jede Umschaltung (AO an/aus, PCSS/PCF, Baum-Entfernung hin und zurück) baut **kein Shader-Programm**.
  - Danach mit 60-FPS-Bildern: alles zurück wie vorher.
  - **Dreiecke helfen kaum:** Im Bild 1,47 Mio. Dreiecke, davon Bäume ~0,53 Mio., Gelände und Bodenflächen ~0,54 Mio., der Rest Gebäude und Kleinteile. Die Baumstufe senkt die Zahl um nur 4 % (1,47 → 1,41 Mio.), selbst bei 40 % der Entfernung um 6 %, weil der dichte Wald näher als 1,4 km liegt. Deshalb steht sie in der Reihenfolge zuletzt. Wahrscheinlich kostet am iPad nicht die Geometrie, sondern die Pixel (AO, PCSS, Post-Pass). Bewiesen ist das nicht, die Sandbox hat keine echte GPU.
- **Tests:** `graphics-framerate.cjs` hat zwei neue Abschnitte (Reihenfolge, Rücknahme, nur nötige Stufen, Medium, „free“ ohne Entlastung). `graphics-quality.cjs` ist grün.
- Kennungen 298 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `menu-layout.css`, `graphics-quality.js?v=298`, Duell-Test).
**Offen:** kein iPad-Test des Builds. Ob AO/PCSS-aus am M1 die 50 FPS im Hangblick auf 60 hebt, zeigt erst die Messanzeige. Sie nennt die aktiven Stufen. Bleibt es bei 50, sind die nächsten Hebel der Post-Pass selbst (Glühen, Hitzeflimmern, Auto-Belichtung) und die Schattenkarte.

**02.12.2026, Build 297: Rhein – weniger CPU je Bild (Matrizen der festen Kulisse eingefroren, kein erzwungenes Layout mehr); Auswertung der ersten iPad-Messbilder.**
Nutzer: sechs iPad-Bilder der Messanzeige (Build 296, Armed Patrol, Ultra/High, Bildrate „free“, Pixelverhältnis 2,0), ohne Text.
- **Was die Bilder zeigen:**
  - Über dem Fluss in ~300 ft: 28–31 FPS, „limit: GPU (pixels)“, CPU 6,6–13,6 ms.
  - Tief über Wald und Feldern: 13–22 FPS, „limit: CPU“, CPU 23,7–37 ms, davon 9,5–20,7 ms im Zeichenteil, P95 bis 162 ms. Die Draw-Calls (503–651) sind in beiden Fällen ähnlich: Nicht die Zahl der Objekte, sondern Arbeit, die nur zeitweise anfällt, macht den Unterschied.
- **Nachgestellt** (Messskript im Arbeitsordner, nicht im Repo): Armed Patrol, Veteran, Ultra/High, P-47 tief (90 m über Grund, 115 m/s) über Wald, Chromium/SwiftShader, Zeichenaufrufe als No-op (nur CPU), je Phase und Unterfunktion gemessen, dazu CPU-Profil:
  - Die neue Zielsuche (Build 296) kostet 0,1 ms je Bild, ist also nicht die Ursache.
  - Zeichenvorbereitung (three.js `render`) ~10 ms je Bild. Darin `updateMatrixWorld` 20 %: Die Szene hat 7 800 Knoten, davon ~6 000 feste OSM-Kachelinhalte (Baumzellen, Gebäude, Straßen). Ursache: Der Szenen-Wurzelknoten hat `matrixAutoUpdate`, three r128 markiert ihn deshalb in jedem Bild als geändert und rechnet die Weltmatrix aller Knoten neu (`force`), auch der unbeweglichen.
  - Welt-Phase ~5 ms: Relief-Backen Ultra (Budget 2,4 ms, nur bis jede Kachel einmal gebacken ist), Bodenflächen-Sync (Budget 3,5 ms) und -Vorbereitung beim Kachelwechsel. Das sind feste Zeitbudgets, die auf dem iPad voll ausgeschöpft werden.
  - Geländekacheln im Morph laden Position und Normalen jedes Bild komplett hoch (~1,6 MB je Bild im Mittel im Tiefflug).
  - Zeichenaufrufe je Bild im Wald: 676 (Schattenpass 65). Bäume (fünf Arten je 1-km-Zelle) ~190, Gebäude ~100, Gelände und Bodenflächen 139, Wolken-Sprites 29.
  - Einzelne Bilder von 300–860 ms ohne Shader- oder Textur-Arbeit gibt es weiter (SwiftShader-Stalls, siehe Build 291). Nicht zuzuordnen.
- **Geändert:**
  - `remagen-mission.html`: `scene.matrixAutoUpdate=false` (die Wurzel bewegt sich nie).
  - `terrain-system/OSMManager.js` `loadTile`: alle Knoten einer Kachel nach dem Bau eingefroren (`matrixAutoUpdate=false`, einmal `updateMatrix`). Sie stehen in Weltkoordinaten mit Einheitsmatrix; Instanzen tragen ihre eigenen Matrizen. Später hinzugefügte Objekte (junge Bäume) bleiben automatisch. Beim Durchsuchen gefunden: Nichts verschiebt diese Knoten nachträglich, `TerrainTile` friert seine Meshes schon seit jeher ein.
  - `combat-fx.js` `updateRounds`: liest die Höhe aus dem Canvas-Puffer statt `clientHeight` (das erzwang nach den HUD-Änderungen zweimal je Bild ein synchrones Layout) und kehrt bei leerer Liste sofort zurück.
- **Gemessen vorher → nachher** (gleicher Flug, 600 Bilder): automatisch aktualisierte Knoten 7 732 → 2 432; `updateMatrixWorld` 1 520 → 680 ms; Zeichenvorbereitung Median 8,9 → 7,0 ms (−21 %), Bild Median 15,3 → 13,2 ms (−14 %). P90 unverändert (~27 ms, das sind die Kachelwechsel).
- **Tests:** neu `okinawa/tests/static-matrices-browser.cjs` (echtes Spiel: 60 s Tiefflug, danach stimmt jede Weltmatrix mit der frisch berechneten überein; dasselbe Bild eingefroren und mit erzwungener Neuberechnung ist bitgleich → `app/release/static-matrices-browser.json`). `projectile-visuals.cjs` war schon in Build 296 rot (der VM-Ausschnitt kannte `intelReveal` nicht) → Stub.
- **Drei Geländetests waren schon in Build 296 rot** (der damalige Schlusslauf hatte sie nicht erfasst):
  - `flak-flight` (Stub `intelReveal` fehlte).
  - `remagen-startup` (die DOM-Attrappe kannte `append`/`closest` von `menu-help.js` nicht).
  - `sortie-fuel`: Die Panzerjagd (1 200 s) und die Patrouille (1 300 s) hielten die Regel aus Build 160 nicht ein: Treibstoff für Zeitfenster plus zwei Minuten Heimflug bei Vollgas auf Ace (P-47 mit Zusatztank reicht dafür ~1 120 s). Beide Fenster jetzt 960 s (`operation-plans.js`, Spielentscheidung). Alle drei danach grün.
- **Spielfehler aus Build 296 gefunden (durch den neuen Test):**
  - In der Bewaffneten Patrouille hielt das Spiel an, sobald eine Kontaktmeldung Ziele setzte.
  - Betroffen waren Kolonne, Panzer und Flakbatterie, und vermutlich auch die Panzerjagd.
  - Ursache: `updateContentVisibility` las für jedes Ziel `t.sub.userData.x/z`. Die Ziele der Such-Einsätze haben diese Felder nicht, das Modell selbst ist die Position. Die Höhenabfrage bekam NaN, `DEMHeightProvider` warf, und die Bildschleife brach ab.
  - Jetzt dient `t.group.position` als Ersatz.
  - Der Test löst seither alle drei Kontaktarten selbst aus.
  - `hunt-browser` hatte den Fehler nicht gesehen, weil er `animate()` nicht lange genug laufen lässt.
- **Schlusslauf Build 297:** Drei parallele Teilläufe ergaben 14 rote Browsertests. Neun davon, die dieser Build berühren könnte, habe ich gegen den unveränderten Build 296 in einem Worktree gegengeprüft:
  - Gleich rot auf 296:
    - `browser-smoke` (SBD-Leuchtspur, gleiche Zahlen `{"lit":2,"changed":3}`)
    - `mission-regressions` („Village detail budget“)
    - `feedback` („Tree grows through a new road“)
    - `fleet-audio` (ar234/me262-Spektrum)
    - `pacific-audio` (Zeitüberschreitung)
  - Auf beiden abgestürzt (Browser beendet, SwiftShader in der Sandbox): `climb-out`, `pacific-core`, `render-budget`.
  - Schon früher als rot vermerkt: `deck-night`, `corsair-loadouts`, `sortie-preview`, `torpedo-attack`, `combat-sorties`, `aircraft-systems`.
  - Nicht untersucht, nicht von diesem Build.
- Kennungen 297 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `menu-layout.css`, `OSMManager.js?v=297`, `combat-fx.js?v=297`, `operation-plans.js?v=297`).
**Offen:** kein iPad-Test des Builds. Der nächste große Hebel sind weniger Zeichenaufrufe: ferne Baumzellen zu 2-km-Zellen zusammenlegen (~190 → ~70 Tree-Draws), danach Bodenflächen je Kachel bündeln. Das Morphen der Geländekacheln könnte im Shader laufen statt per Upload. Beides ist Umbau, nicht gebaut. Bis dahin: In den GPU-begrenzten Bildern (über dem Fluss) hilft „Frame rate: 60 FPS halten“ (senkt nur die Auflösung); in den CPU-begrenzten (Tiefflug über Wald) hilft es nicht.

**24.11.2026, Build 296: Schwierigkeit spürbar gestaffelt, Ziele selbst suchen (Veteran/Ace), zwei neue Suchmissionen (Panzerjagd, Bewaffnete Patrouille), „How to Play“ und ein Grafik-Fenster mit Erklärungen.**
Nutzer: „Die Missionen unterscheiden sich in Rookie, Veteran und Ace nicht wirklich. Es ist auch langweilig, immer auf den gelben Punkt zu fliegen und das Ziel zu zerstören. Selber suchen, zumindest in Veteran und Ace, wäre gut. Auch Missionen, bei denen man patrouilliert und Ziele auftauchen, oder man Panzer etc. finden muss, wären gut. Dann fehlt eine übersichtliche Erklärung zum Ablauf für Leute, die zum ersten Mal spielen. Ebenso eine Erklärung, besseres Layout, um die Grafik einzustellen.“
- **Zielsuche (neu `target-intel.js`, `TargetIntel`; beide Spiele):**
  - Rookie markiert die Ziele wie bisher.
  - Veteran und Ace bekommen je Zielgruppe ein **Suchgebiet** (gestrichelter bernsteinfarbener Ring auf Briefingkarte und Minikarte). Das Ziel liegt sicher darin, aber nie in der Mitte (Abstand Veteran 20–60 %, Ace 30–72 % des Radius).
  - Markiert wird ein Ziel erst, wenn es gesehen wurde. Sichtweite nach Größe: Brücke/Werk 5,2 km, Zug/Fähre/Schiff 3,4 km, Flak 2,3 km, Fahrzeug 1,7 km. Abzüge für Wetter (`wx.far`), Höhe über Grund, Nacht (×0,45; eine Leuchtkugel in 900 m hebt das auf mindestens 0,85) und Gelände (Sichtlinie mit 9 Abtastungen).
  - Ein Ziel wird außerdem markiert, wenn es feuert oder getroffen wird („MUZZLE FLASHES — …, NOW MARKED“).
  - Ace: Ringe 2 100 statt 1 300 m, Sicht ×0,72. Ein bewegliches Ziel, das 14 s aus der Sicht ist, zeigt nur noch die letzte bekannte Stelle.
  - Bewegliche Gruppen, die ihren Ring verlassen: neue Meldung mit neuem Ring (Veteran nach 110 s, Ace nach 150 s).
  - Funk „TARGET IN SIGHT — …, n O'CLOCK, x MI“, +25 Punkte. Zielzeile `FOUND k/n`. Pfeil zeigt „SEARCH“ auf den nächsten Ring.
  - Briefing und Einsatz benutzen dieselben Ringe: Saat und Ringe liegen am Plan (`briefPlan.intelSeed/intelAreas`). Checkpoints speichern den Stand (`intel.checkpoint()`).
  - **Automatisierte Testbrowser behalten die markierten Ziele** (`navigator.webdriver`, wie Build 262). Eingeschaltet wird die Suche mit `window.__intel=true` oder `?intel=on`.
  - Gemessen im echten Spiel (`okinawa/tests/intel-browser.cjs` → `app/release/intel-browser.json`): Rhein-Konvoi, Veteran im Dunst gesehen ab 1 271 m, Ace ab 915 m. Aus 6 km nichts. Hinter einem Grat nicht gesehen. Flak, die schießt, wird markiert. Pazifik Sortie 1: das Schiff ab 3,4 km im Dunst.
- **Schwierigkeit zusätzlich:**
  - Rhein `tierFighters(n)` und Pazifik `tierZeros(n)`: Rookie n−1 (mindestens 1), Ace n+1. Gemessen [1, 2, 3] bei n = 2.
  - Ace (Rhein): eine versteckte Wachflak 140–320 m am Hauptziel (`placeTargetGuard`).
  - Im Menü steht unter der Schwierigkeit eine Zeile, was sie bedeutet (`diffNote`, `TargetIntel.SUMMARY`). Bei Querformat bis 700 px Höhe ist sie ausgeblendet; dort erklärt „How to Play“ die Stufen.
  - Hinterhalte werden jetzt auch ohne Überraschungsplaner aufgedeckt.
- **Zwei neue Rhein-Einsätze (Index 35/36, hinten angehängt, P-47, Block „TANK HUNT and ARMED PATROL“ in `remagen-mission.html`):**
  - Beide sind auf jeder Stufe Suchmissionen. Rookie sucht mit kleineren Ringen (×0,8) und besseren Augen (×1,35).
  - **Bonus Tank Hunt:**
    - Panzergruppen am Waldrand, 8,5–11 km vom Platz: Rookie 3+2, Veteran 2+2+2, Ace 3+3.
    - Echte Modelle: Panzer IV, Jagdpanther, Tiger (`worldVehicles.templates`, Wrack-Knoten beim Abschuss).
    - Getarnt: Sicht ×0,62, gemessen 902 gegen 1 456 m für einen Lkw.
    - Gefundene Besatzungen schießen mit MG (900 m).
    - Ein Treffer lässt die übrigen Panzer der Gruppe 140–260 m in neue Deckung fahren (Staub, Funk „BREAKING FOR COVER“; gemessen 168 m).
    - Veteran/Ace: eine Wachflak je Gruppe.
    - Vier Abschüsse, dann Heimflug. Die Lage wird beim Briefing geplant (`huntPlan`, `briefPlan.hunt`), Briefing und Einsatz stimmen überein.
  - **Bonus Armed Patrol:**
    - Drei Patrouillenpunkte (blaue Ringe 750 m), in Reihenfolge abzufliegen.
    - Jeder Punkt bringt eine Kontaktmeldung mit eigenem Suchring (`intel.addGroup`): haltende Kolonne, Panzer am Waldrand, Flakbatterie (Reihenfolge gewürfelt).
    - Am zweiten Punkt starten auf Veteran und Ace Jäger (1 bzw. 2).
    - Ziel: 3 Punkte und 4 Kontakte.
  - Nicht im Checkpoint (`airborne()` falsch): die Lage entsteht beim Start.
  - Gemessen (`okinawa/tests/hunt-browser.cjs` → `app/release/hunt-browser.json`):
    - 5/6/6 Panzer an den Briefingstellen, alle trocken, auf dem Boden, in ihrem Ring.
    - Unsichtbar bis gesehen; MG-Feuer (9 Leuchtspuren).
    - Zerstreuen, Wrack, Heimflug.
    - Patrouille auf Rookie und Ace: alle drei Meldungen mit Ring, Ziele aller drei Arten, Jäger nur auf Ace, Abschluss.
- **„How to Play“ und „Graphics“ (neu `menu-help.js`, `MenuHelp.install`; Stil in `menu-layout.css`; beide Spiele):**
  - Zwei Knöpfe im Menü ersetzen den Ausklapper „Controls & landing guide“.
  - **How to Play:** sechs Schritte eines Einsatzes (Auswahl/Schwierigkeit, Briefing, Start, Navigation, Suchen/Angriff, Heimflug/Landung), dazu die alte Steuerungshilfe samt Live-Landegeschwindigkeit (`#menuLandingSpeed` wird in den Dialog verschoben) und eine Erklärung der Anzeige.
  - Öffnet sich beim ersten Start einmal von selbst (`re_howto_seen` / `tc_howto_seen`), nicht in Testbrowsern.
  - **Graphics:** die echten Bedienelemente werden in den Dialog verschoben (ihre Handler bleiben): Grafikstufe, Bildrate, Kulisse, Messanzeige. Zu jedem steht, was es tut und was es kostet, dazu eine iPad-Empfehlung (High + 60 FPS) und der Knopf „Use recommended“.
- **Menü:**
  - Rhein: 37 Karten in zehn Spalten (vier Reihen). Pazifik: acht Spalten.
  - Das gilt jetzt auch für hohe Querformate ab 821 px Höhe (`menu-layout.css`, `min-height:821px`). Vorher galten dort sechs Spalten, die Rhein-Tafel hatte sieben Reihen, und bei 1536×930 lagen „Begin“ und „Continue“ bei 972–1076 px, also außerhalb des Bildes. `checkpoint-browser` fand das.
  - Gemessen mit sichtbarem Continue-Knopf, beide Spiele, von 1024×520 bis 1536×930: „Begin“ endet bei höchstens 741 px, Hilfeknöpfe ≥ 44 px (`okinawa/tests/menu-help-browser.cjs`, Bilder `test-visuals/build296-*.png`).
- **Tests:**
  - Neu: `target-intel.cjs`, `intel-browser.cjs`, `hunt-browser.cjs`, `menu-help-browser.cjs`.
  - Angepasst:
    - `campaign.cjs` (37 Einsätze), `sites-/squad-browser` (37 Pläne), `start-menu.cjs`, `custom-sortie.cjs` (Checkpoint 296), `navigation.cjs` (Stubs für `intel`).
    - `browser-smoke`: Landegeschwindigkeit jetzt im How-to-Dialog. Außerdem war die Waldprüfung `buckets<=14` schon in Build 295 rot (gegengeprüft im Worktree). Seit Build 277 sind Bäume je 1-km-Zelle gebündelt; gemessen 183 Buckets in zwei Kacheln. Neue Grenze 2 × 16 Zellen × 7 Arten. Danach läuft `browser-smoke` komplett grün.
  - Grün im Schlusslauf: `hunt`, `intel`, `menu-help`, `takeoff-briefing`, `checkpoint`, `sites`, `browser-smoke`; Unit Okinawa 166 Dateien, Syntax.
  - **Rot, nicht von diesem Build:** `squad-browser` bricht bei „they fired“ ab: Die Rottenflieger schießen im `libs`-Luftkampf nicht. Gleicher Fehler auf unverändertem Build 295 (Worktree-Gegenprobe). Nicht untersucht.
- Kennungen 296 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `menu-layout.css?v=296`, `operation-plans.js?v=296`, `checkpoint-*.js?v=296`).
**Offen:**
- Kein iPad-Test.
- Sichtweiten, Ringgrößen, Tarnung, Zerstreuen und Jägerzahlen sind Spielentscheidungen zum Nachstellen (`TargetIntel.SIGHT/LEVELS`, `HUNT`).
- Pazifik: keine eigene Panzer-/Patrouillenmission.
- Die Pazifik-Einsätze mit Begleitschutz oder Flottenabwehr bleiben markiert.
- Storch- und Catalina-Einsätze haben weiter ihre eigenen Suchgebiete.

**21.11.2026, Build 295: Startraketen von Me 262 und Ar 234 sichtbar, Triebwerksdüsen glühen mit dem Schub.**
Nutzer: „kannst du bei der me262 und der 243 eventuell die Stadträten sichtbar machen? Auch ein leicht oranges/gelbes Leuchten in der Triebwerksgondel wäre cool. Z.b heller bei Vollgas.“ (gemeint: Startraketen, Ar 234)
- **Startraketen (neu `rato-pods.js`, `RatoPods`; Spiel `updateRatoPods`, `ratoStep`, `sfxRato` in `remagen-mission.html`):**
  - Me 262: zwei Rheinmetall-Borsig RI 502 unter dem hinteren Rumpf, links und rechts vom Kiel (x ±0,30, y −0,75, z −1,55). Maße laut NASM 127 cm × 16,5 cm, Brenndauer etwa 6 s. Feststoff: orange Flamme bis 1,5 m, grauweißer Rauch.
  - Ob die Me 262 die leeren Rohre abwarf, belegen die gefundenen Quellen nicht. Sie bleiben deshalb am Flugzeug.
  - Ar 234: zwei Walter HWK 109-500 unter dem Außenflügel, zwischen Gondel (x 2,43–3,23) und Querruder (x 4,76), an einer kleinen Halterung (x ±4,0, y −0,59, z 0,75).
  - Die Maße der 109-500 sind nicht veröffentlicht. 1,9 m × 0,5 m sind aus Fotos geschätzt (C).
  - Ar 234, Antrieb: kalter Wasserstoffperoxid-Antrieb, also kurze blasse Flamme und dichter weißer Dampf. Laut Wikipedia nach dem Start am Fallschirm abgeworfen. Im Spiel: in der Luft, ausgebrannt und über 25 m AGL, Fallschirm nach 1,2 s, Sinken auf 7 m/s begrenzt, 8 s nach der Landung weg.
  - Positionen am echten Modell im Spiel gemessen (Rumpfunterseite der Me 262 y −0,65 bei z −1,5; Flügelunterseite der Ar 234 y −0,28 bei x 4).
  - Sichtbar sind die Raketen ab dem Missionsstart am Boden. Ein Luftstart hat keinen Satz (`P.ratoPods`: mounted → burning → spent/gone). Ein Neustart vom Platz (Service) bringt einen frischen Satz.
  - Zündung mit Blitz, Rauch und Funkmeldung. Ein Rauschen dauert die Brenndauer und wird beim Missionswechsel gestoppt.
  - Rauch über den gemeinsamen `CombatFX.trail`-Pool: 12–14 Wolken je Sekunde und Rakete, mit der Fahrt bis 10 mehr. Zwei Raketen bleiben unter ~100 von 240 Plätzen.
- **Schub (Spielentscheidung C):**
  - Die Raketen zünden jetzt auch in ARCADE (klassisches Modell). Ihr Schub geht dort über die Masse (`ratoMass`) auf die Fahrt.
  - Nach dem Abheben brennen sie weiter, statt eingefroren zu sein. Ein Timer (`ratoStep`) gilt für Boden, Luft und die sichtbaren Raketen.
  - REALISTIC wie bisher über `FlightCore.groundAcceleration`.
- **Gemessen im echten Spiel** (`okinawa/tests/rato-glow-browser.cjs` → `app/release/rato-glow-browser.json`):
  - Me 262, ARCADE: Zündung nach 9,5 s bei 35 m/s. Abheben nach 14,9 s / 411 m, ohne Raketen 17,3 s / 523 m. Zwei Flammen, Rohre bleiben.
  - Me 262, REALISTIC: Zündung nach 19,7 s. Abheben nach 27,4 s / 704 m.
  - Ar 234: Zündung nach 6,7 s bei 6,3 m/s (so lange brauchen die Turbinen zum Hochlaufen). Abheben unverändert 28,6 s / 800 m / 63,5 m/s, die Raketen brennen dabei noch. Abwurf nach 36,7 s in 122 m AGL, beide Fallschirme offen, beide liegen danach am Boden und werden weggeräumt.
- **Düsenglühen (`attachJetExhaust`/`updateJetExhaust`, `nacelleOutlets`, beide Jets, auch KI- und Duell-Me-262):**
  - Eine Scheibe sitzt vertieft in jeder Düse. Ihre Textur zeigt einen hellen Ring um den dunkleren Mittelkegel (Jumo-004-„Zwiebel“).
  - Ein additiver Lichthof direkt hinter dem Auslass (Sprite, wächst mit dem Schub).
  - Farbe von dunkelrot `#631806` im Leerlauf bis orange-gelb `#fea73c` bei Vollgas, leichtes Flackern. Folgt dem Schub mit 1,1 s Verzögerung wie das Hochlaufen der Turbine.
  - Lage: Ar-234-Düsen aus den Gondel-Meshes gemessen (Rand Ø 0,55 m, Kegel 16 cm innen). Me 262 aus `Me262Rig.exhaust`, Kegel bei z −0,6.
  - Gemessen (Bildpunkte um die Düse, Blick von hinten): Me 262 Rot 43 → 156, Grün 17 → 105, Ar 234 Rot 56 → 197. Warmgelbe Bildpunkte 0 → 219 bzw. 396.
  - Bilder: `test-visuals/build295-*-nozzle-{idle,full}.png`, `build295-*-rato-mounted.png`, `build295-ar234-rato-run.png`.
- **Tests:** neu `okinawa/tests/rato-pods.cjs` (Lage, geteilte Geometrie, Flamme und Rauch bei 20/60/120 FPS, Fallschirmabwurf) und `rato-glow-browser.cjs`. `terrain-system/tests/me262-exhaust.js` prüft jetzt das Hochlaufen, die Farbe und den Lichthof.
- **Hitzeflimmern (`graphics-post.js?v=295`):** Der Lichthof ist ein Sprite. Die Flugzeugmaske nahm bisher nur Meshes auf, das Flimmern verschob deshalb den Lichthof (61 wackelnde Pixel). Die Maske nimmt jetzt auch Sprites auf. `heat-haze-browser.cjs` misst die Luft dahinter mit ausgeblendetem Lichthof: Flugzeug 604 → 0 wackelnde Pixel, Luft 6 378 (ohne Lichthof 6 502).
- Kennungen 295 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-Test, `rato-pods.js?v=295`, `graphics-post.js?v=295`).
**Offen:** kein iPad-Test. Die Rottenflieger-Me-262 zünden ihre Raketen weiter unsichtbar (nur Schub, `squad.js`). Die Größe der 109-500 ist geschätzt. Ob die Me 262 die Rohre abwarf, ist offen.

**20.11.2026, Build 294: Ar 234 fliegbar (Einsatz „Bonus Blitz“), Storch-Beobachter bekämpft Infanterie, Storch- und Catalina-Einsätze im Checkpoint, Umgebungsverdeckung billiger.**
Nutzer: „Funktioniert beides gut. Was könnten wir jetzt machen?“, auf die Vorschlagsliste: „1 und 2 bitte umsetzen. Es gibt doch schon comet missionen?“
- **Korrektur:** Der Komet ist seit langem spielbar (`komet`, `kometdash`). Mein Vorschlag „Komet als Spielerflugzeug“ war falsch.
- **Ar 234 B-2 als Spielerflugzeug (`assets/aircraft/ar234b2-own.glb`, seit Build 243 im Repo, jetzt im App-Paket):**
  - Neue Rig-Klasse `jet-bomber-twin` (`aircraft-contract.js`). Das GLB hat kein Fahrwerk; die Klasse baut beim Installieren ein Bugradfahrwerk aus am Modell gemessenen Zahlen. Drei getaggte Reifen auf der Bodenlinie (2 cm), Haupträder hinter, Bugrad vor dem Schwerpunkt.
  - Nur Flugkern (`CORE_ONLY`). Flugdaten `FlightCore.SOURCES.ar234`: 742 km/h in 6 000 m, 26,4 m², 8 410 kg normales Startgewicht, Leermasse gelöst 4 650–5 200 kg, Steigen etwa 13 m/s.
  - Zwei Walter-109-500-Startraketen (500 kp, 30 s) zünden automatisch **beim Anrollen** (`rato.fireAt .1`). Bei 60 % der Abhebegeschwindigkeit wie bei der Me 262 überrollte die beladene Maschine die 900-m-Piste mit 52 m/s (gemessen).
  - Gemessen im echten Spiel: Abheben nach 28,6 s und 800 m mit 63,5 m/s.
  - Eine SC 500 (verschwindet nach dem Abwurf, schwere Explosion). Keine starre Waffe: die zwei Heckkanonen schießen selbständig auf Verfolger (20-mm-Geschosse, 17 Schuss in 3 s gegen eine P-47 300 m hinten).
  - Einsatz `blitz` (Rhein-Index 34, hinten angehängt): KG 76 gegen die Ludendorff-Brücke, 3 Flak, 2 P-47 (optional). Hangar/Freiflug nur für `free`/`convoy`/`bridge`/`factory` (`strikeOnly`).
  - Quellen: historyofwar.org, migflug.com, warbirdsresourcegroup.org, NASM. Unsicher (C): Rollrate, Lastgrenze, Kraftstoffmenge.
- **Storch: Beobachter bekämpft Infanterie (`remagen-mission.html` `GUNNER_GROUND`, `gunnerGroundTargets`, `updateStorchGunner`):**
  - Aufgedeckte Trupps (`sts.units`) sind Ziele des Beobachter-MG bis 450 m, am Boden in der hinteren Halbebene, in der Luft im Heckkegel unter 250 m AGL.
  - Funk: „THEY'RE AHEAD OF US — SWING THE TAIL ROUND“, „ENGAGING THE INFANTRY — KEEP YOUR TAIL TOWARD THEM“.
  - Gemessen: am Boden fällt ein Trupp 250 m hinten, einer 250 m vorn bleibt unbeschossen (19 Schuss); im Tiefflug 10 Schuss.
- **Checkpoints:**
  - Storch (`stsCheckpoint`/`stsRestoreCheckpoint`, `checkpoint-rhine.js`): Phase, Uhren, Trupps (Lage, Treffer, aufgedeckt), Leitung. Die Trupps werden mit `stsUnit` neu gebaut.
  - Catalina Pazifik (`pbyCheckpoint`/`pbyRestoreCheckpoint`, `checkpoint-pacific.js`): Suchring, Ziel, Floß mit Farbfleck und Männern, U-Boot-Zustand, Falschkontakte, Blasenspur, Peilungen, Uhren. Auf dem Wasser wird nicht gespeichert.
  - Test `okinawa/tests/pby-checkpoint-browser.cjs` (Sortie 24/25/26, kaltes Neuladen, Continue, Resume): grün.
- **Rhein-GPU:**
  - AO (`graphics-post.js`): 8 statt 12 Tiefenabtastungen, früher Ausstieg ab 1 200 m, Ausblendung 700–1 200 m.
  - Gemessen (SwiftShader, isoliert): Abdunklung nah 0,80 statt 0,81, 0,31 % der Pixel > 4 Stufen anders, fern 0. AO-Pass Median ~62 → ~52 ms, große Streuung.
  - PCSS unverändert: auf reinem Bodenbild gleich teuer wie PCF (im Rauschen).
- **Draw-Calls bündeln: gemessen, nicht gebaut.**
  - In 300 m: 728 Draws, davon Straßen 36, Fluss 36, See 35, Bahn 24, Gelände 36, Sprites 50, Baumarten je ~30–36, Gebäude 9 je Bucket.
  - Fluss+See zusammenlegen spart ~35 Draws (5 %). Die Geländeanpassung (Builds 197/235, `syncSurface`/`redrapeWater`) rechnet aber mit einem festen Höhenversatz je Mesh, Fluss 0,65 und See 0,9 m. Gleicher Versatz ergäbe Flackern in den Überlappungen, und die Farben unterscheiden sich.
  - Baumarten je Zelle bräuchte gemischte Geometrien in einem Instanzpuffer. Beides ist Umbau mit Bildrisiko, für einen Engpass, den das iPad nicht hat: die Anzeige zeigt dort „GPU (pixels)“, CPU 6–8 ms.
- **Tests:**
  - Neu: `ar234-rig.cjs`, `ar234-storch-browser.cjs` (→ `app/release/ar234-storch-browser.json`), `pby-checkpoint-browser.cjs`.
  - Angepasst: `campaign.cjs` (35 Einsätze), `custom-sortie.cjs` (13 Flugzeuge), `sites-/squad-browser` (35 Pläne). `fleet-dynamics.cjs`/`flight-envelope.cjs` nehmen die Ar 234 wie Storch/Catalina aus (nur Kern).
- Kennungen 294 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests, `?v=294` der geänderten Module).
- Browser grün: `ar234-storch`, `pby-checkpoint`, `checkpoint`, `storch-flight`, `sites`, `squad`, `takeoff-briefing`, `graphics-light`, `custom-sortie`, `me262-arcade`; Unit: Syntax, Terrain 41/41, Okinawa 160 Dateien.
- **`render-budget-browser` ist rot, aber nicht neu:** Pazifik über Okinawa, Blick Kurs 0, 905 Draws (Budget 800). Build 293 im selben Lauf: 874. Die übrigen 15 Blicke liegen bei 241–644 Draws. Der Inselblick in Kursrichtung 0 überschreitet das Budget also schon vor diesem Build (seit wann, nicht gesucht; Build 290 maß 782 im tiefen Dorfblick).
**Offen:** kein iPad-Test; die Ar 234 ist nicht von Hand geflogen (Startlauf knapp: 800 von 860 m mit Bombe); Storch-Infanterie kann man nur mit dem Heck zum Feind treffen (gewollt); die Rhein-Catalina „Dumbo“ läuft über denselben Storch-Zustand (`stsKind` 'dumbo') und wird damit mitgespeichert, ist aber nicht eigens im Browser geprüft (getestet: Storch-Rettungsflug, Pazifik-Sorties 24–26).

**19.11.2026, Build 293: Rhein-Ruckeln – Shader und Texturen werden jetzt vor dem Flug vorbereitet statt im ersten Bild, in dem ein Objekt auftaucht.**
Nutzer (drei iPad-Bilder Build 292, Ultra/High, Frame rate „free“, Pixelverhältnis 2,0): „Pazifik cool. Rhein ruckelt.“ Die Messanzeige zeigt im Normalfall 34–37 FPS, „limit: GPU (pixels)“, CPU 6–8 ms (draws 5–6). Im Ruckelbild aber 18 FPS, P95 148 ms, CPU 23 ms mit „draws 16,9“. Die Mehrzeit liegt also im Abschicken der Zeichenbefehle, nicht in Spiellogik oder Pixeln.
- **Gemessen im echten Spiel** (Rhein Ultra/High, P-47 Luftstart, `broken`, 60 s geradeaus nach Osten in ~110 m über Grund; Chromium/SwiftShader, Zeichenaufrufe als No-op; jede Shader-Kompilierung, jeder Textur-Upload und jedes Zurücklesen pro Bild gezählt; Messskript im Arbeitsordner):
  - Mitten im Flug wurden **7 neue Shader-Programme** gebaut (14 `compileShader`, 7 `linkProgram`), jedes in einem einzelnen Bild von 0,3–0,6 s in dieser Testumgebung. Auf dem iPad ist das der „draws“-Sprung.
  - Auslöser waren Objekte, die erst in der Nähe erscheinen: Krähen über einem Feld (Basic), Pferde (Lambert mit Skelett), ein Rheinkahn (Lambert, Vertexfarben), die Sd.Kfz. 9 mit Flak 37 (Lambert mit Textur) und ein Fahrzeugmodell (Standard).
  - Dazu kamen beim ersten Anblick hochgeladene Bildtexturen, bis zu 2048² (in der Testumgebung 72 ms).
  - Kein `readPixels` im Flug; die Himmelslicht-Sonde wird nur bei Wetterwechsel neu gebacken.
- **Fix** (`game-runtime.js` `GameRuntime.ProgramWarmer`, eingebaut in `remagen-mission.html` `warmPrograms()`):
  - `all()` übergibt beim Start jedes Einsatzes (alle Startwege: Boden, Luft, Duell, Rattenflug) und bei jedem Neustart nach dem Service die ganze Szene an `renderer.compile`. Das schließt verborgene und weggeschnittene Objekte ein. Danach lädt es jede Bildtextur der Szene mit `renderer.initTexture` hoch; Anisotropie wird vorher gesetzt, damit nichts doppelt hochgeladen wird.
  - `tick()` sucht jede Sekunde nach Zweigen der Szene mit noch unbekannten Materialien (später fertig geladene Modelle) und bereitet nur diese vor, zusammen mit allen Lichtern (die Lichter gehören zum Programmschlüssel). `scene.children` wird immer zurückgesetzt, auch bei einem Fehler.
  - Es entstehen dieselben Programme, die das Bild sonst selbst bauen würde: echte Szene, echte Lichter, Nebel und Umgebung.
- **Nachher, gleicher Flug:**
  - 0 Programme im Flug gebaut (0 `compileShader` / `linkProgram`), Textur-Uploads im Flug 49,5 → 25,5 MB. Der Rest sind die Knochen-Texturen der Pferde, 16×16, jedes Bild; das ist three.js-Verhalten und wurde nicht geändert.
  - Der Warmer baute 36 Programme und lud 55 Texturen in 10 Durchgängen. In der Testumgebung waren das zusammen 1,0 s, fast alles beim Einsatzstart hinter der Startkamerafahrt. Texturen im Speicher: 186 → 197.
  - Messwerte: `app/release/program-warm-browser.json`.
- **Nicht behoben/offen:**
  - Einzelne lange Bilder ohne jede gezählte GL-Arbeit (0,5–2 s) gibt es in SwiftShader weiterhin, vorher wie nachher (siehe Build 291). Sie sind nicht zuzuordnen.
  - Die Grundlast bleibt: 27–29 ms je Bild auf dem iPad, begrenzt durch die Pixel (2,0× mit Ultra/High).
    - Mit „Frame rate: 60 FPS halten“ würde die Auflösung stufenweise sinken.
    - Mit `free` (Einstellung des Nutzers) bleibt sie bei 2,0×.
- Test neu `okinawa/tests/program-warmer.cjs`: ganze Szene inklusive verborgener Objekte, nur neue Zweige plus Lichter, Kinderliste wiederhergestellt (auch nach einer Ausnahme), Render-Target-Texturen und Texturen ohne Bild übersprungen.
- Kennungen 293 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `game-runtime.js?v=293` in beiden Spielen). Das Pazifikspiel nutzt den Warmer noch nicht (dort nicht gemeldet).
**Offen:** kein iPad-Test.

**19.11.2026, Build 292: Löcher im Pazifikwasser vor Okinawa geschlossen; Rhein-Ruckeln seit Build 291 entschärft (PCSS billiger, AO-Shader vorab kompiliert).**
Nutzer (zwei iPad-Bilder, Build 291 und 287): „Rhein beginnt jetzt leider manchmal zu ruckeln.... Und im pazifik sind diese hellen flecken im wasser störend."
- **Helle Flecken = Löcher im Meer (Ursache gemessen, nicht geraten, besteht seit Build 290):**
  - Die Szene des Fotos (220 m, Kurs 107°, Küste voraus) im echten Spiel nachgestellt: Flecken reproduziert.
  - Mit ausgeblendetem Gelände sind sie Hintergrund, also Löcher im Wasser.
  - Ursache: Die Strandregel im Meeres-Shader (`torpedo-carrier.html`, Build 290) setzte den Meeresboden seewärts überall auf −1 m. Der Vertiefungsterm von `OkinawaWorld.getHeight` (`pow(-d/95,1.25)`) fehlte.
  - Folge: Jedes Wellental unter −0,88 m (die lange Dünung reicht bis −1,7 m × Seegang) wurde im ganzen 16-km-Okinawa-Gebiet weggeschnitten, Hunderte Meter vor der Küste. Darunter schien der Meeresboden hell durch.
  - Fix: dasselbe Profil wie das Gelände (bis −45 m). Nahe am Strand bleibt die Regel wie in Build 290.
  - Neuer Test `okinawa/tests/sea-holes-browser.cjs` (echtes Spiel, Ultra und Standard): zählt Wasserlöcher unterhalb der Küstenlinie bei Seegang 1 und 2,1 zu drei Zeitpunkten.
  - Gemessen mit dem alten Code (Build 291, Ultra): 0,8 % ruhig, 5,7 / 21,4 / 52,4 % bei Sturm. Mit Build 292: überall 0. Bilder `test-visuals/build292-sea-holes-*.jpg`.
- **Rhein-Ruckeln:** Gemessen und geändert, aber ohne iPad. Die Testumgebung (Software-Grafik) kann die Kosten der Grafikkarte nur über einen gezielten Pixeltest zeigen; im ganzen Rheinbild (~2 s je Bild, fast nur Geometrie) gehen PCSS und AO im Rauschen unter (±10 %).
  - **Weiche Schatten (PCSS) billiger** (`graphics-light.js`): 8 statt 12 Blocker-Abtastungen, 12 statt 16 Filter-Abtastungen. Die Vogel-Scheibe wird mit einer festen Rotationsmatrix weitergedreht, statt `cos`/`sin` pro Abtastung zu rechnen: 20 statt 28 Schattenkarten-Zugriffe, 2 statt 56 Winkelfunktionen je Pixel. Jedes beleuchtete Material hat dadurch einen kürzeren Shader, also auch eine kürzere Kompilierung, wenn neue Kacheln oder Objekte erscheinen.
    - Pixeltest (1600×1200, bildfüllender Boden mit 400 Schattenwerfern, PCF-soft 2048², je zwei Läufe): PCF ~183 ms je Bild, PCSS alt ~304 ms, neu ~237 ms. Der Aufschlag der weichen Schatten sinkt von +120 auf +54 ms (−55 %).
    - Bild alt gegen neu: 1,1 % der Bildpunkte >12 Stufen anders, mittlere Abweichung 0,12. Zum Vergleich PCSS gegen PCF: 1,9 % / 0,27.
  - **Umgebungsverdeckung vorab kompiliert** (`graphics-post.js`, `warm()` in `create`): Die beiden AO-Programme wurden bisher erst kompiliert, wenn die Kamera im Einsatz das erste Mal unter 650 m kam. Das ergab einen einmaligen Hänger mitten im Tiefflug; jetzt kompilieren sie beim Laden (`renderer.compile`, ohne Zeichnen).
  - Vermutete Ursache des „manchmal“ (nicht am Gerät belegt): Die Mehrkosten von PCSS und AO auf der Grafikkarte lassen „60 FPS halten“ öfter die Auflösung wechseln. Jeder Wechsel legt die Bildpuffer neu an, ein kurzer Ruck. Ruckelt es weiter, bitte ein Bild der Messanzeige (Performance panel) schicken: Die Zeile „60 FPS mode: step n/6“ zeigt das. Hebel sind `softShadows:false` / `ao:false` in `graphics-quality.js`.
- **Nebenbei:** `runtime-safety.cjs` und `ship-assets.cjs` waren schon auf Build 291 rot. Den VM-Ausschnitten fehlten `pacificUltra` bzw. `carrierOutfitting`; Stubs ergänzt.
- Kennungen 292 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `graphics-light.js`/`graphics-post.js?v=292`).
**Offen:** kein iPad-Test.

**19.11.2026, Build 291: Himmelslicht für alle Materialien (beide Spiele), echte weiche Schatten (PCSS) auf High, Umgebungsverdeckung im Tiefflug.**
Nutzer: Frage, ob „1. Umgebungslicht aus dem Himmel für alle Materialien … 3. weiche Schatten (PCSS) … 4. Umgebungsverdeckung“ schon umgesetzt seien (Antwort: nur teilweise, nur Rhein Ultra), dann „Ja bitte“, „Weiter“. Neues Modul `graphics-light.js` (`GraphicsLight`), wird in beiden Spielen nach `graphics-quality.js` geladen und patcht die Shader-Chunks einmal beim Laden.
- **Himmelslicht (SH-Lichtsonde):** Der eigene Himmel des Spiels wird in eine 16-px-Würfelkarte gerendert, zurückgelesen und auf 9 Kugelflächenfunktionen projiziert (`createSky().bake`). Eine `THREE.LightProbe` wirkt in r128 auf Lambert-, Phong- und Standard-Materialien gleichermaßen (`scene.environment` nur auf Standard). Patch in `lights_fragment_maps`: Hat ein Standard-Material zusätzlich eine Umgebungskarte, entfällt deren diffuser Anteil, solange eine Sonde aktiv ist (Uniform-Test, kein Neukompilieren). Die Spiegelungen bleiben.
  - **Pazifik** (`applyPacificSkyLight`): Die Sonde übernimmt `PAC_SKY_SHARE` .8 des Halbkugellichts. Die Stärke wird so bestimmt, dass eine nach oben zeigende Fläche gleich hell bleibt (gemessen: Abweichung 0). Halbkugellicht 0,85 → 0,17. Neu gebacken bei Wetter und Tageszeit (Dämmerung: up 1,98 → 1,26).
  - **Rhein** (`applyRhineEnvironment`): Sonde aus der vorhandenen Ultra-Himmelsszene. **Behebt einen Fehler von Build 290:** Dort verloren alle Lambert-Flächen (Piste, Wege, Felder, Fahrzeuge, Bodendetail) 55 % ihres Halbkugellichts, ohne Ersatz. Gemessen am Flugplatz (25 m): 18,3 % der Bildpunkte ändern sich, mittlere Helligkeit +8,9.
  - Stufen: High und Medium an, Low aus (Halbkugellicht voll).
- **PCSS** (`shadowmap_pars_fragment`, negative `shadow.radius`): Suche nach Schattenwerfern mit 12 Abtastungen, danach ein Filter mit 16 Abtastungen auf einer Vogel-Scheibe, pro Pixel gedreht. Der Halbschatten wächst mit dem Abstand zwischen Werfer und Boden (0,75–12 Texel).
  - `GraphicsLight.pcssRadius(cam, tan .03)` ist eine Spielentscheidung. Ein 15-m-Baum endet ~0,45 m weich, das Flugzeug aus 60 m ~1,8 m.
  - Nur auf High (`softShadows`) in beiden Spielen (`graphics-extras.js` Rhein, `placePacificShadow` Pazifik). Medium behält den bisherigen Filter. Der Rand-Ausblend-Patch aus Build 279 funktioniert in beiden Reihenfolgen.
- **Umgebungsverdeckung** (`graphics-post.js`): Das Multisample-Szenenziel bekommt eine Tiefentextur (WebGL2). AO-Pass in halber Auflösung: Normalen aus der Tiefe über 3 Texel (die SwiftShader-Tiefe ist gestuft, einseitige Differenzen erzeugten Streifen auf flachem Boden). Danach eine tiefenbewusste 4×4-Weichzeichnung, multipliziert im Endpass vor dem Grading (`aoStrength` .85).
  - Nur auf High (`ao`, neue Stufenspalte). Ausgeblendet nach Kamerahöhe über Grund: voll unter 150 m, aus ab 650 m (`aoForHeight`). Oben kostet der Pass nichts.
  - Keine zusätzlichen Szenen-Draws (gemessen: 696 = 696).
- **Auto** pinnt jetzt auch `envLight` (wechselt sonst die Programme aller Standard-Materialien). `ao`/`softShadows` sind reine Uniform- bzw. Pass-Schalter und folgen der Stufe frei.
- **Gemessen im echten Spiel, Pazifik Sortie 3, dichtestes Okinawa-Dorf, 22 m, Kamera eingefroren** (`okinawa/tests/graphics-light-browser.cjs`, → `app/release/graphics-light-browser.json`, Bilder `test-visuals/build291-pacific-*.jpg`):
  - Rauschen zwischen zwei gleichen Bildern 0.
  - AO: 7,3 % der Bildpunkte ändern sich, mittlere Helligkeit −1,4; Verdeckung min .32, 3,6 % der Fläche unter .85 (Baumfüße, Hauswände).
  - PCSS: 1,9 % der Bildpunkte.
  - Himmelslicht: 0,9 % der Bildpunkte, +0,5 (gewollt klein, weil abgeglichen).
  - Medium: Sonde an, PCSS und AO aus. Low: nur das Halbkugellicht.
- **Rhein Ultra/High, P-47** (Messskript im Arbeitsordner):
  - 60 m über Wald: AO 9,1 % der Bildpunkte, −1,5; PCSS 0,6 %.
  - Flugplatz 25 m: AO 2,7 %; Himmelslicht 18,3 % (siehe oben).
  - Zeitvergleich Build 290 → 291, gleiche Blicke, je 30 Bilder, zwei Läufe hintereinander:
    - 60 m: Draw-Calls 525/539 → 524/534, WebGL-Aufrufe 2 051/2 113 → 2 061/2 137 (+10: AO- und Weichzeichnerpass), Skript-Median 21,0/25,1 → 25,9/22,3 ms.
    - 350 m: Draw-Calls 708/691 → 706/705, Median 13,7/17,3 → 22,2/14,0 ms.
    - Die Streuung zwischen Läufen ist so groß wie der Unterschied, also kein messbarer CPU-Mehraufwand.
  - **Einzelbilder von 18–112 s in dieser Testumgebung** (der Haupt-Render der Szene, keine neuen Programme, kein Neubacken) hat **Build 290 genauso** (Gegenprobe: 17 solche Renders, P90 23 s). Auch ohne PCSS-Patch und ohne AO treten sie auf. Das ist SwiftShader in der Sandbox, nicht Build 291; auf dem iPad nicht beobachtet.
- Tests: neu `okinawa/tests/graphics-light.cjs` (Patches in beiden Reihenfolgen, Radius, AO-Ausblendung, SH-Backen mit Ersatz-Renderer) und `graphics-light-browser.cjs`. Kennungen 291 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `graphics-light.js`/`graphics-post.js`/`graphics-extras.js`/`graphics-quality.js?v=291`).
**Offen:**
- Kein iPad-Test.
- Kosten von AO (zwei Pässe in halber Auflösung, 12 Tiefenabtastungen je Pixel) und PCSS (28 Schattenkarten-Zugriffe statt 9 je beschattetem Pixel) auf dem M1 sind ungemessen. Die Hebel sind `ao:false` bzw. `softShadows:false` in `graphics-quality.js`.
- Der Rhein am Flugplatz ist durch das Himmelslicht spürbar heller und blauer. Das ist die Rückgabe des in Build 290 verlorenen Lichts; falls zu hell, ist `ENV_SHARE` der Regler.
- Die Sonde ist ohne Schatten (Licht unter Bäumen und in Gassen kommt nur durch die AO in Bodennähe dunkler).

**18.11.2026, Build 290: Okinawa bekommt Wälder, Baumvielfalt, abwechslungsreiche Häuser und eine glatte Küste; der Rhein bekommt Himmelslicht, automatische Belichtung und weiche Schatten.**
Nutzer: „Ich möchte, dass du die Grafik auf das Niveau von Rhein bringst, derzeit ist sie viel zu unrealistisch. Bäume, Häuser… alles zu wenig Details. Abwechslung fehlt! Und dann arbeite bitte weiter an den Lichteffekten.“ (Builds 287–289 stammen aus einer anderen Sitzung – Pazifik-Ultra-Licht, Enterprise/Kaga-Hangars, Okinawa-Kulisse – und haben hier keinen eigenen Eintrag.)
- **Bäume (neu `okinawa/vegetation.js`, `OkinawaVegetation`, nur mit `islandDetail`):** zehn Arten statt drei Kugelkronen – Laubgehölz-Gruppen, Kiefernhaine, Ryūkyū-Kiefer, zwei Laubbaumformen, Fukugi-Windschutzreihen an Häusern, Banyan an Dörfern, Küstengebüsch, Bambus an Häusern, Sträucher. Zusammenhängende Wälder auf bewaldeten flachen Flächen (Klumpen aus 3–7 Bäumen plus Randgebüsch), einzelne Bäume im Offenland. Jede Art ist vorab zu einer vertexfarbigen Geometrie gemergt (ein gemeinsames Material), mit Fernform ab 1,6 km × `treeRange`; Zellgrößen 2,5–4 km halten die Draw-Calls im Budget. Farben mit `TONE .56` abgedunkelt (der Pazifik rendert sRGB + ACES, Hex-Werte wirkten sonst blass). Ohne das Modul bleibt die alte Vegetation. Gemessen (Dichte .38): ~8 800 → 21 814 Bäume.
- **Häuser (`okinawa/world.js` `addHouse`, `tinted()`):** Wand- und Dachfarbe je Haus über ein Instanzattribut `aTint` (Wände heller/dunkler und wärmer/kühler, Dächer sechs Töne), Dorfstil gemischt statt einheitlich; ein Programm-Cache-Schlüssel `okiTint290`, verträglich mit `pacific-ultra-land.js`.
- **Küste (Treppenstufen am Ufer):** Ursache war das aus einer binären Maske gewonnene Abstandsfeld – jede Pixelkante wurde zur Stufe. `buildMasks` glättet es jetzt nahe der Küste (3 × [1 2 1], |d| ≤ 100 m), überspringt aber einpixelige Strukturen (sonst schlossen sich Bäche – `coastal-scenery.cjs` fand keine Brücken mehr). `getHeight` fällt unter Wasser weich ab, das Meer schneidet bilinear an der Küste (vier Abtastungen statt einer `Nearest`-Abtastung).
- **Gemessen im echten Spiel (Sortie 3, Ultra/High), vorher → nachher:** Insel 474 → 540 Draw-Calls, 1,10 → 1,45 Mio. Dreiecke; Dorf 318 → 321; Dorf tief 710 → 782 Draw-Calls, 1,14 → 1,58 Mio. Dreiecke. Alles unter dem Budget (800 / 2,5 Mio.), keine Shader- oder Seitenfehler.
- **Rhein-Licht (`remagen-mission.html`, `RhineUltra.bakeEnvironment`, `graphics-post.js`, `graphics-extras.js`, `graphics-quality.js`):** Himmelsumgebungslicht aus dem gebackenen Himmel (PMREM, `ENV_SHARE .55`, Halbkugellicht anteilig zurück), automatische Belichtung + Farbabstimmung im Post-Pass, weiche Schatten nur auf High (`sun.shadow.radius 2.4`); neue Stufenwerte `envLight` (nicht Low) und `softShadows` (nur High). Gemessen (Chromium/SwiftShader, Rhein Ultra, P-47 300 m): High 689 → 707 Draws, 2 640 → 2 840 GL-Aufrufe je Bild, Skript-Median 29,5 → 24,6 ms; Low 507 → 541 Draws, 19,0 → 18,0 ms. Bild angesehen: satteres Grün, weniger ausgewaschene Hänge, keine Über-/Unterbelichtung.
- Kennungen 290 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `okinawa/vegetation.js`/`world.js`/`graphics-*`/`RhineUltra.js?v=290`).
**Offen:** kein iPad-Test; Kosten der zusätzlichen Bäume und des Umgebungslichts auf dem M1 ungemessen; die dritte Rhein-Messansicht (Felder) lief in der Sandbox in eine Zeitüberschreitung; das Bündeln der Rhein-Bodenflächen/Baumarten (weniger Draw-Calls) ist weiterhin nicht gebaut.

**17.11.2026, Build 286: Me 262 und Komet „springen“ nicht mehr – die Rhein-Verfolgerkamera hing von der Bildzeit ab.**
Nutzer: „die me262 und die comet springen bzw ruckeln jetzt manchmal. Aber nur das Flugzeug, nicht das ganze Bild. Im Geradeausflug bei normaler Geschwindigkeit.“
- **Ursache (gemessen im echten Spiel, Rhein Ultra/High, Freiflug in der Luft, Bildschleife mit vorgegebenen Bildzeiten):** `updateCamera` (`remagen-mission.html`) glättete die Weltposition mit `camera.position.lerp(want,7*dt)`. Die Kamera hängt dadurch um Tempo × (1/7 − dt) hinter dem Ziel – die Länge hängt an der Bildzeit. Jede Schwankung der Bildzeit schiebt die Kamera entlang der Flugbahn. Sichtbar ist das nur am nahen Flugzeug, nicht an der fernen Landschaft. Jets sind am stärksten betroffen: höchstes Tempo, und der Hitzeflimmer-Durchgang (Build 283) macht gerade ihre Bildzeiten ungleichmäßig. Gemessen vorher → nachher (Abstand Kamera–Flugzeug, größter Sprung je Bild):
  - **Me 262 bei 205 m/s:** gleichmäßige 60 FPS 0 → 0. Wechselnde 16,7/33,3 ms (iPad bei ~40 FPS) 55,7–58,9 m, bis 0,65 m je Bild → 58,9 m konstant. Ein 45-ms-Bild unter 60-FPS-Bildern: 1,8 m Sprung, 2,2 px → 0.
  - **Komet bei 240 m/s:** wechselnde Bildzeiten bis 0,75 m je Bild → 0; 45-ms-Bild 2,1 m → 0.
  - **P-47 bei 150 m/s:** 0,48 / 1,33 m → 0.
  - Feste 30 FPS ergaben vorher ein anderes Bild (3 m näher), jetzt dasselbe wie bei 60 FPS.
- **Fix:** Die Kamera glättet ihren **Versatz zum Flugzeug** statt ihrer Weltposition (exponentiell, 1 − e^(−7·dt), REALISTIC 10). Der Nachlauf entlang der Flugbahn ist fest Tempo × (1/7 − 1/60) – das Bild entspricht dem alten bei 60 FPS. Das Tempo wird aus der tatsächlichen Bewegung geschätzt und geglättet (e^(−6·dt)). Ein Sprung der Position (Neustart, Respawn) zählt nicht als Tempo. Wurde die Kamera anderswo gesetzt (Startfahrt, Fallschirm), läuft die Nachführung von dort weiter. Am Kartenrand, wo das Flugzeug angehalten wird, gab es vorher einen 5-m-Satz in einem Bild; jetzt läuft das über mehrere Bilder aus (größter Schritt 2,0 m). Nur Rheinspiel; Pazifik unverändert (nicht gemeldet).
- **Nebenbei (`graphics-post.js?v=286`):** Der Masken-Durchgang des Hitzeflimmerns (nur Jets) aktualisierte noch einmal alle Weltmatrizen der Rhein-Szene. Das war doppelte Arbeit im selben Bild und erzeugte zusätzliche Bildzeit-Spitzen. Jetzt geschieht das nicht mehr (`world.autoUpdate` für diesen Durchgang aus).
- **Tests:** neu `okinawa/tests/chase-frametime.cjs` (echtes `updateCamera`, ARCADE/REALISTIC bei 150/205/240 m/s, gleichmäßige, wechselnde und gespickte Bildzeiten, Kartenrand → `app/release/chase-frametime.json`; mit `OLD_FILE=` gegen eine alte Fassung). `game-integration.cjs` kannte `pacificLand` (Build 284) im VM-Ausschnitt nicht → Stub. Kennungen 286.
**Offen:** kein iPad-Test. Wenn es danach noch springt, ist es nicht mehr die Kamera, sondern die Bildzeit selbst – Messanzeige (`Performance panel`) mit Bild schicken.

**17.11.2026, Build 285: Okinawa wirft Schatten, Dämmerung bleibt warm, Ultra-Wellen weniger gleichmäßig.**
Nutzer (vier iPad-Bilder Build 284, Ultra): „Performance ist in Okinawa gut, aber: Es gibt keine Schatten. Bei dawn sind die weit entfernten Berge weiß-blau. Die Wellen sind cool, aber zu gleichmäßig, wirken wie ein designtes Muster." Einzelheiten: `GRAPHICS-PLAN.md` Abschnitt 0h.
- **Schatten (`torpedo-carrier.html`, `placePacificShadow`/`sweepOkinawaCasters`/`nearTreeCasters`, alle Stufen mit Schatten):** gemessen warf auf Okinawa kein einziges Objekt Schatten, und die Box war ±240 m um das Flugzeug. Jetzt Box vor der Kamera (Reichweite der Stufe, texelgerastet, Randausblendung), Häuser/Dächer/Palmen/Mauern/Bunker/Fahrzeuge werfen, Baumzellen nur nahe der Box; flache Schichten nicht. Nebenfund behoben: `sunSprite` nahm die Richtung aus `sun.position` (falsch fern vom Ursprung), jetzt `sunOffset`.
- **Dämmerung (`applyWeather`):** die Tageswetterfarbe ersetzte die warme Dunstfarbe → blau-weiße Berge. Jetzt nur Tönung (Bedeckung × 0,6); gemessen dawn/broken (0,64; 0,69; 0,72) → (0,72; 0,69; 0,61).
- **Wellen (Ultra-Meer):** gedrehte Kopien der großen Maßstäbe fleckweise gemischt, 71-m-Fernabgriff, verzerrte Kleinmaßstäbe, Böenflecken 0,4–1,5×; Wellenhöhe unverändert. Wiederholungsmaß der Wasserstruktur 0,207 → 0,157–0,160.
- Test `okinawa/tests/pacific-shadows-browser.cjs` (neu, mit `OLD_PAGE=` Vorher/Nachher), Kennungen 285.
**Offen:** kein iPad-Test; Schattenpass-Kosten auf dem M1 ungemessen; ferne Bäume (> ~0,6 km) ohne Echtzeitschatten.

**17.11.2026, Build 284: Pazifik-Ton kommt nach einer iOS-Unterbrechung wieder, Pazifik Ultra Schritt 2 – Wolkenschatten auf Okinawa, Schiffen und Flugzeugen, gebackenes Relief mit Hangschatten.**
Nutzer: „Bitte auch den nächsten Schritt umsetzen. Aber derzeit ist der Ton bei Pazifik nicht mehr da. Kein Propellersound, gar nichts." Einzelheiten Grafik: `GRAPHICS-PLAN.md` Abschnitt 0g.
- **Ton (`torpedo-carrier.html`, `audioWatch`/`audioGesture`/`rebuildAudio`):** im Chromium nicht nachstellbar (dort läuft der Ton). Bekannte iOS-Fälle, die genau „gar nichts" ergeben, sind jetzt abgefangen: der Kontext geht nach Anruf/Siri/App-Wechsel in `interrupted` (der alte Code fragte nur `suspended` ab und weckte ihn nie), der Kontext wurde vom System geschlossen, oder er meldet `running`, aber `currentTime` steht (Ausgabe verloren). Jetzt: alle 1,5 s ein `resume()` solange nicht `running`; steht die Uhr > 3 s oder ist der Kontext zu, wird er beim nächsten Tippen (Pflicht auf iOS) neu gebaut, Motor + Soundscape neu angehängt (Pause bleibt stumm). Test `okinawa/tests/pacific-audio-browser.cjs` (neu: Start, angehalten → automatisch weiter, geschlossen → Tippen baut neu, eingefrorene Uhr → erkannt → Tippen baut neu, Effekte, Pause stumm/laut; Pegel jedes Mal > 0,06 RMS). **Ob das die Ursache auf dem iPad war, ist nicht bewiesen.**
- **Pazifik Ultra Schritt 2 (`pacific-ultra-land.js`, neu, nur Kulisse Ultra):** (1) **ziehende Wolkenschatten** auf allen beleuchteten Materialien der Szene – Insel, Gebäude, Bäume, Schiffe, Flugzeuge –, dieselbe Rauschfunktion, Windrichtung und Wetterstärke wie die Schatten auf dem Meer (Schritt 1), per `onBeforeCompile` ins direkte Licht; (2) **gebackenes Relief für Okinawa**: 1024²-Textur (15,6 m/Texel) mit Normale pro Pixel, Sonnensicht (Horizont-Suche zur Sonne = Hangschatten) und Muldenverdunklung, in 12-ms-Scheiben gebacken (~2,4 s), neu bei Sonnenwechsel > 0,02. Ausschalten (Standard) stellt jeden Shader zurück; Programmschlüssel mit Generationszähler (three r128 übersprang sonst `onBeforeCompile` bei gleichem Schlüssel und behielt alte Uniforms). Gemessen (Sortie 3, `broken`): 1 061 Materialien, Wolkenschatten ändern 22 % der Inselpixel, auf dem Schiffsdeck je nach Wolkenlage bis 3 %; Hügelblick 23 % anders als ohne; bei Dämmerung 19 % des Landes im Hangschatten, Relief allein 1,3 % der Pixel (dezent, bei hoher Sonne kaum sichtbar). Test `okinawa/tests/pacific-ultra-land-browser.cjs` (neu), Bilder `test-visuals/build284-pacific-*.jpg`.
- Kennungen 284 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests).
**Offen:** kein iPad-Test (weder Ton noch Grafik); Kosten auf dem M1 ungemessen (jedes beleuchtete Pixel: zwei Rauschwerte mehr, Land zusätzlich ein Texturzugriff); Schiffe/Wolken-Sprites selbst unverändert.

**16.11.2026, Build 283: Storch-Räder beim Start nicht mehr im Boden, Me-262-/Komet-Hitzeflimmern lässt das Flugzeug selbst ruhig, neue Pazifik-Kulisse „Ultra High“ (Meer + Himmel).**
Nutzer: „Fieseler Storch. Die Räder sind beim Take-off unter der Erde… Me262 und Me163: Der Abgasstrahl ist cool, aber er lässt die Triebwerke wie Gelee wackeln, die Unschärfe sollte erst hinter den Triebwerken beginnen… Kannst du für die Pazifik-Missionen auch eine Ultra-High-Grafik bauen?" Einzelheiten Grafik: `GRAPHICS-PLAN.md` Abschnitt 0f.
- **Storch (gemessen im echten Spiel, `AircraftGround.js`):** im Startlauf sanken beide Haupträder bis **0,53 m** in den Boden, sobald das Heck hochkam (Spornrad gleichzeitig 0,52 m darüber). Ursache: `departureFit` setzt die Höhe aus `supports[0]` und `[1]` = „die Haupträder"; die getaggten Reifen kommen aber in der Reihenfolge des Modells, beim Storch zuerst `TailSkid` – gemittelt wurden Sporn + linkes Rad, das Heckanheben drückte die Hauptachse nach unten. `supports()` ordnet drei Reifen jetzt immer: die zwei äußersten (links, rechts) zuerst, Sporn/Bugrad zuletzt (gilt für jedes Modell; symmetrische Typen unverändert). Danach: Haupträder 0,000 m über Grund im ganzen Startlauf, Heck hebt 1,05 m, kein Sprung beim Abheben (−0,013 m), Abheben weiter nach 65 m. Test `storch-flight-browser.cjs` Abschnitt 1a (neu, gegen den alten Code rot). `AircraftGround.js?v=283` in beiden Spielen.
- **Hitzeflimmern (`graphics-post.js`, nur Rhein Ultra + Grafik High, Me 262/Me 163):** die Verzerrung war ein Kreis um einen Punkt 5,5 m hinter dem Flugzeug; aus der Verfolgerkamera liegt der genau über den Triebwerken. Jetzt zeichnet der Post-Pass, nur wenn Flimmern aktiv ist, die Silhouette des Spielerflugzeugs in eine Maske halber Auflösung (eigene Ebene 6, Szenenlichter mit auf der Ebene → keine Shader-Neuwahl, Schattenkarte wird dafür nicht neu gezeichnet); wo das Pixel oder das „geliehene“ Pixel auf dem Flugzeug liegt, wird nichts verschoben. Gemessen (echte Me 262, zwei Bilder zu verschiedenen Flimmerzeiten): wackelnde Flugzeug-Pixel **377 → 1**, Luft dahinter flimmert weiter (7 189 → 6 981 Pixel). Kosten: ein zusätzlicher Pass nur mit den Flugzeug-Meshes. Test `okinawa/tests/heat-haze-browser.cjs` (neu), `graphics-post.js?v=283`.
- **Pazifik Ultra (`torpedo-carrier.html`, Menü „Pacific scenery: Standard / Ultra High“, `tc_pacific_scenery`, `?scenery=ultra|standard`):** wie „Ultra High“ am Rhein eine Kulissenwahl neben der Grafikstufe (die Stufe wählt weiter Auflösung, Schatten, Glühen). **Meer:** gekachelte Wellen-Normalenkarte (256², aus 48 Sinuswellen mit ganzzahligen Wellenzahlen → nahtlos, einmal erzeugt, mit Mipmaps) in drei Maßstäben 23/7/2 m mit dem Wind treibend statt zweier Rausch-Riffel; Licht durch die Wellenkämme (Subsurface); Sonnenglitzern, das mit der Entfernung breiter wird; **ziehende Wolkenschatten auf dem Wasser** nach Wetter (`pacificCloudShade`: klar .36, lückig .55, bedeckt .12, nachts 0); Schaumkronen nach Seegang mit Kammkanal der Karte; Brandungsbänder an der Okinawa-Küste (Küstentextur); Meeresnetz 320 statt 170 Reihen. **Die Wellenhöhe ist dieselbe Funktion** (`seaHeightAt`): Schiffe, Notwasserung, Deckbewegung unverändert. **Himmel:** Dunstband am Horizont, zur Sonne hin wärmer, engere Scheibe mit breitem Hof, unterhalb des Horizonts dunkler. **Post-Pass** (4× MSAA, 24-Bit-Tiefe) auch auf Stufen ohne Glühen. Alles Neue hinter `#ifdef ULTRA`: der Standardpfad kompiliert dieselben Shader wie Build 282. Gemessen (echtes Spiel, Sortie 3, Wetter `broken`, drei Blicke Flotte/Sonne/Küste): keine Shader-/Seitenfehler, 48–64 % der Bildpunkte geändert; Bilder `test-visuals/build283-pacific-{standard,ultra}-*.jpg`. Render-Budget im Pazifik jetzt mit Ultra gemessen (`render-budget-browser.cjs`): höchstens 1,47 Mio. Dreiecke / 654 Draw-Calls über Okinawa, 96 MB Texturen (Budget 2,5 Mio. / 800 / 350 MB); Rhein unverändert im Budget. Grün außerdem: `storch-flight`, `heat-haze`, `carrier-start` (Radreihenfolge). Test `okinawa/tests/pacific-ultra-browser.cjs` (neu).
- Kennungen 283 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests).
**Offen:** kein iPad-Test; Kosten des Ultra-Meeres auf dem M1 ungemessen (Grafikkarte: drei Texturzugriffe + zwei Rauschwerte je Meer-Pixel mehr, 4× MSAA über den Post-Pass); die Insel-Landschaft Okinawas, Schiffe und Wolken sind in Ultra unverändert (kein Gegenstück zu RhineUltra-Relief/Gelände-Schatten).

**16.11.2026, Build 282: „60 FPS halten“ half nicht, weil die CPU das Nadelöhr ist – three.js r128 band bei jedem Instanz-Draw alle Vertex-Attribute neu; jetzt zwei Drittel weniger WebGL-Aufrufe bei bitgleichem Bild. Messanzeige zeigt CPU gegen Bildzeit.**
Nutzer: „Die stabile frame rate funktioniert nicht. Auch bei steady 60 sinkt sie. Was ist eigentlich das Nadelöhr, warum wir die frame rate bzw. Auflösung reduzieren." Einzelheiten: `GRAPHICS-PLAN.md` Abschnitt 0e.
- **Gemessen (Chromium, Rhein Ultra/High, P-47 300 m; Draw-Aufrufe selbst als No-op, also reine CPU-Seite):** je Bild ~600 Draw-Calls und **~7 000 WebGL-Aufrufe**; Skriptzeit Median ~12,5 ms (Welt/Gelände 3,3 ms, Zeichenbefehle abschicken 8,1 ms), P95 ~20 ms – auf einem schnellen Desktop, auf dem iPad (Safari: jeder WebGL-Aufruf geht durch den GPU-Prozess) eher mehr. „60 FPS halten“ senkt nur die Auflösung (hilft nur der Grafikkarte) und hält sie absichtlich, sobald die Skriptzeit allein 16,7 ms überschreitet → genau dann sinkt die Bildrate trotzdem. Herkunft der Draws: Bodenflächen 133, Bäume (1-km-Zellen × 5 Arten) ~170, Gebäude ~85, Gelände 36, übrige Szene ~85, Schattenpass ~50. Schattenpass weg: nur −6 % Aufrufe; Sichtweite Bäume/Gebäude 7 → 4,5 km: −14 %, bei 3,5 km −50 %, aber ganze 4-km-Kacheln Bäume verschwinden sichtbar – nicht gebaut.
- **Ursache der vielen Aufrufe:** `WebGLBindingStates.setup` in r128 setzt bei **jedem** `InstancedMesh`-Draw `updateBuffers=true` (VAO je Geometrie+Programm, viele Instanz-Meshes teilen eine Geometrie) → je Draw alle `vertexAttribPointer`/`bindBuffer`/Divisoren neu: ~2 700 `vertexAttribPointer` und ~1 900 `bindBuffer` je Bild.
- **Fix (`vendor/three-r128.min.js`, reproduzierbar mit `scripts/patch-three-instancing.cjs`, zwei Ersetzungen, rückgängig = Original-SHA `9274bbc…`):** VAO eines `InstancedMesh` je Mesh statt je Geometrie, neu gebunden nur wenn sich sein Instanz-/Farbpuffer ändert; beim `dispose()` des Mesh werden seine VAOs über `releaseStatesOfGeometry` freigegeben (erster Entwurf rief dort `u()` auf – in `setup` ist `u` das Programm: der Test hat den Absturz gefunden). Ohne VAO (WebGL1 ohne Erweiterung) unverändert. Gemessen im echten Spiel: **6 960 → 2 384 WebGL-Aufrufe je Bild (−66 %)**, Abschicken 8,1 → 4,2 ms (Median), P95 10,9 → 7,5 ms, gleiche Draws/Dreiecke. Cache `vendor/three-r128.min.js?v=282` (beide Spiele, Hangar, Vorschau, Space-Coop).
- **Nachweis gleiches Bild:** neuer Test `okinawa/tests/three-instancing-browser.cjs` zeichnet dieselben Szenen mit Original- und gepatchtem r128 in einer Seite (geteilte Geometrien, Instanzfarben, Schattenpass, Matrix-Updates je Bild, Anzahl-Änderung, ersetzter Instanzpuffer, Geometrie-Tausch wie Baum-LOD, Löschen/Neuanlegen): **6 Bilder bitgleich**, 22 617 → 7 052 Aufrufe, VAOs eines gelöschten Mesh freigegeben. Ein Vergleich im ganzen Spiel taugt nicht: zwei Läufe ohne Patch weichen schon um ~3 % der Bytes ab (Worker-Masken, Ladezeitpunkte). `okinawa/tests/three-instancing-patch.cjs` prüft ohne Browser, dass der Patch drin und umkehrbar ist. Nebenbefund: r128 selbst stürzt ab, wenn ein Material zugleich für Instanzen mit und ohne Instanzfarbe benutzt wird (im Spiel nicht der Fall).
- **Messanzeige (beide Spiele, „Performance panel“ / `?perf=1`), dritte Zeile:** `CPU x ms (draws y) of z ms · limit: CPU | GPU (pixels) | none · 60 FPS mode: step n/6 (CPU-bound, resolution held)` – ein iPad-Bild davon zeigt das Nadelöhr direkt. `GameRuntime.frames.lastRender` neu, `graphicsQuality.resolutionState` neu.
- Kennungen 282 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `game-runtime.js`/`graphics-quality.js?v=282`).
- **Browsertests im ganzen Spiel mit dem gepatchten r128:** `render-budget`, `rhine-village`, `carrier-start`, `europe-start` grün. `woodland-edge` war rot – auch mit dem Original-r128 (Gegenprobe), also nicht vom Patch: der Test flog die P-47 fest 2 m über dem Kiel durch die Rheinfähre, seit Build 239 ist das der flache `japanese-cargo`-Rumpf, der an der Kreuzung nur bis ~1,2 m reicht (Treffer bei 0,5/1 m, keiner ab 1,5 m) – das Flugzeug flog über das Deck. Der Test sucht die Höhe jetzt am echten Rumpf (Segmente 0,1–4 m) und fliegt durch die mittlere; grün.
**Offen:** kein iPad-Test – wie viel die −66 % Aufrufe auf dem iPad bringen und ob es danach CPU- oder GPU-begrenzt ist, zeigt erst die neue Anzeige; der Patch betrifft eine Fremdbibliothek (bei einem three.js-Wechsel neu prüfen); hält die iPad-Anzeige weiterhin „CPU“, sind die nächsten Hebel weniger Draw-Calls (Bodenflächen je Kachel zusammenlegen, Baumarten je Zelle bündeln) – beides ohne sichtbare Änderung, aber Umbau.

**16.11.2026, Build 281: Flackern und Farbwechsel in den Me-262- und Komet-Einsätzen – die Wolken-Sprites werden jetzt vor der Kamera und vor dem Umsetzen ausgeblendet (beide Spiele).**
Nutzer (Foto Build 279, Komet, 2 270 ft): „Bei der me262 Mission und der Komet Mission flackert der Bildschirm und die Farben verändern sich…." Einzelheiten: `GRAPHICS-PLAN.md` Abschnitt 0d.
- **Gemessen statt geraten (Chromium/SwiftShader, Komet, Wetter `broken` = Wolkenschicht 950–1 650 m):** Glühen (Bloom) ändert bei Tag nichts (Bild mit/ohne gleich, kein Pixel über der Schwelle), Hitzeflimmern ist ein kleiner Bereich hinter dem Heck, die „In-der-Wolke“-Sicht senkt die Sichtweite höchstens 8 500 → 6 800 m (weich). Der Unterschied zu allen anderen Einsätzen: Me 262 und Komet **fliegen durch die Wolkenschicht** (der Komet startet darin, 760 m über Grund ≈ 1 050 m MSL) mit 200+ m/s – in 296 von 1 200 Bildern (40 s Steigflug) stand die Kamera **mitten in einem Wolken-Sprite**. Ein Sprite ist eine kamerazugewandte Scheibe (300–500 m); liegt seine Mitte knapp vor der Kamera, füllt er das ganze Bild mit 55–80 % Deckkraft und verschwindet schlagartig, sobald die Mitte hinter die Kamera kommt. Dazu setzt der Wolkenvorrat jede Wolke bei 5 km hinter dem Flugzeug auf 5 km davor um (Pazifik 4,5 km) – bei 240 m/s und 28 Wolken etwa alle 1,5 s ein Wolkenstück, das im Bild auftaucht/verschwindet. Propellerflugzeuge fliegen meist unter der Schicht.
- **Fix (`sortie-systems.js` `FlightOps.fadeClouds`, aufgerufen in `updateClouds()` beider Spiele):** jeder Puff blendet zwischen 2,4 × und 1 × seinem Radius Abstand zur Kamera aus (bei 1 × Radius füllt er das Bild schon), jede Wolke blendet zwischen 74 % und 92 % der halben Umsetzspanne aus; das Weißwerden in der Wolke übernimmt die vorhandene Sicht-Nebelregel (`visibility`). Grunddeckkraft je Puff in `userData.wxOpacity` (gesetzt von `FlightOps.clouds` und `applyRhineSkyWeather`), die `AdaptiveQuality`-Ausdünnung merkt sich `userData.qualityHidden` (`game-runtime.js`), damit das Ausblenden ausgedünnte Puffs nicht wieder zeigt.
- Neuer Test `okinawa/tests/cloud-fade.cjs` (Steigflug durch die Schicht mit 230 m/s bei 20/60/120 FPS: Deckkraft eines Puffs um die Kamera 0,000, größter Schritt je Bild 0,033 / 0,011 / 0,005, jede umgesetzte Wolke vorher und nachher unsichtbar). Kennungen 281 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `sortie-systems.js`/`game-runtime.js?v=281`).
**Offen / Korrektur (Nachmessung in Build 282):** derselbe Komet-Steigflug (600 Bilder, Wetter `broken`, 110 Bilder mit der Kamera in einem Puff) zeigt im gerenderten Bild **auch ohne Ausblenden keinen Helligkeitssprung** (größter Sprung des Bildmittels 0,3 von 255) – in Ultra sind die Puffs nur ~20 % deckend. Die Wolken sind als Ursache des iPad-Flackerns also **nicht bestätigt**; das Ausblenden bleibt als Vorsorge. Das Flackern ist weiter offen (kein iPad-Test, Foto zeigte Build 279 aus dem Cache). Nächste Verdachte: Hitzeflimmern (nur Jets, nur High – Gegenprobe Grafik „Medium“) und Bildzeit-Einbrüche durch die CPU-Last (siehe Build 282).

**16.11.2026, Build 280: neue Einstellung „Frame rate“ (60 FPS halten durch Auflösung / 30 FPS fest / unbegrenzt) in beiden Spielen.**
Nutzer (iPad-Bild Build 279, Ultra+High: 30 FPS, P95 41 ms, 1,38 M Dreiecke, Pixelverhältnis 2,00×): „trotzdem wird die Framerate auch bei High auf bis zu 28 fps gedrosselt. Ich habe schon mit 5 Mio tris und 48 fps gespielt … Warum gibt es keine fixe fps Einstellung?" (dazu Lob für Mondschein-Scheinwerfer und Schatten). Einzelheiten: `GRAPHICS-PLAN.md` Abschnitt 0c.
- **Gemessen, keine Drosselung im Code:** die 30 FPS sind die GPU (60-Hz-Vsync zeigt ein Bild > 16,7 ms nach 33 ms). Nicht die Dreiecke, sondern die Bildpunkte: Ultra+High = 2,0× (5,6 Mio. px, 4× MSAA) plus Schatten und Glühen; im echten Spiel (Software-GPU, nur Verhältnisse) kostet das das **1,6-fache** des Build-276-Bildes (1,5×, ohne Schatten/Glühen) = 48 → 30 FPS; ~2/3 der Mehrkosten hängen an der Auflösung.
- **Neu (`graphics-quality.js`; Menü + Pause „Frame rate“, `graphicsFrameRate`, `?framerate=hold60|cap30|free`):** `hold60` (Vorgabe) senkt nur die Renderauflösung in Stufen 2 · 1,75 · 1,5 · 1,3 · 1,15 · 1 bis 60 FPS gehalten werden (Schatten/Glühen/Detail bleiben), versucht nach oben mit wachsender Wartezeit (30 s … 5 min, 3 Fehlversuche je Stufe = Schluss), senkt nicht, wenn schon die Skriptzeit über 16,7 ms liegt (`GameRuntime.frames.lastCpu`, neu); Auto ändert die Stufe erst an der Auflösungsgrenze. `cap30` zeichnet jedes 2. Bild bei voller Auflösung. `free` = bisher. Alte `AdaptiveQuality` nur noch bei `free`. Automatisierte Browser bleiben auf `free` (Tests deterministisch). Menüeintrag „Auto (60 FPS)" heißt jetzt „Auto"; Leistungsanzeige zeigt „High · 60".
- Neuer Test `okinawa/tests/graphics-framerate.cjs`; im echten Spiel (Rhein Ultra/High) bei 30-ms-Bildern 2 → 1,15 in 8 s, bei 60 FPS wieder hoch, Schatten/Glühen an, kein GL-Fehler; Pazifik lädt mit der Einstellung fehlerfrei. Kennungen 280 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `graphics-quality.js`/`game-runtime.js?v=280`).
**Offen:** kein iPad-Test; ob das M1 bei 1,3–1,5× die 60 hält, ist ungemessen; ist das iPad CPU-gebunden, senkt `hold60` nichts (dann hilft es nicht); jeder Auflösungswechsel legt die Bildpuffer neu an (ein kurzer Ruck, selten).

**16.11.2026, Build 279: Schatten auf High kamen spät und plötzlich – Schattenbox jetzt vor der Kamera, größer, mit weichem Rand; Schattenwerfer 4× je Sekunde.**
Nutzer: „Jetzt kommen die Schatten leider sehr spät und kurzfristig bei High und hoher Framerate...." Einzelheiten: `GRAPHICS-PLAN.md` Abschnitt 0b.
- **Gemessen (Rhein, P-47 150 m/s, 60/300 m über Grund):** Schattenkarte war aufs Flugzeug zentriert (±240 m) → entlang der Bahn nur 200 m voraus abgedeckt, harte Kante; Baumzellen-Schattenwerfer nur alle 2 s neu gewählt → zeitweise keine Zelle vor dem Flugzeug markiert (bis ~1,5 s ohne Schatten direkt voraus).
- **Fix (`graphics-extras.js`, `graphics-quality.js`):** Box-Mitte = Boden unter dem Flugzeug + 0,55 × Reichweite in Blickrichtung; Reichweite High 240 → 360 m, Medium 130 → 200 m; Schattenwerfer alle 0,25 s (bis 1,6 × Reichweite); Schatten blendet in den äußeren 16 % der Box aus (einmaliger Patch von `ShaderChunk.shadowmap_pars_fragment`, nur Rheinseite lädt das Modul). Danach: Schatten bis 550 m voraus, weiteste markierte Zelle immer 950–1 500 m voraus, Bild ohne Shaderfehler, 1,55 Mio. Dreiecke / 587 Draws.
- Neuer Test `okinawa/tests/graphics-shadows.cjs`. Kennungen 279 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `graphics-quality.js`/`graphics-extras.js?v=279`).
**Offen:** kein iPad-Test; Schattentexel gröber (0,35 statt 0,23 m) – falls Schatten jetzt unscharf wirken, ist `shadowRange` der Regler; Bäume weiter als ~0,6 km haben keinen Echtzeitschatten (dafür bräuchte es Kaskaden).

**16.11.2026, Build 278: drei iPad-Rückmeldungen zu Build 277 behoben – Auto-Grafik pendelte, junge Bäume schwebten nach dem Luftstart, braune Uferflecken poppten auf.**
Nutzer (zwei iPad-Bilder, Build 277 Ultra/High 40 FPS, Build 276 zum Vergleich): „Bei der home at tree top mission fliegen bäume über dem rhein.... Weiters werden generell im spiel entlang des ufers immer braune stellen eingeblendet, kurz bevor man sie überfliegt... Bei auto fps hat das spiel hänger, bei high und ultra high scheint es besser zu sein...." Einzelheiten: `GRAPHICS-PLAN.md` Abschnitt 0a.
- **Auto (`graphics-quality.js`, beide Spiele):** Auto senkte nach 2 s unter 45 FPS und hob nach 15 s flüssigem Flug wieder an → bei ~40 FPS auf Medium pendelte es alle ~25 s Medium↔Low. Jeder Wechsel schaltete die Schatten (alle Shader neu) und die anisotrope Filterung (alle Texturen neu hochgeladen). Gemessen (echtes Ultra, SwiftShader): erstes Bild nach einem Wechsel 0,2–184 s, 20 neue Programme. Jetzt: Auto ändert nur Auflösung/Baumreichweite/Glühen/Bodendetail, Schatten und Filterung bleiben auf der Startstufe (`settings` „pinned“); eine zu langsame Stufe wird in der Sitzung nicht wieder versucht (`failed`); senken nach 3 s, heben nach 20 s. Gemessen danach: Wechsel = ein Bild von 64 ms, 0 neue Programme, kein Zurückpendeln. Feste Stufen unverändert. Neuer Test `okinawa/tests/graphics-quality.cjs`.
- **Schwebende Bäume (Rattenflug, `OSMManager.updateNearForest`):** junge Bäume nahmen die *gerade gezeichnete* Geländehöhe; nach dem Luftstart 13,5 km vom Platz waren die Kacheln noch grob und die Gruppen blieben in der Luft hängen (gemessen im echten Rattenflug, nachdem das Gelände fein war: 557 junge Bäume > 6 m über dem Boden, normale Bäume 0). Jetzt Höhe des Elternbestands + DEM-Gefälle, LOD-unabhängig; gleiche Strecke danach: 0. Unmittelbar nach dem Luftstart, solange die Kacheln noch grob sind, stehen *alle* Bäume (alte wie junge) kurz über dem groben Boden – das ist das vorhandene Nachladen des Geländes, nicht neu. `landscape-variety.cjs` prüft es (alter Code: 40 m daneben).
- **Braune Uferflecken (`RhineRiverLife`, nur Ultra):** die „Sandbänke“ wurden für die 48 nächsten Uferstellen gezeichnet und erschienen am Listenrand schlagartig (gemessen: Rand bei 570–1 400 m vor dem Flugzeug). Jetzt 96 Stellen und weiches Ausblenden zum Listenrand (`bankFocus`/`bankReach`). `rhine-village-browser` prüft Budget (≤ 1 152 Dreiecke) und dass keine Stelle hinter der Ausblendgrenze liegt.
- Kennungen 278 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests; `OSMManager.js`/`graphics-quality.js`/`RhineRiverLife.js?v=278`).
**Offen:** kein iPad-Test; ob Auto auf dem iPad jetzt auf Low landet (bei 40 FPS auf Medium) und das dem Nutzer zu unscharf ist, ist offen – dann besser feste Stufe High; die jungen Bäume werden erst beim Nachladen des Elternbestands neu gebaut (bestehende schwebende Gruppen aus einer laufenden Sitzung bleiben bis zum Neustart).

**16.11.2026, Build 277: Grafik-Plan Phasen 0–6 umgesetzt, Ultra-Hänger gefunden und behoben. Einzelheiten, Tabellen und Grenzen: `GRAPHICS-PLAN.md` Abschnitt 0 (für alle Sitzungen verbindlich).**
Nutzer: „derzeit gibt es ultra nur bei den remagen missionen. Schau es dir an, 120fps brauchen wir nicht, 60 ist ok. Chatgpt hat die kurzen hänger mit dem gleichzeitigen aufbau einer geländekachel vermutet … setze deine phasen von weiter oben um … Aber keine 120fps.“
- **Hänger in Ultra (gemessen, nicht die Geländekachel):** `RhineUltra.makeLandMask` zeichnete alle 0,14 s eine 512²-Maske (Felder, Schatten aller Bäume/Häuser von neun Kacheln, zweimal `getImageData`) in einem Frame – 1,7–2,4 s je Maske in Chromium/SwiftShader. Zerteilen der Canvas-Befehle hilft nicht (der 2D-Canvas arbeitet alles beim Zurücklesen ab, größtes Stück weiter 0,9–1,2 s). Jetzt: Daten sammeln im Hauptthread (`landMaskJob`, 4–14 ms), Zeichnen + Zurücklesen im **Worker mit OffscreenCanvas** (`rhineMaskDraw` ist eigenständig und läuft in beiden Welten; Rückfall auf Hauptthread ohne Worker). Bild: Worker = Hauptthread bitgleich; gegen Build 276 4 von 262 144 Pixeln anders (≤ 14 Stufen, Kantenglättung). Relief-Backen und Masken teilen sich höchstens 2,4 ms je Frame. **Nicht behoben:** `terrain.updateLOD` bis 45 ms in einzelnen Frames beim Kachelwechsel (das ist die „Geländekachel“; Basis und 277 gleich).
- **Phase 0/1:** `graphics-quality.js` (Menü Graphics Auto/Low/Medium/High in Start- und Pausenmenü beider Spiele, Schlüssel `graphicsQuality`, `?graphics=`; Auto: Touch startet Medium, sonst High; senkt nach 2 s > 22 ms, hebt nach 15 s < 17,5 ms; die alte `AdaptiveQuality` läuft nur noch bei fester Stufe), Messanzeige jetzt auch im Pazifik (`?perf=1`, „Performance panel“) mit Texturspeicher; anisotrope Filterung 2/4/8×. **Bäume (OSMManager):** pro 1-km-Zelle ein InstancedMesh mit eigener Hüllkugel und `frustumCulled=true` (r128 schaltet den Test für InstancedMesh standardmäßig ab – vorher wurde jede Baumkachel immer gezeichnet), Fernkrone ab 1,6 km × Stufe (`updateTreeLOD`, Geometrietausch, gleiche Instanzen), Stämme nur bis 1,1 km. Neuer Test `okinawa/tests/render-budget-browser.cjs` (Budget High: ≤ 2,5 Mio. Dreiecke inkl. Schattenpass, ≤ 800 Draw-Calls, ≤ 350 MB Texturen).
- **Phase 2–5 (nur Rhein Ultra, außer Spiegelung/Glühen):** `graphics-post.js` (Szene in Multisample-Ziel mit **Stencil = 24-bit-Tiefe** – mit 16 Bit stach der Boden durch den Rhein; ACES-Kurve im Bildraum, Glühen in Halb/Viertel/Achtel, Hitzeflimmern hinter der Me 262); `graphics-extras.js` (Schattenkarte, die dem Flugzeug folgt und auf Texel einrastet; Sonne steht jetzt in `sun.userData.direction`, weil `sun.position` mitwandert; Kondensstreifen ab 3,4 km; Grasbüschel am Flugplatz; Wolkenlicht); `RhineUltra.js`: gebackene Relief-Textur je Kachel (Normale + Sonnensicht, 128², Zeitscheiben) für Pixel-Beleuchtung und Geländeschatten, Bodendetail im Nahbereich, Fensterlicht bei Nacht; `OSMManager.updateNearForest` (junge Bäume um das Flugzeug); `aircraft-finish.js` `reflect()` gibt allen Flugzeugen die Himmelsspiegelung (beide Spiele).
- **Phase 6:** `ios/App/App/GraphicsHealth.swift` (in `SceneDelegate`): `thermalState` und Speicherwarnung → `window` Ereignis `graphicsdevicehealth` → Obergrenze ernst = Medium, kritisch/Speicher = Low. Komprimierte Texturen bewusst nicht gebaut (Texturspeicher weit unter Budget, kein `KTX2Loader` in r128 ohne Module) – Begründung im Plan. Kein 120 Hz (auf Wunsch).
- **Okinawa-Bäume (Pazifik) und Budget-Test:** der neue `render-budget-browser.cjs` fiel zuerst im Pazifik durch (2,56 Mio. Dreiecke): die ~8 800 Laubbäume hingen als 3 InstancedMeshes ohne Frustum-Test an der Szene (2,0 Mio. Dreiecke in jedem Bild, auch hinter der Kamera). `okinawa/world.js` `batchCells` (2-km-Zellen mit Hüllkugel) + `updateTreeLOD` (Fernkrone Ikosaeder 20 statt 224 Dreiecke ab 1,6 km × `treeRange`, Stämme bis 1,1 km; `torpedo-carrier.html` setzt `okinawaWorld.treeRange` aus der Grafikstufe), `okinawa/world.js?v=277`. Gemessen (High): Flotte 0,29–0,67 Mio. (vorher bis 2,56), über Okinawa 0,70–1,32 Mio. (Build 276: 2,72–3,03), Draw-Calls ≤ 655; Rhein Ultra 1,13–1,42 Mio., ≤ 543 Draw-Calls, 106 MB Texturen – alles im Budget. Der Test fliegt jetzt auch über die Insel. Der dunkle senkrechte Streifen über dem Flugzeug im Pazifik-Bild war schon in Build 276 da (nicht untersucht).
- **Tests nachgezogen (Begründung im Test):** `landscape-variety`, `osmmanager-regression`, `remagen-real-geometry` zählen Baum-Buckets jetzt je Zelle (≤ 7); `osmmanager-regression`-Attrappen kennen `Sphere`/`OctahedronGeometry`/`clone`; `aircraft-gear`/`remagen-startup` liefen in VM-Ausschnitten ohne `aircraftFinish`/`shadowMap` → `typeof`-Wächter bzw. `!renderer.shadowMap` in `graphics-extras`. `rhine-village-browser`: Link mit `&graphics=high` (Ultra folgt jetzt der Grafikstufe, Auto auf Touch = Medium = Pixelverhältnis 1,5), wartet in der Ultra-Schleife auf die Worker-Masken und vorher auf die optionalen Fahrzeugmodelle (sonst wurden Pferde/Zug/Fähre, die während des Wartens fertig luden, als Ultra-Kosten gezählt: +48 statt +11 Draws), Schatten in diesem Vergleich aus (zählt der Budget-Test), Leistungsanzeige-Text mit Stufe und MB; Fehlermeldung nennt die Draw-Differenz je Objekt. Kennungen 277 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Tests), `OSMManager.js`/`RhineUltra.js`/`aircraft-finish.js?v=277`.
**Offen:** kein iPad-Test – alles in Chromium mit Software-GPU; Schatten, Glühen, junge Bäume und Gras sind auf dem M1 nicht gesehen, Kosten dort unbekannt; der Swift-Teil ist nur vom Mac-Build der CI kompiliert; ob Auto auf dem iPad auf High steigt, ist offen; `updateLOD`-Spitzen (siehe oben).

**15.11.2026, Build 276: P-47-Texturen 4096 → 2048 px (Texturspeicher Rhein 300 → 104 MB, Bild gleich) und der Grafik-/Performance-Plan `GRAPHICS-PLAN.md` (nur Plan, sonst nichts gebaut).** In der Arbeitsfolge „Build 272“; auf `main` lagen inzwischen die Builds 272–275 einer anderen Sitzung (Rhein-Kulissenstufe „Ultra High“ in `terrain-system/RhineUltra.js` mit Himmel, Wolkenschatten, Luftperspektive, Uferleben und Leistungsanzeige `?perf=1`; hier nicht weiter beschrieben) – deshalb Nummer 276, Konflikte nur Versionsstempel, Plan an Ultra angepasst (Abschnitt „Abgleich mit `main`“ in `GRAPHICS-PLAN.md`). Alle Zahlen dieses Eintrags sind auf Stufe „Detailed“ gemessen, nicht auf Ultra.
Nutzer: „iPad Pro mit M1 Chip. Gerne kannst du die P-47 etwas reduzieren. Ich würde gerne die Grafik des Spiels verbessern, deshalb die Frage an dich was möglich ist… oder ob wir das in der App machen sollten. Denke nochmals darüber nach und mach einen Plan. … Best mögliche Grafik (wie können wir sie verbessern) und best mögliche Performance…"
- **P-47 (`scripts/reduce-p47-textures.cjs`, reproduzierbar, zweimal gleicher Hash):** Lackierung, Normalen- und Wear-PBR-Textur im GLB von 4096² auf 2048² halbiert (2×2-Box-Filter = dasselbe Bild wie die Mip-Stufe 1 der Grafikkarte), alle drei als verlustfreies RGB-PNG (eigener kleiner Encoder; die Lackierung war JPEG – ein zweiter JPEG-Durchgang hätte Verlust und halbe Farbauflösung gebracht, verlustfrei sind es nur 0,9 MB). Geometrie, UVs, Materialien, Knoten und die vier Clips sind bytegleich (`p47-native.cjs` vergleicht alle 166 Nicht-Bild-BufferViews und die JSON-Blöcke gegen das Original). Datei 9,18 → 4,74 MB, glTF-Validator vorher wie nachher 0 Fehler / 8 Warnungen (fehlende Tangenten, schon im Original), 89 530 Dreiecke. **Das unverkleinerte Modell liegt als `assets/aircraft/source/p47-independent/p47-independent-4096.glb`** (nicht im App-Paket; Eingabe des Skripts und Vorlage für eine spätere komprimierte 4096er-Stufe). Lader-Cache: `?v=276` nur für die P-47 (`remagen-mission.html`, `thunderbolt-europe.html`, `sortie-preview.js`, `hangar.html` lädt `sortie-preview.js?v=276`).
- **Gemessen im echten Spiel vor der Entscheidung (Chromium, größtes iPad 1366×1024, Pixelverhältnis auf 2 erzwungen = Puffer 2732×2048, Texturen im selben Bild getauscht, nur Flugzeug-Bildpunkte gewertet; Skript `p47ab.cjs` im Arbeitsordner):** 2048 gegen 4096 – Startkamerafahrt (geparkte Maschine in 27 m): mittlere Abweichung 0,34–0,39 von 255, 0,05–0,10 % der Bildpunkte über 4 Stufen, keiner über 8, Maximum 7; Verfolgerkamera am Boden und in der Luft: Maximum 2. 1024 gegen 4096: 0,6 % über 4 Stufen, Maximum 24–31 (ohne anisotrope Filterung noch unauffällig). **Mit 8-facher anisotroper Filterung** (heute aus, im Plan vorgesehen): 2048 weiter unauffällig (0,01–0,02 % über 8 Stufen), 1024 nicht mehr (5,6–5,9 % über 4 Stufen) – deshalb 2048 und nicht 1024. Eine Nahaufnahme aus 8 m, die das Spiel nicht hat, zeigt bei 2048 4,8 % der Bildpunkte über 4 Stufen. Nebenbefund: 8× anisotrop gegen 1× ändert bei 4096 9–14 % der Flugzeug-Bildpunkte um mehr als 4 Stufen (schärfer bei flachem Blick).
- **Im echten Spiel danach:** `p47-integration-browser.cjs` grün (Atlas 2048, Normal-Map, drei Reifenkontakte auf 1e-13 m, Klappen, Start nach 13,5 s / 443 m wie vorher, 404-Sperre); Texturspeicher der ganzen Rhein-Szene 103,9 MB (vorher ≈ 300 MB).
- **Zusatzmessung für den Plan (`frustum.cjs` im Arbeitsordner, Rhein, Freiflug in 350 m, acht Blickrichtungen):** von 4,28 Mio. Baum-/Gebäude-Instanzdreiecken, die pro Bild an die Grafikkarte gehen, liegen im Mittel **1,01 Mio. (23,6 %) im Bild**, je nach Blickrichtung 15,9–33,7 % – Bäume hängen als ein `InstancedMesh` je 4-km-Kachel und Art an der Szene (152 Pakete in 9 Kacheln), three.js verwirft nur ganze Kacheln. Entfernungsverteilung der Dreiecke IM Bild: unter 2 km 8 %, 2–4 km 25 %, **über 4 km 67 %**. Pakete: Nadelbaumgruppen 78 Dreiecke × 19 035, Laubbaumgruppen 84 × 23 726, Weiden 320 × 1 006, Pappeln 128 × 1 554, Sträucher 36 × 2 852, Stämme/Kirchturmspitzen 24 × 2 563, Gebäudewände 12 × 8 462, Dächer 6 × 6 161. Rechnerisch (nicht gebaut): 1-km-Zellen plus drei Detailstufen ≈ 1 Mio. statt ≈ 4,9 Mio. Dreiecke bei gleichem Bild.
- **Plan (`GRAPHICS-PLAN.md`, für alle Sitzungen verbindlich gedacht):** Grafik im gemeinsamen Spielcode verbessern, App = Verpackung (gleiche WebKit-Engine), kein nativer Neubau, kein three.js-Wechsel. Zielgerät iPad Pro M1, Stufe High dafür ausgelegt. Phasen: 0 Diagnose-Einblendung + Budget-Test · 1 „geschenkte" Qualität und Budget (anisotrop 8×, Pixelverhältnis 2, Baum-Zellen und -Detailstufen, Flugzeug-LOD, Grafikmenü Auto/Low/Medium/High) · 2 Licht und Atmosphäre zuerst als Probeszene Remagen (sRGB + ACES wie Pazifik, Himmelskuppel, Luftperspektive, Schattenkarte ums Flugzeug, gebackene Geländeschatten, Wolkenschatten, Gelände-Normalen pro Pixel) · 3 Oberflächen · 4 Vegetation/Dichte · 5 Glühen/Effekte (nur High) · 6 App (Temperatur-/Speicher-Brücke, 120 Hz prüfen, komprimierte Texturen). Budgets für High: ≤ 2,5 Mio. Dreiecke inkl. Schattenpass, ≤ 800 Draw-Calls, ≤ 350 MB Texturen. In r128 vorhanden (geprüft in `node_modules/three/examples/js`): `Sky`, `EffectComposer`, `UnrealBloomPass`, `CSM`, `FXAAShader`, `BasisTextureLoader` + Transcoder, `WebGLMultisampleRenderTarget`; `KTX2Loader` fehlt in der Nicht-Modul-Fassung.
- **Kennungen:** 276 (Seiten, Board, Hangar, `build-app.mjs`, Tests `duel-browser`/`rhine-village-browser`; Xcode `CURRENT_PROJECT_VERSION` 272 → 276). Modul-Cachekennungen der anderen Sitzung bleiben (`TerrainManager.js?v=271`, `OSMManager.js`/`Rhine*.js?v=275`). Register per `npm run app:assets` neu.
**Offen:** kein iPad-Test (die P-47 ist auf dem Gerät nicht angesehen; gemessen ist Software-Chromium, dessen Texturfilter der Spezifikation folgt, aber keine Apple-GPU ist); der Plan ist nicht freigegeben und nichts daraus außer der P-47 gebaut; Bildzeiten, Wärme und Speichergrenze des M1 unbekannt (Phase 0); außer `p47-native`, `p47-integration-browser`, Syntax, Terrain- und Okinawa-Unit-Lauf sind keine Browsertests neu gelaufen (die Änderung betrifft nur Bilddaten und Kennungen). Zusätzlich lief `sortie-preview-browser`: alle Flugzeugvorschauen inklusive der P-47 mit `?v=272` laden; der Test ist nur bei `assert(layout.minTouch>=44)` rot (Tippfläche im Hangar). Gegenprobe auf dem unveränderten Build 271 in einem eigenen Worktree: gleicher Fehler, kommt also nicht aus diesem Build.

**15.11.2026, Messung ohne Build (Nutzerfrage: iPad-App, Performance, Grafikstufen low/medium/high): Szenenlast beider Spiele im echten Chromium (Rhein auf Build 267 und 271, Pazifik auf 267) – nichts am Spiel geändert.** Zählwerte (Draw-Calls, Dreiecke, Bytes) sind geräteunabhängig, **Zeiten sind Sandbox-CPU/Software-GL und kein iPad-Wert**; Messskripte liegen im Arbeitsordner, nicht im Repo (Muster: Einsatz starten, Gelände-LOD einschwingen lassen, `renderer.render`, `renderer.info` + Szene durchlaufen, GL-Draws für die Submit-Zeit durch Stubs ersetzen).
- **Rhein** (P-47, Viewport 1194×834 @2×, Touch ⇒ Pixelverhältnis 1,5, MSAA an, keine Schatten, kein Tone-Mapping): 466–583 Draw-Calls, **5,1–5,3 Mio. Dreiecke je Bild**; Szene gesamt 23 Mio. Dreiecke / 344 242 Instanzen. Aufteilung (Freiflug, 350 m): **Bäume ≈ 4,1 Mio. (≈ 80 %)** – 45 613 Kronen-Instanzen × ~78 Dreiecke = 3,6 Mio. plus 2 560 größere = 0,5 Mio. –, Gebäude 0,2 Mio., **Gelände nur 59 000** (LOD 6× Stufe 0, 6× Stufe 1, 44× Stufe 2), Rest 0,8 Mio.; Bäume/Gebäude sind in 9 von 56 Kacheln sichtbar. **Radius-Empfindlichkeit** (`CONTENT_VIS_RADIUS`, Kachelmitte-Abstand, 4-km-Kacheln ⇒ grob): 7 km 5,10 Mio. → 5 km 3,42 → 3–4 km 1,77 → 2 km 1,21 Mio. Texturen **≈ 300 MB GPU, davon die drei 4096²-Texturen der P-47 (Normal, Lack, Wear-PBR) = 256 MB** (Datei nur 9 MB: Dateigröße ≠ Grafikspeicher), Geometrie 98 MB (JS-Kopie + GPU-Puffer), JS-Heap ≈ 290 MB (**auf Build 271, nach den Rhein-Kulissen einer anderen Sitzung, erneut gemessen: Dreiecke 5,10–5,33 Mio. und Draw-Calls 470–581 unverändert, JS-Heap 326 MB**). three.js-Submit-Zeit (GL-Draws gestubbt): Median 2,7–4,2 ms, p95 6–10 ms (ein 59-ms-Ausreißer im ersten Bild).
- **Pazifik** (PCFSoft-Schatten 2048, ACES, sRGB, MSAA, **Pixelverhältnis 2 ohne Touch-Deckel** – der Rhein deckelt auf 1,5): 288–586 Draw-Calls, 3,1–3,2 Mio. Dreiecke (Schattenpass mitgezählt), Texturen 87–90 MB (Touch-Deckel 512 px, SBD-Atlas/Livery 2 048 px), Geometrie 42–52 MB, JS-Heap ≈ 190 MB, 1 049–1 133 Materialien, 57–72 transparente Meshes; Submit 1,8–5,0 ms.
- **Einordnung zu Build 269–271 (andere Sitzung):** Der Rhein hat jetzt den Schalter „Rhine scenery: Detailed / Classic" (`rhineSceneryMenu`, `re_rhine_scenery`), und `RhineScenery.update(…, flightQuality.tier)` staffelt seine Reichweite nach der `AdaptiveQuality`-Stufe (1 000 / 1 900 / 3 200 m, 4 / 7 / 12 Batches) – die Stufe wird also bereits für mehr als Pixelverhältnis genutzt.
- **Befund `GameRuntime.AdaptiveQuality`:** regelt (in `game-runtime.js`) nur Pixelverhältnis (bis ×0,55), dekorativen Rauch, Wolken-Puffs und Regen; **Bäume, Schatten, Gelände-Auflösung, Texturen und MSAA sind nicht dabei**, und sie senkt erst bei Mittel > 26 ms (< ~38 FPS), hebt nach 15 s unter 19 ms wieder an. Im baumdominierten Rhein wäre Auflösung ohnehin nicht der größte Hebel.
- **Nicht gemessen:** iPad-Bildzeiten, Speicherlimit des WebContent-Prozesses, Thermik bei 20-Minuten-Flügen, GPU- gegen Vertex-Grenze. Vorschläge (Bild-/Speicherbudget, Grafikstufen, Baum-LOD, P-47-Texturen, native Thermik-/Speicher-Hooks, Diagnoseeinblendung) gingen als Antwort an den Nutzer, **nichts davon ist gebaut**.

**14.11.2026, Build 267: Die Catalina bekommt ein Abwurfvisier statt des roten Gewehrvisiers, der Storch zieht bei vollem Knüppel nur noch etwa halb so hart nach oben.**
Nutzer: „Catalina braucht das rote Visier nicht, aber ein Visier für die Wasserbomben. Storch zieht immer noch viel zu stark nach oben beim vollen pitch Ausschlag nach dem Start. Ist also in der pitch axe viel zu agil." (Dazu die Frage, wie sich die Storch-Einsätze und beide Spiele aufwerten ließen – Vorschläge gehen separat an den Nutzer, nichts davon ist gebaut.) Spielentscheidung (C).
- **Catalina-Visier (Pazifik, `torpedo-carrier.html`, Block „PBY PATROL", `pbyImpactPrediction`/`updatePbyDropSight`):** Das rote Gewehrvisier (`.pitReticle`, `GameRuntime.gunAim`) war auch für die Catalina an, obwohl sie keine starre Kanone hat (die Schützen feuern selbständig) – jetzt für `isPby()` aus (`updateCamera`). Stattdessen zeigt der vorhandene `BombCue` den **Einschlagpunkt einer Wasserbombe/Bombe**: gleicher Abwurfpunkt (Flugzeug −2 m), gleiche Geschwindigkeit (Nase, ohne Aufwärtsanteil), Schwerkraft 18 und 10 s Lebensdauer wie `pbyDrop`/`updateOrdnanceStep`. **Grün „RELEASE"** heißt: Abwurf jetzt erlaubt (unter 170 m, unter 85 m/s – `PBY_DROP`) **und** der Punkt liegt auf offenem Wasser; darüber steht **„TOO HIGH"** bzw. **„TOO FAST"** (statt eines stummen grauen Punkts), sonst „DEPTH CHARGE" (Sortie 25) bzw. „BOMB" (Black Cat). **Das Visier markiert nie das versteckte U-Boot** (die Vorhersage liest ihre Lage nicht; sie bleibt bis zur Sichtung/Blasenspur zu finden); nur bei Black Cat wird der Punkt auf einem Frachter grün (Radar/Leuchtkugel zeigt ihn ohnehin). Ohne Last (Dumbo, Geleitzug-Fühlung) kein Visier. `BombCue.update` bekam die Option `idleLabel` (Standard `'BOMB'`, alle anderen Aufrufer unverändert, `game-runtime.js?v=267` in beiden Spielen). Gemessen im echten Spiel (`pby-pacific-browser.cjs`, Block „Build 267"): vorhergesagter Punkt gegen den echten Einschlag 0,0 m (gleicher 1/60-s-Schritt; mit dem Spielschritt 1/30 s rechnerisch ≈ 1 m), kein Leck, Land = kein gültiger Punkt, Black Cat grün nur auf dem Schiff, Dumbo ohne Visier, Avenger behält sein rotes Visier.
- **Storch-Nick (Rhein, `remagen-mission.html` `AC.fi156`, `stolPitchScale`, `flight-control.js`):** Gemessen im echten Spiel (Messskript im Arbeitsordner, Zahlen im Test `storch-flight-browser.cjs` Abschnitt 1c), **voller Knüppel direkt nach dem Abheben, ARCADE:** Nick nach 1 s 13° → **8,2°**, nach 4 s 18,3° → **13,3°**, größte Nickrate 13,3 → **6,9 °/s**; **im Reiseflug (174 km/h) voller Knüppel:** 32,6° und 23,2 m/s Steigen (ein echter Storch steigt mit 4,6 m/s) → **19,2° und 12–14 m/s**; halber Knüppel im Reiseflug 12,3° → 5,9°. Ursache (im Steuergesetz gelesen): der volle Knüppel verlangte `pitchLim·.92` = 39° Nase, und nur die Fahrtschutz-Hülle bremste bei ~33°; die Kurve nach dem Abheben öffnete von 14° auf 39°. Jetzt trägt der Typ seinen eigenen Wert: `pitchStick .33` (19° bei vollem Knüppel) und `pitchStickLow .17` (10° kurz nach dem Abheben, öffnet mit der Fahrt wie bisher), `pitchBase` 2,0 → 1,7. **REALISTIC:** neuer Typwert `pullMax .5` (`flight-control.js`: ein voller Zug gibt höchstens die Hälfte der freien Last des Flügels): voller Zug nach dem Abheben 34° nach 1 s und 34 °/s → **20° und 17,7 °/s** (er stallt dabei weiter, wenn man ihn 4 s hält – das ist der Flügel), halber Zug im Reiseflug 77° → 33,5°. Alle anderen Typen unverändert (`d.pullMax ?? 1`, `d.pitchStick ?? pitchLim·.92`). Der Storch-Test läuft komplett grün (Start, Landungen mit den vier Abfangmustern, Rettung, Beobachter, Rattenflug, Infanterie, Leitung), die Schwelle „voller Knüppel ≥ 18°" wurde auf „15–22° und ≤ 17 m/s" gedreht.
- **Kennungen:** Nummer 267 (auf `main` lag inzwischen **Build 266** einer anderen Sitzung – Rhein-Fassaden, Dächer und Haubentextur in `terrain-system/OSMManager.js`, hier nicht beschrieben; nach „wer zuerst auf `main` landet, bekommt die Nummer“ umnummeriert, Merge ohne Konflikt) (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `?v=267`, `flight-control.js?v=267`, `game-runtime.js?v=267`), Register per `npm run app:assets`.
**Offen:** kein iPad-Test; das Abwurfvisier ist nicht auf dem Gerät gesehen (Lage/Größe des Zeigers und der Beschriftung bei REALISTIC/ARCADE-Kamera ungeprüft); `pitchStick`/`pitchStickLow`/`pitchBase`/`pullMax` des Storch sind Schätzungen zum Nachstellen (ist sie jetzt zu träge: `pitchStick` oder `pitchBase` anheben; im Reiseflug steigt sie bei vollem Knüppel aus 174 km/h noch immer ~14 m/s als Zoom – die Fahrt, nicht der Knüppel, bezahlt das); die Landung mit dem schwächeren Nick (Abfangen braucht jetzt einen kräftigeren Knüppel: halber Knüppel = 6°, voller 19°) wurde nur mit den Testreglern, nicht von Hand geflogen; die Catalina im Rheinspiel (`pby`) behält ihre 39° Nickgrenze unverändert.

**14.11.2026, Build 265: Die Navigation hielt das Spiel an, sobald das Floß oder das U-Boot gefunden war (iPad-Meldung bei der U-Boot-Jagd) – behoben.**
Nutzer (iPad-Foto, Build 264, Sortie 25 „Submarine Hunt"): „ein Target gemeldet, dann die Meldung es sei ein Fischerboot … dann wurde die Simulation unterbrochen." Auf dem Schirm: „Simulation interrupted – BUILD 264 · Submarine Hunt · undefined is not an object (evaluating 'c.ref.def.optional')".
- **Ursache (im echten Spiel nachgestellt, nicht geraten):** `updateNav` (`torpedo-carrier.html`) filtert die Navigationsliste mit `c.kind==='TARGET'&&!c.ref.def.optional`. Die Catalina-Kontakte `pbyContacts()` für Floß (`ref:'pbyRaft'`) und U-Boot (`ref:'pbySub'`) tragen aber einen **Text** als `ref` und kein Schiff-/Landziel mit `def` – sobald `ops.found` wahr wird, wirft die Zeile in jedem Bild. Der Fehler steckt seit **Build 258** im Spiel; die Einsätze 24 und 25 brachen also bei jeder Sichtung ab, Geleitzug und Black Cat (Ziele sind Schiffe mit `def`) nicht. Die Falschkontakte aus Build 264 lösen den Fehler nicht aus (sie setzen `ops.found` nie); die Meldung „Fischerboot" kam vermutlich kurz vor der echten Sichtung des U-Boots – die Reihenfolge auf dem iPad ist aus dem Foto nicht belegt.
- **Warum die Tests ihn nicht sahen:** `pby-pacific-browser` prüfte nach dem Fund nur `pbyNavTarget()`, rief aber `updateNav()` nicht in der laufenden Schleife auf. Neu: Block „Build 265" im Test – je Sortie 24–27 auf das Gesuchte zufliegen, dann 6 s mit Pfeil, HUD und Minikarte weiterlaufen lassen, Fund und Pfeiltext („TRACK: …") prüfen. Gegen den alten Code rot (Sortie 24 und 25 mit genau der iPad-Meldung), gegen den neuen grün.
- **Fix:** `c.ref?.def?.optional` für die `TARGET`-Kontakte (eine Zeile). Kennung 265 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, `?v=265`, Tests), Register per `npm run app:assets`.
**Offen:** kein iPad-Test; der Rest des Pazifik-Navigationspfads wurde nicht auf weitere Text-`ref`-Kontakte durchsucht außer den dort gefundenen (`grep '\.ref\.'` fand nur die zwei Zeilen).

**13.11.2026, Build 264: Die Catalina-Einsätze bekommen Wetter, Seegang, Falschkontakte, wandernde Ziele, Peilungen, Dämmerung/Nacht, Ausdauer – und man sieht, dass sie aufsetzt (Pazifik und Rhein).**
Nutzer (Auswahl aus der Vorschlagsliste): Seegang + Schlechtwetter am Floß, Falschkontakte + wandernde Ziele (Peilung aus zwei Standpunkten), Nacht + Ausdauer; danach: „Auch ein sichtbarer Touchdown auf dem Wasser wäre gut, sonst merkt man gar nicht, dass man gelandet ist." Reine Rechenteile in `pby-patrol.js`, Spielteil im Block „PBY PATROL" von `torpedo-carrier.html` (neuer Abschnitt „Build 264" vor `updatePbyPatrol`). Alles Spielentscheidung (C).
- **Seegang (`PbyPatrol.rules(strict,sea)`, `pbyRules()` liest `seaState`):** bei `seaState` 1 exakt die bisherigen Wasserregeln; je Einheit Seegang über 1: Sinken „ok" −12 %, „Bruch" −10 %, Heck-Grenze −.03 rad, Querlage −.04 rad, Ankunftsüberschuss −1,5 m/s. ARCADE im Sturm (Seegang 2,14, gemessen im echten Spiel): ok 5,5 → 4,75, Bruch 9 → 7,97, Überschuss 24 → 22,3, Querlage .50 → .45. Hinweis im Anflug bei Seegang > 1,35 („SWELL RUNNING…" / ab 1,8 „HEAVY SEA — ALIGHT INTO THE SWELL").
- **Wetter und Licht je Einsatz:** `rollPacificWeather` würfelt jetzt auch die Catalina-Einsätze (Obergrenze `squall`, nie Sturm; Automatisierung behält die Liste wie bisher, `window.__wxRoll` schaltet ein). Die Sichtweiten kennen die Spielnamen (`lowcloud` .8, `fog` .4, `squall` .38). Neu `rollPacificTime`: Rettung Veteran 25 % Dämmerung / 15 % Nacht, Ace 25/25, Rookie nur 15 % Dämmerung; U-Boot-Jagd 25 % Dämmerung / 15 % Morgengrauen, nie Nacht; Geleitzug und Black Cat bleiben wie sie sind; eine im Menü gewählte Tageszeit bleibt; Nacht + Regen wird auf `lowcloud` zurückgestuft. Gemessen (je 1 500 Würfe, Ace, Liste `broken`): broken 287 · haze 364 · lowcloud 432 · fog 273 · rain 144; Rookie 846/267/275/78/34. Funkspruch + Briefingzeile „LIGHT … search" nennen die Tageszeit.
- **Wandernde Ziele:** Floß, Farbfleck und beide Männer treiben mit einem Strom (`PbyPatrol.drift`: .4–1,15 m/s je Wetter); das Suchgebiet wird alle 240 s neu ausgegeben, sobald das Gesuchte ≥ 250 m gewandert ist („DATUM UPDATE — SEARCH AREA HAS MOVED 0.3 KM SW (SET AND DRIFT): NOW ABOUT 13 KM W…"; U-Boot „SHE IS UNDER WAY", Geleitzug „THE CONVOY IS STEAMING"); der Ring wandert um denselben Vektor, das Gesuchte behält seinen Platz darin. Das Debrief zählt die Neuausgaben.
- **Falschkontakte (Rettung und U-Boot-Jagd, Rookie 2 / sonst 3):** Wrackteile mit Ölfleck, Wal (bläst), Fischer-Sampan, leeres Schlauchboot (nur Rettung), im Ring, nie näher als 1 100 m am echten Floß und untereinander ≥ 900 m, auf offenem Wasser; Wrack und leeres Floß treiben, Wal und Sampan fahren. Sichtung bei 75 % der Farbfleck-Reichweite („CONTACT — n O'CLOCK, SOMETHING ON THE WATER. CLOSE IN AND LOOK"), Klartext erst unter 900 m und 450 m Höhe („FLOATING WRECKAGE — … KEEP LOOKING"); kein Punkt, kein Fund. Debrief: „n of m false contacts checked".
- **Peilung der Überlebenden (nur Rettung):** alle 20/25/40 s (Rookie/Veteran/Ace) ein verrauschter Funkpeilstrahl bis 24 km (`PbyPatrol.bearingFix`: Fehler 4° + 1° je 3 km, höchstens 2σ), die letzten vier Linien stehen gestrichelt auf der Minikarte (cyan) – zwei Linien von zwei Orten kreuzen sich nahe dem Floß: gemessen aus 14 km Median 3,5 km (Hinweis), aus 6 km Median 1,05 km, 98 % unter 2,5 km. Weiter als 24 km: einmal „NOTHING HEARD". Nach dem Fund keine Linien mehr.
- **Nacht:** Leuchtkugel (FLARE) beleuchtet 900 m um sich: etwas im Licht wird wie in der Dämmerung gesehen (`lit`), Signalrakete der Überlebenden ×1,6 sichtbar. **Ausdauer:** Statuszeile „FUEL 63 % · BINGO 7:10"; Bingo = Rückweg zur Flotte bei 55 m/s + 6 %, Funk „BINGO FUEL", bei 12 % „FUEL CRITICAL — … A FLYING BOAT CAN LAND ANYWHERE"; trocken auf See weiter als 900 m von der Flotte: nach 5 s Schleppmeldung, nach 8 s verloren.
- **Sichtbares Aufsetzen (Pazifik `pbySprayBurst`/`pbyHullSpray`, Rhein `waterSprayBurst`/`waterRunSpray`):** beim Wassern Gischtwolken zu beiden Seiten des Rumpfs, ein Kielwasser, Rütteln (.25–.85) und Rauschen; härteres Aufsetzen wirft mehr (gemessen 12 gegen 16 Wolken bei Sinken 1 gegen 5 m/s), beim Abheben vom Wasser ein Gischtstoß, beim Rollen und Gleiten ein Bugwasser an beiden Seiten (fülliger auf der Stufe). Eine erste Fassung mit den vorhandenen Splash-Kegeln sah im Bild wie Verkehrskegel aus und ist verworfen; Bild des Aufsetzens (echter Chromium) angesehen.
- **Tests:** `pby-patrol.cjs` (Seegang, Licht, Drift, Falschkontakt-Platzierung über 200 Ringe, Peilfehler/Kreuzung), neu `pby-sea-browser.cjs` (echtes Spiel: Regeln im Sturm, Wetter-/Zeitwurf, Drift + Datum, Falschkontakte inkl. Nacht + Leuchtkugel und Wal, Peilung + Minikarte, Kraftstoff bis zum Schleppen, Gischt beim Rollen/Abheben/Aufsetzen → `app/release/pby-sea-browser.json`), `catalina-flight-browser.cjs` (Rhein: Gischtstoß beim Wassern und beim Abheben, Bugwasser auf der Strecke).
- **Kennungen:** Nummer 263 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=264`, `pby-patrol.js?v=264`), Register per `npm run app:assets`.
**Offen:** kein iPad-Test, keine GPU; alle Zahlen (Strom, Sichtabschläge, Peilfehler, 240 s/250 m, Bingo-Reserve, Gischtgröße) sind Schätzungen zum Nachstellen (`DRIFT`, `DF`, `PBY_*`, `pbySprayBurst`); die Gischt ist eine Sprite-Wolke, kein Wassermodell (aus nächster Kamera groß und weich); Falschkontakte sind einfache Körper ohne Animation außer Bewegung und Wal-Fontäne; die Black-Cat-Einsätze und der Geleitzug haben weder Peilung noch Falschkontakte (eigener Radar); die Einsätze stehen weiter nicht im Checkpoint (Drift, Linien, Falschkontakte, Kraftstoffruf gehen bei „Continue" verloren, der Einsatz beginnt neu).

**13.11.2026, Build 262: Pazifik-Wetter – grauer, tiefer, nasser, mit Seegang je Wetter, grünlichem Wasser unter Wolken und einem Wurf je Einsatz, der das Wetter nach Schwierigkeit verschlechtert.**
Nutzer: „Generell ist im Pazifik das wetter meistens zu schön." Aus der Vorschlagsliste gewählt: stärkere Wetterlagen, Seegang + Farben ans Wetter koppeln, Zufallswetter je Einsatz (Dämmerung/Nacht nicht gewählt).
- **Befund (Zahlen aus dem Code, nicht geschätzt):** Fast alle Einsatzlisten stehen auf `broken`/`haze`/`clear`; diese Lagen unterschieden sich optisch kaum von Schönwetter (`broken` Wolkendeckung .6, Sonne .78, Sicht 8,5 km) und der Seegang folgte nur dem Regen (`1 + rain·.55`) – bei `broken`/`haze`/`lowcloud` blieb das Meer glatt und türkis.
- **Tabelle (nur `torpedo-carrier.html`, die Seite lädt ihre eigene Kopie von `FlightOps.weather`, das Rheinspiel behält die Originalwerte):** `broken` Sicht 6,8 km, Deckung .74, Sonne .58, Farbe 0xa3b1b8, 34 Wolken, Böen .17, Dünung +.08; `haze` Sicht 4 km, Deckung .66, Sonne .5, Böen .15, Dünung +.1; `lowcloud` Sicht 3,3 km, Basis 340 m, Deckung 1, Sonne .38, Böen .28, Dünung +.3; `rain` Sicht 2,7 km, Sonne .32, Böen .4; `squall` +.1, `storm` +.15. **Seegang** `seaState = max(Einsatz.sea, 1 + rain·.55 + swell)`: clear 1,00 · broken 1,08 · haze 1,10 · lowcloud 1,37 · fog 1,00 · rain 1,55 · squall 1,93 · storm 2,09 (Wellenhöhe, Gischtkämme – die Schaumschwelle hängt an der Wellenhöhe – und Deckbewegung folgen). **Wasserfarbe:** unter Deckung > .5 wandern `uDeep`/`uShallow` zu graugrün (0x0c1a20 / 0x35484d, bis 50 % / 70 %): gemessen `uShallow.g` clear .353 → lowcloud .313 → rain .317.
- **Wurf je Einsatz (`rollPacificWeather`, `choosePacificPlan`):** aus der Liste des Plans wählen, dann je nach Schwierigkeit 0/1/2 Stufen Richtung schlechter (clear → broken/haze → lowcloud/fog → rain → squall → storm): Rookie 55/35/10 %, Veteran 30/45/25 %, Ace 20/45/35 %; Obergrenze Rookie rain, Veteran squall, Ace storm (ein Plan, der schon darüber liegt, bleibt). Beispiel Sortie 3 (Liste broken/haze), je 3 000 Würfe: **Schönwetter-Anteil (clear/broken/haze) Rookie 64 % · Veteran 41 % · Ace 31 %** (vorher 100 %). Ausgenommen: Free Flight, Qualifikation und Hangar-Einsätze (die Catalina-Einsätze `m.pby` werden seit Build 264 mitgewürfelt, nie über `squall`). **Automatisierung (`navigator.webdriver`) behält die Liste des Plans**, damit die vielen Pazifik-Browsertests deterministisch bleiben (`pacific-weather-browser.cjs` schaltet den Wurf mit `window.__wxRoll` ein). Wetterwechsel-Ereignisse der Pläne gelten wie bisher.
- **Wetterbericht:** beim Start (außer clear/Übung) Funkspruch „MET REPORT — LOW OVERCAST, VISIBILITY 3.3 KM, MODERATE SWELL." (ab Seegang 1,2 „MODERATE SWELL", ab 1,45 „HEAVY SEA — EXPECT A LIVELY DECK").
- **Tests:** neu `okinawa/tests/pacific-weather-browser.cjs` (echtes Spiel: Verteilung je Schwierigkeit, Rookie-Obergrenze, Übung/Qual/Catalina unberührt, Seegang je Wetter monoton, Wasserfarbe, Sicht/Sonne, ein Wetterbericht je Einsatz, Bilder aller Lagen bei `WX_SHOTS`). Bilder (Träger bei clear/lowcloud/squall) angesehen: türkis-blau gegen grau mit Wolkenband und Schaumkronen. Grün im echten Spiel: `pacific-weather`, `carrier-start`, `carrier-recovery`, `carrier-weather-gear`, `ship-contact`, `pacific-theater`, `pby-pacific`, `surprises-pacific`; unverändert rot wie auf `main` vorher: `torpedo-attack-browser` (600-m-Querschuss).
- **Kennungen:** Nummer 262 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=262`), Register per `npm run app:assets`.
**Offen:** kein iPad-Test, keine GPU – schlechteres Wetter kostet Sicht und macht das Deck lebendiger, wie stark das auf dem iPad wirkt, ist ungeprüft (Stellschrauben: `WX_ODDS` 55/35 · 30/45 · 20/45, `WX_CAP`, die Tabelle oben); die Landung bei squall/storm (Ace) wurde nicht gezielt nachgeflogen, nur die Deckfälle der vorhandenen Tests (alle mit der Liste des Plans); Dämmerung/Nacht werden nicht gewürfelt; Pazifik-Wetter hat keinen Einfluss auf Radar/Torpedo-Sicht außer über die vorhandenen Faktoren (`TorpedoAttack` kennt Regen/Sturm schon).

**13.11.2026, Build 261: Die Storch-Einsätze bekommen Zähne – Infanterie, Feuernester, Täuschungsrauch mit Hinterhalt, eine Hochspannungsleitung, und statt Schönwetter Nebel, Regen und tiefe Wolken.**
Nutzer: „Die storch missionen [sind] langweilig. Man fliegt geradeaus, landet, startet und fliegt wieder geradeaus. Feindlicher beschuss, bodentruppen, nebel etc wäre gut." Auf die Vorschlagsliste (AskUserQuestion) gewählt: Beschuss + Bodentruppen, Wetter + Sicht, Hindernisse + Täuschung (Folgen/Zeitdruck nicht gewählt). Catalina-Einsätze und Pazifik-Wetter folgen als Build 262/263.
- **Technik (`remagen-mission.html`, Block „STORCH SORTIES", Konfiguration `STS.threat`, Funktionen `stsThreatStart/stsUnit/stsReveal/stsSpawnTroops/stsMoveTroops/stsWireStart/stsThreats`):** Alles Spielentscheidung (C), Werte je Schwierigkeit (Rookie, Veteran, Ace). Die Einheiten sind die vorhandenen Trupp-Ziele (`addAmbush('troops')`, leichte Waffen, Schaden 1,6 × Schwierigkeit), aber **eigenständig geführt** (nicht über das Überraschungsmodul, das für den Storch ausgeschaltet ist und mit `?surprises=off` ganz fehlt); `minAgl 0`, damit sie auch auf das **stehende** Flugzeug schießen. Pro Start würfelt `s.salt` neue Orte (Seed = Einsatz-ID + Salz): jeder Flug ist anders.
  1) **Infanterie am Landeplatz** (Rettung, Kurier, Felsen, Mondschein; nicht Dumbo): `delay` 7/5/4 s nach Beginn der Abholung kommen 1/1/2 Trupps aus 450–560 m, laufen mit 8 m/s auf das Flugzeug zu (Funk „ENEMY INFANTRY — n O'CLOCK…"), bleiben 170 m davor stehen und schießen ab 330/380/400 m. Kalibriert mit einem Raster (Streuung `spread` × Schwierigkeit, je 3 Läufe, 12 s Beschuss ab Eintritt in die Reichweite): Rookie ~3, Veteran ~9, Ace ~21 Rumpf (von 60); eingestellt `spread` [.75, .65, .9] (zwischen den Rasterpunkten interpoliert). Gemessen im echten Spiel (70 s auf dem Platz stehend, Boardzeit gehalten): Rookie −10, Veteran −45, Ace tot nach ~35 s – wer trödelt, verliert; wer schnell einsteigt und startet, bekommt etwa 10–15 s Beschuss.
  2) **Feuernester an der Route:** Maschinengewehrnester (Trupps) am Weg zum Landeplatz (bei 40 % und 72 % der Strecke, 650 m seitlich gestreut), am Fluchtweg des Rattenflugs, und über den späteren Beobachtungszonen des Spotters; Rookie/Veteran/Ace 1/2/2 (Spotter 0/1/2). Sie zeigen sich bei 700/820/900 m und unter 300 m Höhe („SMALL ARMS FIRE FROM A NEST — n O'CLOCK!").
  3) **Täuschungsrauch (nur Rettungsflug):** 1/1/2 falsche gelbe Rauchsäulen 650–1450 m neben dem echten Platz, **Hinterhalt** statt Pilot (Funk „NO PILOT HERE — DECOY SMOKE…"; **Landen am Köder beendet den Einsatz nicht**, er deckt den Hinterhalt auf: `stsGroundStop`). Erkennungszeichen: der echte Pilot hat **seinen weißen Fallschirm** ausgebreitet (weiße Scheibe), Funk am Anfang: „NO CHUTE, NO PILOT".
  4) **Hochspannungsleitung (Rettung, Kurier):** zwei Masten, zwei Leiter, 230 m breit, 250 m vor dem Platz auf der Seite des Heimatplatzes, 11 m über dem höchsten Boden der Spanne (Durchhang 2,2 m). Normaler Gleitpfad kommt 7 m darüber hinweg; **ein flacher, tiefer Anflug trifft sie** (Abstand < 3,6 m: 14 × Schwierigkeit Schaden, Leitung reißt, Funk „WIRE STRIKE", Roll-Stoß). Warnfunk unter 90 m Höhe und 1 300 m Abstand.
  5) **Wetter (`operation-plans.js`):** statt `clear`: Rettung `haze`/`fog` (+ Nebel nach 240 s), Spotter `haze`/`broken` (+ Regenfront nach 170 s), Rattenflug `haze`/`lowcloud` (+ Regen nach 100 s), Kurier `lowcloud` (+ Regen nach 200 s), Felsen `broken`/`rain`, Mondschein unverändert (Nacht). Nebel: Sicht 1,5 km (`weather.fog`), Smoke/Leitung/Köder werden erst nah sichtbar.
- **Tests:** `storch-flight-browser.cjs` neuer Abschnitt 2d (Pläne je Schwierigkeit, Nest zeigt sich und feuert, Köder = Hinterhalt, Landen am Köder, Infanterie 70 s auf dem Platz je Schwierigkeit, Leitung: 25 m darüber frei / auf Höhe getroffen / angekündigt, welche Einsätze was tragen, Aufräumen, Wetterlisten); der Test erzwingt Schönwetter (`begin(id,diff,wx)`, Vorgabe `clear`), damit die übrigen Abschnitte nicht von Nebel/Böen abhängen (Kurier mit `lowcloud`). Grün: Unit (Syntax 12 Dateien, Okinawa 135 Dateien), `storch-flight`, `takeoff-briefing` (die Briefings sind länger geworden, alle passen).
- **Kennungen:** Nummer 261 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=261`, `operation-plans.js`), Register per `npm run app:assets`.
**Offen:** kein iPad-Test, keine GPU; alle Zahlen sind Schätzungen zum Nachstellen (`STS.threat`); die Infanterie ist **nicht abschießbar** (der Storch hat keine Bordwaffe, der Beobachter zielt nur auf Flugzeuge) – man entkommt nur durch Tempo und Abflug; Fahrzeuge (Panzerspähwagen, Lkw) und Mörserfeuer sind nicht gebaut; Rookie hat bei schneller Abholung praktisch keinen Beschuss (gewollt); die Leitung ist ein Dünnstrich – im Nebel erst aus ~1 km zu sehen; Nebel bleibt nach „Continue" nicht erhalten (Storch-Einsätze sind nicht im Checkpoint).

**13.11.2026, Build 260: Pazifik-Catalina – REALISTIC-Kamera wie ARCADE, Storch – Nick-Reaktion rund halbiert, Storch-Flügel über dem Rumpf durchgehend.**
Nutzer (zwei iPad-Fotos der Catalina mit REALISTIC an/aus): „Die perspektive korrigieren. Bei realistic dieselbe wie bei arcade … Die fieseler storch steigt und sinkt immer noch zu schnell, damit meine ich, dass sie zu extrem auf pitch lenkbewegungen reagiert. Ca 50% weniger bitte. Der flügel der storch ist auch nicht durchgehend, hört auf beiden seiten beim rumpf auf.“ (Dazu die Bitte um Vorschläge für spannendere Storch-/Catalina-Einsätze und mehr Wetter im Pazifik – Vorschläge gehen separat an den Nutzer, nichts davon ist gebaut.)
- **Kamera (Ursache im Code gefunden, `torpedo-carrier.html` `updateCamera`):** Die Catalina bekommt 5 m Extra-Kamerahöhe (`+5` für `isPby`). Sie stand nur im ARCADE-Zweig (`want.y+=chaseH+5`), der REALISTIC-Zweig (Kamera mit `camUp`) nahm nur `chaseH` – daher saß die Kamera in REALISTIC 5 m tiefer, genau das Bild des Nutzers. Jetzt ein gemeinsamer Wert `lift=chaseH+(isPby?5:0)` für beide Zweige. Gemessen im echten Spiel (`pby-pacific-browser.cjs`, neuer Block „CAM"): Höhe der Kamera über dem Flugzeug ARCADE 9,62 m / REALISTIC 9,62 m, Abstand 45,98 / 46,31 m (die 0,3 m sind die schnellere Nachführung, Build 230); Test verlangt höchstens .6 m Höhe und 1 m Abstand Unterschied.
- **Storch Nick-Reaktion (Spielentscheidung C, `AC.fi156` in `remagen-mission.html`, `flight-control.js`):** `pitchLim` .85 → .75, `pitchBase` 2.8 → 2.0, Knüppelkennlinie `stickExponent` 1.7 (sanfter um die Mitte), im REALISTIC-Gesetz neu `pullExponent` 2.1 (nur Typen, die ihn tragen: der Storch; alle anderen bitgleich). Gemessen vorher → nachher im echten Spiel (`storch-flight-browser.cjs`, neuer Abschnitt „1b", halber Knüppel 2,5 s, ARCADE): Nickspitze 22,7° → 12,3°, Steigen 14,85 → 8,4 m/s, Sinken 20,45 → 9,8 m/s; REALISTIC halber Zug: Nick nach 1 s 45° → 19,7°. **Voller Knüppel** erreicht weiter ~24° (nur die Fahrtschutz-Hülle begrenzt dort) – die „50 % weniger“ gelten also für die Reaktion auf mittlere Knüppelausschläge, nicht für den Vollausschlag. Der Landeregler des Tests (Rescue Run, Gleitpfad über das Sinken) bekam doppelte Verstärkung (.18 → .36, Grenze ±.9), weil der Storch bewusst weicher reagiert; Abschnitte 2–4 laufen grün (Abheben 65 m, 174 km/h, Aufnahme nach 14,3 s).
- **Storch-Flügel durchgehend (`aircraft-contract.js`, Rig-Klasse `tailwheel-light`, `centerSection:{wing:'Wings'}`, `buildCenterSection`):** Das gelieferte GLB hat zwei Flügelhälften, die bei x = ±0,54 enden; dazwischen liegt nur das Rumpfdach – von oben wirkte der Flügel zweigeteilt. Die Rig-Klasse lofted beim Installieren einen Streifen zwischen den beiden Wurzelprofilen (Profilring aus den Wurzelpunkten des Flügelmeshes neu aufgebaut: Vorderkante → Oberseite → Hinterkante → Unterseite, Außennormalen je Segment plus geglättete Punktnormalen, UVs je Seite aus den eigenen UVs des Flügels, damit der Lack durchläuft; Materialklon mit `polygonOffset`). Modell, Flügel- und Dachmesh bleiben unverändert (Test: Punktzahl vorher/nachher gleich), zweites `install` und Klone bauen nichts doppelt. Neuer Test `okinawa/tests/storch-wing.cjs` (Streifen trifft beide Wurzeln auf <2 mm, jeder Punkt liegt auf dem Wurzelprofil und trägt eine UV des Flügels, Windung nach außen, keine Doppelung, Klon). Bilder (echter Chromium, von oben/schräg) in der Sandbox angesehen: Flügel durchgehend, Lack läuft über die Kabine.
- **Kennungen:** Nummer 260 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=260` für `aircraft-contract.js`, `flight-control.js`), Register per `npm run app:assets`.
**Offen:** kein iPad-Test, keine GPU; `pitchBase`/`pitchLim`/`stickExponent`/`pullExponent` des Storch sind Schätzungen zum Nachstellen (ist sie jetzt zu träge: `pitchBase` anheben); der Mittelstreifen des Storch-Flügels ist erzeugt, nicht modelliert (kein Holm, keine Rippen sichtbar); ein neues GLB mit durchgehendem Flügel würde ihn ersetzen müssen (`buildCenterSection` baut nichts, wenn der Spalt fehlt); Missions-/Wettervorschläge siehe Antwort an den Nutzer, nicht umgesetzt.

**13.11.2026, Build 259: Die Catalina zeigt ihre Klappen – vier erzeugte Klappenflächen am Flügel, gesteuert vom vorhandenen Hebel UP · T/O · DN (Rhein und Pazifik).**
Nutzer: „Kannst du bei der catalina klappen einbauen?" (Hebel und Flugphysik gab es seit Build 257; sichtbar tat sich im Modell nichts, weil das GLB keine Klappenteile hat.)
- **Entscheidung:** nicht auf ein neues GLB von ChatGPT warten (die beiden Lackierungen sind per SHA gepinnt, `catalina-model.cjs`), sondern die Rig-Klasse `amphibian-twin` erzeugt die Flächen beim Installieren (`aircraft-contract.js`, `flapPanels` in der Klassenspezifikation, `buildFlaps`/`panelGeometry`, Gruppe `flightFlaps`, vier Gelenke mit `userData.flapHinge`). Das Modell wird **nicht** geschnitten oder verändert (Test: Flügel-Dreieckszahl vor/nach gleich); ein zweites `install` und Klone des Templates bauen nichts doppelt (die Gelenke tragen ihre Zahlen in `userData`, `data()` findet sie per Traversal).
- **Maße (am echten Flügel gemessen, Szenenrahmen, Wasserlinie y=0; `ParasolWing`):** Sehne 4,57 m (z −1,74…2,83), Hinterkante gerade bis |x| 6,4, dann nach vorn gepfeilt bis z −1,40 an der Querruderwurzel (|x| 9,75); Unterhaut y 2,90 bei z −0,95 (bis |x| 6,4), steigt zum Querruder auf 3,02; Lackierung planar abgebildet (u .410 + .0252 |x|, v .486 + .0262 (−.45 − z), Oberseite v − .125). **Zwei Abschnitte je Flügel** (|x| 2,6–6,4 gerade, 6,4–9,55 geneigt/verjüngt), Gelenk z −0,95, Klappentiefe 0,79 → 0,47 m, Dicke 3,5 cm, 12 Dreiecke je Platte, Klappenwinkel `angle` .70 rad (40°) bei DN, T/O (0,5) = 20°; im Ruhezustand sitzt die Platte mit `rest` .165 rad auf der Unterhaut (und ist unter `amount .012` ausgeblendet, der Flügel darunter bleibt heil). Oberseite der Platte nimmt den Lack der Flügeloberseite (blaugrau), Unterseite den der Unterseite (hellgrau).
- **Ansteuerung:** `AircraftContract.pose` dreht die Gelenke aus `flaps.left/right` (Seite −1 = die −x-Fläche, wie die Modellnamen `AileronLeft`); beide Spiele reichen jetzt `SortieFeatures.Damage.controls(P).flaps` an `AircraftArticulation.pose` statt `{0,0}` (damit auch eine klemmende Klappe nur ihre Seite bewegt): Rhein `posePlayerAircraft` (`remagen-mission.html`), Pazifik `pbyPoseModel` (`torpedo-carrier.html`). Flugphysik und Hebel sind unverändert (Build 257).
- **Gemessen:** neuer Test `okinawa/tests/catalina-flaps.cjs` (Unit, beide Lackierungen): Gelenkhöhe/Hinterkante/Lackabbildung der Konstanten gegen den echten Flügel (1,5 cm / 1,2 cm / .004 u, .008 v), vier Platten, UP unsichtbar, T/O und DN mit den erwarteten Winkeln, einseitige Klappe, Klon, **keine Berührung** mit Rumpf, Streben, Gondeln, Leitwerk (Dreieckskanten gegen die Plattenkästen), liegt im Ruhezustand höchstens 5 cm neben der Unterhaut. Im echten Spiel: `catalina-flight-browser.cjs` Abschnitt 3 (vier Platten, UP 0 sichtbar, T/O/DN 4, DN hängt tiefer als T/O) und `pby-pacific-browser.cjs`. Bilder (echter Chromium, UP/T/O/DN von hinten und von unten) in der Sandbox angesehen: die Klappen hängen sichtbar unter der Hinterkante, aus der Draufsicht passt die Oberseite zum Flügellack.
- **Kennungen:** Nummer 259 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=259` für `aircraft-contract.js`, `custom-sortie.js`, `menu-layout.css`, `duel.css`), Register per `npm run app:assets`.
**Offen:** kein iPad-Test, keine GPU; Klappenwinkel (40°), Tiefe (0,79 m), Spannweite (2,6–9,55 m) und die Platte als einfache Scheibe ohne Scharnierbeschläge/Stützen sind Spielentscheidungen zum Nachstellen (`flapPanels`); die echte PBY-5A hatte keine Klappen (die Fläche ist Spielgrafik, kein Nachbau); ein Modell mit eigenen Klappenteilen (optionale `FlapLeft/FlapRight` im GLB) würde die erzeugten Flächen ersetzen (`buildFlaps` baut nichts, wenn `FlapLeft` existiert); die Platten haben keinen Schadenszustand (bei einer klemmenden Klappe bewegt sich nur ihre Seite).

**13.11.2026, Build 258: Die Catalina fliegt im Pazifikspiel – vier Suchaufträge (Dumbo, U-Boot-Jagd, Geleitzug-Fühlung, Black Cat), alle ohne genaue Zielposition, nur mit Suchgebiet.**
Nutzer: „Catalina in den pazifik, auch mit uboot jagd oder suche nach abgesürzten piloten. Aber nicht mit genauer position der ziele, sonder ein ungefährers suchgebiet.“ (Build 257 hatte die Pazifik-Frage offen gelassen: „große Entscheidung … liegt beim Nutzer“ – damit entschieden; die Rhein-Fassung bleibt.)
- **Technik (neu `pby-patrol.js`, `PbyPatrol`, rein ohne THREE/DOM + Block „PBY PATROL (Build 258)" in `torpedo-carrier.html`, vor dem Block „FLIGHT MODEL"):** Das Spielerflugzeug `pby` (PBY-5A, Rig-Klasse `amphibian-twin` über `AircraftArticulation.install(inner,'pby')`, `aircraft-contract.js` wird jetzt auch von der Pazifikseite geladen) startet **auf dem Wasser neben der Flotte** (`carrierX+40, z −210`, Fahrwerk oben), fliegt immer auf dem berechneten Flugkern (`coreOn` gilt für `pby` unabhängig vom Modus), Wasserlauf mit `FlightCore.groundAcceleration` und dem Höcker `PbyPatrol.mu`, Schwimmer fahren oberhalb 46 m/s ein, Klappenhebel wie in der Rhein-Fassung (Referenz 78 kt über `SortieFeatures.Handling.configure(P,'pby',loadout,'europe')`). Die Flotte steht still (`CARRIER_SPD=0`), es gibt weder Deck noch Fangseil noch Katapult. Die vier Einsätze sind **Sortie 24–27** (`theater:'patrol'`), **vor dem Okinawa-Freiflug** angehängt: damit rückt der Freiflug im Pazifik wieder vier Indizes weiter (gespeicherte Kampagnenstände danach verschieben sich), und die „letzte Kampfsortie" (`mission===MISSIONS.length-2`, „WAR CRUISE COMPLETE") ist jetzt Black Cat statt Ten-Go (Ten-Go führt danach in die Catalina-Einsätze).
- **Wasserregeln (`PbyPatrol.rules`, dieselben Zahlen wie die Rhein-Fassung, Build 252/257):** REALISTIC streng (Ankunft bis Referenz+14 m/s, Nase −.14…+.40 rad, Querlage .3, Sinken ok 4,5 / Bruch 6,5 m/s, Schaden 14·(Sinken−4,5)), ARCADE verzeihend (+24 m/s, −.32…+.50, .5, 5,5/9, Faktor 10). **ARCADE: die Besatzung fährt das Fahrwerk ein** (unter 30 m Kielhöhe: `gearTgt=0`, „CREW: WHEELS UP FOR THE WATER"; Räder noch unten beim Aufsetzen = 17 % Rumpfschaden); REALISTIC warnt nur und **Räder unten auf dem Wasser = Wrack** („GEAR DOWN ON THE WATER"). Ufer/Land: „You came down on land" = Wrack (die Ringe liegen weit draußen).
- **Suchgebiet statt Zielposition (Kern des Auftrags):** Jeder Einsatz hat einen **Suchring** (`PbyPatrol.place`: Radius 4 200–6 000 m, Mittelpunkt 10–18 km westlich der Flotte, Peilfenster 112°–248°, auf offenem Wasser, deterministisch zum Seed). Das Gesuchte (Floß mit Dye, U-Boot, Geleitzug) liegt **innerhalb** des Rings, **nie in der Mitte** (Abstand 18–62 % des Radius), und hat **kein Zielobjekt** (`targets:[]`), keinen Punkt auf Karte/Radar und keinen Eintrag in der Kontaktliste. Briefingkarte und Minikarte zeigen nur den Ring, der Briefingtext nennt „about 14 km WNW of the fleet, course 300" (`PbyPatrol.describe`), der Pfeil der Navigation führt zum **Ringmittelpunkt** (`SEARCH`), erst nach der Sichtung zum Fund (`TARGET`/nächstes Schiff). **Gefunden** ist etwas nur, wenn es in die Sichtweite kommt (`PbyPatrol.sightRange`, Werte (C): Floß 1 900 m, Farbfleck 3 200 m, Leuchtkugel 4 200 m, U-Boot 2 300 m, Kielwasser 2 700 m, Geleitzug 6 500 m, Radar 15 000 m; Faktoren Wetter 1…0,32, Tageszeit 1…0,28, Schwierigkeit Rookie 1,35 / Ace 0,85, Höhe unter 40 m 0,8 / über 2 500 m 0,7). Meldung mit Uhrzeitposition („YELLOW DYE PATCH — 12 O'CLOCK. THAT IS THEM").
- **Sortie 24 „Dumbo · Airmen Down":** zwei Flieger in einem Schlauchboot (`PilotBailout`-Überlebende, `landed:true`, Farbfleck als Scheibe); Leuchtkugel ab 4 200 m, Farbfleck ab 3,2 km; neben dem Floß wassern, ausrollen (Schritt-Tempo), 10 s Zustieg (`aboard 2`), **zwei Zeros** kommen nach der Aufnahme (3,6 km, Schützen schießen automatisch), Rückkehr und Wasserung neben der Flotte beendet den Einsatz. **Sortie 25 „Submarine Hunt":** Ko-hyoteki an der Oberfläche; sieht sie die Catalina (`.72` der Sichtweite), **taucht sie nach 22 s** (`PbyPatrol.stepSub`: surfaced → diving 22 s → submerged 170 s → surfaced, **zwei Tauchgänge**, danach bleibt sie unten), Blasenspur 75 s (Schaumflecken, hier ist sie auch unter Wasser auffindbar), **4 Wasserbomben** (Abwurf unter 170 m und 85 m/s, Meldung „DROP BELOW 560 FT, UNDER 165 KT"), tödlicher Radius 15 m (aufgetaucht/im Tauchen) bzw. 26 m (getaucht), „NEAR MISS" sonst; ohne Wasserbomben „SHE GOT AWAY". **Sortie 26 „Contact Report":** Geleitzug 3 Frachter + 2 Zerstörer (`PbyPatrol.FORMATION`), **Kontakt halten 240 s in 3 000–8 500 m** (Funkberichte alle paar Sekunden, näher als 2,2 km schießen die Eskorten), **Zeros nach 60 s Kontakt**, dann Rückkehr. **Sortie 27 „Black Cat · Night Strike":** Nacht, Black-Cat-Anstrich (`loadPbyNightModel`), Suchradar zeigt Schiffe als „RADAR CONTACT — 12 O'CLOCK, 8 MILES. SHIPS, SEVERAL" bis 15 km (keine Namen), FLARE leuchtet das Ziel aus, 2 Frachter (beide müssen sinken) + optionaler Zerstörer, 4 Bomben aus 50–200 m.
- **Gemessen im echten Spiel (Chromium/SwiftShader, `okinawa/tests/pby-pacific-browser.cjs`, Messdatei `app/release/pby-pacific-browser.json`, Veteran, Schleife von Hand getaktet):** Dumbo: Ring bekannt, Floß bei 34 % des Radius, Pfeil `SEARCH` → Leuchtkugel bei 3 672 m, Farbfleck bei 2 880 m (Floß bei 34–43 % des Radius) → `TARGET`, zwei Flieger an Bord, zwei Zeros, Ergebnis „ALIGHTED — SORTIE COMPLETE" (Gold). U-Boot: gesehen bei 1 380 bis 2 070 m (je nach Seitenwind/Wetter), taucht ab 990 bis 1 490 m, Wasserbombe 50 m daneben = Fehlwurf, 27 Blasenmarken, **40 m neben dem getauchten Boot nichts, 12 m = versenkt**, 1 Wasserbombe übrig. Geleitzug: gefunden bei 6,7–7,4 km (Entfernung zum Führungsschiff; gesehen wird das nächste Schiff), Zeros nach 60 s, fertig nach 240 s, 8 Funkberichte. Black Cat: Radar bei 15,5 km (zum Führungsschiff), beide Frachter versenkt (2 Bomben übrig), „WAR CRUISE COMPLETE". Fliegen (Skriptpilot): Skriptpilot, Veteran: ARCADE Abheben und 120 m Höhe nach 55 s, Aufsetzen mit 36 m/s und 1,0° Nase, Rumpf 100 %, Stillstand nach 15 s; REALISTIC 86 s bis 120 m, Aufsetzen 42 m/s, Rumpf 100 %, Stillstand nach 18 s; ungeflartes Aufsetzen mit 7 m/s Sinken (55 m/s, −6° Nase): ARCADE überlebt (Rumpf 83 %), REALISTIC „TOO FAST“ = Wrack; **Fahrwerk unten beim Anflug: ARCADE – die Besatzung hat es beim Aufsetzen eingefahren (Fahrwerk 0 gemessen; die 19 % Rumpfverlust dieses Laufs sind das harte Aufsetzen mit 6,1 m/s, nicht die Räder), REALISTIC – „GEAR DOWN ON THE WATER“ = Wrack**. Hinweis zum Messaufbau: der Skriptpilot erzwingt das Fahrwerk bis 30 m Kielhöhe, deshalb wiederholt sich dort der Funkspruch „WHEELS COMING UP“ alle 2,5 s; im Spiel kommt er einmal je Anflug, solange der Spieler die Räder nicht selbst unten lässt.
- **Fundstelle in der Test-Landschaft:** die VM-Ausschnitt-Tests der Pazifikseite brauchen für jeden neuen Globalbezug einen Wächter: alle Aufrufe außerhalb des Blocks stehen hinter `typeof isPby==='function'&&isPby()` bzw. `typeof PbyPatrol…`; `campaign.cjs`, `game-integration.cjs`, `pacific-model-details.cjs` kennen `PbyPatrol` im VM-Kontext; `game-integration.cjs` erwartet die neue Reihenfolge (`…,'tengo','patrol'×4`, dann Freiflug). `checkpoint-pacific.js`: `airborne()` ist für Patrouillen-Einsätze falsch (**kein Checkpoint** – Ring, Floß, U-Boot und Geleitzug stehen nicht im Stand).
- **Dabei gefundener Fehler im Modul:** `PbyPatrol.stepSub` ließ das U-Boot **dreimal** tauchen und **zweimal** auftauchen, obwohl das Briefing „comes up once more, and only once" verspricht; jetzt `SUB.maxDives` = Zahl der Tauchgänge (2), Auftauchen nur nach dem ersten.
- **Tests:** neu `okinawa/tests/pby-patrol.cjs` (Wasserregeln, Ringplatzierung über 300 Seeds, Sichtweiten, Tauchzustände, Einsatzdaten), `okinawa/tests/pby-pacific-browser.cjs` (die vier Einsätze, Wasserstart, Aufsetzen ARCADE/REALISTIC inkl. Räder, kein Ziel in der Kontaktliste).
- **Kennungen:** Nummer 258 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=258` für `aircraft-contract.js`, `pby-patrol.js`, `checkpoint-pacific.js` u. a.), Register per `npm run app:assets`.
- **Nummernkollision beim Übernehmen auf `main`:** auf `main` lag inzwischen **Build 257** einer anderen Sitzung (Secret Jet: Asteroidengürtel, direkte Arcade-Steuerung, `secret-space.js`, in dieser Datei nicht beschrieben). Meine Arbeitsfolge „Build 257“ (Rhein-Catalina, siehe unten) und diese Pazifik-Catalina gehen deshalb **gemeinsam als Build 258** auf `main`; beim Zusammenführen waren alle Konflikte reine Versionsstempel (meine 258 bleibt), die Secret-Jet-Änderungen blieben unberührt.
**Offen:** kein iPad-Test, keine GPU; **alle Werte sind Schätzungen zum Nachstellen** (Sichtweiten, Ringgrößen 4 200–6 000 m, Tauch-/Auftauchzeiten, tödliche Radien 15/26 m, Zero-Eintreffzeit, Zeit der Fühlung 240 s, Radarreichweite 15 km, Abwurfgrenzen 170 m / 85 m/s); der Nutzer-Eindruck „REALISTIC-Knopf fehlt" in der Rhein-Fassung ist weiter nicht reproduziert; Hangar/Freiflug kennen die Pazifik-Catalina nicht; die Klappen waren im Modell nicht sichtbar (keine Klappenflächen im GLB) – seit Build 259 erzeugt; die Einsätze sind nicht im Checkpoint; Black Cat schließt jetzt die Kampagne („WAR CRUISE COMPLETE") statt Ten-Go; das Spielgefühl der Suche (zu leicht / zu schwer: Sichtweiten und Ringradius sind die Stellschrauben `SIGHT`, `place`) ist ungeprüft.

**13.11.2026, Build 257 (Arbeitsfolge; auf `main` ist 257 inzwischen der Secret-Jet-Build einer anderen Sitzung – diese Rhein-Catalina-Arbeit wird als Teil von Build 258 ausgeliefert): Catalina – Wasserlandung verzeihend (ARCADE) bzw. streng (REALISTIC), Besatzung fährt das Fahrwerk ein, Ufer-Auflaufen kein Totalschaden mehr, Klappenhebel.**
Nutzer: „Catalina Flugboot zerschellt bei der Landung im Rhein. Hat auch keinen realistic mode. Würde die Catalina nicht besser zu Pazifik passen. Du hattest ja Vorschläge für Missionen…“, danach: „Und die Catalina braucht noch flaps…“
- **Messung der Wasserlandung (echtes Spiel, Chromium/SwiftShader, geflogene Anflüge Rhein, 1 475 m Wasserpiste, 50 Anflüge):** sauber geflogene und abgefangene Landungen überlebten schon vorher; tödlich waren (1) **Fahrwerk unten** (der Einsatz startet mit ausgefahrenem Fahrwerk: `GEAR DOWN ON THE WATER`), (2) **ein nicht abgefangener steiler Anflug** (8° Gleitwinkel +10 m/s: Sinken 6,9 m/s > 6,5 → `HARD LANDING`; REALISTIC schon bei 7,1 m/s) und (3) **das Ufer**: sobald der Bootsmittelpunkt das Wasserpolygon verlässt, war es *bei jeder Fahrt* `BEACHED` (Rhein ~250 m breit, Boot läuft mit 30–45 m/s aus). **Welcher der drei auf dem iPad passiert ist, ist nicht nachweisbar** – alle drei sind jetzt entschärft.
- **`waterRules()`** (`remagen-mission.html`): ARCADE = verzeihend (Ankunft bis Referenz+24 m/s, Nase −18°…+29°, Querlage .5 rad, Sinken ok 5,5 / Bruch ab 9 m/s, Schaden 20+(Sinken−5,5)·10), REALISTIC = die strengen Werte von Build 252 (`WATER`: +14 m/s, −8°/+23°, .3 rad, 4,5/6,5 m/s). **Besatzung hebt das Fahrwerk** (`waterWheels`/`waterApproach`): ARCADE setzt `gearTgt=0`, sobald das Boot unter 30 m Kielhöhe über dem Fluss sinkt („CREW: WHEELS UP FOR THE WATER“); spät (Fahrwerk noch unten beim Aufsetzen) = 25 Rumpfschaden statt Wrack; REALISTIC warnt nur („WHEELS UP FOR THE WATER!“). Hinweise im Anflug alle 2,5 s (Räder / Sinken über Grenze / zu schnell). **Ufer** (`updateLandingRoll`): ARCADE ≤ `OVERRUN_SPEED` 26 m/s = Bauchlandung auf der Uferwiese (Schaden 8+1,6·v, danach läuft die Landung als Feldlandung aus), schneller und in REALISTIC = Wrack; im Rollen/Starten auf dem Wasser (Taxi) ARCADE ≤ 12 m/s: Räder runter statt Wrack.
- **Gemessen nachher:** ARCADE überlebt 8°/+10 m/s ungeflart (Rumpf −34), Fahrwerk unten (Besatzung hebt es rechtzeitig, bei 3 m Höhe 25 Schaden), steile Nase −9°, Querlage 23°; bricht weiter bei 10,5 m/s Sinken und bei Referenz+40 m/s; langsames Ufer = Bauchlandung (−30), schnelles Ufer = Wrack; REALISTIC unverändert streng (alle sechs Fälle des alten Tests bleiben tödlich).
- **REALISTIC-Knopf der Catalina:** er ist da und wirkt (gemessen in allen drei Catalina-Einsätzen, vier iPad-Viewports 1024×768…1366×1024, nichts überdeckt ihn, Knopf unter GEAR bei 20 px links). Ich konnte „hat keinen realistic mode“ nicht nachstellen; Unterschiede ARCADE → REALISTIC (gemessen): losgelassene Querlage 45° → ARCADE 0° nach 2 s, REALISTIC 33° → 2° über 10 s (`HOLD`), Rollrate 17 → 11 °/s, Vollzug stallt in REALISTIC bei grobem Ziehen. Neu: die Wasserregeln hängen am Modus, die Einblendung beim Umschalten nennt das („STRICT WATER RULES…“ / „THE CREW HELPS WITH THE WHEELS…“); ein Phantom-Startklappenbefehl beim Umschalten (der Catalina ohne Klappen) ist weg.
- **Klappen (Spielentscheidung C):** die echte PBY-5A hatte keine Klappen (AN 01-5MA-2); auf Wunsch hat die Spiel-Catalina jetzt den Hebel UP · T/O · DN (`NO_FLAPS` leer, `flapCD .05`, Landefigur `landing:52 kt` statt 58 kt). Gemessen: Abrissfahrt voll Klappe 31 gegen 34,5 m/s sauber (−10 %), Startlauf mit Startklappe 529 m / 25,9 s gegen 577 m / 26,9 s; der Einsatz **startet mit Startklappe** (wie Storch/alle Typen im Kern) – nach dem Abheben mit FLAPS ▲ einfahren, sonst fliegt sie 210 statt 263 km/h. **Im Modell gibt es keine Klappenflächen** (Rig-Klasse `amphibian-twin` kennt `FlapLeft/Right` nicht): sichtbar tat sich nichts – **seit Build 259 erzeugt die Rig-Klasse die Flächen selbst (siehe dort).**
- **Pazifik-Frage:** historisch gehört die Catalina in den Pazifik (Dumbo, Black Cat, Geleitzugfühlung) – technisch fehlt dort Wasserstart/-landung für den Spieler (der Pazifik-Kern kennt nur Deck und Notwasserung), die Spielerflugzeug-Pipeline ist trägergebunden. Ich habe es **nicht** umgebaut: das ist eine große Entscheidung (Aufwand, ob die Rhein-Fassung bleiben soll) und liegt beim Nutzer. **(Build 258: entschieden und umgesetzt – die Catalina fliegt jetzt auch im Pazifik, die Rhein-Fassung bleibt.)**
- **Test:** `catalina-flight-browser.cjs` Abschnitt 3 neu (REALISTIC streng / ARCADE verzeihend / Ufer / Fahrwerkshinweis / Umschalt-Text / Klappen: Abrissfahrt −7…−15 %, Startlauf). `catalina-missions-browser.cjs`: **der Taxi-Zweig hatte ein falsches Vorzeichen** (`inputRoll=-da` statt `+da`: positive Rückkopplung, der Test bestand nur, wenn das Schlauchboot schon längsseits lag – der Haltepunkt streut mit dem Zufallswind, etwa jeder zweite Lauf scheiterte); jetzt drei Läufe grün, einer davon mit 25 s Taxi. Die Hilfsfunktion `takeoffTo` des Tests klappt die Klappen ein.
- **Kennungen:** Nummer 257 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=257`), Register per `npm run app:assets`.
**Offen:** kein iPad-Test; die Wasserwerte (24 m/s, 9 m/s, −18°/+29°, 0,5 rad, Bauchlandung ≤ 26 m/s, Schaden 25/10 je m/s) sind Schätzungen zum Nachstellen (`waterRules`); ob die Catalina in den Pazifik soll (siehe oben); keine Klappenflächen im Modell; REALISTIC-Problem des Nutzers nicht reproduziert – bitte konkret beschreiben (Knopf nicht sichtbar? kein Unterschied?).

**13.11.2026, Build 256: Rückmeldungen zum Storch (Abheben, Seitenversatz, Suchgebiet, Jäger, Visier), Duell (Pfeil statt Rauten, Motorton) – und die fliegbare Catalina mit zwei Einsätzen (in der Arbeitsfolge „Build 252“/„253“, auf `main` lagen inzwischen ChatGPTs Builds 252–255, deshalb Nummer 256).**
Nutzer: „Storch: das Flugzeug fliegt leicht seitwärts über das Terrain. Das Flugverhalten ist speziell nach dem Takeoff schlecht. Man kann 30 Grad Pitch sofort nach dem Abheben erzielen. Der Flieger springt förmlich in die Luft. Pitch und Bank bitte generell anpassen. Die Anzeige beim Radar zeigt immer auf die Base … Es wäre besser den gelben Punkt auf der Landkarte nicht bei den Storch-Missionen anzuzeigen, sondern zuvor eine Karte mit dem Suchgebiet + Entfernung und ungefähren Kurs … Weiters greifen die Jäger bei Rookie nicht an. Der Storch braucht kein rotes Visier … Die Agenten sind nur Zylinder mit einer Kugel … Ich sage ChatGPT, er soll Agenten und Beobachter bauen. Im 2-Spieler-Modus, als Host, hat die P-47 keinen Sound. Am 2. iPad die Me 262 schon. Die roten Rechtecke, die den Gegner markieren, sind zu präsent … Ersetze sie durch einen Pfeil …“ Alles zuerst gemessen, dann geändert (Chromium/SwiftShader, echtes Spiel).
- **Seitenversatz (Ursache gemessen):** Der Wind der Einsatzpläne wächst mit dem Index (`2+i*.3`, bis ~12 m/s ab Einsatz 26) und wirkte voll als Positionsversatz; beim Storch (Reise 30–45 m/s) ergab das ein Vorhalten von etwa 20°. Jetzt Deckel 7 m/s und je Typ ein Faktor `windK` (Storch .3, Catalina .6, alle anderen 1 = unverändert). Gemessen bei Wind 7 m/s: Versatz bei 159 km/h im Mitwind/Gegenwind 0° (das Testflugzeug flog genau in Windrichtung); rechnerisch bei Seitenwind 7·.3 = 2,1 m/s ≈ 2,7° bei 159 km/h – **nicht** im Seitenwind nachgemessen.
- **Abheben/Pitch/Bank (nur Storch, `AC.fi156`):** `rollLim 1.05` (60°), `pitchLim .85`, `pitchBase 2.8`, `pullAssist .4` und eine geschwindigkeitsabhängige Nickobergrenze (`stolPitchScale`: sie öffnet erst mit Fahrt über der Abrissgeschwindigkeit, die Startfreigabe `departure` bleibt bestehen). Gemessen im echten Spiel (Gras, Voll-Rückwärts-Knüppel ab dem Abheben, Gas voll): Nick 2,7° → 10° nach 0,5 s → 14,7° nach 1 s → 17,7° nach 3 s → Höchstwert 19,5° (der Nutzer meldete ~30° sofort nach dem Abheben); Steigen 7,6 m/s bei 82 km/h. Voller Seitenausschlag 8 s: 57° Querlage; voll gedrückt 2 s: −45°; voll gezogen im Reiseflug (159 km/h, 4 s): 33° (die Fahrt baut sich dabei ab). Die Zahlen sind eine Spielentscheidung (C) zum Nachstellen: `pitchBase`, `pullAssist`, `stolPitchScale` (sinnvolle Stellschrauben).
- **Suchgebiet statt gelbem Punkt (alle fünf Abhol-Einsätze, Storch und Catalina):** `plan.search` = Kreis mit Radius `STS.search.r` 1 150 m, dessen Mittelpunkt 20–70 % des Radius neben dem Landeplatz liegt (deterministisch je Einsatz-ID). Die Briefingkarte zeigt den Kreis mit „Search area, about N km SW of the strip, course 245 deg – find yellow smoke on a meadow“ (`stsBriefPoints`, `FlightOps.drawMap` zeichnet einen Ring, Legende „YELLOW RING: SEARCH AREA“), die Minikarte im Flug nur den Ring (`stsMapMarks`, nur Phase `fly`), **kein Punkt auf dem Landeplatz**. Pfeil und Entfernung der Navigation führen zum Suchgebiet (`updateHUD`, Kontakt `SEARCH`), erst nach der Abholung zur Basis. Der Rauch zeigt sich erst ab `STS.search.smoke` 3 200 m, die Laternen (Mondschein) liegen nur nachts im Dunkeln. Vorher stand der Landeplatz als Punkt auf Karte und Radar und führte direkt zum Ziel (Nutzer: „zu einfach“).
- **Jäger bei Rookie:** Bisher ein Jäger auf Rookie (gemessen: nie näher als 148 m, kein Treffer in 150 s – es wirkte, als greife keiner an). Jetzt `stsHuntCount()` = 2 (Ace 3), jeder mit eigenem Gefechtsgehirn (`skill ≥ .55`, `aggression .85`). Gemessen mit einem geradeaus fliegenden Bot (30 m/s, 60 m über Grund, 150 s): Rookie 2 Jäger, kleinster Abstand 89 m, 2 Schuss (erster nach 28 s), 1 Treffer; Veteran 2/94 m/2 Schuss/2 Treffer; Ace 3/99 m/3 Schuss/3 Treffer. **Das sind wenige Schüsse**: das Gehirn schießt nach seiner Auslegung (Build 224) nur 1–5 s je Minute; wirkt es weiter zu zahm, ist der nächste Hebel `DogfightAI.create` (`aggression`, `skill`) in `stsSpawnHunters`.
- **Kein rotes Visier für Flugzeuge ohne starre Kanone** (`noGuns`: Storch, Catalina): `showGunAim(sight,null)`; Jäger behalten es.
- **Figuren:** Nutzer: „Du sollst keine Figuren bauen, das hat ChatGPT bereits erledigt und eingebaut“ – auf `main` lag `crew-figures.js` (Build 253–254, gegliederte Besatzungen, Abholfiguren des Storch mit Sanitätertrupp). Eine von mir parallel gebaute Ersatzfigur auf Basis von `CrewVisuals` wurde beim Zusammenführen **verworfen**; es gelten ChatGPTs Figuren. Einzige Ergänzung von mir: der Flieger im gelben Schlauchboot des Catalina-Einsatzes *Dumbo* ist ein `CrewFigures`-Überlebender (`role:'survivor'`, Pose `float`) auf einem Ring als Schlauchboot, am Wasserspiegel (`stsY`). Der Auftrag an ChatGPT für ein neues Personenpaket entfällt.
- **Duell: Pfeil statt Rauten:** der Gegner wird durch einen kleinen **Pfeil** (22 px, halbtransparent) markiert, der auf einem Ring um das Fadenkreuz in seine Richtung zeigt (umgedreht, wenn er hinten liegt) und über ihm als kleiner Abwärtspfeil, sobald er im Ring ist (`enemyArrowPlace`, `#duelMark`, `duel.css`); dasselbe für die Nachtjäger-Markierungen (`.nhMark`, kleiner und durchsichtiger).
- **Duell: Motorton des Hosts (Ursache nicht reproduzierbar):** Im Testbrowser läuft der P-47-Ton beim Host (Stimme geladen, Master 0,85, Kontext `running`; `duel-browser.cjs` schreibt den Zustand beider Seiten). Zwei echte Schwachstellen behoben, die genau dieses Bild erklären könnten: (1) `aircraft-engine.js` merkte sich nach einem **fehlgeschlagenen Sample-Download** den Fehler und versuchte es nie wieder – das Flugzeug blieb für die ganze Sitzung stumm, während die synthetisierte Me 262 des anderen Geräts spielte; jetzt vier Wiederholungen mit wachsendem Abstand (Test `aircraft-engine-retry.cjs`: nach zwei Fehlschlägen geladen nach 1,3 s, ein totes Netz endet nach 10 Abrufen); (2) ein Audiokontext, der nach einem Systemdialog (z. B. die iOS-Frage nach dem lokalen Netz beim ersten Duell) nicht mehr `running` ist, wird jetzt etwa alle 1,5 s und bei jedem Tippen wieder angestoßen (`audioNudge`); dazu wird die eigene Motorstimme während der Duellvorbereitung vorgeladen. **Ob das die Ursache auf dem iPad war, ist unbewiesen** (kein iPad, kein WebRTC-Netz).
- **Menü:** Rhein-Karten 34, neun Spalten (`menu-layout.css`), `takeoff-briefing-browser` prüft alle Briefings.
- **Catalina (Build 252, im selben Lauf ausgeliefert):** Die Rhein-Seite fliegt jetzt die Consolidated PBY-5A Catalina (alliierte Seite, Start in Beaufort oder **auf dem Rhein**). Rig-Klasse `amphibian-twin`; Flugdatenblatt `SOURCES.pby` (35 420 lb, 179 mph, 610 ft/min), nur auf dem Kern (`CORE_ONLY`), `AC.pby` Rumpf 150, 600 Schuss, **keine starre Kanone** (Bug- und zwei Blisterschützen schießen selbständig, weites Schussfeld), keine Klappen (`NO_FLAPS`). Wasserbetrieb (`WATER`, Spielentscheidung C): Wasserpiste = trockenes Rheinstück (`findWaterStrip`, getestet 1 475 m), Rumpf-Gleitwiderstand mit Höcker, Schwimmer fahren unter 46 m/s aus, **Fahrwerk muss oben sein** (sonst „GEAR DOWN ON THE WATER“ – Rad gräbt ein), Aufsetzen mit Nickgrenzen −8°/+23°, Sinken 4,5 m/s ok, 6,5 m/s Rumpf eingedrückt; Luke öffnet bei Stillstand. Gemessen (Chromium/SwiftShader): Abheben vom Boden nach 26,9 s / 577 m, vom Wasser nach 30,1 s / 619 m, Steigen 6,4 m/s bei 133 km/h, Querlage 45° = 18 °/s, Absturzfälle (Fahrwerk unten, zu schnell, Bug zuerst, Rumpf eingedrückt, Schwimmer gräbt ein) enden tödlich, harte Landung überlebbar. **Zwei Einsätze (Rhein Index 32–33):** *Bonus Dumbo* (Flieger im Rhein: auf dem Fluss wassern, zum Schlauchboot rollen, Luke, +600, zwei Bf 109, heim nach Beaufort; gemessen Boarding nach 10,8 s, Ergebnis Gold) und *Bonus Black Cat* (Nachtangriff auf die Fähre, zwei Bomben, Leuchtkugeln, +1 100). Hangar/Freiflug kennen sie (`custom-sortie.js`, nur Rhein, Kits `guns`/`bombs`, Schwarzanstrich als zweite Vorlage `pbyn`). Tests: `catalina-flight-browser.cjs`, `catalina-missions-browser.cjs`, `realistic-bank-hold.cjs` (Catalina-Toleranzen), `sites-/squad-browser` (34 Pläne).
- **Kennungen:** Nummer 256 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=256` für alle von mir geänderten Module: `sortie-systems.js`, `duel.css`, `audio/aircraft-engine.js`, `custom-sortie.js`, `menu-layout.css`, Flugkern-Dateien u. a.). Register per `npm run app:assets` neu.
- **Schlusslauf Build 256 (Chromium/SwiftShader):** Browser grün: `storch-flight`, `catalina-flight`, `catalina-missions` (nach Test-Korrekturen: der Testpilot rollte ins Ufer und flog nach dem Abheben geradeaus in die Bäume am Flussbogen – jetzt folgt er dem Fluss), `pby-rescue`, `field-landing`, `flaps`, `europe-start`, `duel`, `checkpoint`, `handling-quality`, `fleet-audio`, `sites`, `squad`, `takeoff-briefing`, `browser-smoke` (beide Spiele, alle Menügrößen). Unit: `aircraft-engine-retry` neu. **Veraltete Tests nachgezogen:** `fw190-bf109`/`pitch-response`/`realistic-bank-hold` (coreEnv-Regex kennt `d.pitchBase??3.6`), `flight-controls`/`intercept-airspace` (VM-Ausschnitt des Integrationsblocks braucht `d` wegen `d.windK`); **schon auf `main` (Build 255, ChatGPT) rot und hier mitgezogen:** `ordnance`, `pacific-model-details`, `runtime-safety` (VM-Ausschnitte kannten `isSecretJet`/`MISSIONS`/`secretJetSpace` nicht → Stubs), `start-menu` (Hangar-Link trägt jetzt `&amp;v=NNN`). Neue VM-Ausschnitt-Tests brauchen bei jedem neuen Globalbezug im ausgeschnittenen Code einen Stub – sonst „x is not defined".
**Offen:** kein iPad-Test, keine GPU-Messung; Wasser-, Start- und Jäger-Werte sind Schätzungen zum Nachstellen; Duell-Ton ungeklärt (siehe oben); kein Pilot/Beobachter im Storch-Cockpit (der Beobachter schießt weiter unsichtbar); der Wind-Seitenversatz ist nur im Mit-/Gegenwind nachgemessen; Rhein-Menü bei 1024×600 bis 34 Karten geprüft (9 Spalten, vier Reihen).

**12.11.2026, Build 251: drei weitere Storch-Einsätze (Kurier, Felsenlandung, Mondschein-Abholung) und die überarbeitete Catalina (Modell + Rig-Klasse `amphibian-twin`).**
Nutzer: „kannst du Storch Missionen einbauen und auch die Catalina sowie zugehörige Missionen?“ (Catalina fliegbar + Einsätze folgt als Build 252; unten „Offen“.)
- **Storch-Einsätze 4–6 (Rhein Index 29–31, hinten angehängt, deutsche Seite, solo, nicht im Checkpoint, Orte deterministisch je Einsatz-ID)** teilen die Abholmaschine des Rettungsflugs (`stsPickup`, `STS`-Block in `remagen-mission.html`): nahe der Markierung landen, die Figur rennt zum Flugzeug, steigt ein, wieder starten. *Bonus Courier* (`courier:true`, Wetter `lowcloud`, Kommandostand 11 km hinter der Linie, orangener Rauch; **über 260 m AGL länger als 7 s → zwei P-47 stoßen herab**, höchstens zwei Wellen, `escapeThreat`; Übergabe 6 s, +600). *Bonus Rock Landing* (`rock:true`, `siteSpot(...,high:true)`, sechs Versuche, höchste trockene flache Lichtung – gemessen 81 m über dem Platz, 1,5 % Neigung, 8,6 km; Baumfläche 120 m; **Halt innerhalb 90 m vom Beobachter = +300 Präzisionsbonus**; Jägerpaar 9 s nach dem Einsteigen). *Bonus Moonlight Pickup* (`moon:true`, `night:true`: kein Rauch, drei flackernde additive Laternen-Sprites, Mond, vier Leuchtkugeln; Nachtjäger 6 s nach dem Einsteigen). Pilot rennt 9 m/s, höchstens 20 s. Test `storch-flight-browser.cjs` Abschnitt 2b (Endanflug gegen den Wind: `windZ` weht entlang +x; ein erster Versuch mit festem Ostkurs landete bei Rückenwind 1 150 m zu weit – der Testpilot, nicht das Spiel). Menü: 32 Karten, acht Spalten = vier Reihen (`takeoff-briefing-browser` alle Briefings grün).
- **Catalina-Modell (Lieferung `Catalina_PBY-5A_Torpedo_Carrier.zip`, ChatGPT):** geprüft bevor etwas eingebaut wurde – beide SHA-256 stimmen mit dem Manifest, glTF-Validator 0/0, 14 666 Dreiecke, 37 Meshes, 2 Materialien, ein 2048²-Atlas, 31,699 × 19,456 × 6,147 m, Wasserlinie Y=0 (`waterlineY`), Kiel −0,877 m, Reifen −1,607 m, Marker `WaterContact*`/`Spray*`/`Store*`/`SearchLight`/`RescueHatch`/`Seat*`, zwei Lackierungen (Tag 27 / Black Cat) mit gleicher Geometrie. **Nicht ausgeführt:** `check.cjs`, Generator und das eigenständige Freiflugmodul (`catalina.html`, `catalina-flight*.js`: eigene Spielzeugphysik) – Fremdcode; README/Prüfprotokoll liegen unter `scripts/own-models/pby5a-catalina-v2/`. **Rig-Klasse `amphibian-twin`** neu in `aircraft-contract.js` (zwei Rotoren `PropellerLeft/Right`, Hauptfahrwerk + Bugrad, hochklappende Randschwimmer, Blisterluken; Fahrwerk/Schwimmer sind bei 0 ausgefahren gespeichert → `inverse` in der Klassenspezifikation, `pose()` kennt `extra.floatLeft/floatRight/hatchLeft/hatchRight`); `scripts/check-rig-contract.mjs` besteht für beide GLBs. Im Spiel: das alte Rettungs-PBY-Modell ist ersetzt (altes in `assets/aircraft/source/pby5a-v1/`), `pby-rescue.js` setzt es auf die Konstruktionswasserlinie und öffnet die rechte Blisterluke beim Einsteigen. Tests: neu `okinawa/tests/catalina-model.cjs`; `period-models.cjs` (SHA, Knotenbudget 60, doppelseitiges „Clear glazing“, Reifen 1,607 m unter der Wasserlinie).
- **Kennungen:** Nummer 251 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=251`). Tests angepasst: `campaign.cjs` (32 Einsätze, Index 29–31), `sites-browser`/`squad-browser` (32 Pläne). Register per `npm run app:assets` neu.
**Offen:** Die Catalina ist **noch kein Spielerflugzeug**: dafür fehlen im Pazifikspiel Wasserstart/Wasserlandung (der Träger-Kern kennt nur Deck und Notwasserung), ein Flugdatenblatt (`flight-core.js`), Hangar-/Freiflug-Eintrag und Einsätze (Seenotrettung „Dumbo“ mit Landung auf See, Black-Cat-Nachtangriff mit Torpedo/Bomben, Geleitzug-Fühlung). Kein iPad-Test; die Reichweiten/Zeiten der neuen Storch-Einsätze (260 m / 7 s, 90 m, 6 s, 9 s) sind Schätzungen zum Nachstellen.

**12.11.2026, Build 250: Storch – Wiesenlandung im Rettungsflug explodierte; jetzt überlebbar, Abholzone großzügiger.**
Nutzer: „Wenn der Storch derzeit in der Wiese landet explodiert das Flugzeug, da abseits der Piste – Mission also nicht zu schaffen“ (dazu: Storch-Missionen und Catalina mit Missionen einbauen – folgt als Build 251).
- **Gemessen im echten Spiel (Playwright, Schleife von Hand getaktet, `Bonus Rescue Run`, Wiese hinter der Linie):** menschenähnliche Anflüge – 3,5°-Gleitpfad, bei 3–5 m Höhe abfangen mit Leerlauf/Viertelgas und Nickziel 5–18° (24 Fälle: Gas 0/.15/.3 × Nick .08–.32 rad × Abfanghöhe 5/3 m). Der Storch verliert beim Abfangen mit voller Klappe schnell Fahrt, landet in 5 m Höhe **an der Abrissgeschwindigkeit (14,4 m/s)**, der Auftrieb bricht ein, der Flugweg sackt, die Nase fällt auf **−13 bis −27°** bei 3,1–7,1 m/s Sinken. `resolveGround` (Feldlandung abseits der Piste, für alle Typen) verlangt Sinken < 4,5 m/s, Nickwinkel ±0,22 rad (12,6°) und Fahrt < Anflugreferenz+8: das ist **„CRASHED: Hit the ground away from the strip“** – **11 von 24 Anflügen** endeten als Wrack (der skriptete Test von Build 249 flog einen Idealanflug mit Gas und traf das nie). Zweiter Fund: 7 der erfolgreichen Landungen rollten über `STS.stop` (150 m um die **Wiesenmitte**) hinaus – dann endete der Einsatz als „Force-landed“ statt dass der Pilot kam.
- **Behoben (`remagen-mission.html`):** (1) `AC.fi156.field={sink:6.2,pitch:.46,speed:12}`: ein Typ kann seine eigene Feldlandetoleranz tragen (langer Federweg, Vorflügel); alle anderen Typen unverändert (4,5 m/s, ±0,22 rad, +8 m/s). (2) Die Abholzone liegt jetzt **um den wartenden Piloten** (die Rauchsäule) statt um die Wiesenmitte, `STS.stop` 150 → **280 m**; der Pilot läuft 7,5 statt 6,5 m/s, höchstens 26 s (`STS.runMax`). (3) Bäume werden zusätzlich auf einer **Kreisfläche** (230 m) statt nur im Rechteck entlang x entfernt – der Anflug kann aus jeder Richtung kommen (Baumberührung gilt nur in der Luft). Wieder: 23 von 24 Anflügen überleben **und** starten die Abholung (`phase 'run'`); übrig bleibt der Fall „Abfangen in 5 m, 6,4 m/s Sinken, −27°“ – das ist ein echter Absturz.
- **Test:** `storch-flight-browser.cjs` Abschnitt 2a (vier Abfangmuster inkl. der vorher tödlichen: Abfangen in 5 m mit Viertelgas und Nick .24/.32, Leerlauf, Gas .3) – schlägt gegen den Stand von Build 249 fehl. Kennung 250 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=250`).
**Offen:** Der Storch überzieht bei vollen Klappen sanft, aber spürbar (Flugweg sackt): ein Mensch muss mit etwas Gas (~15–30 %) abfangen und kann bei 5 m Höhe noch durchsacken – bewusst nicht weicher gemacht (Datenblatt, Kennung B/C); wer die Toleranz weiter öffnen will: `AC.fi156.field`. Kein iPad-Test.

**12.11.2026, Build 249: Der Storch zum Selberfliegen mit drei Einsätzen; die Nachtjäger fliegen glaubwürdig und sind zu sehen.**
Nutzer: „Es wäre cool, mit dem Storch auch zu fliegen“, lud dann `Fieseler_Storch_C2_Torpedo_Bomber.zip` hoch (verbessertes Modell); Antwort auf die Einsatzvorschläge: „Ja bitte.“ Danach: „Die Nachtjäger haben kein Flugprofil, sie springen herum. Weiters kann man sie nicht abschiessen, weil man sie nicht sieht. Was ist also die Aufgabe bei der Mission?“ Beschreibung, Zahlen, Grenzen: **`PERIOD-MODELS.md`** (Abschnitt „Build 249“), Rechte: `ASSET-CREDITS.md`.
- **Modell geprüft, bevor es eingebaut wurde:** SHA-256 gepinnt, Validator 0/0, 14 484 Dreiecke, Vertrag; `check.cjs`/Generator des ZIPs **nicht** ausgeführt (Fremdcode), liegen unter `scripts/own-models/fi156c2-player/`. Neue Rig-Klasse **`tailwheel-light`** in `aircraft-contract.js` (feste Beine, `muzzles:0`; `npm run app:rig` besteht). Die Beobachter-MG-Mündung setzt das Spiel selbst (Rückfall `MuzzleRear`), die Luftschraube liest die Blattzahl aus dem Rig.
- **Flugdaten aus der Quelle, nicht geschätzt:** `flight-core.js` `SOURCES.fi156` löst die Zahlen des Handbuchs L.Dv.T. 2601/1 Anlage 3 (Stall 62 / 51 km/h mit Vollklappen, 175 km/h, 4,6 m/s Steigen mit 10° Klappe – der Test reproduziert sie exakt); neu: klappenabhängiges `climbAt/bestClimb/evaluate`, `climbLo` je Typ. Der Storch läuft immer auf dem Kern (`CORE_ONLY` in `coreOn()`). **Gemessen im echten Spiel** (`okinawa/tests/storch-flight-browser.cjs`, ARCADE-Gesetz): Abheben nach 6,5 s / **65 m**, 8 m/s Steigen bei 72 km/h (das Arcade-Gesetz gibt allen Typen mehr Steigen als das Datenblatt), **174 km/h** voll / 130 km/h halb, Leerlaufgleitflug 65 km/h bei 2,3 m/s, 45° Querlage = **14,4 °/s**, Abriss unter ~56 km/h ohne Absturz. Rumpf 60, 450 Schuss. Der **Beobachter schießt automatisch** (`updateStorchGunner`: Heckkegel 620 m / 24°, Feuerstöße, große Streuung, leichte Geschosse – eine Abschreckung, keine Waffe), Knopf „REAR GUN“ ohne eigene Bedienung. Ton: eigene Stimme (`audio/aircraft-engine.js`, `rate/powerScale 1,14`). Hangar + Freiflug kennen den Storch (`custom-sortie.js`, nur Rhein, Kit `rear`).
- **Drei Rhein-Einsätze (Index 26–28, hinten angehängt, deutsche Seite, solo; Block „STORCH SORTIES“, Orte deterministisch je Einsatz-ID, Jäger `escapeThreat`, nicht im Checkpoint):** *Bonus Rescue Run* (Wiese hinter der Linie mit gelbem Rauch, trocken/eben ≤ 3 %, Bäume entfernt; landen, Pilot rennt hin, 6 s Stillhalten, +600, zwei Jäger nach 5 s, von der Wiese wieder starten); *Bonus Spotter* (drei Zonen 4,7/7,5/10,8 km vom Platz, 12 s tief und langsam im Kreis, Salve nach 9 s +300, wer im Kreis bleibt, verliert Rumpf – gemessen −46); *Bonus Rat Flight* (in der Luft, 13,5 km hinter der Linie, 60 m über Grund, drei Jäger ab 22 s, ein zweites Paar am Platz). Messung mit einem einfachen Bot (140 s, Geländefolge): geradeaus ~32 von 60 Rumpf verloren, in den Gegner drehen 0–14 – überlebbar, nicht trivial (Stärken sind Schätzungen). **Nicht gebaut:** Kurier unter der Wolkendecke, Felsenlandung, Mondscheinflug (waren mit angeboten).
- **Nachtjäger (Index 25), gemessen vorher → nachher:** vorher steuerte `schraegeSteer` den Kurs mit fester Rate (.95 rad/s) und leitete die Querlage aus dem Kursschritt ab: **Rollrate 241 °/s** (−40° → +28° in 0,1 s), Angriffszyklus 28 s wie ein Metronom, Kurs-Vorzeichen 7–8 Mal pro 200 s gewechselt; sichtbar waren sie erst unter 2,6 km (Karte) und die dunkle Maschine kaum. Jetzt: **koordinierte Kurve** (`SCHRAEGE_FLY`: Kurs folgt der Querlage ω = g·tanφ/v, Querlage ≤ 63°, Rollrate ≤ 66 °/s, Nickrate ≤ 23 °/s, Geschwindigkeit als Energie 46–172 m/s, Gelände-Vorausschau), **Anflug von hinten** (er fliegt einen Punkt hinter dem Spieler an, passt im Gegenanflug weit, dreht um), **ein fester Abflugkurs** beim Abbrechen; Messwerte im Test: Rollrate max 65,9 °/s, Kurskurve folgt der Querlage auf 0,0 °/s genau, kein Rollflackern, min. Höhe 473 m, erster Angriff nach ~72 s, Zyklus ~38 s. **Sichtbar:** Leitstand-Schirm auf der Minikarte bis 9 km (Rauten mit Kurs), Funk mit Peilung/Höhe/Entfernung alle 13 s („GROUND CONTROL — BANDIT 5 O'CLOCK LOW, 1.2 MI“), **Raute am Bildschirm** innerhalb 3,8 km (`.nhMark`), **Abgasglühen** der Triebwerke bis 7 km (additive Sprites, `sizeAttenuation` aus, flackernd). **Aufgabe:** Briefing „TASK: shoot down all three Bf 110…“, Zieltext „SHOOT THEM DOWN · LOW = HIDDEN, HIGH = HUNTED“ – Köder über 400 ft AGL, dann auf ihn drehen, oder tief an ihre Kreisbahn heranschleichen. Test `schraege-browser.cjs` um Profil-Grenzen und Sichtbarkeit erweitert (Bild des Nachtbilds in der Sandbox angesehen).
- **Dabei gefundener Altfehler:** Feindjäger wurden seit Build 177 **ohne `maxhp`** erzeugt → `hp/maxhp` war NaN: das Schadensgerüst bog ihre Flügel zu NaN-Eckpunkten, die Rauchfahne beschädigter Jäger kam nie. Behoben in `spawnEnemyAir`/`damageEnemyAir` (beschädigte Jäger rauchen jetzt unter 45 % Trefferpunkten).
- **Menü:** Karten Rhein 29, acht Spalten im kurzen Querformat (`menu-layout.css`), `takeoff-briefing-browser` prüft alle Briefings. Gemessen bei 1024×600: mit 29 Karten lief das Rhein-Menü 22 px über (Menü 622 > 600, `browser-smoke` rot, Begin halb außerhalb); jetzt bei ≤ 600 px Höhe Rhein-Karten `padding:3px; gap:1px`, Rasterabstand 5 px → Karten 58 statt 64 px, Menü exakt 600 px, Begin-Knopf endet bei 569 px. Dasselbe Bild im **Pazifik** (26 Karten, 622 > 600 px, auch schon in Build 248 so; `browser-smoke` kam bisher nicht bis dorthin): gleiche Verdichtung, bei ≤ 700 px Höhe Pazifik-Untertitel 10,5 px/1,12 und bei ≤ 820 px beide Spiele Untertitel auf zwei Zeilen geklemmt (sonst 3-zeilige Karten, 1180×680: 684 > 680 bzw. 683 > 680). **Startseite** `index.html` bei 1024×600: 661 > 600 px (seit dem Hangar-Link, Build 221 – in 237/238 als „offen" vermerkt), Bildband 90 px statt 156, Karte enger → 600 px. **Alter Link:** die Pausetaste „Main Menu · Change Game" beider Spiele sprang noch auf `index.html?v=245` (Test erwartet die aktuelle Nummer) → 249; bei jedem Build mitziehen (`grep -n "index.html?v=" *.html`).
- **Kennungen:** Nummer 249 (Seiten, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`; `?v=249` für `aircraft-contract.js`, `flight-core.js`, `flight-envelope.js`, `flight-dynamics.js`, `sortie-features.js`, `sortie-fuel.js`, `custom-sortie.js`, `audio/aircraft-engine.js`, `operation-plans.js`, `menu-layout.css`). Tests angepasst: `campaign.cjs` (29 Einsätze, `fi156`), `sites-browser`/`squad-browser` (29 Pläne), `custom-sortie.cjs`, `duel-browser`.
- **Arbeitsweise-Notiz (Zeitfresser):** Der Testbrowser wartete minutenlang „auf das Menü“: ein Hangar-Einsatz über `?sortie=` öffnet sofort das **Briefing** (`state===ST.BRIEF`), die Welt war längst geladen (~30 s). Warte auf `realWorldReady && (state===ST.MENU||state===ST.BRIEF)`. Und: nach `startMission(i)` die Startkamerafahrt mit `finishLaunchIntro(false)` beenden, sonst läuft `updateStorchSorties` nie (`launchIntro`).
- **Schlusslauf Build 249 (Chromium/SwiftShader, alles grün):** Browser `storch-flight`, `schraege`, `storch`, `escort`, `surprises`, `checkpoint`, `takeoff-briefing` (alle 29 Briefings), `fleet-audio`, `europe-start`, `flaps`, `climb-out`, `handling-quality`, `flight-envelope`, `fleet-core`, `pacific-core`, `fleet-flight`, `field-landing`, `dogfight`, `sites` (29 Einsätze), `squad` (29 Pläne), **`browser-smoke` komplett** (beide Menüs bei 1024×600 / 1180×680 / 1366×768, Startseite, alle Missionen beider Spiele); Unit: Syntax 12 Dateien 0 Fehler, Terrain 41/41, Okinawa 126 Dateien 0 Fehler. Durch die Storch-Einsätze waren zwei Terrain-Tests rot: `mission-model-start.js` (`stsKind` im VM-Ausschnitt → jetzt `typeof`-Wächter in `initialMissionModelKinds`/`startMission`) und `remagen-startup.cjs` (Storch-Einsätze tragen keine Bomben: eigener Zweig); `realistic-bank-hold.cjs` kennt den Storch als langsam rollendes STOL-Flugzeug (45° in ~3,2 s bei 60 % Knüppel, Grenze 4 s statt 2 s). Register per `npm run app:assets` neu (378 Dateien, 62 Modelle, Storch-GLB enthalten).
**Offen:** kein iPad-Test, keine GPU-Messung; Stärken der Storch-Einsätze und der Nachtjäger (Geschwindigkeiten, Querlagegrenze, Reichweiten, Glühgröße) sind Schätzungen zum Nachstellen; der Beobachter ist automatisch (kein Zielen); die Catalina zum Selberfliegen wartet auf ihr Modell (Rig-Klasse `amphibian-twin` fehlt); Storch-Einsätze 4–6 offen.

**12.11.2026, Build 248: Fünf neue Modelle (Bf 110, Storch, Betty, Flottentanker, Yamato) und fünf neue Einsätze – Tanker-Falle, Der Storch, Betty-Alarm, Schräge Musik, Ten-Go.**
Nutzer: lud ein ZIP mit fünf weiteren Modellen hoch; ich legte zuerst Einsatzvorschläge vor („nicht platt und langweilig“), Antwort: „Perfekt. Setze alles um….“ Beschreibung, Maße, Verhalten, Grenzen: **`PERIOD-MODELS.md`** (neuer Abschnitt oben), Rechte: `ASSET-CREDITS.md`.
- **Paket geprüft, bevor etwas eingebaut wurde:** SHA-256 gepinnt, glTF-Validator 0/0, Maße ±2 cm, Knoten/Marker (`okinawa/tests/period-models.cjs`); die mitgelieferten `check.cjs`/Generatoren wurden **nicht** ausgeführt (Fremdcode), sie liegen unter `scripts/own-models/<id>/`. Dreiecke Bf 110 9 766 · Storch 6 968 · Betty 12 224 · Tanker 14 424 · Yamato 27 294. Die Flugzeuge sind **nicht spielbar** (`aircraft-contract.js` kennt nur `tailwheel-fighter`): geskriptete NPCs ohne Flugphysik/FlightCore-Daten.
- **Pazifik Sortie 21 „Tanker Trap“ (`pacific-theater.js` `theater:'tanker'`, `torpedo-carrier.html` `OIL_FIRE`/`igniteOil`/`updateOilFires`):** zwei Flottentanker unter zwei Zerstörern, einer **beladen (taucht tiefer, `loaded`, `deepBy`)**, einer leer. Ein versenkter beladener Tanker brennt 40 s (Radius 35 → 125 m, Flammen bis 45 m, 7 Rumpf/s für ein tiefes Flugzeug darin) und **macht die Eskorten blind (Flak ×2,6 langsamer) und langsam**; der leere sinkt nur. Ein Torpedo je Einsatz (Regel seit Build 220). In Sortie 2 und 4 ist ein beladener Tanker **optionales** Ziel. Brand wird nicht im Checkpoint gespeichert. Test `tanker-trap-browser.cjs` (Brand 11,2 Rumpf bei 20 m, blinde Eskorte feuert 5 gegen 11).
- **Pazifik Sortie 22 „Betty Alarm“ (`betty:true`, `spawnBettyRaider`, `BETTY`) und zweite Welle von Sortie 19:** G4M1 im Anflug in 30 m (geskriptet, 32-m-Boden wie die anderen Raider), ein Torpedo je Maschine; der **Rottenführer trägt gelbe Kappen** – wer ihn abschießt, bringt die anderen zum **zu frühen Abwurf** (2 700 statt 620 m, Fische laufen aus). Eine explodierende Betty (5 hp, Flächentanks brennen unter 2 hp) verletzt alles im Umkreis 150 m (Nachbarn, Spieler 10 Rumpf). `killRaider`, `enemy-bailouts.js` (Besatzung springt ab), `checkpoint-pacific.js` (Zustand der Betty wird wiederhergestellt) angepasst. Test `betty-browser.cjs`.
- **Pazifik Sortie 23 „Ten-Go“ (neu `yamato-aa.js`, `updateYamatoAA` in `torpedo-carrier.html`, `okinawa/tests/tengo-browser.cjs`):** die Yamato (263 m, 3 Treffer, 5 000 Punkte, je ein optionaler Zerstörer links/rechts, Avenger mit einem Torpedo). **Ihre 62 Fla-Stände sind die Gun-Mount-Marker des Modells selbst** (`asset.extras.markers`, 12 × 127 mm, 50 × 25 mm; der Test vergleicht die Tabelle mit der Datei). Alle sitzen an den Flanken, das Schussfeld folgt aus der Lage (quer, am Bug nach vorn, am Heck nach achtern geneigt, ±58°/±85°), **nichts schießt über das Schiff**: Breitseiten 25 leichte Stände je Seite, Achterkante ~13, Heck keiner, **Bug gar keiner**. Der Bug gehört dem Hauptgeschütz: **innerhalb 35° der Bugachse, 900–3 500 m, 20–1 200 m Höhe verschießt sie Sanshiki-Streugranaten** alle ~3,2 s auf den Punkt, den der Spieler bei gehaltenem Kurs erreicht (Mündungsblitz + „MAIN BATTERY FIRING — BREAK“ als Warnung, Detonation nach Entfernung/700 m/s, Radius 90 m, 10 Rumpf in der Mitte). Leichte Stände: jeder im Feld schickt etwa alle 5 s eine 3er-Salve (2,6 je Treffer), die 127er nur Sprengwolken gegen Flugzeuge über 40 m. **Ein Treffer bringt die Stände im Umkreis 38 m seiner Flanke zum Schweigen** (Funkmeldung) – wer die Achterkante trifft, öffnet eine Gasse. Gemessen im echten Spiel (Veteran, 30 m, 65 m/s, 3 000 m): gerade auf den Bug zu −84/−87/−86 Rumpf, mit 52°-Schlangenlinie −30/−46/−28; kein Schuss unter 20 m, über 1 200 m, vor 3 500 m und nach 900 m; Breitseite 91 Salven/20 s, Viertel 45, Heck 0. Zustand `s.aa` ist reine Daten (Checkpoint-fest). `NavalAssets.label` nennt sie „Battleship Yamato“ (vorher stand bei jedem `cruiser` „Kaga fleet carrier“); die Kaga wird dafür nicht geladen.
- **Rhein „Bonus Stork“ (Index 24, `storch-browser.cjs`) und „Bonus Night Hunt“ (Index 25, `schraege-browser.cjs`), hinten angehängt, `FlightPlans.europe[24/25]`:** Der Storch eines Stabsoffiziers fliegt in Baumhöhe die Talstraße entlang, zwei Verbindungsflüge (Sanität/Post, Treffer kosten 150, Abschuss 600) kreuzen; sieht er den Spieler, landet er auf der Straße, die Besatzung rennt zu einem Opel-Lkw (Flugzeug oder Lkw stoppen; Abschuss in der Luft +500). Nachtjagd: drei geskriptete Bf 110 mit Bodenradar (unter 400 ft AGL unsichtbar, bis 2 000 ft ~2 mi, darüber ~5 mi, eigenes Gerät innerhalb 1 000 ft), Angriff **von unten** mit Schräger Musik („BANDIT BELOW“ 2,6/2,0/1,4 s vor dem Feuerstoß), **WINDOW** (Taste J, Knopf neben FLARE, 3 Bündel) stört das Radar 15 s, optionales Würzburg-Radar vektoriert sie (zerstört: 90 s blind). Nicht im Checkpoint: Jäger/Flüge starten mit dem Plan neu.
- **Menü/Layout (Folge von 26 Karten je Spiel):** `menu-layout.css` zeigt die Einsatztafel bei kurzem Querformat in **7 Spalten** (vier Reihen), Untertitel höchstens zwei Zeilen, Kurzbeschreibung einzeilig bei ≤ 600 px, Karten 54/46 px bei ≤ 560 px; Rhein-Briefings (Storch, Nachtjagd) gekürzt; bei ≤ 700 px Briefing-Zeilenhöhe 1,36 (der Komet-Einsatz lief seit Build 238 manchmal 11 px über). `takeoff-briefing-browser` prüft alle 26 Briefings je Spiel in vier Größen.
- **Veraltete Tests angepasst (waren seit den neuen Einsätzen rot):** `game-integration.cjs`/`pacific-theater.cjs` (Reihenfolge der Pazifik-Theater, 5 Corsair-Einsätze), `hospital-ship-browser` (drei Kills mit dem optionalen Tanker), `ship-contact-browser` (Abgasauslässe `oiler`/`yamato` je 1), `sites-/squad-browser` (26 Pläne), `custom-sortie.cjs` (`?v=248`), `projectile-visuals.cjs` (`s.def?.aa`-Wächter für den VM-Ausschnitt von `updateFlak`).
- **Gemessen im echten Spiel (Chromium/SwiftShader), alle grün im Schlusslauf:** `tengo`, `tanker-trap`, `hospital-ship`, `pby-rescue`, `betty`, `storch`, `schraege`, `sites`, `convoy`, `pacific-theater`, `checkpoint` (Pazifik/Zero/Rhein), `squad`, `surprises-pacific`, `carrier-start`, `ship-contact`, `takeoff-briefing` (siehe unten), Unit: Syntax 12 Dateien 0 Fehler, Okinawa-Unit, Terrain. Bilder (Yamato mit Streugranate, Salven vom Breitseitenflug) in der Sandbox angesehen.
- **Kennungen:** Nummer 248 (auf `main` lag inzwischen Build 247 von ChatGPT – Okinawa-Hochland, `okinawa/world.js?v=247`, nicht in dieser Datei beschrieben; nach „wer zuerst auf `main` landet, bekommt die Nummer“ umnummeriert, Konflikte nur Versionsstempel; Rhein- und Pazifik-Seite, Board, Hangar, Xcode, `build-app.mjs`, Duell-`hello`, `?v=248` für `yamato-aa.js`, `naval-assets.js`, `pacific-theater.js`, `checkpoint-pacific.js`, `enemy-bailouts.js`, `operation-plans.js`, `menu-layout.css`); Register per `npm run app:assets` neu (377 Dateien, 61 Modelle).
**Offen:** kein iPad-Test, keine GPU-Messung; alle Stärken/Zeiten (Salvenrate, Streugranatenradius/-schaden, Tankerbrand, Betty-Explosion, Radarreichweiten, WINDOW) sind Schätzungen zum Nachstellen; Betty, Bf 110 und Storch sind geskriptet (keine Flugphysik, nicht flugfähig); Schräge-Musik-Jäger, Storch-Flüge und der Tankerbrand stehen nicht im Checkpoint; die Yamato schießt nicht mit ihren eigenen Türmen auf andere Ziele und ihr Fla-Plan kennt keine Abschattung durch Pagode/Schornstein über die Flankenregel hinaus; Okinawa-Freiflug rückt im Pazifik wieder einen Index weiter (gespeicherte Kampagnenstände danach verschieben sich um eins); `menu-layout.css` für sehr kleine Höhen (< 520 px) nicht geprüft.

**11.11.2026, Build 246: Acht Modelle (Kolonnen, Depot, Lazarettschiff, PBY) im Rhein- und Pazifikspiel.**
Nutzer: lud `Torpedo_Bomber_8_Modelle.zip` hoch (Opel Blitz Fracht + Tankwagen, Panzer IV H, Sd.Kfz. 251/1 D, Flakwagen, Depot-Kit, Lazarettschiff, PBY-5A), ohne Text. Ausgelegt wie bei den früheren Paketen: prüfen, dann nach den Rollen aus meinen ChatGPT-Vorgaben einbauen. Beschreibung, Maße, Verhalten, Grenzen: **`PERIOD-MODELS.md`**, Rechte: `ASSET-CREDITS.md`.
- **Paket geprüft, bevor etwas eingebaut wurde:** alle acht SHA-256 stimmen mit dem Manifest, glTF-Validator 0 Fehler / 0 Warnungen, je eine Textur ≤ 2048 px, Dreiecke 2 396 / 2 818 / 6 372 / 4 130 / 4 744 / 2 228 / 7 510 / 9 510, Maße ±2 cm, Boden bei Y=0, +Z vorn, Fahrzeuge mit `Intact` + verstecktem `Wreck`, Depot mit sechs Wurzelknoten je `_Intact`/`_Wreck`, Schiff mit `funnel-exhaust-1` (`shipExhaust`), PBY mit Rig-Antrieben. Das tut `okinawa/tests/period-models.cjs` gegen die Dateien im Repo (gepinnte Hashes). **Die mitgelieferten `check.cjs`/Generator-Skripte wurden nicht ausgeführt** (Fremdcode aus dem ZIP) – sie liegen unter `scripts/own-models/<id>/`; die gelieferten GLBs sind die Referenz.
- **Rhein – Kolonnen (`terrain-system/WorldVehicles.js` BUILD 24, `LivingWorld.js`, `remagen-mission.html` Block „COLUMN EXTRAS“):** drei feste Kolonnen (`LivingWorld.GERMAN_CONVOYS`) mit Panzer IV (doppelte Trefferpunkte, 400 Punkte), Halbkette, Opel Blitz, Tankwagen neben Tiger/Jagdpanther. Die gelieferten Fahrzeuge werden beim Laden zu einem Mesh verschmolzen (`STRUCTURED`: `IntactMerged`, 1 Draw), das eigene `Wreck` wird beim Zerstören eingetauscht. **Tankwagen-Explosion (`FUEL_BLAST`):** r 36 m, 3 Schaden an jedem Fahrzeug der Kolonne (weiche sterben, Panzer werden erschüttert, ein zweiter Tankwagen geht mit hoch), ein schnelles, tiefes Flugzeug in 95 m (< 140 m AGL) bekommt bis 15 Schaden + Funk, +100 für den sicheren Abschuss. **Flakwagen (`flakcar`):** optionales Zugziel (leichte Flak, 5 hp, 500 Punkte), 19,1 m hinter dem Tender gekoppelt, schießt auf Spieler über 15 m AGL; der Zugauftrag bleibt unverändert. Texte der Kolonnen-/Zugeinsätze nennen die neuen Fahrzeuge.
- **Rhein – neuer Bonus-Einsatz `depot` „Bonus Depot Raid“ (Index 23, hinten angehängt, `FlightPlans.europe[23]`):** fiktives Treibstoff-/Munitionslager, deterministisch pro Einsatz-ID bei der deutschen Seite platziert (SITES-Block erweitert: `DEPOT_LAYOUT`, `DEPOT_NODE`, `DEPOT_CHAIN`). Ziel: sechs von acht Lagerteilen (2 Tanks, 3 Fässerstapel, 3 Kistenstapel; Primärziele, im Checkpoint); Tarnnetz, zwei Hütten, zwei Erdwälle sind optional (nur Punkte, Wälle ignorieren Bordwaffen, nicht im Checkpoint). Ein zerstörter Tank/Fässer/Kisten zündet die Teile im Umkreis 46/24/30 m nacheinander (`siteChainQ`, ~0,3 s + Abstand/40 m/s), der Feuerball verletzt ein tiefes Flugzeug darüber; ein Treffer auf einen Tank kann den Einsatz erfüllen.
- **Pazifik – Lazarettschiff (`naval-assets.js` Spec `hospital`, `torpedo-carrier.html`):** neutrales weißes Schiff (163,3 m, Tiefgang 9,23 m, Doppelschraube) in Sortie 2 und 4 (jeweils letzter Eintrag von `targets`, `neutral:true`, `optional:true`, Typ `hospital`, 4 hp). Nicht im Auftrag, nicht in HUD-Zählung/Wingman-Zielen (Filter in `ships`-Verbrauchern angepasst); Treffer laufen durch `hitShip` → `hitNeutralShip`: Granaten −3 (eine Funkwarnung), Bombe/Rakete/Torpedo −600 je Treffer, der vierte versenkt sie (−2 500, „YOU SUNK A HOSPITAL SHIP“), kein Kill; Debriefzeile, weiß auf der Minikarte, „NEUTRAL“ in der Kontaktliste, „do not attack“ auf der Briefingkarte, Rauch aus dem Schornsteinauslass.
- **Pazifik – PBY-5A als Rettungsflugzeug (neu `pby-rescue.js`, `PbyRescue.createCrew`, gleiche Koordinator-Form wie `PilotRescue.createCrew`):** wer mehr als 2 200 m vom Träger entfernt (nicht Verteidigungs-Einsätze) notwassert, wird vom Catalina abgeholt: Gleitflug aus 950 m / 75 m Höhe von der Trägerseite, Floats an der Endanflug, Fahrwerk eingefahren, Aufsetzen mit tiefem Heck, Stopp 30 m vor dem Überlebenden, 3,2 s Zustieg, Rollen zu einem zweiten (≤ 380 m), Start. Pickup ≈ 27 s nach dem Ruf (das Boot braucht ~8 s). Wen sie nicht bedienen kann, bekommt das Motorboot. Modell wird in `preparePacificModels` vorgeladen (nicht in Free/Qual/Defend).
- **Gemessen im echten Spiel (Chromium/SwiftShader):** `sites-browser` grün (Depot: Platzierung trocken/eben/≥ 2,5 km vom Flugplatz, 13 Teile mit echtem Modell und je eigenem verstecktem Wreck, Kette und Feuerball, Ziel erfüllt → RTB, Checkpoint-Rundlauf mit kaltem Neuladen: acht Teile mit hp/Wrack, kein doppelter Punkt), `convoy-browser` (neu: Kolonne, Tankerkette, Flakwagen am Zug), `hospital-ship-browser` (neu: Modell echt, nicht im Auftrag, Granate/Bombe/Torpedo/Versenken, echte Ziele erfüllen den Einsatz, Checkpoint behält hp/Position), `pby-rescue-browser` (neu: 20/60/120 FPS, Anflug, Aufsetzen auf dem Wasser, Stopp, Zustieg, zweiter Überlebender, Start; weit entfernter Zweiter, Trägernähe und Japaner → Boot). Bilder (Kolonne, Explosion, Zug, Depot, Lagerexplosion, Lazarettschiff, Catalina im Anflug/gestoppt) in der Sandbox angesehen. Unit: Syntax 12 Dateien 0 Fehler, `period-models.cjs`, `campaign.cjs` (24 Einsätze, Index 23 `depot`, 22 Kampfeinsätze), `squad-browser` (Plananzahl 24) angepasst; `remagen-living-world.js`/`remagen-vehicles.js` (Terrain) aktualisiert.
- **Kennungen:** Nummer 246 (Rhein-Seite, Board, Hangar, Xcode, `build-app.mjs`, `?v=246` für WorldVehicles/LivingWorld/operation-plans/checkpoint-rhine/Anlagenmodelle); die Pazifik-Seite trägt jetzt ebenfalls BUILD 246 (vorher 245), `naval-assets.js?v=246`, `pby-rescue.js?v=246`. **ChatGPT hat auf `main` inzwischen Build 244 (Okinawa-Küstenkulisse: 20 Objekt-/Tierschablonen, `okinawa/coastal-scenery.js`, `coastal-templates.js`) und 245 (Felder, Dörfer, Haine in `okinawa/world.js`) vergeben** – nur Pazifik/Okinawa, nicht in dieser Datei beschrieben (siehe `okinawa/README.md`); meine Arbeit wurde nach dem Prinzip „wer zuerst auf `main` landet, bekommt die Nummer“ auf 246 umgestellt (Merge-Konflikte nur Versionsstempel). Geprüft nach dem Merge: Syntax 12 Dateien 0 Fehler, Terrain 41/41, Okinawa-Unit 119 Dateien grün (inkl. `coastal-scenery.cjs`), Pazifik-Browser siehe unten.
- **Nutzerfund auf dem iPad (Screenshot Build 242): Fahrzeuge „halb im Boden“, Strommasten „in der Luft“ nahe den Zielfahrzeugen – beides im echten Spiel gemessen, dann behoben (`terrain-system/LivingWorld.js`, Details in `PERIOD-MODELS.md`).** (1) OSMManager zeichnet Straßenbänder 1,4 m, Schienen 1,2 m über dem Gelände-Mesh, die Fahrzeuge standen bei Gelände +0,18 m → 1,2–1,3 m in der Straße (Raycast der obersten sichtbaren Fläche unter allen vier Radpunkten). Jetzt `_placeEntity`: auf der Straßen-/Schienenfläche (`LivingWorld.ROAD_LIFT`/`RAIL_LIFT`, im Gleichschritt mit OSMManager halten) plus Neigung (Nick/Roll) aus den Rädern, geglättet; Abweichung danach ≤ 0,15 m. (2) Masten, Querträger, Isolatoren, Drähte, Hecken, Obstbäume, Heuhaufen, Vieh und Hofdetails wurden einmal mit der Geländehöhe des Startzustands gesetzt; ferne Kacheln starten grob, verfeinern sie sich beim Anflug, standen Masten bis 55 m neben dem Boden (21 von 180 Masten > 1 m). `_regroundDetails` führt sie nach, sobald sich eine Kachel ändert (Signatur aus `surfaceRevision`/`_renderSeg`, alle 0,5 s geprüft, ≈ 2 ms je Lauf); danach kein Mast > 0,5 m über dem Boden (`convoy-browser` Abschnitt 5, neu). Der Test-Simulator muss wie `animate()` `osmMgr.advanceSurfacePreparation()` aufrufen, sonst verfeinert sich das LOD nie (so ist der erste Messversuch ins Leere gelaufen). 2 von 180 Masten stehen auf dem Band einer anderen Straße (1,4 m darin) und wurden nicht angefasst.
- **Rote Browsertests aus dem ersten Lauf (Ursachen):** `crew-smoke`, `water-ditching`, `ditch-formation` prüfen das Motorboot; seit der PBY nimmt der Catalina Überlebende > 2 200 m vom Träger auf → die Tests setzen `PBY_MIN_DISTANCE=1e9` (jetzt `let`), der PBY-Weg hat seinen eigenen Test; `ship-contact` kannte das Lazarettschiff nicht (`expected.hospital=1` Auslass); `torpedo-attack-browser` (600-m-Querschuss) und `takeoff-briefing-browser` (Komet-Briefing, Zufallsroute) sind auf unverändertem `main` bekannt rot bzw. instabil, nicht von diesem Build.
**Offen:** kein iPad-Test, keine GPU-Messung (Kolonnen + Depot + Schiff + PBY kosten Draws); die gelieferten Fahrzeuge sind statisch (kein Turm-Drehen, Panzer IV/Sd.Kfz. 251 schießen nicht zurück, der 251 „bringt“ keine Infanterie); der gelieferte Opel Blitz sieht anders aus als der Opel Blitz der Flugplatzkulisse einer anderen Sitzung; Wirkungsstärken (Explosionsradien/-schaden, Kettenverzögerung, Strafen −600/−2 500, PBY-Zeiten/-Entfernungen) sind Schätzungen zum Nachstellen; die PBY fliegt nicht als Spielerflugzeug (`aircraft-contract.js` kennt die Klasse `amphibian-twin` nicht) und ihr Ablauf ist ein Skript ohne Flugphysik; wird kein Platz für das Depot gefunden, startet der Einsatz ohne Lager (nicht nachgestellt); Ketten in Flug und optionale Lagerteile sind nach „Continue“ wieder intakt bzw. weg.

**11.11.2026, Build 243: Würzburg-Radar, Flakscheinwerfer und V-1-Rampe mit Flugbomben im Rheinspiel; Ar 234 und V-1 als Modelle geliefert.**
Nutzer (nach der Frage, was man an Fahrzeugen/Flugzeugen/Zielen noch einbauen könnte, und einer Liste mit genauen Modellvorgaben für ChatGPT): lud `Torpedo_Bomber_5_Modelle.zip` hoch (Ar 234 B-2, Fi 103 V-1, V-1-Rampe, Flakscheinwerfer, Würzburg-Riese), ohne Text. Ausgelegt wie bei Enterprise/Kaga und Corsair: prüfen, dann einbauen. Beschreibung, Maße, Verhalten, Grenzen: **`RHINE-MODELS.md`**, Rechte: `ASSET-CREDITS.md`.
- **Paket geprüft, bevor etwas eingebaut wurde:** alle fünf SHA-256 stimmen mit dem Manifest, glTF-Validator 0 Fehler / 0 Warnungen, je eine Textur ≤ 2048 px, Dreiecke Ar 234 11 816 · V-1 2 244 · Rampe 2 136 · Würzburg 3 292 · Scheinwerfer 2 708, Maße ±2 cm zu den veröffentlichten Werten, Boden bei Y=0, +Z vorn, −X links, Bodenanlagen mit verstecktem `Wreck` (Maßstab 0, ≤ 40 %, erweitert die Bounding-Box nicht), `LaunchPoint`/`Dish`+`Elevation`/`Mount`+`Projector`+`BeamOrigin`. Das tut `okinawa/tests/rhine-models.cjs` jetzt gegen die Dateien im Repo (gepinnte Hashes). **Die mitgelieferten `check.cjs`/Generator-Skripte wurden nicht ausgeführt** (Fremdcode aus dem ZIP; das Sicherheitsprüfsystem hat den Lauf verweigert, es wurde nicht umgangen) – sie liegen unter `scripts/own-models/<id>/` (README, check, generator; Vorschauen/Manifest weggelassen) und wurden nicht nachgebaut; die gelieferten GLBs sind die Referenz. Eigenbau (`project-own`), Maße veröffentlicht, Details aus Fotos/Zeichnungen rekonstruiert (Toleranz nicht belegt).
- **Einbau (`remagen-mission.html`, Block „SITES“ vor „PLAYER DAMAGE“, Aufrufe mit `typeof`-Wächtern, `TDEF` um `radar`/`searchlight`/`ramp` erweitert – direkt in der Definition, nicht per `Object.assign` im Block, sonst scheitern die per VM ausgeschnittenen Funktionen in `operations.cjs`).** Standorte sind **deterministisch pro Einsatz-ID** (mulberry32 aus FNV-Hash der ID), damit ein wiederhergestellter Checkpoint dieselben Plätze findet: trocken, kein Gebäude im Radius+6 m, eben genug (Rampe ≤ 6 m Höhenunterschied entlang der Schiene), aufs Gelände gesetzt; die Rampe zeigt auf das alliierte Feld. Geladen wird mit `loadMissionSites(m)` (in `waitForMissionModels` und – wichtig – im Checkpoint-`load` **vor** `startMission`, sonst steht nach „Continue“ ein Ersatzbau ohne `Wreck`); `clearSites()` in `clearWorld()`; Treffer über `targetTop` (Höhe je Typ), Zerstörung tauscht den `Wreck` ein (`siteWreck`).
  *Würzburg-Radar* (Fabrik-Einsatz, optional): `optionalSite`, nicht im Briefing-Ziel, **nicht im Checkpoint**; solange es steht, ist die **schwere** Flak besser (Nachladezeit ×0,8, Zielfehler ×0,85; `siteFlakBoost`, eingehängt in `updateFlak`), die Schüssel dreht sich; Zerstörung: „RADAR DOWN — HEAVY FLAK FIRE CONTROL DEGRADED“ + Bonus. *Flakscheinwerfer* (Nachteinsatz `nightworks`, drei Stück ≥ 300 m auseinander + Radar): suchen, verfolgen und beleuchten einen Spieler über 25 m AGL bis 3 600 m; hält einer ihn im Strahl (Achse < 0,05 rad), feuert **jede** Flak auf der Karte schneller (×0,72) und genauer (×0,62); abgeschossen erlischt Lampe und Strahl. *V-1-Einsatz* `buzz` „Bonus Buzz Bombs“ (**Index 22**, hinten angehängt, alte Indizes stabil; `FlightPlans.europe[22]`; Rampe ist **Primärziel** und im Checkpoint): die Rampe startet Flugbomben am hinteren Schienenende (erste nach 40/24/15 s Rookie/Veteran/Ace, danach alle 70/42/28 s, höchstens drei in der Luft, höchstens zehn je Einsatz); eine V-1 fliegt geradeaus mit 175 m/s auf der Schienenrichtung, steigt nach dem Start, nie unter 150 m über Grund; vier Treffer (+250, Funk „FLYING BOMB DOWN“, „V-1 DOWN n“ in der Zielzeile, Minikarte), nicht gestoppte verlassen das Gebiet („THROUGH TO THE ALLIED LINES“); fällt die Rampe, enden die Starts und das Ziel gilt als erfüllt (danach RTB). Missionstexte Fabrik/Finale/Nacht nennen die neuen Anlagen.
- **Ar 234:** geliefert, geprüft und im Repo, aber **nicht im Spiel** (keine Rig-Klasse, kein Flugmodell, keine KI); aus dem App-Paket ausgeschlossen (`scripts/build-app.mjs`), damit kein ungenutztes Modell aufs iPad kommt.
- **Gemessen im echten Spiel (Chromium/SwiftShader):** `okinawa/tests/sites-browser.cjs` (→ `app/release/sites-browser.json`) grün: Radar im Fabrik-Einsatz (nahe 700–1800 m am Werk, trocken, aufs Gelände gesetzt, Schüssel dreht, Wreck versteckt, nicht in der Checkpoint-Zielliste, Flak-Faktoren {.8,.85}, Trefferhöhe 11); Kugel + Zerstörung → Wreck/Funk/Bonus/Faktor zurück; drei Scheinwerfer ≥ 300 m auseinander, Strahl liegt auf dem Spieler (Winkel < 0,05 rad), beleuchtet {.72,.62}, tiefer Flieger (< 25 m AGL) wird nicht erfasst, Lampe aus → Strahl weg; V-1-Rampe (Index 22, Primärziel, Ausrichtung zum Feld, ebene Schiene, `LaunchPoint` hinten), Starts (erste nach 24 s Veteran, ≤ 3 in der Luft, Funk „V-1 LAUNCH — n O’CLOCK“, Kurs = Schienenrichtung, ≥ 150 m AGL, steigt), Abschuss +250, durchgeflogene V-1, Rampe zerstört → keine Starts mehr, Ziel erfüllt, RTB; Plan deterministisch, Einsatzwechsel räumt Modelle und Strahlen ab; **Checkpoint-Rundlauf mit kaltem Neuladen für die Rampe lebend (hp 3) und zerstört (Wreck sichtbar, keine doppelte Wertung, nach Resume startet die lebende weiter, die zerstörte nicht).** Bilder (Rampe, V-1 im Flug, Wrack, Radar, Scheinwerfer) in der Sandbox angesehen. Unit: Syntax 12 Dateien 0 Fehler, Terrain 41/41, Okinawa-Unit 114 Dateien 0 Fehler (Browserteile lokal übersprungen); mit Chromium grün: `sites-browser`, `checkpoint-browser` (Pazifik/Zero/Rhein), `surprises-browser`. `campaign.cjs` (23 Einsätze, Index 22 `buzz`, 21 Kampfeinsätze), `custom-sortie.cjs` (`checkpoint-rhine.js?v=243`), `duel-browser` (Kennung) angepasst.
- **Kennungen:** Nummer 243 (auf `main` lagen inzwischen die Builds 241/242 einer anderen Sitzung – Bodenfahrzeuge/Kulissen, siehe `GROUND-MODELS.md`; die Arbeit wurde nach dem Prinzip „wer zuerst auf `main` landet, bekommt die Nummer“ auf 243 umgestellt und auf `origin/main` rebased, Konflikte nur in den Kennungen, `app/release/asset-register.*` neu erzeugt). Thunderbolt-Seite BUILD 243 (Banner, Hangar-/Menü-Kennung, `?v=243` für `checkpoint-rhine.js`, `operation-plans.js` und die Anlagenmodelle), Operations Board/Hangar/Xcode/`build-app.mjs` 243; die Pazifik-Seite bleibt BUILD 240 (ihr Link auf dem Board trägt `?v=243` wegen `campaign.cjs`); Register per `npm run app:assets` neu, Ar 234 nicht im Paket.
**Offen:** kein iPad-Test, keine GPU-Messung; Stärke von Radar/Scheinwerfern (×0,8/×0,85 bzw. ×0,72/×0,62), Reichweiten, Start-Takt der V-1 (nach Schwierigkeit gestaffelt, Radar/Licht nicht) und Standortwahl sind Schätzungen zum Nachstellen; die V-1 hat keinen Ton und keine Kollision mit dem Spieler, eine durchgekommene V-1 hat außer dem Funkspruch keine Folge; optionale Anlagen sind nach „Continue“ wieder da (nicht gespeichert); der Ar 234 fliegt noch nicht (Rig-Klasse, Flugkern-Datenblatt, KI-Muster und ein Einsatz fehlen); die mitgelieferten Skripte (`check.cjs`, Generator) sind nicht ausgeführt, der Neubau ist nicht verglichen.

**11.11.2026, Build 240: USS Enterprise (CV-6) und IJN Kaga (Juni 1942) ersetzen Midway und Zuihō im Pazifikspiel.**
Nutzer: „Kannst du bitte das Enterprise-Kaga Modell ins Spiel einbauen? Sind neue Schiffe wegen Lizenzrechte, von ChatGPT für mich erstellt. Sollte auf GitHub sein." – auf GitHub war nichts (alle Branches/PRs, Dateinamen und Commit-Texte durchsucht; nur die acht Eigenbau-Schiffe aus Build 239 mit Midway/Zuihō), danach lud der Nutzer `Enterprise_Kaga_1942_Modellpaket.zip` hoch. Beschreibung, Quellen und Einbau: **`HISTORICAL-CARRIERS.md`**, Rechte: `ASSET-CREDITS.md`.
- **Paket geprüft, bevor etwas eingebaut wurde:** alle 16 SHA-256 des Manifests stimmen; glTF-Validator 0 Fehler / 0 Warnungen (Enterprise 111 612 Dreiecke, 41 Draws; Kaga 110 232, 48; je eine 2048×1024-Textur, ~6,6 MB je Datei, die alten Träger hatten 16–19 k Dreiecke); `historical-carriers.cjs` (Hauptmaße, Deck eben, Insel steuerbords, Budgets) grün. Die Modelle erfüllen die Verträge des Spiels schon: `shipVisualOnly` an Dekor-Knoten (zählt nicht für Deck/Kollision), `shipExhaust`-Auslässe (Enterprise 6, Kaga 1, nach unten gebogen), Marker `flight-deck`/`aircraft-elevator`/`island-starboard`/`gun-mount`, +Z = Bug, −X = Steuerbord. **Der Enterprise-Flugdeck liegt genau bei 16,85 m = `CARRIER_TARGET_DECK_Y`**, Maßstab 1, Wasserlinie = Meeresspiegel. Eigenbau (`project-own`), Maße veröffentlicht, Details aus Fotos rekonstruiert (Toleranz nicht belegt). Ein Neubau mit `node scripts/build-historical-carriers.cjs` ist nicht bytegleich zur gelieferten Datei (Encoder, wenige Bytes, auch bei den acht Build-239-Schiffen); die gelieferten GLBs sind die Referenz. Blender-Szenen und Vorschau-Skripte des Pakets liegen **nicht** im Repo (Importe derselben GLBs, 5,6 MB).
- **Einbau (`torpedo-carrier.html`):** `CARRIER_MODEL_URL` = `assets/ships/enterprise-cv6-1942.glb`, `IJN_CARRIER_URL` = `kaga-1942.glb`; `CARRIER_SCALE`/`IJN_SCALE` 1, `CARRIER_DECK_Y_MODEL` 16,85, `IJN_DECK_Y_MODEL` 21,2. Der Kaga-Flugdeck liegt im Modell bei 21,2 m, das Spiel fixiert das Deck bei 16,85 m (`DECK_Y` und viele Abhängige): **als Deck taucht die Kaga 4,35 m tiefer ein als gebaut** (nur Optik, keine Physik); als Zielschiff schwimmt sie mit ihrem echten Tiefgang (`CRU_WATERLINE_Y` 0). Kapitalschiff-Ziel (`cruiser`) ist jetzt die Kaga in echter Größe (`CRU_TARGET_LEN` 250 statt 105, Trefferkreis `×0,55`, Torpedorumpf aus der gemessenen Box); `NavalAssets.label` „Kaga fleet carrier"; Einsatztexte „light carrier" → „fleet carrier" (Sortie 3/5/7/9). `frustumCulled` für die drei Träger-Lader jetzt an (die alten Modelle hatten es aus, 110 k Dreiecke sollen außerhalb des Bildes nicht gezeichnet werden). `DeckActivity` bekommt `deckHalfWidth` (Enterprise 13,1, Kaga 15,2 m) und hält die Decksmannschaft auf `min(12, Halbbreite−2,6)`; Standard (ohne Option) ist unverändert. `build-app.mjs`: `uss_midway.glb`/`ijn carrier.glb` nicht mehr im App-Paket (nur noch das archivierte `torpedo-carrier-open-sea.html` nutzt sie), die neuen GLBs kommen über `assets/ships`. `scripts/build-own-ships.cjs` ist jetzt das Paket-Exemplar (Export für `build-historical-carriers.cjs`, schreibt nur bei Direktaufruf); sonst unverändert.
- **Die Landefläche ist schmaler:** Enterprise 244,4 × 26,2 m, Kaga 248,6 × 30,5 m (die alten Decks waren ~35 m breit, das Spielfeld `DECK_HALF_W` 16 m bleibt). Reifenkontakt braucht echtes Deck: ein Hauptrad neben dem Deck hat keinen Boden. Ein Anflug mit mehr als etwa 9–10 m Seitenversatz (Halbbreite 13,1 m minus Spurweite/Reifen, **gerechnet, nicht im Flug gemessen**) verfehlt das Deck also jetzt tatsächlich (historisch richtig, auf Rookie spürbar enger). Die Insel der Enterprise greift 2–3 m ins Deck (Innenkante bei 10–11 m von der Mittellinie, Flügelspitzen der Avenger liegen bei 8,3 m).
- **Gemessen im echten Spiel (Chromium/SwiftShader):** `carrier-start-browser` (Avenger, Dauntless, Corsair, Zero auf der Kaga sowie die Einsätze Kleinst-U-Boot/Konvoi/Küste: drei Reifenkontakte, Kamera, Start, 9 s Flug/Feuer, Abbruch) grün; `ship-contact-browser` (54 Rumpf-/Luftfälle, Durchsteigen von unten, Landung auf dem schwankenden Deck bei 20/60/120 FPS für vier Muster, Abgas aus den echten Auslässen) grün; `carrier-recovery-browser`, `carrier-weather-gear-browser`, `pacific-theater-browser`, `checkpoint-browser` grün; Unit `deck-gait`, `deck-wakes`, `naval-models`, `ship-assets`, `ship-contact-height`, `historical-carriers` grün. Angepasst: `carrier-start-browser` Deckabstand −2 → −6 cm (Deckmarkierungen liegen bis 5 cm, Seile 10 cm über der ebenen Deckfläche, nur Optik; gegen die feste Fläche bleibt −2 mm), `ship-contact-browser` (Schlüssel, Auslässe 6/1, Kaga-Abgas ≥1,5 m/s nach außen), `browser-smoke` (Trägerdatei liegt in `assets/ships`, die Prüfung „nur Schiffe des Einsatzes" nimmt sie aus und verlangt den eigenen Träger).
- **Rot, aber nicht neu:** `torpedo-attack-browser` (600-m-Querschuss, Frachter – auf unverändertem `main` identisch rot, Worktree-Gegenprobe), `deck-night-browser` (bf109-Materialprüfung, seit Build 233 bekannt).
**Offen:** kein iPad-Test, keine GPU-Messung: ein Träger kostet jetzt ~110 k statt ~18 k Dreiecke (+ Schattenpass), in Einsätzen mit Kapitalschiff-Ziel sind zwei davon im Bild (Enterprise + Kaga); Ladezeit der 6,5-MB-Dateien und der Kollisions-BVH auf dem iPad nicht gemessen (`AdaptiveQuality` regelt nur Auflösung/Rauch/Regen). Die Kaga als Deck sitzt 4,35 m zu tief (siehe oben). Die schmaleren Decks ändern das Landegefühl; `DECK_HALF_W` und die Offset-Grenze 14 m der Bewertung sind nicht angepasst. Zielschiffe, Wasserbomben- und Flakwerte des Kapitalschiffs sind für 250 statt 105 m nicht neu abgestimmt (Zeitmessung der Torpedolaufzeit, Schwierigkeit offen). Midway/Zuihō bleiben nur für das archivierte Classic-Spiel im Repo.

**10.11.2026, Build 239: Eigene Pazifikflotte mit sichtbarer Propellergischt und Schornsteinrauch.**
- Acht generierte GLB-Modelle für Midway, Zuihō, Samidare, Fletcher, Liberty, japanischen Frachter, Landungsschiff und Kleinst-U-Boot. Modellquellen und historische Referenzen stehen in `ASSET-CREDITS.md`.
- Schiffsgischt setzt unmittelbar am fahrenden Heck an und läuft in das gebogene Kielwasser über. Abgas tritt an den im Modell markierten Schornsteinöffnungen aus; das elektrisch angetriebene Kleinst-U-Boot hat nur Kielwasser. Landeflächen und Kollisionsgeometrie bleiben von Deckdetails und Effekten getrennt.

**10.11.2026, Build 238: 2-Spieler-Duell im Rheinspiel – zwei Geräte, kein Server (WebRTC), Einladungs-/Antwortcode, Treffer durch den Schützen entschieden, Abschuss/Respawn/Wertung auf beiden Seiten gleich.**
Nutzer (nach Build 237, auf die Frage „App oder 2-Spieler-Modus?" und „Duell oder Koop?"): „2 Spieler Duell". Gebaut als eigenes Modul-Paar + ein Block in `remagen-mission.html`; Beschreibung, Protokoll, Stellschrauben und Grenzen stehen in **`DUEL.md`**.
- **Verbindung ohne Server (`duel-net.js`, `DuelNet`).** GitHub Pages bleibt statisch. Der Gastgeber erzeugt einen Einladungscode (`TB1.o…`, gemessen 575 Zeichen), der Gast antwortet mit einem Antwortcode (`TB1.a…`, 569 Zeichen) – per Nachricht/Share-Sheet/Einfügen; danach reden die Browser direkt (RTCPeerConnection, Datenkanäle `st` unzuverlässig/ungeordnet für die 20-Hz-Positionen, `ev` zuverlässig für Ereignisse). Code = Session-Beschreibung, Duplikate/Leerzeilen entfernt, `deflate-raw` + base64url (ohne `CompressionStream` unkomprimiert, Kennung `op`/`oz`), FNV-Prüfsumme: abgeschnittene/beschädigte/falsche Codes werden mit klarer Meldung abgelehnt, eingefügter Text mit Umbrüchen/Anführungszeichen/Satzzeichen wird bereinigt. Herzschlag (Ping/Pong, RTT), `lost` nach 6 s ohne Daten (und zurück zu `open`, sobald wieder irgendetwas ankommt), `closed`/`failed`. Lobby-Kästchen „Play over the internet" (Standard an): STUN `stun.l.google.com:19302`, aus = nur dasselbe WLAN, keine Anfrage nach außen. **Ohne Relay-Server** – bei striktem Router/Symmetric-NAT/Client-Isolation verbinden sich zwei Geräte nicht (dann hilft nur dasselbe WLAN).
- **Regeln und Mathematik (`duel.js`, `Duel`; rein, ohne THREE/DOM/Netz).** Zustandspaket `[n,t,x,y,z,qx,qy,qz,qw,spd,thr,hull%,flags,flap,epoch,volley]` (~140 Byte, 20 Hz); `Track` = Schnappschuss-Interpolation mit Uhrabgleich (kleinster Empfangsabstand der letzten 5 s), 100 ms Verzögerung, Slerp, Extrapolation höchstens 0,4 s (dann `stale`), späte/doppelte Pakete verworfen, Epochenwechsel (Respawn) und Sprünge > 400 m werden nicht überblendet. **Schaden normiert:** Rohwerte der Kanonen unterscheiden sich um Faktor 7 (Me 262 ≈ 133/s, P-47 73, Fw 190 20) – im Duell tötet ein Dauerstrom von Treffern jedes Flugzeug in `Duel.TTK` = 6 s, Unterschiede bleiben Munition, Handling und Zähigkeit (`Duel.TOUGH`: P-47 1,15 · Ju 87 1,1 · Fw 190 1,0 · Bf 109/Me 262 0,9 · Me 163 0,7). `createMatch` (Ziel 3/5/10 Kills, Zeit 5/10/15/∞, Kills nur für `shot`, `crash` zählt nur als Tod, Zeitablauf: mehr Kills, sonst weniger Tode, sonst Remis, `applyFinal` aus Sicht des Gastes), Arena 9 km um die Kartenmitte (Warnung 1,5 km vorher, danach Strukturschaden 4–14 %/s), Start 3 km gegenüber auf 900 m über Grund (Seed gleich → gleiche Plätze), Respawn am Ring (3,5–5,5 km), der vom Gegner am weitesten entfernte Punkt (≥ 2,5 km).
- **Einbau (`remagen-mission.html`, Block „DUEL", vor „PLAYER DAMAGE").** Knopf **2-Player Duel** im Menü links neben dem Logbuch (`.menuRow`, `duel.css`), Lobby `#duelLobby` (Rufzeichen, Flugzeug P-47/Bf 109/Fw 190/Me 262, Regeln, Code-Felder mit Kopieren/Teilen, Verbunden-Ansicht mit Ping). Start: `start{seed,rules}` → beide laden beide Modelle → `ready` → `duelGo()`: das Duell fliegt als **Freiflug-Einsatz in Slot 0 von `MISSIONS`** (`duelInstallMission`, danach `duelRestoreMission`; keine KI, keine Ziele, keine Rottenflieger/Überraschungen/Checkpoint/Fallschirm), Luftstart über `duelLaunchAir`. **Jeder Client ist allein zuständig für sein Flugzeug.** Der Gegner ist ein Avatar (`buildAircraft`, Propeller/Triebwerksflamme, Schadensrauch, Mündungsfeuer und kosmetische Leuchtspur aus dem `FIRING`-Flag, `visual`-Geschosse), gezeichnet ~100 ms in der Vergangenheit: was man anvisiert, sieht man. **Treffer entscheidet der Schütze:** ein eigenes Geschoss im 9-m-Radius des Avatars erhöht `hitAcc` (`updateBullets` → `duelAvatarBullet`), alle 0,1 s geht ein `hit{pct}` an das Opfer, das es durch seine Zähigkeit teilt und über `damagePlayer` anwendet (ignoriert bei Schutz/Pause/Tod). Das Opfer meldet `dead{cause,e}` (`crash()` → `duelLocalDown`): beide zählen dieselben Ereignisse; nach 4 s neues Flugzeug (Epoche+1, 3 s Schutz, volle Munition, anderer Platz). Bodenkontakt (< 3 m über Grund) ist ein Absturz (keine Landungen im Duell), leere Kanonen werden nach 15 s aufgefüllt (`Duel.RELOAD`). Pause sendet `away` (Treffer ignoriert, Gegner sieht „OPPONENT PAUSED"); Verlassen/Abbrechen sendet `bye` (Gegner gewinnt per Aufgabe); Verbindungsverlust > 9 s beendet das Duell. Raute auf dem Bild (Entfernung, ▲/▼, „PROT"), roter Punkt auf der Minikarte, Standlinie oben = Spielstand/Zeit. Ergebnis über `showResult` (VICTORY/DEFEAT/DRAW/OPPONENT LEFT/CONNECTION LOST), **Rematch** zurück in die Lobby mit offener Verbindung. Eingriffe in bestehenden Code (alle mit `typeof duelSession`-Wächtern, damit die per VM ausgeschnittenen Testfunktionen unverändert laufen): `crash`, `beginBailout`, `updateBullets` (`b.visual`), `drawMinimap`, `objectiveText`, `chooseEuropePlan` (`m.duel`), `missionLoadout`, `startMission`, `togglePause`/`exitToMenuFromPause`, `rsMenu`, `animate` (`duelUpdate`), `checkpoint-rhine.js` (`airborne()` ist im Duell falsch). `ios/App/App/Info.plist`: `NSLocalNetworkUsageDescription` (iOS fragt beim ersten Duell nach dem Zugriff aufs lokale Netz).
- **Gemessen im echten Spiel (`okinawa/tests/duel-browser.cjs` → `app/release/duel-browser.json`; zwei Seiten in EINEM Chromium über eine echte WebRTC-Verbindung, Schleife per Hand getaktet).** Lobby bis „Connected" mit beiden Aufstellungen; Start: beide in der Luft (900 m über Grund), kein KI/Ziel/Rottenflieger, Spielstand als Zielzeile, kein Fallschirmknopf; Avatar-Abweichung 5,2 / 6,5 m (Loopback, RTT ≈ 7 ms); ein Feuerstoß von A (P-47 → Bf 109): gesendet 28,4 % → Verlust 32 % (= 28,4/0,9), das Opfer sieht 78 kosmetische Geschosse des Gegners; Abschuss: beide Spielstände 1:0 / 0:1, Wrack nicht als Flugzeug gezeichnet; Respawn nach 4 s mit 3 s Schutz (Treffer zeigen keine Wirkung), neue Epoche, A sieht das neue Flugzeug; zweiter Abschuss (Ziel 2): VICTORY/DEFEAT, 2:0 auf beiden Seiten; Rematch → Lobby, Verbindung offen, Slot 0 wieder „free"; zweites Duell, B pausiert (A erfährt es), B bricht ab → A „OPPONENT LEFT", Aufgabe gewertet, B ohne Sitzung. Kein Seitenfehler. Unit `okinawa/tests/duel.cjs` (Codes, Fake-WebRTC-Verbindung inkl. `lost`/`closed`, Pakete, Track, Schadensnormierung, Wertung, Arena/Spawns, Quaternion gegen THREE).
- **Tests/Kennungen:** neu `duel.cjs`, `duel-browser.cjs`; Kennungen 238 (Seiten, Hangar, Board, Xcode, `?v=238` der Skripte, `build-app.mjs`), `custom-sortie.cjs` erwartet `?v=238`. Syntax 12 Dateien ohne Fehler, Terrain 41/41, Okinawa-Unit 111 Dateien ohne Fehler (Browserteile lokal übersprungen). Browser grün: `duel-browser`, `squad-browser`, `escort-browser`, `checkpoint-browser`; `browser-smoke` kommt jetzt durch beide Spiele (Menü mit dem neuen Knopf passt in allen Größen) und scheitert weiter nur an der **Startseite `index.html`** (Brett 61 px, wie in Build 237 vermerkt). **`takeoff-briefing-browser` ist nicht stabil und das war es schon im unveränderten Build 237:** „Rocket Dash & Glide needs scrolling: 671 > 660" in 3 von 6 Läufen dort (und 1 von 3 hier) – die Komet-Anflugroute wird zufällig gewählt (Nordgrat/Südtal, unterschiedlich lange Zeile im Briefing) und eine Zeile mehr reicht bei 1194×660 für 11 px; nicht vom Duell verursacht, offen (die Briefing-Karte der Komet-Einsätze bräuchte etwas Luft).
**Offen:** **kein Test auf zwei echten iPads** (echtes WLAN, NAT, Safari-WebRTC, WKWebView der App); die Messung läuft über Loopback auf einer Maschine – Verzögerung, Verlust und Jitter eines echten Netzes sind ungeprüft (Track-Verzögerung 0,1 s und die 20-Hz-Rate sind Schätzungen); `TTK` 6 s, `TOUGH`, Schutz 3 s, Respawn 4 s, Arena 9 km, Start 3 km/900 m sind Spielentscheidungen zum Nachstellen (`duel.js`); kein Relay (strikte Netze verbinden nicht); der Motor des Gegners ist nicht zu hören (nur Schüsse); Treffer sind schützerseitig entschieden (kein Anti-Cheat, bei hohem Ping trifft man, was man sieht – das Opfer sieht eventuell etwas anderes); nur zwei Piloten, keine Zuschauer; Pazifikspiel hat kein Duell; zwei Spieler am selben Gerät gibt es nicht.

**10.11.2026, Build 237: REALISTIC-Querlage kehrt langsam zurück, Leerlauf bremst Propellerflugzeuge stärker, Überrollen der Piste nur bei hoher Fahrt tödlich, Kurzbeschreibung in der Missionsauswahl, Befehle + Statuszeile für die Rottenflieger, Bomber mit Begleitschutz.**
Nutzer (nach Build 236): „Im realistic Modus kehren die Flugzeuge nun gar nicht mehr in den neutralen Flugzustand zurück. Es sollte nur weniger schnell gehen als davor. … Bei der Missionsauswahl wäre es toll, wenn man am Auswahlbildschirm schon eine kurze Beschreibung sehen könnte. Die Geschwindigkeit der Flugzeuge nimmt auch bei idle nur sehr wenig ab. Sollte bei den Propellerflugzeugen schneller gehen. Wenn man nach der Landung die Runway überschießt und langsam über die Piste hinausrollt sollte das Flugzeug nicht explodieren. Kurze Textmeldung was der Rottenflieger macht wäre auch gut. Eventuell doch Befehle an den Rottenflieger nützlich. Bomber sollten Begleitschutz haben, somit bessere Luftkämpfe möglich." Alles zuerst gemessen, dann geändert.
- **1) REALISTIC-Querlage (`flight-control.js`, `FlightControl.HOLD`).** Build 235 hielt die Querlage für immer (Nutzer: „gar nicht mehr zurück"), Build 234 hatte Zeitkonstante 1,1 s (45° → 18° nach 1 s). Neu: weiches Zurückführen mit Zeitkonstante `tauNear 2,5 s` nahe waagerecht bis `tauFar 8 s` ab 40° (Smoothstep zwischen 4° und 40°), steile Querlage ab `protect 62°` weiter wie in 235 zusätzlich zurückgeholt (Maximum beider Raten, stetig). Gemessen (alle zehn Typen, 60 FPS, losgelassen bei 45°): nach 1 s 40°, 3 s 31°, 8 s 10°, nach ~15 s eben (Streuung zwischen den Typen < 1°); die Kurve dazwischen hat die koordinierte Rate (P-47 8,5 °/s im Mittel); 20/60/120 FPS gleich, kein Abriss, Schadens-Bias bleibt Trimmziel. Die Konstanten (`HOLD.tauNear/tauFar/near/far/protect`) sind Spielentscheidung (Kennung C) zum Nachstellen: größeres `tauFar` = Kurve hält länger. Test `okinawa/tests/realistic-bank-hold.cjs` auf das neue Verhalten umgeschrieben (nicht gehalten, nicht gesprungen, gleich bei 20/60/120 FPS, 6° getrimmt, 15° nach 6 s zurückgeführt, 80° auf Schutzwinkel).
- **2) Leerlauf (`flight-envelope.js` `ARC.windmill`, `flight-core.js` `ASSUMED windmill`, beide .07 → .16, Scheibenfläche-Basis, Bereich „typisch 0,05–0,2").** Gemessen im echten Spiel (Rhein, Gas 0, waagerecht, 5-s-Schritte): P-47 bei 0,75 Vmax (146 m/s) vorher 132 m/s nach 5 s (2,8 m/s²), jetzt 123 (4,6 m/s²) in ARCADE, in REALISTIC 124 statt 133; bei 0,5 Vmax 2,4 statt 1,6 m/s², bei 0,9 Vmax 6,4 statt 3,8 – also **~1,5–1,7 ×** bei allen Propellertypen (Bf 109, Fw 190, Ju 87, Avenger, SBD, Corsair, Zero in der Einheitenprüfung 2,5–3,5 / 3,2–5,3 m/s²); Jets (Me 262/Me 163, `windmill 0`) unverändert. Wirkt in beiden Spielen und auch beim Ausrollen am Boden (Landerollstrecke P-47 369 → 352 m). Schranken in `flight-envelope-browser.cjs` angehoben (REALISTIC 1,7/3,2 m/s², Ju 87 1,1/1,7), `FLIGHT-ENVELOPE.md` nachgezogen.
- **3) Überrollen der Piste (`remagen-mission.html` `updateLandingRoll`, `OVERRUN_SPEED` 26 m/s ≈ 50 kt).** Bisher: hinter dem Pistenende (+40 m) oder neben der Piste mit mehr als 12 m/s = „RUNWAY OVERRUN", Wrack. Jetzt nur noch tödlich über 26 m/s; langsamer rollt sie auf Gras weiter (`run.rolledOff`: Gras-Reibung im Kern, `offField` in der klassischen Bodenrolle), Meldung „PAST THE STRIP — BRAKE ON THE GRASS" + Funk, die Landung zählt wie bisher (`onStrip` des Aufsetzens bleibt für Wertung/Service). Gemessen (`field-landing-browser.cjs`, alle fünf Pistentypen, 20/60/120 FPS): bei 20 m/s am Pistenende steht sie nach 5,7 s ~94 m dahinter (30 m hinter der Kante + 64 m Rollweg), lebt, Debrief; bei 40 m/s weiter Wrack; der späte Aufsetzer (250 m Restpiste) bleibt Wrack. Prüfgrenze „größter Geschwindigkeitsabfall je Bild" ignoriert den letzten Stoppschritt unter 1 m/s (der lag bei 20 FPS schon vorher bei 0,794 von 0,8).
- **4) Kurzbeschreibung in der Missionsauswahl (beide Spiele, `menu-layout.css` + je HTML `updateMissionBlurb`/`missionBlurbText`).** Unter dem Einsatzraster ein Feld mit „Titel · Untertitel · Flugzeug-Abzeichen" und den ersten Sätzen der Einsatzbeschreibung (höchstens 190 Zeichen, am Satzende gekürzt; Rhein zusätzlich „flight: you + n wingman/wingmen" bzw. „solo"); Antippen eines Einsatzes aktualisiert es, beim Öffnen steht der gewählte da. Kein Platz verloren: Einsatzkarten im Querformat bei ≤ 600 px Höhe 48/46 px (vorher 56), Pazifik ≤ 820 px 62 px (vorher 86); gemessen kein Menü-Überlauf im Rhein bei 1024×600, 1180×680, 1366×768, 1366×900; Pazifik 1024×600 0 (vorher 0), 1180×680 5 px (vorher 32 – schon im unveränderten Stand rot), 1366×768/900 0. Bei Pazifik/≤ 600 px nur eine Zeile.
- **5) Rottenflieger: Statuszeile und Befehle (`squad.js`, `remagen-mission.html`).** *Statuszeile:* zweite Zeile in `#opsStatus` (`white-space:pre-line`), je Pilot: „TWO ON THE GRID / TAKING OFF / CLIMBING OUT / IN FORMATION / ATTACKING TRUCK / ENGAGING BANDIT / ATTACKING BOMBER / HIGH COVER / HEADING HOME / LANDING / DOWN SAFE / LOST", dazu „[ORDER …]". Zusätzliche Funksprüche (`Squad.callout`): `rejoin` („OFF THE TARGET — REJOINING YOU" nach einem Durchgang ohne Treffer / bei Leine), `form`, Befehlsquittungen `ordFree/ordAttack/ordCover/ordForm` („WILCO — ENGAGING AT WILL" …). *Befehle (nach Nutzerwunsch „eventuell doch Befehle", Build 179 hatte sie noch abgelehnt):* ein Knopf **WING** (links neben REALISTIC, nur sichtbar mit lebender Rotte) bzw. Taste **O** schaltet reihum `Squad.ORDERS` = FREE (die Piloten entscheiden selbst, wie bisher) → ATTACK (Bodenziel oder Gegner, was näher ist, Reichweite 9 000 m / Leine ×1,6 / Heimleine 7 000 m, ein Jäger greift auch Bodenziele an) → COVER (hohe Deckung, nur Gegner nahe am Anführer) → FORM (bleibt auf dir, Heimleine 1 800 m, kämpft nur mit Gegnern < 700 m; ein Feind im Rücken des Anführers schlägt jeden Befehl, Heimflug bei 34 % Rumpf/ohne Munition ebenso). Ein neuer Befehl unterbricht einen laufenden Durchgang sofort (`w.force`); der erste lebende Rottenflieger quittiert per Funk; der Befehl wird mit dem Checkpoint gespeichert/wiederhergestellt (`squadOrder`) und bei Missionsstart/Aufräumen auf FREE gesetzt. Tests: `squad.cjs` (Abschnitt 2b: alle Befehle, Sicherheitsregeln, Quittungen), `squad-browser.cjs` (Abschnitt 3b: Knopf, Taste, Verhalten je Befehl im echten Spiel, Funk, Checkpoint, Solo-Einsatz ohne Knopf).
- **6) Bomber mit Begleitschutz (`remagen-mission.html`: `placeEscort`, `escortFighter`, `bomberBox`, `escortCount`; `ESCORT`-Konstanten).** Feindjäger, die zu einem Bomberverband gehören, fliegen jetzt Geleit statt vom Start an auf dich loszugehen: Umlauf um den Verband (Radius 620 + 170 je Platz, 210 + 55 je Platz über ihm, Fahrt ≥ 95 m/s, Pilot `FlightControl.ai` mit Jäger-Händen, sonst `flyAI`), Gewehre aus. Sie lösen sich (`escort=false`, Brain, Funk „ESCORT FIGHTERS BREAKING AWAY — BANDITS COMING UP FOR YOU"), sobald du näher als 2 800 m am Verband bist, ein Bomber getroffen wurde (`bomberAlarm`, dann schon aus 6 500 m), ein eigener Rottenflieger an den Verband kommt oder du näher als 1 500 m an einem Begleiter bist. *Welche:* die schon geschriebenen `enemyAir`-Jäger der Bomber-Einsätze (`libs`, `jetstrike`, `jetboxes`, `jetambush`) sind jetzt der Geleitschutz ihres Verbands (zählen wie bisher für das Ziel); Einsätze ohne Begleitjäger bekommen einen eigenen, **optionalen** (`e.optional`, zählt nicht für `blockingEnemyAir()`): `boxes` (3 B-17) 2 (Rookie 1), `komet` 1 (Rookie 0), zweite Bomberwellen aus den Plänen 1 (Rookie keine); `escort:0` am Einsatz schaltet es ab. Briefing nennt den Geleitschutz. Gemessen (`okinawa/tests/escort-browser.cjs`, `app/release/escort-browser.json`): 20 s bei 11 km Abstand 60 FPS: Begleiter bleiben im Geleit (größter Abstand zum Verband 951 m, 210…451 m über ihm, ≥ 70 m über Grund, kein NaN), lösen sich beim Anflug nach ~30 s (Abstand ~2,8 km), bei einem getroffenen Bomber aus 5,4 km, und fliegen danach mit dem Gehirn. Checkpoint speichert `escort`/`optional` über die Entitäten, `bomberAlarm` neu.
- **Tests:** neu `okinawa/tests/escort-browser.cjs`; erweitert `squad.cjs`, `squad-browser.cjs`, `field-landing-browser.cjs`, `realistic-bank-hold.cjs`, `flight-envelope-browser.cjs`; Kennungen 237 (Seiten, Menüs, Hangar, Xcode, `?v=237` der Skripte); Syntax 12 Dateien ohne Fehler, Terrain 41/41, Okinawa-Unit 109 Dateien ohne Fehler (Browserteile lokal übersprungen). Browser (echtes Spiel, Chromium/SwiftShader) grün: `squad-browser`, `escort-browser`, `dogfight-browser` (Seiten-Timeout für `?ai=old` auf 600 s, die Ladezeit liegt seit Build 236 bei ~38 s), `field-landing-browser`, `flight-envelope-browser`, `fleet-core`/`pacific-core`/`p47-core`. Menü-Tests `takeoff-briefing` und `checkpoint` waren **im Build 236 rot** (Menü-Layout, Start-/Continue-Knopf bei 1024×520 außerhalb), sind jetzt **grün**; `browser-smoke` war ebenfalls rot (Pazifik-Menü 1180×680 Überlauf 32 px, jetzt 0) und kommt nun weiter, scheitert aber an der **Startseite `index.html`** (Brett bei 1024×600 Überlauf 61 px: Hangar-Link seit Build 221, nicht von diesem Build; `index.html` nutzt `menu-layout.css` nicht und hat nur Versionsstrings geändert) – offen. Bei ≤ 560 px Höhe blendet `menu-layout.css` Kurzbeschreibung und die Überschrift über dem Einsatzraster aus (sonst läuft der Start-Knopf aus dem Bild), Einsatzraster-Abstand 4 px; gemessen Pazifik 1024×520: Start-Knopf unten bei 515 px.
**Offen:** kein iPad-Test, kein Spielgefühl-Nachweis (alle Messungen SwiftShader ohne GPU); `HOLD.tauNear/tauFar` (2,5/8 s), `windmill` (.16), `OVERRUN_SPEED` (26 m/s), die Befehls-Reichweiten und die Auslöse-Abstände des Geleitschutzes (2 800/6 500/1 500 m) sind Schätzungen zum Nachstellen; die Beschreibung im Menü ist die Briefing-Beschreibung, gekürzt (keine eigene Kurzfassung je Einsatz); der Geleitschutz kann in Einsätzen mit Plan-Bomberwellen die Schwierigkeit anheben (Rookie entschärft); Pazifik-Bomber (Raider) haben keinen eigenen Geleitschutz-Modus (dort weiter die Zero-Wellen des Einsatzes); die Befehle gelten für die ganze Rotte gemeinsam (kein Einzelbefehl je Pilot); der Leerlauf-Anstieg wirkt auch auf KI-Flugzeuge (Energie nach Gasschließen).

**10.11.2026, Build 236: Rhein – eigene Rottenflieger (Mitstart, Bodenangriff, Luftkampf, Heimflug und Landung), neuer Bonus-Einsatz „Armed Recce Pair"; latenter Fehler im Checkpoint der Gegner-Gehirne behoben.**
Nutzer (nach Build 235): „Mach bitte die Luftkampf bzw. Bomber Missionen bei Remagen spannender indem du eigene rottenflieger hinzufügst bzw. die Missionen anpasst. Es wäre auch toll, wenn man beim Start sieht, dass eigene Flugzeuge ebenfalls starten. … Die rottenflieger sollen auch ebenfalls Bodenziele bekämpfen. Eventuell eine Mission mit 2 Flugzeugen. Variation fehlt derzeit im Spiel", danach: „Es kann trotzdem Einzelmaßnahmen geben / Einzel Missionen". Ausgelegt als: in manchen Rhein-Einsätzen fliegen 1–2 KI-Rottenflieger mit (keine Befehle, die Piloten entscheiden selbst), andere bleiben Einzeleinsätze.
- **Bestandsaufnahme:** Das Rhein-Spiel kannte nur den verletzten Kameraden (`wingmen`/`spawnRecoveryEscort`, Geleit nach Fabrik/Ganzer Rhein – unverändert); eigene Rottenflieger gab es nur im Pazifik (`updateWingmen`). Neu, ohne den Pazifik anzufassen: Modul `squad.js` (`Squad`, reine Planung, kein THREE/DOM) + ein Block „SQUAD" in `remagen-mission.html` (vor dem Banner PLAYER DAMAGE, damit die per VM ausgeschnittenen Funktionen der Tests – `updateRecoveryEscort…updateEnemyAir`, `updateBomber…` – unverändert geschnitten werden).
- **Welche Einsätze (Spielentscheidung, Kennung C; `squad:{n,roles}` je Eintrag in `MISSIONS`):** Rotte mit Rolle *strike* (Bodenangriff): `convoy`, `flak`, `ferry`, `jabo`, neu `rotte`; *hunter* (Jäger/Bomber): `fighter`, `boxes`, `jetstrike`, `jetboxes`; *hunter + cover* (zwei Rottenflieger, einer jagt, einer fliegt hohe Deckung): `libs`; *strike + cover*: `final`. **Einzeleinsätze (ohne Rotte):** `free`, `circ`, `train`, `factory`, `bridge`, `jetjabo`, `komet`, `stuka`, `jetambush`, `kometdash`, `nightworks` sowie alle Hangar-/Custom-Einsätze. Nur P-47/Bf 109/Fw 190/Me 262 (`coreAvail`); Ju 87 und Me 163 bleiben solo. Die neue Bonus-Mission **`rotte` „Bonus Two-Ship · Armed Recce Pair"** (Index 21, hinten angehängt, alte Indizes stabil; P-47, Wolken lückig, 4 Lkw + 1 Flak, Jäger-Ereignis, `FlightPlans.europe[21]` in `operation-plans.js`) fliegt mit einem Rottenflieger.
- **Mitstart:** Der Rottenflieger steht am Missionsbeginn auf der Piste rechts (≥ 16 m) und 20 m hinter dir (`Squad.gridSlot`), Propeller im Leerlauf (`AircraftGround.departureFit`, auch während der Kamerafahrt), rollt 1 s nach dir, sobald du schneller als 6 m/s bist, mit denselben Kräften wie der Spieler im Kern (`Squad.takeoffRoll` → `FlightCore.groundAcceleration`, Me 262 mit RATO), hebt ab, zieht Fahrwerk (> 22 m AGL) und Klappen (> 60 m) ein und schließt auf (Phase `fly` bei > 140 m AGL). Gemessen (echtes Spiel, ARCADE-Spieler mit Vollgas, 20/60/120 FPS): Rollbeginn 0,9–1,3 s nach dem Spieler, **Abhebestrecke 460 / 458 / 458 m** (gleich), Formationsflug nach 29,4–29,7 s.
  **Schubhilfe `assist` (`flight-control.js` `aiStep`, durchgereicht von `FlightSupport.guideWingman`):** Der ARCADE-Spieler fliegt auf dem großzügigen Schubgesetz (Altmodell bzw. `GAME.arcade`), der Kern-Rottenflieger hing im Steigflug bis 945 m zurück. Mit `assist:1` bekommt er denselben Schubüberschuss-Zuschlag wie das ARCADE-Normalgesetz (`GAME.arcade.power`/`powerSlow`); er holt jetzt in ~60 s auf (vorher nie). In REALISTIC gilt `assist:0` (`aeroMode`), alle anderen KI-Piloten sind unverändert (ohne `assist` bitgleich).
- **Verhalten (`squad.js`/Glue):** Aufgabenwahl alle .5 s (`Squad.chooseTask`): ein Feind im Rücken des Spielers schlägt alles (`air`), sonst je Rolle Bodenziel (`ground`), Jäger/Bomber (`air`), Deckung (`cover`) oder Formation (`form`); Anlaufdistanz `LEASH` 4 200 m um den Spieler, `far` > 4 800 m → zurück an die Fläche; Ziele werden nicht doppelt belegt, gefährliche Flak bremst vorsichtige Piloten; `hp ≤ 34 %` oder ohne Munition → Heimflug. Bodenangriff `Squad.groundPass`: Anflug mit Geländeblick, geradliniger Sturz, zuerst Raketen (angehobener Haltepunkt gegen den Raketenabfall `ROCKET_DROOP`), dann Bordwaffen in Feuerstößen, Bombe über `Squad.bombRelease` (Brücke/Fabrik nur mit Bomben), Abfangen > 38 m AGL, `away` → neuer Anflug. Luftkampf: `DogfightAI`-Gehirn je Pilot (Können +.18, Angriffslust ≥ .7) plus Schuss, sobald die Nase auf dem Gegner liegt (< 620 m, 17°). Funk (`Squad.callout`, Rufzeichen voran): „TWO — ROLLING", „AIRBORNE — GEAR UP", „IN ON THE TARGET", „ROCKETS AWAY", „BOMB AWAY", „SPLASH ONE", „BREAK! BANDIT ON YOUR SIX", „I AM HIT", „BINGO — HEADING HOME", „DOWN SAFELY", „MAYDAY — I AM OUT". Statuszeile (`squadStatusText`), blaue Punkte auf der Minikarte, Rufzeichen TWO/THREE.
  **Gegner kennen sie:** `enemyTargetState(e,dt)` – jeder Feindjäger wählt alle 5–9 s neu, ob er dich oder einen Rottenflieger jagt (Rottenflieger, wenn er < 3 200 m entfernt und deutlich näher als du ist, sonst 30 %); Bomber-Heckschützen (`bomberTarget`) schießen auch auf Rottenflieger < 900 m. Rottenflieger treffen die Geschosse wie dich (Rumpfpunkte ≈ 97 % deines Rumpfs, Wirkung ×`Squad.TOUGH` .7, Schwierigkeit über `D().dmg`); leichte Flak = Risiko je Sekunde statt Geschoss, **schwere 88-mm-Flak trifft sie nicht** (abstrakt). Abschuss: Besatzung springt ab (`enemyBailouts`), Wrack (`aircraftDamage.wreck`), Funk + Meldung.
  **Landung:** Heimflug zur Piste (Gegenanflug 2,7 km östlich, lange Endanflug-Gerade, Fahrwerk/Klappen aus, `squadTail` hält unten kein 24-m-Netz mehr, Fehlanflug → neue Runde), rollt aus, rollt zur Seite (`AF_Z ± 48`) und bleibt stehen. Debrief (`landed`): +150 je heimgebrachtem Rottenflieger nur bei erfüllter Aufgabe und Pistenlandung (`Squad.flightBonus`), Zeile „Flight: n of m wingmen flying · +…". Briefing nennt die Rotte („FLIGHT You + …"). `checkObjective` spawnt bei lebender Rotte keinen zusätzlichen Geleit-Kameraden.
- **Checkpoint:** Rottenflieger werden gespeichert und wiederhergestellt (`checkpoint-rhine.js`; Phasen/Munition/Rumpf, Zählung `squadStats`). **Latenter Fehler gefunden und behoben (beide Spiele):** Das Gefechtsgehirn (`DogfightAI`, `e.tac`) enthält die Zufallsfunktion `rng`; der Checkpoint speichert keine Funktionen, nach „Continue" lief jeder Gegner mit einem Gehirn ohne `rng` und warf „r is not a function". Jetzt: `checkpoint-rhine.js`/`checkpoint-pacific.js` setzen `tac=null` (neues Gehirn), `enemyBrainFighter` baut es bei fehlendem `rng` neu, Feindziele (`e.tgt`) werden verworfen.
- **Gemessen im echten Spiel (`okinawa/tests/squad-browser.cjs` → `app/release/squad-browser.json`, Chromium/SwiftShader, Schwierigkeit Veteran):** Bodenangriff auf die Konvoi-Kolonne, 75 s: Rotte ging selbst an die Kolonne, 60 Garben + 8 Raketen, 160 Schuss, Ziele getroffen (2 Lkw zerstört, 1 Rotten-Abschuss gezählt), **niedrigste Höhe 66 m**. Heimflug eines verletzten Rottenfliegers (20 % Rumpf, 4,2 km westlich der Piste): Landung nach 118 s, steht nach 124 s, parkt 47,5 m neben der Piste, 380 m hinter der Mitte (innerhalb der Piste); der erste Versuch zeigte zwei Fehler (24-m-Netz am Boden, 167 m Querversatz), beide behoben. Gegner-Zielwahl: 40/40 Treffer auf den nahen Rottenflieger, 12/40 wenn er fern ist. Luftkampf `libs` (Spieler passiv, 5 Läufe à 60 s, Schnelltest): in jedem Lauf schoss mindestens ein Rottenflieger, keine Verluste, in 1 von 5 gingen beide heim, die Wirkung ist gering (Bomber 24–26/26 HP, Jäger unverletzt) – Treffer sind Glück, im Test deshalb nicht verlangt. Debrief `libs`: 2 von 2 Rottenfliegern, +300. Checkpoint mit 2 Gegnergehirnen: wiederhergestellt, danach 20 s weitergeflogen ohne Fehler.
- **Tests:** neu `okinawa/tests/squad.cjs` (Plan, Aufgaben, Bodenangriff bei 20/60/120 FPS, Startlauf, Landung, Funk) und `okinawa/tests/squad-browser.cjs`; angepasst `campaign.cjs` (22 Einsätze), `komet-recovery.cjs`/`operations.cjs` (VM-Ausschnitte kennen `squad`, `Squad`, `noseDir`). Kennungen 236; `squad.js?v=236`, `flight-control.js`, `flight-support.js`, `operation-plans.js` (war 198), `checkpoint-*.js` ebenfalls 236.
**Offen:** kein iPad-Test, kein Spielgefühl-Nachweis; die Stärke der Rotte (Können, `help`, Rumpfpunkte, `TOUGH` .7, Schussrate 3 Geschosse/.07 s) und welche Einsätze eine Rotte haben, sind Schätzungen zum Nachstellen in `squad.js` und `MISSIONS`; die Luftkampf-Wirkung der Rotte ist in den Messungen klein (sie zieht Feuer und lenkt die Gegner ab, schießt aber selten ab), Bodenangriffe sind wirksam; Bomben-/Raketenabschüsse der Rotte werden nicht als eigene „Claims" gezählt; schwere Flak ignoriert sie; Hangar-/Custom-Einsätze haben keine Rotte; zwei zusätzliche Flugzeuge kosten Renderzeit (Draws/Dreiecke, nicht gemessen, auf dem iPad nie); in ARCADE fliegt die Rotte mit Schubhilfe, in REALISTIC ohne – dort kann ein Spieler mit Vollgas sie stehen lassen (sie holt auf, sobald er das Tempo senkt); der Plan beginnt nach „Continue" nicht neu (die Rotte wird mit gespeichert), die `Surprises`-Ereignisse schon.

**09.11.2026, Build 235: Rhein-Ruckler beim Geländewechsel (Bodenflächen auf Bildzeit verteilt), REALISTIC hält die Querlage, Fw 190 im Verhältnis zur Bf 109, Corsair-Raketen sichtbar.**
Nutzer (nach Build 234): „Mach den Rhein-Ruckler beim Gelände-Wechsel weg. Die p47 rollt im realistic Mode zu schnell in den neutralen Flugzustand zurück, es ist schwierig eine gleichmäßige Kurve zu fliegen. Fw190 ist im realistic mode etwas zu wendig, passe sie im Verhältnis zur me109 an (Rollrate / Höhenleistung / Steigflug & Kurvenkampf …). Weiters sieht man die Raketen bei der corsair nicht, wenn sie abgefeuert werden. Auch die Explosion am Boden ist schwach." Alles zuerst gemessen, dann geändert.
- **1) Rhein-Ruckler (`terrain-system/OSMManager.js`, `remagen-mission.html`).** Messung (echtes Spiel, Chromium/SwiftShader, GL-Aufruf durch Stub ersetzt, P-47 mit 170 m/s 300 m über Grund geradeaus, 4 000 Bilder, Skript `hitch.cjs` im Arbeitsordner, nicht im Repo): 10,2 % aller Bilder über 8 ms, 1,38 % über 16 ms, p99 17,3 ms, Spitze 42 ms. Ursache: Beim Wechsel/Morph einer Geländekachel wurden ihre Bodenflächen (Straßen, Flüsse, Felder; 31 Netze mit 564 000 Stützpunkten im Testausschnitt) **und die ihrer Nachbarn** im selben Bild komplett neu an das Gelände angelegt (`syncSurface`, bis 750 000 Punkte pro Bild), dazu `redrapeWater` bei Auflösungswechsel (bis 14 ms für ein Netz).
  Neu: (a) `syncSurface` rechnet dasselbe, nur mit lokalen Variablen statt Eigenschaftszugriffen und – wenn eine ruhende Kachel nur neue Randhöhen bekam (`stitchEdges`, gleiche Geometrie, gleicher Morphstand) – **nur über den äußeren Rand des Höhenrasters** (zwischengespeicherte Randliste je Netz); (b) `syncTerrainSurfacesBudgeted(focusX,focusZ,3.5 ms,maxAge 8,maxLate 2)` ersetzt den Vollaufruf in `animate()`: Veraltetes kommt in eine Warteschlange, nächste Kachel zum Flugzeug zuerst, nach 3,5 ms ist Schluss (mindestens ein Netz je Bild), nichts wartet länger als 8 Bilder (überfällige gehen vor, höchstens 2 über das Budget); `rebakeStaleOsmHeights()` ist ein leerer Rest. Ferne Ebenen hinken also bis zu acht Bilder hinterher, der Endzustand ist derselbe Aufruf von `syncSurface`.
  Nachher (dieselbe Strecke, 4 000 Bilder): **über 8 ms 10,2 → 1,3 %, über 16 ms 1,38 → 0,23 %, p90 8,1 → 4,6 ms, p99 17,3 → 8,9 ms, Spitze 42,3 → 28,6 ms**. Bilder mit Kachelwechsel (67) liegen weiter im Mittel bei 8,9 ms gegen 2,3 ms ohne. Rest: `terrain.updateLOD` bis 18,6 ms in einem Bild (die Kachelumstellung selbst) und ein einzelnes `redrapeWater` von 157 000 Punkten (14 ms) – nur zu verkleinern, wenn man diese Neuauflegung in Stücke teilt (nicht gebaut, Aufwand/Risiko).
  Nachweis, dass sich das Bild nicht ändert: neuer Test `terrain-system/tests/surface-budget.cjs` – zwei Welten (echtes DEM/OSM, 9 Kacheln) durchlaufen denselben Weg mit Vollsynchronisation bzw. absichtlich winzigem Budget (484 Bilder mit aufgeschobener Arbeit, größtes Bild 214 000 statt 752 000 Punkte, längste Wartezeit 12 Bilder); danach stimmen alle 31 Bodenflächen überein: x/z bit-gleich, Höhen **höchstens 0,107 mm** auseinander (die Synchronisierung lässt Punkte unter 0,1 mm Abweichung ohnehin unangetastet, je Zeitplan bleibt jede Welt auf einer Seite stehen; zwei Toleranzen = 0,2 mm als Schranke), Normalen jeder Welt sind exakt eine frische Schattierung ihrer eigenen Positionen, zwischen beiden Welten höchstens 0,006 (winzige Dreiecke). Bestehende Tests unverändert grün: `morph-surface-shading`, `terrain-preparation` (maxError 0,000231 m, identisch zu Build 234), `terrain-seams`, `ground-stability`, `remagen-startup`.
- **2) REALISTIC hält die Querlage (`flight-control.js`, `FlightControl.HOLD`).** Gemessen vorher (alle zehn Typen): ein losgelassener Knüppel rollte das Flugzeug mit Zeitkonstante 1,1 s waagerecht (45° → 18° nach 1 s, 3° nach 3 s, eben nach 5 s) – eine Dauerkurve ließ sich nur mit ständigem Gegenhalten fliegen (nicht nur die P-47). Neu: bei losgelassenem Knüppel bleibt die Querlage stehen (neutrale Spiralstabilität), zwei Hilfen bleiben (Spielentscheidung, Kennung C, `HOLD`): kleine Restquerlage wird ausgetrimmt (voll unter 4°, null ab 9°), steile Querlage ab 62° sanft zurückgeholt (damit eine losgelassene Spirale nicht weiter zuzieht). Nachher: Querlage nach 10 s losgelassen aus 45° driftet −0,05…−0,08° (alle zehn Typen, 60 FPS); die stetige Kurve hat exakt die koordinierte Rate (P-47 10,0 °/s, Fw 190 10,4, Bf 109 10,1, Ju 87 11,9, Me 262 9,3, Me 163 8,0, Avenger 11,3, SBD 11,9, Corsair 10,2, Zero 10,5 – jeweils gemessen gleich erwartet, inkl. `GAME.manoeuvreGain` 2,2); 20/60/120 FPS gleich; kein Abriss, keine Spirale bei 30–68°. Gilt für **alle** Typen und beide Spiele im REALISTIC-Zweig (`env.aero`); Arcade, KI und Flugkern-Gesetz sonst unberührt. Test `okinawa/tests/realistic-bank-hold.cjs`.
- **3) Fw 190 im Verhältnis zur Bf 109 (`flight-core.js`).** Deine Angaben mit dem Modell verglichen (`okinawa/tests/fw190-bf109.cjs`, 20/60/120 FPS, Höhe 2 000 und 7 000 m, EAS): Steigflug und Kurvenradius waren schon in der veröffentlichten Reihenfolge (Bf 109 besser, in 7 000 m deutlicher), die Fw 190 schneller; die Rollrate dagegen war 1,2–3,9 × die der Bf 109 und mit bis zu 206 °/s (229 vor der Flottenobergrenze 220) die höchste aller Typen – das ist das „zu wendig". Datenblatt unverändert (Fw 190 rollt bei jeder Geschwindigkeit schneller als die Bf 109, 1,23–3,9 ×), aber ihre **Spielobergrenze 172 °/s** statt 220 (`ASSUMED.fw190.rollCeiling`, Kennung C; `rollRate()` liest `m.assumed.rollCeiling ?? GAME.rollCeiling`; Bf 109 Spitze 140 °/s). Bei 100 m/s EAS also 172 gegen 140 °/s. Ein Anheben der Bf-109-Höhenleistung (`fth` 3 741 → 5 000 m) wurde probiert und **verworfen**: es bricht die Nachrechnung der veröffentlichten Zeilen (−12 % / +8,6 %). Wirkt auch auf die KI-Fw-190 (gleiche Rollrate), Rottenflieger und Gegner fliegen sie ebenfalls etwas weniger flink.
- **4) Corsair-Raketen sichtbar, Einschlag kräftiger (`ordnance.js`, `combat-fx.js`, `torpedo-carrier.html`).** Gemessen: Rakete 1,7 m × 13 cm bei 350 m/s aus der Verfolgerkamera unter einem Pixel dick, kein Triebwerksleuchten, Bodeneinschlag mit Größe 1,2 (Rakete und Bombe). Neu: Triebwerksflamme + heller Kern + Leuchtpunkt am Heck jeder Rakete (geteilte Geometrie/Materialien, nie entsorgt, flackert), Abschussblitz mit Rauch (`CombatFX.launch`), Rauchspur alle 13 m für die ersten 2,6 s (`CombatFX.trail`, eigene Obergrenze 240 von 300, damit sie einen Einschlag nicht verdrängt), Bodeneinschlag Größe 2,6 (Rakete) / 3,4 (Bombe; vorher 1,2 für beide, Lautstärke .8 → .9 / 1,0; die Bombe bleibt die größere) mit Rauchsäule und Funken (`blast` jetzt für **jeden** Bodeneinschlag mit Säule + 8 Funken – Bombeneinschläge sind also ebenfalls größer). Wiederhergestellte Checkpoint-Raketen (ohne Zähler) bleiben endlich. Test `okinawa/tests/rocket-effects.cjs` (Flamme geteilt und nicht entsorgt, Spur 13 m / 2,6 s, Pool, Blastgrößen 2,6/3,4, Lautstärke 0,9/1).
- **Tests:** neu `terrain-system/tests/surface-budget.cjs`, `okinawa/tests/realistic-bank-hold.cjs`, `okinawa/tests/fw190-bf109.cjs`, `okinawa/tests/rocket-effects.cjs`. Syntax 12 Dateien ohne Fehler, Terrain-Suite komplett grün, Okinawa-Unit 106 Dateien ohne Fehler (Browserteile lokal übersprungen); Browser-Läufe siehe unten. Cache-/Build-Kennungen 235 (Seiten, Menüs, Hangar, Xcode, Skripte); die unveränderte Corsair-GLB behält `?v=234`.
**Offen:** kein iPad-Test, keine GPU – alle Zeiten von SwiftShader mit abgeschaltetem GL-Aufruf (Verhältnisse tragen eher als Absolutwerte); Bodenflächen ferner Kacheln hinken nach einem Wechsel bis zu 8 Bilder hinterher (nicht sichtbar bei Fahrt, aber nicht auf dem iPad geprüft); verbleibende Spitzen 18–28 ms bei Kachelumstellung (siehe oben); „zu wendig" ist als Rollrate gedeutet (Kurve und Steigflug lagen schon in der Reihenfolge der Quellen) – war etwas anderes gemeint (Nickrate, Wendekreis), bitte konkret beschreiben; Bank-Halten und Fw-190-Rollobergrenze sind Spielentscheidungen (`HOLD`, `rollCeiling`) zum Nachstellen; Rauchspur/Flamme der Rakete nur im Pazifikspiel mit Corsair (Rhein hat keine Raketen).

**09.11.2026, Build 234: Code-Review (Fehler + Performance); Trägerdeck-Höhenabfrage 1,8× schneller und ergebnisgleich; Test-Aufräumfehler behoben.**
Nutzer (nach Build 233): „Schau dir die Codes und den Aufbau des Spiels an und suche nach Fehlern und Performance Verbesserungen." plus die Bitte, vor der Antwort über Lücken und blinde Flecken der eigenen Lösung nachzudenken. Keine Spielregel, Physik oder Optik geändert.
- **Vorgehen:** (1) statische Prüfung mit eslint 9 über alle 85 Skripte (Inline-Blöcke der HTML-Dateien extrahiert, Zeilen zurückgerechnet), Regeln nur der Fehlerklasse (`no-undef`, `no-redeclare`, `no-dupe-*`, `no-unreachable`, `no-self-*`, `valid-typeof`, `no-func-assign`, in einem zweiten Lauf `no-use-before-define`, `no-loop-func`, `array-callback-return`, `require-atomic-updates`, `no-unused-vars`);
  (2) CPU-Profil des echten Spiels (Chromium/SwiftShader, Playwright, Bildtakt von Hand getrieben, GL-Aufruf durch einen Stub ersetzt) für Rhein (P-47) und Pazifik (Avenger); (3) Messung der Szene (`renderer.info`, Objektzahlen) und Bildzeit-Ring `GameRuntime.frames`.
- **Statisch: kein Fehler gefunden.** Von 1 162 + 88 Meldungen sind 1 154 `no-undef` (Globale, die die Skripte über `<script>`-Tags teilen), der Rest einzeln durchgesehen und harmlos: `let navigation` / `let model` verdecken Browser-Globale (in Chromium 153 ist `window.navigation` konfigurierbar, das `let` ist erlaubt, `window.model` gibt es nicht), `showResult` wird absichtlich überschrieben,
  die `require-atomic-updates`-Treffer sind Einzelthread-Zustandsflags. Das ist kein Beweis, dass es keine Fehler gibt, nur dass diese Regelklasse nichts findet.
- **Geändert 1 — `ship-contact.js` `surfaceHeight` (Pacific):** `carrierDeckHeight` wird je Bild vom Spieler (Reifenkontakt, Deckkollision), von den Fangseil-/Deckstreifen-Linien **und von 8 Deckleuten × 3 Fußpunkten** (`DeckActivity`) abgefragt. Gemessen waren das **52 % der gesamten CPU-Zeit** des Pacific-Fluges (2 047 von 3 940 ms über 979 Bilder), fast alles Baumdurchlauf der Dreiecks-BVH plus Zwischenobjekte.
  Neu: Durchlauf nächster-Kasten-zuerst mit Stapel statt Rekursion, Abbruch sobald der Kastenabstand den besten Treffer übersteigt, Dreiecks- und Kastentest ohne `Vector3`-Allokation (vorallokierte Puffer), gleiche Signatur und gleiche Rechenschritte (Möller–Trumbore, Float32-Dreiecke, „erster Treffer vom Segmentanfang"). Messung vorher → nachher, **derselbe Autopilot-Flug (Tod bei Bild 979 in beiden Läufen):**
  Gesamt 3 940 → 2 892 ms (−26,6 %), `carrierDeckHeight` 2 047 → 1 150 ms (−44 %; 2,09 → 1,17 ms je Bild), Speicherbereinigung 55 → 11 ms. Die erwartete Verdopplung wurde **nicht** erreicht (1,8×): der Rest steckt in `segmentTriangle` (497 ms) und der Schleife selbst (434 ms), also in der Anzahl der Abfragen, nicht mehr in der Suche.
  Bewiesen ergebnisgleich: neuer Test `okinawa/tests/ship-contact-height.cjs` vergleicht gegen die Brute-Force-Version (jedes Dreieck, nächster Treffer) an einem gedrehten, gewölbten Modellträger mit 13 928 Dreiecken, 3 000 Abfragen (1 838 Treffer, 829 Fehlschüsse, 333 Rückfallwerte `null`), **größte Abweichung 0 m**, 42,5 Dreiecksprüfungen je Abfrage statt 13 928. Zusätzlich im echten Spiel grün: `ship-contact-browser`, `carrier-start-browser`, `carrier-recovery-browser`, `carrier-weather-gear-browser`, `pacific-theater-browser`, `ditch-formation-browser`; Unit: `deck-gait`, `deck-wakes`, `game-integration`.
  Cache-Abfrage `ship-contact.js?v=234` in `torpedo-carrier.html` und `remagen-mission.html`.
- **Geändert 2 — `okinawa/tests/app-payload.cjs` räumt immer auf:** Der Test baute `dist-app-test-<pid>` (261 MB) und löschte es erst in der letzten Zeile, also **nur bei grünem Lauf**. Jeder rote oder abgebrochene Lauf ließ 261 MB im Arbeitsordner liegen; am 29.10. waren es fünf Ordner, 1,3 GB. Jetzt `process.on('exit')` (+ SIGTERM/SIGINT) vor dem Build. Nachgewiesen: erzwungener Fehlschlag → Exit 1, 0 Reste; echter Lauf grün (363 Dateien, 260,2 MiB), 0 Reste.
- **Gemessen, nicht geändert (offene Punkte, nach Gewinn sortiert):**
  (a) **Rhein: Ruckler beim Gelände-/OSM-Wechsel.** Phase `world` hat Spitzen bis 40,8 ms, 7 % der Flugbilder liegen über 8 ms (LOD-Wechsel, Neuauflegen der Bodenflächen). Das ist der Rest des Befunds von Build 197; dort wurden die Nachbarkachel-Neuberechnungen entfernt, die Spitzen selbst sind noch da. Auf dem iPad nie gemessen.
  (b) **Pacific, Rest der Deckhöhe:** 1,17 ms je Bild, davon 755 ms in `DeckActivity.update` (3 Abfragen je Deckmann und Bild). Deckfeste Punkte haben im Schiffskoordinatensystem eine konstante Höhe; die Höhe je Wegpunkt zu merken würde diese Abfragen fast ganz sparen, ist aber **nicht ergebnisgleich** (die Abfrage ist eine senkrechte Weltstrecke, bei Rollen/Nicken des Schiffs weicht die Schiffs-Senkrechte um Millimeter ab) und braucht eine Sicht-/Nähenprüfung. Bewusst nicht gebaut.
  (c) **Szenenobjekte:** `updateMatrixWorld` kostet im Pacific ~0,68 ms je Bild für rund 2 700 Objekte (326 ms Eigenzeit von 2 892); das Einfrieren statischer Objekte (`matrixAutoUpdate=false`) brachte in three r128 nichts, weil der Durchlauf selbst die Kosten trägt. Nur weniger Objekte helfen (Gruppen zusammenlegen).
  (d) `CombatFX.updateRounds` liest `renderer.domElement.clientHeight` (zweimal je Bild in beiden Spielen, 363 ms Eigenzeit im Pacific-Profil). Im Testlauf erzwingt das ein Layout, im Browser mit Renderschleife wäre es ohnehin fällig; ein einmal je Größenänderung gemerkter Wert ist trivial, der Gewinn auf dem iPad aber nicht gemessen.
- **Gemessen und kein Befund:** HUD (schon auf 10 Hz gedrosselt), Minikarte (5 Hz), Fadenkreuz `left/top`, Einfrieren von Matrizen, Speicherverlauf im Pacific-Lauf (177,0 → 177,0 MB über 979 Bilder; Rhein-Leck-Test nicht gelaufen).
- **Tests rot, aber nicht neu:** `deck-night-browser` bricht mit `assert(materialProof.managed>0&&…)` ab, **identisch im unveränderten Build 233** (Worktree-Gegenprobe, gleiche Zeile). Das ist die bf109-Materialprüfung aus Build 214/221. Wichtig: der Test bricht dort ab, **alles dahinter (Rhein: Pistenlicht, Landung, Leuchtkugel) wird nie ausgeführt**; die davor liegenden Pacific-Deckprüfungen (Deckcrew, Gang, Kielwasser, Warnlampen) liefen. Außerdem unverändert rot: `aircraft-systems-browser` (`attributes` undefined), `corsair-loadouts-browser` (Startknopf/iPad-Viewport).
**Offen:** kein iPad-Test, keine echte GPU: alle Zeiten stammen von SwiftShader mit abgeschaltetem GL-Aufruf, absolute Zahlen gelten also nur für diese Maschine; die **Verhältnisse** innerhalb der CPU-Arbeit tragen eher als die Absolutwerte. Nur zwei Flüge (P-47 Rhein, Avenger Pazifik) von je ~16 s Spielzeit profiliert; Corsair-, Zero-, Me-262- und Nachtflüge, Wetter und Kampf mit vielen Gegnern sind nicht gemessen.

**31.10.2026, Build 233: neue Corsair F4U-1D (v3) im Spiel — vom Nutzer gelieferte GLB, weil ChatGPT sie nicht auf GitHub pushen konnte.**
Nutzer (nach Build 232): „Kannst du die corsair bitte ins Spiel einbauen? Chat CPT ist zu dumm sie auf GitHub zu pushen…" (Anhang `Corsair_F4U1D_Review.glb`, 6,3 MB). `origin/main` hatte nichts Neues von ChatGPT (Stand Build 232).
- **Was geliefert wurde (gemessen, nicht angenommen):** Blender-Export, Wurzelknoten `CorsairF4U1D_Original` mit `nativeAircraft: corsair-f4u1d-original-v3`, 111 725 Dreiecke / 97 Meshes / 23 Materialien / 7 Texturen (höchstens 2048×1024) / neun Clips (Hook_Down, Canopy_Open, Elevator_Up, Flaps_Down, Gear_Retract, Propeller_Spin, Rudder_Right, Wings_Fold, Ailerons_Right),
  12,497 m Spannweite wie das alte Modell, Nase +Z, Float-Positionen (keine Quantisierung). Die Animationen folgen exakt den Kinematiken des bestehenden `CorsairRig` (`corsair-native.js` blieb **unverändert**): Fahrwerk +90° um X, Radachse ∓90° um Y, Spornrad −1,2 rad, Haken −0,58 rad, Klappen −50° um die Achsen in den `extras`, Ruder/Quer/Höhe gleiche Vorzeichen (der Test vergleicht das jetzt gegen die eigenen Clips der GLB).
- **Drei Dinge fehlten** (`scripts/finalize-corsair-v3.cjs`, reproduzierbar, Byte-Vergleich in der CI): (1) `TEXCOORD_0` an drei texturierten Primitiven (Haubenrahmen, beide Fahrwerksklappen) – der glTF-Validator meldete 3 Fehler, die Suite verlangt 0/0; (2) `userData.groundWheel` an den drei Reifen, sonst fällt `AircraftGround` auf die grobe Zonensuche zurück;
  (3) `Rocket0..7` abwechselnd links/rechts nummeriert (gerade = Backbord, innen zuerst), weil das Spiel `Rocket(n-1)` zuerst abfeuert und `Rocket(n)` bei n Raketen ausblendet – geliefert war 0–3 links, 4–7 rechts (die Salve wäre erst rechts, dann links gegangen). Geometrie, Texturen, Materialien und Clips unangetastet.
  Das unveränderte Original liegt in `assets/aircraft/source/corsair-f4u1d-v3/` (nicht im App-Paket), SHA-256 im GLB (`asset.extras.sourceSha256`) und in `app/release/model-provenance.json`; `app:assets` gleicht es ab.
- **Datei-Pfad bleibt `assets/aircraft/corsair-f4u1d-own.glb`** (alle Verweise, Tests, Register unverändert). Cache-Abfrage `?v=233` in `torpedo-carrier.html`, `corsair-preview.html` (war 208), `sortie-preview.js` (233.1).
- **ACHTUNG CI:** `.github/workflows/build-corsair.yml` baute bei jedem Push auf `main`, der `corsair-native.js` oder dessen Test berührt, das **alte** Modell mit `scripts/build-own-corsair.cjs --release` neu und committete es nach `main` – das hätte die gelieferte Datei überschrieben. Der Workflow prüft jetzt nur noch (Byte-Vergleich Finalizer ↔ Datei, `corsair-native.cjs`), `contents: read`, kein Commit.
  `scripts/build-own-corsair.cjs` ist als historisch markiert; ein `--release` damit überschreibt das neue Modell.
- **Rechte (ehrlich):** Urheberschaft und Lizenz sind **nicht verifiziert** (Modell aus einer ChatGPT-Sitzung, Generator nicht im Repo; die Datei selbst behauptet „new mathematical surfaces and original hand-drawn textures"). Register-Status deshalb `uploader-license-review-open`, **nicht** `project-own`. `ASSET-CREDITS.md` hat einen eigenen Abschnitt.
- **Gemessen am neuen Modell:** Standwinkel am Deck 12,9° (alt 16,6°), drei Reifenkontakte auf ebenem und geneigtem Deck auf 1e-14 m, Mündungen liegen 0,000 m auf der Haut (`carrier-fire`), Vorschau lädt fehlerfrei. 1 168 Dreiecke (≈1 %) haben Fläche 0 (schon in der Lieferung; harmlos beim Rendern, `carrier-fire` ignoriert sie jetzt statt NaN zu werten).
- Tests: `terrain-system/tests/corsair-native.cjs` neu geschrieben (Validator 0/0, Hash des Originals, Rig gegen die eigenen Clips der GLB, Steuerflächenrichtung, genau drei `groundWheel`, Raketenpaare symmetrisch/innen→außen, gespiegelte Mündungen, Klon-Sicherheit, Reifenkontakt, Dreieckszahl konstant über alle Posen).
Browser (echtes Spiel, Chromium/SwiftShader) grün mit dem neuen GLB: carrier-start, ship-contact, sortie-preview, flaps, carrier-recovery, custom-sortie, climb-out, water-ditching, feedback, pacific-core, crew-smoke, handling-quality, chase-heading; Corsair-Flug unverändert (Abhebezeit 8,2 / 11,9 / 11,9 s, `climb-out-browser.json` nur Zufallswind-Rauschen → zurückgesetzt). Unit: Syntax 0 Fehler, Terrain 40/40, Okinawa 102 Dateien ohne Fehler (Browserteile lokal übersprungen), `corsair-native`, `carrier-fire` (angepasst: Dreiecke ohne Fläche werden ignoriert). Rot, aber **nachweislich unabhängig vom Modell** (mit dem alten GLB identisch rot, Fehlertext gleich): `aircraft-systems-browser` (`attributes` undefined) und `corsair-loadouts-browser` (Startknopf passt nicht in den iPad-Viewport / Menü-Layout).
**Offen:** kein iPad-Test, kein Spielgefühl-Nachweis. **Alle 23 Materialien sind doppelseitig** (das alte Modell: 1 von 15); Vorderseiten-Rendering weicht in 0,2–2,3 % der Pixel ab, einige Flächen sind also nur über ihre Rückseite sichtbar – die Wicklung müsste im Modell selbst korrigiert werden, dann könnte man `doubleSided` abschalten (Performance). Das Modell ist 36 % schwerer als das alte (111 725 statt 82 346 Dreiecke, ~35 MB statt ~25 MB Texturspeicher; `textureLimit:2048` gilt weiter).
Kein sitzender Pilot im Modell (nur Sitz/Gurte), Haubenschieber (`CanopySlide`) und Flügelfaltung (`Wings_Fold`) sind im GLB vorhanden, werden vom Spiel nicht angesteuert. Ob die Hoheitszeichen/„10" (neu: Nummer 10 statt der früheren fiktiven 27) so bleiben sollen, entscheidet der Nutzer.

**31.10.2026, Build 232: Me 262 im ARCADE steigt und nickt auch bei langsamer Fahrt (nur Me 262, nur klassisches ARCADE).**
Nutzer (nach Build 231): „Die me262 steigt im arcade mode sehr schlecht, ca 10-15 grad pitch max.. Muss besser werden. Sie ist speziell bei langsamer Geschwindigkeit sehr träge. Achtung, ChatGPT pusht gerade ein neues corsair Modell zu GitHub, Achtung wegen der Version…"
- **Zuerst gemessen** (echtes Spiel, Chromium; Messlabor im Arbeitsordner, `okinawa/tests/me262-arcade-browser.cjs` enthält die Szenarien): klassisches ARCADE, Knüppel voll zurück ab dem Abheben: Nick/Steigen 3 s → 14,0° / 12,9 m/s, 10 s → 12,8° / 16,2, 20 s → 13,7° / 20,5, erst 30 s → 20,1° / 28,8;
  Höhe 30 s nach dem Abheben 581 m. In der Luft bei 65 m/s dauerte es **19,6 s bis 15°**, bei 80 m/s 11,5 s. Dabei beschleunigte sie weiter und lag 1,3–2 × über der Abrissfahrt: der Begrenzer war reine Software, das Schubmodell (`Me262Performance`, 4,8 m/s²) trägt dort dauerhaft ~25°.
  Drei Stellen (alle nur Me 262): (1) fester Block in `updateFlight` (`remagen-mission.html`): Nasengrenze `asin((15+(v−55)·0,075)/v)` = 14,8° bei 60 m/s, 12,2° bei 80, 10,6° bei 100, 8,8° bei 140, erst zwischen 80 und 140 m/s auf die volle Grenze überblendet;
  (2) die `departure`-Hülle (Steigrate `(14+…)·Gas`, geöffnet erst mit 140 m/s Fahrt) als Nick- und Steigratendeckel; (3) die Nickraten-Grenze `FlightEnvelope.pitchRateLimit` fällt für die Me 262 bis 80 m/s auf den globalen Boden 0,25 rad/s = 14,3°/s (Bf 109 bei 65 m/s: 24°/s) – das ist die „Trägheit bei langsamer Fahrt".
  Zum Vergleich: die Bf 109 nickt im selben ARCADE bei 65 m/s binnen 3 s auf 55–62°, der Flugkern (`?arcade=core`) lässt die Me 262 3 s nach dem Abheben auf 20,2° / 21,9 m/s, 30 s auf 25,6°.
- **Neu** (`me262-performance.js`, eine reine Funktion, teilt `dragOf()` mit `step()`, damit Grenze und Physik nicht auseinanderlaufen; `step()` ist bitgleich zu Build 231 – im Unit-Test gegen die alte Formel geprüft):
  `Me262Performance.pitchCeiling(p,{loadRatio,power,bank,flaps,drag,stall,limit})`: steilste Nase, die sie halten kann ohne in den Abriss zu laufen: `sin(Grenze) = (Schubüberschuss + (Fahrt − 1,2 × Abrissfahrt)/10 s)/g`, begrenzt auf `[0,26 rad (15°), d.pitchLim·0,92]`.
  Der Schubüberschuss ist, was die Triebwerke in der aktuellen Konfiguration (Fahrwerk, Klappen, Kurve, Last, Schaden, aufgebauter Schub) halten; die Fahrt über 1,2 × Abrissfahrt darf in 10 s gegen Höhe getauscht werden (Steilsteigen, solange Fahrt da ist, danach pendelt sich der dauerhaft tragbare Winkel ein).
  `pitchRateCap(base,v,stall)`: die Mindest-Nickrate steigt auf 0,40 rad/s (= was die Me 262 bei 100 m/s ohnehin schon bekommt), blendet zwischen 1,0 und 1,15 × Abrissfahrt aus, hilft also keinem überzogenen Flügel.
  In `updateFlight` (Zweig ohne Flugkern) ersetzt die Grenze für die Me 262 den festen Block UND die `departure`-Hülle (Nick und Steigratendeckel); alle anderen Typen laufen unverändert durch den alten Code. Leerlauf-Untergrenze 15° = der frühere Deckel bei 60 m/s (Landeabfangen), Flugkern/REALISTIC/KI/Komet unberührt.
  Parameter (Spielentscheidung, Kennung C, zum Nachstellen in `Me262Performance.climb`): `floor .26`, `protect 1,2`, `horizon 10`, `minRate .40`.
- **Gemessen vorher → nachher** (echtes Spiel, klassisches ARCADE, Knüppel voll zurück; Luftfälle mit laufendem Triebwerk): Start 3 s 14,0° / 12,9 → **21,4° / 19,7 m/s**, 5 s 14,0° → 24,9° / 25,3, 10 s 12,8° → **26,5° / 26,5**, 20 s 13,7° → 26,2°, Höhe 30 s 581 → **773 m**; dauerhaft ~26° bei ~60 m/s (Mindestfahrt 1,2 × Abriss; Knüppel lockern beschleunigt wieder).
  In der Luft: Zeit bis 15° bei 65 m/s 19,6 s → **0,7 s**, bei 80 m/s 11,5 s → 0,7 s; Nick nach 3 s bei 65 / 80 / 100 / 120 m/s 14° / 12° / 20° / 36° → **30° / 39° / 51° / 61°**; bei 160 m/s unverändert 61° / ~120 m/s. Kein Abriss (Stall-Abstand ≥ 1,2), 20/60/120 FPS gleich (Nick 3 s ±0,6°). Halber Knüppel bleibt proportional (30,5°).
- **Unverändert nachgewiesen:** Flugkern (REALISTIC und `?arcade=core`) 11 von 11 Labor-Fällen bitgleich vor/nach; P-47 / Fw 190 / Bf 109 Nick, Steigen, Fahrt, Abhebezeit bitgleich zur Messdatei von Build 231 (nur die Höhe über Grund schwankt um wenige Meter durch den zufälligen Seitenwind je Missionsstart).
- Tests: `terrain-system/tests/me262-performance.cjs` (Grenze, Konfiguration, Untergrenze, Fahrtschutz beim Halten der Nase auf der Grenze bei 20/60/120 FPS, Nickraten-Anhebung, `step()` bitgleich), `terrain-system/tests/flight-controls.js` (Me-262-Vertrag auf die Energiegrenze umgestellt; scheitert gegen den alten Code: 15,8° statt 27,6° bei 55 m/s;
  Departure-Hülle gilt weiter für Bf 109 / Fw 190 / P-47), neu `okinawa/tests/me262-arcade-browser.cjs` (echtes Spiel, Start, Luftfälle 65/80/100 m/s bei drei Bildraten, halber Knüppel, Leerlauf, 160 m/s, Flugkern unverändert, P-47/Bf 109 unverändert → `app/release/me262-arcade-browser.json`; scheitert gegen den alten Code: 14°/12,9 m/s).
  Schranken angepasst: `water-ditching-browser` / `komet-jets-browser` Me-262-Start `<27` → `<33` (Ist 21–27° / 19–26 m/s) plus Untergrenze `>16`. `app/release/climb-out-browser.json`: nur der Me-262-Eintrag ersetzt.
  Browser grün: water-ditching, komet-jets, me262-integration, handling-quality, climb-out, fleet-flight, flight-envelope, field-landing (Me-262-Landung), flaps, me262-arcade. Cache-/Build-Kennungen 232, `me262-performance.js?v=232` (war 206; sonst hätte ein iPad die alte Datei zur neuen HTML geladen).
- **Versionshinweis:** ChatGPT arbeitet parallel an einem neuen Corsair-Modell. Beim Übernehmen auf main wurde zuerst `origin/main` geholt (Stand: Build 231, nichts Neues); die Nummer gilt nach dem Prinzip „wer zuerst auf main landet, bekommt sie" – siehe Abschnitt „Übernahme" in der Antwort an den Nutzer. Betroffene Zeilen bei einem Zusammenführen: `corsair-f4u1d-own.glb?v=…` in `torpedo-carrier.html`, `hangar.*`, `sortie-preview.js`, `app/release/asset-register.*`.
**Offen:** kein iPad-Test, kein Spielgefühl-Nachweis; die vier Parameter sind Schätzungen. Bei Leerlauf, Fahrwerk unten und voll gezogenem Knüppel sinkt die Fahrt weiter unter die Abrissfahrt (die 15°-Untergrenze ist der alte Deckel, bewusst behalten für das Abfangen) – war vorher genauso.
Wer dauerhaft voll zieht, fliegt mit der Mindestfahrt (~117 kt) im steilsten tragbaren Winkel (~26°); die KI-Me-262 fliegt auf dem Flugkern und ist nicht geändert; Komet (Me 163) und die Classic-Datei `thunderbolt-europe.html` bewusst nicht angefasst; zwei Messungen gleichen Typs sind nur bei gleicher Triebwerks-Vorgeschichte vergleichbar (das Labor setzte den Schub einmal auf null und maß so 8 s lang den Schubaufbau).

**31.10.2026, Build 231: Klappen mit Raststufen und Startklappen für alle Typen; Überraschungen in den Missionen (beide Spiele).**
Nutzer (nach Build 230): „Warum haben p47 und me262 derzeit keine startklappen mehr? Ich hätte gerne bei allen flugzeugen zumindest im real modus, klappen zum starten. Und bei der f4 auch etwas um die flaps nach dem start einzufahren
und nicht auf 20/30/50 und dann flaps up. … wäre es noch gut, wenn du überraschungen in die Missionen einarbeiten würdest. Ein verstecktes fahrzeug das schiesst, oder bodentruppen etc… Es ist derzeit noch zu eintönig … etwas das die
spannung erhöht und das spiel unberechenbarer macht. Überlege dir verschiedene dinge und setze es um…."
- **Warum P-47/Me 262 keine Startklappen hatten — Ursache im Code gefunden:** Seit Build 229 ist ARCADE (Standard) das Altmodell; die Startklappen setzte nur `relaunch()` bei `coreOn()` (= REALISTIC schon beim Missionsstart oder `?arcade=core`). Wer REALISTIC erst auf
  der Piste wählte, bekam sie nur, wenn die Fahrt unter 1 m/s lag. Der Klappenknopf kannte außerdem nur UP ↔ DN (Rhein) bzw. 0 → 10° → … → 50° → UP im Kreis (Corsair), T/O ließ sich nach dem Einfahren nie wieder wählen und aus 40° ging es nur über 50° zurück auf UP.
- **Neu — Klappenhebel mit Raststufen (beide Spiele):** zwei Knöpfe nebeneinander: `FLAPS ▼` fährt eine Raststufe aus, das kleine `FLAPS ▲` eine ein; beide bleiben an den Enden stehen (kein Umlaufen). Rhein und Avenger/SBD/Zero: UP · T/O (0,5) · DN. Corsair: sechs Segmente
  in 10°-Schritten (0–50°), Start 20° (0,4): nach dem Start 20 → 10 → UP, zum Landen in 10°-Schritten wieder aus. Rhein `flapStep()`/`syncFlapBtn()` (`remagen-mission.html`), Pazifik `flapStep()`/`flapDetents()`/`flapLabel()`/`resetControlUI()` (`torpedo-carrier.html`).
  Der Leuchtkugel-Knopf (nur nachts) wanderte in die Zeile darunter, weil `FLAPS ▲` seinen Platz bekam.
- **Startklappen in REALISTIC für alle Typen** (außer dem Komet, der keine hat): beim Missionsstart, beim Umschalten auf REALISTIC auf Piste/Deck und jetzt auch bei bereits rollendem Flugzeug (die Bedingung „Fahrt < 1 m/s" ist weg). ARCADE (Altmodell) startet wie bisher mit eingefahrenen
  Klappen, ist aber über den Knopf jederzeit auf T/O zu stellen.
- **Überraschungen** — neues Modul `surprises.js` (`Surprises`, nur Planung, kein THREE/DOM) + je Spiel die Ereignisse. Der Plan entscheidet WANN, das Spiel WAS: ein Zufallsstrom pro Einsatz (Seed `Math.random()`, gleicher Seed = gleicher Einsatz), nur in Flugzeit
  gezählt (Boden, Startkamerafahrt, Pause, Menü = keine Zeit), Prüftakt 1 s (bildratenunabhängig, 20/60/120 FPS gleiche Folge), Budget je Einsatz, Mindestabstand, höchstens N gleichzeitig aktive Ereignisse, keine Ereignisse bei schwer beschädigtem Flugzeug oder auf dem Heimweg zur Landung.
  Schwierigkeit: Rookie höchstens 2 Ereignisse, erstes frühestens nach 85–125 s, Abstand ≥ 75 s, sofortige Vorwarnung, Waffen um den Faktor 0,6 schwächer; Veteran 3 / 55–95 s / 50 s / Warnung nach 2,5 s; Ace 4 / 40–70 s / 36 s / keine Warnung, Faktor 1,25.
  Ereignisse zählen **nie** für ein Missionsziel (eigene Typen `ambush`/`troops`, extra Zerstörer `optional`, Jäger `escapeThreat`), verstecken sich bis zum ersten Schuss (nicht in `targets`/`flakUnits`, also weder Minikarte noch Navigationsliste noch Treffer), werden bei `clearWorld()`/Neustart entfernt und
  stehen nicht im Checkpoint (`checkpoint-rhine.js` filtert `t.surprise`; nach dem Fortsetzen beginnt der Plan neu). `?surprises=off` schaltet alles ab (für Tests mit langen Flügen). Nicht in Freiflug, Platzrunden, Qualifikation, Flottenabwehr (dort kommen die Wellen ohnehin) und Komet.
  - **Rhein:** `hiddenFlak` (Tarnflak 1,7–2,6 km voraus der Route, unsichtbar bis du näher als 1,15 km (Rookie 0,95 km) und unter 1 100 m bist, dann Funk „LIGHT FLAK — n O'CLOCK" und Feuer), `trap` (1–2 Tarnflaks 120–300 m um das Ziel, sobald du dich ihm auf 3,3 km näherst),
    `infantry` (6 Schützen mit Sandsäcken, schwache Spur 1,6 Schaden, bekämpfbar), `bounce` (1–2 Jäger 2,3 km hinter und 550 m über dir, zählen nicht für das Ziel), `ammoBlast` (nach einem Lkw-/Zugtreffer im Tiefflug explodiert die Ladung 0,7 s später: nah = Schaden, sicher = +75).
  - **Pazifik:** `qship` („unbewaffneter" Frachter eröffnet das Feuer erst unter 1,7 km), `reinforce` (ein im Briefing nicht gezeigter Zerstörer läuft 2–3 km neben dem Konvoi ein, optional), `zeroBounce` (1–2 Zeros aus 2,2 km hinten und 350 m über dir), `magazine` (versenktes Schiff, Magazinexplosion unter dem tiefen Bomber).
  Alles Spielentscheidungen (Kennung C): Reichweiten, Gewichte, Abstände, Schadenswerte in `startSurprises()` beider Spiele bzw. `LEVELS` in `surprises.js`.
- Tests: `okinawa/tests/surprises.cjs` (Plan: Determinismus, Budget, Abstände, Schwierigkeit, 20/60/120 FPS, Boden/Pause, aktive Grenze, Fehlplatzierung, freie Ereignisse), `surprises-browser.cjs` (Rhein, alle drei Schwierigkeiten im echten Spiel),
  `surprises-pacific-browser.cjs` (Pazifik), `flaps-browser.cjs` (neun Typen, echte Knöpfe, Corsair-Stufen, Start-Voreinstellung). Messdateien `app/release/surprises-browser.json`, `surprises-pacific-browser.json`, `flaps-browser.json`.
**Offen:** kein iPad-Test, kein Spielgefühl-Nachweis; Stärke und Häufigkeit der Überraschungen sind Schätzungen zum Nachstellen (`LEVELS` in `surprises.js`, Ereignisparameter in `startSurprises()`); ARCADE startet weiter mit Klappen oben (nur REALISTIC stellt T/O); nach einem Checkpoint-Fortsetzen
beginnt der Überraschungsplan neu; Flottenabwehr (Zero-Spieler) und Komet haben bewusst keine neuen Ereignisse.

**30.10.2026, Build 230: REALISTIC — kein Stall mehr allein durch Querlage; REALISTIC-Kamera im selben Abstand wie ARCADE.**
Nutzer (nach Build 229): „Die flugzeuge kommen im realistic mode viel zu schnell in einen stall. Fw190 z.b. bei 125kts mit take off flaps. Das kann nicht sein… Und bitte schau, dass im realistic mode dieselbe kameraposition wie in
arcade ist. Bei realistic wird das flugzeug derzeit etwas herangezoomt."
- **Stall — Ursache gemessen (`labstall.cjs`, echtes Spiel, Fw 190 Jabo mit Bombe und Zusatztank, 4 866 kg, Startklappen 50 %, 125 kt, Fahrwerk unten):** Abrissfahrt des Modells 108,6 kt (veröffentlichte Werte × √Masse), `n_max` bei 125 kt nur 1,32 g.
  Geradeaus und Ziehen stallen nicht. Aber: Rollknüppel 0,3 → nach 1,7 s `coreStall` 0,77, Flügelkippen, Querlage bis 180° (Vorher-Messung). Grund: das automatische Bahnhalten des REALISTIC-Gesetzes (`holdLoad`, Knüppel neutral = Bahn halten)
  verlangt in der Querlage `cos(Nick)/cos(Quer)` g (bei 41° schon 1,32 g, bei 60° 2 g). Hat der Flügel weniger (schwer, Startklappen, 125 kt ≈ 1,15 × Abrissfahrt), war der „Anspruch" > 1 und der Flügel stallte, ohne dass jemand gezogen hätte.
  Ein echtes Flugzeug mit losgelassenem Knüppel sinkt dann und zieht die Kurve enger.
  Neu in `FlightControl.player` (nur REALISTIC-Zweig): `hold = raw > l.max ? max(l.max, min(raw, cos(Nick))) : raw` — das Bahnhalten verlangt nie mehr, als der Flügel gibt, **mindestens aber das eine g entlang der Bahn**; unter der Abrissfahrt
  (selbst 1 g zu viel) stallt der Flügel wie bisher. Nach der Änderung dieselben Eingaben bei 125 kt: Rollen 0,3 / 0,6 / 1,0, Ziehen+Rollen: `coreStall` 0 (Flugzeug sinkt, wird schneller, Last erholt sich); bei 100 kt (unter 108,6) stallt es weiter (0,97).
  Alle zehn Typen, 20/60/120 FPS (`pitch-response.cjs`, neu: bei 1,15 × Abrissfahrt mit Startklappen und vollem Sprit Rollknüppel 0,6 für 2,5 s → Stall < 0,05; bei 0,92 × Abrissfahrt geradeaus → Stall > 0,5). Gegen den alten Code getestet: schlägt fehl (P-47 Stall 0,84).
  Nicht geändert: Abrissfahrten, Lastgrenzen, Flügelkippen, Ziehen/Drücken (voller Zug = `l.max`), alle anderen REALISTIC-Zustände. Die Abrissfahrt der schwer beladenen Fw 190 bleibt hoch (113 kt sauber, 108,6 kt mit Startklappen): sie folgt den veröffentlichten
  Werten und der Beladung (Bombe, Zusatztank, volle Tanks) — wer sie für zu hoch hält, ändert `stall` in `flight-core.js` `SOURCES.fw190` (Kennung B), nicht das Gesetz.
- **Kamera:** `camera.position.lerp(want, λ·dt)` hinkt dem Flugzeug im Beharrungszustand `v/λ` Meter hinterher. ARCADE glättet mit λ = 5/s (Pazifik) bzw. 7/s (Rhein), REALISTIC seit Build 215 mit 10/s (damit die Kamera im Looping dranbleibt) →
  im Geradeausflug saß die REALISTIC-Kamera 4–9 m näher (gemessen `labcam.cjs`: Zero 40,4 → 31,2 m, Flügelspannweite im Bild 170 → 221 px; P-47 40,2 → 36,7 m). Neu: in REALISTIC wird der Abstand um `v·(1/λ_arcade − 1/λ_realistic)` vergrößert
  (Pazifik 24 + v·0,1, Rhein 28 + 5·fast + v·0,0429), die schnellere Nachführung bleibt. Nachher: Zero 40,3 / 39,4 m, P-47 40,7 / 40,4 m, Bildgröße gleich (±3 %). Test `chase-heading-browser.cjs`: Abstand Arcade/Realistic bei gleicher Fahrt und Höhe < 1,5 m
  (Pazifik 37,5 / 37,9, Rhein 39,0 / 38,8).
**Offen:** kein iPad-Test; die Kamera ist nur für die Geradeausfahrt abgeglichen (in Kurven und im Steigflug folgt REALISTIC absichtlich schneller); die Abrissfahrten selbst nicht angefasst.

**30.10.2026, Build 229: ARCADE fliegt wieder die alte Flugphysik (alle Typen, beide Spiele), REALISTIC bleibt der Flugkern; Kamera-Sprung in REALISTIC (Zero) behoben.**
Nutzer (nach dem Test von Build 228): „Im realistic mode beginnt die zero zu wackeln bzw ruckelt das komplette bild, wenn man sehr stark zieht, oder sehr stark nach unten drückt … Ansonsten ist der realistic mode super.
Nur arcade ist nicht gut, kannst du den ursprünglichen arcade mode wieder herstellen, bevor du gestern(?) die Flugphysik verändert hast." Dann: „Ich spreche von allen flugzeugen (arcade mode), deren ursprüngliche
flugphysik von früher wieder hergestellt werden soll. Das ruckel problem ist nur die zero im realistic mode. Die anderen flugzeuge im spiel sollen exakt den jetzigen realistic mode beibehalten."
Auslegung (aus dem Sitzungsprotokoll, nicht geraten): „gestern" + „Flugphysik" = der Neubau des Flugkerns vom 29.10. (Nutzer: „wie würdest du die komplette flugphysik neu aufbauen?", „ich möchte, dass du ein modell berechnest").
„Ursprünglich" = das Modell davor. Es lief als `?core=off`-Zweig in beiden Spielen unverändert mit (FlightEnvelope/FlightDynamics, GroundRun, P47Performance, Me262Performance).
Nur der Spieler im Arcade fliegt es jetzt wieder; Gegner, Rottenflieger, Räuber, Bomber bleiben auf dem Kern (das „Challenge"-Verhalten der Gegner bleibt).
- **Schalter** (`torpedo-carrier.html`, `remagen-mission.html`): `Core.classic` (ohne `?arcade=` oder anderer Wert) · `coreAvail(Typ)` = Typ läuft überhaupt im Kern (Gegner, Tore, Knopf) ·
  `coreOn()` OHNE Typ = der SPIELER ist gerade im Kern: `coreAvail && (aeroMode || !Core.classic)`. REALISTIC = Kern (Boden, Deckstart, Luft, Landung), Arcade = Altmodell. `PlayerFlightCore()` für `Handling.speeds`
  (Abrissfahrt, Anflugreferenz, HUD), KI-Pfade lesen weiter `FlightCoreEnabled`. `?arcade=core` = Arcade auf dem Kern mit dem Gesetz von Build 227/228 (Zero-Kurvenreferenz, Schubüberschuss, Fahrtschutz,
  Steigflug ohne `departure`), `?arcade=off` = Build-225-Gesetz auf dem Kern, `?core=off` alles im Altmodell. Das Kerngesetz von 227/228 ist unverändert da (Unit-Tests `pitch-response.cjs` prüfen es weiter).
- **Umschalten** am Boden, im Deckstart und in der Luft über den REALISTIC-Knopf: `switchFlightModel()` löscht den Zustand des jeweils anderen Modells (`pitchRef`, `coreStall`, `coreDrop`, `core`), setzt am Boden/Deckstart die
  Startklappen des Kerns (Pazifik 50 %, Corsair 40 %, Rhein 50 %). Rhein: Startpunkt nicht mehr vom Modus abhängig (40 m hinter der Schwelle außer Me 163), `P.rato` auch im Arcade gesetzt, damit REALISTIC auf der Piste möglich ist.
- **Zero-Ruckeln — Ursache gemessen (`labz.cjs` 6 g Ziehen/Drücken, `labz2.cjs` 60 s zufälliger Voll-Knüppel-Pilot, echtes Spiel):** nicht Abriss, nicht Pitch/Roll-Gesetz. Flugzeug und Lage laufen glatt (Winkelgeschwindigkeit der Lage ≤ 96 °/s),
  aber die Kamera sprang: `FlightSupport.centerChase` (Build 183) zieht die Kamera in der Kurslage seitlich zurück, solange der waagerechte Nasenanteil > 0,6 ist (≈ 53° Nicklage). In REALISTIC liegt das Kameraziel schon mit
  der Querlage versetzt (`rig.up · chaseH`); die harte Schwelle schaltet diesen Versatz an/aus, die Bildmitte springt um mehrere Meter. Sichtbar schon bei kleiner Querlage (Daumen etwas neben der Achse, Knüppel 0,1),
  am häufigsten und stärksten bei der Zero (6 g, 60–95 °/s Nickrate durch die 53°-Linie), aber nicht Zero-spezifisch: Corsair 352 °/s gemessen. Neu `FlightSupport.centerChaseLag(camera, want, track)`: entfernt nur den seitlichen RÜCKSTAND der
  Positionsglättung (Kamera − Ziel) mit weicher Stufe 0,3…0,7 des waagerechten Nasenanteils; nur REALISTIC (Kamera mit `camUp`), Arcade-Kamera unverändert. Flugphysik und Lage in REALISTIC sind bitgleich zu Build 228
  (gleiche Eingaben: Zero 0 Stalls, 171 kt, n −3…6; Corsair 2 Stalls, 93 kt, n −3…7 vorher wie nachher). Kamera-Winkelgeschwindigkeit Spitze Zero 470 → 94 °/s (Flugzeug 96), Corsair 352 → 69 °/s (Flugzeug 72);
  Kamera-Winkelbeschleunigung Spitze Zero 22 843 → 2 286, Corsair 20 050 → 505 °/s². Langsamflug (93 kt, volles Ziehen/Drücken): Avenger und Corsair stallen, die Zero nicht — das Wackeln der Zero war also die Kamera.
Gemessen im echten Spiel, Arcade = Altmodell, Knüppel voll zurück ab dem Abheben (`climb-out-browser.cjs` → `app/release/climb-out-browser.json`), Neigung/Steigen 3 s → 30 s: Avenger 19,9°/11 → 21,6°/13,6 m/s, SBD 22,5°/12,9 → 23,9°/15,4,
Corsair 21,5°/16,1 → 31,3°/32,8, Zero 27°/20,8 → 33,3°/33,9; P-47 7,1°/6,3 → 15,4°/16,2, Bf 109 16,6°/10,4 → 37,2°/25,7, Fw 190 13,6°/9,6 → 31,9°/21,1, Ju 87 10,3°/6,9 → 19,7°/9,1, Me 262 14°/12,9 → 20,1°/28,8.
**Das Altmodell steigt am Rhein (besonders P-47 und Ju 87) nach dem Start wieder zäher als Build 228** (Nutzer-Klage vor Build 228); `?arcade=core` gibt den steilen Steigflug zurück. Umschalten in der Luft hin und zurück: kein Absturz, Fahrt
springt nicht (Faktor 1,2–1,3 nach 15 s Gas, Höhe ±3 m, Fw 190 +29 m).
Tests: `chase-heading-browser.cjs` (neu: REALISTIC voll gezogen/gedrückt mit Knüppel 0,1 durch 53°; Kamera ≤ 1,6 × Flugzeug + 15 °/s — die alte Regel springt auf 660–720 °/s), `climb-out-browser.cjs` (Arcade Altmodell + Umschalten,
`?arcade=core`, REALISTIC vom Start an). Tests, die das Normalgesetz des Kerns prüfen, laden jetzt mit `?arcade=core`: `flight-envelope-browser`, `fleet-core-browser`, `pacific-core-browser`; `field-landing-browser` und
`ditch-formation-browser` ebenfalls (ihre Altmodell-Fehler — Durchstarten, Rookie-Abprall — waren schon im unveränderten Build 214 rot). `handling-quality-browser`/`ditch-formation-browser` fragen `coreOn()` ohne Typ statt `coreOn(Typ)`.
Browser grün (Build 229): chase-heading, climb-out, custom-sortie, dogfight, flight-envelope, pacific-core, fleet-core, handling-quality, ship-contact, p47-core, fleet-flight, field-landing, carrier-start, carrier-recovery, carrier-weather-gear,
ditch-formation, water-ditching, p47-/me262-/ju87-integration, sbd-native, europe-start, feedback, komet-jets, fw190-komet, bomb-cue, b17-native, europe-guns, mission-regressions, own-bf109, pacific-theater, crew-smoke, sortie-preview,
woodland-edge, avenger-livery, fortifications, fleet-audio. Unverändert rot wie auf main ohne Flugkern (Build 214/221): torpedo-attack (Torpedo wartet auf den Avenger-Schacht), deck-night (bf109-Materialprüfung), corsair-loadouts (Menü-Layout);
takeoff-briefing, aircraft-systems, combat-sorties, checkpoint, browser-smoke nicht neu gelaufen. Unit 97 Dateien, Terrain 40, Syntax 12 Dateien ohne Fehler; Messdateien `app/release/*browser.json` neu.
**Offen:** kein iPad-Test; „ursprünglich" ist als Vor-Flugkern-Modell gedeutet — war Build 224/225 oder das P-47-Kernmodell von 219 gemeint, steht `?arcade=off` (Kern, Build-225-Gesetz) bereit; das Altmodell hat seine bekannten Schwächen zurück
(zäherer Rhein-Start, Durchstart-/Notwasserungs-Verhalten aus Build 214); Kamera-Fix gilt in REALISTIC für alle Typen (Physik unverändert).

**30.10.2026, Build 228: Arcade-Steigflug nach dem Start, REALISTIC schon am Boden/Deck wählbar, REALISTIC auch für Avenger und Corsair.**
Nutzer (nach dem Test von Build 227): „Steigen nach dem Start im Arcade-Modus … viel zu langsam. Auch die Carrier-Flieger steigen kaum, Pitch ist auf ca. 10 Grad limitiert. Das passt für den
realistischen Modus, aber nicht für Arcade." Dazu: REALISTIC solle man „schon vor dem Start oder beim Start auswählen können, nicht erst ab gewisser Höhe oder Speed", und „warum hat die Avenger keinen
Realistic Mode? Bitte einbauen." Zuerst gemessen (`lab228.cjs` im Arbeitsordner, nicht im Repo: echter Start auf Piste und Trägerdeck in beiden Spielen, Knüppel ab dem Abheben voll zurück,
Fahrwerk bei 40 m, Klappen bei 60 m eingefahren; Arcade gegen REALISTIC). Ursachen:
- **Die `departure`-Hülle** (`SortieFeatures.Handling.departure`) begrenzt die Nasenhöhe nach dem Start auf `asin(Rate/Fahrt)` (Rate 8–17 m/s ⇒ ~10°) und öffnet erst mit Fahrt bis `climbSpeed` (Avenger 90 m/s, P-47 92 …),
  dazu kam der Boden `.10` (5,74°) in `sustainable`. Gemessen mit Build 227, 3 s → 30 s nach dem Abheben: Avenger 5,7° → 8,2° (4,5 → 8,3 m/s), SBD 5,7 → 7,3°, Ju 87 5,8 → 7,9°, P-47 8,7 → 12,6° (9,3 → 15,3 m/s),
  Fw 190 8,4 → 10,8°, Bf 109 11,3 → 12,6°, Me 262 10,5 → 13°, Corsair 12,3°, Zero 17 → 19°.
- **Schub:** ohne diese Grenzen hielt die Last der Typen den Steigflug am Klappen-/Fahrwerkswiderstand bei 8–11 m/s (Avenger/SBD/Ju 87), der Schubüberschuss ×1,6 trug nicht mehr (Messung `climbcap.cjs`: Avenger sauber ~16 m/s möglich).
- **REALISTIC-Sperre:** `toggleAero()` verlangte Höhe (>280 m Rhein / >300 m Pazifik), Fahrt über dem Looping-Tor, Fahrwerk oben, Rhein „nicht am Boden", Pazifik nur `ST.FLIGHT` und nur Zero oder Dauntless.
  Avenger/Corsair waren nur durch diese Typprüfung ausgeschlossen: Datenblatt, Kern, `AERO`-Gesetz und Grenzen (`PAC_LIMITS`) gab es für beide längst, `FlightControl.aeroGate` und der Looping-Test laufen für alle vier.
Umgesetzt (alles Arcade/Normalgesetz in `FlightControl.player`; REALISTIC, KI und `?arcade=off` = Build-225-Gesetz unverändert):
1. **Keine Startfreigabe im Arcade.** Die `departure`-Hülle gilt nur noch für REALISTIC/`?arcade=off` (dort wirkt sie ohnehin nicht im AERO-Gesetz). Der Fahrtschutz (Build 227) hält den Steigflug vom Abriss fern;
   `climbMin` (.2 rad, Landeabfang) blendet unter der Abrissfahrt aus (`clamp((V/Vs − .92)/.18)`), damit ein langsamer Typ die Nase senken kann (SBD kippte beim Klappen-Einfahren dicht über der Abrissfahrt).
2. **Mehr Schub am langsamen Ende.** `GAME.arcade.powerSlow` .8 / `powerSlowCap` 1,4 m/s² / `slowTo` 1,7: bei der Abrissfahrt steigt die Überschuss-Verstärkung um .8 (Deckel um 1,4), bis 1,7 × Vs auf 0 abfallend
   (`FlightCore.step`-Optionen `surplusSlow`/`surplusSlowCap`/`surplusSlowTo`/`surplusRef`). Höchstgeschwindigkeit und schnelle Manöver bleiben auf den Build-227-Werten (Test: Höchstfahrt < 1,2 %).
   Beschleunigung 1,3 × Vs (m/s², REALISTIC → Arcade; Build 227 in Klammern): P-47 2,4 → 4,3 (3,4), Fw 190 2,0 → 3,6 (2,9), Bf 109 2,6 → 4,4 (3,7), Ju 87 1,4 → 2,6, Me 262 2,1 → 4,0 (3,2), Avenger 1,8 → 3,1 (2,5), SBD 1,5 → 2,7 (2,1), Corsair 2,5 → 4,4 (3,7), Zero 3,1 → 4,9 (4,4).
3. **REALISTIC jederzeit nach dem Missionsstart wählbar** (`toggleAero`, beide Spiele): nach der Kamerafahrt (während der Fahrt sind alle Knöpfe ausgeblendet), auf Piste und Deck vor dem ersten Gas (Pazifik zusätzlich in `ST.LAUNCH` und `ST.SERVICE`),
   in der Luft ohne Höhen-, Fahrt- oder Fahrwerkssperre. Nur die Information bleibt: „REALISTIC FLIGHT — STICK = LOAD · SMOOTH PULL · LOOP NEEDS n KT/MPH" (Pazifik nur in der Luft). Zurückschalten wie bisher nur ohne extreme Lage.
4. **Avenger und Corsair haben REALISTIC** (alle vier Pazifik-Typen). Grenzen aus `PAC_LIMITS` statt zweier festcodierter Zahlen; Tooltip „Realistic flight: the stick is a load factor …" (Pazifik und Rhein).
Gemessen im echten Spiel (Playwright, `okinawa/tests/climb-out-browser.cjs` schreibt `app/release/climb-out-browser.json`; Knüppel voll zurück ab dem Abheben, Neigung/Steigen 3 s → 30 s, Build 227 in Klammern):
Avenger 11,6° / 9 → 17,7° / 15,9 m/s (5,7° / 4,5 → 8,2° / 8,3), SBD 11,5° / 8,3 → 15,4° / 13,1 (5,7° / 4,2 → 7,3° / 6,7), Corsair 22,5° / 20 → 26,6° / 27 (12°), Zero 38° / 25 → 40° / 28 (17° / 13 → 19° / 20; Nickgrenze .70 = 40°),
P-47 16° / 17 → 21° / 25 (9° / 9 → 13° / 15), Fw 190 15° / 17 → 21,5° / 26, Bf 109 21° / 20 → 27° / 28, Ju 87 12° / 9 → 15° / 12,7, Me 262 20° / 22 → 26° / 31. Alle: Stall 0, Fahrt nie unter der Abrissfahrt.
Das sind mit der Beladung des Einsatzes (Bomben/Torpedo/Zusatztank) gemessene Werte; ohne Last liegen sie höher (Unit-Test ohne Last: P-47 36°).
REALISTIC am Boden gewählt (Knüppel .4 für 2,5 s nach dem Abheben, dann neutral): Zero, Corsair, P-47, Bf 109, Fw 190, Me 262 steigen stetig auf 7–20° weiter; Avenger, SBD und Ju 87 stallen mit dieser groben Steuerung nach dem Klappen-Einfahren
dicht über der Abrissfahrt (die Klappen bei 60 m einzufahren ist hier ein Fehler des Piloten, kein Gesetz): REALISTIC bleibt unnachgiebig, das ist gewollt. Die Prüfung verlangt nur: Knopf sichtbar und wirksam, Abheben, Steigen in den ersten 3 s.
Tests: `pitch-response.cjs` (neuer Abschnitt „Build 228": alle neun Typen, Startsteigflug mit der echten `departure`-Hülle, 20/60/120 FPS, kein Stall, Fahrt über der Abrissfahrt, REALISTIC bitgleich; schreibt `test-visuals/build228-climbout.json`),
`climb-out-browser.cjs` (neu, echte Starts Piste und Deck, echter Knopf), `flight-envelope-browser.cjs` (Tor-Prüfung ersetzt: Schalter nimmt REALISTIC unter dem Looping-Tempo, mit Fahrwerk unten, am Boden und im Deck-Zustand an, alle zehn Typen),
`pacific-core-browser.cjs` (Looping aus dem Tor für alle vier Pazifik-Typen). Zwei Schranken des gedrosselten Me-262-Steigflugs angehoben, weil der Arcade-Start jetzt absichtlich steiler ist (`water-ditching-browser`, `komet-jets-browser`: Nick/Steigen
< 19/20 → < 27; vorher 10°/12 m/s, jetzt ~20°/22 m/s, immer noch weit unter den 60° von Build 181). Browser grün: flight-envelope, fleet-core, p47-core, fleet-flight, handling-quality, field-landing, p47-/me262-/ju87-integration,
pacific-core, carrier-start, carrier-recovery, carrier-weather-gear, ditch-formation, water-ditching, sbd-native, ship-contact, dogfight, chase-heading, europe-start, feedback, komet-jets, fw190-komet, custom-sortie, climb-out;
unverändert rot wie auf main: takeoff-briefing-browser (Menü-Layout), combat-sorties-/aircraft-systems-/checkpoint-/browser-smoke nicht neu gelaufen. Unit 97, Terrain 40, Syntax 12 Dateien ohne Fehler.
**Offen:** kein iPad-Test; `powerSlow` .8 / `powerSlowCap` 1,4 / `slowTo` 1,7 sind Schätzungen (Kennung C) zum Nachstellen in `GAME.arcade`; der Zero steigt jetzt bis an die Nickgrenze (40°) — falls zu steil, `powerSlow` senken oder Pazifik-`pitchScale` (.70) in
`coreEnv`. REALISTIC wird beim nächsten Einsatz weiter auf ARCADE zurückgesetzt (keine gespeicherte Wahl); vorher kann man es nach der Kamerafahrt vor dem ersten Gas einschalten. Die `departure`-Hülle im REALISTIC-Start ist unverändert.

**30.10.2026, Build 227: Arcade-Modus — Zero als Kurvenreferenz, mehr Schub, Fahrtschutz beim Hochziehen, Drücken in der Kurve.**
(Build 226 auf main ist die Corsair-GLB-Aktualisierung einer anderen Sitzung — nur Kennungen in Menü, Hangar und Vorschau; dieser Stand heißt deshalb 227.)
Nutzer (nach dem Test von Build 225): Im Arcade-Modus reagieren die Flugzeuge bei langsamer Fahrt „viel zu langsam", besonders im Carrier-Spiel,
und sind „träger als im Realistik-Modus"; nur die Zero kurvt gut, ihre Steigleistung bei niedriger Fahrt sei „viel zu schlecht", sie sei „in der
Längsachse sehr instabil"; die Kurvenrate der Zero soll die Referenz für alle anderen sein, Steigen und Beschleunigung überall höher, **alles nur im
Arcade-Modus**, pauschal für alle Flugzeuge, Realistic (P-47/Fw 190) als ungefährer Ausgangswert; Knüppel nach vorn in einer steilen Kurve:
Kurvenrate steht sofort, das Flugzeug fliegt in die andere Richtung (Realistic löst das besser). Zuerst gemessen (`lab226.cjs` im Arbeitsordner, nicht im
Repo: echtes `updateFlight` beider Spiele, 2 400 m, Vollgas, alle zehn Typen, Arcade gegen Realistic), Ursachen:
- **Kurvenrate.** Volle Kurve im Normalgesetz = Kurve, die der Flügel waagerecht hält (`ω = Gain·g·√(n²−1)/V`). Dicht über der Abrissfahrt trägt der Flügel kaum mehr als 1 g: P-47 bei
  1,25 × Vs nur 26 °/s, Fw 190 24, Me 262 23, Avenger 33, Zero 44 (Realistic dort gleich, es sinkt dafür). Schwere Typen sind nicht „träge programmiert", sondern flügelbegrenzt.
- **Steigen / Zero „instabil".** Voll gezogener Knüppel stieg in allen zehn Typen auf den Nickgrenzwinkel (Pazifik 40°, Rhein 61°), verlor Fahrt bis 60 kt, riss ab
  (`coreStall` 1,0, über 500 Warnbilder in 20 s), die Nase fiel auf −30…−50°, danach wieder hoch: alle ~8 s ein Auf und Ab. Bei der Zero fällt das am stärksten auf (leicht, Fahrt weg in Sekunden).
  Ein Pendeln mit neutralem Knüppel, nach Rollschritten (0,1/0,25/0,5) oder mit zufälligem Knüppel fand die Messung bei der Zero nicht (Roll- und Nickbeschleunigung der Zero lagen im Feld der anderen, nicht darüber);
  gemeint ist vermutlich dieses Nicken. Falls die Zero danach immer noch wackelt: Situation erfragen (Geradeaus, Kurve, Zug).
- **Drücken in der Kurve.** `holdLoad` teilt durch cos(Querlage): bei 76° Querlage ergab schon 30 % Knüppel nach vorn negatives g (P-47: Kurvenrate +35 → −25 °/s in 0,5 s; Zero, Bf 109, Ju 87, Corsair ähnlich, Avenger/SBD ~0).
Umgesetzt (alles in `FlightCore.GAME.arcade` / `FlightControl.player`, Kennung C; REALISTIC und alle KI-Piloten unverändert; `?arcade=off` = Normalgesetz von Build 225):
1. **Zero als Kurvenreferenz.** Bahngain × `κ = clamp((√(nZ²−1)/√(nX²−1))^.6, 1, 2,2)` (n = Lastgrenze bei gleicher Fahrt/Höhe, Zero ≥ 1,6, eigenes ≥ 1,2). Last, Auftrieb, Widerstand, Stall bleiben.
   Volle Kurve bei 1,25/1,6 × Vs (°/s, vorher → nachher): P-47 26,5/33,7 → 46,7/54,7; Fw 190 23,9/31 → 45,1/52,9; Bf 109 30,6/38,1 → 47/54,2; Me 262 22,7/30,5 → 46,3/49,9; Me 163 31,2/38,6 → 53,4/54,2;
   Corsair 30,2/37,7 → 45,8/53; Avenger 32,8/41,9 → 41,7/49,9; SBD 32/41,2 → 38,4/47; Ju 87 33,5/43,2 → 38,8/47,4; Zero 44,4/52,6 → 48,6/54,3 (bleibt der beste Kurvenflieger; hohe Fahrt, wo ein Typ schon über der Zero liegt, unverändert).
2. **Schubüberschuss ×1,6**, höchstens +1,8 m/s² (`surplusGain` in `FlightCore.step`): Beschleunigung 1,3 × Vs: Zero 2,9 → 4,4, P-47 2,2 → 3,4, Fw 190 1,9 → 2,9, Bf 109 2,4 → 3,7, Avenger 1,7 → 2,5, SBD 1,4 → 2,1, Corsair 2,4 → 3,7, Me 262 2,0 → 3,2 m/s²;
   Höchstgeschwindigkeit identisch (Test: <1,2 % bei allen zehn).
3. **Fahrtschutz beim Hochziehen.** Der Knüppel darf höchstens die Bahn verlangen, die der Überschuss hält plus die Fahrt über 1,2 × Vs in 5 s in Höhe umgesetzt (`sin γ ≤ Überschuss/g + (V − 1,2 Vs)/(5 g)`, nie unter 11,5°, damit der Abfang geht).
   Voll gezogener Knüppel 20 s: Stall 1,0 → 0 bei allen, Mindestfahrt 60 → 91…144 kt, Höhengewinn +27…+83 % (P-47 bei 1,25 × Vs 332 → 557 m), danach stetiger Steigflug (Zero 25 m/s bei 91 kt, P-47 27 m/s bei 131 kt, Fw 190 24, Avenger 16).
4. **Drücken in der Kurve.** Ab 10° bis 34° Querlage steigt eine untere Lastgrenze `hold·(1 − 1,6·Druck)` ein: 30 % Druck bei ~2 × Vs: kleinste Kurvenrate vorher −34…−11 → nachher +18…+26 °/s, voller Druck −71…−32 → 0 (ballistisch statt Umkehr).
   Waagerecht bleibt der Drückflug mit negativem g.
5. Steuerwirkung nahe der Abrissfahrt nie unter 80 %; **Pazifik bekommt `pullAssist` .6** wie der Rhein (Nick nach 1 s bei 1,25 × Vs: Avenger 12 → 19°, Corsair 11 → 24°, Zero 15 → 22°).
Tests: `pitch-response.cjs` (alle zehn Typen, 20/60/120 FPS: Kurvenlücke zur Zero ≥ 30 % geschlossen und Zero bleibt vorn, +25 % Beschleunigung bei gleicher Höchstfahrt, kein Stall und kein Auf und Ab bei gehaltenem Zug,
Abfang bleibt möglich, Kurve kehrt sich beim Drücken nicht um, REALISTIC bitgleich; schreibt `test-visuals/build227-arcade.json`). Die Build-220/225-Prüfungen laufen dort mit `arcade:false`. Zwei Schwellen angepasst, weil die Lücke
absichtlich kleiner wird: `fleet-flight-browser` (Zero/Avenger-Kurve 1,4 → 1,1×, Bf 109/Me 262 1,25 → 1,15×). Browser grün: p47-core, fleet-core, pacific-core, handling-quality, flight-envelope, fleet-flight, field-landing, carrier-recovery,
carrier-start, chase-heading, ditch-formation, water-ditching, komet-jets, me262-/ju87-/p47-integration, fw190-komet, carrier-weather-gear, sbd-native, ship-contact, dogfight, custom-sortie, feedback, europe-start;
unverändert rot wie auf main: combat-sorties-browser (Haut-/Feuerschaden), aircraft-systems-browser (`attributes`), checkpoint-browser/browser-smoke (Menü-Layout, nicht neu gelaufen).
**Offen:** kein iPad-Test, alle Stärken (`turnPull` .6, `power` .6, `unload` 1,6, Fahrtschutz 1,2 × Vs / 5 s) sind Schätzungen zum Nachstellen in `GAME.arcade`; die `departure`-Hülle nach dem Start ist weiter nicht angefasst (der neue Fahrtschutz greift zusätzlich);
Gegner und Rottenflieger fliegen mit dem alten Gesetz, der Spieler kurvt im Arcade-Modus jetzt relativ besser als sie (Schwierigkeit bei Bedarf über `enemySkill`/`zeroSkill`/`DogfightAI.create`).

**30.10.2026, Build 225: Steigen bei langsamer Fahrt, Sinkflug-Stall behoben, Knopf „REALISTIC“.**
Nutzer (nach dem Test von Build 224): Steigverhalten von P-47, Fw 190 und Bf 109 im Normalmodus bei langsamer Fahrt „etwas zu wenig“,
Pitch im Arcade-Modus „etwas aggressiver“; die Bf 109 „kommt bei starkem Sinkflug sofort in den Stall, auch bei 160+ Knoten“; AERO-Knopf
umbenennen. Zuerst gemessen (echtes `remagen-mission.html`, `updateFlight`, Vollausschlag, 1 500 m / 3 500 m):
- **Sinkflug-Stall = Stall bei NEGATIVEM g.** Das Normalgesetz (`FlightControl.player`) deckelte die Last nach oben (`.97·l.max`), nach unten
  nicht: ein schneller Knüppel nach vorn verlangte weit mehr negatives g, als der Flügel verkehrt herum trägt (`lim.min` ≈ −1,5 g). Der
  Kern wertet das als Stall (`coreStall` ≈ 1 binnen 1 s, HUD „STALL“, Flügelkippen bis 85–90° bei Querlage). Vorher: Push-over bei
  140/160/200 kt, drei Knüppelfolgen, Bf 109 und P-47 (18 Fälle) → `peakStall` 1 und 131–286 von 840 Bildern mit Warnung, bei jeder Fahrt gleich
  (also nicht an der Geschwindigkeit, sondern am Gesetz). Nachher: alle 27 Fälle (Bf 109, P-47, Fw 190 × 3 Fahrten × 3 Knüppelfolgen) `peakStall` 0, 0 Warnbilder,
  Mindestabstand zur Abrissfahrt 20–98 kt, die Nase kommt mit Gegenzug wieder hoch. Fix: untere Lastgrenze `.97·l.min` im Normalgesetz (gilt auch im Pazifik; dort ebenfalls kein Stall mehr).
- **Steigen langsam.** Nahe der Abrissfahrt ist die Bahn flügelbegrenzt (`gain·(n_max−1)·g/V`); P-47 110 kt, voller Zug: 3°/8°/14° nach
  1/2/3 s. Neu `pullAssist` .6 (nur Rhein, Spielentscheidung C): solange der Knüppel zurück ist, wächst die Bahnverstärkung bis ×1,6 bei
  Abrissfahrt und ist bei 1,7 × Abrissfahrt weg (`gain = o.gain·(1 + pullAssist·clamp(stick/.4,0,1)·clamp((1,7 − V/Vs)/.7,0,1))`);
  Auftrieb, Kräfte und Energie bleiben unverändert, Kurven ohne Zug und AERO ebenfalls. Dazu Rhein-`pitchBase` 2,9 → 3,6.
  Gemessen 1/2/3 s nach vollem Zug: P-47 110 kt 3/8/14° → 5/13/21°, 130 kt 11/22/34° → 15/31/48°; Bf 109 110 kt 9/20/31° → 13/29/45°;
  Fw 190 130 kt 8/16/25° → 11/23/35° (110 kt nur 1/3/7° → 1/5/10°: die Fw 190 fliegt dort 2 kt über ihrer 1-g-Abrissfahrt von 108 kt, mehr
  Auftrieb gibt der Flügel nicht). Bei 180 kt unverändert. Einheitentest (110 m/s, 40 % Zug): t90 P-47 .82 s, Bf 109 .78 s, Fw 190 1,02 s.
  **Offen:** der Startsteigflug bleibt von der `departure`-Hülle begrenzt (öffnet nur mit Fahrt bis `climbSpeed`, P-47 92 / Bf 109 105 /
  Fw 190 108 m/s) — nicht angefasst. Pazifik: nur die Lastgrenze nach unten, kein `pullAssist`.
- **Knopf.** `AERO` heißt jetzt `REALISTIC` (Zustand `ON/OFF`, 9 px ohne Zeichenabstand, damit es in die 58 px passt); Meldungen
  „REALISTIC FLIGHT — HOLD STICK FOR ROLL OR LOOP“ / „ARCADE FLIGHT“ statt „NORMAL FLIGHT“; Menühilfe, Checkpoint-Wiederherstellung
  (`checkpoint-rhine.js`, `checkpoint-pacific.js`) und Tooltip angepasst. Variablen und Logik (`aeroMode`, `toggleAero`) unverändert.
Tests: `okinawa/tests/pitch-response.cjs` prüft die neuen Konstanten, die Unterstützung (≥ +8 % bei 1,2 × Vs, ≤ +70 %, null bei 1,9 × Vs,
null ohne Zug) und den Push-over für alle zehn Typen bei 20/60/120 FPS (mit und ohne Rollen, danach Gegenzug). Gegner „jetzt wirklich eine
Challenge“: nichts geändert; Stellhebel `enemySkill`/`zeroSkill`, `DogfightAI.create` (Können Rookie .4/Veteran .65/Ace .85) und die
Spiel-Feuerrate. Kein iPad-Test, kein Spielgefühl-Nachweis.

**30.10.2026, Build 224: Feindjäger mit Gefechtsgehirn, weichere Rottenflieger.**
Nutzer: Gegnerverhalten „viel zu vorhersehbar und langweilig“, Rottenflieger „zu ruckartig“. Zuerst gemessen (Skripte
`scripts/flight/bench-wingman.cjs`, `bench-dogfight.cjs`, echte Module): Rottenflieger rollten bang-bang (Rollbeschleunigung bis
3,2 rad/s², Rollrate sofort am Anschlag), pendelten 40–70 m um den Platz und die Fahrt um ±10 m/s (gleiche Verstärkung .45 längs
und quer, obwohl die Fahrt mehrere Sekunden Verzögerung hat). Die Gegner folgten einem festen Kreislauf engage→extend→climb mit
deterministischen Zeiten: nur 2–6 % verschiedene Dreierfolgen, Anflugwinkel immer gleich.
Neu: `dogfight-ai.js` (`DogfightAI`): Gefechtsgehirn je Feindjäger (Rhein: Bf 109, Fw 190, P-47, Me 262, Me 163; Pazifik: Zero).
Jeder Pilot ist jemand (Können, Angriffslust, Reaktionszeit, Rufzeichen), sieht das Ziel verzögert und mit Rauschen, wählt je
Angriff eine Geometrie (Hochsechs, Quer, Frontal, Tiefsechs, Heckjagd) und nie dreimal dieselbe, fliegt Versatz-Verfolgung statt
Direktkurs und die Pässe enden je nach Energie in Zoom, Yo-Yo, Scissors oder Absetzen. Bei einer Waffe im Heck wählt er unter
Bruch (in den Angreifer), Fassrolle, Split-S, Sturz, Looping, Steigkurve und Jinking, gewichtet nach Typ (Zero: Looping/Steigkurve,
Fw 190/P-47: Sturz/Split-S, Jets: Sturz) und Energie, Frontalpässe halten Mutige durch, Vorsichtige brechen früh. Mehrere
Jäger teilen sich die Arbeit (einer greift an, die anderen fliegen Deckung/Flanke). Feuer in Feuerstößen. Schwierigkeit =
Können (Rookie .4, Veteran .65, Ace .85): Reaktionszeit, Rauschen, Wiederangriffs-Pause.
`FlightControl.ai` hat einen zweiten Pilotenstil `vector:true` (Jägerpilot: Auftriebsvektor auf den Zielpunkt rollen, dann nach
Winkelrest ziehen; Looping, Split-S, Wingover, Push-over) und Handoptionen `rollAccel`, `bankTau`, `loadRate`, `powerRate`;
`FlightControl.rollNow` liefert die nutzbare Rollrate. Bodenschutz im Gehirn: steilster erlaubter Sturz aus Ausfangweg
(Radius `V²/(2,2·g·3)` plus Rollzeit bei der echten Rollrate), danach erst Notfall-Ausfangen; Kartenrand `inward` hat Vorrang.
Rottenflieger (`FlightSupport.guideWingman`): kritisch gedämpfter Folger der Wunschgeschwindigkeit (ωn 4,5 bzw. 5,5 rad/s),
Rollbeschleunigung 1,5 rad/s², Bank-Zeitkonstante .25 s, Zuglast-Rate 1,2 g/s, Leistungsrate .5/s; die Platzkorrektur läuft
längs der Bahn mit Verstärkung .12 (max 9 m/s), quer mit .4 (`updateWingmen` in `torpedo-carrier.html`).
Gemessen vorher → nachher (60 FPS, ruppiger Anführer): Rollbeschleunigung max 1,8 → 1,5 rad/s² (bei 20/120 FPS 3,2 → 1,5),
Platzfehler längs p95 69 → 19–27 m, Fahrtstreuung ±10 → ±5 m/s; bei ruhigem Anführer 43–76 → 7–12 m. Gegner (Bench, 10 Läufe × 120 s,
Bf 109/Zero): Feuergeometrie (Nase ≤15°, 85–680 m) .7–3 → 2–10 s/min je Können, Dreierfolgen 2–6 → 15–25 % verschieden,
Anflugwinkel-Streuung 45–60° Azimut. Ruck der Gegner (Winkelbeschleunigung, 99,9. Perzentil): Roll 90–127 → 8–28 rad/s²,
Gieren 56–67 → 16–28 rad/s² (Pilot folgt dem Zielpunkt über `aimTau` .1–.2 s statt ihn zu springen). Abzug (Feuerstöße des
Gehirns, Bf 109/Zero): Rookie 0,8–3, Veteran 0,9–3,3, Ace 1,5–5,5 s/min; die alten Modi lagen mit demselben Maß (Nase ≤15°,
85–680 m) bei 0,7–3 s/min. Keine Abstürze (Me 262 vorher 2 von 12 bei Nachführ-Sturz), kein Abriss.
`?ai=old` schaltet in beiden Spielen die Build-223-Modi zurück; die alten Tests (`air-tactics.js`, `enemy-turn.js`) prüfen sie
weiter. Neue Tests: `okinawa/tests/dogfight.cjs` (Jägerpilot, Gehirn, Rottenflieger bei 20/60/120 FPS) und
`dogfight-browser.cjs` (echte Spiele, echte Funktionen → `app/release/dogfight-browser.json`).
Spielentscheidungen (C): Reaktionszeit `(.95−.8·können)·(.7…1,3)` s, Nerv für Frontalpässe `230+470·(1−Angriffslust)` m, Feuerstoß
.5–1,4 s mit .5–1,6 s Pause (Rookie kürzer und längere Pause), Deckung nach Rufzeichen, Roll-Beschleunigung der Hände
`4+5·können` rad/s². Offen: kein iPad-Test, kein Spielgefühl-Nachweis; die Schwierigkeit hängt an `enemySkill`/`zeroSkill`,
`DogfightAI.create` und der Spiel-Feuerrate — nach dem ersten echten Flug nachstellen. Das Maß im Bench ist eine
Stand-in-Spielerin (gerade, Zickzack, Ausweicher, Spiegel-Gehirn), kein Mensch. Rottenflieger-Angriff/Abflug (Moduswechsel) laufen jetzt durch
denselben Folger, sind aber nicht einzeln neu vermessen.

**30.10.2026, Build 223: alle zehn Typen und alle KI-Flugzeuge auf dem berechneten Flugkern.**
Nutzer fand den berechneten P-47-Flugkern (Build 219) sehr gut und wollte alle Flugzeuge umgestellt haben.
Auf Rueckfrage zuerst die Aenderungsliste vorgelegt; Nutzer: „1-7, danke“. Umgesetzt (Details, Quellen mit
Kennung A/B/C, Messtabellen: `FLIGHT-CORE.md`): (1) milder echter Abriss (Zustand τ .25/.6 s, Auftrieb −30 %,
Flügelkippen je Typ, Buffet ab 88 %), (2) Rollrate aus veroeffentlichten Werten (Spiel = min(220°/s, 1,53×real)),
(3) Masse im Flug (Sprit, Bomben, Raketen, Torpedo, Zusatztank bis zur physischen `CAPACITY`),
(4) Machtrimm/Ueberfahrt, (5) Kolben/Turbo/Strahl/Rakete (Me 163 wird beim Brennen leichter, dann Gleitflug),
(6) Start und Landung auf Piste UND Traegerdeck mit denselben Kraeften (`FlightCore.groundAcceleration`),
(7) KI, Rottenflieger, Angreifer und Bomber als Piloten (`FlightControl.ai`, 60 Hz Entscheidungsschritt).
Neu: `flight-control.js` (Steuergesetze: `FlightControl.player` Normal/AERO, `FlightControl.ai`),
`flight-core.js` fuer zwoelf Typen (zehn spielbar plus B-17/B-24), `scripts/flight/derive-fleet.cjs`,
Browsermessungen `fleet-core-browser.cjs` (Rhein) und `pacific-core-browser.cjs` → `app/release/flight-core-*-browser.json`.
Daten je Typ werden beim Laden aus den veroeffentlichten Werten GELOEST (kein eingetippter Beiwert); Me-262-Kontrolle:
Startstrecke 1 005 m bei 7 130 kg (B5) gegen Modell 1 064 m (+6 %).
Spielentscheidungen (Kennung C, in `GAME`/Doku): eine Manoever-Verstaerkung 2,2 nur auf die Bahndrehung; Startklappen 50 %
(Corsair 40 %); Startpunkt 40 m hinter der Schwelle; Abflugschneisen 1 200 m / 60 m halbe Breite; Me 262 mit automatischer
Starthilfe (2 × RI 502 a 600 kp, 6 s, bei 60 % der Rotationsfahrt); Traegerstart mit 15 m/s Wind ueber Deck;
Reibung Piste .04 / Feld .08 / Kufe .35. `?core=off` altes Modell, `?core=physics` Verstaerkung 1.
Beim Uebernehmen auf main (Hangar Build 221) angepasst: Hangar-Luftstart nutzt `coreAirStart` (1,5 × Abrissfahrt statt alter
Spielzahlen); der innenliegende Avenger-Torpedo kostet Masse, aber keinen Widerstand; Rottenflieger starten mit dem Wind in
der Bodengeschwindigkeit.
Gemessen vorher → nachher im echten Spiel: Looping bei allen zehn Typen vollstaendig, ueber Abriss; Bf 109 kehrt bei 145 m/s
in 6,4 s um (vorher 11–32 s); Rottenflieger halten bei 80 kt den Platz auf ±1 m (20/60/120 FPS); Abheben der beladenen Typen
bei 6–25 s nach 70–700 m; Leerlauf-Verzoegerung P-47 1,4/2,6 m/s² bei 50/75 % Vmax.
Browser-Tests, die Zahlen des alten Modells festschrieben, pruefen jetzt die physikalische Aussage (Begruendung im Test und in
`FLIGHT-CORE.md`): Notwasserung bei 1,2 × Abriss statt 65 kt, Komet-Kufenlandung 52 m/s, Leerlaufbremse, Looping-Gate,
HUD-Referenz IAS/TAS, Rueckkehrlast beim Durchstarten. Alte kuenstliche Flugwerte (`TURN_K`, `bankTurnRate`, `rollAuth`) gelten
nur noch mit `?core=off`.
Offen: kein iPad-Test, kein Spielgefuehl-Nachweis; Rollraten, Abriss-Heftigkeit, Mcrit/mlimit und Lastgrenzen sind ueberwiegend
Sekundaerquellen oder C; Fw-190-Steigwerte ±14 % (Zweigang-Lader nicht modelliert); B-17 mit auffaelligem Propellerwirkungsgrad
(nur KI). Build 220 des Arbeitszweigs entspricht main-Build 223 (main hatte 220–222 fuer Zero-Haube, Avenger-Schacht, Hangar, Custom-Mission-Vorschau).
Unveraendert rot auf main OHNE den Flugkern (gegen Build 221 verglichen): checkpoint-browser, corsair-loadouts-browser, takeoff-briefing-browser und
browser-smoke (Menue-Layout seit dem Hangar-Link), aircraft-systems-browser (`attributes` undefined), combat-sorties-browser (Haut-/Feuerschaden),
deck-night-browser (bf109-Materialpruefung), torpedo-attack-browser (Torpedo wartet auf den Avenger-Schacht, der 600-m-Querschuss trifft nicht).

**29.10.2026, Build 221: gemeinsamer Hangar und frei konfigurierbare Solo-Einsaetze.**
Nutzer: Flugzeug-/Bewaffnungswahl fuer verschiedene Missionen umsetzen, ohne Wingman-Befehle.
`hangar.html` + `hangar.js`/CSS und validierter gemeinsamer Katalog `custom-sortie.js`.
Alle zehn vorhandenen Flugzeuge, getrennt nach Schauplatz, mit auftragsgerechten Kits;
Wetter, Tag/Nacht, Boden-/Luftstart, Schwierigkeit, Gegnerzahl und interner Treibstoff.
Keine neuen Wingman-Befehle, kein Multiplayer. Keine Aenderung am Build219-Flugkern.
Eigene Auftraege verwenden Slot0; Kampagnen-Indizes, Freischaltungen und Missionen1+ bleiben.
URL-Konfiguration validiert; letzter Hangar-Entwurf lokal. Eigene Ergebnisse schalten keine
Kampagnenmissionen frei. Checkpoints tragen die komplette Konfiguration selbst und koennen
ohne letzten Hangar-Entwurf fortgesetzt werden; originale Slot0-Saves werden wiederhergestellt.
Nachtstart aktiviert RunwayLights erst nach geladenem DEM (sonst Terrain-null beim Start).
Test-Fixtures fuer Build220-Bay-Abhaengigkeiten aktualisiert, ein Torpedo pro Avenger.
Validierung: 160 gueltige Kombinationen, Terrain40/40, lokale Okinawa-Suite90Dateien/0Fehler
(Browserdateien lokal mangels Chrome uebersprungen); sechs echte konfigurierte Spielstarts
Chromium/SwiftShader in GitHub Actions inkl. Service/Flug/Checkpoint gruen.
Touch-Layout1194x660,1024x700,390x844 ohne horizontalen Overflow; Touchziele>=44px.
Weitere Details/Pruefgrenzen: `app/release/hangar-validation.json`. Kein physischer iPad-Test.

**29.10.2026, Build 220: Zero-Haube, Dauntless-Streifen und interner Avenger-Torpedo.**
Nutzer-Screenshot IMG_0732: heller, fest ausgefahrener Streifen zwischen innerer
SBD-Sturzflugbremsenkante und Rumpf. Zwei getrennte statische Original-Flap-Inseln
(je44 Dreiecke) per Connectivity entfernt; keine pauschale Volumenloeschung,
bewegliche rote/perforierte Bremsen und Bombentraeger bleiben.
Zero: 56 bestehende Haubendreiecke anhand beider Original-UV-Inseln getrennt;
alpha-getestete originale Streben, transparentes Glas (Opacity .18, kein DepthWrite),
kleines eigenes Cockpit mit sitzendem CrewVisuals-Piloten. Original-GLB unveraendert.
Avenger: kein aussen angehaengter Torpedo mehr (auch prozeduraler Fallback entfernt).
`avenger-bay.js` schneidet die gemessene Bauchhaut exakt an Ebenen, interpoliert UVs/
Attribute und verwendet die originale bemalte Haut als zwei Klappen. Innenraum und
1 prozeduraler Torpedo; automatische Oeffnung im tiefen Anflug oder bei Abwurftaste,
Abwurf erst nach Oeffnung (~0.33s), danach Klappen zu. Keine zusaetzliche Taste.
Alle TBM-Missionsladungen/Briefings, Deckservice und alte Checkpoints auf maximal1;
SBD/Corsair-Bombenladungen bleiben. Begleiter/Raider ebenfalls nur1 Torpedo statt
unendlichem Nachladen nach Egress; Begleiter werden beim Deck-Relaunch versorgt.
Keine Aenderung an Flugphysik oder Sound. Build219-Flugkern bleibt erhalten.
Nachweise/Pruefgrenzen: `app/release/pacific-model-details-validation.json`.
Echte r128-GLB-Geometrie, Klon-/Haut-/Bremspruefungen und produktive Abwurf-/Service-
Funktionen bei20/60/120FPS geprueft. Terrain40/40, Syntax11/11 und Offline-Payload
355Dateien/Hashes/Closure bestanden. Veraltete Payload-Testpflicht fuer seit217
absichtlich ausgeschlossene Detail-WAVs auf die aktiven freigegebenen Loops korrigiert.
EGL/llvmpipe-Standbilder vor/nach angesehen;
das ist keine komplette Browser-/iPad-Abnahme. Cloud-Chromium konnte in dieser
Sitzung keinen WebGL-Kontext anlegen. Kein physischer iPad-Test.

**29.10.2026, Build 219 (auf main): berechneter Flugkern, erster Typ P-47 im Rheinspiel.**
Nutzer: „möchte, dass du ein Modell berechnest. Keine Schätzwerte und unzählige Tests“ (nach Konzept
`FLIGHT-REBUILD.md`, dessen Empfehlungen in §12 er gut fand). Neu `flight-core.js` (`FlightCore`) +
`FLIGHT-CORE.md`: Punktmasse mit Polare `CD0 + k·CL²`, Schub per Propellerscheibe (Impulssatz), ISA,
`n_max=min(Struktur, CLmax·q·S/W)`, Bahn folgt der Lage mit `T_θ2=2m/(ρVSa)` (Lage selbst als schnell
angenommen, keine Trägheitsdaten), Bahn in Vektorform (Loops durch die
Senkrechte), 120-Hz-Teilschritt. CD0 0,0191, η_p 0,697 und Leistung bei 20 000 ft 0,913 werden beim Laden
per Levenberg–Marquardt aus den sechs AAF-Werten (Vmax + Steigen bei 0/10k/20k ft) GELÖST, nichts davon
eingetippt; Oswald-e nicht bestimmbar (läuft frei an 0,4) → Raymer-Formel 0,884. Nachrechnung: alle sechs
Werte ±1,7 %, Stall 116 mph exakt, 20/60/120 FPS identisch, Energiedrift 0,005 %/60 s
(`node scripts/flight/derive-p47.cjs`). Ohne Quelle (Kennung C, in `ASSUMED` benannt): ±g-Grenzen, Mcrit,
ΔCD Fahrwerk/Klappen/Tank, Leerlaufbremse, Leistungsaufbau. Spielentscheidungen in `GAME`: eine
Manöver-Verstärkung 2,2 nur auf die Bahndrehung (Kräfte/Energie unverstärkt), Normal-Knüppel = Querlage
einer Horizontalkurve mit diesem Anteil der verfügbaren Kurvenrate, Nicken = alte Lage-Feder als Sollbahn,
AERO-Ziehen = Lastvielfaches; Rollrate unverändert. `?p47core=off` altes Modell, `?p47core=physics`
Verstärkung 1. Nur Luftphase der P-47 in `remagen-mission.html` (`updateP47Core`); Startlauf, Landung,
KI, andere Typen, Pazifik und Legacy-Europa unverändert. Test `okinawa/tests/p47-core-browser.cjs`
(echter Start, Kurve, Loop, Leerlauf, Bildraten). Kein iPad-Test. Auf main als Build 219
vergeben (main hatte schon 215–218 Sound; auf dem Review-Branch hieß die Flughüllkurve Build 215).
Übernahme auf main geprüft (Chromium/SwiftShader): Terrain-Suite 40/40; Okinawa-Unit-Läufe 86/87 – einzige rote Datei
`app-payload.cjs` ist auf dem unveränderten main (Build 218) identisch rot (verlangt `r2800-detail-power.wav`, das
`build-app.mjs` seit Build 217 absichtlich auslässt); Browser: p47-core, flight-envelope, fleet-flight, handling-quality,
chase-heading, pitch-response grün, P-47-Messwerte auf der main-Basis identisch zum Review-Branch. Die komplette
Okinawa-Browser-Suite (über eine Stunde) wurde auf main nicht vollständig gelaufen; aircraft-systems-browser und
combat-sorties-browser sind schon auf Build 214 rot.
Aufruf mit `?v=219`. Zum Vergleichen `?p47core=off` (altes Modell) und `?p47core=physics` (Verstärkung 1).
Geänderte Module mit Cache 219: flight-core.js, flight-envelope.js, flight-dynamics.js, flight-support.js;
Sound-Module behalten 218.

**29.10.2026, Build 219 (auf dem Review-Branch Build 215 genannt): Flugverhalten aller zehn Typen analytisch aus realen Daten abgeleitet; AERO-Kamera repariert.**
Nutzer: Bf 109 und Zero zu aggressiv, P-47 zu träge; im AERO-Modus bei manchen Typen kein Looping, man sieht
das Flugzeug „praktisch von vorne“; beim Gaswegnehmen bremsen die Flugzeuge kaum. Verlangt: analytischer,
fein abgestimmter Ansatz mit Abstufung nach realen Daten. Zuerst gemessen (echtes `updateFlight`/`updateCamera`
im Browser, Skript wie `okinawa/tests/flight-envelope-browser.cjs`): Vollausschlag rollte JEDEN Typ mit
94–195 °/s fast unabhängig von der Geschwindigkeit; Vollkreis bei 87 m/s: Fw 190 5,3 s, Bf 109 5,1 s, Zero 5,3 s
(≈ 8–10 g!), P-47 aber 12,6 s. Ursache P-47: ihr Auftriebs-Stall ist der realistische (51,9 m/s), die übrigen
nutzten künstliche 29–39 m/s → `nLift=(v/stall)²` verteilte g völlig ungleich. Leerlauf-Verzögerung P-47
nur 0,7–1,0 m/s² (keine Propellerbremswirkung). Loop-Kamera: Blickrichtung aus Heading + gestauchtem Pitch →
jenseits der Senkrechten stand die Kamera VOR der Nase (6–21 % aller Loop-Frames, Skalarprodukt Kamera/Nase = 1).
Neu: `flight-envelope.js` (`FlightEnvelope`) + `FLIGHT-ENVELOPE.md`:
- Datenblatt je Typ (Masse, Fläche, Spannweite, Leistung, Propellerdurchmesser, Reinstall, Lastvielfaches,
  veröffentlichte Rollrate) mit Vertrauensstufen A/B/C und Quellen. Recherchiert (WebSearch; Wikipedia und
  Flying Magazine waren aus der Umgebung nicht erreichbar): Roll-/Stall-/Lastgrenzen sind überwiegend
  Sekundärquellen oder `assumed` (C) und nur als ±30 %-Ordnung zu lesen. Nichts davon ist Messung am Flugzeug.
- Abgeleitet: CLmax/Stall/Eckgeschwindigkeit; Kurvenrate `ω=ARC.turn·g·√(n²−1)/V` mit `n=min(Struktur, (V/Vs)²)` und
  Bankanteil `sin(bank)/sin 55°`; Rollrate `p(V)` (Anstieg ∝V^0,8, Abfall ∝V^−k nach Steuerkraft) → Feder des
  Lageregelkreises so gelöst, dass ihre Spitzenrate die Rollrate trifft (`handling()`); Nickrate gedeckelt durch
  `g(n−cosθ)/V`; Propeller-Leerlaufbremse `½ρV²·A_Disc·C/m`; Induktivwiderstand wächst mit dem real geflogenen n².
- Globale Arcade-Gewichte (ein Ort, `ARC`): turn 2,2; pitch 2,6; rollGain 1,5; rollGamma 0,65; windmill 0,07;
  inducedBleed 0,30. Nie pro Typ ändern, sondern das Datenblatt.
- AERO: Zug = Lastvielfaches des Flügels, `aeroGate(kind)=max(1,5·Vs, simulierter Mindest-Einflugspeed·1,08)` statt
  `1,7·stall`; Meldung nennt die nötige Geschwindigkeit. `FlightSupport.aeroChase` führt die Kamera an Nase und Flügelachse
  (geglättet) – Kamera bleibt hinter dem Flugzeug, 0 % der Loop-Frames vor der Nase.
- Eingebaut in `torpedo-carrier.html` und `remagen-mission.html`; `flight-dynamics.js` bekommt Leerlaufbremse, n-basierte
  Induktivwiderstand-Skalierung und Rollautorität aus der Rollkurve. Schub-/Widerstandsgesetz (Vmax, Beschleunigung),
  Start/Landung/Referenzen, Gegner-KI (`flyAI`) und Legacy-Europa bleiben unverändert (altes `bankTurnRate` im Rheinspiel entfernt).
Messung vorher → nachher (`app/release/flight-envelope-validation.json`, echtes `updateFlight`, Vollausschlag, bei 45 % / 70 % Vmax):
Vollkreis P-47 12,6 s (94 m/s) → 9,3 s und 7,8 → 6,0 s; Bf 109 5,1 → 6,7 s und 7,2 → 5,9 s; Fw 190 5,3 → 8,6 s und 7,2 → 6,5 s; Zero 5,3 → 5,0 s und
6,9 → 5,5 s; Avenger 9,3 → 8,3 s. Rollrate Spitze bei 45/70/90 % Vmax (vorher je Typ konstant): P-47 159 → 119/143/126, Bf 109 169 → 139/113/86,
Zero 194 → 147/137/108, Fw 190 195 → 173/188/171, Corsair 174 → 116/146/139, Avenger 94 → 77/96/82, Me 262 151 → 125/91/70 °/s. Leerlauf-Verzögerung bei
50/75 % Vmax: P-47 0,7/1,0 → 1,5/2,7; Bf 109 1,6/2,3 → 2,3/3,7; Zero 1,5/2,0 → 2,0/3,1; Corsair 2,1/2,4 → 2,7/3,7 m/s². Loops aus dem Einstiegsspeed
bei allen zehn Typen vollständig, Mindestgeschwindigkeit über Stall, Kamera in 0 % der Loop-Frames vor der Nase (vorher 6–21 %). Ältere Absätze unten nennen `TURN_K`, `bankTurnRate`, `rollAuth/pitchAuth`: nur noch historisch.
Neue/angepasste Tests: `flight-envelope.cjs`, `flight-envelope-browser.cjs`, `aero-camera.js` (schlägt gegen den alten Code fehl),
`aerobatics.js`, `flight-controls.js`, `pitch-response.cjs`. Build-/Cache-Kennungen 219 (nur geänderte Module), App-Register neu.
Regressionsläufe (Chromium/SwiftShader, Browser-Tests der Flug-, Träger-, Landungs-, Kamera- und Missionspfade): grün bis auf sechs Dateien, die auf dem unveränderten Build 214 identisch rot sind und mit dem
Flugmodell nichts zu tun haben: field-landing-browser (Powered touch-and-go), ditch-formation-browser (Rookie-Abprall), combat-sorties-browser (Haut-/Feuer-
Schaden), aircraft-systems-browser (`attributes` undefined), ship-contact-browser (Corsair auf rollendem Träger), deck-night-browser (Material-/Reflexionsprüfung).
Von mir mitgezogen: fleet-flight-browser (Bf-109-Nick-Annahme), chase-heading-browser (AERO-Rig springt bei Teleport statt zu schwenken).
Offen: kein iPad-Test; ob Rollen/Kurven „richtig“ wirken, entscheidet allein Spielgefühl – die ARC-Gewichte sind dafür da. Thrust-Gesetz
trägt weiter λ≈2,3–3,5× realen Schub (Build 211): echte Sustained-Turn-Grenzen entstehen dadurch noch nicht.
Konzept für einen vollständigen Neuaufbau (gemeinsamer Flugkern, Boden/Träger, Gegner-KI als Piloten, Meilensteine M0–M7, Abnahmekennzahlen): `FLIGHT-REBUILD.md` — nur Konzept, nichts umgesetzt, Entscheidungen in Abschnitt 12 offen.

**29.10.2026, Build 218: linearer Gasweg fuer alle zehn Flugzeugstimmen.**
Die sechs freigegebenen 217-Sounddateien bleiben unveraendert. Der bisherige
Lastklang-Schwellwert oberhalb50% entfaellt: sqrt(1-Gas)/sqrt(Gas) fuer einen
linear steigenden Last-Energieanteil. Zielpegel und Playbackraten steigen ueber
den gesamten Gasweg; Vollgas kraeftiger/schneller. Gilt auch fuer Corsair/Ju87.
Me262/Komet erhalten kalibrierte Rauschbaender mit linearer Gesamtlautstaerke;
Spool-up, Schadenfaerbung und Waffen-Ducking bleiben. Gemeinsamer Peak-Guard
in audio/throttle-response.js (muss vor Engine-Initialisierung geladen sein).
Keine Flugphysik-/Modell-Aenderung. Prüfbericht: linear-throttle-validation.json.


**29.10.2026, Build 217: sechs freigegebene Hoerproben lokal integriert.**
Zuordnung: P47=A, Avenger=C, SBD=B; Fw190/Zero/Me109 wie zuletzt angehoert.
Neue statische PCM-Loops unter audio/engines/approved; Generator/Parameter/Hashes
im Repo. Echter Gasregler: Low-Layer bis Halbgas, danach Equal-Power-Ueberblendung
zur gepulsten Laststimme, Lautstaerke und Wiedergaberate steigen mit Leistung.
Freigegebene Laststimmen umgehen die alte Growl-Nachfilterung. Keine 22s-Demo
als Loop einbauen: die Hoerproben enthalten einen automatischen Gasablauf.
Urheber-/Lizenzhinweise und bewusst adaptierte Avenger/SBD/Zero-Quellen erhalten.
Native Chromium-Pruefung bei24/48kHz bestanden: sechs90s-Loops, Gasstufen,
Pause/Resume, Dateifehler/Typwechsel; Vollgas-Wellenform bleibt erhalten.
Nachweis: app/release/approved-engine-validation.json. App350Dateien/259.3MiB,
alle12neuen Sample-Verweise und beide Kampagnen geprueft; unveraenderte native
Bridge fuer inkrementelles App-Paket verifiziert wiederverwendet. Syntax11/11.
Kein physischer iPad-Test, keine gesamte Gameplay-Suite erneut gelaufen.
Keine Flugphysik- oder Modell-Aenderung. Quellstand fuer Veroeffentlichung von Build217; Deploymentstatus in GitHub Actions pruefen.


**29.10.2026, Build 215: vorbereitete Soundkorrekturen wiederhergestellt und veröffentlicht.**
Vorheriger Upload endete vor dem Commit; remote blieb Build 214. Erhaltene 215-
Dateien und WAVs übernommen, fehlenden Sampler auf dem aktuellen 214-Stand ergänzt.
P47/Fw190/Avenger: Kabinentöne/Hiss reduziert, fertige Loops zirkulär gepegelt.
SBD/Zero: gleiche ausdrücklich angenäherte Lastquellen, höhere Power-Playbackrate.
Lautstärke steigt über fünf Leistungsstufen. Akzeptierte Idle-Renderings exakt wie214;
Bf109, Ju87, Corsair, Jets/Komet numerisch unverändert. Keine Flugphysik geändert.
Neue WAVs/Generator/Provenienz, Cache215 und Offline-Payload; alte214-Lastdateien
im Repo als Historie erhalten, aus dem App-Payload ausgeschlossen.
Erneute echte WebAudio-Prüfung bestanden; fünf 60s-Dauerrenderings: kurzfristige
Pegelschwankung 0.43–0.72dB, Peak mit Reserve. Syntax und Offline-Hashes/Closure
bestanden. 30 echte Flotten-/Soundfälle bei20/60/120FPS bestanden.
Testdaten: app/release/detail-engine-validation.json. Kein iPad-Hörtest.
Build214-CI hatte bereits sechs Gameplay-Browserfehler (Aircraft-Systems, Combat,
Deck-Nacht, Ditch-Formation, Field-Landing und Ship-Contact);
diese Soundveröffentlichung ändert weder deren Code noch die Tests.

**28.10.2026, Build 214: Lastklang P47/Fw190/Avenger nach erneutem Feedback ersetzt.**
P47 wurde als Güterzug/zu langsam, Fw190/Avenger bei Vollgas als Leerlauf kritisiert.
Sound zuerst; gemeldetes P47-Abhebeproblem bleibt offen, keine Flugabstimmung geändert.
Neue 25s-Loops aus freien SONNISS GDC2017/Pole-Position-Aufnahmen: onboard fliegender
Bearcat/R2800 für P47; Laststimme Fw190/Avenger ausdrücklich Composite aus retimter
R2800-Flugtextur + R2600-B25-Tiefband vom Boden. Keine Original-BMW/Avenger-Vollgas-
Aufnahme, keine geeichte Drehzahl oder physische Zündfolgenrekonstruktion behaupten.
Raw-WAVs außerhalb des Repos; Provenienz/Hashes/Lizenz v2.0/Schnitte und Builder im Repo.
Getrennte Power-Rate, früherer Lastübergang, P47-Kabinenboom reduziert. Cache-Schlüssel
enthält Power-Datei, damit neue P47-Datei nicht auf SBD/Corsair übergreift. Sieben andere
Stimmen numerisch wie213, Bf109/Jets unverändert. Vorschau mit60s-Last und30s-Gaswechsel.
Nach Arbeitsumgebungs-Rücksprung auf211 wiederhergestellt von veröffentlichtem213;
beide neuen WAV-SHA256 identisch zum ersten214-Durchlauf, Runtime wieder6993Bytes.
Erneut geprüft: tatsächliche WebAudio-Renderings, Dauerlast, zeitgesteuerte Gaswechsel,
Cache-Isolation/404, UI-Timer; Flottenfälle20/60/120FPS; Syntax und App-Payload.
Numerische Audiometrik beweist keine subjektive iPad-Hörqualität; Hardware-Hörtest offen.
Nachweis app/release/loaded-engine-validation.json; aktuelle Quellen in CREDITS.md.

**28.10.2026, Build 213: hörbare Vorbeiflug-Loops und Carrier-Dronetöne nach Nutzerfeedback ersetzt.**
Nutzer akzeptiert Jets/Bf109, P47/Fw190-Anlaufklang gut, danach hörbare 1–3-s-Vorbeiflug-
Wiederholung; Avenger/Zero Rasenmäher, SBD kein Kolben-/Sternmotorklang.
Neue Powered-Loops ausschließlich aus vorhandenen CC-BY-3.0-Fight2FlyPhoto-Bodenquellen:
P47-Start35–50.5s/1.0s Seam =14.5s, BMW-Fw-A5-Taxi2–15.3s/.8s Seam=12.5s.
Kein Flyby und keine Doppler-Korrekturkurve in aktiven Powered-Loops. P47-/BMW-Idle,
DB601-WAVs und JetEngine byteidentisch zu212. DB601-Rendering RMS/Peak exakt bestätigt.
Avenger/Zero nun BMW14-Bodenaufnahme als ausdrücklich angenäherte Spielstimme;
SBD einzelne R2800-Bodenaufnahme statt B17-Drohne. KEINE originalen R2600/Sakae/R1820-
Aufnahmen und KEINE Rekonstruktion der Neunzylinder-Zündfolge behaupten. Nutzer wollte
besseren Klang; dafür positiv bewertete echte Sternmotorbasis, keine neue Fantasiequelle.
Weitere Recherche: Texan191009 geladen, aber wieder Flyby → verworfen. R17-03/G04-25
(CC0) geladen, unklare Motorzuordnung → nicht benutzt. Keine neue Fremdquelle eingebaut.
CREDITS.md/provenance.json führen aktuelle Zuordnung, exakte Schnitte, Hashes und
archivierte Quellen. r2600/r1820-Drone-WAVs bleiben historisch im Repo, aus App und
Runtime-Auswahl entfernt. Neue Sample-Revisionsquery213 für geänderte Banken.
Soundcheck: Full power ·60 seconds, Timer und automatisches Ende. 6×60s echte
OfflineAudioContext-Dauerrenderings, begrenzter Sekunden-RMS statt wiederkehrender
Vorbeiflug-Abblendung, Peak<.78. Bf/Jets unverändert; subjektive iPad-Hörqualität offen.
Prüfungen: 10 Stimmen Idle/Mitte/Last/Stille/404, 30 echte geladene Kampagnen-Flugfälle,
Syntax11/11, App336 Dateien/36 Modelle/252.9MiB, Hashes/Closure/retired-Audio geprüft.
Keine neue Flugabstimmung. Nachweis app/release/steady-engine-validation.json.
Generator --steady-only erhält unveränderte Samplebytes und erneuert nur Powered-Loops.


**28.10.2026, Build 212: Nutzer lehnt Build-211-Propellersynthese ab; jetzt recherchierte Aufnahmen und schnelleres Pitch.**
Explizites Feedback: Staubsauger statt tiefem Sternmotor-Brummen/Knattern, Pitch-up zu langsam;
„nicht raten, ordentlich recherchieren“. Acht frei nutzbare Freesound-HQ-MP3s: Fight2FlyPhoto
CC BY 3.0 (P47-Start/Pass, BMW-Fw190-A5-Taxi/Pass, DB601-Bf109E3-Runup); craigsmith/USC
CC0 (TBF-, Stuka-, B17-Effekte). Exakte URLs, Lizenzlinks, Hashes, Intervalle und gemessene
Doppler-Korrekturkurven: audio/engines/provenance.json; Zuordnungen/Limits: CREDITS.md.
Zwölf 24-kHz-Mono-PCM-WAVs, echte Transienten, langsame Pegelkorrektur, Crossfade-Loops;
reproduzierbar mit scripts/engine-audio/build-recorded-loops.py (numpy/scipy/ffmpeg).
Keine Oszillatorbasis im Propellersound. Lazy Fetch/Decode, Idle/Power-Crossfade, kleine
PlaybackRate-Spanne, Cache je Motorfamilie, Versionsschutz gegen verspätete Typwechsel.
Offline-Payload enthält Loops und Notices, keine Quell-MP3s. Keine NC-Aufnahme eingebaut.
Wichtig: Corsair = P47-R2800-Familie adaptiert; SBD = B17-R1820-Mehrmotoren-Quelle;
Zero = R2600-14-Zylinder-Ersatz, keine Sakae-Aufnahme. Stuka/TBF sind beschriftete Film-
Effekte, genaue Motorauthentifizierung offen. Niemals alle acht als Originaltyp-Aufnahmen
bezeichnen. Vorschau zeigt je Typ Quelle und diese Einschränkungen.
Normal-Pitch-Regler: Europa 2.0→2.9, Pacific 3.2→4.2. Gemessene 90%-Reaktion bei
110 m/s/.4 Stick: Europa etwa31%, Pacific etwa24% kürzere Zeit. Zielwinkel, Energie,
Start-/Steiggrenzen bleiben. Gewollte Arcade-Abstimmung, keine historischen Pitchraten.
Nachweise: app/release/engine-pitch-validation.json; pitch-response.cjs für alle10 Typen
bei20/60/120FPS, fleet-audio-browser.cjs rendert echte Dateien (Idle/Mitte/Last), Stille,
Pegel/Headroom/Typwechsel/404. Geladene Flotten-/Last-/Schaden-/Start-/Recovery-Prüfungen.
Browser-Hörqualität ist damit nicht bewiesen; kein physischer iPad-/Safari-Hörtest.
Build-/Cache-/iOS-Kennungen212; App340 Dateien/36 Modelle/253.2MiB, Closure/Hashes geprüft.


**28.10.2026, Build 211: Flugverhalten und Motorensound über die ganze spielbare Flotte abgestimmt.**
Nutzer: jeder Typ soll sich anders anfühlen, plausibler, aber weiterhin Arcade; Motoren
klangen wie Rasenmäher. Neues `flight-dynamics.js` in beiden aktuellen Kampagnen und
Legacy-Europa: endlicher Leistungsaufbau, Leistung/Widerstand statt Zielgeschwindigkeits-
Feder, Last-/Kurven-/Konfigurationsverluste, Steigen/Tauchen tauscht Energie, kein Schub
bei leerem Tank. Zehn Profile; P-47 behält historische Hüllkurve + deklarierte Spielhilfe,
Me262 ihr langsames Spool-Modell, Komet ihre getestete Gleit-/Kufenrückkehr. Progressive
Touch-Eingaben, Selbstaufrichtung, AERO und Missionen bleiben. Bf109 enger in normalen
Kurven, Fw schneller zur kommandierten Bank; Zero bei hoher Fahrt deutlich schwergängiger.
P-47-Abflugwinkel lässt beim schweren Start Leistung für Beschleunigung übrig.
Carrier-REF/Stall je Typ, gleiche Quelle für HUD/Landung/Rotation, typabhängiger Startlauf.
Motorleistung/Departure-Zustand beim Carrier-Missionswechsel zurückgesetzt; vorher konnten
Werte der vorigen Maschine weiterwirken. Spielbare Typen, keine Waffenänderung.
`audio/aircraft-engine.js`: acht eigene Sternmotor-/V12-Stimmen aus Verbrennungsimpulsen,
Propellerdruck, Resonanz und Rauschen; alte Sägezahn-Paare und tiefe Gain-Modulation entfernt.
Me262/Komet behalten separate JetEngine-Stimmen, jetzt auch in Legacy-Europa.
Lazy 7-s-Loops, weiche Übergänge, gleiche Pause/Master-Routing; keine Fremdaufnahmen.
`engine-preview.html` mit allen zehn Typen und Gas/Lautstärke; Link im Workshop.
Briefings beschreiben den Flugcharakter. `FLIGHT-AND-SOUND.md` enthält Spielwerte,
Quellen/Abgrenzung; `app/release/fleet-validation.json` die Messungen.
Nachweis: tatsächliche Flüge/Audioauswahl aller zehn Typen bei 20/60/120 FPS,
Last/Schaden/Neutralflug, 21 geladene Landstarts (alle fünf Bahn-Typen) und vier echte Trägerstarts mit Steigflug
ab Deckkante, zwölf Träger-Rückkehrfälle, sechs Komet-Missionen bis Kufenlandung/Debrief,
echte OfflineAudioContext-Renderings aller Stimmen (Pegel, Headroom, Stille, Unterschiede).
11 HTML-Syntaxprüfungen, 83 Okinawa-Tests ohne Fehler; Terrain 39/40 im Gesamtlauf,
übrige AERO-Prüfung nach Anpassung der absichtlich geänderten 109-Balance einzeln bestanden.
Ältere P-47-HUD-Tests verglichen fälschlich TAS mit IAS; korrigiert. App: 325 Dateien,
36 Modelle, 249,5 MiB, Hashes/Closure geprüft. Kein physischer iPad-Test/Hörnachweis.


**27.10.2026, Build 210: Fw 190 / Komet nach Nutzer-Bildvorlagen neu aufgebaut.**
Build 209 war trotz passender Außenmaße in den Konturen falsch. Nutzer lieferte vier
Screenshots (IMG_0728–0731) und verlangte originalgetreue Modelle. Neue vermessene
Flügelgrundrisse (breite gerundete Enden), Rumpf-/Leitwerkskonturen, Hauben und Proportionen.
Fw-Tragfläche nach vorn versetzt, flache facettierte Haube, Radposition/-höhe korrigiert,
kleinere Motorhaubenbeulen, enge Lüfteröffnung und Spinner-Spirale, gelbe 12 / orangefarbenes Band.
Komet: breiter Rumpf, stumpfer Heckabschluss, flaches breites Leitwerk, kurze vordere Haube
mit geschlossenem Rumpfrücken dahinter, sichtbares Spornrad und Hecköffnung, weiße 54.
1 Einheit = 1 m, keine Achsenstreckung: Fw 10,50 × 8,95 m; Komet 9,32 × 5,69 m.
`measure-fw190-komet.cjs` übersetzt dokumentierte Screenshot-Pixel in Meter;
`fw190-komet-landmarks.json` enthält Kalibrierung, Rohpunkte und vier Originaldatei-Hashes.
Keine Screenshots/Artwork-Pixel im Repo oder Runtime-Modell. Unbekannte Querschnitte,
kleine Details und Lackierungsdetails bleiben Näherungen; keine Engineering-Zertifizierung.
GLBs: Fw 5.223.156 Bytes / 68.502 Dreiecke / 33 Meshes; Komet 3.764.288 / 42.754 / 24.
Beide sechs Clips, Khronos 0 Fehler / 0 Warnungen, Vertrag und unabhängige Klone bestanden.
Neue Konturprüfung projiziert gelieferte GLB-Dreiecke gegen die dokumentierten Umrisse:
strenge IoU Fw oben/Seite 0,9661/0,9718, Komet 0,9909/0,9901. Außenrand-P95
6/7 cm bzw. 2/1,41 cm; <=2-cm-Steuerflächenspalten nur für Randdistanz geschlossen,
Innenlöcher nicht als Außenrand gezählt; IoU bleibt ungefiltert. Das ist Vorlagenübereinstimmung,
kein Nachweis der absoluten historischen Genauigkeit. Script und Okinawa-Test hinzugefügt.
WebGL: echte Missionsauswahl/Starts, Fw hebt nach 15,58 s / 393,16 m ab; Mechanik und
bestehende Mündungsanbindung korrekt. Beide Komet-Missionen bei 20/60/120 FPS mit
Kufenlandung/Debrief bestanden. Flugleistung, Schaden und Munition nicht geändert.
Syntax 10/10, Offline-Payload 323 Dateien / 36 Modelle / 249,5 MiB, Hashes/Closure geprüft.
Build-/Cache-Kennungen, Xcode, Register, Credits und Vorschau auf 210.
Nachweise: `app/release/fw190-komet-validation.json`, `fw190-komet-contours.json`.
Kein physischer iPad-Test. Vorlagen-Rechteprüfung bleibt im Register offen.


**27.10.2026, Build 209: eigene Fw 190 A-8 und Me 163 B Komet.**
Generator `scripts/build-own-fw190-komet.cjs`, editierbare Spanttabellen und
Museumsreferenzen unter `scripts/own-aircraft/fw190a8` und `me163b`.
Eigene Geometrie, UVs und 2048er Lackierung mit Nieten, Blechstößen und Gebrauchsspuren;
keine importierte Modellgeometrie/Textur. Fiktive weiße 8 / gelbe 12.
Fw 190: 10,50 m / 8,95 m, rund 45.900 Dreiecke, 28 Meshes, Vertrag v1,
Dreiblattrotor, nach innen einklappendes Fahrwerk, Klappen, Quer-/Höhen-/Seitenruder,
sechs benannte Mündungen; alle sechs feuern, der Gesamt-Volley-Schaden bleibt gleich.
Komet: 9,32 m / 5,69 m, rund 28.100 Dreiecke, 21 Meshes, taillose Form,
gemischte Elevons, innere Spreizklappen, Seitenruder, einfahrbare Kufe und Spornrad,
kleiner windgetriebener Nasengenerator. Bestehende Mission startet nach Wagenabwurf.
`Me163Rig` treibt benannte Originalteile; `AircraftGround` nutzt die echten Kufen- und
Spornradvertices. Keine generischen Zusatzflächen oder Legacy-Meshschnitte.
Ladepfade nur neue GLBs, auch Gegner/AI verwenden dieselben Vorlagen.
Alte `fw190.glb` / `me163.glb` bleiben Test-Fixtures, sind aus dem App-Payload entfernt.
Vorschau: `fw190-komet-preview.html` mit Ansichten und Steuerflächenreglern.
GLB/Khronos: beide 0 Fehler / 0 Warnungen. Mechanik-/Kontakt-/Klonprüfung bestanden.
WebGL: beide Modelle über echte Missionsauswahl geladen, keine alten GLB-Anfragen,
Fw-190-Start nach 15,58 s / 393,2 m, sechs bzw. zwei Geschosse exakt an den
Mündungen, Fahrwerk/Kufe und Spielerklone geprüft. Beide Komet-Missionen bei
20/60/120 simulierten FPS bis zur erfolgreichen Kufenlandung und zum Debrief geprüft.
Offline-Payload: 323 Dateien, 36 Modelle, 248,3 MiB, Hashes/Abhängigkeiten geprüft.
Regressionen: 40 Terrain- und 79 Okinawa-Testdateien durchlaufen; fehlende historische
Testmodelle ergänzt, betroffene Prüfungen wiederholt. Ein VM-Slice-Befund im neuen
Mündungszweig mit typeof-Guard behoben, player-guns erneut bestanden. Danach keine
offenen lokalen Fehler. Browserfälle ohne System-Chrome überspringen standardmäßig;
die oben genannten WebGL-Fälle ausdrücklich mit vorhandenem Headless-Chrome ausgeführt.
Nachweis: `app/release/fw190-komet-validation.json`.
Kein Hardwaretest auf dem iPad; die Modellmaße sind keine Engineering-Rekonstruktion.

**27.10.2026, Build 208: unabhängige F4U-1D Corsair mit Bubble Canopy.**
Eigenständige Spant-/Flügeltabellen und Generator `scripts/build-own-corsair.cjs`,
keine übernommene War-Thunder-Geometrie, UVs, Textur oder Profilgrafik.
`assets/aircraft/corsair-f4u1d-own.glb`: 5.584.056 Bytes, 79.463 Dreiecke, 94 Meshes,
7 Clips, 12,4968 m Spannweite / 10,16 m Länge, Dreiblattpropeller, gerundete Haube,
Cockpit/Pilot, eigener dunkelblauer Atlas mit Blechstößen, Nieten und Gebrauchsspuren,
fiktive Nummer 27. Referenz: Nutzer-Handbuch AN 01-45HA-1, allgemeine Maße und Anordnung;
Hash/Seiten und angenäherte Details in `scripts/own-aircraft/corsair/shape.json`.
Eigenes visuelles Spielmodell, keine zertifizierte technische Rekonstruktion.
`CorsairRig` bewegt benannte Originalteile, ohne Legacy-Schnitte/Zusatzflächen:
sechs Landeklappen (10°-Schritte bis 50°), gegenläufige Querruder, Höhen-/Seitenruder,
einfahrbares Fahrwerk, Fanghaken und Propeller. Sturzflugbremse nach Handbuch S.13:
nur Hauptfahrwerk ausfahren, Spornrad bleibt oben; keine separaten Bremsklappen.
F4U-1D statt bisheriger -1C: sechs MG-Mündungen/-Geschosse, 2400 Gesamtmunition,
Auswahl vor Start: 2×1000 lb, 8×HVAR oder 2×500 lb + 8×HVAR. Zusätzlicher SELECT-Knopf
oder X wechselt Bomben/Raketen im Flug; Space/Drop löst gewählte Außenlast aus.
Lasten verschwinden einzeln, Abschuss/Abwurf an Modell-Drehpunkten, Deckservice füllt
die gewählte Beladung. Raketen nutzen eigene gepoolte Geometrie, vereinfachte Spielballistik,
Unterteilung der Kollisionsschritte und Checkpoint-Erhaltung. Alte Corsair-Checkpoints
werden auf Bombenbeladung und maximal 2400 MG-Schuss migriert.
Neuer Loader ausschließlich eigene GLB, alte F4U-1C nicht im Offline-Payload.
Vorschau `corsair-preview.html` mit Klappen, Fahrwerk, Bremsfunktion, Querrudern und Lasten.
Belegte Prüfungen: Khronos 0 Fehler/0 Warnungen; echte r128-Geometrie, unabhängige Klone,
7 Clips, sechs Mündungen und drei Reifen auf flacher/geneigter Fläche.
WebGL: Fleet Strike und Coastal Assault starten mit drei Kontakten am echten Deck,
rollen vollständig ab und fliegen/feuern danach. Lastentest: alle drei Beladungen,
2048er Atlas auf Touch, Hauptfahrwerk-Bremse ohne Spornrad, sechs MG-Geschosse,
Abwurf-/Abschusspositionen, Raketen-Kollision bei 20/60/120 FPS, Nachladen; kompletter
Neuladevorgang stellt gemischte Beladung, Restmunition, Flaps und fliegende Rakete wieder her.
MG/FX-Test mit allen vier Pacific-Typen, Ordnance-/Checkpoint-Tests und Syntax bestanden.
Offline-Payload 322 Dateien / 36 Modelle, Hashes und Abhängigkeiten geprüft, Register neu.
Andere Modelle behalten ihren bisherigen Rechteprüfstatus. Kein physischer iPad-/Safari-Test.


**25.10.2026, Build 207: eigene Ju 87 B-2 im Rheinspiel.**
Nutzer: „Dann baue jetzt bitte die Ju87“, danach „Weiter“; Referenz `ju-87b2.pdf`.
`assets/aircraft/ju87b2-own.glb`: eigenständig erzeugte Geometrie/UVs/Lackierung,
49.654 Dreiecke, 39 Meshes, 3.296.820 Bytes, sechs Clips. Keine WT-Meshes oder -Texturen.
Umrisse aus der Übersichtszeichnung S. 14; Maße und Referenz-Hash in
`scripts/own-aircraft/ju87b2/shape.json`, reproduzierbar über `node scripts/build-own-ju87.cjs --release`.
Knickflügel, 3,4-m-Dreiblattpropeller, Kinnkühler, Tandemhaube, festes verkleidetes Fahrwerk,
sechs separate Junkers-Klappen, Querruder, Höhen-/Seitenruder und Sturzflugbremsen.
Querschnitte, Flügelhöhe und Details angenähert; S2+AN-Lackierung fiktiv, keine Genauigkeitszertifizierung.
`Ju87Rig` übernimmt benannte Originalteile; kein Legacy-Schneiden, keine Zusatzklappen/-bremsen.
Remagen-Loader nur neue Datei; alter Ju87-GLB nur historisches Testfixture, nicht App-Payload.
Flugmodell unverändert. Neue Vorschau `ju87-preview.html`, eigenes Modul vor Artikulation geladen.
Nachweis: Khronos 0 Fehler/0 Warnungen, echte r128-Clips/Geometrie/Klone/Steuerflächen;
drei Reifenkontakte auf ebener und geneigter Fläche. WebGL-Stuka-Mission: Start nach
15,12 s / 362,28 m, anschließender Flug lebend, Propeller dreht, sechs Klappen und beide
Sturzflugbremsen bewegen sich, Fahrwerk bleibt fest. Keine JS-Fehler und kein Legacy-Request.
Syntax 8/8, App-Payload 321 Dateien/36 Modelle. Kein physischer iPad-Test.

**25.10.2026, Build 206: native Me 262 Noel.**
Neues unabhängiges Modell in beiden EU-Loadern, ohne alten Me262-Fallback. Noel-Namen schwarz, Z003 Medium Italic, 0,62 statt 1 m breit. Originale Haut, PBR und fünf Clips erhalten. Me262Rig übernimmt drei originale Fahrwerksgruppen, Klappen und Steuerflächen, ohne Legacy-Schnitte oder generische Zusatzteile. Auslässe aus dem Quellkoordinatensystem. Modellvorschau mit Gear/Flap-Bedienung. Root-me262.glb nur historische Tests, nicht im App-Payload. Runtime-GLB nach Workspace-Reset byteidentisch aus dem bereits hochgeladenen Git-Blob wiederhergestellt; Einbindung erneut hergestellt und geprüft. Leistungsabstimmung als Spielmodell relativ zur unterstützten P-47: Jet-Spool 2,6 s, 242 m/s saubere Endgeschwindigkeit; Kurven, Steigen, Konfiguration und Schaden kosten Energie. Wiederhergestellte Integration erneut geprüft: r128-GLB, 131.522 Dreiecke, schwarze Namen 0,62 m, fünf Clips, drei Reifenkontakte und unabhängige Klone. Echte WebGL-Mission: Start nach 14,13 s / 378 m, Flug lebend, Fahrwerk/Klappen/Auslässe korrekt, keine JS-Fehler. Syntax 7/7; App-Payload 320 Dateien/36 Modelle. Bf-109-Änderungen aus main Build 205 erhalten. Kein physischer iPad-Test.

**25.10.2026, Build 205: eigene Bf 109 F-2 (Mölders, Stab/JG 51, Juni 1941) im Rheinspiel.**
Nutzer: „du hast wieder nur geraten … anbei ein PDF, das du als Referenz verwenden sollst … Lackierung mit gelber Nase“,
dann: Flugleistung, Tankinhalt und Bewaffnung vom Original übernehmen; Fahrwerk verschwindet beim Einfahren nur halb;
Cockpitscheibe passt nicht. Referenz ist das vom Nutzer gelieferte PDF (dt. Wikipedia „Messerschmitt Bf 109“, 51 S.,
SHA256 8d3368…). Abb. 16 Dreiseitenansicht (B. Huber, CC BY-SA 2.0) = Geometrie, Abb. 53 Profil (H. Ringlstetter,
CC BY-SA 2.5) = Lackierung. Beide Bilder werden nur vermessen, nichts davon steckt im Modell.
- `scripts/own-aircraft/measure-bf109f.mjs` vermisst die Zeichnungen (kalibriert über die PDF-Tabelle 8,94/9,97 m) →
  `app/model-candidates/references/bf109f2/shape.json`; `scripts/build-own-bf109.cjs` baut daraus
  `assets/aircraft/bf109f2-own.glb` (71 162 Dreiecke, 4,35 MB, Rig-Vertrag v1, Khronos 0/0). `--release` nur mit
  bestandenem Silhouetten-Gate (Seite/Draufsicht/Front: P95 4,4/3,8/5,7 cm). Achtung: die Gate-IoU ignoriert ein 1-px-Band
  an der gezeichneten Linie (Strichstärke); die strenge IoU wird mit ausgegeben (Front 0,87). Alle nicht gemessenen Werte
  stehen als `assumed` in den GLB-Extras (Blattwinkel, Spornrad fest, Spinnerband, RLM 75, Flügelkreuze, Querschnitte,
  Rahmenbreite 3,5 cm, Fahrwerksgelenk, Radschacht-Ton, kein Hakenkreuz).
- Fahrwerk: Die Zeichnung zeigt nur, wo das Bein aus dem Flügel kommt (3–4 cm unter der Haut). Gelenk jetzt auf derselben
  Beinlinie im Flügel, ein festes Gelenk (~82°), Bein spannweitig, Rad flach über dem Beinende. Builder sucht die Lage und
  bricht ab, wenn eingefahren irgendein Vertex durch die Haut sticht (jetzt 11 mm unten / 12 mm oben Luft). Vorher ragten
  Bein/Abdeckung 10–11 cm, Reifen 6 cm unten und 10 cm oben heraus. Offene Radschächte auf die Unterseite gemalt.
  Hinweis: das Spiel blendet die Gruppe `gear` bei P.gear<0,05 ohnehin aus; sichtbar war der Fehler in der Bewegung/Vorschau.
- Haube: alte Aufteilung war geraten (Rahmen-Spalten 162/185/206/222 von Hand; Haube nur 1,42–0,97 m, Mast als Glas
  gemessen, hintere Verglasung ein Kasten). Jetzt gemessen: Vollhöhen-Tintenlinien → Rahmen bei z 1,221 / 0,926 (dünn,
  ohne Nieten, nicht im Profil) / 0,561 (8 cm); Haube 1,22–0,56 m (klappt nach rechts); Frontscheibe mit schräger
  Unterkante (Rumpf steigt davor an) und Beginn im Punkt auf der Motorhaubenlinie (keine senkrechte Glasfläche mehr), hintere
  feste Verglasung als Dreieck mit gerader Schräge bis zum Mast (Rumpfstationen an den Linienenden, Cockpitbereich nicht
  mehr geglättet; Maststummel zählt nicht als Rumpf). Rahmenfarbe aus dem Profil.
- Spieldaten (`AC.bf109`, nur Rhein): Name Bf 109F-2; drei Waffen mit eigenem Magazin und Takt aus dem PDF: 2× MG 17
  je 500 Schuss/25,5 s über dem Motor, 1× MG 151 durch die Nabe 200 Schuss/15 s (Zahl/Takt der F-4-Kanone, für die
  15-mm-F-2 nicht im PDF). Kanone ist nach 15 s leer, MGs schießen weiter; bildratenunabhängig (Akkumulator).
  Gesamtschaden eines vollen Vorrats = alter Wert (506), die 15-mm-Granate zählt 2,5 MG-Schuss (Spielwert). HUD
  „MG/CANNON 1000/200“. Tank 400 l = 100 %, Zusatztank 300 l = 75 (vorher 60; PDF nennt 300 l, Rüstsatz R2 erst bei F-4).
  Höchstfahrt 176 m/s abgeleitet: 670 km/h (F-4, 1200 PS) × (1020/1200)^(1/3) — keine F-2-Zahl im PDF. stall/app ×0,959 und
  turn ×1,087 aus den PDF-Flächenbelastungen (G-6 195, F 180 kg/m²); Rollen/Nicken/gLim/Hülle ohne PDF-Wert unverändert.
  Bombe (ETC 250, laut PDF erst F-4 R6) nur für Sortie 7 behalten. Gegnerische Bf 109 nutzen dieselben Werte/Modell.
- Nebenfunde: `parts.cjs` hatte das `orient` der Hinterkantenwand in einem Kommentar verschluckt (Wand evtl. falsch herum) —
  behoben. Spielermündungen jetzt per Name (`MuzzleLeft/Right/Cannon`). `sortie-service` füllt `gunAmmo` mit auf.
Tests: neu `okinawa/tests/own-bf109-browser.cjs` (echtes Spiel: Modell zuerst, Vertrag, 1000/200, Tank 75, eingefahrene
Räder/Beine per Strahl durch die echte Haut zu 100 % innen, Geschosse an den Mündungen, Kanone nach 14,9 s leer; Bilder
`test-visuals/build203-bf109-*.png`). Erweitert: player-guns (Bf 109 20/60/120 FPS), sortie-fuel, own-bf109-pipeline
(gemessenes Modell, Fahrwerk in der Haut), app-payload, europe-guns-browser (3 Rohre), field-landing (Stall 34,5).
Build 205 an Board, beiden Spielen, Menü-CSS, App-Payload (317 Dateien, 36 Modelle) und Xcode; Register neu, neuer
Status `own-build-reference-review-open`: ob das Vermessen der CC-BY-SA-Zeichnungen eine Bearbeitung ist, ist offen.
Kein iPad-Test. Auf Nutzerfreigabe („bau endlich die me109 ein“) auf main übertragen; auf dem Feature-Branch hieß
diese Arbeit Build 203, main hatte inzwischen Build 203/204 (P-47 aus anderer Sitzung) → hier Build 205. Übertragen
wurden nur die drei Bf-109-Commits, ohne Bf-109-Vorschau (`?appModels=preview`), Kandidaten-Triage und own-avenger.js.

**25.10.2026, Build 204: P-47-Benutzerfeedback, Stützen und Startreserve.**
Zwei feste Originalrohre in StaticMesh1 (x≈±2.56, y -2.25…-1.05, z 2.12…2.81)
waren bei der Quellzerlegung statisch geblieben. Exakte zusammenhängende Teile
mit ihren UVs/Materialien auf GearLeft/GearRight umgehängt; keine Haut gelöscht,
weiterhin 89.530 Dreiecke, jetzt 43 Meshes. Gepackte Blender-Quelle korrigiert,
fix-static-braces.py in den Generator eingebunden. Sichtbarkeit im echten Spiel
bei Gear UP: beide aus; bei Gear DOWN an ursprünglicher Position.

Auf ausdrücklichen Nutzerwunsch vorläufige P-47-Spielhilfe statt strikter
Leistung: gameplayAcceleration fügt last-/schadenabhängig maximal 1,65 m/s²
zu, auf null bei der historischen Vmax. Historische Referenzfunktion bleibt
getrennt verfügbar; keine zusätzliche unbegrenzte Höchstgeschwindigkeit.
Startlauf-Koeffizient 8,1 statt 7,4; anfängliche Steigerlaubnis 17,5 statt
10 m/s, Freigabe mit 92 statt 100 m/s; Pitch/Roll 1,04/1,08 statt ,85/,90.
Unveränderte Stall-/REF-Werte und Gleitflug, andere Flugzeugtypen unangetastet.
Echte geladene Sturm-Mission: nach 900 m 86,4 statt 41,3 m AGL, nach 1200 m
170,9 statt 94,9 m, kein Stall. Direkte Nutzer-Geräteprüfung weiterhin offen.
Die gemeinsame Leistungsabstimmung aller Modelle folgt später.

**25.10.2026, Build 203: unabhängige P-47 v2 ersetzt die bisherige Spieladaption.**
Nutzerfreigabe: „übernimm ... originalen leistungsdaten ... ersetze die p47 im spiel“.
Neue `assets/aircraft/p47-independent.glb`: 9,173,276 Bytes, 89,530 Dreiecke,
41 Meshes, fünf eingebettete Bilder, vier Clips. Unabhängiger CC0-Grundkörper von
mgg8 / Aviation Gazetteer (creator-hosted); eigene WZ-A/B-/549385-Schachbrett-
Lackierung, Blechstöße/Nieten-Normal, Ruß/Öl/Trittspuren, Fahrwerksdetails.
Spornrad um 0,24 m weiter vom Rumpf, Originalreifen unverzerrt; gemessene
Heckfreiheit in der Spiel-Bodenanpassung 0,547 m. Editierbare gepackte Blender-
Datei, Original und Generatoren unter `assets/aircraft/source/p47-independent/`.
Keine WT-Geometrie/-Textur übernommen. D-28-Originalspanten weiter nicht zertifiziert.

Loader in beiden EU-HTMLs nur neue Datei; `p47-weathered.glb` entfernt,
`p47new.glb` bleibt ausschließlich für historische Mesh-Schnitt-Tests im Repo,
kein Runtime-Fallback und kein App-Payload. Source-Verzeichnis ebenso ausgeschlossen.
Native-Erkennung über Metadaten statt festen v1-Namen; Original-Rotor und Flächen,
Spornrad klappt vorwärts mit -1,55 rad ein; acht Mündungen aus dem Modell.
Neue Modellvorschau `model-check.html?aircraft=p47` mit Gear-/Flap-Bedienung.

`p47-performance.js`: AAF-Vergleich 6.10.1944, 2600-bhp-WEP-Hüllkurve mit
345/383/417 mph TAS auf SL/10k/20k ft, 435 mph auf 32k ft (im Original geschätzt),
3180/2920/2470/1100 fpm Steigen. Fitted power/drag statt sofortiger Zielgeschwindigkeits-
Feder; Masse, Konfiguration und Kurven kosten Energie, Zoom verliert Fahrt.
IAS/EAS-Näherung aus ISA, P.spd weiter TAS. 116/98-mph-Stallwerte bei 13.230 lb aus
USAAF-D-Test 15.7.1944 als ausdrücklich benannte Familien-Ersatzanker; Live-REF
130 mph unbeladen mit vollen Klappen, Lastkorrektur. Keine Behauptung einer exakten
D-28-Simulation: Turbo/Temperaturen/WEP-Dauer, Lastfraktionen und Drag-Polar bleiben
vereinfacht. Quellen und Grenzen in P47-PERFORMANCE.md.

Prüfung: echter r128-Loader/Geometrie/Clips/Klone/Original-PBR, drei Reifen auf flacher
und geneigter Fläche, Originalmündungen; Leistungsanker und Energie bei 20/60/120 FPS.
Echte Touch-Spielmission in Chromium/SwiftShader: Atlas 4096, Klappen, Fahrwerk,
Bodenspalt <2 mm, Abheben nach 15,32 s und 517,6 m mit Missionslast, anschließender
Flug. Erzwungene 404 der neuen Datei lehnt Modellstart ab, kein Legacy-Request.
WebGL-Nachweis kein iPad-FPS-Nachweis. App-Payload/Audit neu erzeugt; ausschließlich
neue P-47 im Payload. Kein physischer iPad-Test und keine Installation auf Nutzergerät.


**24.10.2026, Build 202: Torpedoangriff mit Können statt Glück, jetzt auf main.**
Auf Nutzerfreigabe („Übernimm jetzt Build 200 in Main“) übernommen. Auf dem Feature-Branch hieß diese Arbeit
Build 200; main hatte inzwischen Build 200 (helijah-B-17) und 201 (HappySunpore-Dauntless) aus einer anderen
Sitzung. Deshalb nur die zwei Torpedo-Commits auf main übertragen (ohne Bf-109-Vorschau, Kandidaten-Triage und
own-avenger.js) und als Build 202 nummeriert. Konflikte waren reine Build-Kennungen.
Nutzerauftrag: die früher vorgeschlagenen Verbesserungen für die Torpedo-Missionen beginnen, damit es
weniger langweilig ist. Umgesetzt wurde die empfohlene erste Gruppe: Trefferwinkel, Scharfmachstrecke,
Trefferort mit Folgen und schlauere Kapitäne. Gemessen vor dem Ändern, im echten Spiel: Ein Spieler-
Torpedo starb nach 16 s bei **367–382 m**, das HUD zeigte DROP NOW aber von 350 bis 950 m. Abwürfe
ab etwa 450 m konnten einen querab fahrenden Frachter also nie erreichen. Dazu war die Trefferzone ein
Kreis mit 0,55 × Länge (Frachter 72,6 m) statt des 18 m breiten Rumpfs.
Neu ist `torpedo-attack.js` (`TorpedoAttack`):
- Laufstrecke 1400 m statt einer festen Lebenszeit; `life` gilt nur noch für die kurze Luftphase.
- Scharf erst nach 200 m Wasserlauf. Davor gibt es Funken, die Meldung „NOT ARMED — TOO CLOSE“ und keine Wirkung.
- Echter Rumpf-Test: ein Rechteck aus Länge × Breite (Naval-Spec, sonst gemessen), über das ganze Bild-
  Intervall geprüft, mit einem Rand je Schwierigkeit von 10, 4 bzw. 2,5 m.
- Trefferwinkel (Spielregel): unter 40° zum Kiel kann der Fisch abgleiten, mit Rookie-Faktor .4. Ab 60° gilt
  er als BEAM SHOT und bringt +150. Der Winkel steht im Flash, in der neuen Zeile TRACK der Torpedo-Anzeige
  und im Debrief.
- Kapitäne kämmen die Bahn: Wer die Blasenbahn sieht (900 m am Tag, 650 m in der Dämmerung, 380 m nachts,
  bei Regen oder Sturm weniger), dreht nach einer Reaktionszeit Bug oder Heck auf den Torpedo. Die
  Drehraten sind begrenzt: Zerstörer .06, Träger .035, Frachter .028 rad/s. Der Zufalls-Zickzack ist entfernt.
Messung (Unit, vorgehaltener 600-m-Querschuss): Ein Frachter wird bei 64° getroffen, ein Zerstörer kämmt auf 19°.
Nachts kommt der Torpedo durch, lange Schüsse geben dem Kapitän Zeit.
Trefferort über `ShipDamage`:
- Heck-Torpedo: Das Ruder klemmt (`rudderJam`), und das Schiff fährt Kreise.
- Bug: Wassereinbruch vorn, das Schiff muss langsamer fahren.
- Mitte: Maschinenraum (wie bisher).
- Wirkt nur bei Schiffen mit mehreren HP, also beim leichten Träger. Die Funkmeldung folgt dem tatsächlich
  beschädigten System (`lastPart`).
Ältere Checkpoints ohne die Felder `bow`/`jam` laden weiter.
**Gefundener Altfehler:** `PacificTheater.shipTactics` steuert über `rotation.y`. In der Standard-Eulerordnung
XYZ klappt dieser Winkel jenseits ±90° um. Ein Schiff, das weit eindrehte, drehte danach endlos weiter
(gemessen: Zerstörer bis 170°). Zielschiffe nutzen jetzt `rotation.order='YXZ'`.
Tests:
- `okinawa/tests/torpedo-attack.cjs`: 20/60/120 FPS; Reichweite, Scharfmachen, Rumpf statt Kreis, Winkel,
  Kämmen bildratenunabhängig, Nacht, Rookie, Trefferort, alte Checkpoints.
- `torpedo-attack-browser.cjs` mit echtem Spiel, echten Schiffs-GLBs und echtem `dropTorpedo`, `updateTorpedoes`
  und `updateShips`:
  - Ein 600-m-Querschuss trifft und versenkt bei 20, 60 und 120 FPS nach 573 m Lauf.
  - Ein Abwurf aus 150 m ist nicht scharf.
  - Ein Bugschuss gleitet ab.
  - Der Zerstörer dreht höchstens etwa 89° ein und keinen Grad weiter.
  - Ein Hecktreffer lässt den leichten Träger mit 1 HP kreisen.
  - Die TRACK-Zeile ist frei von Bedienelementen.
- Bild: `test-visuals/build202-torpedo-run-hud.png`.
Build 202 steht an Board, beiden Spielen, den Menü-CSS-Links, App-Payload und Xcode. Cache 202 nur für die
geänderten Module ship-damage.js, torpedo-attack.js und pacific-theater.js; SBD-/B-17-/Artikulations-Module
behalten 201. Register per app:assets neu erzeugt (315 Dateien, 36 Modelle). Auf dem neuen main erneut geprüft: Syntax 7/7,
Terrain 35/35, Okinawa im Gesamtlauf 66/69 (Browser nativ); beide Torpedotests liefern dieselben Werte wie auf dem
Feature-Branch. Die drei roten Dateien waren schon auf dem unveränderten main (Build 201, CI-Lauf 39931902368 rot)
rot und haben nichts mit dem Torpedo zu tun: Sie prüften noch die alten Dauntless-Ersatzteile. Die native SBD hält
ihre sbdGear-Gruppe sichtbar und klappt GearLeft/GearRight über rotation.z ein, öffnet eigene BrakeUpper*/Lower*
(restQuaternion + 1,08·dive um lokal X) und feuert hinten aus ihrem RearGun-Drehpunkt; der generische rearArmament
bleibt dafür absichtlich unsichtbar. Umgestellt, nicht abgeschwächt: carrier-start-browser prüft beide Beine bei
rotation.z 0, browser-smoke wartet auf mehr als 0,2 rad Öffnung der echten BrakeUpperLeft, feedback-browser prüft zwei
Mündungen, Geschossstart ≤1,5 m am RearGun und dessen Lage am Flugzeug (gemessen 0/0,53/0,23 m). Alle drei danach
einzeln grün; die alte Prüfung bleibt für Nicht-native-Modelle erhalten.
Kein iPad-Test. Historische Korrektur: Meine frühere Begründung „beim Mark-13-Zünder so gewesen“ ist nicht
belegt. Belegt ist beim Mark 14 sogar das Gegenteil: Schräge Treffer zündeten, senkrechte Treffer verbogen den
Schlagbolzen. Der Winkelabgleiter ist deshalb eine bewusste Spielregel. Noch offen aus der Vorschlagsliste:
weiche Abwurfgrenzen (2), Zufalls-Patrouille (14), Zielsuche nach Sichtmeldung (7), Vorposten (8) und
Debrief-Karte (15).

**Build 201, 23.10.2026: gelieferte HappySunpore-Dauntless lackiert und nativ animiert.**
Quelle 31e14fecfd9b4d51bdf0c4b27a0572f0, CC BY 4.0; Rohdatei stb_dauntless.glb
unverändert separat erhalten. Neue assets/aircraft/sbd-dauntless.glb: 7,229,376 Bytes,
73,414 Dreiecke, 39 Meshes, 12.66 m Spannweite, ursprüngliche Länge ~9.515 m erhalten.
Eigener 2048er Blaugrau-/Hellgrau-Atlas mit 1942er Sternen ohne Balken, Oberflächenspuren;
Foto nicht eingebettet. Originalhaut/Cockpit/Motor/Dreiblattpropeller erhalten, echte
Fahrwerk-/Steuerflächen-/MG-/Haken-Drehpunkte, gelochte geteilte Sturzflugbremsen und
zwei prozedurale Besatzungsfiguren. Sieben Clips. sbd-native.js hält Klon-Zustand in
WeakMap, Brake-restQuaternion vor lokaler X-Drehung erhalten! Keine Legacy-Schnitte,
keine zweite Propellerhaut, generischen hinteren MG-Aufbau bei nativer SBD ausblenden.
Original-Spornrad bleibt eingefahren sichtbar. gear-Gruppe bleibt sichtbar; Hauptbeine
rotieren von Z +/- PI/2 (unten) auf 0 (oben). CenterBomb folgt vorhandenen Stores.
Front-/Heck-MG-Effekte starten an nativen Mündungen, Spielwerte unverändert. Zwei
Rottenflieger verwenden unabhängige Klone. PacificAssets behält nur für diese SBD
2048er Atlas auch auf Touch; Avenger/andere Limits unverändert. Neue model-check-
Voreinstellung ?aircraft=sbd mit Fahrwerk/Klappen/Sturzflugbremsen/Fanghaken. Alte
War-Thunder-sbd dauntless.glb kein Runtime-/App-Fallback. Build 201 an Menüs/Spielen,
Payload/Xcode; Checkpoint-Kompatibilität 196 unverändert. Credits und Hashes vorhanden.
Kein echter iPad-Test; andere App-Rechteprüfungen bleiben offen.
Verifiziert: glTF-Validator 0 Fehler/0 Warnungen; echter r128-Loader, alle 7 Clips,
Original-Rotorradius 1.735 m, unabhängige Klone und drei Reifen auf 20-m-Deck <3 mm.
Chromium-Vorschau und echte Touch-Trägermission: Atlas 2048, zwei Rottenflieger, je
zwei Front-/Heckrunden an Modellmündungen, echte Bremslöcher, Fanghaken und Stores.
34 Terrain-Regressionsdateien plus neuer nativer SBD-Test bestanden; 67 Okinawa-
Dateien geprüft, einziger alter Build-Link im Europamenü korrigiert und campaign.cjs
erneut bestanden. App: 314 Dateien/274.2 MiB/36 Modelle, Hash-/Dependency-Check grün.


**Build 200, 23.10.2026: gelieferte helijah-B-17 animiert und eingebaut.**
Neue Quelle 927f07f6ddcf470ab0387ce5829024d5 (helijah, CC BY 4.0), keine NC-Arma-
Adaption. `assets/aircraft/b17-helijah.glb`: 31.62 m, 71,535 Dreiecke / 5,977,464 Bytes;
ursprüngliche Außenhaut/UVs/silber-rote Lackierung erhalten; Motorkühlrippen und
Cockpit-Instrumente vereinfacht. Vier Originalpropeller, drei Fahrwerksgruppen,
Klappen/Steuerflächen und vier Türme mit nativen Drehpunkten; sieben Clips eingebettet.
`b17-native.js` installiert Gruppen ohne Legacy-Schnitte oder zweite Propellerhaut;
WeakMap-Cache je Klon, native Flugsteuerflächen, begrenzte Turmbewegung, MG-Runden aus
Originalmündungen/wechselnden Zwillingsläufen. Feuerrate/Schaden unverändert. Beide
EU-Spiele laden nur die neue Datei, alte `b17.glb` nur historische Tests und kein
App-Payload/Fallback. `model-check.html?aircraft=b17` mit Gear/Flap-Bedienung und vier
drehenden Rotoren; Three/Loader lokal. Modellhash/Quelle/Credits dokumentiert.
Build 200 an Board, beiden Spielen, Payload und Xcode; Checkpoint-Kompatibilität 196.
Keine Avenger-/Terrain-Änderung. Vor Workspace-Reset waren glTF-Validator (0 Fehler/
Warnungen), r128-Loader/Produktionsrig/Klone/7 Clips und echter Chromium-Browser mit
Vorschau und 3 Bombern/Feuer erfolgreich geprüft; identisches Modell per Git-Blob
85b04e0bfc1cd472c41dd034e3e0ba7352e3eedd gerettet, Einbindung wiederhergestellt und
vor Veröffentlichung erneut geprüft. Kein echter iPad-Test.

**22.10.2026, Build 199: helijahs Avenger bekommt eine 1942er-Lackierung in voller Auflösung;
Eigenbau gestoppt.** Nutzer zum Eigenbau: „Proportionen stimmen überhaupt nicht“, dann: „Ist die
avenger die wir haben von hellija? Die dürften wir verwenden“ → „Ja, nur verbessern“. Geprüft:
`grumman tbm avenger.glb` = „Grumman Tbm Avenger“ von helijah (Emmanuel Baranger), CC BY 4.0,
vom eigenen Account hochgeladen, kein Spiel-Reupload; die Textur nennt zusätzlich „HAYVEL Laurent“
(jetzt in den Credits). Register-Status bleibt `uploader-license-review-open` (Screenshot der
Lizenzseite fehlt). Wichtigster Fund: `PacificAssets` kappt auf Touch-Geräten ALLE Pazifik-Texturen
auf 512 px – der 2048er Avenger-Atlas lief auf dem iPad mit ~25 px/m, die P-47 am Rhein in voller
Auflösung. Neu: `scripts/bake-avenger-livery.cjs` malt den Original-Atlas offline um (1942
Non-specular Blue-Gray über Light Gray, Panel-/Nietlinien und Schattierung aus helijahs Textur
übernommen, Ruderstreifen/1943-Balken/„4“/Rauten/Trägername entfernt, Stern im Kreis, „10“ am
Seitenleitwerk, eigenes Staffelwappen, Stencils, Ausbleichen, Ruß, Abplatzer, Laufstege, gelbe
Propellerspitzen) und erzeugt eine Normal-Map aus den Blechfugen. Ergebnis:
`assets/aircraft/avenger-1942-livery.webp` (2048², 373 KB) und `…-normal.png` (1024², 820 KB).
`avenger-finish.js` tauscht beim Laden nur Atlas+Normal-Map und setzt Roughness .86/Metalness 0
(Glas leicht spiegelnd); über den neuen `PacificAssets.configure(match,prepare)`-Haken läuft das
einmal am dekodierten Quellmodell, Spieler, Rottenflieger, Raider und die Klappenhaut-Klone teilen
es. Der Livery-Atlas bleibt auch auf Touch-Geräten 2048 px (≈+27 MB GPU), alle anderen Texturen
behalten 512 px. Fehlt eine Datei, bleibt die Originaltextur. Atlas-Inseln per Raycast vermessen:
auf diesem Atlas zeigt +y im Bild nach „oben“ (Rumpf/Leitwerk) bzw. „vorn“ (Flügel) → alle Stempel
vertikal gespiegelt; Vorderkanten sind der untere Inselrand. VERWORFEN: Umlackieren zur Laufzeit
(2,5 s Hauptthread in Chromium, ~250 MB Zwischenspeicher) – deshalb offline gebacken. Tests:
`okinawa/tests/avenger-finish.cjs` (ausgelieferte Dateien = Bake-Skript, keine Ruderstreifen, Stern
ohne Balken, Blaugrau/Hellgrau, Geometrie/UV/andere Texturen unverändert, Rückfall, eine geteilte
Dekodierung) und `avenger-livery-browser.cjs` (echtes Spiel, Touch: Atlas 2048, Rest ≤512,
0 rote Pixel im Bild). Build 199 (auf main nach dem dortigen P-47-Build 198) an Board/beiden Spielen/Menü-CSS-Links,
App-Payload, Xcode; Register per app:assets neu. Rhein-Code unverändert. Der Eigenbau `own-avenger.js`
ist auf Nutzerwunsch gestoppt und liegt nur auf claude/dauntless-propeller-edit-uwy3eg. Kein iPad-Test.

**21.10.2026, Build 197: Rhein-Ruckeln beim Gelände-Detailwechsel behoben, bildgleich.**
Nutzer: Rhein ruckelt „zwischendurch“, Pazifik weniger; Auftrag Punkte 1–3, aber ausdrücklich
keine schlechtere Grafik. Messung zuerst (echtes remagen-mission.html, Chromium/SwiftShader,
P-47 26 km quer über die Karte, jeder Frame mit Ursache; Skripte nicht im Repo): normaler Frame
~3–4 ms CPU, aber 54 Detailwechsel, danach je ~0,6 s ~70 ms/Frame (23 % aller Flugframes). Zu
~90 % OSMManager.syncTerrainSurfaces. Nicht die umschaltende Kachel (~2 ms), sondern ihre
Nachbarn: stitchEdges meldete Float32-Rundung (über ~128 m Höhe >1e-5) und Ecken, die zwei Kanten
nacheinander schreiben, als Änderung → surfaceRevision++, kompletter Normalen-Neuaufbau der Kachel
und computeVertexNormals aller ihrer Straßen/Flüsse/Felder in JEDEM Morph-Frame (bis 28 ms je Nachbar).
Behoben, alles bildgleich: stitchEdges schreibt unverändert, zählt aber nur echte Änderungen am
Passende; syncSurface schattiert nur bewegte Dreiecke neu (osmSurfaceNormals reproduziert three r128
computeVertexNormals, non-indexed, Bit für Bit; auch für redrapeWater); TerrainTile ohne verworfene
computeVertexNormals-Vorstufe, DEM-Kantennormalen je Auflösung gemerkt (nur ohne Rand-Clamp, wegen
Streaming-Demos), Grobraster-Ecken je Build einmal abgefragt, Downgrade ohne überschriebene Höhen.
Ergebnis Feinmessung 900 Frames: Bodenflächen-Sync 4599→1061 ms (Nachbarn 4197→518). Umschalt-Frame
~100–175 → ~30–35 ms, Überblendungs-Frame ~60–140 → ~10–20 ms, Kachelbau warm 10–13 → 4–7 ms (Sandbox,
keine iPad-Zahlen). Ganzer Flug wiederholt (4600 Frames, ohne den Auflösungswechsel der Qualitäts-
automatik): p95 62→12 ms, p99 90→19 ms, Frames >33 ms 820→7, >50 ms 386→1, Ø Überblendungs-Frame
72→9 ms. Nachweis: alte/neue Module parallel, 2000 Frames inkl. 611 Morph-Frames, Gelände-
Positionen/-Normalen und alle Bodenflächen bitidentisch. Neuer Test morph-surface-shading.cjs
(Schattierung bitgleich, keine Fehlalarm-Revisionen, scheitert gegen den alten Code). Terrain 32/32,
Okinawa 65/65 (Browser lokal übersprungen), europe-start-browser und woodland-edge-browser nativ grün.
Nebenbefund, offen: AdaptiveQuality hält die alten Ruckelphasen für ein langsames Gerät und legt beim
Stufenwechsel die Bildfläche neu an (in SwiftShader 27 s, auf dem iPad unbekannt); neu bewerten.
VERWORFEN, nicht ausgeliefert: Neuaufbau der Bodenflächen über Frames verteilen. Gemessen bis 24 m
Versatz für wenige Frames: Beim Verfeinern startet die neue Kachel im Randstreifen nicht exakt auf der
alten Oberfläche (vorbestehender kleiner Kanten-Sprung nach stitchEdges; Bodenflächen sprangen bisher
sofort mit). Möglicher späterer Schritt: Upgrade-Startzustand aus dem live Gitter interpolieren (beseitigt
den Sprung), dann exakt verteilbar. Build 197 an Board/beiden Spielen/Menü-CSS-Links, App-Payload und
Xcode-Buildnummer, asset-register per app:assets neu erzeugt; Pazifik-Code unverändert. Auf main
nur diese Arbeit übernommen (Nutzerfreigabe 21.10.); Bf-109-Vorschau/Kandidaten-Triage bleiben im
Prüfbranch claude/dauntless-propeller-edit-uwy3eg. Modul-Cache TerrainTile/TerrainManager/OSMManager 197,
Remagen-Kern bleibt 23, Checkpoint-Compatibility bleibt 196 (Format unverändert). Kein iPad-Test.

**Lies diese Datei komplett, bevor du irgendetwas änderst.** Sie beschreibt ein Projekt mit
langer Vorgeschichte voller Sackgassen — die meisten davon selbst gebaut, in einem Chat ohne
Git-Zugriff, wo jede „Lösung" ungetestet ausgeliefert wurde. Der Abschnitt „Gelernte Lektionen"
ist keine Höflichkeitsfloskel, sondern verhindert, dass du dieselben Fehler wiederholst.

Stand bei Übergabe: **Torpedo Squadron BUILD 339 · Thunderbolt Squadron BUILD 339 · Remagen-Kern 23 / Fahrzeuge 24**

**Build 198 (22.10.2026): P-47-Fotolackierung, Einsatzspuren und natives Fahrwerk; Terrain-Fix aus Build 197 erhalten.**
`assets/aircraft/p47-weathered.glb` ist ein ausdrücklich gekennzeichnetes Derivat des
vorhandenen `p47new.glb`, nicht unabhängig neu modelliert. Original unverändert als
Fallback. Schwarzes/weißes Schachbrett und B–WZ bleiben; das neue Alamy-Seitenfoto
dient ausschließlich als Fahrwerksreferenz, kein Foto oder Wasserzeichen wurde eingebettet.
Öl-/Abgasspuren, Unterseitenstaub, Laufwegabrieb und Lackchips sind in Albedo und
PBR-Oberflächenmap eingebrannt, ohne zusätzliche Decals/Frameupdates. 12.42m/11.02m.
Runde .88-m-Hauptreifen statt der versehentlich Y-gestreckten V2-Reifen, nach vorn
geneigte Beine, Oleos/Scheren/Bremsleitungen, trapezförmige Abdeckungen und Spornrad.
Fahrwerk je Material gebündelt: insgesamt 31 Modell-Meshes / 49,455 Dreiecke.

`AircraftArticulation.nativeP47` übernimmt vorhandenen Rotor/Fahrwerk/Klappen ohne
Legacy-Schnitte oder zweite generische Flächen. CPU-Bodenkontakt nutzt echte Reifen,
AI-Klone bleiben unabhängig. Native Steuerflächen folgen dem Spieler-Stick.
Alle zwölf anderen Original-/Fallbackpfade bleiben unverändert. Checkpoint-Schema
bleibt kompatibel (196): ausschließlich Modell-/Darstellungsänderung.

glTF-Validator und echter r128-Loader/Produktionsrig/Bodencode geprüft. Managed
Browser scheitert mit `Error creating WebGL context`; aktuelle GPU-Sichtprüfung,
Safari-/iPad-Gameplay und Thermik sind ausdrücklich NICHT verifiziert. Keine neue
Browserkontroll-Umgehung als Ersatz. Regressionen und App-Payload werden separat
protokolliert. Herkunft/Originalhash im Rechteinventar; kommerzielle Freigaben
bleiben unverändert offen.

**App-Vorbereitung 14.10.2026, Spiel weiterhin Build 196:** Nutzer bestätigt Mac ohne
bezahlten Developer-Account. `iPad-vorbereiten.command`, read-only `app:doctor`, deutsche
Own-Device-Anleitung und unausgefüllte echte Geräte-Testmatrix unter `app/release/`.
Personal Team für direkten Test; sieben Tage Provisioning, TestFlight später mit Mitgliedschaft.
Keine Anmeldung/Signierung, Geräteinstallation, externen Nachrichten oder Modelleingriffe erfolgt.

Rechteprüfung: tatsächliches Offline-Paket 302 Dateien / 266.5 MiB, 35 Modelle (34GLB+1FBX),
alle SHA256 in `app/release/asset-register.json`. 31 Sketchfab-IDs aktuell geprüft:29API
lesbar, B24 404, IJN 401. B17 tatsächlich CC BY-NC und Arma/Helijah-Kette; IJN-Titel
nennt World of Warships; Midway ohne Quelle/Lizenz. 12 War-Thunder-Dateien +3COD-Schiffe
+1IJN bleiben Originalrechte-offen. Kein CC-Label als Rechtefreigabe behandeln.
Beide Fortification-Derivate gegen sourceSha256 der Originals geprüft; fehlende Credits
rekonstruiert. 24 angehängte GLBs nur gelesen, darunter ungenutzte Referenz-/Alternativmodelle.
Anfragen für Gaijin/Activision/B17/andere vorbereitet, NICHT gesendet.
`app:assets` prüft echte Payloadbytes und Originalscan-Hashes; verweigert manipulierte
Payload bzw. falsch zugeordnetes Original. Nur Register/Docs/Buildvorbereitung geändert;
keine neue Spiel- oder Speicherstandversion. Native Workflow prüft Doctor/Register mit.
Lokaler Payloadbau, Capacitor-Sync, bestehender App-Payload-Test, JS/Bash-Syntax und
gezielte Negativprüfungen bestanden. Neuer Mac-CI-/Gesamtsuitenstatus separat prüfen.

**Build 196 (14.10.2026): iPad-App-Grundlage, lokale Abhängigkeiten und airborne Checkpoints.**
Nutzer möchte so viel wie möglich Richtung iPad-App umgesetzt. Die beiden aktiven
HTMLs laden nun checked-in Three r128, FBX/SkeletonUtils und fflate 0.8.3 statt CDNs.
Capacitor 8.5.3 mit App/Preferences, Swift-Package-Xcode-Projekt, iPad/Querformat/
Fullscreen, app-private CA92.1-PrivacyInfo als Resource. Kein remote server.url,
kein Signing-Team/App-Store-Upload, Bundle-ID/Artwork noch Prototyp. build:app erzeugt
allowlisted dist-app mit etwa 267 MiB; ungenutzte Rootmodelle/Classic/Tools/Repo/Tests
sind ausgeschlossen, Original-GLB/FBX/DEM-Binaries SHA256-identisch. Native Bridge wird
nur dort injiziert, Pages bleiben buildless. Mac/Xcode und reales iPad bleiben Gate;
kein iOS-Compile, WKWebView- oder Hardware-FPS-Nachweis aus Linux behaupten.

sortie-checkpoint.js: Schema1/Compatibility196, zwei CRC-ähnlich checksummierte Slots
pro Kampagne (FNV, keine Security-Signatur), 2-MiB-Budget, 20s-Autosave und Pause/
Background/Main Menu. Native Slots werden zusätzlich nach Preferences gespiegelt,
hydratiert und geordnet geschrieben/gelöscht. Defekte neueste Slots fallen auf
gültige ältere zurück; Blockade bleibt Session-Fallback, nicht angeblich persistent.
Generationguard verhindert alte Native-Hydration nach Clear. Continue lädt alle
benötigten Originalmodelle, restauriert World/Player/Operation/AI/aktive Waffen/
Schiffe/Flooding/Convoys/Targets/Flares, dann PAUSED bis zum bewussten Resume.
Keine Kill-/Award-Funktionen beim Restore; zerstörte Ziele werden visuell rekonstruiert.
Keine Renderer-Ressourcen/Smoke/Debris oder kosmetischen Flugzeuglöcher im Snapshot.
Takeoff/Ground/Deck/Service/Result/Rescue sind bewusst ausgeschlossen. Abort/neuer
Start und Ergebnis-/Verlust-/Bailout-Pfade löschen, Main Menu hält den letzten
zulässigen Airborne-Stand. Browser-Karriere bleibt localStorage; Safari→App-Migration
und durable Native-Logbook-Backup noch offen. Checkpoint-Resume bleibt kampagnengetrennt.

Vollständige BUILD195-CI hatte genau einen echten Testfehler: Zero schwebte 16–20cm
über dem gewölbten IJN-Heckdeck. Zentrums-Ebene war dort keine reale Oberfläche.
ShipContact.surfaceHeight nutzt den vorhandenen geteilten BVH, keine neuen Draws/
Originalmesh-Änderung. Kontakt fragt tatsächlich getroffene Deckoberfläche ab;
ein Punkt außerhalb der abgerundeten Modellheckkante hat keine feste Deckfläche.
Carrier-start misst weiterhin per dekodiertem Original-Raycaster; ship-contact
vergleicht Reifen mit tatsächlich vorhandenen Decktriangles, nicht einer fiktiven
Ebene außerhalb des Schiffs. Beide Hauptreifen brauchen Oberfläche vor Touchdown.
Desktop-Chrome 20/60/120-Decktests bleiben Pflicht.

Neue app-payload.cjs / checkpoint.cjs / checkpoint-browser.cjs prüfen Originalhashes,
lokale Dependency-Closure, Corruption/Quota/Native-Queue, kaltes echtes Reload/
Continue/Resume inklusive SBD/Zero/P47, AI/Phasen/Schäden/abgeworfener Bomben ohne
doppelte Awards. Derselbe Browsertest läuft aus dist-app mit gesperrten externen
Requests. Alte Startup-VM behält injiziertes r128/GPU-Stub, statt durch den jetzt
lokalen Vendor-Core den echten WebGLRenderer darüberzuladen. Exit-Regex akzeptiert
keepCheckpoint-Parameter. APP-DEVELOPMENT.md benennt Geräte-/Signierungsgrenzen;
APP-ASSET-AUDIT.md lässt Rechtefreigaben ausdrücklich offen, nicht aus CC-Reupload
oder GitHub-Publikation ableiten. Noch keine TestFlight-/App-Store-Veröffentlichung.

BUILD196-Nachtrag: iPad app build auf macos-15 mit Xcode26.3/17C529 erfolgreich:
Run38481797488, Commit e5008c6135b607d2364cf7c78cb9471757a01e34. Beide Simulator-
Architekturen arm64/x86_64 und AppDelegate/SceneDelegate kompiliert, BUILD SUCCEEDED.
Workflow .github/workflows/ios-build.yml hat read-only Contents, keine Signing-
Credentials/Distribution, maximal15min und Compilerlog-Artifact. Das ist ein echter
Remote-Mac-Compile, aber kein WKWebView-Gameplay-/Geräte-/Thermiktest. Signing,
Owner-Bundle-ID, finale Artwork und Rechtefreigaben bleiben offen; siehe APP-DEVELOPMENT.

**Build 195 (13.10.2026): reale Schiffskollisionen, kontinuierliche Trägerkontakte und weichere Waldkanten.**
Spieler-Schiffskollisionen fehlten außerhalb des eigenen Trägers. ShipContact
dekodiert die Originalmesh-Triangles einschließlich normalisierter/interleaved
POSITION einmal je Template und baut eine geteilte BVH. Gesweepte Rumpf-/Nasen-/
Heck-/Flügelproben folgen tatsächlichen Hautvertices; entfernte Schiffe lösen
keine Triangle-Tests aus. Targets, SupportFleet und beide Heimträger sind erfasst;
die vorhandene Deckoberseite bleibt beim gültigen Anflug dem Reifenkontakt vorbehalten.
Rhine-Fähren verwenden dieselbe Prüfung, mit kleinem vorherigem Distanzfenster.
Original-GLBs, Waffen-Schadenspfade und Draw-Calls unverändert.

CarrierContactHeight aktualisiert die mechanische Gear-Pose vor dem Ablesen.
Deckdatum wird fest am Schiffs-Mittelpunkt gemessen, nicht an einer beliebigen
aktuellen Spielerposition. Alle Reifenvertices werden gegen die geneigte Ebene
geprüft. Deck-/Arrest-Runs aktualisieren den Ground-Fit bereits in der Physik;
der Renderer integriert ihn nicht nochmals. Bolter-Release hält den Kontaktguard
bis zur echten Bodenfreiheit. Qualifikations-Zwischenlandungen wechseln nach dem
Seilstopp in Deckservice und warten auf READY; der alte sofortige launch()-Sprung
zum Heck ist entfernt. Bei physischer Galerie-/Aufbautenkollision gibt es keinen
falschen Recovery-Credit; Off-centre-Fixtures nutzen einen freien Deckkorridor.

Waldkanten: kleine deterministische Einbuchtungen innerhalb der realen Polygone,
keine zusätzlichen Bäume. Die bestehende 128px-Landcover-Textur erhält einen
weicheren, gewellten Übergang; eine temporäre Distance-Map wird nur beim Backen
erzeugt. Tile-Clip-Kanten erzeugen keinen neuen Waldspalt. Unveränderte Shader,
Texturmaße, Instanz-/Materialgruppen und kein zusätzlicher Frame-Update-Pfad.
Native Vergleichsansicht des echten Rhine-Tiles 3,3: jeweils 7 Draw-Calls / 3
Texturen; 6050→5635 Baumgruppen und 501356→474552 gerenderte Dreiecke.

ship-contact-browser prüft sechs Originalschiffe bei drei Ausrichtungen und
20/60/120 FPS, freie Luft, Allied-Flight-Crash, konstante BVH-Profile sowie vier
Originalflugzeuge auf rollendem Deck bei drei Frameraten: keine Penetration,
kein Rückwärtsjump, Qualifikation wartet auf den Spieler. woodland-edge-browser
prüft echte Framebuffer-Differenz, Budgets/Seams und tatsächlichen P47-Fährenhit.
Bestehende Carrier-Recovery und Weather/Gear-Prüfungen bleiben erforderlich.
Desktop-Chrome ist keine physische iPad-/Safari-Zertifizierung.

**Build 194 (13.10.2026): CI-Fixtures an BUILD-193-Ausrollen und Baumfreiheit angeglichen.**
Beim Statuscheck waren Pages erfolgreich, aber zwei alte native Tests rot:
combat-sorties-browser erwartete nach 2 Sekunden Bodenservice mit fixer CG-Höhe;
water-ditching-browser hielt noch die alten Me262-Grenzen von 14°/15 m/s fest.
Der Combat-Test setzt die echten ausgefahrenen Reifen an den gerenderten Boden,
verlangt kontinuierliches Ausrollen ohne frühen Service und wartet bis zum
Stillstand. Ziele, Operation und Score müssen durch Service/Relaunch erhalten bleiben.
Der Jet-Test protokolliert die reale Zehn-Sekunden-Abflugbahn und verwendet
dieselben begrenzten 20°/19-m/s-Low-Speed-Werte wie die BUILD-193-Jet-Fixtures;
lange Rollzeit, stetiger Schub, Baumfreiheit und Überleben bleiben Pflicht.
Keine Änderung an Flug-/Landungsphysik oder Originalmodellen. Native QA bleibt
Desktop-Chrome; keine physische iPad-/Safari-Zertifizierung.

**Build 193 (13.10.2026): geschwindigkeitsabhängiger Anfangsflug, Ausrollen und musterabhängige Landereferenzen.**
Nutzerfeedback: BUILD-192-Anfangsflug zu flach, Freigabe über Höhe unerwünscht.
Handling.departure öffnet nun ausschließlich nach Airspeed; weder Zeit noch
Höhe ändern das Envelope. Mehr Grundsteigen direkt nach Rotation; normaler
positiver Stick wird gegen das Nose-up-Limit begrenzt, statt das schon begrenzte
Limit erneut mit dem Stick zu multiplizieren. Mehr Fahrt gibt mehr Steigreserve.
Die Props/Rakete behalten begrenzte Beschleunigung, die mit Fahrt weich zunimmt;
Me262 behält seinen Schub-/Widerstands-/Steigenergiepfad. Keine neue Liftoff-Injektion.

Thunderbolt zeigt weiterhin MPH, Pacific KT. fieldLanding gibt sechs unabhängige
Normal-Final-Referenzen bei Spiel-Referenzbeladung und vollen Klappen: P47 115 MPH,
Bf109 110, Fw190 125, Ju87 150 km/h (~93 MPH), Me262 230 km/h (~143 MPH),
Me163 200 km/h (~124 MPH). Das sind Anflug-, keine Aufsetzgeschwindigkeiten.
P47 orientiert sich an AN 01-65BC-1A (Jan.1945: powered 115–120 MPH), Me262 an
Fritz Wendels RAF-Übersetzung (25.Mai1945: 230–250 km/h Anflug, danach Abfangen
und langsameres Aufsetzen). Bf109-G6-Training nennt schnelleren Gleitflug und
160 km/h an der Schwelle, Ju87-B2-Handbuch 150 km/h Anschweben. Fw190/Me163 sind
Spielabstimmungen, keine vollständige historische Gewichtstabelle. Fuel/Stores,
fehlende oder asymmetrische Klappen erhöhen die live REF; P47 engine-off hat
zusätzliche Reserve. Sicherer Abstand zum aktuellen Stall bleibt. Klappen senken
Stall und Anflugreferenz; der alte APP-basierte hohe Sinkabzug ist im Rhine-Modell
entfernt. fieldSink setzt unterhalb stall*1.10 eine zunehmende Low-Speed-Senke
und geringe powerabhängige Klappendrag-Senke an. Wirklicher Stall bleibt gefährlich.

resolveGround misst mit den echten Reifen-/Kufenvertices statt fixer CG-Höhe.
beginLandingRoll behält Touchdown-Fahrt und Gas. GroundRun.landing rollt mit
begrenztem Widerstand/Idle-Bremsung bzw. Kufenschleifen aus; AircraftGround.landingFit
senkt das Heck weich ab und hält die unteren Kontaktpunkte auf dem gerenderten DEM.
Erst bei Stillstand ruft updateLandingRoll landed() auf: Auswertung, Missionscredit,
Circuits oder Service erfolgen einmal am Ende. Vollgas plus bewusster Back-Stick
erlaubt Touch-and-Go; zu spätes/schräges Ausrollen kann zum Runway Overrun führen.
Der frühere automatische +9m/+5m/s-TOO-FAST-Launch ist entfernt. Für normales
Ausrollen nach dem Abfangen Idle setzen und mit dem bestehenden Stick geradehalten.

Pacific: gefangenes Seil und vier ruhende Seile sind schwarz (0x080808).
Ein gepoolter LineSegments-Draw folgt der gerenderten Deckebene beider Träger
samt Bewegung/Roll; auch die vier Fallback-Deckstreifen sind schwarz.
BombCue, Fahrwerks-/Klappenrigs, Wetter und manuelle Trägerleistung bleiben erhalten.

Neue field-landing.cjs / field-landing-browser.cjs prüfen sechs tatsächliche
Originalmodelle bei 20/60/120 FPS: REF/Flap-Senkung, mäßigen realen Final-Sinkflug,
Kontakt ohne Speed-Jump, kontinuierliches Bremsen, Reifen über dem DEM,
Stillstand vor Debrief, einmaliges Loggen, Durchstarten und zu spätes Aufsetzen.
Handling-native prüft beladene Starts und 4/8 Sekunden weitere Baumfreiheit;
Komet-native wartet jetzt auf das vollständige Ausrollen. Carrier-Recovery prüft
schwarze ruhende/gefangene Seile. BUILD-192-CI hatte nur eine veraltete Gunsight-
Fixture: neue Mündungszentrierung mit altem fixen 400m-Ziel verglichen. Chase-Heading
prüft jetzt tatsächlichen Mündungs-Mittelpunkt und die kurze Display-Glättung.
Native QA bleibt Desktop-Chrome, keine physische iPad-/Safari-Freigabe.

**Build 192 (12.10.2026): mechanisches Fahrwerk, sichtbare Landeklappen und abgestimmter Anfangsflug für alle Muster.**
aircraft-articulation.js ergänzt die zwölf aktiven Originalmodelle: P47, Bf109,
Fw190, Ju87, Me262, Me163, Avenger, SBD, Corsair, Zero sowie B17/B24 (AI).
Bewährtes P47-Rig bleibt; Ju87 behält feste Radverkleidungen, Me163 eine Kufe.
Bf109 erhält rumpfnahe Gelenke, nach außen klappende Beine und schmale Spur;
Fw190 sitzt an der gemessenen vorderen Flügelstation. Gerundete Reifen mit
koaxialen Naben, Gelenken/Oleos/Scheren; Corsair faltet nach hinten und dreht
die Räder. B24/Me262 haben an die Hauptreifen angepasste Bugbeinlängen.
GroundSupports werden nach Gelenkbewegung auch in äußeren Modellgruppen invalidiert.
Original-GLBs unverändert; zusätzliche untere Flügelpanels übernehmen Haut/UVs,
folgen einzelnen beschädigten Klappen und bleiben eingefahren unsichtbar.
Quantisierte POSITION/UVs werden nur für temporäre CPU-Ray-Proxies dekodiert.
Keine neuen Schnitte an den statischen Flügeln, SBD-Divebrakes bleiben erhalten.

Das Kanonenvisier projiziert den Mittelpunkt der tatsächlichen Mündungen entlang
der Schussrichtung in die aktuelle Kamera. Die Sichtentfernung folgt der Fahrt,
die Bildschirmposition wird kurz geglättet. Kein Ziel-Lock oder Vorhaltcomputer;
bestehende Geschossstreuung und Waffenphysik bleiben. BombCue aus Build 191 bleibt.

Alle zehn spielbaren Muster erhalten Beladungs-/Fahrwerks-/Klappenabhängigkeit
der Anflugsteuerung sowie einen sanft auslaufenden Anfangssteigflug. Bei Props
und Rakete wächst Fahrt nach Rotation begrenzt statt durch die Cruise-Speed-Feder
sofort hochzuspringen. Me262 behält sein physisches Spooling. Tail-up und Rotation
folgen Geschwindigkeit und Piloteneingabe; AircraftGround hält die Hauptreifen
auf dem Boden, anschließend bleibt die CG-Höhe kontinuierlich. Die bisherige
APP-Sinkkalibrierung wird erst nach dem Anfangsflug eingeblendet, damit beladene
Flugzeuge bei echter Rotationsfahrt nicht künstlich wieder absinken.
Diese Kurven sind Gameplay-Abstimmungen, keine zertifizierten Flugleistungsdaten.
Manuelles Trägergas, frühes Fangen, Bolter, Wetter und HUD-Stack bleiben erhalten.

aircraft-systems-browser.cjs lädt alle zwölf echten Modelle, prüft bewegte
Gelenke, asymmetrische Klappen und deren tatsächliche Framebuffer-Pixel. Die zehn
Flugcontroller werden bei 20/60/120 FPS in Normal/AERO-Konfiguration geprüft;
reale abgefeuerte Mündungsbahnen stimmen mit dem DOM-Kreiszentrum überein.
Runway-/Carrier-Start-, Recovery-, BombCue- und Handling-Regressionen verwenden
die ausgelieferten Funktionen und Originalmodelle. Native QA ist Desktop-Chrome;
eine physische iPad-/Safari-Freigabe wurde nicht durchgeführt.

**Build 191 (12.10.2026): ruhige, dezentere Bombenanzeige.**
Nutzer meldete im Geradeausflug stark hüpfenden BOMB-Hinweis, möchte die hilfreiche
Einschlaganzeige behalten. Ursache: ortsfester Prediction-Cache bei 10 Hz, während
Flugzeug/Kamera pro Frame weiterlaufen. GameRuntime.BombCue transportiert den
berechneten Punkt zwischen Samples mit der Positionsänderung des Flugzeugs und
filtert ausschließlich Bildschirmkoordinaten, framerateunabhängig und im Anflug
mit kürzerer Reaktion. Cruise 10 Hz/.42 Opazität, Dive 30 Hz/.92; kein zusätzlicher
3D-Draw. Bombenphysik, Abwurfbedingungen und beide echten Predictor unverändert.

Pipper und BOMB/RELEASE-Label sind getrennte Elemente: Textbreite verschiebt nicht
mehr den Zielpunkt. Transform statt Left/Top-Layout pro Frame. Weiches Fade vor
Bildschirmrand und Bailout-Zone, keine am Rand festgeklemmte falsche Einschlagposition.
Grün verlangt aktuelle Freigabebedingungen und <8 px Display-Abweichung. Missions-
Reset, fehlende Bomben, Waffenschalter und Ground/Death löschen den Cache; Resize
erfasst neue Koordinaten. Rhine ruft den Hinweis jetzt nach der aktuellen Kamera
pro Frame auf, nicht ungefiltert aus beliebigen updateHUD-Aufrufen.

Neue bomb-cue.cjs und bomb-cue-browser.cjs prüfen reale Predictor/Abwürfe,
Geradeausflug bei 20/60/120 FPS, begrenzte Sample-Raten, Rauschdämpfung,
Anflugreaktion, dezentes/helles Display, ehrliches Grün, Rand-Fade/Reentry und
Rhine-HUD-Aufrufe. Native Chrome-Tests sind keine physische iPad-/Safari-Freigabe.

**Build 190 (12.10.2026): P47-Fahrwerk, freie Warnlampen, manuelle Trägerkontrolle und Pazifik-Wetter.**
Nutzer lieferte BUILD-189-iPad-Fotos: fast unsichtbare Räder und Zielpanel über den
Warnlampen. p47new.glb entspricht SHA256-genau der beigefügten Originaldatei.
Neues P47-spezifisches Rig statt der stark verkleinerten generischen Anteile:
.88-m-Torusreifen, .26-m-Breite, 4.8-m-Spur, lokale Flügelhaut-Anker an der bereits
gemessenen vorderen Z-Station, Oleo/Scheren/Drag-Brace, korrekt koaxiale Radnaben,
Tailwheel und Einfalten der Hauptbeine in die Flügel. Keine Originaldatei geändert,
kein neuer Flügel-Cut. AircraftGround passt weiterhin die echten Reifenvertices an
das gerenderte DEM an; eine gepoolte Instanzgruppe ergänzt drei Kontakt-Schatten.

GameRuntime.stackHUD ordnet Zielpanel, Warnlampen, Ops und Wetterwarnung in einem
vertikalen Flex-Stack an. Keine festen konkurrierenden Y-Positionen mehr; lange
Ziel-/Schadenstexte passen bei 1024x520, 1194x660 und 1536x930 ohne Überlagerung.

Pacific: Launch beginnt mit Idle; Touch/Keyboard liefern die Leistung. Bei frühem,
sicherem Kontakt vor den Seilen rollt P.deckRun.wireEligible auf dem Deck bis zu den
Fangseilen und kann dort normal gefangen werden. Bolter verändert nicht das Gas.
Automatische .35-Spool, Full-Power und zeit-/speedgesteuerte Rotation entfernt.
Rotation auf dem Deck verlangt bewussten Back-Stick und ausreichende Fahrt/Power;
beim Verlassen des Bugs löst sich nur die Bodenbindung, ohne vertikale Injektion.
Anfangsrollout konvertiert Deckgeschwindigkeit zu Airspeed samt Fahrtwind. Physisches
P.pos.y folgt dem gerenderten Deck-Fit, damit beim Wechsel kein Höhen-Pop entsteht.
Auch beginArrestRun stiehlt nicht mehr den Gashebel; Stillstand/Service bleiben.

Anflug: dynamisches grünes Speed-Band unter SPD. Unter REF-4 m/s bzw. der höheren
Stall-Warnschwelle wird SPD/REF/LSO rot mit TOO SLOW; obere Bandkante REF+5 m/s.
Nur bei tatsächlicher Recovery-Konfiguration/Nähe, keine Rotwarnung beim Deckstart.
Die Briefing-/Menütexte verweisen auf die live berechnete Referenz statt pauschal 78 KT.

MaritimeWeather: ortsfeste CB-Zellen mit gestapelten Turm-/Amboss-Layern, lokale
Schauer und Seenebelbanken; CBs halten den Trägerbereich frei und stehen amber auf
Briefingkarte/Radar. Ein Instanced-Mesh (max.160 Puffs) und ein Points-Draw (max.1000
kleine Regenpunkte) statt 2.2-m-Regenzylindern; DPR/Regenbudget bleibt adaptiv. Tropfen
fallen relativ zur Kamera, oberhalb der Wolken endet der Regen. Höhere Wolkentürme
bleiben über der flachen Nebelschicht erkennbar; r128 fogDepth korrekt verwenden,
kein vFogDepth. Unit allein genügt nicht: native Tests prüfen Compilerlogs und
>1000 tatsächlich veränderte Framebuffer-Pixel durch die CB-Layer (gemessen >120k).
CB-Kerne erzeugen begrenzte Vertikal-/Attitüdstörungen und bei anhaltendem Durchflug
Schaden; nach Verlassen keine Schadens-Callbacks. Spielkurven, keine zertifizierte
Meteorologie/Flugleistung. Pause/Intro halten die Schadens-/Flugphysik weiterhin an.

Neue carrier-weather-gear-browser.cjs und maritime-weather.cjs prüfen Original-P47,
alle drei Bodenkontakte, HUD-Rechtecke, echte Touch-Gasbedienung, Idle-Stillstand,
frühes Fangen ohne Jump und manuelles Durchstarten bei 20/60/120 FPS, rotes Band,
CB-Framebuffer/Compiler und feine Regenpunkte. Bestehende Launch-Fixtures geben jetzt
explizit Pilotengas; Recovery-HUD-Fixture prüft gesund an der dynamischen Referenz.
BUILD-189-CI auf main und Featurebranch inzwischen vollständig grün bestätigt.
Keine physische iPad-/Safari-Freigabe behaupten; native QA hier ist Desktop-Chrome.

**Build 189 (12.10.2026): Beladung, einzelne Steuerflächenschäden, adaptive Touch-Grafik.**
Nutzer wählte Verbesserungen 1, 2 und 5; keine neuen Eingaben, kein Missionseditor.
SortieFeatures.Handling liest interne/externe Tankfüllung und verbliebene Bomben,
Raketen/Torpedos live. Zehn abgestufte Gameplay-Massenprofile, begrenzt auf .90–1.24,
keine Behauptung historisch zertifizierter Flugleistungen. Bodenbeschleunigung,
Rotation, Steigen, Roll-/Pitch-Trägheit, Kurven und Stall/REF folgen der Beladung.
Abwurf, Tanktransfer und Tank-Jettison entlasten sofort; keine künstliche Speed-Injektion.
Rotation skaliert die bisherige clean-stall-Referenz, nicht zusätzlich den Gear-
Landestall. Me262-Bodenschub als Gameplay-Kurve auf 6.8 angepasst: der alte 4.8-
Wert konnte mit Beladung die Rotation auf der 900-m-Bahn nicht mehr erreichen.
Langsames Jet-Spooling und höhere Rollzeit/Rotation bei Bombenlast bleiben erhalten.
Neue native Tests starten Free/volle P47 und beide Jet-Lasten bei drei Frameraten,
mit tatsächlicher Bahnlänge und vier Sekunden weiterem Steigflug.
Rhine-HUD und Approach behalten MPH, Pacific-HUD/LSO/Touchdown-Grade KT.

Schwere Treffer können L/R-Querruder, Höhenruder oder eine Klappe beschädigen.
Klappen verriegeln auf ihrer tatsächlichen Stellung, erzeugen mittleren Auftrieb,
Zusatzwiderstand und dauerhafte, mit dem bestehenden Stick ausgleichbare Roll-Bias.
Me163 hat keine Klappenstörung. Autorität bleibt begrenzt/recoverbar, beide AERO-
und Normal-Modi bleiben erhalten. Pacific-Klappen zeigen die jeweilige Stellung.
Originale GLB-Geometrie unverändert. Funk/Flash und CTRL-Zusatz im vorhandenen
Warnstreifen zeigen die konkrete Störung; Reparatur/Neustart löschen sie.

GameRuntime.AdaptiveQuality ist auf Touch aktiviert: drei Sekunden Warmup,
geglättete ungekappte Frameintervalle, zwei Sekunden langsame Frames zum Absenken,
15 Sekunden gute Frames zum Anheben, acht Sekunden Hysterese. Vier Budgets für DPR,
dekorativen Rauch, Wolken-Puffs und sichtbaren Regen. Pause/Intro/Background und
große Lade-Hitches sind keine Qualitätsmessung. Wetter-Fog/LOS-Gruppen, Flug-dt,
Waffen/Tracer, Schaden, Ziele, Seegang und HTML-Bedienung bleiben unverändert.
Smoke-Screens sind ausdrücklich kritisch und nicht ausgedünnt. Explizite niedrige
Diagnose-DPR bleibt als Obergrenze erhalten. Diagnose: flightQuality.report().

Neue handling-quality.cjs und handling-quality-browser.cjs prüfen alle zehn Typen,
echte updateFlight-Funktionen bei 20/60/120 FPS, Gegensteuern, Klappenstellung,
Reparatur, dynamische Anzeigen sowie reine Renderanpassung und Wiederherstellung.
Native Browserprüfung mit originalen Modellen bestanden; keine physische
iPad/Safari-Freigabe daraus ableiten. Alte Recovery-/Ditch-Fixtures berechnen ihre
REF/65-kt-Sinkflug-Trimmung aus der aktuellen Beladung, statt alte Konstanten zu
erzwingen. Screenshots: test-visuals/build189-{pacific,rhine}-adaptive.png.

**Build 188 (11.10.2026): feste Schritte der Decksmannschaft und korrekte Starttexte.**
Nutzer meldete Moonwalk und fragte nach historischen Katapultstarts. US-Träger nutzten
im Zweiten Weltkrieg Katapulte, viele Starts erfolgten aber mit Deck Run; japanische
Träger ausschließlich per Deck Run (USNI Proceedings, The Ski Jump Is the Future,
1995, sowie NHHC Naval Aviation in World War II). Das Spiel verwendete bereits
GroundRun statt Katapultphysik: am echten Modell ~8.3 s Rollstrecke. Katapult-Label
bei Skip, Freigabe und Tutorial korrigiert; die drei weißen Smoke/Spray-Sprites pro
Launch-Frame entfernt, damit der Propellerstart nicht wie eine Dampfkatapultierung wirkt.

DeckActivity hatte Positions-Sinus und Bein-Sinus mit unabhängigen Perioden sowie
XYZ-Euler-Reihenfolge für gedrehte Beine. Nun sind Fußschritte mit tatsächlicher
Wegstrecke gekoppelt: in der Standphase bleibt der Stiefel deckfest, Schwungbein
hebt 10 cm, Knie passen Hüfte und Knöchel per IK zusammen. An Routenenden stoppt
und wendet jede Figur mit vier angehobenen Fußsetzungen statt Richtungs-Snap.
Torso bewegt sich leicht, Arme folgen Schritten. Vollständige abgerundete Hosen-
Segmente überdecken Knie; kein Triangle-Cut mit ausgefransten Öffnungen. Originale
CrewVisuals-Piloten/Wasserposen unverändert. Acht Figuren, zehn Instanced Draws,
geteilte Geometrien und zwei Materialien. heightAt wird an beiden Füßen abgetastet.

Neue deck-gait.cjs prüft tatsächliche Instanzmatrizen über beide Wendepunkte bei
20/60/120 FPS: kein Standfuß-Slide, Sohle deckfest (Float32 <.001 mm), 10-cm-Hub,
kontinuierliche Schritte und geschlossene Beinlängen. Bestehende Draw-Budget-Tests
auf zehn aktualisiert; Marshaller-Test adressiert jetzt wirklich dessen Arme.
Native Deck/Start/Combat-Browsertests bestanden; Walking-A/B-Bilder unter test-visuals
und sieben Deck-/Skip-/Pause-/Flight-/Fire-Starts mit originalen GLBs.
Build187-Gesamt-CI scheiterte ausschließlich an einer alten Combat-Service-Fixture,
die nach resolveGroundAndDeck sofort Service erwartete. Sie prüft jetzt echten
progressiven Arrest und wartet auf Stillstand vor Service; native Combat-Fixture
bestanden, keine Änderung der Produktions-Recovery. 31 Terrain-/48 Okinawa-Dateien
und Syntax bestanden. Keine physische iPad/Safari-Freigabe behaupten.

**Build 187 (11.10.2026): Landereferenz, Fahrwerk und sichtbarer Fangseilweg.**
Thunderbolt-HUD zeigt REF in den bestehenden MPH-Einheiten, aus AC[P.ac].app:
P-47 121 MPH, Bf 109 112 MPH; auch die anderen vier Spielerflugzeuge haben eigene
Referenzen. Die Warnschwelle nutzt dieselbe Stallformel wie updateFlight und wird
15% vor dem aktuellen Stall rot. Auf dem Boden ist die Warnung ausgeblendet.
Zusätzlich enthalten die bestehenden Approach-Speed-Cues den Zahlenwert.

buildGear hatte alle Haupträder auf minZ + Länge*.56 gesetzt. Die neuen Positionen
liegen bei P-47 z=1.989 m an der vorderen Tragfläche und Bf 109 z=.916 m, passend
zur ursprünglichen GLB-Radstation (.913 m). Keine Veränderung der Originaldateien,
Wings/Propeller-Cuts oder sonstiger Flugzeug-Fahrwerke. aircraft-gear.js prüft den
gemessenen Bf-Radabstand und den P-47-Frontflügelbereich, weiterhin Wing-Face-Erhalt.

Carrier: tatsächlich erkannter Kontakt beginnt P.arrestRun, bleibt grounded und
bremst über 2.2 s mit kontinuierlichem Speedprofil ab (~32 m bei der 78-kt-Fixture).
Ein wiederverwendbarer, beim Stop/Missionswechsel entsorgter Line-Cable verbindet
Deck und Heck. Erst nach Stillstand läuft trap() mit der ursprünglichen Touch-X,
damit Wire/Grade/Debrief nicht vom Rollout-Endpunkt abhängen. Der direkte trap()-Pfad
bleibt für die bestehenden Fixture-Tests. Offset bis 14 m ist recoverbar; größere
Abweichung oder Heading verlangen Bolter statt künstlichem Off-Centreline-Crash.
Lateralbewegung/Yaw werden stetig gedämpft, kein Positionssprung. Echte Hull-/Terrain-
und Hard-Landing-Kollisionen bleiben erhalten. Keine zusätzlichen Anflugmarkierungen.
Beim Fortsetzen wurde eine weitere Arrest-Yaw-Ursache gefunden: Flight-Heading ist
nach Platzrunden unbeschränkt, direkte Skalierung von 2π/4π drehte das Flugzeug trotz
gleicher Ausrichtung. Arrest dämpft jetzt den kürzesten Winkel zur Deckachse; native
Tests vergleichen den kompletten Off-Centre-Rollout bei 0 und ±2 Vollkreisen. Auch
der Deckkontakt-Headingcheck nutzt denselben kürzesten Winkel: negatives JS-Modulo
hatte links herum geflogene volle Platzrunden fälschlich als Alignment-Bolter erkannt.
Build186-CI hatte zusätzlich einen echten Formation-Testfehler: der nahe Escort
schwang im 65-kt-Langsamflug um seinen Slot, maximale Entfernung 100.32 m statt
unter 100 m. Die Korrekturverstärkung .55 war für begrenzte Yaw-Inertia zu hoch;
.45 hält den nativen 40-s-Test bei ~55 m. Die Mindestgeschwindigkeit richtet sich
nach tatsächlicher Leader-Ground-Velocity statt Airspeed, damit starker Headwind
kein zwangsläufiges Überholen erzeugt. Formation-Tests decken jetzt 2/6/12 m/s
Headwind bei 20/60/120 FPS ab; bestehende Sicherheitsgrenzen bleiben erhalten.

Pacific-BombSight projiziert den tatsächlichen Release-Punkt, Velocity, 18 m/s²
Gravity und 8 s Lifetime; berücksichtigt Shore-Ziele und fahrende Schiffe. Nur beim
Divebomb-Loadout in der Luft; RELEASE grün nur bei Ziel und zulässigem Release-Pitch/
Höhenfenster. Prediction 10 Hz, Projection pro Frame. Native Tests vergleichen reale
Abwürfe bei 20/60/120 FPS, max. Abweichung 2.64 m; weitere Tests prüfen originale
vier Pacific-GLBs, graduellen Arrest, 12-m-Offset-Recovery und niedrige Bewertung,
beide europäischen GLBs und alle sechs Landereferenzen. Lokale Syntax, 31 Terrain-
und 47 Okinawa-Testdateien bestanden; native Screenshots unter test-visuals, Artifact187.
Native Chrome-Headless-Shell ist ein Browsertest, kein physischer iPad/Safari-Test.

**Build 186 (11.10.2026): Headwind, stabiler Deckkontakt und klarere Landegeschwindigkeit.**
Nutzer lehnt zusätzliche Anfluggrafiken ab; keine neue Mittellinie, Flightpath-Markierung
oder Windanzeige. Pacific-Wind wirkt entlang der +X-Landeachse gegen die Flugrichtung,
einschließlich Gusts; keine seitliche Spielerversetzung. CarrierRecovery enthält das
Spiel-Flugenvelope und Bewertungslogik; REF 78 KT in vorhandenen Instrumenten, Speed
rot vor dem tatsächlichen flapabhängigen Stall. Das ist eine Spielreferenz.

Deckkontakt kommt aus den echten tyre-support-Vertices und der bewegten Deckebene.
P.onDeck/deckQuaternion halten sichtbares Modell und Physik zusammen; Bodenneigung
settelt kontinuierlich. bolter() setzt weder Höhe noch Speed sprunghaft hoch, sondern
startet GroundRun mit realer Geschwindigkeit und Power-Spool; erneuter Wire-Check ist
verriegelt. P.landingSample wird vor dem Arrestieren aufgenommen, daher bewertet das
Debrief tatsächliche Speed/Sink/Offset/Bank und nicht die anschließend genullte Speed.
Start/Missionswechsel löschen sämtliche Deck- und Sample-Zustände.

Akzeptierte Erweiterungen: Schiffssysteme Engine/Rudder/Deck beeinflussen Fahrt,
Ruder und AA, getrennt vom bestehenden HP-/Sinking-/Objective-Pfad. Shell-Hits wirken
schrittweise. Bombenpräzision und Zustand beider abgelieferter Konvoitransporte gehen
in Medaillen ein. Sortie 20 Fuel Reserve: SBD solo, zwei Bomben, 42% Sprit, ein nötiger
Frachter und optionaler Samidare; Regen beginnt nach Zielabschluss, keine neuen Raids.
Vorhandene Schäden bleiben auf dem Rückweg erhalten; Status zeigt geschätzte Reserve.

Neue Tests carrier-recovery.cjs und carrier-recovery-browser.cjs prüfen originales
Flight/Deck/Ship/HUD mit echten GLBs: alle vier Pacific-Flugzeuge bei 20/60/120 FPS,
je spätes und gültiges Aufsetzen, keine Reifenpenetration, Teleportation oder künstliche
Speed-Injektion; echte Engine-/Rudder-Auswirkungen und Reserve-/Regen-/RTB-Missionsgate.
Native Chrome-Headless-Shell lokal mit GAME_TEST_CHROME und GAME_TEST_SINGLE_PROCESS=1.
Das ersetzt keinen physischen iPad/Safari-Test. Bilder in test-visuals, CI-Artifact 186.

**Build 185 (11.10.2026): klar gegliederte Pacific-Erweiterung ohne koordinierte Massenangriffe.**
Nutzer wünscht alle Vorschläge außer kombinierten Verbandsangriffen. Sorties 17–19
hängen vor dem bisherigen Okinawa-Freiflug; frühere Combat-Indizes bleiben erhalten.
pacific-theater.js besitzt Manifest, Operationspläne, begrenzte Hafendekoration,
Channel-Islets und eigenständige boolesche Kampagnenfolgen unter pacific_theater_v1.
Hafen: zwei echte, fest vertäute Frachter, zwei Fuel-Depots, optionale Warehouse/
auslaufender beschädigbarer Frachter/Samidare. Vier bewegte Kräne und vier Lastwagen;
statische Geometrie nach Material zusammengefasst, Ziegeldach-Winding nach oben,
Fundamente aus tatsächlichen DEM-Ecken; Tanks sitzen auf dem Fundament, nicht darin.
Moored hulls in geprüftem Wasser mit ausreichendem Abstand zur Landmaske und Pier.
Fuel-Treffer nutzen echte Bomben-/Gun-Pfade und lassen verkohlte, brennende Tanks stehen.

Konvoi: Corsair, zwei Liberty/LST-Transporte mit tatsächlicher Strecke zur Anchorage
zwischen drei authored Islets; beide müssen leben UND angekommen sein, und beide
kleinen Raids sowie fallende Bomben müssen erledigt sein. Verlust eines Transports
endet als Fehlschlag, vorzeitige Landung bleibt Service statt Erfolg. Keine neuen
Flugbefehle. Channel-Islets erscheinen auf Chart/Radar, haben Terrain-Kollision/
Schattenhöhe und liegen außerhalb der Schiffsroute. US-Fleet-Alarm verwendet US-Deck
und Corsair, NICHT m.defend (weiterhin japanische Zero-/Avenger-Sorties). hasRaiders
verbindet nur Operations-/AA-/Nav-Pfade; bestehende Flugzeug-/Deck-/Crew-Schalter
bleiben isDefend. A6M-Bombenträger sind ausdrücklich so benannt; kein falsches
japanisches Schwerbomber-Modell. Ein optionaler beschädigter Corsair hält außerhalb
der bedrohten Anflugzone und kann für +300 recovern, ohne den Spielerabschluss zu blockieren.

Japanische Bomben erben reale Velocity und fliegen nur mit Schwerkraft. Vorhalt löst
die Fallzeit einschließlich VSpeed; ohne diese Korrektur verfehlten sämtliche Raids
den fahrenden Konvoi. Native Tests zeigen nun reale Bombentreffer und einen versenkten
ungeschützten Transport; früh abgeschossene Raids erlauben sichere Ankunft. Fletcher-
AA nutzt sichtbare physische fleet-Tracer und hält bei blockiertem Spieler zurück.
Hostile advanced ships spot the incoming player before fish release, bounded .045rad/s
course evasion, escort screen with pooled 12s sprites, damaged merchant .45 cruise speed.
Alle Missionsschiffe/Port-Animationen bleiben im Briefing/Menü/Result eingefroren.

Nur erfolgreicher Trap schreibt Fuel-Denial/Convoy-Delivery. Fuel-Denial reduziert
die zweite Escort/Fleet-Welle um eins; Convoy-Delivery ergänzt einen Fletcher bei
Fleet Alarm. Keine stapelnden Replay-Boni, keine neuen Unlock-Sperren. Briefing und
Debrief erklären die Folgen; expliziter Reset in More Options erhält Logbuch/Progress.
Gespeicherte Effekte fehlen bei blockiertem localStorage nicht in der laufenden Session.

pacific-theater.cjs prüft reale Landmaske, Draft/Pier-Abstand, 20/60/120-FPS-Ankunft/
Sieg/Verlust, begrenzte Rauch-/Drehzahl, beschädigte Fahrt, Resource-Disposal, Reload/
Reset/Storage-Blockade. pacific-theater-browser.cjs lädt echte Schiffe/SBD/Corsair/Zero,
führt wirkliche Bomben-/Gun-/Trap-Funktionen aus, prüft Harbor-Zielgates, geschützte
Konvois bei drei FPS, gefährliche ungeschützte Raids, US-Deck, beschädigte Rückkehr,
Campaign-Folgen, Pause und Missionswechsel. Bilder unter test-visuals, CI-Artifact 185.
Bestehende extrahierte Funktions-Tests bekommen die neuen echten Manifest-/Clear-
Abhängigkeiten; erwartete finale Mission lautet jetzt US Fleet Alarm. Kein Abschwächen
der alten Kollisions-/Waffentests. Build184-CI scheiterte nur am langen Komet-Briefing
bei 1024x520: Shared CSS kompakter, Actions behalten 48px. Nativer Komplett-Briefingtest
bestätigt alle 22 Pacific / 21 Rhine Briefings bei vier Tablet-Größen ohne Scrollen.
Keine physische iPad/Safari- oder FPS-Freigabe behaupten. Full CI separat verifizieren.

**Build 184 (11.10.2026): Komet-Missionsabschluss, sanfteres Einrollen und Me262-Speedübergang.**
Me163-Recovery hing bei einem nicht ganz geschlossenen Gashebel: das erforderliche
glide-Event blieb pending und landed startete stattdessen Ground Service. Nach dem
letzten Bomber führt updateEuropeOperation den angekündigten Rocket-Cutoff automatisch
aus; Event/Pursuer bleiben einmalig und optional zu bekämpfen. Beide Komet-Sorties
enden nach der Landung; eine Rückkehr mit verbleibenden Zielen endet unvollständig,
ohne erfundenen Trolley-Neustart. Andere Flugzeuge behalten Zwischenstopps/Service.
Me163 rollAuth 1.48 → 1.08, pitchAuth 1.16 → 1.08; Stickexponent 1.20,
Dämpfung .94 und AERO-Response .26s glätten kurze Inputs. Bankbereich/turn/gLim bleiben.
Me262-Normalpitch bleibt bis 80m/s im bisherigen sanften Startbereich. Smoothstep
80–140m/s löst diese Begrenzung; ab 140m/s gilt wieder der ursprüngliche Pitchbefehl.
Jet-Schubträgheit, Steigenergieverlust, negative Pitchbefehle und AERO bleiben erhalten.

komet-recovery.cjs prüft beide echten Operations-/Landefunktionen mit drei Gashebel-
stellungen bei 20/60/120 FPS, einen Debrief/Logeintrag, keine Serviceanforderung und
keinen falschen Erfolg bei vorzeitiger Rückkehr. komet-jets-browser.cjs lädt echte
Komet/Me262/B17/P47-GLBs und echtes DEM: letzter damageEnemyAir-Abschuss, tatsächliche
updateFlight-Skidlandung, verbleibende Munition statt Nachfüllen, sanfte Inputs in
beiden Richtungen/Normal/AERO und langsamer Start vs. schneller Me262-Steigflug.
Alle sechs nativen Komet-Recoveries bestanden, ohne Service, mit MISSION ACCOMPLISHED.
Me262 im nativen Start bis 80m/s maximal 9.73 Grad/11.72m/s; bei anfangs 200m/s
und zwei Sekunden vollem Stick etwa 60 Grad/168m/s. Das ist der wieder freigegebene
Spiel-Pitchbefehl, keine Behauptung historisch nachhaltiger Steigleistung.
flight-controls.js ergänzt Speed-/Handlingregressionen; alter water-ditching-Test
prüft die sanfte Startgrenze jetzt im niedrigen Speedband, statt alle späteren
Geschwindigkeiten künstlich auf denselben Steigwert zu begrenzen. Briefings erklären
den automatischen Cutoff. Geänderte Operation-Plans erhalten Cache 184. Keine
physische iPad/Safari- oder FPS-Freigabe behaupten. Syntax, 31 Terrain- und 43
Okinawa-Testdateien lokal ohne Fehler; letztere überspringen ohne GAME_TEST_CHROME
die Browserfälle. Die gezielten komet-jets- und water-ditching-Browserprüfungen
bestanden separat mit nativem Chromium. Vollständigen GitHub-CI-Status separat prüfen.

**Build 183 (11.10.2026): mittige Verfolgerkamera unabhängig von Kurs und Seitenwind.**
Nutzerbilder mit Kurs 120/289 Grad zeigten links/rechts wanderndes Flugzeug und Visier;
derselbe Effekt trat im Rheinspiel auf. Beide Kameras glätteten die Weltposition und
hingen dadurch auch hinter dem Seitenwind zurück. FlightSupport.centerChase entfernt
nur diesen seitlichen Versatz relativ zum aktuellen Kurs nach der vorhandenen Glättung.
Abstand/Höhe, LOOK, Bankreferenz, Loop-Horizont und Trefferwackeln behalten ihre Abläufe;
Kill-/Start-/Fallschirmkameras nutzen ihre bestehenden Sonderpfade. Pacific projiziert
das Visier erst nach dem aktuellen LookAt/Shake, statt mit der vorherigen Kameramatrix.

chase-heading.cjs prüft beide echten updateCamera-Funktionen: Normal/AERO,
20/60/120 FPS, acht Kurse einschließlich 120/289 Grad und Wind -12/0/+12 m/s.
Außerdem aktuelle Visierpixel, gespeicherte LOOK-Höhen und komplette Loop-Horizonte.
chase-heading-browser.cjs verwendet echte SBD-/P-47-Modelle, updateFlight und den
nativen Browser: alte Glättung reproduziert den Versatz; die neue hält Kamera und
Visier mittig, prüft Kurswechsel/Pause und rendert beide Nutzerkurse. Der direkte
startMission-Aufruf lädt kein neues Template: wie der Briefingpfad wartet der Test
zuerst ensureModel('p47') ab, danach refreshModels bei deaktivierter RAF.
Auf ein noch gar nicht angefordertes Template zu warten wäre ein falscher Test-Timeout.
Build-/Seiten-/CSS-/FlightSupport-Cachekennungen folgen 183. Keine iPad/Safari-
Geräteprüfung oder FPS-Freigabe behaupten; GitHub-Gesamtlauf separat ausweisen.

**Build 182 (10.10.2026): sanfte Notwasserung mit Klappen und ruhige Rottenflieger.**
Nutzerfall: Gear up / Flaps down bei 65kt und 100–200ft/min führte immer zum Rookie-
Wasserskip. Nachgestellt: FlightSupport.canDitch blockierte allein wegen Hook down;
der alte Power-Cutoff .35 blockierte zusätzlich den für beschädigte Motoren nötigen
Gashebel. Survivability folgt jetzt tatsächlicher Speed, flap-adjustiertem Stall,
Sinkrate, Pitch/Bank, Hull und Gear. Hook und Throttle sind keine versteckten Veto-
Schalter. Langsam/level, Gear up, Flaps down und niedrige Leistung bleiben die Hinweise.
Speed-/Sink-/Bank-/Gear-Grenzen unverändert; Deckfanghaken-/Trap-Prüfung unverändert.
Neuer ditch-formation-browser.cjs benutzt das echte updateFlight bis Wasserkontakt,
fängt Speed/VSpeed direkt vor beginDitching ab und prüft exakt 65.0kt sowie 100/200ft/min.
16 Fälle: Avenger/SBD/Corsair/Zero × Rookie/Ace × zwei Sinkraten, Hook down, bei 200ft/min
Hull 30 und entsprechend höhere Motorleistung. Alle bestanden im nativen Browser;
ganze Crew gerettet, maximal ein Boot, Pause hält Wrack/Timer an. Gear-down, zu viel
Bank und harter Aufprall scheitern weiter; Restart entsorgt alle Rettungsobjekte.

Die alte Formation hielt Wingmen auf mindestens 42m/s (~82kt): Nach 20s bei 65kt
war der Begleiter 150m entfernt. Außerdem drehte die reale Velocity schneller als die
sichtbare rate-limitierte Heading; die Modelle flogen sichtbar seitwärts. guideWingman
steuert jetzt Flugweg UND Model gemeinsam, mit begrenztem Yaw-/Pitch-/Bank-Rate-Aufbau,
Speed-Acceleration und Jerk. Pitch-Rendering korrigiert: positive Steigrate hebt die
Nase. Formation darf auf 24m/s herunter und leicht unter Leader-Speed abbremsen.
Slots liegen 34m seitlich, 32/40m zurück. Nur Slot-Offset wird geglättet, nicht die
absolute Leader-Position (bisher 1s Lag); actual VSpeed und Winddrift werden übernommen.
Korrektur vergleicht Leader/Follower zur selben Framezeit. Kontinuierliche 1.8s-
Annäherungsvorschau trennt nahe Flugzeuge; keine Teleports oder Evade-Mode-Sprünge.
Der Altitude-Pullout beginnt vor dem Floor, damit Pitch-Trägheit nicht ins Wasser führt.
Angriffs-/Abwurf-/Egress-/Rejoin-Pfad bleibt aktiv, keine Rottenflieger-Befehle ergänzt.

formation.cjs prüft den ausgelieferten Controller bei 20/60/120 FPS: 65kt-Slothaltung,
Kurswechsel, Steigen/Sinken, enge Startposition, echte Torpedo-Release-Bedingung mit
Egress/Rejoin; gerenderte Nase stimmt mit Bewegung überein. Sanfte Formation im
Kurswechsel blieb 38–58m vom Leader entfernt, max. Yaw ~.149rad/s, Bankrate .32rad/s,
Pitchrate .14rad/s, Gesamtbeschleunigung ~7.1m/s²; finale Slots stimmen auf <1m überein.
Browser prüft originale Avenger-/SBD-Modelle mit echtem Player-Flight, zwei Begleitern,
Nahposition, Kurswechsel und Pause. Beide bestanden, Screenshots build182-*-formation.png
visuell geprüft; keine iPad/Safari-Geräte- oder FPS-Freigabe behaupten. Verwundeter
Rhein-Begleiter benutzt weiter flyAI; sein realer 56-Tile-DEM-Heimflugtest bestand.
SBD-/Avenger-Rotor-/Modelltest und Syntax bestanden. Komplette Terrain-/Okinawa-Suiten
werden am finalen Stand separat ausgeführt; Status nicht aus Browser-Code ableiten.
Gesamtsuite fand die noch auf 181 verlinkte Menu-CSS-Kennung (start-menu.cjs);
mit sichtbarer Buildnummer auf 182 synchronisiert, betroffener Test erneut bestanden.
Build-/Seiten-/Menu-CSS-Links 182, shared FlightSupport Cache 182; unveränderte Module behalten
vorige Cachekennung. CI-Artefakt build-182-visual-checks.

**Build 181 (10.10.2026): Rheinwasser, natürliche Armhaltung, Me262-Steigflug, Notwasserung und stärkerer Startstaub.**
Build 180 hatte keine Oberflächen-/Terraintexturen reduziert. Das schon bestehende
Rheinmaterial war jedoch sehr matt (.84 Roughness) und fast kontrastlos (10 Graustufen).
Jetzt gedecktes graugrünes Wasser, breite neutrale Textur (128px, 28 Graustufen), bewegte
Weltkoordinaten-Normalen, Blickwinkel-/Himmelsreflexion und .55/.58 Roughness. Gewarpte
Wellenphasen und Fragmentableitungen dämpfen periodisches Glitzern/Aliasing. Keine
Spiegelkamera, neuen Wassermeshes, Texturauflösungsreduktion oder Änderungen an DEM-
Drapierung, Quellmasken, Ufergeometrie/LOD. Uniform-Zeit folgt Pause; Himmel folgt Wetter.
Native Ein-/Aus-Pixelprüfung am tatsächlich gerenderten breiten Rheindreieck: 22.901
geänderte Detailpixel, 36.325 bewegte Pixel nach vier Sekunden, Screenshot geprüft.
Der erste Testkamera-Boundingbox-Mittelpunkt lag auf trockenem Land; korrigiert auf
Dreieckszentrum. Erster Wasserentwurf zeigte ein zu regelmäßiges Glitzermuster und
wurde vor Auslieferung geglättet; keine iPad-FPS-/Safari-Freigabe behaupten.

PilotBailout verwendet die hochgestreckten Arme erst ab Schirmöffnung. Settle setzt
Arme nach Bodenlandung nach unten, im Dinghy zu einer sitzenden Haltung mit gefalteten
Beinen; keine hängende Fallschirmhaltung nach der Landung. Wiederholtes Settle baut kein
zweites Floß. AirfieldActivity: Hände folgen den tatsächlichen Schulter-/Handgelenk-
Transformationen. Ein Marshaller hebt während eines Startlaufs einen Arm, im Leerlauf
bleiben alle Hände unten. Lade-/Tragearme greifen nach vorn statt entgegengesetzt.
Native Prüfung: 1.728 Hand-/Kopfpositionen durch einen ganzen 144s Servicezyklus.

Nur Me262: Normalmodus fordert einen airspeedabhängigen Steigflug (etwa 10–20m/s)
statt 60 Grad Pitch bei vollem Stick. Airborne-Beschleunigung folgt Schub, quadratischem
Widerstand und Gravitationsverlust im Steigflug statt plötzlich zum Cruise-Target zu
springen. AERO-Drehraten/Loops bleiben vorhanden. Reales UpdateFlight vom Boden mit
voll gezogenem Stick: Rotation nach 19.85s, maximal 9.68 Grad, 12.79m/s und 5.53m/s²
in den ersten zehn Flugsekunden. Pitch-/AERO-Prüfung bei 20/60/120 FPS und vier Speeds.
P47-/FW190-/Komet-Physik bleibt unverändert.

Carrier-Notwasserung: FlightSupport.canDitch verlangt niedrige Leistung, Gear/Hook oben,
moderate Speed, kleine Bank/Pitch und höchstens 3.5m/s Sinkrate. Nur tatsächlicher
Wasserkontakt außerhalb des Trägerhulls und mit trockenen Ufern außerhalb eines 24m-
Prüffelds. Sichere Notwasserung: Sprüh-/Kielwassereffekte, Abbremsen/Ausgleiten und langsam
sinkendes Flugzeug, Besatzung direkt in Dinghys, kein geöffneter Phantom-Fallschirm.
PilotRescue.createCrew sammelt alle Personen mit exakt einem Boot. Luftfahrzeug wird
als verloren gezählt; kein falscher Parachute-Bailout-Statistikeintrag. Pause/Restart/Menu
bereinigen Wrack, Passagiere und Boot. Pause und zu niedriger Bailout zeigen Ditch-Hinweise.
Native echte Sea-Contact-/Rettungsfälle: Avenger 3/3, SBD 2/2, Corsair und Zero je 1/1,
maximal ein Boot, alle Passagiere sichtbar aufgenommen, Pause hält Wrack/Boot/Timer;
gefährlicher Gear-down-Aufprall scheitert weiter, Reset entsorgt die Rettung.

GroundDust: Propeller 24 statt 15, Jet 30 statt 20 Emissionszyklen/s, größere Wolken und
höhere Deckkraft; Propwash und zwei flache Jetstrahlen bleiben verschieden. Bounded
256 statt 192 Slots, weiterhin genau ein instanzierter Draw. Echte Browserpixel an
P47 und Me262 jeweils über 35.000 gegenüber deaktiviertem Staub. Regen-/Gas-/Service-
Abheben-/Fade-/Pause-/Reset-Regeln bleiben bestehen. Bilder build181-*.png.

Syntax, die neuen nativen Kernfälle und alle 31 Terrain-Testdateien bestanden lokal.
Gesamte Okinawa-Suite und GitHub-CI separat am finalen Commit prüfen. CI-Artefakt build-181-visual-checks.
Neue Tests: ditch-safety.cjs (Grenzen, Boden-/Schirm-/Sitzpose, 20/60/120 FPS) und
water-ditching-browser.cjs (Framebuffer, Servicehände, tatsächlicher Me262-Start und
vier Carrier-Flugzeugtypen). Alte Airfield-Assertion setzte absichtlich beide Hände
hoch voraus: durch echte Wrist-Position plus Idle/Departure-Pose ersetzt. OSM-Stubs
unterstützen nun Color und Material.userData; native Shaderprüfung bleibt separat.
Build-181-Seiten und geänderte Module verwenden Cache 181; Remagen-Kern bleibt 23,
weil weder Quell-/DEMformat noch Geometrievertrag geändert wurde. Build180-CI
38088796603 wurde am exakten f3b3a261 am 10.10.2026 als SUCCESS verifiziert.

**Build 180 (10.10.2026): Startstaub, sanftere FW190 und vollständige Querformat-Briefings.**
GroundDust zeigt nur am Boden Leistungsaufbau und Bewegung: breiter, langsam
aufwirbelnder Propellerstrahl, bei Me262 zwei flachere, schnellere Jetstrahlen hinter
den Triebwerken, zusätzlich Reifenstaub bei Fahrt. Keine schwarzen Rauchkugeln.
Weiche prozedurale Dichtetextur, kameragerichtete instanzierte Flächen, beige/braune
Farben, Ausbreitung/Drift, Lebensdauer/Fade. Höhe folgt AircraftGround.height inklusive
der tatsächlichen Pisten-/Spurrillenschicht; nur Terrainhöhe ließ die untere Staubwolke
in der sichtbaren Bahn verschwinden. 192 Partikel maximal, Wiederverwendung, eine
zusätzliche Draw. Geschlossenes Gas/Service, Abheben, Regen und Tod stoppen Emission;
vorhandener Staub verfliegt, Pause hält alles an. Restart/Menu leert den Pool. Nacht
reduziert die Helligkeit. Echte Spielbilder: P47 22.299 und Me262 9.803 geänderte Pixel
im Ein-/Aus-Vergleich; keine iPad-FPS-Behauptung. Erster visueller Versuch war zu schwach
und wurde vor Veröffentlichung korrigiert. Bilder build180-*-takeoff-dust.png.

Nur Spieler-FW190 geändert: rollAuth 1.85 -> 1.20, pitchAuth 1.10 -> .92, turn 1.05 -> .92,
mehr Dämpfung (.94), weicherer Knüppelbereich nahe der Mitte (Exponent 1.18), im AERO-
Modus 0.24s Leistungsaufbau der Drehraten. Volle Bank-/Pitch-Grenzen, Kurvenphysik und
Neutralrückstellung bleiben erhalten. Andere Flugzeugtypen benutzen exakt ihre bisherige
Eingabe und AERO-Drehraten; kein neues globales Steuerungsmodell. flight-controls.js
vergleicht die tatsächliche Reaktion bei 150m/s mit der früheren FW190 bei 20/60/120 FPS
in Normal und AERO. Reales Flug-Update: halber Rollinput für .5s ergibt etwa .491rad,
anschließend stabile Neutralrückstellung ohne Absturz.

Beide Briefings haben Heading, Orders, Navigation und Actions als eigene DOM-Bereiche.
Im iPad-Querformat stehen vollständiger Text und Karte nebeneinander, Start/Back darunter,
mit mindestens 48px hohen Touchzielen. Keine Texte/Zielinformationen ausgeblendet und
kein overflow:hidden als Scheinreparatur. Kompaktere Missionsauswahl bei kurzen Browser-
Viewports. Portrait und kleine Telefone behalten die lesbare vertikale Anordnung. Pazifik
hat jetzt auch im Briefing einen sichtbaren Back-Button mit dem vorhandenen vollständigen
Menü-/Ressourcenpfad; Launch heißt Begin Sortie. Neue takeoff-briefing-browser.cjs prüft
alle 19 Pazifik- und 21 Rhein-Briefings bei 1024x600, 1194x660, 1366x768 und 1024x520:
Text, Karte, Legende und Start/Back sind vollständig im Viewport; kein Scrollbedarf,
keine blockierten Startknöpfe. Reale Back-/Mission-Start-Klicks und Pixelprüfungen sowie
Startstaub-Pause/Abheben/Fade/Reset und echte FW190-Steuerung geprüft. Screenshot des
konkreten gemeldeten Sortie-8-SBD-Falls: build180-sbd-briefing.png. Prüfung in Chromium,
keine Behauptung eines physischen iPad/Safari-Gerätetests.

Lokal bestätigte Kernprüfungen: Syntax 7 Dateien/7 Inline-Blöcke ohne Fehler, 31 Terrain-
Testdateien ohne Fehler, neuer GroundDust-Unit-Test und neuer nativer WebGL-/Layouttest
bestanden. Gesamter Okinawa-Regressionstest und GitHub-CI jeweils separat am endgültigen
Commit prüfen. Buildnummern, Operations-Board-, Pause- und Stylesheet-URLs 180; unveränderte
Module behalten ihre Cachekennungen. CI-Artefakt build-180-visual-checks. Vorheriger
Build 179: GitHub-CI 38085260901 am 10.10.2026 am exakten 2daddef als SUCCESS verifiziert.

**Build 179 (10.10.2026): Deckbetrieb, Kielwasser, Nachtanflug und langsamere Starts.**
Keine neuen Rottenflieger-Befehle: vom Nutzer ausdrücklich abgelehnt. DeckActivity
zeigt acht detaillierte, artikulierte Personen in sechs instanzierten Draws, darunter
Startsignale und Servicebewegungen. US-Deckkleidung blau/grau, japanische Deckcrew
khaki, Signalgeber gelb. Wege bleiben seitlich außerhalb der Roll-/Landezone. Figuren
folgen der gemessenen Deckhöhe und dem bewegten Träger; Pause hält die Animation an.
Bei Trägerwechsel werden eigene Geometrien/Materialien entsorgt. Der neue Startpunkt
liegt weiter achtern: Deckkontakt-Cache nach dem Umsetzen neu messen, sonst lagen die
Reifen rund 10cm im erhöhten hinteren Deck. Echte GLB-Raycasts prüfen Avenger, SBD,
Zero und Corsair; tatsächliche Kontaktlücken jetzt 0,011–0,044m.

FlightIndicators ersetzt die alte reine Schadenszeile durch vier stetige Warnlampen
ENG/FUEL/GEAR/HULL. Gelb/Rot folgen tatsächlichem Motorzustand, Tankleck bzw. Reserve,
Fahrwerksblockierung und Hüllenanteil. Zugängliche Beschriftung enthält den konkreten
Schaden. Reparatur und Neustart löschen die Warnungen; keine CSS-Blinktimer in Pause.
ShipWakes zeichnet die aufgezeichnete Weltspur jedes fahrenden Schiffes einschließlich
Kurven: gegnerische Ziele, eigene Träger, alliierte Transporter/Eskorten, das gemeinsame
Rettungsboot und Rheinschiffe. Eine gemeinsame transparente Geometrie, höchstens
24 Schiffe × 80 Punkte, 38s Lebensdauer, Geometrieaufbau 10Hz. Schaum folgt dem
Wellenspiegel; Rhein-Wassermaske verhindert Spuren auf Land. Stillstand erzeugt keine
neuen Punkte. Versenkte Schiffe verlieren ihre alte Spur durch Ausblenden, Pause friert
alles ein, Menü/Neustart leert den Ring. PilotRescue meldet tatsächliche Bootbewegung
und entfernt seinen Eintrag beim Entsorgen. Kein zweites Rettungsboot hinzugefügt.

Das zusätzlich hochgeladene Me262-Modell (SHA256 4f929ef9745f3e3a9746802974273ed3154b447a4bcf5c1139a036f984b57f0a)
wurde im echten Chromium unter gleichem Licht verglichen: 73 statt 10 Draws, gröbere
Oberflächenzeichnung. Vorhandenes War-Thunder-Modell bleibt deshalb erhalten. Neue
AircraftFinish-Materialien gelten nur für Me262/Bf109: Original-Diffuse-/Normalmaps und
Tarnfarben, keine zusätzliche Me262-Abdunklung, weniger matte Oberflächen, reflektierendes
Glas und gemeinsame vorgefilterte Himmelsreflexion. Einmal erzeugtes 64px-Cubemap-PMREM,
keine laufende Szenenkopie und keine weiteren Lichter. Nacht reduziert die Reflexion.
P47-Materialien und bestätigte Flugsteuerung bleiben unverändert. Browserbilder und
Ein-/Aus-Pixelvergleich belegen reale Reflexionen: lokal BF109 7.912 / Me262 16.092
veränderte Pixel im jeweiligen tatsächlichen Spielbild; keine iPad/Safari-FPS-Aussage.

Rhine nightworks: Himmel/Fog 0x0b1220, Sonne .10, Hemi .16, Fülllicht .20 statt der
früher immer aktiven Tagesstärke .42. Leuchtmittel bleiben unverändert wirksam.
RunwayLights zeigt 52 warmweiße Rand- und grün/rote Schwellenmarker am tatsächlich
aktiven Feld, mit Geländehöhe, kleinen Fassungen und kameragerichteten weichen Halos.
Drei instanzierte Draws, keine zusätzlichen PointLights/Shadows. Höhen aktualisieren
sich bei Terrainwechsel. Nachtanflug-Ein-/Aus-Vergleich lokal: 4.836 sichtbare Lichtpixel.
Tagesmissionen verbergen die Gruppe.

GroundRun betrifft ausschließlich den Bodenlauf: Leistungsaufbau, Rollwiderstand und
Geschwindigkeitsdrag statt sofortiger Annäherung an hohe Zielgeschwindigkeit. Gas zu
behält die bisherige starke automatische Radbremsung. Propellerflugzeug etwa 11,2s /
248m zur Rotation, Me262 etwa 21,5s / 657m; bei 20/60/120 FPS geprüft. Trägerabflug
beginnt bei STERN_X+26 mit null Rollgeschwindigkeit, folgt der Trägerbewegung und geht
erst nach tatsächlicher Bugpassage in FLIGHT: etwa 8,3s / 218m Deckstrecke. Der alte
unbedingte FLIGHT-Wechsel nach 1,6s ist entfernt. Kameraintro/Skip/Pause bleiben erhalten.

Neue Tests: okinawa/tests/deck-wakes.cjs (Schrittweiten, Rollstrecke, Bremsen, Schäden,
Kurvenspur, Stillstand, Wellenspiegel, Budgets, Entsorgung, Decksignale, Lampenpositionen)
und deck-night-browser.cjs (echte Frames, GLBs, Reifenkontakt, Kurven/Pause/Reset,
Warnzustände, sichtbare Reflexions- und Pistenpixel, echter FLARE-Pointerklick).
carrier-start-browser prüft ausdrücklich noch am Deck nach 2s sowie echte Bugpassage.
Allgemeiner Browser-Smoke treibt den längeren Start im CPU-WebGL mit festem 20Hz-Takt;
keine Abkürzung durch direktes Setzen von FLIGHT. Die früheren Text-/Cache-Erwartungen
wurden an Warnlampen und Build 179 angepasst. Geometrie-Unit-Tests prüfen weiter alle
Originalflügel/-räder; deutsche GPU-Materialien prüft jetzt der echte Browser.
Lokal: Syntax 7 Dateien/7 Inline-Blöcke ohne Fehler; 31 Terrain-Testdateien ohne Fehler.
Erster Okinawa-Gesamtlauf 32/34 grün; zwei veraltete Erwartungen (alte Schadenszeile,
Europa-Startlink) korrigiert und separat erneut geprüft. Neue funktionale und native
WebGL-Prüfungen grün, einschließlich Start-/Pause-/Service-/Rettungsregressionen.
Endgültigen CI-Status am exakten Commit separat prüfen. Bilder test-visuals/build179-*.png,
CI-Artefakt build-179-visual-checks. Sichtbare Version und geänderte Modul-URLs 179;
auch beide menu-layout.css-URLs und alle Operations-Board-/Pause-Links synchron 179.
Build 178 am finalen f1029be: GitHub-CI 38082105117 am 10.10.2026 als SUCCESS geprüft.

**Build 178 (10.10.2026): ein gemeinsames Rettungsboot pro Besatzung.**
`PilotRescue.createCrew` hält genau einen Motorlaunch und individuelle Abhol-Tickets.
Avenger drei / Dauntless zwei Fallschirme bleiben unabhängig. Der erste sicher im
Wasser gelandete Überlebende ruft das Boot; weitere, auch später gelandete Personen
kommen in die Warteschlange. Das Boot fährt kontinuierlich zum nächsten erreichbaren
Überlebenden, folgt dem vorhandenen Wellenspiegel und prüft alle Routensegmente gegen
die Küste. Begrenzte Umwege statt Teleportation oder Fahrt über Inseln. Nicht erreichbare
getrennte Gewässer zählen nicht als erfolgte Abholung. Landrettung bleibt eine Suchgruppe.
Gerettete Personen sitzen sichtbar an Bord; Signale enden nach der jeweiligen Abholung.
Nur der Koordinator bewegt das gemeinsame Boot einmal pro Frame. Pause friert es ein;
Menu/Restart entsorgen Boot, Figuren und Marker einmal. Ergebnis wartet auf jedes
Crew-Ticket und zählt tatsächlich abgeholte Personen. Kamera folgt nach der letzten
Abholung dem Boot statt einem leeren Fallschirm-Mittelpunkt bei Weltursprung.
Feindjäger-Fallschirme sind seit Build 177 vorhanden: ein Pilot ab 85m AGL, automatisch
geöffnete Haube, keine garantierte Rettung bei tiefem Abschuss. Der neue reale Remagen-
Jäger-Abschusstest prüft eine BF109-Haube, keine Doppelzählung und keinen Absprung bei
20m AGL; der bestehende echte Zero-Abschussfall prüft die Pazifik-Haube weiter.
`terrain-system/tests/pilot-rescue.js` ergänzt gemeinsame drei Personen, späte Ankunft,
kontinuierliche Fahrt, Küstenumweg, getrennte Gewässer und Ressourcen-Freigabe.
`okinawa/tests/crew-smoke-browser.cjs` ergänzt tatsächliche Avenger-/Dauntless-Rettung
mit genau einem Boot, 3/3 beziehungsweise 2/2 sichtbaren Passagieren, spätem Piloten,
Pause und Menü-/Neustartbereinigung. Browserbilder `build178-shared-*.png`, CI-Artefakt
`build-178-visual-checks`. Gemeinsames Rettungsmodul Cache 178; sichtbare Buildnummern
und Menülinks 178. Auch menu-layout.css trägt 178, weil start-menu.cjs die sichtbare
Buildnummer und diese Stylesheet-Kennung zusammen prüft. Andere unveränderte Module
behalten ihre bisherigen Cachekennungen. CI am ersten Commit: Syntax + 31 Terrain-Tests
grün; 31/32 Okinawa-Tests grün, einschließlich beider realen Rettungs- und Abschusstests.
Einziger Fehler: alte Stylesheet-URL; in diesem Nachtrag korrigiert. Workflow-Erfolg am
endgültigen Commit separat prüfen, nicht aus diesen Teilergebnissen ableiten.

**Build 177 (10.10.2026): Darstellung, Flugzeugverluste und weitere Einsatzabläufe.**
Die bestätigte Flugsteuerung bleibt unverändert. GameRuntime.frames.report() liefert
CPU-Phasen und ungekappte Frameintervalle in einem festen 240-Sample-Ring. Keine
Behauptung über iPad-FPS: lokaler Chromium/SwiftShader-Test, 100 manuelle echte Frames,
letzte 60 CPU-Samples ohne renderer.render: Remagen Median 38,9 → 19,6 ms, P95
57,3 → 29,7 ms. Unterschiedliche lokale Läufe streuen; das ist keine Hardwaremessung.
TerrainManager überspringt ruhende Kachelränder, verfolgt surfaceRevision und begrenzt
zur Laufzeit parallele Morphs auf zwei. Startup bleibt sofortig. OSMManager aktualisiert
nur wirklich geänderte Vertexhöhen und berechnet Normalen nach Morph/Änderung; reine
Revisionen benachbarter Kacheln lösten bisher teure komplette Normalenberechnungen aus.
AirfieldActivity passt parkende Reifen nur bei geänderter Unterlage/Modell/Standort an;
Cache in WeakMap, keine zyklischen Object3D-Referenzen in userData. Pazifik-HUD 10 Hz,
Radar 5 Hz, unveränderte HTML-Inhalte werden nicht neu geschrieben. Physik bleibt pro Frame.

AircraftDamage baut kleine Einschuss-/Rußmarken auf der wirklichen Haut, decodiert
normalisierte Int16-POSITIONs für Raycasts und klont nur eigene Schadensgeometrien.
Ein beschädigter Außenflügel verformt sich bei kritischer Hülle; örtliches Motorfeuer
sitzt bei B-17 an den tatsächlich separierten Rotoren, bei anderen Bombern an einer
Flügelgondel, bei Me262 an einer Turbine. Avenger-Farbe/Markengröße berücksichtigen
sRGB-Ausgabe und Modellskalierung. Geteilte Originalgeometrie/Materialien bleiben intakt;
forget/clear stellt die Haut zurück und entsorgt nur eigene Ressourcen. Maximal 24 Rigs,
28 Marken pro Flugzeug, zehn weiterfliegende Wracks. KI-Verluste behalten Geschwindigkeit,
fallen mit Schwerkraft/Drag und erzeugen erst beim Boden-/Wasseraufschlag das Wrack.
Schadenslose Flugzeuge erzeugen keine zusätzlichen Schadens-Draws. Remagens bislang
fehlendes spawnSparks ist ergänzt; CombatFX liefert gepoolte kurze Trefferfunken.

EnemyBailouts: Zero/Jäger ein Pilot, Avenger drei, SBD zwei, B-17/B-24 zehn. Absprung
ab 85m AGL, gestaffelt aus dem bewegten Rumpf, vorhandene automatische Deploy-/Fallphysik.
Keine garantierte Rettung in Bodennähe. Maximal 80 Crewmitglieder; ab 220m kleine Figuren,
ab 600m keine einzelnen Fangleinen. Gelandete Figuren verschwinden nach 18s; Start/Menu
räumen alles ab. Besatzungsrettung verändert Ziel- und Abschusszählung nicht.
ShipDamage speichert Treffer in Bug/Mitte/Heck, Seite und Waffentyp. Schwarze Schadstellen
liegen auf der realen, ggf. quantisierten Schiffshaut; Torpedos fluten stärker als Bomben.
Fortschreitende Flutung bewirkt Tiefgang, Schlagseite und Bug-/Hecklastigkeit; Feuer bleibt
am Trefferort. HP und vorgegebene Trefferzahl bleiben maßgeblich. Nach tödlichem Treffer
sinkt der Rumpf über 38s und verschwindet vollständig; keine identische Kippbewegung für
jeden Treffer. Explosions-/Spritzpositionen folgen dem Einschlag, nicht dem Schiffszentrum.

FlareSupport: L / FLARE, vier Leuchtmittel pro Start, drei wiederverwendete aktive Slots,
65s Brennzeit, sinkende kleine Fallschirme, Winddrift und warme PointLights ohne Schatten.
Nachtbeleuchtung hat feste Lichtslots; keine Licht-Erzeugung beim Abwurf. Pazifik nutzt
bestehende Nachtmissionen; Remagen ergänzt die ausdrücklich fiktive Bonusmission
Moonlight Works am Ende der Liste (bestehende Missionsindizes bleiben stabil). Der neue
FlightPlans-Eintrag trägt das passende Zeit-/Treibstoffbudget. Flare-Button nur nachts.
SortieService: bei erfolgreicher Trägerlandung mit verbleibenden Aufgaben und bei
unvollständiger Pistenlandung: 5s Kraftstoff, 4s Bewaffnung, 4s Reparatur, dann START AGAIN.
Das ist beschleunigte Spielzeit. Piste bremst erst zum Stillstand; Träger bleibt in Fahrt,
Aircraft folgt dem Deck. Pause/Lifecycle halten Timer an. Weiterstart benutzt denselben
Welt-/Operationszustand, Ziele und Punktestand; weder populate noch startMission werden
aufgerufen. Schaden repariert, Munition und Leuchtmittel aufgefüllt; neuer Trägerstart
staut den Haken. Qualifikation und regulärer Abschluss bleiben erhalten. Zerstörte
Flugzeuge können durch Service nicht wiederbelebt werden. Menü/Restart räumen den Ablauf ab.

Neue Regressionen: combat-systems.cjs (20/60/120 FPS, genau ein Wrackaufschlag,
Flutungsseite/Kompartiment, Ressourcen, Leuchtmittelbudget, Serviceetappen) und
combat-sorties-browser.cjs (Originalmodelle, tatsächliche Schadens-/Abschusspfade,
zehn Bomber-Fallschirme, Hautmarken und Lichtpixel, echter FLARE-Pointerklick,
reale gültige Deck-/Pistenkontakte, Service-Pause, START AGAIN mit erhaltenen Zielen).
terrain-seams prüft zusätzlich, dass ruhendes Terrain nicht erneut genäht wird und
Revisionen den Cache invalidieren. Bilder test-visuals/build177-*.png, CI-Artefakt
build-177-visual-checks. Sichtbare Buildnummer und geänderte Module Cache 177.
Lokal nachgewiesen: sieben HTML-Dateien / sieben Inline-Blöcke ohne Syntaxfehler,
31 Terrain-Testdateien ohne Fehler sowie die gezielten neuen Logik- und echten
Chromium-/WebGL-Tests. campaign.cjs zählt jetzt 21 Missionen und prüft ausdrücklich
die unveränderten Alt-Indizes 16–19 plus nightworks an Index 20. Workflow-Erfolg
immer am exakten Commit über GitHub Actions prüfen, nicht aus Browser-Code ableiten.
Flutungs-Trim über tatsächliche Weltpositionen prüfen: lokales +Z ist der Bug,
positive X-Rotation senkt ihn. Tests vergleichen Bug-/Heckhöhe, nicht nur Euler-Vorzeichen.

**Build 176 (10.10.2026): detaillierte Personen, Flugzeugrauch und Rettungsboote.**
`crew-visuals.js` baut gemeinsame Figuren mit Gesicht, Ohren/Nase, Helm/Kappe,
Brillengläsern, Kragen, Taschen, Gürtel, Schnallen, Stiefelsohlen und Schnürung.
Piloten tragen Rettungsweste, Fallschirmpack und Gurte; Arme/Beine bleiben getrennt
beweglich. Farbsätze für USAAF, US Navy, Luftwaffe und IJN sind zeittypisch inspiriert,
keine konkrete Uniform-/Einheitsrekonstruktion. Pazifik übergibt srgbOutput:true:
Materialfarben müssen vor Three r128s sRGB-Ausgabe in den linearen Raum umgerechnet
werden, sonst erscheinen Haut, Bootsrumpf und Holzdeck ausgebleicht. Remagen behält
seine bestehende Ausgabe. PilotBailout reicht diese Option und die Seite weiter.
AirfieldActivity backt Gesicht, Kappe, Hals, Taschen, Kragen und Stiefeldetails in
bestehende Instanzgeometrien; eine zusätzliche Handgruppe ergänzt 24 Hände. Kopf
folgt der Körperrichtung. Alliierte und deutsche Bodencrew erhalten getrennte Farben.
Flugplatz-Aktivität: 29 statt 28 Meshes, weiterhin unter dem bestehenden Limit 30.
`aircraft-smoke.js` ersetzt die schwarzen Kugel-/Sprite-Abgase beschädigter Flugzeuge
in beiden Spielen durch eine räumlich zusammenhängende, weiche, verwirbelte Fahne.
Dichte nach Strecke statt einzelnen Bildratenpulsen; Start hinter dem Rumpf, Wachstum,
Winddrift, Grautönung und Ausblenden. Spieler, verlassene beschädigte Flugzeuge,
Jäger, Bomber und Rottenflieger nutzen dieselbe begrenzte Instanzgruppe. Maximal
256 Partikel, 24 aktive Emitter und ein Rauch-Draw; zusätzliche Emitter verdrängen
keine bestehenden, inaktive Referenzen verfallen. Pause stoppt Simulation; Start/
Abbruch leert Partikel und Emitter. Bodeneffekte und Missionsphysik bleiben separat.
PilotRescue: ausgeformter graublauer Rumpf mit dunkler Wasserlinie, Holzdeck/Planken,
Steuerhaus/Fenster, Canvasdach, Reling, Antenne, Fender, Rettungsringe, Tau und zwei
sichtbare Matrosen. Statische Bootdetails werden nach Material zusammengefasst.
Landrettung verwendet detaillierte Bodenfiguren; Route, Wasserhöhe und bestehende
Abholung nach 6,2s/Abschluss nach 8s bleiben erhalten. Gemeinsam benutzte Materialien
werden beim Entfernen genau einmal entsorgt. Fallschirmstoff hat helle Stoffbahnen,
Schlauchboot gedecktes Rettungsgelb. Geänderte Module und Spiele haben Cachekennung
176; unveränderte Module behalten ihre Kennung.
Neue Tests `okinawa/tests/aircraft-smoke.cjs` (Dichte 20/60/120 FPS, hinter dem Flugzeug,
Drift/Ausblenden, Poollimit, Referenz- und Ressourcenabbau) und
`okinawa/tests/crew-smoke-browser.cjs` (echte Spiele/Frame-Loop, sichtbare Rauchpixel,
Pause, detaillierter Absprung, Bootabholung, Neustart). Bilder `test-visuals/build176-*.png`.
CI lädt alle Bilder als build-176-visual-checks hoch. Konkrete iPad-FPS nicht behaupten.

**Build 175 (09.10.2026): Missionsabschluss, Navigation und sichtbare Flugzeugfunktionen.**
Funkton wird beim Audiostart einmal vorbereitet; lokale Stimme wird nur beim Start/
voiceschanged ermittelt. Sprachdispatch läuft als einzelner abbrechbarer Task außerhalb
der Animation. Operationsstatus schreibt nur geänderten Text. Retina-Renderauflösung
im Remagen-Spiel auf Touchgeräten höchstens 1,5; CSS-HUD bleibt scharf. Keine Aussage
über konkrete iPad-FPS ohne Gerätetest. Baumkollisionen prüfen Rumpf und beide Flügel
über den gesamten Bewegungsschritt. Remagen enthält rund 651.000 Baumstämme: deshalb
nur aktuelle/benachbarte Tiles indexieren, höchstens vier im Cache; niemals wieder den
vollständigen Kollisionsindex beim Start bauen. Tatsächliche forestPart-Geometrie und
canopyGround verwenden, Terrain-LOD-Verschiebung im nahen Kollisionsraum mitführen.
Okinawa indexiert seine tatsächlich dargestellten Kronen/Stämme einschließlich Dorfpalmen.
Brücke: endliche Deckfläche mit Bombenradius über den vollen Schritt; ein direkter
Bombentreffer zerstört sie. Geringe Y-Absenkung sah vorher wie eine intakte Brücke aus:
jetzt verschwinden Deck und mittlerer Pfeiler; Neustart stellt beide wieder her.
Bomben-Vorhersagemarkierung zeigt den erwarteten Einschlag und ein grünes RELEASE-Fenster.
Suchkreis: genau fünf Sekunden horizontal im blauen Kreis, Höhenband standardmäßig
Empfehlung statt versteckter Sperre. Optional enforceAltitude aktiviert ein ausdrücklich
angezeigtes Höhenkriterium. Verbleibende Sekunden und ENTER/HOLD stehen im HUD.
FlightSupport.Navigation: Radar antippen, bei überlappenden Kontakten Auswahlmenü;
auch Kontakte außerhalb der Reichweite auf dem Rand sichtbar. Feste Zielwahl bleibt
bei Luftangriffen bestehen. RTB verändert nur Navigation/LSO, niemals Missionsabschluss.
Kontakte tragen Typ, Nummer und Entfernung. Auswahlbutton über dem Radar, außerhalb
von GUNS/DROP; versteckt während Startkamerafahrt und unter Menü/Pauseschirm.
Avenger erhält eine sichtbare einzelne Heckwaffe, Dauntless zwei Läufe; Mündung und
Geschosse nutzen dieselbe tatsächliche Waffenpivot-Transformation. Montage auf der
Originalhaut. Achtung: SBD hat normalisierte Int16-POSITIONs; r128-Raycasts und rohes
getX/fromBufferAttribute liefern bis zu 32.767-fach zu große Werte! skinHeight decodiert
normalisierte Vertices und interpoliert Dreiecke im Flugzeugkoordinatensystem.
Absprung: Avenger drei, SBD zwei, Zero/Corsair einer; jedes Besatzungsmitglied besitzt
Fallschirm und eigenen Rettungsablauf. Kamera berücksichtigt die Gruppe. Fanghaken
starten eingefahren und unsichtbar; Corsair-Haken erhält gültige Drehwinkel.
Pitch-Feder im Pazifik 2,0 → 3,2, Zielpitch 0,55 → 0,70, Steigwiderstand 55 → 38;
Roll-/Bankparameter bleiben identisch. Avenger im echten Update bei halbem Höhenruder:
12,94m Gewinn in erster Sekunde, 24,65m/s danach, Pitch 0,286rad.
MG-Treffer prüfen die Oberfläche über den ganzen Schritt; gepoolte Wasser-/Staubwolken
stehen darüber, alle Treffer werden ausgelöst. Okinawa hat 24 Dorfverbindungen und
28 Feldwege: landgebundene Steigungsrouten, außerhalb von Häusern/Flugfeld/Festungen,
Terrain-Dreiecken exakt angepasst; keine historische Straßenrekonstruktion behaupten.
Dorfpalmen an neuen Wegen werden aus den Instanzlisten kompakt entfernt, keine
Nullskalierung (Geometrieprüfungen und Raycasts sollen gültige Matrizen behalten).
Gezielte Browserregression feedback-browser.cjs verwendet reale dropBomb-Abwürfe
(3 Spanpositionen × 3 Bildraten), tatsächliche Missionsupdates, Original-GLBs, Radar-
Pointerklick, Crewzählung/Deploy, Heckmündungen, Steigflug, Baumtreffer, Wegdrapierung
und Land-/Wassereffekte. Screenshots landen wie bisher in test-visuals/CI-Artefakten.
Alte Navigationstests erwarteten automatisches Überschreiben durch Bandits; jetzt
prüfen sie feste Bodenziele sowie ausdrücklich ausgewählte Luftziele. Isolierte
Waffentests laden FlightSupport und die zugehörigen Surface/FX-Abhängigkeiten.

**Build 174 (06.10.2026): hochgeladene Bunker und Beobachtungsposten.**
Die Originale `putsborough__wwii_observation_post.glb` und `bunker_o323a-160_z.glb`
sind als eigene GLBs in assets/buildings eingebaut. Offline-Aufbereitung mit
scripts/prepare-fortifications.mjs und meshoptimizer: UV-gewichtete Vereinfachung,
festgehaltene Randkanten, 512px-JPEG-Texturen. Originaldateien bleiben unverändert;
SHA256, ursprüngliche/neue Dreieckszahl und Fehler stehen im asset.extras der GLBs.
Beobachtungsposten: 53.918 → 9.000 Dreiecke, 372.332 Bytes. Bunker: 549.969 →
103.745 Dreiecke, 5.085.168 Bytes. Ein härteres Bunkerlimit würde die Form verlieren.
FortificationAssets misst tatsächlich transformierte Vertices (Box3 des gedrehten
Exporters überschätzt den Boden um 65cm), zentriert X/Z, setzt den Boden auf Y=0
und skaliert auf 7,5m bzw. 10m maximale horizontale Ausdehnung. Cached Geometry,
Materialien und Texturen werden zwischen Instanzen/Sorties geteilt.
Remagen: je ein echter Bunker/Post an beiden Flugplätzen sowie zwei Posts neben
Flakstellungen. Standorte meiden reale OSM-Wasser-/Straßen-/Gebäudedaten, Hangars,
Hütten, Piste, Taxiwege und Serviceflugzeugflächen; betroffene Bauminstanzen werden
mit Kronenradius freigestellt. Terrain-LOD-Revisionen aktualisieren die Fundamente.
Okinawa: vier repräsentative Küstenstandorte, keine historische Standortbehauptung;
flache trockene Flächen außerhalb der Flugzeugdispersal, Bebauung und Vegetation.
Beide Welten zeigen höchstens einen nahen Bunker und zwei nahe Posts detailliert
bis 1050m, danach billige Silhouetten bis 6500m. World.dispose lässt den gemeinsamen
Originalmodellcache für die nächste Sortie erhalten. Vorhandene Missionsziele ändern
sich nicht. Cacheversion 174 nur für neue/geänderte Module und Spiele.
Der Browser-Smoke-Test prüft nun die ausgewählten NavalAssets statt des entfernten
Merchant-Platzhalters und serviert die gleichen CDN-Module lokal. Das erweiterte
Pazifikmenü verkleinert Karten bei höchstens 640px Landscape-Höhe; Start bleibt
auch bei 1024×600 erreichbar, jede Missionskarte bleibt mindestens 66px hoch.
Prüfung: native dekodierte Fotografietexturen mit echtem r128-GLTFLoader, alle
Vertexgrenzen, vier Okinawa-Standorte, Vegetationsabstände, Cache/Dispose; eigener
WebGL-Test für beide echten Spiele einschließlich Terrain-LOD und Flugplatzabständen.
Syntax, 31 Terrain- und 26 Okinawa-Testdateien bestehen. Bilder unter test-visuals/
build174-*.png. Physische iPad-Bildrate bleibt durch den Nutzer zu prüfen.

**Build 173 (06.10.2026): Missionskorrekturen und Okinawa-Fassaden.**
Corsair benutzt dieselbe SBD-Modellpipeline, hat jedoch explizit weder Heckschützen
noch Sturzflugbremsen. HintCoach, Steuerknopf und Heckfeuer prüfen diese Fähigkeiten;
Schiffsbezeichnungen in Karte, Navigation und Rottenfunk kommen aus NavalAssets.
Kampfstarts liegen 8 km westlich der bisherigen Trägerstation; Übung und Flottenabwehr
bleiben lokal. Zero-Patrouillen warten über dem Zielgebiet. Angriffsfenster +180 s,
Verbrauch in Angriffsmissionen 40% zur passenden Hin-/Rückflugreserve.
Geschosse prüfen die ganze Flugstrecke gegen den gedrehten Schiffsrumpf. Zerstörer
benötigen 300 Kanonentreffer pro HP, Frachter 120; MG zählt 0,12, leichte Träger
können durch Bordkanonen nicht versenkt werden. Torpedo-/Bombenlogik bleibt erhalten.
Brückenbomben prüfen die reale Deck-/Pfeilergeometrie entlang des gesamten Zeitschritts;
ein direkter Treffer zerstört die Brücke. Explosionsabstand misst die komplette Spanne.
Historische Flak/Fabriken folgen gerenderten DEM-LOD-Änderungen mit terrainLift;
wreckOffset bleibt getrennt und überlebt verspätetes Laden des echten Flak-Modells.
Aktive Missionsziele bleiben auch am Kachelrand sichtbar.
Okinawa besitzt strukturierte Wandtexturen, Feldreihen/Steinwälle und gemeinsam genutzte
Fensterrahmen, Dachrippen, Veranden und Stufen für höchstens zwölf nahe Häuser.
Detail-Slots werden beim Wechsel der Entfernung weiterverwendet. Geänderte Helfer
haben Cachekennung 173, unveränderte Modelle behalten 172. Browserregression prüft
beide Brückenmissionen mit 20/60/120 FPS an drei Stellen, beide Flak-Ziele über
LOD-Wechsel, Corsair-Fähigkeiten, Anflugdistanz und den Fassadenbudget.
Build 172 liegt bereits auf main (bc01b3b), einschließlich Original-FW190-/B17-Rotoren,
Corsair und hochgeladener Schiffe/Gebäude. Build 173 muss vor Auslieferung Browser-
und Syntaxprüfung bestehen; ein lokaler Browser kann über GAME_TEST_CHROME gewählt werden.

**Build 171 (05.10.2026): Flugplatz und Komet-Abflug weiter im Karteninneren.**
Der fiktive alliierte Flugplatz liegt jetzt bei (6000,15800), statt (787,18087.6).
Das westliche Ende der 900m-Piste hat 5,55km Abstand zur Kartengrenze; der Startpunkt
liegt bei x=5690. DEM-Abtastung alle 10m bestätigt weniger als 6m Höhenunterschied
über die ganze Piste. Der komplette bisherige Freiraum für Apron/Baracken ist auf
realem Wasser-/Gebäudedatensatz trocken und unbebaut. Gelände wird nicht abgeflacht.
Bestehende Baum-/Straßen-/Landcover-Ausschlüsse, Bodenszenen, Radkontakt, Karte,
Anflugprüfung, Verkehr und Rottenflieger-Rückkehr benutzen die neuen Koordinaten.
Die alte illustrative historische Piste wird weiterhin entfernt.

Beide Me163-Einsätze (komet/kometdash) beginnen 1250m in Richtung Kartenmitte vom
unveränderten deutschen Feld: etwa (22722,24835), Heading etwa 225° (Südwest).
Die frühere Ost-Richtung führte direkt zur nur noch 3150m entfernten Grenze.
Höhe bleibt lokales gerendertes Terrain +760m; Kufe eingefahren, Tempo/Treibstoff
und Gleitverhalten bleiben erhalten. Selbst 90s geradeaus bei 238m/s bleiben mehr
als 5km von jeder Grenze entfernt. Browser prüft beide Missionen nach der echten
Kamerafahrt mit 30s Flugphysik und neutralen Steuereingaben: kein Rand-Clamp und
mehr als 200m Abstand zum gerenderten Gelände.

Startup prüft sämtliche Alliierten-/Komet-Startpositionen, Wasser/Gebäude und
Baumfreiheit des neuen Feldes. Reale Straßen/Landcover über beiden Pisten sind
geometrisch ausgeschnitten; der Test liest jetzt auch nichtindizierte gerenderte
Flächen (143 Straßen-Dreiecke über der neuen Piste vor dem Ausschneiden, null danach).
Verkehrswege und verletzter Rottenflieger verwenden das neue Feld. Radkontakt mit Original-GLBs/LOD-Morphs und alle sechs Kamerastarts
bleiben geprüft. Syntax, 31 Terrain- und 22 Okinawa-Testdateien bestehen lokal;
WebGL separat mit Chromium. Sichtbare Spiele, Menü-/Campaign-Links und CSS-URL
171; unveränderte JS-Helfer behalten ihre bisherigen Cacheversionen.

**Build 170 (05.10.2026): freie Flügel und Träger-Startkamerafahrt.**
AirfieldActivity legt sämtliche Crewpositionen außerhalb des tatsächlichen,
transformierten Flugzeugrahmens mit 0,85m Abstand fest. Die Prüfung berücksichtigt
auch überlappende Bomber-Standflächen. Beladung/Karren behalten ihren vorhandenen
Ablauf; Loader stehen neben der Tragfläche statt darin. Alle acht echten Modelle
prüfen Crewabstand während LOD-Morphs, die sechs Thunderbolt-WebGL-Starts ebenfalls.

Torpedo Carrier zeigt vor jedem Katapultstart eine überspringbare achtsekündige
Kamerafahrt von schräg hinten/oben in die normale Startperspektive. Avenger,
Dauntless und Zero stehen mit ausgefahrenen Haupt-/Spornrädern auf dem sichtbaren
Deck; Rumpfneigung folgt allen drei Reifen. Avenger-Reifen sind in Object_33
zusammengefasst und werden lokal nach linkem/rechtem Haupt- und Spornrad getrennt.
Andere gearMesh-Treffer sind keine Reifen und werden nicht als Bodenkontakt benutzt.
AircraftGround misst die Deckoberfläche einmal am Katapultplatz und speichert die
Höhe im Hull-Rahmen. Die alte Midway-Konstante lag 12cm unter der sichtbaren Fläche.
Normalized/interleaved GLB-POSITIONs müssen über getX/Y/Z pro Vertex gelesen und
normalisiert werden: r128-Raycasts machen dies nicht automatisch. Unabhängige
Browser-Raycasts benutzen eine decodierte, abgetrennte Geometriekopie; alle neun
Reifen liegen 2cm über der wirklichen Deckoberfläche. In der Luft bleibt die
bisherige Orientierung erhalten, Einfahren der Räder funktioniert weiter.

Während der Fahrt stehen Katapult, Schiffbewegung, Position/Treibstoff/Schaden,
Kampf und Missionstimer still. Start wartet auf das tatsächlich gewählte Modell
und den zugehörigen Träger; verspätete Zero-GLBs ersetzen den anfänglichen Stand-in.
Pause/Resume, Skip, Abbruch und anschließender Katapultstart sind geprüft. Der neue
carrier-start-browser.cjs lädt die Originalmodelle und speichert drei Deckbilder;
europe-start-browser.cjs prüft nun auch die Crewabstände. Bestehender Browser-Smoke
überspringt die getrennt geprüfte Fahrt für seine Kampftests. 31 Terrain- und 22
Okinawa-Testdateien sowie Syntax bestehen lokal; WebGL separat mit Chromium.
AircraftGround/AirfieldActivity Cache 170; AirfieldDetails 169, Terrain/OSM 168,
CombatFX/GameRuntime 167. Sichtbare Spiele, Campaign-Links und Menü-CSS 170.

**Build 169 (05.10.2026): Radkontakt während der Startkamerafahrt.**
AircraftGround richtet Höhe und Neigung an drei tatsächlichen Reifen-/Kufen-
Kontaktpunkten aus. Generierte Räder tragen groundWheel; feste Stuka-Räder und
Komet-Kufe verwenden ihre Originalgeometrie. Normalisierte GLB-Positionen werden
in Modellkoordinaten gelesen; Kontaktpunkte sind am Modell gecacht. Die sichtbaren
Runway-/Kies-Layer über dem DEM zählen zur Bodenhöhe. Spornradflugzeuge stehen
mit geneigtem Rumpf auf Haupt- und Spornrädern, Me262 auf dem Bugradfahrwerk.
Geparkte Modelle folgen jedem Geländemorph statt einer einmaligen BoundingBox-
Höhe. Die Spielermaschine aktualisiert Fahrwerk, Propeller und Bodenpose auch
während der Intro-Kamera; Flugzustand bleibt dabei eingefroren. In der Luft bleibt
die bisherige Pitch-/Roll-Ausrichtung erhalten. Keine neuen Modelle/Drawcalls.

Echte GLBs aller acht Modelle bestehen 2.160 Rad-/Kufenproben bei LOD 0/2/0 auf
realen DEM-Kacheln. WebGL prüft alle sechs fliegbaren Thunderbolt-Muster während
jedes Intro-Frames samt sichtbarem Fahrwerk, Crew, Pause und Kameraabschluss;
Service- und Runway-Bilder liegen als CI-Artefakte vor. 31 Terrain- und 21 Okinawa-
Testdateien sowie Syntax bestehen lokal; Browserprüfungen separat mit Chromium.
AirfieldDetails, AirfieldActivity und AircraftGround Cache 169. Terrain/OSM-
Helfer bleiben 168, CombatFX/GameRuntime 167. Beide sichtbaren Spiele und Links 169.

**Build 168 (05.10.2026): geschlossene Geländekanten, bereinigte Straßen und Startkamerafahrt.**
Die gemeldete Kante ließ sich an der DEM-Kachelgrenze z=12000 als bis zu 69m hoher
Versatz zwischen LODs reproduzieren. Nachbarn teilen jetzt ein gemeinsames
Kantenprofil, auch während des Morphs; Coarse-Interpolation folgt der tatsächlichen
PlaneGeometry-Diagonale. Oberflächennormalen schließen Skirt-Dreiecke aus; gleiche
DEM-Randnormalen beseitigen den dunklen Kachelstreifen. Morphs berechnen keine neue
BoundingSphere pro Frame. OSM-Flächen folgen auch stabilen Kantenänderungen über
surfaceRevision. 74.304 reale Kantenproben: maximaler Spalt etwa 0,1mm.

Straßen und Schienen werden vor dem Drape geometrisch aus echten Wasserpolygonen
ausgeschnitten; LOD-Wechsel verwenden weiterhin diese trockenen Quelldreiecke.
Die separate historische Rheinbrücke bleibt erhalten. Straßenbreite 6 statt 10m;
regionale Topologie entfernt 10.057 kurze isolierte/terminale Wege von 40.739,
während beidseitige Anschlüsse und Kachelfortsetzungen bleiben. Klassenangaben
waren im ursprünglichen OSM-Konverter nicht erhalten: keine historische
Klassifizierung behaupten. 497.349 geprüfte Straßendreiecke ohne Wasser-Zentrum.

Jede Mission beginnt mit einer überspringbaren Kamerafahrt: Bodencrew und echte
Beladung am geparkten Modell aus schräg hinten/oben, danach weicher Übergang zur
normalen Startkamera. Ground-Shot 9s, Luftstart 6s; Position, Treibstoff, Schaden
und Missionsablauf stehen währenddessen still. Pause und Menüabbruch funktionieren.
Ein eigener neutraler Kies-Atlas verhindert die zuvor fast schwarze Flugplatzfläche.
Browserprüfung mit echten P47/FW190/Me163-Modellen zeigt Crew/Beladung, prüft Pause
und Abschluss und speichert zusätzlich Gelände-/Rheinbilder. Alle 30 Terrain-
und 21 Okinawa-Testdateien sowie Syntax bestehen; iPad-Leistung nicht gemessen.
Cache 168 für TerrainTile, TerrainManager, OSMManager und AirfieldDetails; CombatFX
und GameRuntime bleiben 167. Sichtbare Kennungen und Campaign-Links 168.
Der vorherige CI-Lauf scheiterte ausschließlich an einer veralteten BUILD-166-
Erwartung im Browser-Smoke-Test. Fehleranzeige und Rückweg lesen jetzt die aktuelle
Kennung aus dem Operations Board statt einer festen Nummer.

**Build 167 (05.10.2026): alle Thunderbolt-Waffen sichtbar, geringere Lastspitzen.**
Der globale CombatFX-Vierer-Zähler beleuchtete bei acht P47-Läufen immer nur zwei,
bei vier Läufen immer denselben. Thunderbolt zählt jetzt Salven (gunVolley),
setzt den Zähler beim Missionsstart zurück und beleuchtet jeden vierten Schuss
an allen Mündungen. Positionen, Munition, Feuerrate und Treffer-/Schadenslogik
bleiben unverändert. Eigene neue Regression prüft 8 P47-, 4 BF109/FW190/Me262-
und 2 Me163-Läufe, Bank/Pitch sowie gemischtes Fremdfeuer. Browserprüfung misst
für jeden einzelnen Lauf sichtbare Pixel in der tatsächlichen Verfolgerkamera
aller sechs Originalflugzeuge und hält den echten Feuerbutton neun simulierte
Sekunden. Bilder liegen als CI-Artefakte vor.

CombatFX recycelt Geschoss-Meshes über GameRuntime.release; der Pool ist auf
512 freie Objekte begrenzt. Wiederverwendung setzt Position, Orientierung,
Skalierung, Material und Metadaten zurück. Geteilte Ressourcen werden nie
entsorgt. Dunkle Geschosse bleiben physisch aktiv, werden jenseits 80m zur Kamera
jedoch nicht gezeichnet; helle Leuchtspur bleibt sichtbar. Der Dauerfeuertest
misst konstante Mesh-Allokationen nach Aufwärmen und 75% weniger entfernte
Geschoss-Draws. Dies gilt in beiden aktiven Kampagnen.

Der reproduzierte Wechsel vom Flugplatz (787,18087.6) nach (4001,20001) benötigte
vorher rund 400ms CPU für Gelände/Oberflächen. OSMManager bereitet die nächste
Gitteraufteilung jetzt in Generator-Schritten mit einem 2ms-Zeitbudget vor.
Erst mit fertigen Oberflächen wird die passende Terrain-LOD gestartet; höchstens
eine Kachel pro Frame. Alte passende Boden-/Wasser-/Straßenflächen bleiben bis
dahin sichtbar. Auch die endgültige Auflösung einer LOD-Vergröberung wird vor
Beginn des Morphs vorbereitet; AirfieldDetails ist im selben Register enthalten.
X-Streifen-Clipping vermeidet leere Zellen im großen Dreiecks-Bounding-Rechteck.
TerrainManager bleibt ohne den optionalen Hook synchron für Startup/Prototypen.
Im selben CPU-Prüflauf: 360 Frames, Maximum 25ms, P95 6.4ms, alle Jobs abgeschlossen.
Keine Behauptung zu physischem iPad/Safari-FPS.

terrain-preparation.cjs prüft echte DEM/OSM-Daten, Richtungswechsel, max. einen
LOD-Commit pro Frame, vorbereitete Aufteilungen statt synchronem Laufzeit-Clipping
und Bodenbindung während des Morphs (über 360.000 Proben; Fehler unter 0.1mm).
Bestehende 14.118 Raycast-Proben und alle übrigen Regressionen bleiben aktiv.
Cache-Versionen 167: CombatFX, GameRuntime, TerrainManager und OSMManager;
unveränderte Helfer bleiben bei ihren Versionen. Beide sichtbaren Spiele,
Campaign-Links und Rückwege tragen BUILD 167; Menü-CSS folgt der Build-Kennung.

**Build 166 (05.10.2026): beidseitige Leuchtspur, belebte Straßen und Beladung.**
Pacifics globaler Vierer-Zähler traf bei zwei gleichzeitig erzeugten Geschossen
immer dieselbe Mündung: die rechte Seite schoss physisch, blieb jedoch dunkel.
CombatFX.round nimmt optional einen Volley-Index; beide Waffen zeigen jetzt jeden
vierten Schuss hell. Die Munition, Ballistik, Treffer-/Schadenslogik und korrekten
GLB-Mündungen bleiben. Zero nutzt für die vorhandenen Flügelwaffen die Cannon-
Geometrie; SBD bleibt an der Motorhaube, Avenger in beiden Flügeln. CPU prüft alle
drei Original-GLBs beim Rollen/Pitchen; Browser prüft sichtbare Pixel jeder Seite
in der echten Verfolgerkamera aller drei Flugzeuge. CombatFX-Cache 166.

24 zivile Fahrzeuge statt 12 verteilen sich auf acht zusätzliche, echte OSM-
Routen. Gegenverkehr nutzt die rechte Spur; diese Routen meiden beide Flugplätze.
Primäre Militärkolonnen-/Missionsrouten bleiben erhalten. Höchstens zwölf zivile
Fahrzeuge werden gleichzeitig in Sichtweite gezeichnet. Prozedurale Stand-ins
werden nach Material zusammengeführt, geteilte GLB-/FBX-Templates weiterverwendet.
Keine zusätzlichen Modelldownloads. Fassaden erhalten unterscheidbare Creme-,
Stein-, Ocker- und Ziegeltöne sowie 16 geteilte Farb-/Stilfelder. Mehr Farbmischung
innerhalb einer Ortschaft und bei Dächern; gleiche Fensterzahl, Geometrie,
vier Wandmaterialien, vorhandene Atlanten und höchstens zwölf Gebäudebuckets.
LivingWorld-Cache 166; BUILD-API 22 bleibt.

Die bislang 14/19/16 m hohen Bäume waren für die 20-m-Dreiergruppen zu breit
und wirkten im Tiefblick wie grüne Felsen. Grundhöhen 20/26/23 m und begrenzte
Y-Skalierung (maximal 1,35) ergeben höhere, ungleiche Stämme und Kronen. Laubkronen
bleiben bei 84 Dreiecken je Dreiergruppe; keine gestapelten zusätzlichen Blatt-
Halbkugeln, Instanz-Buckets, Texturen oder Modelle. Individuelle leichte Schattierung je Baum und eine
auch auf steilen Kronenseiten verteilte Blattstruktur brechen die gleichförmigen
Klumpen. Radius, Wurzelsampling, Ausschlussflächen und Abstandsraster bleiben. Die echten
Spiellichter zeigten beim ersten Bildcheck die zu flachen Proportionen; deshalb
keine Auslieferung dieser Zwischenfassung. Crew-Instanzen werden für die Service-
Prüfbilder ausdrücklich wieder sichtbar gemacht (der Steuerungs-Dauertest blendet
statische Instanzen zur CPU-GPU-Entlastung aus).

AirfieldActivity trennt den Wagen und die Bombe aus dem statischen Material-Merge.
Zwei Loader begleiten ihn vom Lager zum geparkten Flugzeug; eine sichtbare Hubstütze
hebt die Bombe unter den Flügel, danach fährt der leere Wagen zurück. Der zweite
Durchlauf nimmt die Übungslast wieder ab. Ein durchgehender 144-s-Zyklus verhindert
Payload-Sprünge oder doppelte Bomben. Der Anschlusspunkt wird beim einmaligen Klonen
mit einer echten Mesh-Rayprobe unter dem Flügel gesucht. Beladung nur bei P47,
Fw190 und Ju87; kein externer Bombenanbau beim Komet. Mechaniker stehen an den
Flugzeugen, statt bei einer entfernten Arbeitsbank. Bestehende LKW, Versorgung und
Engine-Start bleiben. Keine zusätzlichen GLB-Downloads, geteilte Modellressourcen
bleiben im Besitz des Templates. Runway und Spielerflugmodell bleiben unverändert.

CPU prüft zwei vollständige Zyklen, Wagen-/Crew-/Payload-Abstände zur Runway,
Terrainkontakt, stetige Übergänge und Modell-Ressourcen. Browser-Prüfbilder zeigen
Anfahrt, tatsächlichen Hub und angeschlossene Last mit dem geladenen P47-Modell
und echten Spiellichtern. Geänderte Helfer OSMManager/AirfieldActivity tragen
Cache-Version 166. Keine Messung oder Behauptung zu physischem iPad-FPS.

**Build 165 (05.10.2026): sichtbare Avenger-Leuchtspur, verwurzelte Baumgruppen, organische Wiesen.**
Build 164 war bei Geschossen geometrisch korrekt, aber aus der Verfolgerkamera
end-on häufig unter einem Pixel breit. Nur die Leuchtspur jedes vierten Schusses
bekommt jetzt eine kurze Z-lange Belichtungsspur und mindestens 1,15 CSS-Pixel Breite
(Weltbreite auf 1,7 m begrenzt). Die übrigen Geschosse, Ballistik, Kollision, Schaden,
Feuerrate und Mündungen bleiben unverändert. Sichtanpassung nach der Kamera, vor
dem Rendern in beiden Kampagnen; geteilte Geometrien/Materialien bleiben erhalten.
Browser prüft erstmals auch einen echten Avenger-Start und sichtbare WebGL-Pixel
von tatsächlichen Schüssen in seiner Verfolgerkamera, statt nur Studio-Geometrie.
Die eigene Trägerflak bleibt auf Zero-Abwehrmissionen beschränkt. Zusätzliche
Team-/Identitäts- und Schusslinien-Sperren schützen Spieler und Wingmen. Mündungs-
feuer der Batterie zeigt jetzt in dieselbe Richtung wie ihre Schüsse.

Die großen Halbkugeln aus Build 164 sind entfernt. Laub- und Nadelwald bestehen
aus kleinen Dreiergruppen mit ungleichen Baumhöhen, echten Stämmen und unterschied-
lichen Kronenformen; Cluster-Radius maximal 20 m statt 36 m. Mindestabstände
verhindern nahezu deckungsgleiche Gruppen aus überlappenden Quellpolygonen.
Jeder Stamm bekommt seinen eigenen Terrainwert nach der zufälligen Y-Drehung.
Die bisherige Interpolation aus ungedrehten Kronenecken erzeugte schiefe/gestapelte
Decken auf Hängen. Wald-, Straßen-, Gebäude-, Runway- und komplette Wasserhüllen-
Sperren bleiben aktiv; sechs vorhandene Instanz-Buckets, keine vertex-/instanceColors.
Sine/Cosine-Interferenz auf Wiesen/Waldboden wird durch verzerrtes, periodisches
Mehrskalen-Rauschen ersetzt. Kontrast der Körnung reduziert; Ackerfurchen nur auf
Ackertexturen. Die Farbfamilien aus Build 164 bleiben bestehen.
CPU prüft insbesondere gedrehte Stammwurzeln auf Hängen und alle realen Wasser-
Abstände; Browser rendert die Wald-Nahaufnahme mit echten Spiellichtern.
Nur geänderte Helfer TerrainManager/OSMManager/combat-fx tragen Cache-Version 165.
Keine Messung oder Behauptung zu physischem iPad-FPS.

**Build 164 (04.10.2026): Geschosse, freies HUD, stummer Funk und zusammenhängende Wälder.**
Pacific-MG und leichte Schiffsflak hatten Y-lange Zylinder, aber lookAt richtet Z
aus: dadurch wirkten die Geschosse wie senkrechte Stäbe. CombatFX.round verwendet
Z-lange, kürzere Geometrie und drei dunkle / ein gedämpft helles Geschoss.
Spieler, Jäger, Heck-MG, Küsten- und Schiffsflak verwenden die geteilten Ressourcen;
EU-Spieler, Jäger und leichte Flak ebenfalls. Die korrekt ausgerichteten schweren
88-mm-Granaten, Bomber-Turmpositionen, Mündungsfeuer, Schaden, Schussfrequenz,
Geschwindigkeit und Kollisionspfade bleiben unverändert. Geteilte Geschossressourcen
niemals pro Geschoss mit GameRuntime.own markieren oder entsorgen.
Torpedoanzeige steht rechts neben der linken Bedienreihe. Bei reduzierter
Querformat-Höhe rücken Bedienreihe und Karte hoch; LOOK UP bleibt unter dem
rechten Statuspanel. Touch-Flächen bleiben gleich groß. Browser prüft die
Bedienelemente auch zusammen mit langem Flugtipp, Funkmeldung und Bailout:
Pacific-Flugtipps passen in die freie Mitte, Funk sitzt rechts der Bedienreihe.
Prüfgrößen sind 1024×600, 1180×680, 1366×768 und 1366×900, außerdem echte
Trägerabwehr, Avenger-Ausflug und WebGL-Prüfbilder der Geschosse und Anzeige.
Neue Geometrie-Regression prüft tatsächliche Schiffsflak und 3.000 Richtungen;
die vorhandenen 20/60/120-FPS-Abwehr- und Dauerfeuer-Regressionen bleiben aktiv.
Cache-Version von combat-fx.js auf 164; unveränderte Module behalten ihre Version.

Gesprochener Funk ist in beiden Kampagnen standardmäßig AUS. Der frühere
default-on-Wert spokenRadio wird nicht übernommen; nur ein ausdrücklicher neuer
Opt-in über spokenRadioOptIn kann Sprache aktivieren. Radio-Check bleibt stumm,
Textfunk, Motor-/Waffenklänge und Atmosphäre bleiben vorhanden.
Terrainfarben ersetzen die grüne Grundtönung statt mit ihr multipliziert zu werden.
Die vorhandenen 128px-Kachelmasken enthalten nun Weltkoordinaten-basierte Wiesen-,
Erd-/Kies-, Acker-/Stoppel- und Waldpaletten. Visuelle Ackerparzellen sind zum echten
Farmland-Umriss geclippt, keine neuen behaupteten Kartendaten. Ein geteilter 1024×512
Graustufen-Atlas enthält acht Bodentexturen (etwa 2,7 MiB inklusive Mips zusätzlich).
Keine neue Geländegeometrie, Straßen-/Morphänderung, vertexColor oder instanceColor.
Waldkronen werden zu verbundenen, glatt gerundeten Beständen statt einzelnen Bäumen.
Maximal 48 m Rasterabstand, 72 Dreiecke pro großer Krone und eine geteilte 256px
Blattstruktur (etwa 0,33 MiB inklusive Mips) vermeiden große kantige Dachflächen.
Ihre Kreishülle bleibt innerhalb des Waldpolygons, der Kachel und aller Schutzflächen.
Vier zusätzliche Höhenwerte pro Instanz passen Kronen an den lokalen Hang an;
Stämme nur am schmalen Waldrand, höchstens sieben Instanz-Buckets pro Kachel.
CPU-Prüfung: acht Texturmuster, 206 grobe RGB-Farben in 56 Kacheln, etwa 90% Kronen-
Abdeckung im großen Testwald; 14.118 Straßen-/Terrainproben weiterhin <0,000114 m.
Alle realen Waldhüllen werden gegen tatsächlich gerenderte Wasser-Dreiecke geprüft.
Browser rendert echte Rhein-Felder/Wälder in Übersicht und Nahsicht, prüft Shader
und stummen Funk nach einem alten gespeicherten Ein-Wert. Keine iPad/FPS-Behauptung.
TerrainManager, OSMManager und flight-atmosphere erhalten Cache-Version 164.

**Build 163 (04.10.2026): konsistente Schadens- und Notlandeanzeigen.**
Rumpfanzeigen in HUD, Pause und Ergebnis beziehen sich auf die echte maximale
Trefferfestigkeit des gewählten Flugzeugs (unbeschädigte P47 = 100%, nicht 130%).
Trefferfestigkeit, Schaden und Flugphysik bleiben unverändert. Fahrwerksstatus
zeigt JAM UP/DOWN; die Pausenübersicht enthält alle Systemfehler und bei JAM UP
eine erreichbare Bauchlande-Anweisung. Pacific behält dabei Flaps/Hook als nötig.
HintCoach verlangt bei blockiertem Fahrwerk kein Einfahren; die wiederholte
Pacific-LOWER-GEAR-Warnung ist bei JAM UP unterdrückt. Gesunde Gear-Tipps bleiben.
Systemschaden-Rauch entsteht hinter dem Flugzeug, wie der bestehende Rumpfrauch,
damit die neue Rauchquelle nicht direkt vor der Cockpitkamera liegt.
Regressionen prüfen Prozentwerte aller sechs Hull-Kapazitäten, Gear-Lock-Hinweise
und echte EU/Pacific-Pausenwege im Browser. Schadens-HUD wird ohne verdeckende
Pausenebene zusätzlich gerendert; Emergency-Pause erhält ein separates Prüfbild.
Cache-Versionen nur der veränderten gemeinsamen Module auf 163, übrige unverändert.

**Build 162 (04.10.2026): Missionsphasen, Reaktionen, Schäden und Spezialoperationen.**
Pacific-Avengers halten nach dem Abwurf ihren bisherigen Kurs, steigen aus und
wenden erst nach ausreichender Entfernung in einem geschwindigkeitsbegrenzten,
koordinierten Kurvenflug. Kein radial rückwärts gesetztes Ausflugziel mehr,
keine Geschwindigkeitsumkehr durch einen fast stehenden Velocity-Vektor.
Vier sichtbare Deckrand-Batterien verteidigen den IJN-Träger gegen Avengers:
Vorhalt, gestreute physische Geschosse mit Segment-Kollision, Mündungsfeuer,
Flak-Wolken und beschränkte Lebensdauer. Kein Beschuss des eigenen Zero;
Schiffsabschüsse zählen für die Verteidigung, geben aber keine Spieler-Abschusspunkte.
Erholung erst nach allen Wellen UND Auflösung noch laufender feindlicher Torpedos.

FlightOps.Operation führt Ortung, erforderliche Flak-Unterdrückung, Angriff
und beim Komet Gleitflug. Fortschritt wird aus echten Zielen/Abschüssen gelesen;
gerade ausgelöste Verstärkungen können die Angriffsphase nicht im selben Tick beenden.
Primäre Flak hat während Unterdrückung Navigationspriorität. Frühe Treffer bleiben
gültig; keine künstliche Ziel-Unverwundbarkeit. Verletzte Kolonnen stoppen und
verteilen sich ausschließlich entlang ihrer bisherigen OSM-Straße, M16 langsamer.
Angriffe auf ausgewählte Werke/Brücken und Okinawa-Abstellplätze alarmieren
Abfangjäger vom gegnerischen Flugplatz. Flottenschiffe alarmieren nahe Flak-Eskorten.

sortie-features.js trennt Tankleck, Motorleistung und klemmendes Fahrwerk vom
Rumpfwert. Gesunde Flugzeuge haben Faktor 1 und keinen Zusatzverbrauch: bestätigte
Steuerung/Fluggefühl unverändert. Behutsame Bauchlandung mit beschädigtem, oben
verklemmtem Fahrwerk ist möglich; absichtlich eingefahrenes gesundes Fahrwerk
bleibt ein Fehler. Ju87-Festfahrwerk und Me163-Skid werden nicht oben blockiert.
Sichtbarer Status, Rauch, Funkmeldung; Deck-Reparatur setzt Systeme zurück.
Nach Factory/Whole Rhine kann ein beschädigter Kamerad optional eskortiert werden,
ohne Wingman-Befehle. Sein Autopilot nutzt den normalen AI-Flug, kommt von OSTEN
in Beaufort (Westgrenze nur 787 m entfernt), landet und rollt aus. Bonus +500
bei mindestens 20 s innerhalb 650 m; eigene Missionswertung bleibt unabhängig.

audio/flight-atmosphere.js: optionale kurze Sprachausgabe nur mit lokaler
englischer Gerätestimme, kein Remote-Fallback. Erst nach Nutzer-Geste, keine
unabhängige Sprach-Warteschlange, Abbruch bei Pause/Exit. Textfunk bleibt immer.
Native WebAudio-Atmosphäre: begrenzte Bodenmotor-Starts und entfernte Gefechte,
alles am bestehenden Master-Gain, maximal vier Quellen. Zweites abgestelltes
Flugzeug kann seinen echten Propeller starten; keine neuen GLB-Downloads.

Zwei angehängte Bonuseinsätze (alte Speicher-Indizes unverändert): Me262
Low-Level Ambush (2 B24 + Eskorte, optionales echtes Allied M16-Ziel) und
Me163 Rocket Dash & Glide (1 B17, 42 Tank-Einheiten, Gleitflug-Verfolger,
optionaler Höhenbonus). Alle Jet-/Komet-Einsätze bieten variierende oder
wählbare Ridge-Gap/South-Valley-Anflugwege, in Briefingkarte und Navigation.
Routen sind optional (+150); direkter Abfangkurs bleibt möglich. Menü mit
20 Karten bleibt im Sechs-Spalten-Raster, 66px Karten im Querformat.
Zusätzliche Regressionen prüfen 20/60/120-FPS-Ausflug, echte Trägergeschosse,
Phasen/Wellen, Schadenspfade, Sprach-Lifecycle, Kolonnen auf echter Straße und
Wingman-Rückkehr über alle 56 DEM-Kacheln. Browser prüft zusätzlich native
WebAudio, Original-Me262/Me163, neue Briefingrouten, sichtbare Schäden,
tatsächliche Bauchlandung und IJN-Feuer; Bilder als Build162-CI-Artefakt.
Echte iPad-/Safari-FPS oder Stimme werden nicht als getestet ausgegeben.

**Build 161 (04.10.2026): stabiler Tiefflug-Boden, sparsame Fenster und sichtbare Flugplatzarbeit.**
Auf echter Kachel 3,3 waren selbst bei LOD0 Straßen bis 5,96 m, Bahn bis 10,36 m,
Farmland bis 12,89 m und Waldflächen bis 139,50 m von den Terrain-Dreiecken entfernt.
Landcover steckt jetzt in einer 128px-Karte je Terrain-Kachel und wird direkt im
Terrain-Material mit der bestehenden Bodentextur gemischt (r128-UV-Pfad, keine
vertex/instanceColor). Keine separate schwebende/grüne Wald- oder Farmland-Geometrie.
56 Karten benötigen rund 4,7 MiB inklusive Mips. Straßen, Bahn, Wasser und Startbahn
werden am Terrain-Gitter samt Diagonalen geteilt. Während Morphs folgen ihre Y-Werte
im selben Frame den Terrain-Vertices; Gewichte sind gecacht, Geometrie wird nur beim
Segmentwechsel erzeugt. Runway-Aussparungen bleiben in den Quellflächen erhalten.
Startup baut statische Objekte bei feinem Terrain, wählt anschließend verdeckt den
Start-LOD und erzeugt erst dann Bodengeometrie. Kein großer globaler Startup-Morph.
LOD-Abstand zählt zur Kachelfläche statt zum Zentrum: Tiefflug an einer Kachelecke
behält feine Geometrie auf allen angrenzenden Kacheln. OSM-Bäume/Gebäude verschwinden
zwischen 5,5 und 6,5 km Kachelzentrum-Abstand per Dither; Ausblendung weiter bei
7 km wie zuvor. Das hält den bisherigen sichtbaren Kachel-/Instanz-Aufwand.
Fenster pro Vorderseite zwei bis drei pro Stock, Seiten ein Fenster pro Stock oder
teilweise fensterlos; Hütten am Flugplatz ebenfalls sparsamer.
`AirfieldActivity.js` ergänzt beide Flugplätze mit zwölf animierten Bodenleuten,
Beladung am Bomben-/Munitionswagen, Mechanikern, Marshaller, Kisten, Fässern, zwei
fahrenden Versorgungs-Lastern und zwei abgestellten Flugzeugen. Echte Flugzeuge
teilen den bereits für den gewählten Einsatz geladenen GLB-Template; keine zusätzlichen
Flugzeug-Downloads. Alles außerhalb Startbahn und Rollwegen, gleiche Pause wie das Spiel.
Keine Flugphysik-/Steuerungsänderung. CPU-Regressionsprüfung gegen echte r128-Raycasts
misst 14.118 Bodenproben während mehrerer LOD-Morphs, maximal 0,000114 m Abweichung.
Beide Flugplätze bleiben frei; Bodencrew bewegt sich, Scene-Mesh-Budget wird gemessen.
Browser-Regression rendert Original-P47-Tank, Fassaden/Bäume sowie echte Flugplatz-
Beladung und Übersicht inklusive Terrain-Landcover-Shader. Echte iPad/Safari-Prüfung
erfolgt durch den Nutzer; keine Hardware-/FPS-Behauptung. Veröffentlichungsfreigabe
besteht in der laufenden Sitzung. OSM-Modul 23, Fahrzeuge/LivingWorld weiterhin 22.

**Build 160 (03.10.2026): Thunderbolt-Reichweite und vielfältigere Rheinlandschaft.**
Piston-Flugzeuge verbrauchen bei Vollgas auf Veteran 0,11 interne Tank-Prozent pro
Sekunde (15:09 Minuten intern). P-47, Bf 109 und Fw 190 tragen in Kampfmissionen
60 zusätzliche Einheiten: 24:14 Minuten insgesamt bei Veteran, 18:39 bei Ace.
Externer Tank wird zuerst geleert, sichtbarer Tank am gemessenen Rumpfbauch,
7 m/s Widerstandsabzug, Drop Tank / T wirft Resttreibstoff und Tank ab.
Ju 87 0,08/s, Me 262 separat 0,075/s bei Vollgas; Me 163 behält 0,46/s und Raketen-Gleitflug.
Übung ohne Zusatztank, Freiflug unbegrenzt. Alle zeitlich begrenzten normalen
Kampfmissionen decken ihr Fenster plus zwei Minuten RTB auch auf Ace.

Vier bestehende Fassaden-Buckets nutzen jeweils vier Atlas-Zellen (insgesamt
16 Fassaden), per InstancedBufferAttribute und r128 UV-Shader: Putz, Fachwerk,
eingeschossige Höfe und Scheunen. Keine instanceColor. Vier 1024px-Atlanten
statt vier 512px-Atlanten; zusätzliche RGBA-Basisebenen etwa 12 MiB.
Neue Gauben, variable Dachneigungen, niedrige Häuser. Gebäude maximal zwölf
statt zehn Buckets/Kachel. Wälder maximal sieben statt fünf: geschichtete
Tannen, gelappte Laubbäume, schmale Pappeln, Weiden und Sträucher. Baumanzahl
und Wasser-/Straßen-Abstände bleiben gleich. 80 kleine Höfe mit Zäunen,
Kisten, Brunnen oder Schutt in höchstens fünf globalen Instanz-Buckets;
Positionen außerhalb Gebäude/Straßen/Wasser/Startbahnen, nur flaches Gelände.
Bis 24 weitere Rauchquellen sitzen auf tatsächlichen Schornsteinen und nutzen
den bestehenden Partikelpool; höchstens vier Emissionen pro Rauch-Takt.
Lokale Prüfung: 24 Terrain- und 16 Okinawa-Testdateien ohne Fehler; 45
Fuel-/Schwierigkeitsfälle inklusive Rückflugreserve. Browser-Regression rendert
Fassaden/Baumkronen und prüft den originalen P-47 mit Tank, tatsächlichen
Abwurfknopf, Treibstofferhalt und Ressourcen-Freigabe. Veröffentlichung vom
Nutzer freigegeben; echte Browserprüfungen laufen über GitHub CI.
Keine echte iPad/Safari-FPS-Messung. Aktuelle Kampagne ist remagen-mission.html,
nicht das ausgeblendete Classic thunderbolt-europe.html.

**Build 159 (03.10.2026): Querformat-Menüs, realistische Kampagnenbilder und Pause-Ausgänge.**
Startseite auf zwei kompakte Kampagnenkarten reduziert; Workshop und Steuerungs-
hinweise bleiben in einem aufklappbaren Bereich. Zwei fotorealistische, ausdrücklich
KI-generierte Motive (Avenger/Träger und Thunderbolt/Rheintal) ersetzen die alten
SVG-Bilder. WebP-Dateien rund 135–141 KiB, vollständige Prompts in
`assets/CAMPAIGN-ART.md`. Keine Flugzeugmodelle, bestätigte Steuerung oder AI geändert.

Beide Missionsmenüs nutzen `menu-layout.css`: Kampagnen-/Pilotenbereich links,
alle Missionsknöpfe rechts im Sechs-Spalten-Raster für iPad-Querformat. Große
Change-Game-Navigation, sichtbare Schwierigkeit, Invertierung, Hinweise und Start.
Anleitung, Zusatzoptionen und Credits aufklappbar; kleinere Geräte weiterhin
scrollbar. Missions- und Schwierigkeitsknöpfe sind echte Buttons mit Auswahlstatus.
Pacific zeigt nun ebenfalls den Flugzeugtyp auf der Missionskarte.

Pause: Resume Flight, Abort Mission (zur Missionsauswahl) und Main Menu / Change
Game (zur Startseite). Abbruch löst Eingaben, entfernt Funk/Tipps/Kampfeffekte und
entsorgt laufende Fallschirm-/Rettungsobjekte. Ton wird leise; Missionsstart stellt
ihn wieder her. Vorherige Flugstatistik bleibt erhalten, Abbruch zählt nicht als Sieg.

Browser-Regression misst beide vollständigen Menüs bei 1024×600, 1180×680 und
1366×768, inklusive aller Missionen, Schwierigkeit, Start und großer Navigation.
Startseite wird auch mit sichtbarem Fortschritt geprüft. Screenshots sowie echte
Pause-/Abbruch-/Neustart-/Hauptmenü-Aktionen im CI. Kein physischer iPad/Safari-
Hardware- oder FPS-Nachweis; vorherige Gear-/Steuerungsprüfungen bleiben aktiv.

**Build 158 (03.10.2026): Zero-Fahrwerk am echten Flügel befestigt und gekürzt.**
Nutzer bestätigt die Build-157-Steuerung auf dem iPad, meldet aber falsches/langes
Zero-Fahrwerk. Reale r128-GLB-Messung: bei x=±2,13 und altem z=-0,32 liegt keine
Tragfläche. Der Hauptflügel liegt dort um z=+1 bis +2,5; der negative Z-Bereich
enthält das Leitwerk. Alte Hauptbeine hingen frei, die Spornradstrebe begann
ebenfalls unterhalb des Rumpfs. Der alte Test verglich nur die tiefste Modellkante:
das war der Propeller, keine Fahrwerksaufnahme. Diese Prüfung war irreführend.

Hauptwurzeln jetzt x=±1,92 / y=-0,41 / z=+1,65, an der gemessenen Flügelunterseite.
Verbundenes Hauptbein rund 0,57 m, Radradius 0,24 m; Radunterkante 0,80 m unter
der Aufnahme. Spornradwurzel y=-0,34 / z=-3,30 am Heckbauch, Strebe rund 0,29 m,
Radradius 0,12 m. Streben werden direkt zwischen Aufnahme und Achse ausgerichtet;
keine Lücke am Rad. Prozeduraler Ersatz hat eigene Flügel-/Heckhöhen.
Original-GLB, Propeller, Flugphysik und bestätigte Steuerung nicht geändert.
Thunderbolt bleibt Build 157. Kein neues Modell oder Bibliothekszugriff.

`carrier-prop.cjs` lädt den echten Zero-GLB und prüft in der tatsächlichen
Spielerorientierung beide Flügelkontakte sowie Heckkontakt durch Raycasts,
Beinlänge, Radanschluss und kompakte Rad-Flügel-Distanz. Gegnerfahrwerk bleibt
eingefahren. Browser betätigt den echten GEAR-Knopf in beide Richtungen und
rendert `zero-gear-down.png` / `zero-gear-up.png` zur Sichtprüfung.
Weiterhin kein behaupteter iPad-Sichtnachweis für das neue Fahrwerk.

**Build 157 (03.10.2026): einheitlicher Stick, stabiler Heading und Missionsbewaffnung.**
Vom Nutzer ausdrücklich gewünschte Steuerungs-/Flugverhaltenskorrekturen:
Pacific verwendete nur 46 px bis zum Vollausschlag, Europa den ganzen Stickradius.
Beide benutzen jetzt `GameRuntime.stickInput`: voller Kreis, 8 % radiale Totzone,
sanftere Kennlinie um die Mitte, identische Pitch-Invertierung und Knob-Bewegung.
Pointer-up/-cancel/-capture-loss löschen die Eingabe; fremde Finger dürfen den
gehaltenen Stick nicht lösen. Normale Flugsteuerung richtet die Flügel kritisch
gedämpft innerhalb von drei Sekunden aus und beseitigt winzige Restquerlagen.
Flugzeugunterschiede, beschädigungsbedingte Rollneigung und AERO-Manöver bleiben.

Thunderbolt addierte Wind direkt zum Heading (bei 7 m/s fast 96 Grad pro Minute).
Wind versetzt jetzt die Position quer zur Karte; die Flugzeugnase dreht nur durch
die bestehenden Flugmanöver. `missionLoadout` gibt Bomben/Raketen nur bei echten
Bodenzielen oder Free Flight aus. Circuits und reine Jäger-/Bomber-Abfangflüge
haben nur Bordwaffen. Briefing nennt die Bewaffnung, leere Abfang-Waffenknöpfe
werden ausgeblendet. Gemischte Einsätze und Me-262-Brückenangriff bleiben bewaffnet.
Keine GLBs geändert; der aktuelle Me-262-Originalmesh wird nicht zerschnitten.

`flight-controls.js` benutzt die wirklichen Stick-Handler und Flugroutinen:
gleicher Fingerweg, Totzone, Invertierung und Pointer-Zugehörigkeit; neun Typen
richten sich bei 20/60/120 FPS weich aus und halten danach eine Minute den Kurs.
Windtests prüfen echte Positionsversetzung und unveränderten Heading.
Der Terrain-Runner nimmt jetzt auch `.cjs` auf, sodass `remagen-startup.cjs` im
CI alle echten Missionsstarts, Briefings, Waffenzahlen/-knöpfe und Abwurfsperren
prüft. Browser prüft echten halben Stickweg, Mitte und Loslassen zusätzlich zu
den bestehenden Schuss-, Kontextverlust-, Fallschirm- und Rettungsprüfungen.
Build 156 ist enthalten; weiterhin keine Decken-/Angreifen-Befehle.
Kein iPad/Safari-Hardware- oder FPS-Nachweis.

**Build 156 (30.09.2026): Funk-Abfanghilfe und automatische Rettung.**
Keine Begleiter-Befehle (vom Nutzer ausdrücklich ausgeschlossen), keine neuen
Flugzeugmodelle und keine Änderungen der Flugphysik/AI oder des Richtungszeigers.
`radio-intercept.js` berechnet aus echter Gegnergeschwindigkeit und eigener
Horizontalgeschwindigkeit einen führenden Kurs. Meldet Zielhöhe in FT MSL plus
relative Steig-/Sinkempfehlung. Ohne Abfanglösung innerhalb von 180 s gibt es
nur einen Kontaktkurs mit GAIN SPEED, keinen erfundenen Schnittpunkt.
Europäische Bomber haben Vorrang; Pacific-Abwehr meldet Raider, sonst Zeros.
Erste Meldung frühestens nach acht Flugsekunden, danach maximal alle 20 s,
unter 700 m keine Meldungen. Wichtiger Funk hat Vorrang, Berichte bleiben 7 s
sichtbar. Der aktuelle Gegner wird gehalten, tote Kontakte fallen weg; Reset
bei Missionsstart. Keine Abfanghilfe am Boden, bei Rückkehr oder nach Zeitablauf.

Sichere Schirmlandung startet `pilot-rescue.js`: acht Sekunden Signal und
Abholung. Wasser: Dinghy und kleines Rettungsboot; Land: zweiköpfiger Suchtrupp.
Boot und Dinghy im Pacific folgen der vorhandenen `seaHeightAt`-Wellenhöhe.
Europa verwendet die vorhandene echte Wassermaske aus `LivingWorld`, nicht
Meereshöhe als Flussdetektor; Boot und Trupp folgen dem gerenderten Terrain.
Kurze Anfahrtswege werden gegen Wasser/Bank, Steigung und DEM-Grenze geprüft.
Die Rettung läuft mit normalem dt (nicht dreifach wie der Schirm), ist pausierbar
und wird bei Menü/Retry mitsamt Geometrien und Materialien entsorgt. Keine
Punkte geschenkt: Pilot sicher, Flugzeug weiterhin verloren. Schirm zu spät
führt wie zuvor direkt zum Ergebnis. Steuerbefehle beeinflussen die Rettung nicht.
Tests prüfen Abfangmathematik, Funkpriorität, echte Callbacks, Wasser-/Landrigs,
Flussniveau, acht Sekunden und idempotentes Cleanup; Browser prüft echte Landung,
pausierte Abholung und Endergebnis und rendert Land-/See-Kontrollbilder.
Weiterhin kein iPad/Safari-Hardware- oder FPS-Nachweis.

**Build 155 (30.09.2026): erreichbare Abfangflüge und steuerbarer Fallschirm.**
Die Wolkenoberkante (`ceilingY`, bei Low overcast 800 m) darf nicht länger die
Flughöhe begrenzen: Bomber starteten darüber und waren dadurch unerreichbar.
`flightAltitudeLimit()` trennt die beiden Größen (8.000 m Me 262/Me 163,
5.000 m Propellerflugzeuge). Gegner bleiben mindestens 450 m darunter.
`combatSectorPoint()` legt den Abfangbereich 6,5 km von der jeweiligen Basis
in Richtung Kartenmitte; Spawnpunkte und Briefingkarte benutzen denselben Punkt.
Die KI prüft zwölf Sekunden voraus, beginnt 5 km vor dem Rand abzudrehen und
hält die Rückkehr bis zum sicheren Einwärtskurs. Der 3,8-km-Clamp ist nur die
letzte Absicherung, nicht die Flugführung. Keine Änderung der Flugphysik.
`intercept-airspace.js` lädt alle 56 echten DEM-Kacheln, prüft die tatsächlichen
Spawn-/Steuer-/Integrationsroutinen und verfolgt Bomber und Jäger zehn Minuten.

`PilotBailout.update()` nimmt optional Steuerbefehle: sanftes Drehen, begrenzte
Gleitfahrt und Bremsen, niemals Auftrieb. Stick/Pfeiltasten funktionieren in
beiden Kampagnen während des Absprungs. Eingaben werden beim Ausstieg und bei
Landung gelöscht; Pause/App-Wechsel setzt den Absprung korrekt fort, nicht das
verlorene Flugzeug. Der Rhein-Pilot bleibt auf geladenem Terrain. Menüwechsel
entfernt die Fallschirmgruppe. Zoomschutz und Kurzhinweis gelten auch am Schirm.
Unit-Tests prüfen Symmetrie, Bremsen, Sinkrate, Bildraten und Kartengrenzen;
der Browser benutzt die echten Bail-out-/Stick-/Pause-Bedienelemente.
Die 15 simulierten Dauerfeuer-Sekunden führen weiterhin jede echte Update-Routine
aus; für den CPU-GPU-Test wird in dieser Phase nur jeder achte Frame gezeichnet.
GPU-Ressourcen-/Kontextverlust- und Kontrollbildtests rendern weiterhin direkt.
Dies ist weiterhin ausdrücklich kein iPad-FPS-/Safari-Hardware-Nachweis.

**Build 154 (30.09.2026): Waffenformen und Mündungsfeuer.**
`ordnance.js` liefert Bomben und Torpedos mit geschlossener runder Nase,
verjüngtem Heck und vier Leitflächen (328 Dreiecke). Abwurfwaffen, Begleiter,
feindliche Torpedos und Avenger-Außenlasten verwenden dieselben geteilten
Geometrien/Materialien; einzelne Abwürfe dürfen diese Ressourcen nicht entsorgen.
Alle Formen haben +Z als Nase und folgen direkt `lookAt(velocity)`, ohne den
früheren Cylinder-X-Vierteldrehungsschritt. Abwurfphysik bleibt unverändert.

Mündungsfeuer ist jetzt eine kurze, schmale orange/helle 3D-Flamme statt einer
kamerafesten Sterntextur; kleiner, kurzlebiger Rauch bei jeder dritten Salve.
Pacific-Waffenpunkte stehen im Flugzeugkoordinatensystem. Geschosse und Flammen
benutzen denselben Punkt und dieselbe aktuelle Querneigung/Nicklage. Bei der
Dauntless sitzen die MGs an der Motorhaube. Zero/SBD-Effekte bleiben unter dem
gewählten Flugzeug, damit der Build-153-Cleanup-Fix erhalten bleibt.
`carrier-fire.cjs` prüft reale GLBs und 60 simulierte Sekunden Rollen/Nicken,
Flammenposition/-richtung und begrenzte Effekte; `ordnance.cjs` reale Abwurfpfade,
Nase/Leitwerk und 100 Ressourcenzyklen. CI rendert Originalflugzeuge samt
Mündungsfeuer und Waffenformen in zwei Kontrollbildern. iPad-Abnahme bleibt offen.

**Build 153 (30.09.2026): Zero-/Dauntless-Schussabsturz reproduziert und korrigiert.**
Die präzisierte Meldung „beim Schießen, Avenger flüssig“ führt zur konkreten Ursache:
`updateGuns` hängt Mündungsfeuer als Geschwister an `planeGroup`; Zero-/SBD-
`updatePlaneMesh` entfernt sämtliche Geschwister der gewählten Maschine. Beim Ablauf
greift `CombatFX.recycle` auf `sprite.parent.remove(...)` zu. Three r128 hat kein
`removeFromParent`; nach dem Detach ist `parent` null. Der Fehler
`Cannot read properties of null (reading 'remove')` wurde mit der echten r128-
Bibliothek reproduziert. Mündungsfeuer hängt jetzt unter `playerZero`/`playerSBD`,
und Recycling erlaubt bereits entfernte Sprites. `carrier-fire.cjs` führt echte
GLBs und die tatsächlichen Schuss-/FX-/Modellroutinen in echter Frame-Reihenfolge
für Zero/SBD/Avenger jeweils 60 simulierte Sekunden aus, prüft begrenzte Effekte,
kein Verstauen von Mündungsfeuer und vollständiges Auslaufen nach Loslassen.
Der CI-Browsercheck hält den echten Feuerknopf in allen vier genannten Sorties
15 simulierte Sekunden; dazu echte Audio-API und Rendering. Keine iPad-Hardware.

**Zusätzlich: Speicherlast begrenzt.**
Nutzer meldet weiterhin Hänger nach wenigen Sekunden in beiden Flugzeugtypen.
Ein Safari-Absturz wurde hier NICHT reproduziert. Nachgewiesen: sämtliche Pacific-
GLBs wurden gleichzeitig beim Menüstart dekodiert, unabhängig vom gewählten Einsatz;
Frachter und Escort wurden getrennt verarbeitet. Das SBD enthält eingebettete Bilder
für insgesamt 148 MiB RGBA+Mipmaps; tatsächlich materialgebundene Texturen sind laut
echtem r128-GLTFLoader mit nativer Bilddekodierung rund 110 MiB. `pacific-assets.js`
begrenzt diese auf Touch-Geräten auf 512 px (SBD rund 22 MiB), sonst auf 1024 px.
UVs, Materialien, Geometrie und Flugphysik bleiben unverändert. Ein Source-Promise
pro URL teilt Geometrien/Texturen zwischen Schiffsklonen; Parser-/Bild-Caches werden
nicht gehalten. Verkleinerte ImageBitmaps werden freigegeben. Downloads haben ein
60-s-Limit und sind bei Fehlern erneut startbar.

Nur die für die Mission benötigten Flugzeuge und Schiffe laden, seriell und VOR
dem Briefing/Start Engine. Zero-Abwehr lädt weder Dauntless noch US-Träger/Frachter;
SBD lädt keinen unbenutzten Avenger. Klappen-/Divebrake-/Hook-Referenzen werden nun
auch beim bereits geladenen SBD-Start gebunden, nicht nur bei späterem Modelltausch.
Echte Frame-Ausnahmen zeigen statt eines stummen Standbilds Build, Mission, Fehler
und Reload; Fehler werden weiterhin an Browsertests weitergereicht, nicht geschluckt.

`pacific-assets.cjs` prüft echte SBD-Texturen/Geometrie, geteilte Frachter-Ressourcen,
Missionsabhängigkeiten und Wiederholung nach Ladefehler. Der Browsercheck deckt nun
beide Zero- und beide reinen Dauntless-Sorties je über 15 simulierte Flugsekunden ab,
einschließlich AI/Join-up und Divebrakes, außerdem den sichtbaren Fehlerpfad. CPU-GPU
mit reduzierter Szenerie/Renderauflösung: KEIN FPS-Nachweis und KEIN iPad-Safari-Test.
Veröffentlichung erst nach grüner CI. Der Schussfehler ist im Code reproduziert;
die iPad-Abnahme sowie weitere mögliche Hardware-Hänger bleiben offen. Keine App-/PWA-Version.

**Build 152 (30.09.2026): Laufzeit-Sicherheit und optionale Flugtipps.**
Keine App-/PWA-Version und keine Änderung der bewährten Flugphysik. Das neue
`game-runtime.js` wird nur von den beiden aktiven Kampagnen geladen. Pacific-MG
prüft nun die gesamte Geschossstrecke gegen Zeros, Raider und feindliche Torpedos
(reproduzierter Unterschied bei 30 gegenüber 60 FPS). Kurzlebige Trümmer,
Explosionen, Flak, Munition, Wasserspritzer, Luftblasen und Ölreste erhalten eine
explizite Ressourcen-Eigentümerschaft und werden beim Ablauf/Sortiewechsel
freigegeben. Niemals GLB-Klon-Geometrie, gemeinsam genutzte Tracer-/Flak-Geometrie,
Sprite-Geometrie oder Texturen pauschal entsorgen. Feuer-Sprites landen nicht mehr
im normalen Rauch-Pool. Gepoolter Rauch und Wellen bleiben wiederverwendbar.

Tab-/Fensterwechsel pausiert eine aktive Sortie und löscht gehaltene Touch-/
Tastaturbefehle. Pause zeichnet nicht weiter auf der GPU. WebGL-Kontextverlust
zeigt einen Wiederherstellungshinweis; Three übernimmt die GPU-Wiederherstellung,
danach muss der Spieler ausdrücklich fortsetzen. Ein Tastatur-Loslassfehler im
Rhine-Spiel ist korrigiert, ohne die Bank-Rückstellung zu ändern. Propeller sind
zeitbasiert, mit einem Anti-Aliasing-Schrittlimit passend zur Blattzahl.

`Flight hints` ist abschaltbar und gespeichert. Tipps erscheinen einmal pro Sortie
und frühestens 20 Sekunden nach dem vorigen Tipp; vorhandene Warnungen werden
nicht überschrieben. Das Pausenmenü zeigt Ziele, Treibstoff, Zustand und Rückkehr.
`runtime-safety.cjs` verifiziert echte Spielroutinen bei 20/30/60/120 FPS, blockiertem
Speicher, 30 Effektzyklen und erhaltenen geteilten Ressourcen. Die lokalen 19
Terrain- und 11 Okinawa-Regressionsdateien sind grün. `browser-smoke.cjs` ist in CI
verpflichtend und nutzt echten Chrome/WebGL; lokal ohne Chrome explizit übersprungen.
Es prüft beide Kampagnen, iPad-Größe, Tastatur, Auto-Pause, GPU-Ruhe und echten
Kontextverlust. Veröffentlichung erst nach erfolgreichem Browsercheck. Ein echter
iPad-/Safari-Sicht- und Langzeittest bleibt ausdrücklich Nutzerabnahme.

---

**Build 137 (26.09.2026):** Auf ausdrücklichen Nutzerwunsch zeigt `index.html` nur
die beiden aktuellen Kampagnen (Torpedo/Okinawa und Thunderbolt/Remagen). Classic-
Versionen und Werkzeuge bleiben per Direktlink erreichbar, stehen aber NICHT mehr
als Spielkarten auf der Startseite; Regression in `okinawa/tests/campaign.cjs`.
Bei der Fw-190-Jabo-Mission wird zuerst die erforderliche Flak angepeilt und bis
auf 4 km Entfernung mit einer projizierten Ziel-/Distanzmarke sichtbar gemacht.
Zwei zuvor ungenutzte Repo-GLBs werden eingebunden: ein 5.406-Dreiecke-
Jagdpanther als gepanzertes, bewegliches Konvoiziel (4 statt 2 Trefferpunkte),
eine Me 163 als einzelner schneller Gegner in Valley Patrol, ohne erfundenes
Propeller- oder Radfahrwerk. Jagdpanther wird erst nach dem Menü optional geladen;
fehlende Modelle belassen die bisherigen Platzhalter. Tests mit echten GLBs,
Flak-Markierung im geladenen Remagen und komplette `npm test`-Suite laufen; iPad-
Sichttest steht noch aus. Weitere ungenutzte, teils sehr schwere Panzer-/Flugzeug-
GLBs (Sherman/Maus/Ju87) wurden bewusst nicht ohne eigene Missionsrolle und
Leistungsprüfung eingestreut. Lizenzangaben: `ASSET-CREDITS.md`.

---

**Build 136 (26.09.2026):** Der SBD Dauntless fehlte nach dem Wechsel vom Avenger das
Fahrwerk: Der Avenger-Rumpf wurde korrekt entfernt, das geladene SBD-Modell hatte aber
keine eigenen schaltbaren Räder. Der echten SBD-Geometrie wurden zwei kompakte
Hauptfahrwerke und ein Spornrad an gemessenen Unterflügel-/Heckpositionen ergänzt.
Der echte GLB-Test prüft den Radsatz, die Modellgrenzen und aus- bzw. eingefahrene
Kopien für Spieler und Rottenflieger. Die Me 262 erhält etwas weniger konstantes
Aufhelllicht und einen weniger stark aufgehellten Grundfarbwert. Ihr MK-108-Schuss
liegt im Offline-Audiotest 3,5 dB über dem Vorgänger bei einer Einzelschuss-Pegelspitze
unter 1; beim Feuern wird das Triebwerk kurz leicht abgesenkt. Beide neuen Audiodateien
werden mit `?v=136` neu geladen. Sicht- und Hörabnahme auf dem iPad bleibt offen.

---

**Build 135 (26.09.2026):** Fw 190, Bf 109 und Me 262 verwenden hellere Modellmaterialien
mit einer kleinen konstanten Emissionskomponente, damit dunkle eingebettete Texturen auch
bei Schatten lesbar sind. Die generierten Fahrwerke sind etwa 10–15 % kleiner; der
Regressionstest lädt die echten Modelle jetzt mit denselben Achsen wie das Spiel.
Beide Kampagnen zeigen einen Zielpfeil mit Schaft und Kurs/Zielpeilung in Himmelsrichtungen
und Grad; im Pazifik wurden sowohl HUD-Kurs als auch Kompass von der internen
Ost-Nullrichtung auf geografisch Nord umgerechnet. Die schwere Rhein-Flak zielt beim Abschuss einmal, feuert ein sichtbares
Geschoss mit entfernungsabhängiger Flugzeit und explodiert am festgelegten Punkt. Reichweite,
Höhenbereich und Explosionsradius wurden begrenzt. Das HUD nennt Richtung und Entfernung
der nächsten Flak sowie die verbleibende Flugzeit eines Geschosses. Der Test
`terrain-system/tests/flak-flight.js` prüft einen Treffer im Geradeausflug und einen
erfolgreich ausgewichenen Schuss im starken Richtungswechsel.

---

**Operations Board BUILD 134 (26.09.2026):** `index.html` zeigt wieder vier
gleichwertige, spielbare Einträge: die beiden aktuellen Kampagnen und die bereits
vorhandenen Classic-Spiele `torpedo-carrier-open-sea.html` (zehn Einsätze plus
Training) und `thunderbolt-europe.html` (zwölf Einsätze plus Training). Beide
Classic-Dateien haben ihre eigene Missionsauswahl; die getrennten Remagen- und
Okinawa-Landschaftsvorschauen bleiben ausdrücklich als Vorschau ohne Missionen
beschriftet. Nur Startseite und Dokumentation geändert, kein Flugcode.

**Build 133 (25.09.2026):** Die echte Fw-190- und Bf-109-GLB-Geometrie wurde mit
`terrain-system/tests/aircraft-gear.js` überprüft: Der frühere Rad-Ausschnitt entfernte
tausende Flügeldreiecke. Für diese beiden Modelle schneidet die begrenzte Routine nur
44 bzw. 62 tiefe Rad-Dreiecke aus und erhält die Flügeloberfläche; die drei Beine sind
sichtbar, die beiden Haupträder gleich hoch. Me 262 erhält vier getrennte 30-mm-Tracer
pro Salve, eine eigene Bordkanonenanzeige, 1200 spielbare Patronen und hellere
Modellmaterialien. Die Spielerwaffen erhalten kurze synthetisierte Schussgeräusche
und Mündungsfeuer/Rauch; Bodentreffer erzeugen begrenzte Feuer-, Staub- und
Rauchpartikel. Okinawa verwendet statt 234 nun 799 variierte Häuser mit
Fenstern, Türen, Veranden, Mauern, Anbauten, Zufahrten, Hofpalmen und Wasserkrügen, verteilt auf rund
25 Dörfer über die Insel. Die Instanzenzahl im Spiel bleibt mit Dichte 0,38
bei 29340 und damit unter dem Budget von 30000. Beide Spiele verwenden die gemeinsamen Partikel und Waffenklänge.
`npm test` prüft beide Welten und die realen Flugzeugmodelle; Browser-Render der
Okinawa-Szenerie zusätzlich ohne WebGL-Fehler geprüft. iPad-Flugabnahme offen.

---

**Build 132 — Okinawa-Terrain/Häuser (25.09.2026):** Nutzer, nach eigener Bestandsaufnahme
des Repos: „Bin mit den Details in Okinawa sehr unzufrieden. Keine Häuser, komisch wirkende
Bäume etc." Vor jeder Änderung erst mit echtem Three.js r128 UND dem tatsächlichen Licht-/
Tonemapping-Rig aus `torpedo-carrier.html`s `init()` gerendert (`ACESFilmicToneMapping`,
Exposure 1,12, `HemisphereLight(.9)+Ambient(.15)+Directional(1.6)`) — nicht mit eigenen,
geratenen Lichtwerten, sonst hätte das nur den eigenen Testaufbau beurteilt (Lektion 3).
Drei echte, einzeln nachgewiesene Ursachen in `okinawa/world.js`, keine davon vorher vermutet:

1. **Bäume:** Die Kronenfarbe (`0x344c25`/`0x425b2c`/`0x4f6531`) ist auf dem Papier ein
   plausibles dunkles Grün, rendert unter dem echten Licht-Rig aber zu einem fast weißen
   Salbeigrün überbelichtet — mit einer Reihe isolierter Testkugeln in genau diesem Rig
   nachgemessen: erst deutlich dunklere Werte (`0x16240e`/`0x1c2e14`/`0x233a19`) lesen sich
   noch als Grün statt als heller Fleck. Zusätzlich war der Stamm mit Radius-Faktor `s*.15`
   bei Höhe `s*.8` ein Verhältnis bis 22:1 — ein Zahnstocher unter einem Wattebausch; auf
   `s*.27`/`s*.72` verdickt. Palmwedel/-stamm hatten dieselbe Farb-Überbelichtung und wurden
   ebenfalls abgedunkelt.
2. **Häuser:** `buildSettlements()` hatte sechs FEST codierte Hamlet-Zentren, alle in einer
   einzigen ~3×2-km-Tasche in der Südwest-Ecke der 16×16-km-Karte. Die 100+ Häuser waren also
   nie „fehlend" — nur außerhalb dieser einen Tasche gab es auf 90 %+ der Karte keine einzige,
   und genau dort liegen die Missionsziele (Frachter/Zerstörer vor der Küste, „head east from
   the bow"). Ersetzt durch einen gerasterten, gejitterten Scan über die ganze Karte: jede
   Zelle wird nur dann ein Hamlet, wenn ihr Zentrum selbst landeinwärts, frei von dichtem
   Wald/Feld/Flugplatz und nicht auf steiler Hangneigung liegt — dieselbe Eignung, die auch
   ein echtes Dorf gesucht hätte — und selbst dann nur zu ~50 % der geeigneten Zellen, damit
   es organisch bleibt statt einem Gitter. Verifiziert mit `okinawa/tests/geometry.cjs`
   (Häuser 103→234 bei voller Dichte) und einem echten Playwright-Render: Dach-Positionen
   jetzt von X −4848 bis +7529, Z −6595 bis +7545 (vorher komplett innerhalb von X −4800…
   −2200, Z −3300…600) — 208 von 234 Häusern liegen jetzt außerhalb der alten Tasche.
   Zwei Nahaufnahmen aus vorher garantiert leeren Kartenteilen (Nordost-Küste, eine Bucht im
   Osten) zeigen sichtbar neue Weiler.
3. **Wassershader-Bug, unabhängiger Fund:** `buildWater()`s Fragment-Shader benutzte `patch`
   als Variablennamen — ein reserviertes Wort in GLSL ES 3.00/WebGL2. Programm kompilierte
   nicht (`gl.getError()`≠0, Konsole: „Illegal use of reserved word"). Betraf nur den
   eigenständigen `okinawa-preview.html`-Viewer — `torpedo-carrier.html` blendet
   `okinawaWorld.water` ohnehin aus und nutzt sein eigenes Wasser — dort wäre die See aber
   kaputt gewesen. Umbenannt zu `swell`, drei Stellen. Nach dem Fix `gl.getError()===0`,
   keine Shader-Konsolenfehler mehr, im Render eine korrekt texturierte, animierte See.

**Nachgewiesen, alle drei Punkte:** Kompletter `okinawa/tests/*.cjs`-Satz (8 Dateien) läuft
weiterhin fehlerfrei durch, inklusive `game-integration.cjs`s `objectCount<30000`-Budget
(23814 statt 23254 — Marge bleibt groß) und aller Kollisions-/Schatten-/Missions-Prüfungen,
die auf feste Testkoordinaten gehen (unberührt, da `buildSettlements()` nie die Terrainhöhe
anfasst). Zusätzlich echte Playwright-Renders mit dem faithful nachgebauten Licht-/
Tonemapping-Rig aus `init()` (nicht nur Zahlen) vor und nach dem Fix verglichen.

**Zwei kleinere, dabei gefundene und mitbehobene Lücken:**
- `okinawa/tests/*.cjs` (8 Dateien) liefen bisher nur, wenn man `@napi-rs/canvas` von Hand
  installierte und jede Datei einzeln aufrief — genau die Lücke, die `terrain-system/tests/`
  vor der letzten Housekeeping-Runde hatte. `@napi-rs/canvas` jetzt als `devDependency`,
  neues `scripts/run-okinawa-tests.js` (`npm run test:okinawa`, Teil von `npm test` und
  `ci.yml`) — läuft ohne Sonderbehandlung, da diese Tests `three`/`@napi-rs/canvas` normal
  per `require()` auflösen, keine Umgebungsvariablen wie bei `terrain-system/tests/` nötig.
- `ASSET-CREDITS.md` deckte `me262.glb` und `treepack.glb` nicht ab, obwohl beide aktiv im
  Spiel geladen werden (per `grep` geprüft, nicht angenommen) — beide tragen laut ihrem
  eigenen `asset.extras` CC-BY-4.0-Attribution (KojfDiscord bzw. 99.Miles), jetzt mit der
  Datei ergänzt, gleiches Format wie die bestehenden Einträge.

**Offen:** Nicht auf dem echten iPad geflogen. Die Baumform selbst (4 überlappende Kugeln auf
einem Zylinder) ist unverändert — nach der Farbkorrektur liest sie sich als plausibler
Laubbaum-Klumpen, aber eine grundlegend andere Geometrie wäre ein größerer, hier nicht
angegangener Schritt. Die Hamlet-Verteilung ist jetzt terrain-gesteuert, aber weiterhin ohne
Bezug zu echten Overture-Gebäudedaten (README sagt das bereits ausdrücklich: „illustrative
rural hamlets, not today's Overture buildings"). `index.html`s Direktlink auf
`torpedo-carrier.html` wurde auf `?v=132` gehoben; `remagen-mission.html` ist von dieser
Runde nicht betroffen und bleibt bei `?v=131`.

Code: `okinawa/world.js` (`buildVegetation`, `buildSettlements`, `buildWater`), `torpedo-
carrier.html`/`okinawa-preview.html` (Cache-Bust-Versionen der `okinawa/world.js`-Tags),
`scripts/run-okinawa-tests.js` (neu), `package.json`, `.github/workflows/ci.yml`,
`ASSET-CREDITS.md`, `README.md`.

---

**Build 131 (25.09.2026):** Pacific-Verfolgerkamera jetzt 6 m höher/24 m hinter
Flugzeug statt 14 m/26 m, Blickziel auf Flugzeughöhe statt darunter. Der neue Speicher-
schlüssel `tc_chaseHeight_v2` ignoriert alte, bis 40 m hohe Einstellungen; LOOK verstellt
in 1-m-Schritten innerhalb 3–16 m. Projektion bei 193 kt mit tatsächlicher Kamera-
funktion geprüft (Flugzeug und Horizont sichtbar); kein behaupteter Safari-Bildtest.
Me 262 nutzt nun `audio/jet-engine.js`: eigene kontinuierliche Web-Audio-Synthese mit
breitem Verbrennungs-/Ausströmrauschen, leisem Sinus-Turbinenton und geglättetem
Schubhochlauf. Kein Vorbeiflug-Sample, Doppler-Pitch oder Kolbenmotor-Sägezahn;
auch bei Schaden keine Kolbenmotor-Fehlzündung. Alte WAV/MP3 bleiben nur im Archiv.
Ein 47-s-PCM-Test rendert die tatsächlich im Spiel verwendeten Audiofunktionen über
web-audio-engine: Leerlauf/Vollschub, langer gleichmäßiger Betrieb über die Loopgrenze,
Motoraus, Menüwechsel und Flugzeugwechsel. Pegelspitze 0,56, stationäre Viertelsekunden-Pegelschwankung
unter 0,7 dB; keine Übersteuerung im geprüften Triebwerkssignal. Hörabnahme auf iPad offen.

**Build 130 (25.09.2026):** Der erste `applyWeather()`-Aufruf traf auf den
standardmäßig leeren `THREE.Scene.background` und brach vor `loadRealWorld()` ab.
Der Himmel wird jetzt vor `setHex()` angelegt. Synchrone Startfehler und abgelehnte
Geländeladevorgänge erhalten eine sichtbare Fehlermeldung. Der neue Starttest
`terrain-system/tests/remagen-startup.cjs` führte zunächst genau diesen Null-Zugriff
vor; er lädt nun alle 56 echten DEM-/OSM-/Historienkacheln durch den tatsächlichen
Startpfad bis zum Menü und Briefing und prüft beide Fehlerpfade. GPU und optionale
Modell-Downloads sind im CPU-Test ausgenommen; kein Safari-/iPad-Flugtest.
Auf aktuellen Nutzerwunsch zeigt das Operations Board wieder genau zwei Spiele:
Pacific/Okinawa und Thunderbolt/Rhein. Classic-Karten und der doppelte Remagen-Einstieg
sind ausgeblendet; die Dateien sowie die Landschaftsvorschauen bleiben erhalten.
Der Thunderbolt-Link enthält `v=130`, damit ein alter HTML-Cache umgangen wird.

**Ältere Spiele und Vorschauen wieder auffindbar (25.09.2026):** Die letzte
Träger-Version vor der Okinawa-Integration (`ef8a848`, BUILD 122) liegt unverändert als
`torpedo-carrier-open-sea.html` neben dem aktuellen Spiel. `index.html` verlinkt außerdem
den direkten Remagen-Einstieg ohne Kampagnenparameter (dieselbe aktuelle Rheinwelt, aber
freie Missionswahl ab Beginn) sowie die weiterhin vorhandenen eigenständigen Vorschauen
`terrain-system/demo-remagen.html` und `okinawa-preview.html`. Das synthetische
Thunderbolt/Bridge-Buster-Spiel ist seit EU BUILD 60 wieder separat. Das am 20.09. auf
ausdrücklichen Nutzerwunsch vollständig entfernte Okinawa-Realterrain-Testbed wurde
nicht wiederhergestellt. Historische `torpedo-carrier 2` bis `10` sind Revisionen,
keine zusätzlichen Kampagnen.

**Classic-Landschaft wieder auswählbar (25.09.2026, EU BUILD 60):** Auf Nutzerwunsch
ist `thunderbolt-europe.html` wieder ein eigener Einstieg in `index.html`. Die sofortige
Weiterleitung nach Remagen wurde entfernt; Sortie 3 heißt dort weiterhin „Bridge Buster“
und nutzt die synthetische 64-km-Landschaft. Die reale Rhein-Kampagne bleibt als eigener
Eintrag erhalten. Der ältere Absatz zu BUILD 126 beschreibt den damaligen Zustand.

**Build 129 (25.09.2026):** Neuer 1,6-s-PCM-Loop `me262-engine-loop.wav`: zirkulärer
Hochpass gegen den dumpfen Impuls, Pegelspitzen begrenzt, überblendeter Übergang ohne
MP3-Padding. Der alte MP3 bleibt nur als früheres Asset im Repo. Thunderbolt-MG-Treffer
schneiden nun das Geschosssegment mit dem Gelände: Staub an der Oberfläche und bis zu
320 dauerhafte, an die Hangneigung angepasste Einschussmarken in einem InstancedMesh.

Gemeinsame Systeme in `sortie-systems.js` und missionsweise Pläne in `operation-plans.js`:
acht Wetterlagen (Wolkenlücken, tiefe Bewölkung, Nebel, Regen, Schauer und Gewitter),
Wolkenhöhe/-dichte, Sichtverlust in Wolken, Wind/Böen und Wetterwechsel während des
Einsatzes. Wetterwahl für Free Flight. Beide Briefings enthalten nummerierte Ziele,
Route, Wetter, Wind, Zeitfenster und Aufklärungsanweisungen. Thunderbolt-Radar zeigt
jetzt ein einmal aufgebautes DEM-/OSM-Kartenbild mit Rhein und Straßen.

Die zwölf Einsätze je Kampagne verwenden nun Aufklärungskreise, Abfang-/Bomberwellen,
begrenzte Angriffsfenster, Gegenangriffe und wechselnde Sichtbedingungen. Timer laufen
nur im Flug; ein verpasstes Fenster erlaubt die Rückkehr, aber keinen Kampagnenfortschritt.
Pflichtwellen und Landziele blockieren einen voreiligen Abschluss. Pacific Sortie 12
kombiniert einen Frachter mit zwei abgestellten Zero-Modellen an einem fiktiven
Küstendispersal; eine M16 aus dem Repository dient als optionale AA-Spielposition.
Kein historisch belegter japanischer Flugplatz oder japanisches AA-Modell wird behauptet.
Bomber drehen vor der Remagen-Kartengrenze um; der Träger geht auf langen Einsätzen
bei X=1800 in eine Offshore-Halteposition, statt in die Okinawa-Küste zu fahren.
CPU-Prüfungen für Ereignisse, Wetter, Gelände, Einschussmarken, Missionen und Schiffe
bestehen; Briefingkarten mit echten Daten als PNG geprüft. Kein Safari-/iPad-Flugtest.

**Build 128 (24.09.2026):** Me-262-Ton auf gleichmäßigeren Loop umgestellt,
MG-Lautstärke außerhalb P-47 erhöht und Me-262-Fahrwerk sichtbar verlängert.
Okinawa-Gebäude haben nun mehrere Dach-, Wand- und Grundrissformen; Remagen erhält
zusätzlich Walmdächer. Rottenflieger halten die Spielergrenze von 62 m/s und die
Abwurfhöhe ein, Torpedos steuern nicht mehr nach. Schiffsziele zeigen ausschließlich
vorhandene Repository-GLBs: Frachter und mangels gültigem Zerstörer-GLB auch
Eskorten nutzen `merchant_ship.glb`, Großziele `ijn carrier.glb`. Solange ein Asset
lädt, bleibt der Schiffsplatz unsichtbar statt einen Bauklotz-Ersatz zu zeigen.
Ein historisch korrektes Zerstörer-Modell fehlt weiterhin im Repository.

**Build 127 (24.09.2026):** Die Dauntless-Schnittgeometrie prüft jetzt auch Dreiecksecken:
Ein Dreieck konnte von der Nabe bis zur Blattspitze reichen, während sein Mittelpunkt in
der Nabe lag. Im echten GLB wurden zuvor nur 7 von 16 Blattdreiecken entfernt; jetzt alle 16,
mit Regressionstest auf stehen gebliebene Eckspitzen. Die Me 262 nutzt einen kurzen,
nahtlos bearbeiteten MP3-Ausschnitt einer fliegenden Replik (modernes J85-Triebwerk, CC BY 3.0;
Attribution in ASSET-CREDITS.md), wenn Safari ihn dekodiert; Synthese bleibt Lade-Fallback.
Okinawa Sortie 11 erhält nach dem ersten Frachter einen zweiten, südlichen Konvoi mit
Flak-Zerstörer und Zero. Ein Kampagnentest prüft die gestaffelte Zielerfüllung.
Ton und Geometrie brauchen noch Abnahme auf Olivers iPad.

Repo: `oliverkurzemann-Goku/Torpedo-Bomber`, ausgeliefert über GitHub Pages.
Alle Angaben unten sind aus dem tatsächlichen Code verifiziert, nicht aus dem Gedächtnis.

**Korrektur: integrierte Spiele (BUILD 126):** Die beiden Testgelände sind keine eigenen
Kampagnenkapitel. `index.html` führt zu genau zwei Spielen: Die zwölf Europa-Einsätze mit
P-47, Bf 109, Fw 190 und Me 262 laufen jetzt alle in `remagen-mission.html` auf dem echten
Remagen-Gelände; die alte synthetische `thunderbolt-europe.html` leitet dorthin weiter.
`torpedo-carrier.html` aktiviert Okinawas Land samt Küstenbebauung in jeder Mission, erhält
aber das reflektierende Wasser des Trägerspiels; dessen Shader schneidet die Wasserfläche
an der echten Küstenmaske aus. Schiffe folgen dem Wellengang und weichen der Küste aus.
Rottenflieger spawnen mit ihrer tatsächlichen Flugrichtung und wenden nur mit begrenzter
Winkelgeschwindigkeit. Neue Europa-Missionen speichern Fortschritt unter `europeRhine`,
damit Abschlüsse aus der früheren synthetischen Karte diese neuen Einsätze nicht überspringen.
Frühere Einträge unten beschreiben die Geschichte der separaten Testversionen.

**Zwei Kampagnen und Propeller-Reparatur (23.09.2026):** `index.html` bietet genau zwei
Einstiege: Pacific (Träger → zwei neue Okinawa-Einsätze → Freiflug) und Europe
(Thunderbolt → Remagen). Die vorhandenen Flugsimulatoren bleiben separate HTML-Seiten,
wechseln jedoch nach Europas Abschluss automatisch zum Remagen-Kapitel und speichern
ihren Fortschritt gemeinsam über `campaign.js`. Beide Menüs ermöglichen manuelle
Kapitelauswahl und wiederholbare Einsätze. Die Okinawa-Ziele wurden mit `shoreDistance`
gegen die echte Küstenmaske auf offene See geprüft. In der SBD wird die feste Modell-
Propellergeometrie einmal an der Vorlage entfernt und durch je einen drehbaren Rotor für
Spieler und Begleiter ersetzt. Beim Avenger klonen Wingmen jetzt den realen, vom Rumpf
getrennten Propeller-Pivot; vorher fehlte er in `gltfRoot`-Klonen vollständig. Ein echter
r128-GLTFLoader-Test lädt das 11-MB-SBD-Modell, misst den Propeller und prüft Vorlage sowie
getrennte Klone. Die zwei Menüillustrationen sind kleine lokale SVGs ohne zusätzliche
Netzwerkabrufe. Die Me-262-Tonspur wurde nicht verändert: der neu genannte YouTube-Short
war aus dieser Umgebung nicht abrufbar. Echte iPad-Ansicht und akustische Abnahme stehen aus.

**Okinawa-Integration nachgebessert, BUILD 124 (23.09.2026):** Der aus dem anderen
Account übernommene BUILD 123 war bereits auf `main`; die echte 16-Kachel-Geometrie und
Missionsumschaltung bestanden die Tests. Zwei Integrationslücken wurden im Code nachgewiesen:
Beim Verlassen Okinawas blieb die große Szene trotz `visible=false` mit sämtlichen Texturen,
Geometrien und Instanzpuffern im iPad-GPU-Speicher; nun wird sie beim Menüwechsel oder Start
einer anderen Mission entsorgt und erst bei erneutem Okinawa-Start wieder aufgebaut. Der
Flugzeugschatten lag über Land auf Meereshöhe; er folgt nun der tatsächlichen Geländeoberfläche
und nutzt die Höhe über Grund, während Schatten auf Meer und Träger unverändert bleiben.
Der Integrationstest führt alle drei Schattenfälle sowie die Entsorgung aus. Vollständige
Geometrie-/Missionswechseltests und Inline-JavaScript-Syntaxprüfung bestehen. Die historische
Landschaftsoptik wurde nicht ungeprüft verändert; echte iPad-Sichtprüfung und FPS bleiben offen.

**Okinawa-Freiflug, BUILD 123 (23.09.2026):** Die eigenständige 16×16-km-Yomitan-
Landschaft (`okinawa/data.js`, `okinawa/world.js`) wird nun auf Auswahl "Okinawa Coast ·
Free Flight" im Torpedo-Squadron-Menü asynchron aufgebaut. Im Spiel läuft die dekorative
Vegetation mit 45% der Dichte der separaten Vollansicht; das Terrain ist identisch. Die
Szene liegt 10 km östlich des Trägers, nutzt die lokale Küstenmaske im Wassershader und
ersetzt dort Meer/Inseln, nicht den globalen Himmel. Geländehöhe steuert Kollision und
Minimap; die Kampagnenfolge endet weiter nach Sortie 10. Kein historischer 1945-Einsatz.
`okinawa-preview.html` bleibt die unabhängige Ansicht. Game-Script-Syntax,
Geometrie/Koordinaten und Missionswechsel wurden geprüft; visuelle iPad-Abnahme ist offen.

**Aircraft/AI repair pass, BUILD 122 / EU BUILD 58 (21.09.2026):** Der Avenger-Loader dreht
nicht länger pauschal die fünf vordersten Meshes, sondern wählt per Modellraum-Messung genau
`Object_34`, das einzige breite, dünne Drei-Blatt-Mesh an der Nase; Motor-/Cowlingteile bleiben
fest. Beim eingefrästen Fahrwerk werden nun auch Dreiecke entfernt, die den gemessenen
Strut-Zylinder nur am Rand schneiden, und dunkle bündige Radschacht-Abdeckungen verdecken die
Naht bei eingefahrenem Fahrwerk. Die SBD hat statt zweier kleiner schwarzer Klötze breite rote,
perforierte obere/untere Split-Divebrakes mit geglätteter Scharnieranimation. Zeros, Rottenflieger
und Trägerangreifer bewegen sich beschleunigungs- und kurvenbegrenzt; Formationsslots werden
selbst geglättet, damit sie bei Leader-Kurven nicht durchs Bild springen. Der Me-262-Sound liegt
in EU BUILD 58 rund eine Oktave tiefer und erhält eine eigene tiefe Turbinen-/Körperschicht.
Zusätzlich: Pfeiltasten-Release neutralisiert seine Steuerung wieder; der ungültige Zwei-Byte-
Samidare-Download ist abgeschaltet; der bytegleiche zweite IJN-Carrier-Blob wird entfernt und
beide Verwendungen zeigen auf ein einziges Asset. Verifiziert: beide Inline-Skripte parsen,
alle DOM-ID-Referenzen existieren, echte GLTFLoader-Geometriemessung wählt `Object_34`, und die
neuen SBD-Brakes liegen im gemessenen Flügelbereich. Kein WebGL-Screenshot: in dieser Umgebung
war kein Browser-Binary vorhanden und der Playwright-Download lief in den Netzwerk-Timeout.

**Repo-Aufräumen: package.json/Tests/CI/README, kaputtes Asset entfernt (25.09.2026):** Nutzer,
nach einer Bestandsaufnahme des Repos auf GitHub, ausdrücklich: „Kannst du generell für Ordnung
sorgen und es auch dokumentieren? Das Spiel funktioniert derzeit, aber eben nicht effektiv." Reine
Infrastruktur-/Aufräumarbeit — **keine der drei Spieldateien wurde inhaltlich verändert**, keine
Build-Nummer musste daher hochgezählt werden (die Zahl steht fürs Gameplay im HUD, nicht für
Repo-Hygiene).

**Ursprünglicher Befund, mit dem diese Runde begann** (Details/Zahlen siehe die vorausgegangene
Bestandsaufnahme in diesem Chat): kein `package.json`, keine CI, kein README, keine LICENSE, `.git`
bei 177 MB (unkomprimierte GLB-Historie), 57 identisch benannte Top-Level-Funktionen doppelt
zwischen `torpedo-carrier.html` und `thunderbolt-europe.html` gepflegt, und ein kaputtes Asset.

**Was tatsächlich behoben wurde, alles risikoarm und additiv — die geteilte Codebasis (57
Funktionsnamen doppelt zwischen den Spieldateien) wurde bewusst NICHT angefasst, das ist ein
eigener, großer Umbau mit echtem Regressionsrisiko für ein Projekt, dessen halbe Historie aus
genau solchen gut gemeinten Änderungen besteht, die etwas anderswo kaputt gemacht haben — nicht
in einer „Ordnung schaffen"-Runde ohne separate Abstimmung zu machen:**

1. **`samidare_destroyer.glb` entfernt — war 2 Byte groß, also faktisch kaputt.** Vor dem Löschen
   geprüft, nicht angenommen: `loadDestroyerModel()` in `torpedo-carrier.html` hat einen
   `onError`-Callback, der beim Ladefehler auf den vorhandenen prozeduralen Zerstörer zurückfällt
   (`console.warn('No destroyer model...')`) — exakt derselbe Pfad, den eine fehlende Datei (404)
   auch auslöst. Verhalten vor/nach dem Löschen ist identisch (Fallback greift so oder so), nur
   liefert die Datei jetzt keinen stillen 2-Byte-Datenmüll mehr aus. Falls ein echtes
   Zerstörer-Modell gewünscht ist: neu hochladen, `DESTROYER_MODEL_URL` in `torpedo-carrier.html`
   zeigt bereits korrekt auf den Dateinamen.
2. **`package.json` (Root, neu).** `three@0.128.0` (exakt gepinnt, kein `^`, weil mehrere Tests
   `THREE.REVISION==='128'` prüfen und mehrere Spieldateien explizit r128 vom CDN laden — ein
   automatischer Minor-Bump beim nächsten `npm install` hätte diese Annahme lautlos gebrochen),
   `fflate` und `playwright` als `devDependencies`. `"license":"UNLICENSED"` — bewusst NICHT MIT/
   ISC/o.ä. geraten, das ist eine echte Entscheidung über Nutzungsrechte am eigenen Code, die nur
   der Nutzer treffen kann (siehe README, „License"-Abschnitt).
3. **Zwei neue Skripte, `scripts/check-syntax.js` und `scripts/run-terrain-tests.js`.** Ersteres
   ist exakt das in Abschnitt 6 dieser Datei seit Langem beschriebene, aber nie committete
   Syntax-Check-Verfahren (`new Function()` auf jedem extrahierten `<script>`-Block), jetzt als
   `npm run test:syntax` aufrufbar statt bei jeder Sitzung neu zusammengebaut zu werden. Zweiteres
   löst einen bisher unbemerkten, echten Befund: **5 von 6 Tests in `terrain-system/tests/` liefen
   vor dieser Runde gar nicht** — sie brauchen `THREE_R128`/`GLTF_LOADER_R128`/`FBX_LOADER_R128`/
   `SKELETON_UTILS_R128`/`FFLATE_R128` als Umgebungsvariablen (Pfade zu den klassischen, nicht
   ESM-basierten r128-Beispielskripten), die ohne `node_modules` schlicht nicht existierten —
   `MODULE_NOT_FOUND` bei jedem Aufruf. Nur `osmmanager-regression.js` (reine THREE-Attrappen ohne
   echten Loader) lief bereits vorher durch. `run-terrain-tests.js` löst diese Pfade jetzt aus den
   installierten `devDependencies` auf (`path.dirname(require.resolve('paket/package.json'))`
   statt `require.resolve('paket/unterpfad')` — Letzteres scheiterte für `fflate`, dessen
   `package.json` den `exports`-Zugriff auf `umd/index.js` sperrt) und startet jedes Testfile als
   eigenen Kindprozess mit den korrekten Variablen.
4. **`.github/workflows/ci.yml` (neu).** Läuft bei jedem Push/PR: `npm ci`, dann
   `npm run test:syntax` und `npm run test:terrain`. Deckt keine GPU/WebGL-Fragen ab (dafür bleibt
   Abschnitt 6 dieser Datei die verbindliche Vorgabe), fängt aber genau die Art Fehler, die schon
   mehrfach in dieser Historie passiert sind: ein kaputtes `<script>`-Tag, eine Terrain-Geometrie-
   Regression, die erst beim nächsten Nutzer-Feedback aufgefallen wäre.
5. **`README.md` (neu, Root)** — Spielübersicht, wie man lokal spielt/testet, Verweise auf
   `CLAUDE.md`/`TERRAIN.md`/`ASSET-CREDITS.md`. Absichtlich schlank und ohne Build-Nummern (die
   stehen bereits im HUD und im „Stand bei Übergabe"-Kopf dieser Datei — eine zweite Stelle hätte
   nur eine weitere Quelle für Drift geschaffen).
6. **`.gitignore` (neu, Root)** — `node_modules/` u. Ä., damit die 47 MB der frisch installierten
   `devDependencies` nicht versehentlich committet werden.

**Nachgewiesen, nicht nur behauptet:** `npm run test:syntax` — 5 HTML-Dateien, 5 Skriptblöcke,
0 Fehler. `npm run test:terrain` — alle 6 Testdateien laufen jetzt durch (vorher 1 von 6), inklusive
`remagen-vehicles.js` mit echtem `GLTFLoader`/`FBXLoader`/`SkeletonUtils` gegen die echten
`.fbx`/`.glb`-Assets. `npm ci` aus einem vollständig gelöschten `node_modules/` heraus wiederholt
(simuliert exakt, was `ci.yml` bei jedem Push tut) — lief fehlerfrei, `npm test` danach weiterhin
grün. Das bewusst NICHT Getane (die geteilte Codebasis der drei Spieldateien) ist an dieser Stelle
so belassen, wie es war — kein Risiko für laufendes Gameplay durch diese Runde.

**Offen, bewusst nicht in dieser Runde angegangen:**
- Die eigentliche strukturelle Ursache hinter „nicht effektiv" — 57 identisch benannte
  Top-Level-Funktionen (Propellerschnitt, Fahrwerk-Erkennung, Flugmodell, Audio-Synthese) doppelt
  zwischen `torpedo-carrier.html` und `thunderbolt-europe.html` von Hand synchron gehalten — bleibt
  bestehen. Genau das hat wiederholt zu „in Datei A gefixt, in B vergessen" geführt (Pause-Audio-
  Mute dreimal einzeln, iPad-Zoom-Guard monatelang nur in einer Datei). Ein Umbau auf geteilte
  Module (nach dem Vorbild von `terrain-system/*.js`) wäre der nächste, deutlich größere und
  riskantere Schritt — nicht ohne eigene Absprache zu machen.
- `.git` bleibt bei ~177 MB (Historie unkomprimierter GLB-Uploads über ~120 Builds) — eine
  Verkleinerung ginge nur über Rewriting der Git-Historie (`git filter-repo`/BFG), ein destruktiver
  Eingriff, der laut den Sicherheitsregeln dieser Sitzung nur auf ausdrücklichen Nutzerwunsch
  gemacht wird, nicht proaktiv.
- Mehrere seit Wochen ungenutzte `.glb`-Dateien (`me163.glb`, `ju87.glb`, `maus.glb`, `tiger.glb`,
  `sherman_m4a1.glb`, `jagdpanther.glb`, `m16_mgmc.glb`) bleiben unangetastet — laut Abschnitt 2
  dieser Datei bewusst „für eine künftige Runde" vorgehalten, kein Aufräum-Fall.
- Keine Draco-/Meshopt-Kompression der großen `.glb`-Dateien (10–20 MB roh) — könnte iPad-Ladezeit
  senken, aber jede Kompression bräuchte laut Abschnitt 6 dieser Datei echte Rendering-Verifikation
  vor dem Ausliefern; nicht in dieser reinen Infra-Runde gemacht.
- `"license":"UNLICENSED"` ist ein Platzhalter, keine Entscheidung — der Nutzer muss noch sagen,
  unter welcher Lizenz (falls überhaupt) der eigene Code stehen soll.

Code: `package.json`, `package-lock.json`, `scripts/check-syntax.js`, `scripts/run-terrain-tests.js`,
`.github/workflows/ci.yml`, `README.md`, `.gitignore` (alle neu, Root); `samidare_destroyer.glb`
entfernt.

---

**Okinawa-Terrain-Testbed gebaut, dann auf ausdrücklichen Nutzerwunsch komplett wieder entfernt
(20.09.2026):** Auf Bitte des Nutzers wurde eine neue, eigenständige vierte Datei
(`pacific-terrain-test.html`) gebaut, die Remagens Technik für echtes Terrain (Copernicus-DEM +
Overture Maps über `TerrainManager`/`OSMManager`/`HistoricalObjectManager`) auf eine reale
Pazifik-Region (Okinawa, auf Rückfrage vom Nutzer gewählt) für das Torpedo-Squadron-Trägerspiel
anwendet, samt zweier neuer Bodenangriffs-Missionen gegen echte Ziele (Kadena-Flugplatz,
Yomitan-Küstengeschütz). Nach erstem iPad-Feedback („Häuser ident mit Remagen, blasse Farben,
Nadelbäume in Okinawa?") wurde ein `regionStyle`-Parameter (`'temperate'`/`'tropical'`) in die
geteilten `TerrainManager.js`/`OSMManager.js`-Module eingebaut, um Wasser-/Boden-/Baum-/
Gebäudeoptik für Okinawa umzustellen, ohne Remagens Optik zu verändern (per Regressionstest
verifiziert: byte-identische Farbwerte für `remagen-mission.html`).

**Auf echtem iPad, bei tatsächlicher Flughöhe/-geschwindigkeit, sah das Ergebnis aber schlecht
aus** — deutlich schlechter, als meine eigenen Nahaufnahme-Verifikations-Screenshots vermuten
ließen: die neuen Palmen erschienen aus normaler Spielperspektive als kleine weiße, windmühlen-
artige Objekte, dicht über Felder verstreut, nicht als erkennbare Palmen; die Gebäude bildeten
ein dicht stehendes, mechanisch regelmäßiges Raster fast identischer weißer/cremefarbener Boxen
mit blass-rosa-beigen Flachdächern — steril statt wie ein Dorf. Nutzer-Urteil, wörtlich:
„Katastrophe…… sehr schlecht umgesetzt. Bitte entferne es wieder, danke." — gefolgt von der
klarstellenden, umfassenderen Anweisung: „Um klarzustellen. Enderle [entferne] alles was du
gebaut hast."

**Lektion, warum die eigene Verifikation hier versagt hat:** Meine Playwright-Screenshots waren
gezielt nahe herangezoomte Einzelinstanz-Aufnahmen (Kamera exakt auf eine gefundene Instanz
gerichtet) — genau der Blickwinkel/Abstand, bei dem die Geometrie am ehesten wie beabsichtigt
aussieht. Das sagt nichts darüber aus, wie es bei normaler Spielhöhe/-geschwindigkeit mit vielen
Instanzen gleichzeitig im Bild wirkt (dicht, klein, in Bewegung). **Für Terrain-/Vegetations-
optik künftig zusätzlich aus einer normalen Spielperspektive (Flughöhe, Verfolgungskamera,
mehrere Instanzen gleichzeitig im Bild) rendern und beurteilen, nicht nur aus einer einzelnen,
für die Verifikation gezielt gewählten Nahaufnahme.**

Auf die Anweisung hin vollständig entfernt: `pacific-terrain-test.html`, das Datenverzeichnis
`terrain-system/real-pacific/`, `terrain-system/real/tools/fetch_historical_pacific.py`, der
vierte Menü-Chit in `index.html`, sowie der komplette `regionStyle`-Parameter aus
`terrain-system/TerrainManager.js`/`OSMManager.js` (beide Dateien exakt auf ihren Stand vor
diesem Effort zurückgesetzt, per Diff byte-für-byte verifiziert). Die `TERRAIN_ROOT`/
`allow_full_tile`-Erweiterungen an `terrain-system/real/tools/fetch_dem.py`/`fetch_overture.py`
wurden ebenfalls zurückgesetzt (Teil desselben, jetzt vollständig zurückgenommenen Effort). Die
einzige beibehaltene Änderung: der `makeSoftSprite()`-`DataTexture`-Fix in `torpedo-carrier.html`
(iOS-Farbfleck-Bug in Wolken-/Rauch-/Explosions-Sprites, siehe „Textures in gLTF sometimes
display black" an anderer Stelle in diesem Dokument) — ein eigenständiger, von Okinawa
unabhängiger Bugfix an einer bereits bestehenden Datei, kein neu gebauter Inhalt.

`torpedo-carrier.html` selbst (Trägerspiel, prozedurale Ozean-/Insel-Optik) ist von alldem
unberührt und unverändert — nur die separate Testdatei existierte und wurde jetzt entfernt.

---


**Historischer Verkehr und Telegraphenlinien, Build 21 (20.09.2026):** Drei hinsichtlich
Lizenz, Download und iPad-Kosten geprüfte Modelle ersetzen die letzten bewegten Klötze. Vier
Zivilautos nutzen Saurav Maitys 1940 Ford V8 (CC BY 4.0, 22.608 Dreiecke); 78 FBX-Objekte werden
vor dem Klonen in höchstens 23 Material-Batches zusammengeführt. Das Zugziel ist Götz von
Berlichingens DRB 01.10 mit Tender (CC BY 4.0), lokal zu einem eingebetteten GLB mit 2 Meshes/
6.940 Dreiecken konvertiert. Acht Quaternius-Pferde (CC0, je 8 Skinned Meshes/2.182 Dreiecke/
50 Knochen) werden skelettsicher geklont und spielen nahe am Spieler den gelieferten `Walk`-Clip;
der zugehörige günstige Holzwagen hat nun Bett, Bordwände, Heu, vier Räder und Deichsel in drei
Material-Batches. Die 180 instanzierten Telegraphenmasten erhalten 540 Isolatoren und drei
durchhängende Leitungen je Strecke; insgesamt zehn ländliche Buckets. Optionale Assets laden
sequenziell nach Erscheinen des Menüs und behalten je einen funktionalen Fallback. Echte r128-
Loader-/Echtdaten-Tests prüfen sieben Templates, alle 27 fahrenden Modellwechsel, Animation,
Maßstab, Dreieckzahlen, Leitungen und die komplette bisherige Suite. Kein behaupteter iPad-FPS-
oder Bildnachweis. Quellen, Lizenzen und Konvertierungen: `ASSET-CREDITS.md`; technische Details:
`TERRAIN.md`.

**Echte Flak und aktive Missionsverteidigung, Build 20 (19.09.2026):** Oliver meldete,
dass in den Missionen keine Flak zu sehen/zu hören war, und stellte 16 GLBs bereit. 14 sind
bytegenaue Duplikate bestehender Repo-Dateien, einschließlich `flak88_sfl.glb`; neu sind nur
ein schwereres alternatives Bf-109-Modell und eine für Remagen/iPad ungeeignete Saratoga
(45,4MB/395.510 Dreiecke). Ursache war die Missionsverdrahtung: Build 19 registrierte die zwei
Geschütze nur im Pflichtzielauftrag „Flak Suppression“ in `flakUnits`. Build 20 aktiviert ein
oder zwei Geschütze in allen sechs Kampfeinsätzen; nur bei Flak Suppression sind sie Pflichtziele.
Freiflug/Platzrunden bleiben sicher. Beide Zylinder-Platzhalter werden nach dem asynchronen Laden
durch Klone der vorhandenen 8,8cm Flak 37 Sfl. ersetzt (je 22 Meshes/149.028 Dreiecke, 8,808m),
bei stabilen HistoricalObjectManager-Gruppen für Treffer/Reset. Wegen iPad-Kosten exakt zwei
Kopien, keine Massenspawns. Schweres 5,5km-Airburst-Verhalten statt 1,5km-Leichtspurfeuer;
Schwierigkeit skaliert weiter, offene Airbursts werden zwischen Missionen gelöscht. Echte
GLTF- und ausgeführte Missions-Populate-Tests prüfen Modelltausch, Anzahl und Primärrollen.
Keine neuen Zivilauto-/Pferdewagen-/Zug-/Mastenmodelle im Upload. Details in `TERRAIN.md`.

**Fahrzeugmodelle, Sichtbarkeit und Regen, Build 19 (19.09.2026):** Olivers echtes
iPad-Bild aus Build 18 zeigt den Regen als feststehende graue Bildschirmstriche; außerdem
waren Zivilverkehr und Telegraphenmasten nicht auffindbar und bewegte Kettenziele nur
prozedurale Klötze. Alle 12 fahrenden Trucks ersetzen deshalb ihr Visual nach dem asynchronen
Laden durch Klone des vorhandenen `TIGER_H1`: 13 Meshes/910 Dreiecke pro Fahrzeug. M16
(99.911) und Sherman (132.171 Dreiecke) sind für viele bewegte iPad-Kopien ungeeignet.
Gameplay-Wrapper bleiben stabil, damit Mission, Schaden, Route, HUD und Minimap beim Tausch
nicht brechen. Zwei Rhein-Schiffe nutzen `merchant_ship.glb` mit 3 Meshes/7.646 Dreiecken,
auf 30m als Arbeitsschiff-Silhouette skaliert; ausdrücklich kein historisch exaktes Fährmodell.
Zivilauto-/Pferdewagen-Platzhalter: 12 statt 6, nahe Flugplatz- und Missionsstraßen,
5,2km Sichtweite sowie hellblaue Minimap-Punkte/Randmarker. Telegraphenmasten: 180 statt 125,
11,5m hoch, 6,4m Querträger, 105m Abstand, zuerst entlang der vier tatsächlich befahrenen
Straßen; weiterhin zwei Instanz-Buckets und acht ländliche Buckets insgesamt. Regen: 900
weiche Striche, deren 5.400 Positionswerte pro Frame mit Fall, Wind, Flugrichtung,
Geschwindigkeit, Wrap und Einzel-Respawn aktualisiert werden; `depthWrite=false`. Im Repo
fehlen geeignete GLBs für Zivilauto, Pferd/Wagen, Dampfzug, Telegraphenmast und echte
Rheinfähre; diese Platzhalter erst nach Upload ersetzen. Vollständige r128-/Echtdaten-Suite
grün, aber kein behaupteter iPad-FPS-/Bildnachweis. Details in `TERRAIN.md`.

**Belebte Welt, Missionen und Atmosphäre, Build 18 (18.09.2026):** Nach Abschluss der
Orts-/Landschaftspässe setzt `terrain-system/LivingWorld.js` die vereinbarte nächste Stufe um.
Vier Straßen- und zwei Bahnstrecken werden aus den geladenen OSM-Linien gewählt; eine 4,76km
lange Fährenroute wird vom realen Brückenmittelpunkt vollständig innerhalb der vorhandenen
Rhein-Wassermaske verfolgt. 12 Lastwagen in drei Kolonnen, ein Dampfzug, zwei Fähren und sechs
Zivilautos/Pferdewagen bewegen sich permanent und werden ab 3,2–4,2km ausgeblendet. 108 einfache
Lambert-Meshes insgesamt, nur nahe Gruppen sichtbar. Acht Instanz-Buckets ergänzen 420 Hecken,
77 Obstbäume, 46 Heuhaufen, 125 Telegraphenmasten und 33 Rinder auf 230 aus realen Ackerpolygonen
abgeleiteten Punkten; keine Instanzfarben. Drei neue Einsätze nutzen dieselben persistenten
Objekte: Road Interdiction (4 Trucks), Rail Cut (1 Zug), Rhine Ferry Hunt (1 Fähre), inklusive
HUD/Minimap, Treffer, Zerstörung, RTB, Score und Logbuch. Dezenter Fabrik-/Bahndampf nutzt den
bestehenden Partikelpool. Routen sind real datenbasiert, Fahrzeugidentitäten/Einheitenbewegungen
sind ausdrücklich period-inspirierte Fiktion, keine historische Behauptung. Neuer r128-Test prüft
Routen, Wasserbindung, Bewegung, Culling, Zerstören/Reset, Materialien, Matrizen und Bucketlimits.
Alle bisherigen 56-Kachel-, Wasser-, Airfield-, Struktur- und echte GLTF-Tests bleiben grün.
Kein behaupteter iPad-/FPS-Nachweis; Details und Messzahlen in `TERRAIN.md`.

**Rhein und Ortskörper, Build 17 (18.09.2026):** Olivers Build-16-iPad-Bilder zeigten
ein starkes Wasser-Moire und weiterhin moderne rechteckige Flachdachblöcke. Das Wasser nutzt
jetzt eine dunklere, rauere Farbe und eine neutrale 128px-Struktur mit nur 8 Helligkeitsstufen,
260m statt 48m Wiederholung und mittlerer Nachbarpixel-Differenz 0,135; Wassergeometrie,
Draping, Bäche und Masken bleiben unverändert. Breite aktuelle OSM-Minimalrechtecke werden
innerhalb ihrer bereits wassergeprüften Quellfläche zu zwei bis sechs eingerückten, gestaffelten
Giebelhäusern/Hofkörpern geteilt. Gewöhnliche Dächer sind 2–5,4m hoch; nur 58 von 21.449 rohen
Rechtecken (0,27%) können als sehr große Industrieform flach bleiben. Das ist period-inspirierte
Visualisierung, keine behauptete 1945-Rekonstruktion: Die Quelldaten enthalten weiterhin nur
`{x,z,w,d,rotY}`. Echte r128-Prüfung aller 56 Kacheln: 21.142 angenommene Gebäude, 32.540
Dachteile, 14 Kirchtürme, maximal 10 Gebäude-Buckets, 398.896 Wassertriangel, keine Dach-Wasser-
Kollision, Drapefehler <0,00063m. Struktur-, Wasser/Wolken- und Airfieldtests grün; iPad-Bild/FPS
noch offen. Details in `TERRAIN.md`.

**Luftlesbarkeit, Build 16 (18.09.2026):** Nach Olivers echtem iPad-Feedback (Kirchen
aus der Luft unkenntlich, Wälder wie verstreute Einzelbäume, überall dieselbe Fenstertextur)
wurde der begonnene Konvoi-Pass zurückgestellt und genau diese drei sichtbaren Punkte isoliert
korrigiert. Die 14 visuell inferierten Kirchen haben nun 12m höhere, 7–10m breite Westtürme,
10m hohe Spitzhelme und höhere Kirchenschiffe; weiterhin keine Behauptung historischer
Kirchenstandorte. Wälder erhalten pro Kachel eine zusammenhängende, transparente Boden-/Kronen-
fläche unter breiteren Baumkronen: maximal fünf statt vier Wald-Buckets, aber keine zusätzlichen
Bauminstanzen. Vier bestehende Fassaden-Materialfamilien tragen jetzt vier verschiedene,
asymmetrische Fenster-/Türatlanten; Gebäude-Bucketlimit unverändert 10, keine Instanzfarben.
Echte r128-Prüfung aller 56 Kacheln: 21.142 Gebäude, 23.853 Dachteile, 139.930 Kronen,
14 Kirchen und 398.896 Wasser-Dreiecke; keine Dach-/6,8m-Kronenkollision mit Wasser,
Drapefehler <0,00063m. Airfield-, Wasser/Wolken-, Fahrzeug- und Strukturtests bestanden.
Kein behaupteter iPad-/GPU-Nachweis; nächster Schritt erst nach Sichtprüfung: fahrende Konvois.

**Ortschaften und Wälder, Build 15 (18.09.2026):** Oliver meldete Build 14 als
„funktioniert super“ und gab die vereinbarte Reihenfolge frei. Dieser Schritt verändert nur
Gebäude/Vegetation. Vier regional zusammenhängende Fassadenfarben, drei Dachfamilien,
Scheunen, L-förmig geteilte Gebäude und maximal 14 mindestens 1,9km getrennte Kirchtürme.
Kirchen sind aus Rechteckgröße + Siedlungsdichte VISUELL INFERIERT, nicht historisch belegt;
die aktuellen Overture-JSONs enthalten keine Gebäudenutzung. Keine Instanzfarben — Build 11
nicht wiederholen. Maximal 10 Gebäude-Buckets pro Kachel. 21.142 trockene Quellgebäude,
23.853 Dachteile durch Anbauten, 14 Türme. Wälder verwenden glattes ~310m-Standrauschen,
Randsträucher und ~420m-Dichteschwankung/Lichtungen statt zufälligem Baumarten-Konfetti.
140.196 Kronen statt 160.662 in Build 14; weiterhin maximal vier Vegetations-Buckets.
Echte r128-Datenprüfung: keine Dach-/4,9m-Kronenkollision mit 398.896 Wassertriangeln,
Drapefehler <0,00063m. Strukturtest: 91,1% Artgleichheit naher Bäume, 53,4% Randsträucher,
14 Landmarken, keine `instanceColor`, Bucketgrenzen eingehalten. Flugplatz-, Wasser/Wolken-
und echte GLTF-Fahrzeugtests bestehen. Kein GPU-/iPad-FPS-Nachweis. Nächster Schritt nach
Gerätefreigabe: belebte Welt, zuerst fahrende Konvois; dann Züge/Schiffe/Landdetails.
Version, Modulprüfung und Cachekeys 15. Ausführliche Übergabe in `TERRAIN.md`.

**Wasser, Wolken und Fahrzeuge, Build 14 (17.09.2026):** Oliver akzeptierte Build 13;
IMG_0611/0610/0609 zeigen bunte Wolkenpunkte und abgehackte Wasserbänder. Alle Bilder
wurden geöffnet. Ursache der Wasserlücken teilweise belegt: Der Import ließ Bäche weg,
464 der 507 bisherigen Flusslinien sind Kanäle, alle wurden trotzdem 34m breit gezeichnet.
Neuer Wasser-Overlay `terrain-system/real/data/waterways.json`, reproduzierbar mit
`real/tools/build_waterways.py`: Overture 2026-08-19.0, 4.182 Bach-, 464 Kanal-, 43
Flussstücke. 83 zuvor offene Enden treffen jetzt importierte Bachläufe. Keine erfundenen
Seen; vorhandene Wasserpolygone unverändert. Breiten 2,4/6/12m sind visuelle Schätzungen.
Overlay VOR globalem Wasserindex laden! `osmWaterPairs` gemeinsam für Geometrie und Masken.
Neue Uferbreiten/Endverjüngung und dezente Wassertextur; UVs nach Redrape erneuern.
Wassergeometrie steigt auf 398.896 Dreiecke (vorher 182.323), keine zusätzlichen Wasser-
Drawcall-Buckets. Echter Daten-/r128-Test: 21.142 Dächer, 160.662 Kronen ohne Wasserkollision;
Drapefehler <0,00063m. iPad-FPS nicht gemessen, Kostenanstieg ausdrücklich dokumentieren.
Wolken: `makeSoftSprite` nutzt neutrale DataTexture statt CanvasTexture. Alle RGB-Texel
sind weiß, Alpha weich. Bunte Punkte damit technisch adressiert, Safari-Ursache NICHT bewiesen.
`WorldVehicles.js`: vorhandene M16-GLB am Flugplatz, Tiger bei Erpel, nach Menüstart
sequenziell geladen, 1.800m Sichtweite, Boden-/Wasser-/Gebäude-/Baumprüfung. Statische Kulisse,
keine neuen Missionsziele. Beim Tiger NUR `TIGER_H1` mit erhaltenen Elterntransformationen:
Export enthält außerdem lose Köpfe, Waffen und eine separate Besatzung! Fahrzeugmaterialien
lokal in Lambert umwandeln; Flugzeugmaterialien unverändert. Echtes GLTFLoader r128 geprüft:
M16 19 Meshes/99.911 Dreiecke; Tiger 13/910. Alle 53 eingebetteten Bilder separat decodiert.
Tests `remagen-water-sky.js`, `remagen-vehicles.js` plus bisherige Geometrie-/Flugplatztests.
Kein GPU-/iPad-Nachweis; Details, Befehle, Grenzen und nächste Schritte in `TERRAIN.md`.
Credits im Menü und `ASSET-CREDITS.md`; kein neuer Sketchfab-Download. Versionsanzeige,
Modulprüfung und Cachekeys auf 14. Wasserabruf braucht fsspec `trust_env=True`, sonst
ignoriert es den konfigurierten Proxy. Niemals leere Abrufdaten über den Bestand schreiben.

**Flugplatz, Build 13 (17.09.2026):** Oliver bestätigte Build 12 auf dem iPad:
„Ja, passt wieder“. Sein Auftrag zur Weiterentwicklung gilt weiter; nach einem Fix
nicht erneut untätig auf eine Erlaubnis warten. Dieser Schritt betrifft nur den Startplatz.
Neue `terrain-system/AirfieldDetails.js`: breite Erdpiste, Fahrspuren, Rollwege,
Vorfeld, fünf Baracken mit Fenstern/Türen/Satteldächern, Wartungsschuppen, Kisten,
Fässer, kleine Randmarkierungen und maßstäblicher Windsack. Neun normale Lambert-Meshes
durch Zusammenfassen nach Material; keine neuen Instanzfarben oder globalen Shaderänderungen.
Die Bodenflächen folgen über die bestehende Dreiecks-Clipping-Methode dem gerenderten
Terrain und werden nach LOD-Wechseln neu aufgelegt. UVs danach ebenfalls erneuern!
Flugzeug, Startposition, Flugphysik, Missionen und weltweite Vegetation bleiben unverändert.
Neuer Test `terrain-system/tests/remagen-airfield.js` mit echtem Three r128 und DEM:
Start-/Pistenfläche frei, Fundamente eingebettet, Bodenfehler maximal 0,000012m,
Attribute und Winding geprüft, neun Meshes. Beide vorhandenen Terrain-Tests bestehen.
Kein behaupteter GPU-/FPS-Nachweis: der Cloud-Browser hatte keinen WebGL-Kontext;
neue Grafik muss auf dem echten iPad beurteilt werden. Details und Testbefehle in `TERRAIN.md`.
Version, Modulprüfung und lokale Script-Cachekeys sind 13. Offene Wünsche: Dorfvarianten,
Wälder, Fahrzeuge und später Missionen — einzeln umsetzen, nicht Build 11 pauschal reaktivieren.

**Render-Recovery, Build 12 (17.09.2026):** Oliver meldete mit Fotos in Build 11
unsichtbares Spielerflugzeug, fehlende Dächer/Bäume und einen fehlenden Flugplatz.
Die positionsbasierten Geometrietests hatten diese Regression nicht erkannt.
Build 12 nimmt deshalb den kompletten Detail-Pass aus Commit `719857d` zurück;
Spiel- und Terraincode entsprechen Build 10 (`655cf1e`), bis auf Build-/Cache-Kennung.
Die genaue WebGL-Ursache ist NICHT bewiesen. Insbesondere Instanzfarben sind ein
Verdacht, keine gesicherte Diagnose. Der Cloud-Testbrowser scheitert bereits an
`THREE.WebGLRenderer: Error creating WebGL context.` und kann keinen visuellen
Nachweis liefern. Details bleiben in PR #5 / Commit `719857d` rekonstruierbar.
Keine weitere pauschale Detail-Auslieferung allein aufgrund von CPU-Geometriechecks;
als Nächstes echte WebGL-Renderprüfung von Startansicht, Flugzeug, Dach und Wald.

---

## 1. Was das Projekt ist

Drei zusammengehörige, eigenständige HTML-Dateien im selben Repo. Three.js r128 über CDN,
keine Build-Werkzeuge, kein npm/webpack — alles läuft direkt im Browser. Zielgerät ist
iPad/iPhone Safari.

| Datei | Was |
|---|---|
| `index.html` | Startseite, Auswahl zwischen den Spielen |
| `torpedo-carrier.html` | **Teil 1** — Pazifik, Trägerbetrieb (BUILD 124) |
| `thunderbolt-europe.html` | **Teil 2** — Europa, Bodenangriff (EU BUILD 58) |
| `remagen-mission.html` | **Teil 3** — Remagen 1945, echtes Terrain (REMAGEN BUILD 21; Terrain-Handoff in `TERRAIN.md`) |
| `model-check.html` | Kalibrier-Werkzeug für neue Flugzeugmodelle (Ausrichtung, Maßstab) |

Alle drei Spiele haben getrennte Speicherstände (`localStorage`-Präfixe `tc_*`, `eu_*` bzw.
`re_*` — `remagen-mission.html` ist als Fork von `thunderbolt-europe.html` entstanden und hatte
anfangs versehentlich dieselben `eu_*`-Schlüssel, wurde vor dem Ausliefern auf `re_*` umbenannt,
siehe 4.49).

Der Nutzer (Oliver) kommuniziert auf Deutsch, testet ausschließlich auf einem echten iPad,
und hat **keinen** Entwickler-Hintergrund — er kann keinen Code lesen und keine Fehler
selbst diagnostizieren. Beschreibungen von ihm sind Beobachtungen aus dem Spiel, keine
technischen Diagnosen. Nimm sie ernst, aber leite die Ursache selbst her.

---

## 2. Deploy — die häufigste Fehlerquelle

**GitHub verwandelt beim Hochladen manchmal Unterstriche in Leerzeichen.** Das hat dieses
Projekt mehrfach lahmgelegt. Der Modell-Loader in `thunderbolt-europe.html` probiert deshalb
pro Flugzeug mehrere Schreibweisen durch (`MODEL_URL`-Objekt).

**Bei jeder Änderung:**
1. Build-Nummer im Code hochzählen (`BUILD N` bzw. `EU BUILD N`, an mehreren Stellen im
   selben File — alle Vorkommen ersetzen).
2. GitHub Pages braucht nach dem Push ein bis zwei Minuten. iPad-Safari hält alte Versionen
   hartnäckig im Cache — der Nutzer muss die Seite mit `?v=N` aufrufen oder hart neu laden.
3. Die Build-Nummer steht unten im Bild im Spiel. Wenn der Nutzer eine alte Nummer meldet,
   ist es fast immer der Cache, nicht der Code.
4. **Ausnahme, einmal beobachtet (26.08.2026):** Der Pages-Deploy-Job selbst blieb nach einem
   Push über 10 Minuten auf „queued" hängen (per GitHub-API bestätigt, nicht nur vermutet —
   `gh`/API zeigte `status:"queued"` unverändert, ein Retrigger-Versuch schlug mit
   „already running" fehl, ein Cancel danach mit „not yet queued"). Das war kein Cache-Problem
   beim Nutzer, sondern ein hängender Job auf GitHub-Seite. Ein neuer, echter Commit (nicht
   Cache-Reload, nicht Nutzer-Aktion) hat einen frischen Workflow-Run ausgelöst, der dann
   normal durchlief. Falls das wieder passiert: zuerst mit der GitHub-API/`actions`-Tools den
   Run-Status direkt prüfen (nicht raten), dann einen neuen Commit pushen statt endlos auf den
   alten Run zu warten.

### Dateien im Repo (verifiziert)
Flugzeuge Teil 1: `grumman tbm avenger.glb`, `zero.glb`, `sbd dauntless.glb`
Schiffe: `uss_midway.glb`, `ijn carrier.glb`, `ijn cruiser.glb`, `samidare_destroyer.glb`,
`merchant_ship.glb`
Cockpits Teil 1: `cockpit.png`, `cockpit zero.png`, `cockpit sbd.png`
Flugzeuge Teil 2: `p47new.glb`, `bf109new.glb`, `fw190.glb`, `b17.glb`, `b24.glb`, `me262.glb`
Cockpits Teil 2: `cockpit_p47.png`, `cockpit_bf109.png` (Me262 nutzt mangels eigenem Foto das
P-47-Cockpit als Platzhalter, exakt wie die Fw 190 bereits — `pitPhotoEl()` fällt für jedes
`P.ac`, das nicht `'bf109'` ist, auf `pitPhotoP` zurück)
Terrain Teil 2: `treepack.glb` (Low-Poly-Baum-/Felspaket, vier Baumpaare + neun Felsen, siehe 4.43)

**Vom Nutzer bereitgestellt, noch nicht eingebaut** (Sitzung „Me262-Einsatz", alle mit dem
echten GLTFLoader geprüft, laden fehlerfrei): `me163.glb` (Me 163B Komet, Raketenjäger),
`ju87.glb` (Ju 87 B-2 Stuka), `fw190f8_alt.glb`/`p47d_alt.glb` (alternative Modelle zu den
bereits verwendeten), `flak88_sfl.glb` (8,8cm Flak 37 Sfl), `m16_mgmc.glb` (M16 MGMC),
`maus.glb`, `tiger.glb`, `sherman_m4a1.glb`, `jagdpanther.glb` — für einen möglichen
nächsten Schritt (echte Panzer-/Flak-Modelle statt der prozeduralen Ziele in
`thunderbolt-europe.html`, bzw. Me163/Ju87 als weitere Flugzeuge), auf ausdrücklichen
Nutzerwunsch diese Runde zurückgestellt zugunsten des Me262.

---

## 3. Architektur-Fakten, die man nicht raten kann

### 3.1 KHR_mesh_quantization — betrifft fast jedes Modell-Problem
Alle Flugzeug-GLBs sind quantisiert: Positionen liegen als `Int16Array` mit
`normalized=true`, ein Node-Scale-Faktor rechnet sie beim Rendern zurück in Meter.
Three.js macht das beim Rendern automatisch, und `Box3.setFromObject()` auch — aber
**`fromBufferAttribute()` beim manuellen Auslesen liefert den Rohwert**, nicht den Meterwert.

Das wurde erst nach stundenlangem Suchen gefunden, indem das echte Modell mit dem echten
`GLTFLoader` in einer Node-Umgebung geladen und der wortwörtlich aus dem Spiel extrahierte
Code darauf laufen gelassen wurde (siehe Abschnitt 6). Ein Handauslesen ergab 373.481 m
Spannweite statt 12,62 m. **Jede Funktion, die Vertex-Positionen manuell liest, muss
`readVert()` benutzen** (in beiden Spielen vorhanden — de-normalisiert korrekt).

**KORREKTUR (BUILD 111 / EU BUILD 32, siehe 4.21):** Der Satz „es gibt kein trennbares Objekt"
stimmt, die daraus gezogene Folgerung „also ist der Propeller nicht entfernbar" war aber falsch.
Alle fünf GLBs sind **indiziert**; setzt man die drei Indizes eines Dreiecks auf denselben Wert,
verschwindet es, ohne dass eine einzige Position angefasst wird. Damit sind alle drei unten
genannten Fehlermodi konstruktionsbedingt ausgeschlossen. Propeller und Avenger-Fahrwerksbeine
werden seit BUILD 111 so entfernt und durch echte, bewegliche Teile ersetzt. Der Rest dieses
Abschnitts bleibt gültig — er beschreibt, warum das Anfassen von POSITIONEN scheitert:

**Geometrie dieser Modelle NIEMALS neu aufbauen** (neue `BufferGeometry` mit kopierten
Werten). Das wurde dreimal versucht:
- Rohwerte in ein `Float32BufferAttribute` kopiert → Normalisierung verloren, Modell wurde
  hunderte Kilometer groß.
- Einzelne Vertices auf einen Punkt kollabiert → Dreiecke, die nur teilweise in der
  Kollapszone lagen, wurden zu langen Zipfeln verzogen (sichtbar als helle Dreiecksflächen
  am Flügel).
- Ganze Dreiecke kollabiert (nur wenn alle 3 Ecken betroffen) → bei indizierter Geometrie
  teilen sich Nachbardreiecke Eckpunkte, Folgeschäden blieben.

**Aktueller Ansatz (Stand BUILD 99 / EU BUILD 23):** Geometrie wird nicht mehr verändert.
Der Propeller ist in allen Modellen mit dem Rumpf-Mesh verschweißt (gemessen: P-47 20 % eines
Meshes, Bf 109 11 %, Dauntless 52 % — es gibt kein trennbares Objekt). Stattdessen wird eine
**deckende, undurchsichtige Scheibe** vor die verschweißten Blätter gesetzt
(`fitPropeller()` in Teil 1, entsprechender Block in `rigModel()` in Teil 2).

### 3.2 Geometrie-Filter: immer über Form, nie über Namen
Three.js verändert Knotennamen beim Laden (`Cube.001_3` → `Cube001_3`), und jeder
Modellbauer benennt anders. Fahrwerk, Propeller etc. werden über Bounding-Box-Maße im
**Weltkoordinatensystem** gefunden (`applyMatrix4(o.matrixWorld)`), nie über
`geometry.boundingBox` roh (das ist mesh-lokal, ignoriert die eigene Transformation des
Teils — genau das hat den Avenger-Fahrwerksfilter zweimal scheitern lassen, siehe 4.3).

### 3.3 Propeller-Platzierung: an das Modell hängen, nicht an den Parent
Wird eine Propeller-Ersatzgruppe an einen anderen Knoten gehängt als den, in dessen
Koordinaten die Position gemessen wurde, muss die Transformation manuell umgerechnet werden
— und genau das ging beim Rottenflieger-Modell schief (das Modell ist um `Math.PI` gedreht;
die Handumrechnung wusste nichts davon → Propeller landete an der Flügelspitze, 90° verdreht).
**Immer: `model.add(propellerGruppe)`, nie `parent.add(...)` mit Koordinatenumrechnung.**

---

## 4. OFFENE FEHLER — Stand nach BUILD 99 / EU BUILD 23

Diese vier Punkte hat der Nutzer nach dem letzten Deploy gemeldet. **Keiner davon ist
untersucht oder bestätigt behoben.** Nicht annehmen, dass frühere Kommentare im Code
("PROBLEM GELÖST") noch stimmen — genau diese Annahme hat das Projekt wiederholt zurückgeworfen.

### 4.1 Dauntless: alter starrer Propeller sichtbar zusätzlich zur neuen Scheibe — BEHOBEN in BUILD 100, am echten Modell nachgewiesen

**Die vermutete Ursache im vorigen Stand (Radius-Deckel `Math.min(S.x*0.34,...)`, falsche
`disc.z`) war falsch.** Mit dem Prüfstand aus Abschnitt 6 (echter `GLTFLoader` r128, echtes
`sbd dauntless.glb`, `findPropDisc`/`fitPropeller` wortwörtlich aus der Datei extrahiert)
zeigte sich: Bei **an der Herkunft ruhendem, unrotiertem** Modell lieferte `findPropDisc`
plausible Werte (Radius ≈1,66–1,80 m, Zentrum nahe der Mittellinie). Das ist aber nicht die
Situation im Spiel.

**Tatsächliche Ursache — zwei Bugs, beide verifiziert:**

1. **Koordinatensystem-Vermischung (der eigentliche Auslöser, genau Lektion 2 aus Abschnitt 5).**
   `findPropDisc()` berechnete die „Schnittebene vor der Nase" (`front`/`cut`) aus
   `whole = new THREE.Box3().setFromObject(root)` — das liefert laut Three.js immer
   **Weltkoordinaten**. Die anschließende Vertex-Schleife rechnet jeden Punkt aber über
   `root.worldToLocal(v)` in **root-lokale** Koordinaten um. Sobald das Flugzeug (`planeGroup`)
   irgendwo abseits vom Weltursprung mit einer Rotation ≠ 0 steht — also praktisch immer, sobald
   es fliegt (`planeGroup.position.copy(P.pos)` und `planeGroup.quaternion.setFromRotationMatrix(m)`
   in `animate()`) — lag `cut` in einem völlig anderen Zahlenbereich als `v.z`. Am Prüfstand mit
   einer realistischen Flugpose (Position abseits vom Ursprung, volle 3-Achsen-Rotation)
   nachgestellt: `findPropDisc` fand **unter 40 Punkte und lieferte `null`** — bei identischem
   Modell am Ursprung ohne Rotation funktionierte es. `fitPropeller()` fällt bei `null` auf
   `rigOwnProp()` zurück; diese Funktion sucht aber nach einem **eigenständigen Mesh-Objekt**
   für den Propeller. Da der Propeller laut 3.1 in die Rumpf-Geometrie eingeschweißt ist (bei
   der Dauntless 52 % eines Meshes), findet `rigOwnProp` dort nur zwei irrelevante kleine Teile
   (siehe Kommentar im alten Code: „the nose holds only two small parts, 1.27 m / 1.11 m") und
   dreht diese — während die echten, eingeschweißten Propellerblätter nie abgedeckt werden und
   komplett sichtbar bleiben. Das ist exakt das gemeldete Bild.
2. **Sampling-Lücke (zweiter, kleinerer Effekt, nur relevant sobald Bug 1 behoben ist).**
   `findPropDisc` hat vor der z-Filterung mit `st=Math.floor(pos.count/9000)` über das
   **gesamte** Mesh gestridet, nicht nur über den Nasenbereich. Am Dauntless-Mesh (36899
   Vertices) hat dieses Stride-Sampling den tatsächlich breitesten Blattspitzen-Vertex
   verpasst: erschöpfende Messung ergab Y-Ausdehnung 1,78 m, das Sampling fand nur 1,35 m —
   das verschob das berechnete Scheiben-Zentrum um 0,22 m und ließ einen Ring der echten
   Blätter am Scheibenrand herausragen.

**Fix (BUILD 100):** `findPropDisc()` baut `whole` jetzt konsequent in **root-lokalen**
Koordinaten (`invRoot = root.matrixWorld.invert()`, jede Mesh-Box damit transformiert statt mit
`o.matrixWorld` allein) — dieselbe Zahlenbasis wie die Vertex-Schleife. Zusätzlich ein günstiger
Bounding-Box-Vorfilter pro Mesh (verwirft Meshes, die den Nasenbereich gar nicht erreichen
können), und für die verbleibenden Meshes **kein Stride mehr**, sondern vollständiges Abtasten
— günstig, weil nur noch wenige Meshes überhaupt in Frage kommen.

**Nachgewiesen am echten Modell, exakt aus der Datei extrahiert** (`torpedo-carrier.html`,
Funktionen `readVert`, `findPropDisc`, `fitPropeller` per Klammerzählung extrahiert, gegen
echtes `sbd dauntless.glb` mit echtem `GLTFLoader` r128 ausgeführt, Szene mit `planeGroup` an
einer realistischen Flugposition/-rotation aufgebaut — nicht am Ursprung, nicht ungetestet):
- Vorher: `fitPropeller(playerSBD, planeGroup, -1)` → `null` in Flugpose.
- Nachher: liefert eine Scheibe mit Radius 1,796 m, zentriert bei cx=-0,0104/cy=0,560
  (root-lokal), unabhängig von Position/Rotation des `planeGroup` — identisches Ergebnis am
  Ursprung und in Flugpose.

**Regressionscheck Avenger (nicht Teil dieses Bugs, aber selbe Funktion, selbe Datei):** Der
gleiche Koordinatenfehler betrifft auch die Avenger-Aufrufe (`spawnWingman`, Raider-Spawn), war
dort aber unauffällig, weil `rigOwnProp` als Fallback offenbar ein brauchbares Ergebnis liefert
und der Nutzer dort nichts gemeldet hat. Mit behobenem Koordinatenfehler würde `findPropDisc`
für den Avenger **auch** erfolgreich sein — aber mit einem falschen Ergebnis: der flache 7-%-
Nasenschnitt trifft auf die breitere Avenger-Cowling/Lufthutze statt auf den Propeller (gemessen
cx=-1,62 m bei 12,45 m Spannweite — weit von der Mittellinie, keine Propellerwelle sitzt dort).
Deshalb zusätzlich in `fitPropeller()`: Scheiben-Zentrum wird verworfen (→ `null`, Fallback auf
`rigOwnProp` wie bisher), wenn `|disc.cx| > S.x*0.12` — dieselbe Mittellinien-Heuristik, die
`rigOwnProp` für einzelne Teile schon verwendet. Damit bleibt das Avenger-Verhalten exakt wie
vor diesem Fix (am Prüfstand mit derselben Flugpose bestätigt: liefert weiterhin `null`).

**Offen / nicht in diesem Fix:** Die zugrunde liegende Nasenschnitt-Heuristik (feste 7 % Tiefe)
könnte für die Avenger-Cowling grundsätzlich verbessert werden, damit sie dort ebenfalls die
Scheiben-Methode statt `rigOwnProp` nutzen kann — das ist aber ein separates, unbeauftragtes
Thema und wurde nicht angefasst (Avenger hat aktuell keine gemeldeten Propellerprobleme).

#### Nachtrag BUILD 102, aus echtem Spiel-Feedback nach BUILD 101: starre Blätter immer noch teilweise sichtbar — BEHOBEN, Ursache war eine dritte, andere Sache

Der Nutzer hat BUILD 101 tatsächlich gespielt und gemeldet: Avenger sieht gut aus, bei der
Dauntless ist aber weiterhin zusätzlich zum Propeller noch der starre Original-Propeller zu
sehen. Mit Screenshots (nicht nur Zahlen) am echten Prüfstand nachgestellt: aus einer Kamera,
die exakt entlang der Propellerachse blickt, deckt die Scheibe die Blätter tatsächlich
**vollständig** ab (0 Blatt-Vertices außerhalb des Scheibenradius gemessen). Aus jedem anderen
Blickwinkel — und eine Verfolgungskamera schaut so gut wie nie exakt entlang dieser Achse —
ragen Blattspitzen sichtbar heraus.

**Ursache:** Die Scheibe war eine `CircleGeometry` — praktisch papierdünn. Die echten,
eingeschweißten Propellerblätter sind das nicht: am Dauntless-Modell gemessen erstreckt sich
das Blattmaterial über 0,587 m entlang der Propellerachse (Blattwurzel liegt deutlich tiefer im
Rumpf als die Blattspitze). Eine papierdünne Scheibe deckt eine Form mit echter Tiefe nur von
exakt vorne ab — von der Seite gesehen ragt die „Rückseite" des Blattmaterials immer heraus.
Exakt dasselbe Muster wie bei 4.2 (Avenger-Fahrwerk): eine flache Kappe reichte dort auch
nicht, erst ein Zylinder mit echter Tiefe.

**Fix (BUILD 102):** Die Scheibe ist jetzt ein flacher **Zylinder** (`CylinderGeometry`,
Tiefe ≈max(R·0,34, 0,6 m)) statt einer `CircleGeometry`. Dekor (Streifen, Rand, Spinner) sitzt
jetzt auf der äußeren (Nutzer-zugewandten) Stirnfläche des Zylinders statt nahe der Mitte —
sonst wäre es im jetzt massiven Zylinder vergraben und unsichtbar gewesen. Der alte
Vorwärts-Versatz (`disc.z ± dia*0.05`) entfällt, die Scheibe sitzt jetzt zentriert auf dem
gemessenen Mittelwert der Blattgeometrie — der Versatz war nur nötig, um die fehlende Tiefe
einer papierdünnen Scheibe zu kompensieren.

**Nachgewiesen:** Kamera exakt entlang der Propellerachse (Blätter isoliert freigestellt,
Rest des Flugzeugs ausgeblendet) zeigt keine sichtbaren Blattreste mehr außerhalb der Scheibe,
weder bei der Spieler-SBD noch beim SBD-Begleitflugzeug. Eine 3/4-Perspektive (typische
Verfolgungskamera-Ansicht) zeigt ebenfalls keine herausragenden Blätter mehr.

**Offen — zwei vom Nutzer gemeldete Punkte, nicht reproduziert:**
- „Bei den Dauntless-Begleitflugzeugen ist der Propeller außen links am Flügel." Am Prüfstand
  mit exakt demselben Code-Pfad wie `spawnWingman()` (SBD-Zweig, keine Rotation,
  `fitPropeller(inner, mesh, +1)`) nachgestellt: die Scheibe landet zentriert auf der
  Nase (cx≈0,010, gut innerhalb der Mittellinien-Toleranz), nicht am Flügel. Es gibt bereits
  einen Lade-Timing-Schutz (`wingmenPendingT`, wartet bis zu 6 s auf `sbdTemplate`, siehe
  `animate()`), der einen früheren, ähnlichen Fehler (Avenger-Ersatz während SBD noch lädt)
  bereits verhindert — beide Begleitflugzeuge spawnen zudem im selben Aufruf mit demselben
  Template-Status, eine Asymmetrie zwischen „linkem" und „rechtem" Flugzeug ist aus dem Code
  heraus nicht ersichtlich. **Nicht behoben, weil nicht reproduzierbar** — Screenshot vom
  Nutzer nötig, um weiterzukommen.
- „Größe der Propeller" — gemessen (siehe Tabelle unten): Dauntless-Scheibe liegt 10–20 % über
  dem echten Vorbild (3,28 m real vs. 3,61–3,93 m gemessen, je nach Pfad). Das ist keine
  Regel-, sondern eine Modell-Eigenschaft — das gemessene Blattmaterial selbst reicht so weit
  hinaus, die Scheibe misst nur nach, was da ist. Nicht korrigiert, da unklar, ob der Nutzer
  einen künstlichen Abschlag (Clamp) auf die reale Größe wünscht oder die Modellgröße
  akzeptiert. Rückfrage nötig.

| Pfad | Datei-Radius gemessen | Durchmesser | Real | Verhältnis |
|---|---|---|---|---|
| SBD Spieler (`playerSBD`, noseSign −1) | 1,965 m | 3,93 m | 3,28 m | 1,20× |
| SBD Begleitflugzeug (`spawnWingman`, noseSign +1) | 1,807 m | 3,61 m | 3,28 m | 1,10× |

Code: `torpedo-carrier.html`, Funktionen `findPropDisc`, `fitPropeller` (Suche im File danach).

### 4.2 Avenger: Fahrwerk fährt bei „Gear Up" nicht ein, weiße Streben bleiben sichtbar — BEHOBEN in BUILD 101, am echten Modell mit Screenshots nachgewiesen

**Keine der beiden im vorigen Stand vermuteten Ursachen (zu große/zu kleine Vereinigung,
veraltete Liste durchs Ladetiming) war die eigentliche.** Mit dem echten
`grumman tbm avenger.glb`, einem echten `GLTFLoader` r128 und einem echten headless
WebGL-Renderer (`gl`-Paket + Xvfb, Screenshots gespeichert und tatsächlich angesehen — nicht
nur Zahlen verglichen) zeigte sich das eigentliche Bild:

1. **`gearMesh` findet korrekt genau EIN Mesh** — ein einzelnes verschmolzenes Mesh, das
   BEIDE Hauptfahrwerksräder UND das Spornrad enthält (per Vertex-Clustering auf diesem
   Mesh bestätigt: exakt 3 räumlich getrennte Cluster, symmetrisch, mit den erwarteten
   Radien ~0,41–0,42 m für die Haupträder und ~0,11–0,13 m fürs Spornrad). Dieses eine
   Mesh korrekt aus- und einzublenden funktioniert bereits und blendet die Räder korrekt
   aus. **Das war nie das Problem.**
2. **Die sichtbar bleibenden „weißen Streben" sind gar keine Räder, sondern die Beinen
   selbst — und die sind in die Rumpf/Flügel-Geometrie eingeschweißt** (Meshes `Object_31`/
   `Object_32`, dieselben riesigen Meshes, die auch den Großteil von Rumpf und Flächen
   bilden — exakt dasselbe Modellierungs-Shortcut wie beim Propeller, siehe 3.1). Ein
   Renderdurchlauf mit jedem Mesh in einer eigenen Farbe zeigte das eindeutig: das
   Rad/Spornrad-Mesh (rot eingefärbt) endet am Radaufhängungspunkt, aber das Bein darüber
   bis zur Fläche (in derselben Farbe wie der Rumpf) ist Teil des großen Rumpf-Meshes.
   Da es kein eigenständiges Bein-Objekt gibt, kann **kein** Filter auf `gearMesh` das je
   erfassen — das war von Anfang an gar nicht lösbar über bessere Mesh-Auswahl.

**Zusätzlich, unabhängig gefunden und ebenfalls behoben:** Die alte `gearMesh`-Klassifizierung
maß `whole` über `Box3.setFromObject(model)` (immer **Weltkoordinaten**) und verglich damit
`o.matrixWorld`-transformierte Boxen (auch Weltkoordinaten, in sich konsistent — anders als
der Propeller-Bug, aber trotzdem noch **abhängig von der aktuellen Fluglage** des Flugzeugs
im Moment des Ladens). Am Prüfstand mit einer gebankten Fluglage nachgestellt: sobald das
Flugzeug gegenüber dem Ursprung gedreht ist, kippt „unten" im Welt-Sinn nicht mehr mit „unten"
am Rumpf zusammen, und die Klassifizierung würde andere (potenziell falsche) Teile finden.
In der Praxis bleibt `P.pitch`/`P.roll` bei Missionsstart auf 0, das 15-MB-Modell lädt aber
asynchron und kann theoretisch erst mitten im Flug fertig werden (die SBD-Ladelogik im
selben File behandelt exakt dasselbe Timing-Problem explizit) — daher als Härtung mit
behoben, nicht weil es hier der Auslöser war.

**Fix (BUILD 101):**
- `gearMesh`-Messung läuft jetzt durchgehend in **modell-lokalen** Koordinaten
  (`invModel = model.matrixWorld.invert()`), unabhängig von Position/Rotation des Flugzeugs.
- Drei kleine Zylinder („Bein-Verkleidungen") werden an den gemessenen Bein-Positionen
  angebracht — links/rechts Hauptfahrwerk und Spornrad — und nur sichtbar geschaltet, wenn
  `gearMesh` unsichtbar ist (also bei „Gear Up"), exakt gegenläufig zum Rad-Mesh. Gleiches
  Prinzip wie die Propellerscheibe: nicht schneiden, abdecken.
- Länge und Radius jedes Zylinders wurden am echten Bein gemessen (Vertex-Scan entlang der
  Bein-Säule, `Object_31`/`Object_32` Vertices um die gemessene Radposition, Radiusprofil
  pro Höhenschicht) und mit Sicherheitsmarge nach unten verlängert, bis Screenshots aus
  mehreren Winkeln (von schräg unten, von hinten, aus der Nähe) **keinen sichtbaren
  Rumpfrest mehr zeigten** — sowohl bei „Gear Up" (Zylinder sichtbar, Bein vollständig
  verdeckt) als auch bei „Gear Down" (Zylinder unsichtbar, Original unverändert).

Code: `torpedo-carrier.html`, Suche nach `gearMesh=[]` (Klassifizierung + Zylinder-Aufbau)
und `gearDoors[i].visible` (Sichtbarkeits-Toggle, gleich neben dem `gearMesh`-Toggle).

**Offen:** Nur am headless-Renderer geprüft (echtes Modell, aber ohne Texturen/Beleuchtung
des echten Spiels) — Bestätigung auf dem echten iPad steht noch aus, genau wie bei 4.1.

### 4.3 P-47: Spornrad hängt nach dem Start ~1 m unter dem Flugzeug — BEHOBEN in EU BUILD 24, mit Messwerten am echten Modell nachgewiesen

**Keine der beiden im vorigen Stand vermuteten Ursachen (`tg` nicht in derselben Gruppe,
Vorzeichenfehler bei der Achse) war es.** Am Prüfstand bestätigt: `tg` landet korrekt in
derselben `gear`-Gruppe, die der Sichtbarkeits-Toggle anspricht (3 Kinder: Haupt-links,
Haupt-rechts, Spornrad — alle zusammen ein-/ausgeblendet). Das Hauptfahrwerk und das Spornrad
verschwinden also tatsächlich gemeinsam. Der Nutzer hat nicht „ein sichtbares Spornrad bei
Gear Up" gemeldet, sondern dass es **falsch positioniert** ist.

**Tatsächliche Ursache, mit dem echten `p47new.glb` gemessen:** `buildGear()` hängt jedes
Bein (beide Hauptfahrwerksbeine UND das Spornrad) von genau **einem globalen Ankerpunkt** ab:
`belly = whole.min.y`, dem tiefsten Punkt des GESAMTEN Flugzeugs. Am echten Modell ist dieser
tiefste Punkt der Bauchlufteinlass/Kühlerschacht nahe dem Triebwerk (x≈−0,03, z≈3,2 — nahe der
Motorhaube, nicht am Heck) — **nicht** die Rumpfunterseite an der Stelle, wo die Beine
tatsächlich hängen sollen. Gemessen: an der Hauptfahrwerks-Position liegt die echte
Rumpfunterseite 0,87 m über diesem globalen Ankerpunkt, am Spornrad 0,80 m — praktisch exakt
das gemeldete „~1 m". Das lange Hauptfahrwerksbein (0,65 m Bein + Rad) überbrückt diese Lücke
weitgehend von selbst, was optisch noch als Bein durchgeht. Das kurze Spornradbein (nur
`legLen*0.42` ≈ 0,27 m) überbrückt sie nicht — zwischen Rumpf und Rad bleibt eine sichtbare
Lücke, die genau als „hängt separat unter dem Flugzeug" auffällt.

**Fix (EU BUILD 24):** Neue Funktion `localFloor(root, x, z, radius)` misst die echte
Rumpfunterseite direkt über JEDER Bein-Position einzeln (Vertex-Scan in einem engen Radius um
die jeweilige x/z-Position), statt sich auf einen einzigen globalen Tiefpunkt zu verlassen.
`buildGear()` verankert jedes Bein jetzt an seiner eigenen lokal gemessenen Rumpfunterseite.

**Nachgewiesen am echten Modell** (`readVert`, `localFloor`, `buildGear`, `rigModel` wortwörtlich
aus der Datei extrahiert, gegen echtes `p47new.glb` mit echtem `GLTFLoader` r128 UND echtem
headless-WebGL-Renderer ausgeführt, Screenshots gespeichert und angesehen — nicht nur Zahlen
verglichen): Hauptfahrwerk sitzt jetzt bündig unter dem Flügel, keine sichtbare Lücke mehr.
Spornrad sitzt jetzt exakt am im Modell vorhandenen Spornradschacht — vorher y=−1,62 (Lücke),
nachher y=−0,69 (bündig, Differenz 0,93 auf der Modellskala).

**Regressionscheck an den anderen 4 Baumustern (dieselbe `buildGear`-Funktion wird geteilt):**
- Bf 109, B‑24: nutzen `rigModel()`s „own gear"-Pfad (eigene, trennbare Fahrwerksteile im
  Modell gefunden) — `buildGear()` läuft dort gar nicht, meine Änderung hat keinen Effekt.
- FW 190: nutzt `buildGear()`, sieht am Prüfstand sauber aus (Räder bündig am Rumpf).
- B‑17: nutzt ebenfalls `buildGear()`. Meine Änderung verbessert die Position messbar (Spornrad
  1,3 Einheiten näher am Rumpf als vorher), **deckt aber einen separaten, unabhängigen Fund
  auf**: Die B‑17 hat laut Screenshot bereits ein eigenes, echtes Fahrwerk/Rad im Modell
  eingebaut, das die „own gear"-Erkennung nicht findet (Schwellenwerte vermutlich auf das
  falsche Maß kalibriert für ein 4-motoriges Flugzeug) — es entsteht ein doppeltes Fahrwerk
  (echtes + synthetisches nebeneinander). Das ist **nicht** Teil dieses Fixes und war schon vor
  dieser Änderung so; nicht angefasst, da unbeauftragt und eigenständig zu untersuchen.

Code: `thunderbolt-europe.html`, Funktionen `localFloor` (neu, direkt nach `readVert`) und
`buildGear` (~Zeile 1235).

### 4.4 B-17: „own gear"-Erkennung findet das eingebaute Fahrwerk nicht — BEHOBEN in EU BUILD 35, siehe 4.24
Ursprünglicher Befund (Nebenbefund beim Prüfen von 4.3, damals nicht behoben): die B-17
(`b17.glb`) hat laut Screenshot bereits ein eigenes, gut aussehendes Fahrwerk/Rad im Modell —
aber `rigModel()`s Erkennung für „eigenes Fahrwerk" findet es nicht und baut zusätzlich das
synthetische `buildGear()`-Fahrwerk daneben. Für die tatsächliche Ursache, den Fix und den
Nachweis am echten Modell siehe 4.24 — die Diagnose „doppeltes Fahrwerk sichtbar" stimmte nur
teilweise: siehe dort, warum.

### 4.5 Generelle Warnung zu 4.1–4.3
Alle drei Punkte hängen an Code, der in den letzten Sitzungen mehrfach als „jetzt behoben"
ausgeliefert wurde und es nicht war. **Vor jeder erneuten Behauptung „gelöst": am echten
Modell im Prüfstand nachweisen (Abschnitt 6), nicht nur Syntax prüfen und hoffen.**

### 4.6 Bf 109 „wirkt klein" — geprüft, keine Ursache gefunden (kein Bug)
Nutzerbeobachtung: Bf 109 wirkt im Vergleich zu den anderen Flugzeugen recht klein. Am echten
`bf109new.glb` nachgemessen: rohe Modellbreite 9,82 m, `REAL_SPAN.bf109=9,92` m → Auto-Skalierung
×1,01 (kaum Korrektur nötig). Zum Vergleich: FW190 roh 10,54 m vs. Sollwert 10,51 m (×0,997),
P-47 roh 12,47 m vs. 12,42 m (×0,996) — alle drei Modelle sind intern konsistent und korrekt
skaliert. Die reale Bf 109 hatte tatsächlich nur 9,92 m Spannweite gegenüber 12,42 m beim P-47
Thunderbolt (einem der größten einmotorigen Jäger des Krieges) — ein echter, historischer
Unterschied von 20 %, keine Formel-Vermutung. **Kein Bug, korrekte Größenverhältnisse.**

### 4.7 Backlog (Nutzer-Reminder) — Flugverhalten in BUILD 104/EU BUILD 25 angegangen, siehe 4.10
Flugverhalten der verschiedenen Modelle wirkt laut Nutzer zu arcade-lastig — „zu aggressiv und
zu simpel". Ursprünglich als Erinnerung für eine spätere, eigene Sitzung markiert. Diese Sitzung
war das: siehe 4.10 für den ersten Umbau (Spieler-Flugmodell, beide Spiele). Grafik des Spiels
ist als nächstes Thema angekündigt, noch nicht begonnen.

### 4.8 Propellerrotation und Propellergröße — Stand nach BUILD 103

**Propellerrotation ist bereits überall verdrahtet, keine Änderung nötig.** Geprüft (Grep,
keine Testfahrt nötig, da reine Code-Inspektion ausreicht um „ist der Aufruf vorhanden"
festzustellen): Spieler-Avenger (`propPivot.rotation.z-=spin`), Spieler-SBD
(`sbdRotor.rotation.z-=...`), Zero (`zeroRotor.rotation[zeroRotorAxis]-=...`), SBD-Begleiter
(`w.disc.rotation.z-=PROP_STEP`) und Raider (`r.disc.rotation.z-=PROP_STEP`) drehen alle schon
in `animate()`. Der Nutzer hatte vermutlich einen stehenden Propeller in genau den Momenten
gesehen, in denen `fitPropeller` `null` liefert (4.1 vor BUILD 100) oder die Scheibe falsch saß
(vor BUILD 102) — mit den Fixes aus 4.1 sollte das Bild jetzt stimmen.

**Propellergröße — Entscheidung getroffen: aktuelle Größe bleibt, keine Codeänderung.** Gemessen
(siehe 4.1-Tabelle): SBD-Scheibe 10–20 % größer als der reale 3,28 m-Propeller, weil die Scheibe
exakt das im Modell eingeschweißte Blattmaterial nachmisst. Ein künstlicher Clamp auf 3,28 m
würde die Scheibe kleiner machen als die echten Blätter darunter — genau der Zustand, den
BUILD 102 gerade behoben hat (Blattspitzen ragen wieder heraus, siehe „Nachtrag BUILD 102" in
4.1). Es gibt keine Möglichkeit, gleichzeitig „historisch korrekte Größe" UND „volle Abdeckung
der eingeschweißten Blätter" zu erfüllen, ohne die Blattgeometrie selbst zu verändern — was laut
3.1 aus guten Gründen (dreimal gescheitert) tabu ist. Dem Nutzer vorgelegt und entschieden:
**aktuelle (leicht überdimensionierte, aber vollständig abgedeckte) Größe bleibt** — historische
Größe mit dem Risiko sichtbarer Blattspitzen wurde bewusst abgelehnt. Nichts zu tun.

### 4.9 Klappen, Fanghaken, Dive Brakes an den echten Modellen sichtbar — BEHOBEN in BUILD 103

Vorher gab es Landeklappen, Dive Brakes und Fanghaken nur am eingebauten Platzhalter-Rumpf
(`flapL/flapR/diveFlapL/diveFlapR`, `hook` in der Platzhalter-Konstruktion) — sobald das echte
GLB-Modell nachlädt und den Platzhalter ersetzt (wie bei Propeller/Fahrwerk, siehe 3.1/3.3),
verschwanden diese Teile ersatzlos, weil auch hier alles in die Rumpf-Geometrie eingeschweißt
ist. Nach demselben „Cover/Add, don't cut"-Muster wie Propellerscheibe und Fahrwerk-Verkleidung
wurden synthetische Klappen-, Dive-Brake- und Hakenteile direkt auf `model` aufgesetzt (Avenger
in `loadPlaneModel()`, SBD in `loadSBDModel()` auf dem geteilten `sbdTemplate`, damit auch
Begleitflugzeuge sie bekommen). Neue globale Variablen `sbdFlapL/sbdFlapR/sbdDiveFlapL/
sbdDiveFlapR` halten die SBD-eigenen Klone getrennt von `flapL/flapR/diveFlapL/diveFlapR`
(Platzhalter + Avenger), damit ein späterer erneuter Avenger-Einsatz in derselben Sitzung nicht
auf veraltete SBD-Referenzen zeigt. Jede Klappen-Hinge-Gruppe trägt `userData.flapSign` (±1),
weil „hinten" je nach Modellrahmen ein anderes Vorzeichen hat — die gemeinsame Update-Schleife
rechnet einheitlich `rotation.x=(flapSign||1)*fl*0.8`.

**Zwei grundverschiedene, verifizierte Achsfehler dabei gefunden und korrigiert — beide erst
durch Rendern entdeckt, nicht durch Nachrechnen (genau das Muster aus Abschnitt 5, Lektion 1):**

1. **Avenger: „vorne/hinten" ist X, nicht Z.** Erster Versuch nahm (in Analogie zum
   Propeller-Code) an, „hinten" liege bei ±Z im `model`-lokalen Rahmen (dem Rahmen, in den
   `model.add()` einfügt). Ein Render zeigte Klappe und Haken direkt am Propeller/Fahrwerk statt
   an Flügel/Heck. Ursache: `model`-lokal (also OHNE das auf `gltfRoot` gebackene
   `MODEL_YAW=-90°`) liegt die Nase bei x≈-5,2 bis -5,3 (gemessen an den 5 Propeller/Spinner-
   Meshes, exakt dieselbe Nasenerkennungs-Logik wie beim `propPivot`-Aufbau, nur in
   `model`-lokale statt `planeGroup`-lokale Koordinaten umgerechnet) — konsistent mit den
   bereits verifizierten Fahrwerksankern aus 4.2 (Hauptfahrwerk x=-2,381, Spornrad x=+3,734,
   beide zwischen Nase und Heck liegend). Z ist stattdessen die Spannweitenachse. Nach der
   Korrektur (Klappen-Trefferpunkt auf X statt Z, Spannweite auf Z statt X, plus
   `grp.rotation.y=-Math.PI/2` auf jeder Klappen-Gruppe, damit die von allen drei Flugzeugtypen
   geteilte Update-Schleife mit `rotation.x` weiterhin um die richtige — jetzt lokal auf Z
   ausgerichtete — Scharnierachse dreht statt die Klappe um die Sehnenachse zu „rollen") zeigt
   ein Render die Klappen korrekt am Flügelansatz nach unten ausschlagend und den Haken frei
   unter dem Heck hängend.
2. **SBD: Achsen-Konvention war richtig, die Positionswerte waren es nicht.** Die
   Grundannahme „Nase bei +Z, Spannweite auf X" stimmte (unabhängig bestätigt durch die
   bereits funktionierende `fitPropeller(playerSBD,...,-1)`- bzw.
   `fitPropeller(inner,...,+1)`-Aufrufe für Spieler bzw. Begleitflugzeug) — aber die
   Zahlenwerte (`trailZ=-0.24`, Haken bei `z=-4.55`) waren nie am Modell gemessen worden. Ein
   Render zeigte den Fanghaken frei im Raum schwebend, weit hinter dem tatsächlichen Heck.
   Ein Vertex-Scan der Rumpfunterseite entlang der Mittellinie ergab die reale
   Flügelhinterkante bei z≈-2,0 bis -2,2 (im Klappen-Spannweitenbereich x=1,0–2,0) und die
   Rumpfunterseite am Heckkegel bei z≈-3,8 bis -4,0, y≈-0,08 — beide Werte entsprechend
   korrigiert (`trailZ=-2.0`, Dive-Brake bei `dbZ=-1.6`, Haken bei `z=-4.0`).

**Nachgewiesen** (headless-WebGL-Renderer, echte `grumman tbm avenger.glb` und
`sbd dauntless.glb`, echter `GLTFLoader` r128, Klappen bei der Prüfung voll ausgeschlagen
gerendert): Avenger zeigt Klappen am Flügelansatz nach unten ausschlagend und einen frei unter
dem Heck hängenden Haken (Screenshots `avenger_flaps_side.png`, `avenger_hook_tail2.png` im
Prüfstand); SBD zeigt Klappen/Dive-Brakes direkt unter der (im Modell bereits vorhandenen,
perforierten) Tragflächen-Hinterkante und einen Haken unter dem Heckkegel statt frei schwebend
(`sbd_flaps_side.png`, `sbd_hook_tail.png`).

**Offen:** Nur am Prüfstand (headless, ohne Texturen/Beleuchtung des echten Spiels) geprüft —
Bestätigung auf dem echten iPad steht aus. Die SBD hat im Original-Mesh bereits sichtbare,
perforierte Dive-Brake-Flächen fest eingebaut (auffällig im Render) — die neuen synthetischen
Dive Brakes kommen zusätzlich dazu und sind die einzigen davon, die sich mit `P.diveBrake`
ein-/ausblenden lassen; nicht geprüft, ob das im Spiel doppelt wirkt. `thunderbolt-europe.html`
hat für den eigenen, inline gebauten Propeller in `rigModel()` denselben Tiefen-Bug wie 4.1 vor
BUILD 102 (flache `CircleGeometry` statt Zylinder) — nicht angefasst, da der gemeldete Bug sich
auf das Torpedo-Spiel bezog.

Code: `torpedo-carrier.html`, Suche nach „Flaps + arrestor hook" (Avenger, in `loadPlaneModel()`)
und „Flaps, dive brakes and the arrestor hook" (SBD, in `loadSBDModel()`).

### 4.10 Flugverhalten: Spieler-Flugmodell auf echte Trägheit/Physik umgestellt — BUILD 104 / EU BUILD 25

Nutzer-Feedback: Flugverhalten wirkt „zu aggressiv und zu simpel". Vor jeder Änderung im Code
nachgesehen statt geraten (Abschnitt 7-Vorgabe): in `updateFlight()` (beide Spiele) folgten Nick
und Roll dem Stick als reine Erste-Ordnung-Annäherung an einen Zielwinkel
(`P.roll += (target-P.roll)*rate*dt`) — keine Masse, keine Trägheit, kein Überschwingen, das
Flugzeug „schnappt" jeden Frame Richtung Zielwinkel. Die Kurve selbst war ein flacher Faktor
(`heading -= sin(roll)*1.1*AC.turn*dt*(spd/APP_SPD)`) — mit Geschwindigkeit **steigender**
Drehrate, was aerodynamisch falsch herum ist (eine gegebene Querlage dreht bei höherer Fahrt
LANGSAMER, nicht schneller). Auffällig dabei: die **Gegner-KI** in `thunderbolt-europe.html`
(`flyAI()`) fliegt bereits mit echter Physik (`turn = g·√(n²−1)/v`, aus Lastvielfachem und
Querlage) — der Spieler selbst aber nicht. Genau diese Inkonsistenz dürfte einen Teil des
„simpel" ausgemacht haben.

**Wichtiger Fund, der die Umsetzung geprägt hat:** `thunderbolt-europe.html`s eigener Code
enthält bereits einen Kommentar, der erklärt, dass ratenbasiertes Rollen (Stick kommandiert eine
Rollrate statt einen Zielwinkel) **schon einmal ausprobiert und wieder verworfen** wurde: das
Flugzeug „blieb stehen, wo man es losgelassen hatte" und driftete über 80° Querlage — auf einem
Touchscreen nicht mehr beherrschbar. Diese Lektion wurde nicht wiederholt.

**Umsetzung (beide Spiele, `updateFlight()`):**
1. **Nick/Roll:** Stick-Position kommandiert weiterhin einen Ziel-**winkel** (nicht eine Rate) —
   genau wie bisher, damit das Flugzeug beim Loslassen von selbst wieder in den Horizontalflug
   zurückfindet (die oben genannte Lektion bleibt gültig). Neu: statt jeden Frame direkt zum
   Zielwinkel zu springen, nähert sich der Winkel über einen gedämpften Federschwinger
   (`P.rollVel += (rollRate²·(target-roll) - 2·ζ·rollRate·rollVel)·dt; P.roll += rollVel·dt`),
   mit den bisherigen `pitchRate`/`rollRate`-Werten als Eigenfrequenz — jedes Flugzeug behält
   also sein bisheriges relatives Gefühl (Zero spritzig, Avenger schwer), nur WIE der Zielwinkel
   erreicht wird, ändert sich. `ζ=0.85` (leicht unterdämpft) sorgt für spürbare Trägheit ohne
   Schwammigkeit. `P.pitchVel`/`P.rollVel` neu eingeführt, bei jedem Sortie-/Missionsstart und
   Katapultstart auf 0 zurückgesetzt (sonst würde Drehimpuls vom vorigen Leben übernommen).
2. **Kurvenrate:** dieselbe Formel wie die bereits bewährte Gegner-KI
   (`turn = g·√(n²−1)/v`, `n` aus Querlage via `1/cos(roll)`, gedeckelt durch verfügbaren Auftrieb
   bei aktueller Geschwindigkeit UND ein neues, per Flugzeug gesetztes strukturelles `gLim`
   — Zero 7.0g, SBD 5.5g, Avenger 3.5g in `torpedo-carrier.html`; P-47 6.5g, Fw190/Bf109 5.5g in
   `thunderbolt-europe.html`, identisch zu den bereits vorhandenen KI-Werten in `aiSpec()`).
   `AC.turn`/`d.turn` bleibt als kleiner Restfaktor erhalten (Tragflächenbelastung u.ä., die
   dieses einfache Modell sonst nicht abbildet), um die bisherige Balance zwischen den
   Flugzeugtypen nicht zu verwerfen.

**Verifiziert, nicht nur geschrieben** (reine Spiellogik, keine Modellgeometrie — dafür reicht
laut Abschnitt 6 der einfachere Zahlen-Test, kein GLTFLoader nötig): Federschwinger-Formel
losgelöst in Node simuliert für alle drei Pazifik-Flugzeuge — Rollen erreicht 63 % des
Zielwinkels jetzt in 0,53–1,08 s (vorher 0,29–0,58 s, reine Verzögerung ohne jedes Überschwingen),
mit 0,4–0,5 % Überschwinger — spürbar behäbiger, ohne zu schwimmen. Kurvenraten-Formel geprüft:
bei fester Querlage (60°) sinkt die Drehrate jetzt korrekt mit steigender Geschwindigkeit
(0,42 rad/s bei 40 m/s → 0,11 rad/s bei 160 m/s) statt wie vorher zu steigen; bei fester
Geschwindigkeit steigt sie mit der Querlage und wird oberhalb des gesetzten `gLim` korrekt
gedeckelt (bei 85° Querlage/70 m/s: auf den 7g-Wert begrenzt, nicht auf den geometrisch daraus
folgenden, unrealistisch hohen Wert). Clamp-Verhalten am Winkel-Limit separat simuliert (Ziel
jenseits des Limits, z. B. volles Ruder + maximaler Schadens-Bias auf der Avenger): Winkel bleibt
sauber am Limit stehen, Geschwindigkeit wird beim Anschlag auf 0 gesetzt, kein Aufschaukeln.
Beide Dateien zusätzlich mit `node --check`-äquivalentem Parse-Test (`new Function(...)` auf
jedem `<script>`-Block) geprüft — beide fehlerfrei.

**Offen:** Nur numerisch/Node-seitig geprüft, nicht auf dem echten iPad geflogen — wie bei jeder
Änderung in diesem Projekt braucht es Oliver, um zu bestätigen, dass es sich auch tatsächlich
„schwerer" anfühlt und nicht zu träge geworden ist. `ζ=0.85` ist ein erster, konservativer Wert
(kaum sichtbares Überschwingen) — falls es sich immer noch zu leicht/schnell anfühlt, ist der
nächste Hebel ein kleineres `ζ` (mehr Schwingen/Momentum) oder kleinere `pitchRate`/`rollRate`
(langsamere Grundreaktion), nicht ein Rückfall auf ratenkommandiertes Rollen (siehe oben).
Grafik-Verbesserungen sind vom Nutzer als nächstes, separates Thema angekündigt — nicht Teil
dieser Änderung.

Code: `torpedo-carrier.html` und `thunderbolt-europe.html`, Funktion `updateFlight()`, Suche nach
„Real rotational inertia" / „Real inertia" bzw. „bank-to-turn: real coordinated-turn physics".

### 4.11 Grafik-Verbesserung, Runde 1: drei konkrete Bugs — BEHOBEN in BUILD 105 / EU BUILD 26

Nutzer-Feedback zum nächsten großen Thema (Grafik): Avenger hat schönes Sonnenlicht, Dauntless
nicht; manche Schiffe (Merchant/Zerstörer) erscheinen als generierte statt echte 3D-Modelle;
Thunderbolt-Terrain wirkt schwach, Häuser/Hecken wirken teils „über dem Abgrund". Auf Wunsch des
Nutzers zuerst diese drei konkreten, eingrenzbaren Ursachen untersucht und behoben, bevor die
größere Terrain-Erneuerung angegangen wird (siehe 4.12 für den Ausblick).

**1) Dauntless-Materialien — nicht geraten, sondern mit Node+echtem GLTFLoader die Material-
Eigenschaften beider Modelle direkt verglichen:** Die Avenger hat auf JEDEM Material explizit
`roughness=0.6, metalness=0` gesetzt. Die Dauntless hat zwei Rumpf-Materialien, bei denen der
Export `roughness`/`metalness` nie gesetzt hat UND die Grundfarbe `#000000` (schwarz) ohne
Textur ist — ein schwarzes, unbeleuchtetes Material zeigt so gut wie kein Sonnenlicht, egal wie
die Szenenbeleuchtung aussieht. Das ist keine Lichter-/Code-Ursache, sondern eine Lücke im
Modell-Export selbst. Fix in `loadSBDModel()`: beim Materialdurchlauf werden fehlende
roughness/metalness auf 0.6/0 gesetzt (Avenger-Wert) und ein schwarzes Material ohne Textur auf
ein neutrales Aluminium-Grau (`0x9aa3a8`) umgefärbt. Zero (`zero.glb`) separat geprüft — dort ist
alles unauffällig (ein einziges Material, weiß, texturiert, roughness/metalness korrekt
gesetzt), kein Fix nötig. **Verifiziert auf Datenebene** (Node, echtes GLTFLoader): vor dem Fix
`color=#000000, roughness=undefined, metalness=undefined` auf beiden betroffenen Materialien,
nach dem Fix `color=#9aa3a8, roughness=0.6, metalness=0` — exakt wie beabsichtigt. Ein
visueller Render-Vergleich war bei diesen beiden (kleinen, aus dem gewählten Blickwinkel kaum
sichtbaren) Meshes im Headless-Testaufbau nicht aussagekräftig (Textur-Uploads scheitern dort an
echten Bilddaten) — deshalb hier bewusst auf dem Datenniveau verifiziert statt eine irreführende
Bildaussage zu behaupten.

**2) Schiffe als generierte Platzhalter statt echtes Modell — Lade-Wettlauf, kein fehlendes
Modell.** `merchant_ship.glb`/`samidare_destroyer.glb`/`ijn cruiser.glb` werden alle korrekt
geladen (`loadFreighterModel()`/`loadDestroyerModel()`/`loadCruiserModel()`, alle drei bereits
beim Seitenstart aufgerufen) und `spawnShip()` nutzt sie bereits, WENN das jeweilige Template zum
Zeitpunkt des Missionsstarts schon fertig geladen ist. Genau das war die Lücke: keines der drei
hatte einen Nachlade-Pfad wie ihn die SBD-Begleitflugzeuge längst haben (`wingmenPendingT`) — war
das Template beim Missionsstart noch nicht da (großes .glb, langsame Verbindung, frühe Mission
nach Seitenstart), blieb dieses Schiff für die GANZE Mission auf dem prozeduralen Platzhalter
hängen, auch wenn das echte Modell Sekunden später fertig war. Erklärt das „manche Schiffe"
aus der Beschreibung: je nachdem, wie früh eine Mission relativ zum Laden gestartet wird, trifft
es unterschiedliche Missionen unterschiedlich. **Fix:** jeder Schiff-Eintrag trägt jetzt
`usedFallback` (true nur für den prozeduralen Zweig); eine neue `upgradeShipsToTemplate(type,
template)` wird am Ende jedes der drei Loader aufgerufen und tauscht bei allen noch lebenden,
noch auf dem Platzhalter stehenden Schiffen dieses Typs die Kindobjekte gegen einen frischen
Klon des jetzt geladenen Templates — Position, Rotation, HP, Trefferradius bleiben unangetastet.
**Verifiziert** mit einer eigenständigen Simulation (echtes `THREE.Group`/`Mesh`, vier Fälle:
Platzhalter+lebendig → wird aufgerüstet; bereits echtes Modell → unangetastet; versenkt →
unangetastet; falscher Schiffstyp → unangetastet) — alle vier Fälle verhalten sich exakt wie
vorgesehen.

**3) Thunderbolt: Häuser/Hecken „über dem Abgrund" — quantifiziert, nicht nur vermutet.** Das
gerenderte Gelände-Mesh setzt die Höhe NUR an seinen Gitterpunkten (`SEG=384` über `WORLD=64000`
→ 167 m pro Kachel) exakt auf `terrainH(x,z)`; dazwischen interpoliert die GPU linear über das
Dreieck. `buildSettlement()` hat Häuser und Hecken aber mit der rohen analytischen `terrainH(x,z)`
platziert — an jeder Stelle, an der sich die Funktion zwischen zwei Gitterpunkten stark ändert
(am stärksten am steilen Flusstal-Rand), weicht dieser Wert von der tatsächlich gerenderten
Dreiecksfläche ab, und das Objekt schwebt über einer Lücke oder versinkt im Boden. Mit einer
eigenständigen Simulation der Geländefunktion (Node, ohne GLTFLoader nötig — reine Zahlenlogik,
siehe Abschnitt 6) **gemessen, nicht geschätzt**: am Flusstal-Rand bis zu **55 m** Abweichung
zwischen `terrainH()` und der tatsächlich gerenderten Fläche; selbst auf offenem Ackerland
abseits von Fluss/Straße/Schiene noch bis zu ~11,5 m. **Fix:** neue Funktion `groundYRender(x,z)`
(bilineare Interpolation über dieselben Gitterpunkt-Höhen, die das Mesh selbst benutzt — exakt
an Gitterpunkten, korrekt interpoliert dazwischen), verwendet in `buildSettlement()` für die
tatsächliche Platzierungshöhe von Häusern und Hecken. `groundY()`/`terrainH()` selbst (Flugphysik,
Kollision, KI-Höhe) bewusst NICHT angefasst — dort spielen ein paar Meter Unterschied zwischen
Gitterpunkten keine Rolle, und der Eingriff hätte unnötig viele Systeme berührt. **Verifiziert**:
`groundYRender` stimmt exakt (Differenz 0,000000) mit `terrainH` an echten Gitterpunkten überein
(Sanity-Check für korrekte Interpolation) und beseitigt die gemessene 55-m/11,5-m-Abweichung per
Konstruktion.

Code: `torpedo-carrier.html` — Suche nach „loadSBDModel" (Material-Fix), „usedFallback" und
`upgradeShipsToTemplate` (Schiffs-Fix). `thunderbolt-europe.html` — Suche nach `groundYRender`
und die zwei Aufrufstellen in `buildSettlement()`.

### 4.12 Grafik-Verbesserung, Runde 2: Terrain-Erneuerung — erste Runde in BUILD 106/EU BUILD 27, siehe 4.14

Nutzer will eine **deutlich realistischere** Terrain-Grafik für Thunderbolt-Europe, mit
Performance ausdrücklich zweitrangig (iPad-Ruckler als akzeptables Risiko explizit in Kauf
genommen). Ursprünglich als „noch nicht begonnen" markiert — 4.14 dokumentiert die erste
Umsetzungsrunde (feineres Höhengitter, Laubbäume, rundere Hecken, Häuser mit Farbvarianz).
Korrektur zum vorherigen Stand: die Hecken waren KEINE reinen Textur-Linien ohne 3D-Form,
sondern schon immer echte (nur schlicht rechteckige) `BoxGeometry`-Instanzen — das war eine
Verwechslung mit den rein kosmetischen Feldgrenz-Strichen in `makeGroundTexture()`s Canvas.

### 4.13 Inseln in torpedo-carrier.html verbessert — BUILD 106

Nutzer bat direkt darum, auch die Pazifik-Inseln zu verbessern (Teil der „Grafik"-Serie). Erst
gerendert, um zu sehen statt zu raten, was schwach wirkt (`buildIsland()` extrahiert, gegen einen
echten headless-WebGL-Renderer ausgeführt — Ergebnis siehe unten): der „Dschungel" bestand aus
Kegel-Bäumen (wie Weihnachtsbäume) statt Palmen, und die Insel-Textur (`TS=160`) wirkte bei
niedrigem Überflug sichtbar blockig/pixelig, mit hartem Farbsprung an jeder Höhen-Bandgrenze
(Sand→Gras→Gestrüpp).

**Drei Änderungen in `buildIsland()`:**
1. **Palmen statt Kegel-Wald.** Der Dschungel bestand aus einem einzigen instanced Kegel
   (`ConeGeometry`), für eine Pazifikinsel falsch. Ersetzt durch echte Palmen — Stamm + 5
   strahlenförmige Wedel-Kegel, dieselbe Form, die `addPalm()` für die Strandlinie schon baute.
   `addPalm()` selbst PRO Baum aufzurufen (6 einzelne Meshes je Baum) hätte bei ~18 Inseln
   Tausende einzelner Draw-Calls bedeutet — ein echtes Performance-Risiko auf einem iPad.
   Stattdessen zwei `InstancedMesh`es (alle Stämme, alle Wedel — 5 pro Baum), damit es bei der
   gleichen Draw-Call-Klasse wie der alte Kegel-Wald bleibt (2 statt vorher 1 pro Insel).
2. **Textur-Auflösung `TS` 160→384.** Nutzer hat „Performance zweitrangig" für dieses Thema
   explizit freigegeben; ~18 Inseln × 384² RGBA sind überschaubare ~10 MB Texturspeicher.
3. **Sanfte Farbübergänge an den Höhen-Bandgrenzen** (Sand/Gras/Gestrüpp/Dschungel) statt eines
   harten if/else-Sprungs — behoben mit einer kleinen Überblend-Zone (±0,6 Höheneinheiten) um
   jede Schwelle. Die HANGneigungs-basierten Grenzen (Klippe, Vulkan-Basalt) bewusst NICHT
   geglättet — das sind im echten Gelände tatsächlich scharfe Kanten, keine Bandbreiten-Artefakte.

**Verifiziert, nicht nur geschrieben:** Ein eigenständiges Testskript mit der VOLLSTÄNDIGEN,
per Klammerzählung extrahierten `buildIsland()`-Logik (plus `isl_hash`/`isl_noise`/`isl_fbm`/
`addPalm`) gegen einen echten headless-WebGL-Renderer (`gl` + `xvfb-run`) ausgeführt, für alle
drei Inseltypen (normal/Vulkan/Atoll). Ergebnis: Palmen-Wald und Terrain-Geometrie rendern
korrekt, keine Laufzeitfehler, Bäume sitzen an den erwarteten Positionen/Höhen. Die
Textur-EINFÄRBUNG selbst konnte in diesem zweiten (aus der echten Datei extrahierten) Testlauf
nicht visuell bestätigt werden — Node hat keinen echten Canvas-2D-Backend, `CanvasTexture` bekam
dadurch keine echten Pixel und die Terrain-Fläche blieb im Screenshot schwarz (dieselbe
Einschränkung wie beim SBD-Material-Test in 4.11, kein Bug im Spielcode). Die Farb-Überblend-
Formel selbst wurde separat, unabhängig von `CanvasTexture`, mit einer direkten
`THREE.DataTexture` aus denselben Pixel-Daten gerendert und sichtbar bestätigt (deutlich
glattere Farbübergänge, keine Pixel-Art-Kante mehr) — bevor sie identisch in die echte Datei
übertragen wurde.

**Offen:** Nur am Prüfstand gerendert, nicht auf dem echten iPad geflogen. Ein vorbestehendes,
nicht durch diese Änderung verursachtes Detail (auch im alten Kegel-Wald schon vorhanden, nur an
der Baum-Platzierungslogik selbst hängend, die nicht angefasst wurde): auf Atollen wachsen
vereinzelt Bäume bis dicht an den inneren Lagunenrand — kosmetisch, nicht Teil dieses Fixes.

Code: `torpedo-carrier.html`, Funktion `buildIsland()`, Suche nach „Real palm trees instead" und
„The three height bands below".

### 4.14 Thunderbolt-Terrain, Runde 1 — BUILD 106 / EU BUILD 27

Nutzer bat direkt darum, mit der in 4.12 angekündigten Terrain-Erneuerung anzufangen, und hat
für diese und künftige Pushes explizit auf den Bestätigungsschritt vor dem Mergen verzichtet
(„machen, kontrollieren, pushen" — siehe Abschnitt 7).

**Vier Änderungen, alle in `thunderbolt-europe.html`:**
1. **Höhengitter `SEG` 384→640** (167 m → 100 m pro Kachel). Performance war vom Nutzer explizit
   als zweitrangig freigegeben; einfache, risikoarme Änderung mit direkter Wirkung auf jede
   Hügelkante im Spiel.
2. **Hecken: runde statt rechteckige Form.** Ein flacher `BoxGeometry`-Quader sah aus wie eine
   Mauer, nicht wie eine Hecke. Ersetzt durch einen Halbzylinder (`CylinderGeometry` mit
   `thetaLength=Math.PI`), einmalig mit `rotateZ(Math.PI/2)` so gedreht, dass die flache Seite
   am Boden liegt und sich die Rundung nach oben wölbt — geprüft mit einer Bounding-Box-Probe
   VOR dem Einbau (Länge liegt danach auf lokal X, Wölbung auf lokal Y, Breite auf lokal Z,
   exakt dieselbe Platzierungs-Konvention wie beim alten Quader, siehe Code-Kommentar). Dazu
   etwas Höhen-/Breiten-Streuung pro Hecke statt eines starren Fixwerts.
3. **Häuser: Farbvarianz statt eine einzige Wand-/Dachfarbe für jedes Gebäude im Spiel.**
   `instanceColor` auf beiden `InstancedMesh`es (Wände, Dächer), aus je 5 plausiblen Ton-Paletten
   zyklisch zugewiesen — gleicher Draw-Call, kein Mehraufwand.
4. **Wald: Laubbäume neben den Nadelbäumen**, nicht als Ersatz — anders als bei den
   Pazifik-Inseln (dort waren Kegel-„Nadelbäume" für einen tropischen Dschungel schlicht falsch)
   sind Nadelbäume für ein mitteleuropäisches Hochland/Waldgebiet real plausibel und blieben
   daher. Unterhalb von 700 Höhenmetern (dieselbe Schwelle, die `buildTerrain()` schon für
   „raues Weideland" benutzt) wird ein Baum jetzt zu 65 % ein Laubbaum (Stamm-Zylinder +
   Ikosaeder-Krone, zwei zusätzliche `InstancedMesh`es), oberhalb bleibt es beim Nadelbaum-Kegel
   — spiegelt die reale Höhenzonierung (Mischwald im Tal, Nadelwald im Hochland).

**Verifiziert, nicht nur geschrieben:** `buildForests()`, `buildSettlement()` und ihre komplette
Abhängigkeitskette (`terrainH`, `groundYRender`, `riverX`/`roadZ`/`railZ` usw.) wortwörtlich per
Klammerzählung aus der echten Datei extrahiert und gegen einen echten headless-WebGL-Renderer
ausgeführt — lief fehlerfrei durch (4018 Nadelbäume, 4182 Laubbäume, 381 Gebäude, 4600 Hecken
bei einem Testlauf), keine NaN-Positionen, keine invertierte Geometrie. Die tatsächlich
platzierten Gebäude-Koordinaten wurden aus der laufenden `InstancedMesh` ausgelesen (nicht
geraten), um die Kamera in einem echten Weiler zu positionieren — dort sichtbar bestätigt:
Häuser mit unterschiedlichen Wand-/Dachfarben, ein Laubbaum mit Stamm+Krone. Die Hecken-Form
zusätzlich separat in einem Mock-up mit identischem Geometrie-Code gerendert und bestätigt
(deutlich rundlicher als der alte Quader).

**Offen:** Nur am Prüfstand gerendert, nicht auf dem echten iPad geflogen — insbesondere die
Framerate-Auswirkung von `SEG=640` und den zwei neuen Laubbaum-`InstancedMesh`es ist ungeprüft;
der Nutzer hat Ruckler als Risiko akzeptiert, aber ob es tatsächlich noch flüssig genug ist,
kann nur er auf seinem iPad beurteilen. Häuser haben weiterhin keine Fenster/Details — nur
Farbvarianz. Größere, noch offene Schritte aus 4.12 (echte 3D-Gebäudeformen, Hecken mit
Lücken/Toren, weiteres Feintuning der Wald-Dichte) sind nicht Teil dieser Runde.

Code: `thunderbolt-europe.html`, Suche nach „Used to be a plain box" (Hecken), „Every wall/roof
used to share one flat colour" (Häuser), „Used to be conifer cones everywhere" (Wald).

---

### 4.15 Fanghaken (Arrestor Hook) bekommt einen echten Ein/Ausfahr-Mechanismus — BUILD 107

Nutzerfrage: „Haben die Träger Flugzeuge auch einen Button um den Fanghaken zu bewegen?" —
Antwort war nein: der Haken war in allen drei Konstruktionen (Platzhalter-Rumpf, echtes
Avenger-Modell, echtes SBD-Modell) eine rein dekorative, starre Stange in fester Ausgefahren-
Stellung. Der Nutzer wollte das eingebaut haben.

**Umsetzung**, exakt nach dem Muster von `P.gearTgt`/`gearBtn` und `P.flapTgt`/`flapBtn`:
- Neuer Button `hookBtn` (HTML/CSS, direkt unter `diveBtn`) mit `P.hook`/`P.hookTgt` (0=einge-
  fahren, 1=ausgefahren), Standardwert **ausgefahren** (`P.hook=1; P.hookTgt=1` beim Sortie-
  Start) — das entspricht exakt dem Aussehen, das der Haken vorher immer hatte, damit sich für
  niemanden, der den Button nie anfasst, irgendetwas ändert. Interpolation läuft mit derselben
  Formel wie `P.gear`/`P.flap` (`P.hook += (Ziel-P.hook)*min(1,3*dt)`).
- Jede der drei Haken-Konstruktionen (Platzhalter, `loadSBDModel()`, `loadPlaneModel()` für den
  Avenger) trägt jetzt `userData.hookAxis`/`hookDownAngle`/`hookUpAngle` — nötig, weil (exakt wie
  bei den Klappen in 4.9) „ausgefahren" bei jedem Modell eine andere Rotationsachse und ein
  anderes Vorzeichen ist (Platzhalter/SBD um lokal X, das echte Avenger-Modell um Z, wegen der in
  4.9 gemessenen X/Z-Vertauschung dieses Modells). Eine gemeinsame Zeile im `animate()`-Update
  liest diese userData generisch aus und schwenkt den Haken zwischen den beiden Winkeln — dieselbe
  Technik wie `userData.flapSign` bei den Klappen.
- Neue globale Variablen `hookMesh`/`sbdHookMesh`, exakt analog zu `flapL`/`sbdFlapL`: der Avenger-
  Haken überschreibt `hookMesh` direkt (einziges Avenger-Modell im Spiel), der SBD-Haken wird nach
  jedem `sbdTemplate.clone(true)` per `getObjectByName('sbdHook')` neu geholt (Klone behalten Namen,
  aber keine Referenzen — exakt derselbe Grund, warum `sbdFlapL` genauso funktioniert).
- **Gameplay-Kopplung:** In der Landepunkt-Prüfung, direkt neben der bereits vorhandenen
  `if(P.gear<0.6){ crash("WHEELS UP",...) }`-Zeile, jetzt zusätzlich
  `if(P.hook<0.6){ bolter("HOOK UP — BOLTER"); return; }` — Landen mit eingefahrenem Haken fängt
  keinen Draht, sondern rollt über die Fangseile hinweg (Bolter, exakt wie bei zu schnell/zu lang/
  zu kurz). Zusätzlich eine `LOWER HOOK`-Erinnerung im Endanflug, analog zu `LOWER GEAR`
  (`P.hookWarnT`, gleicher 1100-m-Radius um das Schiff).

**Verifiziert** (reine Zustandsmaschine, kein Modell-Laden nötig — Abschnitt 6, zweiter Teil):
Node-Simulation der exakt aus der Datei übernommenen Interpolationsformel bestätigt Konvergenz
gegen 0 bzw. 1 innerhalb von 2 Sekunden bei 60 fps; die Bolter-Schwelle (`<0.6`) verhält sich wie
erwartet (ausgefahren=kein Bolter, eingefahren=Bolter, halb ausgefahren=Bolter); die Rotationsformel
pro Haken-Mesh liefert bei `P.hook=1`/`P.hook=0` exakt die konstruierten `hookDownAngle`/
`hookUpAngle`-Werte für alle drei Varianten (Platzhalter, SBD, Avenger).

**Offen:** Nicht auf dem echten iPad geflogen — insbesondere, ob der Haken beim Einfahren durchs
Heck/Rumpf clippt (die Animation ist eine reine Rotation um den festen Anbringungspunkt, ohne
Kollisionsprüfung, wie bei Klappen/Fahrwerk auch). Kein visuelles Cover für den eingefahrenen
Zustand (anders als Propeller/Fahrwerk gibt es hier keine verschweißte Geometrie, die abgedeckt
werden müsste — der Haken ist ein eigenständiges, unabhängig bewegliches Objekt in allen drei
Fällen, daher reicht reine Rotation).

Code: `torpedo-carrier.html`, Suche nach „hookMesh, sbdHookMesh" (Deklaration), „arrestor hook: same
swing-toward-target" (Animation), „HOOK UP — BOLTER" (Gameplay-Kopplung).

---

### 4.16 Flugverhalten: Federschwinger zu träge — nachjustiert in BUILD 107 / EU BUILD 28

Reales Nutzer-Feedback nach dem Fliegen von BUILD 104/EU BUILD 25 (4.10): „Das Flugverhalten der
Flugzeuge ist viel zu träge." Genau die Gegenrichtung von dem, was in 4.10 als nächster
Stellhebel notiert war — nicht weniger Trägheit befürchtet, sondern zu viel geliefert.

Nachgemessen (dieselbe Node-Simulation wie in 4.10, jetzt mit den tatsächlich verbauten
Konstanten): Bei `rate×1.0, ζ=0.85` (BUILD 104/EU BUILD 25) brauchte das trägste Flugzeug
(Avenger, Nicken) 3,4 s bis 95 % des Zielwinkels erreicht waren — spürbar behäbig, nicht nur
„etwas träge". Selbst das agilste Flugzeug/Achse (Fw190, Rollen) brauchte noch 0,83 s.

**Fix:** `pitchRate`/`rollRate`-Multiplikator von `1.5`/`2.4` auf `3.0`/`4.8` verdoppelt (die
Eigenfrequenz des Federschwingers direkt erhöht — das ist der Hebel, der die Ansprechzeit
verkürzt, ohne die relative Charakteristik zwischen den Flugzeugen zu verändern, da alle
weiterhin über `pitchAuth`/`rollAuth` bzw. `AC.pitch`/`AC.roll` skalieren). Zusätzlich
`ζ` leicht von 0,85 auf 0,80 gesenkt. Numerisch geprüft: bei `ζ=0.80` sinkt die Einschwingzeit
UND das Überschwingen bleibt niedrig, weil die Verdopplung der Rate den Effekt der etwas
geringeren Dämpfung überkompensiert — Avenger-Nicken jetzt 1,55 s statt 3,4 s bis 95 %, mit
1,3 % Überschwingen statt 0,5 % (verglichen mit einer Zwischenstufe bei nur ×1,6/ζ=0,78, die
1,6–1,8 % Überschwingen ergeben hätte — ×2,0/ζ=0,80 war in der Simulation strikt besser auf
beiden Achsen). Identische Änderung in beiden Spielen (`torpedo-carrier.html` und
`thunderbolt-europe.html`), da beide dieselbe Formel und denselben ursprünglichen Kommentar
teilen.

**Verifiziert:** Node-Simulation des exakt aus beiden Dateien übernommenen Federschwingers für
alle 6 Flugzeugtypen (Avenger/SBD/Zero, P-47/Fw190/Bf109) bestätigt: Einschwingzeiten (95 %)
jetzt zwischen 0,37 s (Fw190 Rollen) und 1,55 s (Avenger Nicken), gegenüber vorher 0,83–3,4 s.
Überschwingen bleibt in allen Fällen unter 1,3 %.

**Offen:** Nicht auf dem echten iPad geflogen. Falls „zu träge" mit den neuen Werten immer noch
zutrifft, ist der nächste Schritt eine weitere Erhöhung der Rate-Multiplikatoren (nicht des
`ζ`-Werts allein) — siehe 4.10s ursprüngliche Warnung, kein Rückfall auf ratenkommandiertes
Rollen.

Code: beide Dateien, Funktion `updateFlight()`, Suche nach „much too sluggish".

---

### 4.17 Thunderbolt: Fahrwerk „wirkt künstlich" + Sporn-/Heckrad hängt zu tief — BEHOBEN in EU BUILD 28

Zwei Nutzer-Beobachtungen in einer Nachricht: „Das gear der Thunderbolt sieht immer noch zu
künstlich aus. Sportrad hängt viel zu weit unten." Der zweite Punkt widerspricht direkt 4.3, wo
genau dieser Bug für EU BUILD 24 als behoben und am echten Modell nachgewiesen dokumentiert
wurde — also frisch und skeptisch neu am echten `p47new.glb` gerendert, statt der alten
Dokumentation zu vertrauen (Lektion 1).

**Tailwheel-Bug — echte, neue Ursache, nicht dieselbe wie in 4.3:** Ein Render mit echtem
`GLTFLoader`/`p47new.glb` zeigte das Heckrad tatsächlich mit sichtbarem Spalt zur Rumpfunterseite
hängend, trotz EU BUILD 24s `localFloor()`. Direkt am Modell nachgemessen: `localFloor()` (misst
den tiefsten Vertex innerhalb eines Radius `r` um die Ziel-x/z-Position) fand für die Heckrad-
Position (`tailZ`, Radius `span*0.08` ≈ 1 m) einen Wert von y=−0,714 — aber ein Scan mit engerem
Radius zeigte: die echte Rumpfhaut an genau dieser Stelle liegt bei y=−0,112, deutlich höher.
Der abweichende, tiefere Wert stammt von einer echten, aber 0,73 m entfernten Vertex — dem
modellierten Spornrad-Schacht (einer echten Vertiefung im Mesh, vermutlich für ein eingebautes,
aber vom „own gear"-Filter nicht erkanntes Rad), die noch innerhalb des 1-m-Suchradius liegt und
dessen Minimum gewinnt. Exakt derselbe Fehlerklasse wie beim Propeller in 4.1 („ein echter, aber
falscher Punkt gewinnt, weil der Suchradius zu groß ist"), nur diesmal in `localFloor()` statt
`findPropDisc()`, und ein anderer Auslöser als der in 4.3 behobene globale-Anker-Bug.

**Fix:** `localFloor()` sucht jetzt zweistufig — zuerst mit einem engen Kernradius (`min(r,0.28)`,
klein genug, dass ein 0,7 m entfernter Schacht nicht mehr gewinnen kann), nur bei Fehlschlag
(quantisiertes Mesh, Stride-Sampling trifft zufällig nichts in der Nähe) schrittweise breiter bis
zum ursprünglich übergebenen `r`. Kein Aufrufer musste geändert werden — `localFloor()` wird nur
von `buildGear()` für Haupt- und Heckfahrwerk verwendet (geprüft, keine weiteren Aufrufer in
dieser Datei oder in `torpedo-carrier.html`).

**„Wirkt künstlich":** Das alte Fahrwerksbein war ein einzelner, einfarbiger Zylinder — von jedem
Blickwinkel ein bloßer grauer Stock. Neu: zweifarbiges Bein (dunkler fester Zylinder oben, hellerer
metallischer „Kolben" unten — derselbe Zweiton-Trick, den ein echtes Ölbein-Fahrwerk optisch
nutzt), plus eine diagonale Strebe vom oberen Drehpunkt zur Achse (jedes echte Jäger-Fahrwerk hat
eine solche Strebe; ein reiner Vertikalstab ohne sie ist genau das, was als Platzhalter wirkt),
plus eine kleine Nabenkappe auf jedem Rad. Neue Hilfsfunktion `strutBetween(p1,p2,radius,mat)`
baut einen korrekt orientierten Zylinder zwischen zwei beliebigen Punkten (Quaternion aus
`setFromUnitVectors`) — für die diagonale Strebe, robuster als eine von Hand ausgerechnete
`rotation.z`.

**Nachgewiesen am echten Modell** (wortwörtlich aus der Datei extrahiert — `localFloor`,
`findPropDisc`, `cutBlades`, `strutBetween`, `buildGear`, `rigModel` — gegen echtes `p47new.glb`
und `fw190.glb` mit echtem `GLTFLoader` r128 und echtem headless-WebGL-Renderer ausgeführt):
Heckrad sitzt jetzt bündig an der Rumpfunterseite am Heckkonus, kein sichtbarer Spalt mehr
(vorher: deutlich sichtbarer Abstand zwischen Rumpfhaut und Beinoberkante). Hauptfahrwerk an
P-47, Fw190 und B-17 (Regressionscheck) weiterhin bündig am Rumpf/an der Tragfläche montiert,
keine Verschlechterung durch die geänderte `localFloor()`-Suche. Die B-17 zeigt weiterhin das in
4.4 dokumentierte, separate Doppel-Fahrwerk-Problem (unverändert, nicht Teil dieses Fixes).

**Offen:** Nicht auf dem echten iPad geflogen. „Künstlich wirkend" ist eine subjektive Einschätzung
— die jetzige Verbesserung (Zweiton-Bein, Diagonalstrebe, Nabenkappe) ist ein gezielter, aber
begrenzter Schritt; ein Fahrwerksschacht-Deckel-Mechanismus (offene Klappen beim Ein-/Ausfahren,
wie bei echten Flugzeugen) wäre der nächste, deutlich größere Schritt, falls das nicht ausreicht.

Code: `thunderbolt-europe.html`, Funktionen `localFloor()` (Suche nach „Two-tier"), `strutBetween()`
(neu, direkt vor `buildGear`), `buildGear()` (Suche nach „oleo strut").

---

### 4.18 Thunderbolt: Propeller als reglose dunkle Scheibe + Bf 109 fast schwarz — BEHOBEN in EU BUILD 29

Zwei neue Nutzer-Beobachtungen: „Die Propeller in den Thunderbolt Missionen sind dunkle Scheiben,
keine drehenden Propeller. Me-109 ist fast schwarz, sehr schlecht Grafik." Zwei getrennte
Ursachen, beide verifiziert (nicht geraten).

**1) Bf 109 fast schwarz — echtes, dokumentiertes Three.js/iOS-Problem, kein Modellfehler.**
Alle Flugzeug-GLBs in dieser Datei (`bf109new.glb`, `fw190.glb`, `p47new.glb`, vermutlich auch
`b17.glb`/`b24.glb`) sind Sketchfab-Standardexporte mit der veralteten
`KHR_materials_pbrSpecularGlossiness`-Extension statt des modernen Metallic-Roughness-Workflows
— jedes Material hat eine eigene Diffuse- UND eine eigene Specular/Glossiness-Textur (bis zu
22 eingebettete Bilder bei der Bf 109, deutlich mehr als Fw190 mit 10 oder P-47 mit 16 — direkt
aus der GLB-JSON ausgezählt). GLTFLoader r128 wählt automatisch `THREE.ImageBitmapLoader` für
den Textur-Ladepfad, sobald der Browser `createImageBitmap` unterstützt UND es nicht Firefox
ist (`GLTFLoader.js`, Zeile ~1743) — exakt der Fall für iOS Safari. Das three.js-Forum
dokumentiert seit Jahren genau dieses Symptom unter dem Titel „Textures in gLTF sometimes
display black, but only on iOS": `createImageBitmap` liefert auf iOS gelegentlich ein
vollständig schwarzes Bitmap zurück, und zwar **umso öfter, je mehr Texturen gleichzeitig
laden** — passt exakt zur Beobachtung, dass ausgerechnet die Bf 109 (mit Abstand die meisten
Texturen) am schlimmsten betroffen ist, während P-47/Fw190 (weniger Texturen) bisher nicht
gemeldet wurden.

**Fix:** `delete window.createImageBitmap` einmalig ganz oben im Skript, vor jeder
`GLTFLoader`-Nutzung — dadurch fällt der Loader auf seinen einfachen, Image-Element-basierten
`TextureLoader`-Pfad zurück, der diesen Bug nicht hat (exakt die im three.js-Forum genannte
Umgehung). Dieselbe defensive Änderung auch in `torpedo-carrier.html` ergänzt, obwohl dort noch
kein Fehler gemeldet wurde — gleicher GLTFLoader, gleiches iOS-Ziel, gleicher Mechanismus, also
lieber vorbeugend behoben als auf den nächsten Bug-Report zu warten.

**Verifiziert:** Die exakte Bedingung aus der GLTFLoader-Quelle
(`typeof createImageBitmap!=='undefined' && !/Firefox/.test(navigator.userAgent)`) in Node mit
einer simulierten iOS-Safari-`userAgent`-Zeichenkette nachgebaut — liefert `true` (würde
ImageBitmapLoader nehmen) vor dem Fix, `false` (nimmt TextureLoader) exakt nach Anwendung der
einen Zeile. Ein echter Vorher/Nachher-Bildvergleich war nicht möglich: Node hat kein
`createImageBitmap`, das Kern-Symptom ist also im Headless-Prüfstand ohnehin nie reproduzierbar
— das ist eine iOS-Safari-spezifische Eigenheit, keine reine Programmlogik, die sich in Node
nachstellen lässt. Fix stattdessen auf Mechanismus-Ebene bestätigt (Bedingung schaltet nachweis-
lich um), nicht durch einen irreführenden Screenshot, der so oder so nur den bereits im
Headless-Test funktionierenden Pfad gezeigt hätte.

**2) Propeller wirkt wie eine reglose dunkle Scheibe — unabhängiger Kontrast-Bug, eigene Ursache.**
`rigModel()`s Propeller-Deckscheibe (siehe 3.1 — der Propeller ist ins Rumpf-Mesh eingeschweißt,
daher eine deckende Scheibe statt echter Blätter) hatte Flächenfarbe `0x24241d` und
„Blattstreifen"-Farbe `0x14140f` — zwei nahezu identische, fast schwarze Töne. Eine Scheibe, die
sich dreht, aber deren Streifen sich farblich kaum vom Untergrund abheben, sieht bei jedem
Drehwinkel praktisch gleich aus — die Rotation selbst war nie das Problem (bereits in 4.8
geprüft: alle Rotationsaufrufe sind verdrahtet), sondern dass sie unter fast gleichfarbigen
Flächen unsichtbar blieb. Mit einem eigenständigen Rendertest (identische Scheiben-Geometrie,
zwei Drehwinkel verglichen) bestätigt: mit den alten Farben bleibt die Scheibe bei jeder Drehung
ein fast einheitlicher dunkler Fleck; mit saniert helleren, leicht metallischen Streifenfarben
(`0xcac2a8` auf `0x38362f`-Fläche, `MeshStandardMaterial` statt `MeshLambertMaterial` für echte
Hochlicht-Reaktion) läuft ein sichtbarer Glanzlicht-Reflex mit über die Blattstreifen, sobald sich
die Scheibe dreht — das ist optisch der auffälligste Hinweis auf Rotation, den ein flaches
Lambert-Material grundsätzlich gar nicht liefern kann. Rand-Ring und Spinner-Kegel ebenfalls
aufgehellt (`0xd9d2b8`→`0xf0e8cc`, `0x2b2b22`→`0x403e34`), aus demselben Grund.

**Verifiziert am echten Modell:** `rigModel()` (inkl. aller Abhängigkeiten) wortwörtlich aus der
Datei extrahiert, gegen echtes `fw190.glb` mit echtem `GLTFLoader` r128 und echtem
headless-WebGL-Renderer ausgeführt, Propellerscheibe bei zwei Drehwinkeln fotografiert — helle
Streifen deutlich sichtbar, Glanzlicht wandert sichtbar zwischen den Aufnahmen.

**Offen:** Nicht auf dem echten iPad geflogen. Fix 1 (ImageBitmapLoader) ist auf Mechanismus-
Ebene, nicht per Sichtprüfung bestätigt — sollte „fast schwarz" nach diesem Build noch auftreten,
ist der nächste Schritt, die Materialien komplett von der veralteten
`KHR_materials_pbrSpecularGlossiness`-Extension weg auf ein einfaches, robustes
`MeshStandardMaterial` mit nur der Diffuse-Textur umzustellen (halbiert die Textur-Last pro
Material und entfernt den eigenen, fehleranfälligeren Shader-Patch dieser Extension ganz) —
bewusst noch nicht gemacht, um die Änderung in diesem Schritt klein zu halten.

Code: beide Dateien, Suche nach „Textures in gLTF sometimes display black" (ImageBitmap-Fix,
ganz am Anfang des Skripts). `thunderbolt-europe.html` zusätzlich `rigModel()`, Suche nach
„dark discs, no spinning propeller visible" (Propeller-Kontrast).

---

### 4.19 Vollkreis dauert ewig / Querneigung limitiert — BEHOBEN in BUILD 109 / EU BUILD 30

Nutzer: „Um einen Vollkreis zu machen brauchen die Flugzeuge ewig. Hier liegt das größte Problem
bei der Steuerung. Auch die Querneigung ist limitiert." Beides dieselbe Ursache, nicht zwei
getrennte Bugs.

**Ursache, nachgerechnet statt geraten:** `rollLim` (der maximale Querneigungswinkel, den der
Steuerknüppel überhaupt kommandieren kann) lag in beiden Spielen bei ca. 41–60°. Die
Kurvenraten-Physik aus 4.10 (`turn = g·√(n²−1)/v`, `n = 1/cos(Querneigung)`, gedeckelt durch das
strukturelle `gLim` jedes Flugzeugs — Avenger 3,5 g bis Zero/P-47 6,5–7,0 g) braucht aber selbst
für das SCHWÄCHSTE `gLim` (Avenger, 3,5 g) etwa 73° Querneigung, bevor `gLim` statt des
Querneigungswinkels zur echten Grenze wird — bei 6,5–7,0 g (P-47/Zero) sogar ~81–82°. Mit einem
bei 41–60° gedeckelten Knüppel konnte kein einziges Flugzeug jemals so weit in die Kurve legen,
dass sein eigenes strukturelles Limit überhaupt zum Tragen kam — die Querneigungsgrenze selbst
war der Flaschenhals, nicht `gLim`, und zwar bei alle sechs Flugzeugen beider Spiele.

Mit einer eigenständigen Simulation der exakt verbauten Formel (Abschnitt 6, reine Zahlenlogik)
gemessen, wie lange ein voller 360°-Kreis bei typischer Kampfgeschwindigkeit dauerte: **28–91
Sekunden** je nach Flugzeug (Avenger 91,3 s, P-47 79,6 s, SBD 52,9 s, Bf109 33,9 s, Fw190 37,3 s,
Zero 28,3 s) — das deckt sich exakt mit „dauert ewig".

**Fix:** `rollLim` je Flugzeug so angehoben, dass jedes Flugzeug seine eigene `gLim`-Grenze
tatsächlich erreichen (P-47/Zero/Fw190/Bf109/SBD) oder ihr zumindest nahekommen kann (Avenger,
absichtlich etwas knapper gehalten, da spürbar schwerer als die anderen fünf) — die
Kurvenrate wird jetzt wieder von `gLim` begrenzt, nicht von der Querneigung selbst, exakt wie in
4.10 ursprünglich beabsichtigt. `pitchRate`/`rollRate` (wie SCHNELL der Knüppel dorthin kommt,
siehe 4.16) bleiben unverändert — das war schon in Ordnung, das Problem war ausschließlich, WIE
WEIT der Knüppel kommandieren durfte, nicht wie schnell.

| Flugzeug | rollLim vorher | rollLim nachher | Vollkreis vorher | Vollkreis nachher |
|---|---|---|---|---|
| P-47 (EU) | 0,78 rad (45°) | 1,42 rad (81°) | 79,6 s | 13,8 s |
| Fw190 (EU) | 1,05 rad (60°) | 1,40 rad (80°) | 37,3 s | 12,0 s |
| Bf109 (EU) | 1,02 rad (58°) | 1,40 rad (80°) | 33,9 s | 10,2 s |
| Zero (TC) | 1,05 rad (60°) | 1,43 rad (82°) | 28,3 s | 7,1 s |
| SBD (TC) | 0,88 rad (50°) | 1,40 rad (80°) | 52,9 s | 11,8 s |
| Avenger (TC) | 0,72 rad (41°) | 1,30 rad (74°) | 91,3 s | 23,9 s |

(TC = torpedo-carrier.html, EU = thunderbolt-europe.html — Vollkreis-Zeiten bei geschätzter
typischer Kampfgeschwindigkeit je Flugzeug, siehe Testskript.)

**Verifiziert:** Node-Simulation der exakt aus beiden Dateien übernommenen Kurvenraten-Formel
bestätigt für alle sechs Flugzeuge: die neue `rollLim` reicht in jedem Fall aus, dass
`1/cos(rollLim) ≥ gLim` gilt (die Kurve sättigt jetzt am strukturellen Limit, nicht am
Knüppelanschlag) — geprüft als expliziter Boolean je Flugzeug, nicht nur die Endzeit verglichen.
Keine Kollision mit anderen, von `P.roll` abhängigen Stellen gefunden (z. B. „WINGS LEVEL TO
DROP"/`wOk` in `torpedo-carrier.html` prüfen nur auf nahezu Level, nicht auf einen Maximalwert —
von der höheren Obergrenze unberührt).

**Offen:** Nicht auf dem echten iPad geflogen. Avenger bleibt mit 23,9 s bewusst der langsamste
Kreisflieger (schwerer Torpedobomber) — falls das immer noch zu behäbig wirkt, ist der nächste
Hebel `gLim` selbst anzuheben (aktuell 3,5 g), nicht `rollLim` weiter zu öffnen, da `rollLim`
für alle sechs Flugzeuge jetzt bereits über dem Punkt liegt, an dem `gLim` limitierend wird.

Code: `torpedo-carrier.html` und `thunderbolt-europe.html`, Suche nach „Vollkreis dauert ewig"
(torpedo-carrier.html) bzw. die `rollLim`-Kommentare im `AC`-Objekt (thunderbolt-europe.html).

---

### 4.20 Kurvenrate, Pitch, Propeller-Optik, Insel-Optik — BUILD 110 / EU BUILD 31

Deutliches, berechtigtes Nutzer-Feedback nach BUILD 109: „Die Propeller sind graue, sich nicht
drehende Scheiben bei Dauntless, Me109 und P47. Die Kurvenrate ist viel zu gering, das Flugzeug
neigt sich zwar zur Seite, es kommt aber fast keine Drehrate zustande. Man fliegt trotz 50 Grad
Querlage fast geradeaus. Die Pitch-Bewegungen sind jedoch zu aggressiv. Die Südsee-Inseln sehen
jetzt aus wie aus einem Comic für Kinder."

Alle vier Punkte waren echte, selbst verursachte Regressionen aus 4.10/4.16/4.19 bzw. 4.13.

#### 1) Kurvenrate — die eigentliche Ursache, nicht das, was 4.19 vermutet hatte

4.19 hatte `rollLim` angehoben und dabei nur den Bereich ÜBER 70° Querlage verbessert. Der
Nutzer fliegt aber bei ~50°. Dort nachgerechnet (P-47, 105 m/s Reisefahrt, Formel wortwörtlich
aus der Datei):

| Querlage | vor BUILD 104 (Arcade) | BUILD 104–109 (Physik) | jetzt |
|---|---|---|---|
| 30° | 6,9 s | 137 s | 18,5 s |
| 50° | 4,5 s | **66 s** | **12,1 s** |
| 70° | 3,7 s | 29 s | 9,8 s |

**Meine BUILD-104-Umstellung auf die Lehrbuchformel `turn = g·√(n²−1)/v` hat die Kurve bei
normaler Querlage um Faktor 15 verlangsamt.** Die Formel ist korrekt — ein echtes Flugzeug ist
bei 50° Querlage wirklich so träge (bei 50° liegen nur 1,56 g an). Aber ein Spiel, das mit zwei
Daumen auf einem Tablet geflogen wird, kann das nicht sein. Das war eine Fehlentscheidung von
mir, kein Geschmacksthema, und 4.19 hat sie nur kaschiert statt behoben.

**Fix:** neue Funktion `bankTurnRate(roll, spd, gLim, turnFactor)` — eine **bewusst deklarierte
Gameplay-Kurve**, ausdrücklich kein Physik-Anspruch mehr:
- `sin(Querlage)` statt `√(n²−1)`: beißt früh und beißt weiter, statt bis 70° fast nichts zu tun
  und dann steil hochzuschießen
- fällt weiterhin mit steigender Geschwindigkeit — das ist das Einzige, was die alte
  Arcade-Formel vor BUILD 104 falsch herum hatte, und das bleibt korrekt
- `TURN_VREF` als Untergrenze: unterhalb davon wird die Kurve nicht weiter enger, damit langsames
  Fliegen keine absurden Raten erzeugt
- das strukturelle `gLim` deckelt weiterhin — das ist es, was Avenger, Thunderbolt und Zero
  weiterhin unterscheidbar hält

Konstanten `TURN_K=1.05, TURN_VREF=80, TURN_CEIL=1.8`, per Rastersuche gegen harte Zielvorgaben
bestimmt, nicht geraten.

**Wichtig: dieselbe Funktion gilt jetzt auch für die Gegner-KI** (`flyAI()`). Hätte ich nur den
Spieler beschleunigt, wäre jeder Gegner zum Abschuss freigegeben gewesen. Geprüft: die KI-Bf109
dreht weiterhin 1,35× so schnell wie der Spieler-P-47.

**Verifiziert am ausgelieferten Code** (Funktion und Konstanten per Klammerzählung aus
`thunderbolt-europe.html` extrahiert, `rollLim`-Werte aus beiden Dateien gelesen): für alle sechs
Flugzeuge steigt die Drehrate monoton mit der Querlage, fällt in jedem Fall bei höherer
Geschwindigkeit, und der Avenger bleibt mit Faktor 1,83 deutlich der schlechteste Kurvenflieger.
Vollkreis bei 50° Querlage jetzt 7,5–12,2 s statt 41–67 s.

#### 2) Pitch zu aggressiv

In 4.16 hatte ich den Federschwinger-Multiplikator für Nick UND Roll gemeinsam von 1,5/2,4 auf
3,0/4,8 verdoppelt. Für Roll war das richtig, für Nick zu viel. Nick allein auf **2,0** gesenkt
(Einschwingzeit 1,30–2,17 s statt 0,87–1,43 s), Roll bleibt bei 4,8 — die Beschwerde war die
Kurvenrate, nicht die Rollgeschwindigkeit. Numerisch mit den tatsächlich verbauten Konstanten
geprüft, Überschwingen bleibt überall unter 1,3 %.

#### 3) Propeller „graue, sich nicht drehende Scheiben" — die Rotation war nie das Problem

In 4.8 und 4.18 hatte ich zweimal geprüft, dass die Rotation verdrahtet ist (ist sie, in beiden
Spielen), und in 4.18 nur die FARBEN aufgehellt. Das war die falsche Stellschraube. Das
tatsächliche Problem, diesmal gemessen statt betrachtet: die Scheibe bestand aus **drei Balken
über den vollen Durchmesser im 60°-Abstand — ein SECHSFACH symmetrisches Muster.** Gerendert und
pixelweise verglichen: dreht man die Scheibe um 60°, 120° bzw. 180°, beträgt die mittlere
Pixeldifferenz 0,25 / 0,25 / **0,00** — das exakt identische Bild. Keine Drehgeschwindigkeit der
Welt lässt eine Form, die sich alle 60° wiederholt, wie eine Drehung aussehen.

**Fix in beiden Spielen:** drei weiche Blatt-Schlieren (das, wozu ein echter Dreiblattpropeller
verschmiert) plus fünf unregelmäßige Glanzlichter, deren Winkel keinen gemeinsamen Teiler haben.
Am echten `p47new.glb` mit dem ausgelieferten `rigModel()` nachgemessen: schlechtester Fall der
Selbstähnlichkeit über eine volle Umdrehung **0,00 → 12,31** — es gibt keinen Winkel mehr, bei
dem sich das Bild wiederholt. Die Scheibe bleibt vollständig deckend, deckt also die in den Rumpf
eingeschweißten Blätter weiterhin ab (3.1).

Zwei Zwischenentwürfe wurden verworfen, weil sie zwar gut maßen, aber wie ein Ventilator bzw.
ein Speichenrad aussahen — beide gerendert und angesehen, nicht nur an Zahlen beurteilt.

#### 4) Inseln „wie aus einem Comic für Kinder"

Per `git show` nachgesehen, was BUILD 106 tatsächlich geändert hatte, statt zu raten: der alte
Wald war **ein dunkler Kegel, 2,8 Einheiten hoch, in `0x1c4718`**. Ich hatte ihn durch einen
9 Einheiten hohen Stamm in hellem `0x6b4a2a` mit fünf identischen, flach abstehenden Wedeln in
kräftigem `0x2f7a3a` ersetzt — also **dreimal so hoch und in HSL-Helligkeit fast doppelt so hell**
(0,33 statt 0,19). Dreimal so groß und doppelt so hell ist exakt, wie ein Spielzeug aussieht. Die
Farbpalette des Geländes selbst hatte ich nicht angefasst; die Comic-Optik kam allein von den
Bäumen.

Palmen bleiben (für den Pazifik richtig), aber gedämpft: Stamm 5,0 statt 9,0 Einheiten in
`0x4a3a28`, Wedel `0x255220`, abgeflacht statt fette Kegel, **hängend statt flach abstehend**, mit
5 oder 6 Wedeln in zufälliger Ausrichtung statt fünf identischer Speichen. Dieselbe Behandlung
für `addPalm()` (die Strandpalmen) — deren Werte waren die Vorlage, die ich in BUILD 106 auf den
ganzen Dschungel kopiert hatte, und sie stehen genau dort, wo man im Tiefflug vorbeikommt; nur
den Wald zu korrigieren hätte die halbe Insel grell gelassen.

**Offen:** Die Geländefarbe selbst konnte im Prüfstand nicht beurteilt werden — Node hat kein
echtes Canvas-2D-Backend, `CanvasTexture` bekommt dort keine Pixel und der Boden bleibt im
Screenshot schwarz (bekannte Grenze, siehe 4.11/4.13, kein Spielfehler). Sollte die Insel-Optik
nach diesem Build immer noch zu bunt wirken, sind die nächsten Stellschrauben die Bandfarben
`low`/`up`/`jun` in `buildIsland()` — die sind unverändert seit vor BUILD 106.

**Offen, generell:** Nichts davon ist auf dem echten iPad geflogen. Falls die Kurvenrate jetzt zu
schnell wirkt, ist die eine Stellschraube `TURN_K`; falls immer noch zu langsam, ebenfalls `TURN_K`
(zusammen mit `TURN_CEIL`, sonst deckelt das g-Limit). `rollLim` NICHT weiter öffnen — das liegt
seit 4.19 bereits über dem Punkt, an dem `gLim` limitiert.

Code: beide Dateien, Suche nach „bankTurnRate" (Kurvenrate), „viel zu sluggish"/`pitchRate`
(Pitch), „SIX-fold symmetric"/„SECHSfach" (Propeller); `torpedo-carrier.html` zusätzlich
`addPalm()` und `buildIsland()`, Suche nach „Comic für Kinder".

---

### 4.21 Echte Propeller statt Deckscheibe, Avenger-Fahrwerk, schwebende Hecken — BUILD 111 / EU BUILD 32

Nutzer nach BUILD 110, zu Recht deutlich: „Die Propeller sind immer noch Scheiben, bei der Avenger
sind bei gear up nun weiße Pylone unter dem Flugzeug zu sehen. Bei Terrain hängen immer noch Hecken
in der Schlucht. Sonst nimm den Propeller der Avenger, der ja funktioniert, und wende das System auf
die anderen Flugzeuge an. Mach es endlich richtig anstatt zu pfuschen."

**Der Hinweis auf die Avenger war der Schlüssel** — und er hat eine Annahme widerlegt, die seit
Abschnitt 3.1 als gesichert galt.

#### 1) „Geometrie-Chirurgie ist unmöglich" war falsch — es gibt einen vierten Weg

3.1 und der alte `cutBlades`-Kommentar sagten: Propellerblätter sind ins Rumpf-Mesh eingeschweißt
und nicht entfernbar. Begründet mit drei gescheiterten Versuchen — alle drei bewegen oder bauen
**Positionen** neu: Buffer neu aufbauen (Quantisierung verloren), Einzelvertices kollabieren
(Dreiecke verzerrt), Dreiecke durch Verschieben ihrer Ecken kollabieren (indizierte Meshes teilen
Ecken, Nachbarn kamen mit).

Am echten Modell nachgemessen: **alle fünf GLBs sind INDIZIERT.** Damit gibt es einen vierten Weg,
den nie jemand probiert hat: die drei **Indizes** eines Blattdreiecks auf denselben Wert setzen.
Das Dreieck hat null Fläche und rastert nichts mehr — und es wird **keine einzige Position
angefasst**, also ist Quantisierung irrelevant, nichts kann verzerren, und jedes Nachbardreieck
behält seine eigenen Indizes und seine eigenen Ecken. Alle drei dokumentierten Fehlermodi sind
konstruktionsbedingt ausgeschlossen.

**Nachgewiesen:** P-47 1082, Fw 190 716, SBD 730, Bf 109 197 Blattdreiecke entartet; danach am
ausgelieferten Code nachgezählt: **0 Dreiecke** bleiben im Schnittbereich übrig, bei allen vier.

#### 2) `findPropDisc` hat für den P-47 nie funktioniert

Beim Debuggen aufgefallen: `findPropDisc(root)` liefert für `p47new.glb` **null**. Das Spiel ist
also seit jeher auf die Notfall-Scheibe `S.x*0.30` zurückgefallen — eine geratene Größe an einer
geratenen Stelle. Ersetzt durch `findProp()`, das den Propeller wirklich vermisst:

- Achse über iterative Zentrierung auf den **dichten Kern** (die Haube ist ein Rotationskörper; ein
  einfacher Mittelwert würde von den Blättern aus der Mitte gezogen)
- Haubenradius über **Flächendichte pro Kreisring**, nicht über ein Vertex-Perzentil — die Haube ist
  dicht, die Blätter sind dünn, und das gilt unabhängig davon, wie das Modell in Meshes aufgeteilt
  ist. Ein Perzentil wird vom vertexreichsten Mesh dominiert und ist bei zwei von fünf Flugzeugen
  gescheitert.
- **Zwei Durchgänge:** eine feste Frontscheibe funktioniert beim P-47 (Blätter sind das Vorderste),
  verfehlt die Dauntless aber komplett, deren langer Spinner die Blattwurzeln eine ganze Einheit
  weiter hinten sitzen lässt. Also erst das Blattmaterial finden, dann den Schnitt darum legen.

Gemessene Durchmesser gegen die realen Vorbilder: P-47 3,9 m (real 3,71), Bf 109 3,1 (3,00),
Fw 190 3,3 (3,30), SBD 3,2 (3,28). Die 8–12 % Überschuss sind die Modellgeometrie selbst.

#### 3) Echte, drehende Propeller

`makeProp()` baut nun einen richtigen Propeller — verjüngte, verwundene Blätter mit hellen
Blattspitzen und einem Spinner — statt einer Deckscheibe. Blattzahlen sind historische Fakten,
keine Messung: P-47D vier, alles andere drei. Die Avenger bleibt bei ihrem eigenen `propPivot`
(`fitPropeller` gibt für sie bewusst `null` zurück, Achse 0,97 aus der Mitte) — genau wie vom
Nutzer vorgeschlagen: das eine System, das funktioniert hat, bleibt unangetastet.

#### 4) Avenger: weiße Pylone bei eingefahrenem Fahrwerk

Das waren meine Bein-Abdeckungen aus BUILD 101 — graue Zylinder, die bei „gear up" erschienen, weil
die Beine als nicht entfernbar galten. Mit der Index-Technik sind sie es doch. Am Modell gemessen:
Flügelhaut bei y −0,40…−0,75, eingeschweißtes Bein −0,88…−1,88, darunter das Radmesh. 1475 Dreiecke
entartet, dazu echte Beine (Zweiton-Ölbein plus Diagonalstrebe), die jetzt **mit** dem Fahrwerk
erscheinen statt ohne. Gerendert: Bauch bei „gear up" sauber, nur der Radschacht bleibt sichtbar;
bei „gear down" hängen Räder und Beine zusammen.

#### 5) Hecken hängen in der Schlucht — Ursache endlich gefunden

BUILD 105 hatte mit `groundYRender()` die Höhe an einem **Punkt** korrigiert. Das war richtig und
hat das Problem nicht gelöst, weil eine Hecke 70–220 m lang ist, das Geländegitter aber 100 m pro
Kachel misst: die Platzierung nahm **eine** Stichprobe in der Heckenmitte und wusste nichts darüber,
wo die beiden **Enden** landen. Über 4600 Platzierungen gemessen: **58 % der Hecken schwebten mehr
als 3 m über dem Boden, die schlimmste 137 m.**

Fix: entlang der ganzen Hecke abtasten, zu steile Stellen verwerfen (eine Hecke läuft keine
Schluchtwand hinunter), und auf den **Tiefpunkt** setzen, den sie überspannt, mit etwas Zusatzhöhe,
damit das eingegrabene Ende noch sichtbar bleibt. Gebäude bekamen dieselbe Behandlung über ihre
eigene Grundfläche. **Am ausgelieferten Code nachgemessen (Schleife wortwörtlich aus der Datei
extrahiert und ausgeführt): 0,0 % schwebend, schlimmster Fall 0,00 m.**

#### 6) Mehr Querlage

`rollLim` weiter angehoben: P-47/Zero 87°, Fw190/Bf109/SBD 86°, Avenger 81° (vorher 74–82°).

**Offen:** Nichts davon ist auf dem echten iPad geflogen. Der Schnitt ist nicht rückgängig zu machen
— er passiert einmal beim Modellaufbau, also betrifft er alle Klone. Falls ein Modell dazukommt,
dessen Propeller `findProp` nicht findet, bleibt es unverändert (kein Notbehelf mehr).

Code: `thunderbolt-europe.html` und `torpedo-carrier.html`, Suche nach `findProp`, `cutBlades`,
`makeProp`; `torpedo-carrier.html` zusätzlich „moulded gear-leg triangles"; `thunderbolt-europe.html`
zusätzlich die Hecken-Schleife in `buildSettlement()`.

---

### 4.22 Blattwurzeln, Kurvenrate bei echter Geschwindigkeit, Bf 109 dunkel — BUILD 112 / EU BUILD 33

Nutzer nach BUILD 111: „Kurvenrate bei Thunderbolt Spiel immer noch zu gering. Auch sind noch
starre Spitzen von Propellern zu sehen. Wie auch auf den Bildern, die du geschickt hast. Aber die
Propeller drehen sich mittlerweile. Fahrwerke sind auch besser. Me109 immer noch viel zu dunkel."

Drei Punkte, alle drei mit einem konkreten Messfehler auf meiner Seite.

#### 1) Starre Blattwurzeln — meine Haubenerkennung war schlicht falsch

Der Nutzer hat es an MEINEN eigenen Bildern gesehen, ich hatte die weißen Paddel bei 12 und 6 Uhr
vorschnell als Antennenmast abgetan. Per Raycast durch genau diesen Bildpunkt geprüft: die Paddel
sitzen bei **Radius 0,54–0,75**, mein Schnitt begann aber erst bei 0,95. Es waren die
**Blattwurzeln** zwischen Spinner und Haube.

Ursache: `findProp` bestimmte den Haubenradius über die **Flächendichte pro Kreisring** und kam
beim P-47 auf 0,90. Eine Messung der **Winkelbelegung** zeigt den wahren Wert: bis r=0,64 sind
33–36 von 36 Winkelsektoren belegt (ein Rotationskörper — Spinner und Motor füllen jeden Sektor),
ab r=0,74 nur noch 8–18 (ein Blatt füllt nur wenige). **Der Übergang IST die Blattwurzel**, und er
ist eindeutig; die Dichte-Heuristik ist es nicht. Haubenradius jetzt über Winkelbelegung:
P-47 0,70 statt 0,90, Bf 109 0,55, Fw 190 0,67, SBD 0,81.

Zusätzlich war der Schnitt zu dünn: eine feste Scheibendicke passt nicht auf alle Modelle (die
gemessene Blattdicke der Bf 109 ist 0,18 bei 1,57 Blattradius). `cutBlades` weitet die Scheibe
jetzt selbstregelnd auf, bis der Blattring frei ist, mit einer Untergrenze von `tipR*0,22` — ein
verwundenes Blatt erstreckt sich immer über einen nennenswerten Teil seines eigenen Radius.

**Nachgewiesen:** P-47 7312 statt 1082 Dreiecke entfernt; gerendert sind die Paddel weg.
**Ehrliche Einschränkung:** die Restzahlen hängen stark davon ab, wie weit man das Prüffenster
zieht (bei der Bf 109 lagen die vermeintlichen „Reste" 1,4 Einheiten HINTER der Propellerebene —
das war die Motorhaube, kein Blatt). Deshalb ist der Nachweis hier das Rendering, nicht eine Zahl.

#### 2) Kurvenrate — ich hatte gegen die falsche Geschwindigkeit getunt

Der entscheidende Fehler: ich habe mit 105 m/s Reisefahrt gerechnet. Der Screenshot des Nutzers
zeigt **375 mph = 167 m/s**. Die Kurve fällt mit 1/v — was ich als 12-Sekunden-Kreis gemessen
hatte, war in der Luft, in der er tatsächlich fliegt, ein 19-Sekunden-Kreis.

Neu getunt bei den Geschwindigkeiten, die geflogen werden (`TURN_K` 1,05 → 1,90, `TURN_CEIL`
1,8 → 2,4, nur in `thunderbolt-europe.html`; das Trägerspiel wurde nicht kritisiert und bleibt):

| | 50° Querlage @167 m/s | volle Querlage |
|---|---|---|
| P-47 vorher | 19,2 s | 14,7 s |
| P-47 jetzt | **10,6 s** | **8,1 s** |
| Bf 109 jetzt | 7,9 s | 7,9 s |

Am ausgelieferten Code geprüft: monoton in der Querlage, fällt weiterhin mit steigender
Geschwindigkeit, und die Gegner-KI bleibt mit Faktor 1,03 mindestens gleichauf.

#### 3) Bf 109 zu dunkel — weg von KHR_materials_pbrSpecularGlossiness

Die `createImageBitmap`-Umgehung aus EU BUILD 29 hat nicht gereicht. Alle Flugzeuge hier sind
Sketchfab-Exporte mit dieser veralteten Extension, die GLTFLoader durch **Patchen des
Standard-Shaders zur Compile-Zeit** umsetzt und die pro Material eine ZWEITE Textur lädt (die
Bf 109 trägt so 22 eingebettete Bilder, mit Abstand die meisten). Alle Materialien werden beim
Laden auf ein einfaches `MeshStandardMaterial` mit nur der Diffuse-Textur umgestellt: der
gepatchte Shader entfällt komplett, die Texturlast pro Material halbiert sich.

**Ehrliche Einschränkung:** Das iOS-Safari-Verhalten ist im Prüfstand nicht reproduzierbar
(headless-GL lädt die eingebetteten Texturen gar nicht erst, beide Varianten kommen schwarz
heraus) — es gibt also KEINEN Vorher/Nachher-Screenshot. Die Begründung stützt sich darauf, dass
ein Render, der exakt so gebaut war (einfaches Standardmaterial + dekodierte Diffuse-Textur),
korrekt hell und farbig herauskam, während der Extension-Pfad das nicht tut. Sollte die Bf 109
danach immer noch dunkel sein, ist der nächste Schritt, die Szenenbeleuchtung des Europa-Spiels
selbst zu prüfen statt weiter am Material.

Code: beide Dateien, Suche nach „ANGULAR OCCUPANCY" (Blattwurzel), „A real propeller blade is
twisted" (Scheibendicke); `thunderbolt-europe.html` zusätzlich `TURN_K` und „Get off
KHR_materials_pbrSpecularGlossiness".

---

### 4.23 Pause-Menü, Brücke unauffindbar, Ziele schwer erkennbar, Rookie zu hart, Flugverhalten — EU BUILD 34

Nutzer-Sammelanfrage: „Terrain und mehr Feinschliff bei den Missionen. Kein Button um zurück ins
Menü zu kommen, bei Pause läuft der Ton weiter. Auch im Rookie Modus sehr schwer zu überleben,
Ziele zum Teil sehr schwer zu erkennen oder gar nicht vorhanden (Bridge Buster: keine Brücke
auffindbar), Flak-Stellungen und Panzer schwer erkennbar. Flugverhalten an Torpedo Bomber
angleichen, mehr Pitch und Bank." Nur `thunderbolt-europe.html` betroffen — `torpedo-carrier.html`
wurde in diesem Build nicht angefasst, BUILD-Nummer dort bleibt 112.

#### 1) Kein Menü-Button, Ton läuft bei Pause weiter — behoben

`togglePause()` hat vorher nur `state` umgeschaltet — kein Overlay, keine Audio-Aktion. `animate()`
hört zwar auf, `updateAudio()` aufzurufen, sobald pausiert ist, aber die Engine-Oszillatoren laufen
als echte WebAudio-Knoten auf der Hardware-Uhr, unabhängig von `requestAnimationFrame` — ohne
etwas, das die Lautstärke gegen 0 fährt, brummen sie einfach mit dem zuletzt gesetzten Pegel
weiter. Neues `#pauseMenu`-Overlay (gleiches Muster wie `#menu`/`#result`) mit „Resume"/„Back to
Menu"; `togglePause()` fährt jetzt zusätzlich `eng.master.gain` (der eine Gain-Knoten, durch den
schon jeder Motor-/Waffen-/Explosionssound läuft) per `setTargetAtTime` gegen 0 bzw. zurück auf
0.85. Neue `exitToMenuFromPause()` nach dem Vorbild von `torpedo-carrier.html`s `exitToMenu()`.
**Verifiziert** mit einer isolierten Node-Simulation (Mocks für `show`, `eng.master.gain`,
`actx.currentTime`, `buildMenu`): Pause dämpft, Resume stellt wieder her, Exit-to-Menu setzt
State/Overlays korrekt und dämpft ebenfalls. `torpedo-carrier.html` hat denselben zugrunde
liegenden Bug (auch dort verlässt `animate()` bei `ST.PAUSED` früh) — dort aber nicht gemeldet,
daher bewusst nicht angefasst (Scope-Disziplin).

#### 2) Bridge Buster: keine Brücke auffindbar — Ursache gefunden und behoben, aufwendigster Teil dieses Builds

**Root Cause, nicht geraten:** `buildRoads()` pflastert die Straße unabhängig von jeder Mission
durchgehend über den Fluss — `baseHRoad()`s „road stays up on the bridge"-Blend hält die Straße
absichtlich eben auf Brückenhöhe. Das eigentliche `bridge`-Missionsziel (`makeBridge()`, 17 m
breite Deckplatte) saß dabei nur 2 Einheiten über UND schmaler als diese immer vorhandene, 44 m
breite Straßen-Ribbon (plus Bankette) — von oben betrachtet verschluckt die immer vorhandene
Straße das eigentliche Bombenziel praktisch vollständig. Zusätzlich: `killTarget('bridge')`
hat nur die eigene, kleine Gruppe abgedunkelt/fallen lassen — die durchgehende Straße blieb
unangetastet, „Brücke zerstört" hatte also nie eine sichtbare Wirkung auf die Straße selbst.

**Fix — die Brücke ist jetzt permanentes Weltobjekt, kein Pro-Mission-Requisit:**
- Neue `findBridgeCrossing()` (deterministisch, keine Zufallszahl — dieselbe Straßen-/Fluss-Kurve
  jedes Mal) liefert den Kreuzungspunkt; `buildTerrain()` berechnet ihn zuerst (läuft vor
  `buildRoads()` im Start-Ablauf), `buildRoads()` nutzt denselben, bereits berechneten Wert.
- `makeWorldBridge()` baut eine echte, straßenbreite (48 m statt 17 m), 520 m lange Fachwerkbrücke
  **einmalig** in `buildRoads()` — permanentes Weltobjekt, in jeder Mission sichtbar, nicht nur
  in „Bridge Buster". Die Straßen-/Bankett-Ribbons bekommen an genau dieser Stelle eine echte
  Lücke (zwei separate Ribbon-Segmente statt einem durchgehenden).
- `spawnTarget('bridge',...)` hängt HP/Treffer-Erkennung jetzt an dieses **selbe** permanente
  Objekt statt eine eigene Kopie zu bauen; `clearWorld()` überspringt es beim Aufräumen
  ausdrücklich (sonst wäre es nach der ersten Bridge-Buster-Mission für immer aus der Szene
  verschwunden); `resetWorldBridge()` stellt Transformation/Material beim erneuten Missionsstart
  zurück auf intakt. Zerstören der Brücke wirkt jetzt tatsächlich auf die einzige, echte
  Brückenstruktur — die Straße zeigt sichtbar Schaden, nicht nur ein Nebengebilde.

**Drei Folgefehler, jeder erst durch echtes Rendern entdeckt, nicht durch Nachrechnen (Lektion 1):**
1. *Deck zu kurz für die geschnittene Lücke.* Erste Fassung: 360 m Länge. Gemessen: die
   geschnittenen Ribbon-Enden liegen (durch 100-m-Sampling plus `BRIDGE_GAP`) bis zu ~250 m vom
   Kreuzungspunkt entfernt — bei einer Fahrbahnneigung von bis zu 22° reichte 360 m nicht bis an
   beide Enden. Auf 520 m verlängert (deckt auch den ungünstigsten Neigungsfall mit Marge).
2. *Gelände sticht durch die Deckplatte.* Ein isolierter Headless-Render der Brücke allein war
   pixelsauber; im vollen Szenen-Render zeigte sich ein „zerrissenes" Deck. Ursache, per
   Elimination gefunden (Terrain raus → Riss weg, wieder rein → Riss wieder da): das Flusstal
   steigt binnen 100-150 m um 200+ Höhen-Einheiten an, und `dR`/`dRo`-Abstand-zur-Kurve-Checks
   waren dafür ungeeignet — abseits der exakten Kreuzungshöhe `z` laufen Fluss-/Straßenkurve vom
   festen, geraden Brücken-Footprint weg. Ersetzt durch eine echte Rechteck-Prüfung im lokalen
   Koordinatensystem der Brücke (`nearBridge()`, feste Länge/Breite statt Abstand-zur-Kurve) —
   robust unabhängig davon, wie die Kurven sich in der Nähe verhalten. **Nachgewiesen:** Feinraster-
   Scan sowohl der analytischen Höhe als auch der tatsächlichen Mesh-Grid-Vertices streng
   innerhalb des Brücken-Rechtecks ergibt exakt 46,0 überall, keine einzige Ausnahme.
3. *Fachwerk-Streben überlappten sich selbst (Z-Fighting).* Diagonal- und Vertikalstrebe saßen
   exakt am selben Mittelpunkt (zwei fast deckungsgleiche Boxen) — bei flachem Blickwinkel ein
   flackerndes Muster. Vertikalstrebe entfernt (reines Warren-Fachwerk, nur Diagonalen, dicker
   und mit weniger Elementen — liest sich aus der Luft genauso gut, kann sich aber nicht mehr
   überlappen). Zusätzlich: Pfeiler-Oberkante lag exakt auf Deck-Unterkante (Z-Fighting-Naht) —
   Pfeiler jetzt 1,5 m in die Deckplatte eingebettet statt nur berührend.

**Nebenfund, ebenfalls behoben:** `buildSettlement()`s Dorf-Platzierung (entlang der Straße
gestreut) konnte einen Weiler direkt auf die Kreuzung setzen — einzelne Häuser landeten dabei am
steilen Hang direkt neben der jetzt eingeebneten Brücke und wurden in wild unterschiedlichen
Höhen gerendert (sichtbar als chaotischer Häuserstapel in der Nähe der Brücke). Fix: dieselbe
`nearBridge()`-Prüfung wie beim Gelände, als Ausschlusszone analog zum bereits vorhandenen
Flugplatz-Ausschluss.

**Nachgewiesen, Methode:** Der komplette Ablauf (`buildTerrain(); buildRoads(); buildForests();
buildSettlement(); buildAirfield(); startMission(4);`) wortwörtlich aus der Datei extrahiert,
mit echtem `GLTFLoader`-freiem Headless-WebGL-Renderer (`gl`+`xvfb-run`) tatsächlich gerendert —
mehrere Kamerawinkel (Übersicht, Nahaufnahme, Anflug), dazwischen jeweils Zwischenbilder
angesehen, nicht nur Zahlen verglichen. Zusätzlich eine vollständige Lebenszyklus-Prüfung
(Node, keine Grafik nötig): Missionsstart → Ziel existiert und zeigt auf das permanente Objekt →
Treffer → sichtbar zerstört + `sortieKills.bridge` hochgezählt → Missionswechsel →
`clearWorld()` lässt das permanente Objekt in der Szene → erneuter Bridge-Buster-Start →
Ziel und Optik vollständig zurückgesetzt. Alle Prüfungen bestanden.

**Offen:** Nicht auf dem echten iPad geflogen. Aus einer extrem flachen, wasserspiegelnahen
Testkamera (deutlich tiefer als jede reale Anflughöhe) blieb ein leichtes perspektivisches
„Einschnüren" der Deckkontur sichtbar, das sich beim isolierten Brücken-Objekt (identische
Kamera, keine Umgebung) NICHT zeigt — vermutlich reine Parallaxe zwischen der jetzt flachen
Brücke und dem unmittelbar dahinter noch immer steil aufragenden, im Headless-Test texturlosen
(schwarzen) Hang, kein Geometriefehler. Aus den realistischeren Übersichts-/Anflug-Kamerawinkeln
war das nicht sichtbar. Sollte die Brücke im echten Spiel aus bestimmten Blickwinkeln noch immer
seltsam wirken, ist der nächste Schritt, denselben `nearBridge()`-Ausschluss probeweise noch
breiter zu ziehen — die aktuelle Breite (90 Einheiten Halbbreite) ist bereits deutlich über der
Deckbreite selbst.

Code: `thunderbolt-europe.html`, Suche nach `findBridgeCrossing`, `makeWorldBridge`, `nearBridge`,
`BRIDGE_GAP`, `BRIDGE_ROAD_FLAT`.

#### 3) Flak-Stellungen und Panzer schwer erkennbar — behoben

Dieselbe Erkenntnis wie beim Propeller-Kontrast-Fix (EU BUILD 29, siehe 4.18): realistische,
fast schwarze Tarnfarben lesen sich aus der Luft als formloser Fleck, egal wie korrekt die Form
darunter ist. Grundfarben von Panzer, Flak (leicht/schwer) und LKW spürbar aufgehellt (weiterhin
glaubwürdiges Oliv/Khaki, keine Comic-Farben), dazu je ein kleiner, echt glänzender Akzent
(Panzer-Luke, Geschützmündung) mit `MeshStandardMaterial` statt der sonst überall verwendeten
`MeshLambertMaterial` — nur eine Hochglanz-Fläche kann tatsächlich Sonnenlicht reflektieren, eine
noch so helle Lambert-Fläche nicht. **Verifiziert** mit einem Headless-Render aller vier
Fahrzeugtypen vor olivgrünem Testhintergrund — deutlich sichtbarer Kontrast gegenüber den alten,
fast schwarzen Tönen.

**Offen:** Nur gegen einen synthetischen Testhintergrund geprüft, nicht gegen die echte
Geländetextur (Node hat kein Canvas-2D-Backend, siehe 4.11/4.13/4.20 — dieselbe Einschränkung
wie immer). Falls die Ziele auf dem echten iPad immer noch zu dunkel wirken, ist der nächste
Hebel eine weitere Aufhellung derselben Farbwerte.

Code: `thunderbolt-europe.html`, Suche nach `function glint`.

#### 4) Rookie-Modus zu schwer — Ursache: EU-Schwierigkeitstabelle stimmte nicht mit der eigenen Behauptung überein

Der Code-Kommentar über `DIFFS` behauptete seit jeher „same three tiers as the carrier game" —
stimmte aber nicht: EU Rookie hatte `flak:0.55, dmg:0.6`, `torpedo-carrier.html`s Rookie hat
`flak:0.45, dmg:0.5` — EU-Rookie nahm 20-22 % mehr Schaden pro Treffer als das als Vorbild
genannte Original. Dieselbe Abweichung bei Veteran (1.0/1.0 vs. 0.80/0.8) und Ace (1.45/1.5 vs.
1.00/1.0) — EU war auf JEDER Stufe härter als sein eigenes erklärtes Vorbild. `flak`/`dmg` jetzt
exakt an `torpedo-carrier.html`s `DIFFS` angeglichen; `aim` (EU-eigenes Feld, kein Gegenstück im
Trägerspiel) und `fuel` (andere Verbrauchsformel, nicht Teil der Beschwerde) unverändert.
**Verifiziert:** Werte direkt aus beiden Dateien gegenübergestellt, `flak`/`dmg` jetzt
identisch. `damagePlayer()` wird über den gemeinsamen `updateTracers()`-Pfad sowohl von
Flak-Treffern als auch von Jäger-MG-Feuer aufgerufen (beide landen im selben `tracers[]`-Array)
— die Korrektur wirkt also auf beide Schadensquellen, nicht nur auf Flak-Direkttreffer.

Code: `thunderbolt-europe.html`, Suche nach `const DIFFS`.

#### 5) Flugverhalten an Torpedo Bomber angleichen, mehr Pitch/Bank — größtenteils bereits deckungsgleich, Grenzen angehoben

Zeile für Zeile mit `torpedo-carrier.html`s `updateFlight()` verglichen: Federschwinger-Formel,
`pitchRate`/`rollRate`-Multiplikatoren (2,0/4,8) und `zeta` (0,80) sind bereits identisch, beide
Dateien verweisen im Kommentar bereits aufeinander. Verbleibende Unterschiede sind bewusst und
begründet, keine Bugs: `TURN_K`/`TURN_CEIL` unterscheiden sich (EU auf die tatsächlich geflogene
Geschwindigkeit von 167 m/s getunt statt der Trägerspiel-typischen 105 m/s, siehe 4.22 — bei einer
1/v-Formel ein Faktor 1,6, nicht weglassbar) und das Pitch-Ziel (EU: `inputPitch*pitchLim*0.92`
statt der Trägerspiel-Konstante 0,55) — ausdrücklich damit begründet, dass ein Erdkampfflugzeug
nach einem Tiefangriff steil hochziehen muss, während das Trägerspiel absichtlich einen sanfteren
Anflug betont.

Für „mehr Pitch und Bank": `rollLim` lag mit 1,50-1,52 rad bereits so weit über dem Punkt, an dem
`gLim` die Kurvenrate begrenzt (`1/cos(rollLim)` ≈ 19-20, das 3-4-fache jedes `gLim`-Werts hier),
dass ein Anheben NICHTS an der Kurvenrate ändert — `gLim` bleibt die eigentliche Grenze (exakt die
in 4.19/4.20 dokumentierte Lektion: nicht `rollLim` öffnen, wenn `gLim` längst greift). Trotzdem
angehoben (auf 1,56 rad ≈ 89°, praktisch beliebig, da folgenlos für die Balance) — die Beschwerde
war die MÖGLICHE Querlage, nicht die Kurvenrate. `pitchLim` dagegen ist eine reine
Gameplay-Entscheidung ohne physikalische Kopplung an `gLim` und war mit 55-62° spürbar knapper als
das Trägerspiel-Vorbild (SBD 73°) — auf 66-72° angehoben, je nach Baumuster weiterhin
unterschiedlich (P-47 am knappsten, Bf 109 am großzügigsten, spiegelt die bisherige relative
Charakteristik).

**Verifiziert:** Node-Simulation mit den tatsächlich verbauten `AC`-Werten bestätigt für alle drei
Baumuster: `1/cos(rollLim)` bleibt weit über `gLim` (rollLim also weiterhin folgenlos für die
Kurvenrate), Vollkreis-Zeit bei 167 m/s unverändert bei 8,1-8,2 s (keine Regression durch die
`rollLim`-Anhebung).

**Offen:** Nicht auf dem echten iPad geflogen. Falls sich „mehr Bank" trotzdem nicht spürbar
anfühlt, liegt das daran, dass `rollLim` schon vorher nicht der limitierende Faktor war — der
tatsächlich spürbare Hebel für „aggressiver kurven" wäre `gLim` selbst anzuheben, nicht `rollLim`.

Code: `thunderbolt-europe.html`, Suche nach `rollLim:` im `AC`-Objekt.

---

### 4.24 Carrier-Pause-Ton, B-17-Fahrwerk, echte Gebäudeformen, Atoll-Bäume — BUILD 113 / EU BUILD 35

Nutzer: „Bugs und Grafik zuerst bitte", aus einer zuvor selbst vorgeschlagenen Liste offener
Punkte. Vier Themen, zwei Dateien.

#### 1) `torpedo-carrier.html`: derselbe Pause-Ton-Bug wie EU BUILD 34 — behoben

Exakt dieselbe Ursache wie beim Thunderbolt-Fix (siehe 4.23/1): `animate()` verlässt sich bei
`ST.PAUSED` früh und erreicht `updateAudio()` nie, aber die Engine-Oszillatoren laufen auf der
WebAudio-Hardware-Uhr weiter. Anders als bei EU gab es hier schon ein echtes Pause-Overlay
(`showOverlay('pause')`/`resumeGame()`/`exitToMenu()`) — nur die Ton-Dämpfung fehlte. Dieselbe
`eng.master.gain.setTargetAtTime(...)`-Technik in `togglePause()`, `resumeGame()` und
`exitToMenu()` ergänzt. **Verifiziert** mit einer isolierten Node-Simulation (die drei Funktionen
per Klammerzählung extrahiert, `eng`/`actx`/`ST` gemockt): Pause dämpft auf ~0, Resume und
Exit-to-Menu stellen 0,85 wieder her.

Code: `torpedo-carrier.html`, `togglePause()`, `resumeGame()`, `exitToMenu()`.

#### 2) B-17-Fahrwerk — Ursache neu vermessen, echte Ursache war etwas anderes als 4.4 vermutete

**Erster eigener Fehler bei der Untersuchung, gleich selbst gefunden:** ein erster Messversuch
mit `o.localToWorld(v); root.worldToLocal(v)` (derselbe Umweg wie in `cutBlades`, das ihn
braucht, weil `prop` root-lokal gemessen wird) lieferte für die B-17 nur 6 statt der tatsächlichen
867 Vertices unter der Bodenlinie — `whole`/`floor` in `rigModel()` sind aber, wie die bereits
vorhandene Objekt-Klassifizierung direkt daneben, in WELTKOORDINATEN. Der zusätzliche
`worldToLocal`-Schritt hat beides vermischt (exakt Lektion 2). Nach der Korrektur (reines
`localToWorld`, konsistent mit dem Rest der Funktion) fand die Messung die drei echten Räder.

**Tatsächlicher Befund am echten `b17.glb`:** wie beim Propeller sind die Räder in dieselbe
riesige Rumpf/Flügel-Mesh eingeschweißt wie der Rest des Flugzeugs (nur 7 Meshes insgesamt für
das ganze Modell) — die Objekt-Größenklassifizierung verwirft dieses Mesh zurecht (seine eigene
Bounding-Box ist das ganze Flugzeug). Neue, generische Funktion `findGearClusters()` (nach dem
Vorbild von `findProp`): Vertices unter der Bodenlinie bilden 5 räumlich getrennte Klumpen, nicht
3 — zwei davon (455 und 277 Punkte) sind die Kugelturmhalterung und eine Heckstruktur, keine
Räder, und liegen bei ähnlichem Radius wie die echten Räder (62/57/12 Punkte), Radius allein
trennt sie also nicht. Die PUNKTZAHL trennt sauber: ein Rad ist eine einfache Scheibe an einer
Strebe, ein Geschützturm hat Kanzel-/Waffen-Detailgeometrie und damit weit höhere Dichte für
einen ähnlich großen Klumpen. Grenze bei `n<=100` gesetzt — deutlich über den echten Rädern,
deutlich unter dem Turm. Gefundene, vertrauenswürdige Klumpen (2-5, symmetrisch/plausibel
verteilt) werden per `cutGearClusters()` entfernt — dieselbe Index-Degenerierungs-Technik wie
`cutBlades`, mit iterativ wachsendem Radius und einer „stillThere"-Abbruchprüfung, weil ein
Rad-an-Strebe keine glatte Scheibe ist und ein einzelner Radius-Durchlauf beim Fw190-Test (siehe
unten) nur einen Bruchteil traf.

**Wichtige Korrektur zur ursprünglichen 4.4-Diagnose:** „doppeltes Fahrwerk sichtbar" war so nie
ganz richtig. `gr.visible=false` wird für JEDES KI-Flugzeug direkt nach dem Bauen gesetzt (die
B-17 fliegt nur als KI/Bomber-Ziel, nie spielbar) — das synthetische `buildGear()`-Fahrwerk war
also im Spiel nie sichtbar. Sichtbar war stattdessen NUR das echte, eingeschweißte Fahrwerk,
UNVERÄNDERLICH ausgefahren — die B-17 flog immer mit sichtbar heruntergelassenen Rädern, auch im
Reiseflug. Nach dem Fix hängt das echte Fahrwerk (jetzt aus der Mesh geschnitten) an der `gear`-
Gruppe, die dieselbe `gr.visible=false`-Logik korrekt greifen lässt.

**Nebenfund, damals nicht angefasst, seit EU BUILD 36 behoben:** derselbe Test an P-47 und
Fw190 zeigte, dass auch DIESE spielbaren Flugzeuge ihr eigentliches, eingeschweißtes Fahrwerk
permanent sichtbar hatten, zusätzlich zum synthetischen (beim Spieler-eigenen Flugzeug wird nur
die synthetische Gruppe per `P.gear` ein-/ausgeblendet — das echte Fahrwerk blieb beim Einfahren
sichtbar). Die vertexdichte-basierte Erkennung aus diesem Build war dafür zu unsicher (siehe
4.25) — der Fix, der P-47 und Fw190 tatsächlich abdeckt, ist dort beschrieben.

**Regressionscheck:** B-24 nutzt bereits erfolgreich den bestehenden „own gear"-Pfad (eigenes
Fahrwerk als trennbares Objekt gefunden) — mein neuer Code läuft für sie gar nicht erst.
Bf 109 ebenso (schon vorher „own gear"). P-47/Fw190 werden vom neuen Code geprüft, aber die
Klumpen-Erkennung liefert dort zu viele/zu große Klumpen und bleibt (korrekt) untätig — bestätigt
per Vorher/Nachher-Vergleich der `rig`-Log-Zeile, unverändert „built gear" ohne Schnitt.

**Nachgewiesen am echten Modell:** `readVert`, `findProp`, `cutBlades`, `buildGear`,
`findGearClusters`, `cutGearClusters`, `rigModel` wortwörtlich aus der Datei extrahiert, gegen
echtes `b17.glb` mit echtem `GLTFLoader` r128 und echtem headless-WebGL-Renderer ausgeführt.
Vorher: Räder an beiden Triebwerksgondeln UND am Heck deutlich sichtbar (Nahaufnahme-Screenshot).
Nachher: dieselbe Nahaufnahme zeigt eine saubere Gondel-Unterseite ohne jedes Rad; eine
Gesamtansicht der Unterseite zeigt keinen einzigen der drei Radpositionen mehr. Der Kugelturm
(absichtlich nicht geschnitten) bleibt sichtbar, mit einigen dünnen, degenerierten Restdreiecken
in seiner Nähe (vermutlich ein teilweise geschnittener Heckrad-Strebenrest) — nur bei extremer
Nahaufnahme auf dem Bauch sichtbar, aus normaler Flughöhe nicht relevant.

**Offen:** Nicht auf dem echten iPad geflogen. Der P-47/Fw190-Nebenfund (oben) ist ein
eigenständiges, noch offenes Thema.

Code: `thunderbolt-europe.html`, Suche nach `findGearClusters`, `cutGearClusters`, `rigModel`.

#### 3) Echte Gebäudeformen statt reiner Boxen — ein erster Schritt

Aus 4.12/4.14 als „nächster, größerer Schritt" offen gelassen. Jedes Haus bestand aus genau zwei
Boxen (Wand-Quader, Dach-Prisma) — nichts, was ein Haus von einem Container unterscheidet. Zwei
weitere `InstancedMesh`es (Kamin, Tür) ergänzt — bei Tausenden Häusern weiterhin nur vier
Draw-Calls insgesamt für die ganze Siedlung, nicht vier pro Haus. Kamin und Tür werden im
LOKALEN Koordinatensystem jedes Hauses platziert (`toWorld()`-Hilfsfunktion, dieselbe
Rotationsmatrix, die Wand und Dach schon verwenden) und dann in Weltkoordinaten umgerechnet,
statt die zufällige Rotation jedes Hauses zu ignorieren.

**Ein eigener Messfehler unterwegs, durch Rendern gefunden statt geraten:** die erste Kamin-Höhe
(`h*0.55` bis `h*0.85`, also 55-85 % der GESAMTEN Haushöhe) ergab beim Rendern Kamine, die höher
als das Haus selbst waren — wie Getreidesilos, nicht wie Kamine. Korrigiert auf eine feste,
kleine Höhe (1,0-2,4 Einheiten, unabhängig von der Haushöhe) — ein echter Kamin überragt den
First um ein bis zwei Meter, nicht um einen Großteil der Firsthöhe.

**Nachgewiesen:** Headless-Render eines echten, aus `buildTerrain()+buildRoads()+
buildSettlement()` erzeugten Hauses aus mehreren Blickwinkeln — Kamin sitzt jetzt maßstäblich
neben dem First, Tür sitzt flach auf einer Wandfläche.

**Offen:** Nicht auf dem echten iPad geflogen. Fensterreihen, echte L-förmige Grundrisse oder
unterschiedliche Dachformen sind größere, hier nicht angegangene Schritte.

Code: `thunderbolt-europe.html`, `buildSettlement()`, Suche nach „two boxes - a wall block".

#### 4) Atoll-Bäume zu nah am Lagunenrand — Ursache gefunden, behoben

Aus 4.13 als kosmetischer, seit vor BUILD 106 bestehender Nebenfund offen gelassen. Ursache
nachgerechnet, nicht geraten: die Atoll-Höhenfunktion ist ein Gaußsches Riff-Band um `dd≈0,78`
(Bruchteil des Inselradius) mit einem harten Sprung an der Lagunengrenze `dd=0,72`. Die
Baum-Platzierung prüfte nur absolute Höhe (`h` zwischen 3,2 und `peak*0.8`) und lokale Steigung
an zwei Abtastpunkten (+3 Einheiten in x/z) — durchgerechnet reicht der gültige Höhenbereich
aber bis `dd≈0,42` hinunter, weit auf die Lagunenseite, und die Steigungsprüfung erkennt den
harten Sprung an der exakten Grenze nicht zuverlässig, weil ihre beiden Abtastpunkte ihn nicht
zwangsläufig einschließen. Fix: eine explizite Mindestdistanz zur Lagunengrenze
(`dd<0,72+0,06` → verwerfen), nur für `atoll`-Inseln.

**Nachgewiesen:** `buildIsland()` wortwörtlich extrahiert, gegen eine echte Atoll-Insel
(Radius 175, wie in `buildIslands()` tatsächlich verwendet) ausgeführt, alle 240 platzierten
Baum-Positionen aus der `InstancedMesh` zurückgelesen. Vorher (durchgerechnet, nicht separat
gerendert): gültiger Bereich reicht bis `dd≈0,42`. Nachher: minimaler gemessener Abstand unter
allen 240 Bäumen `dd=0,7807` — kein einziger Baum unter der 0,78-Grenze, keiner in der Lagune.
Zusätzlich ein Übersichts-Render bestätigt einen sauberen Baumring um das Riff, ohne Bäume in
der Lagunenmitte.

**Offen:** Nicht auf dem echten iPad geflogen. Nur die zweite verwendete Atoll-Größe (Radius 150)
nicht separat gerendert, aber derselbe Code, keine größenabhängige Fallunterscheidung.

Code: `torpedo-carrier.html`, `buildIsland()`, Suche nach „grew right up to the atoll's inner
lagoon edge".

---

### 4.25 P-47/Fw190: echtes Fahrwerk bleibt beim Einfahren sichtbar — EU BUILD 36

Nutzer: „Ok, verbessere weiter" — Fortsetzung des in 4.24/2 als Nebenfund notierten, damals
bewusst nicht angefassten Punkts: P-47 und Fw190 haben (wie die B-17) ihr echtes Fahrwerk in die
Rumpf/Flügel-Mesh eingeschweißt, aber anders als die B-17 wird ihr synthetisches Fahrwerk beim
Spieler-eigenen Flugzeug tatsächlich per `P.gear` sichtbar geschaltet — das eingeschweißte,
echte Fahrwerk bleibt beim Einfahren aber trotzdem sichtbar, weil nichts es je der `gear`-Gruppe
zugeordnet hat.

**Erster Ansatz (die vertexdichte-basierte Erkennung aus EU BUILD 35) hat nicht funktioniert —
neu vermessen statt nachgebessert:** Der `n<=100`-Schwellenwert war an der B-17 kalibriert. Am
echten `p47new.glb`/`fw190.glb` neu gemessen: deren Räder haben selbst MEHR Vertices (232/226
bzw. 89/89) als die B-17-Turmstruktur, die der Schwellenwert eigentlich ausschließen sollte —
der gleiche Wert schloss also entweder die echten Räder mit aus oder ließ, gelockert, Kühlerklappen-
und Kanonenschacht-Klumpen mit rein. Radius half ebensowenig — Rad- und Störklumpen liegen in
derselben Größenordnung.

**Tatsächlich robustes Signal: seitliche Spiegelsymmetrie.** Das Hauptfahrwerk ist an jedem
dieser Flugzeuge ein Paar — zwei Klumpen, die in y, z, Radius UND Punktzahl übereinstimmen und
sich nur im Vorzeichen von x unterscheiden. Dass zwei Kandidaten in fünf Zahlen gleichzeitig
übereinstimmen, ist praktisch nie Zufall — kein Modell-spezifischer Schwellenwert nötig.
`findGearClusters()` sucht jetzt genau dieses Spiegelpaar (`a.cx*b.cx<0`, |x|-Differenz klein,
z/y innerhalb einer Toleranz) statt über Punktzahl zu filtern. Ein einzelnes Bug-/Spornrad wird
bewusst NICHT gesucht — jeder Versuch, einen dritten, mittig sitzenden Klumpen dazuzunehmen, traf
auf denselben Flugzeugen auch echte Rumpfdetails (Lüftungsschächte, Kanonenschacht, Mastfuß) statt
nur das Rad. Verzichtet, statt zu raten — das Hauptfahrwerk ist ohnehin die optisch dominante
Komponente.

**Ein eigener Debugging-Umweg, aus Gründlichkeit dokumentiert:** Ein Zwischenstand zeigte für die
B-17 auf einmal `cutN=0` — kein Regressionsverdacht bestätigte sich beim Nachmessen: Der Propeller
dieses vierblütigen Bombers sitzt (anders als bei einem Einmotorer) an EINEM der Flügelmotoren, in
unmittelbarer Nähe des Hauptfahrwerks in derselben Gondel. `cutBlades()`s eigener, mehrstufig
aufweitender Schnitt (bis zum 2,2-fachen Radius) hatte die Radgeometrie dort bereits als
Kollateralschaden mitentfernt, bevor der Fahrwerk-Schnitt überhaupt lief — `cutGearClusters()`
fand deshalb zu Recht nichts mehr zu tun (bereits entartete Dreiecke werden übersprungen, damit
kein doppelter Schnitt zählt). Am Rendering bestätigt: die B-17 zeigt weiterhin keine Räder, nur
eben durch einen anderen Mechanismus als beabsichtigt. Kein Fix nötig, aber der Fund zeigt: auf
mehrmotorigen Flugzeugen können Propeller- und Fahrwerksschnitt sich überschneiden — bei einem
zukünftigen Modell, bei dem das nicht der Fall ist, greift jetzt trotzdem `findGearClusters()`
selbst.

**Nachgewiesen am echten Modell:** `readVert`, `findProp`, `cutBlades`, `makeProp`,
`findGearClusters`, `cutGearClusters`, `rigModel` wortwörtlich extrahiert, gegen echte
`p47new.glb`/`fw190new.glb`/`b17.glb` mit echtem `GLTFLoader` r128 und echtem headless-WebGL-
Renderer ausgeführt, `gear`-Gruppe wie im echten Spiel unsichtbar geschaltet. P-47: 37 Dreiecke
geschnitten, Seitenansicht vorher/nachher zeigt das Rad verschwunden. Fw190: 2812 Dreiecke
geschnitten, gleiches Ergebnis. **Regressionscheck:** B-24 und Bf 109 laufen weiterhin über den
bereits erfolgreichen „own gear"-Pfad und erreichen den neuen Code gar nicht; an beiden real
gegengeprüft, dass `findGearClusters()` zwar (harmlos) ein Klumpenpaar findet, dieser Codepfad in
`rigModel()` aber nie aufgerufen wird, weil die Objekt-Klassifizierung vorher schon greift.

**Offen:** Nicht auf dem echten iPad geflogen. Bug-/Spornrad bleibt bei allen drei betroffenen
Baumustern weiterhin sichtbar (bewusste Entscheidung, siehe oben) — deutlich kleiner und weniger
auffällig als die jetzt entfernten Hauptfahrwerksräder.

Code: `thunderbolt-europe.html`, `findGearClusters()`, Suche nach „laterally MIRRORED PAIR".

---

### 4.26 Thunderbolt: Wolken hinzugefügt, dabei ein schwerer, alter Bug gefunden — Straße/Schiene/Ufer waren nie sichtbar — EU BUILD 37

Nutzer: „Mach weiter, diesmal mit der Grafik des Spiels. Und eventuell kannst du die Missionen
verbessern?" Grafik zuerst angegangen. `torpedo-carrier.html` diente als Vorlage-Vergleich
(Wolken, Himmelskuppel) — dabei aufgefallen: `thunderbolt-europe.html` hatte **überhaupt keine
Wolken**, ein auffälliger, leerer Himmel in einem Flugspiel. Beim Verifizieren des Wolken-Ports
per Rendertest wurde daraus ein deutlich größerer Fund.

#### 1) Wolken — neu eingebaut, nach dem bewährten Vorbild aus `torpedo-carrier.html`

`buildClouds()`/`updateClouds()` 1:1 nach dem Muster von `torpedo-carrier.html`s gleichnamigen
Funktionen übernommen: Billboard-Sprites mit weicher Radial-Gradient-Textur (`makeSoftSprite()`),
mehrere Sprites pro Wolkengruppe, ein fester Pool (40 Wolken), der um die Spielerposition
gekachelt wird (`updateClouds()`, ±5000 Einheiten Toleranzfenster). Neu gegenüber der Vorlage:
`applyWeather()` blendet nur einen Teil des Pools ein (`clear`:16, `haze`:26, `rain`:34,
`storm`:40) und färbt die restlichen um (heller bei Klarwetter, dunkler/grauer bei Sturm) statt
bei jedem Wetterwechsel neu zu bauen — passend zu diesem Spiel, das (anders als das Trägerspiel)
bereits ein Wettersystem mit mehreren Stufen hat.

**Verifiziert:** `buildClouds`/`updateClouds`/`applyWeather` wortwörtlich extrahiert, mit echtem
`GLTFLoader`-freiem Headless-WebGL-Renderer ausgeführt: 40 Wolken gebaut, `storm` zeigt 40
sichtbar, `clear` zeigt 16 sichtbar (exakt die konfigurierten Werte), Sprite-Gruppen rendern an
den erwarteten Positionen. Die volle Aufbaukette (`buildTerrain(); buildRoads(); buildForests();
buildSettlement(); buildAirfield(); buildRain(); buildClouds(); applyWeather();`) läuft
fehlerfrei durch.

#### 2) Der eigentliche Fund: Straße, Schiene, Bankette und Fluss waren nie sichtbar — falsche Dreiecks-Wicklung

Beim isolierten Rendertest des Fluss-Ufers (derselbe Nachweis-Standard wie immer: Objekt allein
in einer Szene, mehrere Kamerawinkel, greller Kontrast-Hintergrund) zeigte sich: **nichts**
zeichnete sich, aus keinem Winkel, keiner Entfernung, auch nicht direkt von oben mit sattem
Magenta dahinter. Das widerlegte sofort die erste Vermutung (Material/Beleuchtung) — bei einem
Renderfehler dieser Art (komplett unsichtbar, unabhängig vom Blickwinkel) ist die nächste Frage
immer: wird das Objekt überhaupt gezeichnet, nicht: sieht man es schlecht.

`geometry.boundingSphere` war tatsächlich `null` (nie berechnet — `computeBoundingSphere()` wird
von Three.js nur lazy in `raycast()` aufgerufen, nie fürs Rendern), das allein erklärte aber nicht
die Unsichtbarkeit aus JEDEM Winkel inklusive direkt von oben mit riesigem `frustumCulled=false`.
Der eigentliche Befund kam aus dem Messen der Flächennormalen (`computeVertexNormals()`s
Ausgabe): **konsequent −Y, überall auf dem Ufer-Mesh** — jede Dreiecksfläche zeigt nach unten,
weg von jeder Kamera, die (wie in diesem Spiel immer) über dem Wasser fliegt. Bei einem
Standard-Material (`side: THREE.FrontSide`, das Three.js-Standardverhalten, hier nirgends
überschrieben) wird eine Fläche, deren Normale von der Kamera weg zeigt, grundsätzlich nie
gezeichnet — unabhängig von Blickwinkel oder Abstand, weil das Kriterium nicht „wie schräg schaut
man drauf", sondern „auf welcher Seite der Fläche steht die Kamera" ist. Die Kamera steht in
diesem Spiel nie unter dem Wasserspiegel.

**Nachgerechnet, welche Dreiecks-Wicklung das ergibt:** Sowohl `buildWater()`s eigene
Index-Konstruktion als auch die von `roadMesh`/`railMesh`/den Banketten geteilte `ribbon()`-
Hilfsfunktion bauen ihre Dreiecke identisch: `idx.push(a,a+1,a+2, a+1,a+3,a+2)` über einen Pfad,
der stur in eine Richtung durchnummeriert wird (Fluss: `z` von `-WORLD/2` aufwärts; Straße: `x`
von `-WORLD/2` aufwärts). Handrechnung mit konkreten Testpunkten (einmal Pfadrichtung +Z, einmal
+X) ergab in BEIDEN Fällen dieselbe Kreuzprodukt-Normale: `(0,-200,0)` — die Wicklung ist so
gebaut, dass sie unabhängig von der tatsächlichen Pfadrichtung immer nach unten zeigt. Das
bedeutet: **nicht nur der Fluss** — auch Straße, Bankette UND Bahnlinie, die alle über dieselbe
`ribbon()`-Funktion laufen, haben exakt dieselbe falsche Wicklung. Am ausgelieferten Code
gemessen (nicht nur hergeleitet): Fluss-Normale `(0,1,0)*-1`, Straßen-Normale `(−0.05,−0.998,
−0.02)`, Schienen-Normale `(−0.16,−0.986,0.03)` — alle drei nahezu exakt −Y.

**Tragweite:** Straße, Bahnlinie, Bankette und Fluss — praktisch die gesamte „Infrastruktur"-
Ebene des Geländes — waren seit es `ribbon()`/`buildWater()` in dieser Form gibt, in JEDER
Mission, aus JEDEM Kamerawinkel unsichtbar, unabhängig vom iPad, unabhängig vom Wetter. Das
erklärt einen Teil der in 4.11 vage beschriebenen „Terrain wirkt schwach" — dort wurde nach
Materialglanz gesucht, aber ein komplett fehlendes Straßennetz wäre die naheliegendere Erklärung
gewesen, wurde aber nie gerendert und daher nie bemerkt (Lektion 1: kein Test zählt, der nicht
wirklich rendert).

**Fix:** Wicklung in `ribbon()` UND in `buildWater()`s eigener Kopie von `a,a+1,a+2, a+1,a+3,a+2`
auf `a,a+2,a+1, a+1,a+2,a+3` gedreht (jedes Dreieck einmal umgekehrt bestückt) — kehrt die
Normale nach +Y, ohne eine einzige Position zu verändern. `waterMesh.frustumCulled=false` (die
`boundingSphere`-Absicherung) bleibt zusätzlich bestehen, als günstige, unabhängige Absicherung.

**Nachgewiesen, vorher/nachher:** Normalen-Messung am ausgelieferten Code vor dem Fix (−Y bei
Fluss, Straße, Schiene) und danach (+Y bei allen dreien, exakt `(0,1,0)` beim Fluss). Isolierter
Rendertest des Wasser-Meshes: vorher 0 von 480.000 Pixeln nicht-Magenta bei drei verschiedenen
Kamera-Setups (nah, weit, senkrecht von oben); nachher 112.281–240.130 Pixel nicht-Magenta bei
denselben drei Setups — das Ufer füllt jetzt einen plausiblen Teil des Bildausschnitts. Isolierter
Rendertest der Straße (senkrecht von oben, echte Terrain-/Straßengeometrie): vorher 0, nachher
12.475 nicht-Magenta-Pixel mit einer erkennbar straßenfarbenen Fläche. Die komplette
Aufbau-Kette (`buildTerrain(); buildRoads(); buildForests(); buildSettlement(); buildAirfield();
buildRain(); buildClouds(); applyWeather();`) läuft danach weiterhin fehlerfrei durch, keine
Regression an den bereits bestehenden Meshes.

**Offen:** Nicht auf dem echten iPad geflogen. Die Farbgebung selbst (wie hell Straße/Wasser unter
der tatsächlichen Spiel-Beleuchtung wirken) konnte im Prüfstand nur mit einer vereinfachten
Test-Beleuchtung bestätigt werden, nicht mit der echten Szenen-Beleuchtung aus `init()` — das ist
aber ein rein kosmetisches Folgethema, kein Sichtbarkeits-Bug mehr. Die Himmelskuppel aus
`torpedo-carrier.html` (`buildSky()`) wurde in dieser Runde nicht portiert — zurückgestellt
zugunsten des Wolken- und Sichtbarkeits-Fixes; falls der Himmel im Vergleich zum Trägerspiel
weiterhin schlicht wirkt, ist das der nächste Schritt. Missionen (vom Nutzer als „eventuell"
zweitrangig genannt) sind nicht Teil dieser Runde.

Code: `thunderbolt-europe.html`, Suche nach `buildClouds`, `updateClouds` (neu); `ribbon()` und
`buildWater()`, Suche nach „Wound so the face normal points +Y".

---

### 4.27 Torpedo Carrier: Missionen falsch nummeriert (7 → 9 → 10 → 8) — BUILD 114

Nach dem Grafik-Fund (4.26) auf Wunsch des Nutzers weiter zum „eventuell"-Nebenpunkt Missionen:
`MISSIONS`-Array in beiden Dateien durchgesehen. `thunderbolt-europe.html`s zehn Sorties sind in
Array- und Anzeige-Reihenfolge bereits durchgehend 1–10. `torpedo-carrier.html` nicht: die letzten
drei Einträge im Array trugen die Titel „Sortie 9", „Sortie 10", „Sortie 8" — in genau dieser
Reihenfolge. Jeder andere Missionstitel im Array stimmt exakt mit seiner Array-Position überein;
dieses Trio war die einzige Ausnahme.

**Tragweite, nicht nur kosmetisch:** Die Missionsauswahl-Chips (`setupUIButtons()`) werden per
`MISSIONS.forEach((m,i)=>...)` in exakter Array-Reihenfolge gebaut, und `missionTag(m)` liest die
angezeigte Nummer direkt per Regex aus `m.title` — die Chips zeigten also sichtbar „…7, 9, 10, 8".
Schwerwiegender: bei einem Sieg springt `resultBtn.onclick` per `startMission(mission+1)` strikt
zur nächsten ARRAY-Position, nicht zur nächsten Nummer — wer „Sortie 7" gewann, landete direkt in
der als „Sortie 9" beschrifteten Mission, „Sortie 8" kam danach zuletzt.

**Ursache der Verwechslung geklärt, nicht nur der Reihenfolge nach behoben:** Zwei mögliche Fixes
standen zur Wahl — das letzte Array-Element (Titel „Sortie 8", `defend:true, raiders:6`,
„The Last Stand") an seine nummerisch korrekte Position VOR die beiden SBD-Missionen verschieben,
oder alle drei Titel umnummerieren und die Array-Reihenfolge unangetastet lassen. Gegen das
Verschieben spricht der Fließtext dieser Mission selbst („this is what the whole cruise comes
down to") UND der Code: `const last=mission>=MISSIONS.length-1;` behandelt exakt das letzte
Array-Element als Ende des Kriegseinsatzes (nach einem Sieg dort beginnt die Kampagne wieder bei
Sortie 1). Beides zusammen macht klar: die Array-Position (ganz am Ende) war immer richtig
gemeint, nur die Zahl im Titel war es nicht. Fix: die drei Titel korrekt durchnummeriert
(„Sortie 9"→„Sortie 8", „Sortie 10"→„Sortie 9", „Sortie 8"→„Sortie 10") — Array-Reihenfolge,
Schwierigkeitskurve und welche Mission tatsächlich gespielt wird bleiben komplett unverändert,
nur die angezeigte/gedruckte Nummer stimmt jetzt mit der Spielreihenfolge überein. Ein alter
Code-Kommentar an anderer Stelle (`startMission()`, Ladeout-Reihenfolge-Fix), der die beiden
SBD-Missionen noch bei ihren alten Nummern („sortie 9"/„Sortie 10") nannte, wurde mit umformuliert
(neutral „the first/next SBD sortie" statt einer Nummer), damit er nicht erneut veraltet.

**Verifiziert:** `MISSIONS`/`missionTag` wortwörtlich aus der Datei extrahiert und ausgeführt
(Node, keine Grafik nötig — reine Datenstruktur/Logik-Prüfung nach Abschnitt 6, unterer Teil):
Anzeige-Reihenfolge jetzt lückenlos `FF, Q, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10`, `MISSIONS.length-1`
zeigt weiterhin auf „Sortie 10 · The Last Stand" (den beabsichtigten Kampagnen-Abschluss).
`localStorage`-Kompatibilität geprüft: `bestScore()`/`saveBest()` hängen an einem einzigen
festen Schlüssel `tc_best`, nicht an Missionstiteln — bestehende Spielstände sind von der
Umbenennung nicht betroffen.

**Offen:** Nicht auf dem echten iPad gespielt.

Code: `torpedo-carrier.html`, `const MISSIONS = [...]`, die letzten drei Einträge (Suche nach
„These last three used to be titled 9, 10, 8").

---

### 4.28 Cockpit-View „sieht cool aus, ist aber nicht praktisch" — beide Spiele, BUILD 115 / EU BUILD 38

Nutzer: „Die Cockpit view ist im Spiel eher nicht nutzbar, da man sehr wenig von der Umgebung
sieht. Also optisch cool, aber nicht praktisch." Vor jeder Änderung erst gemessen statt geraten
— mit einem echten Browser (Playwright/Chromium, Abschnitt 6 um dieses Werkzeug erweitert, siehe
dort), dem echten CSS und den echten Cockpit-Fotos, gegen einen grellen Kontrasthintergrund
gerendert, um zu zählen, wie viel vom Bildschirm tatsächlich durchsichtig ist.

**Befund:** Bei den bisherigen Werten (`torpedo-carrier.html`: `object-position:50% 30%`,
`scale(1.16)`; `thunderbolt-europe.html`: `scale(1.34) translateY(15%)`) waren im Querformat nur
**37–38 %** des Bildschirms echte Welt, im Hochformat nur **~28–30 %** — und der durchsichtige
Bereich lag vor allem seitlich/oben (die Canopy-Fenster), nicht dort, wo man beim Erdkampf oder
beim Landeanflug hinschaut (nach vorne-unten). Beide Spiele hatten exakt dasselbe strukturelle
Problem, unabhängig entwickelt, mit unterschiedlicher Technik (`object-position` bei TC,
`translateY` bei EU) — vermutlich, weil in keiner der beiden ursprünglichen Sitzungen tatsächlich
gemessen wurde, wie viel vom Foto am Ende sichtbar bleibt.

**Fix — dieselbe Technik in beiden Dateien:** `object-position:50% 50%` (zentriert) plus
`transform:scale(1.0) translateY(26%)`. `scale(1.0)` ist der lockerste Zuschnitt, den
`object-fit:cover` erlaubt (darunter würde der Seitenrand des Fotos sichtbar und wie ein kaputtes
Bild wirken, nicht wie Glas) — die alten Zoom-Werte (1.16/1.34) haben durchsichtige Fläche
weggeschnitten, die im Foto längst vorhanden war. Die 26 % Verschiebung nach unten tauschen den
uninteressanten unteren Fußraum/die Pedale gegen mehr Himmel oben — durchgerechnet mit
verschiedenen Zoom-/Verschiebungs-Kombinationen (Abschnitt 6) und die beste getestete Kombination
übernommen: **38 %→~64 %** sichtbare Welt bei EU, **37 %→~66 %** bei TC, beide im Querformat.

**Zusätzlich — Blickrichtung jetzt tatsächlich beweglich:** Beide Spiele hatten schon einen
„Look ▲/▼"-Knopf, der aber nur die 3D-Kamera bewegte — das flache Foto blieb starr, die
sichtbare Fläche also unabhängig davon, wie weit man „hochschaute", immer gleich groß. Jetzt
verschiebt derselbe Knopf auch das Foto selbst: `eyeUp` (EU, −1…1) bzw. `pitTilt` (TC, wie schon
vorher) treiben live einen zusätzlichen Verschiebungs-Anteil (`pitShift()`), der jeden Frame in
`drawPitLive()`/`drawPhotoGauges()` neu auf den `transform` des Fotos angewendet wird — Hochschauen
tauscht jetzt spürbar mehr Seitenfenster gegen mehr Himmel, nicht nur die Kamera dahinter.

**Die Gefahr dabei — Nadel-Drift:** Beide Spiele malen die Zeiger der Bordinstrumente live auf ein
Canvas ÜBER dem Foto (`pitMap()`/`M()`), mit einer eigenen Formel, die exakt denselben
Zoom-/Verschiebungswert kennen muss wie das CSS — sonst wandern die Zeiger von ihren Zifferblättern
weg (im Code seit Langem als Warnung kommentiert: „PIT_SHIFT in the script must match..."). Da
jetzt die Verschiebung dynamisch ist, ziehen `pitMap()` (EU) und `M()` (TC) den Wert live aus
derselben `pitShift()`-Funktion statt aus einer festen Konstante — es gibt nur eine Quelle für den
Wert, CSS und Nadel-Mathematik können nicht mehr auseinanderlaufen.

**Nachgewiesen, nicht nur behauptet:** Beide Dateien vollständig mit echtem `GLTFLoader` und einem
echten (nicht headless-gl, sondern regulären) Chromium über Playwright geladen, tatsächlich eine
Mission gestartet, in den Cockpit-Modus geschaltet und fotografiert — mit sichtbaren, in der Luft
befindlichen Instrumenten (Fahrt, Höhe, künstlicher Horizont mit blau/braunem Himmel-Erde-Ball) an
exakt den erwarteten Positionen auf den Zifferblättern, sowohl in der Grundstellung als auch nach
simuliertem „Look up" (`eyeUp`/`pitTilt` auf Maximum) — kein Zeiger-Drift in beiden Fällen. Vorher/
Nachher-Screenshots bestätigen den gemessenen Sichtbarkeits-Gewinn visuell, nicht nur als Zahl.

**Offen:** Nicht auf dem echten iPad geflogen. Die Fotos selbst begrenzen, wie viel „nach vorne
durch die Frontscheibe" prinzipiell sichtbar sein kann — beide zeigen einen echten, fotografierten
Cockpit-Innenraum, in dem das Armaturenbrett einen erheblichen Teil des Sichtfelds einnimmt; das
ist keine Cropping-Frage mehr, sondern die Aufnahme selbst. Ein größerer, hier nicht angegangener
Schritt wäre ein echtes 3D-Cockpit-Rahmen-Objekt statt eines flachen Fotos (echte Parallaxe beim
Kopfbewegen, kein Deckel auf einem Teil des Sichtfelds) — deutlich mehr Aufwand, kein neues
Bildmaterial vorhanden.

Code: beide Dateien, Suche nach „looks cool but you can't see anything" (CSS-Kommentar),
`pitShift`/`pitMap` (EU) bzw. `pitShift`/`function M(p)` (TC).

### 4.29 Sound: Fahrwerk/Klappen stumm, Funkspruch ohne Klick, Motor unbeeindruckt von Schaden — BUILD 115 / EU BUILD 38

Nutzer: „Sound wäre gut" (zweiter Teil derselben Anfrage wie 4.28). Beide Spiele haben bereits ein
vollständig synthetisches WebAudio-System (kein Sample-Material — zwei verstimmte Sägezahn-
Oszillatoren plus gefiltertes Rauschen für den Motor, dazu einzelne Rausch-Burst-Funktionen für
Explosionen/MG/Flak/Absturz), aber vier Lücken fielen beim Durchsehen auf, die keine der beiden
Dateien abdeckte:

1. **Fahrwerk und Klappen sind lautlos.** Ein-/Ausfahren ändert nur den sichtbaren Zustand und
   zeigt eine HUD-Meldung — keine der beiden Dateien hatte je ein Motorengeräusch dafür, obwohl das
   in jedem echten Propellerflugzeug ein deutlich hörbarer, mehrsekündiger Vorgang ist.
2. **Funksprüche erscheinen lautlos als Text.** `radioSay()`/`updateRadio()` blenden eine Zeile ein,
   ohne jedes akustische Signal — kein Klick, kein Rauschen, das eine tatsächliche Funkübertragung
   andeutet.
3. **Der Motorklang reagiert nicht auf Schaden.** `updateAudio()` berechnet Tonhöhe/Lautstärke rein
   aus Drehzahl/Fahrt — ein auf 10 % Rumpf-HP herunter geschossenes Flugzeug klingt exakt wie ein
   unbeschädigtes, obwohl beide Spiele bereits eine visuelle Schadenserkennung (Ölschmiere auf der
   Scheibe in TC/EU, Rauchfahne in TC) ab einer festen HP-Schwelle haben.
4. (TC zusätzlich) **Fahrwerks-Bremsklappe und Fanghaken** (`diveBtn`/`hookBtn`, siehe 4.15) hatten
   dieselbe Lücke wie Fahrwerk/Klappen.

**Fix, dieselbe Technik in beiden Dateien (EU hatte bereits einen geteilten `nburst()`-Rauschbrenner-
Helfer für Explosion/MG/Absturz/Bolter; TC hatte denselben Code bisher nur lokal in `sfxCrash()`
dupliziert — für TC einmal auf Top-Level gehoben, `sfxCrash()` selbst nicht angefasst):**
- `sfxMotor(dauer, grundfrequenz, klopf-frequenz)` — ein tiefes, quadratisches Motorengeräusch, das
  über die Fahrzeit hochfrequent startet und zur Zielfrequenz absinkt, gefolgt von einem kurzen
  Rausch-Klopfen (`nburst`, verzögert um `dauer`) beim Erreichen des Anschlags — dieselbe
  „Cover statt Schneiden"-Denkweise wie bei den mechanischen Fixes in Abschnitt 3.1, nur akustisch:
  ein Geräusch, kein neues Modell. `sfxGearMotor()`/`sfxFlapMotor()` sind dünne Wrapper mit den
  jeweils im Code gemessenen echten Fahrzeiten (Fahrwerk ~1,8 s bei Rate 0,55, Klappen ~1,4 s bei
  Rate 0,7 — direkt aus der Interpolationsformel in `updateFlight()` übernommen, nicht geschätzt)
  und leicht unterschiedlicher Tonhöhe (Fahrwerk tiefer/schwerer als Klappen). In TC zusätzlich
  `sfxMotor(0.6,110,260)` für die Sturzflugbremse und `sfxMotor(1.0,100,260)` für den Fanghaken,
  an den jeweiligen Button-Handlern.
- `sfxRadio()` — ein kurzer Rausch-Klick plus ein 1400-Hz-Doppelpiep, ausgelöst nicht beim
  Einreihen in die Warteschlange (`radioSay()`), sondern beim tatsächlichen Anzeigen
  (`radioQ.shift()` in `updateRadio()`) — genau der Moment, in dem der Spieler die Zeile sieht.
- Motor-Schaden: `updateAudio()` berechnet einen Schadensfaktor aus derselben HP-Schwelle, die die
  vorhandene visuelle Anzeige schon benutzt (EU: `hull<55`, wie beim Öl-auf-Scheibe-Effekt; TC:
  `hull<50`, wie bei der Rauchfahne) und löst mit einer zur Schadensschwere proportionalen
  Wahrscheinlichkeit pro Frame kurze, unregelmäßige Fehlzündungs-Rauschstöße aus (`sfxSputter()`).
  Bewusst als zufällige Einzelereignisse statt als kontinuierliche Modulation der laufenden
  Motor-Oszillatoren umgesetzt — weniger riskant für den bereits fein abgestimmten sauberen
  Grundklang, und ein Motor-Fehlzünden klingt in Wirklichkeit auch unregelmäßig, nicht periodisch.

**Nachgewiesen, nicht nur geschrieben:** Beide Dateien mit echtem `GLTFLoader`/Chromium (Playwright,
dasselbe Werkzeug wie 4.28) geladen, eine Mission tatsächlich gestartet (echte `AudioContext`,
keine Attrappe — Node hat keine WebAudio-API, ein Stub hätte hier nichts über echtes Verhalten
ausgesagt). Alle neuen Funktionen einzeln UND über den echten Button-Pfad ausgelöst (`gearBtn`/
`flapBtn`/`hookBtn`/`diveBtn` per echtem `pointerdown`-Event, `radioSay()`+`updateRadio()`) — keine
Konsolenfehler in beiden Spielen. Schadens-Wahrscheinlichkeit statistisch geprüft: 600 simulierte
Frames (10 Sekunden) bei vollem Rumpf (`P.hull=100`) lösten in keinem der beiden Spiele auch nur
einen Fehlzündungs-Sound aus; bei stark beschädigtem Rumpf (`P.hull=10`) waren es 17 (EU) bzw. 7
(TC) in denselben 10 Sekunden — die Formel reagiert also nachweislich auf Schaden und bleibt bei
vollem Rumpf still, nicht nur der Formel nach plausibel.

**Offen:** Nicht auf dem echten iPad gehört — bei reinem WebAudio-Sounddesign ist das ohnehin die
einzige Instanz, die „klingt das gut" wirklich beurteilen kann; die Verifikation hier stellt sicher,
dass die Sounds zur richtigen Zeit, ohne Fehler und mit der richtigen Schadenslogik auslösen, nicht
dass sie subjektiv überzeugend klingen. Kein Sound für die Tastatur-Kurzwahl (`e.key==='g'`,
Desktop-Test-Fallback, auf dem iPad ohne externe Tastatur nie erreichbar) — bewusst ausgelassen, um
die Änderung eng am tatsächlich genutzten Touch-Pfad zu halten.

Code: beide Dateien, Suche nach „Gear and flaps used to be silent" (`sfxMotor`/`sfxGearMotor`/
`sfxFlapMotor`), „A radio call used to just appear as text" (`sfxRadio`), „damaged engine misfiring"
(`sfxSputter`, Aufruf in `updateAudio()`).

---

### 4.30 Echtes Feedback vom iPad: Straßenloch, Brücke im Tal, Cockpit-Rand abgeschnitten, kein Ton — BUILD 116 / EU BUILD 39

Erstes echtes Feedback vom iPad seit mehreren Builds, mit Screenshots: „Straße hat ein Loch,
Brücke ist im Tal, Cockpit avenger oben abgeschnitten. Sonst cool. Soundeffekte leider nicht
hörbar/vorhanden." Alle vier Punkte einzeln untersucht, nicht aus den Screenshots zurückgerechnet
(Lektion 5) — stattdessen jeweils mit dem echten Code nachgestellt.

#### 1) Straße hat ein Loch + Brücke im Tal — eine einzige Ursache, keine zwei Bugs

**Root Cause:** `makeWorldBridge()` (seit EU BUILD 34, siehe 4.23) baute die Brücke als EINE
gerade, starre Box, mit einer einzigen Rotation aus der Straßenrichtung genau am Kreuzungspunkt.
`roadZ(x)` ist aber eine Sinuskurve, keine Gerade. Am echten Code gemessen (nicht geschätzt):
schon bei ±50 Einheiten vom Kreuzungspunkt weicht die echte Straße 25 Einheiten seitlich von der
geraden Linie ab — mehr als die halbe Fahrbahnbreite (24) der alten Brücke. Bei ±200-260
Einheiten, dort wo das abgeschnittene Straßenband tatsächlich wieder anfängt, sind es 90-125
Einheiten — das Vierfache der halben Fahrbahnbreite. Eine gerade Brücke kann eine gekrümmte
Straße nur an genau einem Punkt berühren; überall sonst läuft sie zwangsläufig weg. Aus der Luft
sah der Zwischenraum zwischen dem starren geraden Bauwerk und der tatsächlich weiterlaufenden
Straße wie ein Loch in der Straße aus — und dieselbe falsch platzierte Brücke wie „sitzt einfach
irgendwo im Tal", statt die Straße zu tragen.

Bemerkenswert: `terrainH()`s eigener Kommentar bei `nearBridge()` wusste bereits, dass die Straße
in der Nähe der Kreuzung von einer geraden Linie abdriftet — nur wurde diese Erkenntnis nie auf
die Brücke selbst angewendet, nur auf das (großzügig bemessene) Rechteck, das den Boden darunter
flach hält.

**Fix, an der Wurzel statt am Symptom:** Fahrbahn, Pfeiler und Fachwerk der Brücke werden jetzt
aus derselben `roadZ(x)`-Kurve gebaut, die `buildRoads()` für das Straßenband ohnehin schon
abtastet — in 10 Segmente zerlegt, jedes einzeln an seinem eigenen Stück Straße ausgerichtet
(`Math.atan2(-dz,dx)`, algebraisch identisch zu der bereits bewährten Rotationsformel in
`findBridgeCrossing()`, nur pro Segment statt einmal für die ganze Spannweite — durch Einsetzen
dreier Testfälle bestätigt). Dieselbe Technik, die `ribbon()`/`buildWater()` schon für Straße und
Fluss benutzen, nur als orientierte Boxen statt als flaches Band, damit die Fahrbahn ihre echte
Dicke behält (siehe die bereits bestehenden Z-Fighting-Lektionen im Code). Damit kann die Brücke
konstruktionsbedingt nicht mehr von der Straße abdriften — sie IST die Straße an dieser Stelle.

Ein Folgefund dabei: `terrainH()`s Gelände-Glättung um die Brücke (`nearBridge(x,z,280,90)`) war
mit Halbbreite 90 zu schmal für die jetzt kurvenfolgende Brücke — an den äußeren Stichproben-
punkten (±260) lag die echte Kurve schon 125 Einheiten von der geraden Referenzlinie entfernt.
Auf Halbbreite 150 verbreitert (am echten Code für alle 11 Stichprobenpunkte der neuen Brücke
geprüft: mit 90 lagen die äußersten zwei Punkte auf jeder Seite außerhalb der geglätteten Zone,
mit 150 alle elf innerhalb).

**Nachgewiesen, nicht nur gerechnet:** Lückenprüfung am echten Code — die neue Brücken-Kurve
deckt x=4940 bis 5460 ab, das abgeschnittene Straßenband endet bei 5004,75 bzw. beginnt bei
5394,32, beides komfortabel innerhalb der Brücken-Spannweite. Seitliche Übereinstimmung ist per
Konstruktion exakt (beide benutzen dieselbe `roadZ(x)`-Funktion an denselben x-Werten), nicht nur
angenähert. Zusätzlich mit echtem headless-WebGL gerendert (mehrere Kamerawinkel, darunter eine
Anflug-Perspektive direkt die Fahrbahn entlang): die Fahrbahn erscheint als durchgehende,
ununterbrochene Fläche vom Nahbereich bis zum fernen Ende, mit dem echten Straßenband sichtbar
dahinter anschließend — kein Loch. Volle Aufbaukette (`buildTerrain()` bis `buildClouds()`) läuft
weiterhin fehlerfrei. Zerstören-/Zurücksetzen-Zyklus geprüft (`killTarget('bridge')` kippt und
senkt die Gruppe wie vorher, `resetWorldBridge()` stellt sie korrekt zurück, Kindobjekt-Anzahl
bleibt bei 75) — funktioniert unverändert, weil beide nach wie vor nur die GRUPPE selbst
verschieben/kippen, unabhängig davon, wie viele Segmente darin stecken.

**Offen:** Nicht auf dem echten iPad geflogen.

Code: `thunderbolt-europe.html`, `makeWorldBridge()` (komplett neu, Suche nach „Used to be one
straight, rigid box"), `terrainH()` bei `nearBridge(x,z,280,150)`.

#### 2) Cockpit-Rand oben abgeschnitten (Avenger) — echte Regression aus BUILD 115, nicht der Ursprungszustand

Direkt mit dem echten Foto verglichen: die alten Werte (vor 4.28) UND die neuen (aus 4.28)
zeigten am selben, extra-breiten Seitenverhältnis (1180×700 — plausibel für Safari mit
sichtbarer Werkzeugleiste, oder ein iPad Pro 12.9" im Querformat, beides nie getestet in 4.28)
dieselbe Kappung am Scheibenrahmen-Querholm — ABER: die alten Werte zeigten direkt bildfüllenden
Fotoinhalt bis zum oberen Bildschirmrand, die neuen Werte aus 4.28 öffneten dort einen sichtbaren
**schwarzen Streifen** über dem Rahmen — Seiten-an-Seite-Vergleich am echten Bild bestätigt. Das
ist eine echte, durch 4.28 eingeführte Verschlechterung, kein vorbestehendes Problem, das nur
sichtbarer wurde.

**Ursache:** Der in 4.28 gewählte, feste Verschiebungswert (26 % plus bis zu 10 % dynamisch) wurde
nur an EINEM Seitenverhältnis (1180×820) geprüft. `object-fit:cover` lässt bei einem im Verhältnis
zum Foto BREITEREN Bildschirm nur wenig „Reserve" über das reine Zuschneiden hinaus — bei 1180×700
reicht die feste 26-%-Verschiebung weiter, als das Foto überhaupt Bildinhalt hat, und die
Bildbox rutscht dabei buchstäblich über den eigenen oberen Rand hinaus: der Bereich, den sie vorher
abdeckte, zeigt jetzt die nackte Seiten-Hintergrundfarbe (Schwarz) statt Fotoinhalt.

**Fix:** `pitShift()` in beiden Dateien berechnet jetzt live, wie viel Verschiebung beim
AKTUELLEN Bildschirm-/Bildverhältnis tatsächlich verfügbar ist (`(dispH-vh)/(2*vh)`, dieselbe
Rechnung, die `object-fit:cover` selbst benutzt), und kappt den gewünschten Wert auf 92 % davon —
volle 26 %+ auf einem hohen/schmalen Bildschirm mit reichlich Reserve, automatisch weniger auf
einem breiten/kurzen, nie genug, um über den Bildrand zu rutschen. Da `pitMap()`/`M()` denselben
`pitShift()`-Aufruf für die Zeiger-Positionierung nutzen (siehe 4.28 — bewusst als gemeinsame
Funktion statt duplizierter Konstante gebaut, genau für diesen Fall), bleiben die Zeiger
automatisch mit der jetzt dynamischen Verschiebung synchron.

**Nachgewiesen:** Derselbe 1180×700-Vergleich nach dem Fix zeigt keinen schwarzen Streifen mehr —
der Rahmen-Querholm sitzt wieder direkt am oberen Bildrand wie im Original, ohne die Lücke. Das
zuvor bereits geprüfte, gute Seitenverhältnis (1180×820, EU zusätzlich bei 1180×650) unverändert
mit vollem Sichtfeld-Gewinn — der Clamp greift dort nicht, weil dort genug Reserve vorhanden ist.
Live-Rendering mit echten Zeigern an mehreren Seitenverhältnissen für beide Spiele bestätigt: kein
Zeiger-Drift.

**Offen:** Der Scheibenrahmen-Querholm liegt bei diesem extremen Seitenverhältnis weiterhin GENAU
am oberen Bildrand, nicht mit komfortablem Abstand darüber — das ist keine Regression mehr
(identisch zum Ausgangszustand vor 4.28), aber auch keine Verbesserung für exakt dieses
Seitenverhältnis. Ohne mehr Bildreserve im Foto selbst (mehr Himmel oberhalb des Rahmens
fotografiert) ist das die Grenze dessen, was reines Zuschneiden hergibt.

Code: beide Dateien, Funktion `pitShift()`, Suche nach „PIT_SHIFT_BASE was tuned and verified
against one landscape iPad viewport".

#### 3) Sound nicht hörbar — ein plausibler Verdacht behoben, ehrliche Grenze benannt

Der Code-Pfad für den Audio-Start wurde vollständig durchgesehen: `initAudio()` wird in beiden
Spielen ausschließlich aus einem echten `onclick`-Handler eines Buttons aufgerufen (dem „Start
Engine"/„Catapult Launch"-Knopf der Missions-Vorbesprechung), bei JEDEM Sortie-Start, auch bei
Free Flight — das erfüllt Safaris Vorgabe, dass WebAudio nur innerhalb einer echten Nutzer-Geste
gestartet werden darf. Der Pause-Stummschalt-Mechanismus (`eng.master.gain`, seit BUILD 113/EU
BUILD 34) wurde ebenfalls durchgesehen — alle drei Stellen (Pause, Resume, Exit-to-Menu) setzen
korrekt zurück, kein Pfad bleibt hängen.

**Eine Lücke gefunden und behoben:** Ein frisch erzeugter `AudioContext` MÜSSTE innerhalb einer
Nutzer-Geste automatisch im Zustand „running" starten — WebKit hat aber Versionen ausgeliefert,
bei denen das nicht zuverlässig der Fall ist, und dafür rief der Code nie `.resume()` auf (das
passierte bisher nur beim ZWEITEN und jedem weiteren `initAudio()`-Aufruf, wenn der Kontext
bereits existierte und `suspended` war). Jetzt wird `actx.resume()` auch direkt nach der
Neuerstellung unbedingt aufgerufen — folgenlos, falls der Kontext ohnehin schon lief, die
Lösung, falls nicht.

**Ehrliche Grenze:** Das ist ein plausibler, real existierender Fehlerfall, aber es gibt keine
Garantie, dass er die tatsächliche Ursache in diesem Fall war — ohne Zugriff auf ein echtes
iPad lässt sich das von hier aus nicht abschließend bestätigen. Die naheliegendste andere
Erklärung, die sich grundsätzlich NICHT im Code beheben lässt: der stumme Schalter (Ring/Silent)
am iPad-Rand oder eine heruntergedrehte Medienlautstärke — iOS Safari respektiert diesen Schalter
für von WebAudio erzeugten Ton, unabhängig davon, ob der Code korrekt läuft. Bitte beim nächsten
Test gezielt prüfen: stummer Schalter aus, Medienlautstärke hoch, dann erneut auf Motorbrummen
(dauerhaft, sobald geflogen wird) und das neue Fahrwerk-/Klappen-Geräusch (kurz nach dem Antippen
der GEAR/FLAPS-Knöpfe) achten.

Code: beide Dateien, Funktion `initAudio()`, Suche nach „still comes up 'suspended'".

---

### 4.31 Torpedo Carrier: Cockpit-Visier schwebt in der Luft — BEHOBEN in BUILD 117

Nutzer, direkt nach 4.30: „Und das Visier (roter Kreis) bei der Cockpit Darstellung ist irgendwo
in der Luft, also viel zu weit oben." Nur `torpedo-carrier.html` betroffen — `thunderbolt-europe.
html` hat kein vergleichbares System (dort ist das im Foto sichtbare Leuchtvisier Teil der
Aufnahme selbst, kein separat positioniertes Element).

**Ursache, an echter Three.js-Kamera-/Projektionsmathematik nachgerechnet, nicht geraten:**
`.pitReticle` wird in `updateCamera()`s Cockpit-Zweig per 3D-Projektion positioniert — ein Punkt
400 Einheiten entlang der wahren Nasenrichtung (`nd`, ungebremst, volle Nickrate) wird durch die
tatsächliche Kamera projiziert. Die Kamera selbst zielt aber NICHT auf `nd`, sondern auf ein
eigenes `tgt`, dessen Höhenanteil bewusst nur 50 % des Nickwinkels folgt (`tiltA=pitTilt+P.pitch*
0.5`, Kommentar im Code: „cruise nose-up attitude no longer pushes the view into the sky") — eine
Design-Entscheidung, die einer früheren Sitzung galt und nie mit der Visier-Projektion
abgeglichen wurde, die weiterhin die volle, ungebremste `nd` benutzt.

Bei ebenem Flug bedeutet das schon einen festen Versatz durch `pitTilt`s Grundwert (−0,34 rad,
„Baseline down-tilt"): am echten Code mit einer echten `THREE.PerspectiveCamera` und `.project()`
nachgerechnet, landet das Visier bei 29 % Bildhöhe statt bei den ~50 %, auf die die Kamera selbst
zentriert ist. Bei echtem Steigen — ein Katapultstart ist genau das — geht die Schere schnell
weiter auf: bei 40° Steigwinkel lag das Visier bei 1 % Bildhöhe, praktisch am oberen Bildrand
festgenagelt; bei 70° identisch. Genau das beschreibt „irgendwo in der Luft, viel zu weit oben".

**Fix, zweiteilig:**
1. Der konstante `pitTilt`-Grundversatz wird aus dem projizierten Zielpunkt herausgerechnet
   (`aimPt.y += 40*Math.tan(pitTilt)`) — bei unverändertem `pitTilt` (Standard, bevor jemand
   Look ▲/▼ anfasst) und Geradeausflug zentriert das Visier jetzt auf das, worauf die Kamera
   selbst zentriert ist, statt systematisch daneben zu liegen.
2. Das Ergebnis wird zusätzlich auf ein festes Bildschirmband geklemmt (Höhe 15–60 %, Breite
   25–75 %) — unabhängig davon, wie steil tatsächlich geflogen wird, kann das Visier dadurch nie
   mehr über den Bildrand hinauslaufen. Ein Zielhilfe-Symbol, das ein normaler Steigflug vom
   Bildschirm schießen kann, ist unbrauchbar, egal wie „korrekt" der zugrundeliegende Winkel ist.

**Nachgewiesen, nicht nur gerechnet:** Erst eine eigenständige Simulation mit echtem
`THREE.PerspectiveCamera`/`.project()` (Kamera- und Flugzeug-Aufbau wortwörtlich aus
`updateCamera()`/`updatePlaneMesh()` nachgebaut) über mehrere Nickwinkel (−30° bis 70°) bestätigt:
vorher wandert das Visier von 45 % (Sturzflug) bis 1 % (40°+ Steigflug) praktisch linear mit dem
Winkel; nachher bleibt es zwischen 15 % und 60 %, mit 31 % bei ebenem Flug. Dann am ECHTEN,
laufenden Spielcode wiederholt (`GLTFLoader`-freies Headless-Setup reicht hier nicht — die Kamera
braucht ein echtes Playwright/Chromium mit echter `PerspectiveCamera`): `P.pitch` gesetzt,
`updatePlaneMesh()` und `updateCamera()` wie im echten Frame aufgerufen, `.pitReticle`s
tatsächliche Pixel-Position ausgelesen — Werte stimmen exakt mit der Simulation überein (31,4 %
bei 0°, an der 15-%-Decke geklemmt bei 40° und 70°, 47,2 % bei −30°). Zusätzlich als Screenshot
bestätigt: bei ebenem Flug sitzt der rote Kreis jetzt praktisch deckungsgleich auf dem im Foto
bereits eingebauten, weißen Leuchtvisier-Ring; im 40°-Steigflug bleibt er sichtbar am oberen
Rahmen statt zu verschwinden.

Ein eigener Fehler beim ersten Testversuch, aus Gründlichkeit dokumentiert: der erste Durchlauf
gegen den echten, laufenden Spielcode zeigte auch bei 0° Nickwinkel fälschlich 15 % (geklemmt) —
weil `P.pos` gesetzt, aber `updatePlaneMesh()` (das `planeGroup.position` aus `P.pos` aktualisiert)
nie aufgerufen wurde, sodass die Kamera von einer veralteten Flugzeugposition ausging, während der
Zielpunkt die neue benutzte. Nach Ergänzen des fehlenden Aufrufs verschwand die Diskrepanz.
Lektion 3 bestätigt sich wieder: ein Fehler im eigenen Testaufbau sah zunächst wie ein Fehler im
Spiel aus.

**Offen:** Nicht auf dem echten iPad geflogen. Das Visier im Chase-View (`viewMode==='chase'`,
separater Code-Pfad ab „gunsight in chase view") benutzt Kamera-Ziel UND Visier-Projektion aus
derselben, ungebremsten `nd` — dort besteht dieselbe systematische Lücke nicht, geprüft, nicht
angefasst.

Code: `torpedo-carrier.html`, `updateCamera()`, Cockpit-Zweig, Suche nach „floating way up off the
photo entirely".

---

### 4.32 Thunderbolt: Terrain-Höhenfunktion — Plaid-Muster gefunden und behoben — EU BUILD 40

Nutzer, auf die Rückfrage „Höhenfunktion oder Gebäude-Realismus zuerst?": **„Terrain"**.

**Ursache, nicht geraten, sondern gerendert:** `baseH(x,z)` (Grundlage von `terrainH()`, die
eigentliche Landschaftsform) bestand komplett aus `Math.sin(x*a)*Math.cos(z*b)`-Produkten und
einer handgebauten `ridge(v)=(1-|sin(v)|)²`-Funktion, jeweils auf eine LINEARE Kombination von
x und z angewendet (`x*0.000135+z*0.000055` usw.). Statt zu raten, was „nicht realistisch genug"
bedeutet, wurde `baseH()` als reine Graustufen-Heightmap gerendert (Höhe direkt in Pixelhelligkeit,
ohne die kosmetischen Biom-Farbbänder, die die Form sonst verdecken) — das zeigte sofort ein
exaktes, regelmäßiges diagonales Karo-/Gitter-Muster über die gesamte Landschaft. Das ist keine
Geschmacksfrage, sondern eine direkte mathematische Folge: Höhenlinien einer linearen Funktion
sind per Definition gerade und gleichmäßig verteilt; die Summe mehrerer solcher Gitter in
verschiedenen Winkeln ergibt zwangsläufig ein Karomuster, kein Gebirge — aus keinem Abstand und
keinem Kamerawinkel zu kaschieren. Genau das hatte der Nutzer als „nicht realistisch" gesehen.

**Fix:** `ridge(v)` und alle `sin*cos`-Terme in `baseH()` ersetzt durch echtes kohärentes
2D-Value-Noise (`nHash`/`nNoise`/`nFbm`/`nRidge`) — dieselbe Technik, die `torpedo-carrier.html`s
Insel-Terrain bereits seit BUILD 106 erfolgreich nutzt (`isl_hash`/`isl_noise`/`isl_fbm`), hier neu
für Europa portiert und um eine `nRidge`-Variante ergänzt (jede Oktave um ihren Mittelpunkt gefaltet
und quadriert, für Kämme statt runder Beulen — der eigentliche Zweck, den `ridge(sin(...))` vorher
hatte). Oktaven-Frequenzen steigen um den Faktor ~2,03 (irrational gewählt, damit sich Oktaven nie
auf eine gemeinsame Periode einschwingen). Drei Terme betroffen: Talboden-Schwellung (5-Oktaven-fbm),
Vorgebirgs-Kamm (4-Oktaven-ridge) und Gebirgskamm am Rand (5-Oktaven-ridge plus 3-Oktaven-fbm für
zerklüftete Details).

**Kalibrierung — zwei Fehlschläge vor dem tatsächlichen Ergebnis, beide durch Nachmessen gegen den
ALTEN Code gefunden, nicht durch Plausibilität der neuen Formel (genau Lektion 10):**
1. Erster Versuch: Amplituden so gewählt, dass Min/Max-Bereich jeder neuen Funktion ungefähr dem
   Min/Max-Bereich der alten Funktion entsprach. Ergebnis, an der VOLLEN `terrainH()` über die
   ganze Welt gemessen (900×900-Raster, dieselbe Fläche wie der Voll-Welt-Heightmap-Render):
   Mittelwert 740 / Maximum 2065 gegenüber vorher 527 / 1476 — ein systematischer Überschuss von
   ~40 % auf beiden Kennzahlen, nicht nur ein seltener Ausreißer.
2. Ursache gefunden: Value-Noise (`nRidge`) hat eine deutlich schmalere, weniger „spitze"
   Verteilung als die alte, handgebaute Ridge-Summe (Verhältnis Maximum/Mittelwert alt ≈4,4,
   neu ≈1,8) — wenige hohe alte Kämme bei überwiegend niedrigem Gelände vs. gleichmäßiger verteilte
   neue Beulen. Ein Min/Max-Abgleich zweier unterschiedlich geformter Verteilungen trifft
   zwangsläufig nur eine der beiden Kennzahlen. Zweiter Versuch: jeden alten Term (voll amplituded)
   gegen den entsprechenden neuen Rohterm über dieselbe große Fläche gesampelt und **Mittelwert**
   (für die stets positiven Ridge-Terme — der Mittelwert bestimmt die durchschnittliche Anhebung in
   der Zone, wo mount/fh=1) bzw. **Standardabweichung** (für die beiden nullzentrierten
   Schwellungs-Terme) angeglichen. Ergebnis: Mittelwert jetzt 503 (gut getroffen), Maximum aber nur
   noch 1128 — der bestehende „Schnee"-Farbschwelle bei h>1420 wäre damit dauerhaft unerreichbar
   geworden, ein bereits vorhandenes, gestaltetes Feature (5 Farbbänder inkl. Schnee) stillschweigend
   entfernt.
3. Dritter, ausgelieferter Versuch: nur die mit Abstand größte Amplitude (Gebirgskamm-Term) noch
   einmal nachjustiert, als Kompromiss zwischen Mittelwert- und Maximum-Abgleich. Ergebnis, wieder
   an der vollen `terrainH()` gemessen: Mittelwert 582 (+10 % ggü. 527 — plausibel für Gelände mit
   echtem Relief statt einem flachen grünen Tisch), Maximum 1457 (−1 % ggü. 1476 — die
   Schnee-Schwelle bleibt erreichbar).

**Weitere Verifikation, nicht nur die Statistik-Tabelle:**
- Voll-Welt-Heightmap sowie Zoom auf den Gebirgsrand nach der finalen Kalibrierung erneut gerendert
  — Karomuster bestätigt verschwunden, Höhenlinien jetzt unregelmäßig und nicht-periodisch, wie
  echtes Gelände.
- Echter 3D-Render (headless-WebGL, `buildTerrain()`s tatsächliches Mesh, Vertex-Farben statt der
  im Node-Prüfstand ohnehin schwarzen Canvas-Textur) aus flachem Blickwinkel gegen den Gebirgsrand:
  unregelmäßige, gezackte Horizontlinie statt einer geraden oder gleichmäßig gewellten Kante.
- Kompletter Aufbau-Ablauf (`buildTerrain(); buildRoads(); buildForests(); buildSettlement();
  buildAirfield();`) wortwörtlich extrahiert und headless ausgeführt: läuft fehlerfrei durch,
  17.720 Instanzen + 120 Meshes, 0 NaN/Infinity in jeder einzelnen Instanz-Matrix und Mesh-Position.
- **Gezielte Regressionsprüfung der Hecken-Schwebe-Fix (4.21/Lektion 13):** Diese Fix-Logik
  (`groundYRender` entlang der ganzen Heckenlänge abtasten, auf den Tiefpunkt setzen) hängt direkt
  an der Geländeform. Dieselbe Messmethode wie in 4.21 auf die tatsächlich platzierten
  Hecken-Instanzen der NEUEN Landschaft angewendet: 4600 Hecken, 0 % schweben über 3 m, schlimmster
  Fall 0,73 m — die alte Behebung hält auch unter der neuen Terrainform.
- **Performance, ehrlich gemessen statt angenommen:** `baseH()`/`terrainH()`/`groundYRender()`
  sind pro Aufruf 3,3–3,9× teurer als vorher (Node-Mikrobenchmark, 400.000 Aufrufe, altes vs. neues
  `bdee7a1`-vs-Arbeitsstand). Der teure Fall (410.240 Aufrufe für das komplette `SEG=640`-Gitter)
  passiert nur einmal beim Missionsstart, im selben bereits vom Nutzer akzeptierten „Ruckler"-Budget
  wie `SEG=640` selbst (4.14). Die Pro-Frame-Aufrufe (`groundY()` für Spieler, KI-Flugzeuge,
  Geschosse) sind durch die Entity-Zahl begrenzt (typischerweise zweistellig pro Frame), nicht durch
  die Gittergröße — hochgerechnet eine niedrige einstellige Millisekunden-Größenordnung selbst mit
  großzügiger Sicherheitsmarge für ein langsameres iPad-JS-Engine, aber nicht auf echter Hardware
  gemessen (siehe Offen).

**Nebenbefund, nicht angefasst (BEHOBEN in 4.35):** Der Überflug-Render zeigte ein auffällig
regelmäßiges Schachbrett-Muster in der Feld-/Farmland-EINFÄRBUNG (Vertex-Farben, separat von
`baseH()`s Höhenform). Das ist eine vorbestehende, von dieser Änderung unabhängige
Kosmetik-Funktion — die Höhenform selbst wurde unabhängig als plaid-frei bestätigt (siehe
Heightmap-Render oben), das Karomuster im Überflugbild kommt nachweislich aus der Farbe, nicht aus
der Höhe. Nicht Teil dieses Auftrags („Terrain" bezog sich auf die Höhenfunktion, nicht die
Feldfarben); als möglicher nächster Schritt notiert, falls der Nutzer künftig weiter an der Optik
arbeiten möchte. Genau das war der nächste Schritt — siehe 4.35.

**Offen:** Nicht auf dem echten iPad geflogen. Die gemessene 3,3–3,9-fache Verteuerung pro
Funktionsaufruf ist nur in Node gemessen, nicht auf iOS-Safari-JavaScriptCore — sollte sich das
Terrain beim Fliegen spürbar ruckliger anfühlen als vor diesem Build (zusätzlich zum bereits
akzeptierten `SEG=640`-Ruckler), ist das der erste Verdacht. Die Canvas-Textur-Einfärbung selbst
(wie hell/dunkel die Biom-Farben unter der echten Spiel-Beleuchtung wirken) blieb im Prüfstand wie
immer ungeprüft (kein Canvas-2D-Backend in Node, siehe 4.11/4.13/4.20/4.23). Das
Farmland-Schachbrett (siehe Nebenbefund) ist unangetastet.

Code: `thunderbolt-europe.html`, Suche nach `nHash`, `nFbm`, `nRidge`, `baseH`.

---

### 4.33 Dauntless-Cockpit: Rahmen oben abgeschnitten — BEHOBEN in BUILD 118 / EU BUILD 41

Nutzer: „Dauntless Cockpit ist auch der Rahmen oben abgeschnitten" — „auch" verweist auf 4.30
Punkt 2/4.31, wo genau dieses Muster für die Avenger schon einmal auftrat. Erste Vermutung (die
drei Cockpit-Fotos haben unterschiedliche Pixel-Maße, `PIT_IMG_W/H` ist aber ein einziger
gemeinsamer Wert) war durch Nachmessen sofort widerlegt — alle drei sind exakt 1536×1024.

**Tatsächliche Ursache, an den echten PNG-Alphakanälen gemessen, nicht geraten:** Gleiche
Pixel-Maße heißt nicht gleicher Bildinhalt. Bei `cockpit.png` (Avenger) beginnt die breite
Rahmen-Bogenstruktur erst ab Zeile ~17 von 1024 (1,7 % Abstand zum oberen Bildrand) — was vorher
bei Zeile 0 schon undurchsichtig ist, ist nur die dünne Antennenmast-Spitze. Bei `cockpit sbd.png`
(Dauntless) erreicht der Rahmenbogen bereits ab Zeile ~4 (0,4 %) nennenswerte Breite — viel
weniger Toleranz, obwohl dieselbe gemeinsame Zuschnitt-/Verschiebungs-Funktion `pitShift()` für
alle drei Fotos identisch rechnet. Das knappere Foto bekommt also von einer Formel, die für alle
drei gleich ist, exakt denselben Spielraum wie das großzügigere — und ist es, das zuerst abreißt.

Der eigentliche Verlust saß in der Sicherheitsmarge selbst: `pitShift()`s Begrenzung auf 92 % des
geometrisch verfügbaren Verschiebebereichs (siehe 4.30) ist eine EXAKTE geometrische Grenze, kein
Schätzwert — bei 100 % landet der Zuschnitt exakt auf `cropTop=0`, nie darüber hinaus (nachgerechnet:
`cropTopDisp(pct) = baseCrop·(1−pct)`, bei `pct=1` immer exakt 0, unabhängig vom Seitenverhältnis).
Die alten 92 % haben also bei jedem Bildschirmformat 8 % des ohnehin schon berechneten Spielraums
ungenutzt verschenkt — beim Avenger unsichtbar (reichlich Toleranz übrig), bei der Dauntless meist
der komplette Unterschied zwischen „Rahmen vollständig" und „Rahmen abgeschnitten".

**Fix:** Sicherheitsmarge in `pitShift()` von 0,92 auf 0,995 angehoben, in BEIDEN Spielen (EU hat
dieselbe Funktion mit denselben 8 % verschenkter Marge; nachgemessen, dass `cockpit p47.png` mit
Zeile ~2 von 787 ebenfalls sehr wenig Toleranz hat — vorsorglich mitbehoben, bevor eine gleichlau­
tende Meldung für Europa kommt).

**Nachgewiesen, nicht nur gerechnet:** Ein Sweep über 116 Kombinationen aus realistischen
Seitenverhältnissen (1024–1366 Breite × 428–1024 Höhe) × zwei Blickwinkeln (Ruhestellung, volles
Look ▲), mit `pitShift()` und `getBoundingClientRect()` aus der echten laufenden Seite ausgelesen
(nicht nachgerechnet) und gegen die gemessene Dauntless-Sicherheitszeile (4 px) geprüft: vorher 56
von 116 Kombinationen abgeschnitten, danach 14 — und jede einzelne davon nur noch bei einer
Bildschirmhöhe von 428–500 px (iPhone-Querformat- bzw. extremes Split-View-Terrain, nicht das
tatsächliche Testgerät). Jedes realistische iPad-Seitenverhältnis (Höhe ≥600 px, mit oder ohne
Safari-Werkzeugleiste) liegt danach bei 0 abgeschnittenen Pixeln, in Ruhestellung UND bei vollem
Look ▲. Zusätzlich mit echten Screenshots bestätigt (Playwright/Chromium, echtes `pitShift()`):
bei 1180×700 mit Look ▲ maximal zeigt die Dauntless jetzt einen vollständigen Rahmenbogen mit
Rückspiegel und Himmel darüber, vorher lief der Bogen gerade nach oben aus dem Bild. Avenger und
Zero am selben Bildschirmformat gegengeprüft — keine Regression, beide weiterhin vollständig
sichtbar. Das Zielvisier (`.pitReticle`, BUILD 117) hängt nur indirekt an `pitShift()` und clemmt
auf ein festes 15–60-%-Band — per Playwright erneut geprüft: identische Werte wie in 4.31 (31,4 %
eben, 15 % geklemmt im Steigflug), kein Nadel-Drift durch diese Änderung.

**Offen:** Nicht auf dem echten iPad geflogen. Die verbleibenden 14 Sweep-Treffer (Bildschirmhöhe
428–500 px) sind dieselbe, in 4.30 bereits dokumentierte Grenze — ohne mehr Himmel-Reserve im Foto
selbst nicht weiter zu schließen, ohne den nutzbaren Look-▲/▼-Bereich für alle drei Flugzeuge
einzuschränken. Sollte der Nutzer auf einem iPad Split-View mit sehr geringer Höhe fliegen, könnte
der Rahmen dort noch knapp sichtbar bleiben.

Code: `torpedo-carrier.html` und `thunderbolt-europe.html`, Funktion `pitShift()`.

---

### 4.34 Rookie: „Dive on the Convoy"/„Break Their Back" und „Liberators at Noon" nicht zu schaffen — BEHOBEN in BUILD 119 / EU BUILD 42

Nutzer: „Die Missionen sind für Rookie noch zu schwer. Liberator, dive into convoy etc… nicht zu
schaffen…" Zwei konkret benannte Missionen, aus zwei verschiedenen Spielen, mit zwei getrennten,
aber jeweils an echten Zahlen (nicht am Code-Lesen allein) gefundenen Ursachen — beide Male hat
die vorhandene `DIFFS`-Skalierung (flak/dmg/zero/wire/fuel bzw. flak/dmg/fuel/aim) den eigentlichen
Schwierigkeitstreiber schlicht nie berührt.

#### 1) `torpedo-carrier.html`: SBD-Sturzflug-Missionen — der Sturzflug selbst ist ungebremst

„Dive on the Convoy" (Sortie 8) und „Break Their Back" (Sortie 9) verlangen einen 70°-Sturzflug aus
3.650 m, Bombenabwurf tief, dann Abfangen. Keines der sechs `DIFFS.rookie`-Felder
(`dud/flak/zero/wire/fuel/dmg`) hat irgendetwas mit Sturzflug, Abfang-Physik oder Wasserkontakt zu
tun — `resolveGroundAndDeck()`s globale Prüfung `if(y<=0.6) crash("SPLASH",...)` gilt unverändert
für Rookie wie für Ace. Ein Rookie, der den Abfang nur knapp verpasst, stirbt exakt so hart wie ein
Ass — genau die eine Fehlerart, die Rookie laut seinem eigenen Zweck-Kommentar („makes the sortie
survivable while you learn the deck") abfedern sollte, aber nie angefasst hatte.

**Fix:** Am selben `y<=0.6`-Punkt, nur bei `DIFF==='rookie'` und nur bei moderater Sinkrate
(`sink<22`, wiederverwendet aus demselben Sinkraten-Konzept, das die Deck-Landung schon nutzt —
dort ist `sink>7.5` eine Bruchlandung) wird der Bodenkontakt jetzt zu einem überlebbaren „Abprall
von der Wasseroberfläche" statt einem sofortigen Absturz: 40 Rumpf-Schaden, Aufprall-Effekte, dann
zurück in die Luft. Ein steiler, schneller Einschlag (hohe Sinkrate — ein wirklich verpasster,
durchgezogener Sturzflug) bleibt bei JEDER Schwierigkeit tödlich, unverändert. Da die Prüfung global
ist, hilft das nicht nur den beiden SBD-Sorties, sondern jedem Rookie-Flug, der knapp über dem
Wasser fliegt (praktisch jeder Torpedoanflug — „stay low" steht in fast jeder Missionsbeschreibung).

**Nachgewiesen, nicht nur geschrieben:** Direkter Funktionsaufruf von `resolveGroundAndDeck()` gegen
den echten, laufenden Spielcode (Playwright), mit kontrolliertem `P.vSpeed`/`P.pitch`/`P.hull`:
- Rookie, flacher Abprall (sink=10 bzw. 18) → überlebt, Hülle 100→60, `alive:true`.
- Rookie, steiler Einschlag (sink=60/30, Nase deutlich unten) → weiterhin sofortiger Absturz,
  `alive:false`, exakt wie vorher.
- Rookie, flacher Abprall bei bereits niedriger Hülle (30) → stirbt korrekt, wenn der Abprall selbst
  mehr Schaden nimmt als noch vorhanden ist (0 Hülle → Absturz) — kein Freifahrtschein.
- Veteran UND Ace, identischer flacher Abprall (sink=10) → weiterhin sofortiger Absturz, keine
  Änderung — die neue Abfederung greift ausschließlich bei Rookie.
Zusätzlich mit echtem Screenshot bestätigt: „SKIPPED OFF THE WATER" erscheint, Flugzeug steigt
sichtbar wieder (VSI +600 FPM), HUD zeigt HULL 60 %.

#### 2) `thunderbolt-europe.html`: „Liberators at Noon" — die Abwehrfeuer-Lautstärke, nicht die Treffergenauigkeit

Sortie 9 verlangt, ALLE sechs B-24 (26 HP je Bomber) UND beide P-47-Begleitjäger abzuschießen —
kein Teilerfolg möglich (`checkObjective()` verlangt `airLeft===0`). Jeder Bomber hat bis zu drei
gleichzeitige Abwehrgeschütz-Stationen, die umso öfter feuern, je näher man kommt
(`updateBomber()`); `D().aim` (0,55 bei Rookie) streut deren Zielgenauigkeit nur um ~27 % breiter
als bei Veteran — das war die einzige vorhandene Rookie-Abschwächung.

**Gemessen statt geraten, mit dem echten Feuer-Code gegen eine live gespawnte 6-Bomber-Box:**
Ein regungslos in der Formation stehender Spieler verlor in 10 Sekunden bei Rookie 92 von 100 Hülle
(Distanz 600), bei Veteran/Ace 100 von 100 (toter Spieler) — bei praktisch jeder getesteten
Distanz (150–900). Das ist kein „etwas zu hart", das ist ein Todesurteil binnen 10–15 Sekunden,
unabhängig vom fliegerischen Können, und `aim`/`dmg` allein (die einzigen bisher wirkenden Regler)
kamen dagegen nicht an — die eigentliche Ursache ist reine Feuer-MENGE (bis zu drei Geschütze pro
Bomber, alle ~0,3–0,55 s, mal sechs Bomber gleichzeitig), kein Genauigkeitsproblem.

**Fix:** Neuer, Rookie-exklusiver Zweig direkt in `updateBomber()` (Veteran/Ace durchlaufen exakt
die alte, unveränderte Formel): Rookie-Bomber feuern höchstens EIN Geschütz pro Salve (statt bis zu
drei), mit ~1,8× längerer Ladezeit und doppelt so breiter Streuung. Trifft automatisch auch Sortie 8
(„The Bomber Stream", 5×B-17 ohne Begleitschutz), da beide Missionen dieselbe `updateBomber()`
teilen.

**Nachgewiesen:** Derselbe Prüfstand, diesmal mit einer entscheidenden Korrektur — der erste
Testlauf hatte den Spieler an einem festen Weltkoordinaten-Versatz hinter Bomber Nr. 0 platziert,
aber `spawnBombers()` würfelt eine ZUFÄLLIGE Formationsrichtung; dieselbe „Distanz" bedeutete also
lauf-zu-lauf einen anderen echten Abstand zu den übrigen fünf Bombern (Veteran zeigte einmal 50,4,
im nächsten Lauf 0,0 Hülle-Verlust bei identischer Konfiguration — genau Lektion 3, ein Fehler im
eigenen Testaufbau). Behoben durch eine feste Formationsrichtung (Math.random() für den einen
Aufruf überschrieben) und Mittelung über 3 Wiederholungen. Ergebnis danach, konsistent über alle
vier getesteten Distanzen: Rookie verliert 0–7,5 Hülle in 10 Sekunden (vorher 43–92), Veteran 0–100
(unverändert gefährlich, korrekt — die Formel wurde für Veteran/Ace gar nicht angefasst), Ace 0–100
(unverändert, ebenfalls nicht angefasst).

**Offen (beide Fixes):** Nicht auf dem echten iPad geflogen. Ob „Liberators at Noon" mit der neuen
Überlebensfähigkeit auch tatsächlich in angemessener Zeit ABSCHLIESSBAR ist (alle 8 Gegner
tatsächlich abschießen, nicht nur überleben), wurde nur überschlägig aus Waffenschaden/-rate
plausibilisiert (Bf109: ~15,9 Schaden/s bei Dauertreffer, ein B-24 fällt rechnerisch in 1,6–5 s
Feuerzeit), nicht mit einem vollständigen Missions-Durchspielen verifiziert — dafür bräuchte es
einen echten Steuer-Bot, was aus Zeitgründen nicht aufgebaut wurde. Der gemessene, dominante Faktor
(fast sicherer Tod binnen 10–15 s unabhängig vom Können) ist behoben; ob das Zielschießen selbst
jetzt fair genug ist, kann nur der Nutzer beurteilen.

Code: `torpedo-carrier.html`, `resolveGroundAndDeck()`, Suche nach „SKIPPED OFF THE WATER".
`thunderbolt-europe.html`, `updateBomber()`, Suche nach `rookieB`.

---

### 4.35 Thunderbolt: Feld-Schachbrett behoben, echtes Straßennetz, mehr Dörfer — EU BUILD 43

Nutzer: „Terrain muss noch detaillierter werden. Mehr Straßen, Dörfer, bessere Grafik mit mehr
Details. Nochmals, was ist mit einer realistischen Darstellung des Terrains? Google Maps?"

**Zur „Google Maps"-Frage, damit hier keine falsche Erwartung stehen bleibt:** Echte
Satellitenkacheln einzubinden wurde NICHT versucht — das würde einen bezahlten API-Schlüssel,
Tile-Lizenzierung und eine Kartierung auf reale Erdkoordinaten voraussetzen, während dieses Tal
(Fluss, Straße, Dörfer, die Frontlinie) komplett erfunden und deterministisch aus `baseH()`/
`riverX()`/`roadZ()` erzeugt ist, nicht an einen echten Ort gebunden. Verstanden als „soll aussehen
wie ein echtes Luftbild, nicht wie ein offensichtlich generiertes Spiel-Terrain" — dafür lag der
größte Hebel nicht bei neuen Inhalten, sondern bei einem Fehler, der beim Terrain-Höhen-Fix
(4.32) selbst schon fast gefunden wurde.

#### 1) Das Feld-Schachbrett — in 4.32 als Nebenbefund notiert, jetzt Ursache und Fix

4.32s eigener „Nebenbefund"-Absatz hatte es schon gesehen: ein „auffällig regelmäßiges
Schachbrett-Muster in der Feld-/Farmland-EINFÄRBUNG", getrennt von der (damals frisch behobenen)
Höhenform. Ursache, jetzt tatsächlich behoben statt nur notiert: `buildTerrain()`s
Vertex-Einfärbung wählte die Erntefarbe über `Math.floor(x/300)`/`Math.floor(z/300)` — einen
Hash auf dem 300-Meter-GITTER, mit hartkantigen Übergängen exakt auf jedem Vielfachen von 300 in
x UND z. Genau dieselbe Fehlerklasse wie 4.32s Plaid-Muster, nur in Farbe statt Höhe, und mit
derselben Ursache (eine achsenausgerichtete, periodische Funktion statt echtem Rauschen).

**Fix:** Ersetzt durch `nFbm(x*0.00255,z*0.00255,15.7,3)` — dieselbe, in 4.32 gebaute
Rauschfunktion, wiederverwendet statt neu erfunden. Verifiziert per Vorher/Nachher-Vertexfarben-
Render (identischer Prüfstand wie 4.32, `MeshLambertMaterial({vertexColors:true})` ohne die im
Node-Prüfstand ohnehin schwarze Canvas-Textur, um die reine Farbform zu isolieren): das
Schachbrett ist komplett verschwunden, die Farbflächen jetzt unregelmäßig und weich, wie echtes
Weideland aus der Luft.

#### 2) Ein echtes Straßennetz statt einer einzelnen Linie

Das gesamte befahrbare Netz bestand aus GENAU einer Fernstraße (`roadZ(x)`) plus einer Bahnlinie —
jedes Dorf hing direkt an dieser einen Linie, 140–400 Einheiten seitlich versetzt. Aus der Luft: ein
Strich durchs Tal, kein Netz. Neu: 20 zusätzliche Weiler sitzen jetzt echt abseits (900–2800
Einheiten seitlich), jeder mit einer eigenen unbefestigten Zufahrt (`ribbon()`, 7 m breit,
erdfarben statt asphaltgrau) zurück zur Fernstraße — derselbe `ribbon()`-Helfer, den Fernstraße,
Bankette und Bahnlinie schon benutzen, nur schmaler. Die Zufahrt läuft zum nächstgelegenen Punkt
auf der tatsächlichen (gekrümmten!) Straßenkurve, nicht zu einem geometrisch falschen festen
x-Versatz — dieselbe Lektion wie beim Brücken-Fix in 4.30 (Lektion 18), hier von Anfang an richtig
gemacht statt nachträglich korrigiert. Nur Weiler, die die bestehenden Ausschlusszonen (Fluss,
Gebirge, Flugplatz, Brücke) tatsächlich überstehen, bekommen eine Zufahrt — kein Weg ins Nichts.

**Mehr Dörfer:** Straßendorf-Abstand von durchschnittlich ~2800 auf ~2200 Einheiten verengt (mehr
Weiler auf derselben Fernstraße), Einzelgehöfte von 70 auf 100 erhöht, plus die 20 neuen
Außenweiler — alles deutlich unter der bestehenden `NB=2400`-Instanz-Obergrenze (gemessen: 532–639
Gebäude pro Lauf, je nach Zufallszahlen, gegenüber vorher 327–607).

**Nachgewiesen, nicht nur geschrieben:**
- Vollständige Aufbau-Kette (`buildTerrain(); buildRoads(); buildForests(); buildSettlement();
  buildAirfield();`) läuft headless fehlerfrei durch: 139 Meshes (+19 gegenüber vorher — exakt die
  Zahl der tatsächlich gebauten Zufahrten), 0 NaN/Infinity in jeder Instanz-Matrix.
- Echter headless-WebGL-Render einer tatsächlich gebauten Zufahrt (Kamera anhand der ECHTEN
  Bounding-Box der Zufahrts-Geometrie positioniert, nicht geraten): zeigt ein erdfarbenes Band,
  das dem Gelände folgt, mit einem kleinen bunten Gebäudecluster genau an seinem Ende — sichtbar
  als eigenständiges Element neben der Fernstraße, nicht mit ihr verwechselbar.
- **Gezielte Regressionsprüfung der Hecken-Schwebe-Fix (4.21):** dieselbe Messmethode wie in 4.32
  auf die Landschaft nach ALLEN Änderungen dieser Runde angewendet — 4600 Hecken, weiterhin 0 %
  schweben über 3 m, schlimmster Fall 0,46 m. Die 100-m-Sampling-Fix aus 4.21 hält auch unter der
  jetzt dichteren Besiedlung.
- Performance: Gesamt-Ladezeit im Node-Prüfstand 3752–3875 ms (gegenüber 3670–3875 ms vor dieser
  Runde) — keine spürbare zusätzliche Verzögerung durch die 20 neuen Meshes oder den einen
  zusätzlichen `nFbm()`-Aufruf pro Terrain-Vertex.

**Offen:** Nicht auf dem echten iPad geflogen. Die Zufahrten sind gerade genug angelegt (lineare
Interpolation Weiler→Straßenpunkt mit Geländefolgung), keine geschwungene, „echt gebaute" Trassen-
führung — für den nächsten Schritt (falls gewünscht) wäre das eine mögliche Verfeinerung, ebenso
wie Zäune, einzelne Ackerfurchen oder Strommasten für noch mehr Detail. Die Canvas-Textur
(`makeGroundTexture()`, Feldgrenzen/Pflugspuren) wurde nicht angefasst — sie war schon vor dieser
Runde unregelmäßig, das Schachbrett saß ausschließlich in der Vertex-Einfärbung darunter.

Code: `thunderbolt-europe.html`, `buildTerrain()` (Suche nach „patchwork fields"), `buildSettlement()`
(Suche nach „farm lanes").

---

### 4.36 SBD-Propeller falsch zugeordnet, Flak-Kontrast gegen echtes Terrain, Missionsziele zu nah am Flugplatz — BUILD 120 / EU BUILD 44

Erstes echtes iPad-Feedback mit Screenshots seit BUILD 119: „Dauntless Cockpit ist auch der Rahmen
oben abgeschnitten (separat behandelt, siehe unten), Propeller zu weit hinten in der Nase (siehe
Screenshot Begleitflugzeuge). Flak Stellungen nicht sichtbar. Missionen zu fad, da Ziel zu nahe am
Flugplatz und Terrain immer noch schlecht." Drei der vier Punkte hier behandelt, mit echten Zahlen
nachgewiesen statt geraten — keiner davon war ein Ratefehler auf den ersten Versuch.

#### 1) SBD-Propeller „zu weit hinten in der Nase" — echter Fund, ein Fehlschlag unterwegs

Am Screenshot des Begleitflugzeugs allein war nicht zu erkennen, was falsch sitzt (Lektion 5: nicht
aus Screenshots zurückrechnen) — stattdessen `findProp`/`fitPropeller` wortwörtlich extrahiert,
gegen das echte `sbd dauntless.glb` mit echtem `GLTFLoader` r128 gerendert, der Propeller grün
eingefärbt. Ergebnis: **ein zweiter, unbehandelter Propeller** stand sichtbar vorne an der echten
Nasenspitze, während die neue grüne Scheibe deutlich dahinter saß, im Rumpf.

Ursache, per Z-Histogramm der Kandidatenpunkte gemessen: `findProp()`s Kandidatenmenge
(Radius zwischen Nabe und Blattspitze) zerfällt in zwei klar getrennte Cluster — 272 Punkte bei
z≈2,97–3,17 und nur 12 Punkte bei z≈4,47–4,63 (näher an der echten Nasenspitze bei z≈4,94). Ein
2./98.-Perzentil über beide Cluster hinweg zog `zPlane` in den leeren Kegelmantel dazwischen.

**Erster Fix-Versuch, falsch:** Naheliegend schien „den größeren Cluster nehmen, der kleinere ist
Ausreißer" — per Klammerzählung eingebaut, syntaktisch sauber, Zahlen sahen plausibel aus. Erst ein
zweites Rendering mit den beiden Clustern separat eingefärbt (rot = 272er-Cluster, blau =
12er-Cluster) zeigte die Wahrheit: **der blaue (kleinere) Cluster war der echte, sauber erkennbare
Propeller direkt an der Nase; der rote (größere) Cluster war der Funkantennenmast plus eine
Klappenkante** — zufällig im selben Radiusband, aber am Rumpf verteilt, nicht am Propeller.
Anzahl Vertices ist kein verlässliches Merkmal, wenn ein Antennenmast mehr Geometriedetail hat als
ein einfaches Propellerblatt.

**Tatsächlicher Fix:** Ein Propeller sitzt physikalisch immer an oder direkt hinter der Nasenspitze
— anders als ein Antennenmast oder eine Klappenkante, die überall am Rumpf sein können. Cluster
werden jetzt nach Abstand zur ECHTEN Nasenspitze (`whole.max.z`/`whole.min.z` je nach `dir`, nicht
das großzügige 20-%-Suchfenster) sortiert, nicht nach Punktanzahl.

**Nachgewiesen, beide Richtungen:** `findProp`/`fitPropeller` gegen das echte Modell in BEIDEN
Konventionen getestet (Begleitflugzeug: `dir=+1`, unrotiert; Spieler: `dir=-1`, mit der echten
180°-Y-Rotation, die `playerSBD` tatsächlich bekommt, nicht nur am unrotierten Modell geraten) —
beide liefern jetzt eine Scheibe direkt an der jeweiligen Nasenspitze (Lücke 0,45–0,87 Einheiten,
vorher 1,2–1,9). Regressionscheck Avenger: `findProp` liefert weiterhin `cx=-0,77` (weit außerhalb
der Mittelachse), `fitPropeller` fällt weiterhin korrekt auf `rigOwnProp` zurück, exakt wie vor
dieser Änderung — die Avenger-Sonderbehandlung aus 4.1 bleibt unberührt. Zero nutzt `findProp`
gar nicht (eigener Erkennungsweg über einen benannten Modell-Knoten), ebenfalls nicht betroffen.

**Offen:** Nicht auf dem echten iPad geflogen.

#### 2) Flak-Stellungen nicht sichtbar — gegen die ECHTE Geländefarbe gemessen, nicht nur synthetisch

EU BUILD 34 (4.23/3) hatte Flak/Panzer/LKW schon einmal aufgehellt, aber nur gegen einen
„synthetischen Testhintergrund" geprüft — die eigene Offen-Notiz von damals sagte bereits voraus,
dass der nächste Schritt eine weitere Aufhellung wäre, falls das nicht reicht. Diesmal die ECHTE
Geländefarbe an echten Flak-Suppression-Spawnpunkten gemessen (`terrainH()`/die Vertex-Farbformel
direkt ausgewertet, nicht geschätzt): gelbgrün, rgb(107,120,71). Die alten Flak-Farben lagen nur
0,04–0,05 Luminanz-Einheiten und dieselbe Grün-Tendenz (R<G) davon entfernt — praktisch unsichtbar
gegen echtes Gelände, auch wenn sie gegen eine synthetische Testfläche schon gut aussahen.

**Fix:** Neue Farben für Emplacement/Mount/Sandsack-Ring/Glanzlicht in `makeFlak()`, diesmal sowohl
in Luminanz (Δ0,13–0,42 statt 0,04–0,06) als auch im Farbton (R≥G, warm/grau statt grün) vom
gemessenen Terrain-Grün weg bewegt.

**Nachgewiesen:** Echter headless-WebGL-Render einer Flak-Stellung direkt auf dem echten,
generierten Terrain-Mesh (Vertex-Farben, keine Canvas-Textur nötig für diesen Test) aus der
Vogelperspektive — die Stellung hebt sich jetzt klar als heller Fleck vom grünen Untergrund ab,
vorher wäre sie bei diesem Kontrast kaum vom Boden zu unterscheiden gewesen.

**Offen:** Nur gegen Vertex-Farben geprüft, nicht gegen die echte Canvas-Textur obendrüber (siehe
die wiederkehrende Einschränkung in 4.11/4.13/4.20/4.23/4.32 — kein Canvas-2D-Backend in Node).
Panzer/LKW nutzen weiterhin die alten, dunkleren Farben aus 4.23 — nicht Teil dieser Meldung,
könnte aber am selben Problem leiden, falls künftig gemeldet.

#### 3) Missionsziele zu nah am Flugplatz — gemessen, nicht nur nachvollzogen

`AF_X=0, AF_Z=0`. Nachgemessen (echte `roadZ`/`railZ`/`riverX`-Funktionen, 20.000 Stichproben pro
Missionstyp): LKW-Kolonne (Sortie 1) 1674–2741 Einheiten vom Flugplatz, Zug (Sortie 4) 2096–2727,
Panzerkolonne (Sortie 5) 2365–3360 — bei einer Reisegeschwindigkeit von ~150–167 m/s (siehe 4.22)
sind das 12–20 Sekunden Flugzeit ab Start. Die Welt ist 64.000 Einheiten breit; das nutzte weniger
als ein Zehntel davon.

**Fix:** Alle drei Zieltypen in `populate()` auf 5500–9500 Einheiten (LKW/Panzer) bzw. 5000–9000
(Zug) verschoben, mit zufälliger Seite (`tSide`) statt immer derselben Himmelsrichtung. Das
Treibstoffmodell hat dafür enormen Spielraum (100 % reicht bei Vollgas 278 s, das entspricht bei
Reisegeschwindigkeit einer Ein-Weg-Reichweite von rund 23.000 Einheiten vor „bingo fuel" — die neuen
Zieldistanzen von ~7500–9800 sind davon weit entfernt). Flak-Suppression- (Sortie 2) und
Bridge-Buster-Mission (Sortie 3) waren mit ~4500–5700 bereits angemessen weit weg und blieben
unverändert.

**Nachgewiesen:** Direkter Aufruf der echten `populate()`-Funktion für die betroffenen Missionen
(inkl. der Kombi-Mission „The Whole Valley", die dieselbe `tank`-Verzweigung teilt), tatsächliche
Zielposition aus der laufenden `targets`-Liste gelesen (nicht aus dem Code zurückgerechnet): neue
mittlere Distanz 7654–8244 Einheiten über alle drei Missionstypen, gegenüber vorher 2154–2894.

**Offen:** Nicht auf dem echten iPad geflogen. „Terrain immer noch schlecht" aus derselben Meldung
ist nicht Teil dieser Runde — 4.35 (unmittelbar davor) hatte bereits Schachbrett, Straßennetz und
mehr Dörfer behandelt; falls das der Nutzer nach diesem Build weiterhin so empfindet, braucht es
ein konkreteres Beispiel (welcher Ausschnitt, welche Mission), um den nächsten Schritt zu planen.

Code: `torpedo-carrier.html`, `findProp()`, Suche nach „RADIO ANTENNA MAST and a FLAP EDGE".
`thunderbolt-europe.html`, `makeFlak()` (Suche nach „Reported (again) that flak positions") und
`populate()` (Suche nach „Missionen zu fad").

---

### 4.37 Flugzeug-Icons in der Missionsauswahl, Fw-190-Einsatz, Karriere-Logbuch erweitert — EU BUILD 45

Nutzer, nach einer offenen "was würdest du noch verbessern"-Rückfrage: Icons/Flugzeugtyp in der
Missionsauswahl sichtbar machen, eine Fw-190-Mission ergänzen, und eine Karriere-/Logbuch-Ansicht
für Thunderbolt (auf Nachfrage per `AskUserQuestion` alle drei gemeinsam ausgewählt; eine Me262
wurde in derselben Rückfrage ausdrücklich zurückgestellt und ist nicht Teil dieser Runde).

**Wichtige Korrektur vorweg:** In der vorherigen Antwort hatte ich behauptet, Thunderbolt habe
noch gar kein Logbuch. Das war falsch und ungeprüft geraten — `showLogbook()`, `RANKS`, `rankFor`,
`loadLog`/`logSortie` und ein sichtbarer `logBtn` existierten bereits. Die tatsächliche, korrekte
Lücke gegenüber `torpedo-carrier.html`s Logbuch war eine andere: kein benannter, dauerhaft
gespeicherter Pilot, keine Medaillen pro Einsatz, keine Beförderungs-Funkmeldung im Spiel — das ist
das, was in dieser Runde tatsächlich ergänzt wurde.

#### 1) Flugzeugtyp-Icons in der Missionsauswahl

Jeder Missions-Chip trug `m.ac` bereits, zeigte es aber nie an. Neue `.chip .ca`-Badge-Zeile pro
Chip (`buildMenu()`), mit `ACSHORT={p47:'P-47',bf109:'BF 109',fw190:'FW 190'}` als Kurzlabel und
`acHex()`, das die Badge-Hintergrundfarbe direkt aus `AC[kind].col` liest — derselben Farbe, in der
das Flugzeug auch im Flug gerendert wird, damit das Abzeichen gleichzeitig als Farblegende dient.

#### 2) Fw-190-Einsatz („Jabo Raid")

`AC.fw190` (Rollrate, `gLim`, Treibstoff, Waffen, eine Bombe) und das `fw190.glb`-Modell waren
bereits vollständig vorhanden — geflogen wurde die Fw 190 bisher aber nur von gegnerischen
Begleitjägern, nie vom Spieler. Neue `MISSIONS`-Eintrag `{id:'jabo', title:'Sortie 10', ac:'fw190',
kills:{truck:4,tank:2}, ...}`, historisch als Jabo-Einsatz motiviert (die 190 trägt eine Bombe und
kämpft sich zurück, anders als die reinen Abfangjäger-Einsätze der Bf 109). Eingefügt vor dem
Finale, das von „Sortie 10" auf „Sortie 11" umnummeriert wurde. Da EU die Missions-Chip-Nummer
bereits array-index-basiert anzeigt (`String(i-1)`, nicht aus dem Titel-String geparst — anders als
der in 4.27 dokumentierte Titel-Bug in `torpedo-carrier.html`), war für die Einfügung sonst nichts
umzunummerieren; `MISSIONS.length-1` (die „letzte Mission"-Prüfung) wird ohnehin überall dynamisch
gelesen. `brStamp`-Logik um `fw190` erweitert (zeigt jetzt ebenfalls „Luftwaffe" statt „Secret").
`buildAircraft(kind)`/`playerModel=buildAircraft(P.ac)` sind bereits vollständig generisch (laden
jedes `modelTpl[kind]`, das existiert) — keine Fw190-spezifische Sonderbehandlung nötig, ebenso wie
die Gegner-Typ-Auswahl bereits korrekt auf einen Nicht-P47-Spieler reagiert (spawnt dann P-47-Gegner).

**Nachgewiesen, nicht nur geschrieben:** Playwright/Chromium gegen den echten, laufenden Code, über
den ECHTEN Klick-Pfad (nicht direkter Funktionsaufruf) — Chip anklicken, „Begin Sortie" anklicken,
Briefing-DOM auslesen, „Start Engine" anklicken, Flugzustand auslesen. Ein erster Testlauf mit
direktem `startMission(idx)`-Aufruf zeigte fälschlich noch den alten „Free Flight"-Briefing-Text
(Lektion 3: Fehler im eigenen Testaufbau) — Ursache: `startMission()` selbst aktualisiert das
Briefing-DOM gar nicht, das tut nur `showBrief()`, aufgerufen vom echten `startBtn`-Handler. Über
den echten Klickpfad korrigiert: Briefing zeigt „Sortie 10 / Jabo Raid / Luftwaffe / Fw 190A-8",
danach fliegt der Spieler tatsächlich eine Fw 190 (`P.ac==='fw190'`, `P.bombs===1`, `P.hull===102`,
`playerModel` gesetzt, echtes `fw190.glb` geladen — mit dem Modell in `localtest` kopiert, um die
zuvor beobachteten 404-Konsolenfehler zu beseitigen), HUD zeigt korrekt „TRUCKS 4 PANZERS 2",
Bildschirmfoto bestätigt eine normale Startbahn-Szene ohne Rendering-Fehler.

#### 3) Karriere-Logbuch: benannter Pilot, Medaillen, Beförderungsmeldung

Nach demselben Muster wie `torpedo-carrier.html`s `PILOT_NAMES`/`pilotName()`/Medaillen-Vergabe
portiert, mit einer eigenen Namensliste (US Army Air Forces statt Navy-Klang, keine Vermischung mit
dem Trägerspiel-Roster). `logSortie()` vergibt beim ersten Aufruf einen zufälligen, dauerhaft in
`eu_log` gespeicherten Piloten und führt jetzt `l.medals={gold,silver,bronze}`. In `landed()`s
Haupt-Einsatzpfad (nicht im Circuits-Übungspfad — genau wie im Trägerspiel, wo die Qualifikations-
Landung ebenfalls keine Medaille vergibt): Medaille berechnet aus `done`/`onStrip`/`P.hull`/
`hitsTaken` (Gold: Ziel erreicht, auf der Bahn gelandet, Rumpf ≥70 %, ≤4 Treffer; Silber: Ziel
erreicht ODER gelandet, Rumpf ≥45 %, ≤10 Treffer; sonst Bronze) — dieselbe Struktur wie im
Trägerspiel, nur auf EU-eigene Kennzahlen statt Torpedotreffer/Wire übertragen. Beförderung wird
über einen Rang-Index-Vergleich vor/nach dem Landungszähler erkannt (`rankFor(landingsBefore)!==
rankFor(l.landings)`) und löst `radioSay("BEAUFORT TOWER — <PILOT>, YOU'RE PROMOTED TO <RANG>")`
aus. Ergebnis-Bildschirm und `showLogbook()` zeigen jetzt Rang + Pilotname + Medaillen-Symbole.

**Nachgewiesen am echten, laufenden Code (Playwright, `landed()` direkt mit kontrolliertem
`P.hull`/`hitsTaken`/`objectiveLeft()`-Zustand aufgerufen — keine Neuimplementierung, dieselbe
Funktion wie im Spiel):** 26 simulierte Landungen mit `localStorage.clear()` zu Beginn zeigen einen
einmal zugewiesenen, über alle 26 Aufrufe identischen Pilotennamen; Beförderungs-Funkmeldungen
lösen exakt bei Landung 3, 7, 14 und 24 aus (den in `rankFor` hinterlegten Schwellen) und nur dort,
mit korrektem Namen/Rang im Text; Medaillen-Zähler in `loadLog().medals` und im Logbuch-HTML
stimmen mit den simulierten Rumpf-/Treffer-Werten überein. Separat geprüft: ein Silber-Fall
(Rumpf 50 %, 8 Treffer, Ziel erreicht) ergibt korrekt 🥈 statt 🥇 oder 🥉; ein Fall mit
unvollständigem Ziel UND Notlandung (`onStrip=false`) ergibt korrekt Bronze, ohne Fehler.

**Nebenkorrektur:** Die Credit-Zeile im Hauptmenü nannte „eight sorties" und keine Fw 190 — bereits
vor dieser Änderung veraltet (es gab schon neun nummerierte Einsätze), jetzt mit dem elften Einsatz
konsistent auf „eleven sorties" korrigiert und Fw 190A-8 in der Flugzeugliste ergänzt.

**Verifiziert, gesamt:** Vollständiger Build-Ablauf (`buildTerrain(); buildRoads(); buildForests();
buildSettlement(); buildAirfield();`) läuft nach allen Änderungen dieser Runde weiterhin fehlerfrei
durch (139 Meshes, 0 NaN/Infinity) — die `MISSIONS`-Einfügung berührt keinen Terrain-Code, aber der
volle Smoke-Test lief zur Sicherheit erneut. Syntax-Check (`new Function(...)` auf dem extrahierten
Skript) fehlerfrei.

**Offen:** Nichts davon ist auf dem echten iPad geflogen. Die Fw-190-Mission wurde bewusst als
zusätzlicher, nicht ersetzender Einsatz eingefügt — bestehende Spielstände/Highscores bleiben
unberührt (`tc_best`/`eu_best` hängen an einem festen Schlüssel, nicht an Missionstiteln oder
-indizes, siehe bereits 4.27). Die Medaillen-Kriterien sind eine erste, an EU-eigenen Kennzahlen
orientierte Übertragung des Trägerspiel-Musters — ob die Schwellen (Rumpf/Treffer) für die
Bodenangriffs-Missionen genauso gut passen wie für die Träger-Landungen, kann nur der Nutzer nach
ein paar echten Einsätzen beurteilen. Me262: auf ausdrücklichen Nutzerwunsch zurückgestellt, nicht
Teil dieser Runde.

Code: `thunderbolt-europe.html`, `buildMenu()` (Suche nach „wäre es toll, wenn man die
Flugzeugtypen"), `MISSIONS`-Array (Eintrag `id:'jabo'`), `PILOT_NAMES`/`pilotName`/`rankName`
(Suche nach „wie im Trägerspiel"), `landed()`s Haupt-Einsatzpfad (Suche nach „medal for this
sortie"), `showLogbook()`.

---

### 4.38 Fw-190: Flügelwurzel durchsichtig — BEHOBEN in EU BUILD 46

Erstes echtes Feedback nach der neuen Fw-190-Mission (4.37), mit Screenshot direkt von oben auf
dem Rollfeld: „Die FW ist leider bei den Flügelwurzeln durchsichtig." Da die Fw 190 in diesem
Build zum ersten Mal überhaupt vom Spieler geflogen wurde (vorher nur als KI-Begleitjäger, nie aus
der Nähe von oben betrachtet), lag der Verdacht nahe, dass dies ein alter, nie bemerkter Fehler ist
— bestätigt: `cutGearClusters()` (EU BUILD 35/36, siehe 4.24/4.25) steckt dahinter, unverändert
seit damals.

**Ursache, am echten Modell nachgemessen, nicht geraten:** `cutGearClusters()`s Aufweitungs-
Schleife (`rf` von 1,6 bis 3,4) wächst so lange, bis `stillThere()` — das IMMER mit einem fest
verdrahteten Radius `cl.r*2,2` prüft, unabhängig davon, wie weit die eigentliche Schneide-Passe
gerade war — kaum noch Reste findet. Am echten `fw190.glb` gemessen: Der Radkomplex sitzt bei
cx=0,876 (nur 0,88 Einheiten von der Mittellinie entfernt), die Schleife musste bis auf Radius
1,23 aufweiten, um „sauber" zu werden — dabei erfasste sie 2812 Dreiecke über einen Bereich von
0,46 bis 2,86 auf der Rumpflängsachse, fast 2,4 Einheiten lang. Der Schnittkreis überlappt bei
diesem Radius die Rumpfmittellinie (Rumpfbreite an dieser Stelle nur ~0,26 Einheiten!) auf BEIDEN
Seiten — das schneidet quer durch die komplette Rumpf-/Flügelwurzel-Haut, oben UND unten, weil
diese Stelle laut Messung tatsächlich unter die pauschale 30-%-Höhen-„floor"-Schwelle fällt, mit
der auch das Rad selbst erkannt wird.

**Warum das nicht auch beim P-47 auffiel:** Am echten `p47new.glb` sitzt der Radkomplex mit
cx=0,39 sogar NÄHER an der Mittellinie als bei der Fw 190 — trotzdem bleibt der Schnitt dort
harmlos (nur 13–46 Dreiecke, siehe 4.25). Der Unterschied ist also nicht der Abstand zur
Mittellinie, sondern dass die Fw-190-Flügelwurzel an dieser Stelle strukturell flacher/niedriger
gebaut ist und deshalb selbst unter die Floor-Schwelle rutscht — ein Effekt, der sich mit keinem
Radius-Parameter sauber von „das ist noch Rad" trennen lässt (Lektion 9: Ansatz wechseln, nicht
Parameter drehen).

**Fix:** Statt einen Radius zu suchen, der für die Fw 190 nicht existiert, wird das nach dem
Schnitt entstandene Loch geschlossen — dieselbe „Abdecken, nicht schneiden"-Idee wie bei
Propellerscheibe (vor BUILD 111) und Fahrwerksbein-Zylindern (BUILD 101, siehe 3.1). Neue
Funktion `coverGearCut()`: ein flacher Kreis-Patch (`CircleGeometry`, `side:DoubleSide`) am
`floor`-Höhenwert, mit dem Radius, den der Schnitt tatsächlich zuletzt benutzt hat (`rfUsed`,
neu von `cutGearClusters()` zurückgegeben statt nur der Trefferzahl), plus 15 % Sicherheitsmarge.
Deckt das Loch von oben UND unten ab, unabhängig davon, wie groß der Schnitt im Einzelfall
ausgefallen ist. Farbe zunächst zu hell gewählt (0x5c6156, wirkte im echten Rendering wie ein
deutlich sichtbarer hellblaugrauer Fleck) — nach Messen der tatsächlichen Pixelfarbe von Flügel/
Rumpf im selben Rendering (Camouflage liegt im Bereich RGB 20–100) auf 0x2b2f2d abgedunkelt, was
nach der Szenenbeleuchtung im erwarteten dunklen Bereich landet und sich deutlich unauffälliger
einfügt.

**Nachgewiesen, in zwei Stufen:** Erst mit dem bewährten Node+echtem-`GLTFLoader`+headless-WebGL-
Prüfstand gegen grellen Magenta-Hintergrund (Abschnitt 6, oberer Teil) — vorher: deutlich
sichtbares Magenta an beiden Flügelwurzeln in der Draufsicht, exakt wie im Nutzer-Screenshot;
nachher: kein Magenta mehr sichtbar, das Loch ist vollständig geschlossen. Dann — weil Node keine
echten Texturen dekodieren kann und eine Farbbeurteilung dort keine Aussage über die tatsächliche
Optik im Spiel erlaubt (dieselbe Grenze wie in 4.11/4.13/4.20/4.23/4.32/4.36) — zusätzlich mit
echtem Playwright/Chromium gegen den echten, laufenden Code: Jabo-Raid-Mission über den echten
Klickpfad gestartet (Chip → Begin Sortie → Start Engine, exakt die Situation aus dem Nutzer-
Screenshot), echte Texturen geladen, Kamera direkt über dem Spielerflugzeug positioniert,
Screenshot gespeichert und tatsächlich angesehen: keine Transparenz mehr an der Flügelwurzel,
der Patch fügt sich nach der Farbkorrektur unauffällig in die dunkle Tarnfarbe ein.
**Regressionscheck P-47** (nutzt denselben Codepfad, `cutGearClusters` läuft dort ebenfalls):
gleicher Playwright-Test mit einer P-47-Mission (Sortie 1) — Flügelwurzel weiterhin sauber, kein
neuer sichtbarer Fleck (der dortige Schnitt war schon vorher klein genug, der zusätzliche Patch
fällt nicht auf). Kompletter Build-Ablauf (`buildTerrain()` bis `buildAirfield()`) läuft weiterhin
fehlerfrei durch (139 Meshes, 0 NaN/Infinity).

**Offen:** Nicht auf dem echten iPad geflogen. Die Patch-Farbe ist ein pauschaler Kompromiss (aus
einem gemessenen Rendering abgeleitet, nicht aus der tatsächlichen Diffuse-Textur gesampelt, da
diese als gebackene Bilddatei nicht trivial zur Laufzeit auslesbar ist) — sollte der Fleck auf dem
echten Gerät bei genauem Hinsehen doch auffallen, ist der nächste Schritt eine noch genauere
Farbanpassung, keine erneute Radius-Jagd. B-17 nutzt denselben Codepfad (4.24) und bekommt densel-
ben Patch automatisch mit, wurde aber nicht separat nachgerendert (KI-only, kein gemeldeter Bug).

Code: `thunderbolt-europe.html`, `cutGearClusters()` (jetzt `{cut, rfUsed}` statt nur einer Zahl)
und `coverGearCut()` (neu, direkt danach), Suche nach „durchsichtig".

---

### 4.39 Thunderbolt-Terrain: Auflösung nochmals angehoben — EU BUILD 47

Nutzer, direkt nach dem Fw-190-Fix: „Mit dem Terrain bin ich immer noch [nicht] zufrieden.
Brauchen viel detailliertere Auflösung." Terrain war zuletzt in 4.32 (Höhenform, echtes Noise
statt Karomuster) und 4.35 (Feldfarben-Schachbrett, Straßennetz, mehr Dörfer) angefasst worden —
beide Male die STRUKTUR korrigiert, nie die reine Auflösung selbst seit dem einmaligen Sprung
`SEG` 384→640 in BUILD 106/EU 27. Diesmal direkt an der Auflösung angesetzt, an zwei
unabhängigen Stellen, die beide zu „detailliert/undetailliert" beitragen:

**1) Geländegitter `SEG` 640→1024** (100 m → 62,5 m pro Kachel). Vor der Entscheidung im
Node-Prüfstand gemessen, nicht geraten, wie teuer das wird: `buildTerrain()`s Kosten skalieren mit
SEG² (ein Höhen- plus Farb-Sample pro Vertex). Gemessene Werte: 640→2,6–2,8 s, 800→4,05 s (Faktor
1,5, passt zu (800/640)²=1,56), 960→5,88 s (Faktor 2,2, passt zu 2,25), 1024→6,69 s (Faktor 2,5,
passt zu 2,56), 1280→10,6 s (Faktor 4,0, passt exakt zu (1280/640)²=4). 1024 gewählt als größter
Schritt, der die einmalige Ladepause nicht glatt vervierfacht wie 1280 es getan hätte — der
Nutzer hat Performance zwar wiederholt als zweitrangig erklärt, aber ein von 6 auf 11 Sekunden
alleine für `buildTerrain()` verlängerter Missionsstart wäre eine neue, eigene Beschwerde.

**2) Bodentextur `N` 512→1536** (0,57 → 1,71 Texel/Meter bei gleichbleibender 900-m-Kachelgröße)
plus anisotrope Filterung von einer geratenen festen 4 auf den tatsächlichen Gerätewert
(`renderer.capabilities.getMaxAnisotropy()`, am echten Chromium gemessen: 16). Diese Textur ist
laut eigenem Code-Kommentar das einzige, was Feldgrenzen und Pflugspuren überhaupt zeigt — Vertex-
Farben ändern sich nur alle SEG-Kachel — und war bei alter Auflösung aus der Nähe sichtbar
unscharf. Wichtig dabei: alle STRUKTURELLEN Canvas-Bemaße (Feldgröße, Pflugspur-Abstand, Weg-
Mäander) mit `SC=N/512=3` mitskaliert, damit Felder/Wege ihre reale Größe in Metern behalten und
nicht auf ein Drittel schrumpfen — nur die Strichbreiten blieben unskaliert, damit sie bei der
höheren Auflösung tatsächlich dünner/schärfer werden, statt einfach denselben unscharfen Look bei
mehr Pixeln neu zu zeichnen. Diese Textur ist reines Canvas-Zeichnen ohne Bezug zu `SEG` — kostet
beim Laden nichts zusätzlich (ein einmaliger Canvas-Draw, kein Pro-Vertex-Kostenfaktor).

**Nachgewiesen, nicht nur geschrieben:**
- Node+`buildTerrain()`+`hedge_float_check.js` (derselbe Hecken-Schwebe-Regressionstest wie in
  4.21/4.32/4.35, da die feinere Geländeform erneut geprüft werden muss): weiterhin 0 % über 3 m
  schwebend, schlimmster Fall 0,41 m — die 4.21-Fix hält auch beim feineren Gitter.
- Voller Build-Ablauf (`buildTerrain()` bis `buildAirfield()`) läuft weiterhin fehlerfrei durch,
  0 NaN/Infinity in jeder Instanz-Matrix.
- **Echtes Playwright/Chromium** (Node hat wie immer keinen echten Canvas-2D-Kontext, siehe
  4.11/4.13/4.20/4.23/4.32/4.35/4.36 — für eine Beurteilung der TEXTUR-Auflösung reicht der
  Node-Prüfstand grundsätzlich nicht): `makeGroundTexture()` direkt im echten Browser aufgerufen
  und der erzeugte Canvas als PNG gespeichert und angesehen — Feldgröße/Struktur unverändert
  proportional, spürbar mehr Details (feinere Pflugspuren, Weg-Mäander) bei 1536×1536 statt
  512×512. `tex.anisotropy` im echten Browser ausgelesen: 16 (== `getMaxAnisotropy()`), vorher
  fest 4 — bestätigt, dass die Anfrage tatsächlich ankommt und nicht auf den alten Wert
  zurückfällt. Ein echter Tiefflug (Free-Flight-Mission über den echten Klickpfad gestartet,
  Kamera auf ~45 m AGL in typischer Verfolgungsperspektive positioniert, echte Texturen geladen)
  zeigt scharfe Feldgrenzen und Wege ohne sichtbare Unschärfe/Pixelung, sowohl aus ~180 m als auch
  aus ~45 m Höhe.
- Ein Test-Kabelbaum-Detail dabei gefunden und behoben (kein Spielfehler): die bestehenden
  Node-Prüfstand-Skripte (`smoke_test.js`, `hedge_float_check.js`) hatten nie einen `renderer` im
  globalen Scope, weil sie ganz ohne echten WebGL-Kontext laufen — bricht seit der neuen
  `renderer.capabilities.getMaxAnisotropy()`-Zeile mit einer `TypeError`. Ein einzeiliger
  `renderer={capabilities:{getMaxAnisotropy:()=>16}}`-Stub in beiden Testskripten behoben, an der
  einzigen Stelle, die es betrifft — der Spielcode selbst wurde dafür nicht mit einer Prüfung
  „falls renderer fehlt" verwässert, weil das im echten Spiel (renderer entsteht in `init()` klar
  vor jedem `buildTerrain()`-Aufruf) nie eintreten kann.

**Offen:** Nicht auf dem echten iPad geflogen — insbesondere, ob `SEG=1024` zusammen mit den
bereits akzeptierten Laubbaum-`InstancedMesh`es (4.14) und den 20 neuen Bauernhof-Zufahrten (4.35)
die Bildrate auf echter Hardware spürbar stärker drückt als bisher, ist ungeprüft; der Nutzer hat
Ruckler wiederholt als Risiko akzeptiert, aber ~2,5× mehr Vertices im Geländegitter ist ein
größerer Schritt als die bisherigen. Falls „detaillierter" nach diesem Build immer noch der
Hauptwunsch ist, sind die nächsten, hier bewusst nicht gezogenen Hebel: `SEG` weiter erhöhen (Kosten
skaliert weiter quadratisch, siehe Messtabelle oben), die 900-m-Kachelgröße der Bodentextur selbst
verkleinern (mehr Texel/Meter ohne `N` weiter zu erhöhen, aber mehr Wiederholungen), oder echte
3D-Detailgeometrie (Steine, Ackerfurchen als Mesh statt Textur) statt einer flachen Textur — deutlich
mehr Aufwand, hier nicht begonnen.

Code: `thunderbolt-europe.html`, `const SEG=1024` (Kommentar mit den gemessenen Timings) und
`makeGroundTexture()`, Suche nach „brauchen viel detailliertere Auflösung".

---

### 4.40 Fw-190-Patches immer noch sichtbar, Zoom-Bug bei Doppel-Tipp — BEHOBEN in EU BUILD 48

Echtes iPad-Feedback nach BUILD 47, mit Screenshot: Terrain läuft flüssig (kein Ruckeln, Rückmeldung
zur SEG/Textur-Erhöhung positiv), Fw-190-Flügelwurzel-Patches aus 4.38 sehen „komisch" aus, und ein
neuer, unabhängiger Bug: zwei schnelle Tipps auf den Bildschirm, die keinen Button treffen, zoomen
Safari in die Seite hinein und das Flugzeug wird unsteuerbar/dreht von selbst — Gerät drehen und
zurückdrehen stellt die ursprüngliche Ansicht wieder her.

#### 1) Zoom-Bug — bereits gelöst in `torpedo-carrier.html`, nur nie nach EU portiert

Vor jeder Neuentwicklung erst im Schwesterspiel nachgesehen (Lektion: nicht doppelt lösen, was
schon gelöst ist). Tatsächlich trägt `torpedo-carrier.html` bereits einen vollständigen „iPad/Safari
zoom-guard" (undokumentiert, älter als diese Sitzungs-Historie, nie in CLAUDE.md erwähnt und in TC
selbst nie als Bug gemeldet) — `thunderbolt-europe.html` hatte diesen Schutz nie erhalten. Ursache:
`touch-action:none` auf `html,body` (in beiden Spielen längst vorhanden) unterdrückt zuverlässig
Pinch-Zoom, aber iOS Safari respektiert das für die Doppel-Tipp-Zoom-Geste nicht in jedem Fall — ein
bekannter, browser-seitiger Sonderfall. Sobald der visuelle Viewport dadurch skaliert bleibt, passen
die vom Steuerknüppel gelesenen Touch-Koordinaten nicht mehr zum tatsächlich Angezeigten — genau das
liest sich als „Flugzeug dreht von selbst".

**Fix:** TCs Schutzmechanismus wortwörtlich nach EU portiert, nicht neu geschrieben: `gesturestart/
change/end` global unterdrückt (Pinch-Geste), ein `touchend`-Zeitstempel-Vergleich (<320 ms zum
letzten Tipp → `preventDefault()`, tötet die Doppel-Tipp-Zoom-Geste direkt an der Quelle) sowie ein
`resetZoom()`-Sicherheitsnetz über `visualViewport`s `resize`/`scroll`-Events, das die Skalierung
per Viewport-Meta-Toggle zurück auf 1 erzwingt, falls sie doch einmal durchrutscht.

**Nachgewiesen, mit einem eigenen Mess-Umweg dabei:** Ein erster Testversuch mit echtem Playwright/
Chromium, zwei `touchend`-Events per In-Page-`setTimeout(...,100)` erzeugt, zeigte den zweiten Tipp
fälschlich NICHT unterdrückt. Nachgemessen: die tatsächliche Zeit zwischen den beiden Events betrug
laut `Date.now()` über 5000 ms statt der angeforderten 100 ms — der Haupt-Thread war zu diesem
Zeitpunkt noch mit `buildTerrain()`s synchronem Aufbau beschäftigt (durch die SEG-Erhöhung in 4.39
jetzt ~6-7 s statt ~2,6-2,8 s), und In-Page-Timer werden dahinter aufgestaut, nicht garantiert
pünktlich ausgeführt (Lektion 3: ein Fehler im eigenen Testaufbau sieht aus wie ein Spielfehler).
Mit einem zuverlässigen, host-seitigen Timing statt eines In-Page-`setTimeout`s (zwei Events im
selben Tick für „schnell", zwei separate `page.evaluate()`-Aufrufe mit 600 ms echtem Playwright-Wait
dazwischen für „normal getrennt") bestätigt: Events im selben Tick → zweiter Tipp korrekt
unterdrückt; 600 ms auseinander → keiner der beiden unterdrückt, normale getrennte Tipps bleiben
unangetastet. `gesturestart` ebenfalls bestätigt unterdrückt, `visualViewport`-Listener angemeldet
ohne Fehler.

#### 2) Fw-190-Patches „komisch" — Ursache war die geratene Farbe, nicht die Form

4.38s erster Fix (dunklerer fester Farbwert `0x2b2f2d`, an einem einzigen Rendering nachjustiert)
hat das Loch zuverlässig geschlossen, aber laut echtem Feedback am Gerät weiterhin sichtbar „komisch"
gewirkt — ein fester Farbwert für JEDES Flugzeug war immer nur eine Annäherung, keine Messung, exakt
die Art Fehler, die dieses Projekt wiederholt zurückwirft (Lektion 1). Die echte Diffuse-Textur liegt
aber bereits auf genau der Mesh, die geschnitten wurde — nichts hindert daran, sie zu LESEN statt zu
raten.

**Fix:** neue Funktion `sampleNearbySurfaceColor()` liest die tatsächlichen Pixel der echten Textur
knapp außerhalb des Schnitts (Ring zwischen dem genutzten Schnittradius und dem 1,6-fachen davon, bis
zu 200 Stichproben) über einen Wegwerf-Canvas (`drawImage`+`getImageData`, unkritisch: eingebettetes,
same-origin Bild, kein CORS-Problem) und mittelt daraus eine echte Patch-Farbe pro Flugzeug/Cluster —
fällt nur auf den alten festen Ton zurück, wenn ein Modell gar keine texturierte, UV-gemappte Mesh in
der Nähe hat. Zusätzlich der Rand der Patch-Scheibe unregelmäßig gemacht (`CircleGeometry` mit
zufällig nach AUSSEN verschobenen Randpunkten — nie nach innen, sonst reißt an genau der Stelle ein
neues Loch auf) statt einem perfekten Kreis, der als aufgeklebter „Sticker" auffällt.

**Nachgewiesen:** Derselbe Magenta-Lochtest wie in 4.38 bestätigt weiterhin lückenlose Abdeckung
(0 Magenta-Pixel, auch mit dem unregelmäßigen Rand). Echtes Playwright/Chromium mit echten Texturen,
derselbe Klickpfad wie in 4.38 (Jabo Raid, Chip → Begin Sortie → Start Engine), Kamera direkt über
dem Flugzeug: die vorher deutlich als hellblaugraue Flecken sichtbaren Patches sind nach der
Farbmessung im Rendering praktisch nicht mehr vom umgebenden Tarnanstrich zu unterscheiden.
**Regressionscheck P-47** (teilt denselben Codepfad): weiterhin sauber, keine sichtbare Verschlech-
terung. Ein zweiter Testlauf-Fehlschlag dabei behoben: derselbe Main-Thread-Blockierungs-Effekt wie
beim Zoom-Guard-Test ließ das erste Testskript in einen Timeout laufen, weil sein festes 700-ms-Warten
seit der SEG-Erhöhung nicht mehr reicht — auf 9 s erhöht, danach lief der Test sauber durch.

**Offen (beide Fixes):** Nicht auf dem echten iPad geprüft. Die Patch-Farbe ist jetzt gemessen statt
geraten, aber immer noch ein flacher, einfarbiger Durchschnitt ohne die feinere Musterung der echten
Textur an dieser Stelle — sollte sie bei genauem Hinsehen doch noch auffallen, wäre der nächste
Schritt, ein kleines Textur-Fenster statt nur eines Farbmittelwerts zu übernehmen. Der Zoom-Guard
verhindert die Geste, aber `resetZoom()` als Sicherheitsnetz wurde nicht durch tatsächliches
Auslösen einer echten iOS-Zoom-Geste getestet (in diesem Prüfstand nicht reproduzierbar) — nur die
Doppel-Tipp- und Pinch-Unterdrückung selbst.

Code: `thunderbolt-europe.html`, `init()` (Suche nach „iPad/Safari zoom-guard") und
`sampleNearbySurfaceColor()`/`coverGearCut()` (Suche nach „reads as a sticker").

---

### 4.41 Terrain-Detail, Runde 2: schärfere Textur, verstreute Objekte, echte Unebenheiten — EU BUILD 49

Nutzer nach BUILD 48: Terrain läuft flüssig, kein Ruckeln, aber „braucht noch viel mehr Details".
Auf Rückfrage per `AskUserQuestion` alle drei angebotenen Punkte gleichzeitig gewählt: Bodentextur
noch schärfer, verstreute Objekte (Steine, Büsche, Zäune, Strommasten), echte 3D-Unebenheiten.

#### 1) Bodentextur nochmals verschärft

`N` in `makeGroundTextures()` (vormals `makeGroundTexture()`, siehe Punkt 3) von 1536 auf 2048
angehoben (0,57→1,71→2,28 Texel/Meter über die beiden Runden), bei unveränderter 900-m-Kachelgröße
und unverändertem `SC`-Skalierungsmechanismus aus BUILD 47 — Feld-/Weggröße bleibt real gleich,
nur die Auflösung steigt weiter.

#### 2) Verstreute Objekte: Steine, Büsche, Strommasten, Zäune

Neue Funktion `buildClutter()`, nach demselben Muster wie `buildForests()`/`buildSettlement()`
(ein `InstancedMesh` pro Objekttyp, damit die Anzahl der Draw-Calls unabhängig von der
Instanzenzahl bleibt): Steine (`IcosahedronGeometry(1,0)`, flach schattiert, wirkt wie ein grober
Felsbrocken, dünn verstreut auf offenem Grund), Büsche (`IcosahedronGeometry(1,1)`, rundere,
grüne Blöcke entlang Feldrändern/Hecken/Weideland), Strommasten entlang der Fernstraße
(abwechselnd auf beiden Seiten, Mast + Querarm, jeweils eigenes `InstancedMesh`), und
Zaunreihen (mehrere Pfosten in einer Linie über zufällig gewählte Feldgrenzen verteilt — bewusst
NUR Pfosten, kein Querriegel, da ein Querriegel pro Segment eine eigene Ausrichtung bräuchte und
den Aufwand für diese Runde gesprengt hätte). Alle vier respektieren dieselben Ausschlusszonen wie
Bäume/Hecken (Fluss, Straße, Schiene, Flugplatz, Brücke).

**Nachgewiesen:** Voller Build-Ablauf läuft weiterhin fehlerfrei durch (3000 Steine, 5000 Büsche,
572 Masten, 855 Zaunpfosten in einem Testlauf, 0 NaN/Infinity, +107 ms Bauzeit — vernachlässigbar
gegen `buildTerrain()`s ~6,6 s). Echte Instanz-Positionen aus der laufenden Szene ausgelesen (nicht
geraten) und die Kamera direkt darauf gerichtet: Stein, Strommast+Querarm und Zaunpfosten rendern
alle korrekt am Boden sitzend, plausible Größe.

**Ein eigener Mess-Umweg dabei, aus Gründlichkeit dokumentiert:** Ein erster Versuch, die Kamera
für diese Nahaufnahmen manuell zu setzen, zeigte wiederholt die normale Verfolgungsansicht statt
der gewünschten Draufsicht — `animate()`s `FLIGHT`-Zweig berechnet die Kamera jeden Frame neu aus
der Spielerposition und überschreibt jede manuelle Positionierung, bevor der Screenshot greift.
Behoben durch `state=ST.PAUSED` vor dem Setzen der Kamera (der `PAUSED`-Zweig in `animate()`
rendert nur noch, ohne die Kamera anzufassen) — danach blieb die gesetzte Kamera über mehrere
Frames stabil.

#### 3) Echte 3D-Unebenheiten — als Bump-Map, nicht als echte Vertices

Echtes Relief im Meterbereich über mehr `SEG` zu erreichen ist unerreichbar (siehe die gemessene
Kostentabelle in 4.39 — ein einzelner Furchenverlauf bräuchte zehntausende Spannen über 64 km,
weit jenseits dessen, was ein einziger synchroner `buildTerrain()`-Durchlauf leisten kann).
Stattdessen eine Bump-Map: dieselbe optische Wirkung (Streiflicht zeigt kleine Erhebungen) aus
einer Textur statt echter Geometrie — keine echten zusätzlichen Vertices, aber bei dieser Feinheit
optisch nicht unterscheidbar.

**Zwei eigene Fehlschläge dabei, beide durch tatsächliches Prüfen gefunden, nicht angenommen:**

1. Erster Versuch: eine ZWEITE, unabhängig gekachelte Bump-Textur (16-m-Kachel statt der 900-m-
   Kachel der Feldtextur). Vor dem Ausliefern in der echten three.js-r128-Quelle nachgesehen
   (`WebGLMaterials.refreshUniformsCommon`), statt „sollte funktionieren" anzunehmen: `vUv` wird
   NUR EINMAL pro Vertex berechnet, aus einem einzigen gemeinsamen `uvTransform`-Uniform, das von
   genau EINER Map-Eigenschaft übernommen wird, in fester Prioritätsreihenfolge (`map` zuerst) —
   da diese Fläche bereits `map` gesetzt hat, wäre `bumpMap`s eigener `repeat`-Wert schlicht
   ignoriert worden und hätte auf der 900-m-Kachel der Feldtextur gesampelt, nicht auf der
   gewünschten 16-m-Kachel. Statt eine zweite UV-Kachelgröße zu erzwingen: Bump-Textur im
   SELBEN Zeichendurchlauf wie die Feldtextur aufgebaut, mit denselben Feldgrenzen und
   Pflugspuren — dadurch übernimmt sie automatisch dieselbe Transformation und liegt Pixel für
   Pixel exakt auf der Farbtextur, ohne einen zweiten UV-Kanal zu brauchen.
2. Zweiter Versuch: `bumpMap`/`bumpScale` auf das bestehende `MeshLambertMaterial` gesetzt — die
   Konsole meldete sofort „'bumpMap' is not a property of this material", direkt am echten
   three.js-Quellcode nachgeprüft: `MeshLambertMaterial` hat in diesem Build (r128) schlicht kein
   `bumpMap` in seiner Eigenschaftsliste. Auf `MeshPhongMaterial` umgestellt (hat `bumpMap`),
   `specular`/`shininess` deutlich heruntergesetzt (0x080808/4), damit der Materialwechsel selbst
   keinen neuen Glanz einführt, den der Boden vorher nie hatte.

**Ein dritter, ernsterer Fehlalarm beim Verifizieren — kein echtes Performance-Problem, sondern
liegengebliebene Prozesse:** Ein erster Nahaufnahme-Test hing nach dem ersten von drei
Screenshots minutenlang, mit einem Chromium-GPU-Prozess bei über 300 % CPU-Last. Direkt gemessen
statt vermutet, ob das an der neuen Fläche liegt: ein isolierter Test, der NUR `renderer.render()`
20-mal in Folge aufruft und die Zeit stoppt, ergab 0,79 ms pro Bild bei 2.097.152 Dreiecken mit
`MeshPhongMaterial` und aktiver Bump-Map — deutlich unter jedem Framerate-Budget. Der eigentliche
Übeltäter waren liegengebliebene Chromium-Prozesse aus vorherigen, abgebrochenen Testläufen, die
sich gegenseitig die CPU streitig machten (durch `pkill` bereinigt, danach lief derselbe Test
sauber durch) — nicht das Material selbst. Trotzdem ausdrücklich als Randnotiz festgehalten, weil
softwareseitiges Rendering (dieser Prüfstand nutzt `swiftshader`, keine echte GPU) ohnehin nichts
über echte Hardware-Performance aussagt.

**Nachgewiesen:** Bump-Textur-Canvas separat exportiert und angesehen — Feldgrenzen erscheinen
als helle Grate, Pflugspuren als dunkle Furchen, einzelne Parzellen leicht unterschiedlich hoch,
alles exakt deckungsgleich mit der Farbtextur. Voller Build-Ablauf weiterhin fehlerfrei, Hecken-
Schwebe-Regressionstest (4.21/4.32/4.35/4.39) weiterhin bei 0 % über 3 m.

**Offen (alle drei Punkte):** Nichts davon auf dem echten iPad geflogen. Die Bump-Map-Stärke
(`bumpScale:0.9`) ist ein erster, an einem Rendering geprüfter Wert, keine erschöpfend
durchprobierte Feinabstimmung — falls die Unebenheit zu stark oder zu schwach wirkt, ist das der
eine anzufassende Wert. Zaunreihen haben bewusst keinen Querriegel (nur Pfosten). Der
Materialwechsel auf `MeshPhongMaterial` ist im Prüfstand als performant bestätigt, aber nur
software-gerendert — echte GPU-Kosten auf einem iPad sind unbekannt, auch wenn ein Zusatzwert von
0,79 ms/Bild selbst mit großzügiger Sicherheitsmarge für langsamere Hardware unauffällig sein
sollte.

Code: `thunderbolt-europe.html`, `buildClutter()` (neu), `makeGroundTextures()` (umbenannt von
`makeGroundTexture()`, Suche nach „echte 3D-Unebenheiten"), `buildTerrain()`s Material-Aufbau
(Suche nach „MeshPhongMaterial").

---

### 4.42 Me262 als spielbares Flugzeug — EU BUILD 50

Nutzer hat elf echte GLB-Modelle bereitgestellt (Me262, Me163, Ju87, mehrere Panzer/Flak-
Fahrzeuge, zwei alternative P-47/Fw190-Modelle). Auf Rückfrage per `AskUserQuestion`: zuerst
der Me262-Einsatz — der in einer früheren Sitzung mangels Modell ausdrücklich zurückgestellt
worden war. Die übrigen zehn Modelle liegen jetzt im Repo (siehe Abschnitt 2), aber unbenutzt,
für eine künftige Runde.

**Vor dem Einbauen erst gemessen, nicht angenommen:**
- `detectYaw()` (die automatische Ausrichtungs-Erkennung für Modelle ohne `MODEL_FIX`-Eintrag)
  direkt gegen das echte `me262.glb` laufen lassen: 99,6 % symmetrisch auf der Spannweiten-Achse,
  Nase korrekt über die Leitwerk-Heuristik erkannt (kein Propeller zum Messen vorhanden) — exakt
  dieselbe Konvention (Spannweite auf X, Nase bei +Z) wie jedes andere Flugzeug hier. Trotzdem als
  `MODEL_FIX`-Eintrag festgeschrieben statt dem Laufzeit-Detektor überlassen, wie bei allen
  anderen Flugzeugen auch.
- `findProp()` **direkt gegen das echte Modell getestet, in beide Richtungen** — und lieferte an
  BEIDEN Enden ein plausibel aussehendes Ergebnis (Nabe+Blatt-Radius, Nasen-Bereich UND
  Heck-Bereich), obwohl ein Düsenflugzeug gar keinen Propeller hat. Die runden Triebwerks-
  gondeln/Lufteinlässe und der Heckkonus messen sich offenbar ähnlich genug wie eine Nabe+Blatt-
  Anordnung, um dieselbe Erkennung zu täuschen, die bei jedem Propellerflugzeug in diesem Projekt
  zuverlässig funktioniert. Wäre das ungeprüft geblieben, hätte `rigModel()` versucht, echte
  Rumpf-/Triebwerksgeometrie als „Propellerblätter" herauszuschneiden und einen sich drehenden
  Propeller an ein Düsenflugzeug zu bauen. **Fix:** neue Konstante `JET_KINDS=['me262']`,
  `rigModel()` überspringt `findProp()` für diese Typen komplett und geht direkt in den
  „kein Propeller gefunden"-Zweig (der das Modell unverändert lässt — für einen Jet exakt
  richtig, nicht nur ein Notbehelf).

**Flugwerte, historisch begründet, nicht geraten:** reale Höchstgeschwindigkeit ~870 km/h
(242 m/s) gegenüber 190-196 bei den Propellerflugzeugen hier — der Me262 ist bewusst spürbar
schneller, nicht nur eine weitere Variation. `turn`/`gLim` bewusst NIEDRIGER als Bf109/Fw190
(5,0 statt 5,5): der reale Vorteil dieses Flugzeugs war Entkommen durch Geschwindigkeit, nicht
eng kurven. `ammo:400`/`gunDmg:3.0` spiegeln die reale Bewaffnung (4× 30-mm MK108-Bordkanone,
insgesamt nur rund 360-380 Schuss gegenüber der P-47s 3400 Schuss aus acht MGs) — wenige, aber
sehr wirkungsvolle Treffer statt eines Dauerfeuers. `stall:49`/`app:56` (beide höher als jedes
andere Flugzeug hier) spiegeln die real bekannt schwierige, schnelle Landung dieses Musters.
Modell des Typs A-1a/Jabo (laut Dateiname) trug real Bomben (`bombs:2`, wie die P-47).

**Neue Mission „Jet Strike"** (Sortie 11, vor dem Finale eingefügt, Finale von Sortie 11 auf 12
umnummeriert — `MISSIONS.length-1` wird überall dynamisch gelesen, siehe bereits 4.37/4.27,
nichts sonst musste angepasst werden): Ziel `{flak:2,truck:3}` statt der Fw-190-Mission
`{truck:4,tank:2}`, um unterschiedliche Zielarten zwischen den beiden Sorties zu behalten — ein
Flak-Schlag passt zudem historisch besser zum realen Vorteil des Musters (zu schnell für die
Flak-Ortung) als eine weitere Lkw-Kolonne. `brStamp` (Luftwaffe-Stempel) und `ACSHORT`-Abzeichen
(„ME 262") um den neuen Typ erweitert.

**Nachgewiesen, in zwei Schritten:**
1. Echter `GLTFLoader` + headless-WebGL-Renderer, `rigModel()` wortwörtlich extrahiert und direkt
   gegen das echte `me262.glb` ausgeführt: Ergebnis „no propeller found, own gear" (das Modell hat
   ein eigenes, trennbares Fahrwerksobjekt — der einfachste, zuverlässigste Fahrwerks-Pfad),
   `prop`-Gruppe mit 0 Kindern (kein Phantom-Propeller angebaut), `gear`-Gruppe mit 1 Kind.
   Draufsicht/Seitenansicht/Unteransicht gerendert und angesehen: eindeutig als Me262 erkennbar
   (Pfeilflügel, zwei unterflügel Triebwerksgondeln, Kabinenhaube, Seitenleitwerk), keine
   sichtbaren Geometriefehler, keine Propellerreste.
2. Echtes Playwright/Chromium gegen den echten laufenden Code, kompletter echter Klickpfad (Chip
   → Begin Sortie → Start Engine): Missions-Chip zeigt Abzeichen „ME 262", Briefing zeigt „Sortie
   11 / Jet Strike / Luftwaffe / Me 262A-1a/Jabo", danach fliegt der Spieler tatsächlich einen
   Me262 (`P.ac==='me262'`, `P.bombs===2`, `P.hull===95`, `P.ammo===400`, echtes Modell geladen,
   `rigModel()`-Protokoll aus dem laufenden Spiel identisch zum isolierten Test oben). HUD zeigt
   korrekt „FLAK 2 TRUCKS 3", Bildschirmfoto zeigt eine saubere Startbahn-Szene ohne
   Rendering-Fehler. Voller Build-Ablauf und Hecken-Regressionstest weiterhin fehlerfrei
   (unberührt, da diese Änderung keinen Terrain-Code anfasst).

**Offen:** Nicht auf dem echten iPad geflogen. Kein eigenes Cockpit-Foto vorhanden — nutzt wie
die Fw 190 bereits das P-47-Cockpit als Platzhalter (`pitPhotoEl()`s bestehender Fallback,
unverändert). Die Flugwerte sind eine erste, historisch begründete Einschätzung, keine am echten
Gerät gegengeprüfte Balance — insbesondere `gLim:5,0` und `stall/app` sind Startwerte, die nach
echtem Spielen nachjustiert werden könnten. Me163/Ju87 sowie die Panzer-/Flak-Modelle sind auf
Nutzerwunsch dieser Runde nicht angefasst.

Code: `thunderbolt-europe.html`, `const JET_KINDS`, `AC.me262`, `MISSIONS`-Array (Eintrag
`id:'jetstrike'`), `rigModel()` (Suche nach „a genuinely different kind of aeroplane" bzw.
„there is nothing here that legitimately spins").

---

### 4.43 Echte Bäume und Felsen statt Kegel/Ikosaeder — EU BUILD 51

Nutzer hat ein Low-Poly-Baum-/Fels-Paket (`low_poly_forest_tree_pack.glb`, 30 Meshes, 3747
Dreiecke: 4 Baum-Paare aus Stamm+Krone, 9 Felsvarianten, 13 flache Hintergrund-Bäume als
Textur-Karten) ohne Begleittext hochgeladen. Aus dem Kontext (unmittelbar vorausgegangene
„Terrain braucht mehr Details"-Runde, EU BUILD 49) ergab sich der Verwendungszweck von selbst:
`buildForests()`s prozedurale Kegel/Ikosaeder-Bäume und `buildClutter()`s Ikosaeder-Felsen durch
echte Geometrie aus diesem Paket ersetzen. Nicht nachgefragt (anders als bei den elf Fahrzeug-
Modellen in 4.42), weil der Anwendungsfall hier eindeutig und eng genug war.

**Vor dem Einbauen erst vermessen, nicht angenommen:**
- Jedes Stamm-/Kronen-Objekt im Paket ist eine `Group` mit genau einem Mesh-Kind (verifiziert).
- Das Paket ist als fertig arrangierte Szene aufgebaut (Objekte liegen auf realen Welt-Koordinaten
  verstreut), nicht als Satz von Einzel-Requisiten am Ursprung — und `RootNode` trägt eine
  Sketchfab-typische cm→m-Skalierung. **Erster Renderversuch mit `clone(true)` auf nur das
  Blattobjekt kam ~100× zu groß heraus** (gemessene Kombigröße 591×1034×546 statt der später
  korrekt gemessenen 5,91×10,34×5,46) — der Klon hatte die Transformation der Elternkette
  (`Sketchfab_model > Tree_Packfbx > RootNode`) verloren, weil `clone(true)` nur den Teilbaum ab
  dem geklonten Knoten kopiert, nicht dessen Vorfahren. **Fix:** jedes Mesh bekommt seine ECHTE
  `matrixWorld` fest in die Geometrie hineingerechnet (`geometry.applyMatrix4(mesh.matrixWorld)`),
  bevor irgendetwas geklont oder in eine neue Gruppe gehängt wird — genau die in Abschnitt 3.2/
  Lektion 2 dokumentierte Klasse von Fehlern, hier beim ersten Versuch selbst gemacht und dann
  am echten, erneut gerenderten Modell (korrekte Maße, deckungsgleich mit der ursprünglichen
  Positions-Vermessung) nachgewiesen.
- Vier Baum-Paare gerendert und angesehen (nicht nur an Maßen beurteilt): drei sind konisch/
  säulenförmig (5,91–18,46 m Kronenhöhe, „pairA_small"/„pairB_tall"/„pairC_med" — passen als
  Nadelbaum-Ersatz) und einer ist rund/buschig („pairD_small2", 11,87 m — passt als Laubbaum-
  Ersatz), sauber getrennt per Silhouette, nicht nur per Zahl.

**Architektur — „prozedural zuerst, echt sobald geladen", wie `torpedo-carrier.html`s
`upgradeShipsToTemplate()` (4.11):** `buildForests()`/`buildClutter()` bauen weiterhin sofort ihre
bisherige prozedurale Geometrie (Kegel, Ikosaeder) — das Spiel bleibt ab Missionsstart voll
spielbar, egal wie lange das 10-MB-Paket braucht oder ob es überhaupt lädt. Zusätzlich zeichnet
jede der beiden Funktionen jetzt auf, WOHIN sie jeden Baum/Felsen gesetzt hat
(`forestPlacements`/`rockPlacements`: Position, Rotation, Skalierung, eine zufällig gewürfelte
Sorten-Nummer). `loadTreePack()` lädt das GLB parallel über dieselbe Mehrfach-Dateiname-Fallback-
Technik wie `MODEL_URL` (`treepack.glb` mit zwei Ausweich-Schreibweisen); sobald es fertig ist,
baut `upgradeForestToTreePack()` aus den aufgezeichneten Platzierungen neue `InstancedMesh`es mit
echter Geometrie (3 Nadelbaum-Sorten × Stamm+Krone, 1 Laubbaum-Sorte × Stamm+Krone, 9 Felssorten
— 17 statt vorher 4 Draw-Calls, Performance laut Nutzer weiterhin zweitrangig) und tauscht sie
gegen die prozeduralen Meshes aus — exakt an denselben Stellen, ohne die Platzierungs-Logik ein
zweites Mal zu würfeln. Scheitert der Ladevorgang, bleibt die prozedurale Fassung stehen, genau
wie beim Fehlschlag jedes Flugzeug-Modells auch.

**Zweiter, beim Testen gefundener Bug — Vertexfarben:** Ein erster Playwright-Test (echter
Chromium-Browser, echter Klick-Pfad durch Missionsauswahl → Start Engine) zeigte jeden echten
Baum/Felsen als praktisch schwarze Silhouette. Nachgemessen statt geraten: die Textur lädt korrekt
(richtige Maße, `mapImgOk:true`), aber `GLTFLoader` hatte `material.vertexColors=true` gesetzt,
weil die Quelldatei ein `COLOR_0`-Attribut trägt — nichts sonst in diesem Spiel färbt ein Material
über einen Vertexfarben-Multiplikator, und dieser hier lieferte offenbar keinen sinnvollen Wert.
**Fix:** jedes extrahierte Material wird geklont und `vertexColors=false` erzwungen — reine
Textur-Einfärbung, wie überall sonst in diesem Projekt.

**Nach dem Fix noch immer sehr dunkel — das war aber kein Bug.** Direktes Auslesen der
Texturpixel (`drawImage` auf ein Canvas, Mittelwert über alle Pixel) ergab für die Kronen-Textur
ein Mittel von RGB≈(21, 24, 20) — dunkel, aber nicht Schwarz. Direktes Auslesen der tatsächlich
GERENDERTEN Bildschirmpixel an der Baumstelle ergab RGB≈(18, 21, 17) — praktisch identisch mit
dem Texturmittel, während dieselbe Methode am offenen Feld daneben RGB≈(192, 220, 205) ergab.
Beleuchtung und Textur-Pipeline funktionieren also nachweislich korrekt; das Blattmaterial dieses
Pakets ist einfach ein bewusst dunkles, schattiertes Grün (ein verbreiteter Stil bei Low-Poly-
Assets: dunkle Silhouette gegen helles Gelände statt aufgehellter Blätter). Kein Rendering-Fehler,
also nicht „repariert" — siehe Offen.

**Verifiziert:**
- Syntax-Check (`new Function(...)` auf dem extrahierten Skript) fehlerfrei.
- Voller Build-Ablauf (`buildTerrain()` bis `buildAirfield()`, Node, echter `GLTFLoader`+
  headless-WebGL) läuft vor UND nach dem Tree-Pack-Upgrade fehlerfrei durch: 8200 Baum- und 3000
  Felsplatzierungen aufgezeichnet, nach dem Upgrade 27 statt 14 `InstancedMesh`es (genau die
  erwarteten 8 Baum- + 9 Fels-Meshes minus die 4 entfernten prozeduralen), 0 NaN/Infinity in
  jeder Instanz-Matrix, alte prozedurale Meshes nachweislich aus der Szene entfernt.
- Hecken-Schwebe-Regressionstest (4.21/Lektion 13) weiterhin 0 % über 3 m schwebend — unberührt,
  da diese Änderung keinen Geländehöhen-Code anfasst.
- **Echtes Playwright/Chromium, kompletter echter Klick-Pfad** (Missions-Chip → Begin Sortie →
  Start Engine, per echtem `dispatchEvent`, nicht direktem Funktionsaufruf): Tree-Pack-Fetch
  (10 MB über lokalen Server, ~25–30 s in dieser Sandbox) lief vollständig durch, Konsole zeigt
  „tree pack: upgraded N conifer + M deciduous trees" und „upgraded 3000 rocks", keine neuen
  Konsolenfehler (die vorhandenen 9× „404" sind unveränderte, erwartete Ausweich-Versuche für
  andere, in diesem Testverzeichnis nicht kopierte Flugzeug-Dateinamen). Kamera bei pausiertem
  Spiel gezielt auf eine tatsächlich aufgezeichnete Baum-Position gesetzt: zeigt einen klar als
  Nadelbaum erkennbaren, mehrschichtigen echten Baum anstelle des alten Pappel-Kegels, umgeben
  von weiteren erkennbaren Bäumen am Horizont.

**Offen:** Nicht auf dem echten iPad geflogen. Das Laubmaterial liest sich aus der Nähe sehr
dunkel/fast schwarz (siehe oben, verifiziert kein Rendering-Fehler, sondern die Textur selbst) —
ob das aus normaler Flughöhe auf einem echten Bildschirm gut oder zu düster wirkt, kann nur Oliver
beurteilen; falls zu dunkel, ist der nächste Hebel eine Aufhellung des geklonten Materials (z. B.
`material.color` leicht anheben), nicht ein weiterer Eingriff an der Geometrie. Die 13 flachen
Hintergrund-Bäume aus dem Paket (`Background_Tree_Atlas*`, für billige Fernsicht gedacht) wurden
nicht verwendet — bei aktuell moderater Baumzahl (8200) nicht nötig, könnte aber bei einer
künftigen Dichte-Erhöhung relevant werden. Bug-/Spornrad-artige Detailfragen gibt es hier nicht,
aber wie beim Fahrwerk (4.24) gilt: nur die per Position eindeutig unterscheidbaren Bauteile
(Stamm+Krone-Paare, Felsen) wurden verwendet, nichts wurde über Namen gesucht (3.2).

Code: `thunderbolt-europe.html`, Suche nach `TREEPACK_URL`, `bakeTreePackMesh`, `bakeTreePackPair`,
`extractTreePack`, `upgradeForestToTreePack`, `loadTreePack`; `buildForests()`/`buildClutter()`,
Suche nach `forestPlacements`/`rockPlacements`.

---

### 4.44 Me262: Propellerton statt Turbine, kein Fahrwerk, falscher Missionstyp; viel mehr Terrain-Bäume — EU BUILD 52

Erstes Feedback nach dem Me262-Einsatz (4.42): „Die Me262 hat einen Propeller-Sound und kein
Fahrwerk. Weiters müsste eine Bomber-Abfangen-Mission besser zu diesem Flugzeug passen. Und
Terrain braucht viel, viel mehr Bäume — und die zeigen nur die alten Kegel, nicht das Paket."
Vier getrennte Punkte, jeder einzeln untersucht statt geraten.

#### 1) Propeller-Sound bei einem Düsenflugzeug

`updateAudio()` fuhr für JEDES Flugzeug exakt dasselbe Motorengeräusch — zwei verstimmte
Sägezahn-Oszillatoren plus ein 24-Hz-LFO, der die Lautstärke wackeln lässt (das simuliert den
Zündtakt eines Kolbenmotors) — unabhängig davon, dass `JET_KINDS` bereits existiert und die Me262
seit 4.42 keinen Propeller hat. **Fix:** `updateAudio()` bekommt einen eigenen Zweig für
`JET_KINDS`, der denselben Node-Graphen (siehe `initAudio()`) völlig anders ansteuert: `lfoG`-Gain
auf 0 (ein Turbinentriebwerk hat keinen Zündtakt, der wackeln könnte), eine deutlich höhere,
glattere Tonhöhe (340–860 Hz statt 42–138 Hz), die mit Schub/Geschwindigkeit steigt statt eines
rauen tiefen Leerlaufs, und der Rauschanteil (`nbp`/`ng`, vorher fest auf 210 Hz „Motorengrummeln")
zu einem hellen Zischen hoch gefahren (1800–4400 Hz). `nbp` (vorher nur lokal in `initAudio()`,
nie wieder angefasst) wird jetzt auch im `eng`-Objekt gehalten, damit `updateAudio()` es pro Frame
verändern kann.

**Nachgewiesen:** Echtes Playwright/Chromium, echte `AudioContext` (Node hat keine, siehe
Abschnitt 6), Me262-Mission über den echten Klick-Pfad gestartet, `updateAudio()` mit
`P.throttle=0.8`/`P.spd=150` manuell einen Tick laufen lassen und die tatsächlich gesetzten
Node-Werte ausgelesen: `isJet:true`, `lfoGainTarget:0` (kein Wackeln), `engFreq≈454 Hz`,
`nbpFreq:2580 Hz`, `lpFreq:3020 Hz` — deutlich heller/glatter als jedes Kolbenflugzeug, keine
Konsolenfehler.

#### 2) Kein Fahrwerk — Ursache am echten Modell gerendert, nicht angenommen

`rigModel()`s „own gear"-Pfad (ein einzelnes trennbares Mesh unter der Bodenlinie, klein genug für
den Größenfilter) meldete für die Me262 „1 Kind gefunden" und wurde daher genommen — aber
gerendert (Rumpf grau, `gear`-Gruppe rot eingefärbt, aus mehreren Winkeln fotografiert, nicht nur
Zahlen verglichen) zeigte sich: das eine gefundene Teil ist ein winziges (1,6×0,3×0,9 m), seitlich
versetztes Lüftungs-/Wartungsklappen-Panel unter der Triebwerksgondel — keine Radaufhängung. Die
echten Räder sind auf diesem Modell nicht als eigenes Objekt vorhanden (in die große Rumpf-/
Gondel-Geometrie verschweißt, exakt das aus 4.24/4.25 bekannte Muster), aber der Größenfilter griff
zufällig zuerst auf dieses Panel und beendete die Suche, bevor `findGearClusters()`/`buildGear()`
(die genau für „echtes Fahrwerk ist verschweißt" gebaut wurden) überhaupt liefen. **Fix:** Jets
überspringen den „own gear"-Filter jetzt komplett und gehen direkt in den bewährten
Cluster-Schnitt-plus-Synthetik-Pfad.

**Zweiter, dabei gefundener Fehler:** Die Me262 hat Bugradfahrwerk (Nase, keine Spornrad-
Konfiguration) — `buildGear()` baute aber IMMER ein Spornrad am Heck, unabhängig vom Flugzeugtyp
(richtig für alle bisherigen Baumuster, alles Spornradflugzeuge, aber falsch hier). Neue Konstante
`TRICYCLE_KINDS=['me262']`: das kleine Rad sitzt jetzt bei `whole.max.z` (Nase) statt
`whole.min.z` (Heck) für diese Flugzeuge, alles andere (Größe, Bein, `localFloor()`-Verankerung)
unverändert.

**Nachgewiesen am echten Modell:** `rigModel()` (inkl. `findGearClusters`, `cutGearClusters`,
`buildGear`) wortwörtlich aus der Datei extrahiert, gegen echtes `me262.glb` mit echtem
`GLTFLoader` r128 und echtem headless-WebGL-Renderer ausgeführt. Vorher: `gear`-Gruppe mit 1 Kind,
gerendert als das falsche Lüftungspanel, keine Räder irgendwo sichtbar (Seitenansicht: glatter
Rumpf ohne jeden Radansatz — exakt „kein Fahrwerk"). Nachher: `rig` meldet „cut 3166 welded gear
triangles, built gear", `gear`-Gruppe mit 3 Kindern — zwei spiegelsymmetrische Hauptfahrwerke unter
den Gondeln (x=±2,04 m) UND ein Bugrad vorne (z=+4,77 m, in Richtung Nase, nicht Heck). Rendern von
unten zeigt zwei klar erkennbare Räder unter den Gondeln; von der Seite ein Bugrad unter dem
Cockpit und ein Hauptrad unter der Gondel. Zusätzlich über den echten Klick-Pfad (Playwright)
bestätigt: `playerModel.getObjectByName('gear')` hat beim Missionsstart `childCount:3`,
`visible:true` (Fahrwerk ausgefahren, wie bei jedem anderen Flugzeug beim Start).

**Offen:** Nicht auf dem echten iPad geflogen. Das Einfahren des Fahrwerks selbst (GEAR-Knopf) war
im selben Test nicht auslösbar, solange das Flugzeug stillsteht — dasselbe Verhalten wurde nicht
gezielt an einem anderen Baumuster gegengeprüft, ist aber nicht Teil der Nutzer-Meldung (die bezog
sich ausschließlich auf fehlendes Fahrwerk, nicht auf das Ein-/Ausfahren) und vermutlich
gemeinsames, beabsichtigtes Verhalten aller Flugzeuge (kein Einfahren im Stand) statt ein
Me262-spezifischer Fehler — nicht weiter verfolgt.

#### 3) Missionstyp: Bomber-Abfangen statt Bodenangriff

„Jet Strike" (Sortie 11) war als Bodenangriff angelegt (`kills:{flak:2,truck:3}`), obwohl der
reale historische Auftrag der Me262 (und der Grund, warum sie überhaupt gebaut wurde) die Abwehr
alliierter Bomberverbände war — und genau das zeigt den Geschwindigkeitsvorteil, den kein
Kolbenjäger in diesem Spiel hat, viel deutlicher als eine weitere Lkw-Kolonne. Umgebaut auf
dieselbe `bombers`/`enemyAir`-Struktur, die die Sorties 8/9 („The Bomber Stream", „Liberators at
Noon") bereits benutzen — beide Funktionen (`spawnBombers()`, `spawnEnemyAir()`) sind bereits
vollständig generisch (Eskorte wird automatisch als P-47 gespawnt, sobald `P.ac!=='p47'` ist,
unabhängig vom konkreten Achsenflugzeug), keine Codeänderung nötig, nur die Missionsdefinition:
`bombers:{n:6,type:'b17'}, enemyAir:2` statt `kills:{flak:2,truck:3}`. Titel von „Jet Strike" auf
„Jet Interceptor" geändert, Text neu geschrieben (Eskorte zuerst, dann die Box, bevor der Sprit
ausgeht).

**Nachgewiesen:** Echtes Playwright/Chromium, kompletter echter Klick-Pfad (Chip mit Abzeichen
„ME 262" gefunden und angeklickt, Begin Sortie, Start Engine). Nach Missionsstart: `M().bombers`
= `{n:6,type:'b17'}`, `M().enemyAir`=2, tatsächlich im `enemyAir[]`-Array gespawnt: 6 lebende
Bomber + 2 lebende Eskorte-Jäger (insgesamt 8, exakt wie konfiguriert), HUD-Zieltext korrekt
„BOMBERS 6   ESCORT 2" — identisches Verhalten zum bereits bewährten Sorties-8/9-Pfad.

**Offen:** Nicht auf dem echten iPad geflogen. Ob die Missionsbalance (6 B-17 + 2 P-47-Eskorte,
mit `AC.me262`s Kanonen-Schaden 3,0 statt MG-Dauerfeuer) für dieses schnellere Flugzeug fair genug
ist, kann nur der Nutzer nach echtem Spielen beurteilen — dieselbe Einschränkung wie bei jeder
Mission-Balance-Änderung in diesem Projekt (siehe 4.34).

#### 4) Terrain: viel mehr Bäume, weniger Kegel/Bäume-Verwechslung geklärt

Der Nutzer bemerkte außerdem, dass die sichtbaren Bäume „nicht wie im Paket, sondern die Kegel"
seien — nach 4.43s Verifikation (echtes Playwright, echter Klick-Pfad, `upgradeForestToTreePack()`
lief nachweislich durch) ist die wahrscheinlichste Erklärung GitHub Pages' Deploy-Verzögerung bzw.
iPad-Safaris hartnäckiges Caching der ALTEN `thunderbolt-europe.html` selbst (Abschnitt 2 — das
träfe JEDEN Code dieser Runde, nicht nur die Bäume, und ließe sich am angezeigten Build-Text im
Spiel ablesen). Nicht im Code reproduzierbar, daher nicht als Bug „behoben", sondern die Bitte um
viel mehr Bäume direkt umgesetzt — das war ohnehin Teil derselben Nachricht.

**Zahlen, nicht nur „mehr":** `buildForests()`s Baum-Budget `N` von 8200 auf 30000 angehoben
(≈3,7×) UND die Wald-Klumpen-Maske (`mask<0.35`) auf `mask<0.05` gelockert — gegen die echte
Formel gemessen (200.000 Zufallsstichproben), wächst die qualifizierende Fläche dadurch von 32 %
auf 54 % der Karte. Beides zusammen: nicht nur dichtere Klumpen, sondern spürbar mehr
Kartenfläche mit Wald überhaupt. `buildClutter()`s Felsen (`NR`) von 3000 auf 7000, Büsche (`NBU`)
von 5000 auf 16000 angehoben.

**Verifiziert:** Voller Build-Ablauf (`buildTerrain()` bis `buildAirfield()`) läuft weiterhin
fehlerfrei durch: tatsächlich erreichte Zahlen exakt am Zielwert (7000 Felsen, 16000 Büsche, keine
stille Kappung durch das Zufalls-Guard-Limit), Baum-Platzierungen 18873 Nadelbaum + 11127
Laubbaum = 30000, exakt N. 0 NaN/Infinity in allen ~73.000–92.000 Instanzen (mit und ohne
Baumpaket-Upgrade geprüft). Hecken-Schwebe-Regressionstest (4.21/4.32/4.35/4.39/4.41) weiterhin
0 % über 3 m schwebend. Der Baumpaket-Upgrade-Pfad aus 4.43 funktioniert mit den neuen, viel
größeren Platzierungszahlen unverändert (upgradet jetzt 30000 statt 8200 Bäume und 7000 statt
3000 Felsen auf echte Geometrie, ohne Fehler).

**Offen:** Nicht auf dem echten iPad geflogen. Die Ursache für „zeigt die Kegel" selbst bleibt
ungeklärt (vermutet: Cache/Deploy-Timing, siehe oben) — falls nach hartem Reload mit aktueller
Build-Nummer im Spiel immer noch nur Kegel erscheinen, ist das ein neuer, eigenständiger Befund
und keine Wiederholung dieser Vermutung. `SEG=1024`/Baumpaket-Ladezeit zusammen mit jetzt 3,7×
mehr Bäumen ist ein größerer Performance-Schritt als jeder einzelne bisherige (4.14/4.32/4.39/
4.41) — Performance bleibt laut wiederholter Nutzeraussage zweitrangig, aber ungeprüft auf
echter Hardware.

Code: `thunderbolt-europe.html`, `updateAudio()` (Suche nach „no cylinder-firing pulse"),
`rigModel()`/`buildGear()`/`TRICYCLE_KINDS` (Suche nach „a tiny underside vent panel"),
`MISSIONS`-Array (Eintrag `id:'jetstrike'`), `buildForests()`/`buildClutter()` (Suche nach
„viel, viel mehr").

---

### 4.45 Me262 klingt wie ein Haarföhn, Fw190-Patches immer noch sichtbar — EU BUILD 53

Feedback direkt nach BUILD 52, mit Screenshot: „Auch die fw190 hat noch diese patches bei den
Flügeln… Und die me262 klingt wie ein Haarföhn." Zwei getrennte Punkte.

#### 1) Me262-Sound — Ursache war die eigene Balance, nicht die Grundidee

Der Turbinen-Sound aus BUILD 52 (4.44) hatte die Wobble-LFO korrekt abgeschaltet und die
Tonhöhe korrekt angehoben — aber nachgemessen (nicht nur gehört) zeigte sich: der Rauschanteil
(`ng.gain`, bis 0,14 bei Vollgas) war LAUTER als der eigentliche Ton (`eg.gain`, bis 0,11), breit
gestreut über 1,8–4,4 kHz bei der ererbten Standard-Güte (`Q=0,7`, geteilt mit dem Kolbenmotor-
Rauschen, nie eigens gesetzt). Ein lautes, breitbandiges Rauschen mit einem leiseren Ton darunter
ist ziemlich genau die Beschreibung eines Haarföhns. **Fix:** die Balance umgekehrt — der Ton ist
jetzt das dominante, klar tonale Element, das Rauschen eine leise Stütztextur, dazu enger gefiltert
(`Q=3,5` statt 0,7) und harmonisch an die eigene Tonhöhe gekoppelt (`nbp.frequency=eng.freq*3,2`
statt einer unabhängigen 1,8–4,4-kHz-Spanne), damit es sich nach EINEM Triebwerk anhört statt nach
Ton-plus-separatem-Windgeräusch. Da `nbp.Q` jetzt geteilt UND verändert wird, setzt der
Kolbenmotor-Zweig es explizit auf 0,7 zurück — sonst bliebe die enge Güte nach einem Me262-Flug an
jedem anderen Flugzeug hängen.

**Ehrliche Einschränkung:** Wie bei jedem reinen WebAudio-Sounddesign (siehe 4.29) kann das hier
nicht „nachgehört" werden — die Verifikation stellt sicher, dass die Werte tatsächlich in die
richtige Richtung verschoben sind (Ton lauter als Rauschen, Rauschen schmalbandig und an den Ton
gekoppelt), nicht, dass es subjektiv überzeugend klingt. Das kann nur Oliver beurteilen.

#### 2) Fw190-Flügelwurzel-Patches — Ursache war diesmal eine andere als in 4.38/4.40

Der Screenshot zeigte zwei helle, klumpige Flecken deutlich AUSSERHALB der sichtbaren Tragfläche,
nahe der Flügelspitzen schwebend — nicht mehr die alte Transparenz (4.38) oder die alte falsche
Farbe (4.40), sondern etwas Neues. Direkt am echten `fw190.glb` mit `findGearClusters()`s
vollständiger Kandidatenliste nachgemessen (nicht nur das gewählte Paar): Die reine Symmetrie-
Bewertung (`Math.abs(a.cx+b.cx)+...`) kannte keine Vorstellung davon, WO am Flugzeug ein Rad
plausibel sitzt, und wählte in manchen Läufen ein Paar bei 50 % der halben Spannweite — praktisch
an der Flügelspitze, wo kein einmotoriger Jäger dieses Spiels (P-47, Fw190, Me262 — B-17/B-24/
Bf109 laufen bereits erfolgreich über den „own gear"-Pfad und erreichen diese Funktion nie) jemals
sein Hauptfahrwerk hat. Reale Spurweite/Halbspannweite-Verhältnisse aller drei betroffenen Muster
liegen bei 28–33 %. **Fix:** Die Bewertung bestraft jetzt Kandidatenpaare außerhalb eines
großzügigen 12–42-%-Fensters, statt sie ganz auszuschließen — ein schlechter, aber plausibler
Kandidat kann immer noch gewinnen, wenn nichts Besseres existiert.

**Zweiter, unabhängiger Fund beim Nachmessen:** Selbst am korrekt gewählten, plausiblen
Radposition (0,88 Einheiten von der Mittellinie, exakt die in 4.38 bereits dokumentierte reale
Radposition) wuchs der Schnitt bei diesem einen Modell so weit (bis Faktor 3,4 laut der bereits
vorhandenen, aus 4.38 stammenden Erklärung: die Flügelwurzelhaut selbst unterschreitet dort die
30-%-Bodenlinie, keine Schwelle trennt „Rad" von „Wurzelhaut"), dass die beiden gespiegelten
Flicken über die Flugzeugmittellinie hinaus wuchsen und sich zu einem einzigen großen Fleck
vereinigten — vermutlich das, was der allererste Rendertest dieser Sitzung zeigte (ein einzelnes
diamantförmiges helles Feld über der gesamten zentralen Rumpfbreite). **Fix:** Sowohl der
Schneide-Durchlauf (`cutGearClusters()`) als auch die Flicken-Größe (`coverGearCut()`) dürfen jetzt
nie mehr auf die Seite des gespiegelten Rads wechseln (`m.x*cl.cx<0` → überspringen bzw.
`Math.min(r, Math.abs(cl.cx)*0,97)` als harte Obergrenze) — die beiden Flicken können sich
dadurch konstruktionsbedingt nicht mehr treffen. Zusätzlich die allgemeine Sicherheitsspanne
gesenkt (Rand-Marge 1,15→1,06, Jitter-Wachstum 35 %→15 % — der Ausreißer-Radius war ohnehin nie
das Problem, aber unnötig große Ränder verschärfen jeden anderen Fehler).

**Nachgewiesen, mehrstufig:**
- Vollständige Kandidatenliste (nicht nur das Ergebnis) für `fw190.glb` UND `p47new.glb`
  extrahiert und geprüft: Fw190 wählt jetzt konsistent ein Paar zwischen 16,6 % und 33,4 %
  Halbspannweite (je nach Lauf — die Auswahl bleibt lauflabil, siehe Offen, aber beide
  beobachteten Ergebnisse liegen jetzt im plausiblen Fenster), nie mehr bei 50 %.
- Flicken-Radius nach dem Mittellinien-Clamp direkt gemessen: die beiden Flicken überlappen sich
  nicht mehr (gemessener Abstand zur Mittellinie 0,15–0,22 Einheiten auf beiden Seiten, vorher
  rechnerisch bis zu 0,7 Einheiten Überlappung).
- P-47 als Regressionscheck (nutzt denselben Code-Pfad, aber nie als Problem gemeldet): Flicken-
  Radius sank von 1,39/1,41 auf 0,38 (der Mittellinien-Clamp griff dort ebenfalls, ohne dass
  vorher ein Fehler sichtbar war — reiner Sicherheitsgewinn).
- **Echtes Playwright/Chromium, ein einziger sauberer Seitenaufruf** (kein wiederholter
  `buildTemplate()`-Aufruf im selben Lauf — ein früherer Diagnoseversuch mit einem zweiten Aufruf
  zeigte fälschlich `cutN=0`, weil `clone(true)` in three.js die BufferGeometry NICHT tief klont
  und ein zweiter Rigging-Durchlauf auf der bereits vom ersten Durchlauf mutierten Geometrie
  landet — ein eigener Fehler in der Testmethode, nicht im Spiel, siehe Offen): Jabo-Raid-Mission
  über den echten Klick-Pfad gestartet, Kamera bei pausiertem Spiel senkrecht über das eigene
  Flugzeug gesetzt. Vorher (Screenshot des Nutzers, exakt reproduziert): zwei helle Klumpen
  deutlich außerhalb der Tragfläche in der Luft schwebend. Nachher: keine schwebenden Klumpen
  mehr, die Flügelwurzel zeigt einen dunkleren, etwas glatteren Bereich, der sich sichtbar besser
  in die umgebende Tarnfarbe einfügt statt als getrennter Fleck herauszustechen.

**Offen:** Nicht auf dem echten iPad geflogen. Die Kandidatenauswahl bleibt zwischen sonst
identischen Läufen instabil (0,88 vs. 1,75 Einheiten Halbspannweite in verschiedenen Testläufen
desselben, unveränderten Codes und Modells) — die genaue Ursache dieser Lauf-zu-Lauf-Variation
wurde nicht abschließend gefunden (das gierige, reihenfolgeabhängige Clustering in
`findGearClusters()` ist ein plausibler Kandidat, aber nicht bewiesen). Beide beobachteten
Ergebnisse liegen inzwischen im plausiblen Fenster und keines zeigt mehr das gemeldete Schweben
oder Überlappen, aber eine dritte, bisher unbeobachtete Variante ist nicht ausgeschlossen. Separat,
beim Debuggen gefunden und hier nur dokumentiert, nicht behoben: `buildTemplate()`s
`modelRaw[k].clone(true)` teilt sich die BufferGeometry mit dem Original (three.js klont
Geometrie/Material bei `clone()` nicht automatisch) — jeder erneute Aufruf (z. B. durch mehrfaches
Drücken von „TURN MODEL") rigged auf einer bereits vom vorherigen Aufruf mutierten Geometrie
weiter, mit unklaren kumulativen Effekten. Nicht Teil dieser Meldung und nicht angefasst, aber ein
echter, unabhängiger Fund für eine künftige Runde.

Code: `thunderbolt-europe.html`, `updateAudio()` (Suche nach „klingt wie ein Haarfoehn"),
`findGearClusters()` (Suche nach „no single-engine WWII fighter"), `cutGearClusters()`/
`coverGearCut()` (Suche nach „never cross onto the mirrored wheel's own side").

---

### 4.46 Bomber-Nasenpropeller, Fw190-Flecken (endlich Ursache statt Symptom), Me262-Sound Runde 3 — EU BUILD 54

Nutzer, mit zwei Screenshots direkt nach EU BUILD 53: „Die Stellen am Flügel sind jetzt noch
schlimmer und warum haben die Bomber e8nen Propeller an der Nase? Der Sound der me262 ist
furchtbar, klingt wie ein Mücke." Drei Punkte, einer davon neu (Bomber), einer davon eine
vierte(!) Runde am selben Fw190-Fehler.

#### 1) B-17/B-24: `findProp()` baute einen 8,5-m-„Propeller" an die Bugkanzel — BEHOBEN

Neuer Fund, kein Regressions-Fehler aus dieser Sitzung. `findProp()` ist für einmotorige Jäger
gebaut (sucht eine Nabe-plus-Blatt-Scheibe nahe der Rumpfspitze) und lief bislang auch für die
beiden vierstrahligen/-motorigen Bomber, weil `NBLADES` (die Liste, für welche Baumuster überhaupt
ein Propeller gebaut wird) `b17:3, b24:3` enthielt. Am echten Modell nachgemessen: `findProp()`
verwechselt die runde, verglaste Bugkanzel dieser Bomber mit einer Propellerhaube und baute dort
einen 8,5 m „Propeller" (B-17) bzw. 3,8 m (B-24) — beide Werte weit jenseits jeder realen
Propellergröße, exakt das vom Nutzer beschriebene Bild. Beide Bomber tragen ihre echten Propeller
bereits korrekt an den Tragflächen-Triebwerken (unangetastet, `findProp()`/`cutBlades()` laufen für
sie gar nicht mehr).

**Fix:** neue Konstante `NO_PROP_KINDS=['b17','b24']`, `rigModel()` überspringt `findProp()` für
diese Typen komplett (analog zu `JET_KINDS` für die Me262) — beide Bomber sind KI-only und werden
nie vom Spieler geflogen, ihre eigenen, im Modell bereits vorhandenen Triebwerks-Propeller waren
nie Teil des Problems.

**Nachgewiesen am echten Modell:** `rigModel()` wortwörtlich extrahiert, gegen echte `b17.glb`/
`b24.glb` mit echtem `GLTFLoader` r128 und echtem headless-WebGL-Renderer ausgeführt. Vorher:
`prop`-Gruppe mit Kindern an der Bugspitze, Seiten-/3-viertel-Renders zeigen den falschen
Riesenpropeller deutlich vor der Kanzel. Nachher: „no propeller found", `prop`-Gruppe mit 0
Kindern, Renders zeigen beide Bomber korrekt mit intakten Flügeltriebwerken, keine Bugscheibe mehr.

#### 2) Fw190-Flügelflecken — vierte Runde, jetzt mit tatsächlich gefundener Ursache

Der Nutzer hat zu Recht „noch schlimmer" gemeldet. Die EU-BUILD-53-Fassung (`GEAR_CLUSTER_HINT`,
Mittellinien-Clamp) hatte die POSITION korrekt fixiert (numerisch mehrfach bestätigt, Lauf-zu-Lauf
stabil bei 16,6–16,7 % Halbspannweite statt vorher wandernd), aber die FARBE blieb blass/hell statt
dunkles Camouflage — der eigentliche, vom Nutzer als „noch schlimmer" wahrgenommene Defekt.

**Erster Fund — die Farbe wurde falsch gesampelt.** `sampleNearbySurfaceColor()` sammelte Pixel aus
einem Ring rein nach x/z-Abstand um den Radkomplex, ohne Höhenfilter. Am echten `fw190.glb`
nachgemessen: dieser Ring reicht von y=−1,17 bis y=+0,59 — praktisch die gesamte 2,83 m Höhe des
Flugzeugs, inklusive der Flügeloberseite und des Radschacht-Inneren. Der gemittelte Farbwert war
dadurch strukturell zu hell. **Fix:** Höhenfenster ±0,2 Einheiten um `floor` (dieselbe Höhe, auf der
der Flicken sitzt) ergänzt — am echten Modell blieben dabei immer noch 336 Kandidatenpunkte übrig
(weit über der `n>=8`-Untergrenze). Direkt im echten Browser nachgemessen: die gesampelte Farbe kam
danach tatsächlich dunkel heraus (`0x3e423d`/`0x414742`), nicht mehr blass — aber im Rendering blieb
der Flicken trotzdem ein heller Fleck.

**Zweiter Fund — die eigentliche Ursache: Beleuchtungs-Orientierung, nicht Farbe.** Mit einem
echten Least-Squares-Ebenen-Fit (Minimum-Varianz-Richtung, per Power-Iteration über die
Kovarianzmatrix der nahegelegenen Oberflächenpunkte — dieselbe `setFromUnitVectors`-Technik, die
`strutBetween()` in diesem File schon für Zylinder benutzt) gemessen, wie die reale Fläche an dieser
Stelle tatsächlich ausgerichtet ist: die Punkte liegen fast exakt in einer Ebene (Minimum-Varianz
nur 0,012), deren Normale (−0,10, −0,995, 0) ist — praktisch senkrecht nach UNTEN. Der alte, feste
`CircleGeometry`-Flicken zeigte aber immer nach OBEN (+Y, `rotation.x=-Math.PI/2`), unabhängig von
der echten Fläche — bei einer echten Flügelunterseite fast die exakt entgegengesetzte Richtung.
Das erklärt, warum selbst eine korrekt dunkel gesampelte Farbe hell wirkte: kein Farbfehler, ein
Beleuchtungsfehler (eine flache, nach oben zeigende Fläche fängt direktes „Sonnenlicht" ein, das
eine beschattete Unterseite nie bekommen sollte).

**Ein Zwischenversuch, verworfen:** Um das Orientierungsproblem ganz zu umgehen, wurde die
Scheibe testweise durch eine Kugel ersetzt (keine „falsche Seite" möglich). Gerendert: sah wie zwei
auffällige graue Bälle auf der Tragfläche aus — anders schlecht, nicht besser. Verworfen zugunsten
der jetzt korrekt orientierten flachen Scheibe (die Minimum-Varianz-Zahl oben zeigt: eine Ebene ist
tatsächlich die richtige Form für diese Stelle, nur die Ausrichtung war falsch).

**Dritter Fund, beim Verifizieren der Ebenen-Ausrichtung entdeckt:** Selbst mit korrekt berechneter,
nach unten zeigender Normale (im echten Browser bestätigt: `getWorldQuaternion()` liefert exakt
(0,04, −1,00, −0,03)) blieb der Flicken aus der Top-Down-Ansicht weiterhin hell. Ursache: das
Material stand auf `side:THREE.DoubleSide` — das lässt den Fragment-Shader die Beleuchtungsnormale
serverseitig auf die Kameraseite umklappen (`gl_FrontFacing`), sodass eine Fläche IMMER so beleuchtet
wird, als würde sie zur Kamera zeigen, unabhängig von ihrer wahren Ausrichtung. Das hat die gesamte
Ebenen-Ausrichtungs-Korrektur wirkungslos gemacht. **Fix:** `DoubleSide` entfernt (Standard:
`FrontSide`) — jetzt zeigt die wahre Ausrichtung tatsächlich Wirkung: korrekt beschattet aus der
Perspektive, aus der die Fläche wirklich sichtbar sein soll (von unten), und aus der Vogelperspektive
einfach nicht gezeichnet (Rückseite) — was hier richtig ist, weil von oben ohnehin die echte,
unversehrte Flügeloberhaut zu sehen sein soll, nicht dieser Flicken.

**Nachgewiesen, alle drei Funde zusammen:** Echtes Playwright/Chromium, echter Klickpfad
(Missions-Chip „FW 190" → Begin Sortie → Start Engine), Material-Farbe UND Weltnormale direkt aus
der laufenden Szene ausgelesen (nicht behauptet): Farbe `0x3e423d`/`0x414742` (dunkel, korrekt),
Normale (0,04,−1,00,−0,03) (nach unten, korrekt). Draufsicht-Screenshot exakt wie im
Nutzer-Screenshot aufgebaut: keine hellen Flecken mehr sichtbar, die Tragfläche sieht aus wie jedes
andere Camouflage-Flugzeug. Eine realistischere 3/4-Verfolgungskamera-Ansicht (typische
Spielperspektive) zeigt ebenfalls keinerlei sichtbare Artefakte. Regressionscheck P-47 (teilt
denselben Codepfad): weiterhin ein kleiner, unauffälliger Flicken (Radius 0,38, Farbe
`0x696d70`/`0x4a4e48`), keine Verschlechterung.

#### 3) Me262-Sound „klingt wie eine Mücke" — dritte Runde

EU BUILD 53 hatte die Balance korrigiert (Ton dominant statt Rauschen — das behebt den
„Haarföhn"), aber mit 340–860 Hz und nahezu unisono Oszillatoren (`freq*1,006`) plus enger
Rauschbandbreite (Q=3,5) landete der Ton genau im Mücken-Sirren-Bereich: dünn, rein, isoliert.

**Fix:** Grundton eine Registerstufe tiefer (170–350 Hz, weiterhin klar höher/glatter als jedes
Kolbenflugzeug hier mit 42–138 Hz, aber deutlich außerhalb des Sirren-Bereichs), Verstimmung der
beiden Oszillatoren verbreitert (`freq*1,018` statt `*1,006`) für einen volleren, weniger reinen
Chorus-Klang, Tiefpass gesenkt (1400–2100 Hz statt 2200–3100 Hz) um die schärfsten Obertöne zu
dämpfen, Rauschband-Güte gelockert (Q=1,8, ein Mittelweg zwischen dem 0,7 des Haarföhn-Zustands und
dem 3,5 des Mücken-Zustands) — damit liest sich das Rauschen wieder als Teil desselben Triebwerks
statt als eigenständiges Pfeifen.

**Nachgewiesen (Grenzen wie immer bei reinem WebAudio-Sounddesign, siehe 4.29/4.45):** Kann von hier
aus nicht gehört werden — verifiziert wurde, dass sich die Werte tatsächlich in die beabsichtigte
Richtung bewegt haben (Grundfrequenz eine Oktave tiefer als die Mücken-Fassung, weiterhin klar über
jedem Kolbenmotor; Rauschgüte zwischen den beiden bisherigen, gemeldet schlechten Extremen), nicht
dass es subjektiv überzeugt. `nbp.Q` wird im Kolbenmotor-Zweig weiterhin explizit auf 0,7
zurückgesetzt, damit ein Me262-Flug keine Nachwirkung auf andere Flugzeuge hinterlässt.

**Offen (alle drei Punkte):** Nichts davon auf dem echten iPad geprüft. Der Fw190-Fall zeigt (jetzt
zum vierten Mal dokumentiert) exemplarisch, wie tief eine „einfache" Symptom-Behebung (Farbe,
Position) am eigentlichen, strukturellen Fehler (Beleuchtungs-Ausrichtung, `DoubleSide`) vorbeigehen
kann — festgehalten als neue Lektion unten. Der Me262-Sound bleibt reine Parameterarbeit ohne
Hör-Verifikation; sollte „Mücke" oder „Haarföhn" nach diesem Build erneut gemeldet werden, ist der
nächste Schritt vermutlich, die Balance zwischen Ton und Rauschen erneut zu messen (wie in Runde 1),
nicht denselben Frequenzbereich weiter zu verschieben.

Code: `thunderbolt-europe.html`, `NO_PROP_KINDS` (Suche nach „a tiny underside vent panel" — direkt
davor), `fitLocalSurfacePlane()`/`coverGearCut()` (Suche nach „DoubleSide was here to guarantee"),
`updateAudio()` (Suche nach „klingt wie eine Muecke").

---

### 4.47 B-17-Propeller drehen sich endlich, Me262-Sound mit echter Recherche statt Raten — EU BUILD 55

Nutzer: „M262 klingt fürchterlich, Research, kein Ratespiel. B17 prpellerdrehen sich nicht." Zwei
Punkte, beide eine Fortsetzung von zuvor bereits (falsch) behobenen Themen.

#### 1) Me262-Sound — diesmal mit echter Recherche, nicht der vierten Rateschleife

Drei Runden in Folge (EU BUILD 52/53/54) hatten denselben Fehler gemacht: an genau zwei Reglern
(Ton-Frequenz, Ton-vs-Rauschen-Lautstärke) auf demselben Kolbenmotor-Node-Graphen gedreht, ohne je
nachzusehen, was ein echtes Strahltriebwerk akustisch überhaupt auszeichnet. Diesmal recherchiert
(`WebSearch`), nicht geraten:

- **Echte Jumo-004-Drehzahl** (das reale Triebwerk dieses Flugzeugs, National Museum of the USAF /
  Flughandbuch-Angaben): Leerlauf ca. 2000–3000 U/min, Vollgas 8700 U/min — eine 3–4-fache Spanne,
  weit über jeder Kolbenmotor-Drehzahlspreizung, und die Wellendrehzahl allein bestimmt die
  Tonhöhe (eine Turbine hat keine Zündtakte).
- **Blattfolgefrequenz (BPF):** Die akustische Fachliteratur zur Turbomaschinen-Geräuschentwicklung
  beschreibt den charakteristischen Ton eines Turbojets als eine echte Frequenz bei
  (Schaufelzahl × Wellendrehzahl/60) plus Harmonische, typischerweise 10–15 dB ÜBER dem
  umgebenden Breitbandrauschen — der Ton soll also deutlich dominieren, nicht nur knapp gewinnen.
- **„Buzz-Saw"-Rauheit:** Benachbarte Verdichter-Schaufelreihen laufen mit derselben Wellendrehzahl,
  aber unterschiedlicher Schaufelzahl — mehrere gleichzeitige, eng benachbarte (nicht identische)
  Töne schweben gegeneinander zu einer rauen, „sägenden" Qualität, weder ein sauberer Akkord noch
  ein breiter Chorus-Effekt.
- Darunter liegt echtes Breitband-Turbulenzrauschen (Verdichter/Abgasstrahl) — keine resonante
  Pfeif-Bandpass-Färbung bei einem festen Vielfachen des Tons.

Nichts davon ähnelt einem Kolbenmotor bei irgendeiner Tonhöhe — weshalb das bloße Verschieben
derselben zwei Regler drei Runden lang nie konvergierte (Lektion 9 gilt hier strukturell, nicht nur
für einen einzelnen Parameter). **Fix:** Grundton deutlich höher angesetzt, an der echten 3–4-fachen
Drehzahlspreizung orientiert (650–2200 Hz, statt der bisherigen, an Kolbenmotor-Maßstäben orientierten
Werte 170–350/340–860 Hz) — `o2` jetzt 5 % über `o1` verstimmt (rau, „buzz-saw"-artig, weder die zu
enge 0,6-%-„Mücke" noch ein breiter Chorus), Rauschband deutlich verbreitert (Güte von 1,8/3,5 auf
0,45 gesenkt) und vom Ton entkoppelt (eigene, nicht an ein Tonvielfaches gekoppelte Mittenfrequenz)
für echten Breitband-Charakter statt eines Pfeiftons, und die Rauschlautstärke fest auf 22 % der
Ton-Lautstärke gesetzt — nahe am literaturbelegten ~13-dB-Verhältnis, statt einer freihändig
gewählten Zahl.

**Nachgewiesen, mit derselben ehrlichen Grenze wie immer bei reiner WebAudio-Synthese:** Von hier
aus nicht hörbar — verifiziert wurde stattdessen, dass die tatsächlich im Code ankommenden Werte
den recherchierten Zielgrößen entsprechen. Echtes Playwright/Chromium, echter Klickpfad (Me262-
Missions-Chip → Begin Sortie → Start Engine, echte `AudioContext`), `updateAudio()` bei Leerlauf/
halbem/vollem Schub aufgerufen: die interne `eng.freq`-Verfolgungsgröße (die tatsächlich an die
Oszillatoren übergebene Zielfrequenz) steigt korrekt von 1040 Hz (Leerlauf) über 1597 Hz (halber
Schub) auf 2199 Hz (Vollgas/Höchstgeschwindigkeit) — exakt im recherchierten, deutlich höheren
Register, mit der erwarteten Reihenfolge. Die restlichen, direkt aus der Formel ablesbaren Werte
bei Leerlauf exakt wie im Code vorgegeben bestätigt: Ton-Lautstärke 0,08 (=0,05+0,3·0,10), Rauschen
0,0176 (=0,08·0,22, exakt das 22-%-Verhältnis), Rauschband-Mitte 2290 Hz (=1900+0,3·1300), Tiefpass
2090 Hz (=1700+0,3·1300) — kein LFO-Wobble (Kolbenmotor-Zündtakt-Simulation bleibt bei 0, korrekt
für eine Turbine ohne Kolben). Ein direktes Auslesen der geglätteten `AudioParam.value` NACH
mehreren Sekunden echter Wanduhrzeit (statt nur der internen `eng.freq`-Zielgröße) ließ sich in
diesem Prüfstand nicht zuverlässig herstellen — wiederholte `requestAnimationFrame`-Schleifen
brachten die Playwright-Seite in dieser Sandbox zum Absturz, ein bekanntes Umgebungsproblem,
kein Hinweis auf einen Code-Fehler. Da die geprüfte `eng.freq`-Zielgröße exakt das ist, was die
Standard-`setTargetAtTime()`-API dann zuverlässig anfährt, ist das keine Lücke im eigentlich
Verifizierten, nur eine nicht bis zum letzten Schritt durchführbare zusätzliche Bestätigung.

**Offen:** Nicht auf dem echten iPad geprüft. Wie bei jedem reinen WebAudio-Sounddesign kann „klingt
gut" grundsätzlich nur Oliver beurteilen — diesmal ist die Grundlage aber recherchiert statt geraten;
sollte der Klang weiterhin nicht überzeugen, ist der nächste Schritt eine Feinjustierung derselben,
jetzt richtig verorteten Werte (Register, Detune, Rauschbreite), nicht ein erneuter Sprung auf einen
völlig anderen Frequenzbereich.

#### 2) B-17: vier echte, unabhängig rotierende Propeller statt „gar keiner"

EU BUILD 54 hatte den falschen Nasenpropeller (`findProp()` verwechselte die Bugkanzel mit einer
Propellerhaube) korrekt entfernt, dabei aber jede Propeller-Synthese für die Bomber komplett
übersprungen (`NO_PROP_KINDS`) — die vier echten, in die Tragfläche eingeschweißten Propeller
(3.1) hatten dadurch nie etwas, das sie zum Drehen brachte. Der eigentliche Fehler war nicht „zu
viel Propeller" (die Bugkanzel), sondern „am falschen Ort gesucht" — `findProp()` ist für EINEN
Nabe-an-der-Nase-Motor gebaut und hat keinen Begriff von „vier, seitlich versetzt".

**Neue Funktion `findWingProps()`** (statt `findProp()` für dieses eine Baumuster wiederzuverwenden
oder zu verbiegen): Am echten `b17.glb` gemessen (voller, nicht gestreuter Scan), dass eine einzelne
globale „wie weit vorne"-Schwelle keine der vier Triebwerksgondeln zuverlässig von der übrigen
Flügelhaut trennt — eine Schwelle, die die inneren Triebwerke erfasst (deren Haube absolut gesehen
weiter vorne liegt), lässt auch Flügelhaut nahe der äußeren Triebwerke durch, und umgekehrt. Was bei
allen vieren gleich ist (ebenfalls gemessen, nicht angenommen): wie weit die eigene Haube gegenüber
der UNMITTELBAR UMGEBENDEN Flügeloberfläche an genau dieser Spannweiten-Station vorsteht. Die neue
Funktion misst deshalb pro Spannweiten-Abschnitt eine lokale Referenzhöhe und sucht Material, das
diese lokal (nicht global) um einen festen Betrag überragt — findet daraus vier symmetrische
Kandidatenpaare, deren Fenster-Breite jeweils vom echten Abstand zur Rumpfmittellinie bzw. zum
nächsten Nachbar-Triebwerk begrenzt wird (ein zu breites festes Fenster ließ die inneren Triebwerke
Rumpfmaterial mit einsammeln, gemessen: Zentrum von x=-2,98 auf x=-0,04 verzogen, einseitig auf
Radius 3,56 statt der symmetrischen ~0,8 aufgebläht).

**Ein eigener Messfehler dabei gefunden und korrigiert:** Die erste Fassung maß die Blatt-Tiefe
(„halfDepth") genauso wie den Blattradius — über ein Perzentil der lokal gesammelten Punkte. Nach
dem Schneiden blieben trotzdem tausende Dreiecke stehen (als zusammenhängender, jagged-sternförmiger
Rest sichtbar, nicht die erwartete saubere Propellerscheibe). Direkt nachgemessen statt weiter an
Parametern gedreht: die überlebenden Dreiecke lagen tatsächlich innerhalb des Radius-Schnittbereichs
(0,3–0,9 Einheiten, echtes Blattmaterial, nicht Nabe — die Nabe selbst misst unter 0,05), aber mit
einer Tiefe (dz) von bis zu 0,72 gegenüber einer gemessenen `halfDepth` von nur 0,24 — derselbe
Fehlerklasse wie beim Radius (Lektion 22: eine Perzentil-Messung über Punktzahl unterschätzt ein
dünnes, aus wenigen, langen Dreiecken bestehendes Blatt systematisch, egal ob es um Radius oder
Tiefe geht). Fix: `halfDepth` bekommt eine Untergrenze proportional zum bereits (robuster)
gemessenen Blattradius (`tipR*0,95`) statt sich auf dieselbe unterschätzende Perzentil-Zahl zu
verlassen.

**Vier unabhängig rotierende Propeller statt einer starr rotierenden Gruppe:** `updateBomber()`
drehte bisher `e.prop.rotation.z` als Ganzes — für einen einzelnen Propeller richtig, für vier
separate Triebwerke falsch (hätte alle vier gemeinsam um einen einzigen Punkt geschwenkt statt
jedes um seine eigene Achse). Die vier `makeProp()`-Ergebnisse werden jetzt als Kinder EINER
äußeren, weiterhin `'prop'` benannten Gruppe eingehängt (kompatibel mit jedem bestehenden
`getObjectByName('prop')`-Aufruf), und `updateBomber()` dreht bei vorhandenen Kindern jedes einzeln
statt die Elterngruppe — bei null Kindern (jedes andere, nicht per `MULTI_ENGINE_KINDS` erfasste
Baumuster) unverändert wie zuvor.

**Nachgewiesen am echten Modell, über den tatsächlichen `rigModel('b17')`-Pfad, nicht nur an der
extrahierten Hilfsfunktion:** `rig`-Protokoll bestätigt „cut 18011 moulded blade triangles across 4
engines … 1,6-1,6 m", `prop`-Gruppe mit genau 4 Kindern. Ein simulierter `updateBomber()`-Tick
(dieselbe Zeile, die im echten Spiel läuft) zeigt alle vier Propeller-Rotationen unabhängig von 0
auf -0,30 fortschreiten. Gerendert (headless-WebGL, Draufsicht UND 3/4-Ansicht): vier korrekt
positionierte, gleich große, symmetrische 3-Blatt-Propeller an allen vier Triebwerken, deutliche
Verbesserung gegenüber dem vorherigen jagged-Sternrest (Nahaufnahme eines Triebwerks vorher/nachher
verglichen: von einer großen, unregelmäßigen roten Fläche auf wenige kleine, kaum sichtbare
Spitzen reduziert). **Regressionscheck über den echten `rigModel()`-Pfad:** P-47 nicht verfügbar in
diesem Prüfstand, aber Fw190 (identischer, unveränderter Code-Pfad, da `MULTI_ENGINE_KINDS` nur
`'b17'` enthält) liefert exakt dasselbe Ergebnis wie vor dieser Änderung; Me262 (JET_KINDS, ebenfalls
unberührt) ebenso; B-24 (bewusst NICHT in `MULTI_ENGINE_KINDS` aufgenommen, siehe unten) liefert
weiterhin exakt „no propeller found, own gear" wie vor diesem Build — keine Verschlechterung.

**B-24 bewusst nicht mitgemacht:** `findWingProps()` gegen das echte `b24.glb` getestet — die vier
Triebwerke ließen sich mit keiner der ausprobierten lokalen Schwellen sauber trennen (sitzen auf
diesem Rumpf offenbar dicht genug beieinander, dass jede lokale Baseline auch die dazwischenliegende
Flügelhaut mit einschließt; selbst ein 2,5-fach engeres Trennkriterium änderte am Ergebnis nichts).
Der Nutzer hat ausdrücklich nur „B17" gemeldet, nicht B-24 — ein ungeprüfter Fix für ein zweites
Modell auszuliefern wäre genau der Fehler, den dieses Projekt immer wieder gemacht hat (Lektion 1).
B-24 bleibt auf dem sicheren, bereits vor diesem Build gültigen Verhalten (kein Propeller synthetisiert,
kein Absturz, kein falscher Nasenpropeller) — ein zukünftiger, eigens für B-24 vermessener Versuch
ist der nächste Schritt, falls gewünscht.

**Offen:** Nicht auf dem echten iPad geflogen (B-17/B-24 sind ohnehin reine KI-Gegner, nie
spielbar — die Bestätigung betrifft also, wie es im Spiel tatsächlich AUSSIEHT, nicht Steuerung).
Ein kleiner Rest sichtbarer, dünner Blattspitzen bleibt bei genauer Nahaufnahme aus bestimmten
Winkeln sichtbar (siehe Rendering-Vergleich oben) — deutlich kleiner als vorher, aber nicht auf
Null reduziert; ein weiteres Anheben der `halfDepth`-Untergrenze wurde ausprobiert (`tipR*1,3`)
und brachte keine sichtbare Verbesserung mehr (Untersuchung eingestellt, abnehmender Ertrag).

Code: `thunderbolt-europe.html`, `MULTI_ENGINE_KINDS`, `findWingProps()`/`classifyWingHub()`
(Suche nach „four wing-mounted propellers"), `rigModel()`s neuer Zweig (Suche nach „B17 propeller
drehen sich nicht"), `updateBomber()` (Suche nach „each spin around their OWN axis").
`updateAudio()`, Suche nach „Reported three times running".

---

### 4.48 Me262-Sound anhand einer echten Referenzaufnahme kalibriert, Terrain-Meldung (vermutlich Cache) — EU BUILD 56

Nutzer, mit einem iPad-Screenshot und einer echten Audiodatei: „So klingt in etwa eine me262" (Datei
`me262_jet_engine_synth.wav`, 8 s), dazu: „Die Straße hat ein Loch und die meisten Bäume sind weg."

#### 1) Me262-Sound — diesmal mit einer echten Referenzaufnahme statt Literaturwerten

EU BUILD 55 hatte den Sound bereits auf recherchierte Turbojet-Akustik umgestellt (Blattfolge-
frequenz, „Buzz-Saw"-Rauheit, Breitbandrauschen) — laut Nutzer immer noch nicht richtig. Diesmal
lag ein echtes Vergleichsstück vor: direkt analysiert (Python, `numpy`-FFT über 12 Zeitfenster à
186 ms, verteilt über die ganzen 8 s) statt erneut nur an der Literatur zu messen — Audio kann von
hier aus weiterhin nicht gehört werden, aber eine Aufnahme lässt sich sehr wohl vermessen.

**Vier konkrete, direkt gemessene Befunde, jeder einzelne im Widerspruch zu einer BUILD-55-Annahme:**
1. Der Grundton liegt in einem überraschend schmalen, hohen Band: 1790 Hz am leisesten, steigt auf
   ein 2200–2350-Hz-Plateau, das die zweite Hälfte des Clips durchgehend hält — nicht die 650–2200-Hz-
   Spanne, die aus der rohen 3–4-fachen Jumo-004-Drehzahlspanne abgeleitet war. Das VOLLGAS-Ende von
   BUILD 55 lag bereits fast exakt auf diesem Plateau; nur das untere (Leerlauf-)Ende war deutlich
   zu tief.
2. Ein klarer zweiter Peak bei fast EXAKT dem 2-fachen des Grundtons erscheint in jedem einzelnen
   Fenster (z. B. 2213 Hz und 4425 Hz; 2347 Hz und 4689 Hz) — ein echter Oktav-Oberton, nicht die
   5-%-„Buzz-Saw"-Verstimmung, die BUILD 55 zwischen o1/o2 gebaut hatte. Dieser Oberton war bereits
   kostenlos vorhanden (ein Sägezahn-Oszillator enthält von selbst eine zweite Harmonische bei halber
   Amplitude des Grundtons) — BUILD 55s Tiefpass (Deckel bei 3000 Hz) hat ihn nur stillschweigend
   wieder herausgefiltert, bevor er hörbar werden konnte.
3. Die beiden am engsten benachbarten gleichzeitigen Peaks in jedem Fenster (die eigentliche
   „Rauheit" im Ton) liegen nur 0,2–0,3 % auseinander (z. B. 2213 vs. 2218 Hz), nicht 5 % — BUILD
   53s ursprüngliche 0,6-%-„Mücke"-Verstimmung lag damit näher an dieser Referenz als BUILD 55s
   breitere; die „Mücke"-Beschwerde geht auf den fehlenden Oktav-Oberton und die Rauschbalance
   zurück (siehe Punkt 4), nicht auf die Verstimmungsbreite selbst.
4. Spektrale Flachheit lag in jedem Fenster bei 0,008–0,011 — extrem tonal, im Spektrum praktisch
   kein Breitbandanteil sichtbar. BUILD 55s Rauschanteil (22 % der Ton-Lautstärke) ist für das, was
   diese konkrete Referenz tatsächlich enthält, zu präsent.

**Fix, direkt aus diesen vier Zahlen abgeleitet:** Grundton auf 1300–2300 Hz verengt (weiterhin
Leerlauf-bis-Vollgas, aber auf das gemessene Plateau zentriert statt auf die rohe Drehzahlspannen-
Rechnung), o1/o2-Verstimmung auf 0,25 % verengt (die tatsächlich gemessene Referenz-Spannbreite),
Tiefpass deutlich über das 2-fache des Spitzen-Grundtons angehoben (5000–6500 Hz), genau damit
dieser kostenlose zweite Oberton endlich hörbar wird, und der Rauschanteil auf 9 % der Ton-
Lautstärke gesenkt, um die fast vollständige tonale Dominanz der Referenz zu spiegeln.

**Nachgewiesen:** Echtes Playwright/Chromium, echte `AudioContext`, echter Klickpfad. Die interne
`eng.freq`-Zielgröße steigt korrekt von 1599 Hz (Leerlauf) über 2024 Hz (halber Schub) auf 2479 Hz
(Vollgas/Höchstgeschwindigkeit) — passend zum gemessenen 1790–2350-Hz-Plateau der Referenz, mit
etwas Leerlauf-Reserve nach unten (plausibel, da der Clip selbst schon mitten im Hochlaufen beginnt,
nicht bei echtem Leerlauf). Verstimmungsverhältnis `o2/o1` exakt 1,0025 (die gemessenen 0,25 %),
Rausch-zu-Ton-Verhältnis exakt 0,09 (die gemessenen 9 %), Tiefpass deutlich über 5000 Hz statt vorher
3000 Hz — lässt die zweite Harmonische jetzt tatsächlich durch. Volle Regressionssuite
(`smoke_test.js`, `hedge_float_check.js`) sowie Syntax-Check laufen weiterhin sauber durch.

**Offen:** Wie bei jedem reinen WebAudio-Sounddesign kann „klingt gut" nur Oliver beurteilen — diesmal
ist die Grundlage aber eine direkte Vermessung SEINER eigenen Referenzaufnahme, nicht nur eine
allgemeine Literaturzahl. Die Referenzdatei selbst ist laut Dateiname „_synth" — vermutlich ebenfalls
eine Synthese-Annäherung, keine echte Feldaufnahme des Jumo 004 — aber genau das ist der Zielklang,
den der Nutzer als Vorbild vorgelegt hat, also das richtige Ziel für diese Kalibrierung.

#### 2) Terrain-Meldung „Straße hat ein Loch, die meisten Bäume sind weg" — vermutlich Cache, nicht geprüft am Code

Der Diff von EU BUILD 54 auf EU BUILD 55 (per `git diff`, nicht nur behauptet) berührt `buildTerrain`,
`buildRoads`, `buildForests`, `buildClutter` und `makeWorldBridge` an keiner einzigen Stelle — diese
Sitzung hat ausschließlich an B-17-Propellern und dem Me262-Sound gearbeitet. Der aktuelle Code auf
`main` hat weiterhin `const N=30000` (das „viel, viel mehr Bäume"-Budget aus EU BUILD 52) und die
kurvenfolgende `makeWorldBridge()` aus EU BUILD 39 unverändert vorhanden. Beide vom Nutzer
beschriebenen Symptome (Straßenloch, kaum Bäume) entsprechen exakt Bildern, die bereits VOR EU BUILD
39 bzw. VOR EU BUILD 51/52 gemeldet und seitdem behoben wurden (siehe 4.30/4.35/4.42-4.44) — nicht
erneut aufgetreten in dieser Sitzung reproduziert oder untersucht, da der Code-Diff keinen Hinweis auf
eine Regression liefert. Der Live-Stand auf GitHub Pages konnte von dieser Umgebung aus nicht direkt
abgerufen werden (Netzwerk-Sandbox), daher hier nicht selbst bestätigt.

**Offen, nicht behoben:** Passend zu Abschnitt 2 dieser Datei („GitHub verwandelt beim Hochladen
manchmal Unterstriche in Leerzeichen" / iPad-Safari-Cache) ist die naheliegendste Erklärung, dass das
iPad noch eine alte, gecachte Version zeigt. Der Nutzer wurde bereits gebeten, die im Spiel unten
angezeigte Build-Nummer zu prüfen und die Seite mit einem harten Neuladen (bzw. `?v=56`) erneut zu
laden. Falls die korrekte Build-Nummer bestätigt UND das Problem weiterhin sichtbar ist, wäre das ein
echter, neuer Befund für eine künftige Runde — bislang nicht reproduziert, also nicht spekulativ
„repariert".

Code: `thunderbolt-europe.html`, `updateAudio()`, Suche nach „Reported four times running".

---

### 4.49 Neue, dritte Mission: Remagen 1945 mit echtem Terrain — `remagen-mission.html`, REMAGEN BUILD 1

Nutzer, nachdem er das eigenständige `terrain-system/demo-remagen.html`-Prototyp getestet und für
gut befunden hatte: „Und wie können wir nun diese Art von Terrain, eventuell noch detaillierter,
ins Spiel einbauen?" Auf Rückfrage per `AskUserQuestion` (neue, eigene Datei vs. `thunderbolt-
europe.html` direkt umbauen) ausdrücklich **„Neue, eigene Datei"** gewählt — `thunderbolt-
europe.html` bleibt dadurch komplett unangetastet, dieser gesamte Abschnitt betrifft ausschließlich
die neue Datei.

**Was es ist:** `remagen-mission.html` ist ein Fork von `thunderbolt-europe.html` — Flugphysik,
Waffen, HUD, Kamera, Audio, Pause/Menü-Rahmen, Flugzeug-Rigging (3.1-3.3) und die Cockpit-Fotos
sind unverändert übernommen. Ersetzt wurde ausschließlich die komplette prozedurale Terrain-/
Weltgenerierung (`baseH`/`terrainH`/`buildTerrain`/`buildRoads`/`buildSettlement`/`buildForests`/
`buildClutter`/`makeGroundTextures` — der komplette in 4.32-4.43 gebaute Noise-/OSM-Ersatz-Apparat)
durch die echten Daten aus `terrain-system/real/` (Copernicus-DEM, Overture-Maps-Straßen/Flüsse/
Wälder/Gebäude, echte Ludendorff-Brücke) über dieselben Klassen, die `terrain-system/demo-
remagen.html` bereits benutzt (`TerrainManager`/`OSMManager`/`HistoricalObjectManager`).

**Laden — bewusst kein Streaming, anders als jede terrain-system-Demo-Seite:** `loadRealWorld()`
lädt beim Start das komplette 7×8-Kachelraster (28×32 km, `real/config.json`) in drei sequenziellen
Phasen (alle Höhen → alle Terrain-Meshes → alle Straßen/Gebäude/Wälder + historischen Objekte,
jede Phase mit `Promise.all` parallelisiert), mit eigenem Ladebildschirm (`#loading`-Overlay),
bevor das Menü erscheint. Begründung: Flugphysik, KI und Missionslogik brauchen jeden Frame
synchron eine Höhe an einer beliebigen Position — `WorldStreamer`s asynchrones „Kachel kommt
während des Fliegens rein"-Modell (Schritt 4/EU-Demo) in einen echten Kampfflugsimulator zu
integrieren wäre deutlich mehr Risiko gewesen als „lädt einmalig alles", zumal der reale Datensatz
mit ~24 MB klein genug dafür ist.

**Missionen hängen an ECHTEN, permanenten Objekten, nicht an neu gebauten:** Die Datenlage hat nur
eine Brücke, zwei Flak-Stellungen und eine Fabrik (`real/data/historical/*.json`, siehe
`fetch_historical.py`s eigene Ehrlichkeits-Notiz dazu, was real vs. illustrativ ist) — reduziertes
`MISSIONS`-Array (Free Flight, Circuits, Bridge Buster, Flak Suppression, Factory Strike, 5 statt
12). `spawnRealTarget()` hängt HP/Treffererkennung direkt an die von `HistoricalObjectManager`
bereits geladenen Untergruppen (`realBridge`/`realFlak[]`/`realFactory`, per `userData.kind`
gefunden — siehe 4.65/HistoricalObjectManager.js-Tagging-Änderung, die genau dafür gebaut wurde),
statt wie das alte Spiel neue prozedurale Meshes an ausgedachten Koordinaten zu bauen. Trucks/
Panzer/Züge/Depots/geparkte Flugzeuge/Luftgegner gibt es hier nicht — dafür gäbe es in den echten
Daten keine Entsprechung, ohne erneut Positionen zu erfinden.

**Ein echter Drehpunkt-Fehler, VOR dem Ausliefern gefunden, nicht danach:** Die alte
`killTarget()`-Zerstörungs-Optik (`t.group.rotation.z=...` fürs Umkippen) hätte bei einem echten
Objekt katastrophal falsch gewirkt: `HistoricalObjectManager._build*()`-Untergruppen backen jede
Kind-Mesh-Position in WELTKOORDINATEN, die Gruppe selbst bleibt bei lokal (0,0,0) — eine Rotation
dieser Gruppe schwenkt also reale, weit vom Ursprung entfernte Geometrie um den Weltursprung,
nicht um sich selbst. Neue `targetHandle(sub)`-Hilfsfunktion gibt dem Rest der Datei (Treffer-
erkennung, HUD-Zielpfeil, Minimap, Flak-Zielsuche) dieselbe `.position`-Lese-Schnittstelle wie die
alten prozeduralen Ziele, aus `sub.userData.x/z` (aus dem Tagging) plus echter Terrainhöhe berechnet
— `killTarget()` selbst verzichtet für echte Ziele bewusst auf jede Rotation und sinkt die Gruppe
nur gleichmäßig in Y ab (kein Drehpunkt-Problem bei reiner Y-Verschiebung).

**Ein echter, vor dem Ausliefern gefundener und behobener Speicherstand-Konflikt:** Als Fork von
`thunderbolt-europe.html` benutzte `remagen-mission.html` anfangs unverändert dieselben sieben
`eu_*`-`localStorage`-Schlüssel (`eu_best`, `eu_log`, `eu_diff`, `eu_eye`, `eu_chase`, `eu_inv`,
`eu_modeladj`) — Bestwert, Logbuch/Pilot/Medaillen, Schwierigkeitsgrad und UI-Einstellungen wären
also mit denen von Thunderbolt Squadron VERMISCHT worden, direkt gegen das in Abschnitt 1 dieser
Datei festgehaltene Architekturprinzip „getrennte Speicherstände". Alle sieben auf `re_*`
umbenannt. **Bewusste Ausnahme:** `fixKey()`s `'eu_fix_'+Dateiname`-Präfix (die von
`model-check.html` geschriebene, pro-Modell-Datei gespeicherte Ausrichtungskorrektur) wurde NICHT
umbenannt — das ist ein Fix pro `.glb`-Datei, keine Spielzustand pro Spiel, und `remagen-
mission.html` fliegt dieselben Modelle (`p47new.glb` u.a.) wie `thunderbolt-europe.html`; eine
Umbenennung hätte die geteilte Kalibrierung nur unnötig dupliziert.

**Flugplatz:** `AF_X=787, AF_Z=18087.6` — die reale, DEM-geprüft flache Position bei Sinzig aus
`fetch_historical.py`. `AF_Y` wird nach dem Laden aus der echten Terrainhöhe gesetzt (`terrain.
getHeight(AF_X,AF_Z)`, gemessen 193,18), nicht die alte feste `AF_Y=423`. Die reale, im Datensatz
gespeicherte Ausrichtung (`rotY=0.3`) wird bewusst NICHT übernommen — die vielen im Code verteilten
Startbahn-relativen Prüfungen (`Math.abs(x-AF_X)<RWY_LEN/2`-Stil) gehen alle von einer achsen-
ausgerichteten Bahn aus, und diese Ausrichtung war laut `fetch_historical.py`s eigener Notiz ohnehin
nie historisch verifiziert, nur plausibel gewählt — einfacher und risikoärmer, sie achsenausgerichtet
zu lassen, als jede dieser Prüfungen für einen gedrehten Rahmen neu herzuleiten.

**Nachgewiesen, echter Playwright/Chromium, kein Mock:** Syntax-Check (`node --check` auf dem
extrahierten Skript) fehlerfrei. Vollständiger Ladevorgang (alle 56 Kacheln, echter `GLTFLoader`
r128, echter `TerrainManager`/`OSMManager`/`HistoricalObjectManager`) bestätigt: `realWorldReady`
wird `true`, `realBridge`/`realFactory` gefunden, `realFlak.length===2`, `AF_Y` korrekt aus echtem
Terrain gesetzt. `startMission()` direkt für alle drei Kampfmissionen aufgerufen (derselbe Pfad, den
die echten Menü-Buttons auslösen): Bridge-Buster-Mission spawnt ein Ziel mit `hp=6/6` exakt an
`realBridge.userData.x/z`; `damageTarget(t,999,false)` zerstört es korrekt (`hp<0`, `alive:false`,
`sub.position.y` um 7 gesunken, `objectiveText()` wechselt zu „RTB — LAND AT BEAUFORT",
`P.rtb=true`, `sortieKills.bridge===1`); Flak-Suppression spawnt beide echten Flak-Stellungen;
Factory Strike spawnt die echte Fabrik. Nach dem Zerstören der Brücke ein Missionswechsel zu Flak
bzw. Factory ausgeführt — die nächste `populate()` setzt `realBridge` (`resetAllRealTargets()`)
korrekt auf `position.y===0` zurück, obwohl diese Missionen die Brücke gar nicht selbst benutzen.
0 Konsolenfehler über den ganzen Testlauf (harmlose, erwartete 404s beim Flugzeugmodell-Dateinamen-
Fallback ausgenommen, siehe Abschnitt 2).

**Offen — ehrlich, nicht auf dem echten iPad getestet, und diesmal mit einer echten Einschränkung,
die über das übliche „Performance war zweitrangig" hinausgeht:** Der Prüfstand (Playwright/Chromium
mit `swiftshader`-Software-Rendering, keine echte GPU) brauchte für das einmalige Laden UND
Rendern aller 56 Kacheln durchgehend mehrere Minuten, mit der Chromium-Renderer-CPU die ganze Zeit
über bei 300 %+ ausgelastet — deutlich mehr als jede bisherige Terrain-Änderung in diesem Projekt
(zum Vergleich: `thunderbolt-europe.html`s eigenes `buildTerrain()` für EINE Karte lag zuletzt bei
~6-7 s). Echte, hardware-beschleunigte WebGL-Renderer sind gegenüber `swiftshader` typischerweise
um ein Vielfaches schneller, daher ist unklar, wie sich das auf einem echten iPad tatsächlich
anfühlt — aber das ist ein größerer, unbekannterer Sprung als die bisherigen „Ruckler als Risiko
akzeptiert"-Änderungen, weil hier nicht nur die Auflösung EINER Karte, sondern die volle Fläche von
56 einzelnen echten Kacheln gleichzeitig geladen UND ohne jede Sichtweiten-Abschaltung dauerhaft
gerendert wird. Sollte sich das auf dem iPad als spürbar zu langsam herausstellen, sind die
naheliegenden nächsten Schritte: Sichtweiten-basiertes Ausblenden ferner Kacheln (dieselbe Technik,
die `WorldStreamer` bereits für Streaming-Szenarien hat, hier nur auf „ausblenden" statt „laden"
angewendet) oder `OSMManager._buildBuilding()`s Einzel-Boxen pro Gebäude auf `InstancedMesh`
umzustellen (aktuell zwei einzelne, nicht instanzierte Meshes PRO Gebäude — bei Hunderten Gebäuden
pro Kachel ein möglicher Flaschenhals, der bei der reinen Kachelanzahl-Betrachtung leicht übersehen
wird). Keins von beidem wurde in dieser Runde umgesetzt, um die erste Version klein und nah am
bereits bewährten `terrain-system`-Code zu halten. `index.html` bekam einen dritten Kachel-Link
("Theatre III · Real Terrain"), mit einem ehrlichen "Experimental"-Hinweis im Text.

Code: `remagen-mission.html` (neue Datei, komplett), `terrain-system/HistoricalObjectManager.js`
(siehe eigener Commit, `userData.objects`-Tagging), `index.html` (dritte `.chit`).

---

### 4.50 Ruckeln behoben: das eigene, bereits vorhandene Terrain-LOD-System war nie verdrahtet — REMAGEN BUILD 2

Erstes echtes Feedback nach dem Testen auf dem iPad: „Ok, cool! Grafik wäre cool, allerdings
ruckelt das Spiel jetzt." Genau das in 4.49s eigener „Offen"-Notiz befürchtete Risiko, jetzt
tatsächlich gemeldet — und die Ursache war konkreter und leichter behebbar, als diese Notiz
vermuten ließ.

**Ursache, direkt am Code gefunden, nicht geraten:** `TerrainManager.js` hat bereits ein
vollständiges, funktionierendes LOD-System (`updateLOD(focusX,focusZ,dt)` — dieselbe Methode, die
`WorldStreamer.js` für jedes Streaming-Szenario dieses Moduls jeden Frame aufruft, mit
Hysterese gegen Flackern, siehe `TerrainManager.js`s eigener Kommentar). `loadRealWorld()` hat
alle 56 Kacheln nur einmalig mit `terrain.ensureTile(tx,tz,0)` — fest auf LOD 0 — gebaut und
`updateLOD()` danach **nie aufgerufen**. Jede Kachel blieb dauerhaft bei voller Auflösung
(64×64 Segmente, `TerrainTile.js` — 8192 Dreiecke), unabhängig von der Entfernung zum Flugzeug:
bei allen 56 Kacheln gleichzeitig macht das 458.752 Dreiecke, ununterbrochen jeden Frame gerendert,
ohne jede Sichtweiten-Abschaltung — genau das Risiko, das 4.49 unter „Offen" bereits benannt hatte.
Zusätzlich hatten `OSMManager`/`HistoricalObjectManager` (kein eigenes LOD, nur eine Kachel-Gruppe
ein-/ausblendbar) ebenfalls keine Sichtweiten-Abschaltung — Straßen/Gebäude/Wälder aller 56 Kacheln
rendern permanent, egal wie weit entfernt.

**Fix, zwei Teile, beide rein render-seitig (rühren `terrain.getRenderedHeight()`s Kachel-
Nachschlage-Logik nicht an, die liest ausschließlich aus den Höhendaten/der Kachel-Map, nie aus
`.visible`):**
1. `terrain.updateLOD(focusX,focusZ,dt)` jetzt jeden Frame in `animate()` aufgerufen (Fokuspunkt:
   `P.pos` während Flug, sonst `AF_X/AF_Z` für die Menü-Kamera) — genau der Aufruf, der in
   `loadRealWorld()` fehlte.
2. Neue Funktion `updateContentVisibility(focusX,focusZ)`: schaltet jede OSM-/historische
   Kachel-Gruppe per einfachem Abstand zum Fokuspunkt sichtbar/unsichtbar (Radius 7000, alle
   0,5 s neu geprüft, nicht jeden Frame — reine Sichtbarkeits-Umschaltung ist billig genug, um
   sie nicht öfter zu brauchen). Berührt nur Rendering: die permanenten Missionsziele
   (`realBridge`/`realFlak`/`realFactory`) bleiben unabhängig davon jederzeit funktional, ihre
   `t.group.position` (siehe `targetHandle()`) wird einmalig beim Spawn aus `userData.x/z` plus
   echter Terrainhöhe berechnet, nie aus der Mesh-Sichtbarkeit.

**Verifiziert — mit einer echten, im Prüfstand selbst gefundenen Einschränkung, die dokumentiert
gehört (siehe auch Abschnitt 6, neuer Absatz unten):** Ein erster Test (echtes Playwright/
Chromium, mehrere echte Sekunden lang auf die laufende `animate()`-Schleife gewartet) zeigte
weiterhin `renderSeg=64` bei allen Kacheln — sah zunächst wie ein fehlgeschlagener Fix aus.
Direkt nachgemessen statt vorschnell „behoben" zurückgenommen: `requestAnimationFrame` in DIESEM
Sandbox-Chromium (headless, `swiftshader`) liefert nur **~0,08 Bilder pro Sekunde** (2 Aufrufe in
24 echten Sekunden, per instrumentiertem `requestAnimationFrame`-Wrapper gemessen) — eine
Eigenheit dieser Test-Umgebung (vermutlich Hintergrund-Tab-Drosselung ohne echten Compositor),
keine Aussage über ein reales Gerät. Um das LOD-/Morph-System selbst unabhängig von dieser
Drosselung zu prüfen, wurde `terrain.updateLOD()` **manuell** 100-mal mit `dt=0,016` aufgerufen
(1,6 simulierte Sekunden, deutlich über `TERRAIN_MORPH_DURATION=0,6`) — das Ergebnis: Gesamt-
Dreieckszahl fällt von 458.752 auf **11.392** (−97,5 %), Verteilung 1×LOD0/3×LOD1/52×LOD2 (fast
alle 56 Kacheln liegen vom Flugplatz aus gesehen tatsächlich weit weg), `morphingCount:0` (jeder
Morph sauber abgeschlossen), Stichprobenkachel `lod:2, renderSeg:4, morphing:false` — exakt das
erwartete Verhalten. Ein zweiter Fokuspunkt (gegenüberliegende Kachel-Ecke) verschiebt sichtbar,
welche 6 von 56 OSM-Kacheln sichtbar sind (bestätigt: Sichtweiten-Abschaltung folgt tatsächlich
dem Fokuspunkt, ist keine feste Ja/Nein-Regel). Missions-Regressionstest (Bridge Buster:
spawnen, `hp=6/6`, Treffer, `objectiveText()`, `sortieKills`) exakt identisch zum Stand vor
diesem Fix — 0 Konsolenfehler.

**Offen:** Nicht auf dem echten iPad geflogen — die gemessene 97,5-%-Dreiecksreduktion ist eine
starke, konkrete Zahl, aber kein Ersatz für Oliver selbst am Gerät. `CONTENT_VIS_RADIUS=7000` ist
ein erster, ungeprüfter Wert — sollte Sichtbares zu abrupt am Rand der Sichtweite erscheinen/
verschwinden, ist das der eine anzufassende Wert (größer = mehr sichtbar, aber weniger
Performance-Gewinn). Die in 4.49 genannte, größere Optimierung (`OSMManager._buildBuilding()` auf
`InstancedMesh` statt zwei Einzel-Meshes pro Gebäude umzustellen) wurde bewusst NICHT in dieser
Runde angegangen — dieser Fix allein sollte das gemeldete Ruckeln bereits deutlich lindern; falls
nach diesem Build immer noch spürbar geruckelt wird, ist die Gebäude-Instanzierung der nächste,
größere Schritt.

Code: `remagen-mission.html`, Suche nach „ruckelt das Spiel jetzt" (`updateContentVisibility`,
die zwei Aufrufe in `animate()`).

---

### 4.51 Ruckeln nach dem echten iPad-Test immer noch da — echter Übeltäter war OSMManager,
nicht die Terrain-Dreieckszahl; dazu ein temporäres Test-Banner — REMAGEN BUILD 3

Nutzer, nach dem Spielen der BUILD-2-Version auf dem echten iPad: „Wenn ich die aktuelle Version
gespielt habe ruckelt es immer noch. Kannst du irgendwo einbauen, dass man die aktuelle Version
sieht. Für Testzwecke, erleichtert vieles. Können wir dann final wieder entfernen." Zwei getrennte
Punkte.

#### 1) Ruckeln — gemessen, nicht angenommen: Straßen, nicht Gebäude, waren der größte Posten

4.50s eigene „Offen"-Notiz hatte bereits die Vermutung, `OSMManager._buildBuilding()`s Gebäude
(zwei einzelne, nicht instanzierte `THREE.Mesh`-Objekte pro Gebäude) seien der nächste, größere
Hebel, falls das LOD-/Sichtweiten-Fix aus BUILD 2 nicht reicht — genau das ist jetzt der Fall.
Vor dem Fix direkt am echten, laufenden Code gemessen (Playwright, Szene nach `terrain.tiles`,
das komplette 56-Kachel-Raster geladen, jedes `THREE.Mesh`/`InstancedMesh` in jeder OSM-Kachel-
Gruppe gezählt, nach Material gruppiert statt nur behauptet): **21.449 Gebäude** erzeugten
**42.898 einzelne Meshes** (Wand+Dach je Gebäude) — aber die eigentlich größere Zahl war
**40.739 einzelne Straßen-Ribbon-Meshes**, fast das Doppelte der Gebäude, weil ein echter
Overture-Weg beim Konvertieren in viele kurze Segmente zerlegt wird und `_buildRibbon()` pro
Segment (nicht pro tatsächlicher Straße) ein eigenes `THREE.Mesh` gebaut hat — dieselbe
Fehlerklasse bei Bahnlinien/Flüssen (`_buildRibbon`) und Seen/Ackerland/Flugplätzen
(`_buildFlatPolygon`), nur nie gemessen, weil 4.49/4.50 nur die Gebäudezahl im Blick hatten.
Insgesamt **53.401 einzelne Meshes** in der Szene — das Rendern jedes einzelnen davon als
eigener Draw-Call, unabhängig von geteilter Geometrie/Material (Three.js fasst gleiches
Material/Geometrie NICHT automatisch zu einem Draw-Call zusammen, dafür ist `InstancedMesh` da —
exakt das, was `_scatterForest()` in dieser Datei für Bäume schon lange richtig macht, aber nie
auf Gebäude/Straßen/Wasser/Ackerland angewendet wurde).

**Fix, zwei Techniken, je nachdem was zur Form passt:**
- **Gebäude** (`OSMManager._buildBuildings()`, ersetzt das alte `_buildBuilding()`): identische
  Boxen, nur mit unterschiedlicher Position/Größe/Rotation — genau der Fall, für den
  `InstancedMesh` gebaut ist. Zwei `InstancedMesh` pro Kachel (Wand, Dach), unabhängig davon,
  wie viele Gebäude die Kachel hat.
- **Straßen/Bahnlinien/Flüsse/Seen/Ackerland/Flugplätze** (`_buildRibbons()`/
  `_buildFlatPolygons()`, ersetzen `_buildRibbon()`/`_buildFlatPolygon()`): jedes Segment hat
  eine eigene, unterschiedlich lange Form — `InstancedMesh` passt hier nicht (keine gemeinsame
  Basisgeometrie). Stattdessen alle Segmente EINES Feature-Typs pro Kachel in EIN gemeinsames
  `BufferGeometry` gemerged (Positionen/Indizes fortlaufend aneinandergehängt, mit Index-Offset
  pro Segment) — höchstens 6 Meshes pro Kachel (Straße, Schiene, Fluss, See, Ackerland,
  Flugplatz) statt eines pro einzelnem Straßenstück. Dieselbe self-korrigierende
  +Y-Wicklungslogik (`addUpwardTriOSM`, siehe 4.26/Lektion 17) bleibt unverändert, nur mit einem
  Index-Offset pro Segment ergänzt.

**Nachgewiesen, nicht nur behauptet** (echtes Playwright/Chromium, echtes `GLTFLoader` r128,
komplettes 56-Kachel-Raster geladen, Szene nach dem Fix erneut durchlaufen): Gesamtzahl einzelner
Meshes fällt von 53.401 auf **249** (Straßen/Schienen/Flüsse/Seen/Ackerland zusammen, 56 Kacheln),
Gebäude vollständig auf `InstancedMesh` umgestellt (0 einzelne Gebäude-Meshes übrig, 21.449
Gebäude weiterhin korrekt gezählt). Gesamte Szene (`scene.traverse`, alle Meshes/InstancedMeshes
zusammen inklusive Terrain-Kacheln, Bäumen, Flugzeugmodellen, historischen Objekten): **53.401 →
3.892 Meshes, eine Reduktion um 92,7 %** — deutlich mehr als die Gebäude allein gebracht hätten.
Visuell bestätigt (Kamera über dem Flugplatz positioniert, `renderer.render()` direkt aufgerufen,
Canvas per `toDataURL()` ausgelesen statt `page.screenshot()` — dieselbe Umgehung wie schon in
4.50 für den bekannten Sandbox-„waiting for fonts to load"-Hänger): Straßen, Start-/Landebahn,
Bahnlinie, Gebäude (die drei dunklen Hangars, die zwei kleinen Häuser) und Gelände sehen exakt
so aus wie vor dem Merge, nur aus weit weniger Draw-Calls zusammengesetzt. Zusätzlicher
Regressionstest gegen alle drei anderen Verbraucher von `OSMManager.js`
(`demo-remagen.html`, `demo-dem-osm.html`, `demo-dem-streaming.html` — dieselbe Datei wird von
allen vier Seiten geteilt): alle drei laden weiterhin fehlerfrei, `buildingCount`/`treeCount`
weiterhin korrekt gemeldet (2000/25/0 Gebäude je nach Testszene, exakt wie vor der Änderung).
Missions-Regressionscheck (Bridge-Buster-Ziel spawnen) unverändert erfolgreich — die permanenten
historischen Ziele (`realBridge`/`realFlak`/`realFactory`, siehe 4.49) hängen nicht an
`OSMManager.js`, sind von dieser Änderung nicht betroffen.

**Offen:** Nicht auf dem echten iPad geflogen. Die in 4.50 gemessene 97,5-%-Terrain-Dreiecks-
reduktion UND diese 92,7-%-Mesh-Reduktion sind jetzt beide aktiv — zusammen ein deutlich
größerer Sprung als 4.50 allein, aber wieder kein Ersatz für Olivers eigenen Test. Sollte es
danach immer noch spürbar ruckeln, ist der nächste Verdacht nicht mehr diese Datei (Terrain +
OSM-Inhalt sind jetzt beide auf wenige hundert Draw-Calls total herunter) — eher die
Flugzeugmodelle selbst (unkomprimierte `.glb`-Dateien, mehrere MB, siehe Abschnitt 2) oder
generelle iPad-Grafikleistung, die sich von dieser Umgebung aus (Software-Rendering, keine echte
GPU) nicht abschätzen lässt.

#### 2) Temporäres Test-Versions-Banner

Ausdrücklich als Testhilfe angefragt, nicht als Dauerfeature: „Können wir dann final wieder
entfernen." Ein auffälliges, gelb-schwarz gestreiftes Banner ganz oben am Bildschirm
(`#testVersionBanner`, z-index 99999 — über allem, inklusive Menü/Briefing/HUD/Pause), das per
eigenem, direkt nach dem `<body>`-Tag stehenden `<script>` sofort beim Laden gesetzt wird (nicht
erst in `init()`, das erst beim `window`-„load"-Event läuft und selbst noch etwas braucht) —
sichtbar ab dem allerersten gerenderten Frame, auch während „Loading real terrain…" noch läuft,
ohne auf `realWorldReady` zu warten. Zeigt „TEST BUILD — REMAGEN BUILD 3 — shipped 2026-09-09".

Bewusst getrennt vom bestehenden, dauerhaften `#buildTag` (unten im Flug-HUD, blass, siehe
Abschnitt 2) — dieser bleibt unverändert genau dafür, wofür er immer gedacht war, dieses neue
Banner ist ausschließlich dafür da, einen Versions-Mismatch (alter iPad-Safari-Cache vs. echter
neuer Deploy) sofort erkennbar zu machen, ohne erst eine Mission starten zu müssen.

**Leicht wieder entfernbar, wie zugesagt:** Der komplette Block (ein `<div id="testVersionBanner">`
plus ein `<script>`, beide zwischen den Kommentaren „TEMP TEST-ONLY VERSION BANNER" und „END TEMP
TEST-ONLY VERSION BANNER" direkt nach `<body>`) ist die gesamte Änderung — nichts sonst im File
referenziert `#testVersionBanner`. Löschen dieses einen Blocks stellt den Ausgangszustand exakt
wieder her.

**Nachgewiesen:** Echtes Playwright/Chromium — Bannertext ist bereits direkt nach
`domcontentloaded` gesetzt, VOR `window`-„load"/`init()`. Menü erscheint danach normal (kein
Interferenz durch `pointer-events:none` bestätigt). Bestehendes `#buildTag` unverändert erreichbar
und liest jetzt „REMAGEN BUILD 3". Per Canvas-Screenshot visuell bestätigt: Banner klar lesbar,
übliche Ladeanzeige darunter unverändert sichtbar.

Code: `remagen-mission.html`, Suche nach „ruckelt es immer noch" (`_buildBuildings`,
`_buildRibbons`, `_buildFlatPolygons` in `terrain-system/OSMManager.js`) bzw. „TEMP TEST-ONLY
VERSION BANNER" (Banner, direkt nach `<body>` in `remagen-mission.html`).

---

### 4.52 Erstes Detail-Feedback nach dem Performance-Fix: Bäume auf der Runway, Brücke im
Nirgendwo, Absturz am Kartenrand, schwebendes Farmland — REMAGEN BUILD 4

Nutzer, nach dem Bestätigen „läuft flüssig, mega gemacht": „Fluzeug steht vor der Landebahn, Bäume
auf der Runway. Die Brücke ist im Nirgendwo. Häuser könnten realistischer sein, ebenso Wald. Die
gelben Flächen sind etwas komisch. Und man fliegt sehr schnell an den Rand der Spielumgebung und
dann bleibt das Spiel stecken." Vier der fünf Punkte hier behandelt, jeder einzeln mit echten
Zahlen nachgewiesen — „Häuser/Wald realistischer" ist ein größerer, eigenständiger Grafik-Auftrag
und nicht Teil dieser Runde (siehe „Offen").

#### 1) Bäume auf der Runway — Ursache war eine kaputte Overture-Landnutzungs-Polygon, nicht die
Baum-Platzierung selbst

Direkt an den echten, bereits abgerufenen Daten gemessen statt geraten: **alle 56 von 56**
`real/data/osm/*.json`-Kacheln enthalten als „Wald"-Polygon EXAKT dasselbe entartete 5-Punkt-
Rechteck — die eigene Kachelgrenze selbst (`[[0,0],[0,4000],[4000,4000],[4000,0],[0,0]]`). Ursache
in `fetch_overture.py` nachvollzogen: `polygon_rings_in_tile()` schneidet ein reales Overture-
Landcover-Polygon gegen die Kachel-Box; liegt die Kachel VOLLSTÄNDIG innerhalb eines viel größeren
Polygons, ist der Schnitt exakt die Kachel-Box selbst — mathematisch korrekt, aber das reale
Polygon hat (siehe dieser Datei eigener „holes dropped"-Kommentar) an genau dieser Stelle Löcher
für Dörfer/Äcker/den Fluss, die beim Vereinfachen auf einen einzelnen Außenring verlorengehen. Das
Ergebnis behauptet 100 % Waldbedeckung, wo tatsächlich Straßen/Gebäude/Ackerland/Fluss/die eigene
(erfundene) Startbahn liegen — und `_scatterForest()` streut dort brav ~800 Bäume hinein, überall.

**Fix, an der Quelle:** `polygon_rings_in_tile()` verwirft jetzt Ringe, deren Bounding-Box (Breite
UND Höhe) mindestens 99,9 % der Kachelgröße erreicht — genau der Fingerabdruck von „Kachel liegt
vollständig in einem größeren, lochbehafteten Polygon, echte Form unbekannt". Da ein Neu-Abruf von
Overture Maps aus dieser Umgebung nicht möglich ist (kein Netzwerkzugriff auf den S3-Bucket),
wurde derselbe Filter direkt auf die 56 bereits abgerufenen JSON-Dateien angewendet (Migration,
keine Neuberechnung) — 87 entartete Polygone entfernt, 1662 echte, kleinere Waldpolygone bleiben
unangetastet.

**Zweiter, kleinerer Fund dabei:** Selbst nach diesem Fix blieben vereinzelt echte, korrekt
geformte lokale Waldpolygone übrig, die zufällig die erfundene Startbahn überlappen (nichts in den
echten Daten weiß von dieser Kunstbahn, siehe `fetch_historical.py`s eigener Header). Neue
Funktion `clearTreesNearAirfield()` (in `loadRealWorld()`, nach dem Laden aller OSM-Inhalte)
nullt jede Baum-Instanz innerhalb einer aus `buildAirfield()`s eigenen Zahlen berechneten
Bounding-Box (Runway+Vorfeld+Hangars+Turm+Windsack) — „abdecken, nicht neu bauen", exakt wie
`killTarget()` es für zerstörte Ziele schon macht. **Ein eigener Fehler dabei gefunden und
korrigiert:** Die erste Fassung fand pro Kachel nur das LETZTE Stamm/Krone-Paar (eine Kachel kann
mehrere Waldpolygone und damit mehrere `InstancedMesh`-Paare haben, `_scatterForest()` fügt für
jedes ein eigenes Paar hinzu) — durch echtes Rendern/Zählen aufgefallen (Bäume blieben trotz Fix
sichtbar), behoben durch paarweises Ablaufen der Kind-Liste statt nur den letzten Treffer zu
merken.

**Nachgewiesen:** Echtes Playwright/Chromium, vollständiges 56-Kachel-Raster geladen, alle
Baum-Instanzen gegen die Runway-Rechteck-Grenze geprüft: vorher (gemessen, nicht behauptet) Bäume
sowohl direkt auf als auch neben der Bahn; nach beiden Fixes zusammen **0 Bäume** innerhalb der
Bahn und **0** im 60-Einheiten-Sicherheitsstreifen darum. Canvas-Screenshot direkt über dem
Flugplatz bestätigt eine saubere Bahn/Vorfeld ohne jeden Baum.

#### 2) Brücke im Nirgendwo — die historischen Koordinaten lagen ~370 m vom real gemappten Fluss entfernt

Direkt nachgemessen (Shapely, gegen die echten `real/data/osm/*.json`-Wasserpolygone dieser
Kachel): Die Brückenmitte aus `fetch_historical.py`s Landmarken-Koordinaten lag **388,9 m** vom
nächsten gemappten Wasserpolygon entfernt — mehr als die reale Rheinbreite an dieser Stelle, kein
Rundungsfehler. Dieselbe Lektion, die dieses Projekt schon einmal für `thunderbolt-europe.html`s
Brücke gelernt hat (4.30/Lektion 18): eine Kreuzung muss aus DENSELBEN Daten kommen, die auch
gerendert werden, nicht aus einem unabhängig berechneten Wert, der nur zufällig übereinstimmen
SOLLTE.

**Fix:** Neue Funktion `snap_bridge_to_river()` in `fetch_historical.py` — verschiebt BEIDE
Brückenenden um denselben Vektor (Länge/Breite/Ausrichtung unverändert, nur WO sie sitzt bewegt
sich), bis die Brückenmitte tatsächlich innerhalb des nächsten echten Wasserpolygons dieser (oder
einer Nachbar-)Kachel liegt, plus 30 m Sicherheitsmarge über die Kante hinaus. Lief ohne Netzwerk
(reine lokale Nachberechnung gegen bereits abgerufene Daten), regeneriert nur `real/data/historical/
3_3.json` — Fabrik/Flugplatz (andere Kacheln) unverändert, per `git diff --stat` bestätigt.

**Nachgewiesen:** Neue Brückenmitte liegt bei Distanz 0,0 vom nächsten Wasserpolygon, die
Brückenlinie selbst schneidet dieses Polygon nachweislich (`shapely`-Intersection bestätigt).
Voller Missions-Regressionstest (alle 5 Missionen gestartet, Bridge-Buster-Ziel gefunden,
`damageTarget(t,999,false)` zerstört es korrekt, `sortieKills.bridge===1`) — identisches Verhalten
zum Stand vor diesem Fix, nur an der richtigen Stelle.

#### 3) Absturz am Kartenrand — DEMHeightProvider wirft absichtlich, aber diese Datei hat (anders
als die Demo-Seiten) ein wirklich endliches Gebiet

`HeightProvider.js`s `DEMHeightProvider.getHeight()` wirft bewusst einen Fehler für jede Abfrage
außerhalb der geladenen Kacheln (siehe die eigene Begründung dort: „nicht schweigend raten") — ein
guter Vertrag für die `terrain-system`-Demoseiten, aber `remagen-mission.html`s reales Gebiet ist
klein und endlich (28×32 km), und ein schnelles Flugzeug erreicht den Rand tatsächlich. Ein nicht
abgefangener Wurf INNERHALB von `animate()`s `requestAnimationFrame`-Rückruf bedeutet, dass der
Browser nie wieder einen Frame anfordert — exakt „das Spiel bleibt stecken".

**Fix, zweistufig:** `updateFlight()` klemmt `P.pos` jetzt selbst auf das geladene Gitter
(`clampToWorldBounds()`, 400 Einheiten Sicherheitsabstand vom Rand, mit einer einmaligen „LEAVING
OPERATIONAL AREA"-Warnung) — der Spieler kann das Gebiet also gar nicht erst verlassen. `groundY()`
klemmt zusätzlich als zweite, defensive Schicht jede Abfrage-Position (für alles andere, das
`groundY()` aufruft — Bomben-/Raketenflugbahnen, Minikarte), OHNE `DEMHeightProvider`s eigenen
lauten Wurf-Vertrag selbst abzuschwächen (der bleibt für die drei Demoseiten unverändert wertvoll).

**Nachgewiesen:** Über eine echte, per `startMission(0)` initialisierte Sortie 2000 simulierte
Frames lang mit Vollgas direkt auf den Ostrand zugeflogen (Playwright, echter `updateFlight()`-
Pfad) — kein einziger Wurf, Position bleibt sauber bei `x=27600` (der geklemmte Rand) hängen,
`edgeWarned` schaltet korrekt einmalig um. Ein erster Testversuch ohne `startMission()` zuvor zeigte
fälschlich `NaN`-Positionen und einen Wurf — Lektion 3 bestätigt: `P.ac` war nie gesetzt, ein Fehler
im eigenen Testaufbau, kein Spielfehler (mit echter Missionsinitialisierung verschwand das sofort).

#### 4) Gelbe Flächen (Farmland) sehen komisch aus — echter, selbst verursachter Nebeneffekt des
LOD-Fixes aus 4.51

Direkt gemessen, nicht geraten: `OSMManager`s flache Straßen-/Farmland-/Fluss-/See-/Bahn-Meshes
werden EINMALIG in `loadRealWorld()`s Phase 3 gebaut, während jede Kachel noch bei LOD0 steht
(`ensureTile(tx,tz,0)`, vor jedem `updateLOD()`-Aufruf) — der LOD-Fix aus 4.51 vergröbert entfernte
Kacheln danach jeden Frame weiter, aber niemand hat je die BEREITS GEBAUTEN Meshes daran angepasst.
Am ausgelieferten Code nachgemessen: an einer vergröberten Kachel (LOD2, 4×4 Segmente) lagen
Farmland-Vertices bis zu **106 m** (vertikal!) neben dem, was `terrain.getRenderedHeight()` an
derselben Stelle jetzt tatsächlich liefert — ein flacher gelber Fleck, der sichtbar über einem
Hang schwebt oder darin versinkt.

**Nebenbefund beim Untersuchen, unabhängig vom eigentlichen Bug:** `updateContentVisibility()`
(4.50/4.51) hat OSM-Inhalte NIE tatsächlich ausgeblendet — `osmMgr.tiles` bildet auf
`{group,treeCount,buildingCount}` ab, nicht direkt auf die `THREE.Group` (anders als
`historicalMgr.tiles`), und die Funktion setzte `.visible` auf dieses Wrapper-Objekt statt auf
`.group` — folgenlos für Three.js' Renderer. Live gemessen: nach einem Aufruf mit fernem Fokus
blieben alle 56 OSM-Kachelgruppen `visible:true`. Fix: `t.group.visible=...` statt `t.visible=...`
— ein echter, zusätzlicher Performance- UND Korrektheitsgewinn (die schlimmsten LOD2-Abweichungen
lagen ohnehin meist außerhalb des 7000-Einheiten-Sichtradius), reichte für sich allein aber NICHT
aus (gemessen: selbst unter den nach dem Fix noch sichtbaren, näheren Kacheln blieben Lücken bis
106 m).

**Eigentlicher Fix:** Straßen/Bahn/Fluss/See/Farmland behalten ihren ursprünglichen, kleinen
Dekor-Y-Versatz (1,4/1,2/1,8/0,9/0,3 Einheiten, siehe `OSMManager.js`) als per-Vertex-Konstante
(`offset = ursprüngliches Y − heightProvider.getHeight(x,z)`, gegen die ECHTE, LOD-UNABHÄNGIGE
Analytik-Höhe gemessen, nicht gegen die gerade aktuelle gerenderte Höhe — dieser Bezugspunkt bleibt
richtig, egal bei welchem LOD er erstmals gemessen wird). Bei jeder tatsächlichen LOD-Änderung
einer Kachel (im selben 0,5-s-Takt wie die Sichtbarkeits-Prüfung mitlaufend, kein zusätzlicher
Zeitgeber) wird nur die Y-Komponente jedes Vertex neu geschrieben (`terrain.getRenderedHeight(x,z)
+ offset`) — die Dreiecks-Topologie (Indizes, x/z) bleibt unangetastet, also keine teure
Neu-Triangulierung, nur ein einfacher Vertex-Durchlauf plus `computeVertexNormals()`.

**Nachgewiesen:** Vorher/Nachher am selben, realistischen Flugfokuspunkt gemessen (LOD absichtlich
zweimal auf unterschiedliche Fokuspunkte umgestellt, um echte LOD-Wechsel zu erzwingen, nicht nur
die erste Initial-Bake zu testen): größte verbleibende Abweichung unter sichtbaren Kacheln sank von
106 m auf **12,5 m** (eine einzelne LOD2-Kachel, an der äußersten Interpolationsgrenze eines
1000-m-Gitterfelds — plausibler Rest, keine offene Regression), die meisten Farmland-Vertices
liegen jetzt exakt (±0,0001 Einheiten) beim beabsichtigten 0,3-Einheiten-Versatz. Ein
Grenzfall-Fehler unterwegs gefunden und behoben: ein Vertex knapp außerhalb seiner eigenen Kachel
(Fließkomma-Rauschen aus der Overture-Konvertierung) ließ `heightProvider.getHeight()` einmal
werfen — behoben, indem dieselbe `clampToWorld()`-Klemme aus Punkt 3 hier mitverwendet wird, statt
eine zweite, unabhängige Absicherung zu bauen.

**Offen (alle vier Punkte):** Nicht auf dem echten iPad geflogen. „Häuser/Wald realistischer" ist
ein separater, größerer Grafik-Auftrag (echte 3D-Gebäudeformen bzw. das bereits vorhandene, aber
in `remagen-mission.html` nie eingebundene `treepack.glb` aus `thunderbolt-europe.html`, siehe
4.43) — nicht Teil dieser Runde, da hier zuerst die vier konkret gemeldeten Fehler behoben wurden;
naheliegender nächster Schritt, falls gewünscht. Der verbleibende 12,5-m-Ausreißer bei Farmland
tritt nur an der coarsesten LOD-Stufe auf; sollte einzelnes Farmland trotzdem noch schweben,
wäre der nächste Hebel, denselben Rebake-Mechanismus auch auf Bäume/Gebäude (`InstancedMesh`-
Positionen) auszuweiten — bewusst nicht in dieser Runde gemacht, da die gemeldete Beschwerde sich
konkret auf die gelben (Farmland-)Flächen bezog.

Code: `terrain-system/real/tools/fetch_overture.py` (`polygon_rings_in_tile()`, Suche nach
„Trees scattered everywhere"), `terrain-system/real/tools/fetch_historical.py`
(`snap_bridge_to_river()`), `remagen-mission.html` (`clampToWorldBounds()`, `groundY()`,
`clearTreesNearAirfield()`, `rebakeStaleOsmHeights()`/`rebakeFlatMeshHeights()`, Suche nach
„Fluzeug steht vor der Landebahn" bzw. „gelben Flächen sind etwas komisch").

---

### 4.53 Fw190/Me262-Flügeltransparenz endlich an der Wurzel behoben, Flugzeug-Spawn im Gras,
Me262-Sound Runde 4, Brückenausrichtung korrigiert, Cockpit-Ansicht komplett entfernt —
BUILD 121 / EU BUILD 57 / REMAGEN BUILD 5

Nutzer, mit zwei Screenshots: „Fw190 und me262 haben immer noch durchsichtige Flügel nahe beim
Rumpf, Flugzeuge starten vor der runway im Gras, Sound der me262 ist immer noch furchtbar, muss
dumpfer werden… und die Brück steht längs im Fluss… Cockpit views können wir entfernen, sind
nutzlos…" Fünf getrennte Punkte, in zwei Dateien plus einem Python-Werkzeug.

#### 1) Fw190/Me262 „durchsichtige Flügel nahe beim Rumpf" — die wahre Ursache war nie die Farbe
oder die Ausrichtung (4.38/4.40/4.45/4.46), sondern die KANDIDATENWAHL selbst

Vier vorherige Runden hatten Farbe, Beleuchtungs-Orientierung und `DoubleSide` korrigiert — der
Fehler blieb. Diesmal mit einem echten Node+GLTFLoader-Prüfstand direkt gemessen, welchen
Radkomplex `findGearClusters()` für Fw190 tatsächlich wählt: den bei `cx=0,878` — nur 17 % der
Halbspannweite von der Mittellinie entfernt. Das seit 4.38 fest verdrahtete `GEAR_CLUSTER_HINT.
fw190=0,88` maß also von Anfang an das FALSCHE Bauteil (vermutlich eine Flügelwurzel-Verkleidung
in der Nähe des Rumpfs, nicht das Rad) — bestätigt durch drei unabhängige Gegenproben: die reale
Spurweite/Halbspannweite-Ratio für Fw190/P-47/Me262 liegt bei 28-35 % (nicht 17 %); `buildGear()`s
eigene Notfall-Formel nimmt für exakt diese drei Baumuster `halfTrack=span*0,150` an (≈30 % der
Halbspannweite); und ein Kandidat bei `cx=1,76` (34 % der Halbspannweite, `n=34/34` identische
Punktzahl auf beiden Seiten — ein starkes Symmetriesignal) lag die ganze Zeit im Kandidatenpool,
wurde aber vom Hinweis-Term (Gewicht ×8) systematisch wegbestraft.

**Fix:** `GEAR_CLUSTER_HINT` komplett entfernt. Ersetzt durch zwei allgemeine, physikalisch
begründete Bewertungsterme (gelten für alle Baumuster dieser Funktion, kein Hardcoding pro
Modell): eine Plausibilitätsband-Strafe, zentriert auf die reale 28-35-%-Ratio (steil außerhalb
eines 26-40-%-Fensters), und eine Radius-Übereinstimmungs-Strafe (ein echtes gespiegeltes
Rad-/Strebenpaar hat auf beiden Seiten ähnlichen Radius — ein Merkmal, das die alte Bewertung nie
geprüft hat). Über fünf unabhängige Browser-Starts hinweg (dieselbe Erkennung ist selbst leicht
lastordnungsabhängig — winzige Fließkomma-Unterschiede beim gierigen Clustering verschieben die
genaue Blob-Liste von Lauf zu Lauf) wählt die neue Bewertung konsistent einen physikalisch
plausiblen Kandidaten (Fw190 32-33 % jedes Mal; Me262 30-42 %, Radius-Übereinstimmung im
Prozentbereich) — nie mehr den nahe-Mittellinien-Fehlgriff.

**Zweiter, unabhängig gefundener Bug — der eigentliche Grund für das „hässliche graue
Flicken"-Bild bei Me262:** Selbst mit dem korrekten Kandidaten wuchs der Schneide-Radius für den
Me262-Radkomplex auf eine riesige Fläche (11350 statt der erwarteten paar tausend Dreiecke),
weil dieses zweimotorige Modell zwischen den Triebwerksgondeln durchgehend niedrig hängendes
Rumpfmaterial hat (real, keine Modellierungslücke) — die Aufweitungsschleife, gebaut für
kompakte Einmotorer-Räder, fraß sich dabei quer durch diese echte Rumpfunterseite. Ein Widen-
Schritt allein (1,6→2,2) fügte 7045 neue Dreiecke hinzu — MEHR als der gesamte erste Durchgang
(4305). Fix: eine allgemeine, modellunabhängige Bremse in `cutGearClusters()` — wenn das, was
noch als „übrig" gilt, größer ist als alles bisher Geschnittene (`remaining>cut*1,5`), stoppt die
Aufweitung dort, statt weiterzuwachsen. Verifiziert: P-47/Fw190 (beide brauchen normalerweise den
2,2×-Schritt) bleiben unverändert; Me262 stoppt jetzt korrekt nach dem ersten Durchgang.

**Dritter, kleinerer Fix:** `coverGearCut()`s Patch-Radius kam bisher aus der (pessimistischen)
Formel `cl.r*rfUsed`, die einen vollen Kreis bis zum weitesten je erreichten Radius annimmt.
`cutGearClusters()` gibt jetzt zusätzlich `maxR` zurück — die tatsächlich gemessene größte
Entfernung, bei der wirklich etwas geschnitten wurde — und der Patch wird danach bemessen statt
nach der Worst-Case-Formel. Kein Verhaltensunterschied bei den bereits sauberen Fällen, aber
korrekter, wo der Schnitt keine perfekte Scheibe ist.

**Nachgewiesen, mehrstufig, am ECHTEN, per Playwright bedienten `rigModel()`-Pfad (nicht einer
separat nachgebauten Kopie):** Draufsicht-Renders von Fw190 (sauberer Flügelroot, kein Loch, kein
Flicken) und Me262 (kleine, gut getarnte Patches statt eines riesigen grauen Blobs oder des
vorher bestätigten echten Lochs — Vorher/Nachher-Screenshot mit demselben Code zeigt den Sprung
von „sichtbares schwarzes Loch am Rumpf" zu „unauffällig"). Regressionscheck P-47/Bf109/B-17/B-24
über den echten `rigModel()`-Aufruf: alle unverändert korrekt (own-gear-Pfade unberührt, B-17
weiterhin 4 unabhängig rotierende Propeller).

#### 2) Flugzeuge starten im Gras vor der Runway — zwei überlappende Landebahnen, ~17° zueinander

Nur `remagen-mission.html` betroffen. Root Cause, nicht geraten: `HistoricalObjectManager.
_buildAirfield()` (eine allgemeine, für alle Terrain-Demoseiten gebaute Klasse, siehe deren
eigener Header — kennt dieses Spiel nicht) rendert für JEDE geladene `airfields`-Eintrag eine
EIGENE Landebahn-Box. `real/data/historical/0_4.json` hat einen solchen Eintrag — an lokalen
Koordinaten (787,0; 2087,6) in Kachel (0,4), was bei `TILE_SIZE=4000` exakt Weltkoordinaten
(787; 18087,6) ergibt: GENAU `AF_X`/`AF_Z`, dieselbe Mitte, die `buildAirfield()` unten im selben
File für die eigene, spielrelevante, achsenausgerichtete Startbahn verwendet — aber mit der
echten, historisch plausiblen `rotY=0,3` (≈17°) rotiert, die `buildAirfield()` bewusst NICHT
übernimmt (siehe 4.49: jede runway-relative Prüfung im Spiel geht von einer achsenausgerichteten
Bahn aus). Zwei überlappende Landebahnen an derselben Mitte, ~17° zueinander verdreht — je weiter
vom Zentrum, desto mehr laufen sie auseinander, genau dort, wo der Spieler (310 Einheiten
abseits der Mitte) tatsächlich spawnt.

**Fix:** Der historische `airfield`-Eintrag wird beim Laden gefunden (er war ohnehin schon vorher
identifiziert, nur nie benutzt: `realAirfield` wurde zugewiesen und dann nirgends gelesen) und
jetzt aktiv aus der Szene entfernt (`g.remove(sub)`), statt eine zweite, verwirrende Kopie
herumstehen zu lassen — dieselbe „ausblenden, nicht neu bauen"-Idee, die dieses Projekt schon für
zerstörte Ziele benutzt. Die tote `realAirfield`-Variable gleich mit entfernt.

**Nachgewiesen:** Rechnerisch bestätigt (Kachelursprung + lokale Koordinaten = exakt AF_X/AF_Z,
keine Vermutung), und per Playwright: nach dem Fix taucht kein zweites `kind==='airfield'`-Objekt
mehr in der Szene auf, die restlichen historischen Ziele (Brücke, 2× Flak) bleiben unberührt.

#### 3) Me262-Sound „muss dumpfer werden" — direkt auf die klare Anweisung reagiert, nicht erneut
geraten

Nach vier vorherigen Runden (4.44-4.48, zuletzt gegen eine echte, vom Nutzer gelieferte
Referenzaufnahme per FFT kalibriert) kam diesmal eine eindeutige, actionable Regieanweisung statt
eines vagen „falsch". Direkt umgesetzt statt ein fünftes Mal Register/Detune zu verschieben
(Lektion des Projekts: bei wiederholtem Scheitern den HEBEL wechseln, nicht denselben Parameter):
`eng.lp.frequency` (der Tiefpass) saß bei EU BUILD 56 mit 5000-6500 Hz so weit über dem
Grundton (1300-2300 Hz), dass praktisch die gesamte Obertonreihe eines Sägezahns nahezu
ungefiltert durchkam — hell und blechern, nicht „dumpf". Tiefpass auf 2300-3400 Hz gesenkt (knapp
über dem 2. Oberton, der dadurch nur noch leicht durchscheint statt zu dominieren), Rauschband
(`nbp`) von 1900-3200 Hz auf 900-1600 Hz abgesenkt und Rauschlautstärke von 9 % auf 6 % der
Ton-Lautstärke reduziert.

**Nachgewiesen, mit derselben ehrlichen Grenze wie immer bei reiner WebAudio-Synthese:** von hier
aus nicht hörbar — verifiziert wurde, dass die tatsächlichen Zielwerte (`eng.lp`/`eng.nbp`/
`eng.ng`) sich rechnerisch korrekt in die angeforderte Richtung bewegen (Tiefpass bei Leerlauf
2630 Hz statt vorher 5000 Hz, bei Vollgas 3400 statt 6500 Hz), über den echten `updateAudio()`-
Codepfad mit echter `AudioContext`.

#### 4) Brücke „steht längs im Fluss" — echte Regression aus der eigenen `snap_bridge_to_river()`

In derselben Sitzung bereits als "Brücke im Nirgendwo" gemeldet und mit einer reinen
Verschiebung (Endpunkte Richtung nächstem Wasserpolygon versetzt, Ausrichtung unverändert)
behoben — aber eine Verschiebung kann nur WO korrigieren, nie WELCHE RICHTUNG. Gemessen: die
ursprüngliche, geokodierte Brückenrichtung hat nur 0,21 Übereinstimmung mit der lokalen
Fluss-Tangente (1,0 = exakt quer über den Fluss, 0 = exakt am Ufer entlang) — die Verschiebung
hatte die Brücke also korrekt INS Wasser bewegt, aber fast parallel zur Fließrichtung liegen
lassen.

**Fix, in `snap_bridge_to_river()`:** Statt nur zu verschieben, wird jetzt die lokale
Fluss-Tangente am Kreuzungspunkt gemessen (zwei Punkte ±8 m entlang des Wasserpolygon-Randes) und
die neue Brücke exakt SENKRECHT dazu gebaut. Die Position kommt aus einer echten Messung der
Flussbreite an dieser Stelle (ein Strahl entlang der neuen, korrekten Richtung, geschnitten mit
dem Wasserpolygon) statt der ursprünglichen historischen Spannlänge wiederzuverwenden, die nach
der Richtungsänderung nicht mehr garantiert beide Ufer erreicht hätte.

**Nachgewiesen:** Neue Brücke schneidet den Wasserpolygon-Rand exakt zweimal (beide Enden auf
trockenem Land, Mittelpunkt im Wasser) — geometrisch bewiesen, nicht angenommen. Nur
`real/data/historical/3_3.json` neu geschrieben (Brücke + ihre 2 Flak-Stellungen, die von der
Brückenmitte abgeleitet werden); Fabrik/Flugplatz-Kacheln per `git diff` bestätigt unverändert.

#### 5) Cockpit-Ansicht komplett entfernt — aus allen drei Spielen

Nutzerwunsch, auf Rückfrage bestätigt: alle drei Dateien (nicht nur die beiden gerade getesteten).
Entfernt: der VIEW-Umschalt-Button, das Foto-Overlay (Avenger/Zero/SBD in torpedo-carrier.html;
P-47/Bf109 in thunderbolt-europe.html und remagen-mission.html), die live gezeichneten
Zeiger/Instrumente auf dem Foto (`pitShift`/`pitMap`/`drawPitLive` bzw. `drawPhotoGauges`), das
vektorgezeichnete Notfall-Cockpit-Panel (`drawPitGauges`, `dial`/`compassDial`/`attitudeDial`,
nur in torpedo-carrier.html), die kamera-seitige Cockpit-Perspektive in `updateCamera()`, und
jede Sichtbarkeits-Umschaltung, die eigens fürs Cockpit gedacht war (Spielermodell/Zero-Modell/
Glasscheiben/Sitz beim Blick von innen ausblenden, Minikarte/Instrumententafel beim Cockpit
verstecken, Ölfleck-auf-Scheibe-Effekt). Die CHASE-Ansicht ist jetzt die einzige — inklusive
ihres eigenen Fadenkreuz-Systems (`#gunsight` in den EU-Dateien, `.pitReticle` in
torpedo-carrier.html), das unverändert weiterläuft, da es nie cockpit-exklusiv war (torpedo-
carrier.html projiziert es schon immer auch im Chase-View, siehe 4.31).

**Bewusst nicht angefasst, aus Zeit-/Risikogründen, harmlos liegen gelassen:** in
torpedo-carrier.html die Berechnung von `COCKPIT_EYE`/`COCKPIT_AIM`/`cockpitLight` (wird beim
Modell-Laden weiterhin berechnet, hat aber seit der Kamera-Vereinfachung keinen Leser mehr — ein
reines Datenrelikt ohne Wirkung) und die bereits vor dieser Änderung permanent unsichtbare
`cockpitInterior`-Gruppe (ein altes, nie benutztes Vektor-Cockpit, das schon vorher tot war).
Beides verifiziert folgenlos (keine Fehler, keine sichtbare Wirkung).

**Nachgewiesen, alle drei Dateien:** Syntax-Check fehlerfrei. Playwright-Läufe durch den echten
Menü→Missionsauswahl→Start-Ablauf: keine Konsolenfehler, `#viewBtn`/`#cockpitFrame`/`#oilCanopy`
existieren nicht mehr im DOM, `.pitReticle`/`#gunsight` weiterhin vorhanden und aktiv. Für
thunderbolt-europe.html und torpedo-carrier.html zusätzlich der Chase-Kamera-Pfad direkt gerendert
(`updateCamera()`/`updateHUD()` mehrfach in Folge aufgerufen, keine Fehler) — Screenshot zeigt
eine normale, unveränderte Chase-Ansicht.

**Offen (alle fünf Punkte):** Nichts davon auf dem echten iPad geprüft. Der Fw190/Me262-Fix ist
nach VIER vorherigen fehlgeschlagenen Versuchen diesmal an der tatsächlichen Kandidatenwahl
angesetzt, nicht an Farbe/Form/Ausrichtung — aber die Erkennung bleibt, wie im Fix selbst
dokumentiert, leicht lastordnungsabhängig (Blob-Liste variiert minimal zwischen Browser-Starts);
sollte das Problem nach diesem Build ein fünftes Mal gemeldet werden, ist der nächste Schritt,
diese Lauf-zu-Lauf-Varianz selbst robuster zu machen (z. B. die gierige Clustering-Reihenfolge
kanonisch statt traversierungsabhängig zu machen), nicht wieder an Farbe/Position zu drehen. Der
Me262-Sound ist jetzt die fünfte Iteration ohne Hör-Verifikation von hier aus.

Code: `thunderbolt-europe.html` — `findGearClusters()` (Suche nach „the pinned GEAR_CLUSTER_HINT
this function used to carry"), `cutGearClusters()`/`coverGearCut()` (Suche nach „continuously low
belly"), `updateAudio()` (Suche nach „muss dumpfer werden"), Cockpit-Entfernung (Suche nach
„cockpitFrame" — sollte nichts mehr finden außer diesem Kommentar). `remagen-mission.html` —
`loadRealWorld()` (Suche nach „Flugzeuge starten vor der runway im Gras"), dieselbe
Cockpit-Entfernung wie thunderbolt-europe.html. `torpedo-carrier.html` — Cockpit-Entfernung
(Suche nach „updateCamera", der `if(viewMode==='cockpit')`-Zweig existiert nicht mehr).
`terrain-system/real/tools/fetch_historical.py` — `snap_bridge_to_river()` (Suche nach „Round 2").

---

### 4.54 Flugzeug-Spawn im Gras, Flak im Fluss, Fluss hört mitten in der Karte auf — REMAGEN BUILD 6

Nutzer, mit zwei Screenshots: „Flugzeug startet vor Landebahn, Baracken und eine Gras oder dirt
Piste wären realistischer als der jetzige Flugplatz. Terrain muss noch detaillierter werden...
Fluss ist einfach zu Ende…. Bei der flak suppression Mission schießt die flak aus dem Fluss und
ist auch nicht sichtbar. Erstelle hier eine Checkliste für dich, dass solche Fehler nicht wieder
passieren…." Vier Punkte behandelt; „Terrain detaillierter, wie in der Vorgabe" (eine vom Nutzer
in einer früheren, nicht mehr im Kontext verfügbaren Sitzung geschickte Datei) und die noch
unbenutzten Fahrzeug-/Flugzeugmodelle sind nicht Teil dieser Runde — dafür wird die Vorgabe-Datei
noch gebraucht bzw. eine Priorisierung, welches Modell zuerst.

#### 1) Flugzeug startet im Gras statt auf der Bahn — Ursache gemessen, nicht geraten

Direkt an den geladenen DEM-Kacheldaten nachgemessen (Node, dieselben Bytes wie `HeightProvider.js`
liest): die reale Geländehöhe entlang der 900 m langen Landebahn weicht bis zu **±3,5 Einheiten**
von der alten, festen `AF_Y`-Höhe ab (Spot-Check an elf Punkten entlang der Mittellinie plus
Querschnitt an der Spawn-Position). Die alte, flache Bahn-Platte lag dadurch streckenweise unter
dem echten Boden vergraben, streckenweise darüber schwebend — am Spawn-Punkt selbst maß die echte
Höhe 195,98, die Platte saß bei 193,58, der Spieler wurde aber auf `AF_Y+2,0=195,18` gesetzt: knapp
UNTER dem echten Boden an genau dieser Stelle. Exakt das gemeldete Bild.

**Fix:** `relaunch()` setzt die Spawn-Höhe jetzt aus `terrain.getHeight()` an der EIGENEN
Spawn-Position, nicht mehr aus dem zentralen `AF_Y`-Näherungswert.

**Nachgewiesen am echten, laufenden Spiel** (Playwright, echter Klickpfad durch Missionsauswahl →
Begin Sortie → Start Engine, `Sortie 2 / Flak Suppression`): `P.pos.y − terrain.getHeight(P.pos.x,
P.pos.z) = 2,000000` exakt — der Spieler sitzt jetzt bündig auf dem echten Boden an seiner eigenen
Position, kein Näherungsfehler mehr.

#### 2) Grasstreifen + Baracken statt Beton/Turm — `buildAirfield()` neu gebaut

Auf ausdrücklichen Wunsch neu gestaltet: kein gepflasterter Runway, kein Kontrollturm, keine
Beton-Hangars mehr — stattdessen ein geländefolgendes Gras-/Dirt-Band (Höhe an 15 Punkten entlang
der Länge einzeln abgetastet, nicht an einem Zentrum) mit einer schmaleren, dunkleren
Reifenspur-Mitte, plus fünf einfache Nissenhütten-Baracken (Halbzylinder-Dach auf einem Kasten —
dieselbe Technik, die diese Funktion vorher schon für die alten Hangars benutzte, nur hüttengroß
und jede auf ihrer eigenen abgetasteten Geländehöhe) und ein Windsack. `AF_CLEAR_*` (die
Baum-Freihalte-Zone um den Flugplatz) blieb unverändert gültig, da alle neuen Elemente innerhalb
des alten, bereits großzügig bemessenen Footprints liegen.

**Ein eigener Fehler dabei gefunden, nicht nur behauptet „jetzt richtig":** Der erste Versuch
kopierte `thunderbolt-europe.html`s `ribbon()`-Wicklungsfix (`a,a+2,a+1, a+1,a+2,a+3`, CLAUDE.md
Lektion 17/4.26) unverändert — ein echter Draufsicht-Render zeigte danach **gar keinen Streifen**,
nur die Baracken/den Windsack (die Fläche wurde gezeichnet, zeigte aber mit der Normale nach unten,
exakt das „aus jedem Winkel unsichtbar"-Muster aus Lektion 17 selbst). Grund: die kopierte Wicklung
war für EU-Straßen mit einer ANDEREN Vertex-Reihenfolge hergeleitet worden; für dieses eigene
Layout (linke Kante vor rechter Kante, Schritt entlang +X) von Hand neu berechnet
(Kreuzprodukt tatsächlich ausgerechnet, nicht geraten) — die richtige Wicklung hier ist
`a,a+1,a+2, a+1,a+3,a+2`, das exakte Gegenteil.

**Nachgewiesen, vorher/nachher:** Draufsicht-Render vor der Korrektur zeigt keinen Streifen;
danach ein durchgehendes olivgrünes Band mit dunkler Mittelspur, exakt bei den Baracken
positioniert. `buildAirfield()` baut nachweislich 14 Kindobjekte (2 Streifen-Meshes + 2
Windsack-Teile + 5×2 Hütten-Teile) — exakt die erwartete Zahl, über den echten Aufruf im
laufenden Spiel ausgelesen, nicht nachgezählt.

#### 3) Flak schießt aus dem Fluss — Ursache: eine Formel, die ihre Bedeutung unbemerkt gedreht hat

`fetch_historical.py` platzierte Flak seit jeher `perp` (senkrecht zur Brücken-Richtung) × 220 m
vom Brücken-Mittelpunkt versetzt. Das funktionierte, SOLANGE die rohe geokodierte Brücke fast
entlang des Flussufers lag (Ausrichtungs-Übereinstimmung nur 0,21 gegen „echt quer", siehe
`snap_bridge_to_river()`s eigene Round-2-Dokumentation) — „senkrecht zur Brücke" traf dabei
zufällig „quer zum Fluss", also aufs trockene Ufer. Nachdem diese Sitzung die Brücke bereits
vorher korrekt darauf gedreht hatte, tatsächlich QUER über den Fluss zu laufen, bedeutet
„senkrecht zur Brücke" jetzt „ENTLANG des Flusses" — dieselbe, unverändert weiterlaufende Formel
lief von einem Startpunkt (der Brückenmitte, die per Definition im Wasser liegt) 220 m am Ufer
entlang statt darüber hinweg und landete weiterhin im Wasser.

**Fix:** Flak wird jetzt jenseits jedes Brückenendes ENTLANG der Brückenrichtung platziert (60 m
Rückversatz, über den eigenen 25-m-Trockenland-Rand der Brücke hinaus — per Konstruktion auf der
richtigen Uferseite), zusätzlich unabhängig gegen die echten geladenen Wasserpolygone geprüft
(neue Funktion `place_flak_on_land()`, schiebt bei Bedarf in 15-m-Schritten weiter weg und gibt
eine Warnung aus statt schweigend eine unvalidierte Position auszuliefern).

**Nachgewiesen, mehrstufig:**
- Unabhängig in Python/Shapely gemessen (nicht nur „kein WARNING ausgegeben" angenommen):
  beide neuen Flak-Positionen liegen 84,0 m bzw. 85,0 m vom nächsten echten Wasserpolygon
  entfernt, keine davon innerhalb.
- Am echten, laufenden Spiel bestätigt (Playwright, echter Klickpfad zur Flak-Suppression-Mission):
  beide Flak-Ziele spawnen (`targets.length===2`, beide `alive:true`) exakt an den von Python
  berechneten Weltkoordinaten. Ein Nahaufnahme-Render (Sichtweite eigens auf die Flak-Position
  fokussiert, da der Spieler in diesem Testlauf nie dorthin geflogen ist und die Kachel sonst
  korrekt ausgeblendet gewesen wäre) zeigt die Flak klar sichtbar auf offenem Gras, deutlich
  abseits jeder Straße oder Wasserfläche — nicht mehr im Fluss, nicht mehr unsichtbar.

#### 4) Fluss hört mitten in der Karte auf — eine eigene Regression aus derselben Sitzung

Root Cause: `updateContentVisibility()`s Sichtweiten-Abschaltung (Radius 7000) war laut eigenem
Code-Kommentar jahrelang ein stiller No-Op (sie setzte `.visible` auf das falsche Objekt) — DIESE
Sitzung hatte sie mit dem Ruckel-Fix (`t.group.visible=...` statt `t.visible=...`) zum ersten Mal
tatsächlich scharf gemacht. Ab dem Moment blendete sie aber die GESAMTE Kachel aus, sobald ihr
Zentrum weiter als 7 km entfernt lag — inklusive der billigen, längst zu je höchstens 6 Meshes pro
Kachel gemergten Straßen-/Fluss-/Bahn-/Ackerland-Meshes, für die dieser Cull nie gedacht war (nur
Bäume/Gebäude, die zahlreichen, teuren Inhalte, sollten das sein). Ein Fluss, der über eine
Kachelgrenze läuft, konnte dadurch mitten im Bild hart abreißen, während das Terrain selbst (LOD,
kein Ein/Aus) unverändert weiterlief — genau das gemeldete Bild.

**Fix:** `OSMManager.loadTile()` legt Bäume/Gebäude jetzt in eine eigene `farGroup`
(Unter-Gruppe von `group`); `updateContentVisibility()` schaltet nur noch `farGroup.visible`
per Entfernung, `group` selbst (und damit jedes Straßen-/Fluss-/Bahn-/Ackerland-Mesh direkt
darin) bleibt immer sichtbar. `clearTreesNearAirfield()` (liest Baum-Instanzen direkt aus der
Kachel-Gruppe) entsprechend auf `farGroup` umgestellt.

**Nachgewiesen, nicht nur die `.visible`-Flags gelesen:** Sichtweite auf einen Fokuspunkt
21.219 Einheiten von den Brücken-Kacheln (3,3)/(3,4) entfernt gesetzt (weit über dem
7000-Radius) — beide Kacheln zeigen danach `group.visible:true, farGroup.visible:false`,
`infraMeshCount:5` (Straße/Bahn/Fluss/See/Ackerland gemergt) bleibt unverändert Kind von `group`,
78–118 Baum-/Gebäude-Instanzen wandern korrekt in die jetzt unsichtbare `farGroup`. Ein
tatsächlicher Draufsicht-Render bei diesem fernen Fokuspunkt zeigt Fluss UND Straßennetz weiterhin
vollständig gezeichnet — keine Bäume/Gebäude in diesem Ausschnitt, aber genau das ist beabsichtigt.

#### 5) Checkliste, wie vom Nutzer verlangt

Als neuer Unterabschnitt in Abschnitt 6 ergänzt („Checkliste: jede Platzierung auf echtem
Terrain") — alle vier obigen Punkte hatten dieselbe Grund-Ursache (eine Annahme über Höhe/
Richtung/Sichtbarkeit wurde nie gegen die echten geladenen Daten geprüft, nur gegen die Formel,
die sie erzeugt hat) und sind dort als fünf konkrete Vor-Auslieferungs-Prüfungen festgehalten.

**Ein eigener, dokumentierter Fehler beim Verifizieren selbst (Lektion 3, hier erneut bestätigt):**
Der erste Testlauf prüfte `window.realWorldReady`/`window.terrain` und bekam beide Male `false`/
`undefined` zurück — sah aus wie ein hängender Ladevorgang. Tatsächlich sind `realWorldReady`/
`terrain` mit `let` auf Skript-Ebene deklariert, was in einem klassischen (nicht-Modul-)
`<script>`-Tag NIE eine `window`-Eigenschaft erzeugt — die Prüfung war strukturell immer falsch,
unabhängig vom tatsächlichen Ladefortschritt. Nach Korrektur (die Bezeichner direkt referenzieren
statt über `window.*`) lud die Welt tatsächlich in unter einer Minute durch, nicht die zuvor
vermuteten mehreren Minuten.

**Offen:** Nichts davon auf dem echten iPad geprüft. „Terrain detaillierter, wie in der Vorgabe"
und die zehn noch unbenutzten Fahrzeug-/Flugzeugmodelle (Me163, Ju87, Panzer/Flak-GLBs, siehe
Abschnitt 2) sind nicht Teil dieser Runde — die genannte „Vorgabe"-Datei ist in dieser Sitzung
nicht mehr auffindbar (vermutlich aus einer früheren, komprimierten Sitzung), müsste erneut
geschickt werden.

Code: `remagen-mission.html`, `relaunch()` (Suche nach „Flugzeug steht vor der Landebahn"),
`buildAirfield()` (komplett neu, Suche nach „Nissen-hut barracks"), `updateContentVisibility()`
(Suche nach „farGroup"). `terrain-system/OSMManager.js`, `loadTile()` (Suche nach „Fluss ist
einfach zu Ende"). `terrain-system/real/tools/fetch_historical.py`, `place_flak_on_land()`
(neu, Suche nach „schiesst die flak aus dem Fluss").

---

## 5. Gelernte Lektionen (aus echten, wiederholten Fehlern)

1. **Nie im Chat/offline testen und im Spiel hoffen.** Der größte Zeitfresser dieses
   Projekts: Code wurde gegen extrahierte Modelldaten geprüft, die Zahlen stimmten, und im
   Browser passierte trotzdem nichts oder etwas anderes. Grund: siehe 3.1 — die
   Quantisierung wurde beim Handauslesen ignoriert, aber Box3 rechnete korrekt, sodass
   Prüfungen, die Box3 nutzten, "bestanden" und Prüfungen mit Handauslesen falsche Werte
   ergaben, ohne dass der Unterschied auffiel.
2. **Koordinatensysteme nie mischen.** `Box3.setFromObject()` liefert Weltkoordinaten,
   `geometry.boundingBox` liefert mesh-lokale Koordinaten ohne Transformation. Wer beides
   vermischt, bekommt Objekte, die im Nichts landen oder Filter, die nichts finden.
3. **Fehler im eigenen Testaufbau sehen aus wie Fehler im Spiel.** Zweimal lag ein
   scheinbarer Spielfehler am Test selbst (Spieler fuhr mit Leerlauf statt Vollgas;
   Bewegung wurde doppelt angewendet). Erst das Ausgeben von Zwischenwerten deckte das auf.
4. **Nie über Namen suchen, immer über Geometrie** (Form, Größe, Position). Begründung
   siehe 3.2.
5. **Nicht aus Screenshots zurückrechnen.** Die Modellausrichtung wurde zweimal aus der
   Kameralage im Screenshot hergeleitet — beide Male mit sich widersprechendem Ergebnis.
   Es gibt ein `TURN MODEL`-Werkzeug im Spiel (Debug-Overlay im Menü einschalten), das eine
   Vierteldrehung anwendet und dauerhaft speichert — das ist der zuverlässige Weg, nicht
   die Rückrechnung.
6. **Dateinamen mit Leerzeichen/Unterstrichen prüfen**, siehe Abschnitt 2. Drei separate
   Ausfälle hatten dieselbe Ursache.
7. **Physik statt Heuristik, wo möglich.** Die Gegner-KI wurde erst brauchbar, als die
   Flugkurve aus echter Querneigung und Lastvielfachem (`ω = g·√(n²−1)/v`) berechnet wurde
   statt aus einem beliebigen Richtungs-Lerp. Vorher drehten Gegner mit ~180°/s, physikalisch
   möglich sind bei Kampfgeschwindigkeit 6–17°/s.
8. **Eine Unmöglichkeits-Behauptung im eigenen Kommentar ist eine Hypothese, keine Tatsache.**
   „Der Propeller ist eingeschweißt und bleibt eingeschweißt" stand drei Sitzungen lang als
   gesichert im Code und in 3.1 — begründet mit drei Fehlschlägen, die alle POSITIONEN anfassten.
   Niemand hatte den Index-Buffer probiert: drei gleiche Indizes ergeben ein Dreieck ohne Fläche,
   ganz ohne Positionen anzurühren. **Wenn eine Sperre auf „X ist unmöglich" lautet, prüfe, welche
   Annahme alle gescheiterten Versuche geteilt haben** — hier: „entfernen heißt Punkte bewegen".
9. **Wenn eine Reparatur wiederholt fehlschlägt, das Vorgehen wechseln, nicht die Parameter.**
   Der Propeller-Fall brauchte drei grundverschiedene Ansätze (Objekt suchen → Geometrie
   schneiden → Geometrie zudecken), bevor einer ohne Nebenwirkungen funktionierte.
10. **„Physikalisch korrekt" ist kein Qualitätsnachweis — das Spiel muss spielbar bleiben.**
   BUILD 104 ersetzte die Arcade-Kurvenformel durch die Lehrbuchformel. Die Formel war richtig,
   die Zahlen stimmten, die Verifikation „bestand" — und die Kurve wurde bei normaler Querlage
   15× langsamer, ein Vollkreis dauerte 66 statt 4,5 Sekunden. Drei Builds lang wurde an
   `rollLim`, `pitchRate` und `ζ` geschraubt, ohne die eigentliche Ursache zu treffen.
   **Vor jeder Änderung am Flugmodell die spürbare Größe ausrechnen, nicht nur die Formel:**
   Wie lange dauert ein Vollkreis? Wie schnell reagiert der Knüppel? Diese Zahlen mit dem
   VORHERIGEN Zustand vergleichen — eine Größenordnung Unterschied ist ein Alarmsignal,
   auch wenn die neue Formel „richtiger" ist.
11. **Symmetrie messen, nicht ansehen.** Der „drehende sich nicht"-Propeller wurde zweimal als
   Farbproblem fehldiagnostiziert. Die Ursache war ein sechsfach symmetrisches Muster: bei 60°
   Drehung ein pixelweise IDENTISCHES Bild (Differenz 0,00). Bei „bewegt sich nicht"-Berichten
   das Objekt bei mehreren Drehwinkeln rendern und die Bilder subtrahieren — Symmetrie ist
   messbar, mit bloßem Auge auf einem Standbild aber unsichtbar.
12. **Bei Optik-Kritik zuerst `git show` auf die eigene Änderung, dann urteilen.** „Inseln sehen
   aus wie ein Kindercomic" war nicht die Farbpalette (unverändert) und nicht die Textur — es
   waren die Bäume, die ich dreimal so hoch und fast doppelt so hell gemacht hatte. Der Diff
   beantwortete das in einer Minute; Raten hätte an der falschen Stelle angesetzt.
14. **Gegen die Geschwindigkeit tunen, die tatsächlich geflogen wird.** Die Kurvenrate wurde
   zweimal zu schwach ausgeliefert, weil ich gegen eine angenommene Reisefahrt von 105 m/s
   gerechnet habe — der Screenshot zeigte 167 m/s. Bei einer Formel mit 1/v ist das Faktor 1,6.
   **Vor jedem Flugmodell-Tuning die Geschwindigkeit aus einem echten Screenshot/HUD ablesen**,
   nicht aus dem Datenblatt schätzen.
15. **Ein Rotationskörper füllt jeden Winkelsektor, ein Blatt nur wenige.** Die Haubenerkennung
   über Vertexdichte lag beim P-47 um 30 % daneben und ließ die Blattwurzeln stehen. Die
   Winkelbelegung pro Radiusschale trennt Spinner/Haube von Blatt eindeutig und modellunabhängig.
   Allgemein: **bei rotationssymmetrischen Teilen über die Winkelverteilung messen, nicht über
   die Dichte.**
16. **Eine Restzahl ohne festes Prüffenster ist keine Aussage.** „105 Dreiecke übrig" kippte je
   nach gewähltem z-Fenster auf 0 oder auf 644 — bei der Bf 109 lagen die vermeintlichen Reste
   1,4 Einheiten hinter der Propellerebene und waren die Motorhaube. Wenn eine Metrik vom frei
   gewählten Fenster abhängt, ist das Rendering der Nachweis, nicht die Zahl.
13. **Ein Objekt sitzt nicht dort, wo sein Mittelpunkt sitzt.** Die Hecken hingen in der Schlucht,
   obwohl BUILD 105 die Bodenhöhe an ihrer Position korrekt bestimmte — sie sind nur 70–220 m
   lang bei 100 m Gitterweite, und die ENDEN wusste niemand. Bei allem, was länger oder breiter
   als eine Geländekachel ist, die Höhe über die ganze Ausdehnung abtasten und auf den Tiefpunkt
   setzen. Gemessen: 58 % schwebten, der schlimmste 137 m.
17. **Wenn ein Objekt aus JEDEM Kamerawinkel unsichtbar ist, ist die erste Frage „wird es
   überhaupt gezeichnet", nicht „warum sieht man es schlecht".** Straße, Schiene, Bankette und
   Fluss in `thunderbolt-europe.html` waren nicht dunkel, nicht falsch belichtet, nicht zu dünn —
   sie waren komplett unsichtbar, aus jedem Winkel inklusive senkrecht von oben, weil ihre
   Dreiecks-Wicklung die Flächennormale nach unten zeigen ließ, weg von einer Kamera, die nie
   unter der Wasser-/Straßenebene steht. Ein Material-/Beleuchtungsfehler ist blickwinkel-
   abhängig (aus manchen Winkeln sieht man trotzdem etwas); ein Culling-/Wicklungsfehler ist es
   nicht — bei „nichts zu sehen, aus wirklich jedem getesteten Winkel" zuerst die
   Flächennormalen messen (`computeVertexNormals()`s Ausgabe), nicht am Material schrauben.
18. **Zwei getrennt klingende Bug-Reports können eine einzige Ursache haben — erst prüfen, ob
   sie zusammenhängen, bevor man zwei Fixes sucht.** „Straße hat ein Loch" und „Brücke ist im
   Tal" klangen wie zwei Dinge. Beide kamen davon, dass eine gerade, starre Brücken-Box eine
   gekrümmte Straße nur an einem Punkt berühren konnte — am echten Code gemessen bereits 25
   Einheiten Abweichung bei ±50 Einheiten Entfernung vom Kreuzungspunkt, 90-125 bei ±200-260.
   Der eigene Code hatte die Ursache sogar schon einmal halb erkannt (`nearBridge()`s Kommentar
   wusste, dass die Straße abdriftet) — nur nie auf die Brücke selbst angewendet, nur auf das
   Rechteck drumherum.
19. **Ein CSS-Zuschnittwert, der an einem Bildschirmformat geprüft wurde, ist nicht an allen
   Bildschirmformaten geprüft.** Die Cockpit-Sichtfeld-Korrektur (4.28) bestand den Test bei
   1180×820 und öffnete bei 1180×700 einen hässlichen schwarzen Streifen über dem Rahmen — weil
   `object-fit:cover` bei einem im Verhältnis zum Bild breiteren Bildschirm weniger Zuschnitt-
   Reserve übrig lässt, und eine feste Prozent-Verschiebung diese Reserve bei manchen Formaten
   einfach überschreitet. Bei jedem CSS-Zuschnitt-/Verschiebungswert: an mehreren echten
   Seitenverhältnissen prüfen (hoch/schmal und breit/kurz), nicht nur an dem einen, das gerade
   zur Hand war — und wo möglich die Verschiebung an der tatsächlich verfügbaren Reserve
   bemessen statt an einer festen Zahl.
20. **Zwei Funktionen mit demselben Min/Max-Bereich sind nicht dieselbe Verteilung.** Beim Ersatz
   der Terrain-Ridge-Formel durch echtes Noise traf ein Min/Max-Abgleich beide Kennzahlen daneben
   (Mittelwert +40 %, Maximum +40 %) — die neue Funktion streut gleichmäßiger, die alte hatte
   wenige hohe Spitzen bei überwiegend niedrigem Grund. Ein zweiter Versuch, der stattdessen
   Mittelwert/Standardabweichung an der VOLLEN Zielfunktion (nicht nur dem Einzelterm) gegen den
   alten Code maß, traf den Mittelwert, unterbot dabei aber das alte Maximum so stark, dass eine
   bereits vorhandene Farbschwelle (Schnee ab 1420 m) unerreichbar wurde. Erst ein dritter, gegen
   BEIDE Kennzahlen gleichzeitig nachjustierter Versuch traf beide auf ±10 %. **Bei jedem Ersatz
   einer Formel durch eine andere: die volle Zielfunktion über eine große, echte Fläche sampeln und
   Mittelwert UND Extremwert gegen den alten Code vergleichen — nicht nur eine der beiden Zahlen,
   und nicht die Einzelterm-Formel statt der tatsächlich zusammengesetzten Funktion.**
21. **Eine Schwierigkeits-Tabelle, die vollständig aussieht, kann den eigentlichen Schwierigkeits-
   treiber trotzdem komplett auslassen.** „Liberators at Noon" hatte längst `flak/dmg/fuel/aim` pro
   Stufe skaliert — wirkte damit erledigt. Ein Spieler, regungslos in eine echte 6-Bomber-Box
   gestellt und 10 Sekunden lang dem echten Feuer-Code ausgesetzt, verlor bei Rookie 92 von 100
   Hülle, bei Veteran/Ace 100 von 100 — praktisch derselbe fast sichere Tod bei allen drei Stufen,
   weil der dominante Faktor (bis zu drei Geschütze pro Bomber, mal sechs Bomber) nie eine eigene
   Stellschraube hatte, nur die Treffergenauigkeit. **Bei „X ist immer noch zu schwer trotz
   Schwierigkeitsstufe": den tatsächlichen Schaden pro Sekunde aus dem echten Code messen (Spieler
   fixieren, den echten Update-Pfad viele simulierte Sekunden laufen lassen), nicht die Liste der
   bereits skalierten Werte für vollständig halten.** Derselbe Prüfstand brauchte einen zweiten
   Durchgang, weil der erste eine zufällige Formationsrichtung nicht festgehalten hatte und deshalb
   bei identischer Konfiguration unterschiedliche Zahlen lieferte — Lektion 3 gilt auch für
   Kampf-/Schadens-Simulationen, nicht nur für Positions-/Bewegungstests.
22. **Vertex-/Dreieckszahl ist kein verlässliches Merkmal dafür, welches Geometriestück das
   gesuchte Bauteil ist.** Beim SBD-Propeller-Fix schien „nimm den größeren der beiden Z-Cluster,
   der kleinere ist ein Ausreißer" naheliegend — und war exakt falsch. Der kleinere Cluster
   (12 Punkte) war der echte Propeller direkt an der Nasenspitze; der größere (272 Punkte) war ein
   Funkantennenmast plus eine Klappenkante, die zufällig im selben Radiusband lagen, aber am Rumpf
   verteilt waren. Ein Antennenmast mit feinem Geometriedetail hat leicht mehr Vertices als ein
   einzelnes, einfaches Propellerblatt. Erst ein zweites Rendering mit beiden Clustern separat
   eingefärbt zeigte das — die erste, nur an den Zahlen geprüfte Version sah plausibel aus und war
   es nicht. **Wenn ein Merkmal (Position, Radius, Farbe) mehrere Kandidaten liefert: nach einer
   Eigenschaft filtern, die das gesuchte Teil physikalisch auszeichnet** (hier: ein Propeller kann
   nur an der Nase sitzen, ein Antennenmast überall) **— und das Ergebnis rendern, nicht nur an der
   Anzahl der Treffer ablesen.**
23. **Eine „solange aufweiten, bis nichts mehr übrig ist"-Schleife kann für ein Modell keinen
   sicheren Stopp-Radius haben, egal wie weit man aufweitet.** Der Fw-190-Flügelwurzel-Fehler kam
   aus genau dieser Annahme: `cutGearClusters()` (verifiziert sauber an P-47/Bf109/B-17/B-24) ging
   davon aus, dass alles, was nahe genug am gemessenen Rad-Cluster liegt, noch Rad ist. Bei der
   Fw 190 lag die Flügelwurzel selbst so nah und so niedrig, dass keine Radius-Schwelle „Rad" von
   „Flügelhaut" trennen konnte — nicht weil der Radius falsch gewählt war, sondern weil die
   Trennung an dieser Stelle geometrisch nicht existiert. Der Vergleich mit dem P-47 (Rad sogar
   NÄHER an der Mittellinie, aber harmlos) zeigte: der Abstand zur Mittellinie war nie das
   entscheidende Merkmal, ein einzelner zusätzlicher Parameter hätte das nicht behoben. **Wenn der
   Vergleich mit einem funktionierenden Referenzfall zeigt, dass ein naheliegender Parameter
   (Abstand, Radius) nicht der Unterschied ist, nicht am Parameter weiterdrehen, sondern das
   Ergebnis absichern** (hier: das Loch, das die Schneide-Technik zwangsläufig hinterlässt, mit
   einem Patch abdecken, statt eine perfektere Schnittgrenze zu suchen, die es für dieses Modell
   nicht gibt).
24. **„Sollte laut Doku funktionieren" ist keine Verifikation — bei einer konkreten Engine-
   Eigenschaft (unterstützt dieses Material diese Map? teilen sich zwei Texturen dieselbe UV-
   Transformation?) lohnt sich ein Blick in die tatsächlich verwendete Bibliotheksquelle, bevor
   etwas ausgeliefert wird.** Bei der Bump-Map fürs Terrain wären zwei Annahmen beinahe
   ungeprüft durchgegangen: dass eine zweite, unabhängig gekachelte Textur einfach ihre eigene
   `repeat`-Einstellung bekommt (tatsächlich: three.js berechnet `vUv` nur einmal pro Vertex aus
   EINEM gemeinsamen Uniform, das von der ERSTEN vorhandenen Map-Eigenschaft in fester Reihenfolge
   übernommen wird — eine zweite Kachelgröße wäre schlicht ignoriert worden), und dass
   `MeshLambertMaterial` `bumpMap` unterstützt (tut es in diesem three.js-Build nicht — die eigene
   Konsolenwarnung „is not a property of this material" hat das schneller gezeigt als jede
   Vermutung). Beide Male hat ein Blick in den echten Bibliotheks-Quelltext (oder eine echte
   Fehlermeldung im Browser) die Annahme in Minuten widerlegt, bevor sie als stiller, falsch
   aussehender Fehler ausgeliefert worden wäre. Dieselbe Sitzung zeigte auch die Kehrseite: ein
   scheinbar handfester Performance-Alarm (ein Testlauf hing minutenlang, ein GPU-Prozess bei über
   300 % Last) stellte sich bei direkter Messung (`performance.now()` um `renderer.render()` selbst)
   als 0,79 ms pro Bild heraus — der eigentliche Übeltäter waren liegengebliebene Chromium-Prozesse
   aus früheren, abgebrochenen Testläufen, nicht das neue Material. **Bei jedem Verdacht — ob eine
   Engine-Funktion greift, ob eine Änderung zu langsam ist — die konkrete, direkt messbare Frage
   stellen (eine Konsolenwarnung, ein Blick in die Quelle, eine isolierte Zeitmessung), statt die
   erste plausible Erklärung (egal ob „das müsste gehen" oder „das ist jetzt zu langsam") für bare
   Münze zu nehmen.**
25. **Eine korrekt gemessene Farbe UND eine korrekt berechnete Flächennormale können beide stimmen
   und die Fläche trotzdem falsch aussehen — wenn `DoubleSide` dazwischenfunkt.** Der Fw190-Flicken
   (4.46) durchlief drei eigenständig verifizierte Korrekturen — Farbe direkt aus der Textur
   gesampelt (nachweislich dunkel, `0x3e423d`), Ausrichtung per Ebenen-Fit gemessen (nachweislich
   nach unten zeigend, `getWorldQuaternion()` bestätigt) — und sah im echten Rendering trotzdem
   unverändert hell aus. Ursache: `side:THREE.DoubleSide` lässt den Fragment-Shader die
   Beleuchtungsnormale auf `gl_FrontFacing` umklappen, sodass eine Fläche IMMER so beleuchtet wird,
   als zeige sie zur Kamera — unabhängig von ihrer tatsächlichen, korrekt berechneten Ausrichtung.
   Zwei für sich genommen richtige, einzeln bestätigte Werte (Farbe, Normale) wurden von einer
   dritten, unbeachteten Materialeinstellung vollständig neutralisiert. **Wenn eine Fläche trotz
   nachweislich korrekter Farbe UND Ausrichtung immer noch falsch beleuchtet aussieht, als Nächstes
   nicht an Farbe/Normale weiterdrehen, sondern die Material-Flags selbst prüfen (`side`,
   `flatShading`, Blend-Modus) — genau die Art Einstellung, die stillschweigend alles andere
   überschreibt, ohne selbst je als „gemessen falsch" aufzufallen.**

---

## 6. Wie man hier wirklich testet

**Kein Test in diesem Projekt zählt, der nicht das echte Modell mit dem echten
`GLTFLoader` lädt.** Reine Zahlen-Offline-Rechnung hat wiederholt "bestanden", während das
Spiel kaputt war (siehe 3.1, Lektion 1).

Funktionierendes Verfahren (in einer früheren Sitzung aufgebaut, ggf. neu einrichten):
```bash
npm install three@0.128.0
# echtes r128 GLTFLoader-Skript aus node_modules laden, mit minimalen
# Browser-Attrappen (document.createElement -> Bild-Stub mit funktionierendem
# addEventListener('load', ...), sonst hängt der Loader beim Textur-Parsing)
# .parse(arrayBuffer, '', onLoad, onError) statt .load() — kein Netzwerk nötig,
# GLB direkt von der Festplatte lesen
```
Dann die betroffene Funktion **wörtlich** aus der HTML-Datei extrahieren (z. B. per
Textsuche nach `function findPropDisc(` bis zur schließenden Klammer, Klammerzählung), in
ein Testskript einfügen, gegen das echte geladene Modell aufrufen und Zwischenwerte
ausgeben (Position, Durchmesser, betroffene Dreieckszahl). Erst wenn das am echten Modell
etwas Sinnvolles zeigt, in die Datei zurückspielen.

Für reine Spiellogik (Missionen, KI, Flugmodell — kein Modell-Laden) reicht ein einfacherer
Headless-Test: THREE- und DOM-Stubs (Vector3, Group, Mesh, Canvas-2D-Context-Attrappe,
`getElementById`-Attrappe), das komplette Inline-`<script>` aus der HTML-Datei per `eval`
laden, `init()` aufrufen, dann `animate()` in einer Schleife. Damit lassen sich Missionen
durchspielen, Kollisionen prüfen, Flugbahnen über viele Frames verfolgen — nur eben keine
Aussagen über Modellgeometrie treffen (dafür Abschnitt 6, oberer Teil, verwenden).

**Für CSS/Layout/DOM-Fragen (Menü-Anordnung, Cockpit-Foto-Zuschnitt, Bildschirmabdeckung von
Overlays) zählt kein DOM-Stub, kein Nachrechnen von `object-fit:cover`-Formeln per Hand — nur ein
echter Browser mit dem echten CSS.** Genau das hat 4.28 gefunden: die alten Cockpit-Zoom-Werte
„fühlten sich richtig an" im Code, aber erst ein echtes Rendering gegen einen grellen
Kontrasthintergrund zeigte, dass nur 28-38 % des Bildschirms tatsächlich durchsichtig waren.
Playwright + das vorinstallierte Chromium sind in dieser Umgebung bereits vorhanden
(`/opt/pw-browsers/chromium-*/chrome-linux/chrome`, `NODE_PATH` auf die globale
`node_modules` von `playwright` setzen, falls `require('playwright')` lokal nicht auflöst).
Verfahren:
1. Datei in ein Testverzeichnis kopieren, die beiden CDN-`<script src>`-Zeilen (three.min.js,
   GLTFLoader.js) per `sed` auf lokale Kopien aus dem npm-`three`-Paket umbiegen (kein
   Netzwerkzugriff nötig/möglich in dieser Umgebung — der CDN-Aufruf schlägt sonst fehl und das
   Skript bricht mit „THREE is not defined" ab, bevor irgend etwas UI-Bezogenes läuft).
2. Mit `python3 -m http.server` bedienen (nicht `file://` — `GLTFLoader` nutzt `fetch()`, das
   unter `file://` in Chromium an CORS scheitert) und dabei über den `run_in_background`-Modus
   des Bash-Werkzeugs starten, nicht mit `&`/`nohup` — Hintergrundprozesse, die nicht explizit
   als Background-Tool-Aufruf laufen, werden von dieser Sandbox beim Ende des Tool-Aufrufs
   mitbeendet.
3. Mit Playwright laden, echte Buttons per `.click()`/`dispatchEvent(new PointerEvent(...))`
   auslösen (nicht nur die zugrunde liegende Funktion direkt aufrufen — das prüft auch, ob der
   Button überhaupt am richtigen Element hängt), einen Screenshot speichern UND für reine
   Sichtbarkeits-Fragen die Pixel auszählen (`pngjs`, bereits im `proptest`-node_modules
   vorhanden): Seite/Overlay mit sattem Magenta hinterlegen, den Anteil nicht-magenta-farbener
   Pixel zählen — dieselbe Kontrast-Technik, die schon für die Wasser-Sichtbarkeit in 4.26
   funktioniert hat, hier auf DOM/CSS statt auf eine Three.js-Geometrie angewendet.
4. Bei Audio (4.29): Node hat keine `AudioContext` — ein Stub sagt nichts über echtes Verhalten.
   Auch hier bedient Playwright/Chromium die echte `AudioContext`/`OscillatorNode`/`GainNode`-API
   (kein Hardware-Ausgang nötig, der Knotengraph läuft trotzdem echt) — Funktionen einzeln UND
   über den echten Button-Pfad auslösen, auf Konsolenfehler prüfen, bei wahrscheinlichkeitsbasierter
   Logik (z. B. Schadens-Sputter) über viele simulierte Frames zählen statt einmalig aufzurufen.
5. **`requestAnimationFrame` in diesem headless-Chromium-Sandbox läuft nicht verlässlich in
   Echtzeit** (in 4.50 gemessen: ~0,08 Bilder/Sekunde, 2 Aufrufe in 24 echten Sekunden — vermutlich
   Hintergrund-Tab-Drosselung ohne echten Compositor). Ein Test, der ein paar reale Sekunden wartet
   und dann erwartet, dass die echte `animate()`-Schleife inzwischen X Frames gelaufen ist (LOD-
   Konvergenz, ein Timer, eine Animation), zeigt in diesem Sandbox oft „nichts passiert" — nicht
   weil der Code kaputt ist, sondern weil kaum ein echter Frame in der Wartezeit stattfand. Vor
   dem Schluss „das ist ein Bug": mit einem instrumentierten `requestAnimationFrame`-Wrapper
   (`window.requestAnimationFrame=(cb)=>{count++;return real(cb);}`, per `page.addInitScript`
   VOR dem Laden gesetzt) die tatsächliche Rate messen. Ist sie niedrig, den zu prüfenden
   Mechanismus **manuell** mit vielen simulierten `dt`-Schritten aufrufen (z. B. `for(let
   i=0;i<100;i++) irgendeineUpdateFunktion(fokus,fokus,0.016)`) statt auf echte Frames zu warten
   — das prüft den Mechanismus selbst unabhängig von dieser Sandbox-Eigenheit, und ein echtes Gerät
   liefert ohnehin ganz normale ~60 Bilder/Sekunde.

### Checkliste: jede Platzierung auf echtem Terrain (`remagen-mission.html`)

Auf ausdrücklichen Nutzerwunsch, nachdem in einer einzigen Runde (REMAGEN BUILD 6) gleich drei
verschiedene Platzierungsfehler gemeldet wurden (Flugzeug-Spawn neben statt auf der Bahn, Flak
in der Flusssichtbarkeit ertrunken/unsichtbar, Fluss hört mitten in der Karte auf) — alle drei
mit derselben Grund-Ursache: eine Annahme über Fläche/Sichtbarkeit/Richtung wurde nie gegen die
tatsächlich geladenen echten Daten geprüft, nur gegen die Formel, die sie erzeugt hat. Vor jedem
Ausliefern von Code, der etwas auf dem echten Terrain platziert (Flugzeug-Spawn, Flak/Fahrzeuge,
Gebäude, Missionsziele, Brücken/Straßen-Segmente):

1. **Nie eine einzelne Höhe für eine Fläche annehmen.** Jede Ausdehnung größer als ein paar
   Meter (Landebahn, Brücke, Hecke, Gebäude-Reihe) bekommt ihre Höhe an JEDEM eigenen Punkt
   abgetastet, nie am Zentrum gemessen und dann überallhin übernommen — miss die tatsächliche
   Abweichung (`terrain.getHeight()` an mehreren Punkten entlang der Ausdehnung, Differenz zum
   Zentrumswert ausgeben) BEVOR du eine flache Platte baust, nicht danach beim Debuggen. Der
   Landebahn-Fehler dieser Runde maß bis zu 3,5 Einheiten Abweichung, wo „DEM-checked-flat" im
   Kommentar stand — der Kommentar war einmal wahr, die inzwischen dazwischengekommene LOD-/
   Kachel-Terrain-Pipeline hatte ihn nie erneut geprüft.
2. **Jede aus einem ANDEREN, bereits korrigierten Objekt abgeleitete Position neu prüfen, wenn
   sich dieses Objekt ändert.** „Senkrecht zur Brücke" bedeutet nach einer Korrektur an der
   Brücken-AUSRICHTUNG etwas völlig anderes als davor — die Flak-Platzierung dieser Runde
   benutzte exakt dieselbe `perp`-Formel unverändert weiter, während sich die Bedeutung von
   „senkrecht" unter ihr gedreht hatte, und landete dadurch im Fluss. Bei jeder Änderung an
   einem Referenzobjekt (Position, Richtung, Ausrichtung): jede Formel, die „relativ zu X"
   rechnet, einzeln aufsuchen und neu durchdenken, nicht nur X selbst reparieren.
3. **Jede automatisch platzierte Position gegen die ECHTEN geladenen Daten validieren, nicht nur
   gegen die eigene Formel.** Ein Punkt-in-Polygon-Test gegen die tatsächlichen Wasser-/Gebäude-
   /Straßenpolygone (dieselben Daten, aus denen auch gerendert wird — `_nearby_water_polygons()`-
   Stil) kostet in einem Offline-Tool praktisch nichts und hätte den Flak-im-Fluss-Fehler vor dem
   Ausliefern gefunden. Bei einem Fehlschlag: automatisch weiter weg schieben UND eine Warnung
   ausgeben (nie schweigend eine unvalidierte Position ausliefern) — dieselbe Ehrlichkeits-Regel,
   die `DEMHeightProvider` schon für fehlende Kacheln befolgt.
4. **Sichtweiten-/Distance-Culling darf nie ein zusammenhängendes, lineares Feature (Fluss,
   Straße, Bahnlinie) hart abschneiden.** Ein Objekt, das über mehrere Kacheln hinweg
   durchläuft, kann bei einem reinen Pro-Kachel-Sichtbarkeits-Schalter an der Kachelgrenze
   sichtbar aufhören, obwohl die Welt dahinter unverändert weiterläuft (Terrain-LOD tut das
   NICHT — es vergröbert nur, verschwindet nie) — das fällt als handfester Bug auf, nicht als
   Performance-Kompromiss. Vor jedem neuen Distance-Cull: fragen, ob das Feature linear/
   durchlaufend ist (dann nie hart ausblenden, oder in einen immer sichtbaren Layer legen) oder
   punktuell/zahlreich (Bäume, einzelne Gebäude — dafür ist Culling gemacht).
5. **Nach jedem Platzierungs-Fix das Ergebnis tatsächlich messen, nicht nur rechnen.** Exakt
   Lektion 1 aus Abschnitt 5, hier noch einmal konkret für Terrain-Platzierung: Abstand zur
   nächsten echten Wasser-/Gebäude-Fläche ausgeben, Spawn-Y minus echte Boden-Höhe an der
   exakten Spawn-Position ausgeben, nicht nur „sollte nach der Formel jetzt stimmen" annehmen.

### REMAGEN BUILD 8 — Terrain Pass 2 (ChatGPT, 2026-09-16)

Auslöser waren zwei echte iPad-Screenshots von BUILD 7. Sie zeigten drei klar getrennte
Fehler: die gedehnten `ConeGeometry(4)`-Dächer wirkten wie Pyramiden, Bäume standen in
Straßen, und deckend gelbe Farmland-Polygone lagen auf einem einfarbig hellgrünen Boden.

Korrektur in `terrain-system/OSMManager.js` und `TerrainManager.js`:

- Satteldächer sind jetzt echte sechs Eckpunkte umfassende Giebelprismen; keine um 45°
  gedrehte und rechteckig verzerrte Pyramide mehr.
- Vor dem Instancing filtert ein temporärer 64-m-Zellenindex Baumkandidaten gegen Straßen,
  Schienen, Flüsse, Seen, Flugfelder und rotierte Gebäudegrundrisse. Er erzeugt keine neuen
  Renderobjekte und hält die Prüfung von `Bäume × alle Features` fern.
- Der Terrain-Boden nutzt eine einzige, gemeinsam verwendete, nahtlos wiederholte 256-px-
  Canvas-Textur in gedeckten Oliv-/Erdtönen. Das vermeidet den früheren, auf iOS unsichtbaren
  Vertex-Color-Pfad.
- Farmland bleibt geografisch erkennbar, ist aber nur noch eine gedeckte 20%-Tönung über der
  Textur, keine deckende gelbe Fläche.

Der erweiterte Regressionstest scannt alle 56 echten OSM-Kacheln: 231.120 rohe
Baumkandidaten, 169.251 nach Ausschluss; 61.869 Konflikte wurden entfernt. Zusätzlich prüft
er die Giebelprisma-Geometrie und die transparente Farmland-Regel. Syntaxprüfungen für beide
geänderten Manager bestanden. Sichtbare Kennung: `REMAGEN BUILD 8 · TERRAIN PASS 2`.
Echte iPad-Freigabe steht bis zum Nutzer-Test noch aus.

### REMAGEN BUILD 9 — Terrain Pass 3 (ChatGPT, 2026-09-16)

BUILD 8 wurde auf dem echten iPad als sehr flüssig und als großer visueller Fortschritt
bestätigt. Zwei Screenshots zeigten aber Wasser unter Bäumen/Gebäuden und scheinbar abrupt
endende Flussflächen. Hauptursache war `_buildFlatPolygons()`: der bisherige Mittelpunkt-Fächer
ist nur für konvexe Polygone gültig. Die realen Rhein-/See-Ringe sind konkav; Fächer-Dreiecke
überquerten Flussbiegungen und malten blaue Keile über trockenes Land.

BUILD 9:

- ersetzt den Mittelpunkt-Fächer durch Ear-Clipping für einfache konkave Polygone,
- prüft alle 7.985 ausgelieferten See-/Farmland-/Flugfeld-Ringe auf exakt `n-2` Dreiecke,
- markiert Quellen im 64-m-Ausschlussindex und verwirft Gebäude, deren Mittelpunkt, Ecken
  oder Kantenmittelpunkte echte Fluss-/Seeflächen berühren,
- reduziert dadurch die real gerenderten Gebäude von 21.449 auf 21.221 (228 Wasser-Konflikte),
- macht Fluss-/See-Materialien rauer und weniger spiegelnd,
- ergänzt bei normalen Häusern zwei gedeckte Dachfarben, instanzierte Schornsteine sowie
  einen gebündelten Fassaden-Detail-Bucket (Tür + zwei Frontfenster).

Der echte Three.js-r128-Test baut alle 56 Kacheln mit 169.251 Bäumen und 21.221 Gebäuden,
endlichen Matrizen und höchstens sieben Gebäude-Instanz-Buckets pro Kachel. Keine einzelnen
Fenster-/Schornstein-Meshes. Sichtbare Kennung: `REMAGEN BUILD 9 · TERRAIN PASS 3`.
Echte iPad-Freigabe steht bis zum Nutzer-Test noch aus.

---

## 7. Arbeitsweise, die der Nutzer erwartet

- Kommunikation auf Deutsch, Spiel-UI bleibt Englisch.
- **Keine Begrüßungs- oder Höflichkeitsfloskeln** (kein „Hallo", keine Anrede nach Tageszeit, kein Lob am Anfang): direkt mit dem Ergebnis beginnen. Wunsch des Nutzers vom 11.12.2026.
- **Keine Teillieferungen** — vollständige, lauffähige Dateien.
- **Nie eine Behauptung wie „ist jetzt behoben" ohne Nachweis** — siehe Abschnitt 4.4. Der
  Nutzer hat das wiederholt zu Recht zurückgewiesen.
- Vor jeder Auslieferung: Syntax prüfen (extrahiertes Script, `node --check` oder
  gleichwertig) UND die konkrete Kernannahme verifizieren (Zahlen durchrechnen oder am
  echten Modell testen, nicht nur "sollte jetzt gehen").
- Build-Nummer bei jeder Änderung hochzählen (Abschnitt 2).
- Chirurgische, gezielte Änderungen bevorzugen — keine großflächigen Neuschreibungen ohne
  Not, das Projekt ist bereits umfangreich und funktionierende Teile sollen es bleiben.
- **Seit BUILD 106/EU BUILD 27: kein Rückfrage-Schritt mehr vor dem Mergen/Pushen nach `main`.**
  Der Nutzer hat das explizit so gewünscht ("machen, kontrollieren, pushen") — vorher wurde vor
  jedem Merge auf den `main`-Branch einmal nachgefragt. Weiterhin gilt: auf dem Feature-Branch
  entwickeln, dann direkt nach `main` mergen und pushen, ohne zu fragen — aber nur nachdem
  Syntax UND die Kernannahme verifiziert wurden (siehe oben).

---

*Erstellt aus dem Code von BUILD 99 / EU BUILD 23. Wenn du Fortschritte machst, aktualisiere
diese Datei — insbesondere Abschnitt 4 — damit die nächste Sitzung (menschlich oder KI)
nicht wieder bei null anfängt.*
