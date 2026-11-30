# Verdicts: life & organics (and combustibles)

Type: grilling
Status: resolved
Assignee: Sidhanth Manapetty (ox-alpha session, 2026-08-24)
Blocked by: 02

## Question

For each material below: **keep / cut / change**:

| Material | Current gist |
|---|---|
| Seed | powder; germinates in water → Plant, killed by brine |
| Plant | grows upward when watered; burns → Ash; stamp 'sprig' |
| Vine | grows downward; burns → Ash |
| Fungus | rots wood; burns → Ash; stamp 'mushroom' |
| Ash | inert combustion residue powder |
| Gunpowder | powder; ignites 250 → detonate r9 p26 |
| Nitro | liquid; ignites 110 → detonate r18 p70 (biggest blast) |
| Thermite | powder; waterproof burn, burns at 90°/frame heat — the only thing that melts stone/metal |
| Gasoline | fast volatile liquid fuel; ignites 120, no ash |

Questions the pillars must answer: does the growth family (Seed/Plant/Vine/Fungus) pull its weight given its aux-budget mechanics (`reactions.js` growth pass)? Should Vine survive as distinct from Plant? Do four explosives (Gunpowder/Nitro/Thermite/Gasoline) overlap too much, or do their roles (chain-detonation, mega-blast, precision melting, flash-fire) stay distinct?

> Constraint inherited from [Verdicts: solids & structure](03-verdicts-solids-structure.md): the germination medium is already decided — seeds sprout from damp Soil, not open water. Seed's verdict here must fit that coupling, not re-open it.

> Constraint inherited from [Verdicts: liquids & phase pairs](04-verdicts-liquids-phase-pairs.md): the water → brine → salt loop is locked in full, so the `SEED + BRINE` death rule persists unchanged — Seed's verdict must fit both damp-soil germination AND salt-water death.

## Answer

Resolved by grilling session, 2026-08-24. Facts established first: Nitro and Gasoline have zero references outside their table rows (no presets, selfchecks, codex challenges, or comments); Gunpowder anchors four selfchecks plus the Demolition preset and is cited in the charge field's survival rationale; Thermite's 90°/frame burn is the only heat that passes stone's 1400 / metal's 1500 melt points (lava caps at its own 1300 `selfHeatCap`); Vine differs from Plant only in growth direction, density 520 vs 500, palette, and no stamp — nothing else references it; Ash is the `ashProduct` of six combustion rows and the counter for two selfchecks. None of the nine hold hotkeys.

### Verdicts

| Material | Verdict | One job |
|---|---|---|
| Seed | keep — changed | the propagule: sprouts on damp Soil, dies in brine |
| Plant | keep as-is | upward-growing greenery that drinks open water |
| Vine | keep — changed | **the surface-hugging grower** — extends only while touching solid support |
| Fungus | keep as-is | decomposer that rots wood |
| Ash | keep as-is | combustion residue — the visible aftermath every burn leaves |
| Gunpowder | keep as-is | chain-detonating powder (r9/p26) |
| Nitro | keep as-is | hyper-sensitive liquid mega-blast (r18/p70, ignites at just 110°) |
| Thermite | keep as-is | waterproof precision burn; the only heat past stone/metal melt points |
| Gasoline | keep as-is | fast flash-fire fuel (hot/short burn, no ash) |

### Rulings

- **Four explosives survive the one-job rule**: chain-detonation, mega-blast, precision-melt, and flash-fire are distinct roles, not overlap. Sensitivity IS Nitro's identity — it detonates from nearly any heat, punishing careless placement near fire/lava, where Gunpowder needs a real flame or a charge. Gasoline takes the fast-flash-fire niche ticket 04 vacated from Oil.
- **The growth family pulls its weight.** Ambient Terrarium-style cycles are P1 spectacle in their own right; the aux budget bounds both growth distance and per-frame cost (`HAS_REACTION` gates non-growing cells out of the pass). The family spans birth → growth → decomposition with no duplicated role.
- **Watering split — dampness is a germination gate, not a growth requirement.** Seeds sprout only from damp Soil (ticket 03), but mature Plant/Vine keep drinking open-water adjacency exactly as today. Ticket 07 designs "damp" without touching the watering rule.
- **Vine re-differentiation**: grows downward AND only while hugging a solid cell — cliff drapes, overhang curtains, underside creep: scenes Plant cannot make. Real vines need support, so the codex line writes itself. All stats otherwise unchanged.

### Consequences

- **No cuts in this bucket** → no id renumbering from these nine, no scene-codec bump (matches tickets 03 and 04).
- **Selfcheck impact**: the *plants grow from seed* check must rewrite from open-water sprouting to damp-soil sprouting; two new checks implied (damp-soil germination works; vine growth requires support). Every other check stays green — Demolition, thermite-underwater, spark-on-gunpowder untouched.
- **Presets**: Terrarium's open-water seed trick has been dead since ticket 03; Forest Fire's SEED band becomes inert filler until the preset-rework fog resolves. No new preset pressure from this bucket.
- [Interaction matrix v2](07-interaction-matrix-v2.md) inherits two mechanical designs: the damp-soil rule form, and vine hug-growth (a `tryGrow` change, not a pair-table row).
- Glossary: no new terms needed — Soil, Quench, and the existing vocabulary carried every ruling.
