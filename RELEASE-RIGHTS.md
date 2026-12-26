# Freigabe-Checkliste für eine kommerzielle Veröffentlichung

Stand Build 324, 22.12.2026. Gilt für das App-Paket (`npm run build:app`, `dist-app`).
Das ist eine technische Bestandsaufnahme, keine Rechtsberatung. Vor einem Verkauf sollte
eine Anwältin oder ein Anwalt für Urheber-/Markenrecht die rot und gelb markierten Punkte ansehen.

Legende: 🟢 erledigt bzw. unkritisch · 🟡 Nachweis oder Entscheidung fehlt · 🔴 blockiert den Verkauf

## 1. Modelle

| Status | Modell | Lage | Was noch fehlt |
| --- | --- | --- | --- |
| 🟢 | Bf 109 F-2, Fw 190, Me 163, Ju 87, Ar 234, Storch, Bf 110, Betty, Catalina, V-1, alle Schiffe, Bodenfahrzeuge, Gebäude, Anlagen, Besatzungen | im Projekt gebaut | Referenzen (Zeichnungen, Fotos) wurden nur vermessen; kein Bild liegt im Spiel |
| 🟢 | Alte Fremdmodelle (War Thunder, Arma-B-17, B-24, alte Avenger, Baumpaket) | **Build 324: aus dem Repository entfernt** | Ältere Git-Stände enthalten sie noch, siehe Abschnitt 6 |
| 🟢 | P-47D | Basis CC0 (mgg8 / Aviation Gazetteer), eigene Lackierung | — |
| 🟢 | Me 262 „Noel", Corsair F4U-1D, Geheimer Jet | laut Nutzer (11.12.2026) von ChatGPT für ihn gebaut; Me-262-Paket nennt zusätzlich eine CC0-Basis (mgg8 / Aviation Gazetteer) | Originaldateien liegen im Repo. Rest-Risiko siehe „KI-gebaute Modelle" unten |
| 🟡 | P-38L „Night Jackal" | laut Nutzer (24.12.2026) von „Instinct" für ihn gebaut (nicht ChatGPT); keine Lizenz- oder Autorangabe in den Dateien | Originale liegen im Repo. Vor einem Verkauf klären, was Instinct zur kommerziellen Nutzung sagt (Nutzungsbedingungen bzw. kurze schriftliche Zusage) |
| 🟡 | Spitfire Mk IXc, D3A2 Val, B5N2 Kate, Ohka Model 11 | laut Nutzer (24.12.2026) ebenfalls von „Instinct" für ihn gebaut; die beigelegten Texte nennen Zeichnungen und Fotos nur als Formvorlage, keine Lizenzangabe | Originale liegen im Repo. Dieselbe Klärung wie bei der P-38: Instincts Bedingungen zur kommerziellen Nutzung |
| 🟡 | 46 Gebäude Rhein und Okinawa (`houses-rhine.glb`, `houses-okinawa.glb`) | von Instinct für den Nutzer neu gebaut (25.12.2026); beiliegender Text erlaubt kommerzielle Nutzung im Spiel, „soweit Instinct Rechte hat" | Besser belegt als die Flugzeuge. Offen bleibt nur, was Instincts allgemeine Bedingungen zur kommerziellen Nutzung sagen |
| 🟡 | Fahrzeuge, Requisiten, Pflanzen und Krater (`props-rhine.glb`, `props-okinawa.glb`) | von Instinct für den Nutzer neu gebaut (25./26.12.2026); die Texte der beiden Fahrzeugpakete erlauben Bearbeitung und kommerzielle Nutzung im Spiel, beim Landschaftspaket fehlt ein solcher Satz | Für das Landschaftspaket denselben Satz von Instinct geben lassen; sonst wie bei den Gebäuden |
| 🟡 | USS Enterprise (`enterprise-cv6-v2.glb`) | von Instinct für den Nutzer neu gebaut (26.12.2026); beiliegender Text erlaubt Bearbeitung und kommerzielle Nutzung im Spiel, „soweit Rechte an unserem Beitrag bestehen" | wie bei den Gebäuden |
| 🟡 | Kaga (`kaga-v2.glb`) | von Instinct für den Nutzer neu gebaut (26.12.2026); beiliegender Text erlaubt dauerhaft Bearbeitung, kommerzielle Nutzung und Vertrieb mit dem Spiel, „soweit an den gelieferten neuen Bestandteilen Rechte bestehen“, ohne Namensnennung | wie bei den Gebäuden |
| 🟡 | Deckausrüstung beider Träger (`deck-equipment.glb`, 20 Modelle) | von Instinct für den Nutzer neu gebaut (26.12.2026); beiliegender Text erlaubt Bearbeitung und kommerzielle Veröffentlichung als Teil des Spiels | wie bei den Gebäuden |
| 🟢 | Abgestellte Flugzeuge (`deck-aircraft.glb`) | aus den Spielmodellen vereinfacht: Zero (CC BY 4.0), Avenger V5 (Form nach helijah, CC BY 4.0), Corsair (ChatGPT für den Nutzer), Kate (Instinct) | Namensnennung steht in `credits.html`, weitere Pflichten wie bei den Ausgangsmodellen |
| 🟡 | B-17 (helijah), Dauntless (HappySunpore), Zero (Waroxed) | CC BY 4.0 | CC BY erlaubt Verkauf mit Namensnennung (seit Build 317 auf der Credits-Seite). Rest-Risiko: ob der Hochlader die Rechte hatte. Ersetzen nur nötig für volle Unabhängigkeit |

**KI-gebaute Modelle (Me 262, Corsair, Geheimer Jet):** Die Nutzungsbedingungen von OpenAI übertragen
die Rechte an den Ausgaben auf den Nutzer. Offen bleibt zweierlei: Rein maschinell erzeugte Werke sind
in vielen Ländern (z. B. USA, EU) urheberrechtlich nur geschützt, soweit ein Mensch sie gestaltet hat;
andere dürfen sie dann eventuell nachbauen. Und ob ChatGPT intern fremde Vorlagen benutzt hat, lässt
sich aus den Dateien nicht prüfen (die Corsair-Datei selbst schreibt „new mathematical surfaces and
original hand-drawn textures"). Für den Verkauf ist das kein Hindernis, gehört aber in die rechtliche Prüfung.

Seit Build 324 liegen im Repository keine Dateien aus anderen Spielen mehr und nichts mit einer Lizenz, die den
Verkauf verbietet. Entfernt wurden 14 Modelle, fünf Cockpitfotos unbekannter Herkunft, die alte Avenger-Lackierung und
sechs ungenutzte Tondateien. Die beiden Classic-Spiele laufen jetzt mit den Modellen der aktuellen Spiele.
`okinawa/tests/repo-assets.cjs` prüft bei jedem Testlauf, dass keine solche Datei zurückkommt.

## 2. Töne

| Status | Quelle | Lizenz |
| --- | --- | --- |
| 🟢 | Fight2FlyPhoto (P-47, Fw 190, Bf 109), freesound | CC BY 3.0, Verkauf erlaubt, Namensnennung auf der Credits-Seite |
| 🟢 | craigsmith (Stuka-Motor) | CC0 |
| 🟢 | Pole Position Production (Bearcat, B-25) aus SONNISS GDC-Paket | Lizenz erlaubt Nutzung in kommerziellen Spielen; nur bearbeitete Loops im Spiel |
| 🟢 | Jet, Rakete, Waffen, Wetter, Effekte | im Spiel synthetisiert |

## 3. Bilder und Texturen

| Status | Datei | Lage |
| --- | --- | --- |
| 🟢 | App-Icon, Startbild | im Projekt gezeichnet (`scripts/build-app-art.cjs`) |
| 🟡 | Kampagnenbilder | KI-generiert. Nutzungsbedingungen des verwendeten Bildwerkzeugs für kommerzielle Nutzung bestätigen |
| 🟢 | Avenger V5 (`assets/aircraft/avenger-v5.glb`, ab Build 320; V4 in Build 319) | Im Auftrag des Projekteigentümers mit ChatGPT gebaut, Form nach helijahs Avenger (CC BY 4.0, Namensnennung auf der Credits-Seite). Neue Topologie und Lackierung. Das alte helijah-GLB und die Build-199-Lackierung sind nicht mehr im App-Paket |
| 🟢 | Alle anderen Texturen | in den eigenen Modellen erzeugt |
| 🟢 | Schriften | nur Systemschriften, keine Schriftdateien im Paket |

## 4. Karten- und Geländedaten

| Status | Daten | Pflicht |
| --- | --- | --- |
| 🟢 | Copernicus DEM (Rhein, Okinawa) | Verkauf erlaubt; Copernicus-Hinweis steht auf der Credits-Seite |
| 🟡 | OpenStreetMap über Overture (Straßen, Flüsse, Wälder, Gebäude) | ODbL: Namensnennung (erledigt). Die vereinfachten Kartendateien sind eine abgeleitete Datenbank und bleiben unter ODbL; das muss nicht das Spiel betreffen, aber die Datendateien müssen auf Anfrage unter ODbL verfügbar sein |

## 5. Software

| Status | Bibliothek | Lizenz |
| --- | --- | --- |
| 🟢 | three.js r128, GLTFLoader | MIT (Text in `vendor/THREE-LICENSE.txt`) |
| 🟢 | fflate | MIT |
| 🟢 | Capacitor | MIT |

## 6. Was über einzelne Dateien hinausgeht

- 🟡 **Hersteller- und Typnamen:** Boeing, Lockheed Martin, Northrop Grumman und andere vergeben
  Lizenzen für Flugzeugnamen und -aussehen in Spielen (große Flugsimulationen nennen solche Lizenzen
  im Abspann). Ob ein kleines Spiel mit „B-17", „Avenger", „Corsair" usw. eine Lizenz braucht, muss
  rechtlich geprüft werden. Alternative: allgemeine Bezeichnungen.
- 🟢 **Hoheitszeichen:** kein Hakenkreuz im Spiel (Balkenkreuz, Hinomaru, US-Stern sind unkritisch).
  Bitte so lassen; für Deutschland und den App Store wichtig.
- 🟡 **Git-Historie:** Die Fremddateien sind seit Build 324 aus dem aktuellen Stand entfernt. In älteren
  Commits des öffentlichen Repositorys sind sie weiter abrufbar. Ganz verschwinden sie nur durch Umschreiben
  der Historie, oder das Repository wird privat.
- 🟡 **App Store:** eigene Bundle-ID, bezahlte Apple-Mitgliedschaft, Datenschutzangaben
  (das Spiel speichert nur lokal), Altersfreigabe (Kriegsspiel).
- 🟢 **Credits-Seite:** Build 317, `credits.html`, erreichbar vom Startbildschirm und aus beiden
  Spielmenüs.

## Reihenfolge bis zum Verkauf

1. ~~B-24 ersetzen~~ – erledigt in Build 318 (B-17 fliegt diese Einsätze).
2. ~~Herkunft Corsair, Geheimer Jet und Me 262 festhalten~~ — erledigt 11.12.2026 (ChatGPT-Bau für den Nutzer).
3. ~~Alte Fremddateien entfernen~~ – erledigt in Build 324. Offen: Git-Historie umschreiben oder Repository privat machen.
4. Typnamen/Herstellerlizenzen und den Rest dieser Liste rechtlich prüfen lassen.
5. Optional: B-17, Dauntless, Zero durch eigene Modelle ersetzen (volle Unabhängigkeit; die Avenger ist seit Build 319 ersetzt).
