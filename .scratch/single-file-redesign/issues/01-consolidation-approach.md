# Consolidation approach

Type: grilling
Status: resolved
Assignee: Sidhanth Manapetty (ox-alpha session, 2026-08-23)

## Question

How exactly does the project become one self-contained HTML file? Settle:

1. **Purity**: fully offline (Tailwind classes compiled once and inlined, CDN script removed) vs one-file-plus-Tailwind-CDN vs hand-rolled CSS replacing Tailwind during the redesign. Current sole external dep: `index.html:9`.
2. **Module flattening**: 17 ES modules (~6,060 lines) must merge into one scope — strip `import`/`export`, order by dependency, audit cross-module identifier collisions. Alternative considered: blob-URL module rewriting.
3. **Selfcheck**: `src/selfcheck.js` (~60 KB, ~57 checks) is dynamically imported only at `?selfcheck` (`src/main.js:142`). Inline it query-gated, or drop it?
4. **Dev loop & deploy**: after consolidation the inline module runs over `file://`, retiring the `file://` warning banner (`index.html:230–239`) and making `serve.py`/`serve.ps1` deletable. Vercel static deploy stays — confirm.
5. **Size budget**: ~300–350 KB unminified estimate — acceptable, or set a target?

Answer with one chosen approach per point, ready to execute without further decisions.

## Answer

Resolved by grilling session, 2026-08-23. One chosen approach per point:

1. **Purity — hand-rolled CSS, Tailwind removed entirely.** The single file ships with zero external dependencies: the CDN script goes away and bespoke CSS replaces every Tailwind usage (~110 static class attributes in `index.html`, ~20 `className` strings in `src/ui.js` — a narrow, enumerable surface; the stylesheet already hand-rolls the cases the CDN can't do). The replacement happens as part of the consolidation work itself, preserving the current look initially; if the UI-chrome fog later resolves toward a restyle, the CSS evolves then.

2. **Module flattening — strip `import`/`export`, concatenate in dependency order** into one inline `<script type="module">`. Before shipping, run a mechanical identifier-collision audit (duplicate top-level `const`/`let`/`function` names across modules). Blob-URL module rewriting is rejected: runtime module boundaries buy nothing inside one file and complicate debugging.

3. **Selfcheck — inline, query-gated.** The full suite (~1,483 lines / 57 checks) ships inside the file and executes only under `?selfcheck`. It must still work over `file://` (which rules out keeping it as an externally dynamic-imported sibling). The `window.__sim` headless hook stays.

4. **Dev loop & deploy — confirmed in full.** After consolidation the inline module runs over `file://`: delete `serve.py` and `serve.ps1`, remove the `file://` warning banner (`index.html:230–239`), drop their entries from `.vercelignore`. Vercel static deploy stays, serving the single `index.html`. Update the footer credit line ("ES modules") in passing.

5. **Size budget — soft ceiling, no hard target.** Expect ≤ ~500 KB unminified including the inlined selfcheck; wire size gzips roughly 3–4×. The real number is **measured by the consolidation prototype** (ticket 08), not estimated; only a result past the ceiling reopens this decision.

**Source of truth** (sub-decision surfaced during fact-gathering): after the merge, **the single HTML file is the source** — `src/` is deleted after migration and future development edits the big file directly; git history preserves the old modules. No generator script, no build step.
