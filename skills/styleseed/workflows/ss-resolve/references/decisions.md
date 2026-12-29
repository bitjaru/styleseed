# Project decisions: the decisions ledger

StyleSeed exists to keep one product's decisions across screens and sessions. A catalog default
says what to prefer when nobody has decided; once someone with the authority to decide has decided,
the project records it so the next screen, the next session, and the next agent start from that
decision instead of the default. The ledger is that record. It lives in the project, not in the
catalog: StyleSeed's rule catalog never holds a project's decisions.

## Configure

`.styleseed/project.json` accepts an optional top-level `decisions` array next to `spacing` and
`tokens`:

```json
"decisions": [
  {
    "id": "D-001",
    "kind": "decision",
    "axis": "controlHeights",
    "values": [36, 44],
    "statement": "Form controls are 36px; primary page actions are 44px.",
    "approvedBy": "design lead",
    "date": "2026-11-10",
    "source": "review:batch-01#2"
  },
  {
    "id": "D-002",
    "kind": "exception",
    "to": "D-001",
    "rule": "CRAFT-control-heights",
    "axis": "controlHeights",
    "values": [32],
    "scope": { "screens": ["orders"], "artifacts": ["app-orders"] },
    "statement": "The orders table toolbar uses 32px filter controls.",
    "approvedBy": "bitjaru",
    "date": "2026-11-10"
  }
]
```

| Field | Rule |
|---|---|
| `id` | Required. `D-` and three or more digits, unique in the project. Entries are compiled in id order. |
| `kind` | Required. `decision` or `exception`. |
| `rule` | Optional. A rule id from the catalog. On an exception it must be a `default` rule. |
| `to` | Exception only, optional. The id of a `decision` in this ledger on the same `axis`. An exception names `rule`, `to`, or both: it has to say what it is an exception to. |
| `axis` | Optional. One of the measured drift axes (`accent`, `ink`, `canvas`, `spacingBase`, `spacingScale`, `typeSizes`, `radii`, `fonts`, `controlHeights`), one of the six structure axes the drift report measures with `--structure` (`tableRowHeights`, `listItemHeights`, `headingSizes`, `sectionGaps`, `primariesPerSection`, `transitionDurations`), or one of two corner axes the drift table does not compare. `controlRadius` is the corner of buttons and of the other controls that share it; this version records it, draws it in a project without a registry (`.styleseed/system.css`), does not compare it in the drift table, refuses `scope` and exceptions on it, and treats it as the project's decision, while the key of the same name in `engine-defaults.json` is a brand recipe's value. `fieldRadius` is the corner of inputs, selects, and textareas; this version records it, draws it in a project without a registry, does not compare it in the drift table, and refuses `scope` and exceptions on it. Without an axis the entry is prose: it reaches the bundle but the drift report cannot measure it. |
| `values` | Required with `axis`, forbidden without it. 1–24 values. Colour axes take exactly one `#RRGGBB` (stored upper case); `spacingBase` exactly one positive integer; `primariesPerSection` exactly one integer ≥ 0, meaning "at most this many primary actions per section"; `controlRadius` and `fieldRadius` exactly one whole number from 0 to 200, or 999 for a pill; `fonts` family names of 1–80 characters; the other axes numbers ≥ 0 (sorted, de-duplicated): px for the heights, sizes, and gaps, ms for `transitionDurations`. |
| `scope` | Optional. `screens` (drift-report labels such as `settings` or `billing-history`) and/or `artifacts` (artifact ids). No scope means the whole project. |
| `statement` | Required. One line, at most 300 characters. This is what an agent reads. |
| `approvedBy` | Required. Who approved it, at most 80 characters. |
| `date` | Required. `YYYY-MM-DD`. |
| `source` | Optional. Where it was decided, at most 200 characters: a review batch, a reference fact, a meeting. A decision proposed from an approved reference contract reads `reference:<slug>#<fact-id>` (for example `reference:ops-console#density.table.rowHeight`), or `reference:<slug>#tokens.<axis>` for a token axis. A proposal from `propose-system.mjs` reads `corpus:<run>#<claim>@<page type>/<viewport>`, `measured:<slug>#tokens.<axis>` (or `#<fact id>`), or `engine-default:<what> (not measured)`; values the person added themselves are listed after `chosen:`. An entry from `propose-system.mjs --like` reads `system:<id>@<run>#<claim>`: the id of a measured system on the page of measured systems, the date of the run, and the reading (`button.height`, `button.radius`, or `field.radius`), for example `system:cloudscape@2026-11-16#field.radius`. A `controlHeights` entry from `propose-system.mjs --default-height <px>` starts with the token `default-height:<px>; ` and then names its basis in one of these forms, as `own-screens:<date>#controlHeights`, as `system:<id>@<run>#button.height`, or as `chosen: <px>`: the source matches `^default-height:([1-9][0-9]*); (.+)$`, and the height is one of `values`. The token names the default control height of the family; a rest that starts with `engine-default:recipe.` means the person took the brand recipe's own default. To record a default control height, print its entry with `propose-system.mjs --default-height <px>` and keep `source` as printed. In a project without a registry `.styleseed/system.css` draws that height, or the height of the project's look when the person took the brand recipe's own default (see "A project without a registry"); a registry project records it and does not draw it. |

The resolver validates the ledger with the rest of `project.json`. It refuses, with the entry id and
what to change: duplicate ids, unknown rule ids, an exception without `rule` or `to`, a `to` that is
missing or decides a different axis, `values` without an axis, a colour axis with more than one
value, two project-wide decisions on the same axis, two scoped decisions on the same axis whose
screens or artifacts overlap, a `scope` on `controlRadius` or `fieldRadius`, an exception on either of
them, and a `radii` decision, project-wide or scoped, that does not hold the value of each recorded
corner (an exception on `radii` does not count; the message names the `radii` entry, the corner entry,
and the value to add to the decision). A scoped decision may coexist with a project-wide one on the
same axis, except on the two corner axes; the scoped one wins on its screens and artifacts.

## Decision versus exception

- A **decision** fixes the value set for an axis: for the whole project, or for the screens and
  artifacts in its scope. It outranks a catalog default. It never outranks an invariant.
- An **exception** adds allowed values on top of a decision (`to`) or a default rule (`rule`), for the
  screens and artifacts in its scope or for the whole project. It does not remove anything.

**Exceptions never apply to invariants.** An exception whose `rule` is an invariant (for example
`INV-04-controls-operable`) fails the resolve: `D-002: exceptions cannot waive an invariant
(INV-04-controls-operable)`. Invariants bind everywhere; if one seems wrong for the project, that is
a conversation about the catalog, not an entry in the ledger.

**`approvedBy` is a record, not authentication.** StyleSeed does not verify who wrote the entry.
The name says who the team holds responsible for the decision; repository history and review are
what make it trustworthy. A self-assigned name is not an expert approval.

## In the bundle

The resolver compiles the entries that apply to an artifact (no `scope.artifacts`, or a list that
includes the artifact id) into the bundle's **Rules in scope** section, between the intro and the
invariants:

```
## Project decisions

Recorded in `.styleseed/project.json`. A decision outranks a default; it never outranks an invariant.

- **D-001** (decision · controlHeights = 36, 44 · approved by design lead, 2026-11-10): Form controls are 36px; primary page actions are 44px.
- **D-002** (exception to D-001, CRAFT-control-heights · controlHeights + 32 · screens: orders · approved by bitjaru, 2026-11-10): The orders table toolbar uses 32px filter controls.
```

A default rule with an applicable exception ends its line with ` Project exception: D-002.` Entries
scoped to other artifacts are left out. With no applicable entry the section is absent and the
bundle is byte-identical to a project without a ledger. The rules section is a hashed source, so a
ledger change that reaches an artifact's bundle changes its method hash and `resolve-context.mjs
--check` exits 2; any ledger change also changes the `project.json` input hash.

The bundle of a project without a registry also has the section **Sizes this project draws**, with any ledger: each
size, its variable, its value, and whether an entry or the look sets it.

## In the drift report

`ss-verify/scripts/drift-report.mjs` reads the ledger from `.styleseed/project.json` when
`--project-root` points at a complete registry (a registry that fails to load stops the report),
and from `--decisions <file.json>` (an array in the same shape) for projects without a registry.
Given both, the file is appended and the combined ledger is validated as one.

The drift report measures screens, so it applies entries by screen label: an entry without scope
covers every screen, `scope.screens` covers those labels (a `?state=` variant by its base label).
An entry scoped only to artifacts names no screen; it shapes bundles but the drift report does not
apply it. Add `scope.screens` to make it measurable.

- A **decision** is the baseline for the screens it covers, replacing the registry palette or the
  majority. Colour axes and `spacingBase` compare against the decided value (`near` still applies to
  colours); set axes compare against the decided set. A value outside it reads `violates D-001`
  instead of `different` or `+extra`.
- A value an **exception** covers reads `approved D-002` and counts as neither drift nor violation.
- The six structure axes are measured only with `--structure`. With it, a decision on
  `tableRowHeights`, `listItemHeights`, `headingSizes`, `sectionGaps`, or `transitionDurations` is the
  allowed set for its row (a value outside it reads `violates D-…`), and a `primariesPerSection` decision
  is a maximum (a screen with more primaries in one section reads `violates D-…`). Without
  `--structure` such an entry is listed once in the verdict as `Not measured (pass --structure)` and
  in `drift.json` as `decisions.notMeasured`; it neither applies nor fails.
- A decision on `controlRadius` or `fieldRadius` is recorded and not compared here: the probe reads every
  painted corner into one `radii` set and does not keep a button's corner apart from a field's. Such an
  entry is listed once in the verdict as `Recorded; the drift table does not compare a button's or a field's
  corner`, with its id and title, and in `drift.json` as `decisions.notChecked`; it neither applies nor
  fails, with or without `--structure`. The `radii` decision that holds the corner is checked as before. In a
  project without a registry, `--sizes` says whether the recorded height and corners reach a screen and whether its
  buttons and fields follow them (`ss-verify/WORKFLOW.md`, Step 5).
- Axes no entry touches behave exactly as without a ledger.
- Violations count on at-rest screens, and on state variants for the accent, as drift does.
  `drift.json` carries `decisions: { applied, violations, excepted, entries }`, plus `notMeasured` and
  `notChecked` when they list an entry; `DRIFT.md` adds the statuses to its legend and lists the recorded
  entries it applied.
- `--gate` exits 3 on at-rest drift on accent, ink, canvas, or spacing base **or** on any decision
  violation, and names both. A screen whose only deviations are approved exceptions passes.

With `--faults`, an exception that names a default `rule` and no `axis` applies to the render faults of
that rule on the screens it covers, by the same labels, and turns each such finding `approved` (the
whole screen, since no selector is stored; see `ss-verify/references/render-faults.md`). An invariant
cannot be waived this way: the ledger refuses an exception whose `rule` is an invariant, so a render
fault under an invariant always counts.

## Proposed from a reference contract

An approved generated reference contract (`.styleseed/rulesets/<slug>/evidence.json`, see
https://github.com/bitjaru/styleseed/blob/main/engine/REFERENCE-COMPILER.md) can propose entries for its kept facts and kept token axes:

```bash
node <installed-ss-reference>/scripts/compile-contract.mjs --project-root . --slug ops-console --propose-decisions
```

It prints entries without an `id` to stdout and writes nothing. Paste the ones the team wants into
`decisions` and give each a `D-` number. `approvedBy` is the contract's reviewer and `date` its approval
date; edit either if the person deciding for the project is someone else. Mappings: the token axes
`spacingBase`, `spacingScale`, `typeSizes`, `radii`, `fonts`, `controlHeights` keep their names;
`density.table.rowHeight` → `tableRowHeights`, `density.list.itemHeight` → `listItemHeights`,
`typography.heading.sizes` → `headingSizes`, `composition.rhythm.section` → `sectionGaps`,
`navigation.primary.perSectionMax` → `primariesPerSection` (the largest value across viewports), and
`states.motion.durations` → `transitionDurations`. Values measured at several viewports are merged into
one entry per axis. Accent, ink, and canvas are never proposed from a reference, and nothing is proposed
for a fact or axis whose transfer is adapt, observe, or avoid.

## Proposed with a basis

`ss-resolve/scripts/propose-system.mjs --project-root . --surface pointer|touch` prints, for control height, type
sizes, corner radius, table row height, and spacing unit (and for the other measured axes when it has a basis), a
value, the counts behind it, and a ready entry with `approvedBy` and `date` left empty. Where the corpus proposes a
control height, its block names `--default-height <px>` in place of an entry: the entry for a default control height,
with the sizes the shipped components draw around it, comes from that command, and the document's first section
prints it under "To take it" for the height the project's look draws when one is offered. It writes no ledger. An entry
whose `approvedBy` is empty does not compile, so a proposal cannot reach a bundle before a person has put their name
on it. Corpus counts describe what the published demo screens of a few design systems rendered on the run's date;
they are not a review of this project. See [system proposals](proposals.md).

## A project without a registry

A project that has `STYLESEED.md` and no registry keeps the same ledger as a JSON array in
`.styleseed/decisions.json`. The resolver compiles it into `.styleseed/effective-rules.md` as above, and the
drift report reads it with `--project-root`. `scope.artifacts` is refused there (one artifact); `scope.screens`
works. When the project later gets a registry, move the array into `decisions` in `.styleseed/project.json` and
delete the file; the resolver stops until that is done.

Such a project also gets `.styleseed/system.css` on every resolve. Its first block sets the nine sizes of the
project's look (control height, the corners, the card's border and padding, the section gap, the side margin) on
`:where(:root)`, which weighs nothing: a copied `recipes.css` wins over it, and a project without one draws the look
from this file. Its second block is there when the ledger records something to draw. It sets the recorded default
control height (`--ss-control-height`), control corner (`--ss-control-radius`), and field corner
(`--ss-field-radius`), each with its entry id, in one rule whose doubled selectors outrank the brand recipe wherever
its attribute sits and on either side of `recipes.css`. The height comes from the project-wide
`controlHeights` decision, read from its `default-height:<px>; ` token and never from its values: the block sets it
when the rest of the source does not start with `engine-default:recipe.` (the person took the height from somewhere
else: a reference, the product's own screens, the corpus, or a choice), so it stays when the brand recipe changes. The
height is the look's when the rest starts with `engine-default:recipe.` (the person took a brand recipe's own default,
and a later change of recipe changes it) or when the decision names no default height that its
values hold (an entry from `--entry`, one written by hand, one recorded before the token, or a token whose height is
not one of `values`); the bundle says which. A scoped `controlHeights` decision and an exception are not drawn by the
file, which knows no screens.

The project imports the file once in its global stylesheet, outside every `@layer`. Inside a layer, beside a
`recipes.css` outside it, the recorded field corner still changes and the recorded height and control corner do not.
With `recipes.css` itself in a layer, the file's look applies on `<html>`, over the `:root` defaults and over a look
attribute there. When the project later gets a registry, the resolver stops rewriting the file and no registry
manifest lists it: keep it as the project's own stylesheet, or copy its declarations into the global one, and edit it
by hand from then on.

## Worked examples

**A product-wide control height, with one approved toolbar.** The team decides 36px form controls
and 44px page actions (`D-001` above). Later, the orders table needs compact filters; the designer
approves 32px for that screen only (`D-002`). The `app-orders` bundle shows both entries and marks
`CRAFT-control-heights` with `Project exception: D-002`. On the next drift run, a 32px control on
`orders` reads `approved D-002`; a 32px control that appears on `settings` reads `violates D-001`,
and `--gate` fails until someone either fixes `settings` or records why it is different there.

**Control heights are those of visible boxes.** The drift report reads a field at the box a person
sees and counts only action buttons that have a box and a one-line label
("Measurement and evidence levels" in
https://github.com/bitjaru/styleseed/blob/main/engine/REFERENCE-COMPILER.md). A `controlHeights` decision
recorded from an earlier report may list an inner height (22 for a field whose box is 32px), a
toggle's size, or a text area's height, and the gate then names the real height as a violation. Run
the report once without `--gate`, read the control-heights row, and let the decision's owner correct
the values; the tool never edits the ledger.

**An accent that a partner page may break.** A project decides its teal accent for every screen:

```json
"decisions": [
  { "id": "D-010", "kind": "decision", "axis": "accent", "values": ["#0F766E"], "statement": "Primary actions are teal.", "approvedBy": "design lead", "date": "2026-11-10" },
  { "id": "D-011", "kind": "exception", "to": "D-010", "axis": "accent", "values": ["#2563EB"], "scope": { "screens": ["partner-pricing"] }, "statement": "The co-branded pricing page uses the partner's blue for its primary action.", "approvedBy": "design lead", "date": "2026-11-10", "source": "partner agreement review 2026-11-10" }
]
```

Run the report against it:

```bash
node <installed-ss-verify>/scripts/drift-report.mjs \
  http://localhost:3000/ http://localhost:3000/partner-pricing http://localhost:3000/settings \
  --out .styleseed/evidence/drift/<date> --project-root . --gate
```

`partner-pricing` reads `approved D-011` for its blue; any other screen painting actions blue reads
`violates D-010`. Without the ledger the same blue would read `different` on both screens, and the
report could not say which one was approved.

## Limits (v0)

- The ledger covers the measured token-level axes and the six structure axes above, and records the two
  corner axes, which the drift table does not compare. Other structure (layout, grouping, component choice) has no
  axis; record it as a prose decision without one.
- The drift report applies entries by screen label, not by artifact.
- A decision is a project record, not evidence that the decision is good design. The drift report
  measures whether screens follow it, except on the two corner axes, which its table lists without comparing;
  it does not judge it.
