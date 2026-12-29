---
name: ss-setup
description: Configure StyleSeed by selecting the output grammar, domain, page type, brand recipe, semantic palette recipe, optional aesthetic profile, and bounded brand tokens before scaffolding a first screen.
argument-hint: "(no arguments needed)"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash, WebFetch
---

Before this workflow, follow the once-per-session [update preflight](../ss-update/references/update-preflight.md).


# StyleSeed setup

Setup settles a **design method for the result**, not a favorite brand to imitate. You work the choices out, draw one
small screen of the person's own product, and ask one question about the picture. The person does not have to know
what a design system is.

## When not to use

- Project already has a valid `STYLESEED.md` → use `/ss-update`.
- User supplied screens, a URL, or a design export of a look no built-in grammar represents → run `/ss-reference`
  before setup, then select the compiled grammar. A name alone ("like Notion") is not such a reference: step 4.
- One component inside an established system → `/ss-component`.

## The flow

### 1. Work out the selection

Infer it from the request and the project, as "How to choose" below says: what is being made, who uses it, and whether
with a mouse or by touch. Ask about the product only when the request does not say what is being made.

Always settle a key colour: the person's when they gave one, else the primary of the palette you chose (in its
`--show palettes:<id>` text), reported as your choice. When they gave it as a word, the colour is theirs and the exact
shade is yours. Without one the resolver fills in a purple of its own.

Resolve with the selection as flags (`--agent codex` in Codex). `--palette-mode` is the palette's own `Mode`, in the
same text, unless the person asked for the other one; without it a dark palette comes out light.

```bash
node <installed-ss-resolve>/scripts/resolve-context.mjs --project-root . --agent claude --adapter product-ui \
  --grammar consumer-service --domain booking --page form --recipe auto \
  --palette civic-blue --palette-mode light --key-color "#0B5CAD" --palette-character balanced
```

Do not write `STYLESEED.md` yet. It is written on the answer, so a setup that stops here is still "missing design
lock" for every other workflow.

### 2. Draw it

Write `.styleseed/words.json`, in the person's language and about their product. Every key is optional, each text has 1
to 60 characters, and `now`, `then`, and `other` name the pictures when there are two or three:

```json
{
  "lang": "en", "heading": "The booking screen, one small part", "now": "Now", "then": "Like GitHub", "other": "Round buttons",
  "title": "Book a repair", "rows": [["Bicycle", "City bike"], ["Repair", "New brakes"], ["Drop-off", "Tuesday"]],
  "field": "What is wrong with it?", "placeholder": "The brakes squeak", "secondary": "Back", "primary": "Book this day"
}
```

```bash
node <installed-ss-resolve>/scripts/propose-system.mjs --project-root . --surface touch --draw --words .styleseed/words.json
```

Use `--surface pointer` when the product is used with a mouse first, also when a phone is used sometimes: nothing
switches sizes at a phone width, so below the project's phone breakpoint write controls as
`max(44px, var(--ss-control-height))` yourself. Add `--like <id>` when the request already names one of the measured
systems of step 4; a service it names that is none of them is handled as step 4 says. The command writes one page under `.styleseed/proposals/` and prints a
document for you; the sizes are in the document, and none is in the drawing.

A deck, a report, a carousel, or a single graphic has no drawing: describe the choice in two or three plain sentences
and ask the same question.

### 3. Ask one question

One message, in the person's language, in this order. An update notice waits for the report.

1. What you understood: what they are making, who uses it, and whether with a mouse or by touch.
2. The picture: open it, or attach a screenshot of it. If you can do neither, give the file's full path and one plain
   sentence on what it shows. Say so when the exact shade is yours, and when their colour is drawn as one that
   looks different, with the document's reason ("your yellow is darker here: the palette sets how light a colour is").
3. Where it comes from. With `--recipe auto`: `This is StyleSeed's default for <kind of product>. It is not measured.`
   With a look you named: `This is my recommendation from StyleSeed's built-in looks. It is not measured.` With
   `--like`: the button sizes are StyleSeed's reading of `<system>` (the fields' corner too, when the document changes
   it; the fields' height only when it was measured there), and the rest is what the sentence for your look says. When
   the document says a reading rests on fewer than three screens, say that in plain words ("GitHub's buttons were
   measured on one screen only").
4. The question: shall I build it like this? With two pictures, ask about the second.
5. What else they may answer: say what looks wrong, give their brand colour, or name a service whose look they like.

```text
You are making a booking screen for a bicycle repair shop, for its customers, used by touch on a phone.
I drew a small part of it. Open this file in a browser: /full/path/.styleseed/proposals/look.html
It shows the repair and the day in a white card, a field for what is wrong, and two buttons, in your blue.
This is StyleSeed's default for a booking service. It is not measured.
Shall I build it like this?
You can also say what looks wrong, give me your brand colour, or tell me the name of a service whose look you like.
```

Do not name sizes or numbers, and use none of these words: axis, ledger, corpus, lineage, bucket, claim, kit, pooled,
token, grammar, recipe, lock, radius. Never call a look measured, typical of an industry, official, or endorsed.

### 4. Take the answer

Once a picture is settled, whatever the answer was, write `STYLESEED.md` ("The design lock" below) and resolve with
`--from-lock STYLESEED.md` in place of the selection flags. The lock records the selection, not who chose it.

- **Yes.** When the document's "To take it" has entries, ask once for the name ("Which name should these choices be
  recorded under?"), append the entries as the document places them, with that name and today's date, and resolve
  again. Otherwise record nothing and ask for no name; the one exception, a touch product whose own controls read the
  height variable alone, is in the document. Without a name, say once that the sizes of a measured system need one to
  be kept; still none, build the look and say so. Never fill in a name yourself.
- **A system's name.** Match it to one of these: cloudscape (AWS Cloudscape), patternfly (Red Hat PatternFly), antpro
  (Ant Design Pro), shadcn (shadcn/ui), primer (GitHub Primer), mui (MUI templates), govuk (GOV.UK Frontend). If two
  could match, ask which. If it is none of them ("like Notion", for example), say in one sentence that StyleSeed has
  not measured it and what you take from the words instead (calm colours, for example); run `/ss-reference` only when
  they give screens or a URL. When they want a measured one, a second message may give the page: `Design systems we
  measured: https://styleseed-demo.vercel.app/systems`; do not pick for them. Draw with `--like <id>`, show the two
  pictures, and ask the same question. When nothing would change, say so.
- **"You choose", or no preference.** Build the look as drawn and say so. Do not choose a system for them.
- **A correction in words.** A colour: resolve with the new `--key-color` and draw again. Rounder, squarer, denser,
  calmer: resolve with another look and draw, or offer a measured system that differs that way. Never turn the words
  into a number of your own. After two redraws, say which parts StyleSeed cannot change and ask which picture to keep.
- **Three pictures** (the document has "Optional": the third has other buttons). Ask which one, by its place and by
  what is visibly different; when the first two are the same, between the first and the third. It is the one question,
  not a second one. The third takes the "Optional" entry as well.
- **Nobody can answer.** Build the look as drawn, record nothing, and say in the report that nobody chose it.

### 5. Build the first screen

Build what was drawn, from `.styleseed/effective-rules.md`, not from `llms-full.txt`: each part takes the palette role
the drawing's document names for it, the edges of fields and plain buttons included. On a touch product, controls are
`max(44px, var(--ss-control-height))`, as the bundle says.

**Do not go through control height, text sizes, corners, row height, and spacing one by one.** The picture settled them.

The resolver also writes `.styleseed/system.css`, the sizes of the look (`product-ui` only) and, over them, the recorded
ones, and `.styleseed/palette.css`, the colour roles of the palette it generated, which have no value without it. Import
each once in the project's global stylesheet, with the other `@import` lines, as plain CSS: not inside `@layer` and not
through `@import … layer(…)`. The path is relative to that stylesheet: `@import "../.styleseed/system.css";` from a
Next.js `app/globals.css`, `@import "../../.styleseed/system.css";` from `src/styles/`.

If the user asked for a first screen, run `/ss-score` to the gate floor, finish with `/ss-verify` when renderable, and
measure the built screen. The command does not find the browser by itself:

```bash
node <installed-ss-verify>/scripts/drift-report.mjs <url> --out .styleseed/evidence/drift/<date> --project-root . \
  --structure --sizes --gate --browser <path to the project's playwright/index.mjs>
```

When the project has no Playwright, do not install it, globally or in the project: report the screen as not checked and
say how the check can be turned on (Playwright among the project's dev dependencies).

### 6. Report

Report as Step 6 of the [build workflow](../ss-build/WORKFLOW.md) says. An update notice comes last, in one sentence.

## How to choose

These two commands read the skill's own files and need no project. The first prints the ids; the second the text of one,
or of every one of a kind (`grammars`, `adapters`, `domains`, `pages`, `recipes`, `palettes`, `profiles`).
`--show recipes` and `--show palettes` also say what `auto` picks. Read the texts of what you are about to choose.

```bash
node <installed-ss-resolve>/scripts/resolve-context.mjs --list
node <installed-ss-resolve>/scripts/resolve-context.mjs --show grammars:consumer-service
```

- **Surface adapter**: `product-ui` (also a website), `social-carousel`, `slide-deck`, `document-report`, or
  `single-frame`.
- **Output grammar**, exactly one, by the job: `consumer-service`, `operations-console`, `technical-instrument`,
  `editorial-reading`, `commerce-conversion`, `institutional-service`, `expressive-marketing`, `sequential-story`, or
  `reference:<slug>` when `/ss-reference` compiled one. Toss is one reference family of the first, not a default for all.
- **Domain and page type** control composition.
- **Brand recipe**, the look: `auto` when the grammar's own fits, an explicit one when the product needs another
  geometry or density. From round to square buttons: `calm-consumer`, `native-mobile`, `expressive-brand`,
  `commerce-operator`, `creative-professional`, `developer-platform`, `enterprise-workbench`, `editorial-authority`,
  `public-service`. Lower controls: `developer-platform`, `enterprise-workbench`. It is not a company clone and does not
  select colors.
- **Palette recipe**: a posture, not a swatch list; `auto` when the recipe's own fits. With the key colour choose
  `calm|balanced|vivid|deep`, light or dark, `neutral|warm|cool` surfaces, and the `auto|tonal|adjacent|contrast`
  accent; the resolver derives the roles and checks their contrast. Do not use generic indigo.
- **Aesthetic profile**: `none` is a good default. A profile cannot replace the grammar.
- **Font, elevation, motion, imagery**: postures inside the grammar's ranges. Keep the project's own font and spacing
  tokens. Corners and density come with the look.

StyleSeed ships no components: you write the project's own, on its stack, and each reads its sizes from the variables
the bundle lists under "Sizes this project draws".

**A project with a registry** (`.styleseed/project.json`) has no drawing and no pick: its sizes are in its artifacts.
When the team already has a design system, pick no palette and no key colour: record its token file as the canon
(`tokens`), as the [token canon guide](../ss-resolve/references/tokens.md) says; roles the file cannot supply are
mapped, never generated. Spacing roles are recommended and kept per artifact with the
[spatial roles guide](../ss-resolve/references/spacing.md); they are starting values, not measured.

## The design lock

`STYLESEED.md` holds every flag the settled picture was resolved with, with the same value, and today's date:

```markdown
# StyleSeed — Design Lock
<!-- Selections persist here. This file cannot waive StyleSeed core invariants. -->
- App domain: fintech
- Surface: mobile-app
- Surface adapter: product-ui
- Page type: dashboard
- Output grammar: consumer-service
- Grammar path: built-in:engine/RULESETS.md
- Grammar fallback: consumer-service
- Reference confidence: n/a
- Brand recipe: calm-consumer
- Palette recipe: quiet-mineral
- Key color: #3182F6
- Key color drawn: #265BA9
- Palette character: calm
- Palette mode: light
- Palette harmony: auto
- Surface temperature: neutral
- Aesthetic profile: none
- Skin: custom
- Font: Pretendard, Apple SD Gothic Neo, sans-serif
- Elevation: light=tonal grouping + restrained shadow · dark=tonal ramp + hairline
- Motion: Spring restrained
- Imagery/data role: personal state first; charts only for a decision
- Signature move: one calm contextual briefing above the account summary
- Locked: YYYY-MM-DD
```

What each line takes. The selection lines: the ids `resolve-context.mjs --list` prints, as the flags; `auto` stays
`auto`. `Key color`: the `--key-color` given (or chosen for them); `Key color drawn`: `roles.primary` of
`.styleseed/palette.json`. The resolver reads only `Key color` (an older lock's `Primary action` when it is missing) and
says when `Key color drawn` no longer matches. `Palette character`: `calm|balanced|vivid|deep`; `Palette mode`:
`light|dark`; `Palette harmony`: `auto` (the accent stays in the key colour's family) or a second colour the person asked
for, `tonal|adjacent|contrast`; `Surface temperature`: `neutral|warm|cool`. `Font`: the families the project loads, in
order, comma-separated, as CSS names them; the bundle carries them. `Motion`: one of `spring|silk|snap|float|pulse`,
then one of `restrained|standard|lively`; the resolver refuses another. `Surface`, `Grammar path`, `Reference
confidence`, `Skin`, `Elevation`, `Imagery/data role`, `Signature move`, `Locked`: notes the resolver does not read (a compiled
grammar's actual path and confidence).
There is no `Radius` or `Density` line: the look carries the corners and the density, and the resolver never read them.
Decided sizes go to the decisions ledger, not to lock lines.

## When the person wants to decide the sizes themselves

For a person who asks for it, or a team that has a designer. It is not a step of the flow.

```bash
node <installed-ss-resolve>/scripts/propose-system.mjs --project-root . --surface pointer --write
```

Add `--artifact <id>` in a registry project and `--reference <slug>` for each reference measured with `/ss-reference`.
It writes `.styleseed/proposals/SYSTEM.md`: control height, type sizes, corner radius, table row height, and spacing
unit, each with a value and what the value rests on.

Present "The system this project starts with" and "To take it" first, then one axis at a time with its counts as
printed. Say the date of the run with each count and, when the corpus line names a later run on the page of measured
systems, say that too. Where the counts split or are thin, show the distribution and what the choice depends on; do not
pick for the person. They take the proposed value, another option, a value of their own, or skip the axis. For anything
other than the printed entry, get the entry from `--entry <axis>=<values>`, and a control height from
`--default-height <px>` (in a project without a registry, `--draw` adds a picture of it): one height recorded alone
flags the other sizes of the shipped components. For an entry marked as one part of a set, ask for the other values first.

Append only what the person chose to the ledger (`decisions` in `.styleseed/project.json`, or the array in
`.styleseed/decisions.json` without a registry), numbered from the next free `D-` id, with `approvedBy` set to the name
the person gives and `date` to today. Never fill in a name yourself and never record a skipped axis. If nobody can
answer, record nothing and report the proposals as open. Then resolve again. Details and limits:
[system proposals](../ss-resolve/references/proposals.md).

## Rules

- One question with a picture. Another only where a step asks it: what is being made, which system was meant, which
  picture to keep, and the name a measured system's sizes are recorded under.
- A skin is tokens, not design judgment. Never fetch a brand `DESIGN.md` and treat its palette as a complete rule set.
- Never scaffold an unscored first page or claim visual verification without a screenshot.
