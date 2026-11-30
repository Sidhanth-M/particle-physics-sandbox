# Canvas tool roster — cuts and relocations

Type: grilling
Status: open

## Question

The user reviewed the sandbox and ruled several canvas tools out or into question. Decide each under the design pillars (ticket 02) and the precedent that permanence was the battery's problem:

1. **Line / Rectangle / Filled-rect drag tools** (`DRAG_TOOLS` in `src/tools.js:81`; user: "remove the line rectangle filled box"). Straight cut of all three, or does one survive in a justified form?
2. **Emitter out of the material picker** (user: choosing Emitter from materials "should be removed (only allows sand and is unintuitive)"). Two forks: cut the Emitter material entirely — array renumber + scene-codec `VERSION` bump per the hard constraints, revisiting ticket 06's keep verdict — or keep the entity and relocate it to the tool rail with a real aux picker. Pick one.
3. **Mir X / Mir Y buttons** (and the X/Y keybinds): user says they "doesn't make sense and seems useless". Cut outright, or keep keybind-only?
4. **Square shape vs field tools**: the circle/square toggle only masks continuous paint footprints (`src/tools.js:97–103`); wind, gravity well, and the other field tools ignore it entirely (user: "toggleing to square doesn't work on things like explotion gravity well wind freeegun etc"). Make shape universal across every tool, or drop the toggle?

Answer with keep / cut / move per item, ready to execute without further decisions.
