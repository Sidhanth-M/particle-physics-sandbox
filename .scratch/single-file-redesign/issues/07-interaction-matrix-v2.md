# Interaction matrix v2

Type: grilling
Status: open
Blocked by: 03, 04, 05, 06, 10

## Question

With every material's verdict locked, redesign how materials touch:

1. **Explicit reaction table** (`src/reactions.js:48–70`, currently 10 rules): which pairs stay/become/stop being explicit? Design stance so far: pair rules exist only when the outcome depends on *which two* materials touch — hold, revise, or replace that rule?
2. **Corrosion pass** (`src/sim.js` directional rates down .5 / sides .18 / up .08): keep rates, retune, or rethink?
3. **Charge coupling** (`src/electric.js`): arc-ignition threshold (IGNITE_HEAT 55) and resistive heating — do they interact with the new roster correctly?
4. **Explosion heat dump** (`force·26`) and debris throw rate: tuned for the new explosives set?
5. **Emergent couplings** worth promoting to explicit (or vice versa)?

**Decided couplings awaiting mechanical design** (verdicts locked in [Verdicts: solids & structure](03-verdicts-solids-structure.md)):
- *Silicate quench*: molten glass + violent water contact → Obsidian; the slow 1000° freeze into Glass stays. Pair-rule form and probability designed here, plus a selfcheck.
- *Damp-soil germination*: Seed + damp Dirt → Plant replaces the open-water rule; "damp" needs defining (dirt adjacent to water? watered after placement?), plus a selfcheck.
- *Snowfall* (from [Verdicts: liquids & phase pairs](04-verdicts-liquids-phase-pairs.md)): steam condensing in freezing conditions yields Snow instead of Water — how snow gets a production path. The threshold's relationship to the existing 90° condense point is designed here, plus a selfcheck.
- *Vine hug-growth* (from [Verdicts: life & organics](05-verdicts-life-and-organics.md)): vines extend only while touching a solid cell — cliff drapes, overhang curtains. A `tryGrow` change, not a pair-table row; the adjacency test's exact form is designed here, plus a selfcheck.

Scope note from ticket 05: dampness is a **germination gate only** — mature Plant/Vine keep the open-water watering rule unchanged, so "damp" needs defining solely for sprouting. The *plants grow from seed* selfcheck rewrites to sprout from damp soil at the same time.

Constraint: whatever changes must keep `src/selfcheck.js` physics invariants green (hysteresis gaps, reachable transitions) or consciously revise the checks with the roster.
