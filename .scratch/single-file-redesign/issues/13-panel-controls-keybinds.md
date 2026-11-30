# Panel layout, transport controls, and keybinds

Type: grilling
Status: open

## Question

Settle the user's control-layout verdicts into one concrete plan:

1. **Undo/Redo buttons** must leave the scene drawer (currently buried as `smallButton`s in the history grid, `src/ui.js:399–400`). Where do always-visible buttons live?
2. **Step button** — user: "the blue button under sim speed and next to play and clear is unintuitivie and looks like it's useless, stops sim if not already and moves it forward like a tiny tiny amount which is not something we need." Remove the button? Keep `.`-key frame-stepping? Drop both?
3. **Default speed button** next to Sim speed: one click returns to 1.0× without starting or stopping time. Confirmed wanted — place it and define its exact behavior.
4. **Keybinds**: user keeps Space (pause), `[`/`]` (size), F (fullscreen), `?` (guide), Esc (close), and wants additions for undo/redo; the rest (1–9 materials, Q/E tool cycle, `.` step, X/Y mirror, C clear, 0 eraser, Z/R) "don't feel like nessesary keybinds". Decide the kept set — and whether cut actions survive as mouse-only or move under modifiers.
5. **Keybind help** must leave the scene drawer footer (`index.html:187–198`) — where does it live instead (inside the guide? an overlay on `?`)?
6. **Fullscreen button** affects the window, not the simulation ("seems out of place") — keybind-only, world bar, or gone?

Answer with the final layout: what the main panel bottom block shows, what the world bar carries, what the drawer keeps, and the definitive keymap.
