## Pacific aircraft details (Build 220)

## Carrier decks: equipment and parked aircraft (Build 335)

`assets/ships/deck-equipment.glb`: 20 models (tractors, carts, dummy bomb and torpedo, crates, drums, extinguisher, chocks, rope, static crew figures) built by
Instinct for the project owner (package `Deck-Ausruestung-Build-332`, supplied 2026-12-26). The untouched files and their text are in
`assets/ships/source/deck-equipment/`: made new for this project, no third-party models or textures, use, editing and commercial publication as part of the game allowed.
`scripts/prepare-deck-equipment.cjs` packs them into one file and adds simplified forms.

`assets/ships/deck-aircraft.glb`: light, crewless versions of four aircraft of this game, made by `scripts/build-deck-aircraft.cjs`:

- Corsair from the game's own F4U-1D (commissioned, built with ChatGPT), wings folded, simplified;
- Zero from "A6M Zero Low Poly" by Waroxed (CC BY 4.0), simplified, wheels added;
- Avenger from the game's Avenger V5 (shaped after "Grumman Tbm Avenger" by helijah, CC BY 4.0), wings folded, simplified;
- B5N2 Kate from the model built by Instinct for the project owner, wings folded, simplified.

## IJN Kaga, second model (Build 334)

`assets/ships/kaga-v2.glb`: built by Instinct for the project owner (package `Kaga-Build-332`, supplied 2026-12-26), used unchanged. The enclosed text
(`assets/ships/source/kaga-v2/`) grants permanent, worldwide, royalty-free, non-exclusive use, editing and distribution with the game, also
commercially, "as far as rights in the supplied new parts exist"; no credit is required, and no photographs, scans, game or third-party models are
embedded. It names CombinedFleet, Pacific Wrecks and the World War II Multimedia Database as references for shape only. It replaces the Kaga described under
"Enterprise (CV-6) and Kaga (Build 240)".

## USS Enterprise CV-6, second model (Build 333)

`assets/ships/enterprise-cv6-v2.glb`: built by Instinct for the project owner (package `Enterprise-CV6-v2`, supplied 2026-12-26). The enclosed text
states that geometry, texture coordinates and textures were made new, that no other game, third-party model or archive picture is included, and that
the model may be edited, built in and distributed commercially with the game "as far as rights in our contribution exist". Photographs of the U.S. Navy
served as references for shape only. Unmodified delivery: `assets/ships/source/enterprise-cv6-v2/`; changes: `scripts/prepare-carrier-v2.cjs`.
It replaces the Enterprise described under "Enterprise (CV-6) and Kaga (Build 240)".

## Vehicles, props, plants and craters (Build 332)

`assets/props/props-rhine.glb` and `props-okinawa.glb` are packed by `scripts/prepare-instinct-props.cjs` from three packages the
project owner supplied on 2026-12-25/26 (`assets/props/source/`, unmodified, not in the app): 16 vehicles and props for the Rhine, 15 for
Okinawa, and 20 landscape models, of which 18 are used (the two crater inserts need a hole in the terrain). Instinct built them for the
project. The texts of the two vehicle packages state that models and textures were made new, and allow editing, commercial use
in the game and shipping with it; the landscape package carries no usage note. Surfaces and pictures are unchanged; the game adds season tints and snow.

## Village houses for the Rhine and Okinawa (Builds 330 and 331)

`assets/buildings/houses-rhine.glb` and `houses-okinawa.glb` are packed by `scripts/prepare-instinct-houses.cjs` from the 46
buildings the project owner supplied on 2026-12-25 (`assets/buildings/source/instinct-houses/`, unmodified, not in the app). Instinct built them for
the project after `MODELL-VORGABEN-GEBAEUDE.md`. Shapes and atlases are unchanged; in five Rhine buildings
a few texture coordinates that reached across two atlas fields are folded back into one. The game adds tints, snow and lit windows. The usage note in the
package allows editing, commercial use in the game and shipping with it, as far as Instinct holds rights in the files. The texts
name web pages (Rathausverein Oberwinter, Freilichtmuseum Rheinland-Pfalz, LVR-Freilichtmuseum Kommern, Stadt Remagen, Nakamura House,
Visit Okinawa Japan, Yomitan village / Yuntanza Museum) as building-type references only.

## Val, Kate, Spitfire and Ohka (Build 326)

`assets/aircraft/d3a2-val.glb`, `b5n2-kate.glb`, `spitfire-mk9c.glb` and `ohka-model11.glb` are built by `scripts/prepare-instinct-1944.cjs`
from the four packages the project owner supplied on 2026-12-24 (`assets/aircraft/source/instinct-1944/`, unmodified, not in the app).
The script renames the hinged parts after the rig contract, gives every tyre its own node, merges the rest by material, halves the
roughness maps and adds rear guns, arrester hooks, muzzle markers, the delivered stores and two beer kegs for the Spitfire. No delivered
surface changes its shape. The owner states that Instinct built them for the project; the READMEs in the packages name drawings and
photographs as visual references only. Instinct's terms for commercial use are not on file.

## P-38L Lightning "Night Jackal" (Build 325)

`assets/aircraft/p38l-night-jackal.glb` is built by `scripts/prepare-p38.cjs` from the package the project owner supplied
on 2026-12-24 (`assets/aircraft/source/p38l-night-jackal-v4/`: aircraft, bombs, drop tanks; unmodified, not in the app).
The delivered model was a static display mesh. The script cuts flaps, ailerons, elevator and rudders out of its skins,
makes the landing gear and the six bay doors move, merges the materials and adds the stores. The files name no author and
no third-party source; the owner states (2026-12-24) that Instinct built it for the project. Instinct's terms for commercial use are not on file.

## Build 324 — third-party files removed

The repository no longer contains models taken from other games (War Thunder, Call of Duty, World of Warships, Arma),
the CC BY-NC B-17, the B-24 whose licence page is gone, the old helijah Avenger import with its Build 199 repaint,
the unused tree pack, five cockpit photographs of unknown origin, the unused Me 262 airshow recording and four unused
engine loops. `okinawa/tests/repo-assets.cjs` fails if such a file comes back. Third-party material still in use:
`zero.glb` (Waroxed), `b17-helijah.glb` (helijah), `sbd-dauntless.glb` (HappySunpore), all CC BY 4.0; the CC0 bases of the
P-47 and Me 262; the Quaternius horse (CC0); the engine recordings listed in `audio/engines/CREDITS.md`; map data.
Older sections below describe the state of their build. Earlier git commits still contain the removed files.

Runtime adaptations by this project, with the source model credits below retained:

- `zero-canopy.js`: splits the A6M canopy's existing UV islands into clear glazing
  and alpha-tested original painted frames; adds an original cockpit interior and
  the project's seated IJN crew figure. `zero.glb` remains byte-for-byte intact.
- `sbd-native.js`: removes the two disconnected static centre-flap islands that
  appeared as a white strip under the HappySunpore Dauntless wing root (88 triangles).
  Original articulated perforated brakes, bomb cradle and landing gear are retained.
- `avenger-bay.js`: splits the existing helijah Avenger belly skin into two painted,
  hinged bay doors, retaining source UVs/materials. Adds original internal bay walls
  and the project's procedural torpedo, limited to one carried store. The original
  GLB remains unchanged; release, reload and saved-flight counts use one torpedo.

## Build 215 — cleaner loaded voices (29 October 2026)

P-47, Fw 190 and Avenger use the prepared 25-second loaded recordings with
persistent cabin tones and hiss reduced and circular envelope leveling. The same
adapted source families now supply the SBD and Zero power layers, with quicker
playback at high power. These remain declared substitutes, not authenticated
R-1820/Sakae recordings or measured engine RPM. Accepted idle recordings and
processing, Bf 109, Ju 87, Corsair and jet/rocket audio are unchanged.

Output rises across idle, 25%, 50%, 75% and full power. Actual Web Audio rendering
checks sixty-second sustain, short level dips, clipping headroom, throttle return,
stop silence, cache isolation and missing-file reporting. Source cuts, processing,
output SHA-256 and measured sample statistics are in `detail-provenance.json`.
Reproduce with `scripts/engine-audio/refine-loaded-radials.py --source-dir <external-source-dir>`
after acquiring the same verified sources as Build 214. Existing source licenses
and attribution below apply. Raw WAV sources remain outside the checkout.

# Squadron asset credits

## Build 214 — loaded radial sound (28 October 2026)

P-47 uses a new 25-second onboard flying R-2800 recording from Pole Position
Production's Grumman F8F Bearcat selection in the free SONNISS GameAudioGDC 2017
bundle. The onboard microphone travels with the aircraft, avoiding an exterior
pass-by Doppler sweep. The P-47 exhaust installation is adapted; source RPM and
manifold pressure are unmeasured. This is not a calibrated 2,700-RPM P-47 take.

Fw 190 and Avenger use an explicitly composite loaded game voice: airborne R-2800
exhaust texture retimed at 14/18, mixed with low-band R-2600 texture from the B-25
exterior startup/idle recording. This is not an original BMW 801 or Avenger
full-power take, and is not a physical firing-order reconstruction. Existing
idle recordings are retained. Separate power playback rate and an earlier
idle/load crossfade make throttle affect timbre as well as level.

Sources: [free GDC collection](https://sonniss.com/gameaudiogdc/),
[Bearcat](https://sonniss.com/sound-effects/grumman-f8f-bearcat/),
[B-25](https://pole.se/product/north-american-b-25-mitchell/),
[SONNISS GDC Bundle License](https://sonniss.com/gdc-bundle-license/), v2.0 effective
27 August 2026, acquired 28 October 2026. The selected free bundle recordings permit
incorporation and modification in commercial/noncommercial games and interactive
projects; attribution is not required. No standalone sound/sample-library
redistribution or AI training. Only edited game loops are included here; raw
source WAVs remain outside the public checkout and app payload.

Exact source identities, archive ranges, SHA-256 values, cuts, transformations and
output hashes are in `audio/engines/loaded-provenance.json`. Rebuild with
`scripts/engine-audio/build-loaded-radials.py --source-dir <external-source-dir>`;
`scripts/engine-audio/fetch-loaded-sources.py --dest <external-source-dir>` acquires
only the two used free bundle files. Seven other aircraft voices remain as in
Build 213. Actual Web Audio tests cover 60-second sustain and timed idle/full/idle
transitions; numerical results do not establish subjective iPad listening quality.
The reported P-47 lift-off difficulty is still open; no flight tuning in this build.

## Fw 190 A-8 and Me 163 B Komet — reference rebuild, Build 210

`assets/aircraft/fw190a8-own.glb` and `assets/aircraft/me163b-own.glb` replace the
inaccurate Build 209 forms. `scripts/own-aircraft/measure-fw190-komet.cjs` converts
recorded screenshot landmarks into metre-scale stations; `scripts/build-own-fw190-komet.cjs`
builds new lofts, UVs and procedural paint. Pixel calibration and raw landmarks are
kept in `scripts/own-aircraft/fw190-komet-landmarks.json`, with editable output tables
under `fw190a8/shape.json` and `me163b/shape.json`. No third-party mesh, source artwork
pixels or texture is embedded in the models.

Overall dimensions and configuration references, consulted 27 October 2026:
- Fw 190 A-8: [Luftfahrtmuseum Hannover](https://luftfahrtmuseum-hannover.de/index.php/en/infotext/schild-focke-wulf-190gb), span 10.50 m, length 8.95 m.
- Me 163 B: [Australian War Memorial](https://www.awm.gov.au/visit/exhibitions/striking/planes/german/me163), span 9.32 m, length 5.69 m; jettisoned takeoff wheels and landing skid.

The user supplied IMG_0728 (Fw 190 three-view, the-blueprints.com), IMG_0729 (variant
profiles, Reddit screenshot), IMG_0730 (Fw 190 profiles, hyperscale.com), and IMG_0731
(Me 163 B-1 multi-view, the-blueprints.com). These supply exterior contours and colour
arrangements: yellow 12 Fw 190 and white 54 Komet, with simplified small markings.
The screenshots are not redistributed. Their underlying artwork authors/licences are
not established here; reference/adaptation review remains open as recorded in the register.
Cross sections, surface thickness, cockpit interiors and kinematics remain visual
approximations. Contour QA measures agreement with digitised screenshot outlines, not
engineering accuracy. Original project code/UV/paint work is reserved to Oliver Kurzemann;
this does not change the repository's UNLICENSED status.
The Fw 190 includes its own three-blade rotor, inward-folding wide-track gear, flaps,
ailerons, elevators, rudder and six named visual muzzle origins. The tailless Komet
includes mixed elevons, split landing flaps, rudder, retractable skid/tailwheel and
a small air-driven nose generator. Its existing sorties begin after trolley release.
The former `fw190.glb` and `me163.glb` left the repository in Build 324. Preview: `fw190-komet-preview.html`.

## Bf 109 F-2, own build (Build 203)

Messerschmitt Bf 109 F-2, Stab/JG 51, Werner Mölders, June 1941 — `assets/aircraft/bf109f2-own.glb`
Built by this project in code (scripts/build-own-bf109.cjs); no third-party mesh or texture.
Shape measured on the three-view in the owner-supplied PDF (German Wikipedia article
"Messerschmitt Bf 109", oldid 71076859, exported 2010-02-24):
- Abb. 16 three-view `Bf109F_3Seiten_neu.jpg` — Björn Huber (de.wikipedia), CC BY-SA 2.0
  https://creativecommons.org/licenses/by-sa/2.0/
Finish positions and colours measured on:
- Abb. 53 profile `Bf109F-2_Moelders_JG51_kl96.jpg` — Herbert Ringlstetter (Aviaticus.com), CC BY-SA 2.5
  https://creativecommons.org/licenses/by-sa/2.5/
Dimensions, engine, tank and armament from the article's tables (text CC BY-SA 3.0 / GFDL).

Neither drawing is embedded or copied into the model: outlines become a measured station table
(app/model-candidates/references/bf109f2/shape.json), the paint is drawn procedurally from
measured positions and colours. Whether that makes the model an adaptation of the drawings
(attribution / share-alike) is an open rights question, not decided here.
Swastika on the fin deliberately omitted. 71,182 triangles; 2048 px albedo, 1024 px normal map.
Output SHA256: 70d7142b5389bb60b2e47adf8905a7b81c72a6caddab9d5c75fae2bf7977fda5

## SBD Dauntless (Build 201)

SBD Dauntless — Squadron 1942 animated derivative (Build 201)
Original model: STB Dauntless, HappySunpore
Author: https://sketchfab.com/happysunpore
Source: https://sketchfab.com/3d-models/stb-dauntless-31e14fecfd9b4d51bdf0c4b27a0572f0
License: Creative Commons Attribution 4.0 International (CC BY 4.0)
https://creativecommons.org/licenses/by/4.0/

Changes for Oliver Kurzemann: original airframe, cockpit, engine and three-blade
propeller retained; uniform normalization to 12.66 m span, metres, +Z forward;
original gear, controls, rear guns and arrestor hook articulated; seven embedded
animation clips; same-outline perforated split dive brakes, recessed forward
barrel stubs and two procedural crew added. Newly painted blue-gray/light-gray
atlas, weathering, panel lines and 1942 white stars in dark-blue circles. No bars,
red rudder stripes, museum branding or reference photograph embedded. Smoothing
does not move the original skin. Adaptation offered under the same CC BY 4.0 terms.

This is an adaptation of the supplied mesh, not independently authored airframe
geometry or a CAD-accurate reconstruction. Source proportions are preserved:
12.66 m span and approximately 9.515 m source length, without longitudinal stretch.
73,414 triangles; 7,229,376 bytes; 2048 x 2048 embedded JPEG atlas.
Source SHA256: 41041f1cef18175ccffdf36338859c4159fb931bbe264fa5305ffa5cf2098774
Output SHA256: 80b06926d6c4d3168e9a52a61379b1a00a1841a8130afcca71f842870d8336e1
Original upload stb_dauntless.glb is preserved separately, unchanged.

Runtime: sbd-native.js; native clone-local pivots and barrel origins, no generic
replacement gear or stationary duplicate propeller. Former War-Thunder-labelled
sbd dauntless.glb left the repository in Build 324.
A repaint does not remove source-license obligations. Other app assets retain
their own provenance and unresolved release status. No physical-iPad certification.


## B-17 original-component animation (Build 200)

Boeing B-17 Flying Fortress — animated derivative (Squadron Build 200)
Original model and textures: helijah (Emmanuel Baranger), https://sketchfab.com/helijah
Source: https://sketchfab.com/3d-models/boeing-b-17-flying-fortress-927f07f6ddcf470ab0387ce5829024d5
License: Creative Commons Attribution 4.0 International (CC BY 4.0)
https://creativecommons.org/licenses/by/4.0/
Changes: named original propellers, gear, flaps, flight controls and turret pivots;
seven animation clips and actual barrel origins; uniform metre-scale normalization
to 31.62 m span, +Z forward; cooling fins and cockpit instruments simplified for
formations. Original exterior geometry, UVs and paint retained. This adaptation
is offered under the same CC BY 4.0 terms. Source/output hashes are recorded in
b17-helijah-provenance.json. No photograph embedded. This is an adaptation of the
supplied model, not a claim of newly authored geometry or CAD accuracy.
Build 339: `assets/aircraft/b17-stream.bin` holds two simplified forms of this model for the distant
bomber stream (`scripts/build-b17-stream.cjs`), offered under the same CC BY 4.0 terms.
The former sabrezor/Arma CC BY-NC model b17.glb left the repository in Build 324.


## P-47 independent replacement (Build 203)

`assets/aircraft/p47-independent.glb` replaces the former War Thunder-derived
P-47 in active loaders and in the offline iPad package. Base model: mgg8 /
Aviation Gazetteer, CC0 1.0, creator-hosted original:
https://airmuseums.co.uk/models/aircraft/republic-p-47-thunderbolt.glb
https://sketchfab.com/3d-models/republic-p-47d-thunderbolt-raf-scheme-e831a70ab29c42d3a1dbd352d8bd4684

New original livery, panel/rivet/wear maps, fittings and extended tail gear are
project work for Oliver Kurzemann, with all reserved rights. No former-game mesh
or texture pixels were used. See `assets/aircraft/P47-CREDITS.txt`, documented
sources and editable Blender in `assets/aircraft/source/p47-independent/`.

Build 276: the three 4096 px textures (livery, normal, wear) are shipped at 2048 px
(`scripts/reduce-p47-textures.cjs`, 2x2 box filter, lossless PNG). Geometry, UVs,
materials and clips are byte-identical; the unreduced model is kept as
`assets/aircraft/source/p47-independent/p47-independent-4096.glb` (not in the app).
The legacy root `p47new.glb` left the repository in Build 324.
The obsolete derivative `p47-weathered.glb` was removed from the active assets.
Historical performance anchors and explicit approximations: `P47-PERFORMANCE.md`.

## Campaign menu artwork (Build 159)

`assets/pacific-campaign.webp` and `assets/europe-campaign.webp` are original
AI-generated campaign illustrations made with built-in ImageGen. They are not
historical photographs or documented reconstructions. Full prompts and asset
paths are recorded in [Campaign artwork](assets/CAMPAIGN-ART.md).

## Build 243 — original ground scenery

The vehicles in `assets/ground-vehicles/` and the six active `assets/buildings/`
models use original code-authored geometry, UVs and paint by the project. The
generator, model roles and historical references are documented in
[GROUND-MODELS.md](GROUND-MODELS.md). No source mesh, scan or texture is
embedded. Original GLBs carry the `project-own` provenance designation.
The third-party ground vehicle and building binaries described in the
historical credits below were retired from the current game and app payload.
The existing CC0 horse is still used with its original credit.

## Vehicle models (historical: none of the third-party files named here is in the repository any more, except the CC0 horse)

Build 14 uses existing repository models as static scenery. Build 19 also reuses the
selected Tiger as the moving tracked-target visual. Build 21 adds licensed period traffic.
Vehicle positions are illustrative, not a reconstruction of documented unit positions in
March 1945.

Build 137 also uses two previously inactive repository GLBs:

- **Jadgpanther (War Thunder)** — PolyDucky. Source:
  https://sketchfab.com/3d-models/jadgpanther-war-thunder-813e100326194334b52887a17416e0b8
  License recorded in `jagdpanther.glb`: **CC BY 4.0**. One shared 5,406-triangle
  template replaces the lead vehicle in the moving Remagen road column.
- **Me 163 B (War Thunder)** — KojfDiscord. Source:
  https://sketchfab.com/3d-models/me-163-b-war-thunder-b803273028ee4ebc87ca4af2e15766fb
  License recorded in `me163.glb`: **CC BY 4.0**. One enemy rocket interceptor
  appears in the Valley Patrol sortie; no propeller or synthetic wheels are added.

- **M16 MGMC (War Thunder)** — KojfDiscord. Source:
  https://sketchfab.com/3d-models/m16-mgmc-war-thunder-fbdb51b1f92f45eebe791a16d805acd4
  Author: https://sketchfab.com/KojfDiscord
  License recorded in the supplied GLB: **CC BY 4.0**,
  https://creativecommons.org/licenses/by/4.0/
  File: `m16_mgmc.glb`. Runtime changes: Lambert material conversion, centring,
  metre-scale normalization and terrain placement; original GLB unchanged.
- **Free Tiger And Crew Kit** — adrielcz. Source:
  https://sketchfab.com/3d-models/free-tiger-and-crew-kit-6290669ab2cb49599f1606507626af39
  Author: https://sketchfab.com/adrielcz
  License recorded in the supplied GLB: **CC BY 4.0**,
  https://creativecommons.org/licenses/by/4.0/
  File: `tiger.glb`. Runtime changes: only the `TIGER_H1` subtree is displayed
  (spare kit pieces and crew excluded), Lambert material conversion, normalization
  and terrain placement; Build 19 also clones this selected subtree for moving
  tracked targets. The original GLB remains unchanged.
- **8,8 cm Flak 37 Sfl. (War Thunder)** — KojfDiscord. Source:
  https://sketchfab.com/3d-models/88-cm-flak-37-sfl-war-thunder-7a9b4abbc2884ef6bbf5dbffbe8adf2b
  Author: https://sketchfab.com/KojfDiscord
  License recorded in the supplied GLB: **CC BY 4.0**,
  https://creativecommons.org/licenses/by/4.0/
  File: `flak88_sfl.glb`. Build 20 runtime changes: Lambert material conversion,
  metre-scale normalization and two shared clones at the existing gun positions;
  the original GLB remains unchanged.
- **1940 Ford V8** — Saurav Maity. Primary source:
  https://sketchfab.com/3d-models/1940-ford-v8-d9e2efb283534eebae96cf0963820d35
  Author: https://sketchfab.com/saurav.maity
  License shown on the source page: **CC BY 4.0**,
  https://creativecommons.org/licenses/by/4.0/
  Files: `assets/remagen/ford1940/1940_ford_v8.fbx` plus its supplied textures. The
  source archive was obtained from the public author-attributed mirror
  https://downloadfree3d.com/3d-models/vehicles/classic-car/1940-ford-v8/
  Runtime changes: Lambert material conversion, centring and 4.75m normalization. To
  match the archive's supplied PNG files, the FBX's external `.dds` filename suffixes
  were changed to `.png`; geometry is unchanged. The 78 source meshes are combined by
  shared material into no more than 23 render batches and cloned for four civilian cars.
- **DRB 01.10 Steam Locomotive (low poly)** — Götz von Berlichingen. Primary source:
  https://sketchfab.com/3d-models/drb-0110-steam-locomotive-low-poly-b4e4252632f44492b6c018627a6b4a60
  Author: https://sketchfab.com/vonBerlichingen
  License shown on the source page: **CC BY 4.0**,
  https://creativecommons.org/licenses/by/4.0/
  File: `assets/remagen/drb0110/drb0110.glb`. The Collada source and its textures were
  obtained from the public author-attributed mirror
  https://downloadfree3d.com/3d-models/vehicles/trains/drb-01-10-steam-locomotive-low-poly/
  and converted locally to one texture-embedded GLB. Runtime changes: Lambert material
  conversion, centring and 24.1m normalization. The shipped result is two meshes and
  6,940 triangles and replaces the procedural train target.
- **Horse** — Quaternius. Source:
  https://poly.pizza/m/qvTrSG9pZF
  Author: https://quaternius.com/
  License shown on the source page: **CC0 1.0**,
  https://creativecommons.org/publicdomain/zero/1.0/
  File: `assets/remagen/horse/quaternius_horse.glb`. Runtime changes: Lambert material
  conversion, centring and 2.5m normalization. Eight skeleton-safe clones use the supplied
  `Walk` animation and are paired with the project's low-cost wooden cart geometry. The
  source horse is eight skinned meshes, 2,182 triangles and 50 bones.

Build 19 also reuses the repository's existing `merchant_ship.glb` as a two-copy,
30m Rhine workboat silhouette. The GLB contains no embedded author, source or licence
metadata, so none is invented here. It is a visual stand-in, not a historically exact
Remagen ferry; the original file remains unchanged.

Attribution for the original repository GLBs is transcribed from each GLB's
`asset.extras`. Build 21 attribution and licenses were checked against the linked primary
model pages; public mirrors supplied the two downloadable source archives. This record does
not establish rights beyond those granted by the named uploaders.

## Build 131 jet sound

`audio/jet-engine.js` is original procedural sound design: filtered combustion noise,
exhaust air rush and quiet sine turbine partials, generated in Web Audio. It contains
no recording or third-party samples and is not presented as an authentic Jumo 004
recording. A 23.75-second equal-power noise loop has constant playback speed;
throttle changes the spectrum and level with gradual spool response. The old
airshow recording is no longer loaded by the game.


## Original Pacific fleet

The eight ship meshes and their paint were authored for this project. Generate
the exact runtime GLBs with `node scripts/build-own-ships.cjs`. Historical
silhouettes informed the exterior shapes; the source URLs are recorded per
model in the generator and GLB metadata. Geometry, paint, deck markings and
wear are original; no third-party model, scan or texture is included in these
eight files. The carrier decks are adapted to the game's common runway and
are visual interpretations rather than replicas of the original deck layouts.

The second fleet pass uses one generated paint atlas per ship. Salt staining,
paint wear, deck seams and localized runoff are generated by
`scripts/lib/ship-paint.cjs`. The carriers add original gallery frames,
braces, railings, side platforms and bridge details. Midway's early straight
deck and Zuihō's camouflage were informed by the NHHC reference photographs
NH 49829 and NH 95471. The palettes are interpretive and the usable flight
decks follow the existing game layout.

The third fleet pass gives the four escorts and transports separate hull
profiles and deck arrangements. The Japanese transport is a composite
wartime cargo ship, with the bridge aft and goalpost cargo booms. The two
carriers have distinct deck outlines, markings and service areas. Small
permanent service fixtures stay outside the runway corridor.

These models replace the previous Japanese supply ship, Liberty transport,
landing ship, Fletcher escort, Samidare destroyer, Kō-hyōteki, Midway and Zuihō
in the current runtime and offline payload. Previous source disclosures below
describe older builds.

## Enterprise (CV-6) and Kaga (Build 240)

`assets/ships/enterprise-cv6-1942.glb` and `assets/ships/kaga-1942.glb` replace the Midway and Zuihō meshes in the Pacific
game. Geometry and the seeded paint atlas are generated by `scripts/build-historical-carriers.cjs`; no third-party model, scan or
texture is included. Principal dimensions are published figures (NavSource, NHHC, Navypedia, Japanese Warship, Nauticos); hull stations, deck height
above the loaded waterline, platforms and minor fittings are reconstructions from period photographs and published profiles, with no independently
established tolerance. License status: `project-own` like the other generated ships. Details and sources: `HISTORICAL-CARRIERS.md`.
The previous `uss_midway.glb` and `ijn carrier.glb` remain only for the archived `torpedo-carrier-open-sea.html`.

## Rhine ground sites, V-1 and Ar 234 (Build 243)

`assets/aircraft/ar234b2-own.glb`, `assets/aircraft/fi103-own.glb`, `assets/remagen/sites/fi103-ramp-own.glb`,
`assets/remagen/sites/wuerzburg-riese-own.glb` and `assets/remagen/sites/flak-searchlight-own.glb` were delivered as
`Torpedo_Bomber_5_Modelle.zip` (generated for the project from numeric geometry and procedural paint; generators in
`scripts/own-models/`). No third-party model, scan or texture is included; reference images were used only to compare proportions. Published
dimensions, reconstructed details, no established tolerance. License status: `project-own`. Details and what is wired in: `RHINE-MODELS.md`.

## Build 249 — Fieseler Fi 156 C-2 Storch (player model)

`assets/aircraft/fi156c2-player.glb` was delivered as `Fieseler_Storch_C2_Torpedo_Bomber.zip` (an original procedural mesh and 2048 px paint
atlas made for the project; generator, README and checker kept in `scripts/own-models/fi156c2-player/`, never run by the build or the tests). No scan,
photograph, third-party geometry or texture is included. The C-2 type plate, the dimensions and the performance figures come from the Fi 156
Flugzeughandbuch L.Dv.T. 2601/1 (30 June 1940, Annexes 2, 3 and 10: [scan](https://drive.google.com/file/d/1W0K-B4_2USPFG5wsZDeOR4NMF924dtz4/view),
historical reference, rights not asserted); the paint family (RLM 70/71/65) is a secondary reference (HyperScale, Aero 2/1992, rights retained).
Dimensions published, internal profiles and details reconstructed, no established tolerance. License status: `project-own`.
The flyable Storch uses the existing Bf 109 audio voice (pitched up) as a placeholder for the Argus As 10C/3; the Build 248 Storch model of the
Bonus Stork mission is a different model (`fi156c-own.glb`). See `PERIOD-MODELS.md`.

## Build 248 — five delivered period models

`assets/aircraft/bf110g4-own.glb`, `assets/aircraft/fi156c-own.glb`, `assets/aircraft/g4m1-own.glb`, `assets/ships/fleet-oiler-own.glb` and
`assets/ships/yamato-1945-own.glb` were delivered as a model package (generated for the project from numeric geometry and procedural paint; generators in
`scripts/own-models/`). No third-party model, scan or texture is included; reference photographs, drawings and museum / report pages (for the Yamato: the U.S.
Naval Technical Mission report S-06-2 and the sources listed in its README) were used only to compare proportions and appearance. Published dimensions,
reconstructed details, no established tolerance. License status: `project-own`. Details and what is wired in: `PERIOD-MODELS.md`.

## Build 246 — eight delivered period models

`assets/ground-vehicles/opel-blitz-cargo-own.glb`, `opel-blitz-tanker-own.glb`, `panzer4h-own.glb`, `sdkfz251d-own.glb`, `flakwagen-own.glb`,
`assets/remagen/sites/depot-kit-own.glb`, `assets/ships/hospital-ship-own.glb` and `assets/aircraft/pby5a-own.glb` were delivered as
`Torpedo_Bomber_8_Modelle.zip` (generated for the project from numeric geometry and procedural paint; generators in `scripts/own-models/`).
No third-party model, scan or texture is included; reference photographs, drawings and museum pages were used only to compare proportions and
appearance (listed in each model's README). Published dimensions, reconstructed details, no established tolerance. License status:
`project-own`. Details and what is wired in: `PERIOD-MODELS.md`.

## Build 172 — uploaded fleet, Corsair and period buildings (historical)

**These uploads were replaced by the project's own models of the same file names (ships Build 239/240, buildings and
vehicles Build 241/242); the Corsair by Build 208/233. The list records what the files used to be, not what they are.**

The previous `merchant_ship.glb` is retired. Ship exports preserve original geometry and textures, isolate collection members, bake static world transforms and cap embedded texture size at 1024px. Aircraft preserve the original exterior and animate the original rotor. Optional buildings use 512px textures, shared geometry and bounded nearby detail.

- `assets/ships/fletcher.glb`: [Warships - Call of Duty: World At War ᴴᴰ](https://sketchfab.com/3d-models/warships-call-of-duty-world-at-war-hd-49f465e925f84efa91acb58fc515f90d) by Nazar Okruzhko (Назар Окружко) (https://sketchfab.com/Deduska_1947); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/ships/japanese-cargo.glb`: [Warships - Call of Duty: World At War ᴴᴰ](https://sketchfab.com/3d-models/warships-call-of-duty-world-at-war-hd-49f465e925f84efa91acb58fc515f90d) by Nazar Okruzhko (Назар Окружко) (https://sketchfab.com/Deduska_1947); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/ships/ko-hyoteki.glb`: [Type A Ko-hyoteki Japanese Midget Submarine](https://sketchfab.com/3d-models/type-a-ko-hyoteki-japanese-midget-submarine-93cde98a93fd4b2e9820e780e5ec9c91) by Savy (https://sketchfab.com/SavyTheCreator); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/ships/landing-ship.glb`: [Warships - Call of Duty: World At War ᴴᴰ](https://sketchfab.com/3d-models/warships-call-of-duty-world-at-war-hd-49f465e925f84efa91acb58fc515f90d) by Nazar Okruzhko (Назар Окружко) (https://sketchfab.com/Deduska_1947); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/ships/liberty.glb`: [Liberty ship](https://sketchfab.com/3d-models/liberty-ship-a1db8e8414464c5d8b11383e202fcf26) by AlanTinka (https://sketchfab.com/AlanTinka); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/ships/samidare.glb`: [Samidare destroyer](https://sketchfab.com/3d-models/samidare-destroyer-b37939147c854e61857f5b248f9efd29) by everlasting17th (https://sketchfab.com/everlastinggrey); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/buildings/farm-ruin.glb`: [bombed_farm_buildings from FPS creator classic](https://sketchfab.com/3d-models/bombed-farm-buildings-from-fps-creator-classic-2cf04644ad0944e5b5b845680262d269) by Garbage Raccoon (https://sketchfab.com/GarbageRaccoon); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/buildings/hangar.glb`: [t2 hangar](https://sketchfab.com/3d-models/t2-hangar-a059de1574c84b0a8a2a00930782006f) by ElectricLeo (https://sketchfab.com/ElectricLeo); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/buildings/house.glb`: [World War II House 1 - Low Poly](https://sketchfab.com/3d-models/world-war-ii-house-1-low-poly-4b9b73b30c424857b4cf4a72701de115) by BedoyaCamilo (https://sketchfab.com/BedoyaCamilo); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `assets/buildings/town-ruin.glb`: [BUILDING DESTROYED](https://sketchfab.com/3d-models/building-destroyed-ca13adc8bba0480a8bdde834889c5444) by danieljorge435 (https://sketchfab.com/danieljorge435); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- `f4u-1c_corsair_war_thunder.glb`: [F4U-1C Corsair (War Thunder)](https://sketchfab.com/3d-models/f4u-1c-corsair-war-thunder-440585ee30bc4b6299b4b1bd8d09e3d8) by KojfDiscord (https://sketchfab.com/KojfDiscord); CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).

Build 175 replaced the earlier procedural observation-post stand-ins with optimized versions of the supplied photographic scans. `assets/buildings/observation-post.glb` derives from davidetheridge’s Putsborough scan; `assets/buildings/bunker.glb` derives from matousekfoto’s bunker scan. Their exact original hashes and attribution are recorded in `app/release/model-provenance.json`. Large warehouse and Carentan files remain references, excluded from the native payload.


## Build 196 — model inventory of 2026-10-14 (historical)

**Of the files in this inventory only `zero.glb` is still the listed third-party model. The others were replaced by
the project's own models or removed in Build 324.**

The Build 196 offline package contained 35 model files (34 GLB + one FBX). The full exact-file
register is [app/release/asset-register.md](app/release/asset-register.md), with SHA-256
hashes and all 302 payload files in its adjacent JSON. Source metadata observations
are dated, and uploader declarations are kept separate from underlying rights grants.

Historical qualification: `b17.glb` carried **CC BY-NC 4.0** and was replaced in Build 200 by helijah’s separately supplied CC BY model;
several aircraft/vehicles explicitly identify War Thunder; three ships identify
Call of Duty: World at War; the IJN carrier metadata names World of Warships.
`uss_midway.glb` has no embedded author/license/source. App distribution clearance
remains open; see [APP-ASSET-AUDIT.md](APP-ASSET-AUDIT.md).

Previously missing aircraft/scan attribution is listed below. These are source
metadata declarations, not assertions that the uploader owns all underlying rights.
Original runtime model binaries remain unchanged by this preparation.

| File | Title / uploader | Declared license | Source |
| --- | --- | --- | --- |
| `assets/buildings/bunker.glb` | Bunker O3/23/A-160 Z — matousekfoto (https://sketchfab.com/matousekfoto) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/bunker-o323a-160-z-11ae7599f3b640569f7ed4692acabf38 |
| `assets/buildings/observation-post.glb` | Putsborough  WWII Observation Post — davidetheridge (https://sketchfab.com/davidetheridge) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/putsborough-wwii-observation-post-05255e1e580140e6ab6742c399c8affb |
| `b17.glb` | Helijah's B-17 — Secret Weapons - Arma 3 Mod (https://sketchfab.com/sabrezor) | CC-BY-NC-4.0 (http://creativecommons.org/licenses/by-nc/4.0/) | https://sketchfab.com/3d-models/helijahs-b-17-fe911eaf8d5e41eab65fae25b58664b1 |
| `b24.glb` | B-24 Liberator — CreadorDeMu (https://sketchfab.com/creadordemu) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/b-24-liberator-c64e58edfacb4c519b5602278a7e51aa |
| `bf109new.glb` | Bf 109 F-1 (War Thunder) — KojfDiscord (https://sketchfab.com/KojfDiscord) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/bf-109-f-1-war-thunder-0fec6a4fbae549e1929bd5978e89c4f4 |
| `fw190.glb` | Fw 190 F-8 (#2 Custom Payload) (War Thunder) — KojfDiscord (https://sketchfab.com/KojfDiscord) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/fw-190-f-8-2-custom-payload-war-thunder-17aea959a7a949c6801a7ea19d43e9b4 |
| `grumman tbm avenger.glb` | Grumman Tbm Avenger — helijah (https://sketchfab.com/helijah) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/grumman-tbm-avenger-4db814ed356a498cabe4badafd06ff6c |
| `ijn carrier.glb` | 小鬼子Japs瑞凤 Leyte1944 ( 战舰世界 ) — 世界战争游戏 World of WarGames (https://sketchfab.com/123112) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/japs-leyte1944-5054abd931554d1d81d0b8a3af77c08c |
| `p47new.glb` | P-47D-28 Thunderbolt (#1 Custom) (War Thunder) — KojfDiscord (https://sketchfab.com/KojfDiscord) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/p-47d-28-thunderbolt-1-custom-war-thunder-1d469251c5994dfd9169f11a97b1b56a |
| `sbd dauntless.glb` | SBD-3 Dauntless (War Thunder) — KojfDiscord (https://sketchfab.com/KojfDiscord) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/sbd-3-dauntless-war-thunder-6c950d0b5ff34bd1b43d713ec7237a59 |
| `sherman_m4a1.glb` | M4A1 (76) W (War Thunder) — KojfDiscord (https://sketchfab.com/KojfDiscord) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/m4a1-76-w-war-thunder-8492cfd6dec94c90ae7d210acf7e58ed |
| `uss_midway.glb` | uss_midway.glb — unknown | unknown | not established |
| `zero.glb` | A6M Zero Low Poly — Waroxed (https://sketchfab.com/Waroxed) | CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/) | https://sketchfab.com/3d-models/a6m-zero-low-poly-38311e82157449448f703b53648614a5 |

### Avenger V5 (Build 320; V4 in Build 319)

`assets/aircraft/avenger-v5.glb` (delivered file SHA-256 33c471a19848d2cd0ebbad3151f6fa7db9b7ba007c141fbda789b8ad02f027e2,
kept unchanged in `assets/aircraft/source/avenger-v5/`; the shipped file is made from it by
`scripts/fix-avenger-v5-wells.cjs` (Build 321: wheel-well patches in the atlas repainted, bent wing-skin normals
around the wells replaced); the Build 319 V4 was e7421ea6…3b7b) was commissioned by the project owner and built with ChatGPT. Its outline follows
"Grumman Tbm Avenger" by helijah (Emmanuel Baranger), CC BY 4.0,
https://sketchfab.com/3d-models/grumman-tbm-avenger-4db814ed356a498cabe4badafd06ff6c — credited on
the game's credits page. Topology, paint, moving parts and markers are new. Since Build 319 the game
loads only this model for the Avenger (V5 from Build 320: closed bay liner, flush curved doors); the helijah GLB and its Build 199 livery left the
repository in Build 324.

Geographic source notices: [okinawa/README.md](okinawa/README.md) and [TERRAIN.md](TERRAIN.md). Offline packaging does not remove database/attribution obligations or resolve exact upstream contributor tracing.


## Me 262 Noel (Build 206)

Runtime: `assets/aircraft/me262-noel.glb`. Independent CC0 base by mgg8 / Aviation Gazetteer; original Noel livery and detailing by Oliver Kurzemann. Native mechanical groups and five animation clips retained. The two Noel names use black Z003 Medium Italic outlines, 0.62 m wide (38% smaller than the original 1 m name). Z003 is from URW Base35, licensed AGPL-3 with the font embedding exception; no font file is needed at runtime. Original supplied model archived under `assets/aircraft/source/me262-noel/original.glb`. Retired root `me262.glb` remains for historical tests only and is excluded from the app payload.

## Ju 87 B-2 — original model (Build 207)

`assets/aircraft/ju87b2-own.glb` is an original procedural exterior model, generated by
`scripts/build-own-ju87.cjs`. All geometry, UVs, camouflage, markings and wear are authored
for this project. No mesh or texture from the supplied War Thunder model is used.
Reference: user-supplied *Betriebsanleitung Ju 87 B-2*, June 1940, exterior overview and
dimensions on PDF pages 11–15. The source SHA-256, pixel measurements and assumptions
are in `scripts/own-aircraft/ju87b2/shape.json`. The source PDF is not redistributed.
Cross sections, airfoil thickness, gull-wing height, interior and small fittings are visual
approximations. S2+AN camouflage/markings are fictional. The game flight model is unchanged.
Six preview clips are embedded; the runtime drives the same named parts directly.
The previous `ju87.glb` left the repository in Build 324. Preview: `ju87-preview.html`.

## Original F4U-1D Corsair — Build 208 (superseded by Build 233, see below)

`assets/aircraft/corsair-f4u1d-own.glb` is generated from independently authored station tables and code in `scripts/build-own-corsair.cjs`. Geometry, UVs, paint and weathering are original project work. No War Thunder geometry, textures or raster artwork are used. The supplied AN 01-45HA-1 manual provides general dimensions and configuration only; its SHA-256 and relevant pages are recorded in `scripts/own-aircraft/corsair/shape.json`. Number 27 and wear are fictional. This is an approximate visual game model. The old F4U-1C file is excluded from the runtime and offline app payload. Other existing assets retain their individual provenance statuses.


## F4U-1D Corsair (v3) — Build 233

`assets/aircraft/corsair-f4u1d-own.glb` is now the Corsair model supplied by the project owner (`Corsair_F4U1D_Review.glb`, root node `nativeAircraft: corsair-f4u1d-original-v3`). It was produced in a separate ChatGPT session; the generator is **not** in this repository, so authorship and rights are **not independently verified**. The file's own metadata claims "new mathematical surfaces and original hand-drawn textures, 2026-10-30"; that is the supplier's statement only. No third-party mesh or texture is declared. The rights review stays open in `app/release/asset-register.*`; the entry is deliberately **not** labelled `project-own`.

The unmodified file is kept in `assets/aircraft/source/corsair-f4u1d-v3/` (SHA-256 `105feec11948106d1bf49e273b3b91bf0f0bbe929de69f4ce7e4c77e458ee4bc`, excluded from the app payload). `node scripts/finalize-corsair-v3.cjs` derives the shipped file from it, byte-for-byte reproducibly (checked in `.github/workflows/build-corsair.yml`). It changes three things only: `TEXCOORD_0` for three textured primitives that had none (glTF validator errors: sliding hood rim, both main gear doors), `userData.groundWheel` on the three tyre meshes, and `Rocket0..7` renumbered to alternate port/starboard. Geometry, textures, materials and the nine clips are untouched. 111,725 triangles, 97 meshes, seven textures of at most 2048 x 1024, glTF validator 0 errors / 0 warnings. About 1 % of the triangles have zero area (present in the supplied file, harmless for rendering).

The earlier generated Build 208-226 model (`scripts/build-own-corsair.cjs`, `scripts/own-aircraft/corsair/`) remains in the repository as history and no longer produces the shipped asset.

## Build 212 aircraft engine sound

Piston sound uses edited recordings by **Fight2FlyPhoto (CC BY 3.0)** and
**craigsmith / USC archive (CC0)**. Full titles, source links, license links,
changes and explicit aircraft substitutions: [audio/engines/CREDITS.md](audio/engines/CREDITS.md).
Exact source/loop hashes and cut intervals: [audio/engines/provenance.json](audio/engines/provenance.json).
P-47, BMW-powered Fw 190 and DB 601-powered Bf 109 recordings replace the rejected
Build 211 tonal synthesis. Other correspondences and limits are recorded in the notice.
Jet/rocket voices remain original procedural audio in `audio/jet-engine.js`.

## Build 213 ground-running radial voices

The P-47 and Fw 190 powered voices now use the already credited Fight2FlyPhoto ground
recordings, with 14.5/12.5 s loops. Avenger/Zero use an adapted BMW 14-cylinder recording;
SBD uses a single R-2800 substitute. These are explicit game approximations, not recordings
of the named R-2600/Sakae/R-1820 engines. Details and exact intervals:
[audio/engines/CREDITS.md](audio/engines/CREDITS.md). No new third-party source added.

## Build 251 — revised Catalina (day and Black Cat paint)

`assets/aircraft/pby5a-own.glb` and `assets/aircraft/pby5a-blackcat-own.glb` were delivered as `Catalina_PBY-5A_Torpedo_Carrier.zip` (generated for the project from numeric geometry and procedural
paint; no third-party mesh or texture). Reference drawings, manuals and museum pages (AN 01-5MA-2 figures 1 and 2, Pima Air & Space Museum, Australian War Memorial NEA0344 for the Black Cat paint,
NHHC aircraft markings, American Heritage Museum, AOPA, Canso Flight Operations Handbook) were used only to compare proportions and appearance; they are listed in the model's own extras and in
`scripts/own-models/pby5a-catalina-v2/README.md`. Published dimensions, reconstructed details, no established tolerance. License status: `project-own`. The Build 246 model is archived in
`assets/aircraft/source/pby5a-v1/`. Details: `PERIOD-MODELS.md`.
