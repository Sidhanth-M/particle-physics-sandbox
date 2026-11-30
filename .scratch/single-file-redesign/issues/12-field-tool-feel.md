# Field-tool feel — wind, well, scatter

Type: prototype
Status: open

## Question

User verdicts on the three field tools:

- "Wind is super weak and has no affect most of the time and is unintuitive."
- "gravity well is super weak cannot play around with it even with max size" (today: `wellPower: 3`, radius `(size−1)·3`, `src/tools.js:68–78`).
- "scatter doesn't make sense and is unintuitive and visuall I don't see a difference" (scatter = fraction of footprint cells a granular pour fills, 62% default, `src/tools.js:159`).

Build **one playable tuning prototype** (single HTML file per the consolidation approach, linked from this issue) with live sliders for wind force/behavior, well radius/strength, and scatter — plus cheap interaction alternatives worth A/B-ing (e.g., drag-distance-scaled wind, click-to-place persistent well, visible particle spray instead of silent cell-skipping). Per the user's standing preference: show the artifact as soon as it runs; numbers and interaction shapes get decided against it, not estimates.

Decide: new defaults, whether scatter survives as a concept (vs always-solid pour vs visible spray), and whether wind/well need different *interactions* rather than bigger numbers.
