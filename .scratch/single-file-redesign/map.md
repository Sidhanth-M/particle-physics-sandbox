# Wayfinder map: single-file-redesign

Label: wayfinder:map

## Destination

A locked redesign spec at `.scratch/single-file-redesign/spec.md`: a verdict (keep / cut / change + new properties) for every material in `src/materials.js`, a redesigned explicit-interaction set (`src/reactions.js` and cross-system couplings), a decided **player-facing layer** — canvas tool roster, field-tool feel (wind / well / scatter), panel controls & keymap, guide treatment, simulation views, presets — and a decided consolidation approach, enough for an implementation session to produce the redesigned single-HTML-file sandbox with zero open decisions.

## Notes

- **Domain**: vanilla-JS falling-sand cellular automaton ("Particle Physics Sandbox"). 34 materials data-driven in `src/materials.js` (array position IS the material id); explicit contact reactions in `src/reactions.js`; everything else emergent via heat diffusion (`src/heat.js`), corrosion (`src/sim.js`), charge/arcing (`src/electric.js`), explosions (`src/explosions.js`), density displacement (`src/sim.js`).
- **Skills**: every grilling ticket invokes `/grilling` and `/domain-modeling` (via `/grill-with-docs`). Prototype tickets invoke `/prototype`.
- **Hard constraints**:
  - Material ids are array positions — mid-table removal renumbers everything downstream and forces a scene-codec `VERSION` bump in `src/scene.js` (rejects stale share links). Precedent: circuit-family removal (commit c2b195c).
  - `src/selfcheck.js` enforces physics invariants (hysteresis gaps, reachable phase transitions, fuel/ignition pairings) and hardcodes many material names — any threshold change must keep these green or consciously revise the checks.
  - Codex counts/tooltips derive from live tables automatically; presets, hotkeys (`KEY_ORDER`), and ~57 named checks do not.
- **Standing preferences for this effort**: decisions, not deliverables (plan, don't build). Scope of redesign = material physics + their interactions + the player-facing layer (tools, HUD, guide, views, presets). Share-link compatibility may break freely. Engine systems (heat / charge / density fields) stay intact.
- **Prototypes early**: the user decides against runnable artifacts, not prose — surface a playable/visual prototype as soon as one can exist (2026-08-25; also recorded in AGENTS.md).
- **Prior design stance** (from circuit removal): this is a physics toy, not a logic toy — permanence was the problem with batteries; Spark survived because electric charge is physics.

## Decisions so far

<!-- one line per closed ticket: enough to judge relevance, then zoom the link for detail -->

- [Design pillars — what the sandbox is for](issues/02-design-pillars.md) — Spectacle > Plausibility > Legibility rubric + hard one-job roster rule; performance = constraint; non-goals: game/accuracy/backend.
- [Consolidation approach](issues/01-consolidation-approach.md) — hand-rolled CSS kills the Tailwind dep; dependency-order concat into one inline module with collision audit; single HTML file is the source (src/ deleted); selfcheck inlined query-gated; serve scripts + file:// banner retired, Vercel stays; soft size ceiling ~500 KB measured by prototype.
- [Verdicts: solids & structure](issues/03-verdicts-solids-structure.md) — all eight kept, no cuts (no renumbering/codec bump); Dirt becomes Soil (damp-soil germination replaces open water), Obsidian becomes quench-born (molten silicate + violent water contact); other six unchanged, stats untouched.
- [Verdicts: liquids & phase pairs](issues/04-verdicts-liquids-phase-pairs.md) — all eleven kept, no cuts; brine–salt loop and every hysteresis gap stay as-is; Oil claims the floats-and-burns-slow niche ahead of Gasoline; Snow gains a Snowfall origin; self-heating stores ruled legal under P2.
- [Verdicts: life & organics](issues/05-verdicts-life-and-organics.md) — all nine kept, no cuts; Seed sprouts from damp Soil (brine death stays), Vine re-differentiated as surface-hugging grower; four explosive roles ruled distinct; mature plants keep drinking open water.
- [Verdicts: energy & exotica](issues/06-verdicts-energy-exotica.md) — five keeps and the effort's first cut (Plasma: stale niche, renumbers Emitter → codec bump); emitter aux restricted to matter so flame/charge can't pour forever; legacy `flammability` folded into `ignitionTemp` — the flame brush now lights anything ignitable.

## Not yet specified

- **Glossary seeding**: further domain terms graduating into `CONTEXT.md` as remaining tickets resolve them.

## Out of scope

- **Reintroducing circuit/logic materials** (Wire/Battery/Fuse/Switch/Lamp/Fan): ruled out by the prior redesign's stated rationale — physics, not logic-toy. Returns only if the destination itself is redrawn.
