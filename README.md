# Imperium Fractum — Showcase & Open Browser Demo

**Live Interactive Demo & Showcase:** https://nullisecundusinoriente.github.io/imperium-fractum-showcase/

**Imperium Fractum** is an independent 1328 historical grand-strategy & real-time medieval warfare game built in **Godot 4.3 (Vulkan Forward+)** with a role-separated **Multi-Agent AI + Grok Build** engineering workflow, Blender Cycles OPTIX 3D baking pipelines, and strict cold-context (`fork: none`) blind verification gates.

> **Repository Scope:** The full commercial Godot 4.3 game codebase (`imperium-fractum`) remains private. This public repository hosts the live interactive showcase website, a clean standalone 1328 browser sandbox demo, 6 lightweight sample strategy-map `.glb` models viewable live in WebGL, verified Vulkan visual benchmarks, and MIT-licensed open-source verification/linting tooling.

---

## What’s Inside

| Component | Path | Highlights |
|---|---|---|
| **Interactive Showcase Webpage** | [`index.html`](./index.html), [`styles.css`](./styles.css), [`app.js`](./app.js) | Zero-build static HTML5/CSS/ES-module showcase, interactive Before/After Paris slider, native `<dialog closedby="any">` light-dismiss lightbox, responsive `@container` layouts, progressive-enhancement scroll reveals |
| **Playable 1328 Browser Sandbox** | [`demo/sandbox-1328.js`](./demo/sandbox-1328.js) | Standalone canvas grand-strategy slice: **two historical taxes only** (Direct Hearth Tax & Indirect Customs), unified road/river/sea logistics graph, seasonal harvests, Fog of War scouting, and calm wall-clock animated barges, Cogs, Cochas & carriages |
| **Live WebGL 3D Asset Turntable** | [`demo/turntable-3d.js`](./demo/turntable-3d.js), [`assets/models/`](./assets/models/) | Three.js ES-module inspector for 6 real plinthless watertight `LOD0` `.glb` models (`785 KiB` total): Northern Clinker Cog, Mediterranean Lateen *Cocha*, River Barge, Horse-Drawn Merchant Carriage, Counterweight Trebuchet & Gothic Cathedral Spire |
| **Opus-Verified Vulkan Gallery** | [`assets/media/`](./assets/media/) | 14 Cold-Opus-verified live Vulkan captures (`11.04 ms` pooled median, `7.50 ms` / 133 FPS close zoom on RTX 5060), 510-variant medieval unit plates, and Blender OPTIX asset QA sheets |
| **Open-Source Verification Tooling** | [`open-tooling/`](./open-tooling/) | Zero-dependency binary `.glb` polycount/ground/VRAM gate (`gltf_budget_audit.py`), hardcoded entity-ID linter (`no_hardcoded_ids_linter.py`), and cold blind-gate runner (`cold_blind_gate_harness.py`) |

---

## Verified In-Engine Benchmarks (Private Godot 4.3 Main)

- **GPU Performance (RTX 5060 Laptop, Vulkan 1.4 Forward+, `1.00× + MSAA 4X + FXAA`):** `11.04 ms` pooled median / `15.77 ms` p95 across 6 zoom tiers (`ortho 4.5 → 65`); **`7.50 ms` (~133 FPS)** at closest diorama zoom (`ortho = 4.5`).
- **Battle Unit Roster:** `102` medieval units × `5` sculpted variants = **`510/510`** GPU-instanced VAT2 bundles (`348` HEMA animation frames, `0` limb tears across `460/460` audited variants).
- **Living 3D Strategy Map:** `17,994` organic Thomas-cluster alpha-scissor & 8×8 hemi-octahedral impostor trees (`3.354 MiB` compressed VRAM), `21` bespoke plinth-free regional architecture/farmstead kits (`13.836 MiB` total across `233` BasisU GLBs), and `1,010+` GPU-spline ambient farmers, merchant carriages, river barges, Northern Cogs & Mediterranean *Cochas* (`836 KiB` LUT, `0.0 ms` CPU transform loop).
- **Governance:** Role-separated **Grok Build** coding + independent cold **Claude Opus 5.5 (High)** (`fork: none`) blind verification (`VERDICT: PASS (0 BLOCKERS)`), zero hardcoded faction/place IDs, zero Fog-of-War leaks.

---

## Running Locally & Customizing Links

Serve the static site with any local HTTP server (ES modules & WebGL GLB fetches require HTTP rather than `file://`):

```bash
python -m http.server 8080
# Open http://localhost:8080
```

Run the open-source audit gates locally:

```bash
python open-tooling/gltf_budget_audit.py --models-dir assets/models --max-tris 1200 --max-total-mib 2.0
python open-tooling/no_hardcoded_ids_linter.py --self-test
```

To embed a YouTube showcase video or add an X handle on the live webpage, edit [`site-config.js`](./site-config.js):

```js
export const SITE_CONFIG = {
  youtubeVideoId: "YOUR_11_CHAR_ID",
  xHandle: "your_handle",
  // ...
};
```

---

## License

- Showcase HTML/CSS/JS code, the standalone `demo/sandbox-1328.js` browser sandbox, and all scripts under `open-tooling/` are released under the **MIT License** ([`LICENSE`](./LICENSE)).
- Curated game renders under `assets/media/` and sample `.glb` preview models under `assets/models/` are copyright Imperium Fractum (`@nullisecundusinoriente`) and provided for non-commercial showcase and portfolio inspection.
