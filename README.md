# Imperium Fractum — Engineering Showcase & Open Browser Demo

![Work-in-Progress Prototype](./assets/media/work-in-progress-prototype.svg)

> **Work-in-Progress Prototype.** This showcase presents Imperium Fractum during active development. All maps, units, animations, recordings, audio, interfaces, and demos are prototype material and may change.

**[Battlefield](#among-the-archers-at-crécy)** · **[Campaign map](#regional-landscapes)** · [Standalone browser sandbox](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#sandbox) · [Unit animation tests](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#animations) · [Listen to the audio evolution](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#soundtrack) · [Open verification tools](#running-locally)

**Imperium Fractum** is an independent historical grand-strategy and real-time medieval warfare game set in 1328, built in **Godot 4.3 (Vulkan Forward+)** with Blender Cycles OPTIX for 3D asset baking. This repository shows how **Grok Build** and several AI models were used to build the game, and how independent verification keeps that output reliable.

> **Scope:** Core game source code, the simulation engine, and the full historical database remain private; this repository contains only public showcase media, a small selection of sample assets and music, and standalone open-source pipeline tooling.

## Among the archers at Crécy

`Work-in-Progress Prototype` · 2 January 2027 · Godot 4.3

**[Drag the divider across the English line](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#battlefield)** · [Watch the shield study](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#shield-study)

The English archers at Crécy used to wear the same helmet and coat all along the line. Five models were in the collection, but the battle renderer drew one shape for all five. You can now pick out a green hood, a white surcoat or a red tunic as you move along the ranks.

| Earlier deployment | Current deployment |
| --- | --- |
| [![Earlier view behind the English archers, with identical red cowls and helmets](assets/media/battlefield/crecy-rear-earlier.webp)](assets/media/battlefield/crecy-rear-earlier.webp) | [![The same camera now shows five different English longbow models](assets/media/battlefield/crecy-rear-current.webp)](assets/media/battlefield/crecy-rear-current.webp) |
| [![One archer repeated in five positions in a studio view](assets/media/battlefield/archers-earlier.webp)](assets/media/battlefield/archers-earlier.webp) | [![The five longbow models side by side on the inspection ground](assets/media/battlefield/archers-current.webp)](assets/media/battlefield/archers-current.webp) |

*The battle views use the same historical scenario, camera and opening moment. The lower pair isolates the five archers for inspection. Open any image to see the full frame.*

<details>
<summary>Count the archers and inspect the other battles</summary>

For the rear view at Crécy, Godot submitted **1,480 English longbow figures** for drawing. The 280 at high detail included 56 of each model. All five shapes also appeared among the 400 at medium detail and 800 at low detail. Godot draws groups together, so these counts include some men outside the frame.

| Poitiers · 1356 | Gascony · Campaign encounter |
| --- | --- |
| [![Archers on the ridge in the historical battle of Poitiers](assets/media/battlefield/poitiers.webp)](assets/media/battlefield/poitiers.webp) | [![Armoured troops, a standard and a baggage train on the field in Gascony](assets/media/battlefield/gascony.webp)](assets/media/battlefield/gascony.webp) |

- **Crécy, from the front** · [Earlier](assets/media/battlefield/crecy-front-earlier.webp) · [Current](assets/media/battlefield/crecy-front-current.webp)
- **Five spearmen** · [Original equipment](assets/media/battlefield/spears-original.webp) · [After the armoury issued coats of plates and pavises](assets/media/battlefield/spears-issued.webp)
- **Raised guard** · [Open the silent film](assets/video/spear-shield-study.mp4) · 720p, 30 seconds. This slow animation study switches shields at 15 seconds.

The art library has 510 appearances across 102 source sets. We checked the five appearances on 106 deployment combinations, including mounted and dismounted troops. Some units share sets, and some designs are held in reserve.

</details>

## Regional landscapes

`Work-in-Progress Prototype` · 1 January 2027 · **G222 remains private. G12 is the official playable map.**

Follow the bridge into Rouen or trace the canals through Venice. At regional zoom the map now uses scaled-down renders of the same streets, woods and fields you see up close.

**[Compare four places in July and January](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#regional-map)** · **[Emden zoom video](./assets/video/emden-regional-zoom.mp4)** (1080p, 20.1 s, silent)

![Rouen in July, with the bridge crossing the river and fields spreading out beyond the city](./assets/media/landscape/rouen-july-regional.webp)

*Rouen · 1 July 1328 · 2,250 m. The campaign interface is provisional. [Open the original view](./assets/media/landscape/rouen-july-original.webp).*

| Venice · Original G222 | Venice · Updated G222 |
|---|---|
| [![Original regional view of Venice and its lagoon in January](./assets/media/landscape/venice-january-original.webp)](./assets/media/landscape/venice-january-original.webp) | [![Updated view showing the canals and rooflines of Venice in January](./assets/media/landscape/venice-january-regional.webp)](./assets/media/landscape/venice-january-regional.webp) |

*Work-in-Progress Prototype · 1 January 1328. Both views use the same save, camera position, 2,250 m span and fog of war.*

<details>
<summary>Open all eight matched pairs at 1920 × 1080</summary>

| Location | 1 July 1328 | 1 January 1328 |
|---|---|---|
| Rouen | [Original](./assets/media/landscape/rouen-july-original.webp) · [Updated](./assets/media/landscape/rouen-july-regional.webp) | [Original](./assets/media/landscape/rouen-january-original.webp) · [Updated](./assets/media/landscape/rouen-january-regional.webp) |
| Emden | [Original](./assets/media/landscape/emden-july-original.webp) · [Updated](./assets/media/landscape/emden-july-regional.webp) | [Original](./assets/media/landscape/emden-january-original.webp) · [Updated](./assets/media/landscape/emden-january-regional.webp) |
| Venice | [Original](./assets/media/landscape/venice-july-original.webp) · [Updated](./assets/media/landscape/venice-july-regional.webp) | [Original](./assets/media/landscape/venice-january-original.webp) · [Updated](./assets/media/landscape/venice-january-regional.webp) |
| Burgos | [Original](./assets/media/landscape/burgos-july-original.webp) · [Updated](./assets/media/landscape/burgos-july-regional.webp) | [Original](./assets/media/landscape/burgos-january-original.webp) · [Updated](./assets/media/landscape/burgos-january-regional.webp) |

</details>

**Map coverage.** The regional layer covers all **1,947 tiles** in four seasons, giving **7,788 images**. That count measures rendering coverage. Historical review of the 1,036 settlement sectors and 7,360 rural grids across 132 cultural regions continues separately.

**Motion.** The [Emden recording](./assets/video/emden-regional-zoom.mp4) pulls back from a 17.75 m view of the market to a 2,250 m view of the river and surrounding farmland. It retains the original timing, including a 131 ms hitch near 14.8 seconds.

In a separate test with recording off, the camera followed the same 11 movements in both versions, including a tile crossing and mid-zoom reversals. The campaign was paused at 1920 × 1080 with a 60 FPS cap on a GeForce RTX 5060 Laptop GPU.

| G222 camera run | Average FPS | 95th percentile frame time | Longest frame | Frames over 50 ms |
|---|---:|---:|---:|---:|
| Original | 56.81 | 24.85 ms | 111.06 ms | 19 |
| Updated | 56.78 | 25.01 ms | 112.15 ms | 17 |

Each run had one frame over 100 ms. These measurements cover camera movement on this machine. A running campaign adds simulation work.

## Design Philosophy

`Work-in-Progress Prototype`

> *Nihil praedictum est. Sua cuique rei causa.*
>
> "Nothing has been foretold. To each thing its own cause."

Imperium Fractum is a 14th-century European grand-strategy and real-time 3D tactical simulation opening on 1 January 1328. Strategic decisions about the treasury, manpower, logistics, and diplomacy, together with 3D tactical battles, feed directly back into one connected world.

1. **Emergence over railroading** — There is no forced historical script and no arbitrary RNG. Outcomes emerge from material, seasonal, and institutional constraints.
2. **Causal and visible** — There are no abstract "magic mana" currencies. Players can trace what caused every number on screen.
3. **Shared physical limits, distinct institutions** — Hereditary courts, civic communes, episcopal sees, and confederations differ through authentic institutions, not arbitrary bonuses tied to faction names. All of them face the same physical and administrative realities.
4. **Real costs instead of arbitrary timers** — Harvest seasons, march distances, debt maturities, and service obligations replace artificial cooldowns.

## Prototype Samples

`Work-in-Progress Prototype`

### In-engine review recordings

`Work-in-Progress Prototype`

Four earlier review captures are embedded on the [live demonstration page](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#youtubeShowcaseSlot).

| Clip | What the recording checks | File |
|---|---|---|
| **Work-in-Progress Prototype**<br>Longbow formation march | Fifteen English longbowmen marching on an inspection ground, used to check appearance variants during movement. 5.0 s. | [assets/video/longbow-formation-review.mp4](./assets/video/longbow-formation-review.mp4) |
| **Work-in-Progress Prototype**<br>Summer map-tour review | Summer camera tour from a map-reconstruction review, showing summer terrain, forests, and fields. Tentative campaign UI is visible. 28.0 s. | [assets/video/summer-map-review.mp4](./assets/video/summer-map-review.mp4) |
| **Work-in-Progress Prototype**<br>Winter map-tour review | Matching winter tour from the same map-reconstruction review, for seasonal ground-cover comparison. Near the beginning and end, an unfinished parchment strip remains along the far right map boundary, and the far-zoom seasonal transition still shows green ground; winter ground cover appears at close zoom. Tentative campaign UI is visible. 28.0 s. | [assets/video/winter-map-review.mp4](./assets/video/winter-map-review.mp4) |
| **Work-in-Progress Prototype**<br>Earlier Emden zoom | Summer camera zoom from the town market out to the surrounding river, fields, and woodland. Tentative campaign UI is visible. 20.2 s. | [assets/video/emden-map-review.mp4](./assets/video/emden-map-review.mp4) |

### Asset QA and units

`Work-in-Progress Prototype`

| Flora QA sheet<br>**Work-in-Progress Prototype** | Regional architecture QA sheet<br>**Work-in-Progress Prototype** |
|---|---|
| ![Flora QA sheet](./assets/media/qa_pack_a_flora.webp) | ![Regional architecture QA sheet](./assets/media/qa_pack_b_regions.webp) |

<p><strong>Work-in-Progress Prototype</strong> — Unit variant captures</p>

<p>
  <img src="./assets/media/unit_lc_knight_mounted.webp" alt="Low Countries mounted knight variants" width="32%">
  <img src="./assets/media/unit_ib_jinete_mounted.webp" alt="Iberian jinete variants" width="32%">
  <img src="./assets/media/unit_sc_schiltron.webp" alt="Scottish schiltron variants" width="32%">
</p>

More captures are in [`assets/media/`](./assets/media/) and the [live gallery](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#gallery).

### Unit and combat animation tests

`Work-in-Progress Prototype`

Section 03 of the [live demonstration page](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#animations) plays four in-engine animation review captures.

| Clip | What it shows | Duration | Resolution |
|---|---|---:|---|
| **Work-in-Progress Prototype**<br>[Mounted rider](./assets/video/cavalry-mounted-review.mp4) | Cavalry close-up of the rider seated on the horse, with a couched lance and a raised sword. Trimmed to the mounted portion. | 6.5 s | 1280×720 |
| **Work-in-Progress Prototype**<br>[Crossbowman](./assets/video/crossbow-closeup-review.mp4) | Close-up review of shoulder carry, kneeling load, level hold, and aim. | 13.8 s | 1280×720 |
| **Work-in-Progress Prototype**<br>[Longsword footwork](./assets/video/longsword-footwork-review.mp4) | Melee animation review shown from the front and in profile. | 19.9 s | 1440×810 |
| **Work-in-Progress Prototype**<br>[Field line](./assets/video/field-line-review.mp4) | Formation review of crossbowmen and spearmen advancing and settling on the line. | 19.3 s | 1280×720 |

The live site also includes a [separate, simplified browser sandbox](./demo/sandbox-1328.js) with a handful of illustrative provinces. **Work-in-Progress Prototype.**

## Architecture and Working Pipeline

`Work-in-Progress Prototype`

```mermaid
flowchart LR
    A[Brief and historical references] --> B[Asset or feature generation]
    B --> C[Static budget and linter gates<br/>gltf_budget_audit.py<br/>no_hardcoded_ids_linter.py]
    C --> D[Cold blind visual QA gate<br/>cold_blind_gate_harness.py]
    D --> E[Human artistic sign-off]
    C -- Fail --> B
    D -- Fail --> B
    E -- Revise --> B
```

The public website is a zero-build static site: HTML, CSS, and ES modules served directly by GitHub Pages. For the game, content is authored or generated outside the engine, checked before integration, rendered in the engine, and reviewed from fresh captures.

1. **Asset and feature generation.** Each task starts from a brief and reference material. Work is split into lanes with separate responsibilities, and parallel agents work in separate branches or worktrees.
2. **Static checks.** Fast Python checks reject models that exceed their budgets and code that reintroduces hardcoded identifiers.
3. **Independent review.** A reviewer that did not produce the work starts with a fresh context, reruns the checks, and inspects actual in-engine renders.
4. **Human sign-off.** The project owner makes the final artistic decision. Failed work goes back for revision.

## Engineering Case Studies

`Work-in-Progress Prototype`

### 1. Preventing silent regressions and hardcoded drift

`Work-in-Progress Prototype`

Repeated AI-assisted edits can introduce special cases for a single named entity. Those special cases are easy to miss in review and slowly make general logic inconsistent.

[`no_hardcoded_ids_linter.py`](./open-tooling/no_hardcoded_ids_linter.py) turns this into a repeatable check. It reads a caller-supplied JSON list of entity identifiers, ignores line comments, and matches string literals case-insensitively in `.gd`, `.js`, and `.py` files. Every match is reported with its file and line number, and any match makes the process exit with a nonzero status. Entities therefore stay in external data rather than spreading through the code. The script's `--self-test` confirms that an identifier inside a comment is ignored and that the same identifier used as a string literal is detected.

### 2. Keeping 3D assets within real-time budgets

`Work-in-Progress Prototype`

A strategy map moves from a continent-wide view to a close-up diorama, so detailed source meshes cannot be used unchanged. Source models are refined and baked in Blender Cycles OPTIX, then exported to compact binary glTF.

- **Automated budget gate:** [`gltf_budget_audit.py`](./open-tooling/gltf_budget_audit.py) parses the GLB header, JSON chunk, and referenced vertex data using only the Python standard library. It rejects models above a per-file triangle limit, bundles above a total file-size limit, and models whose base is not close to ground level, checking only vertices referenced by each indexed primitive (or all POSITION vertices for non-indexed primitives), so props can sit directly on the map without a plinth. It also reports the number of embedded images. Texture compression, memory use, and mesh closure are handled by the wider art pipeline and inspected on the QA sheets.
- **Level of detail:** Vegetation uses three representations: detailed branch cards up close, pre-rendered impostors at mid distance, and a painted canopy from far away. Comparing them side by side makes visible jumps between levels easier to catch.
- **Animation baking:** Many units move at once in battle. Their animation is baked ahead of time into vertex animation textures (VAT), which lets the GPU draw many instances while reading precomputed vertex positions instead of recalculating every animation on the CPU.

### 3. Removing self-grading bias from AI-assisted graphics

`Work-in-Progress Prototype`

A model that generated a scene may judge its own result against what it intended to make. To separate those roles, an independent reviewer starts in a clean session without the author's conversation history.

[`cold_blind_gate_harness.py`](./open-tooling/cold_blind_gate_harness.py) is the automation for that review. It records the current Git commit and working-tree status, runs the requested checks, and fails if a check fails or if the commit or working tree changed during the audit. Its JSON receipt ties the results and timings to a specific commit. The reviewer combines these automated results with a visual inspection of fresh Vulkan captures taken from the same camera, such as matched-camera captures of the same view.

### 4. Building with Grok Build and multi-agent verification

`Work-in-Progress Prototype`

In the early build phase of Imperium Fractum, Grok Build was the primary development workhorse. A standing compute-routing note from 20 October 2026 puts Grok Build on the PC first for coding and pull-request verification, and keeps authors from verifying their own work.

Two recorded examples:

1. **Nightly-audit port fixes, 4 October 2026.** The problem was a set of defects found by the 4 October nightly audit in the JavaScript campaign port, including a host-strength ledger error and a missing levy-raise path that crashed the seed harness. The pull request records that each finding was reviewed read-only before Grok Build implemented it, with one commit per fix and a check script that failed on the old code and passed after. Recorded results include the ledger-strength check moving from 2 failures to 3/3 passing, the battle-wounded check moving from 6 failures to 11/11 passing, and the 20-seed harness, which had crashed on the base, completing with invariants passing.
2. **Battle-flow build, October 2026.** The problem was to add a multi-step battle-flow change without changing the default game path. The pull request records that it was built with Grok Build on the PC, behind a flag that stayed off by default. A later blind verification round recorded PASS_WITH_NOTES: the battle-flow check reported zero failures, the smoke test passed, and with the flag off the compared battle result matched the base revision.

Separate verification roles rerun tests and inspect results. The rules are the same regardless of which model is used: authors do not verify their own work, tests are not weakened to make a change pass, and acceptance depends on evidence from the running game. The three Python tools in [`open-tooling/`](./open-tooling/) package these generic checks so they can be reused without the private game code.

## Multi-Model Generation Methodology

`Work-in-Progress Prototype`

Roles changed over the course of development, but the principle stayed the same: distribute production across specialized tools and give review to a different model or a fresh session.

| Tool | Role in the project |
|---|---|
| **Google Antigravity** | Gemini-based agents generated and refined map, vegetation, and unit content in parallel worktrees, and also served as independent reviewers and music listeners. |
| **Astra (Codex)** | Coordinated later map-development work, generated and edited concept imagery, and performed independent verification of animations and integration. For music, it acted as a second listening reviewer. |
| **Claude** | Coordinated production across parallel workstreams, checked historical plausibility, and performed fresh-context visual reviews of the map captures and unit art shown here. Claude also organized the later generative music experiments. |
| **Grok Build** | Primary development workhorse in the early build phase: PC coding lane, including the 4 October 2026 nightly-audit port fixes and the later October battle-flow build. |

For 3D content, the general flow is to gather historical references, prepare concept images, generate or model the geometry, refine and bake it in Blender, and then capture the result in Godot. A representative asset is taken through the whole chain before the same process is applied to a larger batch. If a reviewer finds a problem, the next revision is checked against the actual corrected result.

<a id="music-generation-methodology"></a>
<a id="audio-and-historical-phonetic-evolution-1-november--15-december"></a>

## Audio & Phonetic Evolution

`Work-in-Progress Prototype`

These comparison samples trace the music from 1 November to 15 December 2026. Listen in the browser on the [live showcase](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#soundtrack). None of these clips is presented as the final soundtrack, and the later sung candidates were not recorded as a wholesale replacement for the November procedural tracks still in the game.

| Stage | Clip | Length | What to listen for |
|---|---|---|---|
| **Work-in-Progress Prototype**<br>1. Nov 7 — Procedural baseline | [MP3](./assets/audio/evolution/01_early_peace_loop_7nov.mp3) | 0:12 | Rough **before** clip: a short mono procedural peace loop synthesized in Python with NumPy and SciPy from the built-in `ars_nova_baseline_v1` profile. An early prototype, not the final soundtrack. |
| **Work-in-Progress Prototype**<br>2. Dec 11–12 — Lyria phonetic failure | [MP3](./assets/audio/evolution/02_lyria_english_failed_pronunciation.mp3) | 2:00 | Lyria 3.5 take `E1_1`. The instruments sound like period instruments, but the Middle English lyrics are sung with modern vowels. Blind pronunciation check: **0/8** target words. |
| **Work-in-Progress Prototype**<br>3. Dec 12 — Flemish-carrier respelling | [MP3](./assets/audio/evolution/03_flemish_carrier_english_keeper.mp3) | 2:02 | Take `NLc_2`. The same Middle English lyrics were respelled using Flemish/Dutch orthography, while the original text was kept for display. Blind pronunciation check: **7/8** target words. |
| **Work-in-Progress Prototype**<br>4. Dec 13–15 — Mastered title candidate | [MP3](./assets/audio/evolution/04_title_mastered.mp3) | 0:49 | `title_v1`, edited and mastered from a clean passage of a hybrid Latin take with a covered, straight-tone medieval vocal and period instruments. |

### Development timeline

`Work-in-Progress Prototype`

| When | What was produced | What the listening found |
|---|---|---|
| 1 November | Runtime battlefield cues, synthesized in memory. Sound effects, not music. | The game still had almost no soundtrack. |
| 7 November | Three short 16-bit mono 22,050 Hz WAV loops from the built-in `ars_nova_baseline_v1` profile, synthesized in Python with NumPy and SciPy. | Rough prototype loops. The generator could request score parameters from Gemini, but this saved profile was its built-in default. |
| 8 November | A separate shortlist of existing CC0 tracks. | Not a generated score, and not a listening-approved final. |
| 20 November | Four longer 44.1 kHz stereo procedural tracks with modeled instruments, modal polyphony, timing variations, and hall reverb. | These cleared a demo bar, but a later blind machine listener described them as MIDI-like and called the peace loop point jarring. These full-length tracks are not included in this showcase. |
| 11 December | Six Lyria tracks from one-sentence prompts. | Pleasant, but historically wrong: modern flute and harpsichord, a film-score opening, late-Renaissance or Baroque colour, and one wrong scale. |
| 11–12 December | Researched prompts, then newly written period-language lyrics. Existing medieval poems were refused by the recitation filter. | Most instrumental attempts still came back Baroque, modern, or cinematic. One Middle High German sung take scored well; repeating the same prompt failed, so several takes were screened blind. |
| 12 December | Cross-language phonetic carrier spellings. | Lyria followed spelling more than pronunciation instructions. Middle English had been sung with modern, post-Great Vowel Shift vowels. |
| 12–13 December | Covered straight-tone voice, solo-singer framing, hybrid carrier spellings, blind review, and mastered title candidates. | A previously approved Old French take was later heard as too modern and withdrawn. Automated reviews rejected 20 of 23 clips, including both human keepers, so machine listeners were made advisory. |
| 13–15 December | Further regional takes, then local score-locked harp and recorder performances. | Text prompts invented melodies. Score-locked rendering produced 56 pieces across 28 categories, two timbres each. Remaining unfinished drafts were put on hold on 15 December. |

### Generative vocal workflow

`Work-in-Progress Prototype`

Claude coordinated the sung-music experiments with **Google Lyria 3.5**, aiming for regionally distinct music. After the historically inaccurate first pilot, the workflow became:

1. Research the region, period, language, and instrumentation, and write new lyrics in a period language.
2. Adapt the spelling of those lyrics so the music model would pronounce them closer to the historical target, while keeping the original text for display.
3. Generate several takes per prompt and discard any with modern instruments, unintended extra voices, or narration-like delivery.
4. Run pronunciation checks, then have **Antigravity** and **Astra** listen independently to neutrally labeled audio.
5. Make the final decision by human listening, and master only approved takes for the game.

### Phonetic carriers

`Work-in-Progress Prototype`

An English-letter respelling improved some target words, but *bright* and *night* stayed only half right. The later proposal was to spell Middle English the way a Dutch or Flemish reader would pronounce it, because that spelling still carries sounds English lost in the Great Vowel Shift.

Blind scoring of eight target words, by two listeners:

| Spelling | Take 1 | Take 2 |
|---|---:|---:|
| Original English take | 0/8 | — |
| English-letter respelling, covered voice | 3/8 | 4/8 |
| Netherlands Dutch spelling | 3/8 | 4/8 |
| Flemish spelling | 6/8 | 7/8 |
| German spelling | 7/8 | 6/8 |

The Flemish take 2 was kept as the English template. Hybrid carriers were used later, including a Flemish base with German `ü` and German `g` for a Latin text. A solo documentary framing helped some Latin chant and caused narration or extra voices elsewhere, so the instruction became one singer alone. The voice target was a straight-tone, covered chant voice, without modern vibrato or operatic delivery.

## 3D Asset Generation, Repair, and Baking Pipeline

`Work-in-Progress Prototype`

The unit and map-asset path is a chain of generation, repair, baking, and inspection. A delivered file is not treated as visually approved.

```mermaid
flowchart LR
  A[Historical reference and concept image] --> B[3D mesh generation]
  B --> C[Geometry and anatomy repair]
  C --> D[Multi-angle close-up inspection]
  D --> E[Blender bake, LOD, and VAT]
  E --> F[Budget audit and QA sheets]
  F --> G[Godot capture]
  D -->|defect remains| C
```

**Generation.** Historical reference and concept images come first. Mesh generation then produces the model. The recorded unit path is concept image, then 3D generation, then Blender refinement. The art library contains 102 source sets and 510 appearances. Shared kits and reserve sets are included. Regional strategy-map kits are shown on the QA sheets already published here, including 21 regional town and farmstead kits.

**Repair.** December animation work found defects that only show up in close inspection: a crossbow wrist facing the wrong direction, a forearm that needed to move forward, broken wrists and elbows, joints twisted past a possible range, and guards that intersected the chest. Corrections were checked again on the rendered pose. A helmet comparison in the repair set shows the same kind of before-and-after close-up review. Delivery checks also separated structural validity from visual approval: a delivered mesh could be complete as a file and still fail on faceting, gaps, detached foliage, or coarse detail.

**Baking and budgets.** Animation for the battle units is baked into vertex animation textures, with LOD meshes, so many instances can read precomputed poses. The documented VAT2 bake covers 102 units, 20 clips and 348 frames, plus lighter map-scale animation sets. [`gltf_budget_audit.py`](./open-tooling/gltf_budget_audit.py) checks triangle count, file size, and ground origin. It does not itself certify watertightness or texture memory; those are reviewed separately, including on the QA contact sheets.

### 3D Motion-Correction & Biomechanical Animation Loop

`Work-in-Progress Prototype`

In December 2026, combat animations were revised through short cycles grounded in Fiore's fencing treatise and historical European martial arts.

1. **Generate.** Build an initial 3D pose or animation for shield-and-spear, archer, and crossbow units.
2. **Critique.** Check joint orientation, reach, and contact between the body and its equipment, including from another camera angle. One crossbow pose had the wrist facing the wrong direction. A forearm correction first asked for a slight forward move, then specified 20 cm forward for the right forearm. Other reviews found wrists and elbows twisted beyond a possible range, and guards that hit the chest. When a resting pose looked wrong at first, a second angle showed that the crossbow did touch the shoulder, so only the hand positions changed.
3. **Correct and bake.** Apply a targeted correction to the rig or animation in Blender, re-render, and inspect the corrected motion from several angles. Repeat until the motion is physically plausible, then bake the approved animation into runtime vertex animation textures (VAT2, 20 clips and 348 frames).

A single view can make contact look wrong or hide an impossible joint. Checking several views before baking keeps a local error from being repeated across every baked frame and every unit that uses the animation.

## Evaluation Findings from Production-Scale Work

`Work-in-Progress Prototype`

The same habits show up in map, model, and music work.

- **Blind comparison.** Map changes were judged on matched gameplay cameras. Music takes were judged under neutral labels. A repeated prompt could score well once and fail the next time, so one success was not treated as a stable method.
- **Human and machine listeners disagree.** Automated music review rejected 20 of 23 clips, including both takes kept by ear. Those machine reviews were demoted to advisory. An outside visual opinion could name a map problem, but it could not prove that a later edit had fixed it.
- **Rules need a source.** On the map, a two-attempt limit written for one round was later applied across earlier rounds and blocked land from a new reconstruction. The correction separated a direct directive, historical evidence, an engineering assumption, and a temporary constraint. A rule written into a handover or a script was not treated as proof of the original decision.
- **Scale changes the method.** Settlement-by-settlement map repair did not cover the world. The later plan used 1,036 settlement sectors and 7,360 rural grids. The unit pipeline was organized around 102 source sets and 510 variants. The later music collector held 1,085 audio files. Small pilots were measured before a wider batch: one four-region land pilot redistributed about 0.13% of the analysed land.

## Verification Engineering & Anti-Hallucination Guardrails

`Work-in-Progress Prototype`

Generated content can look plausible and still break a saved campaign, introduce a later institution into 1328, or change the outcome of the simulation. The checks themselves are also audited, because a green exit code can hide a skip.

### Headless Verification & Anti-Skip Auditing

`Work-in-Progress Prototype`

The main verification directory holds 539 GDScript files for headless Godot checks and their supporting harnesses. Save-roundtrip checks reload a campaign saved mid-siege, including older save formats. Separate interface audits trace each displayed number back to the simulation value behind it, while skip, allowlist, and waiver audits classify exceptions and record a reason for each. Known bugs were tracked in an explicit allowlist until they were fixed; agents may not edit checks or fixtures to turn a failure into a pass.

### Executable Anti-Hallucination & Anachronism Guardrails

`Work-in-Progress Prototype`

Fifty-one Python test files and standalone audit scripts turn historical constraints into executable checks. Tests prevent a crown ruler or castles from being added to a non-monarchical commune, and date gates keep later political factions out of the 1328 opening. Other audits report missing financial evidence and stop placeholders from being silently recorded as sourced facts; schema and succession checks verify that each polity's rulers and heirs agree across its records.

### Causal Lever Checks & AI Parity Sweeps

`Work-in-Progress Prototype`

Controlled comparisons change conditions and observe the result: two otherwise matched battles with commanders of different temperaments, or a recruiting test in which an AI court without an army raises one when it must respond to a threat. The same recruiting test checks that a court without the required war situation raises no army and keeps its treasury unchanged. AI validity checks confirm that computer-controlled courts can choose only actions available to them. A behavioural sweep runs 20 seeded campaigns by default and measures frequencies and invariants rather than requiring the same historical events to recur.

### Long-Horizon Hybrid Codebase

`Work-in-Progress Prototype`

Multiple agents have worked across a hybrid C++ GDExtension (godot-cpp) and Godot 4.3 codebase through 552 pull requests, 461 of them merged. The current main branch contains 237 runtime GDScript files and six shaders, alongside 317 pipeline and audit scripts and the headless verification suite. Continuous integration compiles the scripts, compares the Godot simulation against a reference implementation, and runs the headless checks in eight parallel shards with isolated user data for each worker.

## Map-Making Methodology Evolution & Visual Progression

`Work-in-Progress Prototype`

The campaign map was rebuilt across several conversations from late December 2026 into 1 January 2027. The useful change was not a single art pass. It was a change in how the work was specified, reviewed, and scaled. The official playable edition stayed G12 throughout. Later candidates, including G80 and the sector builds that followed it, remained private experiments until a personal artistic decision.

### What went wrong, and what replaced it

`Work-in-Progress Prototype`

**Cartoon scale, then a fixed visual target.** On 25 December the map still read as cartoonish. The request was a small realistic sample, with farmland obvious around towns, productive riverbanks rather than woods, and town size tied to population. Overnight the style drifted back toward the old look. By 26 December the requirement was that the map be the approved G version, because scale and detail were still far off. Three approved G renders became the standing visual reference, and they had to be looked at again after context compression.

**Old proportions kept pulling the work back.** Side conversations on 26 December found that prompts still anchored generation to the previous spatial limits, and that a long thread lost the newer intent. The correction was to rebuild the map from the G target, then reconnect game mechanics, and to open a fresh persistent thread with a short handoff instead of continuing inside a saturated one.

**Settlement-by-settlement work did not scale.** From 26 to 30 December the environment-art thread gated expansion on reconstructing two cities to the approved G quality, with matched-camera renders, before a full-map rollout. Problems that kept returning were missing minor settlements, vegetation that looked soft and decorative, surfaces that looked illustrated rather than material, forests returning where farmland should dominate, and iteration that stayed on one settlement. On 29 December the instruction was to stop that one-by-one approach: inventory treatments that had already been verified, and apply each one in batches to every compatible settlement, with vegetation, agriculture, masonry, and architecture in parallel. A handover written at the 30 December stop records that this inventory-and-batch step was not completed. The same handover records that Caen changed by about 0.4% of pixels between two candidate editions, and Vilvoorde by about 0.06%, while houses, streets, and fields stayed essentially the same. A small pixel difference was not treated as evidence that the historical layout was close.

**Review loops were separated from acceptance.** External visual opinions could point at a problem. They could not prove that a later edit had fixed it. By 30 December the clean G80 thread dropped third-party critique loops. Historical acceptance was limited to two surveys: an urban building survey and a rural land-use survey. Comparisons had to be matched gameplay cameras, and the expected result was a visible change of layout or land cover, not a pixel tweak. Jack kept final artistic acceptance.

**Side chat diagnosed; the main thread built.** A side conversation of the G80 thread, from 30 December to 1 January, was used to inspect scope, context deterioration, and whether villages and farmland were actually moving. It did not replace construction. When a diagnosis was accepted, a prompt was sent to the main thread. Jack also separated research from construction: one conversation finished the sector research and checklist; the next was only for construction and supervision.

**From artisans to systems.** On 31 December the remaining gap was stated directly: cities and small settlements were largely done, and the unfinished work was farmland and countryside. The method had to be reusable systems, not a sequence of individually authored places. Jack proposed sectors around settlements, and grids for land without a settlement. The construction brief that followed counted 1,036 settlement sectors and 7,360 rural grid sectors, grouped under 132 cultural regions. It also said not to build those sectors one by one.

**The four-region pilot showed how little land had moved.** The previous four-region agricultural pilot analysed about 71 km² of scene land and redistributed 92,992 m², about 0.13%. The construction brief treated that as too small to resolve the historical land-use gaps, and required later proposals to report discrepancy against the survey ranges, not just whether a generator had run. A side-chat check on 1 January, reading the installed G214 land records, found the four pilots had redistributed 268,224 m², about 0.378%, roughly 2.9 times the earlier pilot, while several regional gaps were still largely unchanged. Area moved is not the same thing as a historically correct landscape, and the side chat said it had not judged the matched-camera pictures in that check.

**Revision caps had been widened by the implementation.** The standing rule limited each sample to two artwork revisions and two implementation attempts during a round. The implementation also counted earlier rounds, so land that had been touched before could be excluded from a new reconstruction. In one Baltic woodland assessment, both candidate classes were fully blocked by that count. Jack's objection was that these rules had been generated by the system itself. The correction written afterwards split rule sources into four kinds:

- **Jack Directive** — a decision Jack actually made, which needs a traceable original instruction.
- **Historical Evidence** — support from the two approved surveys.
- **Engineering Assumption** — a method chosen by the system, which can be reconsidered.
- **Temporary Constraint** — a limit for one round, with a stated end.

A document, prompt, or code constant was not treated as proof that Jack had ordered the rule. Previous attempts stayed recorded, but they were not allowed to disqualify land from the newly authorised agricultural round. Counters inside that round still could not be reset by renaming a candidate or restarting a conversation.

**3D feedback latency was noted, then deferred.** On 30 December a pasted note described a 3D loop whose wait fell from about 650 ms to about 11–16 ms by keeping the editor open, rebuilding only the changed part, and returning measurements before pictures. The side chat judged it useful, and asked for a skill file, but the decision was to implement it after the current iteration. Later standing notes kept that fast-feedback workflow deferred, and kept priority on substantial landscape change.

**Persistent threads lose the reason behind a decision.** After repeated compression, the long-running thread stopped carrying out the current request. The working response was a short checkpoint: current instructions, protected editions, revision counters, open discrepancies, and what this round must not restart. The preferred production shape was one directing agent plus Python for deterministic batch work, rather than a large set of agents whose coordination cost exceeded the output.

**Status at the pauses.** On 30 December at 13:20 HKT, map work was halted and G12 remained official. On 31 December at 16:29 UTC, map work was paused again. On 1 January the sector thread was told to hold. None of the later candidates replaced the official playable map.

**From the Emden test to the whole map.** At a distance, the first Emden experiment drew rows of similar roofs and lost the shape of the woods. The next version scaled down the actual close-up scene. To reduce repeating bands of fog, we rendered the first 616 tiles again and added the remaining 1,331. Each tile counts once. The camera checks covered 14 views in July and again in January, giving 28 matched pairs. The [regional comparison](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#regional-map) shows eight of them across Rouen, Emden, Venice and Burgos. Some fields east of Rouen still change brightness as the view shifts.

### Visual progression

`Work-in-Progress Prototype`

These captures are labeled by what the files actually are. No early capture could be tied to a Kimi session, so none is labeled as Kimi work. The two captures below are from the subsequent sector reconstruction on 1 January 2027, at different locations and zoom levels. The last frame is the latest candidate, G222; it is not a claim that the sector reconstruction is finished.

| Stage | Image | What it shows |
|---|---|---|
| Early political campaign map | Not shown | A 3D campaign overview from the 1 October 2026 baseline. Provinces are flat colour regions with city labels. It is not a Kimi capture. |
| Before the realistic rebuild | Not shown | The earlier Paris view, with simple spherical tree clusters and little readable farmland. This is the intermediate map that still looked stylised. |
| Approved G visual target | Not shown | One of the approved G reference views: a walled river city, bridge, quay, and cultivated fields. It is a target image, not a later candidate build. |
| Later Paris with fields | Not shown | The later Paris diorama, with field parcels and denser towns. It is not labeled as a G80 or sector-build capture. |
| G80 candidate, Caen | Not shown | A 29 December 2026 gameplay capture of the G80 candidate at Caen, including the in-game interface. The 30 December handover found that G80 had not visibly rebuilt this town's layout or ground cover. |
| **Work-in-Progress Prototype**<br>G221 candidate, Monmouth | [Monmouth G221](./assets/media/map_g221_monmouth.webp) | A 1 January 2027 summer gameplay capture of a village, woodland, and river in the Welsh Marches. The campaign interface is tentative. |
| **Work-in-Progress Prototype**<br>G222 candidate, Worcester | [Worcester G222](./assets/media/map_g222_worcester.webp) | A 1 January 2027 summer gameplay capture from the latest candidate, showing farm buildings, trees, and livestock. The campaign interface is tentative. |

| G221 candidate at Monmouth<br>**Work-in-Progress Prototype** | Latest candidate: G222 at Worcester<br>**Work-in-Progress Prototype** |
|---|---|
| ![G221 summer gameplay capture of Monmouth](./assets/media/map_g221_monmouth.webp) | ![G222 summer gameplay capture of Worcester](./assets/media/map_g222_worcester.webp) |

## Strategy Map Captures

`Work-in-Progress Prototype`

Captures from the 1 January 2027 map reconstruction. Each caption names the build in which the image was captured. G12 remains the official playable map, and the campaign interface visible in these captures is tentative.

| Verdun, Metz · G221 · Summer<br>**Work-in-Progress Prototype** | Agramunt, Catalonia · G221 · Summer<br>**Work-in-Progress Prototype** |
|---|---|
| ![Walled town of Verdun beside a river, with surrounding fields and trees](./assets/media/map_g221_verdun.webp) | ![Walled settlement of Agramunt surrounded by ochre fields, woodland, and a river](./assets/media/map_g221_agramunt.webp) |

| Semur, Burgundy · G221 · Summer<br>**Work-in-Progress Prototype** | Monmouth, Welsh Marches · G221 · Summer<br>**Work-in-Progress Prototype** |
|---|---|
| ![Village near Semur among curved strips of cultivated fields and scattered trees](./assets/media/map_g221_semur.webp) | ![Village at Monmouth beside dense woodland and a river crossed by a footbridge](./assets/media/map_g221_monmouth.webp) |

| Cherbourg, Lower Normandy · G221 · Summer<br>**Work-in-Progress Prototype** | Bergerac, Gascony · G221 · Summer<br>**Work-in-Progress Prototype** |
|---|---|
| ![Wooded coastal peninsula near Cherbourg with cultivated fields along its edges](./assets/media/map_g221_cherbourg.webp) | ![Pastures and streams near Bergerac, with a village and grazing livestock](./assets/media/map_g221_bergerac.webp) |

| Saverne, Alsace · G218 · Summer<br>**Work-in-Progress Prototype** | Gloucester, English Midlands · G222 · Summer<br>**Work-in-Progress Prototype** |
|---|---|
| ![Walled town of Saverne beside a river, with woodland and fields to the west](./assets/media/map_g218_saverne.webp) | ![River winding through pastures, field strips, and woodland near Gloucester](./assets/media/map_g222_gloucester.webp) |

| Campaign map in winter · G222 · Winter<br>**Work-in-Progress Prototype** | Worcester, English Midlands · G222 · Summer<br>**Work-in-Progress Prototype** |
|---|---|
| ![Snow-covered ground with bare deciduous trees and scattered evergreens, from the winter map tour](./assets/media/map_g222_winter.webp) | ![Farm buildings, trees, and grazing livestock near Worcester](./assets/media/map_g222_worcester.webp) |

## Recorded In-Engine Results

`Work-in-Progress Prototype`

These results were recorded for the December 2026 captures in this showcase:

- **Earlier six-zoom test.** On an RTX 5060 Laptop GPU, the Vulkan map recorded an 11.04 ms pooled median across six zoom levels and 7.50 ms at the closest diorama zoom.
- **Scale:** The unit pipeline produced 510 variants across 102 source sets. The forest LOD approach supports roughly 18,000 trees on the strategy map.

## Repository Contents

| Path | Contents |
|---|---|
| [`index.html`](./index.html), [`styles.css`](./styles.css), [`app.js`](./app.js) | Static showcase site with video recordings, filterable gallery, lightbox, and audio players |
| [`demo/`](./demo/) | Standalone browser sandbox |
| [`assets/`](./assets/) | Compressed WebP renders, animation review clips, and four audio evolution comparison clips |
| [`open-tooling/`](./open-tooling/) | Standalone Python verification tools |
| [`site-config.js`](./site-config.js) | Optional links for a showcase video and X profile |

## Running Locally

Serve the site with any local HTTP server; ES modules require HTTP rather than `file://`.

```bash
python -m http.server 8080
# Open http://localhost:8080
```

Run the verification tools with Python 3 (no third-party packages required):

```bash
python open-tooling/gltf_budget_audit.py --self-test
python open-tooling/no_hardcoded_ids_linter.py --self-test
python open-tooling/no_hardcoded_ids_linter.py --ids entities.json --scan src/

python open-tooling/cold_blind_gate_harness.py --repo . \
  --check "python open-tooling/gltf_budget_audit.py --self-test" \
  --check "python open-tooling/no_hardcoded_ids_linter.py --self-test"
```

In the entity-linter command, `entities.json` is your own JSON list of identifier strings and `src/` is your own source directory.

## License

- Showcase HTML/CSS/JS code, the standalone browser sandbox, and all scripts under `open-tooling/` are released under the **MIT License** ([`LICENSE`](./LICENSE)).
- Curated game renders under `assets/media/`, animation review clips under `assets/video/`, and music under `assets/audio/` are copyright Imperium Fractum (@nullisecundusinoriente) and are provided for non-commercial showcase and portfolio inspection.

---

**Work-in-Progress Prototype** — Imperium Fractum and all showcase media are still in development.
