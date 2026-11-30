# Consolidation prototype — build report

Throwaway output of `build-draft.mjs` (ticket 08). Measured 2026-08-25.

## Size

- **Unminified: 247.0 KB** (ceiling from ticket 01: ~500 KB soft) — ✅ under ceiling
- Wire size (gzip): 74.4 KB

## Module flattening order

1. materials
2. shaders
3. grid
4. particles
5. stamps
6. reactions
7. electric
8. explosions
9. heat
10. sim
11. codex
12. renderer
13. scene
14. tools
15. ui
16. selfcheck
17. main

## Identifier collisions found

_none_

## External requests

_none_ — no `src=`/`href=` pointing at network resources remains
(Inline `data:` favicon retained; Tailwind CDN removed.)

## Utility CSS layer

- 197 utility classes generated (192 base, 5 responsive/variant)
- Coverage check over every `class=` attribute in the HTML **and** every `className=`/`classList` string in the bundled JS: complete
- Custom classes kept from the original stylesheet: chip, dot, tool-btn, rail-btn, active, field, square, panel-scroll, kbd, fullscreen

## Notes

- Selfcheck is inlined, runs only under `?selfcheck`, and exposes `window.__selfcheck`.
- `M` and `M_GRID` namespace objects are emitted from the live module exports (`await import()` in the builder), so they cannot drift from the real tables.
- The `file://` warning banner and the Tailwind CDN tag were deleted; the footer credit line was updated.

## Browser verification (headless Chrome, 2026-08-25)

- Over `file://` with `?selfcheck`: **57/57 checks pass** (`window.__selfcheck.passed === true`), WebGL2 renderer active, no console errors.
- Network requests during load: **zero** (baseline original over http: 18 — Tailwind CDN + 17 module files).
- Normal mode renders with visual parity to the original (see `draft-normal.png` vs `selfcheck-original.png`).

### Flattening findings (feed the real implementation session)

1. **Zero identifier collisions** across all 17 modules — the audit found no duplicate top-level declarations; no mechanical renames were needed.
2. **Concat order must respect the call graph, not just the import graph.** selfcheck's top-level `const results = []` must initialize before main's synchronous `runSelfChecks()` call — a dynamic `import()` used to guarantee this; in one file, selfcheck's section must precede main's. (First draft put selfcheck last and died in the TDZ.)
3. **Drop the dynamic-import line entirely** — main.js already calls `runSelfChecks()` on the following line; replacing the import with a second call runs the suite twice.
