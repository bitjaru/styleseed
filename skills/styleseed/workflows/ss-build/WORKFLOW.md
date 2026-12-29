---
name: ss-build
description: Build a screen with StyleSeed's composed method, then run the code and pixel gates before presenting. Use when building or rebuilding a screen; sets up the project first if needed.
argument-hint: "[what to build]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash, WebFetch
---

Before this workflow, follow the once-per-session [update preflight](../ss-update/references/update-preflight.md).


# Build with the composed StyleSeed method
## Registry-first artifact boundary

When `.styleseed/project.json` and `.styleseed/artifacts/index.json` exist, resolve the requested artifact ID first, then read only `.styleseed/bundles/<artifact-id>.md` and `.styleseed/manifests/<artifact-id>.json`. Never fall back to the global legacy bundle for a registry project. Legacy projects may use `.styleseed/effective-rules.md` only when no registry exists.

The build method is the product. Score and screenshots are auxiliary evidence, not the source
of design judgment.

## Step 1 — Establish the rule set before code

If either `.styleseed/project.json` or `.styleseed/artifacts/index.json` exists, require a
complete, valid registry and resolve the requested artifact with the installed resolver's
`scripts/resolve-context.mjs --project-root . --artifact <artifact-id> --agent <agent>`.
Read `.styleseed/bundles/<artifact-id>.md` and preserve `.styleseed/manifests/<artifact-id>.json`
as provenance. Do not create `STYLESEED.md`, restart setup, or use a legacy bundle because a
registry is incomplete, invalid, or lacks a compiled output. Resolve missing scope with the user.
For changes spanning multiple artifacts, resolve and check each affected artifact separately.

Only when neither registry file exists, use the legacy path: if `STYLESEED.md` is missing,
run `/ss-setup` before UI code; otherwise preserve it. Invoke `/ss-resolve` (Claude Code) or
`$ss-resolve` (Codex) with `--from-lock STYLESEED.md --agent <agent>`, read
`.styleseed/effective-rules.md`, and preserve `.styleseed/manifest.json`. The resolver also writes
`.styleseed/system.css`, which sets the sizes the bundle lists under "Sizes this project draws" (`product-ui` only), and
`.styleseed/palette.css`, the colour roles of a palette it generated, which have no value without it. Import each once
in the project's global stylesheet, with the other `@import` lines, as plain CSS, not inside `@layer` and not through
`@import … layer(…)`; when the project has no global stylesheet yet, add the imports when the stylesheet is created.

When the artifact selects a `reference:` grammar and `.styleseed/briefs/<artifact-id>.md` exists,
read the brief after the bundle. If its verdict section is empty, ask the user that one question
(what is wrong with the current screen?) before building. The bundle wins any conflict with the brief.

If a supplied visual reference (screens, a URL, a design export) is not represented by the selected grammar, use
`/ss-reference` within the selected project boundary. A service named without one ("like Notion") is not a supplied
reference: unless it is one of the measured systems, say in one sentence that StyleSeed has not measured it and what
you take from the words instead, as setup's step 4 says. Never reduce an unfamiliar reference to a palette swap or
replace approved project choices without human approval. Do not load `llms-full.txt` after
resolution succeeds.

## Step 2 — Compose, do not improvise

The compiled bundle already composes the authority order: core invariants → selected grammar →
surface adapter → domain/page → brand recipe → optional profile → bounded lock → craft baseline. Use the
manifest selection and source hashes to detect drift. Open a full source document only when the
bundle points to a genuine ambiguity; do not reassemble the handbook ad hoc.

Before code, record the effective rule set in one line, for example:

```text
operations-console × SaaS × dashboard × enterprise-workbench × swiss × locked brand tokens
```

This line is your own record. To a person who does not work with design vocabulary, do not say it.

Resolve conflicts by authority. A profile or lock cannot waive task fitness, coherence, or
accessibility.

## Step 3 — Build with design judgment

- Make the grammar's user job and primary decision visible in the first viewport.
- Establish task-appropriate attention: a primary decision, reading promise, or coordinated
  comparison regions. Equivalent panels may share weight; do not add novelty to break repetition.
- Use the grammar's composition, density, type, color, surface, imagery/data, action, state,
  responsive, and motion contracts.
- Use the recipe's containment, geometry, control, collection, and navigation morphology.
  When the document holds one artifact, set `data-styleseed-recipe="<id>"` on the document root
  (`<html>`), so content rendered into `body` (dialogs, sheets, popovers, select menus) takes the
  recipe too. When a document holds several artifacts, set `data-styleseed-recipe="<id>"` on the
  artifact root when using bundled pattern components; the engine scopes spacing per artifact root
  the same way.
- In a `product-ui` project without a registry, every button, field, select, card, list row, and section you write or reuse
  reads its height, corner, padding, and gap from the variables the bundle lists under "Sizes this project
  draws". A smaller button is `calc(var(--ss-control-height) - 4px)`. Do not write the px in their place and do
  not declare these variables again: a size changes through another look or a recorded entry.
- Use product-specific content and evidence. Never copy the StyleSeed demo or a reference screen.
- Implement loading, empty, error, focus, reduced-motion, and responsive behavior where relevant.

For spacing work, use the resolver's [spatial roles guide](../ss-resolve/references/spacing.md).
Read any compiled `spacing` section before choosing gaps. Map its scoped variables to existing
components and preserve undeclared roles. Group related content deliberately; do not multiply
nested insets or shrink type to achieve density. An implementation must consume the variables;
config alone does not change rendered layout.

## Step 4 — Code gate loop

For interactive work, name the required user outcomes before testing: for example, a saved
setting survives reload, a failed save preserves the draft, or a viewer cannot perform an
editor action. Reuse the project's real implementation and test tools; a disconnected demo
or a source-text assertion does not establish that the action works.

Registry builds record applicable outcomes as `validation.functional.scenarios` in the artifact
and cover the tests and their implementation dependencies with `implementation.sourceRoots`.
Use the installed `ss-score` reference `references/functional-checks.md` to run and retain
evidence. A failed, skipped, missing, or unexecuted required scenario blocks completion even
with a high code score. If the available runner cannot execute the project, report the exact
unverified outcome; do not omit its requirement to obtain a pass. Static artifacts may omit
functional scenarios with an explicit not-applicable explanation.

Run `/ss-score` on the actual implementation. In a project without a registry the checker and the evidence gate do not
run: score against `.styleseed/effective-rules.md`, run the greps of `/ss-lint`, and record that the number is your own
reading. The score must name the effective rule set and
check both core invariants and grammar-specific tells. Fix the highest-gain failures and
re-score for at most three correction passes, stopping earlier on ≥80. Prioritize broken flows
and core failures before optional score gains. If it cannot pass, record the actual score and
report the remaining failures; do not restart the pass budget by invoking a different skill.

## Step 5 — Pixel gate loop

For every renderable artifact, invoke `/ss-verify`: use the adapter renderer, inspect every
required viewport/frame/page and relevant state, fix perceptual failures, and re-render. If no renderer
is available, say the visual gate was skipped; never imply it passed.

In a `product-ui` project with a lock (no registry), measure every new or changed screen the way setup measures the
first one, not only the first screen:

```bash
node <installed-ss-verify>/scripts/drift-report.mjs <url of each new or changed screen> \
  --out .styleseed/evidence/drift/<date> --project-root . --structure --sizes --gate \
  --browser <path to the project's playwright/index.mjs>
```

A failure of this gate is a pixel failure: fix it and measure again. When the project has no Playwright, report the
screen as not checked, as `/ss-verify` says.

## Step 6 — Present with proof

Report in plain words and in this order:

- what the person chose;
- what is StyleSeed's default, not measured;
- what you chose yourself: always the text sizes and the row heights, and any colour or exact shade they did not give;
- how to see the result, in words the person can follow: the address you opened for them, or that you opened it in
  their browser; never a terminal command, a file name, "bundle", or "manifest"; when it keeps any data, where the data
  is kept;
- what was checked and at which screen widths, what still fails, and what was not checked;
- only in a section for a developer, when the report has one: the files, that is the project's configuration or
  `STYLESEED.md`, the bundle and the manifest, the entries recorded, and what you changed.

The score and the rule set are your own record: leave them out, and add the rule set and why it fits only for a person
who works with design vocabulary.

## Rules

- Grammar before code; code gate after build; pixel gate last.
- Output grammar is functional. Brand recipe is morphological. Aesthetic profile is optional.
  Neither substitutes for the grammar or permits a brand clone.
- The primary action must remain identifiable; additional color is permitted only where the
  grammar gives it stable semantic or categorical meaning.
- Re-read the lock and grammar on every UI change.
