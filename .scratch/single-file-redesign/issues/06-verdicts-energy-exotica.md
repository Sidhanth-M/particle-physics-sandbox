# Verdicts: energy & exotica

Type: grilling
Status: resolved
Assignee: Sidhanth Manapetty (ox-alpha session, 2026-08-24)
Blocked by: 02

## Question

For each material below: **keep / cut / change**:

| Material | Current gist |
|---|---|
| Fire | short-lived, self-heating to 950, doused by water, spawns smoke |
| Smoke | fading gas byproduct |
| Spark | sole electric charge source (survivor of the battery cull); arcs ≤3 cells, ignites neighbours |
| Plasma | hottest spawner (3200); gates several otherwise-unreachable melt points |
| Emitter | pours any `aux` material forever — permanence question echoes the battery lesson |
| Acid Vapor | airborne corrosion gas from acid bites |

Plus one field-level disposition:

- **Legacy `flammability`** (`src/materials.js:131`, used when painting fire directly, `src/tools.js:131`): fold into `ignitionTemp` semantics, formalize it, or delete it?

Key tension: cutting **Plasma** strands melt points that only something at 3200 °C can reach (Obsidian et al.); cutting **Emitter** removes the only unlimited-source tool. Decide under the pillars from ticket 02.

> Constraints inherited from [Verdicts: liquids & phase pairs](04-verdicts-liquids-phase-pairs.md): (1) Oil's one job is claimed there as *the fuel that floats on water and burns long and slow* — Gasoline's verdict here must take the fast-flash-fire niche, not contest Oil's. (2) The self-heat ruling: capped self-heat on a destructible material is a store that fights back, not a banned permanent source — Plasma and Fire are judged under that reading.

## Answer

Resolved by grilling session, 2026-08-24; all seven decisions confirmed explicitly by Sidhanth. Facts established first:

- **Plasma's stated niche is stale.** Zero references outside its own table row (no reactions, presets, selfchecks, or electric code), and nothing needs 3200 °C — Metal's 1500 °C is the roster ceiling, Thermite exists to beat it, and the heat tool caps at 6000 °C (`tools.js`).
- **The emitter loophole is real**: `pourAt` uses whichever chip is selected (`tools.js`), so Fire + emitter tool = permanent flame source — the battery sin through the tool shed.
- **`flammability` survives only as paint permission** (`tools.js`): Wood (.12) and Oil (.06) are the sole holders, so the flame brush refuses to light gasoline or gunpowder directly.

| Material | Verdict | One job |
|---|---|---|
| Fire | keep as-is | the flame burning fuel throws off — capped self-heat is a legal store (liquids ruling), doused by water |
| Smoke | keep as-is | combustion evidence; judged as a byproduct, not an actor (P3, not P1) |
| Spark | keep as-is | sole charge source by doctrine (`electric.js` header); ~8 named checks pin it in place |
| Plasma | **cut** | — |
| Emitter | keep as-is + tool ruling | permanent matter source (Player instrument); aux restricted to matter materials |
| Acid Vapor | keep as-is | the airborne evidence an acid bite leaves behind |

### Rulings

- **Plasma cut** — first cut of the effort, justified by the one-job rule rather than vibes: no niche exists, and "hottest spawner" overlaps Thermite / Lava / Molten Metal while failing P3 (the codex line points at nothing a player needs). Consequences: Emitter renumbers 34→33, forcing a scene-codec `VERSION` bump (precedent commit c2b195c); zero selfcheck or preset fallout.
- **Emitter aux restriction** — pourable aux is matter materials only; selecting an ENERGY-category material while placing an emitter falls back to sand. P2 stays airtight: no field quantity (flame, charge) can be made perpetual through the tool.
- **`flammability` folded into `ignitionTemp`** — painting an ENERGY material succeeds iff the target has finite `ignitionTemp`. Deletes the legacy field and the `FLAMMABILITY` table. Behavior change: the flame brush now lights gasoline, gunpowder, plants, vines, seeds, fungus, and thermite directly — a poke-show buff (P1) that removes a parallel concept from tooltips (P3).
- **Gasoline niche served mechanically** — Gasoline's verdict row lives in [life & organics](05-verdicts-life-and-organics.md), but this fold hands it the fast-flash-fire slot outright: instantly paint-lit, ignites at 120 °C, burns out fastest (fuel 50). Ticket 05 inherits this as settled input.

### Consequences

- Selfcheck impact: zero checks broken (Plasma had none); no new checks implied.
- [Interaction matrix v2](07-interaction-matrix-v2.md): no new pair rules from this ticket; acid-vapor production breadth (should bites of other solids also smoke?) stays deferred there.
- Glossary: **Player instrument** sharpened — only matter flows through it, never a field quantity.
