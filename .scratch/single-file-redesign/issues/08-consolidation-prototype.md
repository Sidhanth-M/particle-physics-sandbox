# Consolidation prototype — a single file you can react to

Type: prototype
Status: claimed
Blocked by: 01
Assignee: Sidhanth Manapetty (ox-alpha session, 2026-08-25)

## Question

What does the consolidated build actually look like at full fidelity? Produce a **throwaway single-file draft**: all 17 modules flattened into one inline `<script type="module">`, hand-rolled CSS replacing Tailwind per ticket 01's answer, selfcheck inlined query-gated per ticket 01. Link the artifact from this issue (e.g. `.scratch/single-file-redesign/assets/single-file-draft.html`) rather than pasting it.

The artifact must report: final unminified size **against ticket 01's soft ~500 KB ceiling**, flattening order chosen, any identifier collisions the audit hit, whether `?selfcheck` passes from the single file **over `file://`**, and that it renders with zero network requests. Decisions about size get made against this artifact, not estimates — then the draft itself is discarded in favor of the real implementation session.

## Comments

**Prototype built and verified, 2026-08-25** — awaiting human reaction before resolution.

**Artifact**: [`assets/single-file-draft.html`](../assets/single-file-draft.html) — double-click it (runs over `file://`; add `?selfcheck` for the check suite). Builder: [`assets/build-draft.mjs`](../assets/build-draft.mjs) (throwaway, per ticket 01's no-build-step decision). Screenshots: [`draft-normal.png`](../assets/draft-normal.png), [`selfcheck-draft.png`](../assets/selfcheck-draft.png) vs original baseline [`selfcheck-original.png`](../assets/selfcheck-original.png). Full measurements: [`build-report.md`](../assets/build-report.md).

**Every constraint the ticket asks about is met:**

- **Size: 247.0 KB unminified / 74.4 KB gzipped** — half the ~500 KB soft ceiling, so ticket 01's size decision stands (only a result past the ceiling would reopen it).
- **Selfcheck over `file://`: 57/57 pass**, identical set to the original app served over http (baselined side by side).
- **Zero network requests** — the original makes 18 (Tailwind CDN + 17 module files). Tailwind replaced by a generated 197-utility hand-rolled CSS layer + minimal preflight, with mechanical coverage proof over every `class=` attribute and every JS-built `className`/`classList` string.
- **Renders with parity** — header, world bar, material chips, tool rail, sliders, and the default scene are visually indistinguishable from the original in headless-Chrome screenshots.
- **Collisions: zero.** The identifier audit found no duplicate top-level declarations across all 17 modules — no renames needed.

**Flattening order** (imports-first, verified in browser): materials, shaders, grid, particles, stamps, reactions, electric, explosions, heat, sim, codex, renderer, scene, tools, ui, **selfcheck, main**.

**Two findings the implementation session must honor** (both bit during verification):

1. Concat order must respect the **call graph**, not just imports: selfcheck's top-level `const results` must initialize before main's synchronous `runSelfChecks()` call. A dynamic `import()` guaranteed this before; in one file selfcheck's section must sit before main's (first draft put it last and died in the TDZ).
2. The dynamic-import line must be **deleted, not converted into a call** — main already invokes `runSelfChecks()` on the next line.

**Open to react to**: open the draft, click around, compare against the current app. If the look and the numbers are acceptable, this ticket closes and ticket 09 can cite the measured approach. (Optional: the prototype skill suggests committing throwaway artifacts to a side branch; so far everything in `.scratch/` has stayed untracked, so I left it on disk — say the word if you want it on a branch.)
