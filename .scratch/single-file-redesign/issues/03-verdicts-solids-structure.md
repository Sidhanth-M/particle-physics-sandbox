# Verdicts: solids & structure

Type: grilling
Status: resolved
Blocked by: 02
Assignee: Sidhanth Manapetty (ox-alpha session, 2026-08-24)

## Question

For each material below: **keep / cut / change**:

| Material | Current gist |
|---|---|
| Wall | near-indestructible terrain (corrResist .85, blastResist 9) |
| Stone | rigid; melts 1400 → Lava |
| Wood | burns in place at 300 → Ash |
| Glass | melts 1250 → Molten Glass; made by sand + lava contact |
| Obsidian | tough; corrResist .95, blastResist 12; melt 1300 → Lava |
| Metal | conductor; conductivity 1, blastResist 6; melts 1500 → Molten Metal |
| Dirt | inert filler powder, high friction — prime cut candidate? |
| Sand | the titular material; melt 1200 only via lava contact |

Questions the pillars must answer: is Dirt earning its slot as inert filler or is it cut fodder? Should Obsidian have a real origin (it currently has no natural production path)? Is Wall's near-indestructibility right for the fantasy? Does Sand deserve richer identity beyond being the default brush?

## Answer

Resolved by grilling session, 2026-08-24. Facts established first: Dirt has zero references outside its own table row (no reactions, selfchecks, presets, hotkeys); Obsidian has no production path anywhere (paint-only); Sand anchors the glass lineage and three named selfchecks.

| Material | Verdict | One job |
|---|---|---|
| Sand | keep as-is | the approachable default powder that becomes glass |
| Dirt | keep — changed | **Soil**: seeds sprout from damp dirt |
| Stone | keep as-is | world floor + lava↔stone thermal-loop backbone (hysteresis-constrained melt point stays) |
| Wall | keep as-is | the indestructible stage hosting contained shows (pillars-blessed) |
| Wood | keep as-is | combustion anchor: burns in place to ash, tree-stamp trunk |
| Glass | keep as-is | slow-cooled silicate; blast-brittle reads right |
| Metal | keep as-is | sole heat+charge dual conductor, thermite-meltable |
| Obsidian | keep — changed | **quench-born** volcanic glass |

### The two changed verdicts

- **Dirt → Soil**: germination moves entirely to damp soil. `SEED + WATER → PLANT` (open-water sprouting) dies as a rule; sprouting requires damp dirt. This breaks today's Terrarium preset trick (seed band sprouting over open water) — the preset gets a soil bed during preset rework. Stats unchanged (steep-pile friction 0.7, fast acid erosion all still fit soil).
- **Obsidian → quench-born**: violent cooling of molten silicate on water contact yields Obsidian instead of waiting for the slow freeze into Glass. Slow cool → Glass, quench → Obsidian; real-world obsidian *is* flash-cooled volcanic glass, so the codex line writes itself. Lava + water stays stone, so the existing lava-quenches-to-stone check is untouched. Stats unchanged (corrResist 0.95 / blast 12).

### Consequences

- **No cuts in this bucket** → no id renumbering, no scene-codec `VERSION` bump.
- **Selfcheck impact**: zero checks broken; two new checks implied (quench yields obsidian; seeds sprout on damp soil).
- Mechanics of both new couplings (pair-rule form, probabilities) are designed in [Interaction matrix v2](07-interaction-matrix-v2.md), which now lists them as decided inputs.
- [Verdicts: life & organics](05-verdicts-life-and-organics.md) must fit Seed's verdict to damp-soil germination rather than re-opening it.
- Glossary: **Soil** and **Quench** added to `CONTEXT.md`.
