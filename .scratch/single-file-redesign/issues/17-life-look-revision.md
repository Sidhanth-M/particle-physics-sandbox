# Life look revision — Fungus as purple creep, Plant restyle or cut

Type: grilling
Status: open

## Question

Amends [Verdicts: life & organics](05-verdicts-life-and-organics.md) (which kept all nine): after seeing them in play, the user says "I also don't like how fungus looks… I think it would be better if it looked like vines and was colored purple" and "not happy with plant's look might be better to cut."

**Fungus** — restyle, not just recolor: the palette is already purple (`#7c5f92 #9a78b4 #e6dcf0 #cfc2de`, `src/materials.js`), so what reads "mushroom" is the `mushroom` stamp and the upright grower. Decide:

1. What "looks like vines" means mechanically: switch Fungus to the creeping/surface-hugging growth pattern? Then differentiate it from actual Vine (re-differentiated in ticket 05 as the downward surface-hugging grower) — by growth trigger, by rotting-wood behavior, by palette?
2. Fate of the `mushroom` stamp (`src/stamps.js`) and whether a new procedural shape replaces it.

**Plant** — genuine fork, user said "might be":

3. **Cut** Plant: id 29 sits mid-table, so VINE/FUNGUS/SPARK/PLASMA renumber — but that can ride the same scene-codec `VERSION` bump already opened by ticket 06's Plasma cut. Consequences to design around: Seed loses its germination target (`rule(SEED, WATER, PLANT, …)`, `src/reactions.js:59`) — does Seed die too, sprout something else, or stay inert decoration? Forest preset, `sprig` stamp, and the selfcheck plant/forest checks all go.
4. **Restyle** instead: what would Plant need to look like to earn its slot?

Answer with the Fungus design (pattern + palette + stamp) and the Plant verdict — cut or new look — ready to implement.
