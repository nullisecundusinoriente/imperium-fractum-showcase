# Imperium Fractum — Engineering Showcase & Open Browser Demo

**▶ [Open the live interactive demo](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/)** · [WebGL 3D turntable](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#turntable) · [Listen to the soundtrack](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#soundtrack) · [Open verification tools](#running-locally)

**Imperium Fractum** is an independent historical grand-strategy and real-time medieval warfare game set in 1328, built in **Godot 4.3 (Vulkan Forward+)** with Blender Cycles OPTIX for 3D asset baking. This repository shows how **Grok Build** and several AI models were used to build the game, and how independent verification keeps that output reliable.

> **Scope:** Core game source code, the simulation engine, and the full historical database remain private; this repository contains only public showcase media, a small selection of sample assets and music, and standalone open-source pipeline tooling.

![Europe overview of the 3D strategy map](./assets/media/01_europe_overview.webp)

## Design Philosophy

> *Nihil praedictum est. Sua cuique rei causa.*
>
> "Nothing has been foretold. To each thing its own cause."

Imperium Fractum is a 14th-century European grand-strategy and real-time 3D tactical simulation opening on 1 January 1328. Strategic decisions about the treasury, manpower, logistics, and diplomacy, together with 3D tactical battles, feed directly back into one connected world.

1. **Emergence over railroading** — There is no forced historical script and no arbitrary RNG. Outcomes emerge from material, seasonal, and institutional constraints.
2. **Causal and visible** — There are no abstract "magic mana" currencies. Players can trace what caused every number on screen.
3. **Shared physical limits, distinct institutions** — Hereditary courts, civic communes, episcopal sees, and confederations differ through authentic institutions, not arbitrary bonuses tied to faction names. All of them face the same physical and administrative realities.
4. **Real costs instead of arbitrary timers** — Harvest seasons, march distances, debt maturities, and service obligations replace artificial cooldowns.

## Finished Samples

### Paris diorama — before and after

Both Vulkan captures use the same camera position. The earlier version used simple spherical tree clusters; the revised version replaced them with textured foliage, visible farmland, and more detailed walled towns. The live demo has an interactive comparison slider.

| Before | After |
|---|---|
| ![Paris before: baseline Vulkan capture](./assets/media/paris_before_ortho7.webp) | ![Paris after: independently verified Vulkan capture](./assets/media/paris_after_ortho7.webp) |

### In-engine review recordings

Three review captures are embedded on the [live demonstration page](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#youtubeShowcaseSlot).

| Clip | What the recording checks | File |
|---|---|---|
| Longbow formation march | Fifteen English longbowmen marching on an inspection ground, used to check appearance variants during movement. 5.0 s. | [assets/video/longbow-formation-review.mp4](./assets/video/longbow-formation-review.mp4) |
| Summer map-tour review | Summer camera tour from a map-reconstruction review, from the political map into terrain. Tentative campaign UI is visible. 38.4 s. | [assets/video/summer-map-review.mp4](./assets/video/summer-map-review.mp4) |
| Winter map-tour review | Matching winter tour from the same map-reconstruction review, for seasonal ground-cover comparison. Tentative campaign UI is visible. 38.3 s. | [assets/video/winter-map-review.mp4](./assets/video/winter-map-review.mp4) |

### Asset QA and units

| Flora QA sheet | Regional architecture QA sheet |
|---|---|
| ![Flora QA sheet](./assets/media/qa_pack_a_flora.webp) | ![Regional architecture QA sheet](./assets/media/qa_pack_b_regions.webp) |
| ![Traffic QA sheet](./assets/media/qa_pack_c1_traffic.webp) | ![Siege asset QA sheet](./assets/media/qa_pack_c2_siege.webp) |

<p>
  <img src="./assets/media/unit_lc_knight_mounted.webp" alt="Low Countries mounted knight variants" width="32%">
  <img src="./assets/media/unit_ib_jinete_mounted.webp" alt="Iberian jinete variants" width="32%">
  <img src="./assets/media/unit_sc_schiltron.webp" alt="Scottish schiltron variants" width="32%">
</p>

More captures are in [`assets/media/`](./assets/media/) and the [live gallery](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#gallery).

### Interactive 3D models

The [WebGL turntable](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#turntable) ([`demo/turntable-3d.js`](./demo/turntable-3d.js)) loads lazily with Three.js and lets you orbit six watertight, plinth-free strategy-map models or inspect their wireframes. Together the six files are **785 KiB**.

| Model | Triangles |
|---|---:|
| [Gothic cathedral spire](./assets/models/cathedral_gothic_spire_lod0.glb) | 1,119 |
| [Mediterranean lateen *Cocha*](./assets/models/med_roundship_cocha_lod0.glb) | 408 |
| [Northern clinker cog](./assets/models/medieval_cog_ship_3d_lod0.glb) | 412 |
| [Counterweight trebuchet](./assets/models/siege_trebuchet_medieval_lod0.glb) | 504 |
| [Merchant carriage](./assets/models/merchant_carriage_lod0.glb) | 318 |
| [River barge](./assets/models/river_barge_lod0.glb) | 210 |

The live site also includes a [separate, simplified browser sandbox](./demo/sandbox-1328.js) with a handful of illustrative provinces.

### Soundtrack samples

Listen in the browser on the [live soundtrack page](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#soundtrack). These are the complete in-game procedural tracks, converted to MP3 for the web (6.8 MB total).

| Track | Mood | Length |
|---|---|---|
| [Peace in France](./assets/audio/ambient_peace_valois.mp3) | Courtly Dorian and Mixolydian music with lute, harp, vielle, and flute | 2:30 |
| [Winter Crisis](./assets/audio/ambient_crisis_plague.mp3) | Slow Phrygian lament with drone, bell, wooden flute, and bowed strings | 2:09 |
| [War Drums](./assets/audio/ambient_war_drums.mp3) | Martial campaign music | 2:17 |
| [Tactical Battle](./assets/audio/battle_tactical_clash.mp3) | Battlefield score | 2:27 |

## Architecture and Working Pipeline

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

### 1. Preventing silent regressions and hardcoded drift

Repeated AI-assisted edits can introduce special cases for a single named entity. Those special cases are easy to miss in review and slowly make general logic inconsistent.

[`no_hardcoded_ids_linter.py`](./open-tooling/no_hardcoded_ids_linter.py) turns this into a repeatable check. It reads a caller-supplied JSON list of entity identifiers, ignores line comments, and matches string literals case-insensitively in `.gd`, `.js`, and `.py` files. Every match is reported with its file and line number, and any match makes the process exit with a nonzero status. Entities therefore stay in external data rather than spreading through the code. The script's `--self-test` confirms that an identifier inside a comment is ignored and that the same identifier used as a string literal is detected.

### 2. Keeping 3D assets within real-time budgets

A strategy map moves from a continent-wide view to a close-up diorama, so detailed source meshes cannot be used unchanged. Source models are refined and baked in Blender Cycles OPTIX, then exported to compact binary glTF.

- **Automated budget gate:** [`gltf_budget_audit.py`](./open-tooling/gltf_budget_audit.py) parses the GLB header and JSON chunk using only the Python standard library. It rejects models above a per-file triangle limit, bundles above a total file-size limit, and models whose base is not close to ground level, so props can sit directly on the map without a plinth. It also reports the number of embedded images. Texture compression, memory use, and mesh closure are handled by the wider art pipeline and inspected on the QA sheets.
- **Level of detail:** The forest LOD strip below shows three representations of vegetation: detailed branch cards up close, pre-rendered impostors at mid distance, and a painted canopy from far away. Comparing them side by side makes visible jumps between levels easier to catch.
- **Animation baking:** Many units move at once in battle. Their animation is baked ahead of time into vertex animation textures (VAT), which lets the GPU draw many instances while reading precomputed vertex positions instead of recalculating every animation on the CPU.

![Forest level-of-detail strip](./assets/media/14_tree_lod_strip.webp)

### 3. Removing self-grading bias from AI-assisted graphics

A model that generated a scene may judge its own result against what it intended to make. To separate those roles, an independent reviewer starts in a clean session without the author's conversation history.

[`cold_blind_gate_harness.py`](./open-tooling/cold_blind_gate_harness.py) is the automation for that review. It records the current Git commit and working-tree status, runs the requested checks, and fails if a check fails or if the commit or working tree changed during the audit. Its JSON receipt ties the results and timings to a specific commit. The reviewer combines these automated results with a visual inspection of fresh Vulkan captures taken from the same camera, such as the Paris before/after pair above.

### 4. Building with Grok Build and multi-agent verification

Grok Build is used to implement and review engineering changes, while separate verification roles rerun tests and inspect results. The rules are the same regardless of which model is used: authors do not verify their own work, tests are not weakened to make a change pass, and acceptance depends on evidence from the running game. The three Python tools in [`open-tooling/`](./open-tooling/) package these generic checks so they can be reused without the private game code.

## Multi-Model Generation Methodology

Roles changed over the course of development, but the principle stayed the same: distribute production across specialized tools and give review to a different model or a fresh session.

| Tool | Role in the project |
|---|---|
| **Google Antigravity** | Gemini-based agents generated and refined map, vegetation, and unit content in parallel worktrees, and also served as independent reviewers and music listeners. |
| **Astra (Codex)** | Coordinated later map-development work, generated and edited concept imagery, and performed independent verification of animations and integration. For music, it acted as a second listening reviewer. |
| **Claude** | Coordinated production across parallel workstreams, checked historical plausibility, and performed fresh-context visual reviews of the map captures and unit art shown here. Claude also organized the later generative music experiments. |
| **Grok Build** | Implemented and reviewed engineering changes within the same verification process. |

For 3D content, the general flow is to gather historical references, prepare concept images, generate or model the geometry, refine and bake it in Blender, and then capture the result in Godot. A representative asset is taken through the whole chain before the same process is applied to a larger batch. If a reviewer finds a problem, the next revision is checked against the actual corrected result.

## Music Generation Methodology

The soundtrack was developed in two ways.

**Procedural soundtrack — the four tracks included here.** The 7 November first version used the generator's built-in `ars_nova_baseline_v1` score profile and synthesized three short mono loops in Python. The script could ask Gemini for score parameters, but the saved first profile is that built-in baseline, not a Gemini-written score. The longer tracks in this showcase were produced by a later Python composition and synthesis pipeline using NumPy and SciPy. It composes 14th-century-inspired modal polyphony and synthesizes the instruments directly: plucked strings use Karplus–Strong synthesis, alongside modeled bowed strings, wooden flute, organ, brass, bells, and drums. Small timing variations and stereo hall reverb make the result less mechanical. The output is mastered as 44.1 kHz stereo Ogg Vorbis loops, with checks for levels and continuity at loop boundaries, followed by independent audio tests.

**Later generative vocal music.** Claude coordinated a separate experiment with **Google Lyria 3.5** aimed at regionally distinct sung music. The first pilot sounded pleasant but historically inaccurate, so the process was revised:

1. Research the region, period, language, and instrumentation, and write new lyrics in a period language.
2. Adapt the spelling of those lyrics so the music model would pronounce them closer to the historical target, while keeping the original text for display.
3. Generate several takes per prompt and discard any with modern instruments, unintended extra voices, or narration-like delivery.
4. Run pronunciation checks, then have **Antigravity** and **Astra** listen independently to neutrally labeled audio.
5. Make the final decision by human listening, and master only approved takes for the game.

Later experiments continued with Gemini, using the same anonymous listening comparisons. The later generative tracks are compared in the evolution section below. They are not part of the four in-game procedural samples.



## Audio and Historical-Phonetic Evolution (1 November – 15 December)

The soundtrack moved from short procedural loops to longer procedural scores, then to sung regional experiments. The useful record is the failure and the correction, not a claim that every later take was shipped. The four procedural tracks already on this page remain the in-game November soundtrack. The later sung candidates were selected one by one and were not recorded as a wholesale replacement of those four tracks.

| When | What was produced | What the listening found |
|---|---|---|
| 1 November | Runtime battlefield cues, synthesized in memory. Sound effects, not music. | The game still had almost no soundtrack. |
| 7 November | Three 16-bit mono 22,050 Hz WAV loops, about 11–13 seconds, from the built-in `ars_nova_baseline_v1` profile. | Short prototype loops. |
| 8 November | A separate shortlist of existing CC0 tracks. | Not a generated score, and not a listening-approved final. |
| 20 November | Four longer 44.1 kHz stereo procedural tracks, including a plague/crisis cue. | Cleared a demo bar. A later blind machine listener still described these as MIDI-like, and called the peace loop point jarring. |
| 11 December | Six Lyria tracks from one-sentence prompts. | Pleasant, but historically wrong: modern flute and harpsichord, a film-score opening, late-Renaissance or Baroque colour, and one wrong scale. |
| 11–12 December | Researched prompts, then newly written period-language lyrics. Existing medieval poems were refused by the recitation filter. | Most instrumental attempts still came back Baroque, modern, or cinematic. One Middle High German sung take scored well; repeating the same prompt failed, so several takes were screened blind. |
| 12 December | Cross-language phonetic carrier spellings. | Lyria followed spelling more than pronunciation instructions. Middle English was sung with modern, post-Great Vowel Shift vowels. |
| 12–13 December | Covered straight-tone voice, solo-singer framing, hybrid carrier spellings, blind review. | A previously approved Old French take was later heard as too modern and withdrawn. Automated reviews rejected 20 of 23 clips, including both human keepers, so machine listeners were made advisory. |
| 13–15 December | Further regional takes, then local score-locked harp and recorder performances. | Text prompts invented melodies. Score-locked rendering produced 56 pieces across 28 categories, two timbres each. Remaining unfinished drafts were put on hold on 15 December. |

### Phonetic carriers

The English song was first heard as modern English. A respelling in English letters improved some target words, but *bright* and *night* stayed only half right. The later proposal was to spell Middle English the way a Dutch or Flemish reader would pronounce it, because that spelling still carries sounds English lost in the Great Vowel Shift.

Blind scoring of eight target words, by two listeners:

| Spelling | Take 1 | Take 2 |
|---|---:|---:|
| Original English take | 0/8 | — |
| English-letter respelling, covered voice | 3/8 | 4/8 |
| Netherlands Dutch spelling | 3/8 | 4/8 |
| Flemish spelling | 6/8 | 7/8 |
| German spelling | 7/8 | 6/8 |

The Flemish take 2 was the one kept as the English template. Hybrid carriers were used later, including a Flemish base with German `ü` and German `g` for a Latin text. A solo documentary framing helped some Latin chant and caused narration or extra voices elsewhere, so the instruction became one singer alone. The voice target was a straight-tone, covered chant voice, not a modern vibrato and not a later operatic cover.

### Listening samples

These are comparison clips, compressed to MP3 for the page. They are not presented as the shipped game soundtrack.

| Sample | File | What it is |
|---|---|---|
| 7 November baseline | [early peace loop](./assets/audio/evolution/01_early_peace_loop_7nov.mp3) | The short mono procedural peace loop, 12.6 seconds. |
| Failed pronunciation | [English Lyria take](./assets/audio/evolution/02_lyria_english_failed_pronunciation.mp3) | `E1_1`, recorded as a failed pronunciation check. |
| Flemish-carrier keeper | [English keeper](./assets/audio/evolution/03_flemish_carrier_english_keeper.mp3) | `NLc_2`, the Flemish-spelling English take kept as the template. |
| Mastered title | [title candidate](./assets/audio/evolution/04_title_mastered.mp3) | `title_v1`, a 49-second mastered title candidate cut from a hybrid Latin take. |

## 3D Asset Generation, Repair, and Baking Pipeline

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

**Generation.** Historical reference and concept images come first. Mesh generation then produces the model. The recorded unit path is concept image, then 3D generation, then Blender refinement. The battle roster documented for this pipeline is 102 units and 510 variants. Regional strategy-map kits are shown on the QA sheets already published here, including 21 regional town and farmstead kits.

**Repair.** December animation work found defects that only show up in close inspection: a crossbow wrist facing the wrong direction, a forearm that needed to move forward, broken wrists and elbows, joints twisted past a possible range, and guards that intersected the chest. Corrections were checked again on the rendered pose. A helmet comparison in the repair set shows the same kind of before-and-after close-up review. Delivery checks also separated structural validity from visual approval: a delivered mesh could be complete as a file and still fail on faceting, gaps, detached foliage, or coarse detail.

**Baking and budgets.** Animation for the battle units is baked into vertex animation textures, with LOD meshes, so many instances can read precomputed poses. The documented VAT2 bake covers 102 units, 20 clips and 348 frames, plus lighter map-scale animation sets. Forest level of detail is shown in the LOD strip. [`gltf_budget_audit.py`](./open-tooling/gltf_budget_audit.py) checks triangle count, file size, and ground origin. It does not itself certify watertightness or texture memory; those are reviewed separately, including on the QA contact sheets.

### 3D Motion-Correction & Biomechanical Animation Loop

In December 2026, combat animations were revised through short cycles grounded in Fiore's fencing treatise and historical European martial arts.

1. **Generate.** Build an initial 3D pose or animation for shield-and-spear, archer, and crossbow units.
2. **Critique.** Check joint orientation, reach, and contact between the body and its equipment, including from another camera angle. One crossbow pose had the wrist facing the wrong direction. A forearm correction first asked for a slight forward move, then specified 20 cm forward for the right forearm. Other reviews found wrists and elbows twisted beyond a possible range, and guards that hit the chest. When a resting pose looked wrong at first, a second angle showed that the crossbow did touch the shoulder, so only the hand positions changed.
3. **Correct and bake.** Apply a targeted correction to the rig or animation in Blender, re-render, and inspect the corrected motion from several angles. Repeat until the motion is physically plausible, then bake the approved animation into runtime vertex animation textures (VAT2, 20 clips and 348 frames).

A single view can make contact look wrong or hide an impossible joint. Checking several views before baking keeps a local error from being repeated across every baked frame and every unit that uses the animation.

![Forest level-of-detail strip](./assets/media/14_tree_lod_strip.webp)

## Evaluation Findings from Production-Scale Work

The same habits show up in map, model, and music work.

- **Blind comparison.** Map changes were judged on matched gameplay cameras. Music takes were judged under neutral labels. A repeated prompt could score well once and fail the next time, so one success was not treated as a stable method.
- **Human and machine listeners disagree.** Automated music review rejected 20 of 23 clips, including both takes kept by ear. Those machine reviews were demoted to advisory. An outside visual opinion could name a map problem, but it could not prove that a later edit had fixed it.
- **Rules need a source.** On the map, a two-attempt limit written for one round was later applied across earlier rounds and blocked land from a new reconstruction. The correction separated a direct directive, historical evidence, an engineering assumption, and a temporary constraint. A rule written into a handover or a script was not treated as proof of the original decision.
- **Scale changes the method.** Settlement-by-settlement map repair did not cover the world. The later plan used 1,036 settlement sectors and 7,360 rural grids. The unit pipeline was organized around 102 units and 510 variants. The later music collector held 1,085 audio files. Small pilots were measured before a wider batch: one four-region land pilot redistributed about 0.13% of the analysed land.

## Verification Engineering & Anti-Hallucination Guardrails

Generated content can look plausible and still break a saved campaign, introduce a later institution into 1328, or change the outcome of the simulation. The checks themselves are also audited, because a green exit code can hide a skip.

### Headless Verification & Anti-Skip Auditing

The main verification directory holds 539 GDScript files for headless Godot checks and their supporting harnesses. Save-roundtrip checks reload a campaign saved mid-siege, including older save formats. Separate interface audits trace each displayed number back to the simulation value behind it, while skip, allowlist, and waiver audits classify exceptions and record a reason for each. Known bugs were tracked in an explicit allowlist until they were fixed; agents may not edit checks or fixtures to turn a failure into a pass.

### Executable Anti-Hallucination & Anachronism Guardrails

Fifty-one Python test files and standalone audit scripts turn historical constraints into executable checks. Tests prevent a crown ruler or castles from being added to a non-monarchical commune, and date gates keep later political factions out of the 1328 opening. Other audits report missing financial evidence and stop placeholders from being silently recorded as sourced facts; schema and succession checks verify that each polity's rulers and heirs agree across its records.

### Causal Lever Checks & AI Parity Sweeps

Controlled comparisons change conditions and observe the result: two otherwise matched battles with commanders of different temperaments, or a recruiting test in which an AI court without an army raises one when it must respond to a threat. The same recruiting test checks that a court without the required war situation raises no army and keeps its treasury unchanged. AI validity checks confirm that computer-controlled courts can choose only actions available to them. A behavioural sweep runs 20 seeded campaigns by default and measures frequencies and invariants rather than requiring the same historical events to recur.

### Long-Horizon Hybrid Codebase

Multiple agents have worked across a hybrid C++ GDExtension (godot-cpp) and Godot 4.3 codebase through 552 pull requests, 461 of them merged. The current main branch contains 237 runtime GDScript files and six shaders, alongside 317 pipeline and audit scripts and the headless verification suite. Continuous integration compiles the scripts, compares the Godot simulation against a reference implementation, and runs the headless checks in eight parallel shards with isolated user data for each worker.

## Map-Making Methodology Evolution & Visual Progression

The campaign map was rebuilt across several conversations from late December 2026 into 1 January 2027. The useful change was not a single art pass. It was a change in how the work was specified, reviewed, and scaled. The official playable edition stayed G12 throughout. Later candidates, including G80 and the sector builds that followed it, remained private experiments until a personal artistic decision.

### What went wrong, and what replaced it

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

### Visual progression

These captures are labeled by what the files actually are. No early capture could be tied to a Kimi session, so none is labeled as Kimi work. No verified gameplay capture from the later sector builds after G80 was available for this page, so the last frame is the G80 candidate, not a claim that the sector reconstruction is finished.

| Stage | Image | What it shows |
|---|---|---|
| Early political campaign map | [early political map](./assets/media/progression/01_early_political_campaign.webp) | A 3D campaign overview from the 1 October 2026 baseline. Provinces are flat colour regions with city labels. It is not a Kimi capture. |
| Before the realistic rebuild | [Paris before](./assets/media/progression/02_paris_before_ball_trees.webp) | The earlier Paris view, with simple spherical tree clusters and little readable farmland. This is the intermediate map that still looked stylised. |
| Approved G visual target | [Reach reference](./assets/media/progression/03_g_reference_reach.webp) | One of the approved G reference views: a walled river city, bridge, quay, and cultivated fields. It is a target image, not a later candidate build. |
| Later Paris with fields | [Paris later](./assets/media/progression/04_paris_later_fields.webp) | The later Paris diorama already shown in this showcase, with field parcels and denser towns. It is not labeled as a G80 or sector-build capture. |
| G80 candidate, Caen | [Caen G80](./assets/media/progression/05_caen_g80_candidate.webp) | A 29 December 2026 gameplay capture of the G80 candidate at Caen, including the in-game interface. The 30 December handover found that G80 had not visibly rebuilt this town's layout or ground cover. |

| Early political map | Paris before | Approved G reference |
|---|---|---|
| ![Early political 3D campaign map](./assets/media/progression/01_early_political_campaign.webp) | ![Paris before, spherical tree clusters](./assets/media/progression/02_paris_before_ball_trees.webp) | ![Approved G reference view of a river city and fields](./assets/media/progression/03_g_reference_reach.webp) |

| Later Paris diorama | G80 candidate at Caen |
|---|---|
| ![Later Paris diorama with field parcels](./assets/media/progression/04_paris_later_fields.webp) | ![G80 candidate gameplay capture of Caen](./assets/media/progression/05_caen_g80_candidate.webp) |

## Recorded In-Engine Results

These results were recorded for the December 2026 captures in this showcase:

- **Performance:** On an RTX 5060 Laptop GPU, the Vulkan map recorded an 11.04 ms pooled median across six zoom levels and 7.50 ms at the closest diorama zoom.
- **Scale:** The unit pipeline produced 510 variants across 102 units. The forest LOD approach supports roughly 18,000 trees on the strategy map.

## Repository Contents

| Path | Contents |
|---|---|
| [`index.html`](./index.html), [`styles.css`](./styles.css), [`app.js`](./app.js) | Static showcase site with a before/after slider, filterable gallery, lightbox, and audio players |
| [`demo/`](./demo/) | WebGL turntable and standalone browser sandbox |
| [`assets/`](./assets/) | Compressed WebP renders, six sample GLB models, and four procedural MP3 music tracks and evolution comparison clips |
| [`open-tooling/`](./open-tooling/) | Standalone Python verification tools |
| [`site-config.js`](./site-config.js) | Optional links for a showcase video and X profile |

## Running Locally

Serve the site with any local HTTP server; ES modules and WebGL model loading require HTTP rather than `file://`.

```bash
python -m http.server 8080
# Open http://localhost:8080
```

Run the verification tools with Python 3 (no third-party packages required):

```bash
python open-tooling/gltf_budget_audit.py --models-dir assets/models --max-tris 1200 --max-total-mib 2.0
python open-tooling/no_hardcoded_ids_linter.py --self-test
python open-tooling/no_hardcoded_ids_linter.py --ids entities.json --scan src/

python open-tooling/cold_blind_gate_harness.py --repo . \
  --check "python open-tooling/gltf_budget_audit.py --models-dir assets/models" \
  --check "python open-tooling/no_hardcoded_ids_linter.py --self-test"
```

In the entity-linter command, `entities.json` is your own JSON list of identifier strings and `src/` is your own source directory.

## License

- Showcase HTML/CSS/JS code, the standalone browser sandbox, and all scripts under `open-tooling/` are released under the **MIT License** ([`LICENSE`](./LICENSE)).
- Curated game renders under `assets/media/`, sample models under `assets/models/`, and music under `assets/audio/` are copyright Imperium Fractum (@nullisecundusinoriente) and are provided for non-commercial showcase and portfolio inspection.
