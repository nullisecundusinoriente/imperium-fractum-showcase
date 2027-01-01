# Imperium Fractum — Engineering Showcase & Open Browser Demo

**▶ [Open the live interactive demo](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/)** · [WebGL 3D turntable](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#turntable) · [Listen to the soundtrack](https://nullisecundusinoriente.github.io/imperium-fractum-showcase/#soundtrack) · [Open verification tools](#running-locally)

**Imperium Fractum** is an independent historical grand-strategy and real-time medieval warfare game set in 1328, built in **Godot 4.3 (Vulkan Forward+)** with Blender Cycles OPTIX for 3D asset baking. This repository shows how **Grok Build** and several AI models were used to build the game, and how independent verification keeps that output reliable.

> **Scope:** Core game source code, the simulation engine, and the full historical database remain private; this repository contains only public showcase media, a small selection of sample assets and music, and standalone open-source pipeline tooling.

![Europe overview of the 3D strategy map](./assets/media/01_europe_overview.webp)

## Finished Samples

### Paris diorama — before and after

Both Vulkan captures use the same camera position. The earlier version used simple spherical tree clusters; the revised version replaced them with textured foliage, visible farmland, and more detailed walled towns. The live demo has an interactive comparison slider.

| Before | After |
|---|---|
| ![Paris before: baseline Vulkan capture](./assets/media/paris_before_ortho7.webp) | ![Paris after: independently verified Vulkan capture](./assets/media/paris_after_ortho7.webp) |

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

**Procedural soundtrack — the four tracks included here.** The first version asked Google Gemini for structured medieval score and instrument parameters, then synthesized short loops in Python. The longer tracks in this showcase were produced by a later Python composition and synthesis pipeline using NumPy and SciPy. It composes 14th-century-inspired modal polyphony and synthesizes the instruments directly: plucked strings use Karplus–Strong synthesis, alongside modeled bowed strings, wooden flute, organ, brass, bells, and drums. Small timing variations and stereo hall reverb make the result less mechanical. The output is mastered as 44.1 kHz stereo Ogg Vorbis loops, with checks for levels and continuity at loop boundaries, followed by independent audio tests.

**Later generative vocal music.** Claude coordinated a separate experiment with **Google Lyria 3.5** aimed at regionally distinct sung music. The first pilot sounded pleasant but historically inaccurate, so the process was revised:

1. Research the region, period, language, and instrumentation, and write new lyrics in a period language.
2. Adapt the spelling of those lyrics so the music model would pronounce them closer to the historical target, while keeping the original text for display.
3. Generate several takes per prompt and discard any with modern instruments, unintended extra voices, or narration-like delivery.
4. Run pronunciation checks, then have **Antigravity** and **Astra** listen independently to neutrally labeled audio.
5. Make the final decision by human listening, and master only approved takes for the game.

Later experiments continued with Gemini, using the same anonymous listening comparisons. None of those later generative tracks are included in the four samples above.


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
| [`assets/`](./assets/) | Compressed WebP renders, six sample GLB models, and four MP3 music tracks |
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
