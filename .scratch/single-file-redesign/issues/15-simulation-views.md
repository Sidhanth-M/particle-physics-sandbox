# Simulation views — surfacing and expansion

Type: grilling
Status: open

## Question

The user asked for "different views of the simulation… for example I want a heat map" — but five views already ship (Normal / Heat / Density / Charge / Chunks, `viewGrid` in the world bar popover, `index.html:74`). This is a **discoverability failure**, not a missing feature.

1. Diagnose why the current affordance failed (collapsed popover? abstract chip labels?) and pick the surfacing mechanism: always-visible view strip, keybinds + on-canvas badge, or something else.
2. Which additional render modes earn a slot — e.g., a temperature view with a color-scale legend, corrosion/structural health? Judge each under P3 (teachable in one line).
3. Should switching views be louder (named mode, transition) so users notice the world changed?

Answer with the final view roster and the mechanism that makes it impossible to miss.
