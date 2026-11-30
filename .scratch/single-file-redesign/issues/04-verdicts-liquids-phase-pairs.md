# Verdicts: liquids & phase pairs

Type: grilling
Status: resolved
Assignee: Sidhanth Manapetty (ox-alpha session, 2026-08-24)
Blocked by: 02

## Question

For each material below: **keep / cut / change**, plus the systemic question of how phase pairs should work:

| Material | Current gist |
|---|---|
| Water | reference liquid; boil 100 → Steam, freeze −2 → Ice, douses fire |
| Oil | floats on water; ignites 200, no ash |
| Acid | generic corrosive driver; bites sand → Acid Vapor |
| Brine | salt water; boil 108 → Salt ("boils dry"), freeze −18 → Ice |
| Ice | frozen water; melts 2 → Water |
| Snow | light frozen powder; melts 1 → Water |
| Steam | condenses 90 → Water |
| Lava | hot liquid, self-heating; freezes 950 → Stone |
| Molten Glass | freezes 1000 → Glass |
| Molten Metal | freezes 1300 → Metal |
| Salt | powder; dissolves in water → Brine, melts ice |

Systemic questions: (a) Is the molten-trio-as-separate-materials pattern right, or should "molten X" generalize? (b) Are the hysteresis gaps between forward/reverse thresholds sensible across the board? (c) Does the water → brine → salt loop earn its complexity under the pillars from ticket 02?

## Answer

Resolved by grilling session, 2026-08-24. Round 1 confirmed by Sidhanth in session; round 2 went unanswered and the three remaining decisions were adopted on the agent's recommendation — flagged ⚠ below as vetoable until spec review.

Facts established first: Water anchors nine-plus named selfchecks plus hotkey #2 and the emitter default; Lava drives sand-fusion, obsidian quench, plant charring, and two presets; Brine is the roster's best electrolyte (charge decay 2 ≈ 127 carried cells vs water's ~42) and its boil-dry coupling is cited in `electric.js`'s own header; Snow's only non-table reference is counting as "wet" against fire in `heat.js`; Salt has exactly two reaction rows and no other footprint. Also found: the Lava row's comment claims "stone melts at 1200: 250 gap" but Stone melts at 1400 (real gap 450) — stale comment, threshold fine.

### Verdicts

| Material | Verdict | One job |
|---|---|---|
| Water | keep as-is | reference liquid: douser, charge carrier, hub of every phase loop |
| Oil | keep — changed ⚠ | **the fuel that floats on water and burns long & slow** |
| Acid | keep as-is ⚠ | universal solvent whose bites leave vapor evidence |
| Brine | keep as-is | heavy conductive salt water; seed killer |
| Ice | keep as-is ⚠ | solid frozen water terrain; salt-meltable |
| Snow | keep — changed | powder snow with a cold origin (**Snowfall**) |
| Steam | keep as-is ⚠ | water's airborne state; snowfall source when freezing |
| Lava | keep as-is | self-heating molten rock; the top spectacle driver |
| Molten Glass | keep as-is ⚠ | glowing intermediate of the glass lineage |
| Molten Metal | keep as-is ⚠ | glowing conductive intermediate of metal |
| Salt | keep as-is | the solute of the brine loop; ice-melter |

### Systemic rulings

- **(a) Molten intermediates stay separate rows.** Each is already differentiated (density, glow, conductivity, viscosity); generalizing a "molten X" mechanism would be an engine change against this effort's standing constraint, to save one table row.
- **(b) All hysteresis gaps stay as-is.** They are machine-enforced (`selfcheck.js` asserts every forward/reverse pair leaves a gap) and play-tuned. Implementation fixes only the stale Lava-row comment.
- **(c) The water → brine → salt loop is kept whole.** Passes all three pillars: resistive boil-dry is genuine spectacle (P1), dissolution reads as identity chemistry (P2), codex rows derive automatically (P3). Salt's one job is "the solute".
- **⚠ Self-heat ruling (adopted on recommendation):** lava permanently injects ~12°/frame into itself, which brushes against pillar P2's ban on permanent field sources. Ruling: **capped self-heat on a destructible material is a store that fights back, not a source that ignores the world** — it loses to a real quench (water), so it is geology, not the battery's sin. Fire already shares this pattern; [energy & exotica](06-verdicts-energy-exotica.md) inherits this ruling for Plasma. Glossary entry for Physical plausibility sharpened accordingly.

### The two changed verdicts

- **Oil — differentiation claimed**: one-job statement fixed here as *the fuel that floats on water and burns long and slow* (density 800 float show + wick-effect slow burn). Stats unchanged. [Energy & exotica](06-verdicts-energy-exotica.md) must fit Gasoline into the vacated fast-flash-fire niche rather than contest Oil's.
- **Snow — Snowfall origin**: steam that condenses in freezing conditions yields snow instead of water, giving snow a production path (today it is paint-only — the same defect ticket 03 fixed for Obsidian). Ambient snowfall serves P1; pair-rule form and probability designed in [Interaction matrix v2](07-interaction-matrix-v2.md).

### Consequences

- **No cuts in this bucket** → no id renumbering from these eleven, no scene-codec bump (matches ticket 03).
- **Selfcheck impact**: zero checks broken; one new check implied (cold steam → snow). The three-liquid density-stack check already covers brine.
- **Ticket 05 input**: `SEED + BRINE` kill rule persists unchanged now that the loop is locked; Seed's verdict fits both damp-soil germination and salt-water death.
- **Ticket 07 inputs** now include the snowfall pairing alongside quench and damp-soil germination.
- **Presets**: no liquid verdict forces preset rework from this bucket (Terrarium's soil bed remains ticket 03's note).
- Glossary: **Physical plausibility** sharpened (self-heating stores); **Snowfall** added to `CONTEXT.md`.
