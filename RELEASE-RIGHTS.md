# Freigabe-Checkliste für eine kommerzielle Veröffentlichung

Stand Build 317, 11.12.2026. Gilt für das App-Paket (`npm run build:app`, `dist-app`).
Das ist eine technische Bestandsaufnahme, keine Rechtsberatung. Vor einem Verkauf sollte
eine Anwältin oder ein Anwalt für Urheber-/Markenrecht die rot und gelb markierten Punkte ansehen.

Legende: 🟢 erledigt bzw. unkritisch · 🟡 Nachweis oder Entscheidung fehlt · 🔴 blockiert den Verkauf

## 1. Modelle

| Status | Modell | Lage | Was noch fehlt |
| --- | --- | --- | --- |
| 🟢 | Bf 109 F-2, Fw 190, Me 163, Ju 87, Ar 234, Storch, Bf 110, Betty, Catalina, V-1, alle Schiffe, Bodenfahrzeuge, Gebäude, Anlagen, Besatzungen | im Projekt gebaut | Referenzen (Zeichnungen, Fotos) wurden nur vermessen; kein Bild liegt im Spiel |
| 🟢 | Alte War-Thunder-Bf-109 (`bf109new.glb`) | **Build 317: aus Spiel und App entfernt** | — |
| 🟢 | Baumpaket (`treepack.glb`) | Build 317: aus der App entfernt (nur das alte Classic-Spiel nutzte es) | — |
| 🟢 | P-47D | Basis CC0 (mgg8 / Aviation Gazetteer), eigene Lackierung | — |
| 🟢 | Me 262 „Noel", Corsair F4U-1D, Geheimer Jet | laut Nutzer (11.12.2026) von ChatGPT für ihn gebaut; Me-262-Paket nennt zusätzlich eine CC0-Basis (mgg8 / Aviation Gazetteer) | Originaldateien liegen im Repo. Rest-Risiko siehe „KI-gebaute Modelle" unten |
| 🟡 | B-17 (helijah), Dauntless (HappySunpore), Zero (Waroxed) | CC BY 4.0 | CC BY erlaubt Verkauf mit Namensnennung (seit Build 317 auf der Credits-Seite). Rest-Risiko: ob der Hochlader die Rechte hatte. Ersetzen nur nötig für volle Unabhängigkeit |
| 🟢 | B-24 (CreadorDeMu) | Lizenz nicht mehr nachprüfbar (Sketchfab 404) | **Build 318: aus dem Spiel genommen.** Alle früheren B-24-Einsätze fliegen die B-17 (helijah, CC BY 4.0); `b24.glb` ist nicht im App-Paket, liegt nur noch im Repo für alte Tests und das Classic-Spiel |

**KI-gebaute Modelle (Me 262, Corsair, Geheimer Jet):** Die Nutzungsbedingungen von OpenAI übertragen
die Rechte an den Ausgaben auf den Nutzer. Offen bleibt zweierlei: Rein maschinell erzeugte Werke sind
in vielen Ländern (z. B. USA, EU) urheberrechtlich nur geschützt, soweit ein Mensch sie gestaltet hat;
andere dürfen sie dann eventuell nachbauen. Und ob ChatGPT intern fremde Vorlagen benutzt hat, lässt
sich aus den Dateien nicht prüfen (die Corsair-Datei selbst schreibt „new mathematical surfaces and
original hand-drawn textures"). Für den Verkauf ist das kein Hindernis, gehört aber in die rechtliche Prüfung.

Nicht im App-Paket, aber öffentlich im GitHub-Repository (GitHub Pages): alte War-Thunder-Dateien,
`b17.glb` (CC BY-**NC**, kein Verkauf), Call-of-Duty-/World-of-Warships-Schiffe, `thunderbolt-europe.html`.
Für einen Verkauf sollten diese Dateien aus dem öffentlichen Repository verschwinden (siehe Abschnitt 6).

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
- 🟡 **Öffentliches Repository:** Bei einem Verkauf sollte das GitHub-Repository privat werden oder
  die alten Fremddateien müssen entfernt werden. Sie stehen auch in der Git-Historie; vollständig
  entfernen geht nur durch Umschreiben der Historie.
- 🟡 **App Store:** eigene Bundle-ID, bezahlte Apple-Mitgliedschaft, Datenschutzangaben
  (das Spiel speichert nur lokal), Altersfreigabe (Kriegsspiel).
- 🟢 **Credits-Seite:** Build 317, `credits.html`, erreichbar vom Startbildschirm und aus beiden
  Spielmenüs.

## Reihenfolge bis zum Verkauf

1. ~~B-24 ersetzen~~ – erledigt in Build 318 (B-17 fliegt diese Einsätze).
2. ~~Herkunft Corsair, Geheimer Jet und Me 262 festhalten~~ — erledigt 11.12.2026 (ChatGPT-Bau für den Nutzer).
3. Repository privat machen oder alte Fremddateien entfernen.
4. Typnamen/Herstellerlizenzen und den Rest dieser Liste rechtlich prüfen lassen.
5. Optional: B-17, Dauntless, Zero durch eigene Modelle ersetzen (volle Unabhängigkeit; die Avenger ist seit Build 319 ersetzt).
